import { AcGeBox2d, AcGeMatrix3d } from '@mlightcad/data-model'
import { PDFDocument, PDFImage } from 'pdf-lib'

import type { AcPdfEntity } from '../renderer/AcPdfEntity.js'
import type { AcPdfColorMode } from '../renderer/AcPdfStyle.js'
import { acPdfRevealFrozenLayersForOcg } from '../viewport/AcPdfLayerVisibility.js'
import type { AcPdfFormRegistry } from './AcPdfContentWriter.js'
import { AcPdfContentWriter } from './AcPdfContentWriter.js'
import type { AcPdfFontManager } from './AcPdfFontManager.js'
import { acPdfLayoutSheetIntersectsContent } from './AcPdfLayoutPlot.js'
import { AcPdfOcgManager } from './AcPdfOcgManager.js'
import {
  type AcPdfFrameMode,
  type AcPdfPageLayout,
  type AcPdfPageLayoutInput,
  computeFitToLayoutPaper,
  computeLayoutPlotPage,
  computePageLayout,
  layoutPlotDrawingToPageMatrix,
  PDF_MIN_STROKE_PT,
  pdfCoordinateDecimals,
  pdfRebaseOrigin
} from './AcPdfPageLayout.js'

export interface AcPdfWriteOptions extends AcPdfPageLayoutInput {
  background: 'none' | number
  title?: string
  fitBox?: {
    min: { x: number; y: number }
    max: { x: number; y: number }
  }
  embedTextActualText?: boolean
  /**
   * Emit `/Entity` marked-content markers. Defaults to false — see
   * {@link AcPdfExportOptions.embedEntityMarkedContent}.
   */
  embedEntityMarkedContent?: boolean
  /**
   * Shared OCG manager used when painting several pages into one document,
   * so identical CAD layers resolve to a single OCG instead of being merged
   * afterwards by parsing finished page bytes.
   */
  ocg?: AcPdfOcgManager
  /**
   * Globally frozen layer names. After page extents are computed from the
   * visibility-hidden tree, these entities are re-shown so their geometry can
   * be painted into OCGs that start OFF in Acrobat's Layers panel.
   */
  revealFrozenLayersForOcg?: ReadonlySet<string>
  /**
   * Shared embedded-image cache across pages of one document. Keyed by the
   * image byte buffer so transformed paint copies still resolve, and an
   * image used on several pages is decoded/embedded only once.
   */
  imageCache?: Map<Uint8Array, PDFImage>
  /**
   * Embedded-font registry for `text` draw ops (`textMode: 'text'`). Shared
   * across the pages of one document so fonts embed (subset) once and glyph
   * encoding happens once per op.
   */
  fonts?: AcPdfFontManager
  /**
   * Document-scoped Form XObject dedup registry shared across pages, so
   * identical glyph/geometry forms embed once per document instead of once
   * per page.
   */
  formRegistry?: AcPdfFormRegistry
  /** Colour treatment for every paint operator. Defaults to `'color'`. */
  colorMode?: AcPdfColorMode
  /**
   * How to union drawable boxes when {@link fitBox} and {@link layoutPlot}
   * are absent. Defaults to `'cluster'` (smart extents).
   */
  frameMode?: AcPdfFrameMode
}

/**
 * Serializes accumulated {@link AcPdfEntity} nodes into a PDF document.
 */
export class AcPdfDocumentWriter {
  /**
   * Creates a single-page document from `entities` and returns its bytes.
   * Multi-page exports use {@link writePage} against one shared document to
   * avoid serializing and re-parsing one PDF per layout.
   */
  static async write(
    entities: AcPdfEntity[],
    options: AcPdfWriteOptions
  ): Promise<Uint8Array> {
    const doc = await PDFDocument.create()
    doc.setProducer('MLightCAD pdf-renderer')
    doc.setCreator('MLightCAD')
    if (options.title) {
      doc.setTitle(options.title)
    }
    await AcPdfDocumentWriter.writePage(doc, entities, options)
    // Flush deferred font embeds and repair their font programs (see
    // AcPdfFontManager.finalize) before serialization.
    await options.fonts?.finalize()
    return doc.save({ useObjectStreams: true })
  }

