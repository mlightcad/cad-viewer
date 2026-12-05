import type { AcExHtmlSnapshot } from '@mlightcad/cad-html-core'
import { acexHtmlDecodeChunkGzip, acexHtmlEncodeChunkGzip } from '@mlightcad/cad-html-core'
import {
  acexHtmlBuildPackage,
  acexHtmlSplitLayoutIntoSlices
} from '@mlightcad/cad-html-core'
import {
  acexHtmlPackHtml,
  acexHtmlPackHtmlEmbeddedPackage
} from '@mlightcad/cad-html-core'
import {
  ACEX_GEOMETRY_CHUNK_FETCH_CONCURRENCY,
  acexHtmlCreateOrderedBytePrefetcher,
  acexHtmlIsSafePackageHref,
  acexHtmlLoadPackage,
  acexHtmlParsePackageManifest,
  acexHtmlResolveChunkUrl,
  acexHtmlResolvePackageManifestUrl,
  acexHtmlSnapshotSkeletonFromManifest
} from '@mlightcad/cad-html-core'
import {
  acexHtmlUnzipPackageFiles,
  acexHtmlZipPackageFiles
} from '@mlightcad/cad-html-core'
import { ACEX_SNAPSHOT_VERSION } from '@mlightcad/cad-html-core'
import { strFromU8, zipSync } from 'fflate'

import { resolveAcApHtmlPackageBuildOptions } from '../src/AcApHtmlExportOptions'

function f32(values: number[]): Float32Array {
  return Float32Array.from(values)
}

function makeSnapshot(): AcExHtmlSnapshot {
  return {
    version: ACEX_SNAPSHOT_VERSION,
    meta: {
      title: 'demo',
      createdAt: '2026-01-01T00:00:00.000Z',
      extents: { minX: 0, minY: 0, maxX: 100, maxY: 50 },
      viewExtents: { minX: 0, minY: 0, maxX: 100, maxY: 50 },
      units: {
        insunits: 4,
        lunits: 2,
        luprec: 4,
        aunits: 0,
        auprec: 0,
        measurement: 1,
        ltscale: 1,
        angbase: 0,
        angdir: 0
      },
      background: 0,
      viewerMode: 'view',
      exportLayouts: true
    },
    layers: [{ name: '0', color: 0xffffff, visible: true }],
    layouts: [
      {
        btrId: 'ms',
        name: '*Model_Space',
        isModelSpace: true,
        lineBatches: [
          {
            layer: '0',
            color: 0xff0000,
            offset: [0, 0, 0],
            positions: f32([0, 0, 0, 10, 0, 0])
          },
          {
            layer: '0',
            color: 0x00ff00,
            offset: [0, 0, 0],
            positions: f32([0, 0, 0, 0, 10, 0])
          }
        ],
        meshBatches: [
          {
            layer: '0',
            color: 0x0000ff,
            offset: [0, 0, 0],
            positions: f32([0, 0, 0, 1, 0, 0, 0, 1, 0]),
            indices: Uint32Array.from([0, 1, 2])
          }
        ]
      },
      {
        btrId: 'ps',
        name: 'Layout1',
        isModelSpace: false,
        lineBatches: [
          {
            layer: '0',
            color: 0xffffff,
            offset: [0, 0, 0],
            positions: f32([0, 0, 0, 5, 5, 0])
          }
        ],
        meshBatches: []
      }
    ],
    activeLayoutBtrId: 'ms'
  }
}

