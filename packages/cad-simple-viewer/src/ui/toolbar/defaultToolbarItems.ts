import {
  acapBuildDataSourceMenu,
  acapIsSingleLocalOpen
} from '../../app/dataSource/acapBuildDataSourceMenu.js'
import { acapRunDataSourceMenuAction } from '../../app/dataSource/acapRunDataSourceMenuAction.js'
import { AcApDocManager, AcApSettingManager } from '../../app/index.js'
import { isMarkupVisible, isMeasurementVisible } from '../../command/index.js'
import { AcEdOpenMode, type AcEdUiTheme } from '../../editor/index.js'
import { AcApI18n, type AcApLocale } from '../../i18n/index.js'
import {
  acapToolbarItems,
  type AcApUiMenuItem,
  AcApUiRegistry,
  type AcApUiRibbonItem
} from '../AcApUiRegistry.js'
import { AcUiMouseBindingsDialog } from '../AcUiMouseBindingsDialog.js'
import {
  ICON_ANNOTATION,
  ICON_ANNOTATION_HIDE,
  ICON_ANNOTATION_SHOW,
  ICON_CLEAR_MARKUPS,
  ICON_CLEAR_MEASUREMENTS,
  ICON_EXPORT,
  ICON_FIND,
  ICON_LANGUAGE,
  ICON_LAYER,
  ICON_MARKUP_ARROW,
  ICON_MARKUP_CALLOUT,
  ICON_MARKUP_EXPORT,
  ICON_MARKUP_IMPORT,
  ICON_MARKUP_PANEL,
  ICON_MARKUP_STAMP,
  ICON_MARKUP_TEXT,
  ICON_MEASURE,
  ICON_MEASURE_ANGLE,
  ICON_MEASURE_ARC,
  ICON_MEASURE_AREA,
  ICON_MEASURE_CONTINUOUS,
  ICON_MEASURE_DISTANCE,
  ICON_MEASURE_POINT,
  ICON_MEASUREMENT_PANEL,
  ICON_OPEN,
  ICON_PAN,
  ICON_PLACEMENT_BOTTOM,
  ICON_PLACEMENT_LEFT,
  ICON_PLACEMENT_RIGHT,
  ICON_PLACEMENT_TOP,
  ICON_READING_MODE,
  ICON_REV_CIRCLE,
  ICON_REV_CLOUD,
  ICON_REV_RECT,
  ICON_SELECT,
  ICON_SETTINGS,
  ICON_SIMULATED_MOUSE,
  ICON_SWITCH_BG,
  ICON_THEME_DARK,
  ICON_THEME_LIGHT,
  ICON_TOOLBAR_PLACEMENT,
  ICON_ZOOM_EXTENT,
  ICON_ZOOM_ORIGINAL,
  ICON_ZOOM_SMART,
  ICON_ZOOM_WINDOW
} from '../icons.js'
import { acuiCreateLayoutToolbarItem } from './createLayoutToolbarItem.js'
import { acuiCopyDynamicToolbarChildren } from './toolbarItemUtils.js'
import type {
  AcUiDefaultToolbarContext,
  AcUiToolbarItem,
  AcUiToolbarPlacement
} from './types.js'

const TOOLBAR_PLACEMENTS: AcUiToolbarPlacement[] = [
  'top',
  'bottom',
  'left',
  'right'
]

const PLACEMENT_ICONS: Record<AcUiToolbarPlacement, string> = {
  top: ICON_PLACEMENT_TOP,
  bottom: ICON_PLACEMENT_BOTTOM,
  left: ICON_PLACEMENT_LEFT,
  right: ICON_PLACEMENT_RIGHT
}

const PLACEMENT_LABELS: Record<AcUiToolbarPlacement, string> = {
  top: 'toolbar.placementTop',
  bottom: 'toolbar.placementBottom',
  left: 'toolbar.placementLeft',
  right: 'toolbar.placementRight'
}

