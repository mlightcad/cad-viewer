import type { AcDbDatabase, AcGeBox2d } from '@mlightcad/data-model'

import type { AcEdBaseView } from '../editor/view/AcEdBaseView.js'
import { AC_TR_MAX_SMART_EXTENT_ASPECT } from '../view/AcTrIntelligentExtents.js'
import {
  type AcApDrawingExtentsDatabase,
  resolveDrawingExtents
} from './AcApDrawingExtents.js'

/** Axis-aligned WCS box used to frame a model-space PDF/HTML page. */
export interface AcApModelFitBox {
  min: { x: number; y: number }
  max: { x: number; y: number }
}

export type AcApModelSpaceFitMode = 'display' | 'extents' | 'smart'

/**
 * Resolves the model-space frame from the live view so PDF/export matches the
 * canvas zoom toolbar (Display / Extents / Smart).
 *
 * When Smart clustering cannot tighten the frame (or collapses onto a
 * needle-thin AABB), falls back to scene Extents.
 */
export async function acapCaptureModelFitBox(
  view: AcEdBaseView,
  database: AcDbDatabase | AcApDrawingExtentsDatabase,
  modelSpaceFit: AcApModelSpaceFitMode
): Promise<AcApModelFitBox | undefined> {
  if (modelSpaceFit === 'display') {
    return captureViewBox(view)
  }
  if (modelSpaceFit === 'smart') {
    const smart = await view.getSmartDrawingExtents()
    if (smart && !smart.isEmpty() && !isExtremeAspectFitBox(smart)) {
      return boxToFitBox(smart)
    }
    // Fall through to scene extents when clustering cannot tighten, or
    // when Smart collapses onto a needle-thin poison AABB.
  }
  const extents = resolveDrawingExtents(view, database)
  return extents && !extents.isEmpty() ? boxToFitBox(extents) : undefined
}

function isExtremeAspectFitBox(box: AcGeBox2d): boolean {
  const w = Math.max(box.max.x - box.min.x, 0)
  const h = Math.max(box.max.y - box.min.y, 0)
  const aspect = Math.max(w, h) / Math.max(Math.min(w, h), 1e-9)
  return aspect > AC_TR_MAX_SMART_EXTENT_ASPECT
}

function captureViewBox(view: AcEdBaseView): AcApModelFitBox | undefined {
  if (!(view.width > 0) || !(view.height > 0)) {
    return undefined
  }
  const topLeft = view.screenToWorld({ x: 0, y: 0 })
  const bottomRight = view.screenToWorld({
    x: view.width,
    y: view.height
  })
  return {
    min: {
      x: Math.min(topLeft.x, bottomRight.x),
      y: Math.min(topLeft.y, bottomRight.y)
    },
    max: {
      x: Math.max(topLeft.x, bottomRight.x),
      y: Math.max(topLeft.y, bottomRight.y)
    }
  }
}

function boxToFitBox(box: AcGeBox2d): AcApModelFitBox {
  return {
    min: { x: box.min.x, y: box.min.y },
    max: { x: box.max.x, y: box.max.y }
  }
}
