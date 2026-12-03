jest.mock('../src/editor/input/ui/AcEdMTextEditor', () => ({
  AcEdMTextEditor: { getActiveInputBox: jest.fn(() => null) }
}))

jest.mock('three/examples/jsm/libs/stats.module', () => ({
  __esModule: true,
  default: class StatsMock {}
}))

import * as THREE from 'three'

import { AcTrView2d } from '../src/view'

describe('3D screen picking', () => {
  it('respects line and point hit tolerance without selecting distant geometry', () => {
    const raycaster = new THREE.Raycaster(
      new THREE.Vector3(0, 0, 10),
      new THREE.Vector3(0, 0, -1)
    )
    raycaster.params.Line.threshold = 1
    raycaster.params.Points.threshold = 1

    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-1, 0.5, 0),
        new THREE.Vector3(1, 0.5, 0)
      ])
    )
    const point = new THREE.Points(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0.5, 3)])
    )
    const distantPoint = new THREE.Points(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 1.5, 5)])
    )
    const diagonalPoint = new THREE.Points(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0.8, 0.8, 6)])
    )
    const objects = new Map<string, THREE.Object3D>([
      ['line', line],
      ['point', point],
      ['distant', distantPoint],
      ['diagonal', diagonalPoint]
    ])
    const layout = {
      forEachVisibleEntityBox3d: (
        visit: (id: string, bounds: THREE.Box3) => void
      ) => {
        for (const [id, object] of objects) {
          visit(id, new THREE.Box3().setFromObject(object))
        }
      },
      isIntersectWith: (id: string, ray: THREE.Raycaster) => {
        const object = objects.get(id)
        return object !== undefined && ray.intersectObject(object).length > 0
      }
    }
    const view = Object.create(AcTrView2d.prototype) as AcTrView2d
    Object.assign(view, {
      _scene: { activeLayout: layout, modelSpaceBtrId: 'model' },
      _layoutViewManager: {
        activeLayoutView: {
          layoutBtrId: 'model',
          isPlanView: () => false,
          resetRaycasterFromScreen: () => raycaster
        }
      }
    })

    expect(view.pickFromScreen({ x: 0, y: 0 }, 1).map(hit => hit.id)).toEqual([
      'point',
      'line'
    ])
    expect(view.pickFromScreen({ x: 0, y: 0 }, 1, true)[0]?.id).toBe('point')
  })
})
