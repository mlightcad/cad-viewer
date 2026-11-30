import {
  AcTrLinePatternShaders,
  type AcTrPatternLine,
  createGradientHatchShaderMaterialFromUniforms,
  createHatchPatternShaderMaterial,
  wrapPatternBaseToLocalFrame
} from '@mlightcad/three-renderer'
import * as THREE from 'three'
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js'

import { acexHtmlCopyFloat32Range } from './AcExHtmlBatchBuffers.js'
import {
  acexHtmlCreateTextureFromExportedBytes,
  acexHtmlReleaseExportedTextureBytes
} from './AcExHtmlMeshTextureExport.js'
import type {
  AcExHtmlGradientFill,
  AcExHtmlHatchPattern,
  AcExHtmlHatchPatternLine,
  AcExHtmlLineBatch,
  AcExHtmlLinePattern,
  AcExHtmlMeshBatch
} from './AcExHtmlSnapshotTypes.js'

/** Shared camera zoom uniform updated by the offline HTML viewer. */
export const AcExHtmlCameraZoomUniform = { value: 1.0 }

function asShaderMaterial(
  material: THREE.Material
): THREE.ShaderMaterial | undefined {
  const candidate = material as THREE.ShaderMaterial
  if (
    candidate.isShaderMaterial === true ||
    material.type === 'ShaderMaterial'
  ) {
    return candidate
  }
  return undefined
}

/**
 * Reads a serialized linetype from a live export-time shader material.
 */
export function acexHtmlExtractLinePattern(
  material: THREE.Material
): AcExHtmlLinePattern | undefined {
  const shaderMaterial = asShaderMaterial(material)
  if (!shaderMaterial) {
    return undefined
  }
  const patternUniform = shaderMaterial.uniforms.pattern
  const patternLengthUniform = shaderMaterial.uniforms.patternLength
  if (!patternUniform || !patternLengthUniform) {
    return undefined
  }
  const pattern = patternUniform.value as number[] | undefined
  if (!Array.isArray(pattern) || pattern.length === 0) {
    return undefined
  }
  return {
    pattern: [...pattern],
    patternLength: Number(patternLengthUniform.value),
    viewportScale: Number(shaderMaterial.uniforms.u_viewportScale?.value ?? 1)
  }
}

/**
 * Reads a serialized hatch pattern from a live export-time shader material.
 */
export function acexHtmlExtractHatchPattern(
  material: THREE.Material
): AcExHtmlHatchPattern | undefined {
  const shaderMaterial = asShaderMaterial(material)
  if (!shaderMaterial) {
    return undefined
  }
  const patternLinesUniform = shaderMaterial.uniforms.u_patternLines
  if (!patternLinesUniform) {
    return undefined
  }
  const patternLines = patternLinesUniform.value as
    | Array<{
        angle: number
        base: THREE.Vector2
        offset: THREE.Vector2
        dashLengths: number[]
        patternLength: number
      }>
    | undefined
  if (!Array.isArray(patternLines) || patternLines.length === 0) {
    return undefined
  }
  const hasBackground =
    Number(shaderMaterial.uniforms.u_hasBackground?.value ?? 0) > 0.5
  const backgroundUniform = shaderMaterial.uniforms.u_backgroundColor
    ?.value as THREE.Color | undefined
  const backgroundColor =
    hasBackground && backgroundUniform?.getHex
      ? backgroundUniform.getHex()
      : undefined
  return {
    patternAngle: Number(shaderMaterial.uniforms.u_patternAngle?.value ?? 0),
    patternLines: patternLines.map(serializeHatchPatternLine),
    ...(backgroundColor != null ? { backgroundColor } : {})
  }
}

/**
 * Reads a serialized gradient fill from a live export-time shader material.
 */
export function acexHtmlExtractGradientFill(
  material: THREE.Material
): AcExHtmlGradientFill | undefined {
  const shaderMaterial = asShaderMaterial(material)
  if (!shaderMaterial) {
    return undefined
  }
  if (shaderMaterial.uniforms.u_patternLines) {
    return undefined
  }
  const startColor = shaderMaterial.uniforms.u_startColor?.value as
    | THREE.Color
    | undefined
  const endColor = shaderMaterial.uniforms.u_endColor?.value as
    | THREE.Color
    | undefined
  const gradientTypeUniform = shaderMaterial.uniforms.u_gradientType
  if (!startColor?.getHex || gradientTypeUniform == null) {
    return undefined
  }
  return {
    startColor: startColor.getHex(),
    endColor: endColor?.getHex?.() ?? startColor.getHex(),
    angle: Number(shaderMaterial.uniforms.u_angle?.value ?? 0),
    shift: Number(shaderMaterial.uniforms.u_shift?.value ?? 0),
    gradientType: Number(gradientTypeUniform.value)
  }
}

