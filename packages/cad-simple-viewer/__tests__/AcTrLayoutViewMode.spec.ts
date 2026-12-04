jest.mock('../src/editor/input/ui/AcEdMTextEditor', () => ({
  AcEdMTextEditor: { getActiveInputBox: jest.fn(() => null) }
}))

jest.mock('three/examples/jsm/libs/stats.module', () => ({
  __esModule: true,
  default: class StatsMock {}
}))

// Load the view barrel first so its circular imports settle in order.
import '../src/view'

import type { AcTrRenderer } from '@mlightcad/three-renderer'
import * as THREE from 'three'

import { AcApSettingManager } from '../src/app/AcApSettingManager'
import { AcEdViewMode } from '../src/editor/view/AcEdViewMode'
import { AcTrLayoutView } from '../src/view/AcTrLayoutView'
import type { AcTrScene } from '../src/view/AcTrScene'

/** Layout view backed by camera controls and renderer mocks. */
function createBareLayoutView() {
  const renderer = { domElement: {} } as AcTrRenderer
  const view = new AcTrLayoutView(renderer, 'model', 800, 600)
  const controls = {
    enableRotate: false,
    target: new THREE.Vector3(),
    mouseButtons: {},
    touches: {},
    update: jest.fn()
  }
  ;(view as unknown as { _cameraControls: typeof controls })._cameraControls =
    controls
  return { view, controls }
}

function addLodTestRuntime(view: AcTrLayoutView) {
  const runtime = view as unknown as {
    _camera: { internalCamera: THREE.OrthographicCamera }
    _height: number
    _dragging: boolean
    _lodHidden: THREE.Object3D[]
    _renderer: {
      clear: () => void
      render: (scene: THREE.Scene, camera: unknown) => boolean
    }
    fitDepthToScene: (scene: AcTrScene) => void
    drawOverlay: (scene: AcTrScene) => void
  }
  runtime._camera = {
    internalCamera: new THREE.OrthographicCamera(
      -400,
      400,
      300,
      -300,
      0.1,
      1000
    )
  }
  runtime._height = 600
  runtime._dragging = true
  runtime._lodHidden = []
  runtime._renderer = {
    clear: jest.fn(),
    render: jest.fn(() => true)
  }
  runtime.fitDepthToScene = jest.fn()
  runtime.drawOverlay = jest.fn()
}

