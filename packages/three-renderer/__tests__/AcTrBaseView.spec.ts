import { AcGeBox2d, AcGePoint2d } from '@mlightcad/data-model'
import * as THREE from 'three'

import { AcTrRenderer } from '../src/renderer'
import { AcTrBaseView } from '../src/viewport/AcTrBaseView'

class TestView extends AcTrBaseView {
  get frustum() {
    return this._frustum
  }
}

function createMockRenderer(): AcTrRenderer {
  return {
    domElement: {} as HTMLCanvasElement,
    render: jest.fn()
  } as unknown as AcTrRenderer
}

function getVisibleWorldExtents(camera: THREE.OrthographicCamera) {
  const worldWidth = (camera.right - camera.left) / camera.zoom
  const worldHeight = (camera.top - camera.bottom) / camera.zoom

  return {
    worldWidth,
    worldHeight,
    minX: camera.position.x - worldWidth / 2,
    maxX: camera.position.x + worldWidth / 2,
    minY: camera.position.y - worldHeight / 2,
    maxY: camera.position.y + worldHeight / 2
  }
}

describe('AcTrBaseView camera fitting', () => {
  it('initializes frustum from view height', () => {
    const view = new TestView(createMockRenderer(), 800, 600)

    expect(view.frustum).toBe(300)
    expect(view.internalCamera.top).toBe(300)
    expect(view.internalCamera.bottom).toBe(-300)
    expect(view.internalCamera.right).toBe(400)
    expect(view.internalCamera.left).toBe(-400)
  })

  it('applyExportCamera fits bounds to export pixel dimensions', () => {
    const view = new TestView(createMockRenderer(), 1280, 720)
    const bounds = new AcGeBox2d(
      new AcGePoint2d(10, 20),
      new AcGePoint2d(110, 70)
    )

    view.applyExportCamera(bounds, 800, 400)

    const visible = getVisibleWorldExtents(view.internalCamera)

    expect(view.internalCamera.position.x).toBeCloseTo(60)
    expect(view.internalCamera.position.y).toBeCloseTo(45)
    expect(visible.worldWidth).toBeCloseTo(100, 5)
    expect(visible.worldHeight).toBeCloseTo(50, 5)
    expect(visible.minX).toBeCloseTo(10, 5)
    expect(visible.maxX).toBeCloseTo(110, 5)
    expect(visible.minY).toBeCloseTo(20, 5)
    expect(visible.maxY).toBeCloseTo(70, 5)
  })

  it('applyExportCamera leaves OrbitControls target unchanged', () => {
    const view = new TestView(createMockRenderer(), 800, 600)
    const orbitTarget = (
      view as unknown as {
        _cameraControls: { target: { x: number; y: number; z: number } }
      }
    )._cameraControls.target
    orbitTarget.x = 12
    orbitTarget.y = 34
    orbitTarget.z = 0

    view.applyExportCamera(
      new AcGeBox2d(new AcGePoint2d(0, 0), new AcGePoint2d(100, 100)),
      512,
      512
    )

    expect(orbitTarget.x).toBe(12)
    expect(orbitTarget.y).toBe(34)
    expect(orbitTarget.z).toBe(0)
  })

  it('zoomTo matches min(width/fitWidth, height/fitHeight) when frustum is height/2', () => {
    const view = new TestView(createMockRenderer(), 800, 600)
    const bounds = new AcGeBox2d(
      new AcGePoint2d(0, 0),
      new AcGePoint2d(200, 100)
    )
    const margin = 1.1
    const fitWidth = 200 * margin
    const fitHeight = 100 * margin
    const expectedScale = Math.min(800 / fitWidth, 600 / fitHeight)

    view.zoomTo(bounds, margin)

    expect(view.internalCamera.zoom).toBeCloseTo(expectedScale, 8)

    const visible = getVisibleWorldExtents(view.internalCamera)
    expect(visible.worldWidth).toBeGreaterThanOrEqual(fitWidth - 1e-6)
    expect(visible.worldHeight).toBeGreaterThanOrEqual(fitHeight - 1e-6)
    expect(visible.worldWidth / visible.worldHeight).toBeCloseTo(800 / 600, 8)
  })

  it('zoomTo centers on the box center', () => {
    const view = new TestView(createMockRenderer(), 800, 600)
    const bounds = new AcGeBox2d(
      new AcGePoint2d(10, 20),
      new AcGePoint2d(110, 70)
    )

    view.zoomTo(bounds, 1)

    expect(view.internalCamera.position.x).toBeCloseTo(60)
    expect(view.internalCamera.position.y).toBeCloseTo(45)
  })

  it('applyExportCamera uses export aspect rather than view aspect', () => {
    const view = new TestView(createMockRenderer(), 1600, 900)
    const bounds = new AcGeBox2d(
      new AcGePoint2d(0, 0),
      new AcGePoint2d(100, 100)
    )

    view.applyExportCamera(bounds, 400, 800)

    const visible = getVisibleWorldExtents(view.internalCamera)
    expect(visible.worldWidth / visible.worldHeight).toBeCloseTo(0.5, 8)
    expect(visible.worldWidth).toBeCloseTo(100, 5)
    expect(visible.worldHeight).toBeCloseTo(200, 5)
  })
})

