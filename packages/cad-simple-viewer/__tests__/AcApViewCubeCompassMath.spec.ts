import {
  acapCardinalWorldDirection,
  acapCompassRingRotationRad,
  acapLerpAngleRad,
  acapNormalizeAngleRad,
  acapPointerAngleFromUpRad,
  acapShortestAngleDeltaRad,
  acapTargetTwistForCardinal,
  acapTwistAfterCardinalClick,
  acapTwistAfterRoll,
  acapTwistDeltaFromDragAngles,
  acapViewCubeNorthAngleRad
} from '../src/view/AcApViewCubeCompassMath'

const TWO_PI = Math.PI * 2

describe('AcApViewCubeCompassMath', () => {
  test('north angle defaults to 0', () => {
    expect(acapViewCubeNorthAngleRad()).toBe(0)
    expect(acapViewCubeNorthAngleRad({})).toBe(0)
  })

  test('normalizeAngle wraps into (-π, π]', () => {
    expect(acapNormalizeAngleRad(0)).toBe(0)
    expect(acapNormalizeAngleRad(Math.PI)).toBeCloseTo(Math.PI)
    expect(acapNormalizeAngleRad(-Math.PI)).toBeCloseTo(Math.PI)
    expect(acapNormalizeAngleRad(3 * Math.PI)).toBeCloseTo(Math.PI)
    expect(acapNormalizeAngleRad((-3 * Math.PI) / 2)).toBeCloseTo(Math.PI / 2)
  })

  test('shortest delta prefers the short way around', () => {
    expect(acapShortestAngleDeltaRad(0, Math.PI / 2)).toBeCloseTo(Math.PI / 2)
    expect(acapShortestAngleDeltaRad(0, -Math.PI / 2)).toBeCloseTo(-Math.PI / 2)
    expect(acapShortestAngleDeltaRad(0.1, TWO_PI - 0.1)).toBeCloseTo(-0.2)
  })

  test('cardinal world directions with north=0', () => {
    const n = acapCardinalWorldDirection('N', 0)
    expect(n.x).toBeCloseTo(0)
    expect(n.y).toBeCloseTo(1)
    expect(acapCardinalWorldDirection('E', 0).x).toBeCloseTo(1)
    expect(acapCardinalWorldDirection('E', 0).y).toBeCloseTo(0)
    expect(acapCardinalWorldDirection('S', 0).x).toBeCloseTo(0)
    expect(acapCardinalWorldDirection('S', 0).y).toBeCloseTo(-1)
    expect(acapCardinalWorldDirection('W', 0).x).toBeCloseTo(-1)
    expect(acapCardinalWorldDirection('W', 0).y).toBeCloseTo(0)
  })

  test('cardinal world directions rotate with north angle', () => {
    const n = Math.PI / 2
    // North = rotate +Y by +90° CCW → −X
    expect(acapCardinalWorldDirection('N', n).x).toBeCloseTo(-1)
    expect(acapCardinalWorldDirection('N', n).y).toBeCloseTo(0)
    expect(acapCardinalWorldDirection('E', n).x).toBeCloseTo(0)
    expect(acapCardinalWorldDirection('E', n).y).toBeCloseTo(1)
  })

  test('target twist maps cardinal to screen-up', () => {
    expect(acapTargetTwistForCardinal('N', 0)).toBeCloseTo(0)
    expect(acapTargetTwistForCardinal('E', 0)).toBeCloseTo(-Math.PI / 2)
    expect(acapTargetTwistForCardinal('S', 0)).toBeCloseTo(Math.PI)
    expect(acapTargetTwistForCardinal('W', 0)).toBeCloseTo(Math.PI / 2)

    const north = Math.PI / 6
    expect(acapTargetTwistForCardinal('N', north)).toBeCloseTo(north)
    expect(acapTargetTwistForCardinal('E', north)).toBeCloseTo(
      north - Math.PI / 2
    )
  })

  test('cardinal click takes the shortest path', () => {
    // Near +π, clicking S (target π) should stay near π, not jump −π.
    const nearPi = Math.PI - 0.05
    const after = acapTwistAfterCardinalClick(nearPi, 'S', 0)
    expect(acapShortestAngleDeltaRad(nearPi, after)).toBeCloseTo(0.05)

    // From 0, click W → +π/2 (not −3π/2).
    expect(acapTwistAfterCardinalClick(0, 'W', 0)).toBeCloseTo(Math.PI / 2)
  })

  test('ring rotation is twist minus north', () => {
    expect(acapCompassRingRotationRad(0.4, 0.1)).toBeCloseTo(0.3)
  })

  test('pointer angle from up: top / right / left', () => {
    expect(acapPointerAngleFromUpRad(10, 0, 10, 10)).toBeCloseTo(0)
    expect(acapPointerAngleFromUpRad(20, 10, 10, 10)).toBeCloseTo(Math.PI / 2)
    expect(acapPointerAngleFromUpRad(0, 10, 10, 10)).toBeCloseTo(-Math.PI / 2)
  })

  test('drag delta follows pointer angle change', () => {
    expect(acapTwistDeltaFromDragAngles(0, Math.PI / 4)).toBeCloseTo(
      Math.PI / 4
    )
    expect(
      acapTwistDeltaFromDragAngles(Math.PI - 0.1, -Math.PI + 0.1)
    ).toBeCloseTo(0.2)
  })

  test('roll adds ±90°', () => {
    expect(acapTwistAfterRoll(0, true)).toBeCloseTo(Math.PI / 2)
    expect(acapTwistAfterRoll(0, false)).toBeCloseTo(-Math.PI / 2)
  })

  test('lerpAngle walks the short arc', () => {
    expect(acapLerpAngleRad(0, Math.PI / 2, 0.5)).toBeCloseTo(Math.PI / 4)
    // From 0.1 toward −0.1 crossing 0
    expect(acapLerpAngleRad(0.1, -0.1, 0.5)).toBeCloseTo(0)
  })
})
