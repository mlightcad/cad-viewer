import type { AcApContext } from '../app/AcApContext.js'
import { AcEdCommand } from '../editor/command/AcEdCommand.js'
import type { AcEditor } from '../editor/input/AcEditor.js'
import { AcEdPromptKeywordOptions } from '../editor/input/prompt/AcEdPromptKeywordOptions.js'
import { AcEdPromptStatus } from '../editor/input/prompt/AcEdPromptStatus.js'
import { AcEdOpenMode } from '../editor/view/AcEdOpenMode.js'
import { AcApI18n } from '../i18n/AcApI18n.js'

/**
 * VSCURRENT keyword → narrowed mesh visual-style preset.
 *
 * Options match AutoCAD VSCURRENT styles that
 * {@link AcDbSubDMesh.subWorldDraw} distinguishes: 2dwireframe / Wireframe
 * (edges) vs Realistic (filled). Other shaded styles collapse to Realistic.
 */
type VsCurrentKeyword = '2dwireframe' | 'Wireframe' | 'Realistic'

/** Local mirror of {@link AcApMeshVisualStyleKind} — avoid static service import. */
type MeshVisualStyleKind = '2dWireframe' | 'Wireframe' | 'Realistic'

const KEYWORD_TO_KIND: Record<VsCurrentKeyword, MeshVisualStyleKind> = {
  '2dwireframe': '2dWireframe',
  Wireframe: 'Wireframe',
  Realistic: 'Realistic'
}

const KIND_TO_KEYWORD: Record<MeshVisualStyleKind, VsCurrentKeyword> = {
  '2dWireframe': '2dwireframe',
  Wireframe: 'Wireframe',
  Realistic: 'Realistic'
}

const KEYWORDS: VsCurrentKeyword[] = [
  '2dwireframe',
  'Wireframe',
  'Realistic'
]

/**
 * VSCURRENT — sets the visual style in the current viewport (AutoCAD-compatible,
 * narrowed for 2D mesh rendering).
 *
 * @see https://help.autodesk.com/view/ACD/2024/ENU/?guid=GUID-7990D01B-F913-497A-8623-631646AF135B
 */
export class AcApVsCurrentCmd extends AcEdCommand {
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
    defaultKey: VsCurrentKeyword
  ): Promise<VsCurrentKeyword | undefined> {
    const prompt = new AcEdPromptKeywordOptions(
      AcApI18n.t('jig.vscurrent.enterOption')
    )
    prompt.allowNone = true
    const byGlobal = new Map<string, VsCurrentKeyword>()
    for (const key of KEYWORDS) {
      const base = `jig.vscurrent.keywords.${this.keywordI18nKey(key)}`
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

  private keywordI18nKey(key: VsCurrentKeyword): string {
    switch (key) {
      case '2dwireframe':
        return 'wireframe2d'
      case 'Wireframe':
        return 'wireframe'
      case 'Realistic':
        return 'realistic'
    }
  }
}
