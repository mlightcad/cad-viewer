import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import type { AcDbDatabase } from '@mlightcad/data-model'
import { expect, type Page, test } from '@playwright/test'
import * as THREE from 'three'

import {
  acexHtmlBuildPackage,
  acexHtmlBuildSnapshotFromExportScene,
  acexHtmlPackHtml
} from '../../../cad-html-core/lib/index.js'

const currentDir = path.dirname(fileURLToPath(import.meta.url))
const runtimePath = path.resolve(
  currentDir,
  '../../../cad-html-plugin/dist/viewer-runtime.iife.js'
)

function drawingSnapshot(
  height = 60,
  projectionFixture = false,
  layerFixture = false,
  enable3DNavigation?: boolean
) {
  const layouts = [
    { layoutName: 'Model', tabOrder: 1, blockTableRecordId: 'ms' },
    { layoutName: 'Layout1', tabOrder: 2, blockTableRecordId: 'ps' }
  ]
  const blocks = new Map(
    layouts.map(layout => [
      layout.blockTableRecordId,
      { newIterator: () => [{ type: 'LINE' }][Symbol.iterator]() }
    ])
  )
  const database = {
    extmin: { x: -60, y: -40 },
    extmax: { x: 60, y: 40 },
    insunits: 4,
    lunits: 2,
    luprec: 4,
    aunits: 0,
    auprec: 0,
    measurement: 1,
    ltscale: 1,
    angbase: 0,
    angdir: 0,
    objects: { layout: { newIterator: () => layouts[Symbol.iterator]() } },
    tables: {
      blockTable: {
        newIterator: () => [][Symbol.iterator](),
        getIdAt: (id: string) => blocks.get(id)
      }
    }
  } as unknown as AcDbDatabase
  const model = new THREE.Group()
  const secondLayer = new THREE.Group()
  if (projectionFixture) {
    for (const [y, z, color] of [
      [-80, 80, 0xff0000],
      [80, -80, 0x00ff00]
    ]) {
      model.add(
        new THREE.LineSegments(
          new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(-40, y, z),
            new THREE.Vector3(40, y, z)
          ]),
          new THREE.LineBasicMaterial({ color })
        )
      )
    }
  } else if (layerFixture) {
    for (const [layer, x, color] of [
      [model, -180, 0xff0000],
      [secondLayer, 180, 0x00ff00]
    ] as const) {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(40, 40, height),
        new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })
      )
      box.position.x = x
      layer.add(box)
    }
  } else {
    const box = new THREE.BoxGeometry(120, 80, height)
    model.add(
      new THREE.Mesh(
        box,
        new THREE.MeshBasicMaterial({ color: 0x59a6ed, side: THREE.DoubleSide })
      ),
      new THREE.LineSegments(
        new THREE.EdgesGeometry(box),
        new THREE.LineBasicMaterial({ color: 0xffffff })
      )
    )
  }
  const paper = new THREE.Group()
  paper.add(
    new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-40, 0, 0),
        new THREE.Vector3(40, 0, 0)
      ]),
      new THREE.LineBasicMaterial({ color: 0xffffff })
    )
  )

  const snapshot = acexHtmlBuildSnapshotFromExportScene(
    database,
    {
      layers: [
        { name: '0', color: 0xffffff, visible: true },
        ...(layerFixture
          ? [{ name: 'Far', color: 0x00ff00, visible: true }]
          : [])
      ],
      layouts: [
        {
          btrId: 'ms',
          isModelSpace: true,
          layers: [
            { name: '0', root: model },
            ...(layerFixture ? [{ name: 'Far', root: secondLayer }] : [])
          ]
        },
        {
          btrId: 'ps',
          isModelSpace: false,
          layers: [{ name: '0', root: paper }]
        }
      ],
      activeLayoutBtrId: 'ms',
      modelSpaceBtrId: 'ms'
    },
    {
      title: '3D navigation fixture',
      locale: 'en',
      viewerMode: 'measure',
      ...(enable3DNavigation === undefined ? {} : { enable3DNavigation })
    }
  )
  if (!projectionFixture) {
    expect(snapshot.layouts[0].meshBatches.length).toBeGreaterThan(0)
    expect(
      [...snapshot.layouts[0].meshBatches[0].positions].some(
        (_, index, values) =>
          index % 3 === 2 ? values[index] !== values[2] : false
      )
    ).toBe(true)
  }
  return snapshot
}

