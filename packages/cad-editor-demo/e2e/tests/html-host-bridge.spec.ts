import { readFileSync } from 'node:fs'
import { createServer, type Server } from 'node:http'

import { expect, type Page, test } from '@playwright/test'

import {
  ACEX_HTML_HOST_BRIDGE_CHANNEL,
  ACEX_HTML_HOST_BRIDGE_VERSION,
  ACEX_SNAPSHOT_VERSION,
  acexHtmlBuildAccessManifest,
  acexHtmlBuildPackage,
  acexHtmlEncodeSnapshot,
  type AcExHtmlHostCommand,
  type AcExHtmlHostResponse,
  type AcExHtmlHostState,
  acexHtmlPackHtml,
  acexHtmlPackHtmlEmbeddedPackage,
  acexHtmlProtectEncodedSnapshot,
  type AcExHtmlSnapshot
} from '../../../cad-html-core/lib/index.js'

declare global {
  interface Window {
    bridgeMessages: AcExHtmlHostResponse[]
  }
}

test.use({ actionTimeout: 8000 })

type ServedFile = {
  contentType: string
  body: string | Uint8Array
}

let hostServer: Server
let viewerServer: Server
let otherHostServer: Server
let hostOrigin: string
let viewerOrigin: string
let otherHostOrigin: string
let paperChunkPath: string
let delayedOsnapPath: string
let viewerRuntime: string
let failPaperChunk = false
let serial = 0
const files = new Map<string, ServedFile>()

const runtimePath = new URL(
  '../../../cad-html-plugin/dist/viewer-runtime.iife.js',
  import.meta.url
)

function snapshot(
  viewerMode: 'view' | 'measure' = 'measure',
  exportLayouts = true
): AcExHtmlSnapshot {
  const model = {
    btrId: 'model',
    name: 'Model',
    isModelSpace: true,
    lineBatches: [
      {
        layer: '0',
        color: 0xffffff,
        offset: [0, 0, 0] as [number, number, number],
        positions: Float32Array.from([0, 0, 0, 100, 100, 0])
      },
      {
        layer: 'Walls',
        color: 0xff0000,
        offset: [0, 0, 0] as [number, number, number],
        positions: Float32Array.from([0, 100, 0, 100, 0, 0])
      }
    ],
    meshBatches: []
  }
  const paper = {
    btrId: 'paper',
    name: 'Layout 1',
    isModelSpace: false,
    lineBatches: [
      {
        layer: '0',
        color: 0xffffff,
        offset: [0, 0, 0] as [number, number, number],
        positions: Float32Array.from([0, 0, 0, 50, 50, 0])
      }
    ],
    meshBatches: []
  }
  return {
    version: ACEX_SNAPSHOT_VERSION,
    meta: {
      title: 'Bridge test',
      createdAt: '2026-01-01T00:00:00.000Z',
      extents: { minX: 0, minY: 0, maxX: 100, maxY: 100 },
      viewExtents: { minX: 0, minY: 0, maxX: 100, maxY: 100 },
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
      viewerMode,
      exportLayouts
    },
    layers: [
      { name: '0', color: 0xffffff, visible: true },
      { name: 'Walls', color: 0xff0000, visible: true }
    ],
    layouts: exportLayouts ? [model, paper] : [model],
    activeLayoutBtrId: 'model'
  }
}

async function listen(server: Server): Promise<string> {
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
  const address = server.address()
  if (!address || typeof address === 'string') {
    throw new Error('HTTP server did not start')
  }
  return `http://127.0.0.1:${address.port}`
}

function hostPage(url: string): string {
  const params = new URL(url, hostOrigin).searchParams
  const viewer = params.get('viewer') ?? 'measure.html'
  const toolbar = params.get('toolbar') === 'native' ? '' : '?toolbar=host'
  return `<!doctype html>
<iframe id="viewer" src="${viewerOrigin}/${viewer}${toolbar}" style="width:800px;height:600px"></iframe>
<script>
window.bridgeMessages = []
window.addEventListener('message', event => {
  const frame = document.getElementById('viewer')
  if (event.source === frame.contentWindow && event.origin === ${JSON.stringify(viewerOrigin)}) {
    window.bridgeMessages.push(event.data)
  }
})
</script>`
}

