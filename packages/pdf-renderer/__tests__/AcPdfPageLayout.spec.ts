import { AcGeBox2d } from '@mlightcad/data-model'

import {
  PDF_MAX_PAGE_SIZE,
  PDF_OVERFLOW_PAPER_LONG_MM
} from '../src/AcPdfUnits'
import {
  acPdfLayoutSheetIntersectsContent
} from '../src/pdf/AcPdfLayoutPlot'
import {
  computeFitToLayoutPaper,
  computeLayoutPlotPage,
  computePageLayout,
  mapDrawingToPage,
  pdfCoordinateDecimals,
  pdfRebaseOrigin,
  PDF_REBASE_THRESHOLD
} from '../src/pdf/AcPdfPageLayout'

function box(minX: number, minY: number, maxX: number, maxY: number) {
  const b = new AcGeBox2d()
  b.min.set(minX, minY)
  b.max.set(maxX, maxY)
  return b
}

function expectOnPage(
  layout: ReturnType<typeof computePageLayout>,
  x: number,
  y: number
) {
  const p = mapDrawingToPage(layout, x, y)
  expect(p.x).toBeGreaterThanOrEqual(0)
  expect(p.x).toBeLessThanOrEqual(layout.pageWidth)
  expect(p.y).toBeGreaterThanOrEqual(0)
  expect(p.y).toBeLessThanOrEqual(layout.pageHeight)
}

describe('computePageLayout', () => {
  it('keeps a small millimetre drawing near 1:1 mapping', () => {
    const layout = computePageLayout(box(0, 0, 100, 50), { insunits: 4 })
    expect(layout.pageWidth).toBeLessThan(400)
    expect(layout.pageHeight).toBeLessThan(250)
    expectOnPage(layout, 0, 0)
    expectOnPage(layout, 100, 50)
  })

  it('fits kilometre-scale extents under the A0 soft cap, keeping aspect', () => {
    // Typical metric mine plan: metres stored as drawing units, INSUNITS=metres.
    const layout = computePageLayout(box(400000, 3000000, 410000, 3008000), {
      insunits: 6
    })
    const softCap = PDF_OVERFLOW_PAPER_LONG_MM * (72 / 25.4)
    expect(layout.pageWidth).toBeLessThanOrEqual(softCap + 1e-6)
    expect(layout.pageHeight).toBeLessThanOrEqual(softCap + 1e-6)
    expect(layout.pageWidth).toBeLessThan(PDF_MAX_PAGE_SIZE)
    // Content is wider than tall → long edge is width, at the soft cap.
    expect(layout.pageWidth).toBeCloseTo(softCap, 4)
    expect(layout.pageWidth / layout.pageHeight).toBeCloseTo(10000 / 8000, 5)
    expectOnPage(layout, 400000, 3000000)
    expectOnPage(layout, 410000, 3008000)
    expectOnPage(layout, 405000, 3004000)
  })

  it('fits 问题四-style survey extents under the soft cap without letterboxing', () => {
    // Unitless INSUNITS treated as mm, ~14k×15.5k at ~3.5e6.
    const w = 373337 - 359281
    const h = 3542793 - 3527234
    const layout = computePageLayout(
      box(359281, 3527234, 373337, 3542793),
      { insunits: 0 }
    )
    const softCap = PDF_OVERFLOW_PAPER_LONG_MM * (72 / 25.4)
    expect(layout.pageHeight).toBeCloseTo(softCap, 4)
    expect(layout.pageWidth / layout.pageHeight).toBeCloseTo(w / h, 5)
    expectOnPage(layout, 359281, 3527234)
    expectOnPage(layout, 373337, 3542793)
  })

  it('fits a large millimetre drawing whose 2% padding would exceed the page', () => {
    const layout = computePageLayout(box(0, 0, 500000, 400000), {
      insunits: 4
    })
    const softCap = PDF_OVERFLOW_PAPER_LONG_MM * (72 / 25.4)
    expect(layout.pageWidth).toBeCloseTo(softCap, 4)
    expect(layout.pageHeight).toBeLessThanOrEqual(softCap + 1e-6)
    expect(layout.pageWidth / layout.pageHeight).toBeCloseTo(500000 / 400000, 5)
    expectOnPage(layout, 0, 0)
    expectOnPage(layout, 500000, 400000)
  })

  it('scales a large drawing down to a fixed paper size', () => {
    const layout = computePageLayout(box(0, 0, 10000, 8000), {
      insunits: 4,
      paper: { widthMm: 297, heightMm: 210 }
    })
    expect(layout.pageWidth).toBeCloseTo(297 * (72 / 25.4), 4)
    expect(layout.pageHeight).toBeCloseTo(210 * (72 / 25.4), 4)
    expectOnPage(layout, 0, 0)
    expectOnPage(layout, 10000, 8000)
  })

  it('uses AutoCAD Layout plot framing from paper size at 1:1', () => {
    const layout = computePageLayout(box(0, 0, 10, 10), {
      insunits: 6,
      layoutPlot: {
        widthMm: 841,
        heightMm: 594,
        paperUnits: 'mm',
        rotation: 0
      }
    })
    expect(layout.pageWidth).toBeCloseTo(841 * (72 / 25.4), 4)
    expect(layout.pageHeight).toBeCloseTo(594 * (72 / 25.4), 4)
    expect(layout.scale).toBeCloseTo(72 / 25.4, 6)
    expect(layout.offsetX).toBe(0)
    expect(layout.offsetY).toBe(0)
    const origin = mapDrawingToPage(layout, 0, 0)
    expect(origin).toEqual({ x: 0, y: 0 })
  })

  it('rotates 90° Layout plots onto portrait paper (A4 + landscape sheet)', () => {
    // anteen.dwg style: ISO A4 portrait page setup, plot rotation 90°,
    // landscape title block ~257×190 in layout units.
    const s = 72 / 25.4
    const layout = computePageLayout(box(0, 0, 1, 1), {
      insunits: 4,
      layoutPlot: {
        widthMm: 210,
        heightMm: 297,
        paperUnits: 'mm',
        rotation: 90,
        marginLeftMm: 7.5,
        marginBottomMm: 20
      }
    })
    expect(layout.pageWidth).toBeCloseTo(210 * s, 4)
    expect(layout.pageHeight).toBeCloseTo(297 * s, 4)
    expect(layout.rotation).toBe(90)
    // Layout (0,0) → printable lower-right after CCW 90 (reads as LL when
    // the portrait sheet is turned to landscape).
    const o = mapDrawingToPage(layout, 0, 0)
    expect(o.x).toBeCloseTo(210 * s - 7.5 * s, 4)
    expect(o.y).toBeCloseTo(20 * s, 4)
    // Long layout X runs up the tall paper edge.
    const farX = mapDrawingToPage(layout, 257, 0)
    expect(farX.y).toBeCloseTo(20 * s + 257 * s, 4)
    expect(farX.y).toBeLessThan(layout.pageHeight)
    // Layout +Y runs left across the short paper edge.
    const farY = mapDrawingToPage(layout, 0, 190)
    expect(farY.x).toBeCloseTo(210 * s - 7.5 * s - 190 * s, 4)
    expect(farY.x).toBeGreaterThan(0)
  })
})