/**
 * NDC depth of a world point; values outside [-1, 1] are clipped by the
 * near/far planes.
 */
function ndcDepth(camera: THREE.OrthographicCamera, z: number) {
  camera.updateMatrixWorld(true)
  return new THREE.Vector3(camera.position.x, camera.position.y, z).project(
    camera
  ).z
}

describe('AcTrBaseView depth range', () => {
  it('keeps the default depth band for geometry near Z=0', () => {
    const view = new TestView(createMockRenderer(), 800, 600)

    view.fitDepthRange(-10, 10)

    expect(view.internalCamera.position.z).toBe(500)
    expect(view.internalCamera.near).toBe(0.1)
    expect(view.internalCamera.far).toBe(1000)
  })

  it('does not clip elevated geometry such as contour lines', () => {
    const view = new TestView(createMockRenderer(), 800, 600)
    const camera = view.internalCamera
    // Survey contour polylines carry their height as elevation (e.g. 1105-1243).
    expect(Math.abs(ndcDepth(camera, 1243))).toBeGreaterThan(1)

    view.fitDepthRange(0, 1243)

    for (const z of [0, 1105, 1243]) {
      expect(Math.abs(ndcDepth(camera, z))).toBeLessThanOrEqual(1)
    }
  })

  it('does not clip geometry far below Z=0', () => {
    const view = new TestView(createMockRenderer(), 800, 600)

    view.fitDepthRange(-3000, 0)

    expect(Math.abs(ndcDepth(view.internalCamera, -3000))).toBeLessThanOrEqual(
      1
    )
    expect(Math.abs(ndcDepth(view.internalCamera, 0))).toBeLessThanOrEqual(1)
  })

  it('ignores non-finite ranges', () => {
    const view = new TestView(createMockRenderer(), 800, 600)

    view.fitDepthRange(Infinity, -Infinity)

    expect(view.internalCamera.position.z).toBe(500)
    expect(view.internalCamera.far).toBe(1000)
  })

  it('ignores absurd finite Z that would destroy depth precision', () => {
    const view = new TestView(createMockRenderer(), 800, 600)

    // Corrupt DWG vertices can report ~1e83; fitting that blanks the canvas.
    view.fitDepthRange(-16, 1.2141680576410807e83)

    expect(view.internalCamera.position.z).toBe(500)
    expect(view.internalCamera.far).toBe(1000)
    expect(Math.abs(ndcDepth(view.internalCamera, 0))).toBeLessThanOrEqual(1)
  })

  it('rejects a half-corrupt elevated range instead of mixing bounds', () => {
    const view = new TestView(createMockRenderer(), 800, 600)

    // Usable survey min + corrupt max must not leave high at the default
    // half while low expands — that clips the real elevation.
    view.fitDepthRange(1100, 1.2141680576410807e83)

    expect(view.internalCamera.position.z).toBe(500)
    expect(view.internalCamera.far).toBe(1000)
  })

  it('still fits large but realistic survey elevations', () => {
    const view = new TestView(createMockRenderer(), 800, 600)

    view.fitDepthRange(0, 5_000_000)

    expect(view.internalCamera.position.z).toBe(5_000_000 + 100)
    expect(Math.abs(ndcDepth(view.internalCamera, 5_000_000))).toBeLessThanOrEqual(
      1
    )
  })
})

