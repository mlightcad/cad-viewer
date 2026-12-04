import {
  AcCmColorUtil,
  AcDbDatabase,
  AcDbSystemVariables,
  AcDbSysVarManager
} from '@mlightcad/data-model'
import {
  acTrSetHighlightSelectColor,
  BUILTIN_HIGHLIGHT_SELECT_COLOR
} from '@mlightcad/three-renderer'

/**
 * Resolves `SELECTIONEFFECTCOLOR` to a packed RGB selection highlight.
 *
 * - `0` — AutoCAD built-in glow ({@link BUILTIN_HIGHLIGHT_SELECT_COLOR})
 * - `1`–`255` — ACI palette via {@link AcCmColorUtil.getColorByIndex}
 *
 * Kept out of {@link ./AcEdUiColor.ts} so editor chrome helpers do not pull
 * `@mlightcad/three-renderer` into Jest/CJS cycles.
 *
 * @param value - Raw `SELECTIONEFFECTCOLOR` sysvar value
 * @returns Packed `0xRRGGBB` suitable for {@link acTrSetHighlightSelectColor}
 */
export function resolveSelectionEffectColor(value: unknown): number {
  const index =
    typeof value === 'number'
      ? Math.trunc(value)
      : Number.parseInt(String(value), 10)
  if (!Number.isFinite(index) || index <= 0) {
    return BUILTIN_HIGHLIGHT_SELECT_COLOR
  }
  const clamped = Math.min(255, Math.max(1, index))
  return (
    AcCmColorUtil.getColorByIndex(clamped) ?? BUILTIN_HIGHLIGHT_SELECT_COLOR
  )
}

/**
 * Applies `SELECTIONEFFECTCOLOR` from the database to the shared highlight colour.
 *
 * @param database - Drawing whose registry sysvar is read
 * @returns The packed RGB that was applied
 */
export function applySelectionEffectColor(database: AcDbDatabase): number {
  const raw = AcDbSysVarManager.instance().getVar(
    AcDbSystemVariables.SELECTIONEFFECTCOLOR,
    database
  )
  const rgb = resolveSelectionEffectColor(raw)
  acTrSetHighlightSelectColor(rgb)
  return rgb
}
