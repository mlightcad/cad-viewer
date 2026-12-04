import * as THREE from 'three'

import { getMaterialRuntimeUserData } from './AcTrObjectUserData.js'

/**
 * Built-in selection highlight when `SELECTIONEFFECTCOLOR` is `0`.
 *
 * AutoCAD's "built-in glow" is a fluorescent cyan; do not use ACI 164
 * (palette blue) for the default.
 */
export const BUILTIN_HIGHLIGHT_SELECT_COLOR = 0x08e8de

/**
 * Selection highlight color.
 *
 * Driven by `SELECTIONEFFECTCOLOR` via {@link acTrSetHighlightSelectColor}.
 */
export const HIGHLIGHT_SELECT_COLOR = new THREE.Color(
  BUILTIN_HIGHLIGHT_SELECT_COLOR
)

/**
 * Hover highlight color.
 *
 * Not yet tied to a system variable.
 */
export const HIGHLIGHT_HOVER_COLOR = new THREE.Color(0x66fff8)

/**
 * @deprecated Use {@link HIGHLIGHT_SELECT_COLOR} instead.
 */
export const HIGHLIGHT_COLOR = HIGHLIGHT_SELECT_COLOR

/**
 * Updates the shared selection highlight colour used by batch shaders and
 * unbatched highlight material clones.
 *
 * @param color - Packed RGB (`0xRRGGBB`) or a Three.js colour instance
 */
export function acTrSetHighlightSelectColor(color: number | THREE.Color): void {
  if (color instanceof THREE.Color) {
    HIGHLIGHT_SELECT_COLOR.copy(color)
  } else {
    HIGHLIGHT_SELECT_COLOR.set(color)
  }
}

/**
 * Type for materials that have color property
 */
type MaterialWithColor =
  | THREE.PointsMaterial
  | THREE.MeshBasicMaterial
  | THREE.LineBasicMaterial
  | THREE.MeshLambertMaterial
  | THREE.MeshPhongMaterial
  | THREE.MeshStandardMaterial
  | THREE.MeshToonMaterial

/**
 * Type for materials that have uniforms property (shader materials)
 */
type MaterialWithUniforms = THREE.ShaderMaterial

/**
 * @internal
 */
export class AcTrMaterialUtil {
  /**
   * Clone given material(s)
   */
  public static cloneMaterial(
    material: THREE.Material | THREE.Material[]
  ): THREE.Material | THREE.Material[] {
    if (!material) {
      return material
    }
    if (Array.isArray(material)) {
      const materials: THREE.Material[] = []
      material.forEach(mat => {
        materials.push(this.cloneSingleMaterial(mat))
      })
      return materials
    }
    return this.cloneSingleMaterial(material as THREE.Material)
  }

  public static setMaterialColor(
    material: THREE.Material | THREE.Material[],
    color: THREE.Color = HIGHLIGHT_SELECT_COLOR
  ) {
    if (Array.isArray(material)) {
      material.forEach(mat => this.setMaterialColor(mat, color))
      return
    }

    // Handle materials with color property
    if (this.hasColorProperty(material)) {
      material.color.set(color)
      if (this.hasEmissiveProperty(material)) {
        material.emissive.set(color)
      }
    }

    // Handle shader materials with uniforms
    if (this.hasUniformsProperty(material)) {
      if (material.uniforms.u_color) {
        material.uniforms.u_color.value.set(color)
      }
      if (material.uniforms.u_startColor) {
        material.uniforms.u_startColor.value.set(color)
      }
      if (material.uniforms.u_endColor) {
        material.uniforms.u_endColor.value.set(color)
      }
    }
  }

  private static hasColorProperty(
    material: THREE.Material
  ): material is MaterialWithColor {
    return 'color' in material && material.color instanceof THREE.Color
  }

  private static hasEmissiveProperty(
    material: THREE.Material
  ): material is
    | THREE.MeshLambertMaterial
    | THREE.MeshPhongMaterial
    | THREE.MeshStandardMaterial
    | THREE.MeshToonMaterial {
    return 'emissive' in material && material.emissive instanceof THREE.Color
  }

  private static hasUniformsProperty(
    material: THREE.Material
  ): material is MaterialWithUniforms {
    return 'uniforms' in material && material.uniforms !== undefined
  }

  private static cloneSingleMaterial(material: THREE.Material) {
    const clonedMaterial = material.clone()
    this.resetRuntimeShaderState(clonedMaterial)
    return clonedMaterial
  }

  /**
   * Cloned highlight materials must not inherit runtime-only shader state from
   * the source instance, otherwise the clone can keep using stale RTE shader
   * uniforms/program keys bound to another render object.
   */
  private static resetRuntimeShaderState(material: THREE.Material) {
    const materialData = getMaterialRuntimeUserData(material)
    delete materialData.relativeToEyePatchVersion
    delete materialData.relativeToEyeCompiledShader
    delete materialData.batchHighlightPatched
    delete materialData.batchHighlightUniforms
    material.onBeforeCompile = THREE.Material.prototype.onBeforeCompile
    material.customProgramCacheKey =
      THREE.Material.prototype.customProgramCacheKey
    material.needsUpdate = true
  }
}
