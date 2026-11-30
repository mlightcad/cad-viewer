import {
  acexHtmlCreateViewerMeshMaterial,
  acexHtmlExtractHatchPattern
} from '@mlightcad/cad-html-core'
import { acexHtmlCollectBatchesFromObject3D } from '@mlightcad/cad-html-core'
import { acexHtmlDecodeSnapshot, acexHtmlEncodeSnapshot } from '@mlightcad/cad-html-core'
import { ACEX_SNAPSHOT_VERSION } from '@mlightcad/cad-html-core'
import { AcCmColor } from '@mlightcad/data-model'
import * as THREE from 'three'

import { AcTrStyleManager } from '../../three-renderer/src/style/AcTrStyleManager'
import { AcTrSubEntityTraitsUtil } from '../../three-renderer/src/util/AcTrEntityTraitsUtil'
import { getSceneDrawableUserData } from '../../three-renderer/src/util/AcTrObjectUserData'

function createPatternedHatchMaterial(
  styleManager: AcTrStyleManager,
  rebaseOffset?: THREE.Vector2,
  backgroundColor?: AcCmColor
): THREE.ShaderMaterial {
  const traits = AcTrSubEntityTraitsUtil.createDefaultTraits()
  traits.layer = 'A-HATCH'
  traits.color.setRGB(0, 255, 0)
  traits.drawOrder = -1
  traits.fillType = {
    solidFill: false,
    patternAngle: 0,
    backgroundColor,
    definitionLines: [
      {
        angle: Math.PI / 4,
        base: { x: 10, y: 20 },
        offset: { x: 0, y: 3.175 },
        dashLengths: [1, -1]
      }
    ]
  }
  return styleManager.getFillMaterial(
    traits,
    rebaseOffset
  ) as THREE.ShaderMaterial
}

function cloneUnbatchedHatchMesh(source: THREE.Mesh): THREE.Mesh {
  const cloned = source.clone() as THREE.Mesh
  const clonedGeometry = source.geometry.clone()
  clonedGeometry.applyMatrix4(source.matrixWorld)
  cloned.geometry = clonedGeometry
  cloned.material = source.material
  getSceneDrawableUserData(cloned).bakedWorldMatrix =
    source.matrixWorld.toArray()
  cloned.position.set(0, 0, 0)
  cloned.rotation.set(0, 0, 0)
  cloned.scale.set(1, 1, 1)
  cloned.updateMatrix()
  return cloned
}

function cloneUnbatchedHatchMeshFromGroup(source: THREE.Mesh): THREE.Mesh {
  const cloned = source.clone() as THREE.Mesh
  cloned.geometry = source.geometry.clone()
  cloned.material = source.material
  source.updateMatrixWorld(true)
  source.matrixWorld.decompose(_position, _quaternion, _scale)
  cloned.position.copy(_position)
  cloned.quaternion.copy(_quaternion)
  cloned.scale.copy(_scale)
  getSceneDrawableUserData(cloned).bakedWorldMatrix =
    source.matrixWorld.toArray()
  cloned.updateMatrix()
  return cloned
}

const _position = /*@__PURE__*/ new THREE.Vector3()
const _quaternion = /*@__PURE__*/ new THREE.Quaternion()
const _scale = /*@__PURE__*/ new THREE.Vector3()

