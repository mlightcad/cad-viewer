import {
  AcCmColor,
  AcGiLineWeight,
  AcGiMTextAttachmentPoint,
  type AcGiMTextData,
  type AcGiTextStyle
} from '@mlightcad/data-model'

import { AcPdfRenderer } from '../src/renderer/AcPdfRenderer'
import type { AcPdfGlyphProvider } from '../src/text/AcPdfGlyphProvider'

/** Matches resolveComplexLineTypeTextStyle() when no database is attached. */
const emptyLineTypeTextStyle: AcGiTextStyle = {
  name: '',
  standardFlag: 0,
  fixedTextHeight: 0,
  widthFactor: 1,
  obliqueAngle: 0,
  textGenerationFlag: 0,
  lastHeight: 0,
  font: '',
  bigFont: '',
  extendedFont: ''
}

function countingGlyphProvider(): AcPdfGlyphProvider & {
  mtextRenders: number
  shapeRenders: number
} {
  const provider = {
    mtextRenders: 0,
    shapeRenders: 0,
    async renderMText(data: { text?: string }) {
      provider.mtextRenders++
      await Promise.resolve()
      return {
        primitives: {
          triangles: new Float32Array([0, 0, 2, 0, 1, 1]),
          polylines: new Float32Array(0)
        },
        box: { min: { x: 0, y: 0 }, max: { x: 2, y: 1 } },
        actualText: data.text ?? ''
      }
    },
    async renderShape() {
      provider.shapeRenders++
      await Promise.resolve()
      return {
        primitives: {
          triangles: new Float32Array([0, 0, 1, 0, 0.5, 1]),
          polylines: new Float32Array(0)
        },
        box: { min: { x: 0, y: 0 }, max: { x: 1, y: 1 } }
      }
    }
  }
  return provider
}

function strokeManyComplexLines(
  renderer: AcPdfRenderer,
  count: number,
  pattern: Array<Record<string, unknown>>
) {
  renderer.subEntityTraits.color = new AcCmColor()
  renderer.subEntityTraits.lineWeight = AcGiLineWeight.ByLayer
  renderer.subEntityTraits.lineTypeScale = 1
  renderer.subEntityTraits.lineType = {
    type: 'UserSpecified',
    name: 'GAS_LINE',
    standardFlag: 0,
    description: 'GAS - - GAS',
    totalPatternLength: 4,
    pattern: pattern as never
  }
  for (let i = 0; i < count; i++) {
    renderer.lines([
      { x: 0, y: i * 2, z: 0 },
      { x: 40, y: i * 2, z: 0 }
    ])
  }
}

