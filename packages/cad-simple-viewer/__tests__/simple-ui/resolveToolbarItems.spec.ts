/** Unit tests for toolbar item resolution and open-mode visibility filtering. */
jest.mock('../../src/app/dataSource/acapBuildDataSourceMenu', () => {
  const { mockDataSourceMenuModules } = require('./helpers/mockDataSourceMenu')
  const m = mockDataSourceMenuModules()
  return {
    acapBuildDataSourceMenu: m.acapBuildDataSourceMenu,
    acapIsSingleLocalOpen: m.acapIsSingleLocalOpen
  }
})
jest.mock('../../src/app/dataSource/acapRunDataSourceMenuAction', () => {
  const { mockDataSourceMenuModules } = require('./helpers/mockDataSourceMenu')
  return {
    acapRunDataSourceMenuAction:
      mockDataSourceMenuModules().acapRunDataSourceMenuAction
  }
})

jest.mock('../../src/app', () => ({
  AcApDocManager: {
    instance: {
      curDocument: undefined,
      isReadingModeEnabled: () => false
    }
  },
  AcApSettingManager: {
    instance: {
      get: () => true,
      toggle: jest.fn()
    }
  }
}))

jest.mock('../../src/command', () => ({
  isMarkupVisible: () => true,
  isMeasurementVisible: () => true
}))

jest.mock('../../src/editor', () => {
  const openMode = jest.requireActual('../../src/editor/view/AcEdOpenMode')
  const layout = jest.requireActual('../../src/editor/global/AcEdUiLayout')
  return {
    ...layout,
    AcEdOpenMode: openMode.AcEdOpenMode,
    AcEdCommandStack: class {},
    eventBus: { on: jest.fn(), off: jest.fn(), emit: jest.fn() },
    acedApplyUiTheme: jest.fn(),
    acedGetUiLayout: () => 'desktop',
    acedSubscribeUiLayout: () => () => undefined,
    isLightColorTheme: () => true
  }
})

jest.mock('@mlightcad/data-model', () => {
  const { createDataModelMock } = require('./helpers/mockDataModel')
  return createDataModelMock()
})

jest.mock('../../src/ui/AcUiSimpleUiStyles', () => ({
  acuiEnsureToolbarStyles: jest.fn()
}))

jest.mock('../../src/ui/AcUiMouseBindingsDialog', () => ({
  AcUiMouseBindingsDialog: { open: jest.fn() }
}))

import { AcEdOpenMode } from '../../src/editor'
import { AcApUiRegistry } from '../../src/ui/AcApUiRegistry'
import { AcUiMouseBindingsDialog } from '../../src/ui/AcUiMouseBindingsDialog'
import { acuiCreateDefaultToolbarItems } from '../../src/ui/toolbar/defaultToolbarItems'
import { acuiMergeToolbarOptionsForLayout } from '../../src/ui/toolbar/mergeToolbarOptionsForLayout'
import {
  acuiCreateDefaultToolbarPresetMap,
  acuiFilterVisibleToolbarItems,
  acuiIsToolbarItemVisible,
  acuiResolveEffectiveToolbarItem,
  acuiResolveParentToolbarDisplay,
  acuiResolveSelectedChildItem,
  acuiResolveToolbarItems
} from '../../src/ui/toolbar/resolveToolbarItems'
import {
  acuiCreateToolbarSeparator,
  acuiIsDynamicToolbarChildren
} from '../../src/ui/toolbar/toolbarItemUtils'

