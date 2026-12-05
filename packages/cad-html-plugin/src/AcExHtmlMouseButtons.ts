import type {
  AcApMouseBindingMode,
  AcApMouseBindings,
  AcApMouseButton
} from '@mlightcad/cad-simple-viewer'
import { MOUSE } from 'three'

const CONTROL_BUTTONS: Record<AcApMouseButton, 'LEFT' | 'MIDDLE' | 'RIGHT'> = {
  left: 'LEFT',
  middle: 'MIDDLE',
  right: 'RIGHT'
}

/**
 * Maps the active CAD bindings to OrbitControls, allowing the pan tool to
 * temporarily use the selection button without changing the saved bindings.
 */
export function acexHtmlMouseButtons(
  bindings: AcApMouseBindings,
  mode: AcApMouseBindingMode,
  selectionPans: boolean
): Partial<Record<'LEFT' | 'MIDDLE' | 'RIGHT', MOUSE>> {
  const active = bindings[mode]
  const result: Partial<Record<'LEFT' | 'MIDDLE' | 'RIGHT', MOUSE>> = {
    [CONTROL_BUTTONS[active.pan]]: MOUSE.PAN
  }
  if ('orbit' in active) {
    result[CONTROL_BUTTONS[active.orbit]] = MOUSE.ROTATE
  }
  if (selectionPans) {
    result[CONTROL_BUTTONS[active.select]] = MOUSE.PAN
  }
  return result
}
