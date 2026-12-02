import { ML_UI_Z_CANVAS_HTML_OVERLAY } from '../editor/global/AcEdUiLayout.js'
import { AcApI18n } from '../i18n/AcApI18n.js'
import {
  acapCompassRingRotationRad,
  type AcApViewCubeCardinal
} from './AcApViewCubeCompassMath.js'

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

export type AcApViewCubeCompassHitKind =
  | { kind: 'cardinal'; cardinal: AcApViewCubeCardinal }
  | { kind: 'ring' }
  | { kind: 'home' }
  | { kind: 'roll'; clockwise: boolean }
  | { kind: 'ucsMenu' }
  | { kind: 'none' }

/**
 * DOM/SVG overlay: AutoCAD-style ViewCube TOP shell + compass ring.
 *
 * Visual only for face triangles; interaction is owned by
 * {@link AcApViewCubeCompassController}.
 */
export class AcApViewCubeCompassOverlay {
  private readonly _el: HTMLDivElement
  private readonly _svg: SVGSVGElement
  private readonly _ringGroup: SVGGElement
  private readonly _topLabel: SVGTextElement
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
    const cube = this.buildCubeShell()
    this._topLabel = cube.label

    this._svg.append(this._chrome, this._ringGroup, cube.group)
    this._el.appendChild(this._svg)
    this._host.appendChild(this._el)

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

  setActive(active: boolean): void {
    if (this._active === active) return
    this._active = active
    this._el.classList.toggle('ml-viewcube-compass--active', active)
    this._chrome.style.opacity = active ? '1' : '0'
  }

  /**
   * Repositions and redraws ring rotation from the current view twist.
   *
   * @param visible - False hides the widget (e.g. paper space).
   * @param viewTwistRad - Current layout {@link AcTrBaseView.viewTwistAngle}.
   * @param northAngleRad - Model North angle (`NORTHDIRECTION`).
   * @param containerWidth - View container width in CSS px.
   */
  update(
    visible: boolean,
    viewTwistRad: number,
    northAngleRad: number,
    containerWidth: number,
    ucsName?: string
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

    const ringRot = acapCompassRingRotationRad(viewTwistRad, northAngleRad)
    const left = Math.max(0, containerWidth - WIDGET_SIZE - MARGIN)
    const top = MARGIN
    const state = `${left.toFixed(1)},${top.toFixed(1)},${ringRot.toFixed(4)},${this._active ? 1 : 0},${this._ucsName}`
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
  }

  /**
   * Widget bounding rect in client coordinates (for UCS menu placement).
   */
  getClientRect(): DOMRect {
    return this._el.getBoundingClientRect()
  }

  /** Refreshes i18n face / aria strings. */
  applyLabels(): void {
    const top = AcApI18n.t('main.viewCube.top')
    this._topLabel.textContent = top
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
    return { kind: 'none' }
  }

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

  private buildCubeShell(): { group: SVGGElement; label: SVGTextElement } {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    g.classList.add('ml-viewcube-compass__cube')
    g.setAttribute('pointer-events', 'none')

    const cx = COMPASS_CX
    const cy = COMPASS_CY
    const half = 22

    // Outer face square.
    const outer = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
    outer.setAttribute('x', String(cx - half))
    outer.setAttribute('y', String(cy - half))
    outer.setAttribute('width', String(half * 2))
    outer.setAttribute('height', String(half * 2))
    outer.setAttribute('rx', '2')
    outer.setAttribute('fill', 'rgba(210,210,210,0.85)')
    outer.setAttribute('stroke', '#8a8a8a')
    outer.setAttribute('stroke-width', '1.2')

    // Inner bevel square.
    const inset = 5
    const inner = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
    inner.setAttribute('x', String(cx - half + inset))
    inner.setAttribute('y', String(cy - half + inset))
    inner.setAttribute('width', String((half - inset) * 2))
    inner.setAttribute('height', String((half - inset) * 2))
    inner.setAttribute('rx', '1')
    inner.setAttribute('fill', 'rgba(170,170,170,0.55)')
    inner.setAttribute('stroke', '#9a9a9a')
    inner.setAttribute('stroke-width', '0.8')

    const label = document.createElementNS('http://www.w3.org/2000/svg', 'text')
    label.setAttribute('x', String(cx))
    label.setAttribute('y', String(cy))
    label.setAttribute('fill', '#444')
    label.setAttribute('font-size', '12')
    label.setAttribute('font-weight', '700')
    label.setAttribute('font-family', 'Segoe UI, Helvetica, Arial, sans-serif')
    label.setAttribute('text-anchor', 'middle')
    label.setAttribute('dominant-baseline', 'central')
    label.textContent = 'TOP'

    // Adjacent-face triangles (visual only).
    const tri = (points: string) => {
      const p = document.createElementNS(
        'http://www.w3.org/2000/svg',
        'polygon'
      )
      p.setAttribute('points', points)
      p.setAttribute('fill', 'none')
      p.setAttribute('stroke', '#888')
      p.setAttribute('stroke-width', '1.1')
      return p
    }
    const gap = 3
    const tip = 9
    const t = half + gap
    g.append(
      outer,
      inner,
      label,
      // Top (toward Back)
      tri(`${cx},${cy - t - tip} ${cx - 6},${cy - t} ${cx + 6},${cy - t}`),
      // Bottom (toward Front)
      tri(`${cx},${cy + t + tip} ${cx - 6},${cy + t} ${cx + 6},${cy + t}`),
      // Left
      tri(`${cx - t - tip},${cy} ${cx - t},${cy - 6} ${cx - t},${cy + 6}`),
      // Right
      tri(`${cx + t + tip},${cy} ${cx + t},${cy - 6} ${cx + t},${cy + 6}`)
    )

    return { group: g, label }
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
