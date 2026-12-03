/** Mouse buttons supported by CAD canvas gestures. */
export type AcApMouseButton = 'left' | 'middle' | 'right'

/** Mouse-button assignments used in a 2D view. */
export interface AcApMouseBindings2d {
  /** Select entities and pick points. */
  select: AcApMouseButton
  /** Pan the view by dragging. */
  pan: AcApMouseButton
  /** Confirm a command by clicking. */
  confirm: AcApMouseButton
}

/** Mouse-button assignments used in a 3D view. */
export interface AcApMouseBindings3d extends AcApMouseBindings2d {
  /** Orbit the view by dragging. */
  orbit: AcApMouseButton
}

/** Independent mouse-button assignments for 2D and 3D views. */
export interface AcApMouseBindings {
  /** Gestures used in a 2D view. */
  '2d': AcApMouseBindings2d
  /** Gestures used while 3D orbit is active. */
  '3d': AcApMouseBindings3d
}

/** The active mouse-binding set. */
export type AcApMouseBindingMode = keyof AcApMouseBindings

/** The actions that can be assigned a button. */
export type AcApMouseBindingAction = keyof AcApMouseBindings3d

/** Two actions whose button assignments conflict in a particular mode. */
export interface AcApMouseBindingConflict {
  /** Binding set containing the conflict. */
  mode: AcApMouseBindingMode
  /** First conflicting action. */
  first: AcApMouseBindingAction
  /** Second conflicting action. */
  second: AcApMouseBindingAction
}

/** An invalid or conflicting mouse-binding configuration. */
export class AcApMouseBindingError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'AcApMouseBindingError'
    Object.setPrototypeOf(this, new.target.prototype)
  }
}

type MouseEventState = Pick<
  MouseEvent,
  'button' | 'shiftKey' | 'ctrlKey' | 'metaKey'
>

const BUTTONS: AcApMouseButton[] = ['left', 'middle', 'right']

/**
 * Returns a fresh copy of the default 2D and 3D mouse-button assignments.
 *
 * @returns Default mouse bindings.
 */
export function acapDefaultMouseBindings(): AcApMouseBindings {
  return {
    '2d': {
      select: 'left',
      pan: 'middle',
      confirm: 'right'
    },
    '3d': {
      select: 'left',
      pan: 'middle',
      confirm: 'right',
      orbit: 'right'
    }
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function checkKeys(
  value: Record<string, unknown>,
  allowed: readonly string[],
  path: string
): void {
  for (const key of Object.keys(value)) {
    if (!allowed.includes(key)) {
      throw new AcApMouseBindingError(`Unknown mouse binding: ${path}.${key}`)
    }
  }
}

function readButton(
  input: unknown,
  fallback: AcApMouseButton,
  path: string
): AcApMouseButton {
  if (input === undefined) return fallback
  const button = BUTTONS.find(item => item === input)
  if (button === undefined) {
    throw new AcApMouseBindingError(`Invalid mouse button at ${path}`)
  }
  return button
}

/**
 * Finds incompatible assignments. Confirmation may share a button with pan or
 * orbit because a click and a drag are distinct interactions.
 *
 * @param bindings - Bindings to check.
 * @returns The first conflict, if any.
 */
export function acapFindMouseBindingConflict(
  bindings: AcApMouseBindings
): AcApMouseBindingConflict | undefined {
  for (const mode of ['2d', '3d'] as const) {
    const set = bindings[mode]
    const pairs: Array<[AcApMouseBindingAction, AcApMouseBindingAction]> = [
      ['select', 'pan'],
      ['select', 'confirm']
    ]
    if ('orbit' in set) {
      pairs.push(['select', 'orbit'], ['pan', 'orbit'])
    }
    for (const [first, second] of pairs) {
      const firstButton = first === 'orbit' ? bindings['3d'].orbit : set[first]
      const secondButton =
        second === 'orbit' ? bindings['3d'].orbit : set[second]
      if (firstButton === secondButton) {
        return { mode, first, second }
      }
    }
  }
  return undefined
}

/**
 * Validates partial bindings and fills omitted values from the built-in
 * defaults. Invalid or conflicting configurations throw
 * {@link AcApMouseBindingError}.
 *
 * @param input - Complete or partial bindings.
 * @returns Normalized, independent 2D and 3D bindings.
 */
export function acapResolveMouseBindings(input: unknown): AcApMouseBindings {
  if (!isRecord(input)) {
    throw new AcApMouseBindingError('Expected a mouse bindings object')
  }
  checkKeys(input, ['2d', '3d'], 'mouseBindings')
  const defaults = acapDefaultMouseBindings()
  const result = acapDefaultMouseBindings()

  for (const mode of ['2d', '3d'] as const) {
    const value = input[mode]
    if (value === undefined) continue
    if (!isRecord(value)) {
      throw new AcApMouseBindingError(`Expected mouse bindings for ${mode}`)
    }
    const actions =
      mode === '3d'
        ? ['select', 'pan', 'confirm', 'orbit']
        : ['select', 'pan', 'confirm']
    checkKeys(value, actions, `mouseBindings.${mode}`)
    for (const action of ['select', 'pan', 'confirm'] as const) {
      result[mode][action] = readButton(
        value[action],
        defaults[mode][action],
        `mouseBindings.${mode}.${action}`
      )
    }
    if (mode === '3d') {
      result['3d'].orbit = readButton(
        value.orbit,
        defaults['3d'].orbit,
        'mouseBindings.3d.orbit'
      )
    }
  }

  const conflict = acapFindMouseBindingConflict(result)
  if (conflict) {
    throw new AcApMouseBindingError(
      `Mouse binding conflict in ${conflict.mode}: ${conflict.first} and ${conflict.second}`
    )
  }
  return result
}

/**
 * Checks whether a mouse event selects entities or supplies a point.
 *
 * @param bindings - Active bindings.
 * @param mode - Active 2D or 3D mode.
 * @param event - Mouse event state.
 * @returns Whether this is a selection gesture.
 */
export function acapMatchesMouseSelection(
  bindings: AcApMouseBindings,
  mode: AcApMouseBindingMode,
  event: MouseEventState
): boolean {
  return BUTTONS[event.button] === bindings[mode].select
}

/**
 * Checks whether a mouse event confirms a command.
 *
 * @param bindings - Active bindings.
 * @param mode - Active 2D or 3D mode.
 * @param event - Mouse event state.
 * @returns Whether this is a confirmation gesture.
 */
export function acapMatchesMouseConfirm(
  bindings: AcApMouseBindings,
  mode: AcApMouseBindingMode,
  event: MouseEventState
): boolean {
  return BUTTONS[event.button] === bindings[mode].confirm
}

/**
 * Resolves a mouse-down event to a navigation action, preserving OrbitControls'
 * existing Shift/Ctrl/Command pan-orbit swap.
 *
 * @param bindings - Active bindings.
 * @param mode - Active 2D or 3D mode.
 * @param event - Mouse event state.
 * @returns The navigation action, or undefined for a non-navigation gesture.
 */
export function acapResolveMouseNavigation(
  bindings: AcApMouseBindings,
  mode: AcApMouseBindingMode,
  event: MouseEventState
): 'pan' | 'orbit' | undefined {
  const set = bindings[mode]
  const swapped = event.ctrlKey || event.metaKey || event.shiftKey
  if (BUTTONS[event.button] === set.pan) {
    return swapped ? (mode === '3d' ? 'orbit' : undefined) : 'pan'
  }
  if ('orbit' in set && BUTTONS[event.button] === set.orbit) {
    return swapped ? 'pan' : 'orbit'
  }
  return undefined
}
