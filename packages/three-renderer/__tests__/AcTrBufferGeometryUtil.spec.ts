import * as THREE from 'three'

import { AcTrBufferGeometryUtil } from '../src/util/AcTrBufferGeometryUtil'

describe('AcTrBufferGeometryUtil finite coordinate helpers', () => {
  it('detects non-finite points', () => {
    expect(AcTrBufferGeometryUtil.isFinitePoint({ x: 0, y: 0, z: 0 })).toBe(
      true
    )
    expect(
      AcTrBufferGeometryUtil.isFinitePoint({ x: Number.NaN, y: 1, z: 0 })
    ).toBe(false)
    expect(AcTrBufferGeometryUtil.isFinitePoint(null)).toBe(false)
    expect(AcTrBufferGeometryUtil.isFinitePoint(undefined)).toBe(false)
  })

  it('avoids THREE.js NaN warnings in safeComputeBoundingBox', () => {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute([Number.NaN, 0, 0, 1, 1, 0], 3)
    )

    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
    expect(AcTrBufferGeometryUtil.safeComputeBoundingBox(geometry)).toBeNull()
    expect(
      AcTrBufferGeometryUtil.safeComputeBoundingSphere(geometry)
    ).toBeNull()
    expect(warn).not.toHaveBeenCalled()
    warn.mockRestore()
  })

  it('sanitizes indexed line geometry before matrix transform', () => {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute([0, 0, 0, Number.NaN, 1, 0, 2, 2, 0], 3)
    )
    geometry.setIndex(new THREE.Uint16BufferAttribute([0, 1, 0, 2], 1))

    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
    const matrix = new THREE.Matrix4().makeTranslation(10, 0, 0)
    expect(AcTrBufferGeometryUtil.safeApplyMatrix4(geometry, matrix, 2)).toBe(
      true
    )
    expect(Array.from(geometry.index!.array)).toEqual([0, 2])
    expect(geometry.getAttribute('position').getX(0)).toBe(10)
    expect(warn).not.toHaveBeenCalled()
    warn.mockRestore()
  })

  it('rebuilds lineDistance when sanitizing dashed line segments', () => {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(
        [0, 0, 0, Number.NaN, 1, 0, 2, 2, 0, 3, 3, 0],
        3
      )
    )
    geometry.setAttribute(
      'lineDistance',
      new THREE.Float32BufferAttribute([0, 1, 2, 3, 4, 5], 1)
    )

    const matrix = new THREE.Matrix4().makeTranslation(5, 0, 0)
    expect(AcTrBufferGeometryUtil.safeApplyMatrix4(geometry, matrix, 2)).toBe(
      true
    )

    const position = geometry.getAttribute('position')
    const lineDistance = geometry.getAttribute('lineDistance')
    expect(position.count).toBe(2)
    expect(lineDistance.count).toBe(2)
    expect(lineDistance.getX(0)).toBe(0)
    expect(lineDistance.getX(1)).toBeGreaterThan(0)
  })

  it('keeps lineDistance length aligned for odd segment vertex counts', () => {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 2, 0, 0], 3)
    )

    AcTrBufferGeometryUtil.recomputeLineDistanceForLineSegments(geometry)

    expect(geometry.getAttribute('position').count).toBe(2)
    expect(geometry.getAttribute('lineDistance').count).toBe(2)
  })

  it('preserves per-segment dash phase when recomputing merged LineSegments', () => {
    // Simulates GroupCompactor merge of three independent 0.5-length entities
    // (each with entity-local phase 0), then addLine's post-transform recompute.
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(
        [0, 0, 0, 0.5, 0, 0, 1, 0, 0, 1.5, 0, 0, 2, 0, 0, 2.5, 0, 0],
        3
      )
    )
    geometry.setAttribute(
      'lineDistance',
      new THREE.Float32BufferAttribute([0, 0.5, 0, 0.5, 0, 0.5], 1)
    )

    AcTrBufferGeometryUtil.recomputeLineDistanceForLineSegments(geometry)

    const ld = geometry.getAttribute('lineDistance')
    expect(Array.from(ld.array as Float32Array)).toEqual([
      0, 0.5, 0, 0.5, 0, 0.5
    ])
  })
})

