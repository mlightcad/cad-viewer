import { ML_UI_Z_CANVAS_HTML_OVERLAY } from '../editor/global/AcEdUiLayout.js'
import { AcApI18n } from '../i18n/AcApI18n.js'
import {
  acapCompassRingRotationRad,
  type AcApViewCubeCardinal
} from './AcApViewCubeCompassMath.js'
import {
  acapViewCubeAllParts,
  type AcApViewCubeFace,
  acapViewCubeFaceLabelMatrix,
  acapViewCubeFaceNormal,
  acapViewCubeFaceVisible,
  acapViewCubeMatchPart,
  type AcApViewCubeOrientation,
  type AcApViewCubePart,
  acapViewCubeProjectPoint,
  acapViewCubeVec,
  type AcApViewCubeVec3
} from './AcApViewCubeOrientation.js'

const STYLE_ID = 'ml-viewcube-compass-styles'
/** Widget CSS width (cube + compass). */
const WIDGET_SIZE = 120
/** Extra height below the ring for the UCS name / dropdown. */
const UCS_BAND = 18
const WIDGET_HEIGHT = WIDGET_SIZE + UCS_BAND
/** Margin from the canvas top-right corner. */
const MARGIN = 12

/** Compass / cube center in widget coordinates. */
const COMPASS_CX = WIDGET_SIZE / 2
const COMPASS_CY = WIDGET_SIZE / 2
/** Outer radius of the N/E/S/W compass ring. */
const COMPASS_OUTER_R = 54
/** Inner radius of the compass ring band. */
const COMPASS_INNER_R = 42
/**
 * Roll-arc radius — concentric with the compass ring, pushed farther out
 * toward the top-right corner (AutoCAD ViewCube style).
 */
const ROLL_ARC_R = COMPASS_OUTER_R + 11
/** Half-extent of the projected unit cube in SVG units. */
const CUBE_HALF = 22

const FACE_CORNERS: Record<AcApViewCubeFace, AcApViewCubeVec3[]> = {
  top: [
    acapViewCubeVec(-1, -1, 1),
    acapViewCubeVec(1, -1, 1),
    acapViewCubeVec(1, 1, 1),
    acapViewCubeVec(-1, 1, 1)
  ],
  bottom: [
    acapViewCubeVec(-1, -1, -1),
    acapViewCubeVec(-1, 1, -1),
    acapViewCubeVec(1, 1, -1),
    acapViewCubeVec(1, -1, -1)
  ],
  front: [
    acapViewCubeVec(-1, -1, -1),
    acapViewCubeVec(1, -1, -1),
    acapViewCubeVec(1, -1, 1),
    acapViewCubeVec(-1, -1, 1)
  ],
  back: [
    acapViewCubeVec(1, 1, -1),
    acapViewCubeVec(-1, 1, -1),
    acapViewCubeVec(-1, 1, 1),
    acapViewCubeVec(1, 1, 1)
  ],
  left: [
    acapViewCubeVec(-1, 1, -1),
    acapViewCubeVec(-1, -1, -1),
    acapViewCubeVec(-1, -1, 1),
    acapViewCubeVec(-1, 1, 1)
  ],
  right: [
    acapViewCubeVec(1, -1, -1),
    acapViewCubeVec(1, 1, -1),
    acapViewCubeVec(1, 1, 1),
    acapViewCubeVec(1, -1, 1)
  ]
}

/** Interactive region identified by a ViewCube pointer event. */
export type AcApViewCubeCompassHitKind =
  | { kind: 'cardinal'; cardinal: AcApViewCubeCardinal }
  | { kind: 'ring' }
  | { kind: 'home' }
  | { kind: 'roll'; clockwise: boolean }
  | { kind: 'ucsMenu' }
  | { kind: 'part'; partId: string }
  | { kind: 'cube' }
  | { kind: 'adjacent'; slot: 0 | 1 | 2 | 3 }
  | { kind: 'none' }

/**
 * DOM/SVG overlay: AutoCAD-style ViewCube (projected 3D) + compass ring.
 *
 * Interaction is owned by {@link AcApViewCubeCompassController}.
 */
export class AcApViewCubeCompassOverlay {
  private readonly _el: HTMLDivElement
  private readonly _svg: SVGSVGElement
  private readonly _ringGroup: SVGGElement
  private readonly _cubeGroup: SVGGElement
  private readonly _adjacentGroup: SVGGElement
  private readonly _chrome: SVGGElement
  private readonly _ucsNameLabel: SVGTextElement
  private readonly _cardinalLetters: Array<{
    letter: SVGTextElement
    x: number
    y: number
  }> = []
  private _disposed = false
  private _active = false
  private _lastState: string | null = null
  private _ucsName = 'World'
  private _orientation: AcApViewCubeOrientation = {
    directionFromTarget: acapViewCubeVec(0, 0, 1),
    up: acapViewCubeVec(0, 1, 0)
  }
  private _matchedPart: AcApViewCubePart | null = null

