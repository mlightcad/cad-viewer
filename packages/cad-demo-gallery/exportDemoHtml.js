#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { unzipSync } from 'fflate'

import { exportFileToHtml } from '@mlightcad/cad-html-exporter'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '../..')
const cliPath = path.resolve(
  rootDir,
  'packages/cad-simple-viewer-cli/dist/cli.js'
)
const singleScriptPath = path.resolve(
  rootDir,
  'packages/cad-simple-viewer-cli/examples/export-html.scr'
)
const multiScriptPath = path.resolve(
  rootDir,
  'packages/cad-simple-viewer-cli/examples/export-html-multi.scr'
)
const outputDir = path.resolve(__dirname, './public/self-contained-html')
const singleHtmlPath = path.join(outputDir, 'canteen.html')
const bridgeHtmlPath = path.join(outputDir, 'canteen-bridge.html')
const multiZipPath = path.join(outputDir, 'canteen.zip')
const multiExtractDir = path.join(outputDir, 'canteen-progressive')
const multiViewerPath = path.join(multiExtractDir, 'viewer.html')
// Prefer GitHub raw for CI reliability — jsDelivr occasionally returns 403
// for this binary (same fallback idea as nodeFontLoader fonts.json).
const dwgUrls = [
  'https://raw.githubusercontent.com/mlightcad/cad-data/main/data/canteen.dwg',
  'https://cdn.jsdelivr.net/gh/mlightcad/cad-data@main/data/canteen.dwg'
]
const dwgPath = path.join(outputDir, 'canteen.dwg')
const hostBridgeParentOrigin = process.env.HOST_BRIDGE_PARENT_ORIGIN?.trim()

if (!fs.existsSync(cliPath)) {
  console.error(
    'cad-simple-viewer-cli is not built. Run "pnpm build" from the repo root first.'
  )
  process.exit(1)
}

for (const scriptPath of [singleScriptPath, multiScriptPath]) {
  if (!fs.existsSync(scriptPath)) {
    console.error(`Export script not found: ${scriptPath}`)
    process.exit(1)
  }
}

await fs.promises.mkdir(outputDir, { recursive: true })

// Remove prior demo artifacts so the CLI does not write canteen-2.html / .zip
// when the expected names already exist.
for (const stale of [
  singleHtmlPath,
  bridgeHtmlPath,
  multiZipPath,
  multiExtractDir
]) {
  await fs.promises.rm(stale, { recursive: true, force: true })
}

async function downloadSampleDwg(destPath) {
  const errors = []
  for (const url of dwgUrls) {
    console.log(`Downloading sample drawing from ${url}`)
    try {
      const response = await fetch(url)
      if (!response.ok) {
        errors.push(`${url} → ${response.status} ${response.statusText}`)
        continue
      }
      const bytes = Buffer.from(await response.arrayBuffer())
      if (bytes.length === 0) {
        errors.push(`${url} → empty body`)
        continue
      }
      await fs.promises.writeFile(destPath, bytes)
      return
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      errors.push(`${url} → ${message}`)
    }
  }
  throw new Error(`Failed to download canteen.dwg:\n  ${errors.join('\n  ')}`)
}

if (!fs.existsSync(dwgPath)) {
  await downloadSampleDwg(dwgPath)
}

function runExport(scriptPath, label) {
  console.log(`${label}…`)
  const { status, error } = spawnSync(
    process.execPath,
    [
      cliPath,
      '-i',
      dwgPath,
      '-s',
      scriptPath,
      '-o',
      outputDir,
      '--mode',
      'read',
      '--locale',
      'en'
    ],
    {
      stdio: 'inherit',
      env: process.env
    }
  )

  if (error) {
    console.error(error)
    process.exit(1)
  }

  if (status !== 0) {
    process.exit(status ?? 1)
  }
}

/**
 * Unzips an ACEX package archive into `destDir` so static hosts (GitHub Pages)
 * can serve viewer.html + progressive chunks without a zip download step.
 */
async function extractPackageZip(zipPath, destDir) {
  const zipBytes = new Uint8Array(await fs.promises.readFile(zipPath))
  const entries = unzipSync(zipBytes)

  await fs.promises.rm(destDir, { recursive: true, force: true })
  await fs.promises.mkdir(destDir, { recursive: true })

  for (const [entryPath, data] of Object.entries(entries)) {
    // Match cad-html-plugin isSafeZipPath: reject traversal, abs paths, and
    // non-[A-Za-z0-9._-] segments (also skips directory-only zip entries).
    const parts = entryPath.split('/')
    if (
      !entryPath ||
      entryPath.endsWith('/') ||
      entryPath.startsWith('/') ||
      entryPath.includes('\\') ||
      entryPath.includes('\0') ||
      !parts.every(
        part =>
          part.length > 0 &&
          part !== '.' &&
          part !== '..' &&
          /^[A-Za-z0-9._-]+$/.test(part)
      )
    ) {
      throw new Error(`Unsafe path in package archive: ${entryPath}`)
    }
    const destPath = path.join(destDir, entryPath)
    await fs.promises.mkdir(path.dirname(destPath), { recursive: true })
    await fs.promises.writeFile(destPath, data)
  }
}

runExport(singleScriptPath, 'Exporting self-contained HTML demo')

if (!fs.existsSync(singleHtmlPath)) {
  console.error(`Expected output missing: ${singleHtmlPath}`)
  process.exit(1)
}
console.log(`Wrote ${singleHtmlPath}`)

runExport(multiScriptPath, 'Exporting multi-file progressive package zip')

if (!fs.existsSync(multiZipPath)) {
  console.error(`Expected output missing: ${multiZipPath}`)
  process.exit(1)
}
console.log(`Wrote ${multiZipPath}`)

console.log('Extracting progressive package for static hosting…')
await extractPackageZip(multiZipPath, multiExtractDir)

if (!fs.existsSync(multiViewerPath)) {
  console.error(`Expected output missing: ${multiViewerPath}`)
  process.exit(1)
}
console.log(`Wrote ${multiViewerPath}`)

if (!hostBridgeParentOrigin) {
  console.error(
    'HOST_BRIDGE_PARENT_ORIGIN is required for the host-bridge demo HTML.\n' +
      '  CI / GitHub Pages: HOST_BRIDGE_PARENT_ORIGIN=https://mlightcad.com\n' +
      '                    (github.io redirects there; browser origin is mlightcad.com)\n' +
      '  Local serve:       HOST_BRIDGE_PARENT_ORIGIN=http://localhost:3000'
  )
  process.exit(1)
}

console.log(
  `Exporting host-bridge HTML demo (parentOrigin=${hostBridgeParentOrigin})…`
)
await exportFileToHtml(dwgPath, bridgeHtmlPath, {
  exportFormat: 'single',
  viewerMode: 'measure',
  title: 'Canteen (host bridge)',
  hostBridge: { parentOrigin: hostBridgeParentOrigin }
})

if (!fs.existsSync(bridgeHtmlPath)) {
  console.error(`Expected output missing: ${bridgeHtmlPath}`)
  process.exit(1)
}
console.log(`Wrote ${bridgeHtmlPath}`)