function serializeHatchPatternLine(line: {
  angle: number
  base: THREE.Vector2
  offset: THREE.Vector2
  dashLengths: number[]
  patternLength: number
}): AcExHtmlHatchPatternLine {
  return {
    angle: line.angle,
    base: [line.base.x, line.base.y],
    offset: [line.offset.x, line.offset.y],
    dashLengths: [...line.dashLengths],
    patternLength: line.patternLength
  }
}

function deserializeHatchPatternLine(
  line: AcExHtmlHatchPatternLine
): AcTrPatternLine {
  return {
    angle: line.angle,
    base: new THREE.Vector2(line.base[0], line.base[1]),
    offset: new THREE.Vector2(line.offset[0], line.offset[1]),
    dashLengths: [...line.dashLengths],
    patternLength: line.patternLength
  }
}

/**
 * Computes cumulative `lineDistance` values for line-segment geometry.
 */
export function acexHtmlComputeLineDistancesForSegments(
  positions: Float32Array
): Float32Array {
  const vertexCount = positions.length / 3
  if (vertexCount < 2) {
    return new Float32Array(0)
  }
  const lineDistances = new Float32Array(vertexCount)
  for (let i = 0; i < vertexCount; i += 2) {
    if (i === 0) {
      lineDistances[i] = 0
    } else {
      lineDistances[i] = lineDistances[i - 1]!
    }
    const x1 = positions[i * 3]!
    const y1 = positions[i * 3 + 1]!
    const z1 = positions[i * 3 + 2] ?? 0
    const x2 = positions[(i + 1) * 3]!
    const y2 = positions[(i + 1) * 3 + 1]!
    const z2 = positions[(i + 1) * 3 + 2] ?? 0
    const dx = x2 - x1
    const dy = y2 - y1
    const dz = z2 - z1
    lineDistances[i + 1] =
      lineDistances[i]! + Math.sqrt(dx * dx + dy * dy + dz * dz)
  }
  return lineDistances
}

/**
 * Copies the `lineDistance` attribute honoring the geometry draw range.
 */
export function acexHtmlExportLineDistanceSlice(
  geometry: THREE.BufferGeometry
): Float32Array | undefined {
  const lineDistanceAttr = geometry.getAttribute('lineDistance') as
    | THREE.BufferAttribute
    | undefined
  if (!lineDistanceAttr || lineDistanceAttr.count === 0) {
    return undefined
  }

  const indexAttr = geometry.getIndex()
  if (indexAttr) {
    const array = lineDistanceAttr.array as ArrayLike<number>
    return acexHtmlCopyFloat32Range(array, 0, lineDistanceAttr.count)
  }

  const drawRange = geometry.drawRange
  const total = lineDistanceAttr.count
  const vertexStart = Math.max(0, Math.min(Math.floor(drawRange.start), total))
  const available = Math.max(0, total - vertexStart)
  const drawCount =
    !Number.isFinite(drawRange.count) || drawRange.count <= 0
      ? available
      : Math.min(Math.floor(drawRange.count), available)
  if (drawCount <= 0) {
    return undefined
  }

  const array = lineDistanceAttr.array as ArrayLike<number>
  return acexHtmlCopyFloat32Range(array, vertexStart, drawCount)
}

/**
 * Copies a per-vertex buffer attribute honoring the geometry draw range.
 */
export function acexHtmlExportVertexAttributeSlice(
  geometry: THREE.BufferGeometry,
  attributeName: string
): Float32Array | undefined {
  const attribute = geometry.getAttribute(attributeName) as
    | THREE.BufferAttribute
    | undefined
  if (!attribute || attribute.count === 0) {
    return undefined
  }

  const itemSize = attribute.itemSize
  const indexAttr = geometry.getIndex()
  if (indexAttr) {
    const array = attribute.array as ArrayLike<number>
    return acexHtmlCopyFloat32Range(array, 0, attribute.count * itemSize)
  }

  const drawRange = geometry.drawRange
  const total = attribute.count
  const vertexStart = Math.max(0, Math.min(Math.floor(drawRange.start), total))
  const available = Math.max(0, total - vertexStart)
  const drawCount =
    !Number.isFinite(drawRange.count) || drawRange.count <= 0
      ? available
      : Math.min(Math.floor(drawRange.count), available)
  if (drawCount <= 0) {
    return undefined
  }

  const array = attribute.array as ArrayLike<number>
  return acexHtmlCopyFloat32Range(array, vertexStart * itemSize, drawCount * itemSize)
}

