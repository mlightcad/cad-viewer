import {
  AcCmColor,
  AcCmColorMethod,
  type AcGiHatchPatternLine,
  AcGiSubEntityTraits,
  acgiResolveSubEntityTraitsRgbFromBackground,
  log
} from '@mlightcad/data-model'
import * as THREE from 'three'

import {
  AcTrGradientBounds,
  createGradientHatchShaderMaterial,
  normalizeGradientBounds
} from './AcTrGradientHatchShaders.js'
import {
  AcTrPatternLine,
  createHatchPatternShaderMaterial
} from './AcTrHatchPatternShaders.js'
import { AcTrMaterialManager, AcTrMaterialSide } from './AcTrMaterialManager.js'
import {
  getMaterialMetadata,
  setMaterialMetadata
} from './AcTrMaterialMetadata.js'

export interface AcTrFillMaterialOptions {
  rebaseOffset: THREE.Vector2
  gradientBounds?: AcTrGradientBounds
  /**
   * Which face the rasteriser keeps.  Defaults to `'front'`.
   *
   * Mirrored block references (negative-determinant transforms) reverse
   * triangle winding, causing `FrontSide` fills to be culled.  The
   * batching layer requests `'back'` for those meshes so the culler
   * keeps the (now CW-wound) triangles — with zero fillrate overhead.
   */
  side?: AcTrMaterialSide
}

const PATTERN_BASE_WRAP_EPS = 1e-9

const _wrapScratch = /*@__PURE__*/ new THREE.Vector2()

/** Matches hatch shader `rotate` (column-vector convention). */
function rotatePatternVec2(
  x: number,
  y: number,
  angle: number,
  out: THREE.Vector2
): THREE.Vector2 {
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  return out.set(c * x - s * y, c * y + s * x)
}

/**
 * Wraps an origin-shifted pattern `base` into one pattern period so
 * `v_pos - base` stays float32-friendly in the hatch shader.
 *
 * Pattern bases are often near WCS (0,0) while geometry is origin-shifted to a
 * far survey coordinate. Subtracting `rebaseOffset` alone leaves `|base|` huge,
 * and `fract(dist / spacing)` collapses again. Reducing `base` by integer
 * periods in the sample frame preserves the pattern phase.
 *
 * @param base - Mutable base already subtracted by the geometry origin.
 * @param offset - Pattern offset already rotated by `-lineAngle` (same frame as
 *   the hatch shader uniform / exported AcEx hatch line offset).
 * @param lineAngle - Definition-line angle in radians.
 * @param patternAngle - Hatch-level pattern angle in radians.
 * @param patternLength - Dash repeat length (`0` for continuous lines).
 */
export function wrapPatternBaseToLocalFrame(
  base: THREE.Vector2,
  offset: THREE.Vector2,
  lineAngle: number,
  patternAngle: number,
  patternLength: number
): void {
  const spacing = Math.abs(offset.y)
  if (
    spacing <= PATTERN_BASE_WRAP_EPS &&
    patternLength <= PATTERN_BASE_WRAP_EPS
  ) {
    return
  }

  // samplePos = rotate(v - base, -(lineAngle + patternAngle))
  const totalAngle = lineAngle + patternAngle
  const inSample = rotatePatternVec2(base.x, base.y, -totalAngle, _wrapScratch)

  if (spacing > PATTERN_BASE_WRAP_EPS) {
    const periods = Math.round(inSample.y / spacing)
    inSample.y -= periods * spacing
    // Parallel-line steps also shift dash phase by offset.x (AutoCAD PAT model).
    inSample.x -= periods * offset.x
  }
  if (patternLength > PATTERN_BASE_WRAP_EPS) {
    inSample.x -= Math.round(inSample.x / patternLength) * patternLength
  } else {
    // Continuous lines ignore along-line phase; clear it so `base` stays small
    // in XY and `v_pos - base` does not reintroduce large float32 magnitudes.
    inSample.x = 0
  }

  rotatePatternVec2(inSample.x, inSample.y, totalAngle, base)
}

