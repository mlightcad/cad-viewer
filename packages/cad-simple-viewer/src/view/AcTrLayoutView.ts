import { AcGeBox2d, type AcGePoint3dLike } from '@mlightcad/data-model'
import {
  AcTrBaseView,
  AcTrCamera,
  acTrCssRectToWcsBox,
  acTrIntersectCssRects,
  AcTrOverlayViewport,
  AcTrRenderer,
  AcTrViewportView,
  acTrWcsBoxToCssRect
} from '@mlightcad/three-renderer'
import * as THREE from 'three'

import {
  acapMatchesMouseSelection,
  acapResolveMouseNavigation
} from '../app/AcApMouseBindings.js'
import {
  type AcApNavigationQuality,
  AcApSettingManager
} from '../app/AcApSettingManager.js'
import { AcEdViewMode } from '../editor/view/AcEdBaseView.js'
import { AcTrScene } from './AcTrScene.js'

/**
 * Interface for database entity event arguments.
 * Provides context information for entity-related events.
 */
export interface AcDbEntityEventArgs {
  /** The layout view associated with the event */
  view: AcTrLayoutView
}

/**
 * Each layout has its own camera and camera control. This class represents view associated with one layout.
 *
 * A layout view manages the visual representation and interaction for a specific AutoCAD layout.
 * It provides:
 * - Camera and view controls specific to the layout
 * - Viewport management for paper space layouts
 * - View mode switching (selection, pan, etc.)
 * - Rendering coordination with viewports
 *
 * The layout view coordinates between the layout's data (entities, layers) and the visual
 * presentation, handling camera positioning, user interaction modes, and multi-viewport
 * rendering for paper space layouts.
 *
 * @example
 * ```typescript
 * const layoutView = new AcTrLayoutView(renderer, layoutId, 800, 600);
 * layoutView.mode = AcEdViewMode.PAN;
 * layoutView.render(scene);
 * ```
 */
export class AcTrLayoutView extends AcTrBaseView {
  /** The block table record ID associated with this layout */
  private _layoutBtrId: string
  /** The current view mode (selection, pan, etc.) */
  private _mode: AcEdViewMode
  private _freeOrbitEnabled = false
  private _orbitPivotPending = false
  /** Map of viewport views indexed by viewport ID */
  private _viewportViews: Map<string, AcTrViewportView>
  /** Screen-fixed overlay viewport (snap loupe, etc.). */
  private readonly _overlayViewport: AcTrOverlayViewport
  private static readonly DRAG_LOD_MIN_PX: Record<
    AcApNavigationQuality,
    number
  > = {
    performance: 6,
    balanced: 3,
    quality: 0
  }
  private static readonly MIN_DRAWING_PX = 100
  private static readonly _lodDirection = new THREE.Vector3()
  private _dragging = false
  private _lodScene: THREE.Scene | undefined
  private _lodHidden: THREE.Object3D[] = []
  private _lodZoom = 0
  private _lodMinPixels = 0

  /**
   * Construct one instance of this class.
   *
   * @param renderer - Input renderer for this view
   * @param layoutBtrId - Input the id of the block table record associated the layout
   * @param width - Input width of this view in pixels
   * @param height - Input height of this view in pixels
   */
  constructor(
    renderer: AcTrRenderer,
    layoutBtrId: string,
    width: number,
    height: number
  ) {
    super(renderer, width, height)
    this._layoutBtrId = layoutBtrId
    this._mode = AcEdViewMode.SELECTION
    this._viewportViews = new Map()
    this._overlayViewport = new AcTrOverlayViewport(renderer)
    this._cameraControls.addEventListener('start', this.beginNavigation)
    this._cameraControls.addEventListener('end', this.endNavigation)
  }

  /**
   * Gets the block table record ID associated with this layout.
   *
   * @returns The layout's block table record ID
   */
  get layoutBtrId() {
    return this._layoutBtrId
  }

  /**
   * The view mode of the current layout view.
   * Controls how mouse interactions are interpreted (selection vs pan mode).
   */
  get mode() {
    return this._mode
  }
  set mode(value: AcEdViewMode) {
    this._mode = value
    this.updateCameraControls()
  }