test.beforeAll(async () => {
  hostServer = createServer((request, response) => {
    response.setHeader('content-type', 'text/html')
    response.end(hostPage(request.url ?? '/'))
  })
  otherHostServer = createServer((request, response) => {
    response.setHeader('content-type', 'text/html')
    response.end(hostPage(request.url ?? '/'))
  })
  viewerServer = createServer((request, response) => {
    const path = new URL(request.url ?? '/', viewerOrigin).pathname
    const file = files.get(path)
    if (!file) {
      response.writeHead(404).end()
      return
    }
    response.setHeader('content-type', file.contentType)
    if (path === paperChunkPath && failPaperChunk) {
      response.writeHead(503).end('Unavailable')
    } else if (path === delayedOsnapPath) {
      setTimeout(() => response.end(file.body), 3000)
    } else if (path === paperChunkPath) {
      setTimeout(() => response.end(file.body), 800)
    } else {
      response.end(file.body)
    }
  })
  hostOrigin = await listen(hostServer)
  viewerOrigin = await listen(viewerServer)
  otherHostOrigin = await listen(otherHostServer)

  viewerRuntime = readFileSync(runtimePath, 'utf8')
  const hostBridge = { parentOrigin: hostOrigin }
  const html = (path: string, body: string) => {
    files.set(path, { contentType: 'text/html', body })
  }
  html(
    '/measure.html',
    acexHtmlPackHtml(snapshot(), { viewerRuntime, hostBridge })
  )
  const orbitSnapshot = snapshot()
  orbitSnapshot.meta.enable3DNavigation = true
  orbitSnapshot.layouts[0]!.lineBatches[0]!.positions = Float32Array.from([
    0, 0, 0, 10, 10, 50
  ])
  orbitSnapshot.layouts[0]!.lineBatches[1]!.positions = Float32Array.from([
    80, 80, 0, 100, 100, 50
  ])
  html(
    '/orbit.html',
    acexHtmlPackHtml(orbitSnapshot, { viewerRuntime, hostBridge })
  )
  html(
    '/view.html',
    acexHtmlPackHtml(snapshot('view', false), { viewerRuntime, hostBridge })
  )
  html('/standalone.html', acexHtmlPackHtml(snapshot(), { viewerRuntime }))
  html(
    '/embedded.html',
    await acexHtmlPackHtmlEmbeddedPackage(snapshot(), {
      viewerRuntime,
      hostBridge
    })
  )
  const protectedSnapshot = await acexHtmlProtectEncodedSnapshot(
    acexHtmlEncodeSnapshot(snapshot()),
    { expiresAt: null, password: 'bridge-test-password' }
  )
  html(
    '/protected.html',
    acexHtmlPackHtml(snapshot(), {
      viewerRuntime,
      hostBridge,
      encoded: protectedSnapshot.encoded,
      accessManifest: protectedSnapshot.manifest
    })
  )
  const pkg = acexHtmlBuildPackage(snapshot('view'), {
    viewerRuntime,
    hostBridge
  })
  for (const file of pkg.files) {
    files.set(`/multi/${file.path}`, {
      contentType: file.path.endsWith('.html')
        ? 'text/html'
        : file.path.endsWith('.json')
          ? 'application/json'
          : 'application/octet-stream',
      body: file.bytes
    })
  }
  const paperChunk = pkg.manifest.chunks.find(
    chunk => chunk.layoutBtrId === 'paper'
  )
  if (!paperChunk) throw new Error('Missing paper-space chunk')
  paperChunkPath = `/multi/${paperChunk.href}`

  const slowSnapshot = snapshot()
  slowSnapshot.layouts[0]!.osnap = {
    primitives: [
      { kind: 'circle', layer: '0', cx: 50, cy: 50, r: 10, normalSign: 1 }
    ]
  }
  const slowPackage = acexHtmlBuildPackage(slowSnapshot, {
    viewerRuntime,
    hostBridge
  })
  for (const file of slowPackage.files) {
    files.set(`/slow/${file.path}`, {
      contentType: file.path.endsWith('.html')
        ? 'text/html'
        : file.path.endsWith('.json')
          ? 'application/json'
          : 'application/octet-stream',
      body: file.bytes
    })
  }
  const osnapChunk = slowPackage.manifest.osnapChunks?.find(
    chunk => chunk.layoutBtrId === 'model'
  )
  if (!osnapChunk) throw new Error('Missing model-space OSNAP chunk')
  delayedOsnapPath = `/slow/${osnapChunk.href}`
})

