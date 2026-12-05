import { strToU8 } from 'fflate'

import {
  acexHtmlEstimateLineBatchBytes,
  acexHtmlEstimateMeshBatchBytes
} from './AcExHtmlBatchBinaryCodec.js'
import {
  acexHtmlEncodeChunkBinary,
  acexHtmlEncodeChunkGzip,
  acexHtmlEncodeChunkGzipAsync,
  type AcExHtmlGeometryChunk} from './AcExHtmlChunkBinaryCodec.js'
import { acexHtmlSplitLineBatch, acexHtmlSplitMeshBatch } from './AcExHtmlGeometryBatchSplit.js'
import type { AcExHtmlHostBridgeConfig } from './AcExHtmlHostBridge.js'
import {
  acexHtmlEncodeOsnapCatalogBinary,
  acexHtmlEncodeOsnapCatalogGzip,
  acexHtmlEncodeOsnapCatalogGzipAsync,
  acexHtmlSplitOsnapPrimitives
} from './AcExHtmlOsnapCatalogCodec.js'
import { ACEX_DEFAULT_MANIFEST_FILE } from './AcExHtmlPackageBootstrap.js'
import { acexHtmlPackHtmlPackage } from './AcExHtmlPackager.js'
import {
  ACEX_DEFAULT_CHUNK_MAX_BYTES,
  ACEX_MAX_GEOMETRY_BATCH_BYTES,
  ACEX_PACKAGE_VERSION,
  ACEX_SNAPSHOT_VERSION,
  type AcExHtmlPackageChunkRef,
  type AcExHtmlPackageFiles,
  type AcExHtmlPackageLayoutRef,
  type AcExHtmlPackageManifest,
  type AcExHtmlPackageOsnapChunkRef
} from './AcExHtmlPackageTypes.js'
import type {
  AcExHtmlLayoutSnapshot,
  AcExHtmlLineBatch,
  AcExHtmlMeshBatch,
  AcExHtmlSnapshot
} from './AcExHtmlSnapshotTypes.js'

export interface AcExHtmlBuildPackageOptions {
  /** Inline viewer runtime IIFE source. */
  viewerRuntime: string
  /**
   * Optional stem retained for API compatibility. Multi-file packages always
   * write {@link ACEX_DEFAULT_MANIFEST_FILE} so `viewer.html` stays generic.
   */
  baseName?: string
  /** Max uncompressed ACEC bytes per geometry chunk. */
  maxChunkBytes?: number
  /**
   * Max uncompressed bytes of one line/mesh batch piece.
   * Oversized layer batches are split so chunks can paint progressively.
   * Defaults to {@link ACEX_MAX_GEOMETRY_BATCH_BYTES}.
   */
  maxBatchBytes?: number
  /**
   * Max estimated uncompressed ACEO bytes per OSNAP chunk.
   * Defaults to {@link AcExHtmlBuildPackageOptions.maxChunkBytes} so geometry and
   * OSNAP files share the same size budget.
   */
  maxOsnapChunkBytes?: number
  /**
   * When `true` (default), geometry/OSNAP chunks are gzip-compressed
   * (`.acex.gz` / `.osnap.gz`). When `false`, raw ACEC/ACEO bytes are written
   * (`.acex` / `.osnap`) and the outer zip may still deflate them.
   */
  compressChunks?: boolean
  /**
   * Optional relative or absolute manifest URL embedded in the shell HTML.
   * When omitted, the shell stays generic and probes
   * `./drawing.acex.json` at runtime.
   */
  manifestUrl?: string
  /** Opt-in trusted parent for the embedded viewer host bridge. */
  hostBridge?: AcExHtmlHostBridgeConfig
}

interface GeometrySlice {
  lineBatches: AcExHtmlLineBatch[]
  meshBatches: AcExHtmlMeshBatch[]
  estimatedBytes: number
}

/**
 * Splits a layout's batches into slices that stay under `maxChunkBytes`.
 *
 * Oversized single-layer batches are first cut at `maxBatchBytes` so a busy
 * layer can download, inflate, and paint in pieces instead of one long task.
 * Empty layouts still produce one empty slice so the layout remains addressable.
 */
