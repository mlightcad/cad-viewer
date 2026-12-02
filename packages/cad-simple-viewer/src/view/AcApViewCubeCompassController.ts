import type { AcDbDatabase } from '@mlightcad/data-model'

import { ML_UI_Z_COMMAND_LINE } from '../editor/global/AcEdUiLayout.js'
import { AcApI18n } from '../i18n/AcApI18n.js'
import {
  type AcApUcsListItem,
  AcApUcsService,
  UCS_PREVIOUS_NAME,
  UCS_UNNAMED_NAME,
  UCS_WORLD_NAME
} from '../service/AcApUcsService.js'
import {
  acapLerpAngleRad,
  acapPointerAngleFromUpRad,
  acapTwistAfterCardinalClick,
  acapTwistAfterRoll,
  acapTwistDeltaFromDragAngles,
  type AcApViewCubeCardinal,
  acapViewCubeNorthAngleRad
} from './AcApViewCubeCompassMath.js'
import type { AcApViewCubeCompassOverlay } from './AcApViewCubeCompassOverlay.js'

/** Duration of animated cardinal / roll / home transitions. */
const TRANSITION_MS = 220

/**
 * Host hooks so the controller never imports {@link AcApDocManager}.
 * {@link AcTrView2d} supplies them.
 */
export interface AcApViewCubeCompassHost {
  /** Current plan-view twist in radians. */
  getViewTwistAngle: () => number
  /**
   * Applies twist to the active layout camera and persists to the active VPORT
   * when possible.
   */
  setViewTwistAngle: (angleRad: number) => void
  /** True while the active layout is model space (compass is model-only). */
  isModelSpace: () => boolean
  /**
   * Effective compass visibility preference (ribbon Interface toggle /
   * {@link AcApSettingManager.isShowViewCubeCompass}, gated off handheld
   * devices by the host). Defaults to true when omitted.
   */
  isCompassEnabled?: () => boolean
  /** Canvas width used for top-right placement. */
  getWidth: () => number
  /** WebGL canvas — wheel events are forwarded here while hovering. */
  getCanvas: () => HTMLCanvasElement
  /** Drawing database for North angle / UCS list. */
  getDatabase?: () => AcDbDatabase | undefined
}

/**
 * Pointer interaction for the ViewCube compass overlay: cardinal click, ring
 * drag turntable, TOP-face roll ±90°, Home (twist → 0), and UCS menu.
 */
export class AcApViewCubeCompassController {
  private disposed = false
  private drag: {
    pointerId: number
    lastAngle: number
    moved: boolean
    startX: number
    startY: number
    hitWasCardinal: AcApViewCubeCardinal | null
  } | null = null
  private animFrame = 0
  private animating = false
  private menuEl: HTMLDivElement | null = null
  private menuDocListenerTimeoutId = 0
  private readonly onDocPointerDown = (e: PointerEvent) =>
    this.handleDocPointerDown(e)

  private readonly onPointerEnter = () => this.overlay.setActive(true)
  private readonly onPointerLeave = (e: PointerEvent) => {
    if (this.drag || this.menuEl) return
    const related = e.relatedTarget
    if (related instanceof Node && this.overlay.element.contains(related)) {
      return
    }
    this.overlay.setActive(false)
  }
  private readonly onPointerDown = (e: PointerEvent) =>
    this.handlePointerDown(e)
  private readonly onPointerMove = (e: PointerEvent) =>
    this.handlePointerMove(e)
  private readonly onPointerUp = (e: PointerEvent) => this.handlePointerUp(e)
  private readonly onWheel = (e: WheelEvent) => this.forwardWheelToCanvas(e)
  private readonly onLocaleRefresh = () => {
    this.overlay.applyLabels()
    this.sync()
  }

  constructor(
    private readonly overlay: AcApViewCubeCompassOverlay,
    private readonly host: AcApViewCubeCompassHost
  ) {
    const el = this.overlay.element
    el.addEventListener('pointerenter', this.onPointerEnter)
    el.addEventListener('pointerleave', this.onPointerLeave)
    el.addEventListener('pointerdown', this.onPointerDown)
    el.addEventListener('wheel', this.onWheel, { passive: false })
  }

  /**
   * Syncs overlay visibility / ring rotation / current UCS name from the host.
   */
  sync(): void {
    if (this.disposed) return
    const enabled = this.host.isCompassEnabled?.() !== false
    const visible = enabled && this.host.isModelSpace()
    if (!visible) {
      this.abortInteraction()
    }
    const twist = this.host.getViewTwistAngle()
    const db = this.host.getDatabase?.()
    const north = acapViewCubeNorthAngleRad(db)
    const ucsName = this.displayUcsName(AcApUcsService.getCurrentName(db))
    this.overlay.update(visible, twist, north, this.host.getWidth(), ucsName)
  }

