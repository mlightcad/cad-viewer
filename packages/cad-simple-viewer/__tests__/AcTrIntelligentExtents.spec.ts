import {
  computeIntelligentExtents,
  computeIntelligentExtentsAsync
} from '../src/view/AcTrIntelligentExtents'

describe('computeIntelligentExtents', () => {
  it('drops outlier-scale AABBs so they cannot dominate the fit', () => {
    const site = Array.from({ length: 10 }, (_, i) => ({
      minX: 490000 + i * 100,
      minY: 3420000,
      maxX: 490050 + i * 100,
      maxY: 3420100
    }))
    const poison = {
      minX: 495000,
      minY: 3422000,
      maxX: 1.5e75,
      maxY: 5e63
    }
    const smart = computeIntelligentExtents([...site, poison])
    expect(smart).toBeDefined()
    if (!smart) return
    expect(smart.max.x).toBeLessThan(1e10)
    expect(smart.min.x).toBeGreaterThan(489000)
  })

  it('peels far-center outliers when only a few boxes remain', () => {
    const smart = computeIntelligentExtents([
      { minX: 490000, minY: 3420000, maxX: 491000, maxY: 3421000 },
      { minX: 492000, minY: 3420000, maxX: 493000, maxY: 3421000 },
      { minX: 1e75, minY: 1e63, maxX: 1e75 + 1, maxY: 1e63 + 1 }
    ])
    expect(smart).toBeDefined()
    if (!smart) return
    expect(smart.max.x).toBeLessThan(1e10)
  })

  it('returns undefined for an empty input', () => {
    expect(computeIntelligentExtents([])).toBeUndefined()
  })

  it('drops needle-thin poison AABBs so Smart does not collapse to a strip', () => {
    // Mirrors 718bb31f…: real site boxes plus a ~12k×37e6 spatial strip that
    // used to win size-weighted peeling and produce a 0.4×1189 mm PDF page.
    const site = Array.from({ length: 20 }, (_, i) => ({
      minX: 3000 + (i % 10) * 15000,
      minY: 1000 + Math.floor(i / 10) * 200000,
      maxX: 18000 + (i % 10) * 15000,
      maxY: 100000 + Math.floor(i / 10) * 200000
    }))
    const poison = {
      minX: 124832,
      minY: 65700,
      maxX: 137626,
      maxY: 37646184
    }
    const smart = computeIntelligentExtents([...site, poison])
    expect(smart).toBeDefined()
    if (!smart) return
    expect(smart.max.y).toBeLessThan(1e6)
    expect((smart.max.x - smart.min.x) / (smart.max.y - smart.min.y)).toBeGreaterThan(
      0.05
    )
  })

  it('async path matches sync extents for the same input', async () => {
    const site = Array.from({ length: 40 }, (_, i) => ({
      minX: 1000 + (i % 10) * 50,
      minY: 2000 + Math.floor(i / 10) * 50,
      maxX: 1020 + (i % 10) * 50,
      maxY: 2020 + Math.floor(i / 10) * 50
    }))
    const entries = [
      ...site,
      {
        minX: 1e75,
        minY: 1e63,
        maxX: 1e75 + 10,
        maxY: 1e63 + 10
      }
    ]
    const sync = computeIntelligentExtents(entries)
    const asyncResult = await computeIntelligentExtentsAsync(entries)
    expect(asyncResult).toEqual(sync)
  })
})
