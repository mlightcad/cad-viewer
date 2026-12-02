/** @jest-environment jsdom */

import { AcApSettingManager } from '../src/app/AcApSettingManager'
import {
  ML_UI_COARSE_POINTER_MEDIA_QUERY,
  ML_UI_COMPACT_MEDIA_QUERY,
  ML_UI_MOBILE_MEDIA_QUERY
} from '../src/editor/global/AcEdUiLayout'
import { AcUiShortCutToolbar } from '../src/ui/AcUiShortCutToolbar'

type MediaListener = (event: MediaQueryListEvent) => void

function installLocalStorageMock() {
  const store = new Map<string, string>()
  Object.defineProperty(globalThis, 'localStorage', {
    value: {
      getItem: (key: string) => (store.has(key) ? store.get(key)! : null),
      setItem: (key: string, value: string) => {
        store.set(key, String(value))
      },
      removeItem: (key: string) => {
        store.delete(key)
      },
      clear: () => {
        store.clear()
      }
    },
    configurable: true
  })
}

function installMatchMedia(matches: (query: string) => boolean) {
  const listeners = new Map<string, Set<MediaListener>>()
  const matchMediaDescriptor = Object.getOwnPropertyDescriptor(
    window,
    'matchMedia'
  )

  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: (query: string) => ({
      matches: matches(query),
      media: query,
      addEventListener: (type: string, listener: MediaListener) => {
        if (type !== 'change') return
        let set = listeners.get(query)
        if (!set) {
          set = new Set()
          listeners.set(query, set)
        }
        set.add(listener)
      },
      removeEventListener: (type: string, listener: MediaListener) => {
        if (type !== 'change') return
        listeners.get(query)?.delete(listener)
      }
    })
  })

  return {
    restore() {
      if (matchMediaDescriptor) {
        Object.defineProperty(window, 'matchMedia', matchMediaDescriptor)
      }
    }
  }
}

function installNavigator(overrides: {
  userAgent?: string
  platform?: string
  maxTouchPoints?: number
}) {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'navigator')
  const base = {
    userAgent: '',
    platform: 'Win32',
    maxTouchPoints: 0,
    ...overrides
  }
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: base
  })
  return {
    restore() {
      if (descriptor) {
        Object.defineProperty(globalThis, 'navigator', descriptor)
      }
    }
  }
}

describe('AcUiShortCutToolbar visibility', () => {
  let host: HTMLDivElement
  let media: ReturnType<typeof installMatchMedia> | null = null
  let nav: ReturnType<typeof installNavigator> | null = null
  let toolbar: AcUiShortCutToolbar | null = null

  beforeEach(() => {
    installLocalStorageMock()
    AcApSettingManager.resetInstanceForTesting()
    host = document.createElement('div')
    document.body.appendChild(host)
  })

  afterEach(() => {
    toolbar?.dispose()
    toolbar = null
    host.remove()
    media?.restore()
    media = null
    nav?.restore()
    nav = null
    AcApSettingManager.resetInstanceForTesting()
  })

  it('hides on desktop even when the preference is on', () => {
    media = installMatchMedia(() => false)
    nav = installNavigator({})
    AcApSettingManager.instance.isShowShortCutToolbar = true

    toolbar = new AcUiShortCutToolbar({ container: host })

    expect(toolbar.isVisible).toBe(false)
  })

  it('stays hidden on desktop when the window is narrow (not a device check)', () => {
    // Compact / mobile viewport queries match, but the device is still desktop.
    media = installMatchMedia(
      query =>
        query === ML_UI_MOBILE_MEDIA_QUERY ||
        query === ML_UI_COMPACT_MEDIA_QUERY
    )
    nav = installNavigator({})
    AcApSettingManager.instance.isShowShortCutToolbar = true

    toolbar = new AcUiShortCutToolbar({ container: host })

    expect(toolbar.isVisible).toBe(false)
  })

  it('shows on a coarse-pointer handheld when the preference is on', () => {
    media = installMatchMedia(
      query => query === ML_UI_COARSE_POINTER_MEDIA_QUERY
    )
    nav = installNavigator({})
    AcApSettingManager.instance.isShowShortCutToolbar = true

    toolbar = new AcUiShortCutToolbar({ container: host })

    expect(toolbar.isVisible).toBe(true)
  })

  it('shows on a mobile UA when the preference is on', () => {
    media = installMatchMedia(() => false)
    nav = installNavigator({ userAgent: 'iPhone' })
    AcApSettingManager.instance.isShowShortCutToolbar = true

    toolbar = new AcUiShortCutToolbar({ container: host })

    expect(toolbar.isVisible).toBe(true)
  })

  it('stays hidden on a handheld when the preference is off', () => {
    media = installMatchMedia(
      query => query === ML_UI_COARSE_POINTER_MEDIA_QUERY
    )
    nav = installNavigator({})
    AcApSettingManager.instance.isShowShortCutToolbar = false

    toolbar = new AcUiShortCutToolbar({ container: host })

    expect(toolbar.isVisible).toBe(false)
  })

  it('shows with forceVisible on desktop', () => {
    media = installMatchMedia(() => false)
    nav = installNavigator({})
    AcApSettingManager.instance.isShowShortCutToolbar = false

    toolbar = new AcUiShortCutToolbar({
      container: host,
      forceVisible: true
    })

    expect(toolbar.isVisible).toBe(true)
  })
})