function acuiCreateToolbarPlacementItem(
  context?: AcUiDefaultToolbarContext
): AcUiToolbarItem {
  return {
    id: 'toolbar-placement',
    label: 'toolbar.placement',
    icon: ICON_TOOLBAR_PLACEMENT,
    requiresDocument: false,
    childrenUi: 'toolbar',
    childIcon: 'selected',
    selectedChildId: `placement-${context?.getPlacement() ?? 'right'}`,
    children: TOOLBAR_PLACEMENTS.map(placement => ({
      id: `placement-${placement}`,
      label: PLACEMENT_LABELS[placement],
      icon: PLACEMENT_ICONS[placement],
      requiresDocument: false,
      action: () => context?.setPlacement(placement)
    }))
  }
}

const TOOLBAR_LOCALES: AcApLocale[] = ['en', 'zh', 'ja', 'ko', 'cs', 'tr', 'ar']

const LOCALE_BADGES: Record<AcApLocale, string> = {
  en: 'EN',
  zh: '中',
  ja: '日',
  ko: '한',
  cs: 'CS',
  tr: 'TR',
  ar: 'AR'
}

const LOCALE_LABELS: Record<AcApLocale, string> = {
  en: 'toolbar.localeEn',
  zh: 'toolbar.localeZh',
  ja: 'toolbar.localeJa',
  ko: 'toolbar.localeKo',
  cs: 'toolbar.localeCs',
  tr: 'toolbar.localeTr',
  ar: 'toolbar.localeAr'
}

/**
 * Locale short-code badge for toolbar icons.
 *
 * Uses HTML text (not SVG `<text>`) so the glyph stays sharp at the 18px
 * toolbar icon size. SVG text often looks soft/blurry when CSS-scaled.
 */
function localeBadgeIcon(badge: string): string {
  return `<span class="ml-ex-ui-locale-badge">${badge}</span>`
}

function acuiCreateToolbarLocaleItem(
  context?: AcUiDefaultToolbarContext
): AcUiToolbarItem {
  const current = context?.getLocale() ?? 'en'
  return {
    id: 'locale',
    label: 'toolbar.locale',
    icon: ICON_LANGUAGE,
    requiresDocument: false,
    childrenUi: 'toolbar',
    childIcon: 'selected',
    selectedChildId: `locale-${current}`,
    children: TOOLBAR_LOCALES.map(locale => ({
      id: `locale-${locale}`,
      label: LOCALE_LABELS[locale],
      icon: localeBadgeIcon(LOCALE_BADGES[locale]),
      requiresDocument: false,
      action: () => context?.setLocale(locale)
    }))
  }
}

function acuiCreateThemeToolbarItem(
  context?: AcUiDefaultToolbarContext
): AcUiToolbarItem {
  const getTheme = (): AcEdUiTheme => context?.getTheme() ?? 'light'
  const toggleTheme = () => {
    const next: AcEdUiTheme = getTheme() === 'dark' ? 'light' : 'dark'
    context?.setTheme(next)
  }
  return {
    id: 'theme',
    requiresDocument: false,
    toggle: {
      getValue: () => getTheme() === 'light',
      on: {
        label: 'toolbar.themeLight',
        icon: ICON_THEME_LIGHT,
        action: toggleTheme
      },
      off: {
        label: 'toolbar.themeDark',
        icon: ICON_THEME_DARK,
        action: toggleTheme
      }
    }
  }
}

/**
 * Builds the simulated-mouse toggle for touch precise point picking.
 *
 * Bound to {@link AcApSettings.useSimulatedMouseOnTouch}. When on, long-press
 * picks use a crosshair above the finger; when off, the magnifier loupe
 * tracks the fingertip.
 *
 * @returns Toggle toolbar item.
 */
