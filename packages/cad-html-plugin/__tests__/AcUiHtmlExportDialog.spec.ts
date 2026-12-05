/** @jest-environment jsdom */

jest.mock('@mlightcad/cad-simple-viewer', () => ({
  ...jest.requireActual('../../cad-simple-viewer/src/ui/acuiFormControls.ts'),
  ...jest.requireActual('../../cad-simple-viewer/src/ui/AcUiDialog.ts'),
  ...jest.requireActual('../../cad-simple-viewer/src/ui/AcUiTabs.ts'),
  AcEdCommand: class {},
  AcEdCommandStack: {},
  AcApI18n: { t: (key: string) => key },
  AcApDocManager: {
    instance: {
      curDocument: { fileName: 'drawing.dwg' },
      curView: undefined,
      pluginManager: { loadByTrigger: jest.fn().mockResolvedValue(true) },
      editor: { showMessage: jest.fn() }
    }
  }
}))

jest.mock('@mlightcad/cad-html-plugin', () => ({
  ...jest.requireActual('../src/AcApHtmlExportOptions'),
  getHtmlPluginOptions: () => ({}),
  AcApHtmlConvertor: jest.fn().mockImplementation(() => ({
    convert: mockConvert
  }))
}))

import { AcApDocManager } from '@mlightcad/cad-simple-viewer'

import { AcUiHtmlExportDialog } from '../src/ui/AcUiHtmlExportDialog'

const mockConvert = jest.fn().mockResolvedValue(undefined)

describe('AcUiHtmlExportDialog 3D navigation', () => {
  afterEach(() => {
    document.body.replaceChildren()
    jest.clearAllMocks()
  })

  it.each([false, true])(
    'exports the selected navigation capability (%s)',
    async enabled => {
      const dialog = new AcUiHtmlExportDialog()
      const closed = dialog.show()
      const label = [...document.querySelectorAll('label')].find(
        element =>
          element.querySelector('.ml-ui-form-toggle-label')?.textContent ===
          'dialog.exportHtmlDlg.enable3DNavigation'
      )
      const toggle = label?.querySelector<HTMLInputElement>('input')
      expect(toggle).toBeDefined()
      expect(toggle?.checked).toBe(false)
      if (enabled) toggle?.click()

      const ok = [...document.querySelectorAll('button')].find(
        button => button.textContent === 'main.textHeight.ok'
      )
      expect(ok).toBeDefined()
      ok?.click()
      await closed

      expect(mockConvert).toHaveBeenCalledWith(
        'drawing.dwg',
        expect.objectContaining({ enable3DNavigation: enabled }),
        undefined
      )
      expect(AcApDocManager.instance.editor.showMessage).not.toHaveBeenCalled()
    }
  )
})