  get freeOrbitEnabled(): boolean {
    return this._freeOrbitEnabled
  }

  /**
   * Enables free orbit around an optional selection center. Disabling it
   * restores the XY plane while preserving the current XY center and zoom.
   */
  setFreeOrbitEnabled(enabled: boolean, pivot?: AcGePoint3dLike): void {
    if (this._freeOrbitEnabled === enabled) return
    this.endNavigation()
    if (enabled) {
      this.beginOrbitView()
    } else {
      this.endOrbitView()
    }
    this._freeOrbitEnabled = enabled
    this.updateCameraControls()
    this._orbitPivotPending = enabled && !pivot
    const target = this.orbitTarget
    if (enabled && pivot) {
      const shift = new THREE.Vector3(pivot.x, pivot.y, pivot.z ?? 0).sub(
        target
      )
      target.add(shift)
      this.internalCamera.position.add(shift)
      this._cameraControls.update()
    }
  }

  private updateCameraControls(): void {
    const controls = this._cameraControls
    controls.enableRotate = this._freeOrbitEnabled
    if (this._mode === AcEdViewMode.SELECTION) {
      controls.mouseButtons = this._freeOrbitEnabled
        ? { MIDDLE: THREE.MOUSE.PAN, RIGHT: THREE.MOUSE.ROTATE }
        : { MIDDLE: THREE.MOUSE.PAN }
      controls.touches = {
        ONE: this._freeOrbitEnabled ? THREE.TOUCH.ROTATE : THREE.TOUCH.PAN,
        TWO: THREE.TOUCH.DOLLY_PAN
      }
    } else {
      controls.mouseButtons = this._freeOrbitEnabled
        ? {
            LEFT: THREE.MOUSE.PAN,
            MIDDLE: THREE.MOUSE.PAN,
            RIGHT: THREE.MOUSE.ROTATE
          }
        : { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.PAN }
      controls.touches = {
        ONE: this._freeOrbitEnabled ? THREE.TOUCH.ROTATE : THREE.TOUCH.PAN,
        TWO: THREE.TOUCH.DOLLY_PAN
      }
    }
    controls.update()
  }

  /**
   * Selects the OrbitControls action before a mouse pointer-down reaches it.
   *
   * @param event - Mouse or pen pointer-down event.
   */
  configureMouseDown(event: MouseEvent): void {
    const mode = this._freeOrbitEnabled ? '3d' : '2d'
    const bindings = AcApSettingManager.instance.get('mouseBindings')
    let action = acapResolveMouseNavigation(bindings, mode, event)
    if (
      !action &&
      this._mode === AcEdViewMode.PAN &&
      acapMatchesMouseSelection(bindings, mode, event)
    ) {
      const swapped = event.ctrlKey || event.metaKey || event.shiftKey
      action = swapped
        ? this._freeOrbitEnabled
          ? 'orbit'
          : undefined
        : 'pan'
    }

    const controls = this._cameraControls
    controls.mouseButtons = {}
    if (!action) return
    const swapped = event.ctrlKey || event.metaKey || event.shiftKey
    const controlAction =
      (action === 'pan') !== swapped ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE
    switch (event.button) {
      case 0:
        controls.mouseButtons.LEFT = controlAction
        break
      case 1:
        controls.mouseButtons.MIDDLE = controlAction
        break
      case 2:
        controls.mouseButtons.RIGHT = controlAction
        break
    }
  }

  /**
   * The number of viewports in this layout view.
   * Paper space layouts can contain multiple viewports showing different views of model space.
   */
  get viewportCount() {
    return this._viewportViews.size
  }

  /**
   * All viewport views in this layout. Exposed so the editor's pick pipeline
   * can iterate viewports to implement paper-space → model-space
   * drill-through selection without having to know how this view stores its
   * viewports internally.
   *
   * Returns an iterable over `AcTrViewportView` instances (the value side
   * of the underlying `Map`); the order is insertion order, which matches
   * the order viewports were emitted by the converter. Callers that need a
   * specific viewport should resolve it via `viewportView.viewport.id`.
   */
  get viewportViews(): Iterable<AcTrViewportView> {
    return this._viewportViews.values()
  }