describe('complex linetype collect convergence', () => {
  it('warms glyph cache once and converges on the next collect pass', async () => {
    const glyphProvider = countingGlyphProvider()
    const renderer = new AcPdfRenderer()
    renderer.configureExport({
      glyphProvider,
      textMode: 'vector',
      background: 'none'
    })

    const textPattern = [
      { elementLength: 2, elementTypeFlag: 0 },
      {
        elementLength: -1,
        elementTypeFlag: 2,
        text: 'GAS',
        scale: 0.1,
        style: 'Standard'
      },
      { elementLength: -1, elementTypeFlag: 0 }
    ]

    // Pass 0: many segments share one TEXT glyph — only one render, but the
    // pass stays deferred so collectBlockRoots will re-walk.
    renderer.beginCollectPass()
    strokeManyComplexLines(renderer, 500, textPattern)
    const deferred0 = renderer.endCollectPass()
    await renderer.awaitPending()
    expect(deferred0).toBe(true)
    expect(glyphProvider.mtextRenders).toBe(1)

    // Pass 1: cache hit, fully synchronous — collect can stop.
    renderer.resetCollected()
    renderer.beginCollectPass()
    strokeManyComplexLines(renderer, 500, textPattern)
    const deferred1 = renderer.endCollectPass()
    await renderer.awaitPending()
    expect(deferred1).toBe(false)
    expect(glyphProvider.mtextRenders).toBe(1)
  })

  it('converges for complex SHAPE linetypes the same way', async () => {
    const glyphProvider = countingGlyphProvider()
    const renderer = new AcPdfRenderer()
    renderer.configureExport({
      glyphProvider,
      textMode: 'vector',
      background: 'none'
    })

    const shapePattern = [
      { elementLength: 2, elementTypeFlag: 0 },
      {
        elementLength: -1,
        elementTypeFlag: 4,
        shapeNumber: 132,
        scale: 0.1
      },
      { elementLength: -1, elementTypeFlag: 0 }
    ]

    renderer.beginCollectPass()
    strokeManyComplexLines(renderer, 200, shapePattern)
    expect(renderer.endCollectPass()).toBe(true)
    await renderer.awaitPending()
    expect(glyphProvider.shapeRenders).toBe(1)

    renderer.resetCollected()
    renderer.beginCollectPass()
    strokeManyComplexLines(renderer, 200, shapePattern)
    expect(renderer.endCollectPass()).toBe(false)
    expect(glyphProvider.shapeRenders).toBe(1)
  })

  it('does not poison entity MTEXT retries after a complex-linetype empty miss', async () => {
    let mtextRenders = 0
    const glyphProvider: AcPdfGlyphProvider = {
      async renderMText(data) {
        mtextRenders++
        await Promise.resolve()
        // First render (complex warm-up) is empty; later entity retries succeed.
        if (mtextRenders === 1) {
          return {
            primitives: {
              triangles: new Float32Array(0),
              polylines: new Float32Array(0)
            },
            box: { min: { x: 0, y: 0 }, max: { x: 0, y: 0 } },
            actualText: data.text ?? ''
          }
        }
        return {
          primitives: {
            triangles: new Float32Array([0, 0, 2, 0, 1, 1]),
            polylines: new Float32Array(0)
          },
          box: { min: { x: 0, y: 0 }, max: { x: 2, y: 1 } },
          actualText: data.text ?? ''
        }
      },
      async renderShape() {
        return {
          primitives: {
            triangles: new Float32Array(0),
            polylines: new Float32Array(0)
          },
          box: { min: { x: 0, y: 0 }, max: { x: 0, y: 0 } }
        }
      }
    }

    const renderer = new AcPdfRenderer()
    renderer.configureExport({
      glyphProvider,
      textMode: 'vector',
      background: 'none'
    })

    const textPattern = [
      { elementLength: 2, elementTypeFlag: 0 },
      {
        elementLength: -1,
        elementTypeFlag: 2,
        text: 'GAS',
        scale: 0.1,
        style: 'Standard'
      },
      { elementLength: -1, elementTypeFlag: 0 }
    ]

    renderer.beginCollectPass()
    strokeManyComplexLines(renderer, 50, textPattern)
    expect(renderer.endCollectPass()).toBe(true)
    await renderer.awaitPending()
    expect(mtextRenders).toBe(1)

    // Complex path converged after the empty miss.
    renderer.resetCollected()
    renderer.beginCollectPass()
    strokeManyComplexLines(renderer, 50, textPattern)
    expect(renderer.endCollectPass()).toBe(false)

    // Entity MTEXT with the same glyph key must still retry (shared empty
    // set must not have been poisoned by the complex-linetype miss).
    const matching: AcGiMTextData = {
      text: 'GAS',
      height: 0.1,
      width: 0,
      position: { x: 0, y: 0, z: 0 },
      rotation: 0,
      attachmentPoint: AcGiMTextAttachmentPoint.MiddleCenter,
      widthFactor: 1
    }
    renderer.beginCollectPass()
    renderer.mtext(matching, emptyLineTypeTextStyle)
    expect(renderer.endCollectPass()).toBe(true)
    await renderer.awaitPending()
    expect(mtextRenders).toBe(2)
  })
})
