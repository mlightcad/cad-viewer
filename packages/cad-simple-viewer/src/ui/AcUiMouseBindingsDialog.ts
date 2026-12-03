import {
  acapDefaultMouseBindings,
  acapFindMouseBindingConflict,
  type AcApMouseBindingAction,
  type AcApMouseBindingMode,
  type AcApMouseBindings,
  type AcApMouseButton,
  acapResolveMouseBindings
} from '../app/AcApMouseBindings.js'
import { AcApSettingManager } from '../app/AcApSettingManager.js'
import { AcApI18n } from '../i18n/AcApI18n.js'
import { AcUiDialog } from './AcUiDialog.js'

const BUTTONS: AcApMouseButton[] = ['left', 'middle', 'right']
const STYLE_ID = 'ml-ui-mouse-bindings-styles'

/**
 * Framework-free settings dialog for 2D and 3D mouse-button assignments.
 */
export class AcUiMouseBindingsDialog extends AcUiDialog {
  private static openInstance: AcUiMouseBindingsDialog | null = null
  private draft: AcApMouseBindings
  private readonly content: HTMLDivElement
  private readonly error: HTMLDivElement
  private confirmed = false

  private constructor(host: HTMLElement) {
    super({
      host,
      title: AcApI18n.t('main.mouseBindings.title'),
      closeLabel: AcApI18n.t('main.mouseBindings.close'),
      dialogClassName: 'ml-ui-mouse-bindings'
    })
    AcUiMouseBindingsDialog.ensureMouseBindingsStyles()
    this.draft = acapResolveMouseBindings(
      AcApSettingManager.instance.get('mouseBindings')
    )
    this.content = document.createElement('div')
    this.error = document.createElement('div')
    this.error.className = 'ml-ui-mouse-bindings-error'
    this.error.setAttribute('role', 'alert')

    const hint = document.createElement('p')
    hint.className = 'ml-ui-mouse-bindings-hint'
    hint.textContent = AcApI18n.t('main.mouseBindings.hint')
    this.bodyEl.append(hint, this.content, this.error)

    const reset = this.createButton('reset', true)
    reset.addEventListener('click', () => {
      this.draft = acapDefaultMouseBindings()
      this.error.textContent = ''
      this.renderBindings()
    })
    const cancel = this.createButton('cancel', true)
    cancel.addEventListener('click', () => this.close())
    const save = this.createButton('save')
    save.addEventListener('click', () => this.save())
    this.footerEl.append(reset, cancel, save)
    this.renderBindings()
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

  private modeLabel(mode: AcApMouseBindingMode): string {
    return AcApI18n.t(
      mode === '2d' ? 'main.mouseBindings.mode2d' : 'main.mouseBindings.mode3d'
    )
  }

  private actionLabel(action: AcApMouseBindingAction): string {
    return AcApI18n.t(`main.mouseBindings.${action}`)
  }

  private renderBindings(): void {
    this.content.replaceChildren()
    for (const mode of ['2d', '3d'] as const) {
      const section = document.createElement('fieldset')
      section.className = 'ml-ui-mouse-bindings-section'
      const title = document.createElement('legend')
      title.textContent = this.modeLabel(mode)
      section.appendChild(title)
      const actions: AcApMouseBindingAction[] =
        mode === '3d'
          ? ['select', 'pan', 'orbit', 'confirm']
          : ['select', 'pan', 'confirm']
      for (const action of actions) {
        const button =
          action === 'orbit' ? this.draft['3d'].orbit : this.draft[mode][action]
        section.appendChild(this.createBindingRow(mode, action, button))
      }
      this.content.appendChild(section)
    }
  }

  private createBindingRow(
    mode: AcApMouseBindingMode,
    action: AcApMouseBindingAction,
    assignedButton: AcApMouseButton
  ): HTMLElement {
    const row = document.createElement('div')
    row.className = 'ml-ui-mouse-bindings-row'
    row.dataset.mode = mode
    row.dataset.action = action
    const name = document.createElement('span')
    name.className = 'ml-ui-mouse-bindings-action'
    name.textContent = this.actionLabel(action)

    const button = document.createElement('select')
    button.setAttribute(
      'aria-label',
      `${this.modeLabel(mode)} — ${this.actionLabel(action)} — ${AcApI18n.t('main.mouseBindings.button')}`
    )
    for (const value of BUTTONS) {
      const option = document.createElement('option')
      option.value = value
      option.textContent = AcApI18n.t(`main.mouseBindings.${value}`)
      option.selected = value === assignedButton
      button.appendChild(option)
    }
    button.addEventListener('change', () => {
      const value = BUTTONS.find(item => item === button.value)
      if (value) {
        if (action === 'orbit') {
          this.draft['3d'].orbit = value
        } else {
          this.draft[mode][action] = value
        }
      }
      this.error.textContent = ''
    })
    row.append(name, button)
    return row
  }

  private save(): void {
    const conflict = acapFindMouseBindingConflict(this.draft)
    if (conflict) {
      this.error.textContent = `${AcApI18n.t('main.mouseBindings.conflict')} ${this.modeLabel(conflict.mode)} — ${this.actionLabel(conflict.first)} / ${this.actionLabel(conflict.second)}`
      return
    }
    AcApSettingManager.instance.set('mouseBindings', this.draft)
    this.confirmed = true
    this.close()
  }

  private static ensureMouseBindingsStyles(): void {
    if (document.getElementById(STYLE_ID)) return
    const style = document.createElement('style')
    style.id = STYLE_ID
    style.textContent = `
.ml-ui-mouse-bindings .ml-ui-mouse-bindings-hint {
  margin: 0 0 12px;
  color: var(--ml-ui-text-muted, #606266);
}
.ml-ui-mouse-bindings-section {
  border: 1px solid var(--ml-ui-border, #dcdfe6);
  border-radius: 4px;
  margin: 0 0 12px;
  padding: 8px;
}
.ml-ui-mouse-bindings-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 5px 0;
}
.ml-ui-mouse-bindings-action {
  min-width: 115px;
  flex: 1;
}
.ml-ui-mouse-bindings-row select {
  min-width: 100px;
  padding: 4px;
  color: var(--ml-ui-text, #303133);
  background: var(--ml-ui-bg, #fff);
  border: 1px solid var(--ml-ui-border, #dcdfe6);
}
.ml-ui-mouse-bindings-error {
  color: var(--ml-ui-danger, #c23a3a);
}
.ml-ui-mouse-bindings .ml-ui-dialog-footer {
  flex-wrap: wrap;
}
`.trim()
    document.head.appendChild(style)
  }
}
