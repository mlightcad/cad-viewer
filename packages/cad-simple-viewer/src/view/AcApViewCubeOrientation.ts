/**
 * Pure orientation helpers for the AutoCAD-style ViewCube (26 clickable parts,
 * home SW isometric, roll, adjacent faces, free-orbit snap).
 *
 * Convention (WCS, matching AutoCAD ViewCube labels with North = +Y):
 * - TOP / BOTTOM look along ±Z
 * - FRONT / BACK look along ∓Y
 * - LEFT / RIGHT look along ∓X
 * Direction vectors are from the orbit target toward the camera.
 */

/** The six faces of the ViewCube. */
export type AcApViewCubeFace =
  | 'top'
  | 'bottom'
  | 'front'
  | 'back'
  | 'left'
  | 'right'

/** Shape of a ViewCube navigation target. */
export type AcApViewCubePartKind = 'face' | 'edge' | 'corner'

/** A three-dimensional vector used by ViewCube orientation helpers. */
export interface AcApViewCubeVec3 {
  x: number
  y: number
  z: number
}

/** Camera orientation represented by view direction and screen-up vectors. */
export interface AcApViewCubeOrientation {
  /** Unit vector from target toward the camera. */
  directionFromTarget: AcApViewCubeVec3
  /** Camera up (orthonormalized against the view direction). */
  up: AcApViewCubeVec3
}

/** A ViewCube target and its associated orientation. */
export interface AcApViewCubePart {
  id: string
  kind: AcApViewCubePartKind
  /** Face ids that define this hotspot (1 face / 2 edge / 3 corner). */
  faces: AcApViewCubeFace[]
  orientation: AcApViewCubeOrientation
}

const EPS = 1e-9
const PLAN_DOT = 0.999
/** Cosine threshold for snapping a free orbit to a preset (~12°). */
const SNAP_DOT = Math.cos((12 * Math.PI) / 180)

const FACE_DIRS: Record<AcApViewCubeFace, AcApViewCubeVec3> = {
  top: { x: 0, y: 0, z: 1 },
  bottom: { x: 0, y: 0, z: -1 },
  front: { x: 0, y: -1, z: 0 },
  back: { x: 0, y: 1, z: 0 },
  left: { x: -1, y: 0, z: 0 },
  right: { x: 1, y: 0, z: 0 }
}

const FACE_ORDER: AcApViewCubeFace[] = [
  'top',
  'bottom',
  'front',
  'back',
  'left',
  'right'
]

/** Opposite face for adjacent-triangle navigation. */
const OPPOSITE: Record<AcApViewCubeFace, AcApViewCubeFace> = {
  top: 'bottom',
  bottom: 'top',
  front: 'back',
  back: 'front',
  left: 'right',
  right: 'left'
}

/**
 * For each face view, the four adjacent faces in screen order
 * (top / right / bottom / left triangle), assuming the default face up.
 */
const ADJACENT_ON_FACE: Record<
  AcApViewCubeFace,
  [AcApViewCubeFace, AcApViewCubeFace, AcApViewCubeFace, AcApViewCubeFace]
> = {
  // Looking from +Z, up = +Y: screen-up = back, right = right, down = front, left = left
  top: ['back', 'right', 'front', 'left'],
  // Looking from -Z, up = +Y: screen-up = front, right = right, down = back, left = left
  bottom: ['front', 'right', 'back', 'left'],
  // Looking from -Y, up = +Z
  front: ['top', 'right', 'bottom', 'left'],
  back: ['top', 'left', 'bottom', 'right'],
  left: ['top', 'front', 'bottom', 'back'],
  right: ['top', 'back', 'bottom', 'front']
}

let cachedParts: AcApViewCubePart[] | null = null

export function acapViewCubeVec(
  x: number,
  y: number,
  z: number
): AcApViewCubeVec3 {
  return { x, y, z }
}

export function acapViewCubeLen(v: AcApViewCubeVec3): number {
  return Math.hypot(v.x, v.y, v.z)
}

