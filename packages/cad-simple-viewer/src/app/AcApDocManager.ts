import {
  AcCmColor,
  AcCmEventManager,
  AcDbDatabase,
  acdbHostApplicationServices,
  AcDbOpenDatabaseOptions,
  AcDbSystemVariables,
  AcDbSysVarManager,
  AcGeBox2d,
  log
} from '@mlightcad/data-model'
import { FontManager } from '@mlightcad/mtext-renderer'
import { AcTrMTextRenderer } from '@mlightcad/three-renderer'

import {
  acapGetDrawStyleSessionAccessory,
  acapInstallDrawStyleSessionAccessory
} from '../command/AcApDrawStyleSession.js'
import { AcApOptionsCmd } from '../command/AcApOptionsCmd.js'
import { AcApShadeModeCmd } from '../command/AcApShadeModeCmd.js'
import { AcApUcsiconCmd } from '../command/AcApUcsiconCmd.js'
import { AcApVsCurrentCmd } from '../command/AcApVsCurrentCmd.js'
import {
  AcApAboutCmd,
  AcApArcCmd,
  AcApArrayCloseCmd,
  AcApArrayCmd,
  AcApArrayEditCmd,
  AcApArrayPathCmd,
  AcApArrayPolarCmd,
  AcApArrayRectCmd,
  acapBindMarkupSession,
  AcApCacheFontCmd,
  AcApChamferCmd,
  AcApCircleCmd,
  AcApCloseCmd,
  AcApCommandLineCmd,
  AcApCommandLineHideCmd,
  AcApConvertToBmpCmd,
  AcApConvertToDxfCmd,
  AcApConvertToJpgCmd,
  AcApConvertToPngCmd,
  AcApCopyBaseCmd,
  AcApCopyClipCmd,
  AcApCopyCmd,
  AcApCutClipCmd,
  AcApDashBSearchCmd,
  AcApDashGroupCmd,
  AcApDimAlignedCmd,
  AcApDimAngularCmd,
  AcApDimArcCmd,
  AcApDimBaselineCmd,
  AcApDimContinueCmd,
  AcApDimDiameterCmd,
  AcApDimLinearCmd,
  AcApDimOrdinateCmd,
  AcApDimRadiusCmd,
  acapDisposeMarkupSession,
  AcApEllipseCmd,
  AcApEntityPreviewCmd,
  AcApEraseCmd,
  AcApExplodeCmd,
  AcApExtendCmd,
  AcApFilletCmd,
  AcApGroupCmd,
  AcApGroupEditCmd,
  AcApHatchCmd,
  AcApHideObjectsCmd,
  AcApImageAttachCmd,
  AcApInsertCmd,
  acapInstallMarkupSessionBootstrap,
  acapInstallRibbonStateSync,
  AcApJoinCmd,
  AcApLayerCloseCmd,
  AcApLayerCmd,
  AcApLayerCurCmd,
  AcApLayerDelCmd,
  AcApLayerFreezeCmd,
  AcApLayerIsoCmd,
  AcApLayerLockCmd,
  AcApLayerOnCmd,
  AcApLayerPCmd,
  AcApLayerThawCmd,
  AcApLayerUnisoCmd,
  AcApLayerUnlockCmd,
  AcApLayoffCmd,
  AcApLeaderCmd,
  AcApLineCmd,
  AcApLogCmd,
  AcApMirrorCmd,
  AcApMLeaderCmd,
  AcApMLeaderEditCmd,
  AcApMLineCmd,
  AcApMoveCmd,
  AcApMTextCmd,
  AcApObjectScaleCmd,
  AcApOffsetCmd,
  AcApOpenCmd,
  AcApPanCmd,
  AcApPasteBlockCmd,
  AcApPasteClipCmd,
  AcApPasteOrigCmd,
  AcApPointCmd,
  AcApPolygonCmd,
  AcApPolylineCmd,
  AcApQNewCmd,
  AcApRayCmd,
  AcApReadingModeCmd,
  AcApRectCmd,
  AcApRedoCmd,
  AcApRegenCmd,
  AcApRevCloudCmd,
  AcApRibbonCloseCmd,
  AcApRibbonCmd,
  AcApRotateCmd,
  AcApScaleCmd,
  AcApSelectCmd,
  AcApShortCutToolbarCmd,
  AcApShortCutToolbarHideCmd,
  AcApSketchCmd,
  AcApSplineCmd,
  AcApSwitchBgCmd,
  AcApSysVarCmd,
  AcApTrimCmd,
  AcApUcsCmd,
  AcApUndoCmd,
  AcApUngroupCmd,
  AcApUnisolateObjectsCmd,
  AcApViewRestoreCmd,
  AcApXAttachCmd,
  AcApXLineCmd,
  AcApZoomCmd,
  resetMarkupSession,
  resetMeasurementSession
} from '../command/index.js'
import { registerMarkupCommands } from '../command/markup/AcApRegisterMarkupCommands.js'
import { registerMeasureCommands } from '../command/measure/AcApRegisterMeasureCommands.js'
import { AcApStretchCmd } from '../command/modify/AcApStretchCmd.js'
import { acapRegisterTrimExtendSysVars } from '../command/modify/AcApTrimExtendSysVars.js'
import { AcApTxt2MtxtCmd } from '../command/modify/AcApTxt2MtxtCmd.js'
import {
  AcEdCalculateSizeCallback,
  AcEdCommand,
  AcEdCommandStack,
  AcEdOpenMode,
  eventBus
} from '../editor/index.js'
import { AcApPluginManager } from '../plugin/AcApPluginManager.js'
import {
  acapCollectPaperViewportsBox,
  acapResolveLayoutFrameBox
} from '../util/AcApLayoutViewFraming.js'
import { acapResolveOpenFileType } from '../util/acapResolveOpenFileType.js'
import {
  isScriptQuitCommand,
  parseScriptLines
} from '../util/AcApScriptParser.js'
import { acapWithSecondaryDatabase } from '../util/AcApSecondaryDatabase.js'
import type { AcApCompareDisplayOptions } from '../view/AcApCompareDisplay.js'
import type { AcTrLayout } from '../view/AcTrLayout.js'
import { AcTrView2d } from '../view/index.js'
import { AcApBusyIndicator } from './AcApBusyIndicator.js'
import { AcApClipboard } from './AcApClipboard.js'
import { acapBindCommandServices } from './AcApCommandServices.js'
import { AcApContext } from './AcApContext.js'
import { AcApDocSession } from './AcApDocSession.js'
import {
  ACAP_DEFAULT_DOCS_BASE_URL,
  acapSetDocsBaseUrl
} from './AcApDocsUrl.js'
import { AcApDocument } from './AcApDocument.js'
import { AcApFontLoader } from './AcApFontLoader.js'
import { acapHealModelLayoutLink } from './acapHealModelLayoutLink.js'
import {
  AcApOpenDatabaseOptions,
  AcApOpenViewMode
} from './AcApOpenDatabaseOptions.js'
import {
  acapInstallOpenFileDialog,
  type AcApOpenDocumentDefaultsResolver,
  acapUninstallOpenFileDialog,
  acapUpdateOpenFileDialogOptions
} from './AcApOpenFileDialog.js'
import { AcApOpenFileProfiler } from './AcApOpenFileProfiler.js'
import { AcApOpenFileProgressController } from './AcApOpenFileProgressController.js'
import {
  checkWebworkerReadiness,
  DEFAULT_WEBWORKER_FILE_URLS,
  resetWebworkerReadinessCache
} from './AcApWebworkerReadiness.js'
import { AcApXrefManager } from './AcApXrefManager.js'
import {
  AcApDataSourceManager,
  AcApLocalDataSource,
  AcApUrlDataSource
} from './dataSource/index.js'
import {
  acapDisposeNotificationService,
  acapInstallNotificationService,
  type AcUiNotificationBellPlacement
} from './notification/index.js'
import { syncCurrentSpaceFromTileMode } from './syncCurrentSpaceFromTileMode.js'

const DEFAULT_BASE_URL = 'https://cdn.jsdelivr.net/gh/mlightcad/cad-data@main'
/** Default ISO drawing template loaded by {@link AcApDocManager.newDocument}. */
const DEFAULT_NEW_DRAWING_TEMPLATE = 'templates/acadiso.dxf'
/**
 * Built-in command alias table used when users do not provide explicit alias overrides.
 *
 * Rules:
 * - Key is the command global name in uppercase.
 * - Value is one or more aliases in uppercase.
 * - This table is intentionally partial; commands not listed here simply have no default aliases.
 *
 * Notes:
 * - Runtime lookup is case-insensitive because all aliases are normalized to uppercase.
 * - User-provided aliases in `AcApDocManagerOptions.commandAliases` have higher priority
 *   and will fully replace the defaults for the same command name.
 */
const DEFAULT_COMMAND_ALIASES: Record<string, string[]> = {
  ARC: ['A'],
  CIRCLE: ['C'],
  ELLIPSE: ['EL'],
  ERASE: ['E'],
  EXPLODE: ['X'],
  FILLET: ['F'],
  CHAMFER: ['CHA'],
  JOIN: ['J'],
  EXTEND: ['EX'],
  TRIM: ['TR'],
  GROUP: ['G'],
  '-GROUP': ['-G'],
  DIMLINEAR: ['DLI'],
  DIMALIGNED: ['DAL', 'DIMALI'],
  DIMRADIUS: ['DRA', 'DIMRAD'],
  DIMDIAMETER: ['DDI', 'DIMDIA'],
  DIMANGULAR: ['DAN', 'DIMANG'],
  DIMARC: ['DAR'],
  DIMORDINATE: ['DOR'],
  DIMCONTINUE: ['DCO'],
  DIMBASELINE: ['DBA'],
  MEASUREDISTANCE: ['DI', 'DIST'],
  MEASUREAREA: ['AA', 'AREA'],
  MEASUREANGLE: ['ANG'],
  HATCH: ['H'],
  '-HATCH': ['-H'],
  IMAGEATTACH: ['IAT'],
  '-INSERT': ['I', '-I'],
  XATTACH: ['XA'],
  XREF: ['XR'],
  LAYER: ['LA'],
  '-LAYER': ['-LA'],
  LINE: ['L'],
  LEADER: ['LE'],
  MLEADER: ['MLD'],
  MLINE: ['ML'],
  MLEADEREDIT: ['MLE'],
  MTEXT: ['T', 'MT'],
  TXT2MTXT: ['T2M'],
  MOVE: ['M'],
  OFFSET: ['O'],
  COPY: ['CO', 'CP'],
  COPYBASE: ['CB'],
  ARRAY: ['AR'],
  PROPERTIES: ['PR', 'PROPS', 'CH', 'MO'],
  MIRROR: ['MI'],
  ROTATE: ['RO'],
  SCALE: ['SC'],
  STRETCH: ['S'],
  // OPEN has no acad.pgp alias (Ctrl+O); OP is OPTIONS in AutoCAD.
  OPTIONS: ['OP'],
  PAN: ['P'],
  POINT: ['PO'],
  POLYGON: ['POL'],
  PLINE: ['PL'],
  // RAY has no acad.pgp alias; RA is REDRAWALL in AutoCAD.
  RECTANG: ['REC'],
  REGEN: ['RE'],
  // SELECT has no acad.pgp alias; SE is DSETTINGS in AutoCAD.
  SPLINE: ['SPL'],
  UNITS: ['UN'],
  XLINE: ['XL'],
  ZOOM: ['Z'],
  UNDO: ['U'],
  REDO: ['REDO'],
  READINGMODE: ['RM'],
  SHADEMODE: ['SHADE'],
  VSCURRENT: ['VS']
}

/**
 * Event arguments for document-related events.
 */
export interface AcDbDocumentEventArgs {
  /** The document involved in the event */
  doc: AcApDocument
  /** The access mode used for the document open lifecycle */
  mode: AcEdOpenMode
}

/**
 * Defines URLs for Web Worker JavaScript bundles used by the CAD viewer.
 *
 * Each entry points to a standalone worker script responsible for
 * off-main-thread processing such as file parsing or text rendering.
 */
export interface AcApWebworkerFiles {
  /**
   * Optional URL of a Web Worker that parses DWG files.
   *
   * The viewer does **not** register a DWG converter by default (LibreDWG is
   * GPL). Hosts that opt into DWG support should register their own converter
   * (e.g. `@mlightcad/libredwg-converter`) and may pass this URL so readiness
   * checks can verify the worker script is reachable.
   */
  dwgParser?: string | URL

  /**
   * URL of the Web Worker bundle responsible for rendering MTEXT entities.
   *
   * This worker handles MTEXT layout, formatting, and glyph processing
   * independently from the main rendering thread.
   */
  mtextRender?: string | URL
}

/** AutoCAD-era default font fallback chain used when glyphs are missing. */
const DEFAULT_FONTS_PRESET = 'modern' as const

/**
 * Options for creating AcApDocManager instance
 */
export interface AcApDocManagerOptions {
  /**
   * Optional HTML container element for rendering. If not provided, a new container will be created
   */
  container?: HTMLElement
  /**
   * Width of the canvas element. If not provided, use container's width
   */
  width?: number
  /**
   * Height of the canvas element. If not provided, use container's height
   */
  height?: number
  /**
   * The flag whether to auto resize canvas when container size changed. Default is false.
   */
  autoResize?: boolean
  /**
   * Base URL to load resources (such as fonts annd drawing templates) needed
   */
  baseUrl?: string
  /**
   * The flag whether to use main thread or webwork to render drawing.
   * - true: use main thread to render drawing. This approach take less memory and take longer time to show
   *         rendering results.
   * - false: use web worker to render drawing. This approach take more memory and take shorter time to show
   *         rendering results.
   */
  useMainThreadDraw?: boolean

  /**
   * When `true`, eagerly preload the modern fallback font chain at viewer
   * init via {@link AcApDocManager.loadDefaultFonts}. Default is `false`:
   * fonts load on demand through {@link FontManager.lazyFontLoading}.
   */
  preloadDefaultFonts?: boolean
  /**
   * URLs for Web Worker JavaScript bundles used by the CAD viewer.
   */
  webworkerFileUrls?: AcApWebworkerFiles

  /**
   * When true, verify worker script URLs via HEAD requests after initialization.
   * The result is exposed through {@link AcApDocManager.workersReady} and the
   * `workersReady` event. Defaults to false.
   */
  checkWorkersOnInit?: boolean

  /**
   * Host element for the busy overlay (e.g. HTML export spinner).
   * Set to the viewer shell so the mask covers ribbon, toolbars, and status bar.
   * Defaults to the canvas container when omitted.
   */
  busyIndicatorHost?: HTMLElement