/**
 * Material manager for hatch and solid fill entities.
 *
 * Responsibilities:
 * - Returns THREE.MeshBasicMaterial for solid fills or empty/unsupported hatches.
 * - Returns custom shader materials for patterned and gradient hatches.
 * - Caches MeshBasicMaterials and hatch shader materials.
 * - Provides `clear()` method to dispose of all cached materials.
 */
export class AcTrFillMaterialManager extends AcTrMaterialManager<AcTrFillMaterialOptions> {
  /**
   * Returns a `BackSide` variant of the given fill material.
   *
   * The variant is cached under a separate key so that mirrored and
   * non-mirrored fills land in different batches (same draw-call cost
   * per fragment, no `DoubleSide` overhead).
   */
  getBackSideVariant(material: THREE.Material): THREE.Material {
    const metadata = getMaterialMetadata(material)
    const key = metadata.materialKey
    if (!key) return material

    // Already a back-side material — return as-is (idempotent).
    if (metadata.side === 'back') return material

    const traits = this.keyToTraits[key]
    if (!traits) return material

    // `keyToTraits` stores the full options alongside traits, so we
    // preserve the original draw-order tier and only override `side`.
    return this.getMaterial(traits, { ...traits, side: 'back' })
  }

  /**
   * Fill meshes at the linework tier (`drawOrder >= 0`) follow
   * layout-background ACI-7 inversion so content stays legible. This covers
   * MText glyphs and wide polylines — meshes that are rasterized as
   * fill but represent linework.
   *
   * Hatch-tier fills (`drawOrder < 0`, including solid and patterned
   * hatches) also invert with the theme so ACI 7 stays visible against
   * both light and dark canvases, matching AutoCAD model-space behaviour.
   *
   * Background fills (wipeouts) never invert — they fuse with the canvas.
   */
  protected shouldTrackForeground(
    traits: AcGiSubEntityTraits,
    _options: AcTrFillMaterialOptions
  ): boolean {
    if (traits.isBackgroundFill) {
      return false
    }
    const style = traits.fillType
    const isVisibleHatch =
      (traits.drawOrder ?? 0) < 0 &&
      !style.gradient &&
      (style.solidFill || !!style.definitionLines?.length)
    return (
      traits.color.isForeground &&
      ((traits.drawOrder ?? 0) >= 0 || isVisibleHatch)
    )
  }

  /**
   * Wipeouts opt into canvas-background tracking so the masked area stays
   * fused with MODELBKCOLOR / PAPERBKCOLOR across theme flips.
   */
  protected shouldTrackBackground(
    traits: AcGiSubEntityTraits,
    _options: AcTrFillMaterialOptions
  ): boolean {
    return traits.isBackgroundFill === true
  }

  /**
   * Create either MeshBasicMaterial or hatch shader material
   */
  protected createMaterialImpl(
    traits: AcGiSubEntityTraits,
    options: AcTrFillMaterialOptions,
    layerColorRgb?: number
  ): THREE.Material {
    const style = traits.fillType
    const side = options.side ?? 'front'
    const threeSide = side === 'back' ? THREE.BackSide : THREE.FrontSide
    const rgb = this.resolveMaterialRgb(traits, layerColorRgb)

    let material: THREE.Material
    if (style.gradient) {
      material = this.createGradientShaderMaterial(
        traits,
        rgb,
        options,
        threeSide
      )
    } else if (!style.definitionLines || style.definitionLines.length < 1) {
      material = this.createMeshBasicMaterial(rgb, threeSide)
    } else if (
      style.definitionLines.some(line => !this.isValidDefinitionLine(line))
    ) {
      log.warn(
        'Invalid hatch pattern definition line, fallback to solid fill',
        style
      )
      material = this.createMeshBasicMaterial(rgb, threeSide)
    } else {
      material = this.createHatchShaderMaterial(traits, rgb, options, threeSide)
    }

    this.applyTransparency(material, traits)

    // Store side in userData so getBackSideVariant can check idempotency.
    // Draw-order metadata is stamped by the base material manager from
    // `traits.drawOrder`.
    setMaterialMetadata(material, {
      side
    })
    return material
  }

