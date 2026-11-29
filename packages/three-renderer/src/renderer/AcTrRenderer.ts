import {
  AcCmEventManager,
  acdbDrawTessellateOptions,
  AcGeArea2d,
  AcGeCircArc3d,
  AcGeEllipseArc3d,
  AcGePoint2d,
  AcGePoint3d,
  AcGePoint3dLike,
  AcGePolyline2d,
  AcGiFontMapping,
  AcGiImageStyle,
  AcGiMTextData,
  AcGiPointStyle,
  AcGiRenderer,
  AcGiShapeData,
  AcGiSubEntityTraits,
  AcGiTextStyle
} from '@mlightcad/data-model'
import { FontManager } from '@mlightcad/mtext-renderer'
import * as THREE from 'three'

import type { AcTrBatchDrawPolicy } from '../draw/AcTrBatchDrawPolicy.js'
import { isComplexLineType } from '../linetype/index.js'
import {
  buildOffsetRingCenterline,
  buildOffsetRingDirectGeometry
} from '../object/AcTrLineGeometryBuilder.js'
import { AcTrTriangleMesh } from '../object/AcTrTriangleMesh.js'
import {
  AcTrEntity,
  AcTrGroup,
  AcTrImage,
  AcTrLine,
  AcTrLineSegments,
  AcTrMText,
  AcTrObject,
  AcTrPoint,
  AcTrPolygon,
  AcTrShape
} from '../object/index.js'
import { AcTrLinePatternShaderProbe } from '../style/AcTrLinePatternShaderProbe.js'
import { AcTrMaterialManager } from '../style/AcTrMaterialManager.js'
import { AcTrSubEntityTraitsUtil } from '../util/index.js'
import { AcTrCamera } from '../viewport/AcTrCamera.js'
import {
  AcTrLineVertexBuilder,
  captureCoalescedLine,
  installBlockLineCoalescePatch,
  isAcTrCoalescedLineRef,
  isFatLineMaterial,
  mergeCoalescedBlockLines
} from './AcTrBlockLineCoalesce.js'
import {
  AcTrEntityPreview,
  type AcTrEntityPreviewOptions,
  type AcTrEntityPreviewResult
} from './AcTrEntityPreview.js'
import { AcTrMTextRenderer } from './AcTrMTextRenderer.js'
import { AcTrRenderContext } from './AcTrRenderContext.js'

/** Event payload when a mapped font cannot be resolved during rendering. */
export interface AcTrFontNotFoundEventArgs {
  /** Name of the font that could not be found. */
  fontName: string
  /** Number of characters using this font; set when the font is missing. */
  count?: number
}

/**
 * Lifecycle state for the direct-batch draw-call capture session.
 *
 * - `'off'`: capture is inactive; draw methods build full entity geometry.
 * - `'capturing'`: waiting for the first matching primitive draw call.
 * - `'captured'`: exactly one compatible draw call was recorded.
 * - `'missed'`: a second call, an incompatible call, or an empty primitive
 *   aborted the session (caller should fall back to the legacy path).
 *
 * @see {@link AcTrRenderer.beginDirectCapture}
 * @see {@link AcTrRenderer.takeDirectCapture}
 */
export type AcTrDirectCaptureState = 'off' | 'capturing' | 'captured' | 'missed'

/**
 * Shared stand-in entity returned by draw calls while a direct-batch capture
 * session is active.
 *
 * A capture runs `entity.worldDraw(renderer)` purely for its side effects: the
 * first matching draw call is recorded into a payload and the returned drawable
 * is discarded right afterwards. Each capture previously constructed a fresh
 * `AcTrEntity` just to be discarded, which cost one allocation + `dispose` per
 * captured entity (~2s for 434k entities). The shared
 * placeholder is created once per renderer instead. It is intentionally empty:
 * the capture path attaches geometry to the payload, never to the drawable, so
 * the same instance survives every capture session it is handed out for.
 * `dispose()` is intentionally a no-op so callers releasing the capture result
 * cannot tear the shared instance down. It is never created without an owning
 * render context, and it never receives geometry children.
 */
class AcTrDirectCapturePlaceholder extends AcTrEntity {
  /**
   * Keeps the shared placeholder usable after callers release the capture
   * result, which is when a real entity would release geometry/materials.
   */
  override dispose() {}

  /**
   * Keeps the shared placeholder detached without letting three.js allocate a
   * disposal event for it.
   */
  override removeFromParent(): this {
    return this
  }
}

