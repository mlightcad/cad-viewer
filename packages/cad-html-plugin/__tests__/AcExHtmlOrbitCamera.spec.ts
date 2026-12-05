import * as THREE from 'three'

import {
  acexHtmlCacheOrbitBounds,
  acexHtmlComputeOrbitBounds,
  acexHtmlFitOrbitCamera,
  acexHtmlFitOrbitDepth
} from '../src/AcExHtmlOrbitCamera'

describe('HTML orbit camera geometry', () => {
  it('computes visible world-space bounds including non-zero Z', () => {
    const root = new THREE.Group()
    const parent = new THREE.Group()
    parent.position.set(100, 200, 7)
    root.add(parent)

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute([1, 2, 3, 5, 6, 9], 3)
    )
    const mesh = new THREE.Mesh(geometry)
    parent.add(mesh)

    const hiddenGeometry = new THREE.BufferGeometry()
    hiddenGeometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute([1000, 1000, 1000], 3)
    )
    const hiddenMesh = new THREE.Mesh(hiddenGeometry)
    hiddenMesh.visible = false
    root.add(hiddenMesh)

    const bounds = acexHtmlComputeOrbitBounds(root, {
      minX: -10,
      minY: -10,
      maxX: 10,
      maxY: 10
    })

    expect(bounds.min.toArray()).toEqual([101, 202, 10])
    expect(bounds.max.toArray()).toEqual([105, 206, 16])
  })

  it('fits all corners inside a Z-up orthographic camera frustum', () => {
    const bounds = new THREE.Box3(
      new THREE.Vector3(-20, -10, 5),
      new THREE.Vector3(30, 40, 35)
    )
    const camera = new THREE.OrthographicCamera(-400, 400, 300, -300, 0.1, 1000)

    acexHtmlFitOrbitCamera(camera, bounds, 800, 600)

    expect(camera.up.toArray()).toEqual([0, 0, 1])
    for (const x of [bounds.min.x, bounds.max.x]) {
      for (const y of [bounds.min.y, bounds.max.y]) {
        for (const z of [bounds.min.z, bounds.max.z]) {
          const projected = new THREE.Vector3(x, y, z).project(camera)
          expect(Math.abs(projected.x)).toBeLessThan(1)
          expect(Math.abs(projected.y)).toBeLessThan(1)
          expect(projected.z).toBeGreaterThan(-1)
          expect(projected.z).toBeLessThan(1)
        }
      }
    }
  })

  it('keeps the existing viewing direction and roll when fitting new bounds', () => {
    const camera = new THREE.OrthographicCamera(-400, 400, 300, -300, 0.1, 1000)
    const direction = new THREE.Vector3(-1, 2, 3).normalize()
    camera.up.set(1, 1, 0).normalize()
    camera.position.copy(direction).multiplyScalar(100)
    camera.lookAt(0, 0, 0)
    camera.updateMatrixWorld(true)
    const screenUp = new THREE.Vector3(0, 1, 0).applyQuaternion(
      camera.quaternion
    )
    const bounds = new THREE.Box3(
      new THREE.Vector3(100, 50, 25),
      new THREE.Vector3(140, 80, 65)
    )

    const target = acexHtmlFitOrbitCamera(camera, bounds, 800, 600, direction)
    const fittedDirection = camera.position.clone().sub(target).normalize()
    const fittedUp = new THREE.Vector3(0, 1, 0).applyQuaternion(
      camera.quaternion
    )

    expect(fittedDirection.distanceTo(direction)).toBeLessThan(1e-10)
    expect(fittedUp.distanceTo(screenUp)).toBeLessThan(1e-10)
  })

  it('fits requested XY extents using only intersecting geometry depth', () => {
    const root = new THREE.Group()
    const near = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-5, -5, -3),
      new THREE.Vector3(5, 5, 7)
    ])
    const far = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(100, 100, -5000),
      new THREE.Vector3(110, 110, 5000)
    ])
    root.add(new THREE.Points(near), new THREE.Points(far))

    const bounds = acexHtmlComputeOrbitBounds(
      root,
      { minX: -2, minY: -2, maxX: 2, maxY: 2 },
      { clipToExtents: true }
    )

    expect(bounds.min.toArray()).toEqual([-2, -2, -3])
    expect(bounds.max.toArray()).toEqual([2, 2, 7])
  })

  it('keeps visible geometry on both sides of the camera in its depth range', () => {
    const camera = new THREE.OrthographicCamera(-400, 400, 300, -300, 0.1, 1000)
    camera.position.set(100, 0, 0)
    camera.up.set(0, 0, 1)
    camera.lookAt(0, 0, 0)
    camera.updateMatrixWorld(true)

    acexHtmlFitOrbitDepth(camera, new THREE.Sphere(new THREE.Vector3(), 300))

    for (const x of [-300, 300]) {
      const projected = new THREE.Vector3(x, 0, 0).project(camera)
      expect(projected.z).toBeGreaterThan(-1)
      expect(projected.z).toBeLessThan(1)
    }
  })

  it('retains visible 3D bounds after GPU upload releases CPU positions', () => {
    const root = new THREE.Group()
    const geometry = new THREE.BufferGeometry()
    const positions = new THREE.Float32BufferAttribute(
      [-5, -5, -3000, 5, 5, 3000],
      3
    )
    geometry.setAttribute('position', positions)
    const mesh = new THREE.Mesh(geometry)
    mesh.position.set(100, 200, 30)
    root.add(mesh)

    acexHtmlCacheOrbitBounds(root)
    positions.array = new Float32Array(0)
    const bounds = acexHtmlComputeOrbitBounds(root, {
      minX: 95,
      minY: 195,
      maxX: 105,
      maxY: 205
    })

    expect(bounds.min.toArray()).toEqual([95, 195, -2970])
    expect(bounds.max.toArray()).toEqual([105, 205, 3030])
  })

  it('caches hidden layers so enabling them later expands the 3D fit', () => {
    const root = new THREE.Group()
    const hidden = new THREE.Group()
    hidden.visible = false
    const geometry = new THREE.BufferGeometry()
    const positions = new THREE.Float32BufferAttribute([10, 20, 5000], 3)
    geometry.setAttribute('position', positions)
    hidden.add(new THREE.Points(geometry))
    root.add(hidden)
    acexHtmlCacheOrbitBounds(root)
    positions.array = new Float32Array(0)

    const hiddenBounds = acexHtmlComputeOrbitBounds(
      hidden,
      { minX: 0, minY: 0, maxX: 1, maxY: 1 },
      { includeHidden: true }
    )
    expect(hiddenBounds.min.toArray()).toEqual([10, 20, 5000])
    expect(hiddenBounds.max.toArray()).toEqual([10, 20, 5000])

    hidden.visible = true
    const bounds = acexHtmlComputeOrbitBounds(root, {
      minX: 0,
      minY: 0,
      maxX: 1,
      maxY: 1
    })
    expect(bounds.min.toArray()).toEqual([10, 20, 5000])
    expect(bounds.max.toArray()).toEqual([10, 20, 5000])
  })

  it('retains wide-line and later chunk bounds across repeated releases', () => {
    const root = new THREE.Group()
    const wideGeometry = new THREE.BufferGeometry()
    wideGeometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute([-1, -1, 0, 1, 1, 0], 3)
    )
    const segments = new THREE.InstancedInterleavedBuffer(
      new Float32Array([10, 20, 300, 30, 40, 500]),
      6
    )
    wideGeometry.setAttribute(
      'instanceStart',
      new THREE.InterleavedBufferAttribute(segments, 3, 0)
    )
    wideGeometry.setAttribute(
      'instanceEnd',
      new THREE.InterleavedBufferAttribute(segments, 3, 3)
    )
    root.add(new THREE.Mesh(wideGeometry))
    acexHtmlCacheOrbitBounds(root)
    segments.array = new Float32Array(0)

    const laterGeometry = new THREE.BufferGeometry()
    const laterPositions = new THREE.Float32BufferAttribute([-20, -40, -700], 3)
    laterGeometry.setAttribute('position', laterPositions)
    root.add(new THREE.Points(laterGeometry))
    acexHtmlCacheOrbitBounds(root)
    laterPositions.array = new Float32Array(0)
    acexHtmlCacheOrbitBounds(root)

    const bounds = acexHtmlComputeOrbitBounds(root, {
      minX: 0,
      minY: 0,
      maxX: 1,
      maxY: 1
    })
    expect(bounds.min.toArray()).toEqual([-20, -40, -700])
    expect(bounds.max.toArray()).toEqual([30, 40, 500])
  })

  it('uses the 2D extents when the active layout has no geometry', () => {
    const bounds = acexHtmlComputeOrbitBounds(new THREE.Group(), {
      minX: -10,
      minY: 20,
      maxX: 30,
      maxY: 60
    })

    expect(bounds.min.toArray()).toEqual([-10, 20, 0])
    expect(bounds.max.toArray()).toEqual([30, 60, 0])
  })
})
