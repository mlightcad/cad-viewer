import {
  acapDefaultMouseBindings,
  type AcApMouseBindings,
  acapResolveMouseBindings
} from '../app/AcApMouseBindings.js'
import { AcApSettingManager } from '../app/AcApSettingManager.js'
import { AcApI18n } from '../i18n/AcApI18n.js'
import { AcUiDialog } from './AcUiDialog.js'
import { AcUiMouseBindingsPanel } from './AcUiMouseBindingsPanel.js'

const STYLE_ID = 'ml-ui-mouse-bindings-dialog-styles'

/**
 * Framework-free settings dialog for 2D and 3D mouse-button assignments.
 */
export class AcUiMouseBindingsDialog extends AcUiDialog {
  private static openInstance: AcUiMouseBindingsDialog | null = null
  private readonly panel: AcUiMouseBindingsPanel
  private confirmed = false

  private constructor(host: HTMLElement) {
    super({
      host,
      title: AcApI18n.t('main.mouseBindings.title'),
      closeLabel: AcApI18n.t('main.mouseBindings.close'),
      dialogClassName: 'ml-ui-mouse-bindings'
    })
    AcUiMouseBindingsDialog.ensureDialogStyles()
    const draft: AcApMouseBindings = acapResolveMouseBindings(
      AcApSettingManager.instance.get('mouseBindings')
    )
    this.panel = new AcUiMouseBindingsPanel({ value: draft })
    this.bodyEl.append(this.panel.root)

    const reset = this.createButton('reset', true)
    reset.addEventListener('click', () => {
      this.panel.setValue(acapDefaultMouseBindings())
    })
    const cancel = this.createButton('cancel', true)
    cancel.addEventListener('click', () => this.close())
    const save = this.createButton('save')
    save.addEventListener('click', () => this.save())
    this.footerEl.append(reset, cancel, save)
    this.focusAfterOpen(save)
  }

  /**
   * Opens the dialog and persists the bindings only when saved.
   *
   * @param host - Element receiving the modal.
   * @returns Whether the user saved the bindings.
   */
  static async open(host: HTMLElement = document.body): Promise<boolean> {
    AcUiMouseBindingsDialog.openInstance?.close()
    const dialog = new AcUiMouseBindingsDialog(host)
    AcUiMouseBindingsDialog.openInstance = dialog
    await dialog.show()
    return dialog.confirmed
  }

  override close(): void {
    if (AcUiMouseBindingsDialog.openInstance === this) {
      AcUiMouseBindingsDialog.openInstance = null
    }
    super.close()
  }

  private createButton(key: string, secondary = false): HTMLButtonElement {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = secondary
      ? 'ml-ui-dialog-btn ml-ui-dialog-btn-secondary'
      : 'ml-ui-dialog-btn'
    button.textContent = AcApI18n.t(`main.mouseBindings.${key}`)
    return button
  }

  private save(): void {
    const conflict = this.panel.findConflict()
    if (conflict) {
      this.panel.showConflict(conflict)
      return
    }
    AcApSettingManager.instance.set('mouseBindings', this.panel.value)
    this.confirmed = true
    this.close()
  }

  private static ensureDialogStyles(): void {
    if (document.getElementById(STYLE_ID)) return
    const style = document.createElement('style')
    style.id = STYLE_ID
    style.textContent = `
.ml-ui-mouse-bindings .ml-ui-dialog-footer {
  flex-wrap: wrap;
}
`.trim()
    document.head.appendChild(style)
  }
}