function acuiCreateSimulatedMouseToolbarItem(): AcUiToolbarItem {
  const toggle = () =>
    AcApSettingManager.instance.toggle('useSimulatedMouseOnTouch')
  return {
    id: 'simulated-mouse',
    requiresDocument: false,
    toggle: {
      getValue: () =>
        !!AcApSettingManager.instance.get('useSimulatedMouseOnTouch'),
      on: {
        label: 'toolbar.simulatedMouseOn',
        icon: ICON_SIMULATED_MOUSE,
        action: toggle
      },
      off: {
        label: 'toolbar.simulatedMouseOff',
        icon: ICON_SIMULATED_MOUSE,
        action: toggle
      }
    }
  }
}

/** Whether transient reading mode is active on the current view. */
function acuiIsReadingModeEnabled(): boolean {
  try {
    return AcApDocManager.instance.isReadingModeEnabled()
  } catch {
    return false
  }
}

/**
 * Builds the reading-mode toggle (black linework on a white canvas).
 *
 * @returns Toggle toolbar item bound to the `readingmode` command.
 */
function acuiCreateReadingModeToolbarItem(): AcUiToolbarItem {
  return {
    id: 'reading-mode',
    requiresDocument: true,
    toggle: {
      getValue: acuiIsReadingModeEnabled,
      on: {
        label: 'toolbar.readingMode',
        icon: ICON_READING_MODE,
        command: 'readingmode'
      },
      off: {
        label: 'toolbar.readingMode',
        icon: ICON_READING_MODE,
        command: 'readingmode'
      }
    }
  }
}

/** Builds the text search button bound to the `find` command. */
function acuiCreateFindToolbarItem(): AcUiToolbarItem {
  return {
    id: 'find',
    label: 'toolbar.find',
    icon: ICON_FIND,
    command: 'find'
  }
}

function acuiCreateMeasureToolbarItem(): AcUiToolbarItem {
  return {
    id: 'measure',
    label: 'toolbar.measure',
    icon: ICON_MEASURE,
    childrenUi: 'toolbar',
    children: [
      {
        id: 'measure-distance',
        label: 'toolbar.measureDistance',
        icon: ICON_MEASURE_DISTANCE,
        command: 'measuredistance'
      },
      {
        id: 'measure-continuous',
        label: 'toolbar.measureContinuous',
        icon: ICON_MEASURE_CONTINUOUS,
        command: 'measurecontinuous'
      },
      {
        id: 'measure-angle',
        label: 'toolbar.measureAngle',
        icon: ICON_MEASURE_ANGLE,
        command: 'measureangle'
      },
      {
        id: 'measure-area',
        label: 'toolbar.measureArea',
        icon: ICON_MEASURE_AREA,
        command: 'measurearea'
      },
      {
        id: 'measure-arc',
        label: 'toolbar.measureArc',
        icon: ICON_MEASURE_ARC,
        command: 'measurearc'
      },
      {
        id: 'measure-point',
        label: 'toolbar.measurePoint',
        icon: ICON_MEASURE_POINT,
        command: 'measurepoint'
      },
      {
        id: 'measurement-panel',
        label: 'toolbar.measurementPanel',
        icon: ICON_MEASUREMENT_PANEL,
        command: 'measurementpanel'
      },
      {
        id: 'measurement-vis',
        toggle: {
          getValue: isMeasurementVisible,
          on: {
            label: 'toolbar.showMeasurements',
            icon: ICON_ANNOTATION_SHOW,
            command: 'measurementvis'
          },
          off: {
            label: 'toolbar.hideMeasurements',
            icon: ICON_ANNOTATION_HIDE,
            command: 'measurementvis'
          }
        }
      },
      {
        id: 'clear-measurements',
        label: 'toolbar.clearMeasurements',
        icon: ICON_CLEAR_MEASUREMENTS,
        command: 'clearmeasurements'
      },
      {
        type: 'separator',
        id: 'sep-measure-import-export'
      },
      {
        id: 'measurement-import',
        label: 'toolbar.measurementImport',
        icon: ICON_MARKUP_IMPORT,
        command: 'measurementimport'
      },
      {
        id: 'measurement-export',
        label: 'toolbar.measurementExport',
        icon: ICON_MARKUP_EXPORT,
        command: 'measurementexport'
      }
    ]
  }
}