  /**
   * Configuration for automatic plugin loading.
   *
   * Plugins can be loaded automatically during initialization from:
   * - A configuration array of plugin instances or factory functions
   * - A folder path with a list of plugin files to load
   *
   * @example
   * ```typescript
   * // Load plugins from configuration
   * AcApDocManager.createInstance({
   *   plugins: {
   *     fromConfig: [
   *       new MyPlugin1(),
   *       () => new MyPlugin2()
   *     ]
   *   }
   * });
   *
   * // Load plugins from folder
   * AcApDocManager.createInstance({
   *   plugins: {
   *     fromFolder: {
   *       folderPath: './plugins',
   *       pluginList: ['Plugin1.js', 'Plugin2.js'],
   *       continueOnError: true
   *     }
   *   }
   * });
   * ```
   */
  plugins?: {
    /**
     * Load plugins from a configuration array.
     * Each item can be a plugin instance or a factory function that returns a plugin.
     */
    fromConfig?: Array<
      | import('../plugin/AcApPlugin.js').AcApPlugin
      | (() => import('../plugin/AcApPlugin.js').AcApPlugin)
    >
    /**
     * Load plugins from a folder using dynamic imports.
     */
    fromFolder?: {
      /** Path to the folder containing plugin files */
      folderPath: string
      /** List of plugin file names to load */
      pluginList: string[]
      /** Continue loading other plugins if one fails (default: false) */
      continueOnError?: boolean
    }
  }

  /**
   * Absolute root URL for localized user-guide pages (trailing slash optional).
   * Used by {@link acapDocsUrl} for in-app help links (e.g. mobile magnifier).
   * Defaults to {@link ACAP_DEFAULT_DOCS_BASE_URL} when omitted.
   *
   * @example
   * ```typescript
   * AcApDocManager.createInstance({
   *   docsBaseUrl: 'https://example.com/my-product/docs/'
   * })
   * ```
   */
  docsBaseUrl?: string

  /**
   * Optional command alias overrides.
   *
   * Key is command global name, value is one alias or alias list.
   * If a command is not configured here, built-in default aliases are used.
   *
   * @example
   * ```typescript
   * commandAliases: {
   *   LINE: ['L', 'LN'],
   *   CIRCLE: 'CI'
   * }
   * ```
   */
  commandAliases?: Record<string, string | string[]>

  /**
   * When false, the built-in OPEN command file picker is not installed.
   * Defaults to true.
   */
  builtinOpenFileDialog?: boolean

  /**
   * When true, drawing export commands are not registered (`cdxf`, `pngout`,
   * `jpgout`, `bmpout`, and host UI / lazy plugins for HTML, PDF, SVG export).
   * Defaults to false (export remains enabled).
   *
   * Useful for deployments that must hide export entry points. This is a
   * product/UX gate, not a DRM boundary: drawing data still exists in memory.
   */
  disableExport?: boolean

  /**
   * Whether idle pointer movement detects and highlights CAD entities and
   * emits hover details. Selection and command previews remain available.
   * Defaults to `true`; change it later via {@link AcApDocManager.entityHoverEnabled}.
   */
  entityHoverEnabled?: boolean

  /**
   * Default options for files opened through the built-in OPEN command dialog.
   *
   * Can be updated later via {@link AcApDocManager.setOpenDocumentDefaults}.
   */
  openDocumentDefaults?: AcApOpenDocumentDefaultsResolver

  /**
   * Built-in notification center (font missing, unsupported entities, etc.).
   *
   * Notifications are scoped per document session (MDI). The default DOM UI is
   * positioned relative to the canvas host, not the browser window.
   *
   * - omitted / `true`: install event bridge + default DOM bell UI
   * - `false`: do not install bridge or UI (host handles events itself)
   * - `{ showDefaultUi: false }`: bridge only — host should call
   *   {@link acapSetNotificationCenter} to supply UI (as cad-viewer does)
   */
  notificationCenter?:
    | boolean
    | {
        /**
         * Host for the default bell/panel. Defaults to the active view canvas
         * container (`curView.container`).
         */
        host?: HTMLElement
        /** When false, skip the built-in DOM UI. Default true. */
        showDefaultUi?: boolean
        /**
         * Corner for the built-in notification bell.
         *
         * When omitted: phone `top-right`, pad / desktop `bottom-right`.
         * Change later with {@link acapSetNotificationUiPlacement}.
         */
        placement?: AcUiNotificationBellPlacement
      }

  /**
   * Built-in plain-DOM toolbar + dock palette chrome (formerly
   * Built-in plain-DOM chrome (toolbar + dock palettes).
   *
   * - omitted / `true`: enable with default toolbar/dock options
   * - `false`: do not load (use for `cad-editor`, CLI, headless)
   * - object: enable with those {@link AcUiSimpleUiOptions}
   */
  simpleUi?:
    | boolean
    | import('../ui/AcUiSimpleUiOptions.js').AcUiSimpleUiOptions
}

/**
 * Document manager that handles CAD document lifecycle and provides the main entry point for the CAD viewer.
 *
 * This singleton class manages:
 * - Document creation and opening (from URLs or file content)
 * - View and context management
 * - Command registration and execution
 * - Font loading for text rendering
 * - Event handling for document lifecycle
 *
 * The manager follows a singleton pattern to ensure only one instance manages the application state.
 */
export class AcApDocManager {
  /** Open document sessions (MDI). The shared view shows {@link _activeSession}. */
  private _sessions: AcApDocSession[] = []
  /** Drawing clipboard shared by every open document (COPYCLIP / PASTECLIP). */
  private readonly _clipboard = new AcApClipboard()
  /** Session currently bound to the shared view and working database. */
  private _activeSession!: AcApDocSession
  /** View created at construct time (left pane in split layout). */
  private _mainView!: AcTrView2d
  /**
   * Optional second canvas for split comparison. Each document keeps its
   * scene on its own renderer — scenes are never moved between views.
   */
  private _splitView?: AcTrView2d
  /** Session whose canvas currently owns the open-file overlay. */
  private _openingSession?: AcApDocSession
  /** Monotonic id suffix for {@link AcApDocSession.id}. */
  private _nextSessionId = 1
  /** Font loader for managing CAD text fonts */
  private _fontLoader: AcApFontLoader
  /** Base URL to get fonts, templates, and example files */
  private _baseUrl: string
  /** Host element for the busy overlay (e.g. HTML export spinner). */
  private _busyIndicatorHost: HTMLElement
  /** Busy overlay for long-running command operations */
  private _busyIndicator: AcApBusyIndicator
  /** Open-file progress overlay and event normalization */
  private _openFileProgress: AcApOpenFileProgressController
  /** Optional OPENPROF session profiler (console stage timings) */
  private _openFileProfiler = new AcApOpenFileProfiler()
  /** Command manager */
  private _commandManager: AcEdCommandStack
  /** Plugin manager */
  private _pluginManager: AcApPluginManager
  /** Resolved when built-in simple UI chrome finishes loading (or skipped). */
  private _simpleUiReady: Promise<
    import('../ui/AcApSimpleUiChrome.js').AcApSimpleUiChrome | undefined
  > = Promise.resolve(undefined)
  /** Built-in simple UI chrome when {@link simpleUi} is enabled. */
  private _simpleUiChrome?: import('../ui/AcApSimpleUiChrome.js').AcApSimpleUiChrome
  /** Data source manager (local, URL, cloud plugins) */
  private _dataSourceManager: AcApDataSourceManager
  /**
   * Alias overrides provided by caller options.
   *
   * Storage format:
   * - Key: normalized command global name (uppercase)
   * - Value: normalized alias list (uppercase, deduplicated)
   *
   * The map is prepared once during manager initialization and reused when
   * registering built-in and system-variable commands.
   */
  private _commandAliasOverrides: Map<string, string[]>
  /** Default options for the built-in OPEN file dialog */
  private _openDocumentDefaults?: AcApOpenDocumentDefaultsResolver
  /** Whether drawing export commands and related UI entry points are disabled */
  private _disableExport: boolean
  /** Singleton instance */
  private static _instance?: AcApDocManager
  /** Worker URLs configured at initialization */
  private _webworkerFileUrls?: AcApWebworkerFiles
  /** Cached worker readiness; null until checked, then true or false */
  private _workersReady: boolean | null = null
  /** In-flight worker readiness check */
  private _workersReadyCheckPromise?: Promise<boolean>
  /** Monotonically increasing counter used to generate overlay ids */
  private _nextOverlayId = 1
  /**
   * In-flight / completed preset (default+symbol) font load started at open.
   * Reused across opens so IndexedDB/mesh parse is not repeated.
   */
  private _presetFontsForOpenPromise: Promise<void> | null = null
  /** Names last requested by {@link ensurePresetFontsForOpen} (OPENPROF). */
  private _lastPresetFontsForOpen: string[] = []

  /** Events fired during document lifecycle */
  public readonly events = {
    /** Fired before a document starts opening */
    documentToBeOpened: new AcCmEventManager<AcDbDocumentEventArgs>(),
    /** Fired when a new document is created */
    documentCreated: new AcCmEventManager<AcDbDocumentEventArgs>(),
    /** Fired when a document becomes active */
    documentActivated: new AcCmEventManager<AcDbDocumentEventArgs>(),
    /** Fired before a document is activated */
    documentToBeActivated: new AcCmEventManager<AcDbDocumentEventArgs>(),
    /** Fired before a document is closed and destroyed */
    documentToBeDestroyed: new AcCmEventManager<AcDbDocumentEventArgs>(),
    /** Fired after a document has been closed */
    documentDestroyed: new AcCmEventManager<AcDbDocumentEventArgs>(),
    /** Fired when a worker readiness check completes */
    workersReady: new AcCmEventManager<{ ready: boolean }>()
  }

  /**
   * Private constructor for singleton pattern.
   *
   * Creates an empty document with a 2D view and sets up the application context.
   * Registers default commands and creates an example document.
   *
   * @param options -Options for creating AcApDocManager instance
   * @private
   */
  private constructor(options: AcApDocManagerOptions = {}) {
    this._baseUrl = options.baseUrl ?? DEFAULT_BASE_URL
    acapSetDocsBaseUrl(options.docsBaseUrl ?? ACAP_DEFAULT_DOCS_BASE_URL)
    this._commandAliasOverrides = this.normalizeCommandAliasConfig(
      options.commandAliases
    )
    this._openDocumentDefaults = options.openDocumentDefaults
    this._disableExport = options.disableExport === true
    if (options.useMainThreadDraw) {
      AcTrMTextRenderer.getInstance().setRenderMode('main')
    } else {
      AcTrMTextRenderer.getInstance().setRenderMode('worker')
    }
    FontManager.instance.setDefaultFonts(DEFAULT_FONTS_PRESET)
    FontManager.instance.lazyFontLoading = true
    FontManager.instance.awaitFontsBeforeDraw = true
    void AcTrMTextRenderer.getInstance().setLazyFontLoading(true)
    void AcTrMTextRenderer.getInstance().setAwaitFontsBeforeDraw(true)

    // Create one empty drawing
    const doc = new AcApDocument()

    const initialSize = options.container?.getBoundingClientRect() ?? {
      width: 300,
      height: 150
    }
    const callback: AcEdCalculateSizeCallback = () => {
      if (options.autoResize) {
        const container = options.container
        if (container) {
          return {
            width: Math.max(1, Math.floor(container.clientWidth)),
            height: Math.max(1, Math.floor(container.clientHeight))
          }
        }
        const box = options.container?.getBoundingClientRect()
        return {
          width: Math.max(1, Math.floor(box?.width ?? initialSize.width)),
          height: Math.max(1, Math.floor(box?.height ?? initialSize.height))
        }
      } else {
        return {
          width: options.width ?? initialSize.width,
          height: options.height ?? initialSize.height
        }
      }
    }
    const view = new AcTrView2d({
      container: options.container,
      calculateSizeCallback: callback
    })
    view.entityHoverEnabled = options.entityHoverEnabled ?? true
    this._mainView = view
    const context = new AcApContext(view, doc)
    this._activeSession = new AcApDocSession(
      `doc-${this._nextSessionId++}`,
      context
    )
    this._sessions = [this._activeSession]
    // Hard value import keeps the factory alive under narrow package sideEffects.
    acapInstallMarkupSessionBootstrap()
    acapBindMarkupSession(this._activeSession.id)

    this._fontLoader = new AcApFontLoader()
    // Share one DefaultFontLoader cache between UI catalog and on-demand draws.
    FontManager.instance.setFontLoader(this._fontLoader.fontLoader)
    const fontsUrl = this.resolveFontsBaseUrl()
    this._fontLoader.baseUrl = fontsUrl
    FontManager.instance.baseUrl = fontsUrl
    // Always push the URL into AcTrMTextRenderer (workers). DefaultFontLoader
    // skips onFontUrlChanged when the value equals its built-in default, which
    // would leave workers on an unset/stale font base URL.
    AcTrMTextRenderer.getInstance().setFontUrl(fontsUrl)
    this.installFontFileLoadTimeout()
    acdbHostApplicationServices().workingDatabase = doc.database
    // Bind the empty drawing's model space after workingDatabase is set so
    // worldToScreen / UCS icon have a layout camera during the first db.read.
    this.setActiveLayout(view, doc.database)

    this._commandManager = new AcEdCommandStack()
    this.registerCommands()
    // Keep read-only RIBBONSTATE aligned with isShowRibbon (RIBBON /
    // RIBBONCLOSE, status-bar toggle, simple-UI session override).
    acapInstallRibbonStateSync()
    // Annotative display depends on CANNOSCALE / ANNOALLVISIBLE; redraw when
    // either changes (status bar, command line, or script).
    AcDbSysVarManager.instance().events.sysVarChanged.addEventListener(args => {
      const name = args.name.toUpperCase()
      if (
        name === AcDbSystemVariables.CANNOSCALE ||
        name === AcDbSystemVariables.ANNOALLVISIBLE
      ) {
        this.regen()
      }
    })
    this._pluginManager = new AcApPluginManager(
      this.context,
      this._commandManager
    )
    this._dataSourceManager = new AcApDataSourceManager()
    this._dataSourceManager.register(new AcApLocalDataSource())
    this._dataSourceManager.register(new AcApUrlDataSource())
    const busyHost = options.busyIndicatorHost ?? view.container
    this._busyIndicatorHost = busyHost
    this._openFileProgress = new AcApOpenFileProgressController(busyHost)
    this._openFileProgress.setSceneBusyGate(() => {
      const view = this.openProgressView
      // Progressive open hides at CONVERSION END (see-through path) and does
      // not use this gate. Default open keeps "Rendering drawing ..." until
      // entity convert and deferred glyph jobs both finish.
      return view.isProcessingEntities
    })
    this._openFileProgress.setOnHidden(() => this.onOpenProgressHidden())
    this._busyIndicator = new AcApBusyIndicator(busyHost)
    acapBindCommandServices({
      showMessage: (message, type, msgKey) =>
        this.editor.showMessage(message, type, msgKey),
      showBusyIndicator: message => this.showBusyIndicator(message),
      hideBusyIndicator: () => this.hideBusyIndicator(),
      withBusyIndicator: (work, message) =>
        this.withBusyIndicator(work, message)
    })

    this.events.documentToBeOpened.addEventListener(() => {
      this._openFileProgress.reset()
    })
    this.bindOpenProgress(doc)
    this.events.documentCreated.dispatch({
      doc,
      mode: doc.openMode
    })

    if (options.preloadDefaultFonts) {
      void this.loadDefaultFonts()
    }
    this._webworkerFileUrls = options.webworkerFileUrls
    this.registerWorkers(options.webworkerFileUrls)
    if (options.checkWorkersOnInit) {
      void this.areWorkersReady()
    }
    // Load plugins asynchronously (don't await to avoid blocking initialization)
    this.loadPlugins(options.plugins).catch(error => {
      log.error('[AcApDocManager] Error loading plugins:', error)
    })

    acapInstallOpenFileDialog({
      enabled: options.builtinOpenFileDialog !== false,
      getOpenDocumentDefaults: () => this.resolveOpenDocumentDefaults()
    })

    if (options.notificationCenter !== false) {
      const ncOptions =
        typeof options.notificationCenter === 'object'
          ? options.notificationCenter
          : {}
      acapInstallNotificationService(this, {
        host: ncOptions.host,
        showDefaultUi: ncOptions.showDefaultUi !== false,
        placement: ncOptions.placement,
        enableBridge: true
      })
    }

    if (options.simpleUi !== false) {
      const simpleUiOptions =
        typeof options.simpleUi === 'object' ? options.simpleUi : {}
      this._simpleUiReady = this.loadSimpleUi(simpleUiOptions)
    }
  }

