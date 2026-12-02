<script setup lang="ts">
import '@mlightcad/ribbon/style.css'

import {
  ChatLineSquare,
  CopyDocument,
  Delete,
  Hide,
  RefreshRight,
  Right,
  Scissor,
  Stamp,
  View
} from '@element-plus/icons-vue'
import {
  AcApConvertToDxfCmd,
  acapCssColor,
  AcApDocManager,
  acapDrawStyleKindForCommand,
  acapGetMeasurementColor,
  acapGetMeasurementCustomTextHeightWcs,
  acapGetMeasurementFontSize,
  acapGetMeasurementTextHeightMode,
  AcApLayerService,
  AcApNamedViewService,
  AcApOpenCmd,
  AcApQNewCmd,
  acapRunDatabaseEdit,
  acapRunDataSourceMenuAction,
  acapScreenPxToWcs,
  acapSetCommandLineVisible,
  acapSetMeasurementDrawColor,
  acapSetMeasurementTextHeight,
  acapSetShortCutToolbarVisible,
  AcApSettingManager,
  AcApUcsService,
  type AcEdCommandEventArgs,
  AcEdOpenMode,
  type AcTrView2d,
  acuiOpenTextHeightDialog,
  acuiResolveTextHeightDialogInitials,
  acuiResolveTextHeightPatch,
  applyMarkupStyleToSelection,
  applyMeasurementStyleToSelection,
  cssToMarkupColor,
  defaultMarkupColor,
  getActiveMeasurementStyle,
  getEffectiveMeasurementUnits,
  getMarkupCustomTextHeightWcs,
  getMarkupFontSize,
  getMarkupStore,
  getMarkupTextHeightMode,
  getMeasurementSnapshot,
  getSelectedMeasurementId,
  isMarkupVisible,
  isMeasurementVisible,
  markupColorToCss,
  MEASUREMENT_LENGTH_UNIT_FOLLOW_DRAWING,
  refreshMeasurementValueLabels,
  setMarkupDrawColor,
  setMarkupTextHeight,
  setMeasurementUnitOverride,
  subscribeMeasurementSelection
} from '@mlightcad/cad-simple-viewer'
import {
  AcCmColor,
  AcDbAngleUnits,
  AcDbDatabase,
  AcDbEntity,
  AcDbHatch,
  AcDbLinearUnits,
  AcDbObjectId,
  AcDbSystemVariables,
  AcDbSysVarManager,
  AcGiLineWeight
} from '@mlightcad/data-model'
import {
  FileMenuItemModel,
  MlRibbon,
  RibbonGroupModel,
  RibbonItemModel,
  RibbonLocaleTexts,
  RibbonTabModel
} from '@mlightcad/ribbon'
import { ElButton, ElTooltip } from 'element-plus'
import {
  type Component,
  computed,
  onMounted,
  onUnmounted,
  ref,
  shallowRef,
  watch
} from 'vue'
import { useI18n } from 'vue-i18n'

import {
  mlApplyPluginMenu,
  mlApplyPluginRibbon,
  mlRunPluginMenuItem
} from '../../app/pluginRibbon'
import { ensurePluginUiBridge, pluginUiRevision } from '../../app/pluginUi'
import type { LayerStateSnapshot, LayerStateToggleKey } from '../../composable'
import {
  LAYER_FILTER_ALL,
  useDataSources,
  useDocument,
  useIsMobile,
  useLayerFilters,
  useLayers,
  useSettings,
  useSystemVars,
  useUndoRedo
} from '../../composable'
import { markComponentConfigRaw } from '../../composable/markComponentConfigRaw'
import {
  bumpNamedViewsRevision,
  namedViewsRevision
} from '../../composable/namedViewsRevision'
import { LocaleProp } from '../../locale'
import {
  arcCenterStartAngle,
  arcCenterStartEnd,
  arcCenterStartLength,
  arcStartCenterAngle,
  arcStartCenterEnd,
  arcStartCenterLength,
  arcStartEndAngle,
  arcStartEndDirection,
  arcStartEndRadius,
  arcThreePoints,
  attachDwg,
  attachImage,
  bdetect,
  bsearch,
  chamfer,
  circleCenterDiameter,
  circleCenterRadius,
  circleTanTanRadius,
  circleTanTanTan,
  circleThreePoints,
  circleTwoPoints,
  commandLine,
  copyBase,
  countlist,
  defineAttribute,
  dimAligned,
  dimAngular,
  dimArc,
  dimBaseline,
  dimContinue,
  dimDiameter,
  dimLinear,
  dimOrdinate,
  dimRadius,
  dimStyle,
  editAttribute,
  ellipseArc,
  ellipseCenter,
  explode,
  extend,
  fillet,
  find,
  group,
  groupEdit,
  groupSelect,
  hatch,
  join,
  layerCurrent,
  layerFreeze,
  layerIsolate,
  layerLock,
  layerOff,
  layerOn,
  layerPrevious,
  layerUnfreeze,
  layerUnisolate,
  layerUnlock,
  layoutTabs,
  line,
  mirror,
  mleader,
  mleaderAdd,
  mleaderRemove,
  mleaderStyle,
  mline,
  move,
  mtext,
  multiPoints,
  namedUcs,
  newView,
  offset,
  pasteBlock,
  pasteClip,
  pasteOrig,
  polygon,
  polyline,
  properties,
  qselect,
  ray,
  rect,
  revFreeDraw,
  scale,
  setting,
  shortCutToolbar,
  splineFitPoints,
  statusBar,
  stretch,
  textStyle,
  toolbar,
  trim,
  ucs,
  ucsIcon,
  ungroup,
  viewCubeCompass,
  viewManager,
  xline
} from '../../svg'
import {
  clearMarkups,
  clearMeasurements,
  exportIcon,
  importIcon,
  layer,
  markupLine,
  markupPanel,
  measureAngle,
  measureArc,
  measureArea,
  measureContinuous,
  measureDistance,
  measurementPanel,
  measurePoint,
  pan as panIcon,
  redo as redoIcon,
  revCircle,
  revCloud,
  revRect,
  revText,
  undo as undoIcon,
  zoomToBox,
  zoomToExtent
} from '../../svg/toolbarIcons'
import MlBlockInsertGallery from '../common/MlBlockInsertGallery.vue'
import MlLayerSelect from '../common/MlLayerSelect.vue'
import MlCharacterMapDialog from '../dialog/MlCharacterMapDialog.vue'
import MlRibbonFileName from './MlRibbonFileName.vue'
import MlRibbonLanguageSelector from './MlRibbonLanguageSelector.vue'
import MlRibbonMeasurementUnitsPanel from './MlRibbonMeasurementUnitsPanel.vue'
import MlRibbonPropertyColorDropdown from './MlRibbonPropertyColorDropdown.vue'
import MlRibbonPropertyLineTypeSelect from './MlRibbonPropertyLineTypeSelect.vue'
import MlRibbonPropertyLineWeightSelect from './MlRibbonPropertyLineWeightSelect.vue'
import MlRibbonTextHeightButton from './MlRibbonTextHeightButton.vue'
import { classifyOverlaySelection } from './overlaySelectionKind'
import { useHatchContextualRibbon } from './useHatchContextualRibbon'
import { useMTextContextualRibbon } from './useMTextContextualRibbon'

/** Shared control width for color / text-height in overlay Style panels. */
const OVERLAY_STYLE_CONTROL_WIDTH = '120px'

/** Authoring mode for overlay text height (Fit to screen vs world height). */
type OverlayTextHeightMode = 'adaptive' | 'custom'

interface Props {
  currentLocale?: LocaleProp
}

/**
 * Subset of the system variable change event used by the ribbon property sync.
 */
interface RibbonSysVarChangeEvent {
  /** Database whose system variable changed. */
  database: AcDbDatabase
  /** Name of the updated system variable. */
  name: string
}

const props = withDefaults(defineProps<Props>(), {
  currentLocale: undefined
})

const features = useSettings()
const systemVars = useSystemVars(AcApDocManager.instance)
const { isSmallViewport } = useIsMobile()
const ribbonContainerRef = ref<HTMLElement>()
const { isDocumentOpening, openMode: docOpenMode } = useDocument()
const { canUndo, canRedo } = useUndoRedo()
const { menuItems: dataSourceMenuItems, isSingleLocalOpen } = useDataSources()
const { t, locale } = useI18n()
const isMarkupOverlayVisible = ref(true)
const isMeasurementOverlayVisible = ref(true)
/** View → Coordinates UCS Icon toggle (mirrors {@link AcApUcsService} icon.on). */
const isUcsIconVisible = ref(AcApUcsService.getIconSettings().on)
const isLayoutTabVisible = computed(() => systemVars.layouttab !== 0)
const isStatusBarVisible = computed(() => systemVars.statusbar !== 0)
const markupDrawColor = shallowRef(defaultMarkupColor())
const markupDrawColorDisplay = ref(markupColorToCss(markupDrawColor.value))
const markupTextHeightMode = ref<OverlayTextHeightMode>(
  getMarkupTextHeightMode()
)
const markupTextHeightWcs = ref<number | undefined>(
  getMarkupCustomTextHeightWcs()
)
const measurementDrawColor = shallowRef(new AcCmColor())
const measurementDrawColorDisplay = ref('#7b8794')
const measurementTextHeightMode = ref<OverlayTextHeightMode>(
  acapGetMeasurementTextHeightMode()
)
const measurementTextHeightWcs = ref<number | undefined>(
  acapGetMeasurementCustomTextHeightWcs()
)
let textHeightDialogOpen = false
const measurementLunits = ref(AcDbLinearUnits.Decimal)
const measurementLuprec = ref(4)
const measurementAunits = ref(AcDbAngleUnits.DecimalDegrees)
const measurementAuprec = ref(0)
const measurementLengthUnit = ref<number>(
  MEASUREMENT_LENGTH_UNIT_FOLLOW_DRAWING
)
const isRibbonDisabled = computed(() => isDocumentOpening.value)
const ribbonColor = ref<AcCmColor | undefined>(new AcCmColor())
const ribbonColorDisplay = ref('#7b8794')
const ribbonLineType = ref<string | undefined>('ByLayer')
const ribbonLineWeight = ref<AcGiLineWeight | undefined>(AcGiLineWeight.ByLayer)
const ribbonDisplayedLayerName = ref('')
const activeRibbonTabId = ref('home')
/** Whether PICKSTYLE group-selection bit is on (values 1 or 3). */
const pickstyleGroupOn = ref(true)
const {
  handleCommandWillStart: handleHatchCommandWillStart,
  handleCommandEnded: handleHatchCommandEnded,
  handleSelectionContextChanged: handleHatchSelectionContextChanged,
  handleItem: handleHatchItem,
  buildContextualTab: buildHatchContextualTab
} = useHatchContextualRibbon({
  activeTabId: activeRibbonTabId,
  clearSelection: () => getCurrentSelectionSet()?.clear()
})
const {
  handleCommandWillStart: handleMTextCommandWillStart,
  handleCommandEnded: handleMTextCommandEnded,
  syncActiveEditorContext: syncMTextActiveEditorContext,
  handleItem: handleMTextItem,
  buildContextualTab: buildMTextContextualTab,
  characterMapVisible: mtextCharacterMapVisible,
  characterMapFontOptions: mtextCharacterMapFontOptions,
  characterMapInitialFont: mtextCharacterMapInitialFont,
  handleCharacterMapInsert: handleMTextCharacterMapInsert
} = useMTextContextualRibbon({
  activeTabId: activeRibbonTabId
})
const {
  layers: ribbonLayers,
  currentLayerName: ribbonStoreCurrentLayerName,
  setCurrentLayer: setRibbonCurrentLayer,
  toggleLayerState: toggleRibbonLayerState,
  captureLayerSnapshot: captureRibbonLayerSnapshot
} = useLayers(AcApDocManager.instance)
const { selectedFilterId, matchesSelectedFilter } = useLayerFilters(
  AcApDocManager.instance
)
const ribbonLayerOptions = computed(() => {
  const db = AcApDocManager.instance?.curDocument?.database
  const filterId = selectedFilterId.value
  const currentName = ribbonDisplayedLayerName.value

  return ribbonLayers
    .filter(layer => {
      if (layer.name === currentName) return true
      if (filterId === LAYER_FILTER_ALL || !db) return true
      const record = db.tables.layerTable.getAt(layer.name)
      return record ? matchesSelectedFilter(record) : false
    })
    .map(layer => ({
      value: layer.name,
      name: layer.name,
      cssColor: layer.cssColor || '#7b8794',
      isOn: layer.isOn,
      isLocked: layer.isLocked,
      isFrozen: layer.isFrozen,
      lineType: layer.linetype
    }))
})
const ribbonLayerIsolationSnapshot = ref<LayerStateSnapshot | null>(null)
const ribbonLayerPreviousSnapshot = ref<LayerStateSnapshot | null>(null)

let observedDatabase: AcDbDatabase | undefined

/**
 * Returns the selection set attached to the active view, if any.
 */
const getCurrentSelectionSet = () =>
  AcApDocManager.instance?.curView?.selectionSet

let observedSelectionSet: ReturnType<typeof getCurrentSelectionSet> | undefined
const selectedEntityIds = ref<AcDbObjectId[]>([])

/**
 * Returns the database currently attached to the active document, if any.
 */
const getCurrentDatabase = () => AcApDocManager.instance?.curDocument?.database

function createByLayerColor() {
  const color = new AcCmColor()
  color.setByLayer()
  return color
}

function syncSelectedEntityIds() {
  selectedEntityIds.value = [...(getCurrentSelectionSet()?.ids ?? [])]
}

function getSelectedEntities(db: AcDbDatabase) {
  return selectedEntityIds.value
    .map(id => db.tables.blockTable.getEntityById(id))
    .filter((entity): entity is AcDbEntity => entity != null)
}

function syncHatchSelectionContext(db = getCurrentDatabase()) {
  if (!db || selectedEntityIds.value.length === 0) {
    handleHatchSelectionContextChanged(false)
    return
  }

  const selectedEntities = getSelectedEntities(db)
  const isOnlyHatchSelection =
    selectedEntities.length === selectedEntityIds.value.length &&
    selectedEntities.every(
      entity =>
        entity instanceof AcDbHatch &&
        !AcApLayerService.isEntityOnLockedLayer(db, entity)
    )
  handleHatchSelectionContextChanged(isOnlyHatchSelection)
}

function getCommonValue<T>(
  entities: AcDbEntity[],
  resolve: (entity: AcDbEntity) => T
) {
  if (!entities.length) return undefined
  const first = resolve(entities[0])
  return entities.every(entity => resolve(entity) === first) ? first : undefined
}

function resolveRibbonColorDisplay(
  color: AcCmColor | undefined,
  db: AcDbDatabase,
  layerName?: string
) {
  if (!color) return ''
  if (color.isByLayer) {
    if (!layerName) return '#7b8794'
    return db.tables.layerTable.getAt(layerName)?.color.cssColor || '#7b8794'
  }
  if (color.isByBlock) return '#a0a8b8'
  return color.cssColor || '#7b8794'
}

/**
 * Mirrors the active drawing's current property defaults into ribbon-local refs.
 *
 * @param db Database whose `CECOLOR`, `CELTYPE`, and `CELWEIGHT` values should be reflected.
 */
const syncRibbonProperties = (db = getCurrentDatabase()) => {
  if (!db) {
    ribbonColor.value = new AcCmColor()
    ribbonColorDisplay.value = '#7b8794'
    ribbonLineWeight.value = AcGiLineWeight.ByLayer
    ribbonLineType.value = 'ByLayer'
    ribbonDisplayedLayerName.value = ''
    return
  }

  const selectedEntities = getSelectedEntities(db)
  const commonLayerName = getCommonValue(
    selectedEntities,
    entity => entity.layer ?? ''
  )
  const commonLineType = getCommonValue(
    selectedEntities,
    entity => entity.lineType || 'ByLayer'
  )
  const commonLineWeight = getCommonValue(
    selectedEntities,
    entity => entity.lineWeight ?? AcGiLineWeight.ByLayer
  )
  const commonColorKey = getCommonValue(
    selectedEntities,
    entity => entity.color?.toString() ?? createByLayerColor().toString()
  )
  const commonColor =
    commonColorKey != null
      ? (AcCmColor.fromString(commonColorKey) ?? createByLayerColor())
      : undefined

  ribbonColor.value =
    selectedEntities.length > 0 ? commonColor : db.cecolor.clone()
  ribbonDisplayedLayerName.value =
    selectedEntities.length > 0 ? (commonLayerName ?? '') : db.clayer
  ribbonLineType.value =
    selectedEntities.length > 0 ? commonLineType : db.celtype || 'ByLayer'
  ribbonLineWeight.value =
    selectedEntities.length > 0 ? commonLineWeight : db.celweight
  ribbonColorDisplay.value =
    selectedEntities.length > 0
      ? resolveRibbonColorDisplay(commonColor, db, commonLayerName)
      : resolveRibbonColorDisplay(db.cecolor, db, db.clayer)
}