function acuiCreateAnnotationToolbarItem(): AcUiToolbarItem {
  return {
    id: 'annotation',
    label: 'toolbar.annotation',
    icon: ICON_ANNOTATION,
    minOpenMode: AcEdOpenMode.Review,
    childrenUi: 'toolbar',
    children: [
      {
        id: 'markup-cloud',
        label: 'toolbar.markupCloud',
        icon: ICON_REV_CLOUD,
        command: 'markupcloud'
      },
      {
        id: 'markup-callout',
        label: 'toolbar.markupCallout',
        icon: ICON_MARKUP_CALLOUT,
        command: 'markupcallout'
      },
      {
        id: 'markup-text',
        label: 'toolbar.markupText',
        icon: ICON_MARKUP_TEXT,
        command: 'markuptext'
      },
      {
        id: 'markup-rect',
        label: 'toolbar.markupRect',
        icon: ICON_REV_RECT,
        command: 'markuprect'
      },
      {
        id: 'markup-circle',
        label: 'toolbar.markupCircle',
        icon: ICON_REV_CIRCLE,
        command: 'markupcircle'
      },
      {
        id: 'markup-arrow',
        label: 'toolbar.markupArrow',
        icon: ICON_MARKUP_ARROW,
        command: 'markuparrow'
      },
      {
        id: 'markup-stamp',
        label: 'toolbar.markupStamp',
        icon: ICON_MARKUP_STAMP,
        command: 'markupstamp'
      },
      {
        id: 'markup-panel',
        label: 'toolbar.markupPanel',
        icon: ICON_MARKUP_PANEL,
        command: 'markuppanel'
      },
      {
        id: 'markup-vis',
        toggle: {
          getValue: isMarkupVisible,
          on: {
            label: 'toolbar.showMarkup',
            icon: ICON_ANNOTATION_SHOW,
            command: 'markupvis'
          },
          off: {
            label: 'toolbar.hideMarkup',
            icon: ICON_ANNOTATION_HIDE,
            command: 'markupvis'
          }
        }
      },
      {
        id: 'clear-markups',
        label: 'toolbar.clearMarkups',
        icon: ICON_CLEAR_MARKUPS,
        command: 'clearmarkups'
      },
      {
        type: 'separator',
        id: 'sep-markup-import-export'
      },
      {
        id: 'markup-import',
        label: 'toolbar.markupImport',
        icon: ICON_MARKUP_IMPORT,
        command: 'markupimport'
      },
      {
        id: 'markup-export',
        label: 'toolbar.markupExport',
        icon: ICON_MARKUP_EXPORT,
        command: 'markupexport'
      }
    ]
  }
}

/**
 * Builds the zoom parent with saved / extents / smart / window children.
 *
 * Matches the HTML export offline viewer zoom strip
 * (`childrenUi: 'toolbar'`, four child actions).
 *
 * @returns Zoom toolbar item with dismissible icon sub-toolbar children.
 */
export function acuiCreateZoomToolbarItem(): AcUiToolbarItem {
  return {
    id: 'zoom',
    label: 'toolbar.zoom',
    icon: ICON_ZOOM_EXTENT,
    childrenUi: 'toolbar',
    childIcon: 'selected',
    selectedChildId: 'zoom-extent',
    children: [
      {
        id: 'zoom-saved',
        label: 'toolbar.zoomSaved',
        icon: ICON_ZOOM_ORIGINAL,
        command: 'zoom\nsaved'
      },
      {
        id: 'zoom-extent',
        label: 'toolbar.zoomExtent',
        icon: ICON_ZOOM_EXTENT,
        command: 'zoom\nall'
      },
      {
        id: 'zoom-smart-extents',
        label: 'toolbar.zoomSmartExtents',
        icon: ICON_ZOOM_SMART,
        command: 'zoom\nsmart'
      },
      {
        id: 'zoom-window',
        label: 'toolbar.zoomWindow',
        icon: ICON_ZOOM_WINDOW,
        command: 'zoom\nwindow'
      }
    ]
  }
}