/**
 * Primitive payload captured from a single `worldDraw` draw call for the
 * direct-batch fast path (skip temporary drawable allocate → clone → dispose).
 *
 * Discriminated by `kind`:
 * - `'lineStrip'`: connected polyline vertices from {@link AcTrRenderer.lines}
 *   (and other paths that funnel through private `linePoints`).
 * - `'point'`: a single point plus its display style.
 * - `'area'`: a filled/hatched 2-D area.
 * - `'lineSegments'`: raw interleaved segment buffer (positions + indices).
 */
export type AcTrDirectCapturePayload =
  | {
      /** Connected polyline captured from a line-strip draw. */
      kind: 'lineStrip'
      /** World-space vertices along the strip (at least two when captured). */
      points: AcGePoint3dLike[]
    }
  | {
      /** Single point primitive captured from {@link AcTrRenderer.point}. */
      kind: 'point'
      /** World-space point location. */
      point: AcGePoint3d
      /** Point display style (size, shape, etc.). */
      style: AcGiPointStyle
    }
  | {
      /** Filled/hatched area captured from {@link AcTrRenderer.area}. */
      kind: 'area'
      /** Area geometry in drawing coordinates. */
      area: AcGeArea2d
    }
  | {
      /**
       * Closed wide polyline payload shape retained for direct-batch rebuild.
       * {@link AcTrRenderer.offsetRing} no longer captures this kind — fill +
       * centerline stroke cannot share one payload — but batch rebuild still
       * accepts it. `outer[i]` / `inner[i]` are the two offsets of one sample.
       */
      kind: 'offsetRing'
      outer: AcGePoint3dLike[]
      inner: AcGePoint3dLike[]
    }
  | {
      /** Indexed line segments captured from {@link AcTrRenderer.lineSegments}. */
      kind: 'lineSegments'
      /** Interleaved position (or other) attribute data. */
      array: Float32Array
      /** Components per vertex in `array`. */
      itemSize: number
      /** Index buffer pairing vertices into segments. */
      indices: Uint16Array
    }

export class AcTrRenderer implements AcGiRenderer<AcTrEntity> {
  /**
   * Z step between successive entities. Keeps the stack within typical
   * orthographic near/far ranges for drawings with hundreds of thousands
   * of entities while remaining above float32 depth precision.
   */
  private static readonly DRAW_ORDER_Z_STEP = 1e-4

  private _context: AcTrRenderContext
  private _renderer: THREE.WebGLRenderer
  private _subEntityTraits: AcGiSubEntityTraits
  /**
   * Current direct-batch capture session state.
   *
   * When not `'off'`, the first matching draw call stores a payload instead of
   * building full entity geometry. A second draw call or incompatible call
   * marks the capture `'missed'`.
   */
  private _directCapture: AcTrDirectCaptureState = 'off'
  /** Depth of {@link AcDbRenderingCache.draw} block-template builds. */
  private _blockLineCoalesceDepth = 0
  /** One vertex buffer per nested block-template draw. */
  private _lineVertexBuilders: AcTrLineVertexBuilder[] = []
  /**
   * Payload stored while `_directCapture` is `'captured'`; cleared on miss,
   * cancel, or {@link takeDirectCapture}.
   */
  private _capturedDirectPayload: AcTrDirectCapturePayload | null = null
  /**
   * Lazily created placeholder returned by draw calls during a direct-batch
   * capture session. One instance is reused for every captured entity so the
   * fast path never allocates a throw-away `AcTrEntity`.
   *
   * @see {@link createDirectCapturePlaceholder}
   */
  private _directCapturePlaceholder: AcTrEntity | null = null
  /**
   * Monotonic Z used so later entities occlude earlier ones on the shared
   * CAD plane (needed for wipeouts to mask prior linework). Reset when the
   * view clears / starts a new convert.
   */
  private _drawOrderZ = 0

  public readonly events: {
    fontNotFound: AcCmEventManager<AcTrFontNotFoundEventArgs>
    fontLoaded: AcCmEventManager<AcTrFontNotFoundEventArgs>
  } = {
    fontNotFound: new AcCmEventManager<AcTrFontNotFoundEventArgs>(),
    fontLoaded: new AcCmEventManager<AcTrFontNotFoundEventArgs>()
  }

  /**
   * Options for {@link AcTrRenderer} construction beyond a live WebGL backend.
   */
  static readonly DEFAULT_EXPORT_VIEWPORT = { width: 1920, height: 1080 }