test.afterAll(async () => {
  await Promise.all(
    [hostServer, viewerServer, otherHostServer].map(
      server => new Promise<void>(resolve => server.close(() => resolve()))
    )
  )
})

async function hello(page: Page) {
  await page.evaluate(
    ({ channel, version, origin }) => {
      const frame = document.querySelector<HTMLIFrameElement>('#viewer')
      if (!frame?.contentWindow) throw new Error('Missing viewer iframe')
      frame.contentWindow.postMessage(
        { channel, version, type: 'hello' },
        origin
      )
    },
    {
      channel: ACEX_HTML_HOST_BRIDGE_CHANNEL,
      version: ACEX_HTML_HOST_BRIDGE_VERSION,
      origin: viewerOrigin
    }
  )
}

async function command(
  page: Page,
  operation: AcExHtmlHostCommand,
  requestId = `test-${++serial}`
): Promise<AcExHtmlHostResponse> {
  return page.evaluate(
    ({ channel, version, origin, operation, requestId }) =>
      new Promise<AcExHtmlHostResponse>((resolve, reject) => {
        const frame = document.querySelector<HTMLIFrameElement>('#viewer')
        if (!frame?.contentWindow) {
          reject(new Error('Missing viewer iframe'))
          return
        }
        const timeout = window.setTimeout(() => {
          window.removeEventListener('message', receive)
          reject(new Error(`Timed out waiting for ${requestId}`))
        }, 12_000)
        const receive = (event: MessageEvent<AcExHtmlHostResponse>) => {
          if (
            event.source !== frame.contentWindow ||
            event.origin !== origin ||
            event.data?.channel !== channel ||
            event.data.type !== 'result' ||
            event.data.requestId !== requestId
          ) {
            return
          }
          clearTimeout(timeout)
          window.removeEventListener('message', receive)
          resolve(event.data)
        }
        window.addEventListener('message', receive)
        frame.contentWindow.postMessage(
          { channel, version, type: 'command', requestId, command: operation },
          origin
        )
      }),
    {
      channel: ACEX_HTML_HOST_BRIDGE_CHANNEL,
      version: ACEX_HTML_HOST_BRIDGE_VERSION,
      origin: viewerOrigin,
      operation,
      requestId
    }
  )
}

function success(response: AcExHtmlHostResponse): AcExHtmlHostState {
  if (response.type !== 'result' || !response.ok) {
    throw new Error(`Unexpected host response: ${JSON.stringify(response)}`)
  }
  return response.state
}

async function openHost(
  page: Page,
  viewer = 'measure.html',
  nativeToolbar = false
) {
  const toolbar = nativeToolbar ? '&toolbar=native' : ''
  await page.goto(`${hostOrigin}/?viewer=${viewer}${toolbar}`)
  await expect(
    page.frameLocator('#viewer').locator('#mlcad-canvas-host canvas')
  ).toBeVisible()
  await hello(page)
  await expect
    .poll(async () => {
      const response = await command(page, { type: 'get-state' })
      return success(response).readiness
    })
    .toEqual({ geometry: true, osnap: true })
}

test('keeps hosted exports 2D-only unless 3D navigation is enabled', async ({
  page
}) => {
  await openHost(page, 'measure.html', true)
  const viewer = page.frameLocator('#viewer')
  await expect(viewer.locator('[data-toolbar-item-id="orbit-3d"]')).toHaveCount(
    0
  )
  await expect(viewer.locator('.ml-viewcube-compass')).toHaveCount(0)
})