describe('AcTrLayoutView.mode', () => {
  it('sets the model pivot height once while preserving the panned XY center', () => {
    const { view, controls } = createBareLayoutView()
    controls.target.set(100, 200, 0)
    view.internalCamera.position.set(100, 200, 500)
    view.internalCamera.zoom = 2
    const scene = {
      activeLayout: {
        box: new THREE.Box3(
          new THREE.Vector3(-10, -10, 2000),
          new THREE.Vector3(10, 10, 3000)
        )
      }
    } as unknown as AcTrScene
    const runtime = view as unknown as {
      fitDepthToScene: (scene: AcTrScene) => void
    }

    view.setFreeOrbitEnabled(true)
    runtime.fitDepthToScene(scene)
    runtime.fitDepthToScene(scene)

    expect(controls.target.toArray()).toEqual([100, 200, 2500])
    expect(view.internalCamera.position.x).toBeCloseTo(100, 1)
    expect(view.internalCamera.position.y).toBeCloseTo(200, 1)
    expect(view.internalCamera.position.z).toBeCloseTo(3000, 1)
    expect(view.internalCamera.zoom).toBe(2)
  })

  it('starts free orbit around the selected 3D center without changing zoom', () => {
    const { view, controls } = createBareLayoutView()
    addLodTestRuntime(view)
    const target = new THREE.Vector3(100, 200, 0)
    Object.assign(controls, { target })
    Object.assign(view, { _dragging: false })
    view.internalCamera.position.set(100, 200, 500)
    view.internalCamera.zoom = 2

    view.setFreeOrbitEnabled(true, { x: 120, y: 230, z: 80 })

    expect(target.toArray()).toEqual([120, 230, 80])
    expect(view.internalCamera.position.x).toBeCloseTo(120, 1)
    expect(view.internalCamera.position.y).toBeCloseTo(230, 1)
    expect(view.internalCamera.position.z).toBeCloseTo(580, 1)
    expect(view.internalCamera.zoom).toBe(2)
  })

  it('returns to the XY plane when free orbit is disabled', () => {
    const { view, controls } = createBareLayoutView()
    addLodTestRuntime(view)
    const camera = view.internalCamera
    const target = new THREE.Vector3(100, 200, 50)
    Object.assign(controls, { target })
    Object.assign(view, {
      _viewDirFromTarget: new THREE.Vector3(1, 0, 0),
      _tmpDir: new THREE.Vector3(),
      _tmpUp: new THREE.Vector3(),
      _tmpRight: new THREE.Vector3(),
      _camera: {
        internalCamera: camera,
        lookAt: (point: THREE.Vector3) => camera.lookAt(point),
        updateProjectionMatrix: () => camera.updateProjectionMatrix(),
        setRotationFromEuler: (rotation: THREE.Euler) =>
          camera.setRotationFromEuler(rotation)
      },
      events: { viewChanged: { dispatch: jest.fn() } }
    })
    camera.position.set(600, 200, 50)
    camera.up.set(0, 0, 1)
    camera.zoom = 2
    view.setFreeOrbitEnabled(true)

    view.setFreeOrbitEnabled(false)

    expect(view.freeOrbitEnabled).toBe(false)
    expect(view.isPlanView()).toBe(true)
    expect(view.getViewOrientation().directionFromTarget.toArray()).toEqual([
      0, 0, 1
    ])
    expect(camera.up.x).toBeCloseTo(0)
    expect(camera.up.y).toBeCloseTo(1)
    expect(camera.up.z).toBeCloseTo(0)
    expect(target.toArray()).toEqual([100, 200, 0])
    expect(camera.position.x).toBe(100)
    expect(camera.position.y).toBe(200)
    expect(camera.zoom).toBe(2)
  })

  it('pans with the middle button in selection mode', () => {
    const { view, controls } = createBareLayoutView()
    view.mode = AcEdViewMode.SELECTION
    expect(controls.mouseButtons).toEqual({ MIDDLE: THREE.MOUSE.PAN })
  })

  it('keeps middle-button pan in pan mode', () => {
    const { view, controls } = createBareLayoutView()
    view.mode = AcEdViewMode.PAN
    expect(controls.mouseButtons).toEqual({
      LEFT: THREE.MOUSE.PAN,
      MIDDLE: THREE.MOUSE.PAN
    })
    expect(view.mode).toBe(AcEdViewMode.PAN)
  })

  it('enables right-drag orbit while preserving middle-button pan', () => {
    const { view, controls } = createBareLayoutView()
    view.setFreeOrbitEnabled(true)

    expect(controls.enableRotate).toBe(true)
    expect(controls.mouseButtons).toEqual({
      MIDDLE: THREE.MOUSE.PAN,
      RIGHT: THREE.MOUSE.ROTATE
    })
    expect(controls.touches).toEqual({
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN
    })
  })

  it('removes orbit bindings when disabled', () => {
    const { view, controls } = createBareLayoutView()
    view.setFreeOrbitEnabled(true)
    view.setFreeOrbitEnabled(false)

    expect(controls.enableRotate).toBe(false)
    expect(controls.mouseButtons).toEqual({ MIDDLE: THREE.MOUSE.PAN })
    expect(controls.touches).toEqual({
      ONE: THREE.TOUCH.PAN,
      TWO: THREE.TOUCH.DOLLY_PAN
    })
  })

  it.each([
    ['performance', [false, false, true]],
    ['balanced', [false, true, true]],
    ['quality', [true, true, true]]
  ] as const)(
    'applies the %s detail threshold during navigation and restores objects',
    (quality, expectedVisibility) => {
      const settings = AcApSettingManager.instance
      settings.set('isNavigationLodEnabled', true, { persist: false })
      settings.set('navigationQuality', quality, { persist: false })
      const root = new THREE.Scene()
      const createMesh = (radius: number) => {
        const geometry = new THREE.BufferGeometry()
        geometry.setAttribute(
          'position',
          new THREE.Float32BufferAttribute([0, 0, 0], 3)
        )
        geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), radius)
        const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial())
        root.add(mesh)
        return mesh
      }
      const meshes = [createMesh(0.5), createMesh(2), createMesh(4)]
      const view = Object.create(AcTrLayoutView.prototype) as AcTrLayoutView
      addLodTestRuntime(view)
      const scene = {
        internalScene: root,
        activeLayout: {
          box: {
            isEmpty: () => false,
            getSize: (target: THREE.Vector3) => target.set(100, 100, 0)
          }
        }
      } as unknown as AcTrScene

      try {
        view.render(scene)
        expect(meshes.map(mesh => mesh.visible)).toEqual(expectedVisibility)

        const runtime = view as unknown as { _dragging: boolean }
        runtime._dragging = false
        view.render(scene)
        expect(meshes.every(mesh => mesh.visible)).toBe(true)
      } finally {
        settings.clearSessionOverride('isNavigationLodEnabled')
        settings.clearSessionOverride('navigationQuality')
        root.traverse(object => {
          if (object instanceof THREE.Mesh) {
            object.geometry.dispose()
          }
        })
      }
    }
  )

  it('keeps all objects visible during navigation when LOD is disabled', () => {
    const settings = AcApSettingManager.instance
    settings.set('isNavigationLodEnabled', false, { persist: false })
    settings.set('navigationQuality', 'performance', { persist: false })
    const root = new THREE.Scene()
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute([0, 0, 0], 3)
    )
    geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 0.5)
    const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial())
    root.add(mesh)

    const view = Object.create(AcTrLayoutView.prototype) as AcTrLayoutView
    addLodTestRuntime(view)
    const scene = {
      internalScene: root,
      activeLayout: {
        box: {
          isEmpty: () => false,
          getSize: (target: THREE.Vector3) => target.set(100, 100, 0)
        }
      }
    } as unknown as AcTrScene

    try {
      view.render(scene)
      expect(mesh.visible).toBe(true)
    } finally {
      settings.clearSessionOverride('isNavigationLodEnabled')
      settings.clearSessionOverride('navigationQuality')
      geometry.dispose()
    }
  })

  it('keeps TrueType mesh-glyph batches visible during navigation LOD', () => {
    const settings = AcApSettingManager.instance
    settings.set('isNavigationLodEnabled', true, { persist: false })
    settings.set('navigationQuality', 'performance', { persist: false })
    const root = new THREE.Scene()
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute([0, 0, 0], 3)
    )
    geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 0.5)
    const glyph = new THREE.InstancedMesh(
      geometry,
      new THREE.MeshBasicMaterial(),
      1
    )
    glyph.name = 'meshGlyph:0'
    glyph.setMatrixAt(0, new THREE.Matrix4().makeScale(2, 2, 1))
    root.add(glyph)

    const view = Object.create(AcTrLayoutView.prototype) as AcTrLayoutView
    addLodTestRuntime(view)
    const scene = {
      internalScene: root,
      activeLayout: {
        box: {
          isEmpty: () => false,
          getSize: (target: THREE.Vector3) => target.set(100, 100, 0)
        }
      }
    } as unknown as AcTrScene

    try {
      view.render(scene)
      expect(glyph.visible).toBe(true)
    } finally {
      settings.clearSessionOverride('isNavigationLodEnabled')
      settings.clearSessionOverride('navigationQuality')
      geometry.dispose()
    }
  })
})