  /** Re-applies i18n labels (locale change). */
  refreshLabels(): void {
    this.onLocaleRefresh()
  }

  dispose(): void {
    if (this.disposed) return
    this.disposed = true
    this.abortInteraction()
    const el = this.overlay.element
    el.removeEventListener('pointerenter', this.onPointerEnter)
    el.removeEventListener('pointerleave', this.onPointerLeave)
    el.removeEventListener('pointerdown', this.onPointerDown)
    el.removeEventListener('wheel', this.onWheel)
  }

  private handlePointerDown(e: PointerEvent) {
    if (e.button !== 0 || this.animating) return
    const hit = this.overlay.hitFromEventTarget(e.target)
    if (hit.kind === 'none') return

    e.preventDefault()
    e.stopPropagation()
    this.overlay.setActive(true)

    if (hit.kind === 'home') {
      this.closeUcsMenu()
      this.animateTwistTo(0)
      return
    }
    if (hit.kind === 'roll') {
      this.closeUcsMenu()
      const next = acapTwistAfterRoll(
        this.host.getViewTwistAngle(),
        hit.clockwise
      )
      this.animateTwistTo(next)
      return
    }
    if (hit.kind === 'ucsMenu') {
      if (this.menuEl) {
        this.closeUcsMenu()
      } else {
        this.openUcsMenu()
      }
      return
    }

    this.closeUcsMenu()

    const center = this.overlay.getCenterClient()
    const angle = acapPointerAngleFromUpRad(
      e.clientX,
      e.clientY,
      center.x,
      center.y
    )
    this.drag = {
      pointerId: e.pointerId,
      lastAngle: angle,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      hitWasCardinal: hit.kind === 'cardinal' ? hit.cardinal : null
    }
    try {
      this.overlay.element.setPointerCapture(e.pointerId)
    } catch {
      // Capture can fail on some hosts; window listeners still work.
    }
    window.addEventListener('pointermove', this.onPointerMove)
    window.addEventListener('pointerup', this.onPointerUp)
    window.addEventListener('pointercancel', this.onPointerUp)
  }

  private handlePointerMove(e: PointerEvent) {
    const drag = this.drag
    if (!drag || e.pointerId !== drag.pointerId) return
    e.preventDefault()

    const dist = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY)
    if (!drag.moved && dist < 3) return