const syncMarkupVisibility = () => {
  isMarkupOverlayVisible.value = isMarkupVisible()
}

const syncMeasurementVisibility = () => {
  isMeasurementOverlayVisible.value = isMeasurementVisible()
}

const syncUcsIconVisibility = () => {
  isUcsIconVisible.value = AcApUcsService.getIconSettings().on
}

AcApUcsService.events.ucsChanged.addEventListener(syncUcsIconVisibility)

const handleAnnotationLayerChange = () => {
  syncRibbonProperties(observedDatabase)
}

const handleSelectionChanged = () => {
  syncSelectedEntityIds()
  syncRibbonProperties(observedDatabase)
  syncHatchSelectionContext(observedDatabase)
  // Failsafe for double-click MTEXT edit: keep Text Editor contextual tab
  // aligned with the active input box even if a ribbon watcher raced the
  // initial editor-bridge notification (issue #790 follow-up).
  syncMTextActiveEditorContext()
}

const handleObservedEntityChange = (args: {
  entity?: AcDbEntity | AcDbEntity[]
}) => {
  const entities = Array.isArray(args.entity) ? args.entity : [args.entity]
  const hasSelectedEntityChanged = entities.some(
    entity =>
      entity?.objectId != null &&
      selectedEntityIds.value.includes(entity.objectId)
  )

  if (!hasSelectedEntityChanged) return
  syncRibbonProperties(observedDatabase)
  syncHatchSelectionContext(observedDatabase)
  syncMTextActiveEditorContext()
}

/**
 * Updates ribbon property controls when document default drawing properties change.
 *
 * @param args System variable change payload raised by the CAD runtime.
 */
const syncPickstyleGroupOn = (database?: AcDbDatabase) => {
  const db = database ?? getCurrentDatabase()
  if (!db) {
    pickstyleGroupOn.value = true
    return
  }
  const raw = AcDbSysVarManager.instance().getVar(
    AcDbSystemVariables.PICKSTYLE,
    db
  )
  const value = typeof raw === 'number' ? raw : Number(raw)
  pickstyleGroupOn.value = Number.isFinite(value)
    ? (Math.trunc(value) & 1) !== 0
    : true
}

const togglePickstyleGroupSelection = () => {
  const db = getCurrentDatabase()
  if (!db) return
  const raw = AcDbSysVarManager.instance().getVar(
    AcDbSystemVariables.PICKSTYLE,
    db
  )
  const current = typeof raw === 'number' ? Math.trunc(raw) : 1
  const next = (current & 1) !== 0 ? current & ~1 : current | 1
  AcDbSysVarManager.instance().setVar(AcDbSystemVariables.PICKSTYLE, next, db)
  pickstyleGroupOn.value = (next & 1) !== 0
}

const handleSysVarChange = (args: RibbonSysVarChangeEvent) => {
  if (args.database !== observedDatabase) return

  switch (args.name.toUpperCase()) {
    case 'CECOLOR':
    case 'CELTYPE':
    case 'CELWEIGHT':
      syncRibbonProperties(args.database)
      break
    case 'CLAYER':
      syncRibbonProperties(args.database)
      break
    case 'PICKSTYLE':
      syncPickstyleGroupOn(args.database)
      break
    case 'LUNITS':
    case 'LUPREC':
    case 'AUNITS':
    case 'AUPREC':
    case 'INSUNITS':
    case 'MEASUREMENT':
      syncMeasurementUnitControls()
      refreshCurrentMeasurementLabels()
      break
    default:
      break
  }
}

// Palette (and other useLayers consumers) update CLAYER via AcApLayerStore, which
// may notify before the deferred sysVarChanged event. Keep the Home layer dropdown
// in sync with the store's current layer.
watch(ribbonStoreCurrentLayerName, () => {
  syncRibbonProperties(getCurrentDatabase())
})

const bindSelectionEvents = (selectionSet = getCurrentSelectionSet()) => {
  if (observedSelectionSet === selectionSet) return

  if (observedSelectionSet) {
    observedSelectionSet.events.selectionAdded.removeEventListener(
      handleSelectionChanged
    )
    observedSelectionSet.events.selectionRemoved.removeEventListener(
      handleSelectionChanged
    )
  }

  observedSelectionSet = selectionSet
  syncSelectedEntityIds()

  if (!observedSelectionSet) return

  observedSelectionSet.events.selectionAdded.addEventListener(
    handleSelectionChanged
  )
  observedSelectionSet.events.selectionRemoved.addEventListener(
    handleSelectionChanged
  )
}

const bindAnnotationVisibilityEvents = (db?: AcDbDatabase) => {
  if (observedDatabase === db) return

  if (observedDatabase) {
    observedDatabase.events.layerAppended.removeEventListener(
      handleAnnotationLayerChange
    )
    observedDatabase.events.layerModified.removeEventListener(
      handleAnnotationLayerChange
    )
    observedDatabase.events.entityModified.removeEventListener(
      handleObservedEntityChange
    )
    observedDatabase.events.entityErased.removeEventListener(
      handleObservedEntityChange
    )
  }

  observedDatabase = db

  if (!observedDatabase) return

  observedDatabase.events.layerAppended.addEventListener(
    handleAnnotationLayerChange
  )
  observedDatabase.events.layerModified.addEventListener(
    handleAnnotationLayerChange
  )
  observedDatabase.events.entityModified.addEventListener(
    handleObservedEntityChange
  )
  observedDatabase.events.entityErased.addEventListener(
    handleObservedEntityChange
  )
}

const handleDocumentActivated = () => {
  bindSelectionEvents(getCurrentSelectionSet())
  bindAnnotationVisibilityEvents(AcApDocManager.instance?.curDocument?.database)
  ribbonLayerIsolationSnapshot.value = null
  ribbonLayerPreviousSnapshot.value = null
  lastActivatedMarkupId = undefined
  lastActivatedMeasurementId = undefined
  syncMarkupVisibility()
  syncMeasurementVisibility()
  syncMarkupStyleControls()
  syncMeasurementStyleControls()
  syncMeasurementUnitControls()
  syncRibbonProperties(AcApDocManager.instance?.curDocument?.database)
  syncPickstyleGroupOn(AcApDocManager.instance?.curDocument?.database)
  syncHatchSelectionContext(AcApDocManager.instance?.curDocument?.database)
  bumpNamedViewsRevision()
}

/**
 * Applies one mutation callback to all currently selected entities.
 *
 * @param mutator Mutation logic executed for each selected entity.
 */
const applyToSelectedEntities = (mutator: (entity: AcDbEntity) => void) => {
  const db = getCurrentDatabase()
  const ids = AcApDocManager.instance?.curView?.selectionSet?.ids
  if (!db || !ids?.length) return

  ids.forEach(id => {
    const existing = db.tables.blockTable.getEntityById(id)
    if (existing && AcApLayerService.isEntityOnLockedLayer(db, existing)) {
      return
    }
    const entity = db.openEntityForWrite(id)
    if (!entity || AcApLayerService.isEntityOnLockedLayer(db, entity)) return
    mutator(entity)
  })
}

let unsubscribeMarkupStore: (() => void) | undefined
let unsubscribeMeasurementSelection: (() => void) | undefined
let lastActivatedMarkupId: string | undefined
let lastActivatedMeasurementId: string | undefined
let overlayTabActivationScheduled = false
let overlayTabActivationDisposed = false

/**
 * Reads the live CAD + overlay selection for {@link classifyOverlaySelection}.
 */
const overlaySelectionSnapshot = () => {
  const view = AcApDocManager.instance?.curView
  return {
    selectedGroups: view?.htmlTransientManager?.getSelectedGroups(),
    cadEntityCount: view?.selectionSet?.count ?? 0,
    markupSelectedId: getMarkupStore().selectedId,
    measurementSelected: getSelectedMeasurementId() != null
  }
}

/**
 * When the ribbon is showing, selecting only markups switches to the Review
 * tab and selecting only measurements switches to the Measurement tab.
 * Mixed selections (markup + measurement, drawing entities + overlay, …)
 * and deselect do not change the tab; only a newly selected exclusive
 * overlay does.
 */
const activateRibbonTabForOverlaySelection = () => {
  const kind = classifyOverlaySelection(overlaySelectionSnapshot())

  if (kind === 'mixed') return

  if (kind === 'markup') {
    const markupId = getMarkupStore().selectedId
    const markupNewlySelected = markupId !== lastActivatedMarkupId
    lastActivatedMarkupId = markupId
    lastActivatedMeasurementId = undefined
    if (markupNewlySelected && docOpenMode.value >= AcEdOpenMode.Review) {
      activeRibbonTabId.value = 'review'
    }
    return
  }

  lastActivatedMarkupId = undefined

  if (kind === 'measurement') {
    const measurementId = getSelectedMeasurementId()
    const measurementNewlySelected =
      measurementId !== lastActivatedMeasurementId
    lastActivatedMeasurementId = measurementId
    if (measurementNewlySelected) {
      activeRibbonTabId.value = 'measurement'
    }
    return
  }

  lastActivatedMeasurementId = undefined
}

/**
 * Coalesce overlay selection notifications from one box-select into a single
 * tab decision after every group in that gesture has been selected.
 */
const scheduleActivateRibbonTabForOverlaySelection = () => {
  if (overlayTabActivationScheduled) return
  overlayTabActivationScheduled = true
  queueMicrotask(() => {
    overlayTabActivationScheduled = false
    if (overlayTabActivationDisposed) return
    activateRibbonTabForOverlaySelection()
  })
}

/**
 * Switches to Measurement or Review while a drawing command is active so
 * color / text-height can be changed before the overlay is committed.
 */
const activateRibbonTabForDrawCommand = (args: AcEdCommandEventArgs) => {
  const kind = acapDrawStyleKindForCommand(args.command?.globalName)
  if (kind === 'measure') {
    activeRibbonTabId.value = 'measurement'
    return
  }
  if (kind === 'markup' && docOpenMode.value >= AcEdOpenMode.Review) {
    activeRibbonTabId.value = 'review'
  }
}

/**
 * After a markup / measurement draw command ends, restore the tab from the
 * current exclusive overlay selection. IDs are cleared so a markup that
 * stayed selected across a measurement command still switches back to Review.
 */
const activateRibbonTabAfterDrawCommand = (args: AcEdCommandEventArgs) => {
  if (!acapDrawStyleKindForCommand(args.command?.globalName)) return
  lastActivatedMarkupId = undefined
  lastActivatedMeasurementId = undefined
  scheduleActivateRibbonTabForOverlaySelection()
}

ensurePluginUiBridge()

onMounted(() => {
  AcDbSysVarManager.instance().events.sysVarChanged.addEventListener(
    handleSysVarChange
  )
  AcApDocManager.instance.editor.events.commandWillStart.addEventListener(
    handleHatchCommandWillStart
  )
  AcApDocManager.instance.editor.events.commandWillStart.addEventListener(
    handleMTextCommandWillStart
  )
  AcApDocManager.instance.editor.events.commandWillStart.addEventListener(
    activateRibbonTabForDrawCommand
  )
  AcApDocManager.instance.editor.events.commandEnded.addEventListener(
    handleHatchCommandEnded
  )
  AcApDocManager.instance.editor.events.commandEnded.addEventListener(
    handleMTextCommandEnded
  )
  AcApDocManager.instance.editor.events.commandEnded.addEventListener(
    syncMarkupVisibility
  )
  AcApDocManager.instance.editor.events.commandEnded.addEventListener(
    syncMeasurementVisibility
  )
  AcApDocManager.instance.editor.events.commandEnded.addEventListener(
    activateRibbonTabAfterDrawCommand
  )
  AcApDocManager.instance.events.documentActivated.addEventListener(
    handleDocumentActivated
  )
  unsubscribeMarkupStore = getMarkupStore().subscribe(syncMarkupStyleControls)
  syncMarkupStyleControls()
  unsubscribeMeasurementSelection = subscribeMeasurementSelection(
    syncMeasurementStyleControls
  )
  syncMeasurementStyleControls()
  handleDocumentActivated()
})

onUnmounted(() => {
  overlayTabActivationDisposed = true
  unsubscribeMarkupStore?.()
  unsubscribeMarkupStore = undefined
  unsubscribeMeasurementSelection?.()
  unsubscribeMeasurementSelection = undefined
  AcDbSysVarManager.instance().events.sysVarChanged.removeEventListener(
    handleSysVarChange
  )
  AcApDocManager.instance.editor.events.commandWillStart.removeEventListener(
    handleHatchCommandWillStart
  )
  AcApDocManager.instance.editor.events.commandWillStart.removeEventListener(
    handleMTextCommandWillStart
  )
  AcApDocManager.instance.editor.events.commandWillStart.removeEventListener(
    activateRibbonTabForDrawCommand
  )
  AcApDocManager.instance.editor.events.commandEnded.removeEventListener(
    handleHatchCommandEnded
  )
  AcApDocManager.instance.editor.events.commandEnded.removeEventListener(
    handleMTextCommandEnded
  )
  AcApDocManager.instance.editor.events.commandEnded.removeEventListener(
    syncMarkupVisibility
  )
  AcApDocManager.instance.editor.events.commandEnded.removeEventListener(
    syncMeasurementVisibility
  )
  AcApDocManager.instance.editor.events.commandEnded.removeEventListener(
    activateRibbonTabAfterDrawCommand
  )
  AcApDocManager.instance.events.documentActivated.removeEventListener(
    handleDocumentActivated
  )
  AcApUcsService.events.ucsChanged.removeEventListener(syncUcsIconVisibility)
  bindSelectionEvents(undefined)
  bindAnnotationVisibilityEvents(undefined)
})

/**
 * Applies a newly selected ribbon color to the active database defaults.
 *
 * @param value Color chosen from the ribbon property dropdown.
 */
const handleRibbonColorChange = (value?: AcCmColor) => {
  const db = getCurrentDatabase()
  if (!db || !value) return

  acapRunDatabaseEdit(db, 'Color', () => {
    db.cecolor = value
    applyToSelectedEntities(entity => {
      entity.color = value
    })
  })
  syncRibbonProperties(db)
}

/**
 * Applies a newly selected ribbon line weight to the active database defaults.
 *
 * @param value Line weight chosen from the ribbon property dropdown.
 */
const handleRibbonLineWeightChange = (value: AcGiLineWeight) => {
  const db = getCurrentDatabase()
  if (!db) return

  acapRunDatabaseEdit(db, 'Line Weight', () => {
    db.celweight = value
    applyToSelectedEntities(entity => {
      entity.lineWeight = value
    })
  })
  syncRibbonProperties(db)
}

/**
 * Push Review ribbon style controls from the selected markup (or session defaults).
 */
const syncMarkupStyleControls = () => {
  const store = getMarkupStore()
  const selected = store.selectedId ? store.get(store.selectedId) : undefined
  if (selected) {
    const color = cssToMarkupColor(selected.style.color)
    markupDrawColor.value = color
    markupDrawColorDisplay.value = selected.style.color
    const view = AcApDocManager.instance?.curView as AcTrView2d | undefined
    const fontSize =
      selected.style.fontSize != null && selected.style.fontSize > 0
        ? selected.style.fontSize
        : getMarkupFontSize()
    const wcs =
      selected.style.textHeightWcs != null && selected.style.textHeightWcs > 0
        ? selected.style.textHeightWcs
        : view
          ? acapScreenPxToWcs(fontSize, view)
          : undefined
    // Selected overlays always summarize as Custom + first-element WCS.
    markupTextHeightMode.value = 'custom'
    markupTextHeightWcs.value = wcs
  } else {
    markupDrawColor.value = defaultMarkupColor()
    markupDrawColorDisplay.value = markupColorToCss(markupDrawColor.value)
    markupTextHeightMode.value = getMarkupTextHeightMode()
    markupTextHeightWcs.value =
      markupTextHeightMode.value === 'custom'
        ? getMarkupCustomTextHeightWcs()
        : undefined
  }
  scheduleActivateRibbonTabForOverlaySelection()
}

/**
 * Apply a style patch to the currently selected markup and republish it.
 */
const patchSelectedMarkupStyle = (
  patch: Partial<{
    color: string
    fontSize: number
    textHeightMode: OverlayTextHeightMode
    textHeightWcs: number
  }>
) => {
  const view = AcApDocManager.instance?.curView
  if (view) applyMarkupStyleToSelection(view, patch)
}

