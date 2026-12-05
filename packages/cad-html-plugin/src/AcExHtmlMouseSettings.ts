import type { AcExHtmlI18n } from '@mlightcad/cad-html-core'
import { log } from '@mlightcad/data-model'

import {
  acapDefaultMouseBindings,
  AcApI18n,
  type AcApMouseBindings,
  acapResolveMouseBindings,
  AcUiDialog,
  AcUiMouseBindingsPanel
} from './AcExHtmlSimpleViewerUi.js'

const STORAGE_KEY = 'mlcad-html-mouse-bindings'

/** Loads independently stored HTML viewer bindings, reporting invalid storage. */
export function acexHtmlReadMouseBindings(
  onError: (error: unknown) => void
): AcApMouseBindings {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored == null
      ? acapDefaultMouseBindings()
      : acapResolveMouseBindings(JSON.parse(stored))
  } catch (error) {
    onError(error)
    return acapDefaultMouseBindings()
  }
}

/** Shared mouse-bindings panel with HTML-specific persistence and limitations. */
export class AcExHtmlMouseSettings extends AcUiDialog {
  private static current: AcExHtmlMouseSettings | null = null
  private readonly panel: AcUiMouseBindingsPanel

  private constructor(
    host: HTMLElement,
    private readonly i18n: AcExHtmlI18n,
    bindings: AcApMouseBindings,
    private readonly apply: (bindings: AcApMouseBindings) => void,
    enable3DNavigation: boolean
  ) {
    super({
      host,
      title: AcApI18n.t('main.mouseBindings.title'),
      closeLabel: AcApI18n.t('main.mouseBindings.close'),
      dialogClassName: 'ml-ui-mouse-bindings'
    })
    this.panel = new AcUiMouseBindingsPanel({
      value: bindings,
      show3D: enable3DNavigation,
      hint: i18n.t(
        enable3DNavigation ? 'mouseBindings.hint' : 'mouseBindings.hint2D'
      )
    })
    this.bodyEl.append(this.panel.root)

    const button = (key: string, action: () => void, secondary = false) => {
      const el = document.createElement('button')
      el.type = 'button'
      el.className = secondary
        ? 'ml-ui-dialog-btn ml-ui-dialog-btn-secondary'
        : 'ml-ui-dialog-btn'
      el.textContent = AcApI18n.t(`main.mouseBindings.${key}`)
      el.addEventListener('click', action)
      return el
    }
    const reset = button(
      'reset',
      () => this.panel.setValue(acapDefaultMouseBindings()),
      true
    )
    const cancel = button('cancel', () => this.close(), true)
    const save = button('save', () => this.save())
    this.footerEl.append(reset, cancel, save)
    this.focusAfterOpen(save)
  }

  /** Opens the dialog, replacing any existing HTML mouse settings dialog. */
  static open(
    host: HTMLElement,
    i18n: AcExHtmlI18n,
    bindings: AcApMouseBindings,
    apply: (bindings: AcApMouseBindings) => void,
    enable3DNavigation = false
  ): void {
    this.current?.close()
    const dialog = new AcExHtmlMouseSettings(
      host,
      i18n,
      bindings,
      apply,
      enable3DNavigation
    )
    this.current = dialog
    void dialog.show()
  }

  override close(): void {
    if (AcExHtmlMouseSettings.current === this) {
      AcExHtmlMouseSettings.current = null
    }
    super.close()
  }

  private save(): void {
    const conflict = this.panel.findConflict()
    if (conflict) {
      this.panel.showConflict(conflict)
      return
    }
    const value = this.panel.value
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
    } catch (error) {
      log.warn('Unable to save HTML viewer mouse bindings', error)
      this.panel.showError(this.i18n.t('mouseBindings.storageError'))
      return
    }
    this.apply(value)
    this.close()
  }
}