test('combines host controls with opt-in 3D navigation', async ({ page }) => {
  await openHost(page, 'orbit.html', true)
  const viewer = page.frameLocator('#viewer')
  const orbitButton = viewer.locator('[data-toolbar-item-id="orbit-3d"]')
  const cube = viewer.locator('.ml-viewcube-compass')
  const canvas = viewer.locator('#mlcad-canvas-host canvas')

  await expect(cube).toBeVisible()
  await orbitButton.click()
  await expect(orbitButton).toHaveAttribute('aria-label', '2D View')

  let state = success(await command(page, { type: 'get-state' }))
  const beforeWheel = state.camera.zoom
  await page.evaluate(() => {
    window.bridgeMessages.length = 0
  })
  const bounds = await canvas.boundingBox()
  if (!bounds) throw new Error('Canvas bounds unavailable')
  await page.mouse.move(
    bounds.x + bounds.width / 2,
    bounds.y + bounds.height / 2
  )
  await page.mouse.wheel(0, -100)
  await expect
    .poll(() =>
      page.evaluate(
        previous =>
          window.bridgeMessages.some(
            message =>
              message.type === 'state-changed' &&
              message.state.camera.zoom !== previous
          ),
        beforeWheel
      )
    )
    .toBe(true)
  state = success(await command(page, { type: 'get-state' }))
  expect(state.camera.zoom).not.toBe(beforeWheel)

  const beforeZoom = state.camera.zoom
  const beforeZoomImage = await canvas.screenshot()
  state = success(await command(page, { type: 'zoom', mode: 'in' }))
  expect(state.camera.zoom).toBeGreaterThan(beforeZoom)
  expect((await canvas.screenshot()).equals(beforeZoomImage)).toBe(false)

  const beforeLayerZoom = state.camera.zoom
  state = success(await command(page, { type: 'zoom-layer', name: '0' }))
  expect(state.camera.zoom).toBeGreaterThan(beforeLayerZoom)
  expect(state.camera.centerX).toBeCloseTo(5)
  expect(state.camera.centerY).toBeCloseTo(5)

  await command(page, { type: 'set-navigation', mode: 'pan' })
  await expect(orbitButton).toHaveAttribute('aria-label', '2D View')
  state = success(
    await command(page, { type: 'set-navigation', mode: 'select' })
  )
  expect(state.navigation).toBe('select')
  await expect(orbitButton).toHaveAttribute('aria-label', '3D Orbit')

  await orbitButton.click()
  await command(page, { type: 'measure-mode', mode: 'distance' })
  await expect(viewer.locator('#mlcad-measure-overlays')).not.toBeHidden()
  await viewer.getByRole('button', { name: 'Got it' }).click()
  await command(page, { type: 'cancel' })
  await expect(orbitButton).toHaveAttribute('aria-label', '3D Orbit')

  await orbitButton.click()
  await command(page, { type: 'markup-mode', mode: 'arrow' })
  await expect(viewer.locator('#mlcad-markup-overlays')).not.toBeHidden()
  await command(page, { type: 'cancel' })
  await expect(orbitButton).toHaveAttribute('aria-label', '3D Orbit')

  await orbitButton.click()
  state = success(await command(page, { type: 'set-layout', id: 'paper' }))
  expect(state.activeLayoutId).toBe('paper')
  await expect(cube).toBeHidden()
  await expect(orbitButton).toBeDisabled()
  state = success(await command(page, { type: 'set-layout', id: 'model' }))
  expect(state.activeLayoutId).toBe('model')
  await expect(cube).toBeVisible()
  await expect(orbitButton).toHaveAttribute('aria-label', '3D Orbit')
})

