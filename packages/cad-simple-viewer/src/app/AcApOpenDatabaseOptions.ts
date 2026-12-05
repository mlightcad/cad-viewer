import {
  AcCmColor,
  AcDbOpenDatabaseOptions
} from '@mlightcad/data-model'

import { AcEdOpenMode } from '../editor/view/AcEdOpenMode.js'

/**
 * Controls how the view is framed immediately after a document opens.
 */
export enum AcApOpenViewMode {
  /** Poll converted geometry and frame the full drawing (`zoomToFitDrawing`). */
  Extents = 'extents',
  /**
   * Restore AutoCAD's saved view (layout limits or VPORT `*ACTIVE`).
   * When Write mode omits `openViewMode` (Auto), an off-screen model
   * `*ACTIVE` falls back to converted extents; an explicit `Saved` keeps it.
   */
  Saved = 'saved'
}

/**
 * Open-time system-variable overrides.
 *
 * Extends {@link AcDbOpenDatabaseOptions.sysVars} so colour sysvars such as
 * `PAPERBKCOLOR` / `MODELBKCOLOR` can take an {@link AcCmColor} (for example
 * from {@link layoutBackgroundColorFromRgb}), not only number/boolean/string.
 */
export type AcApOpenSysVars = Record<
  string,
  number | boolean | string | AcCmColor
>

/**
 * Options for opening a CAD database.
 *
 * This interface extends the base options from the data model but replaces
 * the `readOnly` property with a `mode` property that provides more granular
 * access control.
 *
 * Inherits {@link AcDbOpenDatabaseOptions.drawNoPlotLayers} and
 * {@link AcDbOpenDatabaseOptions.circleSides} from the data model.
 * {@link AcApDocManager} defaults `drawNoPlotLayers` to `false`
 * (web viewer semantics) when omitted. When `circleSides` is omitted,
 * the data model uses draft quality (50).
 *
 * Use {@link sysVars} to override session/database system variables at open
 * time (for example `paperbkcolor` for the paper-space canvas background, or
 * `lwdisplay: false` to hide lineweights).
 *
 * Fonts are not loaded during database open. They are fetched on demand by
 * `@mlightcad/mtext-renderer` (`FontManager.lazyFontLoading`) while text is
 * drawn. Legacy open options `fontLoader` and `failOnFontLoadError` are no
 * longer part of this API (removed in data-model); if still passed at runtime
 * they are stripped with a warning in {@link AcApDocManager}.
 *
 * @example
 * ```typescript
 * import { layoutBackgroundColorFromRgb } from '@mlightcad/cad-simple-viewer'
 *
 * const options: AcApOpenDatabaseOptions = {
 *   mode: AcEdOpenMode.Write,
 *   sysVars: {
 *     lwdisplay: false,
 *     paperbkcolor: layoutBackgroundColorFromRgb(0x000000)
 *   }
 * }
 * ```
 */
export interface AcApOpenDatabaseOptions extends Omit<
  AcDbOpenDatabaseOptions,
  'readOnly' | 'sysVars'
> {
  /**
   * The access mode for opening the database.
   * Higher value modes are compatible with lower value modes.
   * - Read (0): Read-only access
   * - Review (4): Review access, compatible with Read
   * - Write (8): Full read/write access, compatible with Review and Read
   */
  mode?: AcEdOpenMode
  /**
   * Whether opening a drawing is progressive.
   *
   * This flag controls both stages of progressive rendering. The deprecated
   * {@link waitForTextGeometry} option used to control only the second stage
   * and is ignored.
   *
   * - `false` (default): conversion still runs asynchronously, but the canvas
   *   is not redrawn until every entity is converted. The open-file overlay
   *   stays up until deferred text / INSERT glyph jobs finish
   *   ({@link AcTrView2d.isProcessingEntities}).
   * - `true`: entity conversion yields across event-loop turns so geometry
   *   paints as batches land and the camera can reframe. The canvas overlay
   *   blocks the UI until FETCH_FILE + CONVERSION finish, then hides so
   *   pan/zoom work while scene convert continues. The status bar tracks
   *   parse/conversion progress and clears at CONVERSION `END`.
   *
   * Export / CLI completeness is not controlled by this flag. Callers that
   * need fully drawable text (HTML/PDF/PNG, headless scripts) still wait via
   * {@link AcTrView2d.waitUntilIdle} /
   * {@link AcTrView2d.ensureEntitiesConvertedForExport}.
   */
  progressiveRendering?: boolean

  /**
   * @deprecated Ignored. Both stages of progressive rendering — mid-open
   * paints during entity convert, and whether the open overlay waits for
   * deferred text / INSERT glyph geometry — are controlled by
   * {@link progressiveRendering}.
   *
   * This option used to control only the text stage (`true` kept
   * "Rendering drawing ..." up until glyphs finished; `false` hid it when
   * entity convert finished) and was easy to confuse with
   * `progressiveRendering`. {@link AcApDocManager} strips it with a warning.
   */
  waitForTextGeometry?: boolean

  /**
   * How to frame each layout the user has not operated on yet:
   * the startup layout at open, and every other layout on its **first visit**.
   *
   * - {@link AcApOpenViewMode.Extents}: zoom to converted geometry.
   * - {@link AcApOpenViewMode.Saved}: restore AutoCAD's saved view (model
   *   VPORT `*ACTIVE`; paper uses layout limits only when they contain
   *   real viewports, otherwise the viewport box).
   *
   * When omitted, Read and Review modes use {@link AcApOpenViewMode.Extents};
   * Write mode uses the saved view, falling back to converted model extents
   * when the saved view is entirely outside them. Explicit Saved retains the
   * saved view, including off-screen views.
   */
  openViewMode?: AcApOpenViewMode

  /**
   * System variables to override when the database opens.
   *
   * Keys are system variable names (case-insensitive). Colour sysvars such as
   * `PAPERBKCOLOR` accept {@link AcCmColor}; see {@link AcApOpenSysVars}.
   */
  sysVars?: AcApOpenSysVars

  /**
   * When `true`, convert entities on off/frozen layers during open so offline
   * HTML/PDF export does not need a second convert pass for those entities.
   * Interactive viewing leaves this `false` (default) and converts them later
   * when a layer is turned on or {@link AcTrView2d.ensureEntitiesConvertedForExport}
   * runs.
   */
  convertInvisibleLayers?: boolean

  /**
   * When `true`, register and convert every paper-space layout during /
   * immediately after open so export does not wait for the user to visit each
   * tab. Default `false`.
   */
  convertAllLayouts?: boolean

  /**
   * When `true`, skip building the hierarchical spatial index while converting
   * entities. Headless HTML/JPEG export only needs scene batch geometry and
   * layout boxes; the spatial index is for interactive pick / smart extents.
   * Default `false`.
   */
  skipSpatialIndex?: boolean

  /**
   * When `false`, disable cooperative `setTimeout` yields during entity
   * convert and skip non-progressive mid-open WebGL paints. Headless
   * Chromium scripts do not need a responsive UI; yields and full-scene
   * paints inflate open wall time. Default `true` for interactive viewers
   * so "Rendering drawing ..." can still refresh the canvas (throttled).
   */
  cooperativeYield?: boolean
}
