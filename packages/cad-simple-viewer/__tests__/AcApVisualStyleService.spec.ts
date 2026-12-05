import {
  AcDbDatabase,
  AcDbVisualStyle,
  acdbHostApplicationServices,
  AcGiRenderMode,
  AcGiVisualStyleType
} from '@mlightcad/data-model'

import { AcApVisualStyleService } from '../src/service/AcApVisualStyleService'

const createWorkingDb = () => {
  const db = new AcDbDatabase()
  db.createDefaultData()
  acdbHostApplicationServices().workingDatabase = db
  return db
}

describe('AcApVisualStyleService', () => {
  beforeEach(() => {
    createWorkingDb()
  })

  it('defaults to 2dWireframe when no visual style is set', () => {
    const db = createWorkingDb()
    expect(AcApVisualStyleService.currentKind(db)).toBe('2dWireframe')
  })

  it('creates Realistic and updates active VPORT renderMode', () => {
    const db = createWorkingDb()
    const preset = AcApVisualStyleService.applyKind(db, 'Realistic')

    expect(preset.name).toBe('Realistic')
    const style = AcApVisualStyleService.findVisualStyle(db, 'Realistic')
    expect(style).toBeInstanceOf(AcDbVisualStyle)
    expect(style!.type).toBe(AcGiVisualStyleType.Realistic)

    const vport = db.tables.viewportTable.getActiveVport()!
    expect(vport.visualStyleObjectId).toBe(style!.objectId)
    expect(vport.renderMode).toBe(AcGiRenderMode.GOURAUD_SHADED)
    expect(AcApVisualStyleService.currentKind(db)).toBe('Realistic')
  })

  it('reuses an existing style found case-insensitively', () => {
    const db = createWorkingDb()
    const existing = new AcDbVisualStyle()
    existing.description = '2dWireframe'
    existing.type = AcGiVisualStyleType.Wireframe2D
    db.objects.visualStyle.setAt('2dWireframe', existing)

    const applied = AcApVisualStyleService.applyKind(db, '2dWireframe')
    expect(applied.renderMode).toBe(AcGiRenderMode.OPTIMIZED_2D)
    expect(AcApVisualStyleService.findVisualStyle(db, '2DWIREFRAME')).toBe(
      existing
    )
    expect(db.objects.visualStyle.numEntries).toBe(1)
  })

  it('maps Wireframe kind to 3D wireframe render mode', () => {
    const db = createWorkingDb()
    AcApVisualStyleService.applyKind(db, 'Wireframe')
    const vport = db.tables.viewportTable.getActiveVport()!
    expect(vport.renderMode).toBe(AcGiRenderMode.WIREFRAME)
    expect(AcApVisualStyleService.currentKind(db)).toBe('Wireframe')
  })

  it('falls back to renderMode when visual style id is missing', () => {
    const db = createWorkingDb()
    const vport = db.ensureActiveVport()
    vport.visualStyleObjectId = undefined
    vport.renderMode = AcGiRenderMode.GOURAUD_SHADED
    expect(AcApVisualStyleService.currentKind(db)).toBe('Realistic')
  })

  it('falls back to renderMode when visual style soft-pointer is dangling during a transaction', () => {
    const db = createWorkingDb()
    const vport = db.ensureActiveVport()
    // Typical converted-drawing handle that is not present in ACAD_VISUALSTYLE.
    vport.visualStyleObjectId = 'A3'
    vport.renderMode = AcGiRenderMode.WIREFRAME

    // SHADEMODE / VSCURRENT run inside a Write-mode command transaction.
    db.transactionManager.startTransaction()
    try {
      expect(AcApVisualStyleService.currentKind(db)).toBe('Wireframe')
    } finally {
      db.transactionManager.abortTransaction()
    }
  })

  it('falls back to 2dWireframe for dangling soft-pointer with default renderMode', () => {
    const db = createWorkingDb()
    const vport = db.ensureActiveVport()
    vport.visualStyleObjectId = 'A3'
    vport.renderMode = AcGiRenderMode.OPTIMIZED_2D

    db.transactionManager.startTransaction()
    try {
      expect(AcApVisualStyleService.currentKind(db)).toBe('2dWireframe')
    } finally {
      db.transactionManager.abortTransaction()
    }
  })

  it('falls back to Realistic for dangling soft-pointer with shaded renderMode', () => {
    const db = createWorkingDb()
    const vport = db.ensureActiveVport()
    vport.visualStyleObjectId = 'A3'
    vport.renderMode = AcGiRenderMode.GOURAUD_SHADED

    db.transactionManager.startTransaction()
    try {
      expect(AcApVisualStyleService.currentKind(db)).toBe('Realistic')
    } finally {
      db.transactionManager.abortTransaction()
    }
  })
})
