import { AcDbSysVarManager } from '@mlightcad/data-model'

import {
  AcApSettingManager,
  type AcApSettingManagerEventArgs
} from '../app/AcApSettingManager.js'
import { AcEdCommand, AcEdOpenMode } from '../editor/index.js'

/**
 * Settings singleton the RIBBONSTATE listener is attached to. Tracked by
 * identity so {@link acapInstallRibbonStateSync} can rebind after
 * {@link AcApSettingManager.resetInstanceForTesting} replaces the singleton.
 */
let ribbonStateSyncSettings: AcApSettingManager | null = null

/**
 * Writes RIBBONSTATE from the effective `isShowRibbon` setting (0 closed, 1 open).
 */
export function acapSyncRibbonStateFromSettings(): void {
  AcDbSysVarManager.instance().setRibbonState(
    AcApSettingManager.instance.isShowRibbon ? 1 : 0
  )
}

/**
 * Shows or hides the command ribbon and keeps RIBBONSTATE in sync.
 *
 * Prefer this over writing `isShowRibbon` alone from commands so the AutoCAD
 * read-only sysvar matches the palette. Status-bar and simple-UI toggles that
 * only change the setting are covered once
 * {@link acapInstallRibbonStateSync} has run.
 *
 * @param visible - `true` to open the ribbon, `false` to close it
 */
export function acapSetRibbonVisible(visible: boolean): void {
  AcApSettingManager.instance.isShowRibbon = visible
  AcDbSysVarManager.instance().setRibbonState(visible ? 1 : 0)
}

/**
 * Keeps RIBBONSTATE aligned whenever `isShowRibbon` changes (settings UI,
 * simple-UI session override, RIBBON / RIBBONCLOSE).
 *
 * Safe to call more than once; attaches one listener per settings singleton
 * and syncs immediately. Rebinds automatically when the singleton is replaced
 * (e.g. in unit tests).
 */
export function acapInstallRibbonStateSync(): void {
  const settings = AcApSettingManager.instance
  if (ribbonStateSyncSettings === settings) {
    acapSyncRibbonStateFromSettings()
    return
  }
  ribbonStateSyncSettings = settings

  const onSettingsModified = (args: AcApSettingManagerEventArgs) => {
    if (args.key === 'isShowRibbon') {
      acapSyncRibbonStateFromSettings()
    }
  }
  settings.events.modified.addEventListener(onSettingsModified)
  acapSyncRibbonStateFromSettings()
}

/**
 * Command that opens the ribbon window (`RIBBON`).
 *
 * @see https://help.autodesk.com/view/ACD/2024/ENU/?guid=GUID-A9EE8263-2DCD-4EC5-9CEB-DCB66EEFBE2E
 */
export class AcApRibbonCmd extends AcEdCommand {
  constructor() {
    super()
    this.mode = AcEdOpenMode.Review
  }

  async execute() {
    acapSetRibbonVisible(true)
  }
}

/**
 * Command that closes the ribbon window (`RIBBONCLOSE`).
 *
 * @see https://help.autodesk.com/view/ACD/2024/ENU/?guid=GUID-EC71B17B-1C58-4060-9EAA-528B93851022
 */
export class AcApRibbonCloseCmd extends AcEdCommand {
  constructor() {
    super()
    this.mode = AcEdOpenMode.Review
  }

  async execute() {
    acapSetRibbonVisible(false)
  }
}