function exportedDrawing(
  height = 60,
  projectionFixture = false,
  layerFixture = false
): string {
  return acexHtmlPackHtml(
    drawingSnapshot(height, projectionFixture, layerFixture, true),
    { viewerRuntime: readFileSync(runtimePath, 'utf8') }
  )
}

async function openExport(
  page: Page,
  height = 60,
  projectionFixture = false,
  layerFixture = false
): Promise<void> {
  const html = exportedDrawing(height, projectionFixture, layerFixture)
  await page.route('**/html-3d-fixture', route =>
    route.fulfill({ contentType: 'text/html', body: html })
  )
  await page.goto('/html-3d-fixture')
  await expect(page.locator('#mlcad-canvas-host canvas')).toBeVisible()
  await expect(page.locator('.ml-viewcube-compass')).toBeVisible()
}

async function cubeProjection(page: Page): Promise<string> {
  return page
    .locator('.ml-viewcube-compass__cube')
    .evaluate(element =>
      [...element.querySelectorAll('[data-part]')]
        .map(
          part =>
            `${part.getAttribute('data-part')}:${part.getAttribute('points')}`
        )
        .join('|')
    )
}

async function topFaceArea(page: Page): Promise<number> {
  return page
    .locator('.ml-viewcube-compass [data-part="top"]')
    .evaluate(face => {
      const points = (face.getAttribute('points') ?? '')
        .trim()
        .split(/\s+/)
        .map(point => point.split(',').map(Number))
      return (
        Math.abs(
          points.reduce((sum, point, index) => {
            const next = points[(index + 1) % points.length]
            return sum + point[0] * next[1] - next[0] * point[1]
          }, 0)
        ) / 2
      )
    })
}

async function topFacePoints(page: Page): Promise<number[]> {
  return page.locator('.ml-viewcube-compass [data-part="top"]').evaluate(face =>
    (face.getAttribute('points') ?? '')
      .trim()
      .split(/[\s,]+/)
      .map(Number)
  )
}

async function canvasPixels(page: Page) {
  return page.evaluate(() => {
    window.dispatchEvent(new Event('resize'))
    const canvas = document.querySelector<HTMLCanvasElement>(
      '#mlcad-canvas-host canvas'
    )
    const gl = canvas?.getContext('webgl2')
    if (!canvas || !gl) throw new Error('WebGL canvas unavailable')
    const pixels = new Uint8Array(canvas.width * canvas.height * 4)
    gl.readPixels(
      0,
      0,
      canvas.width,
      canvas.height,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      pixels
    )
    let hash = 2166136261
    let colored = 0
    let red = 0
    let green = 0
    let minX = canvas.width
    let maxX = -1
    let minY = canvas.height
    let maxY = -1
    for (let i = 0; i < pixels.length; i += 4) {
      const color = (pixels[i] << 16) | (pixels[i + 1] << 8) | pixels[i + 2]
      if (pixels[i] > 200 && pixels[i + 1] < 30 && pixels[i + 2] < 30) red++
      if (pixels[i] < 30 && pixels[i + 1] > 200 && pixels[i + 2] < 30) green++
      if (color !== 0) {
        colored++
        const x = (i / 4) % canvas.width
        const y = Math.floor(i / 4 / canvas.width)
        minX = Math.min(minX, x)
        maxX = Math.max(maxX, x)
        minY = Math.min(minY, y)
        maxY = Math.max(maxY, y)
      }
      hash = Math.imul(hash ^ color, 16777619)
    }
    return {
      hash,
      colored,
      red,
      green,
      minX,
      maxX,
      minY,
      maxY,
      width: canvas.width,
      height: canvas.height
    }
  })
}