describe('computeLayoutPlotPage', () => {
  it('maps inch paper units to 72 pt per drawing unit', () => {
    const layout = computeLayoutPlotPage({
      widthMm: 279.4,
      heightMm: 215.9,
      paperUnits: 'inch',
      rotation: 0
    })
    expect(layout.scale).toBe(72)
  })
})

describe('acPdfLayoutSheetIntersectsContent', () => {
  const a4Mm = {
    widthMm: 210,
    heightMm: 297,
    paperUnits: 'mm' as const,
    rotation: 0 as const
  }

  it('accepts title blocks drawn on the sheet', () => {
    expect(
      acPdfLayoutSheetIntersectsContent(a4Mm, box(10, 10, 200, 280))
    ).toBe(true)
  })

  it('rejects content drawn far from the sheet origin (蓝田记翼)', () => {
    expect(
      acPdfLayoutSheetIntersectsContent(
        a4Mm,
        box(3018, 5492, 7357, 7883)
      )
    ).toBe(false)
  })
})

describe('computeFitToLayoutPaper', () => {
  it('fits far paper-space content onto A4 with 90° plot rotation', () => {
    const content = box(3018, 5492, 7357, 7883)
    const layout = computeFitToLayoutPaper(content, {
      widthMm: 210,
      heightMm: 297,
      paperUnits: 'mm',
      rotation: 90,
      marginLeftMm: 7.5,
      marginBottomMm: 20,
      marginRightMm: 7.5,
      marginTopMm: 20
    })
    expect(layout.pageWidth).toBeCloseTo(210 * (72 / 25.4), 4)
    expect(layout.pageHeight).toBeCloseTo(297 * (72 / 25.4), 4)
    expect(layout.rotation).toBe(90)
    expectOnPage(layout, 3018, 5492)
    expectOnPage(layout, 7357, 7883)
    expectOnPage(layout, (3018 + 7357) / 2, (5492 + 7883) / 2)
  })
})

describe('pdfRebaseOrigin', () => {
  it('skips frames that float32 can still represent', () => {
    expect(pdfRebaseOrigin(box(0, 0, 100, 50))).toBeUndefined()
    expect(
      pdfRebaseOrigin(box(0, 0, PDF_REBASE_THRESHOLD - 1, 10))
    ).toBeUndefined()
  })

  it('uses the framing-box center once coordinates exceed the threshold', () => {
    const origin = pdfRebaseOrigin(box(50_000_000, 3_000_000, 50_000_010, 3_000_000.25))
    expect(origin).toEqual({ x: 50_000_005, y: 3_000_000.125 })
  })
})

describe('pdfCoordinateDecimals', () => {
  it('rounds to integers when one drawing unit is already under 0.01 pt', () => {
    expect(pdfCoordinateDecimals(0.005)).toBe(0)
    expect(pdfCoordinateDecimals(0.01)).toBe(0)
  })

  it('keeps extra digits only while they still move the page', () => {
    // 1 unit = 2.83 pt (millimetres). 0.001 unit is 0.0028 pt, under the budget.
    expect(pdfCoordinateDecimals(72 / 25.4)).toBe(3)
    expect(pdfCoordinateDecimals(1)).toBe(2)
  })

  it('caps the digit count on extreme upscales', () => {
    expect(pdfCoordinateDecimals(1e12)).toBe(8)
  })
})