describe('acuiResolveToolbarItems', () => {
  it('opens the mouse bindings dialog from the settings toolbar', () => {
    const settings = acuiCreateDefaultToolbarItems().find(
      item => item.id === 'settings'
    )
    const mouseBindings = settings?.children?.find(
      item => item.id === 'mouse-bindings'
    )

    expect(mouseBindings?.action).toBeDefined()
    mouseBindings?.action?.()
    expect(AcUiMouseBindingsDialog.open).toHaveBeenCalledTimes(1)
  })

  it('returns default items when items is default', () => {
    const items = acuiResolveToolbarItems({ items: 'default' })
    expect(items.length).toBeGreaterThan(0)
    expect(items[0].id).toBe('select')
    expect(items[1].id).toBe('pan')
    expect(items.some(item => item.id === 'open')).toBe(false)
  })

  it('returns phone default items when layout is phone', () => {
    const items = acuiResolveToolbarItems(
      { items: 'default' },
      undefined,
      'phone'
    )
    expect(items.map(item => item.id)).toEqual([
      'zoom',
      'find',
      'measure',
      'annotation',
      'layer',
      'layout',
      'settings'
    ])
    expect(items[0].children?.some(child => child.id === 'zoom-saved')).toBe(
      true
    )
    expect(
      items[0].children?.some(child => child.id === 'zoom-smart-extents')
    ).toBe(true)
  })

  it('binds the find button to the find command on desktop and phone', () => {
    const desktop = acuiCreateDefaultToolbarItems().find(
      item => item.id === 'find'
    )
    expect(desktop?.command).toBe('find')
    expect(desktop?.label).toBe('toolbar.find')
    expect(desktop?.icon).toContain('<svg')
    const phone = acuiResolveToolbarItems(
      { items: 'default' },
      undefined,
      'phone'
    ).find(item => item.id === 'find')
    expect(phone?.command).toBe('find')
  })

  it('omits excluded root item ids', () => {
    const items = acuiResolveToolbarItems({
      items: 'default',
      excludeItems: ['select', 'pan']
    })
    expect(items.some(item => item.id === 'select')).toBe(false)
    expect(items.some(item => item.id === 'pan')).toBe(false)
    expect(items[0].id).toBe('zoom')
  })

  it('keeps excluded ids when excludeItems is empty', () => {
    const items = acuiResolveToolbarItems({
      items: 'default',
      excludeItems: []
    })
    expect(items[0].id).toBe('select')
    expect(items[1].id).toBe('pan')
  })

  it('applies pad built-in excludeItems after resolving defaults', () => {
    const merged = acuiMergeToolbarOptionsForLayout('pad', undefined, undefined)
    const items = acuiResolveToolbarItems(merged, undefined, 'pad')
    expect(items.some(item => item.id === 'select')).toBe(false)
    expect(items.some(item => item.id === 'pan')).toBe(false)
    expect(items[0].id).toBe('zoom')
  })

  it('resolves the open preset without placing it on the default toolbar', () => {
    const items = acuiResolveToolbarItems({
      items: [{ preset: 'open' }, { preset: 'select' }]
    })
    expect(items.map(item => item.id)).toEqual(['open', 'select'])
    expect(items[0].requiresDocument).toBe(false)
    expect(String(items[0].icon)).toContain('viewBox="0 0 24 24"')
  })

  it('appends custom items after defaults', () => {
    const items = acuiResolveToolbarItems({
      items: 'default',
      appendItems: [{ id: 'custom', command: 'test' }]
    })
    expect(items.some(item => item.id === 'custom')).toBe(true)
    expect(items[items.length - 1].id).toBe('custom')
  })

  it('inserts appendItems after a root toolbar item id', () => {
    const items = acuiResolveToolbarItems({
      items: 'default',
      appendItems: [{ id: 'agent', command: 'agent' }],
      appendItemsAfter: 'layer'
    })
    const layerIndex = items.findIndex(item => item.id === 'layer')
    expect(items[layerIndex + 1]?.id).toBe('agent')
  })

  it('inserts appendItems before a root toolbar item id', () => {
    const items = acuiResolveToolbarItems({
      items: 'default',
      appendItems: [{ id: 'agent', command: 'agent' }],
      appendItemsBefore: 'measure'
    })
    const measureIndex = items.findIndex(item => item.id === 'measure')
    expect(items[measureIndex - 1]?.id).toBe('agent')
  })

  it('prefers appendItemsBefore over appendItemsAfter', () => {
    const items = acuiResolveToolbarItems({
      items: 'default',
      appendItems: [{ id: 'agent', command: 'agent' }],
      appendItemsAfter: 'select',
      appendItemsBefore: 'measure'
    })
    const measureIndex = items.findIndex(item => item.id === 'measure')
    expect(items[measureIndex - 1]?.id).toBe('agent')
    expect(items.findIndex(item => item.id === 'select') + 1).not.toBe(
      items.findIndex(item => item.id === 'agent')
    )
  })

  it('falls back to the end when the append anchor is missing', () => {
    const items = acuiResolveToolbarItems({
      items: 'default',
      appendItems: [{ id: 'custom', command: 'test' }],
      appendItemsAfter: 'missing-item'
    })
    expect(items[items.length - 1].id).toBe('custom')
  })

  it('uses custom item list when provided', () => {
    const items = acuiResolveToolbarItems({
      items: [{ id: 'only', command: 'only' }]
    })
    expect(items).toHaveLength(1)
    expect(items[0].id).toBe('only')
  })
})

