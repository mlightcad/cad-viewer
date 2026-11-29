import {
  AcDbBlockTableRecord,
  AcDbDatabase,
  acdbHostApplicationServices,
  AcDbLayerTableRecord,
  AcDbLayout,
  AcDbLine,
  AcDbMText,
  AcDbViewport,
  AcGeBox2d,
  AcGeMatrix3d,
  AcGePoint3d
} from '@mlightcad/data-model'
import pako from 'pako'
import { PDFDocument, PDFRawStream } from 'pdf-lib'

import { exportDatabaseToPdf } from '../src/AcPdfExport'
import { pdfEntityText } from '../src/pdf/AcPdfMarkedContent'
import { AcPdfEntity } from '../src/renderer/AcPdfEntity'
import { AcPdfMatrixUtil } from '../src/renderer/AcPdfMatrixUtil'
import {
  buildModelToPaperMatrix,
  isDefaultPaperSpaceViewport,
  resolveViewportFrozenLayers
} from '../src/viewport/AcPdfPaperViewport'
import { AcPdfViewportContent } from '../src/viewport/AcPdfViewportContent'

function createDb() {
  const db = new AcDbDatabase()
  acdbHostApplicationServices().workingDatabase = db
  return db
}

function ensureModelLayout(db: AcDbDatabase) {
  if (db.objects.layout.getAt('Model')) return
  const layout = new AcDbLayout()
  layout.layoutName = 'Model'
  layout.tabOrder = 0
  layout.blockTableRecordId = db.tables.blockTable.modelSpace.objectId
  db.objects.layout.setAt(layout.layoutName, layout)
  db.tables.blockTable.modelSpace.layoutId = layout.objectId
}