test('host controls reuse viewer actions and leave drawing and file dialogs in the iframe', async ({
  page
}) => {
  await openHost(page)
  const viewer = page.frameLocator('#viewer')
  await expect(viewer.locator('#mlcad-toolbar')).toBeHidden()
  await expect(viewer.locator('.ml-ui-shortcut-toolbar-shell')).toHaveCount(0)

  let state = success(
    await command(page, { type: 'set-layer', name: 'Walls', visible: false })
  )
  expect(state.layers.find(layer => layer.name === 'Walls')?.visible).toBe(
    false
  )
  await command(page, { type: 'layer-panel', open: true })
  await expect(viewer.locator('#mlcad-layer-drawer')).toBeVisible()
  await expect(
    viewer
      .locator('.mlcad-layer-item')
      .filter({ hasText: 'Walls' })
      .locator('input')
  ).not.toBeChecked()
  await command(page, { type: 'set-all-layers', visible: true })
  await expect(
    viewer
      .locator('.mlcad-layer-item')
      .filter({ hasText: 'Walls' })
      .locator('input')
  ).toBeChecked()

  await command(page, { type: 'measure-panel', open: true })
  const distanceFilter = viewer.locator('[data-measure-filter="distance"]')
  await distanceFilter.click()
  await expect(distanceFilter).toHaveAttribute('aria-pressed', 'true')
  await command(page, { type: 'measure-panel', open: false })

  for (const mode of [
    'distance',
    'continuous',
    'angle',
    'arc',
    'radius',
    'area',
    'coordinate'
  ] as const) {
    state = success(await command(page, { type: 'measure-mode', mode }))
    expect(state.measurement?.mode).toBe(mode)
    if (mode === 'distance') {
      await viewer.getByRole('button', { name: 'Got it' }).click()
    }
  }
  for (const mode of [
    'cloud',
    'rect',
    'circle',
    'callout',
    'arrow',
    'text',
    'stamp'
  ] as const) {
    state = success(await command(page, { type: 'markup-mode', mode }))
    expect(state.markup?.mode).toBe(mode)
    expect(state.measurement?.mode).toBeNull()
  }
  await command(page, { type: 'cancel' })
  state = success(
    await command(page, { type: 'set-navigation', mode: 'select' })
  )
  expect(state.navigation).toBe('select')
  const zoomBefore = state.camera.zoom
  state = success(await command(page, { type: 'zoom', mode: 'in' }))
  expect(state.camera.zoom).toBeGreaterThan(zoomBefore)

  state = success(await command(page, { type: 'set-theme', theme: 'light' }))
  expect(state.settings.theme).toBe('light')
  state = success(await command(page, { type: 'set-locale', locale: 'ja' }))
  expect(state.settings.locale).toBe('ja')
  state = success(await command(page, { type: 'polar-panel', open: true }))
  expect(state.settings.polarPanelOpen).toBe(true)
  await viewer.locator('#mlcad-polar-angles [data-polar-ang="45"]').click()
  await expect
    .poll(
      async () =>
        success(await command(page, { type: 'get-state' })).settings.polarAngle
    )
    .toBe(45)
  await command(page, { type: 'polar-panel', open: false })
  state = success(await command(page, { type: 'set-polar', angle: 45 }))
  expect(state.settings.polar).toBe(true)
  expect(state.settings.polarAngle).toBe(45)
  state = success(await command(page, { type: 'set-ortho', enabled: true }))
  expect(state.settings.ortho).toBe(true)
  expect(state.settings.polar).toBe(false)
  state = success(
    await command(page, { type: 'set-simulated-mouse', enabled: false })
  )
  expect(state.settings.simulatedMouse).toBe(false)
  const background = state.settings.backgroundSwapped
  state = success(await command(page, { type: 'toggle-background' }))
  expect(state.settings.backgroundSwapped).toBe(!background)

  const fileResponse = await command(page, { type: 'measure-import' })
  expect(fileResponse).toMatchObject({ ok: true, outcome: 'awaiting-user' })
  const dialog = viewer.locator('dialog[open]')
  await expect(dialog).toBeVisible()
  expect(await command(page, { type: 'markup-export' })).toMatchObject({
    ok: false,
    error: { code: 'busy' }
  })
  const chooser = page.waitForEvent('filechooser')
  await dialog.locator('button').first().click()
  await (await chooser).setFiles([])
  await expect(dialog).toHaveCount(0)
})