/**
 * Updates the session markup draw color used by subsequent markup commands.
 * When a markup is selected, also updates that markup's color.
 */
const handleMarkupDrawColorChange = (value?: AcCmColor) => {
  if (!value) return
  setMarkupDrawColor(value)
  markupDrawColor.value = value.clone()
  markupDrawColorDisplay.value = markupColorToCss(value)
  patchSelectedMarkupStyle({ color: markupColorToCss(value) })
}

/**
 * Opens the shared text-height dialog for Review markups.
 */
const handleMarkupTextHeightClick = async () => {
  if (textHeightDialogOpen) return
  const view = AcApDocManager.instance?.curView as AcTrView2d | undefined
  if (!view) return
  textHeightDialogOpen = true
  try {
    const store = getMarkupStore()
    const selected = store.selectedId ? store.get(store.selectedId) : undefined
    const hasSelection = selected != null
    const fontSizePx =
      selected?.style.fontSize != null && selected.style.fontSize > 0
        ? selected.style.fontSize
        : getMarkupFontSize()
    const selectedTextHeightWcs = hasSelection
      ? selected?.style.textHeightWcs
      : getMarkupCustomTextHeightWcs()
    const initials = acuiResolveTextHeightDialogInitials({
      hasSelection,
      sessionMode: hasSelection ? 'custom' : getMarkupTextHeightMode(),
      fontSizePx,
      selectedTextHeightWcs,
      view
    })
    const result = await acuiOpenTextHeightDialog({
      view,
      ...initials
    })
    if (!result) return
    const patch = acuiResolveTextHeightPatch(
      view,
      result,
      initials.initialFontSizePx
    )
    setMarkupTextHeight(
      patch.textHeightMode,
      patch.textHeightMode === 'custom'
        ? (patch.textHeightWcs ?? patch.fontSize)
        : patch.fontSize
    )
    applyMarkupStyleToSelection(view, patch)
    syncMarkupStyleControls()
  } finally {
    textHeightDialogOpen = false
  }
}

const syncMeasurementStyleControls = () => {
  const selected = getActiveMeasurementStyle()
  if (selected) {
    measurementDrawColor.value = selected.color.clone()
    measurementDrawColorDisplay.value = acapCssColor(selected.color)
    const view = AcApDocManager.instance?.curView as AcTrView2d | undefined
    const measureId = getSelectedMeasurementId()
    const wcs =
      selected.textHeightWcs != null && selected.textHeightWcs > 0
        ? selected.textHeightWcs
        : measureId
          ? getMeasurementSnapshot(measureId)?.style.textHeightWcs
          : undefined
    const resolvedWcs =
      wcs != null && wcs > 0
        ? wcs
        : view
          ? acapScreenPxToWcs(selected.fontSize, view)
          : undefined
    measurementTextHeightMode.value = 'custom'
    measurementTextHeightWcs.value = resolvedWcs
  } else {
    const db = getCurrentDatabase()
    if (db) {
      const color = acapGetMeasurementColor(db)
      measurementDrawColor.value = color.clone()
      measurementDrawColorDisplay.value = acapCssColor(color)
    }
    measurementTextHeightMode.value = acapGetMeasurementTextHeightMode()
    measurementTextHeightWcs.value =
      measurementTextHeightMode.value === 'custom'
        ? acapGetMeasurementCustomTextHeightWcs()
        : undefined
  }
  scheduleActivateRibbonTabForOverlaySelection()
}

const handleMeasurementDrawColorChange = (value?: AcCmColor) => {
  if (!value) return
  acapSetMeasurementDrawColor(value)
  measurementDrawColor.value = value.clone()
  measurementDrawColorDisplay.value = acapCssColor(value)
  const view = AcApDocManager.instance?.curView as AcTrView2d | undefined
  if (view) applyMeasurementStyleToSelection(view, { color: value })
}

/**
 * Opens the shared text-height dialog for Measurement overlays.
 */
const handleMeasurementTextHeightClick = async () => {
  if (textHeightDialogOpen) return
  const view = AcApDocManager.instance?.curView as AcTrView2d | undefined
  if (!view) return
  textHeightDialogOpen = true
  try {
    const selected = getActiveMeasurementStyle()
    const hasSelection = selected != null
    const measureId = getSelectedMeasurementId()
    const fontSizePx = selected?.fontSize ?? acapGetMeasurementFontSize()
    const selectedTextHeightWcs = hasSelection
      ? (selected?.textHeightWcs ??
        (measureId
          ? getMeasurementSnapshot(measureId)?.style.textHeightWcs
          : undefined))
      : acapGetMeasurementCustomTextHeightWcs()
    const initials = acuiResolveTextHeightDialogInitials({
      hasSelection,
      sessionMode: hasSelection ? 'custom' : acapGetMeasurementTextHeightMode(),
      fontSizePx,
      selectedTextHeightWcs,
      view
    })
    const result = await acuiOpenTextHeightDialog({
      view,
      ...initials
    })
    if (!result) return
    const patch = acuiResolveTextHeightPatch(
      view,
      result,
      initials.initialFontSizePx
    )
    acapSetMeasurementTextHeight(
      patch.textHeightMode,
      patch.textHeightMode === 'custom'
        ? (patch.textHeightWcs ?? patch.fontSize)
        : patch.fontSize
    )
    applyMeasurementStyleToSelection(view, patch)
    syncMeasurementStyleControls()
  } finally {
    textHeightDialogOpen = false
  }
}

const syncMeasurementUnitControls = () => {
  const db = getCurrentDatabase()
  if (!db) return
  const units = getEffectiveMeasurementUnits(db)
  measurementLunits.value = units.lunits
  measurementLuprec.value = units.luprec
  measurementAunits.value = units.aunits
  measurementAuprec.value = units.auprec
  measurementLengthUnit.value = units.lengthUnit
}

const refreshCurrentMeasurementLabels = () => {
  const db = getCurrentDatabase()
  const view = AcApDocManager.instance?.curView as AcTrView2d | undefined
  if (!db || !view) return
  refreshMeasurementValueLabels(view, db)
}

const applyMeasurementUnitOverride = (
  patch: Partial<{
    lunits: number
    luprec: number
    aunits: number
    auprec: number
    lengthUnit: number
  }>
) => {
  setMeasurementUnitOverride(patch)
  syncMeasurementUnitControls()
  refreshCurrentMeasurementLabels()
}

const handleMeasurementLunitsChange = (value: number) => {
  applyMeasurementUnitOverride({ lunits: value })
}

const handleMeasurementLuprecChange = (value: number) => {
  applyMeasurementUnitOverride({ luprec: value })
}

const handleMeasurementAunitsChange = (value: number) => {
  applyMeasurementUnitOverride({ aunits: value })
}

const handleMeasurementAuprecChange = (value: number) => {
  applyMeasurementUnitOverride({ auprec: value })
}

const handleMeasurementLengthUnitChange = (value: number) => {
  applyMeasurementUnitOverride({ lengthUnit: value })
}

/**
 * Applies a newly selected ribbon line type to the active database defaults.
 *
 * @param value Line type chosen from the ribbon property dropdown.
 */
const handleRibbonLineTypeChange = (value: string) => {
  const db = getCurrentDatabase()
  if (!db) return

  acapRunDatabaseEdit(db, 'Line Type', () => {
    db.celtype = value
    applyToSelectedEntities(entity => {
      entity.lineType = value
    })
  })
  syncRibbonProperties(db)
}

/**
 * Applies a newly selected ribbon current layer to the active database.
 *
 * @param layerName Layer name chosen from the ribbon layer selector.
 */
const handleRibbonLayerChange = (layerName: string) => {
  const db = getCurrentDatabase()
  if (!db || !layerName) return

  let changed = false
  if (selectedEntityIds.value.length > 0) {
    acapRunDatabaseEdit(db, 'Layer', () => {
      applyToSelectedEntities(entity => {
        if (entity.layer === layerName) return
        entity.layer = layerName
        changed = true
      })
    })
  } else {
    acapRunDatabaseEdit(db, 'Layer', () => {
      changed = setRibbonCurrentLayer(layerName)
    })
  }

  if (!changed) return
  syncRibbonProperties(db)
}

/**
 * Makes the layer currently shown in the ribbon layer selector the drawing's
 * current layer (`CLAYER`).
 */
const handleRibbonSetCurrentLayer = () => {
  const db = getCurrentDatabase()
  const layerName = ribbonDisplayedLayerName.value
  if (!db || !layerName) return

  let changed = false
  acapRunDatabaseEdit(db, 'Layer', () => {
    changed = setRibbonCurrentLayer(layerName)
  })
  if (!changed) return
  syncRibbonProperties(db)
}

const handleRibbonLayerStateToggle = (payload: {
  layerName: string
  state: LayerStateToggleKey
}) => {
  const db = getCurrentDatabase()
  if (!db || !payload.layerName) return

  const previousSnapshot = captureRibbonLayerSnapshot(db)
  if (!previousSnapshot) return
  const changed = toggleRibbonLayerState(payload.layerName, payload.state)

  if (!changed) return
  ribbonLayerPreviousSnapshot.value = previousSnapshot
  syncRibbonProperties(db)
}

/**
 * Read: measurement only. Review: measurement + review. Write: all tabs
 * (including View). Contextual tabs keep the visibility their builders
 * already set.
 */
const applyOpenModeTabVisibility = (
  tabs: RibbonTabModel[],
  openMode: AcEdOpenMode
): RibbonTabModel[] => {
  return tabs.map(tab => {
    if (tab.contextual) return tab
    const visible =
      tab.id === 'measurement'
        ? true
        : tab.id === 'review'
          ? openMode >= AcEdOpenMode.Review
          : openMode === AcEdOpenMode.Write
    return { ...tab, visible }
  })
}

/**
 * AI tab core groups. Agent, model settings, and PDF tools are plugin
 * contributions merged in after this tab is built.
 */
const buildAiTab = (
  ribbonTooltips: Record<'searchConvert' | 'detectConvert', string>
): RibbonTabModel => {
  const largeButton = (
    id: string,
    label: string,
    tooltip: string,
    icon: string | Component
  ) => ({
    id,
    type: 'button' as const,
    label,
    tooltip,
    size: 'large' as const,
    props: { icon, labelWrapLines: 2, labelWrapWidth: 'max-content' }
  })
  return {
    id: 'ai',
    title: t('main.ribbon.tab.ai'),
    groups: [
      {
        id: 'ai-smart-blocks',
        title: t('main.ribbon.group.smartBlocks'),
        orientation: 'row' as const,
        collections: [
          {
            id: 'ai-smart-blocks-main',
            layout: 'row' as const,
            items: [
              largeButton(
                'cmd-ai-bsearch',
                t('main.ribbon.command.searchConvert'),
                ribbonTooltips.searchConvert,
                bsearch
              ),
              largeButton(
                'cmd-ai-bdetect',
                t('main.ribbon.command.detectConvert'),
                ribbonTooltips.detectConvert,
                bdetect
              )
            ]
          }
        ]
      }
    ]
  }
}