  constructor(
    renderer: THREE.WebGLRenderer,
    options?: {
      /**
       * Skip {@link AcTrLinePatternShaderProbe} (requires a real GPU).
       * Used by {@link createForExport}.
       */
      skipShaderProbe?: boolean
      /**
       * When `skipShaderProbe` is true, seed
       * {@link AcTrStyleManagerOptions.linePatternShaderBroken}.
       * Defaults to `false` (shader path available) so export matches a
       * probe-passing browser GPU.
       */
      linePatternShaderBroken?: boolean
    }
  ) {
    this._renderer = renderer
    this._context = new AcTrRenderContext()
    const size = renderer.getSize(new THREE.Vector2())
    this._context.styleManager.updateLineResolution(size.x, size.y)
    this._context.styleManager.options.linePatternShaderBroken =
      options?.skipShaderProbe === true
        ? (options.linePatternShaderBroken ?? false)
        : !AcTrLinePatternShaderProbe.test(renderer)
    AcTrMTextRenderer.getInstance().overrideStyleManager(
      this._context.styleManager
    )
    FontManager.instance.events.fontNotFound.addEventListener(args => {
      this.events.fontNotFound.dispatch(args)
    })
    FontManager.instance.events.fontLoaded.addEventListener(args => {
      this.events.fontLoaded.dispatch(args)
    })
    this._subEntityTraits = AcTrSubEntityTraitsUtil.createDefaultTraits()
  }

  /**
   * Builds a renderer that can run `worldDraw` / direct-batch capture without
   * a browser, canvas, or WebGL context.
   *
   * Geometry construction never calls `render` / viewport APIs. Line-pattern
   * materials use the shader path (`linePatternShaderBroken = false`) so
   * exported pattern metadata matches a healthy browser GPU.
   */
  static createForExport(options?: {
    width?: number
    height?: number
  }): AcTrRenderer {
    const width = options?.width ?? AcTrRenderer.DEFAULT_EXPORT_VIEWPORT.width
    const height =
      options?.height ?? AcTrRenderer.DEFAULT_EXPORT_VIEWPORT.height
    return new AcTrRenderer(createExportWebGlStub(width, height), {
      skipShaderProbe: true,
      linePatternShaderBroken: false
    })
  }

  /**
   * Starts capturing the next direct-batch draw call from
   * `AcDbEntity.worldDraw` without building full entity geometry.
   *
   * Resets any previous payload and sets the session to `'capturing'`.
   * Call {@link takeDirectCapture} or {@link cancelDirectCapture} to end it.
   */
  beginDirectCapture() {
    this._directCapture = 'capturing'
    this._capturedDirectPayload = null
  }

  /**
   * Ends the capture session and returns the stored payload when the draw path
   * was a single matching call (`'captured'`).
   *
   * Always clears the session back to `'off'`, including on miss.
   *
   * @returns The captured primitive payload, or `null` when capture missed or
   *   was never started successfully.
   */
  takeDirectCapture(): AcTrDirectCapturePayload | null {
    const payload =
      this._directCapture === 'captured' ? this._capturedDirectPayload : null
    this._directCapture = 'off'
    this._capturedDirectPayload = null
    return payload
  }

  /**
   * Aborts an in-flight direct capture without returning a payload.
   *
   * Clears both the session state and any stored payload. Prefer this when the
   * caller abandons the fast path before `worldDraw` finishes.
   */
  cancelDirectCapture() {
    this._directCapture = 'off'
    this._capturedDirectPayload = null
  }

  /**
   * Marks the current capture session as `'missed'` and drops any stored
   * payload.
   *
   * No-op when capture is already `'off'`. Used when a second draw call,
   * unsupported primitive, or empty geometry makes the entity ineligible for
   * direct batching.
   */
  private missDirectCapture() {
    if (this._directCapture !== 'off') {
      this._directCapture = 'missed'
      this._capturedDirectPayload = null
    }
  }

  /**
   * Attempts to store `payload` as the sole captured primitive for this
   * session.
   *
   * Succeeds only while the session is `'capturing'` and no payload has been
   * stored yet. Otherwise marks the session as missed via
   * {@link missDirectCapture}.
   *
   * @param payload - Primitive data from the matching draw method.
   * @returns `true` when the payload was stored and the state became
   *   `'captured'`; `false` when the capture was marked missed.
   */
  private tryCaptureDirectPayload(payload: AcTrDirectCapturePayload) {
    if (
      this._directCapture !== 'capturing' ||
      this._capturedDirectPayload != null
    ) {
      this.missDirectCapture()
      return false
    }
    this._capturedDirectPayload = payload
    this._directCapture = 'captured'
    return true
  }

