import {
  AcDbLayout,
  AcDbPlotPaperUnits,
  AcDbPlotRotation,
  AcDbPlotType
} from '@mlightcad/data-model'

import type { AcPdfLayoutPlotSpec } from './AcPdfPageLayout.js'

/**
 * Builds an AutoCAD Layout-plot framing spec from a layout page setup.
 *
 * Returns `undefined` when paper size is missing/invalid, or when plot type
 * is not Layout (Extents/Display/Window fall back to drawable framing).
 */
export function acPdfLayoutPlotFromLayout(
  layout: AcDbLayout | undefined | null
): AcPdfLayoutPlotSpec | undefined {
  if (!layout) {
    return undefined
  }
  // Constructor default is kLayout. Other plot types (Extents/Display/…)
  // fall back to drawable framing until those modes are implemented.
  if (layout.plotType !== AcDbPlotType.kLayout) {
    return undefined
  }
  const size = layout.plotPaperSize
  const widthMm = size?.x ?? 0
  const heightMm = size?.y ?? 0
  if (!(widthMm > 0) || !(heightMm > 0)) {
    return undefined
  }
  const paperUnits =
    layout.plotPaperUnits === AcDbPlotPaperUnits.kInches ? 'inch' : 'mm'
  const rotation = plotRotationDegrees(layout.plotRotation)
  const margins = layout.plotPaperMargins
  return {
    widthMm,
    heightMm,
    paperUnits,
    rotation,
    marginLeftMm: margins?.left ?? 0,
    marginBottomMm: margins?.bottom ?? 0,
    marginRightMm: margins?.right ?? 0,
    marginTopMm: margins?.top ?? 0
  }
}

/**
 * Paper-space rectangle for AutoCAD Plot Area = Layout, in drawing units.
 *
 * DXF paper size is always millimetres; when {@link AcPdfLayoutPlotSpec.paperUnits}
 * is `'inch'`, paper-space coordinates are inches so the sheet is converted.
 */
export function acPdfLayoutSheetBox(spec: AcPdfLayoutPlotSpec): {
  minX: number
  minY: number
  maxX: number
  maxY: number
} {
  const toDrawing = spec.paperUnits === 'inch' ? 1 / 25.4 : 1
  return {
    minX: 0,
    minY: 0,
    maxX: spec.widthMm * toDrawing,
    maxY: spec.heightMm * toDrawing
  }
}

/**
 * Returns true when paper-space content overlaps the Layout sheet rectangle.
 *
 * Title blocks drawn far from paper (0,0) — common after copy/paste or
 * non-origin layout setup — fail this test; callers should then fit content
 * onto the page-setup paper instead of emitting a blank Layout plot.
 */
export function acPdfLayoutSheetIntersectsContent(
  spec: AcPdfLayoutPlotSpec,
  content: { min: { x: number; y: number }; max: { x: number; y: number }; isEmpty(): boolean }
): boolean {
  if (content.isEmpty()) {
    return false
  }
  const sheet = acPdfLayoutSheetBox(spec)
  return !(
    content.max.x < sheet.minX ||
    content.min.x > sheet.maxX ||
    content.max.y < sheet.minY ||
    content.min.y > sheet.maxY
  )
}

function plotRotationDegrees(
  rotation: AcDbPlotRotation | undefined
): 0 | 90 | 180 | 270 {
  switch (rotation) {
    case AcDbPlotRotation.k90degrees:
      return 90
    case AcDbPlotRotation.k180degrees:
      return 180
    case AcDbPlotRotation.k270degrees:
      return 270
    default:
      return 0
  }
}

/**
 * Finds the layout whose block matches `blockTableRecordId`.
 */
export function acPdfFindLayoutForBlock(
  db: {
    objects?: {
      layout?: {
        newIterator?: () => Iterable<AcDbLayout>
      }
    }
  },
  blockTableRecordId: string
): AcDbLayout | undefined {
  const table = db.objects?.layout
  if (!table?.newIterator) {
    return undefined
  }
  for (const layout of table.newIterator()) {
    if (layout.blockTableRecordId === blockTableRecordId) {
      return layout
    }
  }
  return undefined
}