  /**
   * Creates the singleton instance with an optional canvas element.
   *
   * This method should be called before accessing the `instance` property
   * if you want to provide a specific canvas element.
   *
   * @param options -Options for creating AcApDocManager instance
   * @returns The singleton instance
   */
  static createInstance(options: AcApDocManagerOptions = {}) {
    if (AcApDocManager._instance == null) {
      AcApDocManager._instance = new AcApDocManager(options)
    }
    return this._instance
  }

  /**
   * Checks whether configured worker scripts are reachable without creating an
   * {@link AcApDocManager} instance.
   */
  static checkWebworkerReadiness(
    webworkerFileUrls?: AcApWebworkerFiles
  ): Promise<boolean> {
    return checkWebworkerReadiness(webworkerFileUrls)
  }

  /**
   * Gets the singleton instance of the document manager.
   * Throw one exception if the instance isn't created yet.
   *
   * @returns The singleton document manager instance
   */
  static get instance() {
    if (!AcApDocManager._instance) {
      throw new Error('AcApDocManager instance is not created yet!')
    }
    return AcApDocManager._instance
  }

  /**
   * Returns the singleton when {@link createInstance} has finished, otherwise
   * `undefined`. Safe to call while the constructor is still running.
   */
  static tryGetInstance(): AcApDocManager | undefined {
    return AcApDocManager._instance
  }

  /**
   * Destroy the view and unload all plugins
   */
  async destroy() {
    // Abort progressive convert before plugins/documents go away so in-flight
    // entity commits do not read a torn-down singleton.
    this._mainView.abortConversion()
    this._splitView?.abortConversion()

    // Chrome is no longer an AcApPlugin; tear it down before plugins/docs.
    const chrome = await this._simpleUiReady.catch(() => undefined)
    chrome?.dispose(this._commandManager)
    this._simpleUiChrome = undefined
    this._simpleUiReady = Promise.resolve(undefined)

    await this._pluginManager.unloadAllPlugins()
    for (const session of [...this._sessions]) {
      session.context.dispose()
      session.doc.destroy()
      if (session.viewState) {
        this.curView.disposeSessionState(session.viewState)
      }
    }
    this._sessions = []
    this._splitView?.dispose()
    this._splitView = undefined
    this._mainView.dispose()
    acapUninstallOpenFileDialog()
    acapDisposeNotificationService()
    AcTrMTextRenderer.resetInstance()
    resetWebworkerReadinessCache()
    AcApDocManager._instance = undefined
  }

  /**
   * Last worker readiness result for this manager, or null if not checked yet.
   */
  get workersReady(): boolean | null {
    return this._workersReady
  }

  /**
   * Returns true when all configured worker files are reachable.
   *
   * Uses HEAD requests internally. A successful result is cached on this
   * instance for fast subsequent calls; failures update {@link workersReady}
   * to false but can be retried. The underlying URL probe does not cache
   * failures, so transient network errors can recover on a later call.
   */
  areWorkersReady(): Promise<boolean> {
    if (this._workersReady === true) {
      return Promise.resolve(true)
    }

    if (!this._workersReadyCheckPromise) {
      this._workersReadyCheckPromise = checkWebworkerReadiness(
        this._webworkerFileUrls
      )
        .then(ready => {
          this._workersReady = ready
          this._workersReadyCheckPromise = undefined
          this.events.workersReady.dispatch({ ready })
          return ready
        })
        .catch(() => {
          this._workersReady = false
          this._workersReadyCheckPromise = undefined
          this.events.workersReady.dispatch({ ready: false })
          return false
        })
    }

    return this._workersReadyCheckPromise
  }

  /**
   * Gets the current application context.
   *
   * The context binds the current document with its associated view.
   *
   * @returns The current application context
   */
  get context() {
    return this._activeSession.context
  }

  /**
   * Open document sessions in tab order.
   */
  get documents(): AcApDocument[] {
    return this._sessions.map(session => session.doc)
  }

  /**
   * Number of open documents.
   */
  get documentCount() {
    return this._sessions.length
  }

  /**
   * Session id of the active document, for host UI tabs.
   */
  get activeSessionId() {
    return this._activeSession.id
  }

  /**
   * Returns the document at `index`, or undefined when out of range.
   *
   * @param index - Zero-based tab order.
   */
  document(index: number): AcApDocument | undefined {
    return this._sessions[index]?.doc
  }

  /**
   * Finds the session that owns `doc`.
   *
   * @param doc - Document to look up.
   */
  sessionFor(doc: AcApDocument): AcApDocSession | undefined {
    return this._sessions.find(session => session.doc === doc)
  }

  /**
   * Gets the drawing clipboard used by COPYCLIP, CUTCLIP, COPYBASE and the
   * PASTE* commands.
   *
   * It is shared by every open document so objects can be pasted into another
   * drawing.
   */
  get clipboard() {
    return this._clipboard
  }

  /**
   * Gets the currently open CAD document.
   *
   * Same as {@link mdiActiveDocument} — the document bound to the shared view.
   *
   * @returns The current document instance
   */
  get curDocument() {
    return this.context.doc
  }

  /**
   * Gets the currently active document.
   *
   * @returns The current active document
   */
  get mdiActiveDocument() {
    return this._activeSession.doc
  }

  /**
   * Makes `doc` the command target.
   *
   * When both documents already have their own canvas (split view), scenes
   * stay in place. When they share one canvas (tab MDI), the current scene is
   * parked and the target is restored.
   *
   * @param doc - Document to activate.
   * @returns `false` when `doc` is not an open session.
   */
  async activateDocument(doc: AcApDocument): Promise<boolean> {
    const session = this.sessionFor(doc)
    if (!session) {
      return false
    }
    if (session === this._activeSession) {
      return true
    }

    const targetView = session.context.view as AcTrView2d
    const currentView = this._activeSession.context.view as AcTrView2d
    if (this._openingSession && targetView === currentView) {
      return false
    }

    await this._commandManager.cancelActive()
    this.events.documentToBeActivated.dispatch({
      doc,
      mode: doc.openMode
    })
    if (targetView === currentView) {
      this.parkActiveSession()
      this._activeSession = session
      session.context.resume()
      if (session.viewState) {
        this.curView.restoreSessionState(session.viewState)
        session.viewState = undefined
      }
    } else {
      if (this._activeSession !== this._openingSession) {
        this._activeSession.context.suspend()
      }
      this._activeSession = session
      session.context.resume()
    }
    acapBindMarkupSession(session.id)
    acdbHostApplicationServices().workingDatabase = doc.database
    this._pluginManager.setContext(session.context)
    this.curView.bindDrawDatabase(doc.database)
    // Bind the view to the session's currentSpaceId before documentActivated
    // so layout tabs snapshot the correct active layout.
    this.setActiveLayout()
    this.curView.syncDisplaySysVars(doc.database)
    this.events.documentActivated.dispatch({
      doc,
      mode: doc.openMode
    })
    if (!this._openingSession) {
      this.syncProgressOverlayHost()
    }
    return true
  }

  /**
   * Canvas created with {@link createInstance} (left pane in a split layout).
   */
  get mainView(): AcTrView2d {
    return this._mainView
  }

  /**
   * Second canvas created by {@link ensureSplitView}, if any.
   */
  get splitView(): AcTrView2d | undefined {
    return this._splitView
  }

  /**
   * Whether idle pointer hover detection is enabled in all viewer panes.
   * Disabling it clears active hover highlights and details without changing
   * selection. Newly created split views inherit this value.
   */
  get entityHoverEnabled(): boolean {
    return this._mainView.entityHoverEnabled
  }
  set entityHoverEnabled(value: boolean) {
    this._mainView.entityHoverEnabled = value
    if (this._splitView) this._splitView.entityHoverEnabled = value
  }

  /**
   * Creates a second WebGL view in `container` for side-by-side comparison.
   *
   * Each document is converted into one view and stays there. Use
   * {@link openDocument}'s `view` argument to open a file into this canvas,
   * and {@link activateDocument} to choose which side receives commands.
   *
   * @param container - Host element for the second canvas.
   */
  ensureSplitView(container: HTMLElement): AcTrView2d {
    if (!this._splitView) {
      this._splitView = new AcTrView2d({
        container,
        calculateSizeCallback: () => ({
          width: Math.max(1, container.clientWidth),
          height: Math.max(1, container.clientHeight)
        })
      })
      this._splitView.entityHoverEnabled = this._mainView.entityHoverEnabled
      // Each viewer owns its chrome. Install the same draw-style session
      // accessory (and its floating shortcut toolbar) the main view gets, so
      // side-by-side panes show and hide their shortcut toolbar together via
      // the shared setting, mirroring the command line.
      acapInstallDrawStyleSessionAccessory({
        view: this._splitView,
        commandManager: this._commandManager
      })
    } else if (this._splitView.container !== container) {
      container.appendChild(this._splitView.container)
    }
    return this._splitView
  }

  /**
   * @deprecated Use {@link ensureSplitView} and open each file into its own view.
   *
   * @param container - Host element for the second canvas.
   */
  attachSatelliteView(container: HTMLElement, _doc?: AcApDocument): boolean {
    this.ensureSplitView(container)
    return true
  }

  /**
   * @deprecated Split canvases keep rendering; there is nothing to detach.
   */
  detachSatelliteView() {
    return
  }

  /**
   * Document currently shown on the split canvas, if a session is bound to it.
   */
  get satelliteDocument(): AcApDocument | undefined {
    if (!this._splitView) {
      return undefined
    }
    return this._sessions.find(
      session => session.context.view === this._splitView
    )?.doc
  }

  /**
   * Closes `doc`, or the active document when omitted.
   *
   * Closing the last document replaces it with a new untitled drawing.
   *
   * @param doc - Document to close; defaults to {@link curDocument}.
   * @returns `false` when `doc` is not an open session.
   */
  async closeDocument(doc?: AcApDocument): Promise<boolean> {
    const target = doc ?? this.curDocument
    const session = this.sessionFor(target)
    if (!session) {
      return false
    }

    await this._commandManager.cancelActive()
    this.events.documentToBeDestroyed.dispatch({
      doc: target,
      mode: target.openMode
    })

    const wasActive = session === this._activeSession
    const index = this._sessions.indexOf(session)

    if (this._sessions.length === 1) {
      this.resetActiveSessionToUntitled(session)
      this.events.documentDestroyed.dispatch({
        doc: target,
        mode: target.openMode
      })
      this.events.documentCreated.dispatch({
        doc: this.curDocument,
        mode: this.curDocument.openMode
      })
      this.events.documentActivated.dispatch({
        doc: this.curDocument,
        mode: this.curDocument.openMode
      })
      return true
    }

    if (wasActive) {
      this.parkActiveSession()
    }

    session.context.dispose()
    target.destroy()
    this.clearSessionOverlays(session)
    acapDisposeMarkupSession(session.id)
    const closedView = session.context.view as AcTrView2d
    if (session.viewState) {
      closedView.disposeSessionState(session.viewState)
      session.viewState = undefined
    } else {
      closedView.clear()
    }
    this._sessions.splice(index, 1)
    this.events.documentDestroyed.dispatch({
      doc: target,
      mode: target.openMode
    })

    if (wasActive) {
      const next = this._sessions[Math.min(index, this._sessions.length - 1)]
      await this.activateDocument(next.doc)
    }
    return true
  }

  /**
   * Gets the current 2D view used to display the drawing.
   *
   * @returns The current 2D view instance
   */
  get curView() {
    return this.context.view as AcTrView2d
  }

  /**
   * Gets the editor instance for handling user input.
   *
   * @returns The current editor instance
   */
  get editor() {
    return this.context.view.editor
  }

  /**
   * Gets command manager to look up and register commands
   *
   * @returns The command manager
   */
  get commandManager() {
    return this._commandManager
  }

  /**
   * Gets plugin manager to load and unload plugins
   *
   * @returns The plugin manager
   */
  get pluginManager() {
    return this._pluginManager
  }

  /**
   * Built-in simple UI chrome when {@link AcApDocManagerOptions.simpleUi} is
   * enabled; `undefined` until {@link simpleUiReady} resolves or when opted out.
   */
  get simpleUi() {
    return this._simpleUiChrome
  }

  /**
   * Resolves when built-in simple UI chrome has finished loading, or with
   * `undefined` when {@link AcApDocManagerOptions.simpleUi} is `false`.
   */
  get simpleUiReady() {
    return this._simpleUiReady
  }

  /**
   * Gets data source manager for opening drawings from local, URL, or cloud.
   *
   * @returns The data source manager
   */
  get dataSourceManager() {
    return this._dataSourceManager
  }

  /**
   * Color / font-size session accessory for measurement and markup drawing.
   */
  get drawStyleSessionAccessory() {
    return acapGetDrawStyleSessionAccessory(this._mainView)
  }

  /**
   * Base URL to load fonts
   */
  get baseUrl() {
    return this._baseUrl
  }

  /**
   * Whether drawing export commands (and host export UI) are disabled.
   * Set via {@link AcApDocManagerOptions.disableExport}; defaults to false.
   */
  get disableExport() {
    return this._disableExport
  }

  /**
   * Resolves colors for creating new entities.
   *
   * Returns:
   * - `entityColor`: the resolved RGB color (24-bit) to use for newly created entities.
   * - `layerColor`: the current layer's resolved RGB color (24-bit).
   */
  resolveColors(): { entityColor: number; layerColor: number } {
    const db = this.curDocument.database
    const layer = db.tables.layerTable.getAt(db.clayer)
    const layerColorValue = this.resolveColorToRgb(layer?.color)

    let resolved: AcCmColor | undefined = db.cecolor
    if (resolved?.isByLayer) {
      resolved = layer?.color
    }

    return {
      entityColor: this.resolveColorToRgb(resolved),
      layerColor: layerColorValue
    }
  }

