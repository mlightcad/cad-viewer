import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import type { AcApDocManager } from '@mlightcad/cad-simple-viewer'
import { expect, type Page, test } from '@playwright/test'

import { selectAccessMode, selectInitialViewMode } from '../helpers/fileUpload'

const fixture = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../fixtures/saved-view-offscreen.dxf'
)

async function openDrawing(
  page: Page,
  initialView: 'Auto' | 'Saved',
  zoomedIn = false
) {
  await page.goto('/')
  await selectAccessMode(page, 'Write')
  await selectInitialViewMode(page, initialView)
  let contents = await readFile(fixture, 'utf8')
  if (zoomedIn) {
    contents = contents.replace('12\n5000\n22\n5000', '12\n20\n22\n15')
  }
  await page.locator('.file-open-host input[type="file"]').setInputFiles({
    name: 'saved-view.dxf',
    mimeType: 'application/dxf',
    buffer: Buffer.from(contents)
  })
  await expect(page.locator('.ml-cad-container canvas').first()).toBeVisible({
    timeout: 60_000
  })
  await expect(page.locator('.ml-ccl-overlay:visible')).toHaveCount(0, {
    timeout: 90_000
  })
  await page.waitForFunction(() => {
    const manager = (
      window as Window & { AcApDocManager?: typeof AcApDocManager }
    ).AcApDocManager?.instance
    return !!manager?.curView?.getDrawingExtents()
  })
}

async function cameraTarget(page: Page) {
  return page.evaluate(async () => {
    const manager = (
      window as Window & { AcApDocManager: typeof AcApDocManager }
    ).AcApDocManager.instance
    await manager.curView.waitUntilIdle(60_000)
    return manager.curView.activeLayoutView.orbitTarget.toArray()
  })
}

test('Auto falls back when the saved view misses the drawing', async ({
  page
}) => {
  await openDrawing(page, 'Auto')
  await expect.poll(async () => (await cameraTarget(page))[0]).toBeCloseTo(50)
})

test('Auto preserves a saved detail view', async ({ page }) => {
  await openDrawing(page, 'Auto', true)
  await page.waitForTimeout(500)
  expect((await cameraTarget(page))[0]).toBeCloseTo(20)
})

test('explicit Saved preserves an off-screen saved view', async ({ page }) => {
  await openDrawing(page, 'Saved')
  await page.waitForTimeout(500)
  expect((await cameraTarget(page))[0]).toBeCloseTo(5000)
})
