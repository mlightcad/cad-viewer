import path from 'node:path'
import { fileURLToPath } from 'node:url'

import type { AcApDocManager } from '@mlightcad/cad-simple-viewer'
import { expect, type Page, test } from '@playwright/test'

import { uploadFixture } from '../helpers/fileUpload'

const fixture = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../fixtures/minimal-line.dxf'
)

type ViewerWindow = Window & {
  AcApDocManager: typeof AcApDocManager
  hoverTrace: { hover: number; unhover: number; mouseMove: number }
}

async function linePoint(page: Page, x = 50) {
  return page.evaluate(x => {
    const view = (window as ViewerWindow).AcApDocManager.instance.curView
    const point = view.canvasToViewport(view.worldToScreen({ x, y: 0 }))
    return { x: point.x, y: point.y }
  }, x)
}

test('hover can be toggled without breaking pointer input or selection', async ({
  page
}) => {
  test.setTimeout(180_000)
  await page.goto('/')
  let reloaded = false
  const onNavigation = (frame: ReturnType<Page['mainFrame']>) => {
    if (frame === page.mainFrame()) reloaded = true
  }
  page.on('framenavigated', onNavigation)
  await uploadFixture(page, fixture)
  const canvas = page.locator('.ml-cad-container canvas').first()
  await expect
    .poll(async () => reloaded || (await canvas.isVisible()), {
      timeout: 90_000
    })
    .toBe(true)
  page.off('framenavigated', onNavigation)
  // Vite can reload after discovering a new dependency during the first open.
  if (reloaded && !(await canvas.isVisible())) {
    await page.goto('/')
    await uploadFixture(page, fixture)
  }
  await expect(canvas).toBeVisible({ timeout: 60_000 })
  await page.waitForFunction(
    () =>
      Boolean(
        (window as Window & { AcApDocManager?: typeof AcApDocManager })
          .AcApDocManager?.instance?.curDocument
      ),
    undefined,
    { timeout: 60_000 }
  )

  await page.evaluate(() => {
    const manager = (window as ViewerWindow).AcApDocManager.instance
    manager.curView.zoomTo({
      getSize: (target: { x: number; y: number }) =>
        Object.assign(target, { x: 100, y: 100 }),
      getCenter: (target: { x: number; y: number }) =>
        Object.assign(target, { x: 50, y: 0 })
    })
  })
  await expect
    .poll(
      () =>
        page.evaluate(
          () =>
            (window as ViewerWindow).AcApDocManager.instance.curView.pick({
              x: 50,
              y: 0
            }).length
        ),
      { timeout: 30_000 }
    )
    .toBeGreaterThan(0)

  await page.locator('.ml-setting-button').click()
  await page
    .locator('.el-dropdown-menu:visible')
    .getByRole('menuitem', { name: /Entity Info/ })
    .click()

  await page.evaluate(() => {
    const state = window as ViewerWindow
    const view = state.AcApDocManager.instance.curView
    state.hoverTrace = { hover: 0, unhover: 0, mouseMove: 0 }
    const onHover = view.onHover.bind(view)
    const onUnhover = view.onUnhover.bind(view)
    view.onHover = id => {
      state.hoverTrace.hover++
      onHover(id)
    }
    view.onUnhover = id => {
      state.hoverTrace.unhover++
      onUnhover(id)
    }
    view.events.mouseMove.addEventListener(() => state.hoverTrace.mouseMove++)
  })

  const point = await linePoint(page)
  const lineClip = {
    x: Math.floor(point.x - 40),
    y: Math.floor(point.y - 4),
    width: 10,
    height: 8
  }
  const normalLine = await page.screenshot({ clip: lineClip })
  await page.mouse.move(point.x, point.y)
  const popup = page.locator('.ml-entity-info')
  await expect(popup).toBeVisible()
  await expect
    .poll(async () =>
      (await page.screenshot({ clip: lineClip })).equals(normalLine)
    )
    .toBe(false)
  expect(
    await page.evaluate(() => (window as ViewerWindow).hoverTrace.hover)
  ).toBeGreaterThan(0)

  await page.evaluate(() => {
    ;(window as ViewerWindow).AcApDocManager.instance.entityHoverEnabled = false
  })
  await expect(popup).toHaveCount(0)
  await expect
    .poll(async () =>
      (await page.screenshot({ clip: lineClip })).equals(normalLine)
    )
    .toBe(true)
  const disabledTrace = await page.evaluate(
    () => (window as ViewerWindow).hoverTrace
  )
  expect(disabledTrace.unhover).toBeGreaterThan(0)

  await page.mouse.move(point.x, point.y + 35)
  await page.mouse.move(point.x, point.y)
  await page.waitForTimeout(1200)
  const afterMove = await page.evaluate(
    () => (window as ViewerWindow).hoverTrace
  )
  expect(afterMove.hover).toBe(disabledTrace.hover)
  expect(afterMove.mouseMove).toBeGreaterThan(disabledTrace.mouseMove)
  await expect(popup).toHaveCount(0)
  const cursor = await page.evaluate(point => {
    const view = (window as ViewerWindow).AcApDocManager.instance.curView
    const expected = view.viewportToCanvas(point)
    return {
      actual: { x: view.curMousePos.x, y: view.curMousePos.y },
      expected: { x: expected.x, y: expected.y }
    }
  }, point)
  expect(Math.abs(cursor.actual.x - cursor.expected.x)).toBeLessThanOrEqual(1)
  expect(Math.abs(cursor.actual.y - cursor.expected.y)).toBeLessThanOrEqual(1)

  await page.evaluate(() => {
    ;(window as ViewerWindow).AcApDocManager.instance.entityHoverEnabled = true
  })
  await page.mouse.move(point.x, point.y + 35)
  await page.mouse.move(point.x, point.y)
  await expect(popup).toBeVisible()
  expect(
    await page.evaluate(() => (window as ViewerWindow).hoverTrace.hover)
  ).toBeGreaterThan(afterMove.hover)

  await page.evaluate(() => {
    ;(window as ViewerWindow).AcApDocManager.instance.entityHoverEnabled = false
  })
  await expect(popup).toHaveCount(0)
  await page.mouse.click(point.x, point.y)
  const selection = () =>
    page.evaluate(
      () =>
        (window as ViewerWindow).AcApDocManager.instance.curView.selectionSet
          .ids.length
    )
  await expect.poll(selection).toBe(1)
  await page.evaluate(() => {
    ;(window as ViewerWindow).AcApDocManager.instance.entityHoverEnabled = true
  })
  const selectedPoint = await linePoint(page, 25)
  await page.mouse.move(selectedPoint.x, selectedPoint.y + 35)
  await page.mouse.move(selectedPoint.x, selectedPoint.y)
  await expect(popup).toBeVisible()
  await page.evaluate(() => {
    ;(window as ViewerWindow).AcApDocManager.instance.entityHoverEnabled = false
  })
  await expect(popup).toHaveCount(0)
  expect(await selection()).toBe(1)
  await page.keyboard.press('Escape')
  await expect.poll(selection).toBe(0)

  const box = await canvas.boundingBox()
  if (!box) throw new Error('Canvas bounding box is unavailable')
  const x = box.x + box.width * 0.7
  const y = box.y + box.height * 0.7
  const target = () =>
    page.evaluate(() =>
      (
        window as ViewerWindow
      ).AcApDocManager.instance.curView.activeLayoutView.orbitTarget.toArray()
    )
  const beforePan = await target()
  await page.mouse.move(x, y)
  await page.mouse.down({ button: 'middle' })
  await page.mouse.move(x + 70, y + 30, { steps: 6 })
  await page.mouse.up({ button: 'middle' })
  await expect.poll(target).not.toEqual(beforePan)

  const command = page.locator('input.ml-cli-text')
  await command.fill('laylck')
  await command.press('Enter')
  await expect
    .poll(() =>
      page.evaluate(
        () => (window as ViewerWindow).AcApDocManager.instance.editor.isActive
      )
    )
    .toBe(true)
  const newPoint = await linePoint(page)
  await page.mouse.click(newPoint.x, newPoint.y)
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (
            window as ViewerWindow
          ).AcApDocManager.instance.curDocument.database.tables.layerTable.getAt(
            '0'
          )?.isLocked
      )
    )
    .toBe(true)
})