  /**
   * Resolves an AcCmColor into a 24-bit RGB number.
   * Falls back to ACI 7 when the color is ByLayer/ByBlock or undefined.
   */
  private resolveColorToRgb(color?: AcCmColor): number {
    if (
      !color ||
      color.isByLayer ||
      color.isByBlock ||
      (color.isByACI && color.colorIndex === 7)
    ) {
      return this.resolveAci7ForBackground()
    }
    const rgbValue = color.RGB
    return rgbValue ?? this.resolveAci7ForBackground()
  }

  /**
   * Resolves ACI 7 based on the current viewer background color.
   * - Light background (white): use black.
   * - Dark background: use white.
   */
  private resolveAci7ForBackground(): number {
    const bg = this.curView.backgroundColor
    return bg === 0xffffff ? 0x000000 : 0xffffff
  }

  /**
   * Gets the list of available fonts that can be loaded.
   *
   * Note: These fonts are available for loading but may not be loaded yet.
   * Prefer {@link getAvaiableFonts} when the catalog may not have been fetched yet
   * (lazy font loading no longer preloads metadata at viewer init).
   *
   * @returns Array of available font names
   */
  get avaiableFonts() {
    return this._fontLoader.avaiableFonts
  }

  /**
   * Fetches font repository metadata (`fonts.json`) if not already cached.
   * Emits `failed-to-get-avaiable-fonts` and returns `[]` when the catalog cannot
   * be retrieved.
   */
  async getAvaiableFonts() {
    try {
      return await this._fontLoader.getAvaiableFonts()
    } catch {
      eventBus.emit('failed-to-get-avaiable-fonts', {
        url: this._fontLoader.baseUrl
      })
      return []
    }
  }

  /**
   * Loads the specified fonts for text rendering.
   *
   * @param fonts - Array of font names to load
   * @returns Promise that resolves when fonts are loaded
   *
   * @example
   * ```typescript
   * await docManager.loadFonts(['Arial', 'Times New Roman']);
   * ```
   */
  async loadFonts(fonts: string[]) {
    await this._fontLoader.load(fonts)
  }

  /**
   * Loads default fonts for CAD text rendering.
   *
   * This method loads either the specified fonts or the configured default font
   * fallback chains ({@link DEFAULT_FONTS_PRESET}, currently `modern`: text
   * `simsun` → `hztxt`, symbol `amgdt`) if no fonts are provided. The loaded
   * fonts are used for rendering CAD text entities like MText and Text in the viewer.
   *
   * It is better to load default fonts when viewer is initialized so that the viewer can
   * render text correctly if fonts used in the document are not available.
   *
   * @param fonts - Optional array of font names to load. If not provided or null,
   *               loads the active {@link FontManager.getFontsToLoad} chains
   * @returns Promise that resolves when all specified fonts are loaded
   *
   * @example
   * ```typescript
   * // Load the modern default font chain
   * await docManager.loadDefaultFonts();
   *
   * // Load specific fonts
   * await docManager.loadDefaultFonts(['Arial', 'SimSun']);
   *
   * // Load no fonts (empty array)
   * await docManager.loadDefaultFonts([]);
   * ```
   *
   * @see {@link AcApFontLoader.load} - The underlying font loading implementation
   * @see {@link createExampleDoc} - Method that uses this for example document creation
   */
  async loadDefaultFonts(fonts?: string[]) {
    if (fonts == null) {
      await this._fontLoader.load([...FontManager.instance.getFontsToLoad()])
    } else {
      await this._fontLoader.load(fonts)
    }
  }

  /**
   * Starts loading the active default/symbol preset chain
   * ({@link FontManager.getFontsToLoad}) so it overlaps DWG/DXF parse.
   *
   * Preset faces are drawing-independent. Callers must not await this from
   * the open hot path — linework convert continues; glyph finalize awaits
   * {@link awaitPresetFontsReady} instead.
   *
   * - Worker mode: {@link AcTrMTextRenderer.loadFonts} with `scope: 'all'` so
   *   every isolate has fallbacks before glyph bake (no main-thread dual parse).
   * - Main mode: {@link FontManager.requestFonts} (full await, including mesh).
   *
   * The promise is reused for the process lifetime. A 30s deadline matches
   * {@link installFontFileLoadTimeout} so a stalled CDN cannot pin the open
   * overlay; on timeout glyph draw still falls back to `'?'`.
   */
  ensurePresetFontsForOpen(): Promise<void> {
    if (this._presetFontsForOpenPromise) {
      return this._presetFontsForOpenPromise
    }
    const names = [...FontManager.instance.getFontsToLoad()]
    this._lastPresetFontsForOpen = names
    if (names.length === 0) {
      this._presetFontsForOpenPromise = Promise.resolve()
      return this._presetFontsForOpenPromise
    }
    const mtextRenderer = AcTrMTextRenderer.getInstance()
    const parseSite =
      mtextRenderer.getRenderMode() === 'worker' ? 'worker' : 'main'
    // Keep in sync with installFontFileLoadTimeout / text-style preload race.
    const timeoutMs = 30_000
    const load =
      parseSite === 'worker'
        ? mtextRenderer.loadFonts(names, { scope: 'all' }).then(() => undefined)
        : FontManager.instance.requestFonts(names).then(() => undefined)
    this._presetFontsForOpenPromise = new Promise<void>(resolve => {
      const timer = setTimeout(() => {
        // Glyph draw still falls back via FontManager defaults / '?'.
        resolve()
      }, timeoutMs)
      load.then(
        () => {
          clearTimeout(timer)
          resolve()
        },
        () => {
          clearTimeout(timer)
          resolve()
        }
      )
    })
    return this._presetFontsForOpenPromise
  }

  /**
   * Waits until {@link ensurePresetFontsForOpen} has finished (starting it if
   * open never kicked it off). Used by deferred glyph finalize.
   */
  async awaitPresetFontsReady(): Promise<void> {
    await this.ensurePresetFontsForOpen()
  }

  /**
   * Preset face names from the last {@link ensurePresetFontsForOpen} call.
   * Empty until the first open starts preset preload.
   */
  get lastPresetFontsForOpen(): readonly string[] {
    return this._lastPresetFontsForOpen
  }

  /**
   * Opens a CAD document from a URL.
   *
   * This method loads a document from the specified URL. When the current
   * drawing is a reusable Untitled, it is replaced; otherwise a new document
   * session is created and activated.
   *
   * @param url - The URL of the CAD file to open
   * @param options - Optional database opening options. If not provided, default options with font loader will be used
   * @returns Promise that resolves to true if the document was successfully opened, false otherwise
   *
   * @example
   * ```typescript
   * const success = await docManager.openUrl('https://example.com/drawing.dwg');
   * if (success) {
   *   log.info('Document opened successfully');
   * }
   * ```
   */
  async openUrl(url: string, options?: AcApOpenDatabaseOptions) {
    options = this.setOptions(options)
    const created = await this.ensureOpenSession()
    this.beginOpenProgress()
    this.onBeforeOpenDocument(options, !created)
    try {
      await this._openFileProgress.beginOpen(this.context.doc.database)
      const isSuccess = await this.context.doc.openUri(url, options)
      this.onAfterOpenDocument(isSuccess, options)
      if (!isSuccess && created) {
        await this.closeFailedOpenSession()
      }
      return isSuccess
    } catch (error) {
      this._openFileProfiler.cancel()
      if (created) {
        await this.closeFailedOpenSession()
      }
      throw error
    }
  }

  /**
   * Opens a CAD document from file content.
   *
   * This method loads a document from the provided file content (binary data).
   * When the current drawing is a reusable Untitled, it is replaced; otherwise
   * a new document session is created and activated.
   *
   * @param fileName - The name of the file being opened (used for format detection)
   * @param content - The file content
   * @param options - Database opening options including font loader settings
   * @param view - Optional canvas to convert into (split view). Defaults to the active view.
   * @returns Promise that resolves to true if the document was successfully opened, false otherwise
   *
   * @example
   * ```typescript
   * const fileContent = await file.arrayBuffer();
   * const success = await docManager.openDocument('drawing.dwg', fileContent, options);
   * ```
   */
  async openDocument(
    fileName: string,
    content: ArrayBuffer,
    options: AcApOpenDatabaseOptions,
    view?: AcTrView2d
  ) {
    options = this.setOptions(options)
    const created = await this.ensureOpenSession(view)
    this.beginOpenProgress()
    this.onBeforeOpenDocument(options, !created)
    try {
      await this._openFileProgress.beginOpen(this.context.doc.database)
      const isSuccess = await this.context.doc.openDocument(
        fileName,
        content,
        options
      )
      this.onAfterOpenDocument(isSuccess, options)
      if (!isSuccess && created) {
        await this.closeFailedOpenSession()
      }
      return isSuccess
    } catch (error) {
      this._openFileProfiler.cancel()
      if (created) {
        await this.closeFailedOpenSession()
      }
      throw error
    }
  }

  /**
   * Loads a DWG/DXF file as a read-only overlay (base drawing/reference)
   * rendered alongside the currently open document in the same WCS
   * coordinate system, without replacing it.
   *
   * Unlike {@link openDocument}, this parses the file into a standalone
   * {@link AcDbDatabase} that never becomes `curDocument` — it isn't touched
   * by undo, the layer panel/table, or selection. Overlay geometry currently
   * covers top-level entities (lines, arcs, polylines, text, hatch, etc.);
   * block (INSERT) expansion, viewports, and dimensions are not yet
   * supported and are skipped.
   *
   * @param fileName - Input file name, used to determine DWG vs DXF from its extension.
   * @param content - Input file content as an `ArrayBuffer`.
   * @param options - Input options forwarded to the underlying database read.
   * @returns The generated overlay id, used with {@link removeOverlay} and
   * {@link setOverlayVisible}.
   *
   * @example
   * ```typescript
   * const fileContent = await file.arrayBuffer();
   * const overlayId = await docManager.loadOverlay('base.dwg', fileContent);
   * docManager.setOverlayVisible(overlayId, false); // hide it later
   * docManager.removeOverlay(overlayId); // or remove it entirely
   * ```
   */
  async loadOverlay(
    fileName: string,
    content: ArrayBuffer,
    options: AcDbOpenDatabaseOptions & { targetView?: AcTrView2d } = {}
  ): Promise<string> {
    const { targetView, ...dbOptions } = options
    const db = new AcDbDatabase()
    await acapWithSecondaryDatabase(db, async () => {
      await db.read(
        content,
        { readOnly: true, ...dbOptions },
        acapResolveOpenFileType(fileName)
      )
    })
    return this.registerOverlayDatabase(db, { targetView })
  }

  /**
   * Registers an already-parsed read-only database as an overlay.
   *
   * Prefer this when the caller already loaded the secondary database (e.g.
   * XATTACH extents preview) to avoid reading the same file twice.
   *
   * @param db - Secondary database to draw into the target view.
   * @param options.targetView - Canvas that receives the overlay (defaults to
   *   the active view). Used by side-by-side → overlay compare without moving scenes.
   */
  async registerOverlayDatabase(
    db: AcDbDatabase,
    options?: { targetView?: AcTrView2d }
  ): Promise<string> {
    const view = options?.targetView ?? (this.curView as AcTrView2d)
    const layout = await view.addOverlayEntities(db)
    const overlayId = `overlay-${this._nextOverlayId++}`
    // Bind overlay to the session that owns the target view when possible
    const session =
      this._sessions.find(s => s.context.view === view) ?? this._activeSession
    session.overlays.set(overlayId, { db, layout })
    view.isDirty = true
    return overlayId
  }

  /**
   * Removes a previously loaded overlay and disposes its rendered geometry.
   *
   * @param overlayId - Input the id returned by {@link loadOverlay}.
   * @returns True when an overlay with the given id was found and removed.
   */
  removeOverlay(overlayId: string): boolean {
    for (const session of this._sessions) {
      const overlay = session.overlays.get(overlayId)
      if (!overlay) continue
      const scene = this.sessionCadScene(session)
      scene.internalScene.remove(overlay.layout.internalObject)
      overlay.layout.clear()
      session.overlays.delete(overlayId)
      if (!session.viewState) {
        ;(session.context.view as AcTrView2d).isDirty = true
      }
      return true
    }
    return false
  }

  /**
   * Shows or hides a previously loaded overlay without removing it.
   *
   * @param overlayId - Input the id returned by {@link loadOverlay}.
   * @param visible - Input whether the overlay should be visible.
   * @returns True when an overlay with the given id was found.
   */
  setOverlayVisible(overlayId: string, visible: boolean): boolean {
    for (const session of this._sessions) {
      const overlay = session.overlays.get(overlayId)
      if (!overlay) continue
      overlay.layout.visible = visible
      ;(session.context.view as AcTrView2d).isDirty = true
      return true
    }
    return false
  }

  /**
   * Removes all loaded overlays and disposes their geometry.
   *
   * @param view - When set, only overlays on sessions bound to this canvas are cleared.
   */
  clearOverlays(view?: AcTrView2d): void {
    const sessions = view
      ? this._sessions.filter(s => s.context.view === view)
      : this._sessions
    for (const session of sessions) {
      for (const overlayId of [...session.overlays.keys()]) {
        this.removeOverlay(overlayId)
      }
    }
  }

  /**
   * Ids of all currently loaded overlays on the active session (or a view).
   *
   * @param view - Optional canvas whose session overlays are listed.
   */
  getOverlayIds(view?: AcTrView2d): string[] {
    if (!view) {
      return Array.from(this._activeSession.overlays.keys())
    }
    const session = this._sessions.find(s => s.context.view === view)
    return session ? Array.from(session.overlays.keys()) : []
  }

  /** @deprecated Prefer {@link getOverlayIds}. */
  get overlayIds(): string[] {
    return this.getOverlayIds()
  }

  /**
   * Enables compare-display mode on a view (default: current view).
   * Does not automatically color overlay layouts — use
   * {@link setOverlayCompareDisplay} for those.
   *
   * @param options - Compare colors and per-entity role overrides.
   * @param view - Target canvas; defaults to {@link curView}.
   */
  setCompareDisplay(
    options: AcApCompareDisplayOptions,
    view?: AcTrView2d
  ): void {
    const target = view ?? (this.curView as AcTrView2d)
    target.setCompareDisplay(options)
  }

  /**
   * Whether transient reading mode is active on a view (default: current view).
   *
   * @param view - Target canvas; defaults to {@link curView}.
   */
  isReadingModeEnabled(view?: AcTrView2d): boolean {
    const target = view ?? (this.curView as AcTrView2d)
    return target.readingModeEnabled
  }

