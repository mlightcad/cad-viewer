/**
 * @jest-environment jsdom
 */

import { acedAttachMouseConfirm } from '../src/editor/input/ui/AcEdMouseConfirm'

describe('mouse command confirmation', () => {
  it('confirms on click but not on a drag, even if the pointer returns', () => {
    const canvas = document.createElement('canvas')
    document.body.appendChild(canvas)
    const confirm = jest.fn()
    const dispose = acedAttachMouseConfirm(
      { canvas, isMouseConfirmGesture: event => event.button === 2 },
      () => true,
      confirm
    )
    const dispatch = (target: EventTarget, type: string, x: number) => {
      target.dispatchEvent(
        new MouseEvent(type, { bubbles: true, button: 2, clientX: x })
      )
    }

    dispatch(canvas, 'mousedown', 10)
    dispatch(document, 'mouseup', 10)
    expect(confirm).toHaveBeenCalledTimes(1)

    dispatch(canvas, 'mousedown', 10)
    dispatch(document, 'mousemove', 20)
    dispatch(document, 'mouseup', 10)
    expect(confirm).toHaveBeenCalledTimes(1)

    dispose()
    dispatch(canvas, 'mousedown', 10)
    dispatch(document, 'mouseup', 10)
    expect(confirm).toHaveBeenCalledTimes(1)
    canvas.remove()
  })
})
