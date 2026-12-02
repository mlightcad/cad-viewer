import {
  acapViewCubeAdjacentFace,
  acapViewCubeAllParts,
  acapViewCubeFaceLabelMatrix,
  acapViewCubeFaceOrientation,
  acapViewCubeHomeOrientation,
  acapViewCubeIsPlanOrientation,
  acapViewCubeMatchPart,
  acapViewCubeOrientationForCardinal,
  acapViewCubeOrientationFromDirection,
  acapViewCubeOrientationFromTwist,
  acapViewCubeProjectPoint,
  acapViewCubeRollOrientation,
  acapViewCubeSnapOrientation,
  acapViewCubeTwistFromOrientation,
  acapViewCubeVec,
  acapViewCubeYawAboutWorldZ
} from '../src/view/AcApViewCubeOrientation'

describe('AcApViewCubeOrientation', () => {
  test('exposes 26 hotspots (6 faces + 12 edges + 8 corners)', () => {
    const parts = acapViewCubeAllParts()
    expect(parts).toHaveLength(26)
    expect(parts.filter(p => p.kind === 'face')).toHaveLength(6)
    expect(parts.filter(p => p.kind === 'edge')).toHaveLength(12)
    expect(parts.filter(p => p.kind === 'corner')).toHaveLength(8)
  })

  test('TOP looks along +Z with up near +Y', () => {
    const top = acapViewCubeFaceOrientation('top')
    expect(top.directionFromTarget.z).toBeCloseTo(1)
    expect(Math.abs(top.up.y)).toBeGreaterThan(0.9)
    expect(acapViewCubeIsPlanOrientation(top)).toBe(true)
  })

  test('FRONT looks along −Y with up near +Z', () => {
    const front = acapViewCubeFaceOrientation('front')
    expect(front.directionFromTarget.y).toBeCloseTo(-1)
    expect(front.up.z).toBeCloseTo(1)
  })

  test('home is southwest isometric', () => {
    const home = acapViewCubeHomeOrientation()
    expect(home.directionFromTarget.x).toBeLessThan(0)
    expect(home.directionFromTarget.y).toBeLessThan(0)
    expect(home.directionFromTarget.z).toBeGreaterThan(0)
    const len = Math.hypot(
      home.directionFromTarget.x,
      home.directionFromTarget.y,
      home.directionFromTarget.z
    )
    expect(len).toBeCloseTo(1)
  })

  test('matchPart recognizes TOP and SW corner', () => {
    const top = acapViewCubeFaceOrientation('top')
    expect(acapViewCubeMatchPart(top)?.id).toBe('top')

    const sw = acapViewCubeOrientationFromDirection(
      acapViewCubeVec(-1, -1, 1)
    )!
    expect(acapViewCubeMatchPart(sw)?.kind).toBe('corner')
  })

  test('snap pulls a near-preset free orbit onto the preset', () => {
    const near = acapViewCubeOrientationFromDirection(
      acapViewCubeVec(0.05, 0.05, 1)
    )!
    const snapped = acapViewCubeSnapOrientation(near)
    expect(acapViewCubeMatchPart(snapped)?.id).toBe('top')
  })

  test('roll rotates up ±90° about the view axis', () => {
    const top = acapViewCubeFaceOrientation('top')
    const rolled = acapViewCubeRollOrientation(top, true)
    // Clockwise looking down −Z: +Y up → +X up (screen-clockwise).
    expect(rolled.up.x).toBeCloseTo(1, 5)
    expect(Math.abs(rolled.up.y)).toBeLessThan(1e-6)
  })

  test('yaw about world Z preserves elevation and changes bearing', () => {
    const iso = acapViewCubeHomeOrientation()
    const yawed = acapViewCubeYawAboutWorldZ(iso, Math.PI / 2)
    expect(yawed.directionFromTarget.z).toBeCloseTo(
      iso.directionFromTarget.z,
      5
    )
    // (−1,−1) → (1,−1) under +90° about Z: x flips, elevation unchanged.
    expect(yawed.directionFromTarget.x).toBeCloseTo(
      -iso.directionFromTarget.y,
      5
    )
    expect(yawed.directionFromTarget.y).toBeCloseTo(
      iso.directionFromTarget.x,
      5
    )
  })

  test('twist round-trips through plan orientation', () => {
    const twist = Math.PI / 3
    const o = acapViewCubeOrientationFromTwist(twist)
    expect(acapViewCubeTwistFromOrientation(o)).toBeCloseTo(twist)
  })

  test('projectPoint puts TOP face center at widget center in plan view', () => {
    const top = acapViewCubeFaceOrientation('top')
    const p = acapViewCubeProjectPoint(
      acapViewCubeVec(0, 0, 1),
      top,
      60,
      60,
      22
    )
    expect(p.x).toBeCloseTo(60)
    expect(p.y).toBeCloseTo(60)
    expect(p.depth).toBeGreaterThan(0)
  })

  test('face label matrix is axis-aligned for TOP plan view', () => {
    const top = acapViewCubeFaceOrientation('top')
    const half = 22
    const m = acapViewCubeFaceLabelMatrix('top', top, 60, 60, half)!
    expect(m).not.toBeNull()
    // u = +X → screen right; v = +Y → screen up → SVG column (−v) is down.
    expect(m.e).toBeCloseTo(60)
    expect(m.f).toBeCloseTo(60)
    expect(Math.abs(m.b)).toBeLessThan(1e-6)
    expect(Math.abs(m.c)).toBeLessThan(1e-6)
    // |uScr|≈half, k=1/half → basis length ≈ 1 (local unit ≈ 1 px·em scale).
    expect(m.a).toBeCloseTo(1, 5)
    expect(m.d).toBeCloseTo(1, 5)
  })

  test('face label matrix skews under SW isometric', () => {
    const home = acapViewCubeHomeOrientation()
    const front = acapViewCubeFaceLabelMatrix('front', home, 60, 60, 22)!
    const right = acapViewCubeFaceLabelMatrix('right', home, 60, 60, 22)!
    expect(front).not.toBeNull()
    expect(right).not.toBeNull()
    // Angled faces: off-diagonal terms present (not axis-aligned flat text).
    expect(Math.abs(front.b) + Math.abs(front.c)).toBeGreaterThan(0.2)
    expect(Math.abs(right.b) + Math.abs(right.c)).toBeGreaterThan(0.2)
    // Distinct face centers so labels do not pile into one flat string.
    expect(Math.hypot(front.e - right.e, front.f - right.f)).toBeGreaterThan(8)
  })

  test('adjacent triangles follow default TOP up mapping', () => {
    const top = acapViewCubeFaceOrientation('top')
    expect(acapViewCubeAdjacentFace(top, 0)).toBe('back')
    expect(acapViewCubeAdjacentFace(top, 1)).toBe('right')
    expect(acapViewCubeAdjacentFace(top, 2)).toBe('front')
    expect(acapViewCubeAdjacentFace(top, 3)).toBe('left')
  })

  test('adjacent triangles respect TOP roll (screen-up → right after CW)', () => {
    const rolled = acapViewCubeRollOrientation(
      acapViewCubeFaceOrientation('top'),
      true
    )
    // After CW roll, screen-up is +X → RIGHT face.
    expect(acapViewCubeAdjacentFace(rolled, 0)).toBe('right')
    expect(acapViewCubeAdjacentFace(rolled, 1)).toBe('front')
    expect(acapViewCubeAdjacentFace(rolled, 2)).toBe('left')
    expect(acapViewCubeAdjacentFace(rolled, 3)).toBe('back')
  })

  test('cardinal click yaws isometric without changing elevation', () => {
    const home = acapViewCubeHomeOrientation()
    const next = acapViewCubeOrientationForCardinal(home, 'N', 0)
    expect(next.directionFromTarget.z).toBeCloseTo(
      home.directionFromTarget.z,
      5
    )
    // Looking toward +Y (north): horizontal look-from is −Y → dir.y < 0.
    expect(next.directionFromTarget.y).toBeLessThan(0)
    expect(Math.abs(next.directionFromTarget.x)).toBeLessThan(1e-6)
  })

  test('cardinal click on pure TOP sets up toward the cardinal', () => {
    const top = acapViewCubeFaceOrientation('top')
    const next = acapViewCubeOrientationForCardinal(top, 'E', 0)
    expect(acapViewCubeIsPlanOrientation(next)).toBe(true)
    // East = +X should become screen-up.
    expect(next.up.x).toBeCloseTo(1, 5)
    expect(Math.abs(next.up.y)).toBeLessThan(1e-6)
  })
})