describe('toolbar visibility', () => {
  it('hides review-only items in read mode', () => {
    const defaults = acuiCreateDefaultToolbarItems()
    const visible = acuiFilterVisibleToolbarItems(defaults, AcEdOpenMode.Read)
    expect(visible.some(item => item.id === 'annotation')).toBe(false)
    expect(visible.some(item => item.id === 'settings')).toBe(true)
    expect(visible.some(item => item.id === 'layout')).toBe(true)
    expect(visible.some(item => item.id === 'select')).toBe(true)
  })

  it('shows review-only items in review mode', () => {
    const defaults = acuiCreateDefaultToolbarItems()
    const visible = acuiFilterVisibleToolbarItems(defaults, AcEdOpenMode.Review)
    expect(visible.some(item => item.id === 'annotation')).toBe(true)
    expect(visible.some(item => item.id === 'settings')).toBe(true)
  })

  it('respects minOpenMode on individual items', () => {
    expect(
      acuiIsToolbarItemVisible(
        { id: 'x', minOpenMode: AcEdOpenMode.Review },
        AcEdOpenMode.Read
      )
    ).toBe(false)
    expect(
      acuiIsToolbarItemVisible(
        { id: 'x', minOpenMode: AcEdOpenMode.Review },
        AcEdOpenMode.Write
      )
    ).toBe(true)
  })

  it('filters nested submenu children by open mode', () => {
    const items = [
      {
        id: 'parent',
        children: [
          { id: 'read-child', command: 'a' },
          {
            id: 'review-child',
            command: 'b',
            minOpenMode: AcEdOpenMode.Review
          }
        ]
      }
    ]
    const visible = acuiFilterVisibleToolbarItems(items, AcEdOpenMode.Read)
    expect(visible[0].children?.map(child => child.id)).toEqual(['read-child'])
  })
})

describe('acuiResolveEffectiveToolbarItem', () => {
  it('uses off branch when toggle value is false', () => {
    const item = acuiResolveEffectiveToolbarItem({
      id: 'toggle',
      toggle: {
        getValue: () => false,
        on: { label: 'on-label', command: 'on-cmd' },
        off: { label: 'off-label', command: 'off-cmd' }
      }
    })
    expect(item.label).toBe('off-label')
    expect(item.command).toBe('off-cmd')
  })
})

