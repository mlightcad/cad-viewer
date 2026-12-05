import {
  acapDefaultMouseBindings,
  acapFindMouseBindingConflict,
  type AcApMouseBindingAction,
  type AcApMouseBindingConflict,
  type AcApMouseBindingMode,
  type AcApMouseBindings,
  type AcApMouseButton
} from '../app/AcApMouseBindings.js'
import { AcApI18n } from '../i18n/AcApI18n.js'
import { acuiFormButton } from './acuiFormControls.js'

const BUTTONS: AcApMouseButton[] = ['left', 'middle', 'right']
const STYLE_ID = 'ml-ui-mouse-bindings-styles'

/** Options for {@link AcUiMouseBindingsPanel}. */
export interface AcUiMouseBindingsPanelOptions {
  /** Initial 2D / 3D bindings. Cloned before editing. */
  value: AcApMouseBindings
  /** Show the "restore built-in defaults" button below the fields. */
  showReset?: boolean
  /** Include 3D assignments. Defaults to `true`; 2D-only hosts may omit them. */
  show3D?: boolean
  /** Override the explanatory hint for hosts with limited actions. */
  hint?: string
  /**
   * `split` places the 2D and 3D sections side by side (stacked again on
   * narrow screens). Defaults to `stacked`.
   */
  layout?: 'stacked' | 'split'
}

function t(key: string): string {
  return AcApI18n.t(`main.mouseBindings.${key}`)
}

function cloneBindings(value: AcApMouseBindings): AcApMouseBindings {
  return {
    '2d': { ...value['2d'] },
    '3d': { ...value['3d'] }
  }
}

/**
 * Editable 2D / 3D mouse-binding fields shown in the Options dialog. The
 * caller owns saving and conflict messaging.
 */
export class AcUiMouseBindingsPanel {
  /** Root element containing the hint, fields, and error line. */
  readonly root: HTMLDivElement

  private readonly content: HTMLDivElement
  private readonly error: HTMLDivElement
  private draft: AcApMouseBindings
  private readonly show3D: boolean

  /**
   * @param options - Initial bindings and whether to show the reset button.
   */
  constructor(options: AcUiMouseBindingsPanelOptions) {
    AcUiMouseBindingsPanel.ensureStyles()
    this.draft = cloneBindings(options.value)
    this.show3D = options.show3D !== false

    this.root = document.createElement('div')
    this.root.className = 'ml-ui-mouse-bindings'

    const hint = document.createElement('p')
    hint.className = 'ml-ui-mouse-bindings-hint'
    hint.textContent = options.hint ?? t('hint')

    this.content = document.createElement('div')
    this.content.className =
      options.layout === 'split'
        ? 'ml-ui-mouse-bindings-content ml-ui-mouse-bindings-content--split'
        : 'ml-ui-mouse-bindings-content'
    this.error = document.createElement('div')
    this.error.className = 'ml-ui-mouse-bindings-error'
    this.error.setAttribute('role', 'alert')
    this.root.append(hint, this.content, this.error)

    if (options.showReset) {
      this.root.append(
        acuiFormButton(t('reset'), 'secondary', () => {
          this.setValue(acapDefaultMouseBindings())
        })
      )
    }
    this.render()
  }

  /** Edited bindings. Returns a copy so callers cannot mutate the draft. */
  get value(): AcApMouseBindings {
    return cloneBindings(this.draft)
  }

  /** Replaces the edited bindings and clears the error line. */
  setValue(value: AcApMouseBindings): void {
    this.draft = cloneBindings(value)
    this.clearError()
    this.render()
  }

  /** First conflicting assignment in the draft, if any. */
  findConflict(): AcApMouseBindingConflict | undefined {
    return acapFindMouseBindingConflict(this.draft)
  }

  /** Shows the localized conflict message. */
  showConflict(conflict: AcApMouseBindingConflict): void {
    this.error.textContent = `${t('conflict')} ${this.modeLabel(conflict.mode)} — ${this.actionLabel(conflict.first)} / ${this.actionLabel(conflict.second)}`
  }

  /** Shows a host-provided error message. */
  showError(message: string): void {
    this.error.textContent = message
  }

  /** Clears the error line. */
  clearError(): void {
    this.error.textContent = ''
  }

  private modeLabel(mode: AcApMouseBindingMode): string {
    return t(mode === '2d' ? 'mode2d' : 'mode3d')
  }

  private actionLabel(action: AcApMouseBindingAction): string {
    return t(action)
  }

  private render(): void {
    this.content.replaceChildren()
    for (const mode of ['2d', '3d'] as const) {
      if (mode === '3d' && !this.show3D) continue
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
      `${this.modeLabel(mode)} — ${this.actionLabel(action)} — ${t('button')}`
    )
    for (const value of BUTTONS) {
      const option = document.createElement('option')
      option.value = value
      option.textContent = t(value)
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
      this.clearError()
    })
    row.append(name, button)
    return row
  }

  private static ensureStyles(): void {
    if (document.getElementById(STYLE_ID)) return
    const style = document.createElement('style')
    style.id = STYLE_ID
    style.textContent = `
.ml-ui-mouse-bindings-hint {
  margin: 0 0 12px;
  font-size: 11px;
  line-height: 1.35;
  color: var(--ml-ui-text-muted, #606266);
}
.ml-ui-mouse-bindings-section {
  border: 1px solid var(--ml-ui-border, #dcdfe6);
  border-radius: 4px;
  margin: 0 0 12px;
  padding: 8px 10px 10px;
}
.ml-ui-mouse-bindings-section > legend {
  padding: 0 4px;
  font-size: 12px;
  font-weight: 600;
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
  font-size: 12px;
}
.ml-ui-mouse-bindings-row select {
  box-sizing: border-box;
  height: 28px;
  min-width: 120px;
  padding: 0 8px;
  color: var(--ml-ui-text, #303133);
  background: var(--ml-ui-bg, #fff);
  border: 1px solid var(--ml-ui-border, #dcdfe6);
  border-radius: 4px;
  font-size: 12px;
}
.ml-ui-mouse-bindings-content--split {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  align-items: start;
}
.ml-ui-mouse-bindings-content--split .ml-ui-mouse-bindings-section {
  margin-bottom: 0;
}
@media (max-width: 640px) {
  .ml-ui-mouse-bindings-content--split {
    grid-template-columns: 1fr;
  }
  .ml-ui-mouse-bindings-content--split .ml-ui-mouse-bindings-section {
    margin-bottom: 12px;
  }
}
.ml-ui-mouse-bindings-error {
  color: var(--ml-ui-danger, #c23a3a);
  font-size: 12px;
}
`.trim()
    document.head.appendChild(style)
  }
}