/**
 * Builds the settings parent (simulated mouse, dock placement, theme, language).
 *
 * Used by phone and by desktop/pad so chrome preferences live in one strip.
 *
 * @param context - Optional callbacks for theme toggle, locale, and placement.
 * @returns Settings toolbar item with nested dismissible sub-toolbars.
 */
export function acuiCreateSettingsToolbarItem(
  context?: AcUiDefaultToolbarContext
): AcUiToolbarItem {
  return {
    id: 'settings',
    label: 'toolbar.settings',
    icon: ICON_SETTINGS,
    requiresDocument: false,
    childrenUi: 'toolbar',
    children: [
      acuiCreateSimulatedMouseToolbarItem(),
      {
        id: 'mouse-bindings',
        label: 'toolbar.mouseBindings',
        icon: ICON_SIMULATED_MOUSE,
        requiresDocument: false,
        action: () => void AcUiMouseBindingsDialog.open()
      },
      acuiCreateToolbarPlacementItem(context),
      acuiCreateThemeToolbarItem(context),
      {
        id: 'switch-bg',
        label: 'toolbar.switchBg',
        icon: ICON_SWITCH_BG,
        command: 'switchbg',
        // Reading mode forces a white canvas; switching background has no
        // visible effect until reading mode is turned off.
        disabled: acuiIsReadingModeEnabled
      },
      acuiCreateReadingModeToolbarItem(),
      acuiCreateToolbarLocaleItem(context)
    ]
  }
}

/**
 * Builds an Open toolbar item whose children mirror registered data sources.
 *
 * Not included in the default toolbar. Add it with `{ preset: 'open' }` or
 * `acuiToolbarPreset('open')`, or append this item. When only the local source
 * is registered, clicking Open runs the local picker directly. Otherwise a
 * submenu lists Local / URL / cloud sources (Sign in vs Open vs Sign out for
 * auth sources).
 */
export function acuiCreateOpenToolbarItem(): AcUiToolbarItem {
  const item: AcUiToolbarItem = {
    id: 'open',
    label: 'toolbar.open',
    icon: ICON_OPEN,
    requiresDocument: false,
    childrenUi: 'menu',
    action: () => {
      try {
        const sources = AcApDocManager.instance.dataSourceManager.list()
        if (acapIsSingleLocalOpen(sources)) {
          const menu = acapBuildDataSourceMenu(sources)
          const local = menu[0]
          if (local) void acapRunDataSourceMenuAction(local)
        }
      } catch {
        // DocManager not ready
      }
    }
  }

  return acuiCopyDynamicToolbarChildren(item, () => {
    try {
      const sources = AcApDocManager.instance.dataSourceManager.list()
      if (acapIsSingleLocalOpen(sources)) {
        return []
      }
      return acapBuildDataSourceMenu(sources).map(menuItem => ({
        id: `ds-${menuItem.id}`,
        label: menuItem.label,
        requiresDocument: false,
        action: () => {
          void acapRunDataSourceMenuAction(menuItem)
        }
      }))
    } catch {
      return []
    }
  })
}

/**
 * Builds the built-in desktop/pad toolbar item list.
 *
 * @param context - Optional callbacks for theme, locale, and placement items.
 * @returns Default {@link AcUiToolbarItem} array.
 */
export function acuiCreateDefaultToolbarItems(
  context?: AcUiDefaultToolbarContext
): AcUiToolbarItem[] {
  const items: AcUiToolbarItem[] = [
    {
      id: 'select',
      label: 'toolbar.select',
      icon: ICON_SELECT,
      command: 'select'
    },
    {
      id: 'pan',
      label: 'toolbar.pan',
      icon: ICON_PAN,
      command: 'pan'
    },
    acuiCreateZoomToolbarItem(),
    acuiCreateFindToolbarItem(),
    {
      id: 'layer',
      label: 'toolbar.layer',
      icon: ICON_LAYER,
      command: 'layer'
    },
    acuiCreateLayoutToolbarItem(),
    acuiCreateMeasureToolbarItem(),
    acuiCreateAnnotationToolbarItem(),
    ...acuiPluginExportToolbarItem(),
    {
      type: 'separator',
      id: 'sep-settings'
    },
    acuiCreateSettingsToolbarItem(context)
  ]

  return acuiInsertPluginToolbarItems(items)
}

