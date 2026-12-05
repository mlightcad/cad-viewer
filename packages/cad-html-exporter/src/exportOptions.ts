import {
  type AcExHtmlBackground,
  type AcExHtmlExpiryDays,
  type AcExHtmlHostBridgeConfig,
  type AcExHtmlInitialViewMode,
  type AcExHtmlViewerMode
} from '@mlightcad/cad-html-core'

import type { AcExDwgParser } from './registerDwg.js'

/** Packaging mode for headless HTML export. */
export type AcExHtmlExportFormat = 'single' | 'multi'

/** Minimum allowed geometry chunk size in mebibytes for multi-file export. */
const ACEX_MIN_CHUNK_SIZE_MIB = 1

/** Maximum allowed geometry chunk size in mebibytes for multi-file export. */
const ACEX_MAX_CHUNK_SIZE_MIB = 64

const CHUNK_SIZE_MIB = 1024 * 1024

/** Default uncompressed chunk budget for multi-file packages (10 MiB). */
const ACEX_DEFAULT_MULTI_CHUNK_SIZE_MIB = 10

/**
 * Options shared by {@link exportDatabaseToHtml} and {@link exportFileToHtml}.
 */
export interface AcExHtmlExporterOptions {
  /**
   * Packaging mode. Defaults to `'single'`.
   * - `single` — one self-contained `.html`. Small drawings embed a monolithic
   *   ACEX snapshot; large drawings embed progressive ACEC chunks.
   * - `multi` — multi-file ACEX package. Written as one `.zip` unless
   *   {@link AcExHtmlExporterOptions.zipPackage} is `false`, in which case
   *   the package files are written into an output folder. When the drawing
   *   has a thumbnail, `preview.jpg` is included next to `viewer.html`.
   * Password and expiry apply only to `'single'`.
   * Chunk size, chunk compression, and {@link AcExHtmlExporterOptions.zipPackage}
   * apply only to `'multi'`.
   */
  exportFormat?: AcExHtmlExportFormat
  exportInvisibleLayers?: boolean
  exportLayouts?: boolean
  /**
   * When `true`, empty paper-space layouts are still written into the
   * snapshot. When `false` (default), paper tabs with no content other than
   * the default `*Paper_Space` viewport are skipped. Model space is always
   * kept when {@link AcExHtmlExporterOptions.exportLayouts} is `true`.
   */
  exportEmptyLayouts?: boolean
  /**
   * Canvas background written into the HTML.
   * `'black'` (default), `'white'`, or `'space'`.
   *
   * `'black'` and `'white'` apply to every layout. Foreground ink (ACI 7) is
   * drawn against that color, so a white background uses black ink. The active
   * layout does not choose the color: a paper-space drawing still exports on
   * black unless this is `'white'` or `'space'`.
   *
   * `'space'` matches AutoCAD: model space is black and paper space is white.
   * The offline viewer switches the canvas when the layout changes.
   */
  background?: AcExHtmlBackground
  initialView?: AcExHtmlInitialViewMode
  /**
   * Toolbar written into the HTML. Defaults to `'measure'`: distance, area,
   * and the other measure tools, plus review markup. `'view'` is pan, zoom,
   * and layers only — no object-snap index and no measure or markup tools.
   */
  viewerMode?: AcExHtmlViewerMode
  /**
   * Enable model-space 3D orbit and ViewCube navigation in the exported viewer.
   * Defaults to `false` (2D-only). Enabled viewers still open in 2D.
   */
  enable3DNavigation?: boolean
  /**
   * Enables the embedded host bridge for this exact parent origin. Omit for
   * standalone-only exports.
   */
  hostBridge?: AcExHtmlHostBridgeConfig
  /**
   * How long a single-file HTML remains valid. Defaults to `'never'`.
   * Ignored when {@link AcExHtmlExporterOptions.exportFormat} is `'multi'`.
   */
  expiryDays?: AcExHtmlExpiryDays
  /**
   * Absolute expiry timestamp (Unix ms) when {@link AcExHtmlExporterOptions.expiryDays}
   * is `'custom'`. Ignored for `'multi'`.
   */
  expiresAt?: number | null
  /**
   * Optional password for a single-file HTML. Ignored for `'multi'`.
   */
  password?: string
  /**
   * Max uncompressed bytes per geometry (ACEC) or OSNAP (ACEO) chunk for
   * multi-file packages. Clamped to 1–64 MiB. Defaults to 10 MiB.
   * Ignored when {@link AcExHtmlExporterOptions.exportFormat} is `'single'`.
   */
  maxChunkBytes?: number
  /**
   * When `true` (default), multi-file package chunks are gzip-compressed
   * with Node `zlib` (`.acex.gz` / `.osnap.gz`). When `false`, raw ACEC/ACEO
   * bytes are written and the outer zip deflates them.
   * Ignored when {@link AcExHtmlExporterOptions.exportFormat} is `'single'`.
   */
  compressChunks?: boolean
  /**
   * When `true` (default), a multi-file export is written as one `.zip`.
   * When `false`, the zip members (`viewer.html`, `drawing.acex.json`,
   * geometry and OSNAP chunks, and `preview.jpg` when the drawing has a
   * thumbnail) are written directly into the output folder passed to
   * {@link exportFileToHtml}. Ignored for `'single'`.
   * Independent of {@link AcExHtmlExporterOptions.compressChunks}, which
   * gzip-compresses chunk payloads either way.
   */
  zipPackage?: boolean
  /**
   * Drawing title stored in snapshot metadata / HTML `<title>`.
   * Defaults to the input file stem when exporting from a path.
   */
  title?: string
  /**
   * Local font library. Faces are read from disk instead of the CDN.
   * Accepts a folder of SHX/TTF/WOFF files, that folder when it contains
   * `fonts.json`, or a cad-data checkout (`…/cad-data`, faces in `fonts/`).
   * Catalog aliases (for example `宋体` → `simsun.woff`) are honored.
   * Takes precedence over {@link AcExHtmlExporterOptions.fontsUrl}.
   */
  fontsDir?: string
  /**
   * Override the remote font library base URL (`fonts.json` + face files).
   * Used when {@link AcExHtmlExporterOptions.fontsDir} is omitted. Defaults to
   * the public cad-data fonts folder on jsDelivr.
   */
  fontsUrl?: string
  /**
   * Override path/URL to `viewer-runtime.iife.js`. Defaults to the copy
   * shipped under this package's `runtime/` folder.
   */
  viewerRuntimePath?: string
  /** Logical viewport size used for line resolution / VPORT aspect. */
  width?: number
  height?: number
  /** Locale embedded in the snapshot (`en`, `zh`, …). Defaults to `en`. */
  locale?: string
  /**
   * DWG parser used by {@link exportFileToHtml}. Defaults to `'libredwg'`.
   * `'dwg'` needs a separately installed `@mlightcad/dwg-converter` (and a
   * license or active trial). Ignored for DXF inputs.
   */
  dwgParser?: AcExDwgParser
  /**
   * License key for `@mlightcad/dwg-converter` when
   * {@link AcExHtmlExporterOptions.dwgParser} is `'dwg'`.
   */
  dwgLicenseKey?: string
  /**
   * Whether entities on non-plottable ("no-plot") layers are drawn.
   *
   * Defaults to `false` so headless HTML matches `cad-editor` (Defpoints,
   * `不打印`, markup-only layers, etc. are omitted). Pass `true` to keep
   * those layers visible.
   */
  drawNoPlotLayers?: boolean
}