test('keeps host-controlled drawers usable at phone widths', async ({
  page
}) => {
  await openHost(page)
  await page.locator('#viewer').evaluate(frame => {
    frame.style.width = '390px'
  })
  const viewer = page.frameLocator('#viewer')
  await expect
    .poll(() => viewer.locator('#mlcad-root').evaluate(() => window.innerWidth))
    .toBe(390)

  await command(page, { type: 'layer-panel', open: true })
  const wallVisibility = viewer
    .locator('.mlcad-layer-item')
    .filter({ hasText: 'Walls' })
    .locator('input')
  await wallVisibility.uncheck()
  expect(
    success(await command(page, { type: 'get-state' })).layers.find(
      layer => layer.name === 'Walls'
    )?.visible
  ).toBe(false)

  await command(page, { type: 'markup-panel', open: true })
  const search = viewer.locator('.mlcad-review-search')
  await search.fill('note')
  await expect(search).toHaveValue('note')

  await command(page, { type: 'measure-panel', open: true })
  const distanceFilter = viewer.locator('[data-measure-filter="distance"]')
  await distanceFilter.click()
  await expect(distanceFilter).toHaveAttribute('aria-pressed', 'true')
})

test('lets users draw and hosts undo, redo, and erase the resulting markup', async ({
  page
}) => {
  await openHost(page)
  const viewer = page.frameLocator('#viewer')
  const canvas = viewer.locator('#mlcad-canvas-host canvas')
  await command(page, { type: 'markup-mode', mode: 'arrow' })
  await viewer.getByRole('button', { name: 'Got it' }).click()
  await canvas.click({ position: { x: 200, y: 200 }, timeout: 5000 })
  await canvas.click({ position: { x: 350, y: 300 }, timeout: 5000 })
  await command(page, { type: 'markup-panel', open: true })
  const rows = viewer.locator('#mlcad-review-drawer tr[data-markup-id]')
  await expect(rows).toHaveCount(1)
  expect(success(await command(page, { type: 'undo' })).history.canRedo).toBe(
    true
  )
  await expect(rows).toHaveCount(0)
  await command(page, { type: 'redo' })
  await expect(rows).toHaveCount(1)
  await rows.first().click()
  expect(
    success(await command(page, { type: 'get-state' })).history.canErase
  ).toBe(true)
  const colorResponse = await command(page, { type: 'selection-color' })
  expect(colorResponse).toMatchObject({ ok: true, outcome: 'awaiting-user' })
  const colorDialog = viewer.locator('.ml-ui-aci-color-dialog')
  await expect(colorDialog).toBeVisible()
  await colorDialog.locator('.ml-ui-dialog-btn-secondary').click()
  await command(page, { type: 'erase' })
  await expect(rows).toHaveCount(0)

  await command(page, { type: 'markup-panel', open: false })
  await command(page, { type: 'measure-mode', mode: 'distance' })
  await canvas.click({ position: { x: 200, y: 200 }, timeout: 5000 })
  await canvas.click({ position: { x: 350, y: 300 }, timeout: 5000 })
  await command(page, { type: 'measure-panel', open: true })
  const measurements = viewer.locator(
    '#mlcad-measure-drawer tr[data-measure-id]'
  )
  await expect(measurements).toHaveCount(1)
  await command(page, { type: 'measure-clear' })
  await expect(measurements).toHaveCount(0)
})

