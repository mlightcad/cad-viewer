/**
 * @jest-environment jsdom
 */

import { AcDbDatabase } from '@mlightcad/data-model'

import { acapDefaultMouseBindings } from '../src/app/AcApMouseBindings'
import { AcApSettingManager } from '../src/app/AcApSettingManager'
import { AcApI18n } from '../src/i18n/AcApI18n'
import enMain from '../src/i18n/en/main'
import { AcUiOptionsDialog } from '../src/ui/AcUiOptionsDialog'

function select(dialog: HTMLElement, mode: string, action: string) {
  return dialog.querySelector<HTMLSelectElement>(
    `[data-mode="${mode}"][data-action="${action}"] select`
  )!
}

function button(dialog: HTMLElement, text: string) {
  return Array.from(dialog.querySelectorAll('button')).find(
    element => element.textContent === text
  )!
}

describe('Options dialog mouse tab', () => {
  beforeAll(() => {
    AcApI18n.mergeLocaleMessage('en', { main: enMain })
    AcApI18n.setCurrentLocale('en')
  })

  beforeEach(() => {
    localStorage.clear()
    AcApSettingManager.resetInstanceForTesting()
    document.body.replaceChildren()
  })

  it('saves mouse bindings when the dialog is confirmed', async () => {
    const database = new AcDbDatabase()
    const opened = AcUiOptionsDialog.open(document.body, database)
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!

    const tab = Array.from(dialog.querySelectorAll('[role="tab"]')).find(
      element => element.textContent === 'Mouse bindings'
    )!
    tab.dispatchEvent(new MouseEvent('click'))
    const pan = select(dialog, '2d', 'pan')
    pan.value = 'right'
    pan.dispatchEvent(new Event('change'))
    button(dialog, 'OK').click()

    await opened
    expect(AcApSettingManager.instance.get('mouseBindings')['2d'].pan).toBe(
      'right'
    )
  })

  it('keeps the dialog open and shows the conflict when bindings collide', async () => {
    const database = new AcDbDatabase()
    const opened = AcUiOptionsDialog.open(document.body, database)
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!

    const pan = select(dialog, '2d', 'pan')
    pan.value = 'left'
    pan.dispatchEvent(new Event('change'))
    button(dialog, 'OK').click()

    expect(dialog.querySelector('[role="alert"]')?.textContent).toContain(
      'Select / pick'
    )
    expect(AcApSettingManager.instance.get('mouseBindings')).toEqual(
      acapDefaultMouseBindings()
    )
    expect(dialog.isConnected).toBe(true)

    button(dialog, 'Cancel').click()
    await opened
  })
})