  /**
   * Screen-fixed overlay viewport drawn after the layout and paper viewports.
   *
   * @returns The overlay used for the snap loupe and similar HUD viewports.
   */
  get overlayViewport(): AcTrOverlayViewport {
    return this._overlayViewport
  }

  /**
   * The internal THREE camera used by this layout view.
   */
  get internalCamera() {
    return this._camera.internalCamera
  }

  /**
   * Paper-space bounding box enclosing all viewport borders in this layout.
   * Returns undefined when the layout has no viewports.
   */
  get viewportsBoundingBox(): AcGeBox2d | undefined {
    if (this._viewportViews.size === 0) return undefined
    const box = new AcGeBox2d()
    this._viewportViews.forEach(vp => {
      const vpBox = vp.viewport.box
      box.expandByPoint(vpBox.min)
      box.expandByPoint(vpBox.max)
    })
    return box.isEmpty() ? undefined : box
  }

  /**
   * Add one viewport view instance to this layout view.
   * Viewports are used in paper space layouts to show different views of the model.
   *
   * @param viewportView - Input one viewport instance to add
   */
  addViewport(viewportView: AcTrViewportView) {
    this._viewportViews.set(viewportView.viewport.id, viewportView)
  }

  /**
   * Remove the specified viewport view by its id from this layout view.
   *
   * @param id - Input the id of one viewport instance to remove
   */
  removeViewport(id: string) {
    this._viewportViews.delete(id)
  }

  /**
   * Resize this layout view.
   * Updates the view dimensions and notifies all viewports of the size change.
   *
   * @param width - Input new width of the layout view in pixels
   * @param height - Input new height of the layout view in pixels
   */
  resize(width: number, height: number) {
    this._height = height
    this._width = width
    this._frustum = height / 2
    this.updateCameraFrustum()
    this._viewportViews.forEach(viewportView => {
      viewportView.update()
    })
  }

  /**
   * Renders the scene in this layout view.
   * Performs the main rendering pass and then renders any viewports if present.
   *
   * @param scene - The scene containing the layout data to render
   */
  render(scene: AcTrScene) {
    this.fitDepthToScene(scene)
    const quality = AcApSettingManager.instance.get('navigationQuality')
    const minPixels = AcTrLayoutView.DRAG_LOD_MIN_PX[quality]
    if (minPixels === undefined) {
      throw new Error(`Invalid navigation quality: ${quality}`)
    }
    if (this._dragging && minPixels > 0) {
      this.simplifyForNavigation(scene, minPixels)
    } else if (this._lodScene) {
      this.restoreAfterNavigation()
    }
    this._renderer.clear()
    const needsRedraw = this._renderer.render(scene.internalScene, this._camera)
    const modelSpaceLayout = scene.modelSpaceLayout
    if (modelSpaceLayout) {
      this.drawViewports(modelSpaceLayout.internalObject)
    }
    this.drawOverlay(scene)
    return needsRedraw
  }

  /** Marks a ViewCube-driven camera gesture as active. */
  beginNavigation = () => {
    this._dragging = true
  }

  /** Restores full scene detail after a camera gesture ends. */
  endNavigation = () => {
    if (!this._dragging && !this._lodScene) return
    this._dragging = false
    this.restoreAfterNavigation()
    this.events.viewChanged.dispatch({ view: this })
  }

