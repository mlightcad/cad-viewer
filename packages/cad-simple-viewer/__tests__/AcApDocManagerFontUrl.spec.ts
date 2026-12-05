const mockFontLoaderInstances: MockAcApFontLoader[] = []

class MockAcApFontLoader {
  private _baseUrl = ''
  load = jest.fn(() => Promise.resolve())
  avaiableFonts = []
  fontLoader = {}
  getAvaiableFonts = jest.fn(async () => [])

  constructor() {
    mockFontLoaderInstances.push(this)
  }

  get baseUrl() {
    return this._baseUrl
  }

  set baseUrl(value: string) {
    this._baseUrl = value
  }
}

const mockInitialize = jest.fn()
const mockSetRenderMode = jest.fn()
const mockGetRenderMode = jest.fn(() => 'worker')
const mockSetDefaultFonts = jest.fn(() => Promise.resolve())
const mockSetLazyFontLoading = jest.fn(() => Promise.resolve())
const mockSetAwaitFontsBeforeDraw = jest.fn(() => Promise.resolve())
const mockSetFontUrl = jest.fn()
const mockLoadFonts = jest.fn(() => Promise.resolve([]))

jest.mock('../src/app/AcApFontLoader', () => ({
  AcApFontLoader: MockAcApFontLoader
}))

jest.mock('@mlightcad/three-renderer', () => ({
  AcTrMTextRenderer: {
    getInstance: jest.fn(() => ({
      initialize: mockInitialize,
      setRenderMode: mockSetRenderMode,
      getRenderMode: mockGetRenderMode,
      setDefaultFonts: mockSetDefaultFonts,
      setLazyFontLoading: mockSetLazyFontLoading,
      setAwaitFontsBeforeDraw: mockSetAwaitFontsBeforeDraw,
      setFontUrl: mockSetFontUrl,
      loadFonts: mockLoadFonts
    })),
    resetInstance: jest.fn()
  }
}))

jest.mock('../src/view', () => ({
  AcTrView2d: jest.fn().mockImplementation(() => ({
    container: {},
    editor: {
      clearScriptInputs: jest.fn(),
      enqueueScriptInputs: jest.fn(),
      inputManager: {
        isMobilePromptOpen: false,
        mobileChrome: {
          prepareAccessory: jest.fn(),
          clearAccessory: jest.fn()
        },
        sessionAccessoryHost: {
          host: {},
          type: 'desktop'
        },
        selectionSessionAccessory: null
      }
    },
    renderer: {},
    clear: jest.fn(),
    zoomToFitDrawing: jest.fn(),
    zoomToSmartExtents: jest.fn(),
    zoomTo: jest.fn(),
    ensureLayoutView: jest.fn(),
    bindDrawDatabase: jest.fn(),
    syncDisplaySysVars: jest.fn(),
    captureSessionState: jest.fn(() => ({})),
    restoreSessionState: jest.fn(),
    beginNewSession: jest.fn(() => ({})),
    stopAnimationLoop: jest.fn(),
    disposeSessionState: jest.fn(),
    selectionSet: { ids: [], clear: jest.fn(), add: jest.fn() }
  }))
}))

jest.mock('../src/app/AcApDocument', () => ({
  AcApDocument: jest.fn().mockImplementation(() => ({
    isReusableUntitled: true,
    destroy: jest.fn(),
    openMode: 0,
    database: {
      events: {
        openProgress: {
          addEventListener: jest.fn()
        }
      },
      ltscale: 1,
      celtscale: 1,
      lwdisplay: false,
      extents: {
        isEmpty: jest.fn(() => true)
      },
      tables: {
        blockTable: {
          modelSpace: {
            objectId: 'model-space'
          }
        }
      },
      currentSpaceId: 'model-space'
    }
  }))
}))

jest.mock('../src/app/AcApXrefManager', () => ({
  AcApXrefManager: {
    instance: {
      clearAll: jest.fn()
    }
  }
}))

jest.mock('../src/app/AcApProgress', () => ({
  AcApProgress: jest.fn().mockImplementation(() => ({
    hide: jest.fn(),
    show: jest.fn(),
    setMessage: jest.fn()
  }))
}))