    drag.moved = true
    const center = this.overlay.getCenterClient()
    const angle = acapPointerAngleFromUpRad(
      e.clientX,
      e.clientY,
      center.x,
      center.y
    )
    const delta = acapTwistDeltaFromDragAngles(drag.lastAngle, angle)
    drag.lastAngle = angle
    if (delta === 0) return
    this.host.setViewTwistAngle(this.host.getViewTwistAngle() + delta)
    this.sync()
  }

  private handlePointerUp(e: PointerEvent) {
    const drag = this.drag
    if (!drag || e.pointerId !== drag.pointerId) return

    window.removeEventListener('pointermove', this.onPointerMove)
    window.removeEventListener('pointerup', this.onPointerUp)
    window.removeEventListener('pointercancel', this.onPointerUp)
    try {
      this.overlay.element.releasePointerCapture(e.pointerId)
    } catch {
      // ignore
    }

    const cardinal = drag.hitWasCardinal
    const moved = drag.moved
    this.drag = null

    if (!moved && cardinal) {
      const north = acapViewCubeNorthAngleRad(this.host.getDatabase?.())
      const next = acapTwistAfterCardinalClick(
        this.host.getViewTwistAngle(),
        cardinal,
        north
      )
      this.animateTwistTo(next)
    }
  }

  private openUcsMenu() {
    this.closeUcsMenu()
    const db = this.host.getDatabase?.()
    // Unnamed is display-only (current non-World/named frame); selecting it
    // would no-op, so keep it out of the menu like UCS command named lists.
    const items = AcApUcsService.listUcsNames(db).filter(
      i => i.kind !== 'unnamed'
    )
    const menu = document.createElement('div')
    menu.className = 'ml-viewcube-ucs-menu'
    menu.setAttribute('role', 'menu')
    menu.style.zIndex = String(ML_UI_Z_COMMAND_LINE)

    for (const item of items) {
      const row = document.createElement('button')
      row.type = 'button'
      row.className = 'ml-viewcube-ucs-menu__item'
      row.setAttribute('role', 'menuitem')
      if (item.isCurrent) {
        row.classList.add('ml-viewcube-ucs-menu__item--current')
      }
      row.textContent = this.displayUcsName(item.name, item)
      row.addEventListener('click', ev => {
        ev.preventDefault()
        ev.stopPropagation()
        this.applyUcsItem(item)
        this.closeUcsMenu()
      })
      menu.appendChild(row)
    }

    const rect = this.overlay.getClientRect()
    menu.style.position = 'fixed'
    menu.style.left = `${Math.max(8, rect.right - 160)}px`
    menu.style.top = `${rect.bottom + 2}px`
    menu.style.minWidth = '140px'

    document.body.appendChild(menu)
    this.menuEl = menu
    // Next tick so the opening click does not immediately close the menu.
    this.menuDocListenerTimeoutId = window.setTimeout(() => {
      this.menuDocListenerTimeoutId = 0
      if (this.disposed || this.menuEl !== menu) return
      document.addEventListener('pointerdown', this.onDocPointerDown, true)
    }, 0)
  }

  private closeUcsMenu() {
    if (this.menuDocListenerTimeoutId) {
      window.clearTimeout(this.menuDocListenerTimeoutId)
      this.menuDocListenerTimeoutId = 0
    }
    document.removeEventListener('pointerdown', this.onDocPointerDown, true)
    if (!this.menuEl) return
    this.menuEl.remove()
    this.menuEl = null
  }

  private handleDocPointerDown(e: PointerEvent) {
    const target = e.target
    if (target instanceof Node) {
      if (this.menuEl?.contains(target)) return
      if (this.overlay.element.contains(target)) {
        // Let the overlay handler toggle/close; don't double-close here.
        return
      }
    }
    this.closeUcsMenu()
    this.overlay.setActive(false)
  }

  private applyUcsItem(item: AcApUcsListItem) {
    const db = this.host.getDatabase?.()
    if (!db || item.kind === 'unnamed') return
    AcApUcsService.setCurrent(item.name, db)
    this.sync()
  }

  /** Tears down drag, animation, and UCS menu (hide / dispose). */
  private abortInteraction() {
    this.cancelAnimation()
    this.closeUcsMenu()
    if (!this.drag) {
      window.removeEventListener('pointermove', this.onPointerMove)
      window.removeEventListener('pointerup', this.onPointerUp)
      window.removeEventListener('pointercancel', this.onPointerUp)
      return
    }
    const pointerId = this.drag.pointerId
    this.drag = null
    window.removeEventListener('pointermove', this.onPointerMove)
    window.removeEventListener('pointerup', this.onPointerUp)
    window.removeEventListener('pointercancel', this.onPointerUp)
    try {
      this.overlay.element.releasePointerCapture(pointerId)
    } catch {
      // ignore
    }
  }

  private displayUcsName(name: string, item?: AcApUcsListItem): string {
    const kind = item?.kind
    if (kind === 'world' || name === UCS_WORLD_NAME) {
      return AcApI18n.t('main.viewCube.ucsWorld')
    }
    if (kind === 'previous' || name === UCS_PREVIOUS_NAME) {
      return AcApI18n.t('main.viewCube.ucsPrevious')
    }
    if (kind === 'unnamed' || name === UCS_UNNAMED_NAME) {
      return AcApI18n.t('main.viewCube.ucsUnnamed')
    }
    return name
  }

  private animateTwistTo(target: number) {
    this.cancelAnimation()
    const from = this.host.getViewTwistAngle()
    const delta = Math.abs(acapTwistDeltaFromDragAngles(from, target))
    if (delta < 1e-4) {
      this.host.setViewTwistAngle(target)
      this.sync()
      return
    }

    this.animating = true
    const start = performance.now()
    const step = (now: number) => {
      if (this.disposed) return
      const t = Math.min(1, (now - start) / TRANSITION_MS)
      const eased = 1 - (1 - t) ** 3
      this.host.setViewTwistAngle(acapLerpAngleRad(from, target, eased))
      this.sync()
      if (t < 1) {
        this.animFrame = requestAnimationFrame(step)
      } else {
        this.animating = false
        this.animFrame = 0
        this.host.setViewTwistAngle(target)
        this.sync()
      }
    }
    this.animFrame = requestAnimationFrame(step)
  }

  private cancelAnimation() {
    if (this.animFrame) {
      cancelAnimationFrame(this.animFrame)
      this.animFrame = 0
    }
    this.animating = false
  }

  private forwardWheelToCanvas(e: WheelEvent) {
    e.preventDefault()
    e.stopPropagation()
    const canvas = this.host.getCanvas()
    canvas.dispatchEvent(
      new WheelEvent('wheel', {
        deltaX: e.deltaX,
        deltaY: e.deltaY,
        deltaZ: e.deltaZ,
        deltaMode: e.deltaMode,
        clientX: e.clientX,
        clientY: e.clientY,
        screenX: e.screenX,
        screenY: e.screenY,
        ctrlKey: e.ctrlKey,
        shiftKey: e.shiftKey,
        altKey: e.altKey,
        metaKey: e.metaKey,
        bubbles: true,
        cancelable: true
      })
    )
  }
}