export function acexHtmlSplitLayoutIntoSlices(
  layout: AcExHtmlLayoutSnapshot,
  maxChunkBytes: number,
  maxBatchBytes: number = ACEX_MAX_GEOMETRY_BATCH_BYTES
): GeometrySlice[] {
  const slices: GeometrySlice[] = []
  let current: GeometrySlice = {
    lineBatches: [],
    meshBatches: [],
    estimatedBytes: 64
  }

  const flush = () => {
    if (
      current.lineBatches.length === 0 &&
      current.meshBatches.length === 0 &&
      slices.length > 0
    ) {
      return
    }
    slices.push(current)
    current = { lineBatches: [], meshBatches: [], estimatedBytes: 64 }
  }

  const pushLine = (batch: AcExHtmlLineBatch) => {
    const size = acexHtmlEstimateLineBatchBytes(batch)
    if (
      current.estimatedBytes + size > maxChunkBytes &&
      (current.lineBatches.length > 0 || current.meshBatches.length > 0)
    ) {
      flush()
    }
    current.lineBatches.push(batch)
    current.estimatedBytes += size
  }

  const pushMesh = (batch: AcExHtmlMeshBatch) => {
    const size = acexHtmlEstimateMeshBatchBytes(batch)
    if (
      current.estimatedBytes + size > maxChunkBytes &&
      (current.lineBatches.length > 0 || current.meshBatches.length > 0)
    ) {
      flush()
    }
    current.meshBatches.push(batch)
    current.estimatedBytes += size
  }

  const batchBudget = Math.min(maxChunkBytes, maxBatchBytes)

  for (const batch of layout.lineBatches) {
    for (const piece of acexHtmlSplitLineBatch(batch, batchBudget)) {
      pushLine(piece)
    }
  }
  for (const batch of layout.meshBatches) {
    for (const piece of acexHtmlSplitMeshBatch(batch, batchBudget)) {
      pushMesh(piece)
    }
  }

  if (
    slices.length === 0 ||
    current.lineBatches.length > 0 ||
    current.meshBatches.length > 0
  ) {
    flush()
  }

  if (slices.length === 0) {
    slices.push({ lineBatches: [], meshBatches: [], estimatedBytes: 64 })
  }

  return slices
}

export type AcExHtmlBuildPackageDataOptions = Omit<
  AcExHtmlBuildPackageOptions,
  'viewerRuntime' | 'manifestUrl'
>

type GzipJob =
  | {
      kind: 'geometry'
      id: string
      href: string
      layoutBtrId: string
      lineBatchCount: number
      meshBatchCount: number
      chunk: AcExHtmlGeometryChunk
    }
  | {
      kind: 'osnap'
      id: string
      href: string
      layoutBtrId: string
      primitiveCount: number
      primitives: NonNullable<AcExHtmlLayoutSnapshot['osnap']>['primitives']
    }