jest.mock('../src/app/AcApContext', () => ({
  AcApContext: jest.fn().mockImplementation((view, doc) => ({
    view,
    doc,
    suspend: jest.fn(),
    resume: jest.fn(),
    dispose: jest.fn()
  }))
}))

jest.mock('../src/plugin/AcApPluginManager', () => ({
  AcApPluginManager: jest.fn().mockImplementation(() => ({
    unloadAllPlugins: jest.fn(() => Promise.resolve()),
    setContext: jest.fn(),
    loadPluginsFromConfig: jest.fn(() =>
      Promise.resolve({ loaded: [], failed: [] })
    ),
    loadPluginsFromFolder: jest.fn(() =>
      Promise.resolve({ loaded: [], failed: [] })
    )
  }))
}))

jest.mock('../src/ui/AcUiDrawStyleSessionAccessory', () => ({
  AcUiDrawStyleSessionAccessory: jest.fn().mockImplementation(() => ({
    setActiveKind: jest.fn(),
    createSessionAccessory: jest.fn(),
    dispose: jest.fn()
  }))
}))

jest.mock('../src/editor/input/ui/AcEdDesktopSessionAccessoryChrome', () => ({
  AcEdDesktopSessionAccessoryChrome: jest.fn().mockImplementation(() => ({
    dispose: jest.fn()
  }))
}))

jest.mock('../src/command/measure/AcApRegisterMeasureCommands', () => ({
  registerMeasureCommands: jest.fn()
}))

jest.mock('../src/command/markup/AcApRegisterMarkupCommands', () => ({
  registerMarkupCommands: jest.fn()
}))

jest.mock('../src/command/AcApInstallDrawStyleSessionAccessory', () => ({
  acapInstallDrawStyleSessionAccessory: jest.fn(),
  acapGetDrawStyleSessionAccessory: jest.fn()
}))

jest.mock('../src/editor', () => ({
  AcEdCommandStack: jest.fn().mockImplementation(() => ({
    addCommand: jest.fn(),
    lookupGlobalCmd: jest.fn(),
    lookupLocalCmd: jest.fn(),
    searchCommandsByPrefix: jest.fn(),
    cancelActive: jest.fn(() => Promise.resolve())
  })),
  AcEdOpenMode: {
    Read: 0
  },
  eventBus: {
    emit: jest.fn()
  }
}))