test('rejects unauthorized origins and sibling windows without hiding viewer controls', async ({
  page
}) => {
  await page.goto(`${otherHostOrigin}/?viewer=measure.html`)
  const viewer = page.frameLocator('#viewer')
  await expect(viewer.locator('#mlcad-toolbar .ml-ex-ui-toolbar')).toBeVisible()
  await hello(page)
  await page.waitForTimeout(300)
  expect(await page.evaluate(() => window.bridgeMessages)).toEqual([])
  await expect(viewer.locator('#mlcad-toolbar .ml-ex-ui-toolbar')).toBeVisible()

  await page.goto(`${hostOrigin}/?viewer=measure.html&toolbar=native`)
  await expect(viewer.locator('#mlcad-toolbar .ml-ex-ui-toolbar')).toBeVisible()
  await page.evaluate(
    ({ channel, version, origin }) =>
      new Promise<void>(resolve => {
        const sibling = document.createElement('iframe')
        sibling.id = 'sibling'
        const message = {
          channel,
          version,
          type: 'command',
          requestId: 'sibling',
          command: { type: 'set-layer', name: 'Walls', visible: false }
        }
        sibling.srcdoc = `<script>parent.frames[0].postMessage(${JSON.stringify(message)}, ${JSON.stringify(origin)})</script>`
        sibling.addEventListener('load', () => resolve(), { once: true })
        document.body.appendChild(sibling)
      }),
    {
      channel: ACEX_HTML_HOST_BRIDGE_CHANNEL,
      version: ACEX_HTML_HOST_BRIDGE_VERSION,
      origin: viewerOrigin
    }
  )
  await page.waitForTimeout(300)
  await hello(page)
  const state = success(await command(page, { type: 'get-state' }))
  expect(state.layers.find(layer => layer.name === 'Walls')?.visible).toBe(true)
  expect(
    await page.evaluate(() =>
      window.bridgeMessages.some(
        message => message.type === 'result' && message.requestId === 'sibling'
      )
    )
  ).toBe(false)
})

test('reports changes made in native overlay controls to the host', async ({
  page
}) => {
  await page.goto(`${hostOrigin}/?viewer=measure.html&toolbar=native`)
  const viewer = page.frameLocator('#viewer')
  await expect(viewer.locator('#mlcad-canvas-host canvas')).toBeVisible()
  await hello(page)
  await expect
    .poll(
      async () =>
        success(await command(page, { type: 'get-state' })).readiness.osnap
    )
    .toBe(true)
  await page.evaluate(() => {
    window.bridgeMessages.length = 0
  })
  await viewer.locator('#mlcad-settings-btn').click()
  await viewer.locator('[data-toolbar-item-id="theme"]').click()
  await expect
    .poll(() =>
      page.evaluate(() =>
        window.bridgeMessages.some(
          message =>
            message.type === 'state-changed' &&
            message.state.settings.theme === 'light'
        )
      )
    )
    .toBe(true)
})

test('reports canvas zoom changes to the host', async ({ page }) => {
  await openHost(page)
  const initial = success(await command(page, { type: 'get-state' })).camera
    .zoom
  await page.evaluate(() => {
    window.bridgeMessages.length = 0
  })
  await page
    .frameLocator('#viewer')
    .locator('#mlcad-canvas-host canvas')
    .hover()
  await page.mouse.wheel(0, -120)
  await expect
    .poll(() =>
      page.evaluate(
        initialZoom =>
          window.bridgeMessages.some(
            message =>
              message.type === 'state-changed' &&
              message.state.camera.zoom !== initialZoom
          ),
        initial
      )
    )
    .toBe(true)
})

test('honors view-only capability and keeps standalone exports unchanged', async ({
  page
}) => {
  await openHost(page, 'view.html')
  expect(
    await command(page, { type: 'measure-mode', mode: 'distance' })
  ).toMatchObject({
    ok: false,
    error: { code: 'unsupported' }
  })
  expect(
    await command(page, { type: 'set-layout', id: 'model' })
  ).toMatchObject({
    ok: false,
    error: { code: 'unsupported' }
  })

  await page.goto(`${viewerOrigin}/standalone.html?toolbar=host`)
  await expect(page.locator('#mlcad-toolbar .ml-ex-ui-toolbar')).toBeVisible()
  await expect(page.locator('.ml-ui-shortcut-toolbar-shell')).toBeVisible()
  await page.goto(`${viewerOrigin}/measure.html?toolbar=host`)
  await expect(page.locator('#mlcad-toolbar .ml-ex-ui-toolbar')).toBeVisible()
})

