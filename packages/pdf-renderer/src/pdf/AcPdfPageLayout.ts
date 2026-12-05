import { AcGeBox2d } from '@mlightcad/data-model'

import {
  clampPageSize,
  drawingUnitsToPdfPoints,
  mmToPdfPoints,
  PDF_MAX_PAGE_SIZE,
  PDF_OVERFLOW_PAPER_LONG_MM,
  PDF_POINTS_PER_MM
} from '../AcPdfUnits.js'

export const A4_WIDTH_PT = 297 * PDF_POINTS_PER_MM
export const A4_HEIGHT_PT = 210 * PDF_POINTS_PER_MM

/** Padding as a fraction of each page edge (applied in PDF space). */
export const PDF_PAGE_PADDING_FRACTION = 0.02

/**
 * Absolute drawing-coordinate magnitude above which page content is rebased.
 *
 * PDF viewers (PDFium, Acrobat) evaluate content-stream numbers and the CTM
 * in float32. At this magnitude the ulp exceeds typical CAD feature sizes, so
 * strokes stair-step. Matches three-renderer's local-origin rebase threshold.
 */
export const PDF_REBASE_THRESHOLD = 1e6

/**
 * On-page error budget when rounding path coordinates, in PDF points.
 *
 * 0.01 pt is 1/7200 inch — below a device pixel at ordinary zoom, and still
 * sub-pixel at several thousand percent. Tighter rounding only adds digits
 * that Flate cannot share across endpoints.
 */
export const PDF_COORD_TOLERANCE_PT = 0.01

/**
 * Decimal places for drawing-space path coordinates at `scale`
 * (drawing units → PDF points).
 *
 * `String(number)` keeps binary float noise, often 10–12 fractional digits.
 * Viewers apply the page CTM in float32, so those tails never reach the
 * screen, and each unique tail defeats Flate. Rounding to the returned
 * number of places stays within {@link PDF_COORD_TOLERANCE_PT}. Zero means
 * round to the nearest drawing unit (the page scale is already ≤ the
 * tolerance). Capped at 8 so a huge upscale cannot reintroduce long tails;
 * the leftover error only shows up for sub-micron geometry stretched to
 * the page cap.
 */
export function pdfCoordinateDecimals(scale: number): number {
  const safe = Math.abs(scale)
  if (!(safe > 0) || !Number.isFinite(safe)) {
    return 4
  }
  const quantum = PDF_COORD_TOLERANCE_PT / safe
  if (quantum >= 1) {
    return 0
  }
  const places = Math.ceil(-Math.log10(quantum) - 1e-12)
  return Math.min(8, Math.max(0, places))
}

/**
 * Minimum stroke width in PDF points after the drawing→page CTM.
 *
 * CAD lineweights are millimetres in drawing space. On kilometre-scale
 * drawings the fitted CTM would otherwise collapse them (and 0-width
 * hairlines) below a device pixel.
 */
export const PDF_MIN_STROKE_PT = 0.35

/**
 * AutoCAD Layout plot framing: fixed MediaBox from page-setup paper size,
 * 1:1 in paper units, layout (0,0) at the printable origin (no fit/center).
 */
export interface AcPdfLayoutPlotSpec {
  /** Physical paper width in millimetres (DXF 44). */
  widthMm: number
  /** Physical paper height in millimetres (DXF 45). */
  heightMm: number
  /**
   * Drawing-unit → paper-unit scale basis.
   * - `'mm'`: 1 paper-space unit = 1 mm
   * - `'inch'`: 1 paper-space unit = 1 inch
   */
  paperUnits: 'mm' | 'inch'
  /**
   * Plot rotation (0/90/180/270). MediaBox stays the physical sheet; content
   * is rotated onto it (AutoCAD plot rotation).
   */
  rotation: 0 | 90 | 180 | 270
  /** Unprintable left margin in millimetres (DXF 40). */
  marginLeftMm?: number
  /** Unprintable bottom margin in millimetres (DXF 41). */
  marginBottomMm?: number
  /** Unprintable right margin in millimetres (DXF 42). */
  marginRightMm?: number
  /** Unprintable top margin in millimetres (DXF 43). */
  marginTopMm?: number
}

/**
 * How to derive the framing box when {@link AcPdfPageLayoutInput.fitBox} and
 * {@link AcPdfPageLayoutInput.layoutPlot} are absent.
 *
 * - `'cluster'` — outlier-aware drawable union (default; “smart”)
 * - `'union'` — true union of visible drawable AABBs (AutoCAD Extents)
 */