jest.mock('../src/command', () => {
  const commandNames = [
    'AcApAboutCmd',
    'AcApArcCmd',
    'AcApArrayCloseCmd',
    'AcApArrayCmd',
    'AcApArrayEditCmd',
    'AcApArrayPathCmd',
    'AcApArrayPolarCmd',
    'AcApArrayRectCmd',
    'AcApCacheFontCmd',
    'AcApCircleCmd',
    'AcApClearMarkupsCmd',
    'AcApClearMeasurementsCmd',
    'AcApCloseCmd',
    'AcApCommandLineCmd',
    'AcApCommandLineHideCmd',
    'AcApConvertToBmpCmd',
    'AcApConvertToDxfCmd',
    'AcApConvertToJpgCmd',
    'AcApConvertToPngCmd',
    'AcApEntityPreviewCmd',
    'AcApCopyCmd',
    'AcApCopyBaseCmd',
    'AcApCopyClipCmd',
    'AcApCutClipCmd',
    'AcApPasteBlockCmd',
    'AcApPasteClipCmd',
    'AcApPasteOrigCmd',
    'AcApDimAlignedCmd',
    'AcApDimAngularCmd',
    'AcApDimArcCmd',
    'AcApDimBaselineCmd',
    'AcApDimContinueCmd',
    'AcApDimDiameterCmd',
    'AcApDimLinearCmd',
    'AcApDimOrdinateCmd',
    'AcApDimRadiusCmd',
    'AcApEllipseCmd',
    'AcApObjectScaleCmd',
    'AcApEraseCmd',
    'AcApExplodeCmd',
    'AcApExtendCmd',
    'AcApFilletCmd',
    'AcApChamferCmd',
    'AcApJoinCmd',
    'AcApDashBSearchCmd',
    'AcApDashGroupCmd',
    'AcApGroupCmd',
    'AcApGroupEditCmd',
    'AcApHideObjectsCmd',
    'AcApHatchCmd',
    'AcApImageAttachCmd',
    'AcApInsertCmd',
    'AcApLayerCloseCmd',
    'AcApLayerCmd',
    'AcApLayerCurCmd',
    'AcApLayerDelCmd',
    'AcApLayerFreezeCmd',
    'AcApLayerIsoCmd',
    'AcApLayerLockCmd',
    'AcApLayerOnCmd',
    'AcApLayerPCmd',
    'AcApLayerThawCmd',
    'AcApLayerUnisoCmd',
    'AcApLayerUnlockCmd',
    'AcApLayoffCmd',
    'AcApLeaderCmd',
    'AcApLineCmd',
    'AcApLogCmd',
    'AcApMLeaderCmd',
    'AcApMLeaderEditCmd',
    'AcApMarkupArrowCmd',
    'AcApMarkupCalloutCmd',
    'AcApMarkupCircleCmd',
    'AcApMarkupCloudCmd',
    'AcApMarkupExportCmd',
    'AcApMarkupHighlightCmd',
    'AcApMarkupImportCmd',
    'AcApMarkupLineCmd',
    'AcApMarkupRectCmd',
    'AcApMarkupStampCmd',
    'AcApMarkupTextCmd',
    'AcApMarkupVisibilityCmd',
    'AcApMeasureAngleCmd',
    'AcApMeasureArcCmd',
    'AcApMeasureAreaCmd',
    'AcApMeasureContinuousCmd',
    'AcApMeasureDistanceCmd',
    'AcApMeasurementExportCmd',
    'AcApMeasurementImportCmd',
    'AcApMeasurementVisibilityCmd',
    'AcApMeasurePointCmd',
    'AcApMLineCmd',
    'AcApMirrorCmd',
    'AcApMoveCmd',
    'AcApMTextCmd',
    'AcApOffsetCmd',
    'AcApOpenCmd',
    'AcApPanCmd',
    'AcApPointCmd',
    'AcApPolygonCmd',
    'AcApPolylineCmd',
    'AcApQNewCmd',
    'AcApRayCmd',
    'AcApReadingModeCmd',
    'AcApRectCmd',
    'AcApRegenCmd',
    'AcApRevCloudCmd',
    'AcApRedoCmd',
    'AcApRibbonCmd',
    'AcApRibbonCloseCmd',
    'AcApRotateCmd',
    'AcApScaleCmd',
    'AcApSelectCmd',
    'AcApShortCutToolbarCmd',
    'AcApShortCutToolbarHideCmd',
    'AcApSketchCmd',
    'AcApSplineCmd',
    'AcApSwitchBgCmd',
    'AcApSysVarCmd',
    'AcApTrimCmd',
    'AcApUcsCmd',
    'AcApUndoCmd',
    'AcApUngroupCmd',
    'AcApUnisolateObjectsCmd',
    'AcApViewRestoreCmd',
    'AcApXAttachCmd',
    'AcApXLineCmd',
    'AcApZoomCmd'
  ]
  return {
    ...Object.fromEntries(
      commandNames.map(name => [
        name,
        jest.fn().mockImplementation(() => ({ trigger: jest.fn() }))
      ])
    ),
    acapBindMarkupSession: jest.fn(),
    acapInstallMarkupSessionBootstrap: jest.fn(),
    acapInstallRibbonStateSync: jest.fn(),
    acapDisposeMarkupSession: jest.fn(),
    resetMarkupSession: jest.fn(),
    resetMeasurementSession: jest.fn()
  }
})