  /**
   * Enables or disables transient reading mode on a view (default: current view).
   *
   * Reading mode forces black linework on a white canvas without modifying the
   * drawing database. It shares the compare-display colour path, so it is
   * mutually exclusive with active compare display on that view.
   *
   * @param enabled - When true, enables reading mode; when false, restores the
   *   previous canvas background and entity colours.
   * @param view - Target canvas; defaults to {@link curView}.
   */
  setReadingMode(enabled: boolean, view?: AcTrView2d): void {
    const target = view ?? (this.curView as AcTrView2d)
    target.setReadingMode(enabled)
  }

  /**
   * Toggles transient reading mode on a view (default: current view).
   *
   * @param view - Target canvas; defaults to {@link curView}.
   */
  toggleReadingMode(view?: AcTrView2d): void {
    const target = view ?? (this.curView as AcTrView2d)
    target.toggleReadingMode()
  }

  /**
   * Applies compare-display coloring to one overlay layout.
   *
   * @param overlayId - Id returned by {@link loadOverlay} / {@link registerOverlayDatabase}.
   * @param options - Compare colors and per-entity role overrides.
   * @param view - Canvas that owns the overlay; omitted to search all sessions.
   * @returns `true` when the overlay id was found.
   */
  setOverlayCompareDisplay(
    overlayId: string,
    options: AcApCompareDisplayOptions,
    view?: AcTrView2d
  ): boolean {
    for (const session of this._sessions) {
      const overlay = session.overlays.get(overlayId)
      if (!overlay) continue
      const target =
        view ??
        (session.context.view as AcTrView2d) ??
        (this.curView as AcTrView2d)
      target.setCompareDisplay(options, overlay.layout)
      return true
    }
    return false
  }

  /**
   * Returns the rendered layout for a loaded overlay, if any.
   *
   * Used by {@link AcApXrefManager} to apply INSERT transforms to reference
   * geometry without registering the layout in {@link AcTrScene}.
   */
  getOverlayLayout(overlayId: string): AcTrLayout | undefined {
    for (const session of this._sessions) {
      const overlay = session.overlays.get(overlayId)
      if (overlay) return overlay.layout
    }
    return undefined
  }

  /**
   * Creates a new CAD document from the default ISO drawing template.
   *
   * Loads `acadiso.dxf` into a new document session (or reuses the current
   * unused Untitled). The new drawing is presented as unsaved.
   *
   * @param options - Optional database opening options merged with write mode
   * @returns Promise that resolves to true if the document was successfully created
   *
   * @example
   * ```typescript
   * const success = await docManager.newDocument();
   * ```
   */
  async newDocument(options?: AcApOpenDatabaseOptions) {
    const baseUrl = this.baseUrl.endsWith('/')
      ? this.baseUrl
      : `${this.baseUrl}/`
    const templateUrl = `${baseUrl}${DEFAULT_NEW_DRAWING_TEMPLATE}`
    const openOptions = this.setOptions({
      ...options,
      mode: AcEdOpenMode.Write
    })
    const created = await this.ensureOpenSession()
    this.beginOpenProgress()
    // The blank template has no text. Eagerly loading the full font preset
    // (including the multi-MB CJK `simsun.woff`) made an empty drawing pay
    // seconds of parse CPU and tens of MB of heap for glyphs it never draws.
    this.onBeforeOpenDocument(openOptions, !created, false)
    await this._openFileProgress.beginOpen(this.context.doc.database)
    const isSuccess = await this.context.doc.openUri(templateUrl, openOptions)
    if (isSuccess) {
      this.context.doc.resetNewDocumentIdentity()
    }
    this.onAfterOpenDocument(isSuccess, openOptions)
    if (!isSuccess && created) {
      await this.closeFailedOpenSession()
    }
    return isSuccess
  }

  /**
   * Sets default options applied when opening files through the built-in OPEN dialog.
   */
  setOpenDocumentDefaults(defaults?: AcApOpenDocumentDefaultsResolver) {
    this._openDocumentDefaults = defaults
    acapUpdateOpenFileDialogOptions({
      enabled: true,
      getOpenDocumentDefaults: () => this.resolveOpenDocumentDefaults()
    })
  }

  /**
   * Resolves default open options for the built-in OPEN file dialog.
   */
  resolveOpenDocumentDefaults():
    | AcApOpenDatabaseOptions
    | Promise<AcApOpenDatabaseOptions> {
    const defaults = this._openDocumentDefaults
    if (defaults == null) {
      return { minimumChunkSize: 1000 }
    }
    if (typeof defaults === 'function') {
      return defaults()
    }
    return defaults
  }

  /**
   * Redraws the current view. Currently it is used once you modified font mapping
   * for missed fonts so that the drawing can apply new fonts.
   */
  regen() {
    this.curView.clearForRegen()
    this.context.doc.database.regen()
  }