  private simplifyForNavigation(scene: AcTrScene, minPixels: number): void {
    const root = scene.internalScene
    const camera = this._camera.internalCamera
    if (
      this._lodScene === root &&
      this._lodZoom === camera.zoom &&
      this._lodMinPixels === minPixels
    ) {
      return
    }
    this.restoreAfterNavigation()

    root.updateMatrixWorld(true)
    root.matrixWorldAutoUpdate = false
    this._lodScene = root
    this._lodZoom = camera.zoom
    this._lodMinPixels = minPixels

    const worldPerPixel =
      (camera.top - camera.bottom) / camera.zoom / Math.max(this._height, 1)
    const box = scene.activeLayout?.box
    const drawingPixels = box?.isEmpty()
      ? 0
      : (box?.getSize(AcTrLayoutView._lodDirection).length() ?? 0) /
        worldPerPixel
    const minDiameter =
      drawingPixels < AcTrLayoutView.MIN_DRAWING_PX
        ? 0
        : minPixels * worldPerPixel
    root.traverse(object => {
      if (!object.visible || !(object as THREE.Mesh).geometry) return
      const drawable = object as THREE.Mesh & {
        isLine?: boolean
        isInstancedMesh?: boolean
        instanceMatrix?: THREE.InstancedBufferAttribute
        count?: number
      }
      if (!(drawable.isMesh || drawable.isLine)) return
      const geometry = drawable.geometry
      if (!geometry.attributes.position) return
      if (!geometry.boundingSphere) geometry.computeBoundingSphere()
      const sphere = geometry.boundingSphere
      if (!sphere || !Number.isFinite(sphere.radius)) return

      let scale = drawable.matrixWorld.getMaxScaleOnAxis()
      if (drawable.isInstancedMesh && drawable.instanceMatrix) {
        scale *= AcTrLayoutView.maxInstanceScale(
          drawable.instanceMatrix.array,
          drawable.count ?? 0
        )
      }
      if (sphere.radius * 2 * scale < minDiameter) {
        drawable.visible = false
        this._lodHidden.push(drawable)
      }
    })
  }

  private static maxInstanceScale(
    matrices: ArrayLike<number>,
    count: number
  ): number {
    let max = 0
    for (let i = 0; i < count; i++) {
      const offset = i * 16
      const x = Math.hypot(
        matrices[offset],
        matrices[offset + 1],
        matrices[offset + 2]
      )
      const y = Math.hypot(
        matrices[offset + 4],
        matrices[offset + 5],
        matrices[offset + 6]
      )
      const z = Math.hypot(
        matrices[offset + 8],
        matrices[offset + 9],
        matrices[offset + 10]
      )
      max = Math.max(max, x, y, z)
    }
    return max
  }

  private restoreAfterNavigation(): void {
    for (const object of this._lodHidden) object.visible = true
    this._lodHidden.length = 0
    if (this._lodScene) this._lodScene.matrixWorldAutoUpdate = true
    this._lodScene = undefined
  }

  /**
   * Fits every camera used by this view (main, paper-space viewports, snap
   * loupe) to the scene AABB so elevated geometry and tilted ViewCube views
   * of large flat drawings are not clipped by the near/far planes.
   */
  private fitDepthToScene(scene: AcTrScene) {
    const clipBox = new THREE.Box3()
    let minZ = Infinity
    let maxZ = -Infinity
    for (const layout of [scene.activeLayout, scene.modelSpaceLayout]) {
      if (!layout) continue
      const box = layout.box
      if (box && !box.isEmpty()) {
        clipBox.union(box)
      }
      const range = layout.depthRange
      if (!range || range.isEmpty) continue
      minZ = Math.min(minZ, range.min)
      maxZ = Math.max(maxZ, range.max)
    }
    if (Number.isFinite(minZ) && Number.isFinite(maxZ)) {
      if (clipBox.isEmpty()) {
        const half = 500
        clipBox.min.set(-half, -half, minZ)
        clipBox.max.set(half, half, maxZ)
      } else {
        clipBox.min.z = Math.min(clipBox.min.z, minZ)
        clipBox.max.z = Math.max(clipBox.max.z, maxZ)
      }
    }
    if (!clipBox.isEmpty()) {
      if (
        this._orbitPivotPending &&
        AcTrCamera.isUsableDepthZ(clipBox.min.z) &&
        AcTrCamera.isUsableDepthZ(clipBox.max.z)
      ) {
        this._orbitPivotPending = false
        const centerZ = (clipBox.min.z + clipBox.max.z) / 2
        const shiftZ = centerZ - this.orbitTarget.z
        this.orbitTarget.z = centerZ
        this.internalCamera.position.z += shiftZ
        this._cameraControls.update()
      }
      this.fitSceneClipBox(clipBox)
    } else {
      this.fitDepthRange(minZ, maxZ)
    }
    this._viewportViews.forEach(view => view.fitDepthRange(minZ, maxZ))
    this._overlayViewport.fitDepthRange(minZ, maxZ)
  }

