import {
  acexHtmlAppendPackagePreview,
  acexHtmlBuildPackageAsync,
  acexHtmlEncodeSnapshot,
  acexHtmlNormalizeHostBridgeConfig,
  acexHtmlPackHtml,
  acexHtmlPackHtmlEmbeddedPackage,
  acexHtmlProtectEncodedSnapshot,
  acexHtmlResolveExpiresAt,
  acexHtmlShouldEmbedChunks,
  type AcExHtmlSnapshot
} from '@mlightcad/cad-html-core'

import {
  type AcExHtmlExporterOptions,
  type AcExHtmlExportResult,
  resolveAcExHtmlPackageBuildOptions
} from './exportOptions.js'
import { loadViewerRuntime } from './loadViewerRuntime.js'
import { installNodeSnapshotCompressor } from './nodeGzip.js'
import { zipPackageEntries } from './nodeZip.js'

/**
 * Packs a snapshot into HTML or a multi-file zip using the shared core APIs.
 *
 * @param previewJpeg - Optional drawing thumbnail JPEG for multi-file packages
 *   (`preview.jpg` next to `viewer.html`). Ignored for single-file HTML.
 */
export async function packSnapshot(
  snapshot: AcExHtmlSnapshot,
  options: AcExHtmlExporterOptions = {},
  baseName = 'drawing',
  previewJpeg?: Uint8Array
): Promise<AcExHtmlExportResult> {
  installNodeSnapshotCompressor()
  const viewerRuntime = await loadViewerRuntime(options.viewerRuntimePath)
  const exportFormat = options.exportFormat === 'multi' ? 'multi' : 'single'
  const hostBridge =
    options.hostBridge === undefined
      ? undefined
      : acexHtmlNormalizeHostBridgeConfig(options.hostBridge)

  if (exportFormat === 'multi') {
    const packageBuild = resolveAcExHtmlPackageBuildOptions(options)
    const pkg = await acexHtmlBuildPackageAsync(snapshot, {
      viewerRuntime,
      baseName,
      hostBridge,
      ...packageBuild
    })
    const files = acexHtmlAppendPackagePreview(pkg.files, previewJpeg)
    if (options.zipPackage === false) {
      return {
        kind: 'directory',
        files,
        fileName: baseName
      }
    }
    const zipBytes = await zipPackageEntries(files)
    return {
      kind: 'zip',
      zipBytes,
      fileName: `${baseName}.zip`
    }
  }

  const expiresAt = acexHtmlResolveExpiresAt(
    options.expiryDays ?? 'never',
    Date.now(),
    options.expiresAt
  )

  let html: string
  if (acexHtmlShouldEmbedChunks(snapshot)) {
    html = await acexHtmlPackHtmlEmbeddedPackage(snapshot, {
      title: snapshot.meta.title,
      viewerRuntime,
      expiresAt,
      password: options.password || undefined,
      hostBridge
    })
  } else {
    const protectedSnapshot = await acexHtmlProtectEncodedSnapshot(
      acexHtmlEncodeSnapshot(snapshot),
      {
        expiresAt,
        password: options.password || undefined
      }
    )
    html = acexHtmlPackHtml(snapshot, {
      title: snapshot.meta.title,
      viewerRuntime,
      encoded: protectedSnapshot.encoded,
      accessManifest: protectedSnapshot.manifest,
      hostBridge
    })
  }

  return {
    kind: 'html',
    html,
    fileName: `${baseName}.html`
  }
}
