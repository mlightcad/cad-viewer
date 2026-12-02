/**
 * Pure angle helpers for the AutoCAD-style ViewCube compass (2D plan twist).
 *
 * Camera twist uses {@link AcTrBaseView.viewTwistAngle}: when twist is `0`,
 * screen-up is WCS +Y. AutoCAD `NORTHDIRECTION` is the angle from WCS +Y to
 * grid North (CCW about +Z); default `0` means North = +Y.
 */

/** Cardinal directions on the compass ring. */
export type AcApViewCubeCardinal = 'N' | 'E' | 'S' | 'W'

const TWO_PI = Math.PI * 2

/**
 * Returns the model North angle in radians (AutoCAD `NORTHDIRECTION`).
 *
 * Hook for a future sysvar; today always `0` (WCS +Y is North).
 */
export function acapViewCubeNorthAngleRad(_database?: unknown): number {
  return 0
}

/**
 * Normalizes an angle to (-π, π].
 */
export function acapNormalizeAngleRad(angle: number): number {
  if (!Number.isFinite(angle)) return 0
  let a = angle % TWO_PI
  if (a > Math.PI) a -= TWO_PI
  if (a <= -Math.PI) a += TWO_PI
  return a
}

/**
 * Shortest signed delta from `from` to `to` in (-π, π].
 */
export function acapShortestAngleDeltaRad(from: number, to: number): number {
  return acapNormalizeAngleRad(to - from)
}

/**
 * World-space unit direction for a compass cardinal, given North angle.
 *
 * North = rotate(+Y) by `northAngle` CCW about +Z.
 */
export function acapCardinalWorldDirection(
  cardinal: AcApViewCubeCardinal,
  northAngleRad: number
): { x: number; y: number } {
  const n = northAngleRad
  const north = { x: -Math.sin(n), y: Math.cos(n) }
  const east = { x: Math.cos(n), y: Math.sin(n) }
  switch (cardinal) {
    case 'N':
      return north
    case 'E':
      return east
    case 'S':
      return { x: -north.x, y: -north.y }
    case 'W':
      return { x: -east.x, y: -east.y }
  }
}

/**
 * Target {@link AcTrBaseView.viewTwistAngle} so `cardinal` maps to screen-up
 * (Back edge of the TOP ViewCube face).
 */
export function acapTargetTwistForCardinal(
  cardinal: AcApViewCubeCardinal,
  northAngleRad: number
): number {
  switch (cardinal) {
    case 'N':
      return northAngleRad
    case 'E':
      return northAngleRad - Math.PI / 2
    case 'S':
      return northAngleRad + Math.PI
    case 'W':
      return northAngleRad + Math.PI / 2
  }
}

/**
 * Next twist after a cardinal click, taking the shortest path from `current`.
 */
export function acapTwistAfterCardinalClick(
  currentTwistRad: number,
  cardinal: AcApViewCubeCardinal,
  northAngleRad: number
): number {
  const target = acapTargetTwistForCardinal(cardinal, northAngleRad)
  return currentTwistRad + acapShortestAngleDeltaRad(currentTwistRad, target)
}

/**
 * SVG / widget rotation (radians) for the compass ring so N tracks world North.
 *
 * Positive rotates the ring clockwise (CSS/SVG `rotate`), matching screen-up
 * at 12 o'clock.
 */
export function acapCompassRingRotationRad(
  viewTwistRad: number,
  northAngleRad: number
): number {
  return viewTwistRad - northAngleRad
}

/**
 * Pointer angle about widget center, measured from screen-up toward screen-right
 * (clockwise in Y-down canvas coordinates), in radians.
 */
export function acapPointerAngleFromUpRad(
  clientX: number,
  clientY: number,
  centerClientX: number,
  centerClientY: number
): number {
  const dx = clientX - centerClientX
  const dy = clientY - centerClientY
  // atan2(dx, -dy): 0 at screen-up, +π/2 at screen-right.
  return Math.atan2(dx, -dy)
}

/**
 * Twist delta from a compass-ring drag step (previous → current pointer angle).
 */
export function acapTwistDeltaFromDragAngles(
  previousAngleRad: number,
  currentAngleRad: number
): number {
  return acapShortestAngleDeltaRad(previousAngleRad, currentAngleRad)
}

/**
 * Applies a ±90° roll about the view axis (TOP face roll arrows).
 *
 * @param clockwise - True for clockwise roll when looking down onto TOP.
 */
export function acapTwistAfterRoll(
  currentTwistRad: number,
  clockwise: boolean
): number {
  // Looking down −Z: clockwise on screen increases twist (same as ring drag).
  const delta = clockwise ? Math.PI / 2 : -Math.PI / 2
  return currentTwistRad + delta
}

/**
 * Linearly interpolates angles along the shortest path.
 */
export function acapLerpAngleRad(from: number, to: number, t: number): number {
  const u = Math.min(1, Math.max(0, t))
  return from + acapShortestAngleDeltaRad(from, to) * u
}