async function projectedLineLengths(page: Page): Promise<number[]> {
  return page.evaluate(() => {
    window.dispatchEvent(new Event('resize'))
    const canvas = document.querySelector<HTMLCanvasElement>(
      '#mlcad-canvas-host canvas'
    )
    const gl = canvas?.getContext('webgl2')
    if (!canvas || !gl) throw new Error('WebGL canvas unavailable')
    const pixels = new Uint8Array(canvas.width * canvas.height * 4)
    gl.readPixels(
      0,
      0,
      canvas.width,
      canvas.height,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      pixels
    )
    const bounds = [0, 1].map(() => ({
      minX: canvas.width,
      minY: canvas.height,
      maxX: -1,
      maxY: -1
    }))
    for (let i = 0; i < pixels.length; i += 4) {
      const red = pixels[i] > 200 && pixels[i + 1] < 30 && pixels[i + 2] < 30
      const green = pixels[i] < 30 && pixels[i + 1] > 200 && pixels[i + 2] < 30
      if (!red && !green) continue
      const box = bounds[red ? 0 : 1]
      const x = (i / 4) % canvas.width
      const y = Math.floor(i / 4 / canvas.width)
      box.minX = Math.min(box.minX, x)
      box.maxX = Math.max(box.maxX, x)
      box.minY = Math.min(box.minY, y)
      box.maxY = Math.max(box.maxY, y)
    }
    return bounds.map(box =>
      box.maxX < 0 ? 0 : Math.hypot(box.maxX - box.minX, box.maxY - box.minY)
    )
  })
}

async function dragCanvas(
  page: Page,
  button: 'left' | 'middle' | 'right',
  dx: number,
  dy: number
): Promise<void> {
  const bounds = await page.locator('#mlcad-canvas-host canvas').boundingBox()
  if (!bounds) throw new Error('Canvas bounds unavailable')
  const x = bounds.x + bounds.width * 0.48
  const y = bounds.y + bounds.height * 0.53
  await page.mouse.move(x, y)
  await page.mouse.down({ button })
  await page.mouse.move(x + dx, y + dy, { steps: 8 })
  await page.mouse.up({ button })
}

async function openMouseSettings(page: Page) {
  await page.locator('[data-toolbar-item-id="settings"]').click()
  await page.locator('[data-toolbar-item-id="mouse-bindings"]').click()
  const dialog = page.getByRole('dialog', { name: 'Mouse bindings' })
  await expect(dialog).toBeVisible()
  return dialog
}

for (const setting of ['default', 'disabled', 'legacy'] as const) {
  test(`keeps ${setting} exports 2D-only without orbit or ViewCube`, async ({
    page
  }) => {
    const snapshot = drawingSnapshot(
      60,
      false,
      false,
      setting === 'disabled' ? false : undefined
    )
    if (setting === 'legacy') delete snapshot.meta.enable3DNavigation
    const html = acexHtmlPackHtml(snapshot, {
      viewerRuntime: readFileSync(runtimePath, 'utf8')
    })
    await page.route('**/html-2d-fixture', route =>
      route.fulfill({ contentType: 'text/html', body: html })
    )
    await page.goto('/html-2d-fixture')
    await expect(page.locator('#mlcad-canvas-host canvas')).toBeVisible()
    await expect(page.locator('[data-toolbar-item-id="orbit-3d"]')).toHaveCount(
      0
    )
    await expect(page.locator('.ml-viewcube-compass')).toHaveCount(0)
    const mouseSettings = await openMouseSettings(page)
    await expect(mouseSettings.locator('[data-mode="2d"]')).toHaveCount(3)
    await expect(mouseSettings.locator('[data-mode="3d"]')).toHaveCount(0)
    await mouseSettings
      .getByRole('button', { name: 'Cancel', exact: true })
      .click()

    const before = await canvasPixels(page)
    expect(before.colored).toBeGreaterThan(1000)
    await dragCanvas(page, 'right', 100, 60)
    expect((await canvasPixels(page)).hash).toBe(before.hash)
    await dragCanvas(page, 'middle', 60, 40)
    const panned = await canvasPixels(page)
    expect(panned.hash).not.toBe(before.hash)
    expect(panned.maxX - panned.minX).toBeCloseTo(before.maxX - before.minX, -1)
    await page.mouse.wheel(0, -100)
    await expect
      .poll(async () => {
        const pixels = await canvasPixels(page)
        return pixels.maxX - pixels.minX
      })
      .toBeGreaterThan(panned.maxX - panned.minX)
    await expect(page.locator('.ml-viewcube-compass')).toHaveCount(0)
  })
}

