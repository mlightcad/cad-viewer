import { AcApSettingManager } from '../app/AcApSettingManager.js'
import { AcEdCommand, AcEdOpenMode } from '../editor/index.js'

/**
 * Shows or hides the desktop command line via {@link AcApSettingManager.isShowCommandLine}.
 *
 * @param visible - `true` to show the command line, `false` to hide it
 */
export function acapSetCommandLineVisible(visible: boolean): void {
  AcApSettingManager.instance.isShowCommandLine = visible
}

/**
 * Toggles desktop command-line visibility (AutoCAD Ctrl+9).
 *
 * @returns The new visibility after the toggle
 */
export function acapToggleCommandLineVisible(): boolean {
  const next = !AcApSettingManager.instance.isShowCommandLine
  acapSetCommandLineVisible(next)
  return next
}

/**
 * Command that displays the Command Line window (`COMMANDLINE`).
 *
 * @see https://help.autodesk.com/view/ACD/2024/ENU/?guid=GUID-E2D3C5EC-19AF-4694-84B4-2A36EF6A2E3D
 */
export class AcApCommandLineCmd extends AcEdCommand {
  constructor() {
    super()
    this.mode = AcEdOpenMode.Review
  }

  async execute() {
    acapSetCommandLineVisible(true)
  }
}

/**
 * Command that hides the Command Line window (`COMMANDLINEHIDE`).
 *
 * @see https://help.autodesk.com/view/ACD/2024/ENU/?guid=GUID-7F755A31-02FF-4BCE-B073-CAD39A9B669E
 */
export class AcApCommandLineHideCmd extends AcEdCommand {
  constructor() {
    super()
    this.mode = AcEdOpenMode.Review
  }

  async execute() {
    acapSetCommandLineVisible(false)
  }
}
