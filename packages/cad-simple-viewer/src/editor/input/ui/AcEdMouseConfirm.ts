import type { AcEdBaseView } from '../../view/AcEdBaseView.js'
import {
  acedIsTouchDerivedMouseEvent,
  acedShouldIgnoreCompatMouse
} from './AcEdTouchPointSession.js'

/**
 * Attaches click confirmation without treating a pan/orbit drag as Enter.
 */
export function acedAttachMouseConfirm(
  view: Pick<AcEdBaseView, 'canvas' | 'isMouseConfirmGesture'>,
  enabled: (event: MouseEvent) => boolean,
  confirm: () => void
): () => void {
  let start: { button: number; x: number; y: number; moved: boolean } | null =
    null

  const detachDrag = () => {
    document.removeEventListener('mousemove', onMove, true)
    document.removeEventListener('mouseup', onUp, true)
    start = null
  }
  const onMove = (event: MouseEvent) => {
    if (!start) return
    if (Math.hypot(event.clientX - start.x, event.clientY - start.y) >= 4) {
      start.moved = true
    }
  }
  const onUp = (event: MouseEvent) => {
    if (!start || event.button !== start.button) return
    const shouldConfirm =
      !start.moved &&
      Math.hypot(event.clientX - start.x, event.clientY - start.y) < 4
    detachDrag()
    if (shouldConfirm) confirm()
  }
  const onDown = (event: MouseEvent) => {
    if (acedIsTouchDerivedMouseEvent(event) || acedShouldIgnoreCompatMouse()) {
      return
    }
    if (!view.isMouseConfirmGesture(event) || !enabled(event)) return
    detachDrag()
    start = {
      button: event.button,
      x: event.clientX,
      y: event.clientY,
      moved: false
    }
    document.addEventListener('mousemove', onMove, true)
    document.addEventListener('mouseup', onUp, true)
  }

  view.canvas.addEventListener('mousedown', onDown)
  return () => {
    view.canvas.removeEventListener('mousedown', onDown)
    detachDrag()
  }
}
