import path from 'node:path'
import { fileURLToPath } from 'node:url'

import type { AcApDocManager } from '@mlightcad/cad-simple-viewer'
import { expect, type Page, test } from '@playwright/test'

import { uploadFixture } from '../helpers/fileUpload'

const currentDir = path.dirname(fileURLToPath(import.meta.url))
const fixturePath = path.resolve(
  currentDir,
  '..',
  'fixtures',
  'minimal-line.dxf'
)
const blockColorFixturePath = path.resolve(
  currentDir,
  '..',
  'fixtures',
  'block-color.dxf'
)

async function getInsertInheritedColorPixelCounts(page: Page) {
  const canvas = page.locator('.ml-cad-container canvas').first()
  const pngBase64 = (await canvas.screenshot()).toString('base64')

  return await page.evaluate(async imageBase64 => {
    const image = new Image()
    image.src = `data:image/png;base64,${imageBase64}`
    await image.decode()

    const probe = document.createElement('canvas')
    probe.width = image.naturalWidth
    probe.height = image.naturalHeight
    const ctx = probe.getContext('2d')
    if (!ctx) {
      throw new Error('Failed to create 2d context for screenshot probe')
    }

    ctx.drawImage(image, 0, 0)
    const imageData = ctx.getImageData(0, 0, probe.width, probe.height)
    const { data } = imageData
    const width = probe.width
    const height = probe.height

    const isNear = (
      r: number,
      g: number,
      b: number,
      tr: number,
      tg: number,
      tb: number,
      tolerance: number
    ) =>
      Math.abs(r - tr) <= tolerance &&
      Math.abs(g - tg) <= tolerance &&
      Math.abs(b - tb) <= tolerance

    const counts = {
      white: 0,
      yellow: 0,
      blue: 0,
      magenta: 0
    }

    // Sample every other pixel for speed. This still captures enough signal
    // for stable color-presence checks across CI environments.
    for (let y = 0; y < height; y += 2) {
      for (let x = 0; x < width; x += 2) {
        const index = (y * width + x) * 4
        const r = data[index]
        const g = data[index + 1]
        const b = data[index + 2]
        const a = data[index + 3]
        if (a < 220) continue

        if (isNear(r, g, b, 255, 255, 255, 30)) counts.white++
        if (isNear(r, g, b, 255, 255, 0, 45)) counts.yellow++
        if (isNear(r, g, b, 0, 128, 255, 70)) counts.blue++
        if (isNear(r, g, b, 255, 0, 255, 45)) counts.magenta++
      }
    }

    return counts
  }, pngBase64)
}

/**
 * Waits until the uploaded drawing has actually reached the framebuffer.
 *
 * `isConvertingEntities` going false is **not** enough: deferred glyph jobs
 * keep the scene busy afterwards and the animation loop skips WebGL while
 * busy, so a fixed sleep after upload can screenshot a blank canvas. Polling
 * the real pixels is the only reliable readiness signal for colour checks.
 */
async function waitForDrawingPainted(
  page: Page,
  timeoutMs = 60_000
): Promise<{ white: number; yellow: number; blue: number; magenta: number }> {
  const deadline = Date.now() + timeoutMs
  let last = { white: 0, yellow: 0, blue: 0, magenta: 0 }
  while (Date.now() < deadline) {
    last = await getInsertInheritedColorPixelCounts(page)
    if (last.white > 20 && last.yellow > 20) return last
    await page.waitForTimeout(250)
  }
  return last
}

test('shows upload screen on first load', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.upload-screen')).toBeVisible()
  await expect(
    page.getByRole('heading', { name: /MLightCAD/ })
  ).toBeVisible()
  await expect(
    page.getByText('Open DWG and DXF drawings in the browser')
  ).toBeVisible()
  await expect(
    page.getByRole('radiogroup', { name: 'UCS icon', exact: true })
  ).toHaveCount(0)
  await expect(page.locator('#ucs-icon-opacity')).toHaveCount(0)
})