jest.mock('@mlightcad/data-model', () => ({
  AcCmColor: jest.fn(),
  AcCmEventManager: jest.fn().mockImplementation(() => ({
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatch: jest.fn()
  })),
  AcDbDatabaseConverterManager: {
    instance: {
      register: jest.fn()
    }
  },
  AcDbFileType: {
    DXF: 'DXF',
    DWG: 'DWG'
  },
  // AcApDocManager → OptionsCmd → OptionsDialog → SettingManager evaluates
  // DEFAULT_VALUES.osnapModes at module load; keep the enum + mask helper here.
  AcDbOsnapMode: {
    EndPoint: 1,
    MidPoint: 2,
    Center: 3,
    Node: 4,
    Quadrant: 5,
    Intersection: 6,
    Insertion: 7,
    Perpendicular: 8,
    Tangent: 9,
    Nearest: 10,
    Centroid: 11
  },
  acdbOsnapModesToMask: (modes: number[]) =>
    modes.reduce((mask, mode) => mask | (1 << (mode - 1)), 0),
  AcDbSystemVariables: {
    CANNOSCALE: 'CANNOSCALE',
    ANNOALLVISIBLE: 'ANNOALLVISIBLE'
  },
  AcDbSysVarManager: {
    instance: jest.fn(() => ({
      getAllDescriptors: jest.fn(() => []),
      getDescriptor: jest.fn(() => undefined),
      registerVar: jest.fn(),
      events: {
        sysVarChanged: {
          addEventListener: jest.fn(),
          removeEventListener: jest.fn(),
          dispatch: jest.fn()
        }
      }
    }))
  },
  AcGeBox2d: jest.fn(),
  acdbHostApplicationServices: jest.fn(() => ({})),
  log: {
    error: jest.fn(),
    info: jest.fn(),
    warn: jest.fn()
  }
}))

import { AcApDocManager } from '../src/app/AcApDocManager'
import { acapDisposeNotificationService } from '../src/app/notification'

describe('AcApDocManager initialization', () => {
  beforeEach(() => {
    ;(AcApDocManager as unknown as { _instance: unknown })._instance = undefined
    acapDisposeNotificationService()
    mockFontLoaderInstances.length = 0
    mockInitialize.mockClear()
    mockSetRenderMode.mockClear()
    mockGetRenderMode.mockClear()
    mockGetRenderMode.mockReturnValue('worker')
    mockSetDefaultFonts.mockClear()
    mockSetLazyFontLoading.mockClear()
    mockSetAwaitFontsBeforeDraw.mockClear()
    mockSetFontUrl.mockClear()
    mockLoadFonts.mockClear()
    mockLoadFonts.mockResolvedValue([])
  })

  it.each([
    ['default', undefined, true],
    ['disabled', false, false]
  ])(
    'applies %s entity hover settings to both views',
    (_description, option, expected) => {
      AcApDocManager.createInstance({
        simpleUi: false,
        entityHoverEnabled: option
      })
      const manager = AcApDocManager.instance

      expect(manager.entityHoverEnabled).toBe(expected)
      expect(manager.mainView.entityHoverEnabled).toBe(expected)

      manager.entityHoverEnabled = !expected
      const splitView = manager.ensureSplitView({} as HTMLElement)
      expect(splitView.entityHoverEnabled).toBe(!expected)

      manager.entityHoverEnabled = expected
      expect(manager.mainView.entityHoverEnabled).toBe(expected)
      expect(splitView.entityHoverEnabled).toBe(expected)
    }
  )

  it('configures the font loader to download fonts from the custom base URL', async () => {
    const baseUrl = 'https://cdn.example.com/cad-data/'

    const manager = AcApDocManager.createInstance({
      simpleUi: false,
      baseUrl
    })

    await manager?.loadFonts(['simkai'])

    expect(mockFontLoaderInstances[0].baseUrl).toBe(`${baseUrl}fonts/`)
    expect(mockFontLoaderInstances[0].load).toHaveBeenCalledWith(['simkai'])
  })

  it('syncs the default fonts preset to the mtext renderer after worker init', () => {
    AcApDocManager.createInstance({ simpleUi: false })

    expect(mockInitialize).toHaveBeenCalled()
    expect(mockSetDefaultFonts).toHaveBeenCalledWith(['simsun', 'hztxt'])
    expect(mockSetFontUrl).toHaveBeenCalled()
  })

  it('configures main-thread mtext rendering before initializing workers', () => {
    AcApDocManager.createInstance({
      simpleUi: false,
      useMainThreadDraw: true
    })

    expect(mockSetRenderMode).toHaveBeenCalledWith('main')
    expect(mockInitialize).toHaveBeenCalled()
    expect(mockSetRenderMode.mock.invocationCallOrder[0]).toBeLessThan(
      mockInitialize.mock.invocationCallOrder[0]
    )
  })
})