export type AcPdfFrameMode = 'cluster' | 'union'

export interface AcPdfPageLayoutInput {
  insunits: number
  paper?: 'extents' | { widthMm: number; heightMm: number }
  marginMm?: number
  /**
   * When set, sizes the page like AutoCAD Plot Area = Layout and ignores
   * drawable extents / fitBox for MediaBox and CTM scale.
   */
  layoutPlot?: AcPdfLayoutPlotSpec
  /** Framing when not using layoutPlot / fitBox. Defaults to `'cluster'`. */
  frameMode?: AcPdfFrameMode
}

export interface AcPdfPageLayout {
  pageWidth: number
  pageHeight: number
  /** Drawing units → PDF points. */
  scale: number
  offsetX: number
  offsetY: number
  /**
   * AutoCAD plot rotation applied in the page CTM. Only set for Layout plot
   * pages; extents/fit framing stays unrotated (rotation = 0).
   */
  rotation?: 0 | 90 | 180 | 270
}

/**
 * Framing-box center used as the page-local origin when coordinates are large.
 *
 * Content is written relative to this origin and the same offset is folded
 * into the page CTM, so viewers only see small user-space numbers. Returns
 * `undefined` when the frame is empty or already float32-safe.
 */
export function pdfRebaseOrigin(
  bbox: AcGeBox2d
): { x: number; y: number } | undefined {
  if (bbox.isEmpty()) {
    return undefined
  }
  const maxAbs = Math.max(
    Math.abs(bbox.min.x),
    Math.abs(bbox.max.x),
    Math.abs(bbox.min.y),
    Math.abs(bbox.max.y)
  )
  if (!(maxAbs >= PDF_REBASE_THRESHOLD) || !Number.isFinite(maxAbs)) {
    return undefined
  }
  const x = (bbox.min.x + bbox.max.x) / 2
  const y = (bbox.min.y + bbox.max.y) / 2
  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    return undefined
  }
  return { x, y }
}

/**
 * Maps a drawing-space point through the page CTM (including Layout plot
 * rotation when {@link AcPdfPageLayout.rotation} is set).
 */
export function mapDrawingToPage(
  layout: AcPdfPageLayout,
  x: number,
  y: number
): { x: number; y: number } {
  const s = layout.scale
  const rot = layout.rotation ?? 0
  if (rot === 90) {
    return {
      x: -y * s + layout.offsetX,
      y: x * s + layout.offsetY
    }
  }
  if (rot === 180) {
    return {
      x: -x * s + layout.offsetX,
      y: -y * s + layout.offsetY
    }
  }
  if (rot === 270) {
    return {
      x: y * s + layout.offsetX,
      y: -x * s + layout.offsetY
    }
  }
  return {
    x: x * s + layout.offsetX,
    y: y * s + layout.offsetY
  }
}

/**
 * Builds the drawing→page affine used by {@link AcPdfDocumentWriter} for a
 * Layout plot (scale + AutoCAD plot rotation + printable-origin translation).
 *
 * Matrix elements match {@link AcGeMatrix3d.set} / pdf-lib `cm` order:
 * `x' = a·x + c·y + e`, `y' = b·x + d·y + f`.
 *
 * When `origin` is set (page-local rebase), path coordinates are written
 * relative to that point; the translation is adjusted so the page placement
 * matches the unrebased CTM.
 */
export function layoutPlotDrawingToPageMatrix(
  layout: AcPdfPageLayout,
  origin?: { x: number; y: number }
): {
  a: number
  b: number
  c: number
  d: number
  e: number
  f: number
} {
  const s = layout.scale
  const rot = layout.rotation ?? 0
  let e = layout.offsetX
  let f = layout.offsetY
  if (origin) {
    if (rot === 90) {
      e -= origin.y * s
      f += origin.x * s
    } else if (rot === 180) {
      e -= origin.x * s
      f -= origin.y * s
    } else if (rot === 270) {
      e += origin.y * s
      f -= origin.x * s
    } else {
      e += origin.x * s
      f += origin.y * s
    }
  }
  if (rot === 90) {
    return { a: 0, b: s, c: -s, d: 0, e, f }
  }
  if (rot === 180) {
    return { a: -s, b: 0, c: 0, d: -s, e, f }
  }
  if (rot === 270) {
    return { a: 0, b: -s, c: s, d: 0, e, f }
  }
  return { a: s, b: 0, c: 0, d: s, e, f }
}