  /**
   * Paints `entities` as a new page of `doc`.
   *
   * The page owns its content stream, but the OCG manager and embedded-image
   * cache can be shared with previously written pages to keep one layer per
   * CAD layer and a single image XObject per source image.
   */
  static async writePage(
    doc: PDFDocument,
    entities: AcPdfEntity[],
    options: AcPdfWriteOptions
  ): Promise<void> {
    // Layout plot and explicit fitBox own the frame; otherwise cluster
    // (smart) or true union based on frameMode. When Plot Area = Layout but
    // paper-space geometry sits far from the sheet origin, fit onto the
    // page-setup paper instead of emitting a blank page.
    const { bbox, layout, useLayoutCtm } = resolvePageFrame(entities, options)
    // Extents already exclude frozen geometry. Re-show it so OCG layers that
    // start OFF still contain paint operators Acrobat can toggle back on.
    if (options.revealFrozenLayersForOcg?.size) {
      acPdfRevealFrozenLayersForOcg(entities, options.revealFrozenLayersForOcg)
    }
    const page = doc.addPage([layout.pageWidth, layout.pageHeight])
    if (typeof options.background === 'number') {
      const c = options.background
      // Emitted through the writer (raw content stream) instead of
      // `page.drawRectangle` so the whole page content lives in one compact
      // stream and no operator objects are retained by pdf-lib.
      const background = new AcPdfContentWriter(page, doc, {
        imageCache: options.imageCache
      })
      background.push(
        `${(c >> 16) & 0xff} ${(c >> 8) & 0xff} ${c & 0xff} rg 0 0 ` +
          `${layout.pageWidth} ${layout.pageHeight} re f\n`
      )
      background.flushToPage(page)
    }

    const writer = new AcPdfContentWriter(page, doc, {
      minUserLineWidth:
        PDF_MIN_STROKE_PT / Math.max(Math.abs(layout.scale), 1e-12),
      imageCache: options.imageCache,
      fonts: options.fonts,
      formRegistry: options.formRegistry,
      colorMode: options.colorMode,
      // Drop float64 noise from path operands. The page CTM stays full
      // precision so framing does not drift.
      coordinateDecimals: pdfCoordinateDecimals(layout.scale)
    })
    const ocg = options.ocg ?? new AcPdfOcgManager(doc)
    for (const entity of entities) {
      const embeds: Promise<void>[] = []
      entity.forEachOp(op => {
        if (op.kind === 'image') {
          embeds.push(writer.embedImage(op))
        } else if (
          op.kind === 'text' &&
          op.hex === '' &&
          !(op.glyphHex && op.glyphHex.length > 0) &&
          options.fonts
        ) {
          // Encoding must happen before painting: paint bakes transformed
          // op copies, and those copies carry the encoded `hex`.
          embeds.push(options.fonts.embedOp(doc, op))
        }
      })
      await Promise.all(embeds)
    }

    writer.save()
    // Large survey coordinates lose precision once a viewer applies the page
    // CTM in float32. Subtract the framing-box center in double precision and
    // fold that origin into the CTM translation so both the path numbers and
    // the `cm` operands stay small — the same local-origin rebase three-renderer
    // applies before uploading vertex buffers. True Layout-plot pages keep
    // paper coordinates near the origin (empty bbox → no rebase).
    const origin = pdfRebaseOrigin(bbox)
    const drawingRebase = origin
      ? new AcGeMatrix3d().makeTranslation(-origin.x, -origin.y, 0)
      : undefined
    const drawingToPage = useLayoutCtm
      ? (() => {
          const m = layoutPlotDrawingToPageMatrix(layout, origin)
          return new AcGeMatrix3d().set(
            m.a,
            m.c,
            0,
            m.e,
            m.b,
            m.d,
            0,
            m.f,
            0,
            0,
            1,
            0,
            0,
            0,
            0,
            1
          )
        })()
      : new AcGeMatrix3d().set(
          layout.scale,
          0,
          0,
          layout.offsetX + (origin ? origin.x * layout.scale : 0),
          0,
          layout.scale,
          0,
          layout.offsetY + (origin ? origin.y * layout.scale : 0),
          0,
          0,
          1,
          0,
          0,
          0,
          0,
          1
        )
    writer.concatMatrix(drawingToPage)

    const indexed = entities.map((entity, index) => ({ entity, index }))
    indexed.sort((a, b) => {
      const order = a.entity.drawOrder - b.entity.drawOrder
      return order !== 0 ? order : a.index - b.index
    })
    for (const { entity } of indexed) {
      entity.paint({
        writer,
        ocg,
        embedActualText: options.embedTextActualText !== false,
        embedEntityMarkedContent: options.embedEntityMarkedContent === true,
        formReuse: false,
        localToDrawing: drawingRebase,
        drawingRebase
      })
    }
    writer.restore()
    // The raw content stream only reaches the page here: the string-based
    // writer accumulates chunks in memory, unlike the former pdf-lib operator
    // path that serialized automatically at save time.
    writer.flushToPage(page)
    ocg.attachToPage(page)
  }
}

/**
 * Chooses MediaBox / CTM framing for one page.
 *
 * True Layout plot (1:1 sheet) when content overlaps the page-setup rectangle;
 * otherwise fits paper-space drawables onto that sheet (still with plot
 * rotation) so title blocks drawn far from (0,0) are not lost.
 */
