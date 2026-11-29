import * as THREE from 'three'

import { AcTrBatchedGroup } from '../src/batch/AcTrBatchedGroup'
import { RTE_REBASE_THRESHOLD } from '../src/draw/AcTrBatchDrawPolicy'
import { AcTrEntity } from '../src/object/AcTrEntity'
import { AcTrRenderContext } from '../src/renderer/AcTrRenderContext'
import { HIGHLIGHT_SELECT_COLOR } from '../src/util/AcTrMaterialUtil'
import {
  getObjectUserData,
  getSceneDrawableUserData
} from '../src/util/AcTrObjectUserData'

function createEntity(
  objectId: string,
  ...drawables: THREE.Object3D[]
): AcTrEntity {
  const entity = new AcTrEntity(new AcTrRenderContext())
  entity.objectId = objectId
  entity.visible = true
  for (const drawable of drawables) {
    entity.add(drawable)
  }
  return entity
}

function createGlyphMesh(localMinX: number, width = 4, height = 2) {
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [
        localMinX,
        0,
        0,
        localMinX + width,
        0,
        0,
        localMinX + width,
        height,
        0,
        localMinX,
        height,
        0
      ],
      3
    )
  )
  geometry.setIndex([0, 1, 2, 0, 2, 3])
  return new THREE.Mesh(geometry, new THREE.MeshBasicMaterial())
}

function createPlacementRoot(
  insertion: THREE.Vector3Like,
  glyphOffsets: number[]
) {
  const placementRoot = new THREE.Group()
  placementRoot.position.set(insertion.x, insertion.y, insertion.z ?? 0)
  for (const offset of glyphOffsets) {
    placementRoot.add(createGlyphMesh(offset))
  }
  placementRoot.updateMatrixWorld(true)
  return placementRoot
}

function findUnbatchedPlacementClone(group: AcTrBatchedGroup) {
  let clone: THREE.Object3D | undefined
  group.traverse(child => {
    if (clone || !(child instanceof THREE.Group)) {
      return
    }
    const meshChildren = child.children.filter(
      grandchild => grandchild instanceof THREE.Mesh
    )
    if (meshChildren.length < 2) {
      return
    }
    if (
      Math.max(Math.abs(child.position.x), Math.abs(child.position.y)) <
      RTE_REBASE_THRESHOLD
    ) {
      return
    }
    clone = child
  })
  return clone
}

