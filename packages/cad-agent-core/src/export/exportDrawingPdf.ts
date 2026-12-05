import { acexPdfExportDatabase } from '@mlightcad/cad-pdf-core'
import type { CadScriptPdfExportOptions } from '@mlightcad/cad-script-core'
import {
  acapCaptureModelFitBox,
  AcApDocManager,
  AcApFontUtil,
  AcApSettingManager
} from '@mlightcad/cad-simple-viewer'
import type { AcPdfTextFontResolver } from '@mlightcad/pdf-renderer'

/**
 * Viewer-backed PDF export for `cad.file.savePdf`.
 *
 * Uses the live document database, viewer font mapping, and catalog-backed
 * embeddable fonts (same approach as `@mlightcad/cad-pdf-plugin`).
 * Frames the live view like the `cpdf` dialog (Display / Extents / Smart).
 */
export async function exportDrawingPdf(
  options: CadScriptPdfExportOptions = {}
): Promise<Uint8Array> {
  const docManager = AcApDocManager.instance
  const doc = docManager?.curDocument
  if (!doc?.database) {
    throw new Error('no_document')
  }
  const modelSpaceFit =
    options.modelSpaceFit === 'display' ||
    options.modelSpaceFit === 'extents' ||
    options.modelSpaceFit === 'smart'
      ? options.modelSpaceFit
      : 'smart'
  const displayBox = docManager.curView
    ? await acapCaptureModelFitBox(
        docManager.curView,
        doc.database,
        modelSpaceFit
      )
    : undefined
  return acexPdfExportDatabase(doc.database, {
    exportLayouts: options.exportLayouts,
    exportEmptyLayouts: options.exportEmptyLayouts,
    colorMode: options.colorMode,
    textMode: options.textMode,
    modelSpaceFit,
    displayBox,
    title: options.title || doc.fileName || doc.docTitle,
    fontMapping: AcApSettingManager.instance.fontMapping,
    textFontResolver: resolveViewerTextFont
  })
}

/**
 * Resolves embeddable TTF/OTF/WOFF programs from the viewer font catalog.
 * SHX and catalog misses return `undefined` so the PDF renderer paints vectors.
 */
const resolveViewerTextFont: AcPdfTextFontResolver = async fontName => {
  const info = findEmbeddableInfo(fontName)
  if (!info || info.type !== 'mesh' || !info.url) {
    return undefined
  }

  const cached = await AcApFontUtil.getCachedMeshFontProgram(fontName)
  if (cached && cached.byteLength > 0) {
    return cached
  }

  try {
    const res = await fetch(info.url)
    if (!res.ok) return undefined
    const buffer = await res.arrayBuffer()
    if (buffer.byteLength <= 0) return undefined
    const aliases = [fontName, ...(info.name ?? [])].filter(
      (n): n is string => typeof n === 'string' && n.length > 0
    )
    await AcApFontUtil.persistMeshFontProgram(buffer, info.file, aliases)
    return new Uint8Array(buffer)
  } catch {
    return undefined
  }
}

function findEmbeddableInfo(fontName: string) {
  const direct = AcApFontUtil.findFontInfoByName(fontName)
  if (direct) return direct
  const replacement = AcApFontUtil.getReplacementFontName(fontName)
  return replacement && replacement !== fontName
    ? AcApFontUtil.findFontInfoByName(replacement)
    : undefined
}