describe('AcEx package format', () => {
  it('only enables the host bridge for the explicitly configured parent origin', async () => {
    const snapshot = makeSnapshot()
    const viewerRuntime = '/* runtime */'
    const hostBridge = { parentOrigin: 'https://host.example:443' }
    const standalone = acexHtmlPackHtml(snapshot, { viewerRuntime })
    const monolithic = acexHtmlPackHtml(snapshot, { viewerRuntime, hostBridge })
    const embedded = await acexHtmlPackHtmlEmbeddedPackage(snapshot, {
      viewerRuntime,
      hostBridge
    })
    const multi = acexHtmlBuildPackage(snapshot, {
      viewerRuntime,
      hostBridge
    }).html

    expect(standalone).not.toContain('id="mlcad-host-bridge"')
    for (const html of [monolithic, embedded, multi]) {
      const config = html.match(
        /<script id="mlcad-host-bridge" type="application\/json">([^<]+)<\/script>/
      )
      expect(JSON.parse(config?.[1] ?? '{}')).toEqual({
        parentOrigin: 'https://host.example'
      })
    }

    for (const parentOrigin of [
      '*',
      'null',
      'file:///tmp/host.html',
      'https://host.example/path',
      'https://host.example/path/..',
      'https://host.example/?',
      'https://host.example/#',
      'https://host.example\\',
      'https://user@host.example',
      'https://@host.example'
    ]) {
      expect(() =>
        acexHtmlPackHtml(snapshot, {
          viewerRuntime,
          hostBridge: { parentOrigin }
        })
      ).toThrow()
    }
  })

  it('round-trips a geometry chunk through gzip', () => {
    const chunk = {
      version: ACEX_SNAPSHOT_VERSION,
      layoutBtrId: 'ms',
      lineBatches: [
        {
          layer: '0',
          color: 1,
          offset: [1, 2, 3] as [number, number, number],
          positions: f32([0, 0, 0, 1, 1, 0])
        }
      ],
      meshBatches: []
    }
    const { compressed } = acexHtmlEncodeChunkGzip(chunk)
    const decoded = acexHtmlDecodeChunkGzip(compressed)
    expect(decoded.layoutBtrId).toBe('ms')
    expect(decoded.lineBatches[0]?.positions).toEqual(
      chunk.lineBatches[0]!.positions
    )
  })

  it('splits oversized layouts into multiple slices', () => {
    const layout = makeSnapshot().layouts[0]!
    const slices = acexHtmlSplitLayoutIntoSlices(layout, 400)
    expect(slices.length).toBeGreaterThan(1)
    const lineCount = slices.reduce((n, s) => n + s.lineBatches.length, 0)
    const meshCount = slices.reduce((n, s) => n + s.meshBatches.length, 0)
    expect(lineCount).toBe(layout.lineBatches.length)
    expect(meshCount).toBe(layout.meshBatches.length)
  })

  it('builds a package and restores geometry via progressive fetch', async () => {
    const snapshot = makeSnapshot()
    const pkg = acexHtmlBuildPackage(snapshot, {
      viewerRuntime: '/* runtime */',
      baseName: 'demo',
      maxChunkBytes: 400
    })

    expect(pkg.manifest.format).toBe('acex-package')
    expect(pkg.manifest.packageVersion).toBe(1)
    expect(pkg.html).toContain('id="mlcad-package"')
    expect(pkg.html).not.toContain('demo.acex.json')
    expect(pkg.html).toContain('{}')
    expect(pkg.files.some(f => f.path === 'viewer.html')).toBe(true)
    expect(pkg.files.some(f => f.path === 'drawing.acex.json')).toBe(true)
    expect(pkg.manifestFileName).toBe('drawing.acex.json')
    expect(pkg.manifest.chunks.length).toBeGreaterThan(1)

    const fileMap = new Map(pkg.files.map(f => [f.path, f.bytes]))
    const fetchImpl: typeof fetch = async (input: RequestInfo | URL) => {
      const url = String(input)
      const path =
        [...fileMap.keys()].find(
          key => url === key || url.endsWith(`/${key}`) || url.endsWith(key)
        ) ?? null
      const bytes = path ? fileMap.get(path) : undefined
      if (!bytes || !path) {
        return new Response(null, { status: 404 })
      }
      if (path.endsWith('.json')) {
        return new Response(strFromU8(bytes), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        })
      }
      // Copy into a fresh ArrayBuffer so Response accepts the body type.
      const copy = new Uint8Array(bytes.byteLength)
      copy.set(bytes)
      return new Response(copy, { status: 200 })
    }

    const progresses: number[] = []
    const loaded = await acexHtmlLoadPackage({
      manifestUrl: 'https://cdn.example/drawing.acex.json',
      fetchImpl,
      onChunk: (_layout, _chunk, progress) => {
        progresses.push(progress.loadedChunks)
      }
    })

    expect(progresses.length).toBe(pkg.manifest.chunks.length)
    expect(loaded.layouts[0]?.lineBatches.length).toBe(
      snapshot.layouts[0]!.lineBatches.length
    )
    expect(loaded.layouts[0]?.meshBatches.length).toBe(
      snapshot.layouts[0]!.meshBatches.length
    )
    expect(loaded.layouts[1]?.lineBatches.length).toBe(1)
  })

  it('zips and unzips package files without loss', () => {
    const pkg = acexHtmlBuildPackage(makeSnapshot(), {
      viewerRuntime: '/* runtime */',
      baseName: 'demo'
    })
    const zipped = acexHtmlZipPackageFiles(pkg)
    const unzipped = acexHtmlUnzipPackageFiles(zipped)
    expect(unzipped.map(f => f.path).sort()).toEqual(
      pkg.files.map(f => f.path).sort()
    )
    for (const file of unzipped) {
      const original = pkg.files.find(f => f.path === file.path)!
      expect(Array.from(file.bytes)).toEqual(Array.from(original.bytes))
    }
  })

  it('builds uncompressed chunks and restores geometry via progressive fetch', async () => {
    const snapshot = makeSnapshot()
    const pkg = acexHtmlBuildPackage(snapshot, {
      viewerRuntime: '/* runtime */',
      baseName: 'demo',
      maxChunkBytes: 400,
      compressChunks: false
    })

    expect(pkg.manifest.chunks.every(c => c.href.endsWith('.acex'))).toBe(true)
    expect(pkg.manifest.chunks.every(c => !c.href.endsWith('.gz'))).toBe(true)
    expect(
      pkg.manifest.chunks.every(
        c => c.compressedByteLength === c.byteLength
      )
    ).toBe(true)

    const fileMap = new Map(pkg.files.map(f => [f.path, f.bytes]))
    const fetchImpl: typeof fetch = async (input: RequestInfo | URL) => {
      const url = String(input)
      const path =
        [...fileMap.keys()].find(
          key => url === key || url.endsWith(`/${key}`) || url.endsWith(key)
        ) ?? null
      const bytes = path ? fileMap.get(path) : undefined
      if (!bytes || !path) {
        return new Response(null, { status: 404 })
      }
      if (path.endsWith('.json')) {
        return new Response(strFromU8(bytes), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        })
      }
      const copy = new Uint8Array(bytes.byteLength)
      copy.set(bytes)
      return new Response(copy, { status: 200 })
    }

    const loaded = await acexHtmlLoadPackage({
      manifestUrl: 'https://cdn.example/drawing.acex.json',
      fetchImpl
    })

    expect(loaded.layouts[0]?.lineBatches.length).toBe(
      snapshot.layouts[0]!.lineBatches.length
    )
    expect(loaded.layouts[0]?.meshBatches.length).toBe(
      snapshot.layouts[0]!.meshBatches.length
    )
  })

  it('parses manifest and builds an empty skeleton', () => {
    const pkg = acexHtmlBuildPackage(makeSnapshot(), {
      viewerRuntime: '/* runtime */',
      baseName: 'demo'
    })
    const manifest = acexHtmlParsePackageManifest(pkg.manifest)
    const skeleton = acexHtmlSnapshotSkeletonFromManifest(manifest)
    expect(skeleton.layouts[0]?.lineBatches).toEqual([])
    expect(skeleton.layouts[0]?.osnap).toBeUndefined()
    expect(skeleton.activeLayoutBtrId).toBe('ms')
  })

  it('carries per-layout fitExtents from the manifest into the skeleton', () => {
    const snapshot = makeSnapshot()
    snapshot.layouts[0]!.fitExtents = {
      minX: -5,
      minY: -5,
      maxX: 15,
      maxY: 15
    }
    snapshot.layouts[1]!.fitExtents = {
      minX: 1,
      minY: 1,
      maxX: 9,
      maxY: 7
    }
    const pkg = acexHtmlBuildPackage(snapshot, {
      viewerRuntime: '/* runtime */',
      baseName: 'demo'
    })
    const manifest = acexHtmlParsePackageManifest(pkg.manifest)
    expect(manifest.layouts[1]?.fitExtents).toEqual({
      minX: 1,
      minY: 1,
      maxX: 9,
      maxY: 7
    })
    const skeleton = acexHtmlSnapshotSkeletonFromManifest(manifest)
    // Progressive load starts with empty batches, so the skeleton must keep the
    // export-time box for the initial framing to match toolbar "Extents".
    expect(skeleton.layouts[0]?.fitExtents).toEqual({
      minX: -5,
      minY: -5,
      maxX: 15,
      maxY: 15
    })
    expect(skeleton.layouts[1]?.fitExtents).toEqual({
      minX: 1,
      minY: 1,
      maxX: 9,
      maxY: 7
    })
  })

  it('always names the package manifest drawing.acex.json', () => {
    const pkg = acexHtmlBuildPackage(makeSnapshot(), {
      viewerRuntime: '/* runtime */',
      baseName: 'FJP-898E-G-_-V01 + 1'
    })
    expect(pkg.manifestFileName).toBe('drawing.acex.json')
    expect(acexHtmlIsSafePackageHref(`./${pkg.manifestFileName}`)).toBe(true)
    expect(() => acexHtmlZipPackageFiles(pkg)).not.toThrow()
  })

  it('rejects unsafe package hrefs and absolute chunk URLs', () => {
    expect(acexHtmlIsSafePackageHref('./demo.acex.json')).toBe(true)
    expect(acexHtmlIsSafePackageHref('chunks/L0-000.acex.gz')).toBe(true)
    expect(acexHtmlIsSafePackageHref('https://evil.example/x')).toBe(false)
    expect(acexHtmlIsSafePackageHref('../escape.acex.gz')).toBe(false)
    expect(acexHtmlIsSafePackageHref('/abs.acex.gz')).toBe(false)

    expect(() =>
      acexHtmlResolveChunkUrl(
        'https://cdn.example/pkg/demo.acex.json',
        'chunks/a.acex.gz'
      )
    ).not.toThrow()
    expect(() =>
      acexHtmlResolveChunkUrl(
        'https://cdn.example/pkg/demo.acex.json',
        'https://evil.example/x'
      )
    ).toThrow(/relative package path/)
    expect(() =>
      acexHtmlResolveChunkUrl('https://cdn.example/pkg/demo.acex.json', '../x.acex.gz')
    ).toThrow(/relative package path/)

    expect(
      acexHtmlResolvePackageManifestUrl(
        './demo.acex.json',
        'https://cdn.example/pkg/viewer.html'
      )
    ).toBe('https://cdn.example/pkg/demo.acex.json')
    expect(() =>
      acexHtmlResolvePackageManifestUrl(
        'https://evil.example/demo.acex.json',
        'https://cdn.example/pkg/viewer.html'
      )
    ).toThrow(/relative package path/)

    const pkg = acexHtmlBuildPackage(makeSnapshot(), {
      viewerRuntime: '/* runtime */',
      baseName: 'demo'
    })
    const evil = {
      ...pkg.manifest,
      chunks: [
        {
          ...pkg.manifest.chunks[0]!,
          href: 'https://evil.example/chunk.acex.gz'
        }
      ]
    }
    expect(() => acexHtmlParsePackageManifest(evil)).toThrow(/chunk href/)
  })

  it('rejects zip-slip paths when unzipping', () => {
    const evil = zipSync({
      'chunks/ok.acex.gz': new Uint8Array([1, 2, 3]),
      '../escape.txt': new Uint8Array([4, 5, 6])
    })
    expect(() => acexHtmlUnzipPackageFiles(evil)).toThrow(/Unsafe path/)
  })

  it('mirrors maxChunkBytes onto OSNAP package build options', () => {
    const build = resolveAcApHtmlPackageBuildOptions({
      maxChunkBytes: 4 * 1024 * 1024,
      compressChunks: false
    })
    expect(build.maxChunkBytes).toBe(4 * 1024 * 1024)
    expect(build.maxBatchBytes).toBe(4 * 1024 * 1024)
    expect(build.maxOsnapChunkBytes).toBe(4 * 1024 * 1024)
    expect(build.compressChunks).toBe(false)
  })

  it('splits OSNAP with maxChunkBytes when maxOsnapChunkBytes is omitted', () => {
    const snapshot = makeSnapshot()
    snapshot.meta.viewerMode = 'measure'
    snapshot.layouts[0]!.osnap = {
      primitives: Array.from({ length: 80 }, (_, i) => ({
        kind: 'circle' as const,
        layer: i % 2 === 0 ? '0' : 'A',
        cx: i,
        cy: 0,
        r: 1,
        normalSign: 1 as const
      }))
    }

    const maxChunkBytes = 400
    const pkg = acexHtmlBuildPackage(snapshot, {
      viewerRuntime: '/* runtime */',
      baseName: 'demo',
      maxChunkBytes
    })

    expect(pkg.manifest.osnapChunks!.length).toBeGreaterThan(1)
    for (const chunk of pkg.manifest.osnapChunks!) {
      expect(chunk.byteLength).toBeLessThanOrEqual(maxChunkBytes)
    }
  })

  it('stores OSNAP as multiple gzip ACEO chunks loaded after geometry', async () => {
    const snapshot = makeSnapshot()
    snapshot.meta.viewerMode = 'measure'
    snapshot.layouts[0]!.osnap = {
      primitives: Array.from({ length: 40 }, (_, i) => ({
        kind: 'circle' as const,
        layer: i % 2 === 0 ? '0' : 'A',
        cx: i,
        cy: 0,
        r: 1,
        normalSign: 1 as const
      }))
    }

    const pkg = acexHtmlBuildPackage(snapshot, {
      viewerRuntime: '/* runtime */',
      baseName: 'demo',
      // Force multiple OSNAP chunks.
      maxOsnapChunkBytes: 200
    })

    const layoutRef = pkg.manifest.layouts[0]!
    expect(layoutRef.osnapChunkIds!.length).toBeGreaterThan(1)
    expect(pkg.manifest.osnapChunks!.length).toBe(
      layoutRef.osnapChunkIds!.length
    )
    expect(JSON.stringify(pkg.manifest)).not.toContain('"primitives"')

    for (const id of layoutRef.osnapChunkIds!) {
      const ref = pkg.manifest.osnapChunks!.find(c => c.id === id)!
      const file = pkg.files.find(f => f.path === ref.href)!
      expect(file.bytes[0]).toBe(0x1f)
      expect(file.bytes[1]).toBe(0x8b)
    }

    const fileMap = new Map(pkg.files.map(f => [f.path, f.bytes]))
    const fetchImpl: typeof fetch = async (input: RequestInfo | URL) => {
      const url = String(input)
      const path =
        [...fileMap.keys()].find(
          key => url === key || url.endsWith(`/${key}`) || url.endsWith(key)
        ) ?? null
      const bytes = path ? fileMap.get(path) : undefined
      if (!bytes || !path) {
        return new Response(null, { status: 404 })
      }
      if (path.endsWith('.json')) {
        return new Response(strFromU8(bytes), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        })
      }
      const copy = new Uint8Array(bytes.byteLength)
      copy.set(bytes)
      return new Response(copy, { status: 200 })
    }

    const geometryOnly = await acexHtmlLoadPackage({
      manifestUrl: 'https://cdn.example/drawing.acex.json',
      fetchImpl,
      loadOsnap: false
    })
    expect(geometryOnly.layouts[0]?.osnap).toBeUndefined()
    expect(geometryOnly.layouts[0]?.lineBatches.length).toBeGreaterThan(0)

    const loaded = await acexHtmlLoadPackage({
      manifestUrl: 'https://cdn.example/drawing.acex.json',
      fetchImpl
    })
    expect(loaded.layouts[0]?.osnap?.primitives).toEqual(
      snapshot.layouts[0]!.osnap!.primitives
    )
  })

  it('downloads geometry chunks in parallel but decodes them in order', async () => {
    const snapshot = makeSnapshot()
    // Force enough small chunks to fill the download window.
    snapshot.layouts[0]!.lineBatches = Array.from({ length: 12 }, (_, i) => ({
      layer: '0',
      color: i % 2 === 0 ? 0xff0000 : 0x00ff00,
      offset: [0, 0, 0] as [number, number, number],
      positions: f32([0, i, 0, 10, i, 0])
    }))
    const pkg = acexHtmlBuildPackage(snapshot, {
      viewerRuntime: '/* runtime */',
      baseName: 'demo',
      maxChunkBytes: 120
    })
    expect(pkg.manifest.chunks.length).toBeGreaterThanOrEqual(4)

    const fileMap = new Map(pkg.files.map(f => [f.path, f.bytes]))

    const buildTrackingFetch = () => {
      let active = 0
      const state = { active: 0, maxActive: 0 }
      const fetchImpl: typeof fetch = async (input: RequestInfo | URL) => {
        const url = String(input)
        const path =
          [...fileMap.keys()].find(
            key => url === key || url.endsWith(`/${key}`) || url.endsWith(key)
          ) ?? null
        const bytes = path ? fileMap.get(path) : undefined
        if (!bytes || !path) {
          return new Response(null, { status: 404 })
        }
        const isChunk = path.endsWith('.acex.gz')
        if (isChunk) {
          active += 1
          state.active = active
          state.maxActive = Math.max(state.maxActive, active)
          // Later chunks resolve first → bytes arrive out of order.
          const indexMatch = /-(\d+)\.acex\.gz$/.exec(path)
          const index = indexMatch ? Number(indexMatch[1]) : 0
          await new Promise(resolve => setTimeout(resolve, 45 - index * 4))
        }
        try {
          if (path.endsWith('.json')) {
            return new Response(strFromU8(bytes), {
              status: 200,
              headers: { 'Content-Type': 'application/json' }
            })
          }
          const copy = new Uint8Array(bytes.byteLength)
          copy.set(bytes)
          return new Response(copy, { status: 200 })
        } finally {
          if (isChunk) {
            active -= 1
            state.active = active
          }
        }
      }
      return { fetchImpl, state }
    }

    // Default: bounded parallel window, strictly ordered callbacks.
    const parallel = buildTrackingFetch()
    const progresses: number[] = []
    const loaded = await acexHtmlLoadPackage({
      manifestUrl: 'https://cdn.example/drawing.acex.json',
      fetchImpl: parallel.fetchImpl,
      loadOsnap: false,
      onChunk: (_layout, _chunk, progress) => {
        progresses.push(progress.loadedChunks)
      }
    })
    expect(parallel.state.maxActive).toBeGreaterThan(1)
    expect(parallel.state.maxActive).toBeLessThanOrEqual(
      ACEX_GEOMETRY_CHUNK_FETCH_CONCURRENCY
    )
    expect(progresses).toEqual(pkg.manifest.chunks.map((_, index) => index + 1))
    expect(loaded.layouts[0]?.lineBatches.length).toBe(12)
    expect(loaded.layouts[0]?.meshBatches.length).toBe(1)

    // fetchConcurrency: 1 fully serializes downloads.
    const serial = buildTrackingFetch()
    await acexHtmlLoadPackage({
      manifestUrl: 'https://cdn.example/drawing.acex.json',
      fetchImpl: serial.fetchImpl,
      loadOsnap: false,
      fetchConcurrency: 1
    })
    expect(serial.state.maxActive).toBe(1)
  })

  it('prefetcher keeps the download window full and consumes in order', async () => {
    const items = [0, 1, 2, 3]
    const deferred = items.map(() => {
      let resolve!: (value: Uint8Array) => void
      const promise = new Promise<Uint8Array>(res => {
        resolve = res
      })
      return { promise, resolve }
    })
    let active = 0
    let maxActive = 0
    const prefetcher = acexHtmlCreateOrderedBytePrefetcher(items, 3, async item => {
      active += 1
      maxActive = Math.max(maxActive, active)
      try {
        return await deferred[item]!.promise
      } finally {
        active -= 1
      }
    })
    // Window of three launches on startup.
    await Promise.resolve()
    await Promise.resolve()
    expect(maxActive).toBe(3)

    const first = prefetcher.next()
    // Items 2 and 1 finish before item 0.
    deferred[2]!.resolve(Uint8Array.of(22))
    deferred[1]!.resolve(Uint8Array.of(11))
    await Promise.resolve()
    let settled = false
    void first.then(() => {
      settled = true
    })
    await Promise.resolve()
    expect(settled).toBe(false)

    deferred[0]!.resolve(Uint8Array.of(0))
    const a = await first
    expect(a).not.toBeNull()
    expect(a!.index).toBe(0)
    // Consuming item 0 slides the window to launch item 3.
    const b = await prefetcher.next()
    expect(b?.index).toBe(1)
    expect(b?.bytes[0]).toBe(11)
    const c = await prefetcher.next()
    expect(c?.index).toBe(2)
    expect(c?.bytes[0]).toBe(22)

    let thirdSettled = false
    const last = prefetcher.next()
    void last.then(() => {
      thirdSettled = true
    })
    await Promise.resolve()
    expect(thirdSettled).toBe(false)
    deferred[3]!.resolve(Uint8Array.of(33))
    const d = await last
    expect(d?.index).toBe(3)
    expect(d?.bytes[0]).toBe(33)
    expect(await prefetcher.next()).toBeNull()
  })

  it('never fetches when the item list is empty', async () => {
    let calls = 0
    const prefetcher = acexHtmlCreateOrderedBytePrefetcher([], 6, async () => {
      calls += 1
      return new Uint8Array()
    })
    // Let the startup launch window settle; no fetch may fire.
    await Promise.resolve()
    await Promise.resolve()
    expect(calls).toBe(0)
    expect(await prefetcher.next()).toBeNull()
    expect(calls).toBe(0)
  })
})
