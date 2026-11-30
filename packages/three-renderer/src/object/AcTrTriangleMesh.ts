import { AcGiSubEntityTraits } from '@mlightcad/data-model'
import * as THREE from 'three'

import type { AcTrDrawMode } from '../draw/AcTrDrawMode.js'
import { AcTrRenderContext } from '../renderer/AcTrRenderContext.js'
import { getSceneDrawableUserData } from '../util/AcTrObjectUserData.js'
import { AcTrEntity } from './AcTrEntity.js'

/**
 * Indexed triangle mesh for SubD MESH (and similar) entities.
 *
 * Positions stay in double precision until they are rebased around the mesh
 * AABB centre so GPU float32 buffers keep local precision. The drawable is
 * always unbatched: flat draw-order Z stacking would distort true 3D depth.
 */
export class AcTrTriangleMesh extends AcTrEntity {
  constructor(
    positions: Float64Array,
    indices: Uint32Array,
    traits: AcGiSubEntityTraits,
    context: AcTrRenderContext
  ) {
    super(context)

    if (
      positions.length === 0 ||
      positions.length % 3 !== 0 ||
      indices.length === 0 ||
      indices.length % 3 !== 0
    ) {
      throw new RangeError('Triangle mesh requires XYZ vertices and triangles')
    }

    const vertexCount = positions.length / 3
    for (const index of indices) {
      if (index >= vertexCount) {
        throw new RangeError('Triangle mesh index is outside the vertex array')
      }
    }

    const box = new THREE.Box3()
    const point = new THREE.Vector3()
    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i]!
      const y = positions[i + 1]!
      const z = positions[i + 2]!
      if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) {
        throw new RangeError('Triangle mesh positions must be finite')
      }
      box.expandByPoint(point.set(x, y, z))
    }

    const localOrigin = box.getCenter(new THREE.Vector3())

    const localPositions = new Float32Array(positions.length)
    for (let i = 0; i < positions.length; i += 3) {
      localPositions[i] = positions[i]! - localOrigin.x
      localPositions[i + 1] = positions[i + 1]! - localOrigin.y
      localPositions[i + 2] = positions[i + 2]! - localOrigin.z
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(localPositions, 3)
    )
    // Copy indices so later mutation of the caller's buffer cannot corrupt GPU
    // state. `setIndex` picks Uint16/Uint32 from the array type.
    geometry.setIndex(indices.slice())
    geometry.computeBoundingBox()
    geometry.computeBoundingSphere()

    const fillTraits = {
      ...traits,
      fillType: {
        solidFill: true,
        patternAngle: 0,
        definitionLines: []
      }
    }
    // Resolve colour / ByLayer metadata through the fill cache, then keep a
    // private DoubleSide clone. Cache entries stay FrontSide for 2D fills;
    // mutating them would cull the back faces of closed or mirrored meshes.
    // {@link AcTrBatchedGroup} re-adapts DoubleSide clones when a layer rebind
    // swaps in a cache material so ByLayer colour updates keep working.
    const fillMaterial = this.styleManager.getFillMaterial(fillTraits)
    const material = fillMaterial.clone()
    material.side = THREE.DoubleSide
    material.polygonOffset = false
    material.polygonOffsetFactor = 0
    material.polygonOffsetUnits = 0
    material.depthTest = true

    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.copy(localOrigin)
    getSceneDrawableUserData(mesh).styleMaterialId = fillMaterial.id
    this.add(mesh)
    this.wcsBbox = box
    this.finalizeLeafDrawables()
  }

  // Depth-tested 3D meshes must not go through the flat, draw-order based batches
  override resolveDrawMode(): AcTrDrawMode {
    return 'unbatch'
  }
}
