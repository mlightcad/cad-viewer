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
  acapSetCommandLineVisible,
  AcApCommandLineCmd,
  AcApCommandLineHideCmd,
  acapToggleCommandLineVisible
} from '../src/command/AcApCommandLineCmd'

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

describe('AcApCommandLineCmd', () => {
  beforeEach(() => {
    installLocalStorageMock()
    AcApSettingManager.resetInstanceForTesting()
  })

  afterEach(() => {
    AcApSettingManager.resetInstanceForTesting()
  })

  it('COMMANDLINE shows the command line', async () => {
    AcApSettingManager.instance.isShowCommandLine = false

    await new AcApCommandLineCmd().execute()

    expect(AcApSettingManager.instance.isShowCommandLine).toBe(true)
  })

  it('COMMANDLINEHIDE hides the command line', async () => {
    AcApSettingManager.instance.isShowCommandLine = true

    await new AcApCommandLineHideCmd().execute()

    expect(AcApSettingManager.instance.isShowCommandLine).toBe(false)
  })

  it('toggles command-line visibility', () => {
    acapSetCommandLineVisible(true)
    expect(acapToggleCommandLineVisible()).toBe(false)
    expect(AcApSettingManager.instance.isShowCommandLine).toBe(false)
    expect(acapToggleCommandLineVisible()).toBe(true)
    expect(AcApSettingManager.instance.isShowCommandLine).toBe(true)
  })
})