/**
 * Creates a viewer material for one exported line batch.
 */
export function acexHtmlCreateViewerLineMaterial(
  batch: AcExHtmlLineBatch,
  resolution?: THREE.Vector2
): THREE.Material {
  if (batch.lineWidth != null && batch.lineWidth > 0) {
    const material = new LineMaterial({
      color: batch.color,
      linewidth: batch.lineWidth
    })
    if (resolution) {
      material.resolution.copy(resolution)
    }
    return material
  }
  if (batch.linePattern) {
    return AcTrLinePatternShaders.createLineShaderMaterialFromScaledPattern(
      batch.linePattern.pattern,
      batch.linePattern.patternLength,
      batch.color,
      batch.linePattern.viewportScale,
      AcExHtmlCameraZoomUniform
    )
  }
  return new THREE.LineBasicMaterial({ color: batch.color })
}

/**
 * Creates a viewer material for one exported point batch.
 */
export function acexHtmlCreateViewerPointsMaterial(
  batch: AcExHtmlMeshBatch
): THREE.PointsMaterial {
  return new THREE.PointsMaterial({
    color: batch.color,
    size: 1,
    sizeAttenuation: false
  })
}

/**
 * Re-aligns hatch pattern coordinates after hatch meshes were world-baked
 * during batch-group cloning (pattern fills stay on the unbatched draw path).
 *
 * The hatch shader always samples a line using `patternLine.angle +
 * u_patternAngle` as the line's total direction (see
 * `AcTrHatchPatternShaders`'s `rotate(v_pos - base, -(patternLine.angle +
 * u_patternAngle))`, and `wrapPatternBaseToLocalFrame`'s `totalAngle =
 * lineAngle + patternAngle`), and `offset`/dash lengths are defined relative
 * to that same total-angle frame. Three things follow from that:
 *
 * 1. The block rotation must be added to the angle sum exactly once -- here
 *    it is folded into `line.angle` only, leaving `patternAngle` untouched,
 *    rather than added to both (which double-counted it).
 * 2. `offset` lives in the frame rotated by `-(line.angle + patternAngle)`
 *    from object space. It must be rotated back to object space, passed
 *    through the matrix's linear part, then rotated into the *new*
 *    total-angle frame -- not transformed with the matrix directly, which
 *    applies the rotation component a second time.
 * 3. Dash lengths are measured along that same physical direction, so they
 *    must scale by the matrix's stretch factor along it (a block scaled 2x
 *    keeps the original dash period otherwise).
 */
export function acexHtmlTransformHatchPatternToWorldSpace(
  pattern: AcExHtmlHatchPattern,
  matrixElements: number[]
): AcExHtmlHatchPattern {
  const m00 = matrixElements[0]!
  const m10 = matrixElements[1]!
  const m01 = matrixElements[4]!
  const m11 = matrixElements[5]!
  const tx = matrixElements[12]!
  const ty = matrixElements[13]!

  const rotation = Math.atan2(m10, m00)

  const transformPoint = (x: number, y: number): [number, number] => [
    m00 * x + m01 * y + tx,
    m10 * x + m11 * y + ty
  ]
  const applyLinear = (x: number, y: number): [number, number] => [
    m00 * x + m01 * y,
    m10 * x + m11 * y
  ]
  const rotate = (x: number, y: number, angle: number): [number, number] => {
    const c = Math.cos(angle)
    const s = Math.sin(angle)
    return [c * x - s * y, s * x + c * y]
  }

  return {
    patternAngle: pattern.patternAngle,
    patternLines: pattern.patternLines.map(line => {
      const oldTotalAngle = line.angle + pattern.patternAngle
      const newAngle = line.angle + rotation
      const newTotalAngle = newAngle + pattern.patternAngle

      const [dirX, dirY] = applyLinear(
        Math.cos(oldTotalAngle),
        Math.sin(oldTotalAngle)
      )
      const scale = Math.hypot(dirX, dirY)

      const [offsetObjX, offsetObjY] = rotate(
        line.offset[0],
        line.offset[1],
        oldTotalAngle
      )
      const [offsetWorldX, offsetWorldY] = applyLinear(offsetObjX, offsetObjY)
      const offset = rotate(offsetWorldX, offsetWorldY, -newTotalAngle)

      return {
        angle: newAngle,
        base: transformPoint(line.base[0], line.base[1]),
        offset,
        dashLengths: line.dashLengths.map(d => d * scale),
        patternLength: line.patternLength * scale
      }
    }),
    ...(pattern.backgroundColor != null
      ? { backgroundColor: pattern.backgroundColor }
      : {})
  }
}