  /** Creates the overlay inside the host element. */
  constructor(private readonly _host: HTMLElement) {
    AcApViewCubeCompassOverlay.ensureStyles()
    const hostPosition = getComputedStyle(this._host).position
    if (hostPosition === 'static') {
      this._host.style.position = 'relative'
    }

    this._el = document.createElement('div')
    this._el.className = 'ml-viewcube-compass'
    this._el.setAttribute('role', 'group')
    this._el.style.cssText = [
      'position:absolute',
      'pointer-events:auto',
      `z-index:${ML_UI_Z_CANVAS_HTML_OVERLAY}`,
      'overflow:visible',
      'display:none',
      `width:${WIDGET_SIZE}px`,
      `height:${WIDGET_HEIGHT}px`,
      'touch-action:none',
      'user-select:none'
    ].join(';')

    this._svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    this._svg.setAttribute('width', String(WIDGET_SIZE))
    this._svg.setAttribute('height', String(WIDGET_HEIGHT))
    this._svg.setAttribute('viewBox', `0 0 ${WIDGET_SIZE} ${WIDGET_HEIGHT}`)
    this._svg.style.display = 'block'
    this._svg.style.overflow = 'visible'

    const chrome = this.buildChrome()
    this._chrome = chrome.group
    this._ucsNameLabel = chrome.ucsNameLabel
    this._ringGroup = this.buildRing()
    this._cubeGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    this._cubeGroup.classList.add('ml-viewcube-compass__cube')
    this._adjacentGroup = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'g'
    )
    this._adjacentGroup.classList.add('ml-viewcube-compass__adjacent')

    this._svg.append(
      this._chrome,
      this._ringGroup,
      this._cubeGroup,
      this._adjacentGroup
    )
    this._el.appendChild(this._svg)
    this._host.appendChild(this._el)

