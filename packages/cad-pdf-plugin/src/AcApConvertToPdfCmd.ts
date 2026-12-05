import {
  AcApContext,
  AcApDocManager,
  AcApI18n,
  AcEdCommand,
  AcEdPromptKeywordOptions,
  AcEdPromptStatus
} from '@mlightcad/cad-simple-viewer'

import { AcApPdfConvertor } from './AcApPdfConvertor.js'
import {
  type AcApPdfColorMode,
  type AcApPdfExportOptions,
  type AcApPdfModelSpaceFit,
  resolveAcApPdfExportOptions
} from './AcApPdfExportOptions.js'

/**
 * Command for converting the current CAD drawing to PDF format.
 *
 * Registered as `-cpdf` (command-line prompts). Also registered as `cpdf` when
 * no UI dialog command is already present (e.g. cad-simple-viewer without
 * cad-viewer).
 */
export class AcApConvertToPdfCmd extends AcEdCommand {
  /**
   * Prompts for export options, then renders and downloads the PDF.
   *
   * @param context - Application context for the active document
   */
  async execute(context: AcApContext) {
    const options = await this.promptOptions()
    if (!options) {
      return
    }

    const converter = new AcApPdfConvertor()
    await converter.convert(context, options)
  }

  private async promptOptions(): Promise<AcApPdfExportOptions | undefined> {
    const defaults = resolveAcApPdfExportOptions()

    const modelSpaceFit = await this.promptModelSpaceFit()
    if (modelSpaceFit === undefined) {
      return undefined
    }

    const exportLayouts = await this.promptYesNo(
      'jig.cpdf.exportLayouts',
      defaults.exportLayouts
    )
    if (exportLayouts === undefined) {
      return undefined
    }

    let exportEmptyLayouts = defaults.exportEmptyLayouts
    if (exportLayouts) {
      const emptyLayouts = await this.promptYesNo(
        'jig.cpdf.exportEmptyLayouts',
        defaults.exportEmptyLayouts
      )
      if (emptyLayouts === undefined) {
        return undefined
      }
      exportEmptyLayouts = emptyLayouts
    }

    const textMode = await this.promptTextMode()
    if (textMode === undefined) {
      return undefined
    }

    const colorMode = await this.promptColorMode()
    if (colorMode === undefined) {
      return undefined
    }

    return resolveAcApPdfExportOptions({
      modelSpaceFit,
      exportLayouts,
      exportEmptyLayouts,
      textMode,
      colorMode
    })
  }

  /**
   * Prompts the colour treatment: keep entity colours, or black drawing
   * content on white paper (monochrome).
   */
  private async promptColorMode(): Promise<AcApPdfColorMode | undefined> {
    const defaults = resolveAcApPdfExportOptions()
    const prompt = new AcEdPromptKeywordOptions(
      AcApI18n.t('jig.cpdf.colorMode')
    )
    prompt.allowNone = true
    const color = prompt.keywords.add(
      AcApI18n.t('jig.cpdf.keywords.color.display'),
      AcApI18n.t('jig.cpdf.keywords.color.global'),
      AcApI18n.t('jig.cpdf.keywords.color.local')
    )
    const monochrome = prompt.keywords.add(
      AcApI18n.t('jig.cpdf.keywords.monochrome.display'),
      AcApI18n.t('jig.cpdf.keywords.monochrome.global'),
      AcApI18n.t('jig.cpdf.keywords.monochrome.local')
    )
    prompt.keywords.default =
      defaults.colorMode === 'monochrome' ? monochrome : color

    const result = await AcApDocManager.instance.editor.getKeywords(prompt)
    if (result.status === AcEdPromptStatus.Cancel) {
      return undefined
    }
    if (result.status === AcEdPromptStatus.None) {
      return defaults.colorMode
    }
    if (
      result.status === AcEdPromptStatus.OK ||
      result.status === AcEdPromptStatus.Keyword
    ) {
      if (!result.stringResult) {
        return defaults.colorMode
      }
      return result.stringResult === 'Monochrome' ? 'monochrome' : 'color'
    }
    return undefined
  }