describe('AcTrBatchedGroup unbatched operations', () => {
  it('selects and unselects an unbatched placement root in place', () => {
    const group = new AcTrBatchedGroup()
    const placementRoot = createPlacementRoot(
      { x: RTE_REBASE_THRESHOLD + 100, y: 3_000_000, z: 0 },
      [0, 8]
    )
    getSceneDrawableUserData(placementRoot).noBatch = true
    getSceneDrawableUserData(placementRoot).bboxIntersectionCheck = true

    group.addEntity(createEntity('mtext-1', placementRoot))
    group.select('mtext-1')

    const selectedGroup = group.children[1] as THREE.Group
    expect(selectedGroup.children).toHaveLength(0)
    const clonedRoot = findUnbatchedPlacementClone(group)
    expect(clonedRoot).toBeDefined()
    const mesh = clonedRoot!.children[0] as THREE.Mesh
    expect(getObjectUserData(mesh).originalMaterial).toBeDefined()
    expect((mesh.material as THREE.MeshBasicMaterial).color.getHex()).toBe(
      HIGHLIGHT_SELECT_COLOR.getHex()
    )

    group.unselect('mtext-1')
    expect(selectedGroup.children).toHaveLength(0)
    expect(getObjectUserData(mesh).originalMaterial).toBeUndefined()
  })

  it('restores unbatched materials on unselect without disposing shared highlight materials', () => {
    const group = new AcTrBatchedGroup()
    const placementRoot = createPlacementRoot(
      { x: RTE_REBASE_THRESHOLD + 100, y: 3_000_000, z: 0 },
      [0, 8]
    )
    getSceneDrawableUserData(placementRoot).noBatch = true

    group.addEntity(createEntity('mtext-1', placementRoot))
    group.select('mtext-1')

    const clonedRoot = findUnbatchedPlacementClone(group)
    const mesh = clonedRoot!.children[0] as THREE.Mesh
    const originalMaterial = getObjectUserData(mesh).originalMaterial as
      | THREE.Material
      | undefined
    expect(originalMaterial).toBeDefined()

    group.unselect('mtext-1')
    expect(mesh.material).toBe(originalMaterial)
  })

  it('removes unbatched entities and clears selection highlights', () => {
    const group = new AcTrBatchedGroup()
    const line = createUnbatchedLine()
    group.addEntity(createEntity('line-1', line))
    group.select('line-1')

    expect(group.hasEntity('line-1')).toBe(true)
    expect(group.removeEntity('line-1')).toBe(true)
    expect(group.hasEntity('line-1')).toBe(false)
    expect((group.children[1] as THREE.Group).children).toHaveLength(0)
    expect(group.stats.unbatched.count).toBe(0)
  })

  it('uses bbox intersection for unbatched drawables flagged with bboxIntersectionCheck', () => {
    const group = new AcTrBatchedGroup()
    const insertion = {
      x: RTE_REBASE_THRESHOLD + 100,
      y: 3_000_000,
      z: 0
    }
    const placementRoot = createPlacementRoot(insertion, [0, 8])
    getSceneDrawableUserData(placementRoot).noBatch = true
    getSceneDrawableUserData(placementRoot).bboxIntersectionCheck = true

    group.addEntity(createEntity('mtext-1', placementRoot))

    const clonedRoot = findUnbatchedPlacementClone(group)
    expect(clonedRoot).toBeDefined()
    if (!clonedRoot) {
      return
    }

    const raycaster = new THREE.Raycaster()
    const center = new THREE.Vector3(
      insertion.x + 6,
      insertion.y + 1,
      insertion.z ?? 0
    )
    raycaster.set(
      new THREE.Vector3(center.x, center.y, center.z + 100),
      new THREE.Vector3(0, 0, -1)
    )

    expect(raycaster.intersectObject(clonedRoot, true)).toHaveLength(0)
    expect(group.isIntersectWith('mtext-1', raycaster)).toBe(true)
  })

  it('keeps a scaled INSERT matrix on an unbatched image mesh', () => {
    const group = new AcTrBatchedGroup()
    const mesh = createGlyphMesh(2728, 14861, 1630)
    getSceneDrawableUserData(mesh).noBatch = true

    const entity = createEntity('ole-1', mesh)
    entity.position.set(-98710.99, 11790.12, 0)
    entity.scale.set(0.01, 0.01, 0.01)
    entity.updateMatrixWorld(true)

    group.addEntity(entity)

    const box = group.computeBoundingBox(new THREE.Box3())
    expect(box.min.x).toBeCloseTo(-98710.99 + 2728 * 0.01, 1)
    expect(box.max.x).toBeCloseTo(-98710.99 + (2728 + 14861) * 0.01, 1)
    expect(box.min.x).toBeLessThan(0)
    expect(box.max.x).toBeLessThan(0)
  })

  it('leaves textured IMAGE/OLE materials untinted under compare / reading mode', () => {
    const group = new AcTrBatchedGroup()
    const texture = new THREE.DataTexture(
      new Uint8Array([255, 0, 0, 255]),
      1,
      1
    )
    texture.needsUpdate = true
    const material = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      map: texture,
      transparent: true
    })
    const geometry = new THREE.PlaneGeometry(10, 10)
    const mesh = new THREE.Mesh(geometry, material)
    getSceneDrawableUserData(mesh).noBatch = true
    mesh.updateMatrixWorld(true)

    group.addEntity(createEntity('ole-textured', mesh))

    let sceneMesh: THREE.Mesh | undefined
    group.traverse(child => {
      if (
        child instanceof THREE.Mesh &&
        (child.material as THREE.MeshBasicMaterial).map
      ) {
        sceneMesh = child
      }
    })
    expect(sceneMesh).toBeDefined()
    const sceneMaterial = sceneMesh!.material as THREE.MeshBasicMaterial
    expect(sceneMaterial.color.getHex()).toBe(0xffffff)
    expect(sceneMaterial.map).toBeTruthy()

    group.setCompareDisplay({ enabled: true, baseColor: 0x000000 })

    // Still the same textured material — not a black compare clone.
    expect(sceneMesh!.material).toBe(sceneMaterial)
    expect(sceneMaterial.color.getHex()).toBe(0xffffff)
    expect(sceneMaterial.map).toBeTruthy()
    expect(getObjectUserData(sceneMesh!).originalMaterial).toBeUndefined()

    group.setCompareDisplay({ enabled: false, overrides: [] })
    expect(sceneMesh!.material).toBe(sceneMaterial)
  })

  it('unions bounds from unbatched placement-root children in computeBoundingBox', () => {
    const group = new AcTrBatchedGroup()
    const insertion = {
      x: RTE_REBASE_THRESHOLD + 100,
      y: 3_000_000,
      z: 0
    }
    const placementRoot = createPlacementRoot(insertion, [0, 8])
    getSceneDrawableUserData(placementRoot).noBatch = true

    group.addEntity(createEntity('mtext-1', placementRoot))

    const box = group.computeBoundingBox(new THREE.Box3())
    expect(box.isEmpty()).toBe(false)
    expect(box.min.x).toBeCloseTo(insertion.x, 0)
    expect(box.max.x).toBeCloseTo(insertion.x + 12, 0)
    expect(box.min.y).toBeCloseTo(insertion.y, 0)
    expect(box.max.y).toBeCloseTo(insertion.y + 2, 0)
  })
})

function createUnbatchedLine() {
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([-10, 0, 0, 10, 0, 0], 3)
  )
  geometry.setIndex([0, 1])
  const line = new THREE.LineSegments(geometry, new THREE.LineBasicMaterial())
  line.position.set(RTE_REBASE_THRESHOLD + 500, 2_000_000, 0)
  getSceneDrawableUserData(line).noBatch = true
  line.updateMatrixWorld(true)
  return line
}
