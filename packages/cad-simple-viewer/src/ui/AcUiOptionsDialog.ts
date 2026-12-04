/**
 * AutoCAD-like Options dialog (Display, Selection, and Mouse tabs).
 *
 * Binds to registry system variables: COLORTHEME, LAYOUTTAB, CURSORSIZE,
 * PICKBOX, GRIPSIZE, SELECTIONEFFECTCOLOR, GRIPOBJLIMIT, plus the app-level
 * `navigationQuality` and `mouseBindings` settings.
 *
 * @module AcUiOptionsDialog
 * @packageDocumentation
 */

import {
  ACDB_CURSORSIZE_DEFAULT,
  ACDB_CURSORSIZE_MAX,
  ACDB_CURSORSIZE_MIN,
  ACDB_GRIPOBJLIMIT_MAX,
  ACDB_GRIPOBJLIMIT_MIN,
  ACDB_GRIPSIZE_DEFAULT,
  ACDB_GRIPSIZE_MAX,
  ACDB_GRIPSIZE_MIN,
  ACDB_PICKBOX_DEFAULT,
  ACDB_PICKBOX_MAX,
  ACDB_PICKBOX_MIN,
  AcDbDatabase,
  AcDbSystemVariables,
  AcDbSysVarManager
} from '@mlightcad/data-model'
import { BUILTIN_HIGHLIGHT_SELECT_COLOR } from '@mlightcad/three-renderer'

import {
  type AcApMouseBindings,
  acapResolveMouseBindings
} from '../app/AcApMouseBindings.js'
import {
  type AcApNavigationQuality,
  AcApSettingManager
} from '../app/AcApSettingManager.js'
import { resolveSelectionEffectColor } from '../editor/global/AcEdSelectionEffectColor.js'
import { isLightColorTheme } from '../editor/global/AcEdUiColor.js'
import { AcApI18n } from '../i18n/AcApI18n.js'
import { AcUiAciColorDialog } from './AcUiAciColorDialog.js'
import { AcUiDialog } from './AcUiDialog.js'
import {
  acuiEnsureFormStyles,
  acuiFormButton,
  acuiFormNumber,
  acuiFormSection,
  acuiFormSelect,
  acuiFormSlider,
  acuiFormSplit,
  acuiFormStack,
  acuiFormToggle
} from './acuiFormControls.js'
import { AcUiMouseBindingsPanel } from './AcUiMouseBindingsPanel.js'
import { AcUiTabs } from './AcUiTabs.js'

const STYLE_ID = 'ml-ui-options-dialog-styles'

const DIALOG_CSS = `
.ml-ui-dialog.ml-ui-options-dialog {
  width: min(680px, calc(100vw - 32px));
  max-width: none;
}
.ml-ui-options-dialog .ml-ui-options-size-preview {
  box-sizing: border-box;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--ml-ui-border, #dcdfe6);
  border-radius: 2px;
  background: var(--ml-ui-bg-muted, rgba(127, 127, 127, 0.08));
  flex: 0 0 auto;
}
.ml-ui-options-dialog .ml-ui-options-size-preview-box {
  box-sizing: border-box;
  border: 1px solid var(--ml-ui-text, #303133);
  background: transparent;
}
.ml-ui-options-dialog .ml-ui-options-size-preview-box--grip {
  background: var(--ml-ui-accent, #0b84ff);
  border-color: var(--ml-ui-accent, #0b84ff);
}
.ml-ui-options-dialog .ml-ui-options-color-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.ml-ui-options-dialog .ml-ui-options-color-label {
  font-size: 12px;
  font-weight: 600;
  line-height: 1.4;
}
.ml-ui-options-dialog .ml-ui-options-color-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.ml-ui-options-dialog .ml-ui-options-swatch {
  width: 36px;
  height: 24px;
  border: 1px solid var(--ml-ui-border, #dcdfe6);
  border-radius: 4px;
  cursor: pointer;
  padding: 0;
}
.ml-ui-options-dialog .ml-ui-options-color-name {
  font-size: 12px;
  color: var(--ml-ui-text-muted, #606266);
  min-width: 64px;
}
`

