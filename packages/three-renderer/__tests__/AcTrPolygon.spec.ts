import {
  AcGeArea2d,
  AcGeLine2d,
  AcGeLoop2d,
  AcGePoint2d,
  AcGePolyline2d,
  log
} from '@mlightcad/data-model'
import * as THREE from 'three'

import { AcTrPolygon } from '../src/object/AcTrPolygon'
import { AcTrRenderContext } from '../src/renderer/AcTrRenderContext'
import { wrapPatternBaseToLocalFrame } from '../src/style/AcTrFillMaterialManager'
import { AcTrSubEntityTraitsUtil } from '../src/util'
import { getSceneDrawableUserData } from '../src/util/AcTrObjectUserData'
import { expectWcsBboxCloseTo } from './helpers/expectWcsBbox'

const defaultTraits = AcTrSubEntityTraitsUtil.createDefaultTraits()

function createRectangularArea(
  minX: number,
  minY: number,
  maxX: number,
  maxY: number
): AcGeArea2d {
  const loop = [
    new AcGePoint2d(minX, minY),
    new AcGePoint2d(maxX, minY),
    new AcGePoint2d(maxX, maxY),
    new AcGePoint2d(minX, maxY)
  ]

  const loops = [loop]
  return {
    getPoints: () => loops,
    tessellate: () => loops,
    buildHierarchy: () => ({
      children: [{ index: 0, children: [] }]
    })
  } as unknown as AcGeArea2d
}

function rectPolyline(
  x: number,
  y: number,
  w: number,
  h: number
): AcGePolyline2d {
  return new AcGePolyline2d(
    [
      new AcGePoint2d(x, y),
      new AcGePoint2d(x + w, y),
      new AcGePoint2d(x + w, y + h),
      new AcGePoint2d(x, y + h)
    ],
    true
  )
}

/** True if any triangle of the polygon mesh covers (x, y) in world space. */
function isFilledAt(polygon: AcTrPolygon, x: number, y: number): boolean {
  const target = new THREE.Vector3(x, y, 0)
  let hit = false
  polygon.traverse(object => {
    if (hit || !(object instanceof THREE.Mesh)) {
      return
    }
    const position = object.geometry.getAttribute('position')
    const index = object.geometry.getIndex()
    if (!position || !index) {
      return
    }
    for (let i = 0; i < index.count; i += 3) {
      const corners = [0, 1, 2].map(k =>
        new THREE.Vector3(
          position.getX(index.getX(i + k)),
          position.getY(index.getX(i + k)),
          0
        ).applyMatrix4(object.matrixWorld)
      )
      if (
        new THREE.Triangle(corners[0], corners[1], corners[2]).containsPoint(
          target
        )
      ) {
        hit = true
        return
      }
    }
  })
  return hit
}

function createPatternedTraits() {
  const traits = AcTrSubEntityTraitsUtil.createDefaultTraits()
  traits.layer = 'A-HATCH'
  traits.drawOrder = -1
  traits.fillType = {
    solidFill: false,
    patternAngle: 0,
    definitionLines: [
      {
        angle: Math.PI / 4,
        base: { x: 10, y: 20 },
        offset: { x: 0, y: 5 },
        dashLengths: []
      }
    ]
  }
  return traits
}

function getFirstMesh(polygon: AcTrPolygon): THREE.Mesh {
  let mesh: THREE.Mesh | undefined
  polygon.traverse(object => {
    if (!mesh && object instanceof THREE.Mesh) {
      mesh = object
    }
  })
  if (!mesh) {
    throw new Error('Expected patterned hatch mesh')
  }
  return mesh
}

describe('AcTrPolygon wcsBbox', () => {
  it('stores the filled hatch bounds in wcsBbox', () => {
    const polygon = new AcTrPolygon(
      createRectangularArea(5, 10, 25, 30),
      defaultTraits,
      new AcTrRenderContext()
    )

    expectWcsBboxCloseTo(polygon.wcsBbox, [5, 10, 0], [25, 30, 0])
  })
})