function collectPackageJobs(
  snapshot: AcExHtmlSnapshot,
  options: AcExHtmlBuildPackageDataOptions
): {
  jobs: GzipJob[]
  layoutRefs: AcExHtmlPackageLayoutRef[]
  layoutIndexByBtrId: Map<string, number>
  manifestFileName: string
  compressChunks: boolean
} {
  if (snapshot.version !== ACEX_SNAPSHOT_VERSION) {
    throw new Error(`Unsupported snapshot version: ${snapshot.version}`)
  }

  const maxChunkBytes = options.maxChunkBytes ?? ACEX_DEFAULT_CHUNK_MAX_BYTES
  const maxBatchBytes = options.maxBatchBytes ?? ACEX_MAX_GEOMETRY_BATCH_BYTES
  const maxOsnapChunkBytes = options.maxOsnapChunkBytes ?? maxChunkBytes
  const compressChunks = options.compressChunks !== false
  const geometryExt = compressChunks ? 'acex.gz' : 'acex'
  const osnapExt = compressChunks ? 'osnap.gz' : 'osnap'
  const manifestFileName = ACEX_DEFAULT_MANIFEST_FILE

  const orderedLayouts = orderLayoutsForExport(
    snapshot.layouts,
    snapshot.activeLayoutBtrId
  )

  const jobs: GzipJob[] = []
  const layoutRefs: AcExHtmlPackageLayoutRef[] = []
  const layoutIndexByBtrId = new Map<string, number>()

  orderedLayouts.forEach((layout, layoutIndex) => {
    layoutIndexByBtrId.set(layout.btrId, layoutIndex)
    const slices = acexHtmlSplitLayoutIntoSlices(layout, maxChunkBytes, maxBatchBytes)
    const chunkIds: string[] = []

    slices.forEach((slice, sliceIndex) => {
      const id = `L${layoutIndex}-${String(sliceIndex).padStart(3, '0')}`
      const href = `chunks/${id}.${geometryExt}`
      chunkIds.push(id)
      jobs.push({
        kind: 'geometry',
        id,
        href,
        layoutBtrId: layout.btrId,
        lineBatchCount: slice.lineBatches.length,
        meshBatchCount: slice.meshBatches.length,
        chunk: {
          version: ACEX_SNAPSHOT_VERSION,
          layoutBtrId: layout.btrId,
          lineBatches: slice.lineBatches,
          meshBatches: slice.meshBatches
        }
      })
    })

    const layoutRef: AcExHtmlPackageLayoutRef = {
      btrId: layout.btrId,
      name: layout.name,
      isModelSpace: layout.isModelSpace,
      viewports: layout.viewports,
      ...(layout.savedView ? { savedView: layout.savedView } : {}),
      ...(layout.fitExtents ? { fitExtents: layout.fitExtents } : {}),
      chunkIds
    }

    const osnapPrimitives = layout.osnap?.primitives
    if (osnapPrimitives && osnapPrimitives.length > 0) {
      const osnapSlices = acexHtmlSplitOsnapPrimitives(
        osnapPrimitives,
        maxOsnapChunkBytes
      )
      const osnapChunkIds: string[] = []
      osnapSlices.forEach((primitives, sliceIndex) => {
        const id = `L${layoutIndex}-osnap-${String(sliceIndex).padStart(3, '0')}`
        const href = `chunks/${id}.${osnapExt}`
        osnapChunkIds.push(id)
        jobs.push({
          kind: 'osnap',
          id,
          href,
          layoutBtrId: layout.btrId,
          primitiveCount: primitives.length,
          primitives
        })
      })
      layoutRef.osnapChunkIds = osnapChunkIds
    }

    layoutRefs.push(layoutRef)
  })

  return { jobs, layoutRefs, layoutIndexByBtrId, manifestFileName, compressChunks }
}