test('exports the normal ViewCube and navigates a 3D model', async ({
  page
}) => {
  await openExport(page)
  const cube = page.locator('.ml-viewcube-compass')
  await expect(cube).toContainText('TOP')
  const cubeBounds = await cube.boundingBox()
  const toolbarBounds = await page
    .locator('.ml-ui-shortcut-toolbar-shell')
    .boundingBox()
  if (!cubeBounds || !toolbarBounds)
    throw new Error('Chrome bounds unavailable')
  expect(cubeBounds.y).toBeGreaterThanOrEqual(
    toolbarBounds.y + toolbarBounds.height
  )

  await cube.locator('[data-action="ucs-menu"]').first().click()
  const menu = page.locator('.ml-viewcube-ucs-menu')
  await expect(menu.getByRole('menuitem')).toHaveCount(2)
  await expect(menu).toContainText('World')
  await menu.getByRole('menuitem', { name: 'World' }).click()

  const before = await canvasPixels(page)
  expect(before.colored).toBeGreaterThan(1000)
  await page.locator('[data-toolbar-item-id="orbit-3d"]').click()
  const orbit = await canvasPixels(page)
  expect(orbit.colored).toBeGreaterThan(1000)
  expect(orbit.hash).not.toBe(before.hash)
  await page.locator('[data-toolbar-item-id="pan"]').click()
  await expect(
    page.locator('[data-toolbar-item-id="orbit-3d"]')
  ).toHaveAttribute('aria-label', '2D View')
  const initialCube = await cubeProjection(page)
  await dragCanvas(page, 'right', 120, 50)
  await expect.poll(() => cubeProjection(page)).not.toBe(initialCube)
  expect((await canvasPixels(page)).hash).not.toBe(orbit.hash)

  await cube.locator('[data-action="home"]').first().click()
  await expect(cube).toContainText('TOP')
  await page.locator('[data-toolbar-item-id="orbit-3d"]').click()
  await expect(cube).toBeVisible()
  expect((await canvasPixels(page)).hash).toBe(before.hash)
})

test('keeps the current angle whenever 3D orbit is enabled and restores 2D on exit', async ({
  page
}) => {
  await openExport(page)
  const orientation = await topFacePoints(page)
  const before = await canvasPixels(page)
  const orbitButton = page.locator('[data-toolbar-item-id="orbit-3d"]')

  for (let i = 0; i < 2; i++) {
    await orbitButton.click()
    const current = await topFacePoints(page)
    expect(current).toHaveLength(orientation.length)
    for (let j = 0; j < current.length; j++) {
      expect(current[j]).toBeCloseTo(orientation[j], 6)
    }

    await dragCanvas(page, 'right', 120, 50)
    expect(await topFacePoints(page)).not.toEqual(orientation)

    await orbitButton.click()
    expect(await topFacePoints(page)).toEqual(orientation)
    expect((await canvasPixels(page)).hash).toBe(before.hash)
  }
})

test('fits tall 3D geometry after the exporter releases CPU buffers', async ({
  page
}) => {
  await openExport(page, 6000)
  await page.locator('[data-toolbar-item-id="orbit-3d"]').click()
  await page
    .locator('.ml-viewcube-compass [data-part="top-front-right"]')
    .click({ position: { x: 9, y: 9 } })
  await page.waitForTimeout(300)
  const pixels = await canvasPixels(page)
  expect(pixels.colored).toBeGreaterThan(1000)
  expect(pixels.minX).toBeGreaterThan(pixels.width * 0.02)
  expect(pixels.maxX).toBeLessThan(pixels.width * 0.98)
  expect(pixels.minY).toBeGreaterThan(pixels.height * 0.02)
  expect(pixels.maxY).toBeLessThan(pixels.height * 0.98)
})

test('uses the normal viewer orthographic projection for 3D', async ({
  page
}) => {
  await openExport(page, 60, true)
  await page.locator('[data-toolbar-item-id="orbit-3d"]').click()
  await page
    .locator('.ml-viewcube-compass [data-part="top-front-right"]')
    .click({ position: { x: 9, y: 9 } })
  await page.waitForTimeout(300)
  const [near, far] = await projectedLineLengths(page)
  expect(near).toBeGreaterThan(20)
  expect(far).toBeGreaterThan(20)
  expect(near / far).toBeGreaterThan(0.95)
  expect(near / far).toBeLessThan(1.05)
})

test('keeps canvas orbit aligned to world Z after a ViewCube top view', async ({
  page
}) => {
  await openExport(page)
  const top = page.locator('.ml-viewcube-compass [data-part="top"]')
  await top.click()
  await page.waitForTimeout(300)
  const before = await topFaceArea(page)

  await dragCanvas(page, 'right', 120, 0)

  expect((await topFaceArea(page)) / before).toBeGreaterThan(0.99)
})

