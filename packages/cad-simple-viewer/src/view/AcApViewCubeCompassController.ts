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
  acapPointerAngleFromUpRad,
  acapTwistDeltaFromDragAngles,
  type AcApViewCubeCardinal,
  acapViewCubeNorthAngleRad
} from './AcApViewCubeCompassMath.js'
import type { AcApViewCubeCompassOverlay } from './AcApViewCubeCompassOverlay.js'
import {
  acapViewCubeAdjacentFace,
  acapViewCubeAllParts,
  acapViewCubeFaceOrientation,
  acapViewCubeHomeOrientation,
  acapViewCubeLerpOrientation,
  acapViewCubeOrbitByPointer,
  type AcApViewCubeOrientation,
  acapViewCubeOrientationForCardinal,
  acapViewCubeRollOrientation,
  acapViewCubeSnapOrientation,
  acapViewCubeYawAboutWorldZ
} from './AcApViewCubeOrientation.js'

/** Duration of animated face / home / roll transitions. */
const TRANSITION_MS = 220

/** Options for {@link AcApViewCubeCompassHost.setViewOrientation}. */
export interface AcApViewCubeSetOrientationOptions {
  /** Mark orientation changes that come from a free-orbit drag gesture. */
  freeOrbitGesture?: boolean
  /**
   * Write plan-view twist to the active model-space VPORT. Use only on
   * gesture / animation completion — not on every drag or frame.
   */
  persistVportTwist?: boolean
  /**
   * Keep the orbit pivot captured at the start of this ViewCube gesture so
   * selection-center does not jump mid-drag or mid-animation.
   */
  continueGesture?: boolean
}

/**
 * Host hooks so the controller never imports {@link AcApDocManager}.
 * {@link AcTrView2d} supplies them.
 */
export interface AcApViewCubeCompassHost {
  /** Current camera orientation (target → camera). */
  getViewOrientation: () => AcApViewCubeOrientation
  /** Applies an orientation around the active orbit pivot. */
  setViewOrientation: (
    orientation: AcApViewCubeOrientation,
    options?: AcApViewCubeSetOrientationOptions
  ) => void
  /**
   * Ends a ViewCube drag/animation that used `continueGesture` without
   * applying another orientation — clears the locked pivot and restores
   * full navigation detail (LOD).
   */
  endViewCubeGesture?: () => void
  /** True while the active layout is model space (compass is model-only). */
  isModelSpace: () => boolean
  /** Whether free-orbit gestures are enabled; preset view selection still works. */
  isFreeOrbitEnabled?: () => boolean
  /**
   * Effective compass visibility preference (ribbon Interface toggle /
   * {@link AcApSettingManager.isShowViewCubeCompass}, gated off handheld
   * devices by the host). Defaults to true when omitted.
   */
  isCompassEnabled?: () => boolean
  /** Canvas width used for top-right placement. */
  getWidth: () => number
  /** Optional top inset used to avoid host chrome. */
  getTop?: () => number
  /** WebGL canvas — wheel events are forwarded here while hovering. */
  getCanvas: () => HTMLCanvasElement
  /** Drawing database for North angle / UCS list. */
  getDatabase?: () => AcDbDatabase | undefined
  /** Show only World when the host has no live drawing database. */
  worldOnly?: boolean
}

/**
 * Pointer interaction for the ViewCube: 26-part click, cube drag orbit,
 * compass ring yaw, face roll, Home, adjacent-face triangles, and UCS menu.
 */
