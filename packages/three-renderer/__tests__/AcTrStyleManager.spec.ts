import {
  AcCmColor,
  AcGiLineWeight,
  type AcGiSubEntityTraits
} from '@mlightcad/data-model'
import * as THREE from 'three'
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js'

import {
  getMaterialMetadata,
  setMaterialMetadata
} from '../src/style/AcTrMaterialMetadata'
import { AcTrStyleManager } from '../src/style/AcTrStyleManager'
import { AcTrSubEntityTraitsUtil } from '../src/util/AcTrEntityTraitsUtil'

describe('AcTrStyleManager', () => {
  it('reports a cache variant whenever line materials honor lineweights', () => {
    const styleManager = new AcTrStyleManager()
    expect(styleManager.cacheVariant).toBe('')

    // Block templates built while lineweights are forced on must not be
    // reused once the flag is restored.
    styleManager.forceShowLineWeight = true
    expect(styleManager.cacheVariant).toBe('lw')
    styleManager.forceShowLineWeight = false
    expect(styleManager.cacheVariant).toBe('')

    styleManager.showLineWeight = true
    expect(styleManager.cacheVariant).toBe('lw')
  })

  it('preserves entity color when updateLayerMaterial receives layer name only', () => {
    const styleManager = new AcTrStyleManager()
    const traits = AcTrSubEntityTraitsUtil.createDefaultTraits()
    traits.layer = 'ROAD'
    traits.color.setRGB(255, 0, 0)

    const original = styleManager.getLineMaterial(
      traits
    ) as THREE.LineBasicMaterial
    expect(original.color.getHex()).toBe(0xff0000)

    const updates = styleManager.updateLayerMaterial('ROAD', {
      layer: 'ROAD'
    })
    const updated = updates[original.id] as THREE.LineBasicMaterial

    expect(updated).toBeDefined()
    expect(updated.color.getHex()).toBe(0xff0000)
  })

  it('binds inherited materials onto the effective layer for later layer updates', () => {
    const styleManager = new AcTrStyleManager()
    const traits = AcTrSubEntityTraitsUtil.createDefaultTraits()
    traits.layer = '0'
    traits.color.setByLayer()

    const layerZeroMaterial = styleManager.getLineMaterial(traits)
    const yellow = new AcCmColor()
    yellow.setRGB(255, 255, 0)
    const roadMaterial = styleManager.getLayerBoundMaterial(
      layerZeroMaterial,
      'ROAD',
      {
        layer: 'ROAD',
        color: yellow
      }
    )

    expect(roadMaterial).toBeDefined()
    expect(roadMaterial).not.toBe(layerZeroMaterial)
    const roadMetadata = getMaterialMetadata(roadMaterial!)
    expect(roadMetadata.layer).toBe('ROAD')
    expect('isByLayer' in roadMetadata).toBe(false)
    expect(roadMetadata.isByLayerColor).toBe(true)
    expect((roadMaterial as THREE.LineBasicMaterial).color.getHex()).toBe(
      0xffff00
    )

    const green = new AcCmColor()
    green.setRGB(0, 255, 0)
    const remappedUpdates = styleManager.updateLayerMaterial('ROAD', {
      layer: 'ROAD',
      color: green
    })
    const updatedRoadMaterial = remappedUpdates[roadMaterial!.id]

    expect(updatedRoadMaterial).toBeDefined()
    expect(
      (updatedRoadMaterial as THREE.LineBasicMaterial).color.getHex()
    ).toBe(0x00ff00)

    const blue = new AcCmColor()
    blue.setRGB(0, 0, 255)
    const layerZeroUpdates = styleManager.updateLayerMaterial('0', {
      layer: '0',
      color: blue
    })
    const updatedLayerZeroMaterial = layerZeroUpdates[layerZeroMaterial.id]

    expect(updatedLayerZeroMaterial).toBeDefined()
    expect(
      (updatedLayerZeroMaterial as THREE.LineBasicMaterial).color.getHex()
    ).toBe(0x0000ff)
    expect(updatedLayerZeroMaterial).not.toBe(updatedRoadMaterial)
  })

  it('refreshes ByLayer color even when material already targets the effective layer', () => {
    const styleManager = new AcTrStyleManager()
    const traits = AcTrSubEntityTraitsUtil.createDefaultTraits()
    traits.layer = 'ROAD'
    traits.color.setByLayer()

    const original = styleManager.getLineMaterial(
      traits
    ) as THREE.LineBasicMaterial
    expect(original.color.getHex()).toBe(0xffffff)

    const yellow = new AcCmColor()
    yellow.setRGB(255, 255, 0)
    const refreshed = styleManager.getLayerBoundMaterial(original, 'ROAD', {
      layer: 'ROAD',
      color: yellow
    }) as THREE.LineBasicMaterial

    expect(refreshed.color.getHex()).toBe(0xffff00)
  })

  it('does not share materials between ByLayer and explicit colours that resolve to the same rgb', () => {
    const styleManager = new AcTrStyleManager()
    const byLayerTraits = AcTrSubEntityTraitsUtil.createDefaultTraits()
    byLayerTraits.layer = 'ROAD'
    byLayerTraits.color.setByLayer()

    const explicitTraits = AcTrSubEntityTraitsUtil.createDefaultTraits()
    explicitTraits.layer = 'ROAD'
    explicitTraits.color.setRGB(255, 0, 0)

    const byLayerMaterial = styleManager.getLineMaterial(byLayerTraits)
    const explicitMaterial = styleManager.getLineMaterial(explicitTraits)

    expect(byLayerMaterial).not.toBe(explicitMaterial)

    const layerColor = new AcCmColor()
    layerColor.setRGB(255, 0, 0)
    const updates = styleManager.updateLayerMaterial('ROAD', {
      layer: 'ROAD',
      color: layerColor
    })

    expect(updates[byLayerMaterial.id]).toBe(byLayerMaterial)
    expect((byLayerMaterial as THREE.LineBasicMaterial).color.getHex()).toBe(
      0xff0000
    )
    expect((explicitMaterial as THREE.LineBasicMaterial).color.getHex()).toBe(
      0xff0000
    )
  })

  it('does not share materials across layers for the same explicit colour', () => {
    const styleManager = new AcTrStyleManager()
    const roadTraits = AcTrSubEntityTraitsUtil.createDefaultTraits()
    roadTraits.layer = 'ROAD'
    roadTraits.color.setRGB(255, 0, 0)

    const wallTraits = AcTrSubEntityTraitsUtil.createDefaultTraits()
    wallTraits.layer = 'WALL'
    wallTraits.color.setRGB(255, 0, 0)

    const roadMaterial = styleManager.getLineMaterial(roadTraits)
    const wallMaterial = styleManager.getLineMaterial(wallTraits)

    expect(roadMaterial).not.toBe(wallMaterial)
  })

  it('refreshes ByLayer line materials in place when the layer colour changes', () => {
    const styleManager = new AcTrStyleManager()
    const traits = AcTrSubEntityTraitsUtil.createDefaultTraits()
    traits.layer = 'Wall'
    traits.color.setByLayer()

    const original = styleManager.getLineMaterial(
      traits
    ) as THREE.LineBasicMaterial

    const red = new AcCmColor()
    red.setRGB(255, 0, 0)
    const updates = styleManager.updateLayerMaterial('Wall', {
      layer: 'Wall',
      color: red
    })
    const refreshed = updates[original.id] as THREE.LineBasicMaterial

    expect(refreshed).toBe(original)
    expect(refreshed.color.getHex()).toBe(0xff0000)

    const green = new AcCmColor()
    green.setRGB(0, 255, 0)
    const secondUpdates = styleManager.updateLayerMaterial('Wall', {
      layer: 'Wall',
      color: green
    })

    expect(secondUpdates[original.id]).toBe(original)
    expect(refreshed.color.getHex()).toBe(0x00ff00)
  })

  it('updates layer materials when traits still carry ByLayer color but metadata lost the flag', () => {
    const styleManager = new AcTrStyleManager()
    const traits = AcTrSubEntityTraitsUtil.createDefaultTraits()
    traits.layer = 'ROAD'
    traits.color.setByLayer()

    const original = styleManager.getLineMaterial(
      traits
    ) as THREE.LineBasicMaterial
    setMaterialMetadata(original, { isByLayerColor: false })

    const green = new AcCmColor()
    green.setRGB(0, 255, 0)
    const updates = styleManager.updateLayerMaterial('ROAD', {
      layer: 'ROAD',
      color: green
    })
    const updated = updates[original.id] as THREE.LineBasicMaterial

    expect(updated).toBeDefined()
    expect(updated.color.getHex()).toBe(0x00ff00)
  })

  it('preserves ByLayer resolved colour when lineweight change remaps the material key', () => {
    const styleManager = new AcTrStyleManager()
    const traits = AcTrSubEntityTraitsUtil.createDefaultTraits()
    traits.layer = 'Wall'
    traits.color.setByLayer()

    const original = styleManager.getLineMaterial(
      traits
    ) as THREE.LineBasicMaterial

    const red = new AcCmColor()
    red.setRGB(255, 0, 0)
    const colorUpdates = styleManager.updateLayerMaterial('Wall', {
      layer: 'Wall',
      color: red
    })
    expect(
      (colorUpdates[original.id] as THREE.LineBasicMaterial).color.getHex()
    ).toBe(0xff0000)

    const weightUpdates = styleManager.updateLayerMaterial('Wall', {
      layer: 'Wall',
      color: red.clone(),
      lineWeight: AcGiLineWeight.LineWeight070
    })
    const remapped = weightUpdates[original.id] as THREE.LineBasicMaterial

    expect(remapped).toBeDefined()
    expect(remapped).not.toBe(original)
    expect(remapped.color.getHex()).toBe(0xff0000)
  })

  it('remaps layer-0 foreground ByLayer materials to inherited INSERT layer color', () => {
    const styleManager = new AcTrStyleManager()
    styleManager.currentBackgroundColor = 0x000000
    const traits = AcTrSubEntityTraitsUtil.createDefaultTraits()
    traits.layer = '0'
    traits.color.setByLayer()
    traits.color.setForeground()

    const layerZeroMaterial = styleManager.getLineMaterial(
      traits
    ) as THREE.LineBasicMaterial
    const metadata = getMaterialMetadata(layerZeroMaterial)
    expect(metadata.isForeground).toBe(true)
    expect(metadata.isByLayerColor).toBe(false)

    const yellow = new AcCmColor()
    yellow.setRGB(255, 255, 0)
    setMaterialMetadata(layerZeroMaterial, { isByLayerColor: true })

    const inherited = styleManager.getLayerBoundMaterial(
      layerZeroMaterial,
      'TestLayer1',
      {
        layer: 'TestLayer1',
        color: yellow
      }
    ) as THREE.LineBasicMaterial

    expect(inherited.color.getHex()).toBe(0xffff00)
    expect(getMaterialMetadata(inherited).isForeground).toBe(false)
  })

  it('solid foreground hatches invert with the theme like linework', () => {
    const styleManager = new AcTrStyleManager()
    styleManager.currentBackgroundColor = 0xffffff

    const hatchTraits = AcTrSubEntityTraitsUtil.createDefaultTraits()
    hatchTraits.layer = 'A-WALL'
    hatchTraits.color = new AcCmColor().setForeground()
    hatchTraits.drawOrder = -1

    const lineworkFillTraits = AcTrSubEntityTraitsUtil.createDefaultTraits()
    lineworkFillTraits.layer = 'A-WALL'
    lineworkFillTraits.color = new AcCmColor().setForeground()
    lineworkFillTraits.drawOrder = 0

    const hatchMaterial = styleManager.getFillMaterial(
      hatchTraits
    ) as THREE.MeshBasicMaterial
    const lineworkFillMaterial = styleManager.getFillMaterial(
      lineworkFillTraits
    ) as THREE.MeshBasicMaterial

    expect(hatchMaterial).not.toBe(lineworkFillMaterial)

    const hatchMetadata = getMaterialMetadata(hatchMaterial)
    expect(hatchMetadata.drawOrder).toBe(-1)
    expect(hatchMetadata.isBackgroundFill).toBe(false)
    expect(hatchMetadata.isForeground).toBe(true)
    expect(hatchMaterial.color.getHex()).toBe(0x000000)

    const lineworkFillMetadata = getMaterialMetadata(lineworkFillMaterial)
    expect(lineworkFillMetadata.drawOrder).toBe(0)
    expect(lineworkFillMetadata.isForeground).toBe(true)
    expect(lineworkFillMetadata.isBackgroundFill).toBe(false)
    expect(lineworkFillMaterial.color.getHex()).toBe(0x000000)

    styleManager.currentBackgroundColor = 0x000000
    expect(hatchMaterial.color.getHex()).toBe(0xffffff)
    expect(lineworkFillMaterial.color.getHex()).toBe(0xffffff)
  })

  it('wipeout fills fuse with the canvas background and track theme flips (#671)', () => {
    const styleManager = new AcTrStyleManager()
    styleManager.currentBackgroundColor = 0xffffff

    const wipeoutTraits = AcTrSubEntityTraitsUtil.createDefaultTraits()
    wipeoutTraits.layer = '0'
    // Entity colour is typically ACI 7 / ByLayer — must not paint black.
    wipeoutTraits.color = new AcCmColor().setForeground()
    wipeoutTraits.drawOrder = 0
    wipeoutTraits.isBackgroundFill = true

    const material = styleManager.getFillMaterial(
      wipeoutTraits
    ) as THREE.MeshBasicMaterial
    const metadata = getMaterialMetadata(material)

    expect(metadata.isBackgroundFill).toBe(true)
    expect(metadata.isForeground).toBe(false)
    expect(material.color.getHex()).toBe(0xffffff)

    styleManager.currentBackgroundColor = 0x000000
    expect(material.color.getHex()).toBe(0x000000)

    styleManager.currentBackgroundColor = 0xffffff
    expect(material.color.getHex()).toBe(0xffffff)
  })

  it('ByLayer wipeouts stay paper-white under layer refresh to ACI 7', () => {
    const styleManager = new AcTrStyleManager()
    styleManager.currentBackgroundColor = 0xffffff

    // Matches AcDbWipeout after worldDraw: color is already resolved to the
    // layer ACI-7 swatch, but isColorByLayer stays true. Without clearing
    // isByLayerColor on background fills, updateLayerMaterial would repaint
    // the wipeout black on light paper.
    const wipeoutTraits = AcTrSubEntityTraitsUtil.createDefaultTraits()
    wipeoutTraits.layer = 'AM_0'
    wipeoutTraits.color = new AcCmColor().setForeground()
    ;(
      wipeoutTraits as AcGiSubEntityTraits & { isColorByLayer?: boolean }
    ).isColorByLayer = true
    wipeoutTraits.drawOrder = 0
    wipeoutTraits.isBackgroundFill = true
    wipeoutTraits.fillType = {
      solidFill: true,
      patternAngle: 0,
      definitionLines: []
    }

    const material = styleManager.getFillMaterial(
      wipeoutTraits
    ) as THREE.MeshBasicMaterial
    expect(getMaterialMetadata(material).isBackgroundFill).toBe(true)
    expect(getMaterialMetadata(material).isByLayerColor).toBe(false)
    expect(material.color.getHex()).toBe(0xffffff)

    styleManager.updateLayerMaterial('AM_0', {
      color: new AcCmColor().setForeground()
    })
    expect(getMaterialMetadata(material).isBackgroundFill).toBe(true)
    expect(getMaterialMetadata(material).isForeground).not.toBe(true)
    expect(material.color.getHex()).toBe(0xffffff)
  })

  it('MTEXT canvas masks stay paper-white under layer refresh to ACI 7', () => {
    const styleManager = new AcTrStyleManager()
    styleManager.currentBackgroundColor = 0xffffff

    // Matches AcDbMText.drawBackgroundMask when useBackgroundColor: clears
    // ByLayer provenance and opts into canvas tracking while color remains
    // the entity's already-resolved swatch.
    const maskTraits = AcTrSubEntityTraitsUtil.createDefaultTraits()
    maskTraits.layer = 'AM_0'
    maskTraits.color = new AcCmColor().setForeground()
    ;(
      maskTraits as AcGiSubEntityTraits & { isColorByLayer?: boolean }
    ).isColorByLayer = false
    maskTraits.drawOrder = 0
    maskTraits.isBackgroundFill = true
    maskTraits.fillType = {
      solidFill: true,
      patternAngle: 0,
      definitionLines: []
    }

    const material = styleManager.getFillMaterial(
      maskTraits
    ) as THREE.MeshBasicMaterial
    expect(getMaterialMetadata(material).isBackgroundFill).toBe(true)
    expect(getMaterialMetadata(material).isByLayerColor).toBe(false)
    expect(material.color.getHex()).toBe(0xffffff)

    styleManager.updateLayerMaterial('AM_0', {
      color: new AcCmColor().setForeground()
    })
    expect(getMaterialMetadata(material).isBackgroundFill).toBe(true)
    expect(getMaterialMetadata(material).isForeground).not.toBe(true)
    expect(material.color.getHex()).toBe(0xffffff)
  })

  it('keeps patterned foreground hatches as visible shader linework', () => {
    // Patterned hatches differ from solid foreground fills: their visible
    // component is the pattern lines themselves, which behave like linework
    // and must stay legible against both canvases. So they invert with the
    // theme (foreground tracking) instead of fusing with the bg.
    const styleManager = new AcTrStyleManager()
    styleManager.currentBackgroundColor = 0xffffff

    const traits = AcTrSubEntityTraitsUtil.createDefaultTraits()
    traits.layer = 'A-HATCH'
    traits.color = new AcCmColor().setForeground()
    traits.drawOrder = -1
    traits.fillType = {
      solidFill: false,
      patternAngle: 0,
      definitionLines: [
        {
          angle: Math.PI / 4,
          base: { x: 0, y: 0 },
          offset: { x: 0, y: 3.175 },
          dashLengths: []
        }
      ]
    }

    const material = styleManager.getFillMaterial(
      traits
    ) as THREE.ShaderMaterial

    expect(material).toBeInstanceOf(THREE.ShaderMaterial)
    expect(material.uniforms.u_color.value.getHex()).toBe(0x000000)

    const metadata = getMaterialMetadata(material)
    expect(metadata.drawOrder).toBe(-1)
    expect(metadata.isBackgroundFill).toBe(false)
    expect(metadata.isForeground).toBe(true)
  })

  it('paints hatch HPBACKGROUNDCOLOR under pattern gaps', () => {
    // Hatch 2C43C (ANGLE @ scale 410) has no pattern lines inside its
    // boundary; without the hatch background the area stayed transparent
    // and looked like the sheet behind it.
    const styleManager = new AcTrStyleManager()
    styleManager.currentBackgroundColor = 0x000000

    const bg = new AcCmColor()
    bg.colorIndex = 40
    const traits = AcTrSubEntityTraitsUtil.createDefaultTraits()
    traits.layer = '0'
    traits.color = new AcCmColor()
    traits.color.colorIndex = 40
    traits.drawOrder = -1
    traits.fillType = {
      solidFill: false,
      patternAngle: 0,
      backgroundColor: bg,
      definitionLines: [
        {
          angle: 0,
          base: { x: 0, y: 0 },
          offset: { x: 0, y: 2863.85 },
          dashLengths: [2082.8, -781.05]
        }
      ]
    }

    const material = styleManager.getFillMaterial(
      traits,
      new THREE.Vector2(0, 0)
    ) as THREE.ShaderMaterial

    expect(material).toBeInstanceOf(THREE.ShaderMaterial)
    expect(material.uniforms.u_hasBackground.value).toBe(1)
    // ACI 40 = RGB(255, 191, 0)
    expect(material.uniforms.u_backgroundColor.value.getHex()).toBe(0xffbf00)
    expect(material.uniforms.u_color.value.getHex()).toBe(0xffbf00)
  })

  it('keeps hatch HPBACKGROUNDCOLOR after updateLayerMaterial rematerialize', () => {
    // Layer-0 hatches are ByLayer for linetype/transparency, so opening a
    // drawing triggers updateLayerMaterial. deepClone used to strip
    // fillType.backgroundColor into a plain object that resolved as white.
    const styleManager = new AcTrStyleManager()
    styleManager.currentBackgroundColor = 0x000000

    const bg = new AcCmColor()
    bg.colorIndex = 40
    const traits = AcTrSubEntityTraitsUtil.createDefaultTraits()
    traits.layer = '0'
    traits.color = new AcCmColor()
    traits.color.colorIndex = 40
    traits.drawOrder = -1
    traits.fillType = {
      solidFill: false,
      patternAngle: 0,
      backgroundColor: bg,
      definitionLines: [
        {
          angle: 0,
          base: { x: 0, y: 0 },
          offset: { x: 0, y: 2863.85 },
          dashLengths: [2082.8, -781.05]
        }
      ]
    }

    styleManager.getFillMaterial(traits, new THREE.Vector2(0, 0))

    const layerColor = new AcCmColor()
    layerColor.colorIndex = 7
    styleManager.updateLayerMaterial('0', { color: layerColor })

    const after = styleManager.getFillMaterial(
      traits,
      new THREE.Vector2(0, 0)
    ) as THREE.ShaderMaterial

    expect(after.uniforms.u_hasBackground.value).toBe(1)
    expect(after.uniforms.u_backgroundColor.value.getHex()).toBe(0xffbf00)
    expect(after.uniforms.u_color.value.getHex()).toBe(0xffbf00)
  })

  it('passes a dash length of 0 (dot) straight through instead of substituting a dash (#728)', () => {
    const styleManager = new AcTrStyleManager()
    const traits = AcTrSubEntityTraitsUtil.createDefaultTraits()
    traits.fillType = {
      solidFill: false,
      patternAngle: 0,
      definitionLines: [
        {
          angle: 0,
          base: { x: 0, y: 0 },
          offset: { x: 0, y: 0.25 },
          // AutoCAD "DOT" convention: a 0-length dot, then a 0.25 gap.
          dashLengths: [0, -0.25]
        }
      ]
    }

    const material = styleManager.getFillMaterial(
      traits
    ) as THREE.ShaderMaterial
    const patternLine = material.uniforms.u_patternLines.value[0] as {
      dashLengths: number[]
      patternLength: number
    }

    expect(patternLine.dashLengths[0]).toBe(0)
    expect(patternLine.dashLengths[1]).toBe(-0.25)
    // Total period is just the real (non-dot) length -- a dot consumes no
    // along-line distance, so it must not inflate patternLength either.
    expect(patternLine.patternLength).toBeCloseTo(0.25)
  })

  it('keeps all line families for large hatch patterns instead of truncating at 1024 uniforms (#743)', () => {
    const styleManager = new AcTrStyleManager()
    const traits = AcTrSubEntityTraitsUtil.createDefaultTraits()
    traits.fillType = {
      solidFill: false,
      patternAngle: 0,
      definitionLines: Array.from({ length: 150 }, (_, i) => ({
        angle: (i * Math.PI) / 150,
        base: { x: 0, y: 0 },
        offset: { x: 0, y: 10 },
        dashLengths: [5, -2, 0, -2]
      }))
    }

    const material = styleManager.getFillMaterial(
      traits,
      new THREE.Vector2(0, 0)
    ) as THREE.ShaderMaterial

    expect(material.uniforms.u_patternLines.value).toHaveLength(150)
    expect(material.uniforms.u_patternData.value).toBeInstanceOf(
      THREE.DataTexture
    )
  })

  it('solid hatch with explicit truecolor stays at literal RGB across themes', () => {
    // A DWG author who picked an explicit RGB via the truecolor picker
    // (e.g. 255,255,255 from the colour palette) gets a literal hatch.
    // `traits.color.isForeground` is only true for the ACI 7 / foreground
    // pseudo-colour, so an explicit truecolor is not repainted by theme flips.
    const styleManager = new AcTrStyleManager()
    styleManager.currentBackgroundColor = 0xffffff

    const traits = AcTrSubEntityTraitsUtil.createDefaultTraits()
    traits.layer = 'A-WALL'
    // Explicit truecolor — NOT foreground.
    traits.color.setRGB(0x80, 0x80, 0x80)
    traits.drawOrder = -1

    const material = styleManager.getFillMaterial(
      traits
    ) as THREE.MeshBasicMaterial

    const metadata = getMaterialMetadata(material)
    expect(metadata.isBackgroundFill).toBe(false)
    expect(metadata.isForeground).toBe(false)
    expect(material.color.getHex()).toBe(0x808080)

    // Theme flip must not mutate the literal truecolor.
    styleManager.currentBackgroundColor = 0x000000
    expect(material.color.getHex()).toBe(0x808080)
  })

  /**
   * Regression for #464: ByLayer entities on ACI-7 layers bake white at
   * material-create time. A later layer sync (the background-change bridge)
   * must mark them foreground-tracked and invert with the theme — without
   * that, light canvases leave white-on-white text/hatches.
   */
  it('tracks ByLayer-on-ACI-7 line materials as foreground across theme flips (#464)', () => {
    const styleManager = new AcTrStyleManager()
    styleManager.currentBackgroundColor = 0x000000

    const traits = AcTrSubEntityTraitsUtil.createDefaultTraits()
    traits.layer = 'A-ANNO'
    traits.color.setByLayer()

    const material = styleManager.getLineMaterial(
      traits
    ) as THREE.LineBasicMaterial
    expect(material.color.getHex()).toBe(0xffffff)
    expect(getMaterialMetadata(material).isForeground).toBe(false)

    const layerColor = new AcCmColor().setForeground()
    styleManager.updateLayerMaterial('A-ANNO', {
      layer: 'A-ANNO',
      color: layerColor
    })

    expect(getMaterialMetadata(material).isForeground).toBe(true)
    expect(material.color.getHex()).toBe(0xffffff)

    styleManager.currentBackgroundColor = 0xffffff
    expect(material.color.getHex()).toBe(0x000000)

    styleManager.currentBackgroundColor = 0x000000
    expect(material.color.getHex()).toBe(0xffffff)
  })

  it('tracks ByLayer-on-ACI-7 hatch fills as foreground across theme flips (#464)', () => {
    const styleManager = new AcTrStyleManager()
    styleManager.currentBackgroundColor = 0x000000

    const traits = AcTrSubEntityTraitsUtil.createDefaultTraits()
    traits.layer = 'A-HATCH'
    traits.color.setByLayer()
    traits.drawOrder = -1

    const material = styleManager.getFillMaterial(
      traits
    ) as THREE.MeshBasicMaterial
    expect(getMaterialMetadata(material).isForeground).toBe(false)

    const layerColor = new AcCmColor().setForeground()
    styleManager.updateLayerMaterial('A-HATCH', {
      layer: 'A-HATCH',
      color: layerColor
    })

    expect(getMaterialMetadata(material).isForeground).toBe(true)
    expect(material.color.getHex()).toBe(0xffffff)

    styleManager.currentBackgroundColor = 0xffffff
    expect(material.color.getHex()).toBe(0x000000)

    styleManager.currentBackgroundColor = 0x000000
    expect(material.color.getHex()).toBe(0xffffff)
  })

  it('marks newly layer-bound ByLayer-on-ACI-7 materials as foreground (#464)', () => {
    const styleManager = new AcTrStyleManager()
    styleManager.currentBackgroundColor = 0xffffff

    const traits = AcTrSubEntityTraitsUtil.createDefaultTraits()
    traits.layer = '0'
    traits.color.setByLayer()
    const base = styleManager.getLineMaterial(traits)

    const layerColor = new AcCmColor().setForeground()
    const bound = styleManager.getLayerBoundMaterial(base, 'TXT', {
      layer: 'TXT',
      color: layerColor
    }) as THREE.LineBasicMaterial

    expect(bound).toBeDefined()
    expect(getMaterialMetadata(bound!).isForeground).toBe(true)
    expect(bound!.color.getHex()).toBe(0x000000)

    styleManager.currentBackgroundColor = 0x000000
    expect(bound!.color.getHex()).toBe(0xffffff)
  })

  it('clears foreground tracking when an ACI-7 layer becomes an absolute colour', () => {
    const styleManager = new AcTrStyleManager()
    styleManager.currentBackgroundColor = 0x000000

    const traits = AcTrSubEntityTraitsUtil.createDefaultTraits()
    traits.layer = 'A-ANNO'
    traits.color.setByLayer()
    const material = styleManager.getLineMaterial(
      traits
    ) as THREE.LineBasicMaterial

    styleManager.updateLayerMaterial('A-ANNO', {
      layer: 'A-ANNO',
      color: new AcCmColor().setForeground()
    })
    expect(getMaterialMetadata(material).isForeground).toBe(true)

    const yellow = new AcCmColor()
    yellow.setRGB(255, 255, 0)
    styleManager.updateLayerMaterial('A-ANNO', {
      layer: 'A-ANNO',
      color: yellow
    })

    expect(getMaterialMetadata(material).isForeground).toBe(false)
    expect(material.color.getHex()).toBe(0xffff00)

    styleManager.currentBackgroundColor = 0xffffff
    expect(material.color.getHex()).toBe(0xffff00)
  })

  it('creates a new patterned hatch material when pattern offset changes', () => {
    const styleManager = new AcTrStyleManager()
    const traits = AcTrSubEntityTraitsUtil.createDefaultTraits()
    traits.layer = 'A-HATCH'
    traits.color.setRGB(0, 255, 0)
    traits.drawOrder = -1
    traits.fillType = {
      solidFill: false,
      patternAngle: 0,
      definitionLines: [
        {
          angle: Math.PI / 4,
          base: { x: 0, y: 0 },
          offset: { x: 0, y: 3.175 },
          dashLengths: []
        }
      ]
    }

    const material = styleManager.getFillMaterial(traits)
    traits.fillType.definitionLines[0].offset.y = 6.35
    const scaledMaterial = styleManager.getFillMaterial(traits)

    expect(scaledMaterial).toBeInstanceOf(THREE.ShaderMaterial)
    expect(scaledMaterial).not.toBe(material)
  })

  it('creates gradient hatch shader materials with per-boundary uniforms', () => {
    const styleManager = new AcTrStyleManager()
    const traits = AcTrSubEntityTraitsUtil.createDefaultTraits()
    traits.layer = 'A-GRAD'
    traits.color.setRGB(255, 0, 0)
    traits.drawOrder = -1
    traits.fillType = {
      solidFill: false,
      patternAngle: 0,
      definitionLines: [],
      gradient: {
        name: 'LINEAR',
        angle: Math.PI / 4,
        shift: 0.25,
        oneColorMode: false,
        shadeTintValue: 0,
        endColor: 0x0000ff
      }
    }

    const material = styleManager.getFillMaterial(traits, new THREE.Vector2(), {
      minX: 1,
      minY: 2,
      maxX: 5,
      maxY: 8
    }) as THREE.ShaderMaterial
    const otherBoundsMaterial = styleManager.getFillMaterial(
      traits,
      new THREE.Vector2(),
      { minX: 0, minY: 0, maxX: 5, maxY: 8 }
    )

    expect(material).toBeInstanceOf(THREE.ShaderMaterial)
    expect(material).not.toBe(otherBoundsMaterial)
    expect(material.vertexShader).toContain('attribute vec2 gradientPosition')
    expect(material.uniforms.u_startColor.value.getHex()).toBe(0xff0000)
    expect(material.uniforms.u_endColor.value.getHex()).toBe(0x0000ff)
    expect(material.uniforms.u_angle.value).toBeCloseTo(Math.PI / 4)
    expect(material.uniforms.u_shift.value).toBeCloseTo(0.25)

    const metadata = getMaterialMetadata(material)
    expect(metadata.drawOrder).toBe(-1)
    expect(metadata.isBackgroundFill).toBe(false)
  })

  it('uses cheap basic materials when LWDISPLAY is off at convert time', () => {
    const styleManager = new AcTrStyleManager()
    const traits = AcTrSubEntityTraitsUtil.createDefaultTraits()
    traits.lineWeight = AcGiLineWeight.LineWeight211

    const hairline = styleManager.getLineMaterial(traits)
    expect(hairline).toBeInstanceOf(THREE.LineBasicMaterial)
  })

  it('restores fat linewidth when LWDISPLAY is toggled off after convert-on', () => {
    const styleManager = new AcTrStyleManager()
    styleManager.showLineWeight = true
    const traits = AcTrSubEntityTraitsUtil.createDefaultTraits()
    traits.lineWeight = AcGiLineWeight.LineWeight211

    const fat = styleManager.getLineMaterial(traits)
    expect(fat).toBeInstanceOf(LineMaterial)
    expect((fat as LineMaterial).linewidth).toBeCloseTo(211 / 40)

    styleManager.showLineWeight = false
    expect((fat as LineMaterial).linewidth).toBe(1)

    styleManager.showLineWeight = true
    expect((fat as LineMaterial).linewidth).toBeCloseTo(211 / 40)
  })

  it('uses locked fat line materials when forceShowLineWeight is on even if LWDISPLAY is off', () => {
    const styleManager = new AcTrStyleManager()
    const traits = AcTrSubEntityTraitsUtil.createDefaultTraits()
    traits.lineWeight = AcGiLineWeight.LineWeight211

    const hairline = styleManager.getLineMaterial(traits)
    expect(hairline).toBeInstanceOf(THREE.LineBasicMaterial)

    styleManager.forceShowLineWeight = true
    const fat = styleManager.getLineMaterial(traits)
    expect(fat).toBeInstanceOf(LineMaterial)
    expect((fat as LineMaterial).linewidth).toBeCloseTo(211 / 40)

    // Locked overlay strokes ignore LWDISPLAY.
    styleManager.showLineWeight = true
    styleManager.showLineWeight = false
    expect((fat as LineMaterial).linewidth).toBeCloseTo(211 / 40)
  })
})
