/**
 * @jest-environment jsdom
 */
import { AcCmColorUtil } from '@mlightcad/data-model'
import {
  BUILTIN_HIGHLIGHT_SELECT_COLOR,
  HIGHLIGHT_SELECT_COLOR
} from '@mlightcad/three-renderer'

import { resolveSelectionEffectColor } from '../src/editor/global/AcEdSelectionEffectColor'
import { acedCursorTotalLengthFromCursorSize } from '../src/editor/input/AcEdCursorManager'

describe('resolveSelectionEffectColor', () => {
  it('uses the built-in cyan for 0 / invalid', () => {
    expect(resolveSelectionEffectColor(0)).toBe(BUILTIN_HIGHLIGHT_SELECT_COLOR)
    expect(resolveSelectionEffectColor(-1)).toBe(BUILTIN_HIGHLIGHT_SELECT_COLOR)
    expect(resolveSelectionEffectColor('default')).toBe(
      BUILTIN_HIGHLIGHT_SELECT_COLOR
    )
  })

  it('maps ACI indices to palette RGB', () => {
    expect(resolveSelectionEffectColor(1)).toBe(
      AcCmColorUtil.getColorByIndex(1)
    )
    expect(resolveSelectionEffectColor(255)).toBe(
      AcCmColorUtil.getColorByIndex(255)
    )
  })

  it('does not use ACI 164 for the built-in default', () => {
    expect(resolveSelectionEffectColor(0)).not.toBe(
      AcCmColorUtil.getColorByIndex(164)
    )
  })
})

describe('acedCursorTotalLengthFromCursorSize', () => {
  it('maps default CURSORSIZE 5 to the historical length 20', () => {
    expect(acedCursorTotalLengthFromCursorSize(5)).toBe(20)
  })

  it('scales linearly and clamps invalid input to the default mapping', () => {
    expect(acedCursorTotalLengthFromCursorSize(10)).toBe(40)
    expect(acedCursorTotalLengthFromCursorSize(0)).toBe(20)
  })
})

describe('HIGHLIGHT_SELECT_COLOR mutation', () => {
  afterEach(() => {
    HIGHLIGHT_SELECT_COLOR.set(BUILTIN_HIGHLIGHT_SELECT_COLOR)
  })

  it('shares a mutable THREE.Color instance for selection paint', () => {
    const rgb = resolveSelectionEffectColor(1)
    HIGHLIGHT_SELECT_COLOR.set(rgb)
    expect(HIGHLIGHT_SELECT_COLOR.getHex()).toBe(rgb)
  })
})