const buildBaseTabs = (
  openMode: AcEdOpenMode,
  markupVisible: boolean,
  measurementVisible: boolean,
  ucsIconVisible: boolean,
  toolbarVisible: boolean,
  commandLineVisible: boolean,
  shortCutToolbarVisible: boolean,
  statusBarVisible: boolean,
  layoutTabVisible: boolean,
  viewCubeCompassVisible: boolean,
  namedViewNames: string[] = []
): RibbonTabModel[] => {
  const ribbonTooltips = {
    line: t('main.ribbon.tooltip.line'),
    polyline: t('main.ribbon.tooltip.polyline'),
    spline: t('main.ribbon.tooltip.spline'),
    sketch: t('main.ribbon.tooltip.sketch'),
    revcloud: t('main.ribbon.tooltip.revcloud'),
    circle: t('main.ribbon.tooltip.circle'),
    arc: t('main.ribbon.tooltip.arc'),
    mline: t('main.ribbon.tooltip.mline'),
    ray: t('main.ribbon.tooltip.ray'),
    xline: t('main.ribbon.tooltip.xline'),
    ellipse: t('main.ribbon.tooltip.ellipse'),
    rect: t('main.ribbon.tooltip.rect'),
    point: t('main.ribbon.tooltip.point'),
    hatch: t('main.ribbon.tooltip.hatch'),
    text: t('main.ribbon.tooltip.text'),
    dimension: t('main.ribbon.tooltip.dimension'),
    dimlinear: t('main.ribbon.tooltip.dimlinear'),
    dimaligned: t('main.ribbon.tooltip.dimaligned'),
    dimradius: t('main.ribbon.tooltip.dimradius'),
    dimdiameter: t('main.ribbon.tooltip.dimdiameter'),
    dimangular: t('main.ribbon.tooltip.dimangular'),
    dimarc: t('main.ribbon.tooltip.dimarc'),
    dimordinate: t('main.ribbon.tooltip.dimordinate'),
    dimcontinue: t('main.ribbon.tooltip.dimcontinue'),
    dimbaseline: t('main.ribbon.tooltip.dimbaseline'),
    dimstyle: t('main.ribbon.tooltip.dimstyle'),
    textStyle: t('main.ribbon.tooltip.textStyle'),
    mleaderStyle: t('main.ribbon.tooltip.mleaderStyle'),
    mleader: t('main.ribbon.tooltip.mleader'),
    mleaderAdd: t('main.ribbon.tooltip.mleaderAdd'),
    mleaderRemove: t('main.ribbon.tooltip.mleaderRemove'),
    move: t('main.ribbon.tooltip.move'),
    mirror: t('main.ribbon.tooltip.mirror'),
    array: t('main.ribbon.tooltip.array'),
    arrayrect: t('main.ribbon.tooltip.arrayrect'),
    arraypolar: t('main.ribbon.tooltip.arraypolar'),
    arraypath: t('main.ribbon.tooltip.arraypath'),
    trim: t('main.ribbon.tooltip.trim'),
    extend: t('main.ribbon.tooltip.extend'),
    rotate: t('main.ribbon.tooltip.rotate'),
    scale: t('main.ribbon.tooltip.scale'),
    erase: t('main.ribbon.tooltip.erase'),
    pasteClip: t('main.ribbon.tooltip.pasteClip'),
    pasteOrig: t('main.ribbon.tooltip.pasteOrig'),
    pasteBlock: t('main.ribbon.tooltip.pasteBlock'),
    cutClip: t('main.ribbon.tooltip.cutClip'),
    copyClip: t('main.ribbon.tooltip.copyClip'),
    copyBase: t('main.ribbon.tooltip.copyBase'),
    offset: t('main.ribbon.tooltip.offset'),
    explode: t('main.ribbon.tooltip.explode'),
    join: t('main.ribbon.tooltip.join'),
    stretch: t('main.ribbon.tooltip.stretch'),
    fillet: t('main.ribbon.tooltip.fillet'),
    chamfer: t('main.ribbon.tooltip.chamfer'),
    undo: t('main.ribbon.tooltip.undo'),
    redo: t('main.ribbon.tooltip.redo'),
    properties: t('main.ribbon.tooltip.properties'),
    group: t('main.ribbon.tooltip.group'),
    ungroup: t('main.ribbon.tooltip.ungroup'),
    groupEdit: t('main.ribbon.tooltip.groupEdit'),
    groupSelect: t('main.ribbon.tooltip.groupSelect'),
    classicGroup: t('main.ribbon.tooltip.classicGroup'),
    quickSelect: t('main.ribbon.tooltip.quickSelect'),
    countList: t('main.ribbon.tooltip.countList'),
    searchConvert: t('main.ribbon.tooltip.searchConvert'),
    detectConvert: t('main.ribbon.tooltip.detectConvert'),
    find: t('main.ribbon.tooltip.find'),
    drawingUnits: t('main.ribbon.tooltip.drawingUnits'),
    attachDwg: t('main.ribbon.tooltip.attachDwg'),
    attachImage: t('main.ribbon.tooltip.attachImage'),
    insert: t('main.ribbon.tooltip.insert'),
    editAttributes: t('main.ribbon.tooltip.editAttributes'),
    defineAttribute: t('main.ribbon.tooltip.defineAttribute'),
    pan: t('main.ribbon.tooltip.pan'),
    zoom: t('main.ribbon.tooltip.zoom'),
    zoomExtents: t('main.ribbon.tooltip.zoomExtents'),
    zoomWindow: t('main.ribbon.tooltip.zoomWindow'),
    zoomPrevious: t('main.ribbon.tooltip.zoomPrevious'),
    zoomSaved: t('main.ribbon.tooltip.zoomSaved'),
    zoomSmart: t('main.ribbon.tooltip.zoomSmart'),
    newView: t('main.ribbon.tooltip.newView'),
    viewManager: t('main.ribbon.tooltip.viewManager'),
    ucsIcon: t('main.ribbon.tooltip.ucsIcon'),
    ucs: t('main.ribbon.tooltip.ucs'),
    namedUcs: t('main.ribbon.tooltip.namedUcs'),
    restoreView: t('main.ribbon.tooltip.restoreView'),
    toolbar: t('main.ribbon.tooltip.toolbar'),
    commandLine: t('main.ribbon.tooltip.commandLine'),
    shortCutToolbar: t('main.ribbon.tooltip.shortCutToolbar'),
    statusBar: t('main.ribbon.tooltip.statusBar'),
    layoutTabs: t('main.ribbon.tooltip.layoutTabs'),
    viewCubeCompass: t('main.ribbon.tooltip.viewCubeCompass'),
    propertyColor: t('main.ribbon.tooltip.propertyColor'),
    propertyLineType: t('main.ribbon.tooltip.propertyLineType'),
    propertyLineWeight: t('main.ribbon.tooltip.propertyLineWeight')
  }
  const ribbonDropdownOptionTooltips = {
    circleCenterRadius: t('main.ribbon.tooltip.circleOption.centerRadius'),
    circleCenterDiameter: t('main.ribbon.tooltip.circleOption.centerDiameter'),
    circleTwoPoint: t('main.ribbon.tooltip.circleOption.twoPoint'),
    circleThreePoint: t('main.ribbon.tooltip.circleOption.threePoint'),
    circleTanTanRadius: t('main.ribbon.tooltip.circleOption.tanTanRadius'),
    circleTanTanTan: t('main.ribbon.tooltip.circleOption.tanTanTan'),
    arcThreePoint: t('main.ribbon.tooltip.arcOption.threePoint'),
    arcStartCenterEnd: t('main.ribbon.tooltip.arcOption.startCenterEnd'),
    arcStartCenterAngle: t('main.ribbon.tooltip.arcOption.startCenterAngle'),
    arcStartCenterLength: t('main.ribbon.tooltip.arcOption.startCenterLength'),
    arcStartEndAngle: t('main.ribbon.tooltip.arcOption.startEndAngle'),
    arcStartEndDirection: t('main.ribbon.tooltip.arcOption.startEndDirection'),
    arcStartEndRadius: t('main.ribbon.tooltip.arcOption.startEndRadius'),
    arcCenterStartEnd: t('main.ribbon.tooltip.arcOption.centerStartEnd'),
    arcCenterStartAngle: t('main.ribbon.tooltip.arcOption.centerStartAngle'),
    arcCenterStartLength: t('main.ribbon.tooltip.arcOption.centerStartLength'),
    rectang: t('main.ribbon.tooltip.rectOption.rectangle'),
    polygon: t('main.ribbon.tooltip.rectOption.polygon'),
    ellipse: t('main.ribbon.tooltip.ellipseOption.ellipse'),
    ellipseArc: t('main.ribbon.tooltip.ellipseOption.arc')
  }
  const ribbonLayerActionTooltips = {
    off: t('main.ribbon.tooltip.layerAction.off'),
    isolate: t('main.ribbon.tooltip.layerAction.isolate'),
    freeze: t('main.ribbon.tooltip.layerAction.freeze'),
    lock: t('main.ribbon.tooltip.layerAction.lock'),
    current: t('main.ribbon.tooltip.layerAction.current'),
    allOn: t('main.ribbon.tooltip.layerAction.allOn'),
    unisolate: t('main.ribbon.tooltip.layerAction.unisolate'),
    thaw: t('main.ribbon.tooltip.layerAction.thaw'),
    unlock: t('main.ribbon.tooltip.layerAction.unlock'),
    restore: t('main.ribbon.tooltip.layerAction.restore')
  }
  const verticalToolbarDescriptions = {
    measureDistance: t('main.verticalToolbar.measureDistance.description'),
    measureContinuous: t('main.verticalToolbar.measureContinuous.description'),
    measureAngle: t('main.verticalToolbar.measureAngle.description'),
    measureArea: t('main.verticalToolbar.measureArea.description'),
    measureArc: t('main.verticalToolbar.measureArc.description'),
    measurePoint: t('main.verticalToolbar.measurePoint.description'),
    clearMeasurements: t('main.verticalToolbar.clearMeasurements.description'),
    measurementImport: t('main.verticalToolbar.measurementImport.description'),
    measurementExport: t('main.verticalToolbar.measurementExport.description'),
    layer: t('main.verticalToolbar.layer.description'),
    hideMarkup: t('main.verticalToolbar.hideMarkup.description'),
    showMarkup: t('main.verticalToolbar.showMarkup.description'),
    hideMeasurements: t('main.verticalToolbar.hideMeasurements.description'),
    showMeasurements: t('main.verticalToolbar.showMeasurements.description'),
    clearMarkups: t('main.verticalToolbar.clearMarkups.description'),
    markupImport: t('main.verticalToolbar.markupImport.description'),
    markupExport: t('main.verticalToolbar.markupExport.description')
  }

  const reviewPrimaryItems: RibbonItemModel[] = [
    {
      id: 'cmd-tool-markup-cloud',
      type: 'button',
      label: t('main.verticalToolbar.markupCloud.text'),
      tooltip: t('main.verticalToolbar.markupCloud.description'),
      size: 'large',
      props: { icon: revCloud }
    },
    {
      id: 'cmd-tool-markup-rect',
      type: 'button',
      label: t('main.verticalToolbar.markupRect.text'),
      tooltip: t('main.verticalToolbar.markupRect.description'),
      size: 'large',
      props: { icon: revRect }
    },
    {
      id: 'cmd-tool-markup-circle',
      type: 'button',
      label: t('main.verticalToolbar.markupCircle.text'),
      tooltip: t('main.verticalToolbar.markupCircle.description'),
      size: 'large',
      props: { icon: revCircle }
    },
    {
      id: 'cmd-tool-markup-callout',
      type: 'button',
      label: t('main.verticalToolbar.markupCallout.text'),
      tooltip: t('main.verticalToolbar.markupCallout.description'),
      size: 'large',
      props: { icon: ChatLineSquare }
    }
  ]

  const reviewShapeItems: RibbonItemModel[] = [
    {
      id: 'cmd-tool-markup-arrow',
      type: 'button',
      label: t('main.verticalToolbar.markupArrow.text'),
      tooltip: t('main.verticalToolbar.markupArrow.description'),
      size: 'small',
      props: { icon: Right }
    },
    {
      id: 'cmd-tool-markup-line',
      type: 'button',
      label: t('main.verticalToolbar.markupLine.text'),
      tooltip: t('main.verticalToolbar.markupLine.description'),
      size: 'small',
      props: { icon: markupLine }
    },
    {
      id: 'cmd-tool-markup-text',
      type: 'button',
      label: t('main.verticalToolbar.markupText.text'),
      tooltip: t('main.verticalToolbar.markupText.description'),
      size: 'small',
      props: { icon: revText }
    }
  ]

  const reviewMoreItems: RibbonItemModel[] = [
    {
      id: 'cmd-tool-markup-stamp',
      type: 'button',
      label: t('main.verticalToolbar.markupStamp.text'),
      tooltip: t('main.verticalToolbar.markupStamp.description'),
      size: 'small',
      props: { icon: Stamp }
    },
    {
      id: 'cmd-tool-markup-import',
      type: 'button',
      label: t('main.verticalToolbar.markupImport.text'),
      tooltip: verticalToolbarDescriptions.markupImport,
      size: 'small',
      props: { icon: importIcon }
    },
    {
      id: 'cmd-tool-markup-export',
      type: 'button',
      label: t('main.verticalToolbar.markupExport.text'),
      tooltip: verticalToolbarDescriptions.markupExport,
      size: 'small',
      props: { icon: exportIcon }
    }
  ]

  const reviewManageItems: RibbonItemModel[] = [
    {
      id: 'cmd-tool-markup-panel',
      type: 'button',
      label: t('main.verticalToolbar.markupPanel.text'),
      tooltip: t('main.verticalToolbar.markupPanel.description'),
      size: 'small',
      props: { icon: markupPanel }
    },
    {
      id: 'cmd-tool-markup-vis',
      type: 'toggle',
      label: t('main.verticalToolbar.showMarkup.text'),
      tooltip: markupVisible
        ? verticalToolbarDescriptions.hideMarkup
        : verticalToolbarDescriptions.showMarkup,
      size: 'small',
      props: {
        modelValue: markupVisible,
        activeIcon: View,
        inactiveIcon: Hide,
        activeLabel: t('main.verticalToolbar.showMarkup.text'),
        inactiveLabel: t('main.verticalToolbar.hideMarkup.text'),
        activeValue: 'cmd-tool-markup-vis',
        inactiveValue: 'cmd-tool-markup-vis'
      }
    },
    {
      id: 'cmd-tool-markup-clear',
      type: 'button',
      label: t('main.verticalToolbar.clearMarkups.text'),
      tooltip: verticalToolbarDescriptions.clearMarkups,
      size: 'small',
      props: { icon: clearMarkups }
    }
  ]

  const reviewStyleItems: RibbonItemModel[] = [
    {
      id: 'markup-draw-color',
      type: 'custom',
      size: 'small',
      tooltip: t('main.verticalToolbar.markupColor.description'),
      props: {
        component: MlRibbonPropertyColorDropdown,
        componentProps: {
          modelValue: markupDrawColor.value,
          displayColor: markupDrawColorDisplay.value,
          placeholder: t('main.ribbon.property.color'),
          controlWidth: OVERLAY_STYLE_CONTROL_WIDTH,
          'onUpdate:modelValue': handleMarkupDrawColorChange
        }
      }
    },
    {
      id: 'markup-draw-text-height',
      type: 'custom',
      size: 'small',
      tooltip: t('main.verticalToolbar.markupFontSize.description'),
      props: {
        component: MlRibbonTextHeightButton,
        componentProps: {
          mode: markupTextHeightMode.value,
          textHeightWcs: markupTextHeightWcs.value,
          fitLabel: t('main.verticalToolbar.markupFontSize.fit'),
          wcsLabel: t('main.verticalToolbar.markupFontSize.wcs'),
          placeholder: t('main.verticalToolbar.markupFontSize.text'),
          ariaLabel: t('main.verticalToolbar.markupFontSize.description'),
          controlWidth: OVERLAY_STYLE_CONTROL_WIDTH,
          onClick: handleMarkupTextHeightClick
        }
      }
    }
  ]

  const measureItems: RibbonItemModel[] = [
    {
      id: 'cmd-tool-measure-distance',
      type: 'button',
      label: t('main.verticalToolbar.measureDistance.text'),
      tooltip: verticalToolbarDescriptions.measureDistance,
      size: 'large',
      props: { icon: measureDistance }
    },
    {
      id: 'cmd-tool-measure-continuous',
      type: 'button',
      label: t('main.verticalToolbar.measureContinuous.text'),
      tooltip: verticalToolbarDescriptions.measureContinuous,
      size: 'large',
      props: { icon: measureContinuous }
    },
    {
      id: 'cmd-tool-measure-angle',
      type: 'button',
      label: t('main.verticalToolbar.measureAngle.text'),
      tooltip: verticalToolbarDescriptions.measureAngle,
      size: 'large',
      props: { icon: measureAngle }
    },
    {
      id: 'cmd-tool-measure-area',
      type: 'button',
      label: t('main.verticalToolbar.measureArea.text'),
      tooltip: verticalToolbarDescriptions.measureArea,
      size: 'large',
      props: { icon: measureArea }
    },
    {
      id: 'cmd-tool-measure-arc',
      type: 'button',
      label: t('main.verticalToolbar.measureArc.text'),
      tooltip: verticalToolbarDescriptions.measureArc,
      size: 'large',
      props: { icon: measureArc }
    },
    {
      id: 'cmd-tool-measure-point',
      type: 'button',
      label: t('main.verticalToolbar.measurePoint.text'),
      tooltip: verticalToolbarDescriptions.measurePoint,
      size: 'large',
      props: { icon: measurePoint }
    },
    {
      id: 'cmd-tool-measurement-panel',
      type: 'button',
      label: t('main.verticalToolbar.measurementPanel.text'),
      tooltip: t('main.verticalToolbar.measurementPanel.description'),
      size: 'large',
      props: { icon: measurementPanel }
    },
    {
      id: 'cmd-tool-measurement-vis',
      type: 'toggle',
      label: t('main.verticalToolbar.showMeasurements.text'),
      tooltip: measurementVisible
        ? verticalToolbarDescriptions.hideMeasurements
        : verticalToolbarDescriptions.showMeasurements,
      size: 'large',
      props: {
        modelValue: measurementVisible,
        activeIcon: View,
        inactiveIcon: Hide,
        activeLabel: t('main.verticalToolbar.showMeasurements.text'),
        inactiveLabel: t('main.verticalToolbar.hideMeasurements.text'),
        activeValue: 'cmd-tool-measurement-vis',
        inactiveValue: 'cmd-tool-measurement-vis'
      }
    }
  ]

  const measurementManageItems: RibbonItemModel[] = [
    {
      id: 'cmd-tool-measurement-import',
      type: 'button',
      label: t('main.verticalToolbar.measurementImport.text'),
      tooltip: verticalToolbarDescriptions.measurementImport,
      size: 'small',
      props: { icon: importIcon }
    },
    {
      id: 'cmd-tool-measurement-export',
      type: 'button',
      label: t('main.verticalToolbar.measurementExport.text'),
      tooltip: verticalToolbarDescriptions.measurementExport,
      size: 'small',
      props: { icon: exportIcon }
    },
    {
      id: 'cmd-tool-clear-measurements',
      type: 'button',
      label: t('main.verticalToolbar.clearMeasurements.text'),
      tooltip: verticalToolbarDescriptions.clearMeasurements,
      size: 'small',
      props: { icon: clearMeasurements }
    }
  ]

  const reviewGroups: RibbonGroupModel[] = [
    {
      id: 'review-review',
      title: t('main.ribbon.group.review'),
      orientation: 'row',
      collections: [
        {
          id: 'review-primary',
          layout: 'row',
          items: reviewPrimaryItems
        },
        {
          id: 'review-shapes',
          layout: 'column',
          rows: 3,
          items: reviewShapeItems
        },
        {
          id: 'review-more',
          layout: 'column',
          rows: 3,
          items: reviewMoreItems
        },
        {
          id: 'review-manage',
          layout: 'column',
          rows: 3,
          items: reviewManageItems
        }
      ]
    },
    {
      id: 'review-style',
      title: t('main.ribbon.group.style'),
      orientation: 'row',
      collections: [
        {
          id: 'review-style-main',
          layout: 'column',
          rows: 3,
          items: reviewStyleItems
        }
      ]
    }
  ]

  const measurementStyleItems: RibbonItemModel[] = [
    {
      id: 'measurement-draw-color',
      type: 'custom',
      size: 'small',
      tooltip: t('main.verticalToolbar.measurementColor.description'),
      props: {
        component: MlRibbonPropertyColorDropdown,
        componentProps: {
          modelValue: measurementDrawColor.value,
          displayColor: measurementDrawColorDisplay.value,
          placeholder: t('main.ribbon.property.color'),
          controlWidth: OVERLAY_STYLE_CONTROL_WIDTH,
          'onUpdate:modelValue': handleMeasurementDrawColorChange
        }
      }
    },
    {
      id: 'measurement-draw-text-height',
      type: 'custom',
      size: 'small',
      tooltip: t('main.verticalToolbar.measurementFontSize.description'),
      props: {
        component: MlRibbonTextHeightButton,
        componentProps: {
          mode: measurementTextHeightMode.value,
          textHeightWcs: measurementTextHeightWcs.value,
          fitLabel: t('main.verticalToolbar.measurementFontSize.fit'),
          wcsLabel: t('main.verticalToolbar.measurementFontSize.wcs'),
          placeholder: t('main.verticalToolbar.measurementFontSize.text'),
          ariaLabel: t('main.verticalToolbar.measurementFontSize.description'),
          controlWidth: OVERLAY_STYLE_CONTROL_WIDTH,
          onClick: handleMeasurementTextHeightClick
        }
      }
    }
  ]

  const measurementGroups: RibbonGroupModel[] = [
    {
      id: 'measurement-measure',
      title: t('main.ribbon.group.measurement'),
      orientation: 'row',
      collections: [
        {
          id: 'measurement-main',
          layout: 'row',
          items: measureItems
        },
        {
          id: 'measurement-manage',
          layout: 'column',
          rows: 3,
          items: measurementManageItems
        }
      ]
    },
    {
      id: 'measurement-style',
      title: t('main.ribbon.group.style'),
      orientation: 'row',
      collections: [
        {
          id: 'measurement-style-main',
          layout: 'column',
          rows: 3,
          items: measurementStyleItems
        }
      ]
    },
    {
      id: 'measurement-length-units',
      title: t('main.ribbon.group.lengthUnits'),
      orientation: 'row',
      collections: [
        {
          id: 'measurement-length-units-main',
          layout: 'column',
          rows: 3,
          items: [
            {
              id: 'measurement-length-units-type',
              type: 'custom',
              size: 'small',
              props: {
                component: MlRibbonMeasurementUnitsPanel,
                componentProps: {
                  kind: 'length',
                  field: 'unitType',
                  unitType: measurementLunits.value,
                  precision: measurementLuprec.value,
                  lengthUnit: measurementLengthUnit.value,
                  'onUpdate:unitType': handleMeasurementLunitsChange,
                  'onUpdate:precision': handleMeasurementLuprecChange,
                  'onUpdate:lengthUnit': handleMeasurementLengthUnitChange
                }
              }
            },
            {
              id: 'measurement-length-units-precision',
              type: 'custom',
              size: 'small',
              props: {
                component: MlRibbonMeasurementUnitsPanel,
                componentProps: {
                  kind: 'length',
                  field: 'precision',
                  unitType: measurementLunits.value,
                  precision: measurementLuprec.value,
                  lengthUnit: measurementLengthUnit.value,
                  'onUpdate:unitType': handleMeasurementLunitsChange,
                  'onUpdate:precision': handleMeasurementLuprecChange,
                  'onUpdate:lengthUnit': handleMeasurementLengthUnitChange
                }
              }
            },
            {
              id: 'measurement-length-units-unit',
              type: 'custom',
              size: 'small',
              props: {
                component: MlRibbonMeasurementUnitsPanel,
                componentProps: {
                  kind: 'length',
                  field: 'lengthUnit',
                  unitType: measurementLunits.value,
                  precision: measurementLuprec.value,
                  lengthUnit: measurementLengthUnit.value,
                  'onUpdate:unitType': handleMeasurementLunitsChange,
                  'onUpdate:precision': handleMeasurementLuprecChange,
                  'onUpdate:lengthUnit': handleMeasurementLengthUnitChange
                }
              }
            }
          ]
        }
      ]
    },
    {
      id: 'measurement-angle-units',
      title: t('main.ribbon.group.angleUnits'),
      orientation: 'row',
      collections: [
        {
          id: 'measurement-angle-units-main',
          layout: 'column',
          rows: 3,
          items: [
            {
              id: 'measurement-angle-units-type',
              type: 'custom',
              size: 'small',
              props: {
                component: MlRibbonMeasurementUnitsPanel,
                componentProps: {
                  kind: 'angle',
                  field: 'unitType',
                  unitType: measurementAunits.value,
                  precision: measurementAuprec.value,
                  'onUpdate:unitType': handleMeasurementAunitsChange,
                  'onUpdate:precision': handleMeasurementAuprecChange
                }
              }
            },
            {
              id: 'measurement-angle-units-precision',
              type: 'custom',
              size: 'small',
              props: {
                component: MlRibbonMeasurementUnitsPanel,
                componentProps: {
                  kind: 'angle',
                  field: 'precision',
                  unitType: measurementAunits.value,
                  precision: measurementAuprec.value,
                  'onUpdate:unitType': handleMeasurementAunitsChange,
                  'onUpdate:precision': handleMeasurementAuprecChange
                }
              }
            }
          ]
        }
      ]
    }
  ]

  const tabs: RibbonTabModel[] = [
    {
      id: 'home',
      title: t('main.ribbon.tab.home'),
      groups: [
        {
          id: 'home-draw',
          title: t('main.ribbon.group.draw'),
          orientation: 'row',
          footerMenuItems: [
            {
              id: 'cmd-spline',
              type: 'button',
              label: t('main.ribbon.command.spline'),
              tooltip: ribbonTooltips.spline,
              props: { icon: splineFitPoints }
            },
            {
              id: 'cmd-sketch',
              type: 'button',
              label: t('main.ribbon.command.sketch'),
              tooltip: ribbonTooltips.sketch,
              props: { icon: revFreeDraw }
            },
            {
              id: 'cmd-revcloud',
              type: 'button',
              label: t('main.ribbon.command.revcloud'),
              tooltip: ribbonTooltips.revcloud,
              props: { icon: revCloud }
            },
            {
              id: 'cmd-mline',
              type: 'button',
              label: t('main.ribbon.command.mline'),
              tooltip: ribbonTooltips.mline,
              props: { icon: mline }
            },
            {
              id: 'cmd-ray',
              type: 'button',
              label: t('main.ribbon.command.ray'),
              tooltip: ribbonTooltips.ray,
              props: { icon: ray }
            },
            {
              id: 'cmd-xline',
              type: 'button',
              label: t('main.ribbon.command.xline'),
              tooltip: ribbonTooltips.xline,
              props: { icon: xline }
            },
            {
              id: 'cmd-point',
              type: 'button',
              label: t('main.ribbon.command.point'),
              tooltip: ribbonTooltips.point,
              props: { icon: multiPoints }
            }
          ],
          collections: [
            {
              id: 'home-draw-main',
              layout: 'row',
              items: [
                {
                  id: 'cmd-line',
                  type: 'button',
                  label: t('main.ribbon.command.line'),
                  tooltip: ribbonTooltips.line,
                  size: 'large',
                  props: { icon: line }
                },
                {
                  id: 'cmd-polyline',
                  type: 'button',
                  label: t('main.ribbon.command.polyline'),
                  tooltip: ribbonTooltips.polyline,
                  size: 'large',
                  props: { icon: polyline }
                },
                {
                  id: 'cmd-circle',
                  type: 'dropdown',
                  label: t('main.ribbon.command.circle'),
                  tooltip: ribbonTooltips.circle,
                  size: 'large',
                  props: {
                    icon: circleCenterRadius,
                    options: [
                      {
                        value: 'circle-center-radius',
                        label: t('main.ribbon.circle.centerRadius'),
                        tooltip:
                          ribbonDropdownOptionTooltips.circleCenterRadius,
                        icon: circleCenterRadius
                      },
                      {
                        value: 'circle-center-diameter',
                        label: t('main.ribbon.circle.centerDiameter'),
                        tooltip:
                          ribbonDropdownOptionTooltips.circleCenterDiameter,
                        icon: circleCenterDiameter
                      },
                      {
                        value: 'circle-2-point',
                        label: t('main.ribbon.circle.twoPoint'),
                        tooltip: ribbonDropdownOptionTooltips.circleTwoPoint,
                        icon: circleTwoPoints
                      },
                      {
                        value: 'circle-3-point',
                        label: t('main.ribbon.circle.threePoint'),
                        tooltip: ribbonDropdownOptionTooltips.circleThreePoint,
                        icon: circleThreePoints
                      },
                      {
                        value: 'circle-tan-tan-radius',
                        label: t('main.ribbon.circle.tanTanRadius'),
                        tooltip:
                          ribbonDropdownOptionTooltips.circleTanTanRadius,
                        icon: circleTanTanRadius
                      },
                      {
                        value: 'circle-tan-tan-tan',
                        label: t('main.ribbon.circle.tanTanTan'),
                        tooltip: ribbonDropdownOptionTooltips.circleTanTanTan,
                        icon: circleTanTanTan
                      }
                    ]
                  }
                },
                {
                  id: 'cmd-arc',
                  type: 'dropdown',
                  label: t('main.ribbon.command.arc'),
                  tooltip: ribbonTooltips.arc,
                  size: 'large',
                  props: {
                    icon: arcThreePoints,
                    options: [
                      {
                        value: 'arc-3-point',
                        label: t('main.ribbon.arc.threePoint'),
                        tooltip: ribbonDropdownOptionTooltips.arcThreePoint,
                        icon: arcThreePoints
                      },
                      {
                        value: 'arc-start-center-end',
                        label: t('main.ribbon.arc.startCenterEnd'),
                        tooltip: ribbonDropdownOptionTooltips.arcStartCenterEnd,
                        icon: arcStartCenterEnd
                      },
                      {
                        value: 'arc-start-center-angle',
                        label: t('main.ribbon.arc.startCenterAngle'),
                        tooltip:
                          ribbonDropdownOptionTooltips.arcStartCenterAngle,
                        icon: arcStartCenterAngle
                      },
                      {
                        value: 'arc-start-center-length',
                        label: t('main.ribbon.arc.startCenterLength'),
                        tooltip:
                          ribbonDropdownOptionTooltips.arcStartCenterLength,
                        icon: arcStartCenterLength
                      },
                      {
                        value: 'arc-start-end-angle',
                        label: t('main.ribbon.arc.startEndAngle'),
                        tooltip: ribbonDropdownOptionTooltips.arcStartEndAngle,
                        icon: arcStartEndAngle
                      },
                      {
                        value: 'arc-start-end-direction',
                        label: t('main.ribbon.arc.startEndDirection'),
                        tooltip:
                          ribbonDropdownOptionTooltips.arcStartEndDirection,
                        icon: arcStartEndDirection
                      },
                      {
                        value: 'arc-start-end-radius',
                        label: t('main.ribbon.arc.startEndRadius'),
                        tooltip: ribbonDropdownOptionTooltips.arcStartEndRadius,
                        icon: arcStartEndRadius
                      },
                      {
                        value: 'arc-center-start-end',
                        label: t('main.ribbon.arc.centerStartEnd'),
                        tooltip: ribbonDropdownOptionTooltips.arcCenterStartEnd,
                        icon: arcCenterStartEnd
                      },
                      {
                        value: 'arc-center-start-angle',
                        label: t('main.ribbon.arc.centerStartAngle'),
                        tooltip:
                          ribbonDropdownOptionTooltips.arcCenterStartAngle,
                        icon: arcCenterStartAngle
                      },
                      {
                        value: 'arc-center-start-length',
                        label: t('main.ribbon.arc.centerStartLength'),
                        tooltip:
                          ribbonDropdownOptionTooltips.arcCenterStartLength,
                        icon: arcCenterStartLength
                      }
                    ]
                  }
                }
              ]
            },
            {
              id: 'home-draw-compact-tools',
              layout: 'column',
              rows: 3,
              items: [
                {
                  id: 'cmd-rect',
                  type: 'dropdown',
                  label: t('main.ribbon.command.rect'),
                  tooltip: ribbonTooltips.rect,
                  hideLabel: true,
                  size: 'small',
                  props: {
                    icon: rect,
                    options: [
                      {
                        value: 'rectang',
                        label: t('main.ribbon.command.rectangle'),
                        tooltip: ribbonDropdownOptionTooltips.rectang,
                        icon: rect
                      },
                      {
                        value: 'polygon',
                        label: t('main.ribbon.command.polygon'),
                        tooltip: ribbonDropdownOptionTooltips.polygon,
                        icon: polygon
                      }
                    ]
                  }
                },
                {
                  id: 'cmd-ellipse',
                  type: 'dropdown',
                  label: t('main.ribbon.command.ellipse'),
                  tooltip: ribbonTooltips.ellipse,
                  hideLabel: true,
                  size: 'small',
                  props: {
                    icon: ellipseCenter,
                    options: [
                      {
                        value: 'ellipse',
                        label: t('main.ribbon.ellipse.ellipse'),
                        tooltip: ribbonDropdownOptionTooltips.ellipse,
                        icon: ellipseCenter
                      },
                      {
                        value: 'ellipse-arc',
                        label: t('main.ribbon.ellipse.arc'),
                        tooltip: ribbonDropdownOptionTooltips.ellipseArc,
                        icon: ellipseArc
                      }
                    ]
                  }
                },
                {
                  id: 'cmd-hatch',
                  type: 'button',
                  label: t('main.ribbon.command.hatch'),
                  tooltip: ribbonTooltips.hatch,
                  hideLabel: true,
                  size: 'small',
                  props: { icon: hatch }
                }
              ]
            }
          ]
        },
        {
          id: 'home-modify',
          title: t('main.ribbon.group.modify'),
          orientation: 'row',
          footerMenuItems: [
            {
              id: 'cmd-stretch',
              type: 'button',
              label: t('main.ribbon.command.stretch'),
              tooltip: ribbonTooltips.stretch,
              props: { icon: stretch }
            },
            {
              id: 'cmd-array',
              type: 'dropdown',
              label: t('main.ribbon.command.array'),
              tooltip: ribbonTooltips.array,
              props: {
                icon: CopyDocument,
                options: [
                  {
                    value: 'array-rectangular',
                    label: t('main.ribbon.array.rectangular'),
                    tooltip: ribbonTooltips.arrayrect,
                    icon: CopyDocument
                  },
                  {
                    value: 'array-polar',
                    label: t('main.ribbon.array.polar'),
                    tooltip: ribbonTooltips.arraypolar,
                    icon: CopyDocument
                  },
                  {
                    value: 'array-path',
                    label: t('main.ribbon.array.path'),
                    tooltip: ribbonTooltips.arraypath,
                    icon: CopyDocument
                  }
                ]
              }
            },
            {
              id: 'cmd-join',
              type: 'button',
              label: t('main.ribbon.command.join'),
              tooltip: ribbonTooltips.join,
              props: { icon: join }
            }
          ],
          collections: [
            {
              id: 'home-modify-main',
              layout: 'column',
              rows: 3,
              items: [
                {
                  id: 'cmd-move',
                  type: 'button',
                  label: t('main.ribbon.command.move'),
                  tooltip: ribbonTooltips.move,
                  size: 'small',
                  props: { icon: move }
                },
                {
                  id: 'cmd-rotate',
                  type: 'button',
                  label: t('main.ribbon.command.rotate'),
                  tooltip: ribbonTooltips.rotate,
                  size: 'small',
                  props: { icon: RefreshRight }
                },
                {
                  id: 'cmd-scale',
                  type: 'button',
                  label: t('main.ribbon.command.scale'),
                  tooltip: ribbonTooltips.scale,
                  size: 'small',
                  props: { icon: scale }
                }
              ]
            },
            {
              id: 'home-modify-edit',
              layout: 'column',
              rows: 3,
              items: [
                {
                  id: 'cmd-trim-extend',
                  type: 'dropdown',
                  label: t('main.ribbon.command.trim'),
                  tooltip: ribbonTooltips.trim,
                  size: 'small',
                  props: {
                    icon: trim,
                    syncLabelWithSelection: true,
                    options: [
                      {
                        value: 'trim',
                        label: t('main.ribbon.command.trim'),
                        tooltip: ribbonTooltips.trim,
                        icon: trim
                      },
                      {
                        value: 'extend',
                        label: t('main.ribbon.command.extend'),
                        tooltip: ribbonTooltips.extend,
                        icon: extend
                      }
                    ]
                  }
                },
                {
                  id: 'cmd-fillet-chamfer',
                  type: 'dropdown',
                  label: t('main.ribbon.command.fillet'),
                  tooltip: ribbonTooltips.fillet,
                  size: 'small',
                  props: {
                    icon: fillet,
                    syncLabelWithSelection: true,
                    options: [
                      {
                        value: 'fillet',
                        label: t('main.ribbon.command.fillet'),
                        tooltip: ribbonTooltips.fillet,
                        icon: fillet
                      },
                      {
                        value: 'chamfer',
                        label: t('main.ribbon.command.chamfer'),
                        tooltip: ribbonTooltips.chamfer,
                        icon: chamfer
                      }
                    ]
                  }
                },
                {
                  id: 'cmd-mirror',
                  type: 'button',
                  label: t('main.ribbon.command.mirror'),
                  tooltip: ribbonTooltips.mirror,
                  size: 'small',
                  props: { icon: mirror }
                }
              ]
            },
            {
              id: 'home-modify-secondary',
              layout: 'column',
              rows: 3,
              items: [
                {
                  id: 'cmd-erase',
                  type: 'button',
                  label: t('main.ribbon.command.erase'),
                  tooltip: ribbonTooltips.erase,
                  hideLabel: true,
                  size: 'small',
                  props: { icon: Delete }
                },
                {
                  id: 'cmd-offset',
                  type: 'button',
                  label: t('main.ribbon.command.offset'),
                  tooltip: ribbonTooltips.offset,
                  hideLabel: true,
                  size: 'small',
                  props: { icon: offset }
                },
                {
                  id: 'cmd-explode',
                  type: 'button',
                  label: t('main.ribbon.command.explode'),
                  tooltip: ribbonTooltips.explode,
                  hideLabel: true,
                  size: 'small',
                  props: { icon: explode }
                }
              ]
            }
          ]
        },
        {
          id: 'home-layer',
          title: t('main.ribbon.group.layer'),
          orientation: 'row',
          collections: [
            {
              id: 'home-layer-button',
              layout: 'row',
              items: [
                {
                  id: 'cmd-layer',
                  type: 'button',
                  label: t('main.verticalToolbar.layer.text'),
                  tooltip: verticalToolbarDescriptions.layer,
                  size: 'large',
                  props: { icon: layer }
                }
              ]
            },
            {
              id: 'home-layer-main',
              layout: 'column',
              rows: 3,
              items: [
                {
                  id: 'layer-select',
                  type: 'custom',
                  size: 'small',
                  tooltip: t('main.ribbon.layerTools.select'),
                  disabled: ribbonLayerOptions.value.length === 0,
                  props: {
                    width: 'full',
                    component: MlLayerSelect,
                    componentProps: {
                      modelValue: ribbonDisplayedLayerName.value,
                      options: ribbonLayerOptions.value,
                      disabled: ribbonLayerOptions.value.length === 0,
                      'onUpdate:modelValue': handleRibbonLayerChange,
                      onLayerStateToggle: handleRibbonLayerStateToggle
                    }
                  }
                },
                {
                  id: 'layer-actions-primary',
                  type: 'buttonGroup',
                  hideLabel: true,
                  size: 'small',
                  disabled: ribbonLayerOptions.value.length === 0,
                  props: {
                    wrap: false,
                    buttonSize: 'small',
                    options: [
                      {
                        label: '',
                        value: 'layer-action-off',
                        icon: layerOff,
                        tooltip: ribbonLayerActionTooltips.off
                      },
                      {
                        label: '',
                        value: 'layer-action-isolate',
                        icon: layerIsolate,
                        tooltip: ribbonLayerActionTooltips.isolate
                      },
                      {
                        label: '',
                        value: 'layer-action-freeze',
                        icon: layerFreeze,
                        tooltip: ribbonLayerActionTooltips.freeze
                      },
                      {
                        label: '',
                        value: 'layer-action-lock',
                        icon: layerLock,
                        tooltip: ribbonLayerActionTooltips.lock
                      },
                      {
                        label: t('main.ribbon.layerTools.current'),
                        value: 'layer-action-current',
                        icon: layerCurrent,
                        tooltip: ribbonLayerActionTooltips.current
                      }
                    ]
                  }
                },
                {
                  id: 'layer-actions-secondary',
                  type: 'buttonGroup',
                  hideLabel: true,
                  size: 'small',
                  disabled: ribbonLayerOptions.value.length === 0,
                  props: {
                    wrap: false,
                    buttonSize: 'small',
                    options: [
                      {
                        label: '',
                        value: 'layer-action-all-on',
                        icon: layerOn,
                        tooltip: ribbonLayerActionTooltips.allOn
                      },
                      {
                        label: '',
                        value: 'layer-action-unisolate',
                        icon: layerUnisolate,
                        tooltip: ribbonLayerActionTooltips.unisolate
                      },
                      {
                        label: '',
                        value: 'layer-action-thaw',
                        icon: layerUnfreeze,
                        tooltip: ribbonLayerActionTooltips.thaw
                      },
                      {
                        label: '',
                        value: 'layer-action-unlock',
                        icon: layerUnlock,
                        tooltip: ribbonLayerActionTooltips.unlock
                      },
                      {
                        label: t('main.ribbon.layerTools.restore'),
                        value: 'layer-action-restore',
                        icon: layerPrevious,
                        tooltip: ribbonLayerActionTooltips.restore
                      }
                    ]
                  }
                }
              ]
            }
          ]
        },
        {
          id: 'home-properties',
          title: t('main.ribbon.group.properties'),
          orientation: 'row',
          collections: [
            {
              id: 'home-properties-button',
              layout: 'row',
              items: [
                {
                  id: 'cmd-properties',
                  type: 'button',
                  label: t('main.ribbon.command.properties'),
                  tooltip: ribbonTooltips.properties,
                  size: 'large',
                  props: { icon: properties }
                }
              ]
            },
            {
              id: 'home-properties-main',
              layout: 'column',
              rows: 3,
              items: [
                {
                  id: 'entity-color',
                  type: 'custom',
                  size: 'small',
                  tooltip: ribbonTooltips.propertyColor,
                  props: {
                    component: MlRibbonPropertyColorDropdown,
                    componentProps: {
                      modelValue: ribbonColor.value,
                      displayColor: ribbonColorDisplay.value,
                      placeholder: t('main.ribbon.property.color'),
                      'onUpdate:modelValue': handleRibbonColorChange
                    }
                  }
                },
                {
                  id: 'entity-line-weight',
                  type: 'custom',
                  size: 'small',
                  tooltip: ribbonTooltips.propertyLineWeight,
                  props: {
                    component: MlRibbonPropertyLineWeightSelect,
                    componentProps: {
                      modelValue: ribbonLineWeight.value,
                      placeholder: t('main.ribbon.property.lineWeight'),
                      'onUpdate:modelValue': handleRibbonLineWeightChange
                    }
                  }
                },
                {
                  id: 'entity-line-type',
                  type: 'custom',
                  size: 'small',
                  tooltip: ribbonTooltips.propertyLineType,
                  props: {
                    component: MlRibbonPropertyLineTypeSelect,
                    componentProps: {
                      modelValue: ribbonLineType.value,
                      placeholder: t('main.lineTypeSelect.placeholder'),
                      'onUpdate:modelValue': handleRibbonLineTypeChange
                    }
                  }
                }
              ]
            }
          ]
        },
        {
          id: 'home-groups',
          title: t('main.ribbon.group.groups'),
          orientation: 'row',
          footerMenuItems: [
            {
              id: 'cmd-classicgroup',
              type: 'button',
              label: t('main.ribbon.command.classicGroup'),
              tooltip: ribbonTooltips.classicGroup,
              props: { icon: group }
            }
          ],
          collections: [
            {
              id: 'home-groups-button',
              layout: 'row',
              items: [
                {
                  id: 'cmd-group',
                  type: 'button',
                  label: t('main.ribbon.command.group'),
                  tooltip: ribbonTooltips.group,
                  size: 'large',
                  props: { icon: group }
                }
              ]
            },
            {
              id: 'home-groups-main',
              layout: 'column',
              rows: 3,
              items: [
                {
                  id: 'cmd-ungroup',
                  type: 'button',
                  label: t('main.ribbon.command.ungroup'),
                  tooltip: ribbonTooltips.ungroup,
                  size: 'small',
                  hideLabel: true,
                  props: { icon: ungroup }
                },
                {
                  id: 'cmd-groupedit',
                  type: 'button',
                  label: t('main.ribbon.command.groupEdit'),
                  tooltip: ribbonTooltips.groupEdit,
                  size: 'small',
                  hideLabel: true,
                  props: { icon: groupEdit }
                },
                {
                  id: 'cmd-group-select',
                  type: 'toggle',
                  label: t('main.ribbon.command.groupSelect'),
                  tooltip: ribbonTooltips.groupSelect,
                  size: 'small',
                  hideLabel: true,
                  props: {
                    modelValue: pickstyleGroupOn.value,
                    activeIcon: groupSelect,
                    inactiveIcon: groupSelect,
                    activeLabel: t('main.ribbon.command.groupSelect'),
                    inactiveLabel: t('main.ribbon.command.groupSelect'),
                    activeValue: 'cmd-group-select',
                    inactiveValue: 'cmd-group-select'
                  }
                }
              ]
            }
          ]
        },
        {
          id: 'home-annotation',
          title: t('main.ribbon.group.annotation'),
          orientation: 'row',
          footerMenuItems: [
            {
              id: 'cmd-style',
              type: 'button',
              label: t('main.ribbon.command.textStyle'),
              tooltip: ribbonTooltips.textStyle,
              props: { icon: textStyle }
            },
            {
              id: 'cmd-dimstyle',
              type: 'button',
              label: t('main.ribbon.command.dimstyle'),
              tooltip: ribbonTooltips.dimstyle,
              props: { icon: dimStyle }
            },
            {
              id: 'cmd-mleaderstyle',
              type: 'button',
              label: t('main.ribbon.command.mleaderStyle'),
              tooltip: ribbonTooltips.mleaderStyle,
              props: { icon: mleaderStyle }
            }
          ],
          collections: [
            {
              id: 'home-annotation-main',
              layout: 'row',
              items: [
                {
                  id: 'cmd-mtext',
                  type: 'button',
                  label: t('main.ribbon.command.text'),
                  tooltip: ribbonTooltips.text,
                  size: 'large',
                  props: { icon: mtext }
                }
              ]
            },
            {
              id: 'home-annotation-dimension',
              layout: 'column',
              rows: 3,
              items: [
                {
                  id: 'cmd-find',
                  type: 'button',
                  label: t('main.ribbon.command.find'),
                  tooltip: ribbonTooltips.find,
                  size: 'small',
                  props: { icon: find }
                },
                {
                  id: 'cmd-dimension',
                  type: 'dropdown',
                  label: t('main.ribbon.command.dimension'),
                  tooltip: ribbonTooltips.dimension,
                  size: 'small',
                  props: {
                    icon: dimLinear,
                    syncLabelWithSelection: true,
                    options: [
                      {
                        value: 'dimlinear',
                        label: t('main.ribbon.command.dimlinear'),
                        tooltip: ribbonTooltips.dimlinear,
                        icon: dimLinear
                      },
                      {
                        value: 'dimaligned',
                        label: t('main.ribbon.command.dimaligned'),
                        tooltip: ribbonTooltips.dimaligned,
                        icon: dimAligned
                      },
                      {
                        value: 'dimradius',
                        label: t('main.ribbon.command.dimradius'),
                        tooltip: ribbonTooltips.dimradius,
                        icon: dimRadius
                      },
                      {
                        value: 'dimdiameter',
                        label: t('main.ribbon.command.dimdiameter'),
                        tooltip: ribbonTooltips.dimdiameter,
                        icon: dimDiameter
                      },
                      {
                        value: 'dimangular',
                        label: t('main.ribbon.command.dimangular'),
                        tooltip: ribbonTooltips.dimangular,
                        icon: dimAngular
                      },
                      {
                        value: 'dimarc',
                        label: t('main.ribbon.command.dimarc'),
                        tooltip: ribbonTooltips.dimarc,
                        icon: dimArc
                      },
                      {
                        value: 'dimordinate',
                        label: t('main.ribbon.command.dimordinate'),
                        tooltip: ribbonTooltips.dimordinate,
                        icon: dimOrdinate
                      },
                      {
                        value: 'dimcontinue',
                        label: t('main.ribbon.command.dimcontinue'),
                        tooltip: ribbonTooltips.dimcontinue,
                        icon: dimContinue
                      },
                      {
                        value: 'dimbaseline',
                        label: t('main.ribbon.command.dimbaseline'),
                        tooltip: ribbonTooltips.dimbaseline,
                        icon: dimBaseline
                      }
                    ]
                  }
                },
                {
                  id: 'cmd-mleader',
                  type: 'dropdown',
                  label: t('main.ribbon.command.mleader'),
                  tooltip: ribbonTooltips.mleader,
                  size: 'small',
                  props: {
                    icon: mleader,
                    syncLabelWithSelection: true,
                    options: [
                      {
                        value: 'mleader',
                        label: t('main.ribbon.command.mleader'),
                        tooltip: ribbonTooltips.mleader,
                        icon: mleader
                      },
                      {
                        value: 'mleader-add',
                        label: t('main.ribbon.command.mleaderAdd'),
                        tooltip: ribbonTooltips.mleaderAdd,
                        icon: mleaderAdd
                      },
                      {
                        value: 'mleader-remove',
                        label: t('main.ribbon.command.mleaderRemove'),
                        tooltip: ribbonTooltips.mleaderRemove,
                        icon: mleaderRemove
                      }
                    ]
                  }
                }
              ]
            }
          ]
        },
        {
          id: 'home-utilities',
          title: t('main.ribbon.group.utilities'),
          orientation: 'row',
          collections: [
            {
              id: 'home-utilities-main',
              layout: 'row',
              items: [
                {
                  id: 'cmd-qselect',
                  type: 'button',
                  label: t('main.ribbon.command.quickSelect'),
                  tooltip: ribbonTooltips.quickSelect,
                  size: 'large',
                  props: {
                    icon: qselect,
                    labelWrapLines: 2,
                    labelWrapWidth: 'max-content'
                  }
                }
              ]
            },
            {
              id: 'home-utilities-secondary',
              layout: 'column',
              rows: 3,
              items: [
                {
                  id: 'cmd-countlist',
                  type: 'button',
                  label: t('main.ribbon.command.countList'),
                  tooltip: ribbonTooltips.countList,
                  hideLabel: true,
                  size: 'small',
                  props: { icon: countlist }
                },
                {
                  id: 'cmd-drawing-units',
                  type: 'button',
                  label: t('main.ribbon.command.drawingUnits'),
                  tooltip: ribbonTooltips.drawingUnits,
                  hideLabel: true,
                  size: 'small',
                  props: { icon: setting }
                }
              ]
            }
          ]
        },
        {
          id: 'home-clipboard',
          title: t('main.ribbon.group.clipboard'),
          orientation: 'row',
          collections: [
            {
              id: 'home-clipboard-main',
              layout: 'row',
              items: [
                {
                  id: 'cmd-pasteclip',
                  type: 'dropdown',
                  label: t('main.ribbon.command.pasteClip'),
                  tooltip: ribbonTooltips.pasteClip,
                  size: 'large',
                  props: {
                    icon: pasteClip,
                    options: [
                      {
                        value: 'paste-clip',
                        label: t('main.ribbon.command.pasteClip'),
                        tooltip: ribbonTooltips.pasteClip,
                        icon: pasteClip
                      },
                      {
                        value: 'paste-orig',
                        label: t('main.ribbon.command.pasteOrig'),
                        tooltip: ribbonTooltips.pasteOrig,
                        icon: pasteOrig
                      },
                      {
                        value: 'paste-block',
                        label: t('main.ribbon.command.pasteBlock'),
                        tooltip: ribbonTooltips.pasteBlock,
                        icon: pasteBlock
                      }
                    ]
                  }
                }
              ]
            },
            {
              id: 'home-clipboard-secondary',
              layout: 'column',
              rows: 3,
              items: [
                {
                  id: 'cmd-cutclip',
                  type: 'button',
                  label: t('main.ribbon.command.cutClip'),
                  tooltip: ribbonTooltips.cutClip,
                  hideLabel: true,
                  size: 'small',
                  props: { icon: Scissor }
                },
                {
                  id: 'cmd-copyclip',
                  type: 'button',
                  label: t('main.ribbon.command.copyClip'),
                  tooltip: ribbonTooltips.copyClip,
                  hideLabel: true,
                  size: 'small',
                  props: { icon: CopyDocument }
                },
                {
                  id: 'cmd-copybase',
                  type: 'button',
                  label: t('main.ribbon.command.copyBase'),
                  tooltip: ribbonTooltips.copyBase,
                  hideLabel: true,
                  size: 'small',
                  props: { icon: copyBase }
                }
              ]
            }
          ]
        }
      ]
    },
    buildHatchContextualTab(t),
    buildMTextContextualTab(t),
    {
      id: 'insert',
      title: t('main.ribbon.tab.insert'),
      groups: [
        {
          id: 'insert-block',
          title: t('main.ribbon.group.block'),
          orientation: 'row',
          collections: [
            {
              id: 'insert-block-main',
              layout: 'row',
              items: [
                {
                  id: 'cmd-insert-block',
                  type: 'custom',
                  label: t('main.ribbon.command.insert'),
                  tooltip: ribbonTooltips.insert,
                  size: 'large',
                  props: {
                    component: MlBlockInsertGallery,
                    componentProps: {
                      label: t('main.ribbon.command.insert'),
                      tooltip: ribbonTooltips.insert
                    }
                  }
                },
                {
                  id: 'cmd-attdef',
                  type: 'button',
                  label: t('main.ribbon.command.defineAttribute'),
                  tooltip: ribbonTooltips.defineAttribute,
                  size: 'large',
                  props: {
                    icon: defineAttribute,
                    labelWrapLines: 2,
                    labelWrapWidth: 'max-content'
                  }
                },
                {
                  id: 'cmd-attedit',
                  type: 'button',
                  label: t('main.ribbon.command.editAttributes'),
                  tooltip: ribbonTooltips.editAttributes,
                  size: 'large',
                  props: {
                    icon: editAttribute,
                    labelWrapLines: 2,
                    labelWrapWidth: 'max-content'
                  }
                },
                {
                  id: 'cmd-bsearch',
                  type: 'button',
                  label: t('main.ribbon.command.searchConvert'),
                  tooltip: ribbonTooltips.searchConvert,
                  size: 'large',
                  props: {
                    icon: bsearch,
                    labelWrapLines: 2,
                    labelWrapWidth: 'max-content'
                  }
                },
                {
                  id: 'cmd-bdetect',
                  type: 'button',
                  label: t('main.ribbon.command.detectConvert'),
                  tooltip: ribbonTooltips.detectConvert,
                  size: 'large',
                  props: {
                    icon: bdetect,
                    labelWrapLines: 2,
                    labelWrapWidth: 'max-content'
                  }
                }
              ]
            }
          ]
        },
        {
          id: 'insert-reference',
          title: t('main.ribbon.group.reference'),
          orientation: 'row',
          collections: [
            {
              id: 'insert-reference-main',
              layout: 'row',
              items: [
                {
                  id: 'cmd-xattach',
                  type: 'button',
                  label: t('main.ribbon.command.attachDwg'),
                  tooltip: ribbonTooltips.attachDwg,
                  size: 'large',
                  props: {
                    icon: attachDwg,
                    labelWrapLines: 2,
                    labelWrapWidth: 'max-content'
                  }
                },
                {
                  id: 'cmd-imageattach',
                  type: 'button',
                  label: t('main.ribbon.command.attachImage'),
                  tooltip: ribbonTooltips.attachImage,
                  size: 'large',
                  props: {
                    icon: attachImage,
                    labelWrapLines: 2,
                    labelWrapWidth: 'max-content'
                  }
                }
              ]
            }
          ]
        }
      ]
    }
  ]

  const canWriteViews = openMode === AcEdOpenMode.Write
  const restoreViewOptions =
    namedViewNames.length > 0
      ? namedViewNames.map(name => ({
          id: `named-view:${name}`,
          label: name,
          value: `named-view:${name}`
        }))
      : [
          {
            id: 'named-view-empty',
            label: t('main.ribbon.command.restoreView'),
            value: 'named-view-empty',
            disabled: true
          }
        ]

  tabs.push({
    id: 'view',
    title: t('main.ribbon.tab.view'),
    groups: [
      {
        id: 'view-navigate',
        title: t('main.ribbon.group.navigate'),
        orientation: 'row',
        collections: [
          {
            id: 'view-navigate-main',
            layout: 'row',
            items: [
              {
                id: 'cmd-pan',
                type: 'button',
                label: t('main.ribbon.command.pan'),
                tooltip: ribbonTooltips.pan,
                size: 'large',
                props: {
                  icon: panIcon,
                  labelWrapLines: 2,
                  labelWrapWidth: 'max-content'
                }
              },
              {
                id: 'cmd-zoom',
                type: 'dropdown',
                label: t('main.ribbon.command.zoom'),
                tooltip: ribbonTooltips.zoom,
                size: 'large',
                props: {
                  icon: zoomToExtent,
                  labelWrapLines: 2,
                  labelWrapWidth: 'max-content',
                  options: [
                    {
                      id: 'zoom-extents',
                      label: t('main.ribbon.command.zoomExtents'),
                      value: 'zoom-extents',
                      tooltip: ribbonTooltips.zoomExtents
                    },
                    {
                      id: 'zoom-window',
                      label: t('main.ribbon.command.zoomWindow'),
                      value: 'zoom-window',
                      tooltip: ribbonTooltips.zoomWindow
                    },
                    {
                      id: 'zoom-previous',
                      label: t('main.ribbon.command.zoomPrevious'),
                      value: 'zoom-previous',
                      tooltip: ribbonTooltips.zoomPrevious
                    },
                    {
                      id: 'zoom-saved',
                      label: t('main.ribbon.command.zoomSaved'),
                      value: 'zoom-saved',
                      tooltip: ribbonTooltips.zoomSaved
                    },
                    {
                      id: 'zoom-smart',
                      label: t('main.ribbon.command.zoomSmart'),
                      value: 'zoom-smart',
                      tooltip: ribbonTooltips.zoomSmart
                    }
                  ]
                }
              }
            ]
          }
        ]
      },
      {
        id: 'view-coordinates',
        title: t('main.ribbon.group.coordinates'),
        orientation: 'row',
        collections: [
          {
            id: 'view-coordinates-main',
            layout: 'row',
            items: [
              {
                id: 'cmd-ucsicon',
                type: 'toggle',
                label: t('main.ribbon.command.ucsIcon'),
                tooltip: ribbonTooltips.ucsIcon,
                size: 'large',
                props: {
                  modelValue: ucsIconVisible,
                  activeIcon: ucsIcon,
                  inactiveIcon: ucsIcon,
                  activeLabel: t('main.ribbon.command.ucsIcon'),
                  inactiveLabel: t('main.ribbon.command.ucsIcon'),
                  activeValue: 'cmd-ucsicon',
                  inactiveValue: 'cmd-ucsicon',
                  labelWrapLines: 2,
                  labelWrapWidth: 'max-content'
                }
              },
              {
                id: 'cmd-ucs',
                type: 'button',
                label: t('main.ribbon.command.ucs'),
                tooltip: ribbonTooltips.ucs,
                size: 'large',
                props: {
                  icon: ucs,
                  labelWrapLines: 2,
                  labelWrapWidth: 'max-content'
                }
              },
              {
                id: 'cmd-ucsman',
                type: 'button',
                label: t('main.ribbon.command.namedUcs'),
                tooltip: ribbonTooltips.namedUcs,
                size: 'large',
                props: {
                  icon: namedUcs,
                  labelWrapLines: 2,
                  labelWrapWidth: 'max-content'
                }
              }
            ]
          }
        ]
      },
      {
        id: 'view-named-views',
        title: t('main.ribbon.group.namedViews'),
        orientation: 'row',
        collections: [
          {
            id: 'view-named-views-main',
            layout: 'row',
            items: [
              {
                id: 'cmd-newview',
                type: 'button',
                label: t('main.ribbon.command.newView'),
                tooltip: ribbonTooltips.newView,
                size: 'large',
                disabled: !canWriteViews,
                props: {
                  icon: newView,
                  labelWrapLines: 2,
                  labelWrapWidth: 'max-content'
                }
              },
              {
                id: 'cmd-view',
                type: 'button',
                label: t('main.ribbon.command.viewManager'),
                tooltip: ribbonTooltips.viewManager,
                size: 'large',
                props: {
                  icon: viewManager,
                  labelWrapLines: 2,
                  labelWrapWidth: 'max-content'
                }
              },
              {
                id: 'cmd-restore-view',
                type: 'dropdown',
                label: t('main.ribbon.command.restoreView'),
                tooltip: ribbonTooltips.restoreView,
                size: 'large',
                props: {
                  icon: zoomToBox,
                  labelWrapLines: 2,
                  labelWrapWidth: 'max-content',
                  options: restoreViewOptions
                }
              }
            ]
          }
        ]
      },
      {
        id: 'view-interface',
        title: t('main.ribbon.group.interface'),
        orientation: 'row',
        collections: [
          {
            id: 'view-interface-main',
            layout: 'column',
            rows: 3,
            items: [
              {
                id: 'cmd-toggle-toolbar',
                type: 'toggle',
                label: t('main.ribbon.command.toolbar'),
                tooltip: ribbonTooltips.toolbar,
                size: 'small',
                props: {
                  modelValue: toolbarVisible,
                  activeIcon: toolbar,
                  inactiveIcon: toolbar,
                  activeLabel: t('main.ribbon.command.toolbar'),
                  inactiveLabel: t('main.ribbon.command.toolbar'),
                  activeValue: 'cmd-toggle-toolbar',
                  inactiveValue: 'cmd-toggle-toolbar'
                }
              },
              {
                id: 'cmd-toggle-command-line',
                type: 'toggle',
                label: t('main.ribbon.command.commandLine'),
                tooltip: ribbonTooltips.commandLine,
                size: 'small',
                disabled: isSmallViewport.value,
                props: {
                  modelValue: commandLineVisible,
                  activeIcon: commandLine,
                  inactiveIcon: commandLine,
                  activeLabel: t('main.ribbon.command.commandLine'),
                  inactiveLabel: t('main.ribbon.command.commandLine'),
                  activeValue: 'cmd-toggle-command-line',
                  inactiveValue: 'cmd-toggle-command-line'
                }
              },
              {
                id: 'cmd-toggle-status-bar',
                type: 'toggle',
                label: t('main.ribbon.command.statusBar'),
                tooltip: ribbonTooltips.statusBar,
                size: 'small',
                props: {
                  modelValue: statusBarVisible,
                  activeIcon: statusBar,
                  inactiveIcon: statusBar,
                  activeLabel: t('main.ribbon.command.statusBar'),
                  inactiveLabel: t('main.ribbon.command.statusBar'),
                  activeValue: 'cmd-toggle-status-bar',
                  inactiveValue: 'cmd-toggle-status-bar'
                }
              }
            ]
          },
          {
            id: 'view-interface-secondary',
            layout: 'column',
            rows: 3,
            items: [
              {
                id: 'cmd-toggle-layout-tabs',
                type: 'toggle',
                label: t('main.ribbon.command.layoutTabs'),
                tooltip: ribbonTooltips.layoutTabs,
                size: 'small',
                props: {
                  modelValue: layoutTabVisible,
                  activeIcon: layoutTabs,
                  inactiveIcon: layoutTabs,
                  activeLabel: t('main.ribbon.command.layoutTabs'),
                  inactiveLabel: t('main.ribbon.command.layoutTabs'),
                  activeValue: 'cmd-toggle-layout-tabs',
                  inactiveValue: 'cmd-toggle-layout-tabs'
                }
              },
              {
                id: 'cmd-toggle-shortcut-toolbar',
                type: 'toggle',
                label: t('main.ribbon.command.shortCutToolbar'),
                tooltip: ribbonTooltips.shortCutToolbar,
                size: 'small',
                props: {
                  modelValue: shortCutToolbarVisible,
                  activeIcon: shortCutToolbar,
                  inactiveIcon: shortCutToolbar,
                  activeLabel: t('main.ribbon.command.shortCutToolbar'),
                  inactiveLabel: t('main.ribbon.command.shortCutToolbar'),
                  activeValue: 'cmd-toggle-shortcut-toolbar',
                  inactiveValue: 'cmd-toggle-shortcut-toolbar'
                }
              },
              {
                id: 'cmd-toggle-viewcube-compass',
                type: 'toggle',
                label: t('main.ribbon.command.viewCubeCompass'),
                tooltip: ribbonTooltips.viewCubeCompass,
                size: 'small',
                props: {
                  modelValue: viewCubeCompassVisible,
                  activeIcon: viewCubeCompass,
                  inactiveIcon: viewCubeCompass,
                  activeLabel: t('main.ribbon.command.viewCubeCompass'),
                  inactiveLabel: t('main.ribbon.command.viewCubeCompass'),
                  activeValue: 'cmd-toggle-viewcube-compass',
                  inactiveValue: 'cmd-toggle-viewcube-compass'
                }
              }
            ]
          }
        ]
      }
    ]
  })

  tabs.push({
    id: 'review',
    title: t('main.ribbon.tab.review'),
    groups: reviewGroups
  })

  tabs.push({
    id: 'measurement',
    title: t('main.ribbon.tab.measurement'),
    groups: measurementGroups
  })

  tabs.push(buildAiTab(ribbonTooltips))

  return markComponentConfigRaw(applyOpenModeTabVisibility(tabs, openMode))
}