type ThemeValue = 'dark' | 'light'

interface OptionsDraft {
  colorTheme: ThemeValue
  layoutTab: boolean
  cursorSize: number
  navigationQuality: AcApNavigationQuality
  pickbox: number
  gripSize: number
  selectionEffectColor: number
  gripObjLimit: number
}

function t(key: string): string {
  return AcApI18n.t(`main.optionsDlg.${key}`)
}

function buttonLabel(key: 'ok' | 'cancel' | 'apply' | 'close'): string {
  return AcApI18n.t(`main.optionsDlg.${key}`)
}

function readNumber(
  database: AcDbDatabase,
  name: string,
  fallback: number
): number {
  const raw = AcDbSysVarManager.instance().getVar(name, database)
  const value = typeof raw === 'number' ? raw : Number(raw)
  return Number.isFinite(value) ? value : fallback
}

function readDraft(database: AcDbDatabase): OptionsDraft {
  const themeRaw = AcDbSysVarManager.instance().getVar(
    AcDbSystemVariables.COLORTHEME,
    database
  )
  return {
    colorTheme: isLightColorTheme(themeRaw) ? 'light' : 'dark',
    layoutTab: readNumber(database, AcDbSystemVariables.LAYOUTTAB, 1) !== 0,
    cursorSize: readNumber(
      database,
      AcDbSystemVariables.CURSORSIZE,
      ACDB_CURSORSIZE_DEFAULT
    ),
    navigationQuality: AcApSettingManager.instance.get('navigationQuality'),
    pickbox: readNumber(
      database,
      AcDbSystemVariables.PICKBOX,
      ACDB_PICKBOX_DEFAULT
    ),
    gripSize: readNumber(
      database,
      AcDbSystemVariables.GRIPSIZE,
      ACDB_GRIPSIZE_DEFAULT
    ),
    selectionEffectColor: readNumber(
      database,
      AcDbSystemVariables.SELECTIONEFFECTCOLOR,
      0
    ),
    gripObjLimit: readNumber(database, AcDbSystemVariables.GRIPOBJLIMIT, 100)
  }
}

function rgbToCss(rgb: number): string {
  const r = (rgb >> 16) & 0xff
  const g = (rgb >> 8) & 0xff
  const b = rgb & 0xff
  return `rgb(${r}, ${g}, ${b})`
}

/**
 * Modal Options dialog with Display and Selection tabs.
 */
export class AcUiOptionsDialog extends AcUiDialog {
  private static openInstance: AcUiOptionsDialog | null = null

  private readonly dialogHost: HTMLElement
  private readonly database: AcDbDatabase
  private draft: OptionsDraft
  private appliedSnapshot: OptionsDraft
  private appliedMouseBindings: AcApMouseBindings

  private readonly tabs: AcUiTabs
  private readonly mousePanel: AcUiMouseBindingsPanel

  private readonly pickboxPreviewBox: HTMLDivElement
  private readonly gripPreviewBox: HTMLDivElement
  private readonly selectionSwatch: HTMLButtonElement
  private readonly selectionColorName: HTMLSpanElement