export class AcApViewCubeCompassController {
  private disposed = false
  private drag:
    | {
        mode: 'compass'
        pointerId: number
        lastAngle: number
        moved: boolean
        startX: number
        startY: number
        hitWasCardinal: AcApViewCubeCardinal | null
      }
    | {
        mode: 'orbit'
        pointerId: number
        moved: boolean
        startX: number
        startY: number
        lastX: number
        lastY: number
        partId: string | null
      }
    | null = null
  private animFrame = 0
  private animating = false
  private menuEl: HTMLDivElement | null = null
  private menuDocListenerTimeoutId = 0
  private lastFreeOrbitEnabled: boolean | undefined
  private homeOrientation: AcApViewCubeOrientation =
    acapViewCubeHomeOrientation()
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
   * Syncs overlay visibility / cube projection / current UCS name from the host.
   */
  sync(): void {
    if (this.disposed) return
    const enabled = this.host.isCompassEnabled?.() !== false
    const visible = enabled && this.host.isModelSpace()
    const freeOrbitEnabled = this.isFreeOrbitEnabled()
    if (this.lastFreeOrbitEnabled && !freeOrbitEnabled) {
      this.abortInteraction()
    }
    this.lastFreeOrbitEnabled = freeOrbitEnabled
    if (!visible) {
      this.abortInteraction()
    }
    const orientation = this.host.getViewOrientation()
    const db = this.host.getDatabase?.()
    const north = this.host.worldOnly ? 0 : acapViewCubeNorthAngleRad(db)
    const ucsName = this.displayUcsName(
      this.host.worldOnly ? UCS_WORLD_NAME : AcApUcsService.getCurrentName(db)
    )
    this.overlay.update(
      visible,
      orientation,
      north,
      this.host.getWidth(),
      ucsName,
      this.host.getTop?.()
    )
  }

  /** Re-applies i18n labels (locale change). */
  refreshLabels(): void {
    this.onLocaleRefresh()
  }

  /** Overrides the Home orientation (AutoCAD "Set Current View as Home"). */
  setHomeOrientation(orientation: AcApViewCubeOrientation): void {
    this.homeOrientation = orientation
  }

  /** Removes event listeners and cancels any active interaction. */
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
    if (
      e.button !== 0 ||
      this.animating ||
      !this.host.isModelSpace() ||
      this.host.isCompassEnabled?.() === false
    ) {
      return
    }
    const hit = this.overlay.hitFromEventTarget(e.target)
    if (hit.kind === 'none') return

    e.preventDefault()
    e.stopPropagation()
    this.overlay.setActive(true)