test('orbits the exported model with a touch drag', async ({ page }) => {
  await openExport(page)
  await page.locator('[data-toolbar-item-id="orbit-3d"]').click()
  const before = await cubeProjection(page)
  const canvas = await page.locator('#mlcad-canvas-host canvas').boundingBox()
  if (!canvas) throw new Error('Canvas bounds unavailable')
  const x = canvas.x + canvas.width / 2
  const y = canvas.y + canvas.height / 2
  const cdp = await page.context().newCDPSession(page)
  try {
    await cdp.send('Emulation.setTouchEmulationEnabled', {
      enabled: true,
      maxTouchPoints: 2
    })
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x, y, id: 1 }]
    })
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: x + 120, y: y + 50, id: 1 }]
    })
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: []
    })
    await expect.poll(() => cubeProjection(page)).not.toBe(before)
  } finally {
    await cdp.detach()
  }
})

test('preserves the 3D orientation when fitting the drawing or a layer', async ({
  page
}) => {
  await openExport(page, 60, false, true)
  await page.locator('[data-toolbar-item-id="orbit-3d"]').click()
  await dragCanvas(page, 'right', 120, 45)
  const orientation = await topFacePoints(page)
  const expectOrientation = async () => {
    const current = await topFacePoints(page)
    expect(current).toHaveLength(orientation.length)
    for (let i = 0; i < current.length; i++) {
      expect(Math.abs(current[i] - orientation[i])).toBeLessThan(0.01)
    }
  }

  await page.locator('[data-toolbar-item-id="zoom"]').click()
  await page.locator('[data-toolbar-item-id="zoom-extent"]').click()
  await expectOrientation()
  const allLayers = await canvasPixels(page)

  await page.locator('[data-toolbar-item-id="layer"]').click()
  const farLayer = page.locator('.mlcad-layer-item').filter({ hasText: 'Far' })
  await farLayer.locator('.mlcad-layer-zoom').click()
  await expectOrientation()
  const oneLayer = await canvasPixels(page)
  expect(oneLayer.colored).toBeGreaterThan(allLayers.colored * 2)

  await page.locator('[data-toolbar-item-id="layer"]').click()
  await page.locator('[data-toolbar-item-id="zoom"]').click()
  await page.locator('[data-toolbar-item-id="zoom-saved"]').click()
  await expectOrientation()
  expect((await canvasPixels(page)).hash).not.toBe(oneLayer.hash)
})

test('keeps other 3D layers visible when zooming out after a layer fit', async ({
  page
}) => {
  await openExport(page, 60, false, true)
  await page.locator('[data-toolbar-item-id="orbit-3d"]').click()
  await page
    .locator('.ml-viewcube-compass [data-part="top-front-left"]')
    .click({ position: { x: 1, y: 1 } })
  await page.waitForTimeout(300)
  await page.locator('[data-toolbar-item-id="layer"]').click()
  await page
    .locator('.mlcad-layer-item')
    .filter({ hasText: 'Far' })
    .locator('.mlcad-layer-zoom')
    .click()
  await page.locator('[data-toolbar-item-id="layer"]').click()

  const bounds = await page.locator('#mlcad-canvas-host canvas').boundingBox()
  if (!bounds) throw new Error('Canvas bounds unavailable')
  await page.mouse.move(
    bounds.x + bounds.width / 2,
    bounds.y + bounds.height / 2
  )
  await page.mouse.wheel(0, 1000)
  const pixels = await canvasPixels(page)
  expect(pixels.red).toBeGreaterThan(0)
  expect(pixels.green).toBeGreaterThan(0)
})

test('updates 3D clipping when a hidden layer becomes visible', async ({
  page
}) => {
  await openExport(page, 60, false, true)
  await page.locator('[data-toolbar-item-id="layer"]').click()
  const firstLayer = page.locator('.mlcad-layer-item').filter({ hasText: '0' })
  await firstLayer.locator('input').uncheck()
  await page.locator('[data-toolbar-item-id="layer"]').click()
  await page.locator('[data-toolbar-item-id="orbit-3d"]').click()
  await page
    .locator('.ml-viewcube-compass [data-part="top-front-left"]')
    .click({ position: { x: 1, y: 1 } })
  await page.waitForTimeout(300)
  const bounds = await page.locator('#mlcad-canvas-host canvas').boundingBox()
  if (!bounds) throw new Error('Canvas bounds unavailable')
  await page.mouse.move(
    bounds.x + bounds.width / 2,
    bounds.y + bounds.height / 2
  )
  await page.mouse.wheel(0, 1000)
  expect((await canvasPixels(page)).red).toBe(0)

  await page.locator('[data-toolbar-item-id="layer"]').click()
  await firstLayer.locator('input').check()
  expect((await canvasPixels(page)).red).toBeGreaterThan(0)
})