describe('patterned hatch HTML export', () => {
  it('collects hatch pattern data from unbatched world-baked meshes', () => {
    const styleManager = new AcTrStyleManager()
    const material = createPatternedHatchMaterial(styleManager)
    expect(acexHtmlExtractHatchPattern(material)).toBeDefined()

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(
        new Float32Array([0, 0, 0, 10, 0, 0, 0, 10, 0]),
        3
      )
    )

    const source = new THREE.Mesh(geometry, material)
    source.position.set(100, 200, 0)
    source.updateMatrixWorld(true)

    const root = new THREE.Group()
    root.add(cloneUnbatchedHatchMesh(source))

    const { meshBatches } = acexHtmlCollectBatchesFromObject3D(root)
    expect(meshBatches).toHaveLength(1)
    expect(meshBatches[0]?.hatchPattern?.patternLines.length).toBeGreaterThan(0)
    expect(meshBatches[0]?.renderOrder).toBe(-1)

    const viewerMaterial = acexHtmlCreateViewerMeshMaterial(meshBatches[0]!)
    expect(viewerMaterial).toBeInstanceOf(THREE.ShaderMaterial)
    expect(viewerMaterial.type).toBe('ShaderMaterial')
  })

  it('collects hatch HPBACKGROUNDCOLOR into the HTML snapshot batch', () => {
    const styleManager = new AcTrStyleManager()
    styleManager.currentBackgroundColor = 0x000000
    const bg = new AcCmColor()
    bg.colorIndex = 40
    const material = createPatternedHatchMaterial(
      styleManager,
      undefined,
      bg
    )
    expect(material.uniforms.u_hasBackground.value).toBe(1)

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(
        new Float32Array([0, 0, 0, 10, 0, 0, 0, 10, 0]),
        3
      )
    )
    const source = new THREE.Mesh(geometry, material)
    source.updateMatrixWorld(true)
    const root = new THREE.Group()
    root.add(cloneUnbatchedHatchMesh(source))

    const { meshBatches } = acexHtmlCollectBatchesFromObject3D(root)
    expect(meshBatches[0]?.hatchPattern?.backgroundColor).toBe(0xffbf00)

    const viewerMaterial = acexHtmlCreateViewerMeshMaterial(
      meshBatches[0]!
    ) as THREE.ShaderMaterial
    expect(viewerMaterial.uniforms.u_hasBackground.value).toBe(1)
    expect(viewerMaterial.uniforms.u_backgroundColor.value.getHex()).toBe(
      0xffbf00
    )
  })

  it('round-trips hatch patterns through the snapshot codec', () => {
    const styleManager = new AcTrStyleManager()
    const material = createPatternedHatchMaterial(styleManager)
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(
        new Float32Array([0, 0, 0, 10, 0, 0, 0, 10, 0]),
        3
      )
    )
    const source = new THREE.Mesh(geometry, material)
    source.updateMatrixWorld(true)

    const root = new THREE.Group()
    root.add(cloneUnbatchedHatchMesh(source))
    const { meshBatches } = acexHtmlCollectBatchesFromObject3D(root)
    const batch = meshBatches[0]!

    const snapshot = {
      version: ACEX_SNAPSHOT_VERSION,
      meta: {
        createdAt: '2026-01-01T00:00:00.000Z',
        extents: { minX: 0, minY: 0, maxX: 10, maxY: 10 },
        units: {
          insunits: 4,
          lunits: 2,
          luprec: 4,
          aunits: 0,
          auprec: 0,
          measurement: 1,
          ltscale: 1,
          angbase: 0,
          angdir: 0
        },
        background: 0
      },
      layers: [{ name: 'A-HATCH', color: 0xffffff, visible: true }],
      layouts: [
        {
          btrId: 'ms',
          name: '*Model_Space',
          isModelSpace: true,
          lineBatches: [],
          meshBatches: [batch]
        }
      ],
      activeLayoutBtrId: 'ms'
    }

    const encoded = acexHtmlEncodeSnapshot(snapshot)
    const decoded = acexHtmlDecodeSnapshot(encoded.payload)
    const decodedBatch = decoded.layouts[0]!.meshBatches[0]!
    expect(decodedBatch.hatchPattern).toEqual(batch.hatchPattern)
    expect(decodedBatch.renderOrder).toBe(-1)

    const viewerMaterial = acexHtmlCreateViewerMeshMaterial(decodedBatch)
    expect(viewerMaterial).toBeInstanceOf(THREE.ShaderMaterial)
  })

  it('rebases patterned hatch verts and pattern bases around the mesh centroid', () => {
    const styleManager = new AcTrStyleManager()
    const material = createPatternedHatchMaterial(styleManager)
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(
        new Float32Array([0, 0, 0, 10, 0, 0, 0, 10, 0]),
        3
      )
    )

    const source = new THREE.Mesh(geometry, material)
    source.position.set(100, 200, 0)
    source.rotation.z = Math.PI / 6
    source.updateMatrixWorld(true)

    const root = new THREE.Group()
    root.add(cloneUnbatchedHatchMeshFromGroup(source))

    const { meshBatches } = acexHtmlCollectBatchesFromObject3D(root)
    expect(meshBatches).toHaveLength(1)

    const exported = meshBatches[0]!
    expect(Math.hypot(exported.offset[0], exported.offset[1])).toBeGreaterThan(
      50
    )
    expect(Math.abs(exported.positions[0]!)).toBeLessThan(20)
    expect(Math.abs(exported.positions[1]!)).toBeLessThan(20)
    expect(exported.hatchPattern?.patternLines.length).toBeGreaterThan(0)

    const base = exported.hatchPattern!.patternLines[0]!.base
    expect(Math.hypot(base[0], base[1])).toBeLessThan(20)
    expect(acexHtmlCreateViewerMeshMaterial(exported).type).toBe('ShaderMaterial')
  })

  it('keeps large-coordinate origin-shifted hatches local after HTML export', () => {
    const originX = 10_650_000
    const originY = 3_200_000
    const styleManager = new AcTrStyleManager()
    const material = createPatternedHatchMaterial(
      styleManager,
      new THREE.Vector2(originX, originY)
    )

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(
        new Float32Array([-5, -5, 0, 5, -5, 0, -5, 5, 0]),
        3
      )
    )

    // Live patterned hatches keep local verts + mesh translation.
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.set(originX, originY, 0)
    mesh.updateMatrixWorld(true)

    const { meshBatches } = acexHtmlCollectBatchesFromObject3D(mesh)
    expect(meshBatches).toHaveLength(1)

    const exported = meshBatches[0]!
    expect(exported.offset[0]).toBeCloseTo(originX, 3)
    expect(exported.offset[1]).toBeCloseTo(originY, 3)
    expect(Math.abs(exported.positions[0]!)).toBeLessThan(10)
    expect(Math.abs(exported.positions[1]!)).toBeLessThan(10)

    const exportedBase = exported.hatchPattern!.patternLines[0]!.base
    const spacing = Math.abs(
      exported.hatchPattern!.patternLines[0]!.offset[1]
    )
    expect(Math.hypot(exportedBase[0], exportedBase[1])).toBeLessThan(
      spacing + 5
    )

    const viewerMaterial = acexHtmlCreateViewerMeshMaterial(exported) as THREE.ShaderMaterial
    const viewerBase = (
      viewerMaterial.uniforms.u_patternLines.value[0] as { base: THREE.Vector2 }
    ).base
    expect(Math.hypot(viewerBase.x, viewerBase.y)).toBeLessThan(spacing + 5)
  })
})
