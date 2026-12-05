import {
  AcDbDatabase,
  AcDbVisualStyle,
  AcGiRenderMode,
  AcGiVisualStyleType
} from '@mlightcad/data-model'

/**
 * Named visual styles that {@link AcDbSubDMesh.subWorldDraw} actually
 * distinguishes: wireframe styles draw face outlines; any other style draws
 * filled triangles when the renderer supports `triangleMesh`.
 *
 * Canonical AutoCAD dictionary names / types are used so drawings round-trip.
 */
export type AcApMeshVisualStyleKind =
  | '2dWireframe'
  | 'Wireframe'
  | 'Realistic'

export interface AcApMeshVisualStylePreset {
  /** `ACAD_VISUALSTYLE` dictionary key / style description. */
  name: AcApMeshVisualStyleKind
  type: AcGiVisualStyleType
  /** Legacy VPORT `renderMode` (DXF 281) kept in sync with the visual style. */
  renderMode: AcGiRenderMode
}

/** Presets that affect mesh wireframe vs shaded drawing. */
export const ACAP_MESH_VISUAL_STYLE_PRESETS: Record<
  AcApMeshVisualStyleKind,
  AcApMeshVisualStylePreset
> = {
  '2dWireframe': {
    name: '2dWireframe',
    type: AcGiVisualStyleType.Wireframe2D,
    renderMode: AcGiRenderMode.OPTIMIZED_2D
  },
  Wireframe: {
    name: 'Wireframe',
    type: AcGiVisualStyleType.Wireframe3D,
    renderMode: AcGiRenderMode.WIREFRAME
  },
  Realistic: {
    name: 'Realistic',
    type: AcGiVisualStyleType.Realistic,
    renderMode: AcGiRenderMode.GOURAUD_SHADED
  }
}

/**
 * Applies AutoCAD-like SHADEMODE / VSCURRENT state to the active viewport.
 *
 * Only the styles that change {@link AcDbSubDMesh} drawing are exposed; Flat /
 * Hidden / Edges-on variants all collapse to the Realistic (filled) path today.
 */
export class AcApVisualStyleService {
  /**
   * Resolves which narrowed preset is active on the current VPORT.
   *
   * Prefers the named visual style; falls back to legacy `renderMode`.
   */
  static currentKind(db: AcDbDatabase): AcApMeshVisualStyleKind {
    const vport = db.tables.viewportTable.getActiveVport()
    if (!vport) return '2dWireframe'

    const vsId = vport.visualStyleObjectId ?? ''
    if (vsId) {
      // Soft-pointer: use getObjectById only. openObjectForRead goes through the
      // active command transaction and throws lookupObject(<id>) not found when
      // the visual-style handle is dangling (common after DWG/DXF conversion).
      const style = db.getObjectById(vsId)
      if (style instanceof AcDbVisualStyle) {
        if (style.is2dWireframe()) return '2dWireframe'
        if (style.isWireframe()) return 'Wireframe'
        return 'Realistic'
      }
    }

    const mode = vport.renderMode
    if (mode === AcGiRenderMode.WIREFRAME) return 'Wireframe'
    if (mode === AcGiRenderMode.OPTIMIZED_2D) return '2dWireframe'
    return 'Realistic'
  }

  /**
   * Ensures a named visual style exists and assigns it (plus matching
   * `renderMode`) to the active VPORT.
   *
   * @returns The applied preset.
   */
  static applyKind(
    db: AcDbDatabase,
    kind: AcApMeshVisualStyleKind
  ): AcApMeshVisualStylePreset {
    const preset = ACAP_MESH_VISUAL_STYLE_PRESETS[kind]
    const style = this.ensureVisualStyle(db, preset)
    const vport = db.ensureActiveVport()
    vport.visualStyleObjectId = style.objectId
    vport.renderMode = preset.renderMode
    return preset
  }

  /**
   * Finds or creates an `AcDbVisualStyle` under `ACAD_VISUALSTYLE`.
   *
   * Lookup is case-insensitive on the dictionary key and description. Existing
   * styles are reused as-is so drawing-specific customizations are preserved.
   */
  static ensureVisualStyle(
    db: AcDbDatabase,
    preset: AcApMeshVisualStylePreset
  ): AcDbVisualStyle {
    const existing = this.findVisualStyle(db, preset.name)
    if (existing) return existing

    const style = new AcDbVisualStyle()
    style.description = preset.name
    style.type = preset.type
    db.objects.visualStyle.setAt(preset.name, style)
    return style
  }

  /**
   * Case-insensitive lookup in the visual style dictionary.
   */
  static findVisualStyle(
    db: AcDbDatabase,
    name: string
  ): AcDbVisualStyle | undefined {
    const target = name.trim().toLowerCase()
    if (!target) return undefined
    for (const [key, object] of db.objects.visualStyle.entries()) {
      if (!(object instanceof AcDbVisualStyle)) continue
      if (key.toLowerCase() === target) return object
      if (object.description.trim().toLowerCase() === target) return object
    }
    return undefined
  }
}