test('loads local DXF and renders viewer shell', async ({ page }) => {
  await page.goto('/')
  await uploadFixture(page, fixturePath)

  await expect(page.locator('.ml-cad-viewer-container')).toBeVisible()
  await expect(page.locator('.ml-cad-container')).toBeVisible()

  const hasCanvas = await page
    .locator('.ml-cad-container canvas')
    .count()
    .then(count => count > 0)
  expect(hasCanvas).toBeTruthy()

  await page.locator('.ml-setting-button').click()
  const settingsMenu = page.locator('.el-dropdown-menu:visible')
  await expect(settingsMenu).toBeVisible()
  await expect(
    settingsMenu.getByRole('menuitem', { name: /^UCS icon:/ })
  ).toHaveCount(0)
})

test('footer 3D navigation keeps the ViewCube and returns to XY when disabled', async ({
  page
}) => {
  await page.goto('/')
  await uploadFixture(page, fixturePath)
  const button = page.locator('.ml-orbit-mode-button')
  const cube = page.locator('.ml-viewcube-compass')
  await expect(button).toHaveAttribute('aria-pressed', 'false')
  await expect(cube).toBeVisible()
  await button.click()
  await expect(button).toHaveAttribute('aria-pressed', 'true')
  await expect(cube).toBeVisible()

  const cameraState = () =>
    page.evaluate(() => {
      const manager = (
        window as Window & { AcApDocManager: typeof AcApDocManager }
      ).AcApDocManager.instance
      const view = manager.curView.activeLayoutView
      return {
        direction: view.getViewOrientation().directionFromTarget.toArray(),
        target: view.orbitTarget.toArray(),
        zoom: view.internalCamera.zoom
      }
    })
  const canvas = page.locator('.ml-cad-container canvas').first()
  const box = await canvas.boundingBox()
  if (!box) throw new Error('Canvas bounding box is unavailable')
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down({ button: 'right' })
  // From Top, dragging down reaches the polar limit instead of tilting.
  await page.mouse.move(
    box.x + box.width / 2 + 80,
    box.y + box.height / 2 - 40,
    { steps: 8 }
  )
  await page.mouse.up({ button: 'right' })
  await expect
    .poll(async () => (await cameraState()).direction[2])
    .toBeLessThan(0.99)
  const before = await cameraState()

  await button.click()
  await expect(button).toHaveAttribute('aria-pressed', 'false')
  await expect(cube).toBeVisible()
  await expect
    .poll(async () => {
      const [x, y, z] = (await cameraState()).direction
      return Math.hypot(x, y, z - 1)
    })
    .toBeLessThan(1e-7)
  const after = await cameraState()
  expect(after.target).toEqual([before.target[0], before.target[1], 0])
  expect(after.zoom).toBe(before.zoom)
})

test('supports basic mouse interactions without runtime errors', async ({
  page
}) => {
  const pageErrors: string[] = []
  page.on('pageerror', error => {
    pageErrors.push(error.message)
  })

  await page.goto('/')
  await uploadFixture(page, fixturePath)
  await expect(page.locator('.ml-cad-container')).toBeVisible()

  const container = page.locator('.ml-cad-container')
  await container.hover()
  await page.mouse.wheel(0, -800)
  await page.waitForTimeout(250)
  await page.mouse.wheel(0, 700)
  await page.waitForTimeout(250)

  await page.mouse.move(640, 420)
  await page.mouse.down()
  await page.mouse.move(740, 470, { steps: 8 })
  await page.mouse.up()
  await page.waitForTimeout(250)

  await expect(page.locator('.ml-cad-viewer-container')).toBeVisible()
  expect(pageErrors).toEqual([])
})

test('keeps block layer-0 ByLayer entities inheriting INSERT layer colors', async ({
  page
}) => {
  await page.goto('/')
  await uploadFixture(page, blockColorFixturePath)

  const container = page.locator('.ml-cad-container')
  await expect(container).toBeVisible()

  const canvas = page.locator('.ml-cad-container canvas').first()
  await expect(canvas).toBeVisible()

  // Deferred glyph jobs keep the scene marked busy after convert drains, and
  // the animation loop skips WebGL while busy — so the first real paint can
  // land well after any fixed delay. Wait for the drawing to reach the
  // framebuffer before asserting each colour.
  const colorCounts = await waitForDrawingPainted(page)

  expect(colorCounts.white).toBeGreaterThan(20)
  expect(colorCounts.yellow).toBeGreaterThan(20)
  expect(colorCounts.blue).toBeGreaterThan(20)
  expect(colorCounts.magenta).toBeGreaterThan(10)
})