/** Export button whose children are the plugins registered under `file.export`. */
function acuiPluginExportToolbarItem(): AcUiToolbarItem[] {
  const children = AcApUiRegistry.menuItems('file.export').map(item =>
    acuiToolbarItemFromMenu(item)
  )
  if (children.length === 0) return []
  return [
    {
      id: 'export',
      label: 'toolbar.export',
      icon: ICON_EXPORT,
      childrenUi: 'toolbar',
      children
    }
  ]
}

/** Places plugin ribbon items that opted into the toolbar, keeping registration order. */
function acuiInsertPluginToolbarItems(
  items: AcUiToolbarItem[]
): AcUiToolbarItem[] {
  const extra = acapToolbarItems(AcApUiRegistry.ribbonGroups())
  if (extra.length === 0) return items
  const next = [...items]
  const cursor = new Map<string, string>()
  for (const source of extra) {
    const button = acuiToolbarItemFromRibbon(source)
    const after =
      typeof source.toolbar === 'object' ? source.toolbar.after : undefined
    if (!after) {
      next.push(button)
      continue
    }
    const anchor = cursor.get(after) ?? after
    const index = next.findIndex(entry => entry.id === anchor)
    if (index < 0) next.push(button)
    else next.splice(index + 1, 0, button)
    cursor.set(after, source.id)
  }
  return next
}

function acuiToolbarItemFromMenu(item: AcApUiMenuItem): AcUiToolbarItem {
  return acuiContributedToolbarItem(
    item.id,
    AcApI18n.t(item.labelKey),
    item.iconSvg,
    item.command,
    item.invoke
  )
}

function acuiToolbarItemFromRibbon(item: AcApUiRibbonItem): AcUiToolbarItem {
  return acuiContributedToolbarItem(
    item.id,
    item.label ?? (item.labelKey ? AcApI18n.t(item.labelKey) : item.id),
    item.iconSvg,
    item.command,
    item.invoke
  )
}

/**
 * Toolbar button for one registry row.
 *
 * {@link AcApUiRibbonItem.invoke} runs instead of {@link AcApUiRibbonItem.command},
 * matching the editor ribbon. An invoke-only item still requires a document.
 */
function acuiContributedToolbarItem(
  id: string,
  label: string,
  icon: string | undefined,
  command: string | undefined,
  invoke: (() => void | Promise<void>) | undefined
): AcUiToolbarItem {
  const item: AcUiToolbarItem = { id, label, icon, command }
  if (invoke) {
    item.action = () => {
      void invoke()
    }
  }
  if (!command && invoke) item.requiresDocument = true
  return item
}

/**
 * Builds the phone-layout toolbar: zoom, measure, annotation, layer, layout, settings.
 *
 * @param context - Optional callbacks for theme and locale items under settings.
 * @returns Default phone {@link AcUiToolbarItem} array.
 */
export function acuiCreatePhoneToolbarItems(
  context?: AcUiDefaultToolbarContext
): AcUiToolbarItem[] {
  return [
    acuiCreateZoomToolbarItem(),
    acuiCreateFindToolbarItem(),
    acuiCreateMeasureToolbarItem(),
    {
      ...acuiCreateAnnotationToolbarItem(),
      label: 'toolbar.annotationShort'
    },
    {
      id: 'layer',
      label: 'toolbar.layerShort',
      icon: ICON_LAYER,
      command: 'layer'
    },
    acuiCreateLayoutToolbarItem(),
    acuiCreateSettingsToolbarItem(context)
  ]
}