  /**
   * Honours {@link AcGiSubEntityTraits.transparency} on fill meshes.
   * Fully transparent fills (alpha 0) stay raycastable for IMAGE/OLE frames
   * while remaining invisible — matching AutoCAD pick-through-frame behaviour.
   */
  private applyTransparency(
    material: THREE.Material,
    traits: AcGiSubEntityTraits
  ) {
    const transparency = traits.transparency
    if (!transparency || typeof transparency.alpha !== 'number') {
      return
    }
    const alpha = transparency.alpha
    if (alpha >= 255) {
      return
    }
    material.transparent = true
    material.opacity = Math.max(0, Math.min(1, alpha / 255))
    material.depthWrite = alpha > 0
  }

  private createGradientShaderMaterial(
    traits: AcGiSubEntityTraits,
    rgb: number,
    options: AcTrFillMaterialOptions,
    threeSide: THREE.Side
  ): THREE.Material {
    return createGradientHatchShaderMaterial(
      traits.fillType.gradient!,
      normalizeGradientBounds(options.gradientBounds),
      new THREE.Color(rgb),
      threeSide
    )
  }

  /**
   * Create a hatch shader material and cache it
   */
  private createHatchShaderMaterial(
    traits: AcGiSubEntityTraits,
    rgb: number,
    options: AcTrFillMaterialOptions,
    threeSide: THREE.Side
  ): THREE.Material {
    const style = traits.fillType

    // Get a max size to be used for all patternLines, this value will be used during
    // glsl compile time, and it cannot be 0 (compile error) and cannot be 1 (run time warning).
    let maxPatternSegmentCount = 2
    style.definitionLines.forEach(definitionLine => {
      maxPatternSegmentCount = Math.max(
        definitionLine.dashLengths.length,
        maxPatternSegmentCount
      )
    })

    // Pattern lines are uploaded via a float DataTexture (see
    // createHatchPatternShaderMaterial), so there is no fragment-uniform
    // budget truncating large user patterns (#743).
    const patternLines: AcTrPatternLine[] = []
    const tempCenter = new THREE.Vector2()
    for (const hatchPatternLine of style.definitionLines) {
      const base = new THREE.Vector2(
        hatchPatternLine.base.x,
        hatchPatternLine.base.y
      ).sub(options.rebaseOffset)

      const offset = new THREE.Vector2(
        hatchPatternLine.offset.x,
        hatchPatternLine.offset.y
      ).rotateAround(tempCenter, -hatchPatternLine.angle)

      if (offset.y === 0) {
        log.warn('offset.y is zero, skipping pattern line')
        continue
      }

      const numberOfDashes = hatchPatternLine.dashLengths.length

      // A dash length of 0 is AutoCAD's "dot" marker: a zero-length element
      // that draws a small mark and consumes no along-line distance. Pass it
      // through unchanged -- substituting a length here (as a fraction of
      // the pattern's total length) turned dots into dashes that grew with
      // pattern density (#728). The shader (`getPatternIndex` in
      // AcTrHatchPatternShaders) gives zero-length entries a hittable,
      // thickness-sized window so they still render.
      const dashLengths: number[] = []
      let patternLength = 0
      for (let i = 0; i < numberOfDashes; ++i) {
        dashLengths[i] = hatchPatternLine.dashLengths[i]
        patternLength += Math.abs(dashLengths[i])
      }

      // fill 0 for extra pattern segments in case a pattern doesn't have maxPatternSegmentCount segments
      for (let i = numberOfDashes; i < maxPatternSegmentCount; ++i) {
        dashLengths[i] = 0
      }

      // Keep (v_pos - base) small after geometry origin-shift. Pattern bases are
      // often near WCS 0 while verts are rebased to a far local origin.
      wrapPatternBaseToLocalFrame(
        base,
        offset,
        hatchPatternLine.angle,
        style.patternAngle,
        patternLength
      )

      patternLines.push({
        angle: hatchPatternLine.angle,
        base,
        offset,
        dashLengths,
        patternLength
      })
    }

    const backgroundRgb = this.resolveHatchBackgroundRgb(traits, style)
    const material = createHatchPatternShaderMaterial(
      patternLines,
      style.patternAngle,
      AcTrMaterialManager.CameraZoomUniform,
      new THREE.Color(rgb),
      0,
      threeSide,
      backgroundRgb != null ? new THREE.Color(backgroundRgb) : null
    )
    material.defines = {
      MAX_PATTERN_SEGMENT_COUNT: maxPatternSegmentCount
    }
    return material
  }