export function acapViewCubeNormalize(
  v: AcApViewCubeVec3
): AcApViewCubeVec3 | null {
  const len = acapViewCubeLen(v)
  if (len < EPS) return null
  return { x: v.x / len, y: v.y / len, z: v.z / len }
}

export function acapViewCubeDot(
  a: AcApViewCubeVec3,
  b: AcApViewCubeVec3
): number {
  return a.x * b.x + a.y * b.y + a.z * b.z
}

export function acapViewCubeCross(
  a: AcApViewCubeVec3,
  b: AcApViewCubeVec3
): AcApViewCubeVec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x
  }
}

export function acapViewCubeAdd(
  a: AcApViewCubeVec3,
  b: AcApViewCubeVec3
): AcApViewCubeVec3 {
  return { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z }
}

export function acapViewCubeScale(
  v: AcApViewCubeVec3,
  s: number
): AcApViewCubeVec3 {
  return { x: v.x * s, y: v.y * s, z: v.z * s }
}

/**
 * Builds a camera basis: direction from target to camera + orthonormal up.
 * Prefers world +Z as up when the view is not along ±Z; otherwise +Y.
 */
export function acapViewCubeOrientationFromDirection(
  directionFromTarget: AcApViewCubeVec3,
  preferredUp?: AcApViewCubeVec3
): AcApViewCubeOrientation | null {
  const dir = acapViewCubeNormalize(directionFromTarget)
  if (!dir) return null

  let upHint =
    preferredUp ??
    (Math.abs(dir.z) > PLAN_DOT
      ? acapViewCubeVec(0, 1, 0)
      : acapViewCubeVec(0, 0, 1))

  // If preferred up is parallel to dir, fall back.
  if (Math.abs(acapViewCubeDot(dir, upHint)) > PLAN_DOT) {
    upHint =
      Math.abs(dir.z) > PLAN_DOT
        ? acapViewCubeVec(0, 1, 0)
        : acapViewCubeVec(0, 0, 1)
  }

  const right = acapViewCubeNormalize(acapViewCubeCross(upHint, dir))
  if (!right) return null
  const up = acapViewCubeNormalize(acapViewCubeCross(dir, right))
  if (!up) return null
  return { directionFromTarget: dir, up }
}

function orientationFromFaces(
  faces: AcApViewCubeFace[]
): AcApViewCubeOrientation | null {
  let sum = acapViewCubeVec(0, 0, 0)
  for (const f of faces) {
    sum = acapViewCubeAdd(sum, FACE_DIRS[f])
  }
  return acapViewCubeOrientationFromDirection(sum)
}

/**
 * All 26 ViewCube hotspots (6 faces + 12 edges + 8 corners).
 */
export function acapViewCubeAllParts(): AcApViewCubePart[] {
  if (cachedParts) return cachedParts

  const parts: AcApViewCubePart[] = []

  for (const face of FACE_ORDER) {
    const orientation = orientationFromFaces([face])
    if (!orientation) continue
    parts.push({
      id: face,
      kind: 'face',
      faces: [face],
      orientation
    })
  }

  for (let i = 0; i < FACE_ORDER.length; i++) {
    for (let j = i + 1; j < FACE_ORDER.length; j++) {
      const a = FACE_ORDER[i]
      const b = FACE_ORDER[j]
      if (OPPOSITE[a] === b) continue
      const orientation = orientationFromFaces([a, b])
      if (!orientation) continue
      parts.push({
        id: `${a}-${b}`,
        kind: 'edge',
        faces: [a, b],
        orientation
      })
    }
  }

  for (const z of ['top', 'bottom'] as const) {
    for (const y of ['front', 'back'] as const) {
      for (const x of ['left', 'right'] as const) {
        const faces: AcApViewCubeFace[] = [z, y, x]
        const orientation = orientationFromFaces(faces)
        if (!orientation) continue
        parts.push({
          id: `${z}-${y}-${x}`,
          kind: 'corner',
          faces,
          orientation
        })
      }
    }
  }

  cachedParts = parts
  return parts
}