describe('wrapPatternBaseToLocalFrame', () => {
  it('reduces a far origin-shifted base into one line-spacing period', () => {
    const spacing = 5
    const base = new THREE.Vector2(-10_650_100, -3_200_050)
    const offset = new THREE.Vector2(0, spacing)
    wrapPatternBaseToLocalFrame(base, offset, Math.PI / 4, 0, 0)
    expect(Math.hypot(base.x, base.y)).toBeLessThan(spacing)
  })

  it('preserves sample-space phase modulo line spacing', () => {
    const angle = Math.PI / 6
    const spacing = 7
    const original = new THREE.Vector2(-4_000_013, 2_500_009)
    const offset = new THREE.Vector2(0, spacing)
    const wrapped = original.clone()
    wrapPatternBaseToLocalFrame(wrapped, offset, angle, 0, 0)

    // rotate(base, -angle).y with shader convention (c*x - s*y, c*y + s*x)
    const sampleYOf = (base: THREE.Vector2) => {
      const c = Math.cos(-angle)
      const s = Math.sin(-angle)
      return c * base.y + s * base.x
    }
    const y0 = sampleYOf(original)
    const y1 = sampleYOf(wrapped)
    const phase = (y: number) => {
      const n = y / spacing
      return n - Math.floor(n)
    }
    expect(phase(y1)).toBeCloseTo(phase(y0), 8)
    expect(Math.abs(y1)).toBeLessThanOrEqual(spacing * 0.5 + 1e-9)
  })
})

describe('AcTrPolygon patterned hatch origin-shift', () => {
  it('rebases large-coordinate pattern fills and keeps pattern base local', () => {
    const minX = 10_650_000
    const minY = 3_200_000
    const maxX = minX + 200
    const maxY = minY + 100
    const centerX = (minX + maxX) * 0.5
    const centerY = (minY + maxY) * 0.5

    const polygon = new AcTrPolygon(
      createRectangularArea(minX, minY, maxX, maxY),
      createPatternedTraits(),
      new AcTrRenderContext()
    )

    expect(polygon.resolveDrawMode()).toBe('unbatch')
    expectWcsBboxCloseTo(polygon.wcsBbox, [minX, minY, 0], [maxX, maxY, 0])

    const mesh = getFirstMesh(polygon)
    expect(getSceneDrawableUserData(mesh).noBatch).toBe(true)
    expect(mesh.position.x).toBeCloseTo(centerX, 5)
    expect(mesh.position.y).toBeCloseTo(centerY, 5)

    const position = mesh.geometry.getAttribute('position')
    expect(position).toBeDefined()
    for (let i = 0; i < position.count; i++) {
      expect(Math.abs(position.getX(i))).toBeLessThan(200)
      expect(Math.abs(position.getY(i))).toBeLessThan(200)
    }

    const material = mesh.material as THREE.ShaderMaterial
    const patternLine = material.uniforms.u_patternLines.value[0] as {
      base: THREE.Vector2
      offset: THREE.Vector2
    }
    // Period-wrapped local base must stay near the hatch, not at ~1e7.
    expect(Math.hypot(patternLine.base.x, patternLine.base.y)).toBeLessThan(
      Math.abs(patternLine.offset.y) + 1
    )
  })

  it('origin-shifts solid fills so float32 vertices stay local (#724)', () => {
    const polygon = new AcTrPolygon(
      createRectangularArea(5, 10, 25, 30),
      defaultTraits,
      new AcTrRenderContext()
    )

    const mesh = getFirstMesh(polygon)
    expect(mesh.position.x).toBeCloseTo(15, 5)
    expect(mesh.position.y).toBeCloseTo(20, 5)

    const position = mesh.geometry.getAttribute('position')
    for (let i = 0; i < position.count; i++) {
      expect(Math.abs(position.getX(i))).toBeLessThan(20)
      expect(Math.abs(position.getY(i))).toBeLessThan(20)
    }
  })
})