  /**
   * @inheritdoc
   */
  get subEntityTraits() {
    return this._subEntityTraits
  }

  /**
   * Draw-time context for resolving semantic trait colours (for example ACI 7
   * foreground) into pixel RGB values.
   *
   * Derived from {@link currentBackgroundColor} on each read — no separate
   * sync is required when the canvas background changes.
   */
  get context(): AcTrRenderContext {
    this._context.syncBackgroundColor(
      this._context.styleManager.currentBackgroundColor
    )
    return this._context
  }

  /**
   * Strategy that decides whether converted entities should batch or stay unbatched.
   */
  get batchDrawPolicy(): AcTrBatchDrawPolicy {
    return this._context.batchDrawPolicy
  }
  set batchDrawPolicy(policy: AcTrBatchDrawPolicy) {
    this._context.batchDrawPolicy = policy
  }

  get autoClear() {
    return this._renderer.autoClear
  }
  set autoClear(value: boolean) {
    this._renderer.autoClear = value
  }

  get domElement() {
    return this._renderer.domElement
  }

  setSize(width: number, height: number) {
    this._renderer.setSize(width, height)
    this._context.styleManager.updateLineResolution(width, height)
  }

  /**
   * Updates wide-line shader resolution without resizing the canvas.
   */
  updateLineResolution(width: number, height: number) {
    this._context.styleManager.updateLineResolution(width, height)
  }

  /**
   * Syncs shader uniforms that depend on the active camera zoom.
   */
  syncCameraZoom(zoom: number) {
    this.updateCameraZoomUniform(zoom)
  }

  getViewport(target: THREE.Vector4) {
    return this._renderer.getViewport(target)
  }
  setViewport(x: number, y: number, width: number, height: number) {
    this._renderer.setViewport(x, y, width, height)
  }

  /**
   * Sets the WebGL scissor rectangle in CSS pixels (origin bottom-left).
   *
   * @param x - Left edge in CSS pixels.
   * @param y - Bottom edge in CSS pixels.
   * @param width - Width in CSS pixels.
   * @param height - Height in CSS pixels.
   */
  setScissor(x: number, y: number, width: number, height: number) {
    this._renderer.setScissor(x, y, width, height)
  }

  /**
   * Enables or disables scissor clipping for subsequent draws.
   *
   * @param enabled - When true, drawing is clipped to the last {@link setScissor}.
   */
  setScissorTest(enabled: boolean) {
    this._renderer.setScissorTest(enabled)
  }

  clear() {
    this._renderer.clear()
  }

  clearDepth() {
    this._renderer.clearDepth()
  }

  render(scene: THREE.Object3D, camera: AcTrCamera): boolean {
    this.updateCameraZoomUniform(camera.zoom)
    this._renderer.render(scene, camera.internalCamera)
    // RTE frame scheduling is added in the large-coordinate feature branch.
    return false
  }

  /**
   * Repaints materials explicitly registered as background-follow fills
   * (currently wipeouts via {@link AcGiSubEntityTraits.isBackgroundFill}).
   *
   * @param color - New background color (typically the canvas bg).
   */
  changeBackground(color: number) {
    this._context.styleManager.changeBackground(color)
  }

  /**
   * The canvas background colour tracked by the style manager.
   *
   * Reading returns the value last written here (or the default
   * `0x000000`).  Writing both stores the colour on the style manager
   * options (so material managers know the current theme) and repaints
   * every background-follow material already in the cache.
   */
  get currentBackgroundColor(): number {
    return this._context.styleManager.currentBackgroundColor
  }
  set currentBackgroundColor(value: number) {
    this._context.styleManager.currentBackgroundColor = value
  }

  /**
   * Next Z offset for entity draw-order occlusion on the shared CAD plane.
   *
   * Later entities receive a larger Z so depth testing lets them cover
   * earlier linework / fills (AutoCAD creation-order / SORTENTS behaviour).
   */
  allocateDrawOrderZ(): number {
    const z = this._drawOrderZ
    this._drawOrderZ += AcTrRenderer.DRAW_ORDER_Z_STEP
    return z
  }

  /** Resets the draw-order Z counter (call when clearing / regenerating). */
  resetDrawOrderZ(): void {
    this._drawOrderZ = 0
  }