export interface AcExHtmlExportResult {
  /**
   * `'html'` for single-file, `'zip'` for a zipped multi-file package,
   * `'directory'` when {@link AcExHtmlExporterOptions.zipPackage} is `false`.
   */
  kind: 'html' | 'zip' | 'directory'
  /** UTF-8 HTML when {@link AcExHtmlExportResult.kind} is `'html'`. */
  html?: string
  /** Zip bytes when {@link AcExHtmlExportResult.kind} is `'zip'`. */
  zipBytes?: Uint8Array
  /**
   * Package members when {@link AcExHtmlExportResult.kind} is `'directory'`.
   * Paths are relative to the output folder (`viewer.html`, `preview.jpg`,
   * `chunks/…`).
   */
  files?: ReadonlyArray<{ path: string; bytes: Uint8Array }>
  /**
   * Suggested download filename (`.html` / `.zip`), or the drawing stem when
   * the package is written as a directory.
   */
  fileName: string
}

/**
 * Package-builder knobs for multi-file export.
 * Geometry batch pieces and OSNAP catalogs use the same byte budget as
 * {@link AcExHtmlExporterOptions.maxChunkBytes}.
 */
export function resolveAcExHtmlPackageBuildOptions(
  options: Pick<
    AcExHtmlExporterOptions,
    'maxChunkBytes' | 'compressChunks'
  > = {}
): {
  maxChunkBytes: number
  maxBatchBytes: number
  maxOsnapChunkBytes: number
  compressChunks: boolean
} {
  const maxChunkBytes = clampChunkBytes(options.maxChunkBytes)
  return {
    maxChunkBytes,
    maxBatchBytes: maxChunkBytes,
    maxOsnapChunkBytes: maxChunkBytes,
    compressChunks: options.compressChunks !== false
  }
}

function clampChunkBytes(bytes: number | undefined): number {
  if (bytes == null || !Number.isFinite(bytes)) {
    return ACEX_DEFAULT_MULTI_CHUNK_SIZE_MIB * CHUNK_SIZE_MIB
  }
  const miB = Math.max(
    ACEX_MIN_CHUNK_SIZE_MIB,
    Math.round(bytes / CHUNK_SIZE_MIB)
  )
  const clamped = Math.min(
    ACEX_MAX_CHUNK_SIZE_MIB,
    Math.max(ACEX_MIN_CHUNK_SIZE_MIB, Math.floor(miB))
  )
  return clamped * CHUNK_SIZE_MIB
}