test('supports cube presets, roll, compass and a custom Home view', async ({
  page
}) => {
  await openExport(page)
  const cube = page.locator('.ml-viewcube-compass')
  const topArea = await topFaceArea(page)
  await cube.locator('[data-part="top-front-right"]').click()
  await expect.poll(() => topFaceArea(page)).toBeLessThan(topArea * 0.8)
  await page.waitForTimeout(300)

  const beforeRoll = await cubeProjection(page)
  const roll = cube.locator('path[data-action="roll-cw"]')
  const rollPoint = await roll.evaluate(element => {
    const path = element as SVGPathElement
    const matrix = path.getScreenCTM()
    if (!matrix) throw new Error('ViewCube roll control is not visible')
    const point = path
      .getPointAtLength(path.getTotalLength() / 2)
      .matrixTransform(matrix)
    return { x: point.x, y: point.y }
  })
  await page.mouse.click(rollPoint.x, rollPoint.y)
  await expect.poll(() => cubeProjection(page)).not.toBe(beforeRoll)
  await page.waitForTimeout(300)
  const homePoints = await topFacePoints(page)

  await cube.locator('[data-action="ucs-menu"]').first().click()
  await page.getByRole('menuitem', { name: 'Set Current View as Home' }).click()
  await cube.locator('[data-action="cardinal"][data-cardinal="E"]').click()
  await page.waitForTimeout(300)
  expect(await topFacePoints(page)).not.toEqual(homePoints)
  await cube.locator('[data-action="home"]').first().click()
  await page.waitForTimeout(300)
  const restored = await topFacePoints(page)
  expect(restored).toHaveLength(homePoints.length)
  for (let i = 0; i < restored.length; i++) {
    expect(Math.abs(restored[i] - homePoints[i])).toBeLessThan(0.1)
  }

  const cubeFace = await cube.locator('[data-part="top"]').boundingBox()
  if (!cubeFace) throw new Error('ViewCube face unavailable')
  const beforeCubeDrag = await cubeProjection(page)
  await page.mouse.move(
    cubeFace.x + cubeFace.width / 2,
    cubeFace.y + cubeFace.height / 2
  )
  await page.mouse.down()
  await page.mouse.move(
    cubeFace.x + cubeFace.width / 2 + 35,
    cubeFace.y + cubeFace.height / 2 + 20,
    { steps: 6 }
  )
  await page.mouse.up()
  await expect.poll(() => cubeProjection(page)).not.toBe(beforeCubeDrag)

  const east = await cube
    .locator('[data-action="cardinal"][data-cardinal="E"]')
    .boundingBox()
  if (!east) throw new Error('Compass unavailable')
  const beforeRingDrag = await cubeProjection(page)
  await page.mouse.move(east.x + east.width / 2, east.y + east.height / 2)
  await page.mouse.down()
  await page.mouse.move(
    east.x + east.width / 2 - 20,
    east.y + east.height / 2 + 25,
    {
      steps: 6
    }
  )
  await page.mouse.up()
  await expect.poll(() => cubeProjection(page)).not.toBe(beforeRingDrag)
})

test('localizes the shared cube and mouse dialog after changing language', async ({
  page
}) => {
  await openExport(page)
  await page.locator('[data-toolbar-item-id="settings"]').click()
  await page.locator('[data-toolbar-item-id="locale"]').click()
  await page.locator('[data-toolbar-item-id="locale-ja"]').click()
  await expect(page.locator('.ml-viewcube-compass')).toContainText('上面')
  await page.locator('[data-toolbar-item-id="settings"]').click()
  await page.locator('[data-toolbar-item-id="mouse-bindings"]').click()
  const dialog = page.getByRole('dialog', { name: 'マウスの割り当て' })
  await expect(dialog).toContainText('3D オービット モード')
})