function assemblePackageData(
  snapshot: AcExHtmlSnapshot,
  layoutRefs: AcExHtmlPackageLayoutRef[],
  layoutIndexByBtrId: Map<string, number>,
  manifestFileName: string,
  encoded: Array<{
    job: GzipJob
    uncompressedByteLength: number
    compressed: Uint8Array
  }>
): Omit<AcExHtmlPackageFiles, 'html'> {
  const chunkRefs: AcExHtmlPackageChunkRef[] = []
  const osnapChunkRefs: AcExHtmlPackageOsnapChunkRef[] = []
  const files: AcExHtmlPackageFiles['files'] = []

  for (const entry of encoded) {
    const { job, uncompressedByteLength, compressed } = entry
    files.push({ path: job.href, bytes: compressed })
    if (job.kind === 'geometry') {
      chunkRefs.push({
        id: job.id,
        href: job.href,
        layoutBtrId: job.layoutBtrId,
        byteLength: uncompressedByteLength,
        compressedByteLength: compressed.byteLength,
        lineBatchCount: job.lineBatchCount,
        meshBatchCount: job.meshBatchCount
      })
    } else {
      osnapChunkRefs.push({
        id: job.id,
        href: job.href,
        layoutBtrId: job.layoutBtrId,
        byteLength: uncompressedByteLength,
        compressedByteLength: compressed.byteLength,
        primitiveCount: job.primitiveCount
      })
    }
  }

  const layoutsInOriginalOrder = snapshot.layouts.map(layout => {
    const index = layoutIndexByBtrId.get(layout.btrId)!
    return layoutRefs[index]!
  })

  const activeChunkIds = new Set(
    layoutsInOriginalOrder.find(l => l.btrId === snapshot.activeLayoutBtrId)
      ?.chunkIds ?? []
  )
  const orderedChunks = [
    ...chunkRefs.filter(c => activeChunkIds.has(c.id)),
    ...chunkRefs.filter(c => !activeChunkIds.has(c.id))
  ]

  const activeOsnapIds = new Set(
    layoutsInOriginalOrder.find(l => l.btrId === snapshot.activeLayoutBtrId)
      ?.osnapChunkIds ?? []
  )
  const orderedOsnapChunks = [
    ...osnapChunkRefs.filter(c => activeOsnapIds.has(c.id)),
    ...osnapChunkRefs.filter(c => !activeOsnapIds.has(c.id))
  ]

  const manifest: AcExHtmlPackageManifest = {
    format: 'acex-package',
    packageVersion: ACEX_PACKAGE_VERSION,
    snapshotVersion: ACEX_SNAPSHOT_VERSION,
    meta: snapshot.meta,
    layers: snapshot.layers,
    activeLayoutBtrId: snapshot.activeLayoutBtrId,
    layouts: layoutsInOriginalOrder,
    chunks: orderedChunks,
    ...(orderedOsnapChunks.length > 0
      ? { osnapChunks: orderedOsnapChunks }
      : {})
  }

  const manifestJson = `${JSON.stringify(manifest)}\n`
  files.unshift({
    path: manifestFileName,
    bytes: strToU8(manifestJson)
  })

  return {
    manifest,
    manifestFileName,
    files
  }
}

/**
 * Encodes one chunk and keeps only its uncompressed length for the manifest.
 * The uncompressed bytes are dropped so concurrent exports do not retain both
 * copies.
 */
function encodePackageJob(
  job: GzipJob,
  compressChunks: boolean
): {
  job: GzipJob
  uncompressedByteLength: number
  compressed: Uint8Array
} {
  if (job.kind === 'geometry') {
    if (!compressChunks) {
      const uncompressed = acexHtmlEncodeChunkBinary(job.chunk)
      return {
        job,
        uncompressedByteLength: uncompressed.byteLength,
        compressed: uncompressed
      }
    }
    const { uncompressed, compressed } = acexHtmlEncodeChunkGzip(job.chunk)
    return {
      job,
      uncompressedByteLength: uncompressed.byteLength,
      compressed
    }
  }
  if (!compressChunks) {
    const uncompressed = acexHtmlEncodeOsnapCatalogBinary({
      primitives: job.primitives
    })
    return {
      job,
      uncompressedByteLength: uncompressed.byteLength,
      compressed: uncompressed
    }
  }
  const { uncompressed, compressed } = acexHtmlEncodeOsnapCatalogGzip({
    primitives: job.primitives
  })
  return {
    job,
    uncompressedByteLength: uncompressed.byteLength,
    compressed
  }
}

async function encodePackageJobAsync(
  job: GzipJob,
  compressChunks: boolean
): Promise<{
  job: GzipJob
  uncompressedByteLength: number
  compressed: Uint8Array
}> {
  if (job.kind === 'geometry') {
    if (!compressChunks) {
      const uncompressed = acexHtmlEncodeChunkBinary(job.chunk)
      return {
        job,
        uncompressedByteLength: uncompressed.byteLength,
        compressed: uncompressed
      }
    }
    const { uncompressed, compressed } = await acexHtmlEncodeChunkGzipAsync(job.chunk)
    return {
      job,
      uncompressedByteLength: uncompressed.byteLength,
      compressed
    }
  }
  if (!compressChunks) {
    const uncompressed = acexHtmlEncodeOsnapCatalogBinary({
      primitives: job.primitives
    })
    return {
      job,
      uncompressedByteLength: uncompressed.byteLength,
      compressed: uncompressed
    }
  }
  const { uncompressed, compressed } = await acexHtmlEncodeOsnapCatalogGzipAsync({
    primitives: job.primitives
  })
  return {
    job,
    uncompressedByteLength: uncompressed.byteLength,
    compressed
  }
}

