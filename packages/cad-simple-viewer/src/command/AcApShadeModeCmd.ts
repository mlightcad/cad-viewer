import type { AcApContext } from '../app/AcApContext.js'
import { AcEdCommand } from '../editor/command/AcEdCommand.js'
import type { AcEditor } from '../editor/input/AcEditor.js'
import { AcEdPromptKeywordOptions } from '../editor/input/prompt/AcEdPromptKeywordOptions.js'
import { AcEdPromptStatus } from '../editor/input/prompt/AcEdPromptStatus.js'
import { AcEdOpenMode } from '../editor/view/AcEdOpenMode.js'
import { AcApI18n } from '../i18n/AcApI18n.js'

/**
 * SHADEMODE keyword → narrowed mesh visual-style preset.
 *
 * Options match AutoCAD SHADEMODE labels that {@link AcDbSubDMesh.subWorldDraw}
 * can distinguish: 2D/3D wireframe (edges) vs Gouraud (filled). Flat / Hidden /
 * Edges-on all collapse to the same filled path today.
 */
type ShadeModeKeyword = '2Dwireframe' | '3Dwireframe' | 'Gouraud'

/** Local mirror of {@link AcApMeshVisualStyleKind} — avoid static service import. */
type MeshVisualStyleKind = '2dWireframe' | 'Wireframe' | 'Realistic'

const KEYWORD_TO_KIND: Record<ShadeModeKeyword, MeshVisualStyleKind> = {
  '2Dwireframe': '2dWireframe',
  '3Dwireframe': 'Wireframe',
  Gouraud: 'Realistic'
}

const KIND_TO_KEYWORD: Record<MeshVisualStyleKind, ShadeModeKeyword> = {
  '2dWireframe': '2Dwireframe',
  Wireframe: '3Dwireframe',
  Realistic: 'Gouraud'
}

const KEYWORDS: ShadeModeKeyword[] = [
  '2Dwireframe',
  '3Dwireframe',
  'Gouraud'
]

/**
 * SHADEMODE — sets the active viewport shading mode (AutoCAD-compatible,
 * narrowed for 2D mesh rendering).
 *
 * @see https://help.autodesk.com/view/ACD/2024/ENU/?guid=GUID-A2D7CD17-516B-42EB-AE65-49D974570B90
 */
export class AcApShadeModeCmd extends AcEdCommand {
  constructor() {
    super()
    this.mode = AcEdOpenMode.Write
  }

  async execute(context: AcApContext) {
    // Dynamic imports: leaf-registered from AcApDocManager, so static imports of
    // DocManager / VisualStyleService would close a Jest/CJS init cycle.
    const { AcApVisualStyleService } = await import(
      '../service/AcApVisualStyleService.js'
    )
    const { AcApDocManager } = await import('../app/AcApDocManager.js')

    const db = context.doc.database
    const choice = await this.askOption(
      context.view.editor,
      KIND_TO_KEYWORD[AcApVisualStyleService.currentKind(db)]
    )
    if (choice === undefined) return

    AcApVisualStyleService.applyKind(db, KEYWORD_TO_KIND[choice])
    AcApDocManager.instance.regen()
  }

  private async askOption(
    editor: AcEditor,
    defaultKey: ShadeModeKeyword
  ): Promise<ShadeModeKeyword | undefined> {
    const prompt = new AcEdPromptKeywordOptions(
      AcApI18n.t('jig.shademode.enterOption')
    )
    prompt.allowNone = true
    const byGlobal = new Map<string, ShadeModeKeyword>()
    for (const key of KEYWORDS) {
      const base = `jig.shademode.keywords.${this.keywordI18nKey(key)}`
      const global = AcApI18n.t(`${base}.global`)
      const keyword = prompt.keywords.add(
        AcApI18n.t(`${base}.display`),
        global,
        AcApI18n.t(`${base}.local`)
      )
      byGlobal.set(global, key)
      if (key === defaultKey) prompt.keywords.default = keyword
    }

    const result = await editor.getKeywords(prompt)
    if (result.status === AcEdPromptStatus.None) return defaultKey
    if (
      result.status !== AcEdPromptStatus.OK &&
      result.status !== AcEdPromptStatus.Keyword
    ) {
      return undefined
    }
    return byGlobal.get(result.stringResult ?? '') ?? defaultKey
  }

  private keywordI18nKey(key: ShadeModeKeyword): string {
    switch (key) {
      case '2Dwireframe':
        return 'wireframe2d'
      case '3Dwireframe':
        return 'wireframe3d'
      case 'Gouraud':
        return 'gouraud'
    }
  }
}