test('waits for progressive geometry and restores navigation across layouts', async ({
  page
}) => {
  const pkg = acexHtmlBuildPackage(drawingSnapshot(6000, false, false, true), {
    viewerRuntime: readFileSync(runtimePath, 'utf8'),
    maxChunkBytes: 512,
    maxBatchBytes: 128
  })
  expect(pkg.manifest.layouts[0].chunkIds.length).toBeGreaterThan(1)
  const files = new Map(pkg.files.map(file => [file.path, file.bytes]))
  let releaseChunks = () => {}
  const chunksReady = new Promise<void>(resolve => {
    releaseChunks = resolve
  })
  let requestedChunk = false
  await page.route('**/html-3d-package/**', async route => {
    const name = new URL(route.request().url()).pathname.split(
      '/html-3d-package/'
    )[1]
    const bytes = files.get(name)
    if (!bytes) {
      await route.abort()
      return
    }
    if (name.endsWith('.acex.gz')) {
      requestedChunk = true
      await chunksReady
    }
    await route.fulfill({
      body: Buffer.from(bytes),
      contentType: name.endsWith('.html')
        ? 'text/html'
        : name.endsWith('.json')
          ? 'application/json'
          : 'application/octet-stream'
    })
  })

  try {
    await page.goto('/html-3d-package/viewer.html')
    await expect.poll(() => requestedChunk).toBe(true)
    const cube = page.locator('.ml-viewcube-compass')
    await expect(cube).toHaveCount(1)
    await expect(cube).toBeHidden()
    await expect(
      page.locator('[data-toolbar-item-id="orbit-3d"]')
    ).toBeDisabled()
    releaseChunks()
    await expect(cube).toBeVisible()
    await expect(
      page.locator('[data-toolbar-item-id="orbit-3d"]')
    ).toBeEnabled()
    await page.locator('[data-toolbar-item-id="orbit-3d"]').click()
    const pixels = await canvasPixels(page)
    expect(pixels.minY).toBeGreaterThan(pixels.height * 0.02)
    expect(pixels.maxY).toBeLessThan(pixels.height * 0.98)

    await page.locator('[data-toolbar-item-id="layout"]').click()
    await page.getByText('Layout1', { exact: true }).click()
    await expect(cube).toBeHidden()
    await expect(
      page.locator('[data-toolbar-item-id="orbit-3d"]')
    ).toBeDisabled()
    await page.locator('[data-toolbar-item-id="layout"]').click()
    await page.getByText('Model', { exact: true }).click()
    await expect(cube).toBeVisible()
    await page.locator('[data-toolbar-item-id="orbit-3d"]').click()
    const restored = await canvasPixels(page)
    expect(restored.minY).toBeGreaterThan(restored.height * 0.02)
    expect(restored.maxY).toBeLessThan(restored.height * 0.98)
  } finally {
    releaseChunks()
  }
})

test('distinguishes a shared pan drag from confirmation and hides 2D overlays in 3D', async ({
  page
}) => {
  await openExport(page)
  const dialog = await openMouseSettings(page)
  await dialog
    .locator('[data-mode="2d"][data-action="confirm"] select')
    .selectOption('middle')
  await dialog.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(dialog).not.toBeVisible()

  await page.locator('[data-toolbar-item-id="measure"]').click()
  await page.locator('[data-toolbar-item-id="measure-continuous"]').click()
  const canvas = page.locator('#mlcad-canvas-host canvas')
  const bounds = await canvas.boundingBox()
  if (!bounds) throw new Error('Canvas bounds unavailable')
  await page.mouse.click(
    bounds.x + bounds.width * 0.4,
    bounds.y + bounds.height * 0.5
  )
  await page.mouse.click(
    bounds.x + bounds.width * 0.55,
    bounds.y + bounds.height * 0.5
  )
  const session = page.locator('.ml-mobile-cmd')
  await expect(session).toHaveAttribute('aria-hidden', 'false')
  await expect(session.locator('.ml-mobile-cmd-confirm')).toBeEnabled()

  await dragCanvas(page, 'middle', 100, 25)
  await expect(session).toHaveAttribute('aria-hidden', 'false')
  await expect(session.locator('.ml-mobile-cmd-confirm')).toBeEnabled()
  await page.mouse.click(
    bounds.x + bounds.width * 0.6,
    bounds.y + bounds.height * 0.5,
    {
      button: 'middle'
    }
  )
  await expect(session).toHaveAttribute('aria-hidden', 'true')
  const overlays = page.locator('#mlcad-measure-overlays')
  await expect(overlays.locator('.mlcad-measure-badge').first()).toBeVisible()

  await page.locator('[data-toolbar-item-id="orbit-3d"]').click()
  await expect(overlays).toBeHidden()
  await page.locator('[data-toolbar-item-id="orbit-3d"]').click()
  await expect(overlays.locator('.mlcad-measure-badge').first()).toBeVisible()
})

