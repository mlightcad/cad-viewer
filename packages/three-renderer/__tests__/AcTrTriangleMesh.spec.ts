import * as THREE from 'three'

import { AcTrTriangleMesh } from '../src/object/AcTrTriangleMesh'
import { AcTrRenderContext } from '../src/renderer/AcTrRenderContext'
import { getSceneDrawableUserData } from '../src/util/AcTrObjectUserData'
import { AcTrSubEntityTraitsUtil } from '../src/util'

describe('AcTrTriangleMesh', () => {
  it('rebases double-precision world positions before creating GPU geometry', () => {
    const origin = 1_000_000_000
    const entity = new AcTrTriangleMesh(
      new Float64Array([
        origin,
        2_000_000_000,
        3_000_000_000,
        origin + 10,
        2_000_000_000,
        3_000_000_000,
        origin,
        2_000_000_010,
        3_000_000_005
      ]),
      new Uint32Array([0, 1, 2]),
      AcTrSubEntityTraitsUtil.createDefaultTraits(),
      new AcTrRenderContext()
    )

    expect(entity.children).toHaveLength(1)
    const mesh = entity.children[0] as THREE.Mesh
    const positions = mesh.geometry.getAttribute('position')

    expect(mesh.position.x).toBeCloseTo(origin + 5)
    expect(mesh.position.y).toBeCloseTo(2_000_000_005)
    expect(mesh.position.z).toBeCloseTo(3_000_000_002.5)
    expect(
      Math.max(...Array.from(positions.array as Float32Array).map(Math.abs))
    ).toBeLessThanOrEqual(5)
    expect(entity.wcsBbox.min.x).toBeCloseTo(origin)
    expect(entity.wcsBbox.max.y).toBeCloseTo(2_000_000_010)
    expect(positions.count).toBe(3)
    expect(mesh.material).toBeInstanceOf(THREE.MeshBasicMaterial)
    expect((mesh.material as THREE.MeshBasicMaterial).side).toBe(
      THREE.DoubleSide
    )
    expect(getSceneDrawableUserData(mesh).styleMaterialId).toEqual(
      expect.any(Number)
    )
    expect(entity.resolveDrawMode()).toBe('unbatch')
  })

  it('rejects triangle indices outside the position buffer', () => {
    expect(
      () =>
        new AcTrTriangleMesh(
          new Float64Array([0, 0, 0, 1, 0, 0, 0, 1, 0]),
          new Uint32Array([0, 1, 3]),
          AcTrSubEntityTraitsUtil.createDefaultTraits(),
          new AcTrRenderContext()
        )
    ).toThrow(RangeError)
  })

  it('rejects non-finite positions', () => {
    expect(
      () =>
        new AcTrTriangleMesh(
          new Float64Array([0, 0, 0, 1, 0, Number.NaN, 0, 1, 0]),
          new Uint32Array([0, 1, 2]),
          AcTrSubEntityTraitsUtil.createDefaultTraits(),
          new AcTrRenderContext()
        )
    ).toThrow(RangeError)
  })
})