/**
 * Fits paper-space content onto the page-setup sheet with plot rotation.
 *
 * Used when Plot Area = Layout would miss geometry drawn far from paper
 * (0,0): keep the physical MediaBox and margins, but scale/center like
 * AutoCAD Extents onto that paper.
 */
export function computeFitToLayoutPaper(
  bbox: AcGeBox2d,
  spec: AcPdfLayoutPlotSpec
): AcPdfPageLayout {
  const pageWidth = clampPageSize(mmToPdfPoints(spec.widthMm))
  const pageHeight = clampPageSize(mmToPdfPoints(spec.heightMm))
  const rotation = spec.rotation ?? 0
  const marginL = Math.max(0, spec.marginLeftMm ?? 0) * PDF_POINTS_PER_MM
  const marginB = Math.max(0, spec.marginBottomMm ?? 0) * PDF_POINTS_PER_MM
  const marginR =
    Math.max(0, spec.marginRightMm ?? spec.marginLeftMm ?? 0) *
    PDF_POINTS_PER_MM
  const marginT =
    Math.max(0, spec.marginTopMm ?? spec.marginBottomMm ?? 0) *
    PDF_POINTS_PER_MM
  const printableW = Math.max(pageWidth - marginL - marginR, 1e-6)
  const printableH = Math.max(pageHeight - marginB - marginT, 1e-6)

  const bw = Math.max(bbox.max.x - bbox.min.x, 1e-6)
  const bh = Math.max(bbox.max.y - bbox.min.y, 1e-6)
  const rotatedW = rotation === 90 || rotation === 270 ? bh : bw
  const rotatedH = rotation === 90 || rotation === 270 ? bw : bh
  const pad = PDF_PAGE_PADDING_FRACTION
  const usableW = printableW * (1 - 2 * pad)
  const usableH = printableH * (1 - 2 * pad)
  const scale = Math.min(usableW / rotatedW, usableH / rotatedH)

  const cx = (bbox.min.x + bbox.max.x) / 2
  const cy = (bbox.min.y + bbox.max.y) / 2
  const pcx = marginL + printableW / 2
  const pcy = marginB + printableH / 2

  if (rotation === 90) {
    return {
      pageWidth,
      pageHeight,
      scale,
      offsetX: pcx + cy * scale,
      offsetY: pcy - cx * scale,
      rotation
    }
  }
  if (rotation === 180) {
    return {
      pageWidth,
      pageHeight,
      scale,
      offsetX: pcx + cx * scale,
      offsetY: pcy + cy * scale,
      rotation
    }
  }
  if (rotation === 270) {
    return {
      pageWidth,
      pageHeight,
      scale,
      offsetX: pcx - cy * scale,
      offsetY: pcy + cx * scale,
      rotation
    }
  }
  return {
    pageWidth,
    pageHeight,
    scale,
    offsetX: pcx - cx * scale,
    offsetY: pcy - cy * scale,
    rotation: 0
  }
}

/**
 * AutoCAD Layout plot: fixed paper MediaBox, 1:1 paper-unit scale, layout
 * (0,0) at the printable lower-left. Plot rotation is stored on the result so
 * the page CTM can rotate landscape sheets onto portrait paper (and vice
 * versa) the way AutoCAD does.
 */
export function computeLayoutPlotPage(
  spec: AcPdfLayoutPlotSpec
): AcPdfPageLayout {
  const pageWidth = clampPageSize(mmToPdfPoints(spec.widthMm))
  const pageHeight = clampPageSize(mmToPdfPoints(spec.heightMm))
  const scale = spec.paperUnits === 'inch' ? 72 : PDF_POINTS_PER_MM
  const left = Math.max(0, spec.marginLeftMm ?? 0) * scale
  const bottom = Math.max(0, spec.marginBottomMm ?? 0) * scale
  const rotation = spec.rotation ?? 0

  // Translation places layout (0,0) on the printable lower-left *after*
  // rotation, matching AutoCAD Layout plot with plot origin (0,0).
  let offsetX = left
  let offsetY = bottom
  if (rotation === 90) {
    offsetX = pageWidth - left
    offsetY = bottom
  } else if (rotation === 180) {
    offsetX = pageWidth - left
    offsetY = pageHeight - bottom
  } else if (rotation === 270) {
    offsetX = left
    offsetY = pageHeight - bottom
  }

  return {
    pageWidth,
    pageHeight,
    scale,
    offsetX,
    offsetY,
    rotation
  }
}