/** Default Home orientation: top view. */
export function acapViewCubeHomeOrientation(): AcApViewCubeOrientation {
  return acapViewCubeFaceOrientation('top')
}

export function acapViewCubeFaceOrientation(
  face: AcApViewCubeFace
): AcApViewCubeOrientation {
  return (
    orientationFromFaces([face]) ?? {
      directionFromTarget: FACE_DIRS[face],
      up:
        face === 'top' || face === 'bottom'
          ? acapViewCubeVec(0, 1, 0)
          : acapViewCubeVec(0, 0, 1)
    }
  )
}

export function acapViewCubeIsPlanOrientation(
  orientation: AcApViewCubeOrientation
): boolean {
  return Math.abs(orientation.directionFromTarget.z) > PLAN_DOT
}

/**
 * True when the orientation matches one of the 26 presets (direction only;
 * roll around the view axis is ignored for "solid outline" feedback).
 */
export function acapViewCubeMatchPart(
  orientation: AcApViewCubeOrientation,
  epsilonDot = PLAN_DOT
): AcApViewCubePart | null {
  const dir = orientation.directionFromTarget
  let best: AcApViewCubePart | null = null
  let bestDot = -Infinity
  for (const part of acapViewCubeAllParts()) {
    const d = acapViewCubeDot(dir, part.orientation.directionFromTarget)
    if (d > bestDot) {
      bestDot = d
      best = part
    }
  }
  if (!best || bestDot < epsilonDot) return null
  return best
}

export function acapViewCubeSnapOrientation(
  orientation: AcApViewCubeOrientation
): AcApViewCubeOrientation {
  const match = acapViewCubeMatchPart(orientation, SNAP_DOT)
  if (!match) return orientation
  // Keep current roll when snapping to the matched direction.
  return (
    acapViewCubeOrientationFromDirection(
      match.orientation.directionFromTarget,
      orientation.up
    ) ?? match.orientation
  )
}

/**
 * Rolls ±90° about the view axis (camera looks along −directionFromTarget).
 *
 * @param clockwise - Screen-clockwise when looking at the model.
 */
export function acapViewCubeRollOrientation(
  orientation: AcApViewCubeOrientation,
  clockwise: boolean
): AcApViewCubeOrientation {
  const dir = orientation.directionFromTarget
  const right = acapViewCubeNormalize(
    acapViewCubeCross(orientation.up, dir)
  )
  if (!right) return orientation
  // Looking toward −dir: screen-clockwise maps up → ±right.
  const signed = clockwise ? right : acapViewCubeScale(right, -1)
  return (
    acapViewCubeOrientationFromDirection(dir, signed) ?? orientation
  )
}

/**
 * Adjacent face for a face-view triangle, based on the *current* screen axes
 * so roll is respected (screen-up triangle → face whose normal aligns with up).
 *
 * @param slot - 0=screen-up, 1=screen-right, 2=screen-down, 3=screen-left.
 */
export function acapViewCubeAdjacentFace(
  orientation: AcApViewCubeOrientation,
  slot: 0 | 1 | 2 | 3
): AcApViewCubeFace {
  const dir = orientation.directionFromTarget
  const up = orientation.up
  const right = acapViewCubeNormalize(acapViewCubeCross(up, dir))
  if (!right) {
    const matched = acapViewCubeMatchPart(orientation)
    const face = (matched?.faces[0] ?? 'top') as AcApViewCubeFace
    return ADJACENT_ON_FACE[face][slot]
  }
  const slotDir =
    slot === 0
      ? up
      : slot === 1
        ? right
        : slot === 2
          ? acapViewCubeScale(up, -1)
          : acapViewCubeScale(right, -1)

  let best: AcApViewCubeFace = 'front'
  let bestDot = -Infinity
  for (const face of FACE_ORDER) {
    // Skip the current / opposite face (nearly along the view axis).
    if (Math.abs(acapViewCubeDot(FACE_DIRS[face], dir)) > 0.5) continue
    const d = acapViewCubeDot(FACE_DIRS[face], slotDir)
    if (d > bestDot) {
      bestDot = d
      best = face
    }
  }
  return best
}