/**
 * Moves a world-space hatch pattern into the same local frame as rebased mesh
 * vertices (`batch.offset`), then period-wraps each line base so the offline
 * hatch shader keeps float32 precision at large survey coordinates.
 *
 * {@link AcExHtmlHatchPatternLine.offset} is already in the hatch-shader uniform
 * frame (rotated by `-line.angle` when the live material was built, then
 * optionally transformed by {@link acexHtmlTransformHatchPatternToWorldSpace}). Do
 * **not** rotate it again before {@link wrapPatternBaseToLocalFrame} — that
 * helper expects the pre-rotated offset, matching
 * `AcTrFillMaterialManager.createHatchShaderMaterial`.
 */
export function acexHtmlRebaseHatchPatternToLocalOffset(
  pattern: AcExHtmlHatchPattern,
  offset: [number, number, number]
): AcExHtmlHatchPattern {
  return {
    patternAngle: pattern.patternAngle,
    patternLines: pattern.patternLines.map(line => {
      const base = new THREE.Vector2(
        line.base[0] - offset[0],
        line.base[1] - offset[1]
      )
      // Shader-frame offset from acexHtmlExtractHatchPattern / world transform — already
      // rotated by -line.angle; pass through to wrapPatternBaseToLocalFrame.
      const patternOffset = new THREE.Vector2(line.offset[0], line.offset[1])
      wrapPatternBaseToLocalFrame(
        base,
        patternOffset,
        line.angle,
        pattern.patternAngle,
        line.patternLength
      )
      return {
        angle: line.angle,
        base: [base.x, base.y] as [number, number],
        offset: [line.offset[0], line.offset[1]] as [number, number],
        dashLengths: [...line.dashLengths],
        patternLength: line.patternLength
      }
    }),
    ...(pattern.backgroundColor != null
      ? { backgroundColor: pattern.backgroundColor }
      : {})
  }
}

/** Optional hooks when building viewer materials from exported mesh batches. */
export interface AcExHtmlViewerMeshMaterialOptions {
  /**
   * Called after an async IMAGE/OLE texture becomes ready. Offline viewers should
   * pass their `render()` so the mesh is not stuck at opacity 0 until the next
   * pan/zoom.
   */
  onTextureLoad?: () => void
}

/**
 * Creates a viewer material for one exported mesh batch.
 */
export function acexHtmlCreateViewerMeshMaterial(
  batch: AcExHtmlMeshBatch,
  options: AcExHtmlViewerMeshMaterialOptions = {}
): THREE.Material {
  if (batch.hatchPattern && batch.hatchPattern.patternLines.length > 0) {
    try {
      const patternLines = batch.hatchPattern.patternLines.map(
        deserializeHatchPatternLine
      )
      const hatchBackground =
        batch.hatchPattern.backgroundColor != null
          ? new THREE.Color(batch.hatchPattern.backgroundColor)
          : null
      return createHatchPatternShaderMaterial(
        patternLines,
        batch.hatchPattern.patternAngle,
        AcExHtmlCameraZoomUniform,
        new THREE.Color(batch.color),
        0,
        (batch.side ?? THREE.FrontSide) as THREE.Side,
        hatchBackground
      )
    } catch {
      // Fall back to a solid fill if pattern shader creation fails.
    }
  }
  if (
    batch.gradientFill &&
    batch.gradientPositions &&
    batch.gradientPositions.length >= 2
  ) {
    try {
      return createGradientHatchShaderMaterialFromUniforms(
        batch.gradientFill,
        (batch.side ?? THREE.FrontSide) as THREE.Side
      )
    } catch {
      // Fall back to a solid fill if gradient shader creation fails.
    }
  }
  if (batch.texture && batch.uvs && batch.uvs.length >= 2) {
    // Stay invisible until the blob texture decodes — otherwise MeshBasicMaterial
    // shows a solid white fill (same class of bug as live AcTrImage placeholders).
    const material = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      depthWrite: false
    })
    material.map = acexHtmlCreateTextureFromExportedBytes(batch.texture, {
      onLoad: () => {
        // PNG/JPEG bytes are no longer needed once the GPU texture exists.
        acexHtmlReleaseExportedTextureBytes(batch.texture)
        material.opacity = 1
        material.depthWrite = true
        material.needsUpdate = true
        options.onTextureLoad?.()
      }
    })
    return material
  }
  return new THREE.MeshBasicMaterial({
    color: batch.color,
    side: THREE.DoubleSide
  })
}
