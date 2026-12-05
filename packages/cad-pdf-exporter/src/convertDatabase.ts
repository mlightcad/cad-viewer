import {
  acexPdfExportDatabase,
  acexPdfResolveExportOptions
} from '@mlightcad/cad-pdf-core'
import type { AcDbDatabase } from '@mlightcad/data-model'

import type { AcPdfExporterOptions } from './exportOptions.js'
import {
  createNodeTextFontResolver,
  preloadDrawingFonts,
  setupExportTextRendering
} from './nodeFontLoader.js'
import { withWorkingDatabase } from './withWorkingDatabase.js'

/**
 * Applies {@link AcPdfExporterOptions.drawNoPlotLayers} for the duration of
 * `fn`, then restores the previous policy.
 *
 * `AcDbDatabase` only sets the flag through `read()` options and exposes no
 * public setter; headless callers that already hold a database still need the
 * same no-plot default as {@link exportFileToPdf} / cad-editor.
 */
async function withDrawNoPlotLayers<T>(
  database: AcDbDatabase,
  drawNoPlotLayers: boolean,
  fn: () => Promise<T>
): Promise<T> {
  const host = database as unknown as { _drawNoPlotLayers: boolean }
  const previous = host._drawNoPlotLayers
  host._drawNoPlotLayers = drawNoPlotLayers
  try {
    return await fn()
  } finally {
    host._drawNoPlotLayers = previous
  }
}

/**
 * Converts an open database into PDF bytes without a browser or
 * `cad-simple-viewer`.
 *
 * Sets up main-thread text rendering with a Node font loader, preloads the
 * drawing's text-style fonts, then renders through `@mlightcad/cad-pdf-core`.
 *
 * @param database - Drawing to export
 * @param options - Export options
 * @returns PDF file bytes
 */
export async function convertDatabaseToPdf(
  database: AcDbDatabase,
  options: AcPdfExporterOptions = {}
): Promise<Uint8Array> {
  // Default false: match cad-editor open policy and AutoCAD plot (omit no-plot
  // layers). Callers can pass `drawNoPlotLayers: true` for editor-screen extras.
  const drawNoPlotLayers = options.drawNoPlotLayers === true
  return withWorkingDatabase(database, () =>
    withDrawNoPlotLayers(database, drawNoPlotLayers, async () => {
      const resolved = acexPdfResolveExportOptions({
        modelSpaceFit: options.modelSpaceFit,
        exportLayouts: options.exportLayouts,
        exportEmptyLayouts: options.exportEmptyLayouts,
        textMode: options.textMode,
        colorMode: options.colorMode
      })

      const tFonts = performance.now()
      const library = await setupExportTextRendering({
        fontsDir: options.fontsDir,
        fontsUrl: options.fontsUrl
      })
      await preloadDrawingFonts(database)
      const fontsMs = performance.now() - tFonts

      const tRender = performance.now()
      const bytes = await acexPdfExportDatabase(database, {
        ...resolved,
        // Headless has no live view: coerce Display → smart.
        modelSpaceFit:
          resolved.modelSpaceFit === 'display'
            ? 'smart'
            : resolved.modelSpaceFit,
        title: options.title,
        fontMapping: options.fontMapping,
        textFontResolver:
          resolved.textMode === 'text'
            ? createNodeTextFontResolver(library)
            : undefined
      })
      const renderMs = performance.now() - tRender

      console.info(
        `[cad-pdf-exporter] convert timings: fonts=${fontsMs.toFixed(0)}ms render=${renderMs.toFixed(0)}ms (textMode=${resolved.textMode}, colorMode=${resolved.colorMode})`
      )
      return bytes
    })
  )
}