function resolvePageFrame(
  entities: AcPdfEntity[],
  options: AcPdfWriteOptions
): {
  bbox: AcGeBox2d
  layout: AcPdfPageLayout
  useLayoutCtm: boolean
} {
  if (options.layoutPlot) {
    const content = unionAllDrawableBoxes(entities)
    if (
      !content.isEmpty() &&
      !acPdfLayoutSheetIntersectsContent(options.layoutPlot, content)
    ) {
      return {
        bbox: content,
        layout: computeFitToLayoutPaper(content, options.layoutPlot),
        useLayoutCtm: true
      }
    }
    return {
      bbox: new AcGeBox2d(),
      layout: computeLayoutPlotPage(options.layoutPlot),
      useLayoutCtm: true
    }
  }
  const bbox = options.fitBox
    ? boxFromFit(options.fitBox)
    : options.frameMode === 'union'
      ? unionAllDrawableBoxes(entities)
      : unionDrawableBoxes(entities)
  return {
    bbox,
    layout: computePageLayout(bbox, options),
    useLayoutCtm: false
  }
}

function boxFromFit(fit: {
  min: { x: number; y: number }
  max: { x: number; y: number }
}): AcGeBox2d {
  const box = new AcGeBox2d()
  box.min.set(fit.min.x, fit.min.y)
  box.max.set(fit.max.x, fit.max.y)
  return box
}

/**
 * Absolute coordinate / span ceiling for PDF framing.
 *
 * Matches SVG / HTML zoom-to-fit. Values at or above this are corrupt
 * (bad transforms, RAY leftovers) and never contribute to the page box.
 */
const ABSURD_PDF_EXTENT = 1e10

/** Characteristic size so thin edges still vote and point boxes weigh nothing. */
function boxClusterWeight(box: AcGeBox2d): number {
  const w = Math.max(box.max.x - box.min.x, 0)
  const h = Math.max(box.max.y - box.min.y, 0)
  return Math.max(w * h, w, h)
}

function boxSpan(box: AcGeBox2d): number {
  return Math.max(box.max.x - box.min.x, box.max.y - box.min.y, 0)
}

function isAbsurdClusterBox(box: AcGeBox2d): boolean {
  if (boxSpan(box) >= ABSURD_PDF_EXTENT) {
    return true
  }
  return (
    Math.abs(box.min.x) >= ABSURD_PDF_EXTENT ||
    Math.abs(box.min.y) >= ABSURD_PDF_EXTENT ||
    Math.abs(box.max.x) >= ABSURD_PDF_EXTENT ||
    Math.abs(box.max.y) >= ABSURD_PDF_EXTENT
  )
}

/**
 * Caps per-box majority weight so one corrupt INSERT AABB (origin↔survey
 * double-transform, or a paper block whose children leaked model coords)
 * cannot outvote the real sheet / site cluster. Dense title-block leaves
 * are already excluded by collecting one box per parent subtree.
 */
function cappedClusterWeight(box: AcGeBox2d, medianSize: number): number {
  const raw = boxClusterWeight(box)
  const cap = Math.max(medianSize, 1e-9) * Math.max(medianSize, 1e-9) * 100
  return Math.min(raw, cap)
}

function splitDominantCluster(
  boxes: AcGeBox2d[],
  axis: 'x' | 'y',
  medianSize: number
): AcGeBox2d[] {
  if (boxes.length < 8) {
    return boxes
  }
  const keyed = boxes
    .map(box => ({
      value: axis === 'x' ? (box.min.x + box.max.x) / 2 : (box.min.y + box.max.y) / 2,
      box,
      weight: cappedClusterWeight(box, medianSize)
    }))
    .sort((a, b) => a.value - b.value)
  const span = keyed[keyed.length - 1].value - keyed[0].value
  if (!(span > 0)) {
    return boxes
  }
  let bestGap = 0
  let bestIndex = 0
  for (let i = 1; i < keyed.length; i++) {
    const gap = keyed[i].value - keyed[i - 1].value
    if (gap > bestGap) {
      bestGap = gap
      bestIndex = i
    }
  }
  if (bestGap < span * 0.2) {
    return boxes
  }
  const left = keyed.slice(0, bestIndex)
  const right = keyed.slice(bestIndex)
  // Size-weighted (capped) majority: dense title-block TEXT must not outvote
  // a sheet, and one huge corrupt INSERT must not outvote the sheet either.
  const leftWeight = left.reduce((sum, item) => sum + item.weight, 0)
  const rightWeight = right.reduce((sum, item) => sum + item.weight, 0)
  const majority = leftWeight >= rightWeight ? left : right
  // Require an outlier-scale gap relative to typical spacing inside the
  // majority side. Using the majority's full axis extent fails when that
  // side still contains a second far subcluster (origin leftover + INSERT
  // double-transform): majExtent becomes huge and peeling never starts.
  // Median nearest-neighbor gap stays small for real drawings and for
  // dense samples (gradient hatch rows), so nearby columns are kept.
  const majNnGaps: number[] = []
  for (let i = 1; i < majority.length; i++) {
    majNnGaps.push(majority[i].value - majority[i - 1].value)
  }
  majNnGaps.sort((a, b) => a - b)
  const typicalGap =
    majNnGaps.length > 0
      ? majNnGaps[Math.floor(majNnGaps.length / 2)] || medianSize
      : medianSize
  const outlierGap = Math.max(typicalGap * 10, medianSize * 20)
  if (bestGap < outlierGap) {
    return boxes
  }
  return majority.map(item => item.box)
}