describe('default toolbar items', () => {
  it('omits export until a plugin registers file.export rows, and keeps settings', () => {
    const items = acuiCreateDefaultToolbarItems()
    expect(items.find(item => item.id === 'export')).toBeUndefined()
    const settings = items.find(item => item.id === 'settings')
    expect(settings?.childrenUi).toBe('toolbar')
    const childIds = settings?.children?.map(child => child.id) ?? []
    expect(childIds).toContain('simulated-mouse')
    expect(childIds).toContain('theme')
    expect(childIds).toContain('locale')
    expect(childIds).toContain('toolbar-placement')
  })

  it('exposes reading mode as a toggle and disables switch-bg while reading mode is on', () => {
    const items = acuiCreateDefaultToolbarItems()
    const settings = items.find(item => item.id === 'settings')
    const readingMode = settings?.children?.find(
      child => child.id === 'reading-mode'
    )
    const switchBg = settings?.children?.find(child => child.id === 'switch-bg')

    expect(readingMode?.toggle?.getValue).toEqual(expect.any(Function))
    expect(readingMode?.toggle?.on.command).toBe('readingmode')
    expect(readingMode?.toggle?.off.command).toBe('readingmode')
    expect(readingMode?.toggle?.getValue()).toBe(false)

    expect(switchBg?.disabled).toEqual(expect.any(Function))
    expect(
      typeof switchBg?.disabled === 'function' && switchBg.disabled()
    ).toBe(false)
  })

  it('places toolbar placement before theme inside settings', () => {
    const items = acuiCreateDefaultToolbarItems()
    const settings = items.find(item => item.id === 'settings')
    const childIds = settings?.children?.map(child => child.id) ?? []
    const themeIndex = childIds.indexOf('theme')
    expect(childIds[themeIndex - 1]).toBe('toolbar-placement')
  })

  it('places the layout switcher after the layer manager', () => {
    const items = acuiCreateDefaultToolbarItems()
    const layerIndex = items.findIndex(item => item.id === 'layer')
    expect(items[layerIndex + 1]?.id).toBe('layout')
    expect(items[layerIndex + 1]?.childrenUi).toBe('menu')
    expect(items[layerIndex + 1]?.icon).toContain(
      'rect x="2" y="2" width="8.2"'
    )
    expect(items[layerIndex + 2]?.id).toBe('measure')
  })

  it('includes a separator before the settings button', () => {
    const items = acuiCreateDefaultToolbarItems()
    const settingsIndex = items.findIndex(item => item.id === 'settings')
    expect(settingsIndex).toBeGreaterThan(0)
    expect(items[settingsIndex - 1]).toEqual({
      type: 'separator',
      id: 'sep-settings'
    })
  })

  it('uses selected child icon for toolbar placement and locale', () => {
    const dispose = AcApUiRegistry.register({
      plugin: 'test-export',
      menuItems: [
        {
          id: 'ExportHtml',
          parentId: 'file.export',
          labelKey: 'main.mainMenu.exportHtml',
          command: 'chtml',
          order: 10
        }
      ]
    })
    const items = acuiCreateDefaultToolbarItems()
    dispose()
    const settings = items.find(item => item.id === 'settings')
    expect(items.find(item => item.id === 'export')?.childIcon).toBeUndefined()
    expect(
      items.find(item => item.id === 'annotation')?.childIcon
    ).toBeUndefined()
    expect(
      settings?.children?.find(child => child.id === 'toolbar-placement')
        ?.childIcon
    ).toBe('selected')
    expect(
      settings?.children?.find(child => child.id === 'locale')?.childIcon
    ).toBe('selected')
    expect(items.find(item => item.id === 'measure')?.childIcon).toBeUndefined()
  })

  it('uses markup commands from the review panel in the annotation submenu', () => {
    const items = acuiCreateDefaultToolbarItems()
    const annotation = items.find(item => item.id === 'annotation')
    expect(
      annotation?.children?.map(child =>
        child.type === 'separator'
          ? 'separator'
          : (child.command ?? child.toggle?.on.command)
      )
    ).toEqual([
      'markupcloud',
      'markupcallout',
      'markuptext',
      'markuprect',
      'markupcircle',
      'markuparrow',
      'markupstamp',
      'markuppanel',
      'markupvis',
      'clearmarkups',
      'separator',
      'markupimport',
      'markupexport'
    ])
    expect(items.some(item => item.id === 'markup-vis')).toBe(false)
    expect(items.some(item => item.id === 'markup-panel')).toBe(false)
    expect(
      annotation?.children?.find(child => child.id === 'markup-vis')?.toggle
    ).toBeDefined()
  })

  it('places measurement visibility in the measure submenu', () => {
    const items = acuiCreateDefaultToolbarItems()
    const measure = items.find(item => item.id === 'measure')
    expect(
      measure?.children?.map(child =>
        child.type === 'separator'
          ? 'separator'
          : (child.command ?? child.toggle?.on.command)
      )
    ).toEqual([
      'measuredistance',
      'measurecontinuous',
      'measureangle',
      'measurearea',
      'measurearc',
      'measurepoint',
      'measurementpanel',
      'measurementvis',
      'clearmeasurements',
      'separator',
      'measurementimport',
      'measurementexport'
    ])
    expect(
      measure?.children?.find(child => child.id === 'measurement-vis')?.toggle
    ).toBeDefined()
  })

  it('places review tools after measure and export after review when a plugin registers', () => {
    const measureIndex = acuiCreateDefaultToolbarItems().findIndex(
      item => item.id === 'measure'
    )
    expect(acuiCreateDefaultToolbarItems()[measureIndex + 1]?.id).toBe(
      'annotation'
    )
    const dispose = AcApUiRegistry.register({
      plugin: 'test-export',
      menuItems: [
        {
          id: 'ExportHtml',
          parentId: 'file.export',
          labelKey: 'main.mainMenu.exportHtml',
          command: 'chtml',
          order: 10
        }
      ]
    })
    try {
      const items = acuiCreateDefaultToolbarItems()
      const index = items.findIndex(item => item.id === 'measure')
      expect(items[index + 1]?.id).toBe('annotation')
      expect(items[index + 2]?.id).toBe('export')
    } finally {
      dispose()
    }
  })

  it('uses dismissible sub-toolbars for measure, review, export, and settings', () => {
    const items = acuiCreateDefaultToolbarItems()
    const settings = items.find(item => item.id === 'settings')
    expect(items.find(item => item.id === 'measure')?.childrenUi).toBe(
      'toolbar'
    )
    expect(items.find(item => item.id === 'annotation')?.childrenUi).toBe(
      'toolbar'
    )
    expect(items.find(item => item.id === 'layout')?.childrenUi).toBe('menu')
    expect(settings?.childrenUi).toBe('toolbar')
    expect(
      settings?.children?.find(child => child.id === 'toolbar-placement')
        ?.childrenUi
    ).toBe('toolbar')
    expect(
      settings?.children?.find(child => child.id === 'locale')?.childrenUi
    ).toBe('toolbar')
  })

  it('places plugin toolbar buttons after the anchor and runs invoke', () => {
    const invoke = jest.fn()
    const dispose = AcApUiRegistry.register({
      plugin: 'test-toolbar',
      ribbonGroups: [
        {
          id: 'extra',
          tabId: 'home',
          items: [
            {
              id: 'cmd-custom',
              label: 'Custom',
              invoke,
              toolbar: { after: 'layout' }
            },
            {
              id: 'cmd-script',
              command: 'cadscript',
              labelKey: 'toolbar.layer',
              toolbar: { after: 'layout' }
            }
          ]
        }
      ]
    })
    try {
      const items = acuiCreateDefaultToolbarItems()
      const layout = items.findIndex(item => item.id === 'layout')
      expect(items[layout + 1]?.id).toBe('cmd-custom')
      expect(items[layout + 2]?.id).toBe('cmd-script')
      expect(items[layout + 2]?.command).toBe('cadscript')
      const custom = items[layout + 1]
      expect(custom?.requiresDocument).toBe(true)
      custom?.action?.()
      expect(invoke).toHaveBeenCalledTimes(1)
    } finally {
      dispose()
    }
  })

  it('uses the same export parent icon as cad-viewer toolbar and ribbon', () => {
    const dispose = AcApUiRegistry.register({
      plugin: 'test-export',
      menuItems: [
        {
          id: 'ExportHtml',
          parentId: 'file.export',
          labelKey: 'main.mainMenu.exportHtml',
          command: 'chtml',
          order: 10
        }
      ]
    })
    try {
      const items = acuiCreateDefaultToolbarItems()
      expect(items.find(item => item.id === 'export')?.icon).toContain(
        'M15.5 2H9.1L4.5 6.6'
      )
      expect(items.find(item => item.id === 'export')?.childrenUi).toBe(
        'toolbar'
      )
      expect(items.find(item => item.id === 'annotation')?.icon).toContain(
        'M12.4 3.25H5.5'
      )
    } finally {
      dispose()
    }
  })

  it('uses the same review submenu icons as cad-viewer', () => {
    const items = acuiCreateDefaultToolbarItems()
    const annotation = items.find(item => item.id === 'annotation')
    const iconOf = (id: string) =>
      annotation?.children?.find(child => child.id === id)?.icon

    expect(iconOf('markup-cloud')).toContain('M6.4 12.2c-1.85 0-3.3-1.25')
    expect(iconOf('markup-callout')).toContain('M4.4 12.6 10.2 7')
    expect(iconOf('markup-callout')).toContain(
      'x="10.2" y="1.2" width="7.8" height="5.8"'
    )
    expect(iconOf('markup-text')).toContain('M10 2.2 15.3 13.1h-2.2')
    expect(iconOf('markup-rect')).toContain('x="5" y="2.8" width="8.2"')
    expect(iconOf('markup-rect')).toContain('--el-color-primary')
    expect(iconOf('markup-circle')).toContain('cx="9" cy="6.6" rx="4"')
    expect(iconOf('markup-circle')).toContain('--el-color-primary')
    expect(iconOf('markup-arrow')).toContain('rotate(-40 10 7.6)')
    expect(iconOf('markup-stamp')).toContain('M624 475.968V640h144')
    expect(iconOf('markup-panel')).toContain('M6.5 9.5h7M6.5 12h7')
    expect(iconOf('markup-panel')).toContain('cx="14.5" cy="14.7" r="4.2"')
    expect(iconOf('markup-panel')).toContain('--el-color-primary')
    expect(iconOf('markup-import')).toContain('M4.5 2h6.4L15.5 6.6')
    expect(iconOf('markup-export')).toContain('M15.5 2H9.1L4.5 6.6')
    expect(iconOf('clear-markups')).toContain('viewBox="0 0 512 512"')
    expect(iconOf('clear-markups')).toContain('M 459.5 0')
    expect(
      annotation?.children?.find(child => child.id === 'markup-vis')?.toggle?.on
        .icon
    ).toContain('M512 160c320 0 512 352')
  })

  it('uses the same measurement submenu icons as cad-viewer', () => {
    const items = acuiCreateDefaultToolbarItems()
    const measure = items.find(item => item.id === 'measure')
    const iconOf = (id: string) =>
      measure?.children?.find(child => child.id === id)?.icon

    expect(iconOf('measure-distance')).toContain(
      'points="3 8.5 7 11 5.67 8.5 7 6 3 8.5"'
    )
    expect(iconOf('measure-continuous')).toContain(
      'points="3 8.5 7 11 5.67 8.5 7 6 3 8.5"'
    )
    expect(iconOf('measure-continuous')).toContain(
      'M8.5 7V3M8.5 5a1.5 1.5 0 0 1 3 0v2'
    )
    expect(iconOf('measure-angle')).toContain('x="3" y="13" width="15"')
    expect(iconOf('measure-area')).toContain('points="2 4 18 9 18 13 2 13"')
    expect(iconOf('measure-arc')).toContain('M16.46,3.16l0,0L13,1')
    expect(iconOf('measure-point')).toContain('M6,10v3H3V10H6M7,9H2v5H7V9Z')
    expect(iconOf('measurement-panel')).toContain('M3.5 6.5h13')
    expect(iconOf('measurement-panel')).toContain('cx="14.5" cy="14.7" r="4.2"')
    for (const id of [
      'measure-distance',
      'measure-continuous',
      'measure-angle',
      'measure-area',
      'measure-arc',
      'measure-point',
      'measurement-panel'
    ]) {
      expect(iconOf(id)).not.toContain('--el-color-primary')
    }
    expect(iconOf('clear-measurements')).toContain('viewBox="0 0 512 512"')
    expect(iconOf('clear-measurements')).toContain('M 459.5 0')
    expect(iconOf('measurement-import')).toContain('M4.5 2h6.4L15.5 6.6')
    expect(iconOf('measurement-export')).toContain('M15.5 2H9.1L4.5 6.6')
    expect(
      measure?.children?.find(child => child.id === 'measurement-vis')?.toggle
        ?.on.icon
    ).toContain('M512 160c320 0 512 352')
  })

  it('offers all supported locales in a dismissible language sub-toolbar', () => {
    const items = acuiCreateDefaultToolbarItems({
      getTheme: () => 'light',
      setTheme: () => undefined,
      getLocale: () => 'cs',
      setLocale: () => undefined,
      getPlacement: () => 'right',
      setPlacement: () => undefined
    })
    const settings = items.find(item => item.id === 'settings')
    const locale = settings?.children?.find(child => child.id === 'locale')
    expect(locale?.toggle).toBeUndefined()
    expect(locale?.childrenUi).toBe('toolbar')
    expect(locale?.selectedChildId).toBe('locale-cs')
    expect(locale?.children?.map(child => child.id)).toEqual([
      'locale-en',
      'locale-zh',
      'locale-ja',
      'locale-ko',
      'locale-cs',
      'locale-tr',
      'locale-ar'
    ])
    expect(locale?.children?.[0]?.icon).toContain('ml-ex-ui-locale-badge')
    expect(locale?.children?.[0]?.icon).toContain('EN')
  })
})

