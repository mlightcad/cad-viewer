import { AcApSettingManager } from '../app/AcApSettingManager.js'
import { AcEdCommand, AcEdOpenMode } from '../editor/index.js'

/**
 * Shows or hides the floating shortcut toolbar via
 * {@link AcApSettingManager.isShowShortCutToolbar}.
 *
 * @param visible - `true` to show the shortcut toolbar, `false` to hide it
 */
export function acapSetShortCutToolbarVisible(visible: boolean): void {
  AcApSettingManager.instance.isShowShortCutToolbar = visible
}

/**
 * Toggles floating shortcut-toolbar visibility.
 *
 * @returns The new visibility after the toggle
 */
export function acapToggleShortCutToolbarVisible(): boolean {
  const next = !AcApSettingManager.instance.isShowShortCutToolbar
  acapSetShortCutToolbarVisible(next)
  return next
}

/**
 * Command that displays the shortcut toolbar (`SHORTCUTTOOLBAR`).
 */
export class AcApShortCutToolbarCmd extends AcEdCommand {
  constructor() {
    super()
    this.mode = AcEdOpenMode.Review
  }

  async execute() {
    acapSetShortCutToolbarVisible(true)
  }
}

/**
 * Command that hides the shortcut toolbar (`SHORTCUTTOOLBARHIDE`).
 */
export class AcApShortCutToolbarHideCmd extends AcEdCommand {
  constructor() {
    super()
    this.mode = AcEdOpenMode.Review
  }

  async execute() {
    acapSetShortCutToolbarVisible(false)
  }
}