    this.redrawCube()
    this.applyLabels()
    this.setActive(false)
  }

  /** Root DOM node (pointer target for the controller). */
  get element(): HTMLDivElement {
    return this._el
  }

  /** CSS pixel size of the square widget. */
  get size(): number {
    return WIDGET_SIZE
  }

  /** Whether the hover / interaction chrome is visible. */
  get isActive(): boolean {
    return this._active
  }

  /**
   * Client-space center of the compass ring (for drag angle math).
   *
   * The widget is taller than it is wide (UCS band below the ring), so the
   * pivot is {@link COMPASS_CX}/{@link COMPASS_CY}, not the bounding-box center.
   */
  getCenterClient(): { x: number; y: number } {
    const rect = this._el.getBoundingClientRect()
    const scaleX = rect.width / WIDGET_SIZE
    const scaleY = rect.height / WIDGET_HEIGHT
    return {
      x: rect.left + COMPASS_CX * scaleX,
      y: rect.top + COMPASS_CY * scaleY
    }
  }

  /** Shows or hides the hover / interaction chrome. */
  setActive(active: boolean): void {
    if (this._active === active) return
    this._active = active
    this._el.classList.toggle('ml-viewcube-compass--active', active)
    this._chrome.style.opacity = active ? '1' : '0'
    // Adjacent-face triangles only show while the cube is hovered / active.
    this._lastState = null
    this.redrawAdjacentTriangles()
  }

  /**
   * Repositions the widget and redraws the projected cube + compass ring.
   *
   * @param visible - False hides the widget (e.g. paper space).
   * @param orientation - Current camera orientation (target → camera).
   * @param northAngleRad - Model North angle (`NORTHDIRECTION`).
   * @param containerWidth - View container width in CSS px.
   * @param ucsName - Optional current coordinate-system label.
   * @param topOffset - Optional top inset for overlapping host chrome.
   */
  update(
    visible: boolean,
    orientation: AcApViewCubeOrientation,
    northAngleRad: number,
    containerWidth: number,
    ucsName?: string,
    topOffset = MARGIN
  ): void {
    if (this._disposed) return
    if (!visible) {
      this.hide()
      return
    }

    if (ucsName != null && ucsName !== this._ucsName) {
      this._ucsName = ucsName
      this._ucsNameLabel.textContent = ucsName
    }

    this._orientation = orientation
    this._matchedPart = acapViewCubeMatchPart(orientation)

    const dir = orientation.directionFromTarget
    const up = orientation.up
    // Compass ring yaw: horizontal bearing of camera up when plan-like, else
    // of −dir.xy (look direction on the ground plane).
    const viewTwistRad = this.compassTwistFromOrientation(orientation)
    const ringRot = acapCompassRingRotationRad(viewTwistRad, northAngleRad)
    const left = Math.max(0, containerWidth - WIDGET_SIZE - MARGIN)
    const top = topOffset
    const aligned = this._matchedPart ? 1 : 0
    const state = [
      left.toFixed(1),
      top.toFixed(1),
      ringRot.toFixed(4),
      dir.x.toFixed(4),
      dir.y.toFixed(4),
      dir.z.toFixed(4),
      up.x.toFixed(4),
      up.y.toFixed(4),
      up.z.toFixed(4),
      aligned,
      this._active ? 1 : 0,
      this._ucsName
    ].join(',')
    if (state === this._lastState) return
    this._lastState = state

    this._el.style.display = 'block'
    this._el.style.left = `${left}px`
    this._el.style.top = `${top}px`

    const deg = (ringRot * 180) / Math.PI
    this._ringGroup.setAttribute(
      'transform',
      `rotate(${deg} ${COMPASS_CX} ${COMPASS_CY})`
    )
    // Keep cardinal glyphs screen-upright while the ring yaws.
    for (const { letter, x, y } of this._cardinalLetters) {
      letter.setAttribute('transform', `rotate(${-deg} ${x} ${y})`)
    }

    this.redrawCube()
    this.redrawAdjacentTriangles()
  }

  /** Currently matched preset part, if the view is on a hotspot. */
  get matchedPart(): AcApViewCubePart | null {
    return this._matchedPart
  }

  /**
   * Twist used to rotate the compass ring so N tracks world North relative to
   * the current view bearing.
   */
  private compassTwistFromOrientation(
    orientation: AcApViewCubeOrientation
  ): number {
    const dir = orientation.directionFromTarget
    if (Math.abs(dir.z) > 0.999) {
      const sign = dir.z >= 0 ? 1 : -1
      const up = orientation.up
      return Math.atan2(-sign * up.x, sign * up.y)
    }
    // Elevated: screen-up on the compass follows the horizontal look direction.
    const lookX = -dir.x
    const lookY = -dir.y
    return Math.atan2(lookX, lookY)
  }

  /**
   * Widget bounding rect in client coordinates (for UCS menu placement).
   */
  getClientRect(): DOMRect {
    return this._el.getBoundingClientRect()
  }

  /** Refreshes i18n face / aria strings. */
  applyLabels(): void {
    this._el.setAttribute('aria-label', AcApI18n.t('main.viewCube.compassAria'))
    const home = this._el.querySelector('[data-action="home"]')
    if (home) {
      home.setAttribute('aria-label', AcApI18n.t('main.viewCube.home'))
    }
    const rollCw = this._el.querySelector('[data-action="roll-cw"]')
    if (rollCw) {
      rollCw.setAttribute('aria-label', AcApI18n.t('main.viewCube.rollCw'))
    }
    const rollCcw = this._el.querySelector('[data-action="roll-ccw"]')
    if (rollCcw) {
      rollCcw.setAttribute('aria-label', AcApI18n.t('main.viewCube.rollCcw'))
    }
    const ucsMenu = this._el.querySelector('[data-action="ucs-menu"]')
    if (ucsMenu) {
      ucsMenu.setAttribute('aria-label', AcApI18n.t('main.viewCube.ucsMenu'))
    }
    this.redrawCube()
  }

  /**
   * Resolves which interactive zone was hit from an event target.
   */
  hitFromEventTarget(target: EventTarget | null): AcApViewCubeCompassHitKind {
    const el =
      target instanceof Element ? target.closest('[data-action]') : null
    if (!el) return { kind: 'none' }
    const action = el.getAttribute('data-action')
    if (action === 'cardinal') {
      const c = el.getAttribute('data-cardinal')
      if (c === 'N' || c === 'E' || c === 'S' || c === 'W') {
        return { kind: 'cardinal', cardinal: c }
      }
      return { kind: 'ring' }
    }
    if (action === 'ring') return { kind: 'ring' }
    if (action === 'home') return { kind: 'home' }
    if (action === 'roll-cw') return { kind: 'roll', clockwise: true }
    if (action === 'roll-ccw') return { kind: 'roll', clockwise: false }
    if (action === 'ucs-menu') return { kind: 'ucsMenu' }
    if (action === 'part') {
      const partId = el.getAttribute('data-part')
      if (partId) return { kind: 'part', partId }
      return { kind: 'cube' }
    }
    if (action === 'cube') return { kind: 'cube' }
    if (action === 'adjacent') {
      const slot = Number(el.getAttribute('data-slot'))
      if (slot === 0 || slot === 1 || slot === 2 || slot === 3) {
        return { kind: 'adjacent', slot }
      }
    }
    return { kind: 'none' }
  }

  /** Removes the overlay from its host. */
  dispose(): void {
    this._disposed = true
    this._el.remove()
  }

  private hide() {
    if (this._lastState === 'hidden') return
    this._lastState = 'hidden'
    this._el.style.display = 'none'
  }

  private buildChrome(): {
    group: SVGGElement
    ucsNameLabel: SVGTextElement
  } {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    g.classList.add('ml-viewcube-compass__chrome')
    g.style.opacity = '0'
    g.style.transition = 'opacity 120ms ease'

    // Home — tall narrow house; stroke keeps the base/eaves visible.
    const home = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    home.setAttribute('data-action', 'home')
    home.style.cursor = 'pointer'
    const homeHit = this.circle(13, 14, 11, 'transparent')
    homeHit.setAttribute('data-action', 'home')
    const house = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    // evenodd: outer silhouette + door hole. Bottom wall edges stay drawn.
    house.setAttribute(
      'd',
      [
        // Roof + walls (closed base at y=20)
        'M12 2.2',
        'L3.2 10.8',
        'H5.2',
        'V20',
        'H18.8',
        'V10.8',
        'H20.8',
        'Z',
        // Door cutout
        'M9.2 20',
        'V13.6',
        'H14.8',
        'V20',
        'Z'
      ].join(' ')
    )
    house.setAttribute('fill', '#6a6a6a')
    house.setAttribute('fill-rule', 'evenodd')
    house.setAttribute('stroke', '#6a6a6a')
    house.setAttribute('stroke-width', '1.35')
    house.setAttribute('stroke-linejoin', 'round')
    house.setAttribute('pointer-events', 'none')
    house.setAttribute('transform', 'translate(2.2,1.2) scale(0.82)')
    // Extra-thick base so the bottom edge stays readable (AutoCAD home glyph).
    const houseBase = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'line'
    )
    houseBase.setAttribute('x1', '5.2')
    houseBase.setAttribute('y1', '20')
    houseBase.setAttribute('x2', '18.8')
    houseBase.setAttribute('y2', '20')
    houseBase.setAttribute('stroke', '#6a6a6a')
    houseBase.setAttribute('stroke-width', '2.4')
    houseBase.setAttribute('stroke-linecap', 'square')
    houseBase.setAttribute('pointer-events', 'none')
    houseBase.setAttribute('transform', 'translate(2.2,1.2) scale(0.82)')
    home.append(homeHit, house, houseBase)

    // Roll — pair of thick curved arrows (AutoCAD-style), not separate icons.
    g.append(home, this.buildRollArcs())

    // UCS name + dropdown (below the cube, AutoCAD ViewCube UCS menu).
    const ucsMenu = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    ucsMenu.setAttribute('data-action', 'ucs-menu')
    ucsMenu.style.cursor = 'pointer'
    const ucsHit = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'rect'
    )
    const ucsY = WIDGET_SIZE + UCS_BAND / 2
    ucsHit.setAttribute('x', '20')
    ucsHit.setAttribute('y', String(WIDGET_SIZE))
    ucsHit.setAttribute('width', '80')
    ucsHit.setAttribute('height', String(UCS_BAND))
    ucsHit.setAttribute('fill', 'transparent')
    ucsHit.setAttribute('data-action', 'ucs-menu')

    const ucsNameLabel = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'text'
    )
    ucsNameLabel.textContent = this._ucsName
    ucsNameLabel.setAttribute('x', '54')
    ucsNameLabel.setAttribute('y', String(ucsY))
    ucsNameLabel.setAttribute('fill', '#555')
    ucsNameLabel.setAttribute('font-size', '10')
    ucsNameLabel.setAttribute('font-weight', '600')
    ucsNameLabel.setAttribute(
      'font-family',
      'Segoe UI, Helvetica, Arial, sans-serif'
    )
    ucsNameLabel.setAttribute('text-anchor', 'middle')
    ucsNameLabel.setAttribute('dominant-baseline', 'central')
    ucsNameLabel.setAttribute('pointer-events', 'none')

    const chevron = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'path'
    )
    chevron.setAttribute('d', `M84 ${ucsY - 3} L88 ${ucsY + 1} L92 ${ucsY - 3}`)
    chevron.setAttribute('fill', 'none')
    chevron.setAttribute('stroke', '#666')
    chevron.setAttribute('stroke-width', '1.4')
    chevron.setAttribute('stroke-linecap', 'round')
    chevron.setAttribute('stroke-linejoin', 'round')
    chevron.setAttribute('pointer-events', 'none')

    ucsMenu.append(ucsHit, ucsNameLabel, chevron)
    g.append(ucsMenu)
    return { group: g, ucsNameLabel }
  }

  /**
   * AutoCAD-like roll controls: two thick arcs concentric with the compass
   * ring, both in the top-right (NE) quadrant.
   *
   * Angles use `x = cx + r·cos(θ)`, `y = cy + r·sin(θ)` (θ = 0 east; with
   * SVG Y-down, increasing θ is clockwise on screen). NE is θ ∈ [-90°, 0°].
   */
  private buildRollArcs(): SVGGElement {
    const wrap = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    wrap.classList.add('ml-viewcube-compass__roll')

    // Gap center at NE 45° (θ = -45°: midway between north and east).
    const splitDeg = -45
    const gapHalfDeg = 4
    const spanDeg = 16

    wrap.append(
      // Left of pair = screen-CCW (toward north), still in NE.
      this.buildConcentricRollArc({
        action: 'roll-ccw',
        startDeg: splitDeg - gapHalfDeg,
        endDeg: splitDeg - gapHalfDeg - spanDeg,
        clockwise: false
      }),
      // Right of pair = screen-CW (toward east).
      this.buildConcentricRollArc({
        action: 'roll-cw',
        startDeg: splitDeg + gapHalfDeg,
        endDeg: splitDeg + gapHalfDeg + spanDeg,
        clockwise: true
      })
    )
    return wrap
  }

  private buildConcentricRollArc(options: {
    action: 'roll-cw' | 'roll-ccw'
    startDeg: number
    endDeg: number
    clockwise: boolean
  }): SVGGElement {
    const { action, startDeg, endDeg, clockwise } = options
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    g.setAttribute('data-action', action)
    g.style.cursor = 'pointer'

    const toRad = (d: number) => (d * Math.PI) / 180
    const pt = (deg: number) => ({
      x: COMPASS_CX + ROLL_ARC_R * Math.cos(toRad(deg)),
      y: COMPASS_CY + ROLL_ARC_R * Math.sin(toRad(deg))
    })
    // Stop the thick stroke before the tip so the arrowhead is not swallowed.
    const arcEndDeg = clockwise ? endDeg - 5 : endDeg + 5
    const start = pt(startDeg)
    const arcEnd = pt(arcEndDeg)
    const tip = pt(endDeg)
    // SVG sweep=1 is clockwise (matches increasing θ with Y-down).
    const sweep = clockwise ? 1 : 0
    const d = [
      `M${start.x.toFixed(2)} ${start.y.toFixed(2)}`,
      `A${ROLL_ARC_R} ${ROLL_ARC_R} 0 0 ${sweep} ${arcEnd.x.toFixed(2)} ${arcEnd.y.toFixed(2)}`
    ].join(' ')

    const hit = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    hit.setAttribute('d', d)
    hit.setAttribute('fill', 'none')
    hit.setAttribute('stroke', 'transparent')
    hit.setAttribute('stroke-width', '14')
    hit.setAttribute('stroke-linecap', 'round')
    hit.setAttribute('data-action', action)

    const arc = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    arc.setAttribute('d', d)
    arc.setAttribute('fill', 'none')
    arc.setAttribute('stroke', '#5a5a5a')
    // Match AutoCAD's thicker roll strokes.
    arc.setAttribute('stroke-width', '5')
    arc.setAttribute('stroke-linecap', 'butt')
    arc.setAttribute('pointer-events', 'none')

    // Filled arrowhead at the free tip, tangent to the arc travel direction.
    // With Y-down + θ-from-east: CW travel → tangent ( -sin θ, cos θ );
    // CCW travel → opposite.
    const tipRad = toRad(endDeg)
    const tangentSense = clockwise ? 1 : -1
    let tx = -Math.sin(tipRad) * tangentSense
    let ty = Math.cos(tipRad) * tangentSense
    const tLen = Math.hypot(tx, ty) || 1
    tx /= tLen
    ty /= tLen
    const nx = -ty
    const ny = tx
    // Larger head than the thick stroke so the tip stays visible past the arc.
    const tipLen = 8
    const halfW = 4.8
    const tipX = tip.x + tx * 0.6
    const tipY = tip.y + ty * 0.6
    const b1x = tipX - tx * tipLen + nx * halfW
    const b1y = tipY - ty * tipLen + ny * halfW
    const b2x = tipX - tx * tipLen - nx * halfW
    const b2y = tipY - ty * tipLen - ny * halfW
    const head = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'polygon'
    )
    head.setAttribute(
      'points',
      `${tipX.toFixed(2)},${tipY.toFixed(2)} ${b1x.toFixed(2)},${b1y.toFixed(2)} ${b2x.toFixed(2)},${b2y.toFixed(2)}`
    )
    head.setAttribute('fill', '#5a5a5a')
    head.setAttribute('stroke', 'none')
    head.setAttribute('pointer-events', 'none')

    // Draw the head above the stroke so the tip is not covered.
    g.append(hit, arc, head)
    return g
  }

  private buildRing(): SVGGElement {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    g.classList.add('ml-viewcube-compass__ring')
    const cx = COMPASS_CX
    const cy = COMPASS_CY
    const outerR = COMPASS_OUTER_R
    const innerR = COMPASS_INNER_R

    // Hit band for drag.
    const band = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    band.setAttribute('d', describeRingBand(cx, cy, innerR, outerR))
    band.setAttribute('fill', 'rgba(180,180,180,0.22)')
    band.setAttribute('stroke', 'rgba(120,120,120,0.45)')
    band.setAttribute('stroke-width', '1')
    band.setAttribute('data-action', 'ring')
    band.style.cursor = 'grab'

    g.appendChild(band)

    const cardinals: Array<{
      id: AcApViewCubeCardinal
      angleDeg: number
    }> = [
      { id: 'N', angleDeg: -90 },
      { id: 'E', angleDeg: 0 },
      { id: 'S', angleDeg: 90 },
      { id: 'W', angleDeg: 180 }
    ]

    for (const { id, angleDeg } of cardinals) {
      const rad = (angleDeg * Math.PI) / 180
      const letterR = (innerR + outerR) / 2
      const lx = cx + Math.cos(rad) * letterR
      const ly = cy + Math.sin(rad) * letterR
      const tickR = innerR + 1
      const tx = cx + Math.cos(rad) * tickR
      const ty = cy + Math.sin(rad) * tickR

      const hit = this.circle(lx, ly, 10, 'transparent')
      hit.setAttribute('data-action', 'cardinal')
      hit.setAttribute('data-cardinal', id)
      hit.style.cursor = 'pointer'

      const letter = document.createElementNS(
        'http://www.w3.org/2000/svg',
        'text'
      )
      letter.textContent = id
      letter.setAttribute('x', String(lx))
      letter.setAttribute('y', String(ly))
      letter.setAttribute('fill', '#555')
      letter.setAttribute('font-size', '13')
      letter.setAttribute('font-weight', '700')
      letter.setAttribute(
        'font-family',
        'Segoe UI, Helvetica, Arial, sans-serif'
      )
      letter.setAttribute('text-anchor', 'middle')
      letter.setAttribute('dominant-baseline', 'central')
      letter.setAttribute('pointer-events', 'none')
      this._cardinalLetters.push({ letter, x: lx, y: ly })

      // Inward triangle tick toward cube.
      const tipIn = 5
      const side = 3.5
      const ux = Math.cos(rad)
      const uy = Math.sin(rad)
      const px = -uy
      const py = ux
      const tipX = tx - ux * tipIn
      const tipY = ty - uy * tipIn
      const tick = document.createElementNS(
        'http://www.w3.org/2000/svg',
        'polygon'
      )
      tick.setAttribute(
        'points',
        `${tipX},${tipY} ${tx + px * side},${ty + py * side} ${tx - px * side},${ty - py * side}`
      )
      tick.setAttribute('fill', 'none')
      tick.setAttribute('stroke', '#777')
      tick.setAttribute('stroke-width', '1.1')
      tick.setAttribute('pointer-events', 'none')

      g.append(hit, tick, letter)
    }

    return g
  }

  /**
   * Rebuilds the projected cube faces / edges / corners for the current
   * orientation. Farther parts are painted first.
   */
  private redrawCube(): void {
    const g = this._cubeGroup
    while (g.firstChild) g.removeChild(g.firstChild)

    const orientation = this._orientation
    const aligned = this._matchedPart != null
    const outline = aligned ? '#6a6a6a' : '#8a8a8a'
    const outlineDash = aligned ? undefined : '3 2'

    type Drawable = {
      depth: number
      kind: 'face' | 'edge' | 'corner'
      partId: string
      points: string
      label?: string
      face?: AcApViewCubeFace
    }
    const drawables: Drawable[] = []

    for (const part of acapViewCubeAllParts()) {
      if (part.kind === 'face') {
        const face = part.faces[0]
        if (!acapViewCubeFaceVisible(face, orientation)) continue
        const corners = FACE_CORNERS[face].map(p =>
          acapViewCubeProjectPoint(
            p,
            orientation,
            COMPASS_CX,
            COMPASS_CY,
            CUBE_HALF
          )
        )
        const depth =
          corners.reduce((s, c) => s + c.depth, 0) / corners.length
        const points = corners.map(c => `${c.x},${c.y}`).join(' ')
        drawables.push({
          depth,
          kind: 'face',
          partId: part.id,
          points,
          label: this.faceLabel(face),
          face
        })
        continue
      }

      // Edge / corner: visible when every defining face is front-facing enough
      // that the shared feature is on the silhouette or front.
      const visibleFaces = part.faces.filter(f =>
        acapViewCubeFaceVisible(f, orientation)
      )
      if (visibleFaces.length === 0) continue
      // Average of face normals as a soft visibility gate.
      let nx = 0
      let ny = 0
      let nz = 0
      for (const f of part.faces) {
        const fn = acapViewCubeFaceNormal(f)
        nx += fn.x
        ny += fn.y
        nz += fn.z
      }
      const facing =
        nx * orientation.directionFromTarget.x +
        ny * orientation.directionFromTarget.y +
        nz * orientation.directionFromTarget.z
      if (facing <= 0.05) continue

      const world =
        part.kind === 'corner'
          ? acapViewCubeVec(
              part.faces.includes('right')
                ? 1
                : part.faces.includes('left')
                  ? -1
                  : 0,
              part.faces.includes('back')
                ? 1
                : part.faces.includes('front')
                  ? -1
                  : 0,
              part.faces.includes('top')
                ? 1
                : part.faces.includes('bottom')
                  ? -1
                  : 0
            )
          : acapViewCubeVec(
              (part.faces.includes('right') ? 1 : 0) +
                (part.faces.includes('left') ? -1 : 0),
              (part.faces.includes('back') ? 1 : 0) +
                (part.faces.includes('front') ? -1 : 0),
              (part.faces.includes('top') ? 1 : 0) +
                (part.faces.includes('bottom') ? -1 : 0)
            )
      const projected = acapViewCubeProjectPoint(
        world,
        orientation,
        COMPASS_CX,
        COMPASS_CY,
        CUBE_HALF
      )
      const s = part.kind === 'corner' ? 5 : 4.5
      drawables.push({
        depth: projected.depth,
        kind: part.kind,
        partId: part.id,
        points: `${projected.x - s},${projected.y - s} ${projected.x + s},${projected.y - s} ${projected.x + s},${projected.y + s} ${projected.x - s},${projected.y + s}`
      })
    }

    drawables.sort((a, b) => a.depth - b.depth)

    // Invisible full-cube hit target so drag can start on empty cube gaps.
    const hitPad = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'circle'
    )
    hitPad.setAttribute('cx', String(COMPASS_CX))
    hitPad.setAttribute('cy', String(COMPASS_CY))
    hitPad.setAttribute('r', String(CUBE_HALF + 2))
    hitPad.setAttribute('fill', 'transparent')
    hitPad.setAttribute('data-action', 'cube')
    hitPad.style.cursor = 'grab'
    g.appendChild(hitPad)

    for (const d of drawables) {
      const poly = document.createElementNS(
        'http://www.w3.org/2000/svg',
        'polygon'
      )
      poly.setAttribute('points', d.points)
      poly.setAttribute('data-action', 'part')
      poly.setAttribute('data-part', d.partId)
      poly.style.cursor = 'pointer'
      if (d.kind === 'face') {
        poly.setAttribute('fill', 'rgba(200,200,200,0.92)')
        poly.setAttribute('stroke', outline)
        poly.setAttribute('stroke-width', '1.2')
        if (outlineDash) poly.setAttribute('stroke-dasharray', outlineDash)
      } else {
        poly.setAttribute('fill', 'rgba(160,160,160,0.01)')
        poly.setAttribute('stroke', 'none')
      }
      g.appendChild(poly)

      if (d.kind === 'face' && d.label != null && d.face != null) {
        const matrix = acapViewCubeFaceLabelMatrix(
          d.face,
          orientation,
          COMPASS_CX,
          COMPASS_CY,
          CUBE_HALF
        )
        if (!matrix) continue
        const label = document.createElementNS(
          'http://www.w3.org/2000/svg',
          'text'
        )
        label.textContent = d.label
        // Matrix maps 1 local unit ≈ 1 unit-cube step on the face. font-size
        // ≈ 0.45·face so letter height stays ~10px when the face is head-on.
        const fontSize = CUBE_HALF * 0.45
        label.setAttribute('x', '0')
        label.setAttribute('y', '0')
        label.setAttribute(
          'transform',
          `matrix(${matrix.a} ${matrix.b} ${matrix.c} ${matrix.d} ${matrix.e} ${matrix.f})`
        )
        label.setAttribute('fill', '#444')
        label.setAttribute('font-size', String(fontSize))
        label.setAttribute('font-weight', '700')
        label.setAttribute(
          'font-family',
          'Segoe UI, Helvetica, Arial, sans-serif'
        )
        label.setAttribute('text-anchor', 'middle')
        label.setAttribute('dominant-baseline', 'central')
        label.setAttribute('pointer-events', 'none')
        g.appendChild(label)
      }
    }
  }

  /**
   * Four orthogonal triangles around a face view (AutoCAD adjacent-face
   * switches). Hidden when the view is not locked to a face.
   */
  private redrawAdjacentTriangles(): void {
    const g = this._adjacentGroup
    while (g.firstChild) g.removeChild(g.firstChild)

    const facePart =
      this._matchedPart?.kind === 'face' ? this._matchedPart : null
    if (!facePart || !this._active) return

    const cx = COMPASS_CX
    const cy = COMPASS_CY
    const half = CUBE_HALF
    const gap = 3
    const tip = 9
    const t = half + gap
    const tris: Array<{ slot: 0 | 1 | 2 | 3; points: string }> = [
      {
        slot: 0,
        points: `${cx},${cy - t - tip} ${cx - 6},${cy - t} ${cx + 6},${cy - t}`
      },
      {
        slot: 1,
        points: `${cx + t + tip},${cy} ${cx + t},${cy - 6} ${cx + t},${cy + 6}`
      },
      {
        slot: 2,
        points: `${cx},${cy + t + tip} ${cx - 6},${cy + t} ${cx + 6},${cy + t}`
      },
      {
        slot: 3,
        points: `${cx - t - tip},${cy} ${cx - t},${cy - 6} ${cx - t},${cy + 6}`
      }
    ]
    for (const tri of tris) {
      const p = document.createElementNS(
        'http://www.w3.org/2000/svg',
        'polygon'
      )
      p.setAttribute('points', tri.points)
      p.setAttribute('fill', 'rgba(180,180,180,0.35)')
      p.setAttribute('stroke', '#888')
      p.setAttribute('stroke-width', '1.1')
      p.setAttribute('data-action', 'adjacent')
      p.setAttribute('data-slot', String(tri.slot))
      p.style.cursor = 'pointer'
      g.appendChild(p)
    }
  }

  private faceLabel(face: AcApViewCubeFace): string {
    switch (face) {
      case 'top':
        return AcApI18n.t('main.viewCube.top')
      case 'bottom':
        return AcApI18n.t('main.viewCube.bottom')
      case 'front':
        return AcApI18n.t('main.viewCube.front')
      case 'back':
        return AcApI18n.t('main.viewCube.back')
      case 'left':
        return AcApI18n.t('main.viewCube.left')
      case 'right':
        return AcApI18n.t('main.viewCube.right')
    }
  }

  private circle(
    cx: number,
    cy: number,
    r: number,
    fill: string
  ): SVGCircleElement {
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
    c.setAttribute('cx', String(cx))
    c.setAttribute('cy', String(cy))
    c.setAttribute('r', String(r))
    c.setAttribute('fill', fill)
    return c
  }

  private static ensureStyles() {
    if (document.getElementById(STYLE_ID)) return
    const style = document.createElement('style')
    style.id = STYLE_ID
    style.textContent = `
.ml-viewcube-compass {
  opacity: 0.5;
  transition: opacity 120ms ease;
}
.ml-viewcube-compass--active {
  opacity: 1;
}
.ml-viewcube-compass__ring [data-action="ring"]:active {
  cursor: grabbing;
}
.ml-viewcube-ucs-menu {
  margin: 0;
  padding: 4px 0;
  background: #f4f4f4;
  border: 1px solid #b0b0b0;
  border-radius: 2px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.18);
  font-family: Segoe UI, Helvetica, Arial, sans-serif;
  font-size: 12px;
}
.ml-viewcube-ucs-menu__item {
  display: block;
  width: 100%;
  box-sizing: border-box;
  margin: 0;
  padding: 5px 16px 5px 24px;
  border: 0;
  background: transparent;
  color: #333;
  text-align: left;
  cursor: pointer;
  white-space: nowrap;
  position: relative;
}
.ml-viewcube-ucs-menu__item:hover {
  background: #dce8f8;
}
.ml-viewcube-ucs-menu__item--current {
  font-weight: 700;
}
.ml-viewcube-ucs-menu__item--current::before {
  content: '✓';
  position: absolute;
  left: 8px;
  color: #333;
}
`.trim()
    document.head.appendChild(style)
  }
}

/** Annular ring path (outer CW, inner CCW) for SVG fill. */
function describeRingBand(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number
): string {
  return [
    `M ${cx} ${cy - outerR}`,
    `A ${outerR} ${outerR} 0 1 1 ${cx} ${cy + outerR}`,
    `A ${outerR} ${outerR} 0 1 1 ${cx} ${cy - outerR}`,
    `M ${cx} ${cy - innerR}`,
    `A ${innerR} ${innerR} 0 1 0 ${cx} ${cy + innerR}`,
    `A ${innerR} ${innerR} 0 1 0 ${cx} ${cy - innerR}`,
    'Z'
  ].join(' ')
}
