/**
 * @jest-environment jsdom
 */

import {
  acapDefaultMouseBindings,
  acapResolveMouseBindings
} from '../src/app/AcApMouseBindings'
import { AcApSettingManager } from '../src/app/AcApSettingManager'
import { AcApI18n } from '../src/i18n/AcApI18n'
import enMain from '../src/i18n/en/main'
import { AcUiMouseBindingsDialog } from '../src/ui/AcUiMouseBindingsDialog'

describe('mouse bindings dialog', () => {
  beforeAll(() => {
    AcApI18n.mergeLocaleMessage('en', { main: enMain })
    AcApI18n.setCurrentLocale('en')
  })

  beforeEach(() => {
    localStorage.clear()
    AcApSettingManager.resetInstanceForTesting()
  })

  it('rejects conflicts and persists a valid assignment', async () => {
    const closed = AcUiMouseBindingsDialog.open()
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!
    const pan = dialog.querySelector<HTMLSelectElement>(
      '[data-mode="2d"][data-action="pan"] select'
    )!
    const save = Array.from(dialog.querySelectorAll('button')).find(
      button => button.textContent === 'Save'
    )!

    pan.value = 'left'
    pan.dispatchEvent(new Event('change'))
    save.click()
    expect(dialog.querySelector('[role="alert"]')?.textContent).toContain(
      'Select / pick'
    )
    expect(AcApSettingManager.instance.get('mouseBindings')['2d'].pan).toBe(
      'middle'
    )

    const select = dialog.querySelector<HTMLSelectElement>(
      '[data-mode="2d"][data-action="select"] select'
    )!
    const confirm = dialog.querySelector<HTMLSelectElement>(
      '[data-mode="2d"][data-action="confirm"] select'
    )!
    select.value = 'right'
    select.dispatchEvent(new Event('change'))
    confirm.value = 'middle'
    confirm.dispatchEvent(new Event('change'))
    expect(dialog.querySelector('input[type="checkbox"]')).toBeNull()
    save.click()
    await expect(closed).resolves.toBe(true)
    expect(AcApSettingManager.instance.get('mouseBindings')['2d']).toEqual({
      select: 'right',
      pan: 'left',
      confirm: 'middle'
    })
  })

  it('does not save a reset when the dialog is cancelled', async () => {
    const settings = AcApSettingManager.instance
    const bindings = acapResolveMouseBindings({
      '2d': { pan: 'right' }
    })
    settings.set('mouseBindings', bindings)

    const closed = AcUiMouseBindingsDialog.open()
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!
    const button = (text: string) =>
      Array.from(dialog.querySelectorAll('button')).find(
        element => element.textContent === text
      )!
    button('Restore built-in defaults').click()
    button('Cancel').click()

    await expect(closed).resolves.toBe(false)
    expect(settings.get('mouseBindings')['2d'].pan).toBe('right')
  })

  it('saves built-in defaults when reset is confirmed', async () => {
    AcApSettingManager.configure({
      defaults: {
        mouseBindings: acapResolveMouseBindings({
          '2d': { pan: 'right' }
        })
      }
    })
    const closed = AcUiMouseBindingsDialog.open()
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!
    const button = (text: string) =>
      Array.from(dialog.querySelectorAll('button')).find(
        element => element.textContent === text
      )!
    button('Restore built-in defaults').click()
    button('Save').click()

    await expect(closed).resolves.toBe(true)
    expect(AcApSettingManager.instance.get('mouseBindings')).toEqual(
      acapDefaultMouseBindings()
    )
    expect(JSON.parse(localStorage.getItem('settings')!).mouseBindings).toEqual(
      acapDefaultMouseBindings()
    )
  })
})