  /**
   * Resolves {@link AcGiHatchStyle.backgroundColor} to a packed RGB, or
   * `undefined` when the hatch has no pattern background (transparent gaps).
   */
  private resolveHatchBackgroundRgb(
    traits: AcGiSubEntityTraits,
    style: AcGiSubEntityTraits['fillType']
  ): number | undefined {
    const background = this.reviveHatchBackgroundColor(style.backgroundColor)
    if (!background || background.colorMethod === AcCmColorMethod.None) {
      return undefined
    }
    return acgiResolveSubEntityTraitsRgbFromBackground(
      { ...traits, color: background },
      this.options.currentBackgroundColor
    )
  }

  /**
   * Restores an {@link AcCmColor} after {@link deepClone} stripped its
   * prototype (enumerable `_colorMethod` / `_value` only). Without this,
   * rematerialized hatch backgrounds resolve as ByLayer white.
   */
  private reviveHatchBackgroundColor(
    background: AcGiSubEntityTraits['fillType']['backgroundColor']
  ) {
    if (!background) {
      return undefined
    }
    if (typeof background.clone === 'function') {
      return background
    }
    // deepClone leftovers are plain objects with enumerable private fields.
    const raw = background as unknown as {
      _colorMethod?: number
      _value?: number
    }
    if (typeof raw._colorMethod === 'number') {
      return new AcCmColor(raw._colorMethod, raw._value)
    }
    return undefined
  }

  private createMeshBasicMaterial(
    rgb: number,
    side: THREE.Side
  ): THREE.Material {
    return new THREE.MeshBasicMaterial({ color: rgb, side })
  }