test('persists and applies remapped pan, orbit and selection buttons', async ({
  page
}) => {
  await openExport(page)
  let dialog = await openMouseSettings(page)
  const select = (mode: string, action: string) =>
    dialog.locator(`[data-mode="${mode}"][data-action="${action}"] select`)
  await select('2d', 'select').selectOption('right')
  await select('2d', 'pan').selectOption('left')
  await select('2d', 'confirm').selectOption('middle')
  await select('3d', 'select').selectOption('middle')
  await select('3d', 'pan').selectOption('right')
  await select('3d', 'orbit').selectOption('left')
  await select('3d', 'confirm').selectOption('right')
  await dialog.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(dialog).not.toBeVisible()

  await page.reload()
  await expect(page.locator('.ml-viewcube-compass')).toBeVisible()
  dialog = await openMouseSettings(page)
  await expect(select('2d', 'select')).toHaveValue('right')
  await expect(select('3d', 'orbit')).toHaveValue('left')
  await select('2d', 'pan').selectOption('right')
  await dialog.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(dialog.getByRole('alert')).toContainText('cannot use the same')
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click()

  await page.locator('[data-toolbar-item-id="select"]').click()
  const canvas = page.locator('#mlcad-canvas-host canvas')
  const beforePan = await canvasPixels(page)
  await dragCanvas(page, 'left', 90, 30)
  expect((await canvasPixels(page)).hash).not.toBe(beforePan.hash)

  const bounds = await canvas.boundingBox()
  if (!bounds) throw new Error('Canvas bounds unavailable')
  await page.mouse.move(
    bounds.x + bounds.width * 0.4,
    bounds.y + bounds.height * 0.4
  )
  await page.mouse.down({ button: 'right' })
  await page.mouse.move(
    bounds.x + bounds.width * 0.5,
    bounds.y + bounds.height * 0.5
  )
  await expect(page.locator('#mlcad-selection-rect')).toBeVisible()
  await page.mouse.up({ button: 'right' })

  await page.locator('[data-toolbar-item-id="orbit-3d"]').click()
  const beforeOrbit = await cubeProjection(page)
  await dragCanvas(page, 'left', 100, 40)
  await expect.poll(() => cubeProjection(page)).not.toBe(beforeOrbit)
  const afterOrbit = await cubeProjection(page)
  const before3dPan = await canvasPixels(page)
  await dragCanvas(page, 'right', 75, 35)
  expect((await canvasPixels(page)).hash).not.toBe(before3dPan.hash)
  expect(await cubeProjection(page)).toBe(afterOrbit)

  await page.keyboard.down('Shift')
  try {
    await dragCanvas(page, 'right', 80, 20)
  } finally {
    await page.keyboard.up('Shift')
  }
  await expect.poll(() => cubeProjection(page)).not.toBe(afterOrbit)
})

test('reports a mouse settings storage failure without applying the changes', async ({
  page
}) => {
  await page.addInitScript(() => {
    const originalSetItem = Storage.prototype.setItem
    Storage.prototype.setItem = function (this: Storage, key, value) {
      if (key === 'mlcad-html-mouse-bindings') {
        throw new DOMException('Storage blocked', 'SecurityError')
      }
      return originalSetItem.call(this, key, value)
    }
  })
  await openExport(page)
  let dialog = await openMouseSettings(page)
  await dialog
    .locator('[data-mode="3d"][data-action="select"] select')
    .selectOption('middle')
  await dialog
    .locator('[data-mode="3d"][data-action="pan"] select')
    .selectOption('right')
  await dialog
    .locator('[data-mode="3d"][data-action="orbit"] select')
    .selectOption('left')
  await dialog.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(dialog.getByRole('alert')).toContainText('could not be stored')
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click()

  dialog = await openMouseSettings(page)
  await expect(
    dialog.locator('[data-mode="3d"][data-action="orbit"] select')
  ).toHaveValue('right')
})
