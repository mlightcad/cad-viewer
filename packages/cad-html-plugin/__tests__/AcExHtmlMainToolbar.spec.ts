/** @jest-environment jsdom */

import './helpers/installTextCodecs'

import { TextDecoder, TextEncoder } from 'util'

Object.assign(globalThis, { TextDecoder, TextEncoder })

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
Object.assign(globalThis, { ResizeObserver: ResizeObserverStub })

jest.mock('../src/AcExHtmlSimpleViewerUi', () => {
  const openMode = jest.requireActual(
    '../../cad-simple-viewer/src/editor/view/AcEdOpenMode.ts'
  )
  const toolbar = jest.requireActual(
    '../../cad-simple-viewer/src/ui/toolbar/AcUiToolbar.ts'
  )
  const utils = jest.requireActual(
    '../../cad-simple-viewer/src/ui/toolbar/toolbarItemUtils.ts'
  )
  const styles = jest.requireActual(
    '../../cad-simple-viewer/src/ui/toolbar/AcUiToolbarStyles.ts'
  )
  return {
    AcEdOpenMode: openMode.AcEdOpenMode,
    AcUiToolbar: toolbar.AcUiToolbar,
    acuiCopyDynamicToolbarChildren: utils.acuiCopyDynamicToolbarChildren,
    acuiEnsureToolbarStyles: styles.acuiEnsureToolbarStyles
  }
})

import type { AcExHtmlI18n } from '@mlightcad/cad-html-core'

import {
  acexHtmlCreateMainToolbarItems,
  type AcExHtmlMainToolbarHandlers,
  setupAcExHtmlMainToolbar
} from '../src/AcExHtmlMainToolbar'

function fakeI18n(): AcExHtmlI18n {
  return {
    locale: 'en',
    t: (key: string) => key,
    setLocale: jest.fn(),
    setOnChange: jest.fn(),
    applyToDocument: jest.fn()
  } as unknown as AcExHtmlI18n
}

function fakeHandlers(): AcExHtmlMainToolbarHandlers {
  return {
    toggle3DOrbit: jest.fn(),
    is3DOrbit: () => false,
    canOrbit3D: () => true,
    setNavMode: jest.fn(),
    fit: jest.fn(),
    fitSmart: jest.fn(),
    restoreSavedView: jest.fn(),
    cancelZoomWindow: jest.fn(),
    toggleLayerDrawer: jest.fn(),
    switchLayout: jest.fn(),
    setMeasureMode: jest.fn(),
    toggleMeasurePanel: jest.fn(),
    toggleMeasureVisibility: jest.fn(),
    isMeasureVisible: () => true,
    clearMeasurements: jest.fn(),
    importMeasurements: jest.fn(),
    exportMeasurements: jest.fn(),
    setMarkupMode: jest.fn(),
    toggleMarkupPanel: jest.fn(),
    toggleMarkupVisibility: jest.fn(),
    isMarkupVisible: () => true,
    clearMarkups: jest.fn(),
    importMarkups: jest.fn(),
    exportMarkups: jest.fn(),
    applyTheme: jest.fn(),
    getTheme: () => 'dark',
    switchBackground: jest.fn(),
    openMouseBindings: jest.fn()
  }
}