  /**
   * Rejects a font-file download that never completes.
   *
   * {@link FontManager} awaits `FileLoader.loadAsync` with no deadline. Open
   * always awaits main-thread {@link FontManager.requestFonts} from
   * {@link AcTrView2d.awaitTextStyleFontsReady} before deferred glyph jobs,
   * including when MTEXT geometry itself is drawn in workers. A stalled CDN
   * therefore keeps `_pendingGeometryJobs` nonzero and the open overlay up.
   *
   * Worker isolates also load fonts, but {@link AcApDocManager.ensurePresetFontsForOpen}
   * races that path with the same deadline; in-worker render requests still
   * fall back to WebWorkerRenderer's request timeout.
   */
  private installFontFileLoadTimeout() {
    const manager = FontManager.instance as unknown as {
      loader?: {
        loadAsync: (url: string) => Promise<unknown>
        __cadFontLoadTimeout?: boolean
      }
    }
    const loader = manager.loader
    if (!loader || loader.__cadFontLoadTimeout) {
      return
    }
    const original = loader.loadAsync.bind(loader)
    // Keep in sync with AcTrView2d text-style font preload race.
    const timeoutMs = 30_000
    loader.loadAsync = (url: string) =>
      new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          reject(new Error(`Font load timed out after ${timeoutMs}ms`))
        }, timeoutMs)
        original(url).then(
          value => {
            clearTimeout(timer)
            resolve(value)
          },
          error => {
            clearTimeout(timer)
            reject(error)
          }
        )
      })
    loader.__cadFontLoadTimeout = true
  }

  /**
   * Resolves the font repository URL from {@link baseUrl}.
   */
  private resolveFontsBaseUrl(): string {
    const base = this._baseUrl.endsWith('/')
      ? this._baseUrl
      : `${this._baseUrl}/`
    return `${base}fonts/`
  }

  /**
   * Search through all of the local and translated names in all of the command groups in the command stack
   * starting at the top of the stack trying to find a match with cmdName. If a match is found, the matched
   * AcEdCommand object is returned. Otherwise undefined is returned to indicate that the command could not
   * be found. If more than one command of the same name is present in the command stack (that is, in
   * separate command groups), then the first one found is used.
   *
   * The command which is compatible with the open mode of the current document is only returned
   *
   * @param cmdName - Input the command name to search for
   * @returns Return the matched AcEdCommand object if a match is found and compatible with the open mode of
   * the current document. Otherwise, return undefined.
   */
  lookupLocalCmd(cmdName: string) {
    return this._commandManager.lookupLocalCmd(
      cmdName,
      this.curDocument.openMode
    )
  }

  /**
   * Search through all of the global and untranslated names in all of the command groups in the command
   * stack starting at the top of the stack trying to find a match with cmdName. If a match is found, the
   * matched AcEdCommand object is returned. Otherwise undefined is returned to indicate that the command
   * could not be found. If more than one command of the same name is present in the command stack (that
   * is, in separate command groups), then the first one found is used.
   *
   * The command is only returned if it is compatible with that open mode of the current document.
   * Higher value modes are compatible with lower value modes.
   *
   * @param cmdName - Input the command name to search for
   * @returns Return the matched AcEdCommand object if a match is found and compatible with the open mode
   * of the current document. Otherwise, return undefined.
   */
  lookupGlobalCmd(cmdName: string) {
    return this._commandManager.lookupGlobalCmd(
      cmdName,
      this.curDocument.openMode
    )
  }

  /**
   * Fuzzy search for commands by prefix using the command iterator.
   *
   * This method iterates through all commands in all command groups and returns those
   * whose global or local names start with the provided prefix. The search is case-insensitive.
   * Only commands which are compatible with that open mode of the current document are returned.
   * Higher value modes are compatible with lower value modes.
   *
   * @param prefix - The prefix string to search for. Case-insensitive.
   * @returns An array of objects containing matched commands and their corresponding group names.
   */
  searchCommandsByPrefix(prefix: string) {
    return this._commandManager.searchCommandsByPrefix(
      prefix,
      this.curDocument.openMode
    )
  }

  /**
   * Returns whether `cmdName` is the trigger of a lazy plugin that has not
   * registered the command yet.
   *
   * Such commands do not exist in the command stack until their plugin loads,
   * which {@link sendStringToExecute} does on demand. Interactive callers (the
   * command line) use this to accept them instead of reporting an unknown
   * command.
   *
   * @param cmdName - Command name as typed (case-insensitive).
   */
  isLazyPluginCommand(cmdName: string): boolean {
    const name = cmdName.trim()
    if (!name) return false
    return (
      this._pluginManager.isLazyPluginTrigger(name) &&
      !this._commandManager.lookupGlobalCmd(name)
    )
  }

  /**
   * Lazy plugin trigger commands not loaded yet whose names start with
   * `prefix`, for command-line auto-completion next to
   * {@link searchCommandsByPrefix}.
   *
   * Their required open mode is unknown until the plugin loads, so they are
   * not filtered by the document's mode; running one in a mode it does not
   * support reports that when the command starts.
   *
   * @param prefix - Prefix to match (case-insensitive).
   * @returns Upper-case trigger names, sorted.
   */
  searchLazyCommandsByPrefix(prefix: string): string[] {
    const normalized = prefix.trim().toUpperCase()
    if (!normalized) return []
    return this._pluginManager
      .getLazyPluginTriggers()
      .filter(
        trigger =>
          trigger.startsWith(normalized) &&
          !this._commandManager.lookupGlobalCmd(trigger)
      )
      .sort()
  }

  /**
   * Registers all default commands available in the CAD viewer.
   *
   * This method sets up the command system by registering built-in commands including:
   * - cdxf: Convert to DXF (when {@link AcApDocManagerOptions.disableExport} is false)
   * - pngout / jpgout / bmpout: Export raster images (when
   *   {@link AcApDocManagerOptions.disableExport} is false)
   * - log: Output debug information in console
   * - open: Open document
   * - qnew: Quick new document
   * - pan: Pan/move the view
   * - select: Select entities
   * - zoom: Zoom in/out
   *
   * All commands are registered under the system command group.
   */
  private registerCommands() {
    const register = this._commandManager
    /**
     * Helper for registering one built-in system command with resolved aliases.
     *
     * Alias resolution order:
     * 1. User override from `options.commandAliases`
     * 2. Built-in defaults from `DEFAULT_COMMAND_ALIASES`
     * 3. Empty list (no alias)
     *
     * @param cmdGlobalName - Global command name (language-neutral)
     * @param cmdLocalName - Localized/display command name
     * @param cmd - Command implementation instance
     */
    const addSystemCommand = (
      cmdGlobalName: string,
      cmdLocalName: string,
      cmd: AcEdCommand
    ) => {
      register.addCommand(
        AcEdCommandStack.SYSTEMT_COMMAND_GROUP_NAME,
        cmdGlobalName,
        cmdLocalName,
        cmd,
        this.getResolvedCommandAliases(cmdGlobalName)
      )
    }

    addSystemCommand('about', 'about', new AcApAboutCmd())
    addSystemCommand('arc', 'arc', new AcApArcCmd())
    addSystemCommand('cachefont', 'cachefont', new AcApCacheFontCmd())
    addSystemCommand('circle', 'circle', new AcApCircleCmd())
    addSystemCommand('close', 'close', new AcApCloseCmd())
    addSystemCommand('commandline', 'commandline', new AcApCommandLineCmd())
    addSystemCommand(
      'commandlinehide',
      'commandlinehide',
      new AcApCommandLineHideCmd()
    )
    if (!this._disableExport) {
      addSystemCommand('bmpout', 'bmpout', new AcApConvertToBmpCmd())
      addSystemCommand('cdxf', 'cdxf', new AcApConvertToDxfCmd())
      addSystemCommand('jpgout', 'jpgout', new AcApConvertToJpgCmd())
      addSystemCommand('pngout', 'pngout', new AcApConvertToPngCmd())
    }
    addSystemCommand('entout', 'entout', new AcApEntityPreviewCmd())
    addSystemCommand('ellipse', 'ellipse', new AcApEllipseCmd())
    addSystemCommand('erase', 'erase', new AcApEraseCmd())
    addSystemCommand('explode', 'explode', new AcApExplodeCmd())
    addSystemCommand('fillet', 'fillet', new AcApFilletCmd())
    addSystemCommand('chamfer', 'chamfer', new AcApChamferCmd())
    addSystemCommand('extend', 'extend', new AcApExtendCmd())
    addSystemCommand('join', 'join', new AcApJoinCmd())
    addSystemCommand('group', 'group', new AcApGroupCmd())
    addSystemCommand('-bsearch', '-bsearch', new AcApDashBSearchCmd())
    addSystemCommand('-group', '-group', new AcApDashGroupCmd())
    addSystemCommand('groupedit', 'groupedit', new AcApGroupEditCmd())
    addSystemCommand('ungroup', 'ungroup', new AcApUngroupCmd())
    addSystemCommand('hideobjects', 'hideobjects', new AcApHideObjectsCmd())
    addSystemCommand('dimlinear', 'dimlinear', new AcApDimLinearCmd())
    addSystemCommand('dimaligned', 'dimaligned', new AcApDimAlignedCmd())
    addSystemCommand('dimradius', 'dimradius', new AcApDimRadiusCmd())
    addSystemCommand('dimdiameter', 'dimdiameter', new AcApDimDiameterCmd())
    addSystemCommand('dimangular', 'dimangular', new AcApDimAngularCmd())
    addSystemCommand('dimarc', 'dimarc', new AcApDimArcCmd())
    addSystemCommand('dimordinate', 'dimordinate', new AcApDimOrdinateCmd())
    addSystemCommand('dimcontinue', 'dimcontinue', new AcApDimContinueCmd())
    addSystemCommand('dimbaseline', 'dimbaseline', new AcApDimBaselineCmd())
    registerMeasureCommands(addSystemCommand, {
      view: this._mainView,
      commandManager: this._commandManager
    })
    addSystemCommand('-hatch', '-hatch', new AcApHatchCmd())
    addSystemCommand('imageattach', 'imageattach', new AcApImageAttachCmd())
    addSystemCommand('-insert', '-insert', new AcApInsertCmd())
    addSystemCommand('xattach', 'xattach', new AcApXAttachCmd())
    addSystemCommand('-layer', '-layer', new AcApLayerCmd())
    addSystemCommand('laycur', 'laycur', new AcApLayerCurCmd())
    addSystemCommand('laydel', 'laydel', new AcApLayerDelCmd())
    addSystemCommand('layfrz', 'layfrz', new AcApLayerFreezeCmd())
    addSystemCommand('layiso', 'layiso', new AcApLayerIsoCmd())
    addSystemCommand('laylck', 'laylck', new AcApLayerLockCmd())
    addSystemCommand('layon', 'layon', new AcApLayerOnCmd())
    addSystemCommand('layoff', 'layoff', new AcApLayoffCmd())
    addSystemCommand('laythw', 'laythw', new AcApLayerThawCmd())
    addSystemCommand('layuniso', 'layuniso', new AcApLayerUnisoCmd())
    addSystemCommand('layulk', 'layulk', new AcApLayerUnlockCmd())
    addSystemCommand('layerp', 'layerp', new AcApLayerPCmd())
    addSystemCommand('layerclose', 'layerclose', new AcApLayerCloseCmd())
    addSystemCommand('line', 'line', new AcApLineCmd())
    addSystemCommand('leader', 'leader', new AcApLeaderCmd())
    addSystemCommand('mleader', 'mleader', new AcApMLeaderCmd())
    addSystemCommand(
      'mleaderedit',
      'mleaderedit',
      new AcApMLeaderEditCmd('add')
    )
    addSystemCommand(
      'mleadereditremove',
      'mleadereditremove',
      new AcApMLeaderEditCmd('remove')
    )
    addSystemCommand('mline', 'mline', new AcApMLineCmd())
    addSystemCommand('mtext', 'mtext', new AcApMTextCmd())
    // Leaf import (not command/modify barrel): avoids a CJS cycle that left
    // AcApTxt2MtxtCmd undefined, and stays browser-safe (no require()).
    addSystemCommand('txt2mtxt', 'txt2mtxt', new AcApTxt2MtxtCmd())
    addSystemCommand('copy', 'copy', new AcApCopyCmd())
    addSystemCommand('copyclip', 'copyclip', new AcApCopyClipCmd())
    addSystemCommand('copybase', 'copybase', new AcApCopyBaseCmd())
    addSystemCommand('cutclip', 'cutclip', new AcApCutClipCmd())
    addSystemCommand('pasteclip', 'pasteclip', new AcApPasteClipCmd())
    addSystemCommand('pasteorig', 'pasteorig', new AcApPasteOrigCmd())
    addSystemCommand('pasteblock', 'pasteblock', new AcApPasteBlockCmd())
    addSystemCommand('array', 'array', new AcApArrayCmd())
    addSystemCommand('-array', '-array', new AcApArrayCmd())
    addSystemCommand('arrayrect', 'arrayrect', new AcApArrayRectCmd())
    addSystemCommand('arraypolar', 'arraypolar', new AcApArrayPolarCmd())
    addSystemCommand('arraypath', 'arraypath', new AcApArrayPathCmd())
    addSystemCommand('arrayedit', 'arrayedit', new AcApArrayEditCmd())
    addSystemCommand('arrayclose', 'arrayclose', new AcApArrayCloseCmd())
    addSystemCommand('mirror', 'mirror', new AcApMirrorCmd())
    addSystemCommand('move', 'move', new AcApMoveCmd())
    addSystemCommand('offset', 'offset', new AcApOffsetCmd())
    // Leaf import (not command barrel): avoids a CJS cycle that left
    // AcApOptionsCmd undefined, and stays browser-safe (no require()).
    addSystemCommand('options', 'options', new AcApOptionsCmd())
    addSystemCommand('rotate', 'rotate', new AcApRotateCmd())
    addSystemCommand('scale', 'scale', new AcApScaleCmd())
    // Leaf import (not command barrel): avoids a CJS cycle that left
    // AcApStretchCmd undefined, and stays browser-safe (no require()).
    addSystemCommand('stretch', 'stretch', new AcApStretchCmd())
    addSystemCommand('trim', 'trim', new AcApTrimCmd())
    addSystemCommand('log', 'log', new AcApLogCmd())
    addSystemCommand('objectscale', 'objectscale', new AcApObjectScaleCmd())
    addSystemCommand('open', 'open', new AcApOpenCmd())
    addSystemCommand('pan', 'pan', new AcApPanCmd())
    addSystemCommand('point', 'point', new AcApPointCmd())
    addSystemCommand('polygon', 'polygon', new AcApPolygonCmd())
    addSystemCommand('pline', 'pline', new AcApPolylineCmd())
    addSystemCommand('qnew', 'qnew', new AcApQNewCmd())
    addSystemCommand('ray', 'ray', new AcApRayCmd())
    addSystemCommand('rectang', 'rectang', new AcApRectCmd())
    addSystemCommand('regen', 'regen', new AcApRegenCmd())
    addSystemCommand('revcloud', 'revcloud', new AcApRevCloudCmd())
    addSystemCommand('ribbon', 'ribbon', new AcApRibbonCmd())
    addSystemCommand('ribbonclose', 'ribbonclose', new AcApRibbonCloseCmd())
    addSystemCommand(
      'shortcuttoolbar',
      'shortcuttoolbar',
      new AcApShortCutToolbarCmd()
    )
    addSystemCommand(
      'shortcuttoolbarhide',
      'shortcuttoolbarhide',
      new AcApShortCutToolbarHideCmd()
    )
    registerMarkupCommands(addSystemCommand, {
      view: this._mainView,
      commandManager: this._commandManager
    })
    addSystemCommand('select', 'select', new AcApSelectCmd())
    addSystemCommand('sketch', 'sketch', new AcApSketchCmd())
    addSystemCommand('spline', 'spline', new AcApSplineCmd())
    addSystemCommand('switchbg', 'switchbg', new AcApSwitchBgCmd())
    addSystemCommand('readingmode', 'readingmode', new AcApReadingModeCmd())
    addSystemCommand(
      'unisolateobjects',
      'unisolateobjects',
      new AcApUnisolateObjectsCmd()
    )
    addSystemCommand('xline', 'xline', new AcApXLineCmd())
    addSystemCommand('undo', 'undo', new AcApUndoCmd())
    addSystemCommand('redo', 'redo', new AcApRedoCmd())
    addSystemCommand('zoom', 'zoom', new AcApZoomCmd())
    addSystemCommand('viewrestore', 'viewrestore', new AcApViewRestoreCmd())
    addSystemCommand('ucs', 'ucs', new AcApUcsCmd())
    // Leaf imports (not command/index export*) — avoids a Jest/CJS hole when
    // View2d ↔ DocManager cycles during barrel evaluation. ShadeMode /
    // VsCurrent dynamically import DocManager + VisualStyleService in
    // execute() so the leaf import stays cycle-free at module init.
    addSystemCommand('ucsicon', 'ucsicon', new AcApUcsiconCmd())
    addSystemCommand('shademode', 'shademode', new AcApShadeModeCmd())
    addSystemCommand('vscurrent', 'vscurrent', new AcApVsCurrentCmd())

    // Register system variables as commands so typing a name (e.g. OSMODE)
    // prompts for a new value. AutoCAD allows the same string as both a
    // command and a sysvar (UCSICON); at the command line the *command* wins
    // and the variable is reached via SETVAR. Skip any sysvar whose name is
    // already taken by a real command so registration does not throw.
    acapRegisterTrimExtendSysVars()
    const sysVars = AcDbSysVarManager.instance().getAllDescriptors()
    for (const sysVar of sysVars) {
      if (register.lookupGlobalCmd(sysVar.name)) continue
      register.addCommand(
        AcEdCommandStack.SYSTEMT_COMMAND_GROUP_NAME,
        sysVar.name,
        sysVar.name,
        new AcApSysVarCmd(),
        this.resolveCommandAliases(sysVar.name, [])
      )
    }
  }

  /**
   * Normalizes external command alias configuration into an internal map.
   *
   * Normalization rules:
   * - Command names and aliases are trimmed and converted to uppercase.
   * - Empty command names are ignored.
   * - Alias strings are deduplicated per command.
   * - Alias values identical to the command name are ignored.
   *
   * This method does not validate cross-command conflicts; conflict checks are
   * handled by `AcEdCommandStack.addCommand` during registration.
   *
   * @param config - Optional command alias configuration from user options
   * @returns Normalized alias override map keyed by command global name
   */
  private normalizeCommandAliasConfig(
    config?: AcApDocManagerOptions['commandAliases']
  ) {
    const map = new Map<string, string[]>()
    if (!config) {
      return map
    }

    Object.entries(config).forEach(([commandName, aliases]) => {
      const normalizedCommandName = commandName.trim().toUpperCase()
      if (!normalizedCommandName) {
        return
      }
      const aliasList = Array.isArray(aliases) ? aliases : [aliases]
      const normalizedAliases = new Set<string>()
      aliasList.forEach(alias => {
        const normalizedAlias = alias.trim().toUpperCase()
        if (normalizedAlias && normalizedAlias !== normalizedCommandName) {
          normalizedAliases.add(normalizedAlias)
        }
      })
      map.set(normalizedCommandName, [...normalizedAliases])
    })

    return map
  }

  /**
   * Resolved aliases for a command (user `commandAliases` overrides, else
   * built-in AutoCAD-style defaults).
   *
   * Hosts that register commands outside the built-in system command set (for
   * example `LAYER` / `HATCH` in the editor UI) should pass this list as the
   * `addCommand` alias argument so overrides and defaults stay in sync.
   *
   * @param commandName - Command global name
   * @returns Final aliases used for command registration
   */
  getResolvedCommandAliases(commandName: string): string[] {
    const defaults =
      DEFAULT_COMMAND_ALIASES[commandName.trim().toUpperCase()] ?? []
    return this.resolveCommandAliases(commandName, defaults)
  }

  /**
   * Resolves the final alias list for a command.
   *
   * Behavior:
   * - If the user configured aliases for this command, return that list directly.
   * - Otherwise, return normalized built-in defaults.
   *
   * All returned aliases are uppercase and deduplicated. Any alias equal to the
   * command name itself is dropped to avoid redundant/ambiguous registration.
   *
   * @param commandName - Command global name
   * @param defaultAliases - Built-in default aliases for this command
   * @returns Final aliases used for command registration
   */
  private resolveCommandAliases(commandName: string, defaultAliases: string[]) {
    const normalizedCommandName = commandName.trim().toUpperCase()
    const configuredAliases = this._commandAliasOverrides.get(
      normalizedCommandName
    )

    if (configuredAliases) {
      return [...configuredAliases]
    }

    const normalizedDefaults = new Set<string>()
    defaultAliases.forEach(alias => {
      const normalizedAlias = alias.trim().toUpperCase()
      if (normalizedAlias && normalizedAlias !== normalizedCommandName) {
        normalizedDefaults.add(normalizedAlias)
      }
    })
    return [...normalizedDefaults]
  }

  /**
   * Executes a command by its string name.
   *
   * This method looks up a registered command by name and executes it with the current context.
   * If the command is not registered yet, it attempts to load a lazy plugin whose trigger
   * matches the command name (see {@link AcApPluginManager.loadByTrigger}).
   * It checks if the command's required mode is compatible with the document's current mode.
   * If the command is not found or not compatible, an error is thrown.
   *
   * @param cmdStr - The command string to execute (e.g., 'pan', 'zoom', 'select')
   * @throws {Error} If the command is not found or if the command's mode is not compatible with the document's mode
   *
   * @example
   * ```typescript
   * docManager.sendStringToExecute('zoom');
   * docManager.sendStringToExecute('pan');
   * ```
   */
  sendStringToExecute(cmdStr: string) {
    void this.executeCommandString(cmdStr).catch(error => {
      const message = error instanceof Error ? error.message : String(error)
      this.editor.showMessage(message, 'error')
      log.error(`[AcApDocManager] Command failed: ${cmdStr}`, error)
    })
  }

  /**
   * Executes a single command script and awaits completion.
   *
   * The first line is the command name; remaining lines are queued as inputs for
   * `getPoint` / `getKeywords` / etc. Lazy plugins are loaded via
   * {@link AcApPluginManager.loadByTrigger} when needed.
   *
   * Unlike {@link runScript}, leftover script inputs are cleared when the command
   * ends (interactive / one-shot behavior).
   *
   * @param cmdStr - Command script (first line is the command name)
   */
  async executeCommandString(cmdStr: string) {
    const lines = this.splitCommandScript(cmdStr)
    if (!lines.length) {
      throw new Error('Command string is empty')
    }

    const [cmdName, ...scriptInputs] = lines
    this.editor.clearScriptInputs()
    this.editor.enqueueScriptInputs(scriptInputs)
    await this.executeNamedCommand(cmdName, { preserveScriptInputs: false })
  }

  /**
   * Runs a multi-command AutoCAD-style `.scr` script and awaits completion.
   *
   * Lines are parsed with {@link parseScriptLines}. The first non-blank line of
   * each command is the command name; subsequent lines feed prompts until the
   * command ends. Remaining queued lines become the next command. `QUIT` /
   * `EXIT` terminate the script.
   *
   * @param script - Full script text
   */
  async runScript(script: string) {
    const lines = parseScriptLines(script)
    this.editor.clearScriptInputs()
    this.editor.enqueueScriptInputs(lines)

    while (this.editor.hasScriptInputs()) {
      const cmdName = this.consumeNextScriptCommandName()
      if (cmdName == null) {
        break
      }
      if (isScriptQuitCommand(cmdName)) {
        this.editor.clearScriptInputs()
        break
      }
      await this.executeNamedCommand(cmdName, { preserveScriptInputs: true })
    }
  }

  /**
   * Looks up and runs a registered command by name.
   *
   * When `preserveScriptInputs` is true (multi-command {@link runScript}), the
   * script input queue is left intact so the next command can continue from the
   * remaining lines. Otherwise the queue is cleared after the command finishes.
   */
  private async executeNamedCommand(
    cmdName: string,
    options: { preserveScriptInputs: boolean }
  ) {
    const documentMode = this.context.doc.openMode
    let cmd =
      this._commandManager.lookupGlobalCmd(cmdName) ??
      this._commandManager.lookupLocalCmd(cmdName, documentMode)

    if (!cmd) {
      const loaded = await this._pluginManager.loadByTrigger(cmdName)
      if (loaded) {
        cmd =
          this._commandManager.lookupGlobalCmd(cmdName) ??
          this._commandManager.lookupLocalCmd(cmdName, documentMode)
      }
    }

    if (!cmd) {
      throw new Error(`Command '${cmdName}' not found`)
    }

    // Check mode compatibility: document mode must be >= command mode
    if (documentMode < cmd.mode) {
      throw new Error(
        `Command '${cmdName}' requires mode '${AcEdOpenMode[cmd.mode]}' but document is in mode '${AcEdOpenMode[documentMode]}'!`
      )
    }

    // AutoCAD-style command exclusivity: cancel any in-flight command before
    // starting this one. The previous command's pending prompt is rejected
    // with `AcEdPromptStatus.Cancel`, and we await its `trigger()` settlement
    // so its `commandEnded` lifecycle finishes before the new one begins.
    await this._commandManager.cancelActive()

    // markActive must run before trigger(): the first getPoint prompt is
    // opened synchronously until the first await, and the mobile session
    // accessory reads commandManager.activeCommand.
    await this._commandManager.runActive(cmd, this.curView, async () => {
      try {
        await cmd.trigger(this.context)
      } finally {
        if (!options.preserveScriptInputs) {
          this.editor.clearScriptInputs()
        }
      }
    })
  }

  /**
   * Consumes blank lines, then returns the next non-blank script token as a
   * command name. Returns `undefined` when the queue is exhausted.
   */
  private consumeNextScriptCommandName(): string | undefined {
    while (this.editor.hasScriptInputs()) {
      const token = this.editor.consumeScriptInput()
      if (token == null) {
        return undefined
      }
      const trimmed = token.trim()
      if (trimmed) {
        return trimmed
      }
    }
    return undefined
  }

  /**
   * Splits command script into Enter-separated values.
   * First line is command name, remaining lines are queued inputs for getXXX.
   */
  private splitCommandScript(commandScript: string) {
    const lines = parseScriptLines(commandScript)
    if (!lines.length) return []

    // Skip leading blank / comment-stripped empties to find the command name.
    let start = 0
    while (start < lines.length && !lines[start].trim()) {
      start++
    }
    if (start >= lines.length) return []

    const cmdName = lines[start].trim()
    return [cmdName, ...lines.slice(start + 1)]
  }

  /**
   * Configures layout information for the current view.
   *
   * Sets up the active layout block table record ID and model space block table
   * record ID based on the current document's space configuration.
   *
   * Does **not** re-apply `$TILEMODE`: layout tab switches update
   * `currentSpaceId` without flipping `tilemode`, so syncing here would yank
   * the user back to paper when reactivating a session left on Model.
   * Open-time sync lives in {@link onAfterOpenDocument}.
   */
  setActiveLayout(view?: AcTrView2d, database?: AcDbDatabase) {
    const currentView = view ?? (this.curView as AcTrView2d)
    const db = database ?? this.curDocument.database
    // Heal Model / paper layout → BTR links before activating. Stale or empty
    // layout BTR ids leave `activeLayoutView` undefined (blank canvas + zoomTo
    // crash) and hide paper tabs (R14 DWGs with empty BLOCK_RECORD.layout).
    const modelSpaceId = acapHealModelLayoutLink(db)
    const activeSpaceId = db.currentSpaceId || modelSpaceId
    currentView.ensureLayoutView(activeSpaceId)
    currentView.ensureLayoutView(modelSpaceId)
    currentView.activeLayoutBtrId = activeSpaceId
    currentView.modelSpaceBtrId = modelSpaceId
  }

  /**
   * Performs cleanup operations before opening a new document.
   *
   * This protected method is called automatically before any document opening operation.
   * It clears the current view to prepare for the new document content.
   *
   * @param options - Options of the document being opened.
   * @param replaceCurrent - Whether the current view content is replaced.
   * @param preloadPresetFonts - Start loading the default/symbol font preset
   *   right away so it overlaps parsing. Pass `false` when the source is known
   *   to contain no text (e.g. the blank new-drawing template): fonts then load
   *   lazily the first time text is drawn.
   * @protected
   */
  protected onBeforeOpenDocument(
    options?: AcApOpenDatabaseOptions,
    replaceCurrent = true,
    preloadPresetFonts = true
  ) {
    this.events.documentToBeOpened.dispatch({
      doc: this.context.doc,
      mode: this.getDocumentEventMode(options)
    })
    if (replaceCurrent) {
      // Drop xref sessions first so their overlay ids are removed via unload.
      AcApXrefManager.instance.clearAll()
      this.clearOverlays()
      // Drop overlay / markup history before view.clear() disposes HTML.
      resetMeasurementSession()
      resetMarkupSession()
      AcApZoomCmd.clearOriginalViews()
      this.openProgressView.clear()
    }
    this.openProgressView.bindDrawDatabase(this.context.doc.database)
    // Activate layout views before db.read streams entities. Otherwise
    // mid-open UCS / worldToScreen run with no camera and WCS +Y appears
    // to point down on screen until onAfterOpenDocument.
    this.setActiveLayout(this.openProgressView, this.context.doc.database)
    // `progressiveRendering` gates both stages: time-sliced mid-open paints
    // in batchConvert, and whether the open overlay waits for deferred text.
    // Camera auto-fit is started separately in onAfter when the open view
    // mode uses zoom-to-fit — not for restored VPORT/saved views.
    this.openProgressView.progressiveRendering =
      options?.progressiveRendering ?? false
    this._openFileProgress.setSeeThroughOverlay(
      options?.progressiveRendering ?? false
    )
    // Headless HTML export: convert off layers once, skip pick indexes, and
    // optionally skip cooperative yields that only matter for an interactive UI.
    this.openProgressView.convertInvisibleLayers =
      options?.convertInvisibleLayers === true
    this.openProgressView.cooperativeYield = options?.cooperativeYield !== false
    const openCadScene = this.openProgressView.cadScene
    if (openCadScene) {
      openCadScene.skipSpatialIndex = options?.skipSpatialIndex === true
    }
    // Preset fonts are drawing-independent — start immediately so download /
    // mesh parse overlaps db.read. Glyph finalize awaits the promise; linework
    // convert does not. Glyph finalize starts it on demand when skipped here.
    if (preloadPresetFonts) {
      void this.ensurePresetFontsForOpen()
    }
    // OPENPROF: start stage timings before db.read / entity flush.
    this._openFileProfiler.begin(this.context.doc.database)
  }

  /**
   * Performs setup operations after a document opening attempt.
   *
   * This protected method is called automatically after any document opening operation.
   * If the document was successfully opened, it dispatches the documentActivated event,
   * sets up layout information, and zooms the view to fit the content.
   *
   * A large DWG/DXF parse can fail (e.g. a worker timeout) after entities have already
   * been committed to the database in earlier pipeline stages, leaving `isSuccess` false
   * while the database already has valid, non-empty extents. Without this check the view
   * never initializes and the user is left with a blank canvas despite the data being in
   * memory. When that happens, treat it as a recovered partial open so the view still
   * activates and frames whatever content did land.
   *
   * @param isSuccess - Whether the document was successfully opened
   * @protected
   */
  protected onAfterOpenDocument(
    isSuccess: boolean,
    options?: AcApOpenDatabaseOptions
  ) {
    const recoveredPartialContent =
      !isSuccess && this.hasRecoverablePartialContent()
    if (isSuccess || recoveredPartialContent) {
      const session = this._openingSession ?? this._activeSession
      const view = session.context.view as AcTrView2d
      session.doc.destroy()
      const doc = session.doc
      const db = doc.database
      // Heal layout→BTR links before `$TILEMODE` sync / tab snapshot so paper
      // layouts with an empty blockTableRecordId (R14 LibreDWG) are visible and
      // selectable. setActiveLayout heals again (idempotent) before activate.
      acapHealModelLayoutLink(db)
      // Header parsing stores `$TILEMODE` but leaves currentSpaceId on model.
      // Sync once at open (not in setActiveLayout) so later Model-tab visits
      // survive session reactivation. Do this before documentActivated so
      // layout tabs snapshot the correct active layout.
      syncCurrentSpaceFromTileMode(db)
      this.setActiveLayout(view, db)
      // Open-into-paper does not fire `layoutSwitched`, and model entities may
      // land under a remapped *Model_Space id. Load both spaces from the BTR
      // here — not inside setActiveLayout, which also runs during
      // createInstance before the DocManager singleton exists.
      const modelSpaceIdForLoad = db.tables.blockTable.modelSpace.objectId
      const activeSpaceIdForLoad = db.currentSpaceId || modelSpaceIdForLoad
      view.ensureLayoutEntitiesLoaded(activeSpaceIdForLoad)
      if (modelSpaceIdForLoad !== activeSpaceIdForLoad) {
        view.ensureLayoutEntitiesLoaded(modelSpaceIdForLoad)
      }
      view.syncDisplaySysVars(db)
      this.events.documentActivated.dispatch({
        doc,
        mode: this.getDocumentEventMode(options)
      })

      // View framing at document open time (see `openViewMode`). The same
      // preference is stored on the view so the **first visit** to every
      // other layout (not yet operated by the user) follows it too.
      //
      // - **Saved + paper**: {@link acapResolveLayoutFrameBox} with DB
      //   viewport borders; LIMMIN/LIMMAX only when they contain those
      //   viewports (rejects unused template `(0,0)-(12,9)`).
      // - **Saved + model**: VPORT `*ACTIVE` via `getActiveVportBox`.
      // - **Extents** (any space): poll `zoomToFitDrawing` once geometry
      //   lands.
      //
      // The pre-fix code used `db.extmin/db.extmax` (always model-space
      // EXTMIN/EXTMAX sysvars) even when opening into paper. See
      // `next_14_viewports_full.md` Bug C-open.
      const modelSpaceId = db.tables.blockTable.modelSpace.objectId
      const isPaperSpaceActive = db.currentSpaceId !== modelSpaceId
      const activeLayout =
        acdbHostApplicationServices().layoutManager.getActiveLayout(db)
      const layoutLimits = activeLayout?.limits
      const openViewMode = this.resolveOpenViewMode(options)
      const autoSavedViewFallback =
        options?.openViewMode == null && openViewMode === AcApOpenViewMode.Saved
      view.setOpenViewMode(openViewMode, autoSavedViewFallback)

      const progressiveRendering = options?.progressiveRendering ?? false
      let framedSynchronously = false
      let savedModelViewBox: AcGeBox2d | undefined
      const startExtentsFit = () => {
        if (progressiveRendering) {
          view.beginProgressiveOpenFit()
        }
        view.zoomToFitDrawing()
        view.requestOpenLineworkFrame()
      }

      if (isPaperSpaceActive && openViewMode === AcApOpenViewMode.Saved) {
        const layoutExtents = activeLayout?.extents
        const paperFrame = acapResolveLayoutFrameBox({
          limits: layoutLimits,
          viewportsBox: acapCollectPaperViewportsBox(db, db.currentSpaceId),
          layoutExtents:
            layoutExtents && !layoutExtents.isEmpty()
              ? {
                  min: { x: layoutExtents.min.x, y: layoutExtents.min.y },
                  max: { x: layoutExtents.max.x, y: layoutExtents.max.y }
                }
              : undefined
        })
        if (paperFrame) {
          view.zoomTo(paperFrame.box)
          framedSynchronously = true
        } else {
          startExtentsFit()
        }
      } else if (
        !isPaperSpaceActive &&
        openViewMode === AcApOpenViewMode.Saved
      ) {
        const canvasAspect = view.width / Math.max(view.height, 1)
        // Restore *ACTIVE without comparing to header EXTMIN/EXTMAX.
        const activeModelViewBox =
          db.tables.viewportTable.getActiveVportBox(canvasAspect)

        if (activeModelViewBox) {
          view.zoomTo(activeModelViewBox)
          framedSynchronously = true
          savedModelViewBox = activeModelViewBox
        } else {
          startExtentsFit()
        }
      } else {
        // Extents (paper or model), or Auto→Extents.
        startExtentsFit()
      }

      // Tell the view we've already framed the startup layout, so that
      // when the user later switches to a different tab and back, the
      // `layoutSwitched` handler doesn't re-zoom and trash their pan/zoom
      // state on this layout. Cast is intentional: `setActiveLayout`
      // above relies on `curView` being an `AcTrView2d`, and the
      // markLayoutAsInitialized method is part of that contract.
      view.markLayoutAsInitialized(db.currentSpaceId)
      // `zoomToFitDrawing` frames asynchronously; capture original view in
      // its completion callback instead of here (pre-fit camera is wrong).
      if (framedSynchronously) {
        AcApZoomCmd.rememberOriginalView(view, db.currentSpaceId)
      }
      if (autoSavedViewFallback && savedModelViewBox) {
        view.validateAutoSavedModelView(savedModelViewBox)
      }
      // R14 / remapped-handle opens can leave the active sheet with `isLoaded`
      // set but zero scene entities. After the open drain, force a BTR reload
      // and re-fit when the canvas would otherwise stay blank.
      void view.waitUntilIdle(120_000).then(async idle => {
        if (!idle) return
        const activeId = db.currentSpaceId
        const modelId = db.tables.blockTable.modelSpace.objectId
        const activeLayout = view.cadScene?.layouts.get(activeId)
        const dbBlock = db.tables.blockTable.getIdAt(activeId)
        let dbEntityCount = 0
        if (dbBlock?.newIterator) {
          for (const _ of dbBlock.newIterator()) dbEntityCount++
        }
        const sceneEmpty = !activeLayout || activeLayout.entityCount === 0
        if (!(dbEntityCount > 0 && sceneEmpty)) return

        view.ensureLayoutEntitiesLoaded(activeId, { forceIfEmpty: true })
        if (modelId !== activeId) {
          view.ensureLayoutEntitiesLoaded(modelId, { forceIfEmpty: true })
        }
        const reloaded = await view.waitUntilIdle(60_000)
        if (!reloaded) return
        const box = view.getDrawingExtents()
        if (box) {
          view.zoomTo(box)
          AcApZoomCmd.rememberOriginalView(view, activeId)
        }
      })
      // Headless multi-layout export: convert paper tabs the open stream did
      // not already claim. `ensureEntitiesConvertedForExport` waits for the
      // open drain first, so this must not be a second full pass over
      // in-flight model-space entities (that pass is serial and duplicates
      // geometry). Fire-and-forget: onAfterOpenDocument is sync;
      // waitUntilIdle / CLI waitForSceneIdle observe the work this starts.
      if (options?.convertAllLayouts) {
        void view
          .ensureEntitiesConvertedForExport({
            includeInvisibleLayers: options.convertInvisibleLayers !== false,
            includeLayouts: true
          })
          .catch(error => {
            log.error(
              '[AcApDocManager] convertAllLayouts export convert failed',
              error
            )
          })
      }
      // OPENPROF: db.read is done; wait for batchConvert to drain, then print.
      this._openFileProfiler.markReadCompleteAndScheduleReport(view)
    } else {
      this._openFileProfiler.cancel()
      this.openProgressView.endProgressiveOpenFit()
      this.regen()
    }
  }

  /**
   * Checks whether the current document's database already has usable content
   * even though the open operation reported failure.
   *
   * @returns True when the database has recoverable partial content.
   * @protected
   */
  protected hasRecoverablePartialContent(): boolean {
    const db = (this._openingSession ?? this._activeSession).doc.database
    // `db.extents` comes from the DWG/DXF header, and some DXF files omit it
    // entirely, leaving it empty even when entities parsed successfully. Check
    // for actual entities in model space first, and only fall back to the
    // (unreliable) header extents when model space itself is unavailable.
    const modelSpace = db.tables.blockTable.modelSpace
    if (modelSpace) {
      return modelSpace.newIterator().count > 0
    }
    return !db.extents.isEmpty()
  }

  /**
   * Sets up or validates database opening options.
   *
   * Fonts are not loaded during open; {@link FontManager.lazyFontLoading}
   * fetches them on demand while text is drawn.
   *
   * @param options - Optional database opening options to validate/modify
   * @returns The validated options object
   * @private
   */
  private setOptions(options?: AcApOpenDatabaseOptions) {
    if (options == null) {
      options = {
        drawNoPlotLayers: false,
        progressiveRendering: false
      }
    } else {
      this.stripObsoleteFontOpenOptions(options)
      this.stripDeprecatedWaitForTextGeometry(options)
      if (options.drawNoPlotLayers == null) {
        options.drawNoPlotLayers = false
      }
      if (options.progressiveRendering == null) {
        options.progressiveRendering = false
      }
    }
    return options
  }

  /**
   * Drops deprecated {@link AcApOpenDatabaseOptions.waitForTextGeometry}.
   *
   * Both stages of progressive rendering — mid-open paints, and whether the
   * open overlay waits for deferred text — are controlled by
   * `progressiveRendering`. The old flag is stripped so it cannot be forwarded
   * into `db.read`.
   */
  private stripDeprecatedWaitForTextGeometry(options: AcApOpenDatabaseOptions) {
    if (options.waitForTextGeometry == null) {
      return
    }
    delete options.waitForTextGeometry
    console.warn(
      '[AcApDocManager] Ignoring deprecated open option waitForTextGeometry; ' +
        'both stages of progressive rendering are controlled by progressiveRendering.'
    )
  }

  /**
   * Removes removed open-time font options that integrators may still pass via
   * cast/spread so they cannot silently affect `db.read`.
   */
  private stripObsoleteFontOpenOptions(options: AcApOpenDatabaseOptions) {
    const legacy = options as AcApOpenDatabaseOptions & {
      fontLoader?: unknown
      failOnFontLoadError?: unknown
    }
    const hadFontLoader = legacy.fontLoader != null
    const hadFailOnFontLoadError = legacy.failOnFontLoadError != null
    if (!hadFontLoader && !hadFailOnFontLoadError) {
      return
    }
    delete legacy.fontLoader
    delete legacy.failOnFontLoadError
    console.warn(
      '[AcApDocManager] Ignoring obsolete open options ' +
        [
          hadFontLoader ? 'fontLoader' : null,
          hadFailOnFontLoadError ? 'failOnFontLoadError' : null
        ]
          .filter(Boolean)
          .join(', ') +
        '; fonts load on demand via FontManager.lazyFontLoading.'
    )
  }

  /**
   * Resolves the open mode used in document lifecycle events.
   *
   * When callers omit `mode`, document open APIs default to read mode.
   */
  private getDocumentEventMode(options?: AcApOpenDatabaseOptions) {
    return options?.mode ?? AcEdOpenMode.Read
  }

  /**
   * Resolves how the view is framed when a document finishes opening.
   *
   * Explicit `openViewMode` wins; otherwise Read/Review zoom to the drawing and
   * Write restores AutoCAD's saved view.
   */
  private resolveOpenViewMode(
    options?: AcApOpenDatabaseOptions
  ): AcApOpenViewMode {
    if (options?.openViewMode != null) {
      return options.openViewMode
    }
    const mode = this.getDocumentEventMode(options)
    return mode === AcEdOpenMode.Write
      ? AcApOpenViewMode.Saved
      : AcApOpenViewMode.Extents
  }

  /**
   * Shows a spinner overlay, optionally with a message (e.g. HTML export).
   *
   * Supports nested calls via an internal reference count; the overlay stays
   * visible until the outermost matching {@link hideBusyIndicator} runs.
   */
  showBusyIndicator(message?: string): void {
    this._busyIndicator.show(message)
  }

  /**
   * Moves busy/open-file overlays onto `host`.
   *
   * In split view the host is overridden to the canvas being opened or focused.
   *
   * @param host - Default overlay parent when not in split view.
   */
  setBusyIndicatorHost(host: HTMLElement): void {
    this._busyIndicatorHost = host
    this.syncProgressOverlayHost()
  }

  /**
   * Pins progress overlays to the canvas being opened, or the active canvas
   * when a split view exists.
   */
  private get openProgressView(): AcTrView2d {
    return (this._openingSession?.context.view as AcTrView2d) ?? this.curView
  }

  /**
   * Pins the open-file overlay to the session that is currently reading a file.
   */
  private beginOpenProgress() {
    this._openingSession = this._activeSession
    this.syncProgressOverlayHost()
  }

  /**
   * Releases the open-file overlay pin after the spinner hides.
   */
  private onOpenProgressHidden() {
    const opening = this._openingSession
    this._openingSession = undefined
    if (
      opening &&
      this._sessions.includes(opening) &&
      opening !== this._activeSession
    ) {
      opening.context.suspend()
    }
    this.syncProgressOverlayHost()
  }

  /**
   * Pins progress overlays to the canvas being opened when a split view exists.
   *
   * @param view - Canvas whose container receives the overlay.
   */
  private syncProgressOverlayHost(
    view: AcTrView2d = this.openProgressView
  ): void {
    const host = this._splitView ? view.container : this._busyIndicatorHost
    this._openFileProgress.setHost(host)
    this._busyIndicator.setHost(host)
  }

  /**
   * Hides the spinner overlay shown by {@link showBusyIndicator}.
   *
   * No-op when the reference count is already zero.
   */
  hideBusyIndicator(): void {
    this._busyIndicator.hide()
  }

  /**
   * Updates the message on the active busy overlay.
   *
   * @param message - New message text; pass an empty string to hide the label
   */
  setBusyIndicatorMessage(message: string): void {
    this._busyIndicator.setMessage(message)
  }

  /**
   * Runs {@link work} while the busy overlay is visible.
   *
   * The overlay is always hidden in a `finally` block, even when {@link work}
   * throws.
   */
  async withBusyIndicator<T>(
    work: () => T | Promise<T>,
    message?: string
  ): Promise<T> {
    return this._busyIndicator.withBusyIndicator(work, message)
  }

  /**
   * Initializes background workers used by the viewer runtime.
   *
   * Points the MText renderer at its Web Worker script for text layout and
   * shaping. DXF parsing is handled by the built-in converter in
   * `@mlightcad/data-model`. DWG converters are **not** registered here —
   * hosts that need DWG must depend on and register a converter themselves
   * (e.g. `@mlightcad/libredwg-converter`).
   */
  private registerWorkers(webworkerFileUrls?: AcApWebworkerFiles) {
    const mtextRenderer = AcTrMTextRenderer.getInstance()
    mtextRenderer.initialize(
      webworkerFileUrls?.mtextRender ?? DEFAULT_WEBWORKER_FILE_URLS.mtextRender
    )
    void mtextRenderer.setDefaultFonts([...FontManager.instance.defaultFonts])
  }

  /**
   * Dynamically loads built-in simple UI chrome (`toolbar` + dock palettes).
   */
  private async loadSimpleUi(
    options: import('../ui/AcUiSimpleUiOptions.js').AcUiSimpleUiOptions
  ) {
    try {
      const { AcApSimpleUiChrome } = await import('../ui/AcApSimpleUiChrome.js')
      const chrome = new AcApSimpleUiChrome(options)
      chrome.start(this.commandManager)
      this._simpleUiChrome = chrome
      return chrome
    } catch (error) {
      log.error('[AcApDocManager] Error loading simple UI chrome:', error)
      return undefined
    }
  }

  /**
   * Loads plugins automatically based on the provided configuration.
   *
   * This method is called during initialization if plugins are configured.
   * It supports loading from both configuration arrays and folder paths.
   *
   * @param pluginsConfig - Plugin loading configuration
   * @private
   */
  private async loadPlugins(pluginsConfig?: AcApDocManagerOptions['plugins']) {
    if (!pluginsConfig) {
      return
    }

    // Load plugins from configuration array
    if (pluginsConfig.fromConfig && pluginsConfig.fromConfig.length > 0) {
      try {
        const result = await this._pluginManager.loadPluginsFromConfig(
          pluginsConfig.fromConfig,
          { continueOnError: true }
        )
        if (result.loaded.length > 0) {
          log.info(
            `[AcApDocManager] Loaded ${result.loaded.length} plugin(s) from config:`,
            result.loaded
          )
        }
        if (result.failed.length > 0) {
          log.warn(
            `[AcApDocManager] Failed to load ${result.failed.length} plugin(s):`,
            result.failed.map(f => `${f.name}: ${f.error.message}`)
          )
        }
      } catch (error) {
        log.error('[AcApDocManager] Error loading plugins from config:', error)
      }
    }

    // Load plugins from folder
    if (pluginsConfig.fromFolder) {
      try {
        const result = await this._pluginManager.loadPluginsFromFolder(
          pluginsConfig.fromFolder.folderPath,
          {
            pluginList: pluginsConfig.fromFolder.pluginList,
            continueOnError: pluginsConfig.fromFolder.continueOnError ?? true
          }
        )
        if (result.loaded.length > 0) {
          log.info(
            `[AcApDocManager] Loaded ${result.loaded.length} plugin(s) from folder:`,
            result.loaded
          )
        }
        if (result.failed.length > 0) {
          log.warn(
            `[AcApDocManager] Failed to load ${result.failed.length} plugin(s) from folder:`,
            result.failed.map(f => `${f.name}: ${f.error.message}`)
          )
        }
      } catch (error) {
        log.error('[AcApDocManager] Error loading plugins from folder:', error)
      }
    }
  }

  /**
   * Forwards database open-progress events to the overlay and header sysvars.
   *
   * @param doc - Document whose `openProgress` events should drive the overlay.
   */
  private bindOpenProgress(doc: AcApDocument) {
    doc.database.events.openProgress.addEventListener(args => {
      this._openFileProgress.handle({
        database: doc.database,
        percentage: args.percentage,
        stage: args.stage,
        subStage: args.subStage,
        subStageStatus: args.subStageStatus,
        data: args.data
      })

      // Text styles are in the table when STYLE ends — start font download
      // immediately so it overlaps LAYER / BLOCK / ENTITY parse and linework.
      if (args.subStage === 'STYLE' && args.subStageStatus === 'END') {
        const session = this._sessions.find(item => item.doc === doc)
        const view = (session?.context.view as AcTrView2d) ?? this.curView
        // Prefer the opening doc's session view so split-canvas opens do not
        // kick preload on the wrong renderer.
        if (view) {
          view.startTextStyleFontPreload(doc.database)
        }
      }

      if (args.subStage !== 'HEADER') {
        return
      }
      const session = this._sessions.find(item => item.doc === doc)
      const view = (session?.context.view as AcTrView2d) ?? this.curView
      view.ltscale = doc.database.ltscale
      view.celtscale = doc.database.celtscale
      view.renderer.showLineWeight = doc.database.lwdisplay
      // Open-with-LWDISPLAY-on converts fat geometry up front; later toggles
      // can flip linewidth without another upgrade regen.
      if (doc.database.lwdisplay) {
        view.markLineWeightGeometryReady()
      }
    })
  }

  /**
   * Parks the live view onto the active session so another document can take the canvas.
   */
  private parkActiveSession() {
    this._activeSession.context.suspend()
    this._activeSession.viewState = this.curView.captureSessionState()
  }

  /**
   * Reuses an Untitled on `targetView` when it has no file identity and no
   * entities; otherwise creates a new session on that view.
   *
   * When `targetView` is a different canvas (split comparison), the current
   * view keeps rendering — GPU scenes are never moved between renderers.
   *
   * @param targetView - Canvas that will receive the open; defaults to {@link curView}.
   * @returns True when a new session was created.
   */
  private async ensureOpenSession(targetView?: AcTrView2d): Promise<boolean> {
    const view = targetView ?? this.curView

    if (view === this.curView && this.curDocument.isReusableUntitled) {
      return false
    }

    const occupant = this._sessions.find(
      session => session.context.view === view
    )
    if (occupant?.doc.isReusableUntitled) {
      if (occupant !== this._activeSession) {
        await this.activateDocument(occupant.doc)
      }
      return false
    }

    await this._commandManager.cancelActive()
    this._activeSession.context.suspend()
    if (view === this.curView) {
      this._activeSession.viewState = this.curView.beginNewSession()
    }

    const doc = new AcApDocument()
    const context = new AcApContext(view, doc)
    const session = new AcApDocSession(`doc-${this._nextSessionId++}`, context)
    this._sessions.push(session)
    this._activeSession = session
    acapBindMarkupSession(session.id)
    acdbHostApplicationServices().workingDatabase = doc.database
    this._pluginManager.setContext(context)
    this.bindOpenProgress(doc)
    this.events.documentCreated.dispatch({
      doc,
      mode: doc.openMode
    })
    return true
  }

  /**
   * Drops a session created for an open that failed before activation completed.
   */
  private async closeFailedOpenSession() {
    if (this._sessions.length <= 1) {
      return
    }
    await this.closeDocument(this.curDocument)
  }

  /**
   * Replaces the last remaining session with a fresh Untitled drawing.
   *
   * @param session - The only remaining session to recycle.
   */
  private resetActiveSessionToUntitled(session: AcApDocSession) {
    const oldDoc = session.doc
    const oldId = session.id
    AcApXrefManager.instance.clearAll()
    this.clearOverlays()
    resetMeasurementSession()
    resetMarkupSession()
    this.curView.clear()
    session.context.dispose()
    oldDoc.destroy()
    acapDisposeMarkupSession(oldId)
    const doc = new AcApDocument()
    const context = new AcApContext(this.curView, doc)
    const replacement = new AcApDocSession(
      `doc-${this._nextSessionId++}`,
      context
    )
    this._sessions = [replacement]
    this._activeSession = replacement
    acapBindMarkupSession(replacement.id)
    acdbHostApplicationServices().workingDatabase = doc.database
    this._pluginManager.setContext(context)
    this.bindOpenProgress(doc)
    this.curView.bindDrawDatabase(doc.database)
    this.setActiveLayout(this.curView, doc.database)
  }

  /**
   * Removes overlay layouts belonging to a session being closed.
   *
   * @param session - Session whose overlays should be disposed.
   */
  private clearSessionOverlays(session: AcApDocSession) {
    const scene = this.sessionCadScene(session)
    for (const overlay of session.overlays.values()) {
      scene.internalScene.remove(overlay.layout.internalObject)
      overlay.layout.clear()
    }
    session.overlays.clear()
  }

  /**
   * Scene that currently owns `session`'s overlay layouts.
   * Parked sessions keep overlays on {@link AcApDocSession.viewState}; live
   * split-view sessions keep them on their own canvas, not {@link curView}.
   */
  private sessionCadScene(session: AcApDocSession) {
    return (
      session.viewState?.scene ?? (session.context.view as AcTrView2d).cadScene
    )
  }
}
