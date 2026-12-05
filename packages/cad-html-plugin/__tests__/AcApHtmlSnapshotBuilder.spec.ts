jest.mock('@mlightcad/cad-simple-viewer', () => ({
  AcApI18n: { currentLocale: 'en' }
}))

import {
  acexHtmlBuildPackage,
  acexHtmlDecodeSnapshotBinary,
  acexHtmlEncodeSnapshotBinary
} from '@mlightcad/cad-html-core'
import type { AcTrScene } from '@mlightcad/cad-simple-viewer'
import type { AcDbDatabase } from '@mlightcad/data-model'

import {
  AcApHtmlSnapshotBuilder,
  acexHtmlListDatabaseLayouts
} from '../src/AcApHtmlSnapshotBuilder'

function fakeDatabase(
  layouts: Array<{
    layoutName: string
    tabOrder: number
    blockTableRecordId: string
  }>,
  options: { emptyPaperBtrIds?: string[] } = {}
) {
  const emptyPaper = new Set(options.emptyPaperBtrIds ?? [])
  const blocks = new Map(
    layouts.map(layout => {
      const isEmptyPaper = emptyPaper.has(layout.blockTableRecordId)
      return [
        layout.blockTableRecordId,
        {
          // Non-empty paper stubs keep a placeholder entity so
          // `acexHtmlIsEmptyPaperSpaceLayout` does not drop the tab when
          // `exportEmptyLayouts` is false (default).
          newIterator: () =>
            (isEmptyPaper ? [] : [{ type: 'LINE' }])[Symbol.iterator]()
        }
      ] as const
    })
  )
  return {
    objects: {
      layout: {
        newIterator: () => layouts[Symbol.iterator]()
      }
    },
    tables: {
      blockTable: {
        newIterator: () => [][Symbol.iterator](),
        getIdAt: (id: string) => blocks.get(id)
      }
    },
    extmin: { x: 0, y: 0 },
    extmax: { x: 10, y: 10 },
    insunits: 0,
    lunits: 2,
    luprec: 2,
    aunits: 0,
    auprec: 0,
    measurement: 1,
    ltscale: 1,
    angbase: 0,
    angdir: 0
  } as unknown as AcDbDatabase
}

function emptySceneLayout() {
  return { layers: new Map() }
}

function fakeScene(
  layoutIds: string[],
  activeLayoutBtrId: string,
  modelSpaceBtrId: string
) {
  const layouts = new Map(
    layoutIds.map(id => [id, emptySceneLayout()] as const)
  )
  return {
    layouts,
    layers: new Map(),
    activeLayoutBtrId,
    modelSpaceBtrId
  } as unknown as AcTrScene
}

describe('acexHtmlListDatabaseLayouts', () => {
  it('sorts layouts by tab order and keeps display names', () => {
    const database = fakeDatabase([
      { layoutName: 'Layout1', tabOrder: 2, blockTableRecordId: 'ps1' },
      { layoutName: 'Model', tabOrder: 1, blockTableRecordId: 'ms' },
      { layoutName: 'Layout2', tabOrder: 3, blockTableRecordId: 'ps2' }
    ])

    expect(
      acexHtmlListDatabaseLayouts(database).map(layout => layout.name)
    ).toEqual(['Model', 'Layout1', 'Layout2'])
  })
})

