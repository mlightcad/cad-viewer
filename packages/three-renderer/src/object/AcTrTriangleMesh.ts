import { AcGiSubEntityTraits } from '@mlightcad/data-model'
import * as THREE from 'three'

import type { AcTrDrawMode } from '../draw/AcTrDrawMode.js'
import { AcTrRenderContext } from '../renderer/AcTrRenderContext.js'
import { AcTrEntity } from './AcTrEntity.js'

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
    geometry.setIndex(new THREE.BufferAttribute(indices, 1))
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
    // Reuse only the resolved color and opacity. The CAD fill material applies
    // slope-scaled polygon offsets for flat draw-order stacking, which would
    // push sloped 3D triangles behind neighbouring surfaces and cut them into
    // jagged pieces.
    const fillMaterial = this.styleManager.getFillMaterial(
      fillTraits
    ) as THREE.MeshBasicMaterial
    const material = new THREE.MeshBasicMaterial({
      color: fillMaterial.color,
      opacity: fillMaterial.opacity,
      transparent: fillMaterial.transparent,
      side: THREE.DoubleSide
    })
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.copy(localOrigin)
    mesh.frustumCulled = false
    this.add(mesh)
    this.wcsBbox = box
    this.finalizeLeafDrawables()
  }

  // Depth-tested 3D meshes must not go through the flat, draw-order based batches
  override resolveDrawMode(): AcTrDrawMode {
    return 'unbatch'
  }
}
