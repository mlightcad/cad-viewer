import { MOUSE } from 'three'

import { acapDefaultMouseBindings } from '../../cad-simple-viewer/src/app/AcApMouseBindings'
import { acexHtmlMouseButtons } from '../src/AcExHtmlMouseButtons'

describe('HTML mouse navigation bindings', () => {
  it('uses the configured pan button without consuming selection for tools', () => {
    const bindings = acapDefaultMouseBindings()
    bindings['2d'] = { select: 'right', pan: 'left', confirm: 'middle' }

    expect(acexHtmlMouseButtons(bindings, '2d', false)).toEqual({
      LEFT: MOUSE.PAN
    })
    expect(acexHtmlMouseButtons(bindings, '2d', true)).toEqual({
      LEFT: MOUSE.PAN,
      RIGHT: MOUSE.PAN
    })
  })

  it('uses separate 3D pan and orbit assignments', () => {
    const bindings = acapDefaultMouseBindings()
    bindings['3d'] = {
      select: 'middle',
      pan: 'right',
      orbit: 'left',
      confirm: 'right'
    }

    expect(acexHtmlMouseButtons(bindings, '3d', false)).toEqual({
      LEFT: MOUSE.ROTATE,
      RIGHT: MOUSE.PAN
    })
    expect(acexHtmlMouseButtons(bindings, '3d', true)).toEqual({
      LEFT: MOUSE.ROTATE,
      MIDDLE: MOUSE.PAN,
      RIGHT: MOUSE.PAN
    })
  })
})