export function acexHtmlBuildPackageData(
  snapshot: AcExHtmlSnapshot,
  options: AcExHtmlBuildPackageDataOptions = {}
): Omit<AcExHtmlPackageFiles, 'html'> {
  const {
    jobs,
    layoutRefs,
    layoutIndexByBtrId,
    manifestFileName,
    compressChunks
  } = collectPackageJobs(snapshot, options)
  const encoded = jobs.map(job => encodePackageJob(job, compressChunks))
  return assemblePackageData(
    snapshot,
    layoutRefs,
    layoutIndexByBtrId,
    manifestFileName,
    encoded
  )
}

/**
 * Async package data build that gzip-encodes chunks in parallel when compression
 * is enabled.
 */
export async function acexHtmlBuildPackageDataAsync(
  snapshot: AcExHtmlSnapshot,
  options: AcExHtmlBuildPackageDataOptions = {}
): Promise<Omit<AcExHtmlPackageFiles, 'html'>> {
  const {
    jobs,
    layoutRefs,
    layoutIndexByBtrId,
    manifestFileName,
    compressChunks
  } = collectPackageJobs(snapshot, options)
  const encoded = await Promise.all(
    jobs.map(job => encodePackageJobAsync(job, compressChunks))
  )
  return assemblePackageData(
    snapshot,
    layoutRefs,
    layoutIndexByBtrId,
    manifestFileName,
    encoded
  )
}

/**
 * Builds a multi-file ACEX package from an in-memory {@link AcExHtmlSnapshot}.
 * Active layout chunks are listed first so hosts can prioritize first paint.
 */
export function acexHtmlBuildPackage(
  snapshot: AcExHtmlSnapshot,
  options: AcExHtmlBuildPackageOptions
): AcExHtmlPackageFiles {
  const data = acexHtmlBuildPackageData(snapshot, options)
  const html = acexHtmlPackHtmlPackage(snapshot, {
    title: snapshot.meta.title,
    viewerRuntime: options.viewerRuntime,
    hostBridge: options.hostBridge,
    ...(options.manifestUrl ? { manifestUrl: options.manifestUrl } : {})
  })
  return {
    html,
    manifest: data.manifest,
    manifestFileName: data.manifestFileName,
    files: [{ path: 'viewer.html', bytes: strToU8(html) }, ...data.files]
  }
}

/**
 * Async multi-file package build with parallel chunk gzip.
 */
export async function acexHtmlBuildPackageAsync(
  snapshot: AcExHtmlSnapshot,
  options: AcExHtmlBuildPackageOptions
): Promise<AcExHtmlPackageFiles> {
  const data = await acexHtmlBuildPackageDataAsync(snapshot, options)
  const html = acexHtmlPackHtmlPackage(snapshot, {
    title: snapshot.meta.title,
    viewerRuntime: options.viewerRuntime,
    hostBridge: options.hostBridge,
    ...(options.manifestUrl ? { manifestUrl: options.manifestUrl } : {})
  })
  return {
    html,
    manifest: data.manifest,
    manifestFileName: data.manifestFileName,
    files: [{ path: 'viewer.html', bytes: strToU8(html) }, ...data.files]
  }
}

function orderLayoutsForExport(
  layouts: AcExHtmlLayoutSnapshot[],
  activeLayoutBtrId: string
): AcExHtmlLayoutSnapshot[] {
  const active = layouts.find(l => l.btrId === activeLayoutBtrId)
  const rest = layouts.filter(l => l.btrId !== activeLayoutBtrId)
  return active ? [active, ...rest] : [...layouts]
}