/**
 * Applies a turntable yaw about world +Z (compass ring / cardinal).
 */
export function acapViewCubeYawAboutWorldZ(
  orientation: AcApViewCubeOrientation,
  deltaRad: number
): AcApViewCubeOrientation {
  const c = Math.cos(deltaRad)
  const s = Math.sin(deltaRad)
  const rot = (v: AcApViewCubeVec3): AcApViewCubeVec3 => ({
    x: v.x * c - v.y * s,
    y: v.x * s + v.y * c,
    z: v.z
  })
  return (
    acapViewCubeOrientationFromDirection(
      rot(orientation.directionFromTarget),
      rot(orientation.up)
    ) ?? orientation
  )
}

/**
 * Target orientation so a compass cardinal points to screen-up (Back of TOP).
 * Elevates are preserved: only the horizontal bearing of the view changes.
 */
export function acapViewCubeOrientationForCardinal(
  current: AcApViewCubeOrientation,
  cardinal: 'N' | 'E' | 'S' | 'W',
  northAngleRad: number
): AcApViewCubeOrientation {
  // Desired world direction that should appear at screen-up on the compass.
  const n = northAngleRad
  const north = { x: -Math.sin(n), y: Math.cos(n) }
  const east = { x: Math.cos(n), y: Math.sin(n) }
  let want: { x: number; y: number }
  switch (cardinal) {
    case 'N':
      want = north
      break
    case 'E':
      want = east
      break
    case 'S':
      want = { x: -north.x, y: -north.y }
      break
    case 'W':
      want = { x: -east.x, y: -east.y }
      break
  }

  const dir = current.directionFromTarget
  const horiz = { x: dir.x, y: dir.y }
  const horizLen = Math.hypot(horiz.x, horiz.y)
  if (horizLen < 1e-6) {
    // Pure top/bottom: fall back to plan twist via a near-top direction.
    const twisted = acapViewCubeOrientationFromDirection(
      acapViewCubeVec(0, 0, dir.z >= 0 ? 1 : -1),
      acapViewCubeVec(want.x, want.y, 0)
    )
    return twisted ?? current
  }

  // Current screen-up horizontal bearing of the view (projection of camera up
  // onto XY, or opposite of horizontal view dir for elevated views).
  // For compass: we want `want` to face the Back edge (screen-up on TOP).
  // Bearing of current horizontal look-from (dir.xy) should become −want
  // when looking from the south of the desired north... 
  // Camera sits along dir; the "front" of the view looks toward −dir.xy.
  // Screen-up on TOP is +Y of camera.up projected... Simpler: yaw so that
  // −dir.xy aligns with `want` (looking toward the cardinal).
  const lookHoriz = { x: -horiz.x / horizLen, y: -horiz.y / horizLen }
  // Compass bearing θ = atan2(x, y): 0 = +Y (N), +π/2 = +X (E).
  // Standard Z yaw rotates (x,y) CCW and *decreases* θ, so yaw by
  // (current − target) to increase θ toward the desired cardinal.
  const currentAng = Math.atan2(lookHoriz.x, lookHoriz.y)
  const targetAng = Math.atan2(want.x, want.y)
  let delta = currentAng - targetAng
  while (delta > Math.PI) delta -= Math.PI * 2
  while (delta <= -Math.PI) delta += Math.PI * 2
  return acapViewCubeYawAboutWorldZ(current, delta)
}

/**
 * Free-orbit step from pointer deltas (pixels → radians).
 * Azimuth about world Z, polar about camera right.
 */