  private constructor(host: HTMLElement, database: AcDbDatabase) {
    super({
      host,
      title: t('title'),
      closeLabel: buttonLabel('close'),
      dialogClassName: 'ml-ui-options-dialog',
      layoutWidth: false
    })

    this.dialogHost = host
    this.database = database
    AcUiOptionsDialog.ensureOptionsDialogStyles()
    acuiEnsureFormStyles()

    this.draft = readDraft(database)
    this.appliedSnapshot = { ...this.draft }
    this.appliedMouseBindings = acapResolveMouseBindings(
      AcApSettingManager.instance.get('mouseBindings')
    )

    this.pickboxPreviewBox = document.createElement('div')
    this.pickboxPreviewBox.className = 'ml-ui-options-size-preview-box'
    this.gripPreviewBox = document.createElement('div')
    this.gripPreviewBox.className =
      'ml-ui-options-size-preview-box ml-ui-options-size-preview-box--grip'

    this.selectionSwatch = document.createElement('button')
    this.selectionSwatch.type = 'button'
    this.selectionSwatch.className = 'ml-ui-options-swatch'
    this.selectionSwatch.addEventListener('click', () => {
      void this.pickSelectionColor()
    })

    this.selectionColorName = document.createElement('span')
    this.selectionColorName.className = 'ml-ui-options-color-name'

    this.mousePanel = new AcUiMouseBindingsPanel({
      value: this.appliedMouseBindings,
      showReset: true,
      layout: 'split'
    })

    this.tabs = new AcUiTabs({
      tabs: [
        {
          id: 'display',
          label: t('tabDisplay'),
          panel: this.buildDisplay()
        },
        {
          id: 'selection',
          label: t('tabSelection'),
          panel: this.buildSelection()
        },
        {
          id: 'mouse',
          label: AcApI18n.t('main.mouseBindings.title'),
          panel: this.mousePanel.root
        }
      ],
      initialId: 'display'
    })
    this.bodyEl.append(this.tabs.root)

    const okBtn = acuiFormButton(buttonLabel('ok'), 'primary', () => {
      if (this.applyDraft()) this.close()
    })
    this.footerEl.append(
      okBtn,
      acuiFormButton(buttonLabel('cancel'), 'secondary', () => this.close()),
      acuiFormButton(buttonLabel('apply'), 'secondary', () => {
        this.applyDraft()
      })
    )

    this.refreshSelectionColorUi()
    this.refreshSizePreviews()
    this.focusAfterOpen(okBtn)
  }

  /**
   * Opens the Options dialog for the given drawing database.
   *
   * @param host - Element that receives the backdrop
   * @param database - Active drawing whose registry sysvars are edited
   */
  static async open(host: HTMLElement, database: AcDbDatabase): Promise<void> {
    AcUiOptionsDialog.openInstance?.close()
    const dialog = new AcUiOptionsDialog(host, database)
    AcUiOptionsDialog.openInstance = dialog
    await dialog.show()
  }

  override close(): void {
    if (AcUiOptionsDialog.openInstance === this) {
      AcUiOptionsDialog.openInstance = null
    }
    super.close()
  }

  private buildDisplay(): HTMLElement {
    const windowSection = acuiFormSection(t('windowElements'))
    const theme = acuiFormSelect<ThemeValue>({
      label: t('colorTheme'),
      value: this.draft.colorTheme,
      options: [
        { value: 'dark', label: t('themeDark') },
        { value: 'light', label: t('themeLight') }
      ],
      onChange: value => {
        this.draft.colorTheme = value
      }
    })
    windowSection.body.append(theme.root)

    const layoutSection = acuiFormSection(t('layoutElements'))
    const layoutTabs = acuiFormToggle({
      label: t('displayLayoutTabs'),
      checked: this.draft.layoutTab,
      yes: t('on'),
      no: t('off'),
      onChange: checked => {
        this.draft.layoutTab = checked
      }
    })
    layoutSection.body.append(layoutTabs.root)

    const crosshairSection = acuiFormSection(t('crosshairSize'))
    const crosshair = acuiFormSlider({
      label: t('crosshairSize'),
      value: this.draft.cursorSize,
      min: ACDB_CURSORSIZE_MIN,
      max: ACDB_CURSORSIZE_MAX,
      onChange: value => {
        this.draft.cursorSize = value
      }
    })
    crosshairSection.body.append(crosshair.root)

    const navigationSection = acuiFormSection(t('navigationPerformance'))
    const navigationQuality = acuiFormSelect<AcApNavigationQuality>({
      label: t('navigationQuality'),
      value: this.draft.navigationQuality,
      options: [
        {
          value: 'performance',
          label: t('navigationQualityPerformance')
        },
        {
          value: 'balanced',
          label: t('navigationQualityBalanced')
        },
        {
          value: 'quality',
          label: t('navigationQualityQuality')
        }
      ],
      onChange: value => {
        this.draft.navigationQuality = value
      }
    })
    navigationSection.body.append(navigationQuality.root)

    return acuiFormStack(
      windowSection.root,
      layoutSection.root,
      crosshairSection.root,
      navigationSection.root
    )
  }