describe('AcTrBaseView orientation', () => {
  it('starts in plan view looking along +Z', () => {
    const view = new TestView(createMockRenderer(), 800, 600)
    expect(view.isPlanView()).toBe(true)
    const o = view.getViewOrientation()
    expect(o.directionFromTarget.z).toBeCloseTo(1)
  })

  it('setViewOrientation tilts the camera to FRONT', () => {
    const view = new TestView(createMockRenderer(), 800, 600)
    view.flyTo({ x: 10, y: 20 }, 1)
    view.setViewOrientation({
      directionFromTarget: new THREE.Vector3(0, -1, 0),
      up: new THREE.Vector3(0, 0, 1)
    })

    expect(view.isPlanView()).toBe(false)
    const o = view.getViewOrientation()
    expect(o.directionFromTarget.y).toBeCloseTo(-1)
    expect(o.up.z).toBeCloseTo(1)
    // Orbit target stays at the prior view center.
    expect(view.orbitTarget.x).toBeCloseTo(10)
    expect(view.orbitTarget.y).toBeCloseTo(20)
  })

  it('returning to TOP restores plan twist from up', () => {
    const view = new TestView(createMockRenderer(), 800, 600)
    view.setViewOrientation({
      directionFromTarget: new THREE.Vector3(0, 0, 1),
      up: new THREE.Vector3(-1, 0, 0)
    })
    expect(view.isPlanView()).toBe(true)
    expect(view.viewTwistAngle).toBeCloseTo(Math.PI / 2)
  })

  it('tilted view keeps a large flat drawing inside near/far', () => {
    const view = new TestView(createMockRenderer(), 800, 600)
    view.flyTo({ x: 0, y: 0 }, 1)
    // Sheet spanning ±5000 in XY at Z=0 (typical large 2D DWG).
    view.fitSceneClipBox(
      new THREE.Box3(
        new THREE.Vector3(-5000, -5000, -1),
        new THREE.Vector3(5000, 5000, 1)
      )
    )
    const len = Math.hypot(-1, -1, 1)
    view.setViewOrientation({
      directionFromTarget: new THREE.Vector3(-1 / len, -1 / len, 1 / len),
      up: new THREE.Vector3(0, 0, 1)
    })

    const camera = view.internalCamera
    camera.updateMatrixWorld(true)
    // Far corners of the sheet must stay within the clip volume.
    for (const [x, y] of [
      [-5000, -5000],
      [5000, 5000],
      [-5000, 5000],
      [5000, -5000]
    ] as const) {
      const ndc = new THREE.Vector3(x, y, 0).project(camera)
      expect(Math.abs(ndc.z)).toBeLessThanOrEqual(1)
    }
  })

  it('worldToScreen / screenToWorld round-trip on the orbit-target plane', () => {
    const view = new TestView(createMockRenderer(), 800, 600)
    view.flyTo({ x: 10, y: 20 }, 1)
    const len = Math.hypot(-1, -1, 1)
    view.setViewOrientation({
      directionFromTarget: new THREE.Vector3(-1 / len, -1 / len, 1 / len),
      up: new THREE.Vector3(0, 0, 1)
    })

    const world = { x: 15, y: 25 }
    const screen = view.worldToScreen(world)
    const back = view.screenToWorld(screen)
    expect(back.x).toBeCloseTo(world.x, 5)
    expect(back.y).toBeCloseTo(world.y, 5)
  })
})