export function acapViewCubeOrbitByPointer(
  orientation: AcApViewCubeOrientation,
  deltaXPx: number,
  deltaYPx: number,
  radiansPerPixel = 0.005
): AcApViewCubeOrientation {
  let next = acapViewCubeYawAboutWorldZ(
    orientation,
    -deltaXPx * radiansPerPixel
  )
  const right = acapViewCubeNormalize(
    acapViewCubeCross(next.up, next.directionFromTarget)
  )
  if (!right) return next
  const polar = -deltaYPx * radiansPerPixel
  const c = Math.cos(polar)
  const s = Math.sin(polar)
  // Rodrigues around `right`
  const rotAroundRight = (v: AcApViewCubeVec3): AcApViewCubeVec3 => {
    const dot = acapViewCubeDot(right, v)
    const cross = acapViewCubeCross(right, v)
    return {
      x: v.x * c + cross.x * s + right.x * dot * (1 - c),
      y: v.y * c + cross.y * s + right.y * dot * (1 - c),
      z: v.z * c + cross.z * s + right.z * dot * (1 - c)
    }
  }
  next =
    acapViewCubeOrientationFromDirection(
      rotAroundRight(next.directionFromTarget),
      rotAroundRight(next.up)
    ) ?? next
  return next
}

/**
 * Projects a WCS unit-cube point into ViewCube SVG coordinates.
 *
 * @param half - Half-extent of the drawn cube in SVG units.
 */
export function acapViewCubeProjectPoint(
  point: AcApViewCubeVec3,
  orientation: AcApViewCubeOrientation,
  cx: number,
  cy: number,
  half: number
): { x: number; y: number; depth: number } {
  const dir = orientation.directionFromTarget
  const up = orientation.up
  const right =
    acapViewCubeNormalize(acapViewCubeCross(up, dir)) ??
    acapViewCubeVec(1, 0, 0)
  const trueUp =
    acapViewCubeNormalize(acapViewCubeCross(dir, right)) ?? up
  const sx = acapViewCubeDot(point, right)
  const sy = acapViewCubeDot(point, trueUp)
  const depth = acapViewCubeDot(point, dir)
  return {
    x: cx + sx * half,
    y: cy - sy * half,
    depth
  }
}

/** Outward face normal for cube face. */
export function acapViewCubeFaceNormal(
  face: AcApViewCubeFace
): AcApViewCubeVec3 {
  return FACE_DIRS[face]
}

/**
 * In-face label axes (unit): `u` = text left→right, `v` = text bottom→top.
 * Matches AutoCAD ViewCube lettering when the face is viewed head-on.
 */
export function acapViewCubeFaceLabelAxes(face: AcApViewCubeFace): {
  u: AcApViewCubeVec3
  v: AcApViewCubeVec3
  center: AcApViewCubeVec3
} {
  switch (face) {
    case 'top':
      return {
        u: acapViewCubeVec(1, 0, 0),
        v: acapViewCubeVec(0, 1, 0),
        center: acapViewCubeVec(0, 0, 1)
      }
    case 'bottom':
      return {
        u: acapViewCubeVec(1, 0, 0),
        v: acapViewCubeVec(0, -1, 0),
        center: acapViewCubeVec(0, 0, -1)
      }
    case 'front':
      return {
        u: acapViewCubeVec(1, 0, 0),
        v: acapViewCubeVec(0, 0, 1),
        center: acapViewCubeVec(0, -1, 0)
      }
    case 'back':
      return {
        u: acapViewCubeVec(-1, 0, 0),
        v: acapViewCubeVec(0, 0, 1),
        center: acapViewCubeVec(0, 1, 0)
      }
    case 'left':
      return {
        u: acapViewCubeVec(0, -1, 0),
        v: acapViewCubeVec(0, 0, 1),
        center: acapViewCubeVec(-1, 0, 0)
      }
    case 'right':
      return {
        u: acapViewCubeVec(0, 1, 0),
        v: acapViewCubeVec(0, 0, 1),
        center: acapViewCubeVec(1, 0, 0)
      }
  }
}

