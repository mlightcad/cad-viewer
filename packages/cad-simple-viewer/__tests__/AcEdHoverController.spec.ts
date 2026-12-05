import { AcCmEventManager, AcGePoint2d } from '@mlightcad/data-model'

import type { AcEdViewHoverEventArgs } from '../src/editor/view/AcEdBaseView'
import {
  AcEdHoverController,
  AcEdHoverHost
} from '../src/editor/view/AcEdHoverController'

class MockHoverHost implements AcEdHoverHost {
  pick = jest.fn<
    ReturnType<AcEdHoverHost['pick']>,
    Parameters<AcEdHoverHost['pick']>
  >()
  pickFromScreen?: jest.Mock
  onHover = jest.fn()
  onUnhover = jest.fn()
  curMousePos = new AcGePoint2d(20, 30)
}

describe('AcEdHoverController', () => {
  let host: MockHoverHost
  let hoverEvent: AcCmEventManager<AcEdViewHoverEventArgs>
  let unhoverEvent: AcCmEventManager<AcEdViewHoverEventArgs>
  let hoverListener: jest.Mock
  let unhoverListener: jest.Mock
  let controller: AcEdHoverController

  beforeEach(() => {
    jest.useFakeTimers()
    host = new MockHoverHost()
    hoverEvent = new AcCmEventManager<AcEdViewHoverEventArgs>()
    unhoverEvent = new AcCmEventManager<AcEdViewHoverEventArgs>()
    hoverListener = jest.fn()
    unhoverListener = jest.fn()
    hoverEvent.addEventListener(hoverListener)
    unhoverEvent.addEventListener(unhoverListener)
    controller = new AcEdHoverController(
      host,
      hoverEvent,
      unhoverEvent,
      500,
      500
    )
  })

  afterEach(() => {
    controller.dispose()
    jest.useRealTimers()
  })

  it('dispatches unhover immediately when the pointer leaves the hovered entity', () => {
    host.pick.mockReturnValueOnce([{ id: 'entity-1' }])

    controller.handleMouseMove(1, 2)
    jest.advanceTimersByTime(500)

    expect(host.onHover).toHaveBeenCalledWith('entity-1')

    host.pick.mockReturnValueOnce([])
    host.curMousePos = new AcGePoint2d(40, 50)

    controller.handleMouseMove(10, 20)

    expect(host.pick).toHaveBeenLastCalledWith({ x: 10, y: 20 })
    expect(host.onUnhover).toHaveBeenCalledWith('entity-1')
    expect(unhoverListener).toHaveBeenCalledWith({
      id: 'entity-1',
      x: 40,
      y: 50
    })

    jest.advanceTimersByTime(500)
    expect(host.pick).toHaveBeenCalledTimes(2)
  })

  it('uses screen-ray picking when the host provides it', () => {
    host.pickFromScreen = jest.fn().mockReturnValue([{ id: 'entity-1' }])

    controller.handleMouseMove(1, 2)
    jest.advanceTimersByTime(500)

    expect(host.pickFromScreen).toHaveBeenCalledWith(new AcGePoint2d(20, 30))
    expect(host.pick).not.toHaveBeenCalled()
    expect(host.onHover).toHaveBeenCalledWith('entity-1')
  })

  it('does not unhover and rehover when the pointer remains on the same entity', () => {
    host.pick.mockReturnValueOnce([{ id: 'entity-1' }])

    controller.handleMouseMove(1, 2)
    jest.advanceTimersByTime(500)

    host.pick.mockReturnValueOnce([{ id: 'entity-1' }])
    controller.handleMouseMove(10, 20)

    expect(host.onUnhover).not.toHaveBeenCalled()
    expect(unhoverListener).not.toHaveBeenCalled()
    expect(host.onHover).toHaveBeenCalledTimes(1)
  })

  it('cancels pending hover confirmation when the pointer leaves immediately', () => {
    host.pick.mockReturnValue([])
    host.pick.mockReturnValueOnce([{ id: 'entity-1' }])

    controller.handleMouseMove(1, 2)
    jest.advanceTimersByTime(500)

    controller.handleMouseMove(10, 20)
    jest.advanceTimersByTime(500)

    expect(hoverListener).not.toHaveBeenCalled()
  })

  it('cancels pending hover detection when cleared', () => {
    host.pick.mockReturnValueOnce([{ id: 'entity-1' }])

    controller.handleMouseMove(1, 2)
    controller.clear()
    jest.advanceTimersByTime(500)

    expect(host.pick).not.toHaveBeenCalled()
  })

  it('cancels pending detection while disabled and resumes after re-enabling', () => {
    host.pick.mockReturnValue([{ id: 'entity-1' }])

    controller.handleMouseMove(1, 2)
    jest.advanceTimersByTime(250)
    controller.enabled = false
    controller.handleMouseMove(3, 4)
    jest.advanceTimersByTime(1500)

    expect(host.pick).not.toHaveBeenCalled()
    expect(host.onHover).not.toHaveBeenCalled()
    expect(hoverListener).not.toHaveBeenCalled()

    controller.enabled = true
    controller.handleMouseMove(5, 6)
    jest.advanceTimersByTime(1000)

    expect(host.pick).toHaveBeenCalledWith({ x: 5, y: 6 })
    expect(host.onHover).toHaveBeenCalledWith('entity-1')
    expect(hoverListener).toHaveBeenCalledTimes(1)
  })

  it('clears highlighting and pending or displayed hover details when disabled', () => {
    host.pick.mockReturnValue([{ id: 'entity-1' }])

    controller.handleMouseMove(1, 2)
    jest.advanceTimersByTime(500)
    expect(host.onHover).toHaveBeenCalledWith('entity-1')

    controller.enabled = false
    expect(host.onUnhover).toHaveBeenCalledWith('entity-1')
    expect(unhoverListener).toHaveBeenCalledTimes(1)
    jest.advanceTimersByTime(500)
    expect(hoverListener).not.toHaveBeenCalled()

    controller.enabled = true
    controller.handleMouseMove(1, 2)
    jest.advanceTimersByTime(1000)
    expect(hoverListener).toHaveBeenCalledTimes(1)

    controller.enabled = false
    expect(host.onUnhover).toHaveBeenCalledTimes(2)
    expect(unhoverListener).toHaveBeenCalledTimes(2)
  })
})