const ribbonData = computed(() => {
  locale.value
  pluginUiRevision.value
  const openMode = docOpenMode.value
  const markupVisible = isMarkupOverlayVisible.value
  const measurementVisible = isMeasurementOverlayVisible.value
  const ucsIconVisible = isUcsIconVisible.value
  const toolbarVisible = features.isShowToolbar
  const commandLineVisible = features.isShowCommandLine
  const shortCutToolbarVisible = features.isShowShortCutToolbar
  const viewCubeCompassVisible = features.isShowViewCubeCompass
  const statusBarVisible = isStatusBarVisible.value
  const layoutTabVisible = isLayoutTabVisible.value
  // Rebuild when compact viewport disables the command-line toggle.
  isSmallViewport.value
  // Track markup draw style so Review ribbon color / text-height controls refresh.
  markupDrawColor.value
  markupDrawColorDisplay.value
  markupTextHeightMode.value
  markupTextHeightWcs.value
  // Track measurement draw style so Measurement ribbon controls refresh.
  measurementDrawColor.value
  measurementDrawColorDisplay.value
  measurementTextHeightMode.value
  measurementTextHeightWcs.value
  measurementLunits.value
  measurementLuprec.value
  measurementAunits.value
  measurementAuprec.value
  measurementLengthUnit.value
  // Track PICKSTYLE group bit for the Groups panel toggle.
  pickstyleGroupOn.value
  const commandByItemId = new Map<string, string>()
  commandByItemId.set('cmd-line', 'line')
  commandByItemId.set('cmd-polyline', 'pline')
  commandByItemId.set('cmd-spline', 'spline')
  commandByItemId.set('cmd-sketch', 'sketch')
  commandByItemId.set('cmd-revcloud', 'revcloud')
  commandByItemId.set('cmd-circle', 'circle')
  commandByItemId.set('circle-center-radius', 'circle')
  commandByItemId.set('circle-center-diameter', 'circle\\nDiameter')
  commandByItemId.set('circle-2-point', 'circle\\n2P')
  commandByItemId.set('circle-3-point', 'circle\\n3P')
  commandByItemId.set('circle-tan-tan-radius', 'circle')
  commandByItemId.set('circle-tan-tan-tan', 'circle')
  commandByItemId.set('cmd-arc', 'arc')
  commandByItemId.set('arc-3-point', 'arc\\n3 Point')
  commandByItemId.set('arc-start-center-end', 'arc\\nStart Center End')
  commandByItemId.set('arc-start-center-angle', 'arc\\nStart Center Angle')
  commandByItemId.set(
    'arc-start-center-length',
    'arc\\nStart Center Chord Length'
  )
  commandByItemId.set('arc-start-end-angle', 'arc\\nStart End Angle')
  commandByItemId.set('arc-start-end-direction', 'arc\\nStart End Direction')
  commandByItemId.set('arc-start-end-radius', 'arc\\nStart End Radius')
  commandByItemId.set('arc-center-start-end', 'arc\\nCenter Start End')
  commandByItemId.set('arc-center-start-angle', 'arc\\nCenter Start Angle')
  commandByItemId.set(
    'arc-center-start-length',
    'arc\\nCenter Start Chord Length'
  )
  commandByItemId.set('cmd-ellipse', 'ellipse')
  commandByItemId.set('ellipse', 'ellipse')
  commandByItemId.set('ellipse-arc', 'ellipse\\nArc')
  commandByItemId.set('cmd-rect', 'rectang')
  commandByItemId.set('rectang', 'rectang')
  commandByItemId.set('polygon', 'polygon')
  commandByItemId.set('cmd-point', 'point')
  commandByItemId.set('cmd-ray', 'ray')
  commandByItemId.set('cmd-hatch', 'hatch')
  commandByItemId.set('cmd-mtext', 'mtext')
  commandByItemId.set('cmd-mline', 'mline')
  commandByItemId.set('cmd-xline', 'xline')
  commandByItemId.set('cmd-dimension', 'dimlinear')
  commandByItemId.set('dimlinear', 'dimlinear')
  commandByItemId.set('dimaligned', 'dimaligned')
  commandByItemId.set('dimradius', 'dimradius')
  commandByItemId.set('dimdiameter', 'dimdiameter')
  commandByItemId.set('dimangular', 'dimangular')
  commandByItemId.set('dimarc', 'dimarc')
  commandByItemId.set('dimordinate', 'dimordinate')
  commandByItemId.set('dimcontinue', 'dimcontinue')
  commandByItemId.set('dimbaseline', 'dimbaseline')
  commandByItemId.set('cmd-mleader', 'mleader')
  commandByItemId.set('mleader', 'mleader')
  commandByItemId.set('mleader-add', 'mleaderedit')
  commandByItemId.set('mleader-remove', 'mleadereditremove')
  commandByItemId.set('cmd-style', 'style')
  commandByItemId.set('cmd-dimstyle', 'dimstyle')
  commandByItemId.set('cmd-mleaderstyle', 'mleaderstyle')
  commandByItemId.set('cmd-move', 'move')
  commandByItemId.set('cmd-mirror', 'mirror')
  commandByItemId.set('cmd-trim-extend', 'trim')
  commandByItemId.set('array-rectangular', 'arrayrect')
  commandByItemId.set('array-polar', 'arraypolar')
  commandByItemId.set('array-path', 'arraypath')
  commandByItemId.set('cmd-trim', 'trim')
  commandByItemId.set('trim', 'trim')
  commandByItemId.set('cmd-extend', 'extend')
  commandByItemId.set('extend', 'extend')
  commandByItemId.set('cmd-rotate', 'rotate')
  commandByItemId.set('cmd-scale', 'scale')
  commandByItemId.set('cmd-erase', 'erase')
  commandByItemId.set('cmd-pasteclip', 'pasteclip')
  commandByItemId.set('paste-clip', 'pasteclip')
  commandByItemId.set('paste-orig', 'pasteorig')
  commandByItemId.set('paste-block', 'pasteblock')
  commandByItemId.set('cmd-cutclip', 'cutclip')
  commandByItemId.set('cmd-copyclip', 'copyclip')
  commandByItemId.set('cmd-copybase', 'copybase')
  commandByItemId.set('cmd-offset', 'offset')
  commandByItemId.set('cmd-explode', 'explode')
  commandByItemId.set('cmd-join', 'join')
  commandByItemId.set('cmd-stretch', 'stretch')
  commandByItemId.set('cmd-fillet-chamfer', 'fillet')
  commandByItemId.set('cmd-fillet', 'fillet')
  commandByItemId.set('fillet', 'fillet')
  commandByItemId.set('cmd-chamfer', 'chamfer')
  commandByItemId.set('chamfer', 'chamfer')
  commandByItemId.set('cmd-layer', 'layer')
  commandByItemId.set('cmd-properties', 'properties')
  commandByItemId.set('cmd-group', 'group')
  commandByItemId.set('cmd-ungroup', 'ungroup')
  commandByItemId.set('cmd-groupedit', 'groupedit')
  commandByItemId.set('cmd-classicgroup', 'classicgroup')
  commandByItemId.set('cmd-qselect', 'qselect')
  commandByItemId.set('cmd-find', 'find')
  commandByItemId.set('cmd-countlist', 'countlist')
  commandByItemId.set('cmd-drawing-units', 'units')
  commandByItemId.set('cmd-xattach', 'xattach')
  commandByItemId.set('cmd-imageattach', 'imageattach')
  commandByItemId.set('cmd-attedit', 'attedit')
  commandByItemId.set('cmd-attdef', 'attdef')
  commandByItemId.set('cmd-bsearch', 'bsearch')
  commandByItemId.set('cmd-ai-bsearch', 'bsearch')
  commandByItemId.set('cmd-bdetect', 'bdetect')
  commandByItemId.set('cmd-ai-bdetect', 'bdetect')
  commandByItemId.set('cmd-tool-markup-panel', 'markuppanel')
  commandByItemId.set('cmd-tool-markup-text', 'markuptext')
  commandByItemId.set('cmd-tool-markup-cloud', 'markupcloud')
  commandByItemId.set('cmd-tool-markup-rect', 'markuprect')
  commandByItemId.set('cmd-tool-markup-circle', 'markupcircle')
  commandByItemId.set('cmd-tool-markup-arrow', 'markuparrow')
  commandByItemId.set('cmd-tool-markup-line', 'markupline')
  commandByItemId.set('cmd-tool-markup-callout', 'markupcallout')
  commandByItemId.set('cmd-tool-markup-stamp', 'markupstamp')
  commandByItemId.set('cmd-tool-markup-import', 'markupimport')
  commandByItemId.set('cmd-tool-markup-export', 'markupexport')
  commandByItemId.set('cmd-tool-markup-vis', 'markupvis')
  commandByItemId.set('cmd-tool-markup-clear', 'clearmarkups')
  commandByItemId.set('cmd-tool-measure-distance', 'measuredistance')
  commandByItemId.set('cmd-tool-measure-continuous', 'measurecontinuous')
  commandByItemId.set('cmd-tool-measure-angle', 'measureangle')
  commandByItemId.set('cmd-tool-measure-area', 'measurearea')
  commandByItemId.set('cmd-tool-measure-arc', 'measurearc')
  commandByItemId.set('cmd-tool-measure-point', 'measurepoint')
  commandByItemId.set('cmd-tool-measurement-panel', 'measurementpanel')
  commandByItemId.set('cmd-tool-measurement-vis', 'measurementvis')
  commandByItemId.set('cmd-tool-measurement-import', 'measurementimport')
  commandByItemId.set('cmd-tool-measurement-export', 'measurementexport')
  commandByItemId.set('cmd-tool-clear-measurements', 'clearmeasurements')
  // Layer actions
  commandByItemId.set('layer-action-off', 'layoff')
  commandByItemId.set('layer-action-isolate', 'layiso')
  commandByItemId.set('layer-action-freeze', 'layfrz')
  commandByItemId.set('layer-action-lock', 'laylck')
  commandByItemId.set('layer-action-all-on', 'layon')
  commandByItemId.set('layer-action-unisolate', 'layuniso')
  commandByItemId.set('layer-action-thaw', 'laythw')
  commandByItemId.set('layer-action-unlock', 'layulk')
  commandByItemId.set('layer-action-restore', 'layerp')
  commandByItemId.set('cmd-pan', 'pan')
  commandByItemId.set('cmd-zoom', 'zoom\\nall')
  commandByItemId.set('zoom-extents', 'zoom\\nall')
  commandByItemId.set('zoom-window', 'zoom\\nwindow')
  commandByItemId.set('zoom-previous', 'zoom\\nprevious')
  commandByItemId.set('zoom-saved', 'zoom\\nsaved')
  commandByItemId.set('zoom-smart', 'zoom\\nsmart')
  commandByItemId.set('cmd-newview', 'newview')
  commandByItemId.set('cmd-view', 'view')
  // cmd-ucsicon is a visibility toggle handled in handleRibbonItemClick.
  commandByItemId.set('cmd-ucs', 'ucs')
  commandByItemId.set('cmd-ucsman', 'ucsman')

  namedViewsRevision.value
  let namedViewNames: string[] = []
  try {
    namedViewNames = AcApNamedViewService.listViews(
      AcApDocManager.instance.curDocument.database
    ).map(item => item.name)
  } catch {
    namedViewNames = []
  }
  // Named-view restore is handled in handleRibbonItemClick (not scripted
  // `viewrestore\\n…`) so names with spaces stay intact.

  const tabs: RibbonTabModel[] = buildBaseTabs(
    openMode,
    markupVisible,
    measurementVisible,
    ucsIconVisible,
    toolbarVisible,
    commandLineVisible,
    shortCutToolbarVisible,
    statusBarVisible,
    layoutTabVisible,
    viewCubeCompassVisible,
    namedViewNames
  )
  const pluginRibbon = mlApplyPluginRibbon(tabs)
  for (const [id, action] of pluginRibbon.actions) {
    if (action.command && !action.invoke) {
      commandByItemId.set(id, action.command)
    }
  }
  return {
    tabs: pluginRibbon.tabs,
    commandByItemId,
    pluginActions: pluginRibbon.actions
  }
})