    if (hit.kind === 'home') {
      this.closeUcsMenu()
      this.animateOrientationTo(this.homeOrientation)
      return
    }
    if (hit.kind === 'roll') {
      if (!this.isFreeOrbitEnabled()) return
      this.closeUcsMenu()
      const next = acapViewCubeRollOrientation(
        this.host.getViewOrientation(),
        hit.clockwise
      )
      this.animateOrientationTo(next)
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
    if (hit.kind === 'adjacent') {
      this.closeUcsMenu()
      const matched = this.overlay.matchedPart
      if (matched?.kind === 'face') {
        const nextFace = acapViewCubeAdjacentFace(
          this.host.getViewOrientation(),
          hit.slot
        )
        this.animateOrientationTo(acapViewCubeFaceOrientation(nextFace))
      }
      return
    }

    this.closeUcsMenu()

    if (hit.kind === 'cardinal' || hit.kind === 'ring') {
      const center = this.overlay.getCenterClient()
      const angle = acapPointerAngleFromUpRad(
        e.clientX,
        e.clientY,
        center.x,
        center.y
      )
      this.drag = {
        mode: 'compass',
        pointerId: e.pointerId,
        lastAngle: angle,
        moved: false,
        startX: e.clientX,
        startY: e.clientY,
        hitWasCardinal: hit.kind === 'cardinal' ? hit.cardinal : null
      }
    } else {
      // part / cube — free orbit drag (click without move snaps to part).
      this.drag = {
        mode: 'orbit',
        pointerId: e.pointerId,
        moved: false,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        partId: hit.kind === 'part' ? hit.partId : null
      }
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
    if (!this.isFreeOrbitEnabled()) return

    if (drag.mode === 'compass') {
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
      const next = acapViewCubeYawAboutWorldZ(
        this.host.getViewOrientation(),
        delta
      )
      this.host.setViewOrientation(next, {
        continueGesture: true,
        freeOrbitGesture: true
      })
      this.sync()
      return
    }

    const dx = e.clientX - drag.lastX
    const dy = e.clientY - drag.lastY
    drag.lastX = e.clientX
    drag.lastY = e.clientY
    if (dx === 0 && dy === 0) return
    const next = acapViewCubeOrbitByPointer(
      this.host.getViewOrientation(),
      dx,
      dy
    )
    this.host.setViewOrientation(next, {
      continueGesture: true,
      freeOrbitGesture: true
    })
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

    const moved = drag.moved
    this.drag = null

    if (drag.mode === 'compass') {
      if (!moved && drag.hitWasCardinal) {
        const north = this.host.worldOnly
          ? 0
          : acapViewCubeNorthAngleRad(this.host.getDatabase?.())
        const next = acapViewCubeOrientationForCardinal(
          this.host.getViewOrientation(),
          drag.hitWasCardinal,
          north
        )
        this.animateOrientationTo(next)
      } else if (moved && this.isFreeOrbitEnabled()) {
        // Persist plan twist once at the end of the ring drag.
        this.host.setViewOrientation(this.host.getViewOrientation(), {
          persistVportTwist: true,
          freeOrbitGesture: true
        })
      }
      return
    }

    if (!moved && drag.partId) {
      const part = acapViewCubeAllParts().find(p => p.id === drag.partId)
      if (part) {
        this.animateOrientationTo(part.orientation)
      }
      return
    }

    if (moved && this.isFreeOrbitEnabled()) {
      // Snap to the nearest preset when the free orbit ends near one.
      const snapped = acapViewCubeSnapOrientation(
        this.host.getViewOrientation()
      )
      this.host.setViewOrientation(snapped, {
        persistVportTwist: true,
        freeOrbitGesture: true
      })
      this.sync()
    }
  }

  private openUcsMenu() {
    this.closeUcsMenu()
    const db = this.host.getDatabase?.()
    // Unnamed is display-only (current non-World/named frame); selecting it
    // would no-op, so keep it out of the menu like UCS command named lists.
    const items: AcApUcsListItem[] = this.host.worldOnly
      ? [{ name: UCS_WORLD_NAME, kind: 'world', isCurrent: true }]
      : AcApUcsService.listUcsNames(db).filter(i => i.kind !== 'unnamed')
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

    // "Set Current View as Home" — AutoCAD ViewCube menu.
    const homeRow = document.createElement('button')
    homeRow.type = 'button'
    homeRow.className = 'ml-viewcube-ucs-menu__item'
    homeRow.setAttribute('role', 'menuitem')
    homeRow.textContent = AcApI18n.t('main.viewCube.setHome')
    homeRow.addEventListener('click', ev => {
      ev.preventDefault()
      ev.stopPropagation()
      this.setHomeOrientation(this.host.getViewOrientation())
      this.closeUcsMenu()
    })
    menu.appendChild(homeRow)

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
    if (this.host.worldOnly) return
    const db = this.host.getDatabase?.()
    if (!db || item.kind === 'unnamed') return
    AcApUcsService.setCurrent(item.name, db)
    this.sync()
  }

  /** Tears down drag, animation, and UCS menu (hide / dispose). */
  private abortInteraction() {
    // Capture before cancelAnimation clears `animating` — mid-gesture abort
    // must still restore navigation LOD via endViewCubeGesture.
    const needsEndGesture = this.animating || this.drag != null
    this.cancelAnimation()
    this.closeUcsMenu()
    if (!this.drag) {
      window.removeEventListener('pointermove', this.onPointerMove)
      window.removeEventListener('pointerup', this.onPointerUp)
      window.removeEventListener('pointercancel', this.onPointerUp)
      if (needsEndGesture) this.host.endViewCubeGesture?.()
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
    if (needsEndGesture) this.host.endViewCubeGesture?.()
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

  private animateOrientationTo(target: AcApViewCubeOrientation) {
    this.cancelAnimation()
    const from = this.host.getViewOrientation()
    this.animating = true
    const start = performance.now()
    const step = (now: number) => {
      if (this.disposed) return
      if (
        !this.host.isModelSpace() ||
        this.host.isCompassEnabled?.() === false
      ) {
        // sync() → abortInteraction ends the continueGesture LOD session.
        this.sync()
        return
      }
      const t = Math.min(1, (now - start) / TRANSITION_MS)
      const eased = 1 - (1 - t) ** 3
      this.host.setViewOrientation(
        acapViewCubeLerpOrientation(from, target, eased),
        { continueGesture: true }
      )
      this.sync()
      if (t < 1) {
        this.animFrame = requestAnimationFrame(step)
      } else {
        this.animating = false
        this.animFrame = 0
        this.host.setViewOrientation(target, { persistVportTwist: true })
        this.sync()
      }
    }
    this.animFrame = requestAnimationFrame(step)
  }

  private isFreeOrbitEnabled(): boolean {
    return this.host.isFreeOrbitEnabled?.() !== false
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