  /**
   * Draw viewports into the current rendering context.
   * Handles the complex rendering process for paper space layouts that contain
   * multiple viewports, each with their own view of model space.
   *
   * @param scene - Input the scene object to draw in each viewport
   */
  private drawViewports(scene: THREE.Object3D) {
    if (this._viewportViews.size > 0) {
      // Store autoClear flag value
      const autoClear = this._renderer.autoClear
      this._renderer.autoClear = false

      const oldViewport = new THREE.Vector4()
      this._renderer.getViewport(oldViewport)
      this._renderer.clearDepth()

      const visibility = scene.visible
      scene.visible = true
      this._viewportViews.forEach(viewportView => {
        viewportView.render(scene)
      })
      scene.visible = visibility

      this._renderer.setViewport(
        oldViewport.x,
        oldViewport.y,
        oldViewport.z,
        oldViewport.w
      )

      // Restore autoClear flag vlaue
      this._renderer.autoClear = autoClear
    }
  }

  /**
   * Draws the screen-fixed overlay viewport (magnified snap loupe) on top of
   * the main layout. Nested paper-space viewports that intersect the overlay
   * are scissor-clipped so model content stays visible inside the loupe.
   *
   * @param scene - Scene containing the active layout and model-space layout.
   */
  private drawOverlay(scene: AcTrScene) {
    const overlay = this._overlayViewport
    if (!overlay.visible) return
    overlay.render(scene.internalScene, this._height)
    const modelSpaceLayout = scene.modelSpaceLayout
    if (!modelSpaceLayout || this._viewportViews.size === 0) return
    this.drawOverlayViewports(modelSpaceLayout.internalObject, overlay)
  }

  /**
   * For each paper-space viewport that intersects the overlay, draws the
   * corresponding model-space content into the overlap with a nested scissor.
   *
   * @param modelScene - Model-space scene graph to draw inside nested viewports.
   * @param overlay - Overlay whose screen rect and view box define the loupe.
   */
  private drawOverlayViewports(
    modelScene: THREE.Object3D,
    overlay: AcTrOverlayViewport
  ) {
    const loupe = overlay.screenRect
    const viewBox = overlay.viewBox
    const visibility = modelScene.visible
    modelScene.visible = true
    this._viewportViews.forEach(viewportView => {
      const magRect = acTrWcsBoxToCssRect(
        viewportView.viewport.box,
        viewBox,
        loupe
      )
      const hit = acTrIntersectCssRects(magRect, loupe)
      if (!hit) return
      const paperHit = acTrCssRectToWcsBox(hit, viewBox, loupe)
      const modelBox = new AcGeBox2d()
      modelBox.expandByPoint(
        viewportView.paperPointToModel({ x: paperHit.minX, y: paperHit.minY })
      )
      modelBox.expandByPoint(
        viewportView.paperPointToModel({ x: paperHit.maxX, y: paperHit.minY })
      )
      modelBox.expandByPoint(
        viewportView.paperPointToModel({ x: paperHit.maxX, y: paperHit.maxY })
      )
      modelBox.expandByPoint(
        viewportView.paperPointToModel({ x: paperHit.minX, y: paperHit.maxY })
      )
      if (modelBox.isEmpty()) return
      viewportView.withFrozenLayersHidden(modelScene, () => {
        overlay.renderNested(
          modelScene,
          modelBox,
          hit,
          hit,
          this._height,
          viewportView.viewport.viewTwistAngle
        )
      })
    })
    modelScene.visible = visibility
  }
}