describe('AcApDocManager preset fonts for open', () => {
  beforeEach(() => {
    ;(AcApDocManager as unknown as { _instance: unknown })._instance = undefined
    acapDisposeNotificationService()
    mockGetRenderMode.mockReset()
    mockGetRenderMode.mockReturnValue('worker')
    mockLoadFonts.mockReset()
    mockLoadFonts.mockResolvedValue([])
  })

  it('loads the full preset into all workers and reuses the promise', async () => {
    const manager = AcApDocManager.createInstance({ simpleUi: false })
    mockLoadFonts.mockClear()

    const first = manager!.ensurePresetFontsForOpen()
    const second = manager!.ensurePresetFontsForOpen()
    expect(first).toBe(second)

    await first

    expect(mockLoadFonts).toHaveBeenCalledTimes(1)
    const call = mockLoadFonts.mock.calls[0] as unknown as [
      string[],
      { scope?: string } | undefined
    ]
    const names = call[0]
    const options = call[1]
    expect(names.length).toBeGreaterThan(0)
    expect(names).toEqual(expect.arrayContaining(['simsun', 'hztxt', 'amgdt']))
    expect(options).toEqual({ scope: 'all' })
    expect(manager!.lastPresetFontsForOpen).toEqual(names)
  })

  it('loads preset via FontManager.requestFonts in main-thread mode', async () => {
    const { FontManager } = await import('@mlightcad/mtext-renderer')
    const requestFonts = jest
      .spyOn(FontManager.instance, 'requestFonts')
      .mockResolvedValue([])
    mockGetRenderMode.mockReturnValue('main')

    const manager = AcApDocManager.createInstance({
      simpleUi: false,
      useMainThreadDraw: true
    })
    mockLoadFonts.mockClear()
    requestFonts.mockClear()

    await manager!.ensurePresetFontsForOpen()

    expect(mockLoadFonts).not.toHaveBeenCalled()
    expect(requestFonts).toHaveBeenCalledTimes(1)
    const requested = requestFonts.mock.calls[0][0] as readonly string[]
    expect(requested.length).toBeGreaterThan(0)
    requestFonts.mockRestore()
  })

  it('kicks ensurePresetFontsForOpen from onBeforeOpenDocument without awaiting it', () => {
    const manager = AcApDocManager.createInstance({ simpleUi: false })
    let ensureCalled = false
    let ensureSettled = false
    let settleTimer: ReturnType<typeof setTimeout> | undefined
    ;(
      manager as unknown as { ensurePresetFontsForOpen: () => Promise<void> }
    ).ensurePresetFontsForOpen = () => {
      ensureCalled = true
      return new Promise<void>(resolve => {
        settleTimer = setTimeout(() => {
          ensureSettled = true
          resolve()
        }, 50)
      })
    }
    ;(
      manager as unknown as {
        _openFileProgress: { setSeeThroughOverlay: (v: boolean) => void }
      }
    )._openFileProgress.setSeeThroughOverlay = jest.fn()
    ;(
      manager as unknown as {
        _openFileProfiler: { begin: (db: unknown) => void }
      }
    )._openFileProfiler.begin = jest.fn()
    ;(
      manager as unknown as {
        onBeforeOpenDocument: (options?: unknown, replace?: boolean) => void
      }
    ).onBeforeOpenDocument({}, false)

    expect(ensureCalled).toBe(true)
    // Open continues while preset load is still in flight.
    expect(ensureSettled).toBe(false)
    if (settleTimer) clearTimeout(settleTimer)
  })

  it('does not preload preset fonts when opening the blank new-drawing template', async () => {
    const manager = AcApDocManager.createInstance({ simpleUi: false })
    const internals = manager as unknown as {
      ensurePresetFontsForOpen: () => Promise<void>
      ensureOpenSession: () => Promise<boolean>
      beginOpenProgress: () => void
      onAfterOpenDocument: () => void
      _openFileProgress: {
        setSeeThroughOverlay: (v: boolean) => void
        beginOpen: (db: unknown) => Promise<void>
      }
      _openFileProfiler: { begin: (db: unknown) => void }
      context: {
        doc: {
          database: unknown
          openUri: () => Promise<boolean>
          resetNewDocumentIdentity: () => void
        }
      }
    }
    const ensure = jest.fn(() => Promise.resolve())
    internals.ensurePresetFontsForOpen = ensure
    internals.ensureOpenSession = async () => true
    internals.beginOpenProgress = jest.fn()
    internals.onAfterOpenDocument = jest.fn()
    internals._openFileProgress.setSeeThroughOverlay = jest.fn()
    internals._openFileProgress.beginOpen = jest.fn(async () => undefined)
    internals._openFileProfiler.begin = jest.fn()
    internals.context.doc.openUri = jest.fn(async () => true)
    internals.context.doc.resetNewDocumentIdentity = jest.fn()

    await manager!.newDocument()

    // The template has no text: fonts load lazily when text is first drawn.
    expect(ensure).not.toHaveBeenCalled()
  })
})

