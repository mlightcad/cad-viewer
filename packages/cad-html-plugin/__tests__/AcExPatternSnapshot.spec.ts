import {
  acexHtmlComputeLineDistancesForSegments,
  acexHtmlCreateViewerLineMaterial,
  acexHtmlCreateViewerMeshMaterial,
  acexHtmlExtractGradientFill,
  acexHtmlExtractHatchPattern,
  acexHtmlExtractLinePattern,
  acexHtmlRebaseHatchPatternToLocalOffset,
  acexHtmlTransformHatchPatternToWorldSpace
} from '@mlightcad/cad-html-core'
import { AcTrLinePatternShaders } from '@mlightcad/three-renderer'
import {
  createGradientHatchShaderMaterial,
  createHatchPatternShaderMaterial
} from '@mlightcad/three-renderer'
import * as THREE from 'three'
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js'

describe('AcExPatternSnapshot', () => {
  it('extracts scaled linetype data from shader materials', () => {
    const material =
      AcTrLinePatternShaders.createLineShaderMaterialFromScaledPattern(
        [5, -2],
        7,
        0xff0000,
        1.25,
        { value: 1 }
      )

    expect(acexHtmlExtractLinePattern(material)).toEqual({
      pattern: [5, -2],
      patternLength: 7,
      viewportScale: 1.25
    })
  })

  it('extracts hatch pattern data from shader materials', () => {
    const patternLines = [
      {
        angle: 0.5,
        base: new THREE.Vector2(1, 2),
        offset: new THREE.Vector2(0, 4),
        dashLengths: [1, -1],
        patternLength: 2
      }
    ]
    const material = createHatchPatternShaderMaterial(
      patternLines,
      0.25,
      { value: 1 },
      new THREE.Color(0x00ff00)
    )

    expect(acexHtmlExtractHatchPattern(material)).toEqual({
      patternAngle: 0.25,
      patternLines: [
        {
          angle: 0.5,
          base: [1, 2],
          offset: [0, 4],
          dashLengths: [1, -1],
          patternLength: 2
        }
      ]
    })
  })

  it('extracts and recreates hatch HPBACKGROUNDCOLOR for offline playback', () => {
    // ANGLE @ large scale (e.g. handle 2C43C) has no pattern hits inside the
    // boundary; without the background the HTML viewer looked empty/white.
    const patternLines = [
      {
        angle: 0,
        base: new THREE.Vector2(0, 0),
        offset: new THREE.Vector2(0, 2863.85),
        dashLengths: [2082.8, -781.05],
        patternLength: 2863.85
      }
    ]
    const material = createHatchPatternShaderMaterial(
      patternLines,
      0,
      { value: 1 },
      new THREE.Color(0xffbf00),
      0,
      THREE.FrontSide,
      new THREE.Color(0xffbf00)
    )

    expect(acexHtmlExtractHatchPattern(material)).toEqual({
      patternAngle: 0,
      patternLines: [
        {
          angle: 0,
          base: [0, 0],
          offset: [0, 2863.85],
          dashLengths: [2082.8, -781.05],
          patternLength: 2863.85
        }
      ],
      backgroundColor: 0xffbf00
    })

    const viewerMaterial = acexHtmlCreateViewerMeshMaterial({
      layer: '0',
      color: 0xffbf00,
      offset: [0, 0, 0],
      positions: Float32Array.from([0, 0, 0, 1, 0, 0, 0, 1, 0]),
      hatchPattern: {
        patternAngle: 0,
        backgroundColor: 0xffbf00,
        patternLines: [
          {
            angle: 0,
            base: [0, 0],
            offset: [0, 2863.85],
            dashLengths: [2082.8, -781.05],
            patternLength: 2863.85
          }
        ]
      }
    }) as THREE.ShaderMaterial

    expect(viewerMaterial.uniforms.u_hasBackground.value).toBe(1)
    expect(viewerMaterial.uniforms.u_backgroundColor.value.getHex()).toBe(
      0xffbf00
    )
  })

  it('preserves hatch backgroundColor across world-space transform and rebase', () => {
    const pattern = {
      patternAngle: 0,
      backgroundColor: 0xffbf00,
      patternLines: [
        {
          angle: 0,
          base: [1, 0] as [number, number],
          offset: [0, 1] as [number, number],
          dashLengths: [1, -1],
          patternLength: 2
        }
      ]
    }
    const matrix = new THREE.Matrix4().makeTranslation(10, 20, 0).toArray()
    const world = acexHtmlTransformHatchPatternToWorldSpace(pattern, matrix)
    expect(world.backgroundColor).toBe(0xffbf00)
    const local = acexHtmlRebaseHatchPatternToLocalOffset(world, [10, 20, 0])
    expect(local.backgroundColor).toBe(0xffbf00)
  })

  it('computes cumulative line distances for segment pairs', () => {
    expect(
      Array.from(
        acexHtmlComputeLineDistancesForSegments(
          Float32Array.from([0, 0, 0, 3, 4, 0, 3, 4, 0, 6, 8, 0])
        )
      )
    ).toEqual([0, 5, 5, 10])
  })

  it('extracts gradient fill data from shader materials', () => {
    const material = createGradientHatchShaderMaterial(
      {
        name: 'CYLINDER',
        angle: 0.75,
        shift: 0.25,
        startColor: 0xff0000,
        endColor: 0x0000ff
      },
      { minX: 0, minY: 0, maxX: 10, maxY: 10 },
      new THREE.Color(0xffffff)
    )

    expect(acexHtmlExtractGradientFill(material)).toEqual({
      startColor: 0xff0000,
      endColor: 0x0000ff,
      angle: 0.75,
      shift: 0.25,
      gradientType: 1
    })
  })

  it('recreates wide-line viewer materials from snapshot batches', () => {
    const resolution = new THREE.Vector2(1280, 720)
    const lineMaterial = acexHtmlCreateViewerLineMaterial(
      {
        layer: '0',
        color: 0x00ff00,
        offset: [0, 0, 0],
        positions: Float32Array.from([0, 0, 0, 100, 50, 0]),
        lineWidth: 2.5
      },
      resolution
    )

    expect(lineMaterial).toBeInstanceOf(LineMaterial)
    expect((lineMaterial as LineMaterial).linewidth).toBe(2.5)
    expect((lineMaterial as LineMaterial).color.getHex()).toBe(0x00ff00)
    expect((lineMaterial as LineMaterial).resolution.x).toBe(1280)
    expect((lineMaterial as LineMaterial).resolution.y).toBe(720)
  })

  it('recreates patterned viewer materials from snapshot batches', () => {
    const lineMaterial = acexHtmlCreateViewerLineMaterial({
      layer: '0',
      color: 0xff0000,
      offset: [0, 0, 0],
      positions: Float32Array.from([0, 0, 0, 1, 0, 0]),
      linePattern: {
        pattern: [4, -2],
        patternLength: 6,
        viewportScale: 1
      }
    })
    expect(lineMaterial).toBeInstanceOf(THREE.ShaderMaterial)

    const meshMaterial = acexHtmlCreateViewerMeshMaterial({
      layer: '0',
      color: 0x00ff00,
      offset: [0, 0, 0],
      positions: Float32Array.from([0, 0, 0, 1, 0, 0, 0, 1, 0]),
      hatchPattern: {
        patternAngle: 0,
        patternLines: [
          {
            angle: 0,
            base: [0, 0],
            offset: [0, 1],
            dashLengths: [1, -1],
            patternLength: 2
          }
        ]
      }
    })
    expect(meshMaterial).toBeInstanceOf(THREE.ShaderMaterial)
    expect(
      (meshMaterial as THREE.ShaderMaterial).defines?.MAX_PATTERN_SEGMENT_COUNT
    ).toBe(2)

    const gradientMaterial = acexHtmlCreateViewerMeshMaterial({
      layer: '0',
      color: 0xff0000,
      offset: [0, 0, 0],
      positions: Float32Array.from([0, 0, 0, 1, 0, 0, 0, 1, 0]),
      gradientFill: {
        startColor: 0xff0000,
        endColor: 0x0000ff,
        angle: 0.5,
        shift: 0.1,
        gradientType: 0
      },
      gradientPositions: Float32Array.from([-1, 0, 1, 0, 0, 1])
    })
    expect(gradientMaterial).toBeInstanceOf(THREE.ShaderMaterial)
    expect((gradientMaterial as THREE.ShaderMaterial).vertexShader).toContain(
      'gradientPosition'
    )
  })

  it('transforms hatch pattern coordinates into baked world space', () => {
    const pattern = {
      patternAngle: 0,
      patternLines: [
        {
          angle: 0,
          base: [1, 0] as [number, number],
          offset: [0, 1] as [number, number],
          dashLengths: [1, -1],
          patternLength: 2
        }
      ]
    }
    const matrix = new THREE.Matrix4().makeTranslation(10, 20, 0).toArray()
    expect(acexHtmlTransformHatchPatternToWorldSpace(pattern, matrix)).toEqual({
      patternAngle: 0,
      patternLines: [
        {
          angle: 0,
          base: [11, 20],
          offset: [0, 1],
          dashLengths: [1, -1],
          patternLength: 2
        }
      ]
    })
  })

  it('keeps the pattern offset and dash period when a block rotates with no scale (#726)', () => {
    // A rigid rotation should reorient the line but, expressed in the
    // line's own rotated frame, leave the spacing between parallel lines
    // and the dash period untouched.
    const pattern = {
      patternAngle: 0,
      patternLines: [
        {
          angle: 0,
          base: [1, 0] as [number, number],
          offset: [0, 1] as [number, number],
          dashLengths: [1, -1],
          patternLength: 2
        }
      ]
    }
    const rotation = Math.PI / 6
    const matrix = new THREE.Matrix4().makeRotationZ(rotation).toArray()
    const result = acexHtmlTransformHatchPatternToWorldSpace(pattern, matrix)

    expect(result.patternAngle).toBe(0)
    expect(result.patternLines[0]!.angle).toBeCloseTo(rotation)
    expect(result.patternLines[0]!.offset[0]).toBeCloseTo(0)
    expect(result.patternLines[0]!.offset[1]).toBeCloseTo(1)
    expect(result.patternLines[0]!.dashLengths).toEqual([1, -1])
    expect(result.patternLines[0]!.patternLength).toBeCloseTo(2)
    expect(result.patternLines[0]!.base[0]).toBeCloseTo(Math.cos(rotation))
    expect(result.patternLines[0]!.base[1]).toBeCloseTo(Math.sin(rotation))
  })

  it('scales dash lengths and offset spacing when a block scales with no rotation (#726)', () => {
    const pattern = {
      patternAngle: 0,
      patternLines: [
        {
          angle: 0,
          base: [1, 0] as [number, number],
          offset: [0, 1] as [number, number],
          dashLengths: [1, -1],
          patternLength: 2
        }
      ]
    }
    const matrix = new THREE.Matrix4().makeScale(2, 2, 1).toArray()
    const result = acexHtmlTransformHatchPatternToWorldSpace(pattern, matrix)

    expect(result.patternLines[0]!.angle).toBeCloseTo(0)
    expect(result.patternLines[0]!.offset[1]).toBeCloseTo(2)
    expect(result.patternLines[0]!.dashLengths[0]).toBeCloseTo(2)
    expect(result.patternLines[0]!.dashLengths[1]).toBeCloseTo(-2)
    expect(result.patternLines[0]!.patternLength).toBeCloseTo(4)
  })

  it('does not double the block rotation across patternAngle and line.angle (#726)', () => {
    // Regression for the reported bug: the old code added `rotation` to
    // both patternAngle and line.angle, and the shader sums them -- so the
    // pattern direction ended up rotated by 2x the block's own rotation.
    const lineAngle = Math.PI / 6
    const pattern = {
      patternAngle: 0,
      patternLines: [
        {
          angle: lineAngle,
          base: [1, 0] as [number, number],
          offset: [0, 1] as [number, number],
          dashLengths: [] as number[],
          patternLength: 0
        }
      ]
    }
    const rotation = Math.PI / 6
    const matrix = new THREE.Matrix4().makeRotationZ(rotation).toArray()
    const result = acexHtmlTransformHatchPatternToWorldSpace(pattern, matrix)

    const totalAngle = result.patternLines[0]!.angle + result.patternAngle
    expect(totalAngle).toBeCloseTo(lineAngle + rotation)
    // A pure rigid rotation still leaves the line-relative offset invariant.
    expect(result.patternLines[0]!.offset[0]).toBeCloseTo(0)
    expect(result.patternLines[0]!.offset[1]).toBeCloseTo(1)
  })

  it('rebases world hatch pattern bases into a local float32-safe frame', () => {
    // AcEx offsets match live shader uniforms: already rotated by -lineAngle.
    const lineAngle = Math.PI / 4
    const dxfOffset = new THREE.Vector2(0, 5)
    const shaderOffset = dxfOffset
      .clone()
      .rotateAround(new THREE.Vector2(), -lineAngle)
    const pattern = {
      patternAngle: 0,
      patternLines: [
        {
          angle: lineAngle,
          base: [10_650_010, 3_200_020] as [number, number],
          offset: [shaderOffset.x, shaderOffset.y] as [number, number],
          dashLengths: [] as number[],
          patternLength: 0
        }
      ]
    }
    const meshOffset: [number, number, number] = [10_650_000, 3_200_000, 0]
    const local = acexHtmlRebaseHatchPatternToLocalOffset(pattern, meshOffset)
    const base = local.patternLines[0]!.base
    expect(Math.hypot(base[0], base[1])).toBeLessThan(
      Math.abs(shaderOffset.y) + 1e-9
    )

    // Phase must match wrapping with the same pre-rotated offset used by
    // AcTrFillMaterialManager (re-rotating here would shift the pattern).
    const sampleY = (bx: number, by: number) => {
      const dx = 10 - bx
      const dy = 20 - by
      const c = Math.cos(-lineAngle)
      const s = Math.sin(-lineAngle)
      return c * dy + s * dx
    }
    const spacing = Math.abs(shaderOffset.y)
    const phase = (y: number) => {
      const n = y / spacing
      return n - Math.floor(n)
    }
    const unwrappedBase = new THREE.Vector2(
      pattern.patternLines[0]!.base[0] - meshOffset[0],
      pattern.patternLines[0]!.base[1] - meshOffset[1]
    )
    expect(phase(sampleY(base[0], base[1]))).toBeCloseTo(
      phase(sampleY(unwrappedBase.x, unwrappedBase.y)),
      8
    )
  })

  it('does not re-rotate AcEx shader-frame offsets when wrapping', () => {
    const lineAngle = Math.PI / 4
    const shaderOffset = new THREE.Vector2(0, 5).rotateAround(
      new THREE.Vector2(),
      -lineAngle
    )
    const pattern = {
      patternAngle: 0,
      patternLines: [
        {
          angle: lineAngle,
          base: [10_650_010, 3_200_020] as [number, number],
          offset: [shaderOffset.x, shaderOffset.y] as [number, number],
          dashLengths: [] as number[],
          patternLength: 0
        }
      ]
    }
    const local = acexHtmlRebaseHatchPatternToLocalOffset(pattern, [
      10_650_000,
      3_200_000,
      0
    ])
    // Exported offset must stay in shader frame for acexHtmlCreateViewerMeshMaterial
    // (which feeds createHatchPatternShaderMaterial without another rotate).
    expect(local.patternLines[0]!.offset[0]).toBeCloseTo(shaderOffset.x, 10)
    expect(local.patternLines[0]!.offset[1]).toBeCloseTo(shaderOffset.y, 10)
  })
})