  /** Shared style/material cache used by entity conversion and layer updates. */
  get styleManager() {
    return this._context.styleManager
  }

  /**
   * Sets the clear color used when clearing the canvas.
   *
   * @param color - Background color as 24-bit hexadecimal RGB number
   * @param alpha - Optional alpha value (0.0 - 1.0)
   */
  setClearColor(color: number, alpha?: number) {
    this._renderer.setClearColor(color, alpha)
  }

  /**
   * Gets the current clear color as a 24-bit hexadecimal RGB number.
   */
  getClearColor() {
    const color = new THREE.Color()
    this._renderer.getClearColor(color)
    return color.getHex()
  }

  /**
   * Sets the clear alpha used when clearing the canvas.
   *
   * @param alpha - Alpha value (0.0 - 1.0)
   */
  set clearAlpha(alpha: number) {
    this._renderer.setClearAlpha(alpha)
  }

  /**
   * Gets the current clear alpha value.
   */
  get clearAlpha() {
    return this._renderer.getClearAlpha()
  }

  /**
   * The internal THREE.js webgl renderer
   */
  get internalRenderer() {
    return this._renderer
  }

  /**
   * @inheritdoc
   */
  setFontMapping(mapping: AcGiFontMapping) {
    FontManager.instance.setFontMapping(mapping)
  }

  /**
   * Sets global ltscale
   */
  set ltscale(scale: number) {
    this._context.styleManager.options.ltscale = scale
  }

  /**
   * Sets global celtscale
   */
  set celtscale(scale: number) {
    this._context.styleManager.options.celtscale = scale
  }

  /**
   * Fonts list which can't be found
   */
  get missedFonts() {
    return FontManager.instance.missedFonts
  }

  /**
   * Snapshot of session-scoped missed fonts for park/restore.
   */
  snapshotMissedFonts(): Record<string, number> {
    return { ...FontManager.instance.missedFonts }
  }

  /**
   * Restores or clears session-scoped missed fonts (main + MText workers).
   * Fire-and-forget worker sync so document switches stay synchronous.
   * Swallow worker rejections (e.g. "Renderer terminated" when destroy()
   * runs before the sync settles) so they do not become unhandled.
   */
  replaceMissedFonts(fonts: Record<string, number>): void {
    FontManager.instance.replaceMissedFonts(fonts)
    void AcTrMTextRenderer.getInstance()
      .replaceMissedFonts(FontManager.instance.missedFonts)
      .catch(() => {})
  }

  /** Clears session-scoped missed fonts for the active document. */
  clearMissedFonts(): void {
    this.replaceMissedFonts({})
  }

  /**
   * Gets whether entity lineweights are displayed.
   */
  get showLineWeight() {
    return this._context.styleManager.showLineWeight
  }

  /**
   * Sets whether entity lineweights are displayed (LWDISPLAY).
   *
   * Updates cached fat-line widths in place. Callers that own batch material
   * clones must also run {@link applyLineWeightDisplay} on the scene, and may
   * need one upgrade regen when the scene is still on cheap `GL_LINES`.
   */
  set showLineWeight(value: boolean) {
    this._context.styleManager.showLineWeight = value
  }

  /**
   * Whether the next line conversion should honor entity lineweights even
   * when {@link showLineWeight} (LWDISPLAY) is off.
   */
  get forceShowLineWeight() {
    return this._context.styleManager.forceShowLineWeight
  }

  set forceShowLineWeight(value: boolean) {
    this._context.styleManager.forceShowLineWeight = value
  }

  /**
   * Renderer state that changes block graphics; see
   * {@link AcTrStyleManager.cacheVariant}. `AcDbRenderingCache` keeps block
   * templates apart per variant.
   */
  get cacheVariant(): string {
    return this._context.styleManager.cacheVariant
  }

  updateLayerMaterial(
    layerName: string,
    newTraits: Partial<AcGiSubEntityTraits>
  ): Record<number, THREE.Material> {
    return this._context.styleManager.updateLayerMaterial(layerName, newTraits)
  }

  /**
   * Returns one cached material bound to an effective layer while preserving symbolic traits.
   *
   * This is used for block contents that inherit the layer of the INSERT they belong to.
   */
  getLayerBoundMaterial(
    material: THREE.Material,
    layerName: string,
    layerTraits?: Partial<AcGiSubEntityTraits>
  ) {
    return this._context.styleManager.getLayerBoundMaterial(
      material,
      layerName,
      layerTraits
    )
  }