  private buildSelection(): HTMLElement {
    const pickboxPreview = document.createElement('div')
    pickboxPreview.className = 'ml-ui-options-size-preview'
    pickboxPreview.append(this.pickboxPreviewBox)

    const pickboxSection = acuiFormSection(t('pickboxSize'))
    const pickbox = acuiFormSlider({
      label: t('pickboxSize'),
      value: this.draft.pickbox,
      min: ACDB_PICKBOX_MIN,
      max: ACDB_PICKBOX_MAX,
      leading: pickboxPreview,
      onChange: value => {
        this.draft.pickbox = value
        this.refreshSizePreviews()
      }
    })
    pickboxSection.body.append(pickbox.root)

    const gripPreview = document.createElement('div')
    gripPreview.className = 'ml-ui-options-size-preview'
    gripPreview.append(this.gripPreviewBox)

    const gripSection = acuiFormSection(t('gripSize'))
    const gripSize = acuiFormSlider({
      label: t('gripSize'),
      value: this.draft.gripSize,
      min: ACDB_GRIPSIZE_MIN,
      max: ACDB_GRIPSIZE_MAX,
      leading: gripPreview,
      onChange: value => {
        this.draft.gripSize = value
        this.refreshSizePreviews()
      }
    })
    gripSection.body.append(gripSize.root)

    const selectionModes = acuiFormSection(t('selectionModes'))
    const colorRow = document.createElement('div')
    colorRow.className = 'ml-ui-options-color-row'
    const colorLabel = document.createElement('span')
    colorLabel.className = 'ml-ui-options-color-label'
    colorLabel.textContent = t('selectionEffectColor')
    const colorActions = document.createElement('div')
    colorActions.className = 'ml-ui-options-color-actions'
    const defaultBtn = acuiFormButton(t('colorDefault'), 'secondary', () => {
      this.draft.selectionEffectColor = 0
      this.refreshSelectionColorUi()
    })
    colorActions.append(
      this.selectionSwatch,
      this.selectionColorName,
      defaultBtn
    )
    colorRow.append(colorLabel, colorActions)
    selectionModes.body.append(colorRow)

    const gripsSection = acuiFormSection(t('grips'))
    const gripLimit = acuiFormNumber({
      label: t('gripObjLimit'),
      value: this.draft.gripObjLimit,
      min: ACDB_GRIPOBJLIMIT_MIN,
      max: ACDB_GRIPOBJLIMIT_MAX,
      onChange: value => {
        this.draft.gripObjLimit = value
      }
    })
    gripsSection.body.append(gripLimit.root)

    return acuiFormStack(
      acuiFormSplit(pickboxSection.root, gripSection.root),
      selectionModes.root,
      gripsSection.root
    )
  }

  private refreshSizePreviews() {
    // Preview box is 28×28; scale PICKBOX (0–50) so the full range is visible.
    const pickboxPx =
      this.draft.pickbox <= 0
        ? 0
        : Math.max(1, Math.round((this.draft.pickbox / ACDB_PICKBOX_MAX) * 24))
    this.pickboxPreviewBox.style.width = `${pickboxPx}px`
    this.pickboxPreviewBox.style.height = `${pickboxPx}px`

    // GRIPSIZE is usually small; show 1:1 until the preview box fills.
    const gripPx = Math.max(
      ACDB_GRIPSIZE_MIN,
      Math.min(24, this.draft.gripSize)
    )
    this.gripPreviewBox.style.width = `${gripPx}px`
    this.gripPreviewBox.style.height = `${gripPx}px`
  }

