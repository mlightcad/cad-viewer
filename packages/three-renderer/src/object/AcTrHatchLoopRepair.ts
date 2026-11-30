import { AcGePoint2d, AcGePoint2dLike, log } from '@mlightcad/data-model'
import { GeometryEpsilon, PolyBool } from '@velipso/polybool'

/**
 * Returns whether two 2-D points are exactly equal.
 */
function isSamePoint2d(a: AcGePoint2dLike, b: AcGePoint2dLike): boolean {
  return a.x === b.x && a.y === b.y
}

/**
 * Orientation of `c` relative to the directed line `a`→`b`.
 */
function orientation2d(
  a: AcGePoint2dLike,
  b: AcGePoint2dLike,
  c: AcGePoint2dLike
): number {
  const value = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)
  if (value > 0) return 1
  if (value < 0) return -1
  return 0
}

/**
 * Returns whether segments `ab` and `cd` cross in their interiors.
 */
function segmentsProperlyIntersect(
  a: AcGePoint2dLike,
  b: AcGePoint2dLike,
  c: AcGePoint2dLike,
  d: AcGePoint2dLike
): boolean {
  return (
    orientation2d(a, b, c) !== orientation2d(a, b, d) &&
    orientation2d(c, d, a) !== orientation2d(c, d, b)
  )
}

/**
 * Open ring without a duplicated closing vertex.
 */
function openRing(points: AcGePoint2dLike[]): AcGePoint2dLike[] {
  const ring: AcGePoint2dLike[] = []
  for (const point of points) {
    if (
      !Number.isFinite(point.x) ||
      !Number.isFinite(point.y) ||
      (ring.length > 0 && isSamePoint2d(ring[ring.length - 1], point))
    ) {
      continue
    }
    ring.push(point)
  }
  while (ring.length > 1 && isSamePoint2d(ring[0], ring[ring.length - 1])) {
    ring.pop()
  }
  return ring
}

/**
 * True when a tessellated hatch loop can produce a fill polygon.
 *
 * DWG hatch paths sometimes store a zero-area out-and-back (two opposite
 * edges along the same segment, or a closed polyline with only two unique
 * vertices). Tessellation still yields `length >= 3` because the closing
 * vertex is duplicated, which previously tripped a false
 * "Failed to convert hatch boundaries!" warning even though earcut / Shape
 * geometry correctly produce no fill.
 */
export function isFillableHatchLoop(points: AcGePoint2dLike[]): boolean {
  const ring = openRing(points)
  if (ring.length < 3) {
    return false
  }
  let twiceArea = 0
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i]
    const q = ring[(i + 1) % ring.length]
    twiceArea += p.x * q.y - q.x * p.y
  }
  return twiceArea !== 0
}

/** One boundary edge of a hatch edge-path loop, reduced to its endpoints. */
export interface AcTrHatchLoopEdgeLike {
  readonly startPoint: AcGePoint2dLike
  readonly endPoint: AcGePoint2dLike
}

/**
 * Largest endpoint gap still treated as connected, as a fraction of the
 * loop's endpoint bounding-box diagonal. Real DWG logo hatches drift by
 * 0.01–0.1 units at the spline joints, while a genuinely open path misses
 * a whole edge (tens of percent of the loop size).
 */
const OPEN_LOOP_GAP_RATIO = 0.05

/**
 * Returns whether the edges of one hatch edge-path loop form a closed cycle.
 *
 * AutoCAD draws nothing for a boundary path whose edges leave a dangling end
 * (for example a U of three lines without the fourth side). Tessellation
 * closes every loop implicitly, so without this check such paths were filled
 * as if the missing edge existed. Edges may be stored in any order or
 * direction: the loop counts as closed when every endpoint meets an endpoint
 * of another edge within {@link OPEN_LOOP_GAP_RATIO} of the loop size.
 * Single edges that already close on themselves (full circles) are skipped.
 *
 * @param edges Boundary edges of one loop
 * @param minExtent Lower bound for the loop size (e.g. the diagonal of the
 * loop's curve bounding box). The endpoints alone underestimate the size of
 * loops made of few curved edges, such as a single nearly full arc.
 */
export function isClosedHatchEdgeLoop(
  edges: ReadonlyArray<AcTrHatchLoopEdgeLike>,
  minExtent = 0
): boolean {
  const ends: { x: number; y: number; edge: number }[] = []
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  edges.forEach((edge, index) => {
    for (const point of [edge.startPoint, edge.endPoint]) {
      if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) {
        continue
      }
      ends.push({ x: point.x, y: point.y, edge: index })
      minX = Math.min(minX, point.x)
      minY = Math.min(minY, point.y)
      maxX = Math.max(maxX, point.x)
      maxY = Math.max(maxY, point.y)
    }
  })
  if (ends.length === 0) {
    // Nothing to judge (e.g. all-invalid edges); leave the decision to the
    // existing fillability checks.
    return true
  }

  const extent = Math.max(
    Math.hypot(maxX - minX, maxY - minY),
    Number.isFinite(minExtent) ? minExtent : 0
  )
  const tolerance = extent * OPEN_LOOP_GAP_RATIO
  const toleranceSq = tolerance * tolerance
  const distanceSq = (a: AcGePoint2dLike, b: AcGePoint2dLike) =>
    (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y)

  for (let i = 0; i < ends.length; i++) {
    const end = ends[i]
    const edge = edges[end.edge]
    if (distanceSq(edge.startPoint, edge.endPoint) <= toleranceSq) {
      // Self-closing edge (full circle / closed spline).
      continue
    }
    let connected = false
    for (let j = 0; j < ends.length; j++) {
      const other = ends[j]
      if (other.edge !== end.edge && distanceSq(end, other) <= toleranceSq) {
        connected = true
        break
      }
    }
    if (!connected) {
      return false
    }
  }
  return true
}