describe('parent toolbar display', () => {
  it('keeps parent icon when childIcon is fixed', () => {
    const parent = acuiResolveParentToolbarDisplay({
      id: 'measure',
      icon: 'parent-icon',
      childIcon: 'fixed',
      children: [{ id: 'child', icon: 'child-icon', command: 'x' }]
    })
    expect(parent.icon).toBe('parent-icon')
  })

  it('uses selected child icon when childIcon is selected', () => {
    const parent = acuiResolveParentToolbarDisplay(
      {
        id: 'export',
        label: 'toolbar.export',
        icon: 'parent-icon',
        childIcon: 'selected',
        selectedChildId: 'export-pdf',
        children: [
          { id: 'export-html', icon: 'html-icon', command: 'chtml' },
          { id: 'export-pdf', icon: 'pdf-icon', command: 'cpdf' }
        ]
      },
      'export-pdf'
    )
    expect(parent.icon).toBe('pdf-icon')
    expect(parent.label).toBe('toolbar.export')
  })

  it('resolves active child by runtime selection first', () => {
    const child = acuiResolveSelectedChildItem(
      {
        id: 'export',
        selectedChildId: 'export-html',
        children: [
          { id: 'export-html', icon: 'html-icon' },
          { id: 'export-pdf', icon: 'pdf-icon' }
        ]
      },
      'export-pdf'
    )
    expect(child?.id).toBe('export-pdf')
  })
})