  private refreshSelectionColorUi() {
    const index = this.draft.selectionEffectColor
    const rgb = resolveSelectionEffectColor(index)
    this.selectionSwatch.style.background = rgbToCss(
      index === 0 ? BUILTIN_HIGHLIGHT_SELECT_COLOR : rgb
    )
    this.selectionColorName.textContent =
      index === 0 ? t('colorDefault') : String(index)
  }

  private async pickSelectionColor() {
    const initial =
      this.draft.selectionEffectColor > 0
        ? this.draft.selectionEffectColor
        : null
    const result = await AcUiAciColorDialog.open({
      host: this.dialogHost,
      initialIndex: initial,
      labels: {
        title: AcApI18n.t('main.colorPicker.title'),
        close: AcApI18n.t('main.colorPicker.close'),
        ok: AcApI18n.t('main.colorPicker.ok'),
        cancel: AcApI18n.t('main.colorPicker.cancel'),
        index: AcApI18n.t('main.colorPicker.index'),
        rgb: AcApI18n.t('main.colorPicker.rgb'),
        input: AcApI18n.t('main.colorPicker.input'),
        inputPlaceholder: AcApI18n.t('main.colorPicker.inputPlaceholder')
      }
    })
    if (result == null) return
    this.draft.selectionEffectColor = result
    this.refreshSelectionColorUi()
  }

  private applyDraft(): boolean {
    const conflict = this.mousePanel.findConflict()
    if (conflict) {
      this.mousePanel.showConflict(conflict)
      this.tabs.select('mouse')
      return false
    }

    const manager = AcDbSysVarManager.instance()
    const db = this.database
    const next = this.draft

    if (next.colorTheme !== this.appliedSnapshot.colorTheme) {
      manager.setVar(
        AcDbSystemVariables.COLORTHEME,
        next.colorTheme === 'light' ? 1 : 0,
        db
      )
    }
    if (next.layoutTab !== this.appliedSnapshot.layoutTab) {
      manager.setVar(AcDbSystemVariables.LAYOUTTAB, next.layoutTab ? 1 : 0, db)
    }
    if (next.cursorSize !== this.appliedSnapshot.cursorSize) {
      manager.setVar(AcDbSystemVariables.CURSORSIZE, next.cursorSize, db)
    }
    if (next.navigationQuality !== this.appliedSnapshot.navigationQuality) {
      AcApSettingManager.instance.set(
        'navigationQuality',
        next.navigationQuality
      )
    }
    if (next.pickbox !== this.appliedSnapshot.pickbox) {
      manager.setVar(AcDbSystemVariables.PICKBOX, next.pickbox, db)
    }
    if (next.gripSize !== this.appliedSnapshot.gripSize) {
      manager.setVar(AcDbSystemVariables.GRIPSIZE, next.gripSize, db)
    }
    if (
      next.selectionEffectColor !== this.appliedSnapshot.selectionEffectColor
    ) {
      manager.setVar(
        AcDbSystemVariables.SELECTIONEFFECTCOLOR,
        next.selectionEffectColor,
        db
      )
    }
    if (next.gripObjLimit !== this.appliedSnapshot.gripObjLimit) {
      manager.setVar(AcDbSystemVariables.GRIPOBJLIMIT, next.gripObjLimit, db)
    }

    const mouseBindings = this.mousePanel.value
    if (
      JSON.stringify(mouseBindings) !==
      JSON.stringify(this.appliedMouseBindings)
    ) {
      AcApSettingManager.instance.set('mouseBindings', mouseBindings)
    }

    this.appliedSnapshot = { ...next }
    this.appliedMouseBindings = mouseBindings
    return true
  }

  private static ensureOptionsDialogStyles() {
    if (document.getElementById(STYLE_ID)) return
    const style = document.createElement('style')
    style.id = STYLE_ID
    style.textContent = DIALOG_CSS
    document.head.appendChild(style)
  }
}
