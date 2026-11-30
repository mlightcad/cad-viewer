import {
  AcCmColor,
  AcCmTransparency,
  ACGI_DARK_THEME_FOREGROUND,
  ACGI_LIGHT_THEME_FOREGROUND,
  ACGI_PAPER_SPACE_BACKGROUND,
  acgiForegroundColorForBackground,
  AcGiLineWeight,
  AcGiSubEntityTraits
} from '@mlightcad/data-model'
import { ColorSettings } from '@mlightcad/mtext-renderer'

import { AcTrMTextColorUtil } from './AcTrMTextColorUtil.js'

export class AcTrSubEntityTraitsUtil {
  static createDefaultTraits(): AcGiSubEntityTraits {
    return {
      color: new AcCmColor(),
      lineType: {
        type: 'ByLayer',
        name: 'Continuous',
        standardFlag: 0,
        description: 'Solid line',
        totalPatternLength: 0
      },
      lineTypeScale: 1,
      lineWeight: AcGiLineWeight.ByLayer,
      fillType: {
        solidFill: true,
        patternAngle: 0,
        definitionLines: []
      },
      transparency: new AcCmTransparency(),
      thickness: 0,
      layer: '0',
      drawOrder: 0
    }
  }

  /**
   * True when `rgb` is a canvas ACI-7 foreground swatch (black or white), not
   * a concrete block / entity override colour.
   */
  static isCanvasForegroundRgb(rgb: number): boolean {
    return (
      rgb === ACGI_LIGHT_THEME_FOREGROUND || rgb === ACGI_DARK_THEME_FOREGROUND
    )
  }

  /**
   * Retargets a stale canvas-foreground `byBlockColor` to the current layout
   * background. Glyph construction often snapshots ByBlock under a dark model
   * canvas (`0xffffff`); reconstructing those materials on paper without this
   * step bakes absolute white via {@link createTraitsForMText}.
   */
  static retargetByBlockColorForBackground(
    colorSettings: ColorSettings,
    backgroundColor: number
  ): ColorSettings {
    const byBlockRgb = colorSettings.byBlockColor
    if (
      typeof byBlockRgb !== 'number' ||
      !AcTrSubEntityTraitsUtil.isCanvasForegroundRgb(byBlockRgb)
    ) {
      return colorSettings
    }
    const foreground = acgiForegroundColorForBackground(backgroundColor)
    if (byBlockRgb === foreground) {
      return colorSettings
    }
    return { ...colorSettings, byBlockColor: foreground }
  }

  static createTraitsForMText(
    colorSettings: ColorSettings,
    backgroundColor?: number
  ): AcGiSubEntityTraits {
    const background = backgroundColor ?? ACGI_PAPER_SPACE_BACKGROUND
    const resolved = AcTrSubEntityTraitsUtil.retargetByBlockColorForBackground(
      colorSettings,
      background
    )
    const color = AcTrMTextColorUtil.toAcCmColor(resolved.color)
    // Inline `\C0` (ByBlock) glyphs take the colour the entity gives its ByBlock
    // parts (`byBlockColor`). Outside a block that is ACI 7: track the
    // foreground so the glyphs follow background switches instead of being
    // born white and never repainted.
    //
    // Both theme foregrounds (black and white) count as canvas ACI 7 — a
    // ByBlock swatch snapshotted under a dark canvas must not freeze as
    // absolute white when materials are later created on paper.
    if (color.isByBlock) {
      const byBlockRgb = resolved.byBlockColor
      if (
        typeof byBlockRgb !== 'number' ||
        AcTrSubEntityTraitsUtil.isCanvasForegroundRgb(byBlockRgb)
      ) {
        color.setForeground()
      } else {
        color.setRGBValue(byBlockRgb)
      }
    }
    return {
      color,
      lineType: {
        type: 'ByLayer',
        name: 'Continuous',
        standardFlag: 0,
        description: 'Solid line',
        totalPatternLength: 0
      },
      lineTypeScale: 1,
      lineWeight: AcGiLineWeight.ByLayer,
      fillType: {
        solidFill: true,
        patternAngle: 0,
        definitionLines: []
      },
      transparency: new AcCmTransparency(),
      thickness: 0,
      layer: resolved.layer ?? '0',
      drawOrder: 0
    }
  }
}
