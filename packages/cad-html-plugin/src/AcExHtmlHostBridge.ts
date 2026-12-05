import {
  ACEX_HTML_HOST_BRIDGE_CHANNEL,
  ACEX_HTML_HOST_BRIDGE_VERSION,
  ACEX_HTML_LOCALES,
  ACEX_POLAR_ANGLE_INCREMENTS,
  type AcExHtmlHostCommand,
  type AcExHtmlHostErrorCode,
  type AcExHtmlHostResponse,
  type AcExHtmlHostState,
  acexHtmlNormalizeHostBridgeConfig
} from '@mlightcad/cad-html-core'

/** Expected failure of a host command. */
export class AcExHtmlHostBridgeError extends Error {
  constructor(
    readonly code: AcExHtmlHostErrorCode,
    message: string
  ) {
    super(message)
  }
}

interface AcExHtmlHostBridgeOptions {
  window: Window
  parentOrigin: string
  getState: () => AcExHtmlHostState
  execute: (
    command: AcExHtmlHostCommand
  ) => void | 'awaiting-user' | Promise<void | 'awaiting-user'>
  isAccessible: () => boolean
  onConnect?: () => void
}

/** Listener and state notifications for an authorized parent window. */
export interface AcExHtmlHostBridgeController {
  notifyState: () => void
  dispose: () => void
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isText(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0 && value.length <= 1024
}

function isCommand(value: unknown): value is AcExHtmlHostCommand {
  if (!isRecord(value)) return false
  switch (value.type) {
    case 'get-state':
    case 'cancel':
    case 'measure-clear':
    case 'measure-import':
    case 'measure-export':
    case 'markup-clear':
    case 'markup-import':
    case 'markup-export':
    case 'undo':
    case 'redo':
    case 'erase':
    case 'selection-color':
    case 'selection-text-height':
    case 'toggle-background':
      return true
    case 'set-navigation':
      return ['select', 'pan', 'zoom-window'].some(mode => mode === value.mode)
    case 'zoom':
      return ['saved', 'extents', 'smart', 'in', 'out'].some(
        mode => mode === value.mode
      )
    case 'layer-panel':
    case 'measure-panel':
    case 'markup-panel':
    case 'polar-panel':
      return typeof value.open === 'boolean'
    case 'set-layer':
      return isText(value.name) && typeof value.visible === 'boolean'
    case 'set-all-layers':
    case 'measure-visible':
    case 'markup-visible':
      return typeof value.visible === 'boolean'
    case 'zoom-layer':
      return isText(value.name)
    case 'set-layout':
      return isText(value.id)
    case 'measure-mode':
      return [
        'distance',
        'continuous',
        'angle',
        'arc',
        'radius',
        'area',
        'coordinate'
      ].some(mode => mode === value.mode)
    case 'markup-mode':
      return [
        'cloud',
        'rect',
        'circle',
        'callout',
        'arrow',
        'text',
        'stamp'
      ].some(mode => mode === value.mode)
    case 'set-theme':
      return value.theme === 'dark' || value.theme === 'light'
    case 'set-locale':
      return ACEX_HTML_LOCALES.some(locale => locale === value.locale)
    case 'set-simulated-mouse':
    case 'set-ortho':
      return typeof value.enabled === 'boolean'
    case 'set-polar':
      return (
        value.angle === null ||
        ACEX_POLAR_ANGLE_INCREMENTS.some(angle => angle === value.angle)
      )
    default:
      return false
  }
}

/**
 * Receives only validated messages from the configured immediate parent.
 * Commands are serialized so layout changes complete before later actions.
 */
export function setupAcExHtmlHostBridge(
  options: AcExHtmlHostBridgeOptions
): AcExHtmlHostBridgeController {
  const win = options.window
  const parentOrigin = acexHtmlNormalizeHostBridgeConfig({
    parentOrigin: options.parentOrigin
  }).parentOrigin
  if (win.parent === win || win.origin === 'null') {
    throw new Error('Host bridge requires a non-opaque embedded viewer')
  }

  let disposed = false
  let connected = false
  let queue = Promise.resolve()
  const base = {
    channel: ACEX_HTML_HOST_BRIDGE_CHANNEL,
    version: ACEX_HTML_HOST_BRIDGE_VERSION
  } as const

  const post = (message: AcExHtmlHostResponse) => {
    if (!disposed) win.parent.postMessage(message, parentOrigin)
  }

  const sendError = (
    code: AcExHtmlHostErrorCode,
    message: string,
    requestId?: string
  ) => {
    const error = { code, message }
    if (requestId !== undefined) {
      post({ ...base, type: 'result', requestId, ok: false, error })
    } else {
      post({ ...base, type: 'error', error })
    }
  }

  const sendReady = () => {
    if (!options.isAccessible()) {
      sendError('access-blocked', 'The viewer access gate is closed')
      return
    }
    post({ ...base, type: 'ready', state: options.getState() })
  }

  const connect = () => {
    if (connected) return
    options.onConnect?.()
    connected = true
  }

  const onMessage = (event: MessageEvent) => {
    if (event.source !== win.parent || event.origin !== parentOrigin) return
    const data: unknown = event.data
    if (!isRecord(data) || data.channel !== ACEX_HTML_HOST_BRIDGE_CHANNEL) {
      return
    }
    if (data.version !== ACEX_HTML_HOST_BRIDGE_VERSION) {
      sendError('invalid-message', 'Unsupported host bridge version')
      return
    }
    if (data.type === 'hello') {
      if (options.isAccessible()) connect()
      sendReady()
      return
    }
    if (data.type !== 'command') {
      sendError('invalid-message', 'Unsupported host bridge message type')
      return
    }
    if (!isText(data.requestId) || data.requestId.length > 128) {
      sendError('invalid-message', 'A command requires a valid requestId')
      return
    }
    const requestId = data.requestId
    if (!isCommand(data.command)) {
      sendError(
        'invalid-command',
        'Unsupported or malformed command',
        requestId
      )
      return
    }
    const command = data.command
    queue = queue.then(async () => {
      if (disposed) return
      try {
        if (!options.isAccessible()) {
          throw new AcExHtmlHostBridgeError(
            'access-blocked',
            'The viewer access gate is closed'
          )
        }
        connect()
        const outcome = await options.execute(command)
        if (!options.isAccessible()) {
          throw new AcExHtmlHostBridgeError(
            'access-blocked',
            'The viewer access gate is closed'
          )
        }
        post({
          ...base,
          type: 'result',
          requestId,
          ok: true,
          outcome: outcome ?? 'done',
          state: options.getState()
        })
      } catch (error) {
        if (error instanceof AcExHtmlHostBridgeError) {
          sendError(error.code, error.message, requestId)
        } else {
          // Keep exception details in the console; parents only get a stable code.
          console.error('HTML host bridge command failed', error)
          sendError(
            'operation-failed',
            'The host command failed inside the viewer',
            requestId
          )
        }
      }
    })
  }

  win.addEventListener('message', onMessage)
  sendReady()

  return {
    notifyState: () => {
      if (connected && options.isAccessible()) {
        post({ ...base, type: 'state-changed', state: options.getState() })
      }
    },
    dispose: () => {
      disposed = true
      win.removeEventListener('message', onMessage)
    }
  }
}
