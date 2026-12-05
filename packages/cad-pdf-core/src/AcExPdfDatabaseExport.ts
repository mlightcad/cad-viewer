import type { AcDbDatabase, AcGiFontMapping } from '@mlightcad/data-model'
import {
  type AcPdfExportOptions,
  type AcPdfGlyphProvider,
  type AcPdfTextFontResolver,
  exportDatabaseToPdf
} from '@mlightcad/pdf-renderer'

import {
  type AcExPdfExportOptions,
  acexPdfResolveExportOptions
} from './AcExPdfExportOptions.js'
import { acexPdfCreateGlyphProvider } from './AcExPdfGlyphProvider.js'

/** Axis-aligned WCS box used to frame a model-space page. */
export interface AcExPdfFitBox {
  min: { x: number; y: number }
  max: { x: number; y: number }
}

/**
 * Inputs for {@link acexPdfExportDatabase}: the user options plus the
 * host-provided services that differ between the browser and Node.
 */
export interface AcExPdfDatabaseExportOptions extends AcExPdfExportOptions {
  /** PDF document title. */
  title?: string
  /** Font name substitutions passed to the glyph engine. */
  fontMapping?: AcGiFontMapping
  /**
   * Host-provided WCS box for model-space framing. The browser plugin fills
   * this from the live view so PDF matches canvas Zoom Display / Extents /
   * Smart. Headless exporters omit it; `'display'` then falls back to smart
   * drawable clustering, while `'extents'` / `'smart'` use the PDF drawable
   * union / cluster.
   */
  displayBox?: AcExPdfFitBox
  /**
   * MTEXT/SHAPE glyph engine. Defaults to {@link acexPdfCreateGlyphProvider},
   * which requires an initialized `AcTrMTextRenderer`.
   */
  glyphProvider?: AcPdfGlyphProvider
  /**
   * Resolves embeddable font programs for {@link AcExPdfExportOptions.textMode}
   * `'text'`. Without it, every text paints as vector glyphs.
   */
  textFontResolver?: AcPdfTextFontResolver
}

/**
 * Builds the low-level `pdf-renderer` options for a drawing.
 *
 * Stroke widths follow the drawing `LWDISPLAY` flag: on uses object
 * lineweights, off emits true PDF hairlines. Linetype scales come from the
 * database.
 *
 * @param db - Drawing to export
 * @param options - User options and host services
 * @returns Options for `exportDatabaseToPdf`
 */
export function acexPdfBuildRendererOptions(
  db: AcDbDatabase,
  options: AcExPdfDatabaseExportOptions = {}
): AcPdfExportOptions {
  const resolved = acexPdfResolveExportOptions(options)
  const fit =
    resolved.modelSpaceFit === 'display'
      ? 'current'
      : resolved.modelSpaceFit === 'extents'
        ? 'extents'
        : 'smart'
  const pdfOptions: AcPdfExportOptions = {
    title: options.title,
    ltscale: db.ltscale,
    celtscale: db.celtscale,
    showLineWeight: !!db.lwdisplay,
    fontMapping: options.fontMapping,
    background: 'none',
    fit,
    layouts: resolved.exportLayouts ? 'all' : 'current',
    exportEmptyLayouts: resolved.exportEmptyLayouts,
    glyphProvider: options.glyphProvider ?? acexPdfCreateGlyphProvider(),
    textMode: resolved.textMode,
    colorMode: resolved.colorMode
  }
  if (resolved.textMode === 'text' && options.textFontResolver) {
    pdfOptions.textFontResolver = options.textFontResolver
  }

  if (options.displayBox) {
    // Host framing must use coordinates from the space being framed.
    // When exporting all layouts from paper space, the active view box is in
    // paper WCS — applying that box to the model-space page would be wrong.
    // Omit fitBox so the model page falls back to PDF drawable union/cluster;
    // paper pages already ignore model-space fitBox in exportAllLayouts.
    const inModelSpace =
      db.currentSpaceId === db.tables.blockTable.modelSpace.objectId
    if (inModelSpace || !resolved.exportLayouts) {
      pdfOptions.fitBox = options.displayBox
    }
  }
  return pdfOptions
}

/**
 * Renders a drawing database to vector PDF bytes.
 *
 * Shared by the browser plugin (`cpdf` / `-cpdf`) and the headless
 * `cad-pdf-exporter`. Model-space framing: `'smart'` (default) clusters
 * drawable geometry, `'extents'` uses a true union, `'display'` uses
 * {@link AcExPdfDatabaseExportOptions.displayBox}. Paper-space pages use the
 * layout page-setup paper size when present (AutoCAD Layout plot).
 *
 * @param db - Drawing to export
 * @param options - User options and host services
 * @returns PDF file bytes
 */
export async function acexPdfExportDatabase(
  db: AcDbDatabase,
  options: AcExPdfDatabaseExportOptions = {}
): Promise<Uint8Array> {
  return exportDatabaseToPdf(db, acexPdfBuildRendererOptions(db, options))
}