/**
 * Chooses MediaBox and a uniform scale so the drawing extents (plus padding)
 * lie inside the page.
 *
 * FitExtents uses INSUNITS 1:1 mapping while the page stays under a soft cap
 * (ISO A0 long edge, still below Adobe's 14400-point hard limit). Larger
 * drawings keep the content aspect and shrink uniformly — not letterboxed onto
 * a fixed A0 sheet — so the page matches canvas Zoom Extents instead of
 * opening as a ~200-inch PDF that looks blank at typical viewer zoom.
 *
 * When {@link AcPdfPageLayoutInput.layoutPlot} is set, uses
 * {@link computeLayoutPlotPage} instead (AutoCAD Layout plot).
 */
export function computePageLayout(
  bbox: AcGeBox2d,
  options: AcPdfPageLayoutInput
): AcPdfPageLayout {
  if (options.layoutPlot) {
    return computeLayoutPlotPage(options.layoutPlot)
  }

  const naturalScale = drawingUnitsToPdfPoints(options.insunits)
  const marginPt = mmToPdfPoints(options.marginMm ?? 0)

  if (bbox.isEmpty()) {
    return {
      pageWidth: A4_WIDTH_PT,
      pageHeight: A4_HEIGHT_PT,
      scale: naturalScale,
      offsetX: marginPt,
      offsetY: marginPt
    }
  }

  const width = Math.max(bbox.max.x - bbox.min.x, 1e-6)
  const height = Math.max(bbox.max.y - bbox.min.y, 1e-6)

  if (options.paper && options.paper !== 'extents') {
    const pageWidth = clampPageSize(mmToPdfPoints(options.paper.widthMm))
    const pageHeight = clampPageSize(mmToPdfPoints(options.paper.heightMm))
    return fitToPage(
      bbox,
      width,
      height,
      pageWidth,
      pageHeight,
      marginPt,
      naturalScale,
      false
    )
  }

  const innerFrac = 1 - 2 * PDF_PAGE_PADDING_FRACTION
  const naturalWidth = (width * naturalScale) / innerFrac + marginPt * 2
  const naturalHeight = (height * naturalScale) / innerFrac + marginPt * 2
  // Prefer a viewer-friendly max (A0 long edge) over Adobe's 200-inch hard
  // cap. Keep the content aspect so the sheet has only the usual 2% pad —
  // fitting onto a fixed A0 portrait/landscape sheet would letterbox survey
  // drawings and look like the "large blank" users report vs canvas Extents.
  const softCap = Math.min(
    PDF_MAX_PAGE_SIZE,
    mmToPdfPoints(PDF_OVERFLOW_PAPER_LONG_MM)
  )
  const overflow = Math.max(
    naturalWidth / softCap,
    naturalHeight / softCap,
    1
  )
  return fitToPage(
    bbox,
    width,
    height,
    clampPageSize(naturalWidth / overflow),
    clampPageSize(naturalHeight / overflow),
    marginPt,
    naturalScale,
    true
  )
}
function fitToPage(
  bbox: AcGeBox2d,
  width: number,
  height: number,
  pageWidth: number,
  pageHeight: number,
  marginPt: number,
  naturalScale: number,
  allowUpscale: boolean
): AcPdfPageLayout {
  const padX = Math.max(
    marginPt,
    (pageWidth - marginPt * 2) * PDF_PAGE_PADDING_FRACTION
  )
  const padY = Math.max(
    marginPt,
    (pageHeight - marginPt * 2) * PDF_PAGE_PADDING_FRACTION
  )
  const usableW = Math.max(pageWidth - padX * 2, 1e-6)
  const usableH = Math.max(pageHeight - padY * 2, 1e-6)
  let usedScale = Math.min(usableW / width, usableH / height)
  if (!allowUpscale) {
    usedScale = Math.min(usedScale, naturalScale)
  }

  const drawnW = width * usedScale
  const drawnH = height * usedScale
  return {
    pageWidth,
    pageHeight,
    scale: usedScale,
    offsetX: (pageWidth - drawnW) / 2 - bbox.min.x * usedScale,
    offsetY: (pageHeight - drawnH) / 2 - bbox.min.y * usedScale
  }
}