describe('AcTrBufferGeometryUtil.transformForAppend', () => {
  function buildGeometry() {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(
        [0, 0, 0, 1, 2, 0, -3, 4.5, 0, 6, -7, 0],
        3
      )
    )
    geometry.setAttribute(
      'normal',
      new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)
    )
    geometry.setAttribute(
      'lineDistance',
      new THREE.Float32BufferAttribute([0, 0, 0, 0], 1)
    )
    geometry.setIndex([0, 1, 2, 3])
    return geometry
  }

  const matrix = new THREE.Matrix4()
    .makeRotationZ(0.37)
    .multiply(new THREE.Matrix4().makeScale(1, -2, 1))
    .setPosition(0, 0, 0)

  it('matches clone + safeApplyMatrix4 without touching the source', () => {
    const source = buildGeometry()
    const sourceBefore = Array.from(
      source.getAttribute('position').array as Float32Array
    )

    const expected = source.clone()
    expect(
      AcTrBufferGeometryUtil.safeApplyMatrix4(expected, matrix, 2)
    ).toBe(true)

    const actual = AcTrBufferGeometryUtil.transformForAppend(source, matrix, 2)
    expect(actual).not.toBeNull()

    expect(
      Array.from(actual!.getAttribute('position').array as Float32Array)
    ).toEqual(Array.from(expected.getAttribute('position').array as Float32Array))
    expect(actual!.getIndex()!.array).toEqual(expected.getIndex()!.array)
    expect(
      Array.from(actual!.getAttribute('normal').array as Float32Array)
    ).toEqual([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1])
    expect(Array.from(source.getAttribute('position').array as Float32Array)).toEqual(
      sourceBefore
    )
  })

  it('reuses its scratch buffer across calls and sizes', () => {
    const small = AcTrBufferGeometryUtil.transformForAppend(
      buildGeometry(),
      matrix,
      2
    )!
    const smallPositions = small.getAttribute('position').array as Float32Array

    const bigGeometry = new THREE.BufferGeometry()
    bigGeometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(new Array(3000).fill(1), 3)
    )
    const big = AcTrBufferGeometryUtil.transformForAppend(
      bigGeometry,
      matrix,
      2
    )!
    expect((big.getAttribute('position').array as Float32Array).length).toBe(
      3000
    )

    const smallAgain = AcTrBufferGeometryUtil.transformForAppend(
      buildGeometry(),
      new THREE.Matrix4().identity(),
      2
    )!
    const positionsAgain = smallAgain.getAttribute('position').array as Float32Array
    expect(Array.from(positionsAgain)).toEqual([0, 0, 0, 1, 2, 0, -3, 4.5, 0, 6, -7, 0])
    // Shared scratch: the earlier result object still points at the same buffer.
    expect(positionsAgain.buffer).toBe(smallPositions.buffer)
  })

  it('drops non-finite vertices, like safeApplyMatrix4', () => {
    const partial = new THREE.BufferGeometry()
    partial.setAttribute(
      'position',
      new THREE.Float32BufferAttribute([0, 0, 0, Number.NaN, 1, 0], 3)
    )
    expect(
      Array.from(
        AcTrBufferGeometryUtil.transformForAppend(partial, matrix, 2)!
          .getAttribute('position')
          .array as Float32Array
      )
    ).toEqual([0, 0, 0])

    // Nothing finite left: the append must be skipped.
    const empty = new THREE.BufferGeometry()
    empty.setAttribute(
      'position',
      new THREE.Float32BufferAttribute([Number.NaN, 0, 0], 3)
    )
    expect(
      AcTrBufferGeometryUtil.transformForAppend(empty, matrix, 2)
    ).toBeNull()
  })

  it('falls back to a private copy for interleaved positions', () => {
    const geometry = new THREE.BufferGeometry()
    const interleaved = new THREE.InterleavedBuffer(
      new Float32Array([0, 0, 0, 0, 1, 1, 0, 0]),
      4
    )
    geometry.setAttribute(
      'position',
      new THREE.InterleavedBufferAttribute(interleaved, 3, 0)
    )
    const other = buildGeometry()
    const first = AcTrBufferGeometryUtil.transformForAppend(
      other,
      new THREE.Matrix4().identity(),
      2
    )!
    const result = AcTrBufferGeometryUtil.transformForAppend(
      geometry,
      new THREE.Matrix4().identity(),
      2
    )
    expect(result).not.toBeNull()
    // A real copy, not the shared scratch.
    expect(result!.getAttribute('position').array).not.toBe(
      first.getAttribute('position').array
    )
  })
})