watch(
  () =>
    ribbonData.value.tabs
      .filter(tab => tab.visible !== false)
      .map(tab => tab.id),
  visibleTabIds => {
    if (visibleTabIds.length === 0) return
    // Allow contextual tabs (e.g. MTEXT/HATCH) as a valid active selection.
    // Resetting them to the first non-contextual tab fights showContextTab and
    // can recurse with ribbonData when builders mutate tab state (issue #790).
    if (visibleTabIds.includes(activeRibbonTabId.value)) return
    const fallbackTabId =
      ribbonData.value.tabs.find(
        tab => tab.visible !== false && !tab.contextual
      )?.id ?? visibleTabIds[0]
    activeRibbonTabId.value = fallbackTabId
  },
  { immediate: true }
)

const fileMenuItems = computed<FileMenuItemModel[]>(() => {
  locale.value
  pluginUiRevision.value
  dataSourceMenuItems.value
  isSingleLocalOpen.value
  const openItem: FileMenuItemModel = isSingleLocalOpen.value
    ? {
        id: 'Open',
        label: t('main.mainMenu.open')
      }
    : {
        id: 'Open',
        label: t('main.mainMenu.open'),
        children: dataSourceMenuItems.value.map(item => ({
          id: `ds:${item.id}`,
          label: item.label
        }))
      }
  const items: FileMenuItemModel[] = [
    {
      id: 'QNew',
      label: t('main.mainMenu.new')
    },
    openItem,
    {
      id: 'DrawingUnits',
      label: t('main.mainMenu.drawingUnits')
    }
  ]
  if (!AcApDocManager.instance.disableExport) {
    items.push({
      id: 'Export',
      label: t('main.mainMenu.exportMenu'),
      divided: true,
      children: mlApplyPluginMenu(
        [
          {
            id: 'Convert',
            label: t('main.mainMenu.export')
          },
          {
            id: 'PngOut',
            label: t('main.mainMenu.exportImage')
          }
        ],
        'file.export',
        'PngOut'
      )
    })
  }
  items.push({
    id: 'About',
    label: t('main.mainMenu.about'),
    divided: true
  })
  return items
})

