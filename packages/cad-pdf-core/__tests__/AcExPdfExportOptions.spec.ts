import {
  AcDbDatabase,
  acdbHostApplicationServices
} from '@mlightcad/data-model'
import type { AcPdfGlyphProvider } from '@mlightcad/pdf-renderer'

import {
  acexPdfBuildRendererOptions,
  acexPdfResolveExportOptions
} from '../src/index'

const stubGlyphs = {} as AcPdfGlyphProvider
const fontResolver = async () => undefined

function createDb() {
  const db = new AcDbDatabase()
  acdbHostApplicationServices().workingDatabase = db
  return db
}

describe('acexPdfResolveExportOptions', () => {
  it('fills defaults', () => {
    expect(acexPdfResolveExportOptions()).toEqual({
      modelSpaceFit: 'smart',
      exportLayouts: true,
      exportEmptyLayouts: false,
      textMode: 'text',
      colorMode: 'color'
    })
  })

  it('keeps valid values and drops unknown ones', () => {
    expect(
      acexPdfResolveExportOptions({
        modelSpaceFit: 'display',
        exportLayouts: false,
        exportEmptyLayouts: true,
        textMode: 'vector',
        colorMode: 'monochrome'
      })
    ).toEqual({
      modelSpaceFit: 'display',
      exportLayouts: false,
      exportEmptyLayouts: true,
      textMode: 'vector',
      colorMode: 'monochrome'
    })
    expect(
      acexPdfResolveExportOptions({
        modelSpaceFit: 'extents'
      }).modelSpaceFit
    ).toBe('extents')
    expect(
      acexPdfResolveExportOptions({
        modelSpaceFit: 'smart'
      }).modelSpaceFit
    ).toBe('smart')
    expect(
      acexPdfResolveExportOptions({
        colorMode: 'grey' as never,
        textMode: 'outline' as never,
        modelSpaceFit: 'unknown' as never
      })
    ).toMatchObject({
      colorMode: 'color',
      textMode: 'text',
      modelSpaceFit: 'smart'
    })
  })
})

describe('acexPdfBuildRendererOptions', () => {
  const displayBox = { min: { x: 0, y: 0 }, max: { x: 10, y: 5 } }

  it('forwards colour mode and layouts', () => {
    const options = acexPdfBuildRendererOptions(createDb(), {
      colorMode: 'monochrome',
      exportLayouts: false,
      glyphProvider: stubGlyphs
    })
    expect(options.colorMode).toBe('monochrome')
    expect(options.layouts).toBe('current')
    expect(options.background).toBe('none')
    expect(options.glyphProvider).toBe(stubGlyphs)
  })

  it('only passes the font resolver in text mode', () => {
    const db = createDb()
    expect(
      acexPdfBuildRendererOptions(db, {
        textMode: 'text',
        textFontResolver: fontResolver,
        glyphProvider: stubGlyphs
      }).textFontResolver
    ).toBe(fontResolver)
    expect(
      acexPdfBuildRendererOptions(db, {
        textMode: 'vector',
        textFontResolver: fontResolver,
        glyphProvider: stubGlyphs
      }).textFontResolver
    ).toBeUndefined()
  })

  it('applies a host framing box for display, extents, and smart', () => {
    const db = createDb()
    expect(
      acexPdfBuildRendererOptions(db, {
        modelSpaceFit: 'display',
        displayBox,
        glyphProvider: stubGlyphs
      }).fitBox
    ).toEqual(displayBox)
    expect(
      acexPdfBuildRendererOptions(db, {
        modelSpaceFit: 'extents',
        displayBox,
        glyphProvider: stubGlyphs
      }).fitBox
    ).toEqual(displayBox)
    expect(
      acexPdfBuildRendererOptions(db, {
        modelSpaceFit: 'smart',
        displayBox,
        glyphProvider: stubGlyphs
      }).fitBox
    ).toEqual(displayBox)
    expect(
      acexPdfBuildRendererOptions(db, {
        modelSpaceFit: 'extents',
        glyphProvider: stubGlyphs
      }).fit
    ).toBe('extents')
    expect(
      acexPdfBuildRendererOptions(db, {
        modelSpaceFit: 'smart',
        glyphProvider: stubGlyphs
      }).fit
    ).toBe('smart')
    // Headless: display framing without a view box falls back to smart.
    expect(
      acexPdfBuildRendererOptions(db, {
        modelSpaceFit: 'display',
        glyphProvider: stubGlyphs
      }).fitBox
    ).toBeUndefined()
  })

  it('omits a paper-space host box when exporting all layouts', () => {
    const db = createDb()
    db.createDefaultData({ layout: true })
    const layout1 = db.objects.layout.getAt('Layout1')
    expect(layout1).toBeDefined()
    db.currentSpaceId = layout1!.blockTableRecordId
    const paperBox = { min: { x: 0, y: 0 }, max: { x: 420, y: 297 } }
    for (const modelSpaceFit of ['display', 'extents', 'smart'] as const) {
      expect(
        acexPdfBuildRendererOptions(db, {
          modelSpaceFit,
          exportLayouts: true,
          displayBox: paperBox,
          glyphProvider: stubGlyphs
        }).fitBox
      ).toBeUndefined()
    }
    // Current-space-only export may keep the host box (paper pages ignore it).
    expect(
      acexPdfBuildRendererOptions(db, {
        modelSpaceFit: 'smart',
        exportLayouts: false,
        displayBox: paperBox,
        glyphProvider: stubGlyphs
      }).fitBox
    ).toEqual(paperBox)
  })
})