/**
 * Returns whether the closed loop crosses itself.
 *
 * Hatch edge paths from DWG often meet at T-junctions without inserting a
 * shared vertex, so one long edge properly intersects another. Earcut then
 * invents triangles that cover the concave exterior (pattern lines "leak"
 * past the boundary).
 */
export function hatchLoopHasSelfIntersection(
  points: AcGePoint2dLike[]
): boolean {
  const ring = openRing(points)
  const count = ring.length
  if (count < 4) {
    return false
  }
  for (let i = 0; i < count; i++) {
    const a = ring[i]
    const b = ring[(i + 1) % count]
    for (let j = i + 1; j < count; j++) {
      if ((j + 1) % count === i || j === (i + 1) % count) {
        continue
      }
      const c = ring[j]
      const d = ring[(j + 1) % count]
      if (segmentsProperlyIntersect(a, b, c, d)) {
        return true
      }
    }
  }
  return false
}

function polyboolEpsilonFor(points: AcGePoint2dLike[]): number {
  const first = points[0]
  if (first && typeof (first as AcGePoint2d).relativeEps === 'function') {
    return Math.min((first as AcGePoint2d).relativeEps(), 1e-6)
  }
  const scale = Math.max(
    ...points.flatMap(p => [Math.abs(p.x), Math.abs(p.y)]),
    1
  )
  return Math.min(scale * 1e-9, 1e-6)
}

/**
 * Primary epsilon plus nearby scales.
 *
 * PolyBool throws "Zero-length segment detected" when a single epsilon sits
 * right on top of a near-coincident self-intersection (common after hatch
 * tessellation leaves a micrometre offset on an out-and-back edge). Trying a
 * few nearby values usually finds one that rebuilds cleanly.
 */
function polyboolEpsilonCandidates(points: AcGePoint2dLike[]): number[] {
  const primary = polyboolEpsilonFor(points)
  const candidates: number[] = []
  const seen = new Set<number>()
  for (const factor of [1, 0.1, 10, 0.01, 100]) {
    const epsilon = primary * factor
    if (
      !(epsilon > 0) ||
      epsilon < 1e-12 ||
      epsilon > 1e-2 ||
      seen.has(epsilon)
    ) {
      continue
    }
    seen.add(epsilon)
    candidates.push(epsilon)
  }
  return candidates
}

function rebuildHatchRegionsWithEpsilon(
  ring: AcGePoint2dLike[],
  epsilon: number
): AcGePoint2d[][] | undefined {
  const polybool = new PolyBool(new GeometryEpsilon(epsilon))
  const segments = polybool.segments({
    regions: [ring.map(p => [p.x, p.y] as [number, number])],
    inverted: false
  })
  // An edge drawn twice yields segments with no fill on either side. Without
  // a selection step they stay in the chain and either break it (no regions)
  // or swallow the boundary they trace (a notch disappears). A union with an
  // empty polygon keeps only segments that actually bound filled area.
  const empty = polybool.segments({ regions: [], inverted: false })
  const rebuilt = polybool.polygon(
    polybool.selectUnion(polybool.combine(segments, empty))
  )
  const regions = rebuilt.regions
    .filter(region => region.length >= 3)
    .map(region => region.map(p => new AcGePoint2d(p[0], p[1])))
  return regions.length > 0 ? regions : undefined
}

/**
 * Decomposes a self-intersecting hatch loop into simple even-odd regions.
 *
 * Uses PolyBool's segment rebuild (`segments` → `selectUnion` → `polygon`),
 * which splits at crossings, drops edges without fill on either side (edges
 * drawn twice), and emits non-self-intersecting rings earcut can triangulate.
 * Loops that are already simple are returned unchanged.
 *
 * @returns One or more simple rings. On failure, returns the original loop.
 */
export function resolveSelfIntersectingHatchLoop(
  points: AcGePoint2dLike[]
): AcGePoint2d[][] {
  const ring = openRing(points)
  if (ring.length < 3 || !hatchLoopHasSelfIntersection(ring)) {
    return [ring.map(p => new AcGePoint2d(p.x, p.y))]
  }

  const candidates = polyboolEpsilonCandidates(ring)
  let lastError: unknown
  let lastEpsilon = candidates[0]
  let sawEmpty = false
  for (const epsilon of candidates) {
    lastEpsilon = epsilon
    try {
      const regions = rebuildHatchRegionsWithEpsilon(ring, epsilon)
      if (regions) {
        return regions
      }
      sawEmpty = true
    } catch (error) {
      lastError = error
    }
  }
  if (lastError) {
    log.warn(
      `PolyBool hatch loop repair failed: ${lastError}, epsilon=${lastEpsilon}`
    )
  } else if (sawEmpty) {
    log.warn('PolyBool hatch loop repair produced no regions')
  }
  return [ring.map(p => new AcGePoint2d(p.x, p.y))]
}