describe('AcApDocManager disableExport', () => {
  beforeEach(() => {
    ;(AcApDocManager as unknown as { _instance: unknown })._instance = undefined
    acapDisposeNotificationService()
  })

  it('defaults to enabling export commands', () => {
    const manager = AcApDocManager.createInstance({ simpleUi: false })
    expect(manager?.disableExport).toBe(false)

    const addCommand = (
      manager!.commandManager as unknown as { addCommand: jest.Mock }
    ).addCommand
    const registered = addCommand.mock.calls.map(
      (call: unknown[]) => call[1] as string
    )
    expect(registered).toContain('cdxf')
    expect(registered).toContain('pngout')
    expect(registered).toContain('jpgout')
    expect(registered).toContain('bmpout')
  })

  it('skips built-in export commands when disableExport is true', () => {
    const manager = AcApDocManager.createInstance({
      simpleUi: false,
      disableExport: true
    })
    expect(manager?.disableExport).toBe(true)

    const addCommand = (
      manager!.commandManager as unknown as { addCommand: jest.Mock }
    ).addCommand
    const registered = addCommand.mock.calls.map(
      (call: unknown[]) => call[1] as string
    )
    expect(registered).not.toContain('cdxf')
    expect(registered).not.toContain('pngout')
    expect(registered).not.toContain('jpgout')
    expect(registered).not.toContain('bmpout')
    expect(registered).toContain('open')
  })
})

describe('AcApDocManager document sessions', () => {
  beforeEach(() => {
    ;(AcApDocManager as unknown as { _instance: unknown })._instance = undefined
    acapDisposeNotificationService()
  })

  it('starts with one document session', () => {
    const manager = AcApDocManager.createInstance({ simpleUi: false })
    expect(manager?.documentCount).toBe(1)
    expect(manager?.documents).toHaveLength(1)
    expect(manager?.mdiActiveDocument).toBe(manager?.curDocument)
    expect(manager?.activeSessionId).toMatch(/^doc-/)
  })

  it('activateDocument is a no-op for the current document', async () => {
    const manager = AcApDocManager.createInstance({ simpleUi: false })
    await expect(manager!.activateDocument(manager!.curDocument)).resolves.toBe(
      true
    )
    expect(manager!.documentCount).toBe(1)
  })

  it('closeDocument on the last drawing keeps one untitled session', async () => {
    const manager = AcApDocManager.createInstance({ simpleUi: false })
    const first = manager!.curDocument
    await manager!.closeDocument()
    expect(manager!.documentCount).toBe(1)
    expect(manager!.curDocument).not.toBe(first)
  })
})
