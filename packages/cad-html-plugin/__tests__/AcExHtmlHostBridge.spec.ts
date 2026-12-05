/** @jest-environment jsdom */

import {
  ACEX_HTML_HOST_BRIDGE_CHANNEL,
  ACEX_HTML_HOST_BRIDGE_VERSION,
  type AcExHtmlHostState
} from '@mlightcad/cad-html-core'

import { setupAcExHtmlHostBridge } from '../src/AcExHtmlHostBridge'

function state(): AcExHtmlHostState {
  return {
    viewerMode: 'view',
    readiness: { geometry: true, osnap: true },
    exportLayouts: true,
    activeLayoutId: 'model',
    layouts: [{ id: 'model', name: 'Model', isModelSpace: true }],
    layers: [{ name: '0', visible: true }],
    layerPanelOpen: false,
    navigation: 'pan',
    camera: { centerX: 0, centerY: 0, zoom: 1 },
    measurement: null,
    markup: null,
    history: { canUndo: false, canRedo: false, canErase: false },
    settings: {
      theme: 'dark',
      locale: 'en',
      simulatedMouse: true,
      backgroundSwapped: false,
      ortho: false,
      polar: false,
      polarAngle: 90,
      polarPanelOpen: false
    }
  }
}

describe('HTML host bridge', () => {
  let child: Window
  let parent: Window
  let post: jest.SpyInstance
  let execute: jest.Mock
  let connected: jest.Mock
  let accessible: boolean
  let dispose: () => void

  beforeEach(() => {
    const frame = document.createElement('iframe')
    document.body.appendChild(frame)
    child = frame.contentWindow!
    parent = child.parent
    post = jest.spyOn(parent, 'postMessage').mockImplementation(() => {})
    execute = jest.fn()
    connected = jest.fn()
    accessible = true
    const bridge = setupAcExHtmlHostBridge({
      window: child,
      parentOrigin: 'https://trusted.example',
      getState: state,
      execute,
      isAccessible: () => accessible,
      onConnect: connected
    })
    dispose = bridge.dispose
    post.mockClear()
  })

  afterEach(() => {
    dispose()
    post.mockRestore()
    document.body.replaceChildren()
  })

  function send(
    data: unknown,
    origin = 'https://trusted.example',
    source: Window = parent
  ) {
    child.dispatchEvent(new MessageEvent('message', { data, origin, source }))
  }

  const command = (value: unknown) => ({
    channel: ACEX_HTML_HOST_BRIDGE_CHANNEL,
    version: ACEX_HTML_HOST_BRIDGE_VERSION,
    type: 'command',
    requestId: 'request-1',
    command: value
  })

  it('ignores a wrong origin, wrong source, and wrong channel', async () => {
    send(command({ type: 'get-state' }), 'https://other.example')
    send(command({ type: 'get-state' }), 'https://trusted.example', child)
    send({ ...command({ type: 'get-state' }), channel: 'other' })
    await Promise.resolve()
    expect(execute).not.toHaveBeenCalled()
    expect(connected).not.toHaveBeenCalled()
    expect(post).not.toHaveBeenCalled()
  })

  it('reports invalid commands instead of dispatching arbitrary methods', async () => {
    send(command({ type: 'constructor', name: 'anything' }))
    await Promise.resolve()
    expect(execute).not.toHaveBeenCalled()
    expect(post).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'result',
        requestId: 'request-1',
        ok: false,
        error: expect.objectContaining({ code: 'invalid-command' })
      }),
      'https://trusted.example'
    )
  })

  it('waits for an asynchronous command before reporting success', async () => {
    let finish!: () => void
    execute.mockImplementation(
      () =>
        new Promise<void>(resolve => {
          finish = resolve
        })
    )
    send(command({ type: 'set-layout', id: 'paper' }))
    await Promise.resolve()
    expect(execute).toHaveBeenCalledWith({ type: 'set-layout', id: 'paper' })
    expect(post).not.toHaveBeenCalledWith(
      expect.objectContaining({ type: 'result', ok: true }),
      expect.anything()
    )
    finish()
    await new Promise(resolve => setTimeout(resolve, 0))
    expect(post).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'result', ok: true }),
      'https://trusted.example'
    )
  })

  it('rejects commands when the access gate is closed', async () => {
    accessible = false
    send(command({ type: 'get-state' }))
    await new Promise(resolve => setTimeout(resolve, 0))
    expect(execute).not.toHaveBeenCalled()
    expect(post).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'result',
        ok: false,
        error: expect.objectContaining({ code: 'access-blocked' })
      }),
      'https://trusted.example'
    )
  })

  it('answers hello with ready and marks the parent connected', async () => {
    send({
      channel: ACEX_HTML_HOST_BRIDGE_CHANNEL,
      version: ACEX_HTML_HOST_BRIDGE_VERSION,
      type: 'hello'
    })
    expect(connected).toHaveBeenCalledTimes(1)
    expect(post).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'ready',
        state: expect.objectContaining({ activeLayoutId: 'model' })
      }),
      'https://trusted.example'
    )
  })

  it('rejects unsupported message types and bridge versions', async () => {
    send({
      channel: ACEX_HTML_HOST_BRIDGE_CHANNEL,
      version: ACEX_HTML_HOST_BRIDGE_VERSION,
      type: 'ping'
    })
    send({
      channel: ACEX_HTML_HOST_BRIDGE_CHANNEL,
      version: ACEX_HTML_HOST_BRIDGE_VERSION + 1,
      type: 'hello'
    })
    await Promise.resolve()
    expect(post).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'error',
        error: expect.objectContaining({
          code: 'invalid-message',
          message: 'Unsupported host bridge message type'
        })
      }),
      'https://trusted.example'
    )
    expect(post).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'error',
        error: expect.objectContaining({
          code: 'invalid-message',
          message: 'Unsupported host bridge version'
        })
      }),
      'https://trusted.example'
    )
  })

  it('hides unexpected exception details from the parent', async () => {
    const consoleError = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {})
    execute.mockImplementation(() => {
      throw new Error('/secret/path failed while loading chunks')
    })
    send(command({ type: 'get-state' }))
    await new Promise(resolve => setTimeout(resolve, 0))
    expect(post).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'result',
        requestId: 'request-1',
        ok: false,
        error: {
          code: 'operation-failed',
          message: 'The host command failed inside the viewer'
        }
      }),
      'https://trusted.example'
    )
    expect(consoleError).toHaveBeenCalled()
    consoleError.mockRestore()
  })

  it('stops accepting commands after dispose', async () => {
    dispose()
    send(command({ type: 'get-state' }))
    await Promise.resolve()
    expect(execute).not.toHaveBeenCalled()
    expect(post).not.toHaveBeenCalled()
  })
})