describe('AcPdfPaperViewport', () => {
  it('detects the default paper-space viewport fingerprint', () => {
    expect(
      isDefaultPaperSpaceViewport({
        centerPoint: { x: 6, y: 4.5 },
        viewCenter: { x: 6, y: 4.5 },
        height: 9,
        viewHeight: 9
      })
    ).toBe(true)
    expect(
      isDefaultPaperSpaceViewport({
        centerPoint: { x: 100, y: 80 },
        viewCenter: { x: 0, y: 0 },
        height: 160,
        viewHeight: 800,
        viewTarget: { x: 50, y: 40 }
      })
    ).toBe(false)
  })

  it('detects a panned/zoomed paper default (WJL-540 A3)', () => {
    expect(
      isDefaultPaperSpaceViewport({
        centerPoint: { x: 212.94625000000005, y: 150.46771666666663 },
        viewCenter: { x: 196.9315564634066, y: 173.4165135464331 },
        width: 831.7100360642607,
        height: 413.0260723312315,
        viewHeight: 268.5587661106557,
        viewTarget: { x: 0, y: 0 }
      })
    ).toBe(true)
    expect(
      isDefaultPaperSpaceViewport({
        centerPoint: { x: 217.86285003986046, y: 150.35178346297505 },
        viewCenter: { x: 1976.105445626634, y: 1438.3653768818137 },
        width: 389.99999998199996,
        height: 276.9999999713,
        viewHeight: 2769.999999713,
        viewTarget: { x: 0, y: 0 }
      })
    ).toBe(false)
  })

  it('detects a paper default panned toward a title-block stamp', () => {
    // 问题二 A0 layout viewport 15F30: dy/height ≈ 0.266 (failed the old 0.25).
    expect(
      isDefaultPaperSpaceViewport({
        centerPoint: { x: 1679.0713435568243, y: 137.0428962326539 },
        viewCenter: { x: 2060.5196682653436, y: -247.3330288825672 },
        width: 3606.8621987716556,
        height: 1446.7975336645854,
        viewHeight: 310.88394558502023,
        viewTarget: { x: 0, y: 0 }
      })
    ).toBe(true)
  })

  it('does not flag a near-paper 1:1 model viewport with a non-zero viewTarget', () => {
    expect(
      isDefaultPaperSpaceViewport({
        centerPoint: { x: 210, y: 148.5 },
        viewCenter: { x: 200, y: 140 },
        width: 100,
        height: 80,
        viewHeight: 80,
        viewTarget: { x: 50, y: 40 }
      })
    ).toBe(false)
  })

  it('does not flag a 1:1 model viewport whose viewCenter sits inside the paper box', () => {
    // r14-frozen.dwg Layout1 content VP: scale ≈ 1, dxRel ≈ 0.37, zero
    // viewTarget. A flat rel=0.5 window false-positived this and skipped
    // model content through the viewport.
    expect(
      isDefaultPaperSpaceViewport({
        centerPoint: { x: 309.8568253166882, y: 394.2349621658069 },
        viewCenter: { x: 525.1933388468883, y: 461.62612097011186 },
        width: 577,
        height: 400,
        viewHeight: 400.00000081997104,
        viewTarget: { x: 0, y: 0 }
      })
    ).toBe(false)
  })

  it('resolves VPLAYER frozen layer names from frozenLayerIds', () => {
    const db = createDb()
    const layer = new AcDbLayerTableRecord({ name: 'VpFrozen' })
    db.tables.layerTable.add(layer)

    const viewport = new AcDbViewport()
    viewport.frozenLayerIds = [layer.objectId, 'missing']
    db.tables.blockTable.modelSpace.appendEntity(viewport)

    expect(resolveViewportFrozenLayers(viewport)).toEqual(['VpFrozen'])
  })

  it('skips shared model roots on VPLAYER-frozen layers without mutating them', () => {
    const stroke = {
      kind: 'stroke' as const,
      points: [
        { x: 0, y: 0 },
        { x: 10, y: 0 }
      ],
      style: { rgb: { r: 0, g: 0, b: 0 }, opacity: 1, lineWidth: 0 }
    }
    const kept = new AcPdfEntity()
    kept.layerName = 'Keep'
    kept.addOp(stroke)
    const frozen = new AcPdfEntity()
    frozen.layerName = 'Frozen'
    frozen.addOp(stroke)
    const insertOnFrozen = new AcPdfEntity()
    insertOnFrozen.layerName = 'Frozen'
    insertOnFrozen.entityType = 'INSERT'
    insertOnFrozen.insertName = 'BLK'
    const insertChild = new AcPdfEntity()
    insertChild.layerName = 'Other'
    insertChild.addOp(stroke)
    insertOnFrozen.addChild(insertChild)

    const paper = new AcGeBox2d()
    paper.min.set(0, 0)
    paper.max.set(100, 100)
    const content = new AcPdfViewportContent(
      [kept, frozen, insertOnFrozen],
      new AcGeMatrix3d(),
      paper,
      ['Frozen']
    )

    const writer = {
      beginOcg: jest.fn(),
      endMarked: jest.fn(),
      beginEntity: jest.fn(),
      beginActualText: jest.fn(),
      save: jest.fn(),
      restore: jest.fn(),
      clipRect: jest.fn(),
      drawOps: jest.fn()
    }
    const childPaint = jest.spyOn(insertChild, 'paint')

    content.paint({ writer: writer as never })

    // Only the unfrozen root draws; frozen entity and INSERT (plus children) skip.
    expect(writer.drawOps).toHaveBeenCalledTimes(1)
    expect(childPaint).not.toHaveBeenCalled()
    expect(frozen.visible).toBe(true)
    expect(insertOnFrozen.visible).toBe(true)
    expect(insertChild.visible).toBe(true)
  })

  it('maps model view center to paper viewport center', () => {
    const paper = new AcGeBox2d()
    paper.min.set(0, 0)
    paper.max.set(200, 100)
    const model = new AcGeBox2d()
    model.min.set(-50, -25)
    model.max.set(50, 25)
    const matrix = buildModelToPaperMatrix(paper, model, 0)
    const mid = AcPdfMatrixUtil.transformPoint(matrix, { x: 0, y: 0, z: 0 })
    expect(mid.x).toBeCloseTo(100)
    expect(mid.y).toBeCloseTo(50)
    const corner = AcPdfMatrixUtil.transformPoint(matrix, {
      x: 50,
      y: 25,
      z: 0
    })
    expect(corner.x).toBeCloseTo(200)
    expect(corner.y).toBeCloseTo(100)
  })

  it('exports model geometry through a paper-space viewport', async () => {
    const db = createDb()
    ensureModelLayout(db)

    db.tables.blockTable.modelSpace.appendEntity(
      new AcDbLine(new AcGePoint3d(-40, 0, 0), new AcGePoint3d(40, 0, 0))
    )
    db.tables.blockTable.modelSpace.appendEntity(
      new AcDbLine(new AcGePoint3d(0, -30, 0), new AcGePoint3d(0, 30, 0))
    )

    const paperBtr = new AcDbBlockTableRecord()
    paperBtr.name = '*Paper_Space0'
    db.tables.blockTable.add(paperBtr)

    const defaultVp = new AcDbViewport()
    defaultVp.centerPoint = new AcGePoint3d(6, 4.5, 0)
    defaultVp.viewCenter = new AcGePoint3d(6, 4.5, 0)
    defaultVp.width = 12
    defaultVp.height = 9
    defaultVp.viewHeight = 9
    paperBtr.appendEntity(defaultVp)

    const userVp = new AcDbViewport()
    userVp.centerPoint = new AcGePoint3d(100, 80, 0)
    userVp.width = 200
    userVp.height = 160
    userVp.viewCenter = new AcGePoint3d(0, 0, 0)
    userVp.viewHeight = 80
    userVp.viewTarget = new AcGePoint3d(0, 0, 0)
    paperBtr.appendEntity(userVp)

    // Title-block-like paper annotation outside the viewport.
    paperBtr.appendEntity(
      new AcDbLine(new AcGePoint3d(0, 0, 0), new AcGePoint3d(220, 0, 0))
    )

    const paperLayout = new AcDbLayout()
    paperLayout.layoutName = 'Layout1'
    paperLayout.tabOrder = 1
    paperLayout.blockTableRecordId = paperBtr.objectId
    db.objects.layout.setAt(paperLayout.layoutName, paperLayout)

    const bytes = await exportDatabaseToPdf(db, {
      title: 'viewport-content',
      layouts: 'all',
      // Opt in so the VIEWPORT_CONTENT Entity marker is present for the assert.
      embedEntityMarkedContent: true
    })
    const doc = await PDFDocument.load(bytes)
    expect(doc.getPageCount()).toBe(2)
    // Paper page must paint the shared model geometry through the viewport
    // (marked-content entity), not only the paper-space border lines. Content
    // streams may be Flate-compressed, so decode every stream before scanning
    // for the marker.
    const streams: string[] = []
    for (const [, obj] of doc.context.enumerateIndirectObjects()) {
      if (obj instanceof PDFRawStream) {
        let text: string
        try {
          text = new TextDecoder('latin1').decode(pako.inflate(obj.contents))
        } catch {
          text = new TextDecoder('latin1').decode(obj.contents)
        }
        streams.push(text)
      }
    }
    expect(
      streams.some(text =>
        text.includes(pdfEntityText('VIEWPORT_CONTENT') ?? '')
      )
    ).toBe(true)
  })

  it('still exports viewport model content when the viewport layer is frozen', async () => {
    // AutoCAD workflow: put the viewport border on a frozen layer to hide the
    // frame; model content through the viewport must still plot.
    const db = createDb()
    ensureModelLayout(db)

    const vportLayer = new AcDbLayerTableRecord({ name: 'VPORT' })
    vportLayer.isFrozen = true
    db.tables.layerTable.add(vportLayer)

    db.tables.blockTable.modelSpace.appendEntity(
      new AcDbLine(new AcGePoint3d(-40, 0, 0), new AcGePoint3d(40, 0, 0))
    )

    const paperBtr = new AcDbBlockTableRecord()
    paperBtr.name = '*Paper_Space0'
    db.tables.blockTable.add(paperBtr)

    const userVp = new AcDbViewport()
    userVp.layer = 'VPORT'
    userVp.centerPoint = new AcGePoint3d(100, 80, 0)
    userVp.width = 200
    userVp.height = 160
    userVp.viewCenter = new AcGePoint3d(0, 0, 0)
    userVp.viewHeight = 80
    userVp.viewTarget = new AcGePoint3d(0, 0, 0)
    paperBtr.appendEntity(userVp)

    const paperLayout = new AcDbLayout()
    paperLayout.layoutName = 'Layout1'
    paperLayout.tabOrder = 1
    paperLayout.blockTableRecordId = paperBtr.objectId
    db.objects.layout.setAt(paperLayout.layoutName, paperLayout)

    const bytes = await exportDatabaseToPdf(db, {
      title: 'frozen-viewport-layer',
      layouts: 'current',
      blockId: paperBtr.objectId,
      embedEntityMarkedContent: true
    })
    const streams: string[] = []
    const doc = await PDFDocument.load(bytes)
    for (const [, obj] of doc.context.enumerateIndirectObjects()) {
      if (obj instanceof PDFRawStream) {
        let text: string
        try {
          text = new TextDecoder('latin1').decode(pako.inflate(obj.contents))
        } catch {
          text = new TextDecoder('latin1').decode(obj.contents)
        }
        streams.push(text)
      }
    }
    expect(
      streams.some(text =>
        text.includes(pdfEntityText('VIEWPORT_CONTENT') ?? '')
      )
    ).toBe(true)
  })

  it('keeps async MTEXT glyphs when cloning model content into a viewport', async () => {
    const db = createDb()
    ensureModelLayout(db)

    const mtext = new AcDbMText()
    mtext.contents = 'TITLE'
    mtext.location = new AcGePoint3d(0, 0, 0)
    db.tables.blockTable.modelSpace.appendEntity(mtext)

    const paperBtr = new AcDbBlockTableRecord()
    paperBtr.name = '*Paper_Space0'
    db.tables.blockTable.add(paperBtr)

    const userVp = new AcDbViewport()
    userVp.centerPoint = new AcGePoint3d(100, 80, 0)
    userVp.width = 200
    userVp.height = 160
    userVp.viewCenter = new AcGePoint3d(0, 0, 0)
    userVp.viewHeight = 80
    userVp.viewTarget = new AcGePoint3d(0, 0, 0)
    paperBtr.appendEntity(userVp)

    const paperLayout = new AcDbLayout()
    paperLayout.layoutName = 'Layout1'
    paperLayout.tabOrder = 1
    paperLayout.blockTableRecordId = paperBtr.objectId
    db.objects.layout.setAt(paperLayout.layoutName, paperLayout)

    const bytes = await exportDatabaseToPdf(db, {
      title: 'viewport-mtext',
      layouts: 'current',
      blockId: paperBtr.objectId,
      glyphProvider: {
        renderMText: async () => {
          await new Promise(resolve => setTimeout(resolve, 10))
          return {
            primitives: {
              triangles: new Float32Array([-5, -5, 5, -5, 0, 5]),
              polylines: new Float32Array(0)
            },
            actualText: 'TITLE',
            box: { min: { x: -5, y: -5 }, max: { x: 5, y: 5 } }
          }
        },
        renderShape: () => ({
          primitives: {
            triangles: new Float32Array(0),
            polylines: new Float32Array(0)
          },
          box: { min: { x: 0, y: 0 }, max: { x: 0, y: 0 } }
        })
      }
    })
    expect(
      new TextDecoder('latin1').decode(bytes.slice(0, 8)).startsWith('%PDF-')
    ).toBe(true)
    // Glyph triangle + viewport border must produce a non-trivial stream.
    expect(bytes.byteLength).toBeGreaterThan(500)
  })
})