  /**
   * Create one empty drawable object
   */
  createObject() {
    return new AcTrObject(this._context)
  }

  /**
   * Create one empty entity
   */
  createEntity() {
    return new AcTrEntity(this._context)
  }

  /**
   * Returns the shared placeholder for the active direct-batch capture session.
   *
   * The placeholder is created on first use and reused for every captured
   * entity, so the capture fast path allocates no throw-away drawables. It is
   * dispose-immune (see {@link AcTrDirectCapturePlaceholder}) and stays empty
   * and detached for its whole lifetime.
   */
  createDirectCapturePlaceholder() {
    if (!this._directCapturePlaceholder) {
      this._directCapturePlaceholder = new AcTrDirectCapturePlaceholder(
        this._context
      )
    }
    return this._directCapturePlaceholder
  }

  /**
   * @inheritdoc
   */
  group(entities: AcTrEntity[]) {
    if (this._directCapture !== 'off') {
      this.missDirectCapture()
      return this.createDirectCapturePlaceholder() as AcTrGroup
    }
    const drawable: AcTrEntity[] = []
    const coalesced = []
    for (let i = 0; i < entities.length; i++) {
      const entity = entities[i]
      if (isAcTrCoalescedLineRef(entity)) {
        coalesced.push(entity)
      } else {
        drawable.push(entity as AcTrEntity)
      }
    }
    if (coalesced.length === 0) {
      return new AcTrGroup(drawable, this._context)
    }
    const merged = mergeCoalescedBlockLines(coalesced, this._context)
    const group = new AcTrGroup(drawable.concat(merged.entities), this._context)
    group.addExternalChildBoxes(merged.boxes)
    // Sealing a group that still has thousands of text, hatch, and nested
    // symbol leaves marks it compacted and skips AcTrGroupCompactor. Cache
    // clones then duplicate every leaf. Compact those groups here. A block
    // that coalesced down to a handful of meshes still seals so a single
    // mesh is shared instead of deep-copied.
    if (group.childCount >= 8) {
      group.compactForInstancing()
    } else if (coalesced.length >= 2) {
      group.sealForSharedClone()
    }
    return group
  }

  /**
   * @inheritdoc
   */
  point(point: AcGePoint3d, style: AcGiPointStyle) {
    if (this._directCapture !== 'off') {
      if (this.tryCaptureDirectPayload({ kind: 'point', point, style })) {
        return this.createDirectCapturePlaceholder() as AcTrPoint
      }
      return this.createDirectCapturePlaceholder() as AcTrPoint
    }
    return new AcTrPoint(point, this._subEntityTraits, style, this._context)
  }

  /**
   * @inheritdoc
   */
  circularArc(arc: AcGeCircArc3d) {
    return this.linePoints(arc.tessellate(acdbDrawTessellateOptions(this)))
  }

  /**
   * @inheritdoc
   */
  ellipticalArc(ellipseArc: AcGeEllipseArc3d) {
    return this.linePoints(
      ellipseArc.tessellate(acdbDrawTessellateOptions(this))
    )
  }

  /**
   * @inheritdoc
   */
  lines(points: AcGePoint3dLike[]) {
    return this.linePoints(points)
  }

  /**
   * @inheritdoc
   */
  lineSegments(array: Float32Array, itemSize: number, indices: Uint16Array) {
    if (this._directCapture !== 'off') {
      if (isComplexLineType(this._subEntityTraits.lineType.pattern)) {
        this.missDirectCapture()
        return this.createDirectCapturePlaceholder() as AcTrLineSegments
      }
      if (
        this.tryCaptureDirectPayload({
          kind: 'lineSegments',
          array,
          itemSize,
          indices
        })
      ) {
        return this.createDirectCapturePlaceholder() as AcTrLineSegments
      }
      return this.createDirectCapturePlaceholder() as AcTrLineSegments
    }
    return new AcTrLineSegments(
      array,
      itemSize,
      indices,
      this._subEntityTraits,
      this._context
    )
  }

  /**
   * @inheritdoc
   */
  triangleMesh(positions: Float64Array, indices: Uint32Array) {
    if (this._directCapture !== 'off') {
      this.missDirectCapture()
      return this.createDirectCapturePlaceholder()
    }
    return new AcTrTriangleMesh(
      positions,
      indices,
      this._subEntityTraits,
      this._context
    )
  }