/**
 * Collects one framing candidate per visible drawable subtree (INSERT parent
 * box, not every TEXT leaf). Empty point boxes are skipped.
 */
function collectDrawableCandidates(
  entities: AcPdfEntity[]
): AcGeBox2d[] {
  const candidates: AcGeBox2d[] = []
  const visit = (entity: AcPdfEntity) => {
    if (!entity.visible) {
      return
    }
    const box = entity.box
    if (
      !box.isEmpty() &&
      Number.isFinite(box.min.x) &&
      Number.isFinite(box.min.y) &&
      Number.isFinite(box.max.x) &&
      Number.isFinite(box.max.y)
    ) {
      // Point boxes (empty-string TEXT, etc.) add density without extent.
      if (boxClusterWeight(box) > 0) {
        // Parent already unions its children (INSERT / group). Use that one
        // candidate so leaf density cannot peel the sheet away from the frame.
        candidates.push(box)
      }
      return
    }
    // Async mtext groups keep an empty parent box until/unless refreshed;
    // still consider children so INSERT/arc-aligned labels frame correctly.
    for (let i = 0; i < entity.childCount; i++) {
      const child = entity.childAt(i)
      if (child) {
        visit(child)
      }
    }
  }
  for (const entity of entities) {
    visit(entity)
  }
  return candidates
}

/**
 * True geometric union of visible drawable AABBs (AutoCAD Extents), after
 * dropping absurd ~1e75 leftover boxes that are not real geometry.
 */
function unionAllDrawableBoxes(entities: AcPdfEntity[]): AcGeBox2d {
  const result = new AcGeBox2d()
  for (const box of collectDrawableCandidates(entities)) {
    if (!isAbsurdClusterBox(box)) {
      result.union(box)
    }
  }
  return result
}

/**
 * Unions the primary geometry cluster. Header EXTMIN/EXTMAX and a naive
 * union of every drawable are unreliable: origin leftovers plus INSERT
 * double-transforms sit tens of millions of units away and collapse the
 * real drawing to a speck.
 *
 * Cluster candidates are one box per drawable subtree with a known frame.
 * Recursing into every INSERT leaf overweights dense title-block tables
 * (hundreds of small TEXT boxes) so majority-gap peeling drops the sheet
 * frame and viewports, framing only the stamp strip. Empty TEXT insertion
 * points (zero-size boxes) are skipped for the same reason.
 *
 * The former paper-space “INSERT larger than 1.5× viewport” filter is gone:
 * legitimate title-block INSERTs often dwarf a default/detail viewport
 * (see issue #988). Absurd boxes and gap clustering still reject far
 * model-space leaks when enough candidates remain.
 */
function unionDrawableBoxes(entities: AcPdfEntity[]): AcGeBox2d {
  // Hard-reject absurd boxes first so one ~1e75 AABB cannot inflate medians.
  let boxes = collectDrawableCandidates(entities).filter(
    box => !isAbsurdClusterBox(box)
  )

  const fallback = new AcGeBox2d()
  for (const box of boxes) {
    fallback.union(box)
  }
  if (boxes.length < 8) {
    return fallback
  }
  const sizes = boxes.map(box => Math.max(boxSpan(box), 1e-9))
  sizes.sort((a, b) => a - b)
  const medianSize = sizes[Math.floor(sizes.length / 2)] || 1
  let previous = -1
  while (boxes.length !== previous) {
    previous = boxes.length
    boxes = splitDominantCluster(boxes, 'x', medianSize)
    boxes = splitDominantCluster(boxes, 'y', medianSize)
  }
  const clustered = new AcGeBox2d()
  for (const box of boxes) {
    clustered.union(box)
  }
  return clustered.isEmpty() ? fallback : clustered
}