test('supports embedded packages and waits for multi-file layout loading', async ({
  page
}) => {
  await openHost(page, 'embedded.html')
  expect(
    success(await command(page, { type: 'get-state' })).activeLayoutId
  ).toBe('model')

  await openHost(page, 'multi/viewer.html')
  const request = page.waitForRequest(
    candidate => new URL(candidate.url()).pathname === paperChunkPath
  )
  const result = command(
    page,
    { type: 'set-layout', id: 'paper' },
    'slow-layout'
  )
  await request
  await page.waitForTimeout(150)
  expect(
    await page.evaluate(() =>
      window.bridgeMessages.some(
        message =>
          message.type === 'result' && message.requestId === 'slow-layout'
      )
    )
  ).toBe(false)
  expect(success(await result).activeLayoutId).toBe('paper')
})

test('restores the previous layout after a failed package load', async ({
  page
}) => {
  await openHost(page, 'multi/viewer.html')
  failPaperChunk = true
  try {
    expect(
      await command(page, { type: 'set-layout', id: 'paper' })
    ).toMatchObject({
      ok: false,
      error: { code: 'operation-failed' }
    })
  } finally {
    failPaperChunk = false
  }
  let state = success(await command(page, { type: 'get-state' }))
  expect(state.activeLayoutId).toBe('model')
  expect(state.readiness.geometry).toBe(true)
  state = success(await command(page, { type: 'set-layout', id: 'paper' }))
  expect(state.activeLayoutId).toBe('paper')
})

test('does not switch layouts while initial OSNAP indexing is running', async ({
  page
}) => {
  const osnapRequest = page.waitForRequest(
    candidate => new URL(candidate.url()).pathname === delayedOsnapPath
  )
  await page.goto(`${hostOrigin}/?viewer=slow/viewer.html`)
  await osnapRequest
  await hello(page)
  const state = success(await command(page, { type: 'get-state' }))
  expect(state.readiness).toEqual({ geometry: true, osnap: false })
  expect(
    await command(page, { type: 'set-layout', id: 'paper' })
  ).toMatchObject({
    ok: false,
    error: { code: 'not-ready' }
  })
  await expect
    .poll(
      async () =>
        success(await command(page, { type: 'get-state' })).readiness.osnap
    )
    .toBe(true)
  expect(
    success(await command(page, { type: 'set-layout', id: 'paper' }))
      .activeLayoutId
  ).toBe('paper')
})

test('does not expose the bridge before a protected viewer is unlocked', async ({
  page
}) => {
  await page.goto(`${hostOrigin}/?viewer=protected.html`)
  const viewer = page.frameLocator('#viewer')
  await expect(viewer.locator('#mlcad-access-password')).toBeVisible()
  await hello(page)
  await page.waitForTimeout(300)
  expect(await page.evaluate(() => window.bridgeMessages)).toEqual([])
  await viewer.locator('#mlcad-access-password').fill('bridge-test-password')
  await viewer
    .locator('#mlcad-access-form')
    .locator('button[type="submit"]')
    .click()
  await expect(viewer.locator('#mlcad-canvas-host canvas')).toBeVisible()
  await hello(page)
  await expect
    .poll(
      async () =>
        success(await command(page, { type: 'get-state' })).readiness.geometry
    )
    .toBe(true)
})

test('blocks commands after an open viewer expires', async ({ page }) => {
  const expiresAt = Date.now() + 8000
  files.set('/expiring.html', {
    contentType: 'text/html',
    body: acexHtmlPackHtml(snapshot(), {
      viewerRuntime,
      hostBridge: { parentOrigin: hostOrigin },
      accessManifest: acexHtmlBuildAccessManifest({ expiresAt })
    })
  })
  await openHost(page, 'expiring.html')
  expect(await command(page, { type: 'markup-export' })).toMatchObject({
    ok: true,
    outcome: 'awaiting-user'
  })
  const dialog = page.frameLocator('#viewer').locator('dialog[open]')
  await expect(dialog).toBeVisible()
  await page.waitForTimeout(Math.max(0, expiresAt - Date.now() + 100))
  await expect(dialog).toHaveCount(0)
  expect(await command(page, { type: 'get-state' })).toMatchObject({
    ok: false,
    error: { code: 'access-blocked' }
  })
})