  /**
   * @inheritdoc
   */
  area(area: AcGeArea2d) {
    this.solidifyBackgroundFill()
    if (this._directCapture !== 'off') {
      if (this.tryCaptureDirectPayload({ kind: 'area', area })) {
        return this.createDirectCapturePlaceholder() as AcTrPolygon
      }
      return this.createDirectCapturePlaceholder() as AcTrPolygon
    }
    return new AcTrPolygon(area, this._subEntityTraits, this._context)
  }

  /**
   * Background fills (wipeouts) are always a solid mask.
   *
   * `AcDbWipeout` only sets `isBackgroundFill`, so `fillType` still holds the
   * pattern of the last hatch drawn. Left as is, the wipeout got a hatch
   * shader (background-coloured lines that do not mask) and was unbatched.
   * Normalizing the shared traits covers both the direct-capture and
   * {@link AcTrPolygon} paths; the next hatch sets its own `fillType`.
   */
  private solidifyBackgroundFill() {
    const traits = this._subEntityTraits
    if (!traits.isBackgroundFill) {
      return
    }
    const fillType = traits.fillType
    if (
      fillType.solidFill &&
      !fillType.gradient &&
      !fillType.definitionLines?.length
    ) {
      return
    }
    traits.fillType = {
      solidFill: true,
      patternAngle: 0,
      definitionLines: []
    }
  }

  /**
   * @inheritdoc
   *
   * Draws the filled offset ring and a centerline stroke. The fill carries
   * true world-space width; the stroke stays ≥ ~1 device pixel so title-block
   * frames (small `constantWidth` × large INSERT scale) do not vanish at
   * fit-zoom.
   */
  offsetRing(outer: AcGePoint3dLike[], inner: AcGePoint3dLike[]) {
    if (this._directCapture !== 'off') {
      // Fill + centerline cannot share one direct payload; fall back so the
      // hairline visibility stroke is not dropped.
      this.missDirectCapture()
      return this.createDirectCapturePlaceholder()
    }
    const built = buildOffsetRingDirectGeometry(
      outer,
      inner,
      this._subEntityTraits,
      this._context
    )
    const fill = built
      ? this.createOffsetRingFillEntity(built)
      : // Strip triangulation rejects collapsed or non-aligned loops. Rebuild
        // the same two boundaries as an area so the fill is not dropped.
        this.area(this.offsetRingArea(outer, inner))
    const centerline = buildOffsetRingCenterline(outer, inner)
    if (!centerline) {
      return fill
    }
    return this.group([fill, this.linePoints(centerline)])
  }

  private createOffsetRingFillEntity(
    built: NonNullable<ReturnType<typeof buildOffsetRingDirectGeometry>>
  ): AcTrEntity {
    const entity = new AcTrEntity(this._context)
    const mesh = new THREE.Mesh(built.geometry, built.material)
    mesh.position.copy(built.worldOffset)
    entity.add(mesh)
    entity.wcsBbox = built.wcsBbox
    return entity
  }

  private offsetRingArea(outer: AcGePoint3dLike[], inner: AcGePoint3dLike[]) {
    const area = new AcGeArea2d()
    const toLoop = (points: AcGePoint3dLike[]) =>
      new AcGePolyline2d(
        points.map(point => new AcGePoint2d(point.x, point.y)),
        true
      )
    area.add(toLoop(outer))
    area.add(toLoop(inner))
    return area
  }

  /**
   * @inheritdoc
   */
  mtext(mtext: AcGiMTextData, style: AcGiTextStyle, delay?: boolean) {
    if (this._directCapture !== 'off') {
      this.missDirectCapture()
      return this.createDirectCapturePlaceholder() as AcTrMText
    }
    return new AcTrMText(
      mtext,
      this._subEntityTraits,
      style,
      this._context,
      delay
    )
  }

  /**
   * @inheritdoc
   */
  shape(shape: AcGiShapeData, style?: AcGiTextStyle, delay?: boolean) {
    if (this._directCapture !== 'off') {
      this.missDirectCapture()
      return this.createDirectCapturePlaceholder() as AcTrShape
    }
    return new AcTrShape(
      shape,
      this._subEntityTraits,
      style,
      this._context,
      delay
    )
  }

  /**
   * @inheritdoc
   */
  image(blob: Blob, style: AcGiImageStyle) {
    if (this._directCapture !== 'off') {
      this.missDirectCapture()
      return this.createDirectCapturePlaceholder() as AcTrImage
    }
    return new AcTrImage(blob, style, this._context)
  }