const ribbonTexts = computed<RibbonLocaleTexts>(() => {
  locale.value
  return {
    fileMenuLabel: t('main.toolPalette.missingResources.file')
  }
})

const handleRibbonItemClick = (payload: {
  tabId: string
  groupId: string
  itemId: string
}) => {
  if (isRibbonDisabled.value) return
  if (handleHatchItem(payload.itemId)) return
  if (handleMTextItem(payload.itemId)) return
  const pluginAction = ribbonData.value.pluginActions.get(payload.itemId)
  if (pluginAction?.invoke) {
    void pluginAction.invoke()
    return
  }
  if (payload.itemId === 'cmd-group-select') {
    togglePickstyleGroupSelection()
    return
  }
  if (payload.itemId === 'cmd-ucsicon') {
    const db = AcApDocManager.instance.curDocument?.database
    const settings = AcApUcsService.getIconSettings(db)
    AcApUcsService.setIconSettings({ ...settings, on: !settings.on }, db)
    syncUcsIconVisibility()
    return
  }
  if (payload.itemId === 'cmd-toggle-toolbar') {
    const next = !features.isShowToolbar
    features.isShowToolbar = next
    AcApSettingManager.instance.isShowToolbar = next
    return
  }
  if (payload.itemId === 'cmd-toggle-command-line') {
    if (isSmallViewport.value) return
    const next = !features.isShowCommandLine
    features.isShowCommandLine = next
    acapSetCommandLineVisible(next)
    return
  }
  if (payload.itemId === 'cmd-toggle-shortcut-toolbar') {
    const next = !features.isShowShortCutToolbar
    features.isShowShortCutToolbar = next
    acapSetShortCutToolbarVisible(next)
    return
  }
  if (payload.itemId === 'cmd-toggle-viewcube-compass') {
    const next = !features.isShowViewCubeCompass
    features.isShowViewCubeCompass = next
    AcApSettingManager.instance.isShowViewCubeCompass = next
    return
  }
  if (payload.itemId === 'cmd-toggle-status-bar') {
    const db = AcApDocManager.instance.curDocument?.database
    if (!db) return
    const next = isStatusBarVisible.value ? 0 : 1
    AcDbSysVarManager.instance().setVar(AcDbSystemVariables.STATUSBAR, next, db)
    return
  }
  if (payload.itemId === 'cmd-toggle-layout-tabs') {
    const db = AcApDocManager.instance.curDocument?.database
    if (!db) return
    const next = isLayoutTabVisible.value ? 0 : 1
    AcDbSysVarManager.instance().setVar(AcDbSystemVariables.LAYOUTTAB, next, db)
    return
  }
  if (
    payload.groupId === 'home-layer' &&
    ribbonLayerOptions.value.some(item => item.value === payload.itemId)
  ) {
    handleRibbonLayerChange(payload.itemId)
    return
  }
  if (payload.itemId === 'layer-action-current') {
    handleRibbonSetCurrentLayer()
    return
  }
  if (payload.itemId.startsWith('named-view:')) {
    const viewName = payload.itemId.slice('named-view:'.length)
    if (!viewName || viewName === 'empty') return
    const docManager = AcApDocManager.instance
    const doc = docManager.curDocument
    const applyLayers = doc.openMode >= AcEdOpenMode.Write
    if (applyLayers) {
      doc.captureLayerPreviousState()
    }
    AcApNamedViewService.restoreView(
      doc.database,
      docManager.curView,
      viewName,
      applyLayers
    )
    return
  }
  const command = ribbonData.value.commandByItemId.get(payload.itemId)
  if (!command) return
  AcApDocManager.instance.sendStringToExecute(command)
}

