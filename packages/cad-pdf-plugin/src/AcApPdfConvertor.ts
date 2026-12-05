import { acexPdfExportDatabase } from '@mlightcad/cad-pdf-core'
import {
  acapCaptureModelFitBox,
  type AcApContext,
  AcApDocManager,
  AcApI18n,
  AcApSettingManager,
  resolveExportDownloadName
} from '@mlightcad/cad-simple-viewer'

import {
  type AcApPdfExportOptions,
  resolveAcApPdfExportOptions
} from './AcApPdfExportOptions.js'
import { resolveViewerTextFont } from './AcApPdfFontResolver.js'

/**
 * Converts the current CAD drawing to a vector PDF and downloads it.
 *
 * Rendering is delegated to `@mlightcad/cad-pdf-core` (shared with the
 * headless `cad-pdf-exporter`); this class only supplies viewer services —
 * the live view box for `'display'` / scene Extents / Smart framing (so PDF
 * matches the zoom toolbar), the viewer font mapping and catalog-backed font
 * embedding — and triggers the browser download.
 *
 * When {@link AcApPdfExportOptions.exportLayouts} is true, every layout becomes
 * one PDF page. {@link AcApPdfExportOptions.colorMode} `'monochrome'` exports
 * black content on white paper. A busy indicator is shown for the duration.
 */
export class AcApPdfConvertor {
  /**
   * Renders the current drawing to PDF and triggers a browser download.
   *
   * @param context - Active document context
   * @param options - Export framing, layout, text and colour options
   */
  async convert(context: AcApContext, options: AcApPdfExportOptions = {}) {
    const resolved = resolveAcApPdfExportOptions(options)

    await AcApDocManager.instance.withBusyIndicator(async () => {
      const db = context.doc.database
      const displayBox = await acapCaptureModelFitBox(
        context.view,
        db,
        resolved.modelSpaceFit
      )
      const bytes = await acexPdfExportDatabase(db, {
        ...resolved,
        title: context.doc.fileName || context.doc.docTitle,
        fontMapping: AcApSettingManager.instance.fontMapping,
        displayBox,
        textFontResolver: resolveViewerTextFont
      })
      const downloadName = resolveExportDownloadName(
        context.doc.fileName || context.doc.docTitle,
        'pdf'
      )
      this.downloadBytes(bytes, downloadName)
    }, AcApI18n.t('main.message.exportingPdf'))
  }

  private downloadBytes(bytes: Uint8Array, downloadName: string) {
    const blob = new Blob([bytes as BlobPart], { type: 'application/pdf' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = downloadName || 'drawing.pdf'
    link.rel = 'noopener'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
  }
}
