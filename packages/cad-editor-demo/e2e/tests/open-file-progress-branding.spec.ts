import path from 'node:path'
import { fileURLToPath } from 'node:url'

import type { AcApDocManager } from '@mlightcad/cad-simple-viewer'
import { expect, test } from '@playwright/test'

const currentDir = path.dirname(fileURLToPath(import.meta.url))
const fixture = path.resolve(currentDir, '../fixtures/minimal-line.dxf')
const viewerModule = `/@fs${path.resolve(currentDir, '../../../cad-simple-viewer/src/index.ts')}`
type TestWindow = Window & {
  testManager: AcApDocManager
  openResult: Promise<boolean>
}

test.setTimeout(180_000)

for (const [description, showBrand] of [
  ['default', undefined],
  ['disabled', false]
] as const) {
  test(`${description} open-file branding leaves the busy indicator branded`, async ({
    page
  }) => {
    let releaseDownload!: () => void
    const downloadGate = new Promise<void>(resolve => {
      releaseDownload = resolve
    })
    await page.route('**/open-progress-fixture.dxf', async route => {
      await downloadGate
      await route.fulfill({ path: fixture, contentType: 'application/dxf' })
    })
    await page.goto('/')
    await expect(page.locator('.upload-screen')).toBeVisible()

    const request = page.waitForRequest('**/open-progress-fixture.dxf')
    await page.evaluate(
      async ({ moduleUrl, showBrand }) => {
        const cad: typeof import('@mlightcad/cad-simple-viewer') = await import(
          /* @vite-ignore */ moduleUrl
        )
        const host = document.createElement('div')
        host.style.width = '640px'
        host.style.height = '480px'
        document.body.appendChild(host)
        const manager = cad.AcApDocManager.createInstance({
          container: host,
          simpleUi: false,
          useMainThreadDraw: true,
          openFileProgressShowBrand: showBrand
        })
        const state = window as TestWindow
        state.testManager = manager
        state.openResult = manager.openUrl(
          new URL('/open-progress-fixture.dxf', location.href).href
        )
      },
      { moduleUrl: viewerModule, showBrand }
    )

    try {
      await request
      const overlay = page.locator('.ml-ccl-overlay:visible')
      await expect(overlay).toHaveCount(1)
      await expect(overlay.locator('.ml-ccl-spinner')).toBeVisible()
      await expect(overlay.locator('.ml-ccl-message')).not.toBeEmpty()
      await expect(overlay.locator('.ml-ccl-spinner-icon')).toHaveCount(
        showBrand === false ? 0 : 1
      )
    } finally {
      releaseDownload()
    }

    expect(await page.evaluate(() => (window as TestWindow).openResult)).toBe(
      true
    )
    await expect(page.locator('.ml-ccl-overlay:visible')).toHaveCount(0, {
      timeout: 60_000
    })
    await page.evaluate(() => {
      ;(window as TestWindow).testManager.showBusyIndicator('Busy')
    })
    const busy = page.locator('.ml-ccl-overlay').filter({ hasText: 'Busy' })
    await expect(busy).toBeVisible()
    await expect(busy.locator('.ml-ccl-spinner-icon')).toBeVisible()
    await page.evaluate(() => {
      ;(window as TestWindow).testManager.hideBusyIndicator()
    })
  })
}