  /**
   * Prompts how text is painted: real PDF text (small file, selectable) or
   * vector glyph outlines (current behaviour).
   */
  private async promptTextMode(): Promise<'vector' | 'text' | undefined> {
    const defaults = resolveAcApPdfExportOptions()
    const prompt = new AcEdPromptKeywordOptions(
      AcApI18n.t('jig.cpdf.textMode')
    )
    prompt.allowNone = true
    const text = prompt.keywords.add(
      AcApI18n.t('jig.cpdf.keywords.text.display'),
      AcApI18n.t('jig.cpdf.keywords.text.global'),
      AcApI18n.t('jig.cpdf.keywords.text.local')
    )
    const vector = prompt.keywords.add(
      AcApI18n.t('jig.cpdf.keywords.vector.display'),
      AcApI18n.t('jig.cpdf.keywords.vector.global'),
      AcApI18n.t('jig.cpdf.keywords.vector.local')
    )
    prompt.keywords.default = defaults.textMode === 'vector' ? vector : text

    const result = await AcApDocManager.instance.editor.getKeywords(prompt)
    if (result.status === AcEdPromptStatus.Cancel) {
      return undefined
    }
    if (result.status === AcEdPromptStatus.None) {
      return defaults.textMode
    }
    if (
      result.status === AcEdPromptStatus.OK ||
      result.status === AcEdPromptStatus.Keyword
    ) {
      if (!result.stringResult) {
        return defaults.textMode
      }
      return result.stringResult === 'Vector' ? 'vector' : 'text'
    }
    return undefined
  }

  private async promptModelSpaceFit(): Promise<
    AcApPdfModelSpaceFit | undefined
  > {
    const defaults = resolveAcApPdfExportOptions()
    const prompt = new AcEdPromptKeywordOptions(
      AcApI18n.t('jig.cpdf.modelSpaceFit')
    )
    prompt.allowNone = true
    const extents = prompt.keywords.add(
      AcApI18n.t('jig.cpdf.keywords.extents.display'),
      AcApI18n.t('jig.cpdf.keywords.extents.global'),
      AcApI18n.t('jig.cpdf.keywords.extents.local')
    )
    const display = prompt.keywords.add(
      AcApI18n.t('jig.cpdf.keywords.display.display'),
      AcApI18n.t('jig.cpdf.keywords.display.global'),
      AcApI18n.t('jig.cpdf.keywords.display.local')
    )
    const smart = prompt.keywords.add(
      AcApI18n.t('jig.cpdf.keywords.smart.display'),
      AcApI18n.t('jig.cpdf.keywords.smart.global'),
      AcApI18n.t('jig.cpdf.keywords.smart.local')
    )
    prompt.keywords.default =
      defaults.modelSpaceFit === 'display'
        ? display
        : defaults.modelSpaceFit === 'extents'
          ? extents
          : smart

    const result = await AcApDocManager.instance.editor.getKeywords(prompt)
    if (result.status === AcEdPromptStatus.Cancel) {
      return undefined
    }
    if (result.status === AcEdPromptStatus.None) {
      return defaults.modelSpaceFit
    }
    if (
      result.status === AcEdPromptStatus.OK ||
      result.status === AcEdPromptStatus.Keyword
    ) {
      if (!result.stringResult) {
        return defaults.modelSpaceFit
      }
      if (result.stringResult === 'Display') {
        return 'display'
      }
      if (result.stringResult === 'Extents') {
        return 'extents'
      }
      return 'smart'
    }
    return undefined
  }

  private async promptYesNo(
    messageKey: string,
    defaultYes: boolean
  ): Promise<boolean | undefined> {
    const prompt = new AcEdPromptKeywordOptions(AcApI18n.t(messageKey))
    prompt.allowNone = true
    const yes = prompt.keywords.add(
      AcApI18n.t('jig.cpdf.keywords.yes.display'),
      AcApI18n.t('jig.cpdf.keywords.yes.global'),
      AcApI18n.t('jig.cpdf.keywords.yes.local')
    )
    const no = prompt.keywords.add(
      AcApI18n.t('jig.cpdf.keywords.no.display'),
      AcApI18n.t('jig.cpdf.keywords.no.global'),
      AcApI18n.t('jig.cpdf.keywords.no.local')
    )
    prompt.keywords.default = defaultYes ? yes : no

    const result = await AcApDocManager.instance.editor.getKeywords(prompt)
    if (result.status === AcEdPromptStatus.Cancel) {
      return undefined
    }
    if (result.status === AcEdPromptStatus.None) {
      return defaultYes
    }
    if (
      result.status === AcEdPromptStatus.OK ||
      result.status === AcEdPromptStatus.Keyword
    ) {
      if (!result.stringResult) {
        return defaultYes
      }
      return result.stringResult === 'Yes'
    }
    return undefined
  }
}
