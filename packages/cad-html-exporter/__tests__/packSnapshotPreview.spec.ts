jest.mock('../src/loadViewerRuntime', () => ({
  loadViewerRuntime: jest.fn(async () => '/* runtime */')
}))

import { createRequire } from 'node:module'
import { resolve } from 'node:path'

import {
  ACEX_SNAPSHOT_VERSION,
  type AcExHtmlSnapshot
} from '@mlightcad/cad-html-core'

import { zipPackageEntries } from '../src/nodeZip'
import { packSnapshot } from '../src/packSnapshot'

const requireFromCore = createRequire(
  resolve(process.cwd(), 'packages/cad-html-core/package.json')
)
const { unzipSync } = requireFromCore('fflate') as {
  unzipSync: (data: Uint8Array) => Record<string, Uint8Array>
}

describe('multi-file package preview.jpg', () => {
  it('includes preview.jpg among zipped package members', async () => {
    const html = new TextEncoder().encode('<html>ok</html>')
    const preview = new Uint8Array([0xff, 0xd8, 0xff, 0xd9])
    const zip = await zipPackageEntries([
      { path: 'viewer.html', bytes: html },
      { path: 'preview.jpg', bytes: preview }
    ])
    const entries = unzipSync(zip)
    expect(Array.from(entries['preview.jpg']!)).toEqual(Array.from(preview))
    expect(Array.from(entries['viewer.html']!)).toEqual(Array.from(html))
  })
})

describe('host bridge exporter options', () => {
  const snapshot: AcExHtmlSnapshot = {
    version: ACEX_SNAPSHOT_VERSION,
    meta: {
      title: 'Bridge',
      createdAt: '2026-01-01T00:00:00.000Z',
      extents: { minX: 0, minY: 0, maxX: 10, maxY: 10 },
      viewExtents: { minX: 0, minY: 0, maxX: 10, maxY: 10 },
      units: {
        insunits: 4,
        lunits: 2,
        luprec: 2,
        aunits: 0,
        auprec: 0,
        measurement: 1,
        ltscale: 1,
        angbase: 0,
        angdir: 0
      },
      background: 0,
      viewerMode: 'view',
      exportLayouts: false
    },
    layers: [{ name: '0', color: 0xffffff, visible: true }],
    layouts: [
      {
        btrId: 'model',
        name: 'Model',
        isModelSpace: true,
        lineBatches: [],
        meshBatches: []
      }
    ],
    activeLayoutBtrId: 'model'
  }

  it('passes the trusted origin into single-file and multi-file viewers', async () => {
    const hostBridge = { parentOrigin: 'https://host.example' }
    const single = await packSnapshot(snapshot, { hostBridge })
    const multi = await packSnapshot(snapshot, {
      hostBridge,
      exportFormat: 'multi',
      zipPackage: false
    })
    const viewer = multi.files?.find(file => file.path === 'viewer.html')
    expect(viewer).toBeDefined()
    for (const html of [single.html, new TextDecoder().decode(viewer?.bytes)]) {
      expect(html).toContain('"parentOrigin":"https://host.example"')
    }

    const standalone = await packSnapshot(snapshot)
    expect(standalone.html).not.toContain('id="mlcad-host-bridge"')
  })
})