const handleHeaderUndo = () => {
  if (isRibbonDisabled.value || !canUndo.value) return
  AcApDocManager.instance.sendStringToExecute('undo')
}

const handleHeaderRedo = () => {
  if (isRibbonDisabled.value || !canRedo.value) return
  AcApDocManager.instance.sendStringToExecute('redo')
}

const handleFileMenuSelect = async (command: unknown) => {
  if (isRibbonDisabled.value) return
  // Element Plus defaults unset dropdown `command` to `{}`; ignore non-strings.
  if (typeof command !== 'string') return
  if (
    AcApDocManager.instance.disableExport &&
    (command === 'Convert' || command === 'PngOut')
  ) {
    return
  }
  if (mlRunPluginMenuItem(command)) return
  if (command === 'Convert') {
    const cmd = new AcApConvertToDxfCmd()
    cmd.trigger(AcApDocManager.instance.context)
  } else if (command === 'PngOut') {
    AcApDocManager.instance.sendStringToExecute('pngout')
  } else if (command === 'QNew') {
    const cmd = new AcApQNewCmd()
    cmd.trigger(AcApDocManager.instance.context)
  } else if (command === 'Open') {
    const cmd = new AcApOpenCmd()
    cmd.trigger(AcApDocManager.instance.context)
  } else if (command.startsWith('ds:')) {
    const itemId = command.slice(3)
    const item = dataSourceMenuItems.value.find(i => i.id === itemId)
    if (item) {
      void acapRunDataSourceMenuAction(item)
    }
  } else if (command === 'DrawingUnits') {
    AcApDocManager.instance.sendStringToExecute('units')
  } else if (command === 'About') {
    AcApDocManager.instance.sendStringToExecute('about')
  }
}
</script>

<template>
  <div
    ref="ribbonContainerRef"
    :aria-disabled="isRibbonDisabled"
    class="ml-ribbon-toolbar-container"
  >
    <ml-ribbon
      v-model:active-tab="activeRibbonTabId"
      :disabled="isRibbonDisabled"
      :file-menu-items="fileMenuItems"
      :minimized="false"
      :show-file-menu="true"
      :show-open-backstage="false"
      :tabs="ribbonData.tabs"
      :texts="ribbonTexts"
      hide-key-tips-toggle
      hide-layout-switcher
      @file-menu-select="handleFileMenuSelect"
      @item-click="handleRibbonItemClick"
    >
      <template #tabs-after="{ disabled }">
        <div class="ml-ribbon-tabs-after">
          <el-tooltip
            :content="t('main.ribbon.tooltip.undo')"
            :hide-after="0"
            :show-after="1000"
          >
            <el-button
              class="ml-ribbon-tabs-after__button"
              :disabled="disabled || !canUndo"
              :icon="undoIcon"
              @click="handleHeaderUndo"
            />
          </el-tooltip>
          <el-tooltip
            :content="t('main.ribbon.tooltip.redo')"
            :hide-after="0"
            :show-after="1000"
          >
            <el-button
              class="ml-ribbon-tabs-after__button"
              :disabled="disabled || !canRedo"
              :icon="redoIcon"
              @click="handleHeaderRedo"
            />
          </el-tooltip>
        </div>
      </template>
      <template #tabs-extra="{ disabled }">
        <ml-ribbon-language-selector
          v-if="features.isShowLanguageSelector"
          :current-locale="props.currentLocale"
          :disabled="disabled"
        />
      </template>
    </ml-ribbon>
    <ml-ribbon-file-name :container-el="ribbonContainerRef" />
    <ml-character-map-dialog
      v-model="mtextCharacterMapVisible"
      :font-options="mtextCharacterMapFontOptions"
      :initial-font="mtextCharacterMapInitialFont"
      @insert="handleMTextCharacterMapInsert"
    />
  </div>
</template>

<style>
.ml-ribbon-toolbar-container {
  position: relative;
  width: 100%;
  box-sizing: border-box;
  z-index: 6;
}

.ml-ribbon-tabs-after {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}

.ml-ribbon-tabs-after__button {
  min-height: 24px;
  height: 24px;
  width: 24px;
  min-width: 24px;
  padding: 0;
}

.ml-ribbon-toolbar-container
  .ml-ribbon-item-host.is-large.type-button.is-label-wrap
  .ml-ribbon-item-host__label {
  white-space: pre-line;
}

.ml-svg-icon {
  display: inline-flex;
  line-height: 0;
}

.ml-svg-icon svg {
  width: 1em;
  height: 1em;
}
</style>