describe('AcExHtmlMainToolbar readiness', () => {
  afterEach(() => {
    document.body.replaceChildren()
  })

  it('exposes mouse-button settings in the settings menu', () => {
    const handlers = fakeHandlers()
    const items = acexHtmlCreateMainToolbarItems({
      host: document.createElement('div'),
      i18n: fakeI18n(),
      viewerMode: 'view',
      exportLayouts: false,
      layouts: [],
      getActiveLayoutBtrId: () => '1',
      handlers
    })
    const settings = items.find(item => item.id === 'settings')
    const mouse = settings?.children?.find(item => item.id === 'mouse-bindings')
    expect(mouse).toBeDefined()
    mouse?.action?.()
    expect(handlers.openMouseBindings).toHaveBeenCalledTimes(1)
  })

  it('disables measure and annotation until geometry and OSNAP are ready', () => {
    const readiness = { geometry: false, osnap: false }
    const items = acexHtmlCreateMainToolbarItems({
      host: document.createElement('div'),
      i18n: fakeI18n(),
      viewerMode: 'measure',
      exportLayouts: false,
      layouts: [],
      getActiveLayoutBtrId: () => '1',
      handlers: fakeHandlers(),
      readiness
    })

    const measure = items.find(item => item.id === 'measure')
    const annotation = items.find(item => item.id === 'annotation')
    expect(measure?.disabled).toEqual(expect.any(Function))
    expect(annotation?.disabled).toEqual(expect.any(Function))

    const measureDisabled = measure?.disabled as () => boolean
    const annotationDisabled = annotation?.disabled as () => boolean

    expect(measureDisabled()).toBe(true)
    expect(annotationDisabled()).toBe(true)

    readiness.geometry = true
    expect(measureDisabled()).toBe(true)
    expect(annotationDisabled()).toBe(true)

    readiness.osnap = true
    expect(measureDisabled()).toBe(false)
    expect(annotationDisabled()).toBe(false)
  })

  it('keeps the whole toolbar disabled until geometry is ready', () => {
    const host = document.createElement('div')
    document.body.appendChild(host)

    const toolbar = setupAcExHtmlMainToolbar({
      host,
      i18n: fakeI18n(),
      viewerMode: 'measure',
      enable3DNavigation: true,
      exportLayouts: false,
      layouts: [],
      getActiveLayoutBtrId: () => '1',
      handlers: fakeHandlers()
    })

    const root = host.querySelector('.ml-ex-ui-toolbar')
    expect(root?.classList.contains('is-disabled')).toBe(true)
    expect(toolbar.getReadiness()).toEqual({ geometry: false, osnap: false })

    expect(
      host.querySelector<HTMLButtonElement>('[data-toolbar-item-id="measure"]')
        ?.disabled
    ).toBe(true)
    expect(
      host.querySelector<HTMLButtonElement>('[data-toolbar-item-id="orbit-3d"]')
        ?.disabled
    ).toBe(true)

    toolbar.setGeometryReady(true)
    expect(root?.classList.contains('is-disabled')).toBe(false)
    expect(
      host.querySelector<HTMLButtonElement>('[data-toolbar-item-id="settings"]')
        ?.disabled
    ).toBe(false)
    expect(
      host.querySelector<HTMLButtonElement>('[data-toolbar-item-id="orbit-3d"]')
        ?.disabled
    ).toBe(false)
    expect(
      host.querySelector<HTMLButtonElement>('[data-toolbar-item-id="measure"]')
        ?.disabled
    ).toBe(true)
    expect(
      host.querySelector<HTMLButtonElement>(
        '[data-toolbar-item-id="annotation"]'
      )?.disabled
    ).toBe(true)

    toolbar.setOsnapReady(true)
    expect(
      host.querySelector<HTMLButtonElement>('[data-toolbar-item-id="measure"]')
        ?.disabled
    ).toBe(false)
    expect(
      host.querySelector<HTMLButtonElement>(
        '[data-toolbar-item-id="annotation"]'
      )?.disabled
    ).toBe(false)

    toolbar.destroy()
  })

  it('exposes saved and smart-extents zoom children', () => {
    const items = acexHtmlCreateMainToolbarItems({
      host: document.createElement('div'),
      i18n: fakeI18n(),
      viewerMode: 'measure',
      exportLayouts: false,
      layouts: [],
      getActiveLayoutBtrId: () => '1',
      handlers: fakeHandlers()
    })
    const zoom = items.find(item => item.id === 'zoom')
    const childIds = zoom?.children?.map(child => child.id) ?? []
    expect(childIds).toEqual(
      expect.arrayContaining([
        'zoom-saved',
        'zoom-extent',
        'zoom-smart-extents',
        'zoom-window'
      ])
    )
    expect(childIds).not.toContain('zoom-original')
  })

  it('exposes a model-space-only 3D orbit toggle', () => {
    let orbitEnabled = false
    let modelSpace = true
    const handlers = {
      ...fakeHandlers(),
      toggle3DOrbit: jest.fn(() => {
        orbitEnabled = !orbitEnabled
      }),
      is3DOrbit: () => orbitEnabled,
      canOrbit3D: () => modelSpace
    }
    const items = acexHtmlCreateMainToolbarItems({
      host: document.createElement('div'),
      i18n: fakeI18n(),
      viewerMode: 'measure',
      enable3DNavigation: true,
      exportLayouts: false,
      layouts: [],
      getActiveLayoutBtrId: () => '1',
      handlers
    })
    const orbit = items.find(item => item.id === 'orbit-3d')

    expect(orbit?.label).toBe('toolbar.orbit3D')
    expect(orbit?.toggle?.getValue()).toBe(false)
    expect(orbit?.disabled).toEqual(expect.any(Function))
    expect((orbit?.disabled as () => boolean)()).toBe(false)

    orbit?.toggle?.off.action?.()
    expect(handlers.toggle3DOrbit).toHaveBeenCalledTimes(1)
    expect(orbit?.toggle?.getValue()).toBe(true)
    expect(orbit?.toggle?.on.label).toBe('toolbar.view2D')

    modelSpace = false
    expect((orbit?.disabled as () => boolean)()).toBe(true)
  })

  it.each([undefined, false])(
    'omits orbit controls without the export opt-in (%s)',
    enable3DNavigation => {
      const options = {
        host: document.createElement('div'),
        i18n: fakeI18n(),
        viewerMode: 'view' as const,
        enable3DNavigation,
        exportLayouts: false,
        layouts: [],
        getActiveLayoutBtrId: () => '1',
        handlers: fakeHandlers()
      }
      const items = acexHtmlCreateMainToolbarItems(options)

      expect(items.some(item => item.id === 'orbit-3d')).toBe(false)
      expect(items.some(item => item.id === 'zoom')).toBe(true)
      expect(items.some(item => item.id === 'pan')).toBe(true)
    }
  )
})
