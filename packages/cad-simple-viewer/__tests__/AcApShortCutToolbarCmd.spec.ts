jest.mock('../src/editor', () => {
  class AcEdCommand {}
  enum AcEdOpenMode {
    Review = 0
  }
  return {
    AcEdCommand,
    AcEdOpenMode
  }
})

import { AcApSettingManager } from '../src/app/AcApSettingManager'
import {
  acapSetShortCutToolbarVisible,
  AcApShortCutToolbarCmd,
  AcApShortCutToolbarHideCmd,
  acapToggleShortCutToolbarVisible
} from '../src/command/AcApShortCutToolbarCmd'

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

describe('AcApShortCutToolbarCmd', () => {
  beforeEach(() => {
    installLocalStorageMock()
    AcApSettingManager.resetInstanceForTesting()
  })

  afterEach(() => {
    AcApSettingManager.resetInstanceForTesting()
  })

  it('SHORTCUTTOOLBAR shows the shortcut toolbar', async () => {
    AcApSettingManager.instance.isShowShortCutToolbar = false

    await new AcApShortCutToolbarCmd().execute()

    expect(AcApSettingManager.instance.isShowShortCutToolbar).toBe(true)
  })

  it('SHORTCUTTOOLBARHIDE hides the shortcut toolbar', async () => {
    AcApSettingManager.instance.isShowShortCutToolbar = true

    await new AcApShortCutToolbarHideCmd().execute()

    expect(AcApSettingManager.instance.isShowShortCutToolbar).toBe(false)
  })

  it('toggles shortcut-toolbar visibility', () => {
    acapSetShortCutToolbarVisible(true)
    expect(acapToggleShortCutToolbarVisible()).toBe(false)
    expect(AcApSettingManager.instance.isShowShortCutToolbar).toBe(false)
    expect(acapToggleShortCutToolbarVisible()).toBe(true)
    expect(AcApSettingManager.instance.isShowShortCutToolbar).toBe(true)
  })
})
