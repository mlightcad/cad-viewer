import { PDFDocument, PDFRawStream } from 'pdf-lib'
import pako from 'pako'

import { AcPdfDocumentWriter } from '../src/pdf/AcPdfDocumentWriter'
import {
  computePageLayout,
  mapDrawingToPage,
  pdfCoordinateDecimals
} from '../src/pdf/AcPdfPageLayout'
import { AcPdfEntity } from '../src/renderer/AcPdfEntity'

function entityWithBox(
  minX: number,
  minY: number,
  maxX: number,
  maxY: number
) {
  const entity = new AcPdfEntity()
  entity.box.min.set(minX, minY)
  entity.box.max.set(maxX, maxY)
  entity.addOp({
    kind: 'stroke',
    points: [
      { x: minX, y: minY },
      { x: maxX, y: maxY }
    ],
    style: { rgb: { r: 0, g: 0, b: 0 }, opacity: 1, lineWidth: 0 }
  })
  return entity
}

async function pageSize(bytes: Uint8Array) {
  const doc = await PDFDocument.load(bytes)
  return doc.getPages()[0].getSize()
}

describe('AcPdfDocumentWriter extents', () => {
  it('drops origin/double-transform outliers so survey-grid geometry fills the page', async () => {
    const cluster: ReturnType<typeof entityWithBox>[] = []
    for (let i = 0; i < 20; i++) {
      cluster.push(
        entityWithBox(37500000 + i, 3460000, 37502000 + i, 3468000)
      )
    }
    cluster.push(entityWithBox(0, 0, 1, 1))
    cluster.push(entityWithBox(75000000, 6900000, 75002000, 6908000))
    for (let i = 0; i < 15; i++) {
      cluster.push(
        entityWithBox(75000000 + i, 6900000, 75002000 + i, 6908000)
      )
    }

    const bytes = await AcPdfDocumentWriter.write(cluster, {
      insunits: 6,
      background: 'none'
    })
    const size = await pageSize(bytes)
    expect(size.width / size.height).toBeLessThan(8)
    expect(size.height).toBeGreaterThan(2000)
  })

  it('frames a title-block INSERT much larger than a small viewport (#988)', async () => {
    // A1 title-block INSERT with AutoCAD's default-sized floating viewport.
    // The old 1.5× viewport INSERT filter dropped the frame and cropped the
    // page to the viewport.
    const frame = entityWithBox(0, 0, 841, 594)
    frame.entityType = 'INSERT'
    const viewport = entityWithBox(100, 100, 108.4, 106.4)
    viewport.entityType = 'VIEWPORT_CONTENT'
    const bytes = await AcPdfDocumentWriter.write([viewport, frame], {
      insunits: 4,
      background: 'none'
    })
    const size = await pageSize(bytes)
    // Sheet ≈ 841×594 mm → ~2384×1684 pt with 2% pad; must not collapse to
    // the ~8×6 viewport (~25×20 pt).
    expect(size.width).toBeGreaterThan(2000)
    expect(size.height).toBeGreaterThan(1400)
    expect(size.width / size.height).toBeLessThan(2)
  })

  it('frames paper via layout plot paper size (AutoCAD Layout)', async () => {
    const viewport = entityWithBox(100, 100, 108.4, 106.4)
    viewport.entityType = 'VIEWPORT_CONTENT'
    const bytes = await AcPdfDocumentWriter.write([viewport], {
      insunits: 4,
      background: 'none',
      layoutPlot: {
        widthMm: 841,
        heightMm: 594,
        paperUnits: 'mm',
        rotation: 0
      }
    })
    const size = await pageSize(bytes)
    expect(size.width).toBeCloseTo(841 * (72 / 25.4), 1)
    expect(size.height).toBeCloseTo(594 * (72 / 25.4), 1)
  })

  it('drops absurd INSERT extents so the sheet can still frame', async () => {
    // Without the old 1.5× viewport INSERT filter, absurd leftover boxes must
    // still be rejected by isAbsurdClusterBox before clustering.
    const frame = entityWithBox(1104.77, -367.52, 2293.77, 473.48)
    frame.entityType = 'INSERT'
    const viewport = entityWithBox(1200, -300, 2050, 430)
    viewport.entityType = 'VIEWPORT_CONTENT'
    const absurd = entityWithBox(0, 0, 1e75, 1e63)
    absurd.entityType = 'INSERT'
    const bytes = await AcPdfDocumentWriter.write(
      [absurd, viewport, frame],
      { insunits: 4, background: 'none' }
    )
    const size = await pageSize(bytes)
    expect(size.width).toBeGreaterThan(2500)
    expect(size.height).toBeGreaterThan(2000)
    expect(size.width).toBeLessThan(5000)
    expect(size.height).toBeLessThan(4000)
  })

  it('keeps a full-sheet IMAGE larger than the viewport when framing paper', async () => {
    const viewport = entityWithBox(1200, -300, 2050, 430)
    viewport.entityType = 'VIEWPORT_CONTENT'
    const sheetImage = entityWithBox(1100, -400, 2400, 500)
    sheetImage.entityType = 'IMAGE'
    const bytes = await AcPdfDocumentWriter.write([viewport, sheetImage], {
      insunits: 4,
      background: 'none'
    })
    const size = await pageSize(bytes)
    expect(size.width).toBeGreaterThan(2500)
    expect(size.height).toBeGreaterThan(2000)
    expect(size.width / size.height).toBeLessThan(2)
  })

  it('drops absurd 1e75 extents so survey geometry can still frame the page', async () => {
    const survey: ReturnType<typeof entityWithBox>[] = []
    for (let i = 0; i < 20; i++) {
      survey.push(
        entityWithBox(37500000 + i, 3460000, 37502000 + i, 3468000)
      )
    }
    survey.push(entityWithBox(0, 0, 1.5110753822651489e75, 5.8139644398197745e63))
    const bytes = await AcPdfDocumentWriter.write(survey, {
      insunits: 6,
      background: 'none'
    })
    const size = await pageSize(bytes)
    expect(size.width / size.height).toBeLessThan(8)
    expect(size.height).toBeGreaterThan(2000)
  })

  it('frames a title-block INSERT by its sheet box, not its dense stamp leaves', async () => {
    // Paper-space sheet: A0 frame INSERT (parent box = full sheet) whose
    // children are mostly stamp/table TEXT in the bottom-right corner, plus
    // a viewport clip sibling. Leaf-majority clustering used to peel the
    // frame and frame only the ~400×30 stamp strip.
    const frame = new AcPdfEntity()
    frame.box.min.set(1104.77, -367.52)
    frame.box.max.set(2293.77, 473.48)
    frame.entityType = 'INSERT'
    frame.addOp({
      kind: 'stroke',
      points: [
        { x: 1104.77, y: -367.52 },
        { x: 2293.77, y: 473.48 }
      ],
      style: { rgb: { r: 0, g: 0, b: 0 }, opacity: 1, lineWidth: 0 }
    })
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 20; col++) {
        const x0 = 1890 + col * 18
        const y0 = -350 + row * 5
        const leaf = entityWithBox(x0, y0, x0 + 16, y0 + 4)
        frame.addChild(leaf)
      }
    }

    const viewport = entityWithBox(1200, -300, 2050, 430)
    const bytes = await AcPdfDocumentWriter.write([viewport, frame], {
      insunits: 4,
      background: 'none'
    })
    const size = await pageSize(bytes)
    // Full A0-ish extents (~1189×841 mm) at mm→pt with 2% padding → both
    // sides well above the collapsed stamp strip (~1124×85 pt).
    expect(size.width).toBeGreaterThan(2500)
    expect(size.height).toBeGreaterThan(2000)
    expect(size.width / size.height).toBeLessThan(2)
  })

  it('ignores zero-size paper TEXT points that would otherwise outvote the sheet', async () => {
    // Mirrors 问题二 layout roots: A0 frame + viewport + many empty TEXT
    // insertion points near the stamp. Count-majority clustering framed only
    // those points (~1×60 drawing units).
    const frame = entityWithBox(1104.77, -367.52, 2293.77, 473.48)
    const viewport = entityWithBox(1131.66, -274.44, 1985.82, 461.41)
    const roots = [viewport, frame]
    for (let i = 0; i < 12; i++) {
      const x = 2030.6 + i * 0.05
      const y = -265 + i * 5
      roots.push(entityWithBox(x, y, x, y))
    }
    const bytes = await AcPdfDocumentWriter.write(roots, {
      insunits: 4,
      background: 'none'
    })
    const size = await pageSize(bytes)
    expect(size.width).toBeGreaterThan(2500)
    expect(size.height).toBeGreaterThan(2000)
  })

  it('fits layout content drawn far from paper origin onto the sheet', async () => {
    // 蓝田记翼-style: A4 Layout plot, title block around (3000,5500).
    const frame = entityWithBox(3018, 5492, 7357, 7883)
    const detail = entityWithBox(4000, 6000, 5000, 7000)
    const bytes = await AcPdfDocumentWriter.write([frame, detail], {
      insunits: 4,
      background: 'none',
      layoutPlot: {
        widthMm: 210,
        heightMm: 297,
        paperUnits: 'mm',
        rotation: 90,
        marginLeftMm: 7.5,
        marginBottomMm: 20,
        marginRightMm: 7.5,
        marginTopMm: 20
      }
    })
    const size = await pageSize(bytes)
    expect(size.width).toBeCloseTo(210 * (72 / 25.4), 1)
    expect(size.height).toBeCloseTo(297 * (72 / 25.4), 1)
    const text = await contentText(bytes)
    // Must paint geometry (not an empty page from 1:1 Layout at origin).
    expect(text).toMatch(/ m/)
    expect(text).toMatch(/ l/)
  })

  it('frames using an explicit fitBox even when drawable union is huge', async () => {
    const entities = [
      entityWithBox(0, 0, 1, 1),
      entityWithBox(37500000, 3460000, 37501000, 3468000),
      entityWithBox(75000000, 0, 75000001, 1)
    ]
    const bytes = await AcPdfDocumentWriter.write(entities, {
      insunits: 6,
      background: 'none',
      fitBox: {
        min: { x: 37500000, y: 3460000 },
        max: { x: 37501000, y: 3468000 }
      }
    })
    const size = await pageSize(bytes)
    expect(size.height).toBeGreaterThan(2000)
    expect(size.width / size.height).toBeLessThan(4)
  })

  it('keeps small drawings in absolute coordinates', async () => {
    const bytes = await AcPdfDocumentWriter.write(
      [entityWithBox(10, 20, 110, 70)],
      { insunits: 4, background: 'none' }
    )
    const text = await contentText(bytes)
    expect(text).toContain('10 20 m')
    expect(text).toContain('110 70 l')
  })

  it('rebases survey coordinates so a sub-unit delta survives in the content stream', async () => {
    const x0 = 50_000_000
    const y0 = 3_000_000
    const entity = entityWithBox(x0, y0, x0 + 10, y0 + 0.25)
    const bytes = await AcPdfDocumentWriter.write([entity], {
      insunits: 4,
      background: 'none'
    })
    const text = await contentText(bytes)

    // World magnitudes must not appear as path operands. float32 ulp at 5e7
    // is 4, so the 0.25 rise would otherwise quantize into a large step.
    expect(text).not.toMatch(/50000000/)
    expect(text).not.toMatch(/3000000/)

    const move = text.match(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?) m/)
    const line = text.match(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?) l/)
    expect(move).not.toBeNull()
    expect(line).not.toBeNull()
    const x1 = Number(move![1])
    const y1 = Number(move![2])
    const x2 = Number(line![1])
    const y2 = Number(line![2])
    expect(Math.hypot(x2 - x1, y2 - y1)).toBeCloseTo(Math.hypot(10, 0.25), 6)
    expect(Math.abs(y2 - y1)).toBeCloseTo(0.25, 6)
    expect(Math.max(Math.abs(x1), Math.abs(y1), Math.abs(x2), Math.abs(y2))).toBeLessThan(
      1e3
    )

    const cm = text.match(
      /(-?\d+(?:\.\d+)?(?:e[+-]?\d+)?) 0 0 (-?\d+(?:\.\d+)?(?:e[+-]?\d+)?) (-?\d+(?:\.\d+)?(?:e[+-]?\d+)?) (-?\d+(?:\.\d+)?(?:e[+-]?\d+)?) cm/
    )
    expect(cm).not.toBeNull()
    const scale = Number(cm![1])
    const tx = Number(cm![3])
    const ty = Number(cm![4])
    const layout = computePageLayout(entity.box, { insunits: 4 })
    const expected = mapDrawingToPage(layout, x0, y0)
    expect(x1 * scale + tx).toBeCloseTo(expected.x, 3)
    expect(y1 * scale + ty).toBeCloseTo(expected.y, 3)
  })

  it('drops binary float tails from path coordinates on a fitted large drawing', async () => {
    // Stays under the rebase threshold so the fractional tails would otherwise
    // be written verbatim, but wide enough that the page scale makes 1 unit
    // smaller than the 0.01 pt error budget.
    const minX = -900000.828049568
    const minY = -400000.62462289585
    const maxX = 900000.123456789
    const maxY = 400000.987654321
    const entity = entityWithBox(minX, minY, maxX, maxY)
    const layout = computePageLayout(entity.box, { insunits: 4 })
    expect(pdfCoordinateDecimals(layout.scale)).toBe(0)

    const bytes = await AcPdfDocumentWriter.write([entity], {
      insunits: 4,
      background: 'none'
    })
    const text = await contentText(bytes)
    expect(text).not.toContain('828049568')
    expect(text).not.toContain('62462289585')
    expect(text).toContain(`${Math.round(minX)} ${Math.round(minY)} m`)
    expect(text).toContain(`${Math.round(maxX)} ${Math.round(maxY)} l`)
  })
})

async function contentText(bytes: Uint8Array): Promise<string> {
  const doc = await PDFDocument.load(bytes)
  const parts: string[] = []
  for (const [, obj] of doc.context.enumerateIndirectObjects()) {
    if (!(obj instanceof PDFRawStream)) {
      continue
    }
    try {
      parts.push(new TextDecoder('latin1').decode(pako.inflate(obj.contents)))
    } catch {
      parts.push(new TextDecoder('latin1').decode(obj.contents))
    }
  }
  return parts.join('\n')
}