describe('AcApHtmlSnapshotBuilder', () => {
  it.each([
    [undefined, false],
    [false, false],
    [true, true]
  ])('preserves the 3D navigation opt-in (%s)', async (enabled, expected) => {
    const database = fakeDatabase([
      { layoutName: 'Model', tabOrder: 1, blockTableRecordId: 'ms' }
    ])
    const scene = fakeScene(['ms'], 'ms', 'ms')
    const options = {
      viewerMode: 'view' as const,
      enable3DNavigation: enabled
    }
    const builder = new AcApHtmlSnapshotBuilder()

    for (const snapshot of [
      builder.build(scene, database, options),
      await builder.buildAsync(scene, database, options)
    ]) {
      expect(snapshot.meta).toEqual(
        expect.objectContaining({ enable3DNavigation: expected })
      )
      expect(
        acexHtmlDecodeSnapshotBinary(acexHtmlEncodeSnapshotBinary(snapshot))
          .meta
      ).toEqual(expect.objectContaining({ enable3DNavigation: expected }))
      expect(
        acexHtmlBuildPackage(snapshot, { viewerRuntime: '' }).manifest.meta
      ).toEqual(expect.objectContaining({ enable3DNavigation: expected }))
    }
  })

  it('exports every layout-table tab even when the scene is missing one', () => {
    const database = fakeDatabase([
      { layoutName: 'Layout1', tabOrder: 2, blockTableRecordId: 'ps1' },
      { layoutName: 'Model', tabOrder: 1, blockTableRecordId: 'ms' },
      { layoutName: 'Layout2', tabOrder: 3, blockTableRecordId: 'ps2' }
    ])
    const scene = fakeScene(['ms', 'ps1'], 'ms', 'ms')
    const snapshot = new AcApHtmlSnapshotBuilder().build(scene, database, {
      viewerMode: 'view'
    })

    expect(snapshot.layouts.map(layout => layout.btrId)).toEqual([
      'ms',
      'ps1',
      'ps2'
    ])
    expect(snapshot.layouts.map(layout => layout.name)).toEqual([
      'Model',
      'Layout1',
      'Layout2'
    ])
    expect(snapshot.layouts[0]?.isModelSpace).toBe(true)
    expect(snapshot.layouts[2]?.lineBatches).toEqual([])
    expect(snapshot.activeLayoutBtrId).toBe('ms')
    expect(snapshot.meta.exportLayouts).toBe(true)
  })

  it('exports only model space when exportLayouts is false', () => {
    const database = fakeDatabase([
      { layoutName: 'Layout1', tabOrder: 2, blockTableRecordId: 'ps1' },
      { layoutName: 'Model', tabOrder: 1, blockTableRecordId: 'ms' },
      { layoutName: 'Layout2', tabOrder: 3, blockTableRecordId: 'ps2' }
    ])
    const scene = fakeScene(['ms', 'ps1'], 'ps1', 'ms')
    const snapshot = new AcApHtmlSnapshotBuilder().build(scene, database, {
      viewerMode: 'view',
      exportLayouts: false
    })

    expect(snapshot.layouts.map(layout => layout.btrId)).toEqual(['ms'])
    expect(snapshot.layouts[0]?.isModelSpace).toBe(true)
    expect(snapshot.activeLayoutBtrId).toBe('ms')
    expect(snapshot.meta.exportLayouts).toBe(false)
  })

  it('ignores orphan scene layout keys absent from the layout table', () => {
    // Browser scenes can keep empty layout groups keyed by displaced bootstrap
    // BTR handles (e.g. "17") that are not real layout-table tabs.
    const database = fakeDatabase([
      { layoutName: 'Model', tabOrder: 1, blockTableRecordId: 'ms' },
      { layoutName: '布局1', tabOrder: 2, blockTableRecordId: 'ps1' },
      { layoutName: '布局2', tabOrder: 3, blockTableRecordId: 'ps2' }
    ])
    const scene = fakeScene(['ms', 'ps1', 'ps2', '17'], 'ps1', 'ms')
    const snapshot = new AcApHtmlSnapshotBuilder().build(scene, database, {
      viewerMode: 'view',
      exportEmptyLayouts: true
    })

    expect(snapshot.layouts.map(layout => layout.btrId)).toEqual([
      'ms',
      'ps1',
      'ps2'
    ])
    expect(snapshot.layouts.map(layout => layout.name)).toEqual([
      'Model',
      '布局1',
      '布局2'
    ])
    expect(snapshot.layouts.some(layout => layout.name === '17')).toBe(false)
  })
})