  /**
   * Build a deterministic caching key based on traits and options.
   *
   * Three partitioning dimensions beyond colour/layer/pattern:
   *
   * - `side`: `'back'` variant goes in a separate key so mirrored
   *   fills don't steal the front-side material of the common path.
   * - `drawOrder`: hatch fills must not share a material instance with
   *   line-like fill meshes (wide polylines, text glyphs) because the
   *   batcher groups by material id and applies one `renderOrder` tier
   *   per batch.
   *
   * All suffixes are appended only when they differ from the default,
   * keeping existing keys stable and avoiding unnecessary cache
   * fragmentation on the common path.
   */
  protected buildKey(
    traits: AcGiSubEntityTraits,
    options: AcTrFillMaterialOptions
  ): string {
    const style = traits.fillType
    const sideSuffix = options.side === 'back' ? '_back' : ''
    const drawOrderSuffix = this.buildDrawOrderSuffix(traits)
    const bgFillSuffix = traits.isBackgroundFill ? '_bgfill' : ''
    const colorKey = this.buildKeyColorSegment(traits)
    // Use colour semantics + layer + rebaseOffset + pattern info for key
    if (style.gradient) {
      const gradient = style.gradient
      const bounds = normalizeGradientBounds(options.gradientBounds)
      return [
        'gradient',
        traits.layer,
        colorKey,
        gradient.name || 'LINEAR',
        gradient.angle ?? 0,
        gradient.shift ?? 0,
        gradient.oneColorMode ? 1 : 0,
        gradient.shadeTintValue ?? 0,
        gradient.startColor ?? '',
        gradient.endColor ?? '',
        bounds.minX,
        bounds.minY,
        bounds.maxX,
        bounds.maxY,
        `a${this.transparencyKey(traits)}`,
        sideSuffix,
        drawOrderSuffix,
        bgFillSuffix
      ].join('_')
    }

    const isSolid = !style.definitionLines || style.definitionLines.length === 0
    const alphaKey = this.transparencyKey(traits)
    const hatchBgKey = this.hatchBackgroundKey(style)
    if (isSolid) {
      return `solid_${traits.layer}_${colorKey}_a${alphaKey}${sideSuffix}${drawOrderSuffix}${bgFillSuffix}`
    }

    const patternHash = style.definitionLines
      .map(pl => {
        if (!this.isValidDefinitionLine(pl)) {
          return 'invalid'
        }

        const dash = pl.dashLengths!.join(',')
        const angle = Number.isFinite(pl.angle) ? pl.angle : 0
        const baseX = pl.base!.x!
        const baseY = pl.base!.y!
        const offsetX = pl.offset!.x!
        const offsetY = pl.offset!.y!
        return `${dash}@${angle},${baseX},${baseY},${offsetX},${offsetY}`
      })
      .join('|')

    return [
      'hatch',
      traits.layer,
      colorKey,
      style.patternAngle,
      options.rebaseOffset.x,
      options.rebaseOffset.y,
      patternHash,
      `a${alphaKey}`,
      hatchBgKey,
      sideSuffix,
      drawOrderSuffix,
      bgFillSuffix
    ].join('_')
  }

  private hatchBackgroundKey(style: AcGiSubEntityTraits['fillType']): string {
    const background = this.reviveHatchBackgroundColor(style.backgroundColor)
    if (!background || background.colorMethod === AcCmColorMethod.None) {
      return 'hbg0'
    }
    return `hbg_${background.toString()}`
  }

  private transparencyKey(traits: AcGiSubEntityTraits): number {
    const alpha = traits.transparency?.alpha
    return typeof alpha === 'number' ? alpha : 255
  }

  /**
   * Normalizes one hatch pattern definition line in-place and validates it.
   *
   * DXF payloads occasionally contain partial pattern-line records. To keep
   * hatch rendering resilient, this method applies fallback defaults:
   * - `base` missing  -> `{ x: 0, y: 0 }`
   * - `offset` missing -> `{ x: 0, y: 0 }`
   * - `angle` missing  -> `0`
   *
   * `dashLengths` must still be an array; when absent or malformed, the line is
   * considered invalid and the caller can fall back to solid fill rendering.
   *
   * @param line Candidate value read from hatch pattern data.
   * @returns `true` when the line is usable for hatch shader generation.
   */
  private isValidDefinitionLine(line: AcGiHatchPatternLine) {
    if (!line || typeof line !== 'object') return false
    const mutable = line as AcGiHatchPatternLine & {
      angle?: unknown
      dashLengths?: unknown
      base?: { x?: unknown; y?: unknown } | null
      offset?: { x?: unknown; y?: unknown } | null
    }

    if (!Array.isArray(mutable.dashLengths)) return false

    mutable.base = {
      x: this.toFiniteNumber(mutable.base?.x, 0),
      y: this.toFiniteNumber(mutable.base?.y, 0)
    }
    mutable.offset = {
      x: this.toFiniteNumber(mutable.offset?.x, 0),
      y: this.toFiniteNumber(mutable.offset?.y, 0)
    }
    mutable.angle = this.toFiniteNumber(mutable.angle, 0)
    mutable.dashLengths = mutable.dashLengths.map(item =>
      this.toFiniteNumber(item, 0)
    )

    return true
  }

  private toFiniteNumber(value: unknown, fallback = 0): number {
    return Number.isFinite(value) ? (value as number) : fallback
  }
}
