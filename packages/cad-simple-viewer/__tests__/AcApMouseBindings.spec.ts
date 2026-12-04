import {
  acapDefaultMouseBindings,
  acapFindMouseBindingConflict,
  acapMatchesMouseConfirm,
  acapMatchesMouseSelection,
  acapResolveMouseBindings,
  acapResolveMouseNavigation
} from '../src/app/AcApMouseBindings'

function mouse(
  button: number,
  modifiers: Partial<
    Pick<MouseEvent, 'shiftKey' | 'ctrlKey' | 'metaKey' | 'altKey'>
  > = {}
) {
  return {
    button,
    shiftKey: false,
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    ...modifiers
  }
}

describe('mouse bindings', () => {
  it('preserves the existing selection, navigation and confirmation gestures', () => {
    const bindings = acapDefaultMouseBindings()

    expect(acapMatchesMouseSelection(bindings, '2d', mouse(0))).toBe(true)
    expect(
      acapMatchesMouseSelection(bindings, '2d', mouse(0, { shiftKey: true }))
    ).toBe(true)
    expect(acapResolveMouseNavigation(bindings, '2d', mouse(1))).toBe('pan')
    expect(
      acapResolveMouseNavigation(bindings, '2d', mouse(1, { shiftKey: true }))
    ).toBeUndefined()
    expect(acapResolveMouseNavigation(bindings, '3d', mouse(2))).toBe('orbit')
    expect(
      acapResolveMouseNavigation(bindings, '3d', mouse(1, { shiftKey: true }))
    ).toBe('orbit')
    expect(
      acapResolveMouseNavigation(bindings, '3d', mouse(2, { ctrlKey: true }))
    ).toBe('pan')
    expect(acapMatchesMouseConfirm(bindings, '3d', mouse(2))).toBe(true)
    expect(acapFindMouseBindingConflict(bindings)).toBeUndefined()
  })

  it('uses custom buttons without consuming selection modifiers', () => {
    const bindings = acapResolveMouseBindings({
      '2d': { select: 'right', pan: 'left', confirm: 'middle' }
    })

    expect(
      acapMatchesMouseSelection(bindings, '2d', mouse(2, { shiftKey: true }))
    ).toBe(true)
    expect(
      acapMatchesMouseSelection(bindings, '2d', mouse(2, { ctrlKey: true }))
    ).toBe(true)
    expect(acapMatchesMouseSelection(bindings, '2d', mouse(0))).toBe(false)
    expect(acapResolveMouseNavigation(bindings, '2d', mouse(0))).toBe('pan')
    expect(
      acapResolveMouseNavigation(bindings, '2d', mouse(0, { altKey: true }))
    ).toBe('pan')
    expect(acapMatchesMouseConfirm(bindings, '2d', mouse(1))).toBe(true)
  })

  it('retains the existing modifier-based pan/orbit swap with custom buttons', () => {
    const bindings = acapResolveMouseBindings({
      '3d': { select: 'right', orbit: 'left', confirm: 'left' }
    })

    expect(acapResolveMouseNavigation(bindings, '3d', mouse(0))).toBe('orbit')
    expect(
      acapResolveMouseNavigation(bindings, '3d', mouse(0, { shiftKey: true }))
    ).toBe('pan')
    expect(
      acapResolveMouseNavigation(bindings, '3d', mouse(1, { metaKey: true }))
    ).toBe('orbit')
    expect(acapMatchesMouseConfirm(bindings, '3d', mouse(0))).toBe(true)
    expect(acapMatchesMouseSelection(bindings, '3d', mouse(2))).toBe(true)
  })

  it('rejects duplicate actions while allowing click and drag on the same button', () => {
    expect(() =>
      acapResolveMouseBindings({
        '3d': { orbit: 'middle' }
      })
    ).toThrow(/conflict/i)
    expect(() =>
      acapResolveMouseBindings({
        '2d': { confirm: 'left' }
      })
    ).toThrow(/conflict/i)
    expect(() =>
      acapResolveMouseBindings({
        '2d': { confirm: 'middle' }
      })
    ).not.toThrow()
  })

  it('rejects invalid buttons, keyboard configuration and unknown actions', () => {
    expect(() =>
      acapResolveMouseBindings({
        '2d': { pan: 'side' }
      })
    ).toThrow()
    expect(() =>
      acapResolveMouseBindings({
        '2d': { pan: { button: 'middle', modifiers: ['shift'] } }
      })
    ).toThrow()
    expect(() =>
      acapResolveMouseBindings({ '2d': { panning: 'right' } })
    ).toThrow()
  })
})