describe('toolbar presets and separators', () => {
  it('expands preset references in a custom layout', () => {
    const items = acuiResolveToolbarItems({
      items: [
        { preset: 'select' },
        { preset: 'pan' },
        acuiCreateToolbarSeparator('sep-tools'),
        { preset: 'measure' }
      ]
    })
    expect(
      items.map(item => ('preset' in item ? item.preset : item.id))
    ).toEqual(['select', 'pan', 'sep-tools', 'measure'])
    expect(items[3].children?.length).toBeGreaterThan(0)
  })

  it('keeps desktop labels for shared presets and still resolves phone-only ids', () => {
    const items = acuiResolveToolbarItems({
      items: [
        { preset: 'layer' },
        { preset: 'annotation' },
        { preset: 'zoom' },
        { preset: 'settings' }
      ]
    })
    expect(items[0].label).toBe('toolbar.layer')
    expect(items[1].label).toBe('toolbar.annotation')
    expect(items[2].id).toBe('zoom')
    expect(items[3].id).toBe('settings')
  })

  it('uses phone labels for shared presets when layout is phone', () => {
    const items = acuiResolveToolbarItems(
      { items: [{ preset: 'layer' }, { preset: 'annotation' }] },
      undefined,
      'phone'
    )
    expect(items[0].label).toBe('toolbar.layerShort')
    expect(items[1].label).toBe('toolbar.annotationShort')
  })

  it('does not let phone variants overwrite desktop shared presets', () => {
    const desktop = acuiCreateDefaultToolbarPresetMap(undefined, 'desktop')
    expect(desktop.get('layer')?.label).toBe('toolbar.layer')
    expect(desktop.get('annotation')?.label).toBe('toolbar.annotation')
    expect(desktop.get('zoom')?.id).toBe('zoom')
    expect(desktop.get('settings')?.id).toBe('settings')

    const phone = acuiCreateDefaultToolbarPresetMap(undefined, 'phone')
    expect(phone.get('layer')?.label).toBe('toolbar.layerShort')
    expect(phone.get('annotation')?.label).toBe('toolbar.annotationShort')
  })

  it('preserves live layout children when expanding the layout preset', () => {
    const items = acuiResolveToolbarItems({
      items: [{ preset: 'layout' }]
    })
    expect(items).toHaveLength(1)
    expect(items[0].id).toBe('layout')
    expect(acuiIsDynamicToolbarChildren(items[0])).toBe(true)
    expect(items[0].childrenUi).toBe('menu')
  })

  it('keeps separators when filtering by open mode', () => {
    const items = acuiResolveToolbarItems({
      items: [
        { preset: 'select' },
        acuiCreateToolbarSeparator(),
        { preset: 'annotation' }
      ]
    })
    const visible = acuiFilterVisibleToolbarItems(items, AcEdOpenMode.Read)
    expect(visible.some(item => item.type === 'separator')).toBe(true)
    expect(visible.some(item => item.id === 'select')).toBe(true)
    expect(visible.some(item => item.id === 'annotation')).toBe(false)
  })
})