/**
 * SVG `matrix(a b c d e f)` that maps local label space onto a projected face.
 *
 * Local +X = face `u` (text right), local +Y = face −`v` (SVG Y-down).
 * Use with `font-size = half * 0.45`: when the face is head-on,
 * `|vScr| ≈ half`, so letter height ≈ `0.45 * half` px.
 *
 * Returns `null` when the face is too edge-on for readable text.
 */
export function acapViewCubeFaceLabelMatrix(
  face: AcApViewCubeFace,
  orientation: AcApViewCubeOrientation,
  cx: number,
  cy: number,
  half: number
): { a: number; b: number; c: number; d: number; e: number; f: number } | null {
  const { u, v, center } = acapViewCubeFaceLabelAxes(face)
  const o = acapViewCubeProjectPoint(center, orientation, cx, cy, half)
  const pu = acapViewCubeProjectPoint(
    acapViewCubeAdd(center, u),
    orientation,
    cx,
    cy,
    half
  )
  const pv = acapViewCubeProjectPoint(
    acapViewCubeAdd(center, v),
    orientation,
    cx,
    cy,
    half
  )
  const ux = pu.x - o.x
  const uy = pu.y - o.y
  const vx = pv.x - o.x
  const vy = pv.y - o.y
  // Parallelogram area in screen px²; hide when the face is nearly edge-on.
  const area = Math.abs(ux * vy - uy * vx)
  if (area < half * half * 0.08) return null

  // One local unit → one unit-cube step on the face (≈ `half` px head-on).
  // font-size is set to `half * labelScale`, so on-screen height ≈ that many px.
  const k = 1 / half
  return {
    a: ux * k,
    b: uy * k,
    // SVG +Y is down; face `v` is text up → column is −v.
    c: -vx * k,
    d: -vy * k,
    e: o.x,
    f: o.y
  }
}

/** True when the face is front-facing for the current view. */
export function acapViewCubeFaceVisible(
  face: AcApViewCubeFace,
  orientation: AcApViewCubeOrientation
): boolean {
  return acapViewCubeDot(FACE_DIRS[face], orientation.directionFromTarget) > 0.01
}

/**
 * Plan-view twist (radians) encoded by camera up when looking along ±Z.
 * Matches {@link AcTrBaseView.viewTwistAngle}: 0 ⇒ screen-up = +Y.
 */
export function acapViewCubeTwistFromOrientation(
  orientation: AcApViewCubeOrientation
): number {
  if (!acapViewCubeIsPlanOrientation(orientation)) return 0
  const up = orientation.up
  const sign = orientation.directionFromTarget.z >= 0 ? 1 : -1
  return Math.atan2(-sign * up.x, sign * up.y)
}

/**
 * Builds a plan (TOP/BOTTOM) orientation from a twist angle.
 */
export function acapViewCubeOrientationFromTwist(
  twistRad: number,
  fromTop = true
): AcApViewCubeOrientation {
  const dir = acapViewCubeVec(0, 0, fromTop ? 1 : -1)
  const up = acapViewCubeVec(-Math.sin(twistRad), Math.cos(twistRad), 0)
  return (
    acapViewCubeOrientationFromDirection(dir, up) ?? {
      directionFromTarget: dir,
      up
    }
  )
}

export function acapViewCubeLerpOrientation(
  from: AcApViewCubeOrientation,
  to: AcApViewCubeOrientation,
  t: number
): AcApViewCubeOrientation {
  const u = Math.min(1, Math.max(0, t))
  const dir = acapViewCubeNormalize(
    acapViewCubeAdd(
      acapViewCubeScale(from.directionFromTarget, 1 - u),
      acapViewCubeScale(to.directionFromTarget, u)
    )
  )
  const up = acapViewCubeNormalize(
    acapViewCubeAdd(
      acapViewCubeScale(from.up, 1 - u),
      acapViewCubeScale(to.up, u)
    )
  )
  if (!dir) return to
  return (
    acapViewCubeOrientationFromDirection(dir, up ?? to.up) ?? to
  )
}
