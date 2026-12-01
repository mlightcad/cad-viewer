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

import {
  AcDbDatabase,
  AcDbSystemVariables,
  AcDbSysVarManager
} from '@mlightcad/data-model'

import { AcApSettingManager } from '../src/app/AcApSettingManager'
import {
  acapInstallRibbonStateSync,
  AcApRibbonCloseCmd,
  AcApRibbonCmd,
  acapSetRibbonVisible
} from '../src/command/AcApRibbonCmd'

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

describe('AcApRibbonCmd', () => {
  let db: AcDbDatabase
  let previousRibbonState: number

  beforeEach(() => {
    installLocalStorageMock()
    AcApSettingManager.resetInstanceForTesting()
    db = new AcDbDatabase()
    previousRibbonState = AcDbSysVarManager.instance().getVar(
      AcDbSystemVariables.RIBBONSTATE,
      db
    ) as number
  })

  afterEach(() => {
    AcDbSysVarManager.instance().setRibbonState(previousRibbonState)
    AcApSettingManager.resetInstanceForTesting()
  })

  it('RIBBON opens the ribbon and sets RIBBONSTATE to 1', async () => {
    AcApSettingManager.instance.isShowRibbon = false
    AcDbSysVarManager.instance().setRibbonState(0)

    await new AcApRibbonCmd().execute()

    expect(AcApSettingManager.instance.isShowRibbon).toBe(true)
    expect(
      AcDbSysVarManager.instance().getVar(AcDbSystemVariables.RIBBONSTATE, db)
    ).toBe(1)
  })

  it('RIBBONCLOSE closes the ribbon and sets RIBBONSTATE to 0', async () => {
    AcApSettingManager.instance.isShowRibbon = true
    AcDbSysVarManager.instance().setRibbonState(1)

    await new AcApRibbonCloseCmd().execute()

    expect(AcApSettingManager.instance.isShowRibbon).toBe(false)
    expect(
      AcDbSysVarManager.instance().getVar(AcDbSystemVariables.RIBBONSTATE, db)
    ).toBe(0)
  })

  it('syncs RIBBONSTATE when isShowRibbon changes after install', () => {
    acapInstallRibbonStateSync()
    acapSetRibbonVisible(true)

    AcApSettingManager.instance.isShowRibbon = false
    expect(
      AcDbSysVarManager.instance().getVar(AcDbSystemVariables.RIBBONSTATE, db)
    ).toBe(0)

    AcApSettingManager.instance.isShowRibbon = true
    expect(
      AcDbSysVarManager.instance().getVar(AcDbSystemVariables.RIBBONSTATE, db)
    ).toBe(1)
  })

  it('rebinds sync after the settings singleton is reset', () => {
    acapInstallRibbonStateSync()
    AcApSettingManager.resetInstanceForTesting()
    acapInstallRibbonStateSync()

    AcApSettingManager.instance.isShowRibbon = false
    expect(
      AcDbSysVarManager.instance().getVar(AcDbSystemVariables.RIBBONSTATE, db)
    ).toBe(0)

    AcApSettingManager.instance.isShowRibbon = true
    expect(
      AcDbSysVarManager.instance().getVar(AcDbSystemVariables.RIBBONSTATE, db)
    ).toBe(1)
  })
})