describe('AcTrPolygon self-intersecting hatch loops', () => {
  it('does not fill the concave exterior of a T-junction hatch foot', () => {
    // Same topology as DWG hatch handle 14AE (foot without the top arc):
    // the long left edge crosses the bottom ledge, so naive earcut would
    // cover (1425, 640) which lies outside the even-odd boundary.
    const loop = [
      new AcGePoint2d(1439.03, 691.02),
      new AcGePoint2d(1439.03, 628.96),
      new AcGePoint2d(1418.03, 628.96),
      new AcGePoint2d(1418.03, 627.46),
      new AcGePoint2d(1435.03, 627.46),
      new AcGePoint2d(1435.03, 688.53)
    ]
    const area = {
      tessellate: () => [loop],
      buildHierarchy: () => ({
        children: [{ index: 0, children: [] }]
      })
    } as unknown as AcGeArea2d

    const polygon = new AcTrPolygon(
      area,
      createPatternedTraits(),
      new AcTrRenderContext()
    )
    polygon.updateMatrixWorld(true)

    expect(isFilledAt(polygon, 1437, 650)).toBe(true)
    expect(isFilledAt(polygon, 1425, 628.2)).toBe(true)
    expect(isFilledAt(polygon, 1425, 640)).toBe(false)
  })
})

describe('AcTrPolygon self-intersecting outer with holes', () => {
  it('only punches holes into the repaired region that contains them', () => {
    // Bow-tie outer (self-intersecting) → two triangular lobes. A hole sits only
    // in the right lobe; the left lobe must stay solid.
    const outer = [
      new AcGePoint2d(0, 0),
      new AcGePoint2d(10, 10),
      new AcGePoint2d(10, 0),
      new AcGePoint2d(0, 10)
    ]
    const hole = [
      new AcGePoint2d(7, 3),
      new AcGePoint2d(9, 3),
      new AcGePoint2d(9, 5),
      new AcGePoint2d(7, 5)
    ]
    const area = {
      tessellate: () => [outer, hole],
      buildHierarchy: () => ({
        children: [{ index: 0, children: [{ index: 1, children: [] }] }]
      })
    } as unknown as AcGeArea2d

    const polygon = new AcTrPolygon(
      area,
      defaultTraits,
      new AcTrRenderContext()
    )
    polygon.updateMatrixWorld(true)

    expect(isFilledAt(polygon, 8, 4)).toBe(false) // inside hole (right lobe)
    expect(isFilledAt(polygon, 8, 2)).toBe(true) // right lobe outside hole
    expect(isFilledAt(polygon, 2, 2)).toBe(true) // left lobe stays solid
  })
})

describe('AcTrPolygon degenerate out-and-back hatch loops', () => {
  it('does not warn for zero-area closed line paths', () => {
    // Tessellated as 3 points (closing vertex duplicated) but not fillable —
    // previously logged "Failed to convert hatch boundaries!" for every such
    // WALL-HATCH in 问题五-2.dwg.
    const loop = [
      new AcGePoint2d(50580.45, 17391.67),
      new AcGePoint2d(50580.45, 17571.67),
      new AcGePoint2d(50580.45, 17391.67)
    ]
    const area = {
      tessellate: () => [loop],
      buildHierarchy: () => ({
        children: [{ index: 0, children: [] }]
      })
    } as unknown as AcGeArea2d

    const warn = jest.spyOn(log, 'warn').mockImplementation(() => {})
    const polygon = new AcTrPolygon(
      area,
      defaultTraits,
      new AcTrRenderContext()
    )
    expect(polygon.children).toHaveLength(0)
    expect(warn).not.toHaveBeenCalledWith('Failed to convert hatch boundaries!')
    warn.mockRestore()
  })
})

describe('AcTrPolygon overlapping hole merge (#744)', () => {
  it('keeps openings open when three hole loops overlap in a chain', () => {
    // Outer 100x100; hole A and C apart; hole B overlaps both (A–B–C chain).
    const area = new AcGeArea2d()
    area.add(rectPolyline(0, 0, 100, 100))
    area.add(rectPolyline(10, 10, 20, 20)) // A
    area.add(rectPolyline(50, 10, 20, 20)) // C
    area.add(rectPolyline(20, 10, 40, 20)) // B

    const polygon = new AcTrPolygon(
      area,
      defaultTraits,
      new AcTrRenderContext()
    )
    polygon.updateMatrixWorld(true)

    // Centers of A, the A∪B∪C merge, and C must all stay unfilled.
    expect(isFilledAt(polygon, 15, 20)).toBe(false)
    expect(isFilledAt(polygon, 40, 20)).toBe(false)
    expect(isFilledAt(polygon, 65, 20)).toBe(false)
    // Solid fill outside the holes must still be present.
    expect(isFilledAt(polygon, 5, 5)).toBe(true)
  })

  it('keeps two pairwise-overlapping holes open', () => {
    const area = new AcGeArea2d()
    area.add(rectPolyline(0, 0, 100, 100))
    area.add(rectPolyline(10, 10, 30, 20))
    area.add(rectPolyline(30, 10, 30, 20))

    const polygon = new AcTrPolygon(
      area,
      defaultTraits,
      new AcTrRenderContext()
    )
    polygon.updateMatrixWorld(true)

    expect(isFilledAt(polygon, 20, 20)).toBe(false)
    expect(isFilledAt(polygon, 45, 20)).toBe(false)
    expect(isFilledAt(polygon, 5, 5)).toBe(true)
  })
})