  /**
   * Renders one or more entities (or a block preview root) to an offscreen canvas.
   *
   * Pass a detached preview root such as the group returned by
   * {@link AcTrBatchedGroup.createPreviewSubset} or an {@link AcTrGroup} built
   * for a block definition. When the object is already attached to a scene, a
   * deep clone is rendered internally.
   *
   * @param object - Drawable root to preview
   * @param options - Output size and optional framing overrides
   * @returns Preview canvas and framing bounds, or `null` when bounds cannot be resolved
   *
   * @example
   * ```ts
   * const subset = batchGroup.createPreviewSubset(['line-1', 'arc-2'])
   * if (subset) {
   *   const preview = renderer.renderEntityPreview(subset, { width: 128, height: 128 })
   *   disposePreviewSubset(subset)
   * }
   * ```
   */
  renderEntityPreview(
    object: THREE.Object3D,
    options: AcTrEntityPreviewOptions
  ): AcTrEntityPreviewResult | null {
    return new AcTrEntityPreview(this).capture(object, options)
  }

  /**
   * Clears all cached materials and releases its memory
   */
  dispose() {
    this._context.styleManager.dispose()
    this.clearMissedFonts()
  }

  private linePoints(points: AcGePoint3dLike[]) {
    if (this._directCapture !== 'off') {
      if (points.length < 2) {
        this.missDirectCapture()
        return this.createDirectCapturePlaceholder()
      }
      if (isComplexLineType(this._subEntityTraits.lineType.pattern)) {
        this.missDirectCapture()
        return this.createDirectCapturePlaceholder()
      }
      if (this.tryCaptureDirectPayload({ kind: 'lineStrip', points })) {
        // Placeholder so worldDraw can attach objectId / layer metadata.
        return this.createDirectCapturePlaceholder()
      }
      return this.createDirectCapturePlaceholder()
    }

    if (points.length < 2) {
      return this.createEntity()
    }
    if (
      this._blockLineCoalesceDepth > 0 &&
      !isComplexLineType(this._subEntityTraits.lineType.pattern)
    ) {
      const material = this.styleManager.getLineMaterial(
        this._subEntityTraits,
        false
      )
      if (!isFatLineMaterial(material)) {
        const builder =
          this._lineVertexBuilders[this._lineVertexBuilders.length - 1]
        if (builder) {
          return captureCoalescedLine(
            points,
            material,
            this._subEntityTraits.layer,
            builder
          ) as unknown as AcTrEntity
        }
      }
    }
    return new AcTrLine(points, this._subEntityTraits, this._context, false)
  }

  /**
   * Enables simple-line merging for the current block-template draw.
   * Nested block draws increment the same counter.
   */
  beginBlockLineCoalesce() {
    this._blockLineCoalesceDepth++
    this._lineVertexBuilders.push(new AcTrLineVertexBuilder())
  }

  /** Ends one block-template draw started by {@link beginBlockLineCoalesce}. */
  endBlockLineCoalesce() {
    if (this._blockLineCoalesceDepth > 0) {
      this._blockLineCoalesceDepth--
    }
    this._lineVertexBuilders.pop()
  }

  /**
   * Updates camera zoom value for shader materials
   */
  private updateCameraZoomUniform(zoom: number) {
    // DxfLoader.CameraZoomUniform.value = (zoom * this.container.height) / 50;
    AcTrMaterialManager.CameraZoomUniform.value = zoom
  }
}

/**
 * Minimal WebGLRenderer stand-in for headless geometry conversion.
 * Only {@link THREE.WebGLRenderer.getSize} is used during export construction.
 */
function createExportWebGlStub(
  width: number,
  height: number
): THREE.WebGLRenderer {
  const stub = {
    autoClear: true,
    domElement: undefined as unknown as HTMLCanvasElement,
    getSize(target: THREE.Vector2) {
      return target.set(width, height)
    },
    setSize() {},
    getViewport(target: THREE.Vector4) {
      return target.set(0, 0, width, height)
    },
    setViewport() {},
    setScissor() {},
    setScissorTest() {},
    clear() {},
    clearDepth() {},
    render() {},
    setClearColor() {},
    getClearColor(color: THREE.Color) {
      return color
    },
    setClearAlpha() {},
    getClearAlpha() {
      return 1
    }
  }
  return stub as unknown as THREE.WebGLRenderer
}

installBlockLineCoalescePatch()