/** Builds an edge loop from consecutive line edges through `points`. */
function lineEdgeLoop(points: Array<[number, number]>): AcGeLoop2d {
  const edges: AcGeLine2d[] = []
  for (let i = 0; i + 1 < points.length; i++) {
    edges.push(
      new AcGeLine2d(
        new AcGePoint2d(points[i][0], points[i][1]),
        new AcGePoint2d(points[i + 1][0], points[i + 1][1])
      )
    )
  }
  return new AcGeLoop2d(edges)
}

describe('AcTrPolygon open edge loops', () => {
  it('does not fill a hatch whose only edge loop is open (U shape)', () => {
    // DWG hatch C059: three line edges, the top edge is missing. AutoCAD draws
    // nothing for it; closing the loop implicitly filled a whole rectangle.
    const area = new AcGeArea2d()
    area.add(
      lineEdgeLoop([
        [48305.92, 25394.99],
        [48305.92, 24544.99],
        [48735.92, 24544.99],
        [48735.92, 25394.99]
      ])
    )

    const warn = jest.spyOn(log, 'warn').mockImplementation(() => {})
    const polygon = new AcTrPolygon(
      area,
      defaultTraits,
      new AcTrRenderContext()
    )
    expect(polygon.children).toHaveLength(0)
    expect(warn).not.toHaveBeenCalledWith('Failed to convert hatch boundaries!')
    warn.mockRestore()
  })

  it('does not fill two open L-shaped loops that leave a gap', () => {
    // DWG hatch 13C0: each boundary path is a two-edge L, and together they
    // still miss 25 units of the top edge.
    const area = new AcGeArea2d()
    area.add(
      lineEdgeLoop([
        [4070.24, 94.9],
        [4550.24, 94.9],
        [4550.24, 689.9]
      ])
    )
    area.add(
      lineEdgeLoop([
        [4070.24, 94.9],
        [4070.24, 689.9],
        [4525.24, 689.9]
      ])
    )

    const polygon = new AcTrPolygon(
      area,
      defaultTraits,
      new AcTrRenderContext()
    )
    expect(polygon.children).toHaveLength(0)
  })

  it('still fills a closed edge loop, including small endpoint drift', () => {
    const area = new AcGeArea2d()
    area.add(
      lineEdgeLoop([
        [0, 0],
        [20, 0],
        [20, 20],
        [0, 20],
        [0.05, 0.05]
      ])
    )

    const polygon = new AcTrPolygon(
      area,
      defaultTraits,
      new AcTrRenderContext()
    )
    polygon.updateMatrixWorld(true)
    expect(isFilledAt(polygon, 10, 10)).toBe(true)
  })

  it('keeps the closed loops of a hatch that also has an open one', () => {
    // DWG hatch AF3 stores a stray single-line path next to its closed glyphs.
    const area = new AcGeArea2d()
    area.add(rectPolyline(0, 0, 10, 10))
    area.add(
      lineEdgeLoop([
        [20, 5],
        [40, 5]
      ])
    )
    area.add(
      lineEdgeLoop([
        [20, 0],
        [30, 0],
        [30, 10],
        [20, 0]
      ])
    )

    const polygon = new AcTrPolygon(
      area,
      defaultTraits,
      new AcTrRenderContext()
    )
    polygon.updateMatrixWorld(true)
    expect(isFilledAt(polygon, 5, 5)).toBe(true)
    expect(isFilledAt(polygon, 28, 3)).toBe(true)
  })
})
