import {
  AcGePoint3dLike,
  acgiForegroundColorForBackground,
  AcGiSubEntityTraits
} from '@mlightcad/data-model'
import * as THREE from 'three'
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js'
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js'
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js'

import {
  batchOriginOffsetDistance,
  canMergeIntoBatchOrigin
} from '../draw/AcTrBatchDrawPolicy.js'
import { AcTrPointSymbolCreator } from '../geometry/AcTrPointSymbolCreator.js'
import { AcTrEntity } from '../object/index.js'
import { applyLineWeightDisplay } from '../style/AcTrLineMaterialManager.js'
import {
  followsLayerStyle,
  getMaterialMetadata,
  setMaterialMetadata
} from '../style/AcTrMaterialMetadata.js'
import { AcTrStyleManager } from '../style/AcTrStyleManager.js'
import {
  HIGHLIGHT_HOVER_COLOR,
  HIGHLIGHT_SELECT_COLOR
} from '../util/AcTrMaterialUtil.js'
import {
  type AcTrHighlightOverlayGroup,
  copyHighlightObjectFlags,
  getHighlightUserData,
  getObjectUserData,
  getSceneDrawableUserData,
  markHighlightOverlayGroup,
  patchDrawableMaterialFromCache,
  syncStyleMaterialIdFromMaterials
} from '../util/AcTrObjectUserData.js'
import {
  isThreeLineSegments,
  isThreeLineSegments2,
  isThreeMesh,
  isThreePoints
} from '../util/AcTrThreeObjectGuards.js'
import { isObjectHierarchyVisible } from '../util/AcTrVisibility.js'
import {
  AcTrBufferGeometryUtil,
  AcTrMaterialUtil,
  AcTrMTextColorUtil,
  AcTrSubEntityTraitsUtil
} from '../util/index.js'
import { AcTrBatchGeometryUserData } from './AcTrBatchedGeometryInfo.js'
import { AcTrBatchedLine } from './AcTrBatchedLine.js'
import { AcTrBatchedLine2 } from './AcTrBatchedLine2.js'
import { AcTrBatchedMesh } from './AcTrBatchedMesh.js'
import {
  getBatchGrowthFactorOverride,
  setBatchGrowthFactorOverride
} from './AcTrBatchedMixin.js'
import { AcTrBatchedPoint } from './AcTrBatchedPoint.js'
import {
  AcTrSharedGeometryBatch,
  type AcTrSharedGeometryKind
} from './AcTrSharedGeometryBatch.js'
import type { AcTrBatchCompareRole } from './highlight/index.js'
import {
  type AcTrBatchHighlightKind,
  type AcTrBatchHighlightState,
  installBatchHighlightRenderer
} from './highlight/index.js'

/**
 * Allocates the next entity draw-order Z offset.
 *
 * Wired by the view to {@link AcTrRenderer.allocateDrawOrderZ} so later
 * entities occlude earlier ones (wipeout masking). Defaults to `0` so unit
 * tests that construct {@link AcTrBatchedGroup} directly stay unchanged.
 */
export type AcTrDrawOrderZAllocator = () => number

let activeDrawOrderZAllocator: AcTrDrawOrderZAllocator = () => 0
/** Whether a view wired an allocator; without one every Z stays 0. */
let drawOrderZEnabled = false

/** Sets the process-wide draw-order Z allocator used when packing batches. */
export function setAcTrDrawOrderZAllocator(
  allocator: AcTrDrawOrderZAllocator
): void {
  activeDrawOrderZAllocator = allocator
  drawOrderZEnabled = true
}

/** Restores the no-op allocator (Z stays 0). */
export function clearAcTrDrawOrderZAllocator(): void {
  activeDrawOrderZAllocator = () => 0
  drawOrderZEnabled = false
}

/**
 * Z band of hatch-tier fills (`drawOrder < 0`), below every linework Z.
 *
 * Hatches still take the next draw-order Z, so a later hatch occludes an
 * earlier one where they overlap (a coloured drop on a white label panel).
 * Without it all hatches sat at one Z and three.js drew them in material-id
 * order, which let an earlier panel cover later fills. The band keeps them
 * under linework; it stays well inside the default camera depth band.
 */
export const ACTR_HATCH_TIER_Z = -50

/** Draw-order Z for one drawable of `material`. */
function drawOrderZ(material: THREE.Material): number {
  if (!drawOrderZEnabled) return 0
  const z = activeDrawOrderZAllocator()
  return (getMaterialMetadata(material).drawOrder ?? 0) < 0
    ? ACTR_HATCH_TIER_Z + z
    : z
}

/**
 * Elevates geometry so later entities occlude earlier ones. Hatch-tier fills
 * (`drawOrder < 0`) are stacked in {@link ACTR_HATCH_TIER_Z}, under all
 * linework.
 *
 * Within one entity, Z follows the order {@link AcTrBatchedGroup.addEntity}
 * visits drawable leaves. INSERT templates must therefore keep MTEXT
 * background-mask meshes before their glyph wrappers (see
 * {@link AcTrGroupCompactor}) so the canvas-coloured mask stays under the text.
 */
function applyDrawOrderZ(
  worldOffset: THREE.Vector3,
  material: THREE.Material
): void {
  worldOffset.z += drawOrderZ(material)
}

/**
 * Union of batch container classes resolved by {@link THREE.Object3D.getObjectById}
 * when {@link AcTrBatchedGroup} performs entity-level operations.
 *
 * Covers line, wide-line, and mesh render paths. Each container packs many
 * entity geometries into shared GPU buffers and exposes per-slot APIs such as
 * {@link AcTrBatchedLine.setVisibleAt | setVisibleAt},
 * {@link AcTrBatchedLine.deleteGeometry | deleteGeometry}, and
 * {@link AcTrBatchedLine.intersectWith | intersectWith}.
 *
 * Point batches ({@link AcTrBatchedPoint}) use the same slot-addressing model but
 * are typed separately where the group needs point-specific behavior.
 *
 * @see {@link AcTrOriginBatch} for the superset used in internal batch maps.
 */
export type AcTrBatchedObject =
  | AcTrBatchedLine
  | AcTrBatchedLine2
  | AcTrBatchedMesh

/**
 * Any batch container stored in an origin-split batch map inside
 * {@link AcTrBatchedGroup}.
 *
 * Extends {@link AcTrBatchedObject} with {@link AcTrBatchedPoint}, which renders
 * CAD point entities as `THREE.Points`. All variants share a stable world-space
 * {@link AcTrBatchedLine.origin | origin} so vertex data can be rebased for
 * float32 precision on large-coordinate drawings.
 */
type AcTrOriginBatch =
  | AcTrBatchedLine
  | AcTrBatchedLine2
  | AcTrBatchedMesh
  | AcTrBatchedPoint

/** Packed batch or a shared block-template batch addressed by the same slot id. */
type AcTrResolvedBatch = AcTrOriginBatch | AcTrSharedGeometryBatch

/**
 * Material-keyed registry of batch containers that may be split by world origin.
 *
 * - **Key** — Three.js material id (`Material.id`). Geometries with the same
 *   material are candidates for the same draw call.
 * - **Value** — One or more batch containers for that material. When geometry
 *   from distant world regions cannot safely share one rebasing origin, the group
 *   creates additional containers via {@link AcTrBatchedGroup.resolveOriginBatch}.
 *
 * @typeParam T - Concrete batch container type (line, mesh, point, etc.).
 */
type AcTrOriginBatchMap<T extends AcTrOriginBatch> = Map<number, T[]>

/**
 * Reverse lookup from one logical CAD entity to a single geometry slot inside a
 * batched container.
 *
 * A decomposed entity (for example an INSERT or multi-pass layer bucket) may
 * occupy several slots; {@link AcTrBatchedGroup} stores an array of these entries
 * per entity object id in `_entitiesMap`.
 */
export interface AcTrEntityInBatchedObject {
  /**
   * Three.js object id (`Object3D.id`) of the batched container that owns the slot.
   *
   * Used with {@link THREE.Object3D.getObjectById} to retrieve the container
   * before calling per-slot batch APIs.
   */
  batchedObjectId: number
  /**
   * Stable geometry slot id assigned by the batch container when the entity
   * geometry was appended.
   *
   * Identifies the sub-range inside the packed buffer for visibility toggles,
   * deletion, raycast filtering, and highlight cloning.
   */
  batchId: number
}

/**
 * Batched-slot record stored per entity object id.
 *
 * A decomposed entity (for example an INSERT or multi-pass layer bucket) may
 * occupy several slots. To save one `Array` wrapper per common single-slot
 * entity, the map stores a bare {@link AcTrEntityInBatchedObject} while the
 * entity owns exactly one slot, promotes to an array only from the second
 * slot on, and uses `null` as a placeholder for a zero-slot entity that must
 * still be counted by {@link AcTrBatchedGroup.entityCount}.
 */
type AcTrEntitySlotRecord =
  | AcTrEntityInBatchedObject
  | AcTrEntityInBatchedObject[]
  | null

/**
 * Options for {@link AcTrBatchedGroup.appendLineGeometry},
 * {@link AcTrBatchedGroup.appendPointGeometry}, and related direct-append APIs.
 */
export interface AcTrDirectAppendOptions {
  /** Database object id used for erase / visibility / highlight lookup. */
  objectId: string
  /** Initial slot visibility; defaults to `true`. */
  visible?: boolean
  /** Point entities: world position for bbox intersection. */
  position?: AcGePoint3dLike
}

export interface AcTrGeometrySize {
  /** Number of batch containers in this category. */
  count: number
  /** Estimated GPU geometry memory in bytes. */
  geometrySize: number
  /** Estimated CPU-side mapping metadata size in bytes. */
  mappingSize: number
}

export interface AcTrGeometryInfo {
  /** Statistics for indexed geometry containers. */
  indexed: AcTrGeometrySize
  /** Statistics for non-indexed geometry containers. */
  nonIndexed: AcTrGeometrySize
}

export interface AcTrUnbatchedGroupStats {
  /** Number of unbatched render objects. */
  count: number
  /** Estimated geometry memory of unbatched objects in bytes. */
  geometrySize: number
  byType: {
    /** Count of line-like unbatched objects. */
    line: number
    /** Count of mesh unbatched objects. */
    mesh: number
    /** Count of point unbatched objects. */
    point: number
    /** Count of other unbatched objects. */
    other: number
  }
}

export interface AcTrBatchedGroupStats {
  summary: {
    /** Total number of entities currently tracked by this group. */
    entityCount: number
    /** Total estimated geometry memory in bytes (batched + unbatched). */
    totalGeometrySize: number
    /** Total estimated metadata mapping memory in bytes. */
    totalMappingSize: number
  }
  /** Mesh batch statistics. */
  mesh: AcTrGeometryInfo
  /** Line batch statistics. */
  line: AcTrGeometryInfo
  /** Point batch statistics. */
  point: AcTrGeometryInfo
  /** Unbatched object statistics. */
  unbatched: AcTrUnbatchedGroupStats
}

/**
 * Options for {@link AcTrBatchedGroup.createPreviewSubset}.
 */
export interface AcTrPreviewSubsetOptions {
  /** Preview line style. Dashed rendering is best-effort in phase 1. */
  style?: 'normal' | 'dashed'
  /** Maximum number of drawable slots to extract. */
  maxSlots?: number
  /**
   * Behavior when one entity id cannot be extracted from this batch group.
   *
   * - `fail` (default): dispose the partial subset and return `null`
   * - `skip`: ignore that id and continue with the remaining ids
   */
  missingEntity?: 'fail' | 'skip'
}

/**
 * Aggregates and manages all batched render objects belonging to one CAD
 * layer/layout group.
 *
 * Entities are distributed into per-material batch containers (line/mesh/point
 * and wide-line variants). Multiple containers may share one material when their
 * world-space origins are too far apart for safe float32 rebasing. Unsupported
 * render paths are stored in a dedicated unbatched group.
 */
export class AcTrBatchedGroup extends THREE.Group {
  private static readonly INITIAL_LINE_VERTEX_CAPACITY = 128
  private static readonly INITIAL_LINE_INDEX_CAPACITY = 256
  private static readonly INITIAL_MESH_VERTEX_CAPACITY = 128
  private static readonly INITIAL_MESH_INDEX_CAPACITY = 256
  private static readonly INITIAL_POINT_VERTEX_CAPACITY = 16

  /**
   * How much line/mesh/point batch buffers grow when they fill up, for every
   * batched group in this process. `undefined` (the default) keeps each batch
   * class's 1.25x factor, tuned for interactive memory use.
   *
   * Headless exporters that snapshot and drop their batches can set `2` to
   * copy far less while batches grow, at the cost of more spare capacity.
   * Restore the previous value afterwards when sharing the process.
   *
   * @throws {Error} When set to a number that is not greater than 1.
   */
  static get bufferGrowthFactor(): number | undefined {
    return getBatchGrowthFactorOverride()
  }
  static set bufferGrowthFactor(factor: number | undefined) {
    setBatchGrowthFactorOverride(factor)
  }
  /**
   * Cached highlight material clones keyed by source material and highlight kind.
   *
   * Shared across all {@link AcTrBatchedGroup} instances for unbatched drawables.
   * Entries are evicted when the source material is disposed.
   */
  private static readonly sharedHighlightMaterialsBySource = new WeakMap<
    THREE.Material,
    Map<string, THREE.Material>
  >()
  private static readonly onSourceMaterialDisposed = (event: THREE.Event) => {
    AcTrBatchedGroup.releaseSharedHighlightMaterials(
      event.target as THREE.Material
    )
  }
  /**
   * Batched line map for line segments without vertex index.
   * - the key is material id
   * - the value is one or more batched lines split by world origin
   */
  private _lineBatches: AcTrOriginBatchMap<AcTrBatchedLine>
  /**
   * Batched line map for lines with vertex index.
   * - the key is material id
   * - the value is one or more batched lines split by world origin
   */
  private _lineWithIndexBatches: AcTrOriginBatchMap<AcTrBatchedLine>
  /**
   * Batched line map for wide lines rendered as THREE.LineSegments2.
   * - the key is material id
   * - the value is one or more batched line2 containers split by world origin
   */
  private _line2Batches: AcTrOriginBatchMap<AcTrBatchedLine2>
  /**
   * Batched mesh map for meshes without vertex index.
   * - the key is material id
   * - the value is one or more batched meshes split by world origin
   */
  private _meshBatches: AcTrOriginBatchMap<AcTrBatchedMesh>
  /**
   * Batched mesh map for meshes with vertex index.
   * - the key is material id
   * - the value is one or more batched meshes split by world origin
   */
  private _meshWithIndexBatches: AcTrOriginBatchMap<AcTrBatchedMesh>
  /**
   * Batched mesh map for points rendered as THREE.Points
   * - the key is material id
   * - the value is one or more batched point containers split by world origin
   */
  private _pointBatches: AcTrOriginBatchMap<AcTrBatchedPoint>
  /**
   * Batched mesh map for points rendered as THREE.LineSegments
   * - the key is material id
   * - the value is one or more batched lines split by world origin
   */
  private _pointSymbolBatches: AcTrOriginBatchMap<AcTrBatchedLine>
  /**
   * Legacy overlay container retained for {@link createPreviewSubset} and
   * {@link appendEntityOverlayDrawables}. Slot-mask and in-place material swap
   * no longer populate this group for selection or hover.
   */
  private _selectedObjects: AcTrHighlightOverlayGroup
  /**
   * Legacy overlay container retained for preview extraction. Hover and selection
   * use slot-mask or in-place material swap instead of overlay drawables.
   */
  private _hoverObjects: AcTrHighlightOverlayGroup
  /** Entity ids whose unbatched drawables are currently selection-highlighted. */
  private _unbatchedSelectedIds = new Set<string>()
  /** Entity ids whose unbatched drawables are currently hover-highlighted. */
  private _unbatchedHoveredIds = new Set<string>()
  /** Compare-display role overrides keyed by entity object id. */
  private _compareRoles = new Map<string, AcTrBatchCompareRole>()
  /** Whether compare display mode is active for this group. */
  private _compareEnabled = false
  /** Unchanged-entity color while compare display is enabled. */
  private _compareBaseColor = 0x9ca3af
  /** Deleted-entity color while compare display is enabled. */
  private _compareDeletedColor = 0xe11d48
  /** Added-entity color while compare display is enabled. */
  private _compareAddedColor = 0x22c55e
  /** Modified-entity color while compare display is enabled. */
  private _compareModifiedColor = 0xf59e0b
  /**
   * Origin batches keyed by Three.js `Object3D.id`.
   *
   * Compare/highlight lookups use this instead of `getObjectById`, which can
   * miss containers after buffer growth or when overlay children share the tree.
   */
  private _originBatchById: Map<number, AcTrOriginBatch>
  private _sharedBatchById: Map<number, AcTrSharedGeometryBatch>
  /**
   * Block-template geometries shared across INSERTs, keyed by
   * `kind:sourceUuid:materialId`.
   */
  private _sharedGeometryBatches: Map<string, AcTrSharedGeometryBatch[]>
  /** One clone per template geometry so cache disposal cannot free live buffers. */
  private _ownedSharedGeometries: Map<string, THREE.BufferGeometry>
  /**
   * Top-most overlay of added/deleted/modified slots.
   *
   * Role tints in the packed batch shader lose z-fights against coplanar
   * unchanged TABLE/INSERT linework packed into a later draw. These copies
   * use unpatched materials and a high renderOrder so hits stay visible.
   */
  private _compareOverlay: AcTrHighlightOverlayGroup
  /**
   * Non-batched objects (for render paths that cannot be merged, e.g. fat lines).
   */
  private _unbatchedObjects: THREE.Group
  /** Per-entity list of unbatched cloned objects, allocated lazily. */
  private _unbatchedEntities: Map<string, THREE.Object3D[]>
  /**
   * All entities added in this group.
   * - The key is object id of the entity
   * - The value is the entity's position information in the batched objects
   */
  private _entitiesMap: Map<string, AcTrEntitySlotRecord>

  /**
   * Creates an empty batched group with highlight and unbatched child containers.
   */
  constructor() {
    super()
    this._pointBatches = new Map()
    this._pointSymbolBatches = new Map()
    this._lineBatches = new Map()
    this._lineWithIndexBatches = new Map()
    this._line2Batches = new Map()
    this._meshBatches = new Map()
    this._meshWithIndexBatches = new Map()
    this._entitiesMap = new Map()
    this._originBatchById = new Map()
    this._sharedBatchById = new Map()
    this._sharedGeometryBatches = new Map()
    this._ownedSharedGeometries = new Map()
    this._unbatchedEntities = new Map()
    this._unbatchedObjects = new THREE.Group()
    this._selectedObjects = markHighlightOverlayGroup(new THREE.Group())
    this._hoverObjects = markHighlightOverlayGroup(new THREE.Group())
    this._compareOverlay = markHighlightOverlayGroup(new THREE.Group())
    this._compareOverlay.name = 'CompareOverlay'
    this._compareOverlay.renderOrder = 10000
    this.add(this._unbatchedObjects)
    this.add(this._selectedObjects)
    this.add(this._hoverObjects)
    this.add(this._compareOverlay)
  }

  /**
   * The number of entities stored in this batched group
   */
  get entityCount() {
    return this._entitiesMap.size
  }

  /**
   * The statistics data of this batched group
   */
  get stats() {
    const unbatched = this.getUnbatchedStats()
    const stats: AcTrBatchedGroupStats = {
      summary: {
        entityCount: this._entitiesMap.size,
        totalGeometrySize: 0,
        totalMappingSize: 0
      },
      mesh: {
        indexed: {
          count: this.countBatchContainers(this._meshWithIndexBatches),
          geometrySize: this.getBatchedGeometrySize(this._meshWithIndexBatches),
          mappingSize: this.getBatchedGeometryMappingSize(
            this._meshWithIndexBatches
          )
        },
        nonIndexed: {
          count: this.countBatchContainers(this._meshBatches),
          geometrySize: this.getBatchedGeometrySize(this._meshBatches),
          mappingSize: this.getBatchedGeometryMappingSize(this._meshBatches)
        }
      },
      line: {
        indexed: {
          count: this.countBatchContainers(this._lineWithIndexBatches),
          geometrySize: this.getBatchedGeometrySize(this._lineWithIndexBatches),
          mappingSize: this.getBatchedGeometryMappingSize(
            this._lineWithIndexBatches
          )
        },
        nonIndexed: {
          count:
            this.countBatchContainers(this._lineBatches) +
            this.countBatchContainers(this._line2Batches),
          geometrySize:
            this.getBatchedGeometrySize(this._lineBatches) +
            this.getBatchedGeometrySize(this._line2Batches),
          mappingSize:
            this.getBatchedGeometryMappingSize(this._lineBatches) +
            this.getBatchedGeometryMappingSize(this._line2Batches)
        }
      },
      point: {
        indexed: {
          count: this.countBatchContainers(this._pointSymbolBatches),
          geometrySize: this.getBatchedGeometrySize(this._pointSymbolBatches),
          mappingSize: this.getBatchedGeometryMappingSize(
            this._pointSymbolBatches
          )
        },
        nonIndexed: {
          count: this.countBatchContainers(this._pointBatches),
          geometrySize: this.getBatchedGeometrySize(this._pointBatches),
          mappingSize: this.getBatchedGeometryMappingSize(this._pointBatches)
        }
      },
      unbatched
    }
    stats.summary.totalGeometrySize =
      stats.line.indexed.geometrySize +
      stats.line.nonIndexed.geometrySize +
      stats.mesh.indexed.geometrySize +
      stats.mesh.nonIndexed.geometrySize +
      stats.point.indexed.geometrySize +
      stats.point.nonIndexed.geometrySize +
      stats.unbatched.geometrySize
    stats.summary.totalMappingSize =
      stats.line.indexed.mappingSize +
      stats.line.nonIndexed.mappingSize +
      stats.mesh.indexed.mappingSize +
      stats.mesh.nonIndexed.mappingSize +
      stats.point.indexed.mappingSize +
      stats.point.nonIndexed.mappingSize
    return stats
  }

  /**
   * Rebuilds point-symbol batches for a new point display mode and size.
   *
   * @param displayMode - `PDMODE` value.
   * @param displaySize - `PDSIZE` value used to scale unit symbol templates.
   */
  rerenderPoints(displayMode: number, displaySize: number = 0) {
    const creator = AcTrPointSymbolCreator.instance
    const pointSymbol = creator.create(
      displayMode,
      { x: 0, y: 0, z: 0 },
      displaySize
    )

    if (pointSymbol.line) {
      this._pointSymbolBatches.forEach(batches => {
        batches.forEach(item => {
          item.resetGeometry(displayMode, displaySize)
        })
      })
    }

    const isShowPoint = pointSymbol.point != null
    this._pointBatches.forEach(batches => {
      batches.forEach(item => {
        item.visible = isShowPoint
      })
    })
  }

  /**
   * Collects world-space AABBs for point and point-symbol batch slots.
   *
   * Used after {@link rerenderPoints} so layouts can refresh spatial-index
   * boxes when `PDMODE` / `PDSIZE` change marker size.
   *
   * @param out - Map of object id to world AABB; values are unioned when the
   *   same id appears in multiple slots.
   * @returns The same map instance passed in {@link out}.
   */
  collectPointObjectWorldBoxes(
    out: Map<string, THREE.Box3> = new Map()
  ): Map<string, THREE.Box3> {
    const scratch = new THREE.Box3()

    const absorbBatch = (batch: AcTrBatchedLine | AcTrBatchedPoint) => {
      batch.updateMatrixWorld(true)
      for (let i = 0; i < batch.geometryCount; i++) {
        let info: { objectId?: string; vertexCount: number }
        try {
          info = batch.getGeometryAt(i)
        } catch {
          continue
        }
        if (!info.objectId || info.vertexCount <= 0) {
          continue
        }
        if (!batch.getBoundingBoxAt(i, scratch)) {
          continue
        }
        scratch.applyMatrix4(batch.matrixWorld)
        const existing = out.get(info.objectId)
        if (existing) {
          existing.union(scratch)
        } else {
          out.set(info.objectId, scratch.clone())
        }
      }
    }

    this._pointSymbolBatches.forEach(batches => {
      batches.forEach(absorbBatch)
    })
    this._pointBatches.forEach(batches => {
      batches.forEach(absorbBatch)
    })

    return out
  }

  /**
   * Computes axis-aligned bounds from packed batch vertex data and visible
   * unbatched drawables. Prefer this over entity-level bounding boxes when
   * framing the view — it reflects what is actually rendered in GPU buffers.
   */
  computeBoundingBox(
    target = new THREE.Box3(),
    options?: {
      excludeObjectIds?: ReadonlySet<string>
      includeObjectIds?: ReadonlySet<string>
    }
  ) {
    target.makeEmpty()
    const scratch = new THREE.Box3()

    const unionBatchMap = (map: AcTrOriginBatchMap<AcTrOriginBatch>) => {
      map.forEach(batches => {
        batches.forEach(batch => {
          batch.unionActiveVisibleBoundingBoxInto(target, options)
        })
      })
    }

    unionBatchMap(this._lineBatches)
    unionBatchMap(this._lineWithIndexBatches)
    unionBatchMap(this._line2Batches)
    unionBatchMap(this._meshBatches)
    unionBatchMap(this._meshWithIndexBatches)
    unionBatchMap(this._pointBatches)
    unionBatchMap(this._pointSymbolBatches)
    this._sharedGeometryBatches.forEach(batches => {
      batches.forEach(batch =>
        batch.unionActiveVisibleBoundingBoxInto(target, options)
      )
    })

    this._unbatchedEntities.forEach((objects, objectId) => {
      if (options?.excludeObjectIds?.has(objectId)) {
        return
      }
      if (
        options?.includeObjectIds &&
        !options.includeObjectIds.has(objectId)
      ) {
        return
      }
      for (const child of objects) {
        if (child.visible === false) continue
        this.unionUnbatchedObjectBounds(child, target, scratch)
      }
    })

    return target
  }

  /**
   * Clears all batched/unbatched data and disposes owned resources.
   */
  clear() {
    this.groups.forEach(group => {
      group.forEach(batches => {
        batches.forEach(batch => {
          batch.dispose()
          batch.removeFromParent()
        })
      })
      group.clear()
    })
    this.clearHighlightGroup(this._selectedObjects)
    this.clearHighlightGroup(this._hoverObjects)
    this.clearHighlightGroup(this._compareOverlay)
    this._sharedGeometryBatches.forEach(batches => {
      batches.forEach(batch => batch.disposeSharedInstances())
    })
    this._sharedGeometryBatches.clear()
    this._sharedBatchById.clear()
    this._ownedSharedGeometries.forEach(geometry => geometry.dispose())
    this._ownedSharedGeometries.clear()
    this._originBatchById.clear()
    this._unbatchedObjects.children.forEach(object => {
      this.disposeObject(object)
    })
    this._unbatchedObjects.clear()
    this._unbatchedEntities.clear()
    this._unbatchedSelectedIds.clear()
    this._unbatchedHoveredIds.clear()
    this._entitiesMap.clear()
    return this
  }

  /**
   * Update material of batch objects
   * @param oldId - Id of the old material associated with batch objects
   * @param material - The new material associated with the batch object
   */
  updateMaterial(oldId: number, material: THREE.Material) {
    for (const group of this.groups) {
      const batches = group.get(oldId)
      if (!batches) {
        continue
      }
      for (const batch of batches) {
        // Each batch keeps a private material clone so highlight-mask uniforms
        // never leak across containers that share the same style cache entry.
        batch.material = this.createOwnedBatchMaterial(material)
        if (batch instanceof AcTrBatchedLine) {
          // A layer rebind may swap a dash-capable material onto a batch whose
          // packed geometry skipped the lineDistance attribute; arm it before
          // the next draw so dashed linetypes render correctly.
          batch.ensureLineDistanceAttribute()
        } else if (batch instanceof AcTrBatchedLine2) {
          batch.ensureDashDistances()
        }
      }
      if (material.id !== oldId) {
        group.delete(oldId)
        const existing = group.get(material.id)
        if (existing) {
          existing.push(...batches)
        } else {
          group.set(material.id, batches)
        }
      }
    }
    this.rebindSharedGeometryMaterial(oldId, material)
    this._unbatchedObjects.traverse(object => {
      if (!('material' in object)) return
      const drawableUserData = getSceneDrawableUserData(object)
      if (drawableUserData.styleMaterialId === oldId) {
        const drawable = object as THREE.Mesh | THREE.Line | THREE.LineSegments
        // Keep tracking the style-cache id so later layer pushes still match,
        // even when the drawable holds a DoubleSide-adapted private clone.
        drawable.material = this.adaptUnbatchedMaterialSide(
          drawable.material as THREE.Material | THREE.Material[],
          material
        )
        drawableUserData.styleMaterialId = material.id
        // Same arming as the batched path above: a cache-push rebind may swap
        // a dash-capable material onto solid-authored unbatched geometry
        // before syncAppearanceFromRecord's layer rebind runs (and that rebind
        // early-returns when the material is already the new instance).
        this.ensureUnbatchedLineDistance(drawable, drawable.material)
      }
    })
  }

  /**
   * Refreshes batched and unbatched drawables after a layer-table style change.
   *
   * Runs one unbatched-object traversal for text refresh, cache id patching, and
   * layer-bound remapping instead of scanning the full batched geometry tree.
   */
  syncAppearanceFromRecord(
    layerName: string,
    layerTraits: Partial<AcGiSubEntityTraits>,
    materials: Record<number, THREE.Material>,
    needsIdPatch: boolean,
    getLayerBoundMaterial: (
      material: THREE.Material,
      layerName: string,
      layerTraits?: Partial<AcGiSubEntityTraits>
    ) => THREE.Material | undefined,
    styleManager?: AcTrStyleManager
  ) {
    this.rebindBatchedMaterialsForLayer(
      layerName,
      layerTraits,
      getLayerBoundMaterial,
      styleManager
    )

    this._unbatchedObjects.traverse(object => {
      const refresh = (
        object as {
          refreshTextMaterials?: (
            layerTraits?: Partial<AcGiSubEntityTraits>
          ) => void
        }
      ).refreshTextMaterials
      if (typeof refresh === 'function') {
        refresh.call(object, layerTraits)
      }

      if (!('material' in object)) {
        return
      }

      const drawable = object as THREE.Mesh | THREE.Line | THREE.LineSegments
      if (needsIdPatch) {
        patchDrawableMaterialFromCache(drawable, materials)
      }

      this.rebindUnbatchedDrawableMaterial(
        drawable,
        layerName,
        layerTraits,
        getLayerBoundMaterial,
        styleManager
      )
    })

    if (styleManager) {
      this.rematerializeLayerTextDrawables(layerName, styleManager, layerTraits)
    }
  }

  /**
   * Rebinds layer-bound batch materials after a layer-table style change.
   *
   * Batched MTEXT/TEXT glyphs and cloned unbatched drawables may not share the
   * same material instance as the style-manager cache entry updated by
   * {@link AcTrStyleManager.updateLayerMaterial}.
   */
  rebindMaterialsForLayer(
    layerName: string,
    layerTraits: Partial<AcGiSubEntityTraits>,
    getLayerBoundMaterial: (
      material: THREE.Material,
      layerName: string,
      layerTraits?: Partial<AcGiSubEntityTraits>
    ) => THREE.Material | undefined,
    styleManager?: AcTrStyleManager
  ) {
    this.rebindBatchedMaterialsForLayer(
      layerName,
      layerTraits,
      getLayerBoundMaterial,
      styleManager
    )

    this._unbatchedObjects.traverse(object => {
      if (!('material' in object)) {
        return
      }

      this.rebindUnbatchedDrawableMaterial(
        object as THREE.Mesh | THREE.Line | THREE.LineSegments,
        layerName,
        layerTraits,
        getLayerBoundMaterial,
        styleManager
      )
    })
  }

  private rebindBatchedMaterialsForLayer(
    layerName: string,
    layerTraits: Partial<AcGiSubEntityTraits>,
    getLayerBoundMaterial: (
      material: THREE.Material,
      layerName: string,
      layerTraits?: Partial<AcGiSubEntityTraits>
    ) => THREE.Material | undefined,
    styleManager?: AcTrStyleManager
  ) {
    const reboundByOldId = new Map<number, THREE.Material>()

    for (const group of this.groups) {
      for (const materialId of [...group.keys()]) {
        const batches = group.get(materialId)
        const material = batches?.[0]?.material as THREE.Material | undefined
        if (!material || reboundByOldId.has(materialId)) {
          continue
        }
        if (!followsLayerStyle(material, layerName, layerName)) {
          continue
        }

        const rebound = this.resolveLayerBoundMaterial(
          material,
          layerName,
          layerTraits,
          getLayerBoundMaterial,
          styleManager,
          layerName
        )
        if (!rebound) {
          continue
        }

        if (rebound === material) {
          // Each batch owns a material clone; refresh color on every clone.
          for (const batch of batches!) {
            this.refreshLayerBoundMaterialColor(
              batch.material as THREE.Material,
              layerTraits,
              styleManager
            )
          }
          continue
        }

        reboundByOldId.set(materialId, rebound)
        this.updateMaterial(materialId, rebound)
      }
    }
  }

  private rebindUnbatchedDrawableMaterial(
    drawable: THREE.Mesh | THREE.Line | THREE.LineSegments,
    layerName: string,
    layerTraits: Partial<AcGiSubEntityTraits>,
    getLayerBoundMaterial: (
      material: THREE.Material,
      layerName: string,
      layerTraits?: Partial<AcGiSubEntityTraits>
    ) => THREE.Material | undefined,
    styleManager?: AcTrStyleManager
  ) {
    const objectLayerName = drawable.userData.layerName as string | undefined
    const effectiveObjectLayerName = objectLayerName ?? layerName
    const drawableUserData = getSceneDrawableUserData(drawable)

    const rebindSingle = (material: THREE.Material): THREE.Material => {
      if (!followsLayerStyle(material, layerName, effectiveObjectLayerName)) {
        return material
      }

      const rebound = this.resolveLayerBoundMaterial(
        material,
        layerName,
        layerTraits,
        getLayerBoundMaterial,
        styleManager,
        effectiveObjectLayerName
      )
      if (!rebound) {
        return material
      }

      if (rebound === material) {
        this.refreshLayerBoundMaterialColor(material, layerTraits, styleManager)
        return material
      }

      return rebound
    }

    const currentMaterial = drawable.material
    if (Array.isArray(currentMaterial)) {
      drawable.material = currentMaterial.map(entry =>
        this.adaptUnbatchedMaterialSide(entry, rebindSingle(entry))
      )
      syncStyleMaterialIdFromMaterials(drawableUserData, drawable.material)
      this.ensureUnbatchedLineDistance(drawable, drawable.material)
      return
    }

    const rebound = rebindSingle(currentMaterial)
    if (rebound !== currentMaterial) {
      drawable.material = this.adaptUnbatchedMaterialSide(
        currentMaterial,
        rebound
      )
      syncStyleMaterialIdFromMaterials(drawableUserData, rebound)
    }
    // Always arm: updateMaterial may already have swapped the material to the
    // dash-capable instance, in which case rebound === currentMaterial and the
    // geometry still lacks lineDistance until we ensure it here.
    this.ensureUnbatchedLineDistance(drawable, drawable.material)
  }

  /**
   * Preserves DoubleSide on unbatched drawables when a layer rebind swaps in a
   * FrontSide style-cache material.
   *
   * Triangle meshes (and IMAGE/OLE frames) author DoubleSide clones so closed
   * or mirrored geometry stays visible. Style-cache fills stay FrontSide for
   * 2D batching; assigning them directly would cull back faces. Clone rather
   * than mutating the cache entry.
   */
  private adaptUnbatchedMaterialSide(
    current: THREE.Material | THREE.Material[],
    next: THREE.Material
  ): THREE.Material {
    const currentSingle = Array.isArray(current) ? current[0] : current
    if (
      !currentSingle ||
      currentSingle.side !== THREE.DoubleSide ||
      next.side === THREE.DoubleSide
    ) {
      return next
    }
    const adapted = next.clone()
    adapted.side = THREE.DoubleSide
    adapted.polygonOffset = false
    adapted.polygonOffsetFactor = 0
    adapted.polygonOffsetUnits = 0
    return adapted
  }

  /**
   * Adds `lineDistance` to an unbatched line geometry when a rebind swapped a
   * dash-capable pattern material onto geometry authored for a solid material.
   */
  private ensureUnbatchedLineDistance(
    drawable: THREE.Mesh | THREE.Line | THREE.LineSegments,
    material: THREE.Material | THREE.Material[]
  ) {
    // Duck-type across duplicate three.js copies (mtext-renderer vs app).
    if (isThreeLineSegments(drawable)) {
      AcTrBufferGeometryUtil.ensureLineDistance(drawable.geometry, material)
      return
    }
    if (!isThreeLineSegments2(drawable)) {
      return
    }
    const primary = Array.isArray(material) ? material[0] : material
    if (
      primary &&
      (primary as { dashed?: boolean }).dashed === true &&
      !drawable.geometry.getAttribute('instanceDistanceStart')
    ) {
      drawable.computeLineDistances()
    }
  }

  /**
   * Rebinds MTEXT/TEXT glyph materials under unbatched placement roots.
   *
   * Entity wrappers are not kept in the scene tree after batching, so layer
   * colour updates must rematerialize the cloned glyph subtrees directly.
   */
  rematerializeLayerTextDrawables(
    layerName: string,
    styleManager: AcTrStyleManager,
    layerTraits?: Partial<AcGiSubEntityTraits>
  ) {
    for (const root of this._unbatchedObjects.children) {
      const storedTraits = getSceneDrawableUserData(root).textEntityTraits
      if (storedTraits == null || storedTraits.layer !== layerName) {
        continue
      }

      AcTrMTextColorUtil.rematerializeTextHierarchy(
        root,
        AcTrMTextColorUtil.cloneEntityTraits(storedTraits),
        styleManager
      )
    }

    if (!layerTraits?.color) {
      return
    }

    for (const group of this.groups) {
      for (const materialId of [...group.keys()]) {
        const batches = group.get(materialId)
        const material = batches?.[0]?.material as THREE.Material | undefined
        if (!material || !followsLayerStyle(material, layerName, layerName)) {
          continue
        }
        this.refreshLayerBoundMaterialColor(material, layerTraits, styleManager)
      }
    }
  }

  private resolveLayerBoundMaterial(
    material: THREE.Material,
    layerName: string,
    layerTraits: Partial<AcGiSubEntityTraits>,
    getLayerBoundMaterial: (
      material: THREE.Material,
      layerName: string,
      layerTraits?: Partial<AcGiSubEntityTraits>
    ) => THREE.Material | undefined,
    styleManager?: AcTrStyleManager,
    objectLayerName?: string
  ): THREE.Material | undefined {
    const rebound = getLayerBoundMaterial(material, layerName, layerTraits)
    if (rebound) {
      return rebound
    }
    if (!styleManager) {
      return undefined
    }
    return this.resolveLayerBoundReplacement(
      material,
      layerName,
      styleManager,
      objectLayerName ?? layerName
    )
  }

  private resolveLayerBoundReplacement(
    material: THREE.Material,
    layerName: string,
    styleManager: AcTrStyleManager,
    objectLayerName: string
  ): THREE.Material | undefined {
    if (!followsLayerStyle(material, layerName, objectLayerName)) {
      return undefined
    }

    const metadata = getMaterialMetadata(material)
    const traits = AcTrSubEntityTraitsUtil.createDefaultTraits()
    traits.layer = layerName
    traits.color.setByLayer()
    traits.drawOrder = metadata.drawOrder ?? 0

    if (metadata.drawOrder === 0 && metadata.isForeground !== true) {
      return styleManager.getMTextFillMaterial(traits)
    }

    return styleManager.getLineMaterial(traits, true)
  }

  private refreshLayerBoundMaterialColor(
    material: THREE.Material,
    layerTraits: Partial<AcGiSubEntityTraits>,
    styleManager?: AcTrStyleManager
  ) {
    // Only rewrite colour when the material is actually colour-bound to the
    // layer. `followsLayerStyle` is also true for ByLayer lineweight / linetype
    // alone; applying the layer colour in those cases clobbers absolute entity
    // colours (e.g. true-color solid hatches on an ACI-7 layer become white).
    const metadata = getMaterialMetadata(material)
    if (metadata.isByLayerColor !== true) {
      return
    }

    // An ACI-7 (foreground) layer colour is theme-dependent: applying its raw
    // RGB bakes white onto a light canvas (#464). Resolve it against the
    // current background, and keep the clone's isForeground metadata in sync
    // so later foreground-only repaints reach it too.
    const isForegroundColor = layerTraits.color?.isForeground === true
    setMaterialMetadata(material, { isForeground: isForegroundColor })
    if (isForegroundColor && !styleManager) {
      // Cannot resolve a theme-dependent colour without the background.
      return
    }
    const rgb =
      isForegroundColor && styleManager
        ? acgiForegroundColorForBackground(styleManager.currentBackgroundColor)
        : layerTraits.color?.RGB
    if (typeof rgb !== 'number') {
      return
    }
    const currentRgb = this.getMaterialDisplayRgb(material)
    if (currentRgb === rgb) {
      return
    }
    AcTrMaterialUtil.setMaterialColor(material, new THREE.Color(rgb))
  }

  private getMaterialDisplayRgb(material: THREE.Material): number | undefined {
    if (
      material instanceof THREE.MeshBasicMaterial ||
      material instanceof THREE.LineBasicMaterial
    ) {
      return material.color.getHex()
    }

    const shaderMaterial = material as THREE.ShaderMaterial
    const uniformColor = shaderMaterial.uniforms?.u_color?.value
    if (uniformColor instanceof THREE.Color) {
      return uniformColor.getHex()
    }

    return undefined
  }

  /**
   * Return true if this group contains the entity with the specified object id. Otherwise, return false.
   * @param objectId Input the object id of one entity
   * @returns Return true if this group contains the entity with the specified object id. Otherwise,
   * return false.
   */
  hasEntity(objectId: string) {
    return (
      this._entitiesMap.has(objectId) || this._unbatchedEntities.has(objectId)
    )
  }

  /**
   * Returns the ids of every entity stored in this group (batched and
   * unbatched), without duplicates.
   *
   * One id may also appear in sibling groups when an INSERT is decomposed
   * across layers; this only lists ids that own geometry here.
   */
  getEntityIds(): string[] {
    const ids = new Set<string>(this._entitiesMap.keys())
    for (const id of this._unbatchedEntities.keys()) {
      ids.add(id)
    }
    return [...ids]
  }

  /**
   * Visits every batched slot recorded for one entity id.
   *
   * Entries hold a bare item while the entity owns exactly one slot, so every
   * reader must go through this helper instead of indexing the map value.
   * Returning `true` from `visit` stops the walk.
   *
   * @param objectId - Entity object id.
   * @param visit - Callback invoked once per batched slot.
   */
  private forEachEntitySlot(
    objectId: string,
    visit: (item: AcTrEntityInBatchedObject) => boolean | void
  ) {
    const record = this._entitiesMap.get(objectId)
    if (record == null) {
      return
    }
    if (!Array.isArray(record)) {
      visit(record)
      return
    }
    for (let index = 0, len = record.length; index < len; index++) {
      if (visit(record[index]) === true) {
        return
      }
    }
  }

  /**
   * Records one batched slot for an entity id.
   *
   * The first slot of an entity is stored as a bare item and only promoted to
   * an array from the second slot on, which saves one array per entity for the
   * common single-slot case.
   *
   * @param objectId - Entity object id.
   * @param item - Slot record produced by the batch container.
   */
  private appendEntitySlot(objectId: string, item: AcTrEntityInBatchedObject) {
    const record = this._entitiesMap.get(objectId)
    if (record == null) {
      // Missing entry, or the `null` placeholder for a zero-slot entity.
      this._entitiesMap.set(objectId, item)
    } else if (Array.isArray(record)) {
      record.push(item)
    } else {
      this._entitiesMap.set(objectId, [record, item])
    }
  }

  /**
   * Updates visibility for one entity without removing it from batch containers.
   *
   * @param objectId - Entity object id.
   * @param visible - Desired visibility state.
   * @returns `true` when the entity exists in this group.
   */
  setEntityVisible(objectId: string, visible: boolean) {
    const unbatchedObjects = this._unbatchedEntities.get(objectId)
    const hasBatched = this._entitiesMap.has(objectId)
    if (!hasBatched && !unbatchedObjects) {
      return false
    }

    this.forEachEntitySlot(objectId, item => {
      const batchedObject = this.getOriginBatch(item.batchedObjectId)
      batchedObject?.setVisibleAt(item.batchId, visible)
    })

    unbatchedObjects?.forEach(object => {
      object.visible = visible
    })

    if (!visible) {
      this.unselect(objectId)
      this.unhover(objectId)
    }

    return true
  }

  /**
   * Returns the current scene visibility for one entity, or `undefined` when
   * the entity is not present in this group.
   */
  getEntityVisible(objectId: string): boolean | undefined {
    const unbatchedObjects = this._unbatchedEntities.get(objectId)
    const hasBatched = this._entitiesMap.has(objectId)
    if (!hasBatched && !unbatchedObjects) {
      return undefined
    }

    let visible: boolean | undefined
    let slotCount = 0

    if (hasBatched) {
      let allSlotsVisible = true
      this.forEachEntitySlot(objectId, item => {
        slotCount++
        if (!this.getBatchItemVisible(item)) {
          allSlotsVisible = false
          // Stop at the first hidden slot, mirroring the old `every()`.
          return true
        }
        return false
      })
      if (slotCount > 0) {
        visible = allSlotsVisible
      }
    }

    if (unbatchedObjects && unbatchedObjects.length > 0) {
      const unbatchedVisible = unbatchedObjects.some(object => object.visible)
      visible =
        visible === undefined ? unbatchedVisible : visible && unbatchedVisible
    }

    return visible
  }

  /**
   * Adds one converted entity into batch/unbatched containers.
   */
  addEntity(entity: AcTrEntity) {
    // Skip invisible entities on initial insert so invisible DWG/DXF content does
    // not allocate batch memory. Runtime visibility toggles use setEntityVisible.
    if (entity.visible === false) {
      return
    }

    const objectId = String(entity.objectId ?? '')
    const entityVisible = entity.visible
    // One logical entity (same objectId) can be appended in multiple passes
    // (e.g. INSERT decomposition by source layer and inherited layer-0 bucket).
    // Keep accumulating geometry mappings instead of overwriting previous ones.
    //
    // Collect slots locally and then feed them through appendEntitySlot, which
    // promotes the map entry from a bare item to an array only when a second
    // slot lands. Zero-slot entities get a `null` placeholder so entityCount
    // stays correct.
    const appendedSlots: AcTrEntityInBatchedObject[] = []

    const existingUnbatched = this._unbatchedEntities.get(objectId)
    const unbatchedObjects: THREE.Object3D[] = existingUnbatched ?? []
    let hasUnbatched = false
    const styleManager = entity.styleManager

    entity.updateMatrixWorld(true)

    // Annotative drawables (Dimension / MLeader / Hatch / INSERT / …) carry
    // annotationScale on the entity root. Keep them as one unbatched subtree
    // so paper viewports can rescale without tearing multi-leaf geometry.
    // Groups never call finalizeLeafDrawables, so this early path is required.
    // Use a plain Object3D shell — AcTrGroup/AcTrEntity.clone() re-enters
    // constructors that expect conversion-time arguments.
    const annotationScale = entity.userData.annotationScale
    if (annotationScale) {
      const shell = this.cloneEntityAsPlainShell(entity)
      shell.visible = entityVisible
      this._unbatchedObjects.add(shell)
      unbatchedObjects.push(shell)
      if (!this._entitiesMap.has(objectId)) {
        this._entitiesMap.set(objectId, null)
      }
      this._unbatchedEntities.set(objectId, unbatchedObjects)
      this.syncCompareRoleForEntity(objectId)
      return
    }

    const visitDrawable = (object: THREE.Object3D) => {
      // traverse() visits descendants even when an intermediate AcTrEntity is invisible.
      if (!isObjectHierarchyVisible(object)) {
        return
      }

      const drawableUserData = getSceneDrawableUserData(object)
      const bboxIntersectionCheck = !!drawableUserData.bboxIntersectionCheck

      if (drawableUserData.noBatch) {
        const cloned = this.cloneUnbatchedObject(object)
        cloned.visible = entityVisible && object.visible
        // Elevate later unbatched geometry so later entities occlude it.
        const material = (cloned as THREE.Mesh).material as
          | THREE.Material
          | THREE.Material[]
          | undefined
        const firstMaterial = Array.isArray(material) ? material[0] : material
        if (firstMaterial) {
          // cloneUnbatchedObject stores the source matrixWorld directly.
          // updateMatrix() recomposes from TRS and drops that transform, so
          // OLE/raster images inside a scaled INSERT draw at block-local
          // coordinates (a wide smear beside the drawing).
          const z = drawOrderZ(firstMaterial)
          if (z !== 0) {
            cloned.matrix.elements[14] += z
            cloned.matrixWorld.elements[14] += z
          }
        }
        // IMAGE / OLE materials are created without layer metadata. Stamp the
        // entity layer onto the clone so HTML export and layer sync see it.
        this.stampUnbatchedDrawableLayer(cloned, entity.layerName)
        getSceneDrawableUserData(cloned).bboxIntersectionCheck =
          bboxIntersectionCheck
        this._unbatchedObjects.add(cloned)
        unbatchedObjects.push(cloned)
        hasUnbatched = true
        return
      }

      const sharedSlot = this.tryAddSharedDrawable(
        object,
        objectId,
        bboxIntersectionCheck
      )
      if (sharedSlot) {
        appendedSlots.push(sharedSlot)
        this.applyBatchSlotVisibility(
          sharedSlot,
          entityVisible && object.visible
        )
        // The leaf itself is instanced, but complex linetypes and nested
        // block geometry hang off it as children and still need their own slots.
      } else if (isThreeLineSegments2(object)) {
        // Duck-type across duplicate three.js copies (mtext-renderer vs app).
        // `instanceof` silently drops glyph LineSegments/Meshes — see
        // AcTrThreeObjectGuards.
        const item = this.addLine2(object, {
          objectId,
          bboxIntersectionCheck: bboxIntersectionCheck
        })
        if (item) {
          appendedSlots.push(item)
          this.applyBatchSlotVisibility(item, entityVisible && object.visible)
        }
        return
      } else if (isThreeLineSegments(object)) {
        const item = this.addLine(object, {
          position: drawableUserData.position,
          objectId,
          bboxIntersectionCheck: bboxIntersectionCheck
        })
        if (item) {
          appendedSlots.push(item)
          this.applyBatchSlotVisibility(item, entityVisible && object.visible)
        }
      } else if (isThreeMesh(object)) {
        const item = this.addMesh(
          object,
          {
            objectId,
            bboxIntersectionCheck: bboxIntersectionCheck
          },
          styleManager
        )
        if (item) {
          appendedSlots.push(item)
          this.applyBatchSlotVisibility(item, entityVisible && object.visible)
        }
      } else if (isThreePoints(object)) {
        const item = this.addPoint(object, {
          objectId,
          bboxIntersectionCheck: bboxIntersectionCheck
        })
        if (item) {
          appendedSlots.push(item)
          this.applyBatchSlotVisibility(item, entityVisible && object.visible)
        }
      }

      for (const child of object.children) {
        visitDrawable(child)
      }
    }
    visitDrawable(entity)

    if (appendedSlots.length === 0) {
      // Keep the entity registered (and counted) even when every drawable went
      // to the unbatched group or was skipped as hidden.
      if (!this._entitiesMap.has(objectId)) {
        this._entitiesMap.set(objectId, null)
      }
    } else {
      for (let index = 0; index < appendedSlots.length; index++) {
        this.appendEntitySlot(objectId, appendedSlots[index])
      }
    }

    if (hasUnbatched) {
      this._unbatchedEntities.set(objectId, unbatchedObjects)
    }
    this.syncCompareRoleForEntity(objectId)
  }

  /**
   * If compare display is on, tints a newly packed entity with its role
   * (or the unchanged base color).
   *
   * @param objectId - Entity just added to this group.
   */
  private syncCompareRoleForEntity(objectId: string) {
    if (!this._compareEnabled) return
    const role = this._compareRoles.get(objectId) ?? null
    this.applyCompareRoleToEntity(objectId, role)
    this.refreshUnbatchedCompareMaterial(objectId)
    // Growth replaces packed attributes; overlay wrappers keep the old ones
    // until rebound. Draw ranges stay valid across capacity increases.
    this.rebindCompareOverlaySharedBuffers()
    this.syncCompareOverlayForEntity(objectId)
  }

  /**
   * Appends pre-built indexed/non-indexed line geometry directly into a line
   * batch without creating a temporary {@link THREE.LineSegments} / `AcTrLine`.
   *
   * Geometry must already be in local coordinates relative to `worldOffset`
   * (bbox-center rebase). This method mutates the geometry during rebase into
   * the batch origin; the caller must dispose it afterward.
   *
   * @returns `false` when `visible` is false or append fails.
   */
  appendLineGeometry(
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    worldOffset: THREE.Vector3,
    options: AcTrDirectAppendOptions
  ): boolean {
    if (options.visible === false) {
      return false
    }

    applyDrawOrderZ(worldOffset, material)

    const hasIndex = geometry.getIndex() !== null
    const batches = hasIndex ? this._lineWithIndexBatches : this._lineBatches
    const batchedLine = this.resolveOriginBatch(
      batches,
      material.id,
      worldOffset,
      () =>
        new AcTrBatchedLine(
          AcTrBatchedGroup.INITIAL_LINE_VERTEX_CAPACITY,
          AcTrBatchedGroup.INITIAL_LINE_INDEX_CAPACITY,
          this.createOwnedBatchMaterial(material)
        )
    )

    if (geometry.hasAttribute('lineDistance')) {
      AcTrBufferGeometryUtil.recomputeLineDistanceForLineSegments(geometry)
    }
    const geometryId = batchedLine.addGeometry(geometry, -1, -1, worldOffset)
    batchedLine.setGeometryInfo(geometryId, { objectId: options.objectId })

    const item: AcTrEntityInBatchedObject = {
      batchedObjectId: batchedLine.id,
      batchId: geometryId
    }
    // Visible was already gated above; remaining cases are visible.
    this.registerDirectAppend(options.objectId, item, true)
    return true
  }

  /**
   * Appends pre-built fat-line geometry directly into a `LineSegments2` batch
   * without creating a temporary {@link LineSegments2} / `AcTrLine`.
   *
   * Geometry must already be in local coordinates relative to `worldOffset`.
   * The caller must dispose the geometry afterward.
   *
   * @returns `false` when `visible` is false or append fails.
   */
  appendLine2Geometry(
    geometry: LineSegmentsGeometry,
    material: THREE.Material,
    worldOffset: THREE.Vector3,
    options: AcTrDirectAppendOptions
  ): boolean {
    if (options.visible === false) {
      return false
    }

    applyDrawOrderZ(worldOffset, material)

    const batchedLine = this.resolveOriginBatch(
      this._line2Batches,
      material.id,
      worldOffset,
      () =>
        new AcTrBatchedLine2(
          AcTrBatchedGroup.INITIAL_LINE_VERTEX_CAPACITY,
          this.createOwnedBatchMaterial(material)
        )
    )

    const geometryId = batchedLine.addGeometry(geometry, -1, worldOffset)
    batchedLine.setGeometryInfo(geometryId, { objectId: options.objectId })

    const item: AcTrEntityInBatchedObject = {
      batchedObjectId: batchedLine.id,
      batchId: geometryId
    }
    // Visible was already gated above; remaining cases are visible.
    this.registerDirectAppend(options.objectId, item, true)
    return true
  }

  /**
   * Appends pre-built point geometry directly into a point batch without
   * creating a temporary {@link THREE.Points} / {@link AcTrPoint}.
   *
   * Geometry must already be in local coordinates relative to `worldOffset`.
   * The caller must dispose the geometry afterward.
   */
  appendPointGeometry(
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    worldOffset: THREE.Vector3,
    options: AcTrDirectAppendOptions
  ): boolean {
    if (options.visible === false) {
      return false
    }

    applyDrawOrderZ(worldOffset, material)

    const batchedPoint = this.resolveOriginBatch(
      this._pointBatches,
      material.id,
      worldOffset,
      () =>
        new AcTrBatchedPoint(
          AcTrBatchedGroup.INITIAL_POINT_VERTEX_CAPACITY,
          this.createOwnedBatchMaterial(material)
        )
    )

    const geometryId = batchedPoint.addGeometry(geometry, -1, worldOffset)
    batchedPoint.setGeometryInfo(geometryId, {
      objectId: options.objectId,
      bboxIntersectionCheck: true,
      position: options.position
    })

    const item: AcTrEntityInBatchedObject = {
      batchedObjectId: batchedPoint.id,
      batchId: geometryId
    }
    this.registerDirectAppend(options.objectId, item, true)
    return true
  }

  /**
   * Appends pre-built mesh geometry directly into a mesh batch without
   * creating a temporary {@link THREE.Mesh} / {@link AcTrPolygon}.
   *
   * Geometry must already be in local coordinates relative to `worldOffset`.
   * The caller must dispose the geometry afterward.
   */
  appendMeshGeometry(
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    worldOffset: THREE.Vector3,
    options: AcTrDirectAppendOptions
  ): boolean {
    if (options.visible === false) {
      return false
    }

    applyDrawOrderZ(worldOffset, material)

    const hasIndex = geometry.getIndex() !== null
    const batches = hasIndex ? this._meshWithIndexBatches : this._meshBatches
    const batchedMesh = this.resolveOriginBatch(
      batches,
      material.id,
      worldOffset,
      () => {
        const metadata = getMaterialMetadata(material)
        const drawOrder = metadata.drawOrder ?? 0
        const batch = new AcTrBatchedMesh(
          AcTrBatchedGroup.INITIAL_MESH_VERTEX_CAPACITY,
          AcTrBatchedGroup.INITIAL_MESH_INDEX_CAPACITY,
          this.createOwnedBatchMaterial(material)
        )
        batch.renderOrder = drawOrder
        return batch
      }
    )

    const geometryId = batchedMesh.addGeometry(geometry, -1, -1, worldOffset)
    batchedMesh.setGeometryInfo(geometryId, { objectId: options.objectId })

    const item: AcTrEntityInBatchedObject = {
      batchedObjectId: batchedMesh.id,
      batchId: geometryId
    }
    this.registerDirectAppend(options.objectId, item, true)
    return true
  }

  /**
   * Records a direct-append slot in `_entitiesMap` and applies visibility.
   */
  private registerDirectAppend(
    objectId: string,
    item: AcTrEntityInBatchedObject,
    visible: boolean
  ) {
    objectId = String(objectId)
    this.appendEntitySlot(objectId, item)
    this.applyBatchSlotVisibility(item, visible)
    this.syncCompareRoleForEntity(objectId)
  }

  /**
   * Removes one entity from batch/unbatched containers.
   */
  removeEntity(objectId: string) {
    return this.removeEntities([objectId]).length > 0
  }

  /**
   * Removes many entities from batch/unbatched containers.
   *
   * Every touched batch is compacted once at the end, instead of once per
   * entity: erasing thousands of entities from a large drawing would
   * otherwise copy the batch buffers thousands of times.
   *
   * @param objectIds - Object ids to remove; unknown ids are ignored.
   * @returns Ids of the entities that had batched or unbatched content.
   */
  removeEntities(objectIds: Iterable<string>): string[] {
    const removed: string[] = []
    const batchedObjects = new Map<number, AcTrResolvedBatch>()
    const unbatchedOnly: string[] = []
    const cleared: string[] = []
    for (const objectId of objectIds) {
      let result = false
      let batched = false
      if (this._entitiesMap.has(objectId)) {
        this.forEachEntitySlot(objectId, item => {
          const batchedObject = this.getOriginBatch(item.batchedObjectId)
          if (batchedObject) {
            batchedObject.deleteGeometry(item.batchId)
            batchedObjects.set(item.batchedObjectId, batchedObject)
            result = true
            batched = true
          }
        })
        cleared.push(objectId)
      }
      const unbatchedObjects = this._unbatchedEntities.get(objectId)
      if (unbatchedObjects) {
        this.unselect(objectId)
        this.unhover(objectId)
        unbatchedObjects.forEach(object => {
          this.disposeObject(object)
          this._unbatchedObjects.remove(object)
        })
        this._unbatchedEntities.delete(objectId)
        result = true
      }
      if (result) removed.push(objectId)
      if (result && !batched) unbatchedOnly.push(objectId)
    }
    batchedObjects.forEach(batchedObject => batchedObject.optimize())
    for (const objectId of cleared) {
      this.unselect(objectId)
      this.unhover(objectId)
      this._entitiesMap.delete(objectId)
    }
    if (this._compareEnabled) {
      // Compact moves remaining slot ranges, so shared overlay draw ranges
      // must be rebuilt. Unbatched-only deletes only drop their own copies.
      if (batchedObjects.size > 0) {
        this.refreshCompareOverlay()
      } else {
        unbatchedOnly.forEach(objectId =>
          this.removeCompareOverlayForEntity(objectId)
        )
      }
    }
    return removed
  }

  /**
   * Return true if the object with the specified object id is intersected with the ray by using raycast.
   * @param objectId  Input object id of object to check for intersection with the ray.
   * @param raycaster Input raycaster to check intersection
   */
  isIntersectWith(objectId: string, raycaster: THREE.Raycaster) {
    const intersects: THREE.Intersection[] = []
    let hit = false
    this.forEachEntitySlot(objectId, item => {
      const batchedObject = this.getOriginBatch(item.batchedObjectId)
      if (batchedObject) {
        batchedObject.intersectWith(item.batchId, raycaster, intersects)
        if (intersects.length > 0) {
          hit = true
          return true
        }
      }
      return false
    })
    if (hit) {
      return true
    }
    const unbatchedObjects = this._unbatchedEntities.get(objectId)
    if (unbatchedObjects) {
      for (let i = 0; i < unbatchedObjects.length; i++) {
        if (
          this.isUnbatchedDrawableIntersecting(unbatchedObjects[i], raycaster)
        ) {
          return true
        }
      }
    }
    return false
  }

  /**
   * Adds hover highlight for one entity id.
   *
   * @param objectId - Database object id to hover.
   */
  hover(objectId: string) {
    this.setEntityHighlight([objectId], 'hover', true)
  }

  /**
   * Removes hover highlight for one entity id.
   *
   * @param objectId - Database object id to unhover.
   */
  unhover(objectId: string) {
    this.setEntityHighlight([objectId], 'hover', false)
  }

  /**
   * Adds selection highlight for one entity id.
   *
   * @param objectId - Database object id to select.
   */
  select(objectId: string) {
    this.setEntityHighlight([objectId], 'select', true)
  }

  /**
   * Removes selection highlight for one entity id.
   *
   * @param objectId - Database object id to unselect.
   */
  unselect(objectId: string) {
    this.setEntityHighlight([objectId], 'select', false)
  }

  /**
   * Adds hover highlight for many entity ids with one mask flush pass.
   *
   * @param objectIds - Database object ids to hover.
   */
  hoverMany(objectIds: string[]) {
    this.setEntityHighlight(objectIds, 'hover', true)
  }

  /**
   * Removes hover highlight for many entity ids with one mask flush pass.
   *
   * @param objectIds - Database object ids to unhover.
   */
  unhoverMany(objectIds: string[]) {
    this.setEntityHighlight(objectIds, 'hover', false)
  }

  /**
   * Adds selection highlight for many entity ids with one mask flush pass.
   *
   * @param objectIds - Database object ids to select.
   */
  selectMany(objectIds: string[]) {
    this.setEntityHighlight(objectIds, 'select', true)
  }

  /**
   * Removes selection highlight for many entity ids with one mask flush pass.
   *
   * @param objectIds - Database object ids to unselect.
   */
  unselectMany(objectIds: string[]) {
    this.setEntityHighlight(objectIds, 'select', false)
  }

  /**
   * Enables or updates compare-display coloring for this group.
   *
   * When enabled, all entities render in `baseColor` unless they have a
   * role override (deleted / added / modified). Selection and hover still win.
   *
   * @param options.enabled - Whether compare coloring is active.
   * @param options.baseColor - Color for unchanged entities.
   * @param options.colors - Optional role color overrides.
   * @param options.overrides - Full per-entity role set; replaces any previous
   *   roles. Omit to keep the current set (color-only updates).
   */
  setCompareDisplay(options: {
    /** Whether compare coloring is active. */
    enabled: boolean
    /** Color for unchanged entities. */
    baseColor?: number
    /** Role colors applied after the unchanged base color. */
    colors?: {
      /** Added-entity color. */
      added?: number
      /** Deleted-entity color. */
      deleted?: number
      /** Modified-entity color. */
      modified?: number
    }
    /** Full per-entity role set; replaces any previous roles. */
    overrides?: Iterable<{
      /** Entity object id. */
      objectId: string
      /** Compare role, or `null` to skip (same as omitting the id). */
      role: AcTrBatchCompareRole | null
    }>
  }) {
    this._compareEnabled = options.enabled
    if (options.baseColor != null) {
      this._compareBaseColor = options.baseColor
    }
    if (options.colors?.deleted != null) {
      this._compareDeletedColor = options.colors.deleted
    }
    if (options.colors?.added != null) {
      this._compareAddedColor = options.colors.added
    }
    if (options.colors?.modified != null) {
      this._compareModifiedColor = options.colors.modified
    }

    // A new override list replaces the previous one. Merging would leave
    // deleted roles on a pane that should only show added/modified hits
    // (DWG handles collide across files).
    if (options.overrides) {
      this._compareRoles.clear()
      for (const entry of options.overrides) {
        if (entry.role != null) {
          this._compareRoles.set(String(entry.objectId), entry.role)
        }
      }
    }

    if (!options.enabled) {
      this._compareRoles.clear()
    }

    this.applyCompareDisplayToBatches()
    this.refreshCompareOverlay()
    this.refreshAllUnbatchedCompareMaterials()
  }

  /** Clears all compare role overrides and disables compare display. */
  clearCompareDisplay() {
    this.setCompareDisplay({ enabled: false, overrides: [] })
  }

  /**
   * Applies or clears the compare role for one entity id.
   *
   * @param objectId - Entity object id.
   * @param role - Compare role, or `null` to clear.
   */
  setEntityCompareRole(objectId: string, role: AcTrBatchCompareRole | null) {
    const id = String(objectId)
    if (role == null) {
      this._compareRoles.delete(id)
    } else {
      this._compareRoles.set(id, role)
    }
    this.applyCompareRoleToEntity(id, role)
    this.refreshUnbatchedCompareMaterial(id)
    this.syncCompareOverlayForEntity(id)
  }

  /** Pushes compare colors and role masks onto every origin batch in this group. */
  private applyCompareDisplayToBatches() {
    const colorOptions = {
      enabled: this._compareEnabled,
      baseColor: this._compareBaseColor,
      deletedColor: this._compareDeletedColor,
      addedColor: this._compareAddedColor,
      modifiedColor: this._compareModifiedColor
    }

    for (const map of this.groups) {
      map.forEach(batches => {
        batches.forEach(batch => {
          batch.setCompareDisplayColors(colorOptions)
          batch.applyPackedCompareRoles(this._compareRoles)
        })
      })
    }

    // Shared INSERT instances live outside packed origin maps and have no
    // slot uniforms; they still need the reading-mode / compare base tint.
    this._sharedGeometryBatches.forEach(batches => {
      batches.forEach(batch => batch.setCompareDisplayColors(colorOptions))
    })
  }

  /**
   * Writes `role` into every packed slot owned by `objectId`.
   *
   * @param objectId - Entity object id.
   * @param role - Compare role, or `null` to clear.
   */
  private applyCompareRoleToEntity(
    objectId: string,
    role: AcTrBatchCompareRole | null
  ) {
    const dirtyBatches = new Set<AcTrResolvedBatch>()
    this.forEachEntitySlot(objectId, item => {
      const batchedObject = this.getOriginBatch(item.batchedObjectId)
      if (batchedObject?.setCompareRoleAt(item.batchId, role)) {
        dirtyBatches.add(batchedObject)
      }
    })
    dirtyBatches.forEach(batch => batch.flushHighlightMask())
  }

  /** Reapplies compare tints to every unbatched drawable. */
  private refreshAllUnbatchedCompareMaterials() {
    this._unbatchedEntities.forEach((_objects, objectId) => {
      this.refreshUnbatchedCompareMaterial(objectId)
    })
  }

  /**
   * Reapplies compare tint (or restores highlight) for one unbatched entity.
   *
   * @param objectId - Entity object id.
   */
  private refreshUnbatchedCompareMaterial(objectId: string) {
    const unbatchedObjects = this._unbatchedEntities.get(objectId)
    if (!unbatchedObjects) {
      return
    }
    // Selection/hover still take precedence
    if (
      this._unbatchedSelectedIds.has(objectId) ||
      this._unbatchedHoveredIds.has(objectId)
    ) {
      this.refreshUnbatchedHighlight(unbatchedObjects[0]!, objectId)
      // refreshUnbatchedHighlight only handles one root; apply to all
      for (const object of unbatchedObjects) {
        this.refreshUnbatchedHighlight(object, objectId)
      }
      return
    }

    for (const object of unbatchedObjects) {
      if (!this._compareEnabled) {
        this.unhighlightUnbatchedObject(object)
        continue
      }
      const role = this._compareRoles.get(objectId)
      const color = this.resolveCompareColor(role)
      this.applyUnbatchedCompareMaterial(object, color)
    }
  }

  /**
   * Resolves the compare color for `role`, falling back to the unchanged base.
   *
   * @param role - Compare role, or `undefined` for unchanged.
   */
  private resolveCompareColor(role: AcTrBatchCompareRole | undefined): number {
    if (role === 'deleted') return this._compareDeletedColor
    if (role === 'added') return this._compareAddedColor
    if (role === 'modified') return this._compareModifiedColor
    return this._compareBaseColor
  }

  /**
   * Tints an unbatched drawable (and its children) with a shared compare material.
   *
   * Textured IMAGE / OLE leaves are left alone: MeshBasicMaterial multiplies
   * texel by `material.color`, so a reading-mode / compare base of black would
   * wipe the picture to a solid fill.
   *
   * @param object - Root drawable.
   * @param colorHex - 24-bit RGB color.
   */
  private applyUnbatchedCompareMaterial(
    object: THREE.Object3D,
    colorHex: number
  ) {
    if ('material' in object) {
      const material = object.material as THREE.Material | THREE.Material[]
      if (this.materialHasTextureMap(material)) {
        return
      }
      const objectData = getObjectUserData(object)
      if (objectData.originalMaterial == null) {
        objectData.originalMaterial = material
      }
      const source = objectData.originalMaterial ?? material
      object.material = this.getSharedCompareMaterial(source, colorHex)
      return
    }
    for (const child of object.children) {
      this.applyUnbatchedCompareMaterial(child, colorHex)
    }
  }

  /**
   * Returns a cached clone of `material` tinted to `colorHex`.
   *
   * @param material - Source material or material array.
   * @param colorHex - 24-bit RGB color used as the cache key.
   */
  private getSharedCompareMaterial(
    material: THREE.Material | THREE.Material[],
    colorHex: number
  ): THREE.Material | THREE.Material[] {
    if (Array.isArray(material)) {
      return material.map(
        entry =>
          this.getSharedCompareMaterial(entry, colorHex) as THREE.Material
      )
    }

    const kind = `compare-${colorHex}`
    let cache = AcTrBatchedGroup.sharedHighlightMaterialsBySource.get(material)
    if (!cache) {
      cache = new Map()
      AcTrBatchedGroup.sharedHighlightMaterialsBySource.set(material, cache)
      material.addEventListener(
        'dispose',
        AcTrBatchedGroup.onSourceMaterialDisposed
      )
    }

    const cached = cache.get(kind)
    if (cached) {
      return cached
    }

    const compareMaterial = AcTrMaterialUtil.cloneMaterial(material)
    if (!Array.isArray(compareMaterial)) {
      AcTrMaterialUtil.setMaterialColor(
        compareMaterial,
        new THREE.Color(colorHex)
      )
      cache.set(kind, compareMaterial)
      return compareMaterial
    }
    return compareMaterial
  }

  /**
   * Applies or clears batched/unbatched highlight state for entity ids.
   *
   * @param objectIds - Database object ids whose highlight state should change.
   * @param kind - Whether to update selection or hover state.
   * @param enabled - `true` to highlight the entities, `false` to clear them.
   */
  private setEntityHighlight(
    objectIds: string[],
    kind: AcTrBatchHighlightKind,
    enabled: boolean
  ) {
    if (objectIds.length === 0) {
      return
    }

    const dirtyBatches = new Set<AcTrResolvedBatch>()
    for (const objectId of objectIds) {
      this.forEachEntitySlot(objectId, item => {
        const batchedObject = this.getOriginBatch(item.batchedObjectId)
        if (
          batchedObject &&
          batchedObject.setHighlightAt(item.batchId, kind, enabled)
        ) {
          dirtyBatches.add(batchedObject)
        }
      })

      const unbatchedObjects = this._unbatchedEntities.get(objectId)
      if (unbatchedObjects) {
        if (kind === 'select') {
          if (enabled) {
            this._unbatchedSelectedIds.add(objectId)
          } else {
            this._unbatchedSelectedIds.delete(objectId)
          }
        } else if (enabled) {
          this._unbatchedHoveredIds.add(objectId)
        } else {
          this._unbatchedHoveredIds.delete(objectId)
        }

        for (const object of unbatchedObjects) {
          this.refreshUnbatchedHighlight(object, objectId)
        }
        // Restore compare tint when highlight is cleared
        if (!enabled) {
          this.refreshUnbatchedCompareMaterial(objectId)
        }
      }
    }

    dirtyBatches.forEach(batch => batch.flushHighlightMask())
  }

  /**
   * Applies the effective unbatched highlight material for one entity id.
   *
   * Selection takes precedence over hover, matching batched slot-mask behavior.
   *
   * @param object - Root of an unbatched drawable subtree.
   * @param objectId - Database object id owning the drawable subtree.
   */
  private refreshUnbatchedHighlight(object: THREE.Object3D, objectId: string) {
    if (this._unbatchedSelectedIds.has(objectId)) {
      this.applyUnbatchedHighlightMaterial(object, 'select')
      return
    }
    if (this._unbatchedHoveredIds.has(objectId)) {
      this.applyUnbatchedHighlightMaterial(object, 'hover')
      return
    }
    this.unhighlightUnbatchedObject(object)
  }

  /**
   * Recursively swaps unbatched drawables to shared highlight materials.
   *
   * @param object - Root of an unbatched drawable subtree.
   * @param kind - Whether to apply selection or hover tinting.
   */
  private applyUnbatchedHighlightMaterial(
    object: THREE.Object3D,
    kind: AcTrBatchHighlightKind
  ) {
    if ('material' in object) {
      const material = object.material as THREE.Material | THREE.Material[]
      const objectData = getObjectUserData(object)
      if (objectData.originalMaterial == null) {
        objectData.originalMaterial = material
      }
      object.material = this.getSharedHighlightMaterial(material, kind)
      return
    }

    for (const child of object.children) {
      this.applyUnbatchedHighlightMaterial(child, kind)
    }
  }

  /**
   * Restores original materials on one unbatched drawable subtree.
   *
   * @param object - Root of an unbatched drawable subtree.
   */
  private unhighlightUnbatchedObject(object: THREE.Object3D) {
    if ('material' in object) {
      const objectData = getObjectUserData(object)
      if (objectData.originalMaterial != null) {
        object.material = objectData.originalMaterial
        delete objectData.originalMaterial
      }
      return
    }

    for (const child of object.children) {
      this.unhighlightUnbatchedObject(child)
    }
  }

  /**
   * Returns one cached highlight material per source material and highlight kind.
   *
   * @param material - Source material or material array from an unbatched drawable.
   * @param kind - Whether to tint for selection or hover.
   * @returns Highlight material clone suitable for in-place tinting.
   */
  private getSharedHighlightMaterial(
    material: THREE.Material | THREE.Material[],
    kind: AcTrBatchHighlightKind
  ): THREE.Material | THREE.Material[] {
    if (Array.isArray(material)) {
      return material.map(
        entry => this.getSharedHighlightMaterial(entry, kind) as THREE.Material
      )
    }

    let cache = AcTrBatchedGroup.sharedHighlightMaterialsBySource.get(material)
    if (!cache) {
      cache = new Map()
      AcTrBatchedGroup.sharedHighlightMaterialsBySource.set(material, cache)
      material.addEventListener(
        'dispose',
        AcTrBatchedGroup.onSourceMaterialDisposed
      )
    }

    const cached = cache.get(kind)
    if (cached) {
      // Re-tint select clones when SELECTIONEFFECTCOLOR changes without
      // clearing the WeakMap (entries cannot be enumerated).
      if (kind === 'select') {
        AcTrMaterialUtil.setMaterialColor(cached, HIGHLIGHT_SELECT_COLOR)
      }
      return cached
    }

    const highlightMaterial = AcTrMaterialUtil.cloneMaterial(material)
    if (!Array.isArray(highlightMaterial)) {
      AcTrMaterialUtil.setMaterialColor(
        highlightMaterial,
        kind === 'hover' ? HIGHLIGHT_HOVER_COLOR : HIGHLIGHT_SELECT_COLOR
      )
      cache.set(kind, highlightMaterial)
      return highlightMaterial
    }

    return highlightMaterial
  }

  /**
   * Disposes cached highlight clones when a source unbatched material is disposed.
   *
   * @param source - Source material whose highlight clones should be released.
   */
  private static releaseSharedHighlightMaterials(source: THREE.Material) {
    const cache = AcTrBatchedGroup.sharedHighlightMaterialsBySource.get(source)
    if (!cache) {
      return
    }
    cache.forEach(highlightMaterial => highlightMaterial.dispose())
    AcTrBatchedGroup.sharedHighlightMaterialsBySource.delete(source)
  }

  /**
   * Builds a standalone preview subset for the specified entity ids.
   *
   * Extracts batched slots via {@link AcTrBatchedLine.getObjectAt} and clones
   * unbatched drawables without re-running entity conversion.
   *
   * @param entityIds - Database object ids to include in the preview subset.
   * @param options - Optional preview style and slot limits.
   * @returns A group containing preview drawables, or `null` when nothing matched.
   */
  createPreviewSubset(
    entityIds: string[],
    options?: AcTrPreviewSubsetOptions
  ): THREE.Group | null {
    if (entityIds.length === 0) {
      return null
    }

    const maxSlots = options?.maxSlots ?? 10000
    const missingEntity = options?.missingEntity ?? 'fail'
    const container = new THREE.Group()
    container.name = 'PreviewSubset'
    container.userData.previewSubsetGroup = true

    let slotCount = 0
    for (const objectId of entityIds) {
      if (slotCount >= maxSlots) {
        disposePreviewSubset(container)
        return null
      }
      const added = this.appendEntityOverlayDrawables(objectId, container, {
        maxSlots: maxSlots - slotCount,
        mode: 'preview',
        previewStyle: options?.style ?? 'normal'
      })
      if (added === 0) {
        if (missingEntity === 'skip') {
          continue
        }
        disposePreviewSubset(container)
        return null
      }
      slotCount += added
    }

    return slotCount > 0 ? container : null
  }

  /**
   * Returns all batch maps managed by this group.
   */
  protected get groups(): AcTrOriginBatchMap<AcTrOriginBatch>[] {
    return [
      this._lineBatches,
      this._lineWithIndexBatches,
      this._line2Batches,
      this._meshBatches,
      this._meshWithIndexBatches,
      this._pointBatches,
      this._pointSymbolBatches
    ]
  }

  /**
   * Removes batched slot-mask or unbatched material highlight for one entity id.
   *
   * @param objectId - Database object id whose highlight should be cleared.
   * @param containerGroup - Legacy overlay group that maps to select or hover state.
   */
  protected unhighlight(objectId: string, containerGroup: THREE.Group) {
    if (containerGroup === this._selectedObjects) {
      this.unselect(objectId)
      return
    }
    if (containerGroup === this._hoverObjects) {
      this.unhover(objectId)
    }
  }

  /**
   * Appends batched or unbatched drawables for one entity into an overlay group.
   *
   * @param objectId - Database object id whose drawables should be extracted
   * @param containerGroup - Overlay group receiving cloned or extracted drawables
   * @param options - Slot limit, overlay mode, and optional preview style
   * @returns Number of drawables appended
   */
  private appendEntityOverlayDrawables(
    objectId: string,
    containerGroup: THREE.Group,
    options: {
      maxSlots: number
      mode: 'highlight' | 'preview' | 'compare'
      previewStyle?: 'normal' | 'dashed'
      compareColor?: number
    }
  ): number {
    let added = 0
    const applyOverlayStyle = (object: THREE.Object3D) => {
      if (options.mode === 'highlight') {
        this.applyHighlightMaterial(object)
        return
      }
      if (options.mode === 'compare') {
        this.applyCompareOverlayMaterial(
          object,
          options.compareColor ?? 0x22c55e
        )
        return
      }
      this.applyPreviewMaterial(object, options.previewStyle ?? 'normal')
    }
    if (added < options.maxSlots) {
      this.forEachEntitySlot(objectId, item => {
        if (added >= options.maxSlots) {
          return true
        }
        const batchedObject = this.getOriginBatch(item.batchedObjectId)
        if (!batchedObject || !this.hasBatchObjectAt(batchedObject)) {
          return false
        }

        const object = batchedObject.getObjectAt(item.batchId)
        this.copyHighlightMetadata(batchedObject, object)
        applyOverlayStyle(object)

        const overlayUserData = getHighlightUserData(object)
        overlayUserData.objectId = objectId
        overlayUserData.batchedObjectId = item.batchedObjectId
        overlayUserData.disposeGeometryOnRemove =
          batchedObject instanceof AcTrBatchedLine2 ||
          batchedObject instanceof AcTrSharedGeometryBatch
        overlayUserData.previewDrawable = options.mode === 'preview'
        object.renderOrder = containerGroup.renderOrder
        containerGroup.add(object)
        added++
        return false
      })
    }

    const unbatchedObjects = this._unbatchedEntities.get(objectId)
    if (unbatchedObjects && added < options.maxSlots) {
      const limit = Math.min(unbatchedObjects.length, options.maxSlots - added)
      for (let index = 0; index < limit; index++) {
        const obj = unbatchedObjects[index]
        const overlayObj = obj.clone()
        this.copyHighlightMetadata(obj, overlayObj)
        applyOverlayStyle(overlayObj)

        const overlayUserData = getHighlightUserData(overlayObj)
        overlayUserData.objectId = objectId
        overlayUserData.previewDrawable = options.mode === 'preview'
        overlayObj.renderOrder = containerGroup.renderOrder
        containerGroup.add(overlayObj)
        added++
      }
    }

    return added
  }

  /**
   * Returns true when a batch container exposes per-slot object extraction.
   *
   * @param batchedObject - Batch container candidate for drawable extraction
   */
  private hasBatchObjectAt(
    batchedObject: AcTrOriginBatch | AcTrSharedGeometryBatch
  ): batchedObject is (AcTrOriginBatch | AcTrSharedGeometryBatch) & {
    getObjectAt(batchId: number): THREE.Object3D
  } {
    return typeof batchedObject.getObjectAt === 'function'
  }

  /**
   * Clones materials for preview drawables without applying highlight tint.
   *
   * @param object - Drawable node or subtree root to receive cloned materials
   * @param _style - Reserved preview line style; dashed rendering is best-effort
   */
  private applyPreviewMaterial(
    object: THREE.Object3D,
    _style: 'normal' | 'dashed'
  ) {
    if (this.hasMaterial(object)) {
      object.material = AcTrMaterialUtil.cloneMaterial(object.material)
    }

    object.children.forEach(child => this.applyPreviewMaterial(child, _style))
  }

  /**
   * Recursively clones and recolors materials on a highlight object subtree.
   */
  private applyHighlightMaterial(object: THREE.Object3D) {
    if (this.hasMaterial(object)) {
      const clonedMaterial = AcTrMaterialUtil.cloneMaterial(object.material)
      AcTrMaterialUtil.setMaterialColor(clonedMaterial)
      object.material = clonedMaterial
    }

    object.children.forEach(child => this.applyHighlightMaterial(child))
  }

  /**
   * Assigns a fresh, unpatched material in the compare role color.
   *
   * Cloning the batch material would keep the highlight shader, which tints
   * everything to the unchanged base color when the packed slot mask misses.
   */
  private applyCompareOverlayMaterial(object: THREE.Object3D, color: number) {
    const replace = (node: THREE.Object3D) => {
      if (node instanceof LineSegments2) {
        const src = node.material as LineMaterial
        const material = new LineMaterial({
          color,
          linewidth: src.linewidth,
          worldUnits: src.worldUnits,
          dashed: false
        })
        material.resolution.copy(src.resolution)
        material.depthTest = true
        material.polygonOffset = true
        material.polygonOffsetFactor = -2
        material.polygonOffsetUnits = -2
        node.material = material
      } else if (
        node instanceof THREE.LineSegments ||
        node instanceof THREE.Line
      ) {
        node.material = new THREE.LineBasicMaterial({
          color,
          depthTest: true,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2
        })
      } else if (node instanceof THREE.Mesh) {
        node.material = new THREE.MeshBasicMaterial({
          color,
          side: THREE.DoubleSide,
          depthTest: true,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2
        })
      } else if (node instanceof THREE.Points) {
        const src = node.material as THREE.PointsMaterial
        node.material = new THREE.PointsMaterial({
          color,
          size: src.size,
          sizeAttenuation: src.sizeAttenuation,
          depthTest: true
        })
      }

      node.children.forEach(child => replace(child))
    }
    replace(object)
  }

  /**
   * Rebinds compare-overlay wrappers onto the live packed attribute arrays.
   *
   * {@link AcTrBatchedLine.getObjectAt} shares `attributes`/`index` with the
   * batch, not the `BufferGeometry` object. `setGeometrySize` disposes those
   * arrays and allocates new ones; overlay meshes would otherwise keep the
   * disposed buffers. Line2 overlays own cloned sub-geometry and are skipped.
   */
  private rebindCompareOverlaySharedBuffers() {
    if (this._compareOverlay.children.length === 0) {
      return
    }
    for (const child of this._compareOverlay.children) {
      const data = getHighlightUserData(child)
      if (data.batchedObjectId == null || data.disposeGeometryOnRemove) {
        continue
      }
      const batch = this.getOriginBatch(data.batchedObjectId)
      const childGeometry = this.getDrawableGeometry(child)
      if (
        batch == null ||
        childGeometry == null ||
        batch instanceof AcTrSharedGeometryBatch
      ) {
        continue
      }
      if (childGeometry.attributes !== batch.geometry.attributes) {
        childGeometry.index = batch.geometry.index
        childGeometry.attributes = batch.geometry.attributes
      }
    }
  }

  /**
   * Rebuilds the compare overlay for every current role override.
   */
  private refreshCompareOverlay() {
    this.clearHighlightGroup(this._compareOverlay)
    if (!this._compareEnabled) {
      return
    }
    this._compareRoles.forEach((role, objectId) => {
      this.appendEntityOverlayDrawables(objectId, this._compareOverlay, {
        maxSlots: 10000,
        mode: 'compare',
        compareColor: this.resolveCompareColor(role)
      })
    })
  }

  /**
   * Updates the compare overlay for one entity after a late batch append.
   */
  private syncCompareOverlayForEntity(objectId: string) {
    this.removeCompareOverlayForEntity(objectId)
    if (!this._compareEnabled) {
      return
    }
    const role = this._compareRoles.get(objectId)
    if (role == null) {
      return
    }
    this.appendEntityOverlayDrawables(objectId, this._compareOverlay, {
      maxSlots: 10000,
      mode: 'compare',
      compareColor: this.resolveCompareColor(role)
    })
  }

  /**
   * Removes compare-overlay drawables owned by `objectId`.
   */
  private removeCompareOverlayForEntity(objectId: string) {
    const stale = this._compareOverlay.children.filter(
      child => getHighlightUserData(child).objectId === objectId
    )
    stale.forEach(child => this.disposeHighlightObject(child))
    stale.forEach(child => child.removeFromParent())
  }

  /**
   * Resolves a packed batch container by its Three.js object id.
   */
  private getOriginBatch(batchedObjectId: number) {
    return (
      this._originBatchById.get(batchedObjectId) ??
      this._sharedBatchById.get(batchedObjectId)
    )
  }

  /**
   * Copies highlight-related user-data flags from source to target object.
   */
  private copyHighlightMetadata(
    source: THREE.Object3D,
    target: THREE.Object3D
  ) {
    copyHighlightObjectFlags(source, target)
  }

  /**
   * Applies entity-level visibility to one batched geometry slot.
   *
   * Batched geometry defaults to visible; DXF group code 60 and AcDbEntity
   * visibility must be reflected per slot so invisible entities are not drawn.
   */
  private applyBatchSlotVisibility(
    item: AcTrEntityInBatchedObject,
    visible: boolean
  ) {
    const batchedObject = this.getOriginBatch(item.batchedObjectId)
    batchedObject?.setVisibleAt(item.batchId, visible)
  }

  /**
   * Returns visibility state for one batched geometry slot.
   */
  private getBatchItemVisible(item: AcTrEntityInBatchedObject): boolean {
    const batchedObject = this.getOriginBatch(item.batchedObjectId)
    return batchedObject?.getVisibleAt(item.batchId) ?? false
  }

  /**
   * Places a block-template leaf into a shared-geometry batch.
   *
   * Returns null when the leaf is not a shared template, when a mirrored mesh
   * must be baked so face winding can flip, or when a dashed linetype is
   * scaled and must be baked so dash length stays in world units.
   *
   * @param object - Drawable leaf produced by an INSERT clone.
   * @param objectId - Database id of the owning INSERT.
   * @param bboxIntersectionCheck - Ray-test against bounds instead of segments.
   * @returns The new slot, or null to fall through to vertex packing.
   */
  private tryAddSharedDrawable(
    object: THREE.Object3D,
    objectId: string,
    bboxIntersectionCheck: boolean
  ): AcTrEntityInBatchedObject | null {
    const drawableUserData = getSceneDrawableUserData(object)
    if (drawableUserData.sharesTemplateGeometry !== true) return null
    if (!this.hasGeometry(object) || !this.hasMaterial(object)) return null
    const material = object.material
    if (Array.isArray(material)) return null
    const kind = this.sharedGeometryKind(object)
    if (!kind) return null
    const geometry = object.geometry
    if (!geometry.getAttribute('position')?.count) return null

    object.updateWorldMatrix(true, false)
    if (this.mustBakeSharedDrawable(object, kind, geometry)) return null

    const matrixWorld = object.matrixWorld.clone()
    matrixWorld.elements[14] += drawOrderZ(material)
    const translation = new THREE.Vector3().setFromMatrixPosition(matrixWorld)
    const batch = this.resolveSharedGeometryBatch(
      geometry,
      material,
      kind,
      translation
    )
    const batchId = batch.addInstance(
      matrixWorld,
      objectId,
      bboxIntersectionCheck
    )
    return { batchedObjectId: batch.id, batchId }
  }

  /**
   * Leaves that cannot share one GPU instance buffer.
   *
   * Mirrored meshes reverse triangle winding. Instancing keeps {@link THREE.FrontSide}
   * and the fill disappears; the vertex-batch path swaps in the back-side material.
   * Dash lengths live in geometry space, so a scaled INSERT must be baked or the
   * pattern stretches with the block.
   *
   * @param object - Drawable whose world matrix is current.
   * @param kind - Primitive family selected for this leaf.
   * @param geometry - Template geometry, possibly carrying dash distances.
   * @returns `true` when the caller should fall through to vertex packing.
   */
  private mustBakeSharedDrawable(
    object: THREE.Object3D,
    kind: AcTrSharedGeometryKind,
    geometry: THREE.BufferGeometry
  ) {
    const material = (object as THREE.Mesh).material
    if (Array.isArray(material)) return true
    if (kind === 'mesh' && object.matrixWorld.determinant() < 0) return true
    const dashed =
      kind === 'line2'
        ? (material as LineMaterial).dashed === true
        : geometry.getAttribute('lineDistance') != null
    if (!dashed) return false
    const scale = uniformColumnScale(object.matrixWorld)
    return scale == null || Math.abs(scale - 1) > 1e-4
  }

  private sharedGeometryKind(
    object: THREE.Object3D
  ): AcTrSharedGeometryKind | null {
    if (isThreeLineSegments2(object)) return 'line2'
    if (isThreeLineSegments(object)) return 'line'
    if (isThreeMesh(object)) return 'mesh'
    if (isThreePoints(object)) return 'points'
    return null
  }

  private resolveSharedGeometryBatch(
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    kind: AcTrSharedGeometryKind,
    worldOffset: THREE.Vector3
  ) {
    const key = `${kind}:${geometry.uuid}:${material.id}`
    let list = this._sharedGeometryBatches.get(key)
    if (!list) {
      list = []
      this._sharedGeometryBatches.set(key, list)
    }
    let best: AcTrSharedGeometryBatch | undefined
    let bestDistance = Infinity
    for (const batch of list) {
      if (!canMergeIntoBatchOrigin(batch.origin, worldOffset)) continue
      const distance = batchOriginOffsetDistance(batch.origin, worldOffset)
      if (distance < bestDistance) {
        bestDistance = distance
        best = batch
      }
    }
    if (best) return best

    let owned = this._ownedSharedGeometries.get(geometry.uuid)
    if (!owned) {
      owned = geometry.clone()
      this._ownedSharedGeometries.set(geometry.uuid, owned)
    }
    const batch = new AcTrSharedGeometryBatch(
      owned,
      material,
      worldOffset,
      kind,
      geometry.uuid
    )
    if (this._compareEnabled) {
      batch.setCompareDisplayColors({
        enabled: true,
        baseColor: this._compareBaseColor,
        deletedColor: this._compareDeletedColor,
        addedColor: this._compareAddedColor,
        modifiedColor: this._compareModifiedColor
      })
    }
    list.push(batch)
    this._sharedBatchById.set(batch.id, batch)
    this.add(batch)
    return batch
  }

  /**
   * Points a shared-geometry batch at a replacement layer material.
   *
   * @param oldId - Material id currently referenced by shared batches.
   * @param material - Replacement material from the style cache.
   */
  private rebindSharedGeometryMaterial(
    oldId: number,
    material: THREE.Material
  ) {
    const moved: AcTrSharedGeometryBatch[] = []
    for (const [key, batches] of this._sharedGeometryBatches) {
      const kept: AcTrSharedGeometryBatch[] = []
      for (const batch of batches) {
        if (batch.materialId !== oldId) {
          kept.push(batch)
          continue
        }
        batch.material = material
        moved.push(batch)
      }
      if (kept.length === 0) this._sharedGeometryBatches.delete(key)
      else if (kept.length !== batches.length) {
        this._sharedGeometryBatches.set(key, kept)
      }
    }
    for (const batch of moved) {
      const key = `${batch.kind}:${batch.sourceUuid}:${material.id}`
      const list = this._sharedGeometryBatches.get(key)
      if (list) list.push(batch)
      else this._sharedGeometryBatches.set(key, [batch])
    }
  }

  /**
   * Adds one `THREE.LineSegments` object into matching line batch.
   */
  private addLine(
    object: THREE.LineSegments,
    userData: AcTrBatchGeometryUserData
  ): AcTrEntityInBatchedObject | null {
    const material = object.material as THREE.Material
    const batches = this.getMatchedLineBatches(object)
    const worldOffset = new THREE.Vector3().setFromMatrixPosition(
      object.matrixWorld
    )
    applyDrawOrderZ(worldOffset, material)
    const batchedLine = this.resolveOriginBatch(
      batches,
      material.id,
      worldOffset,
      () =>
        new AcTrBatchedLine(
          AcTrBatchedGroup.INITIAL_LINE_VERTEX_CAPACITY,
          AcTrBatchedGroup.INITIAL_LINE_INDEX_CAPACITY,
          this.createOwnedBatchMaterial(material)
        )
    )

    // Bake rotation/scale into geometry, but keep world translation as offset.
    // This preserves block reference transforms while avoiding large Float32 coords.
    _matrixNoTranslation.copy(object.matrixWorld).setPosition(0, 0, 0)
    const geometry = AcTrBufferGeometryUtil.transformForAppend(
      object.geometry,
      _matrixNoTranslation,
      2
    )
    if (!geometry) {
      return null
    }
    if (geometry.hasAttribute('lineDistance')) {
      AcTrBufferGeometryUtil.recomputeLineDistanceForLineSegments(geometry)
    }
    const geometryId = batchedLine.addGeometry(geometry, -1, -1, worldOffset)
    batchedLine.setGeometryInfo(geometryId, userData)
    geometry.dispose()

    return {
      batchedObjectId: batchedLine.id,
      batchId: geometryId
    }
  }

  /**
   * Adds one `LineSegments2` object into wide-line batch.
   */
  private addLine2(
    object: LineSegments2,
    userData: AcTrBatchGeometryUserData
  ): AcTrEntityInBatchedObject | null {
    const material = object.material as THREE.Material
    const worldOffset = new THREE.Vector3().setFromMatrixPosition(
      object.matrixWorld
    )
    applyDrawOrderZ(worldOffset, material)
    const batchedLine = this.resolveOriginBatch(
      this._line2Batches,
      material.id,
      worldOffset,
      () =>
        new AcTrBatchedLine2(
          AcTrBatchedGroup.INITIAL_LINE_VERTEX_CAPACITY,
          this.createOwnedBatchMaterial(material)
        )
    )

    const matrixNoTranslation = object.matrixWorld.clone()
    matrixNoTranslation.setPosition(0, 0, 0)
    const geometry = this.cloneLineSegments2Geometry(
      object,
      matrixNoTranslation
    )
    if (!geometry) {
      return null
    }
    const geometryId = batchedLine.addGeometry(geometry, -1, worldOffset)
    batchedLine.setGeometryInfo(geometryId, userData)
    geometry.dispose()

    return {
      batchedObjectId: batchedLine.id,
      batchId: geometryId
    }
  }

  /**
   * Adds one `THREE.Mesh` object into matching mesh batch.
   *
   * When the mesh's world transform has a negative determinant (mirrored
   * block reference), the triangle winding is reversed and `FrontSide`
   * culling would discard the fill.  In that case we swap to a
   * `BackSide` variant of the same material — zero fillrate overhead,
   * and the mesh lands in a separate batch keyed by the variant's id.
   *
   * Lines and points are unaffected by face culling and do not need
   * this treatment.
   *
   * **Static-transform assumption:** this check runs once when the mesh
   * enters the batch.  If a future feature mutates transforms after
   * batching (live edit, animation), this check will not re-run.
   */
  private addMesh(
    object: THREE.Mesh,
    userData: AcTrBatchGeometryUserData,
    styleManager: AcTrStyleManager
  ): AcTrEntityInBatchedObject | null {
    let material = object.material as THREE.Material

    // Detect mirrored transforms: a negative determinant means the
    // transform reversed triangle winding (odd number of negative scale
    // factors).  Swap to BackSide so the culler keeps these triangles.
    // det === 0 is a singular (collapsed) matrix — nothing renders, skip.
    if (object.matrixWorld.determinant() < 0) {
      material = styleManager.getBackSideVariant(material)
      object.material = material
    }

    const batches = this.getMatchedMeshBatches(object)
    const worldOffset = new THREE.Vector3().setFromMatrixPosition(
      object.matrixWorld
    )
    applyDrawOrderZ(worldOffset, material)
    const batchedMesh = this.resolveOriginBatch(
      batches,
      material.id,
      worldOffset,
      () => {
        const metadata = getMaterialMetadata(material)
        const drawOrder = metadata.drawOrder ?? 0
        const batch = new AcTrBatchedMesh(
          AcTrBatchedGroup.INITIAL_MESH_VERTEX_CAPACITY,
          AcTrBatchedGroup.INITIAL_MESH_INDEX_CAPACITY,
          this.createOwnedBatchMaterial(material)
        )
        // All CAD geometry lives on the same Z plane, so depth test alone
        // cannot decide which primitive wins on a shared pixel. Use the
        // material's explicit draw-order tier, derived from
        // `AcGiSubEntityTraits.drawOrder`, so hatch fills sit below
        // linework while wide polylines and text glyph meshes stay at the
        // normal linework tier.
        batch.renderOrder = drawOrder
        return batch
      }
    )
    _matrixNoTranslation.copy(object.matrixWorld).setPosition(0, 0, 0)
    const geometry = AcTrBufferGeometryUtil.transformForAppend(
      object.geometry,
      _matrixNoTranslation,
      3
    )
    if (!geometry) {
      return null
    }
    const geometryId = batchedMesh.addGeometry(geometry, -1, -1, worldOffset)
    batchedMesh.setGeometryInfo(geometryId, userData)
    geometry.dispose()

    return {
      batchedObjectId: batchedMesh.id,
      batchId: geometryId
    }
  }

  /**
   * Adds one `THREE.Points` object into matching point batch.
   */
  private addPoint(
    object: THREE.Points,
    userData: AcTrBatchGeometryUserData
  ): AcTrEntityInBatchedObject | null {
    const material = object.material as THREE.Material
    const worldOffset = new THREE.Vector3().setFromMatrixPosition(
      object.matrixWorld
    )
    applyDrawOrderZ(worldOffset, material)
    const batchedPoint = this.resolveOriginBatch(
      this._pointBatches,
      material.id,
      worldOffset,
      () => {
        const batch = new AcTrBatchedPoint(
          AcTrBatchedGroup.INITIAL_POINT_VERTEX_CAPACITY,
          this.createOwnedBatchMaterial(material)
        )
        batch.visible = object.visible
        return batch
      }
    )
    _matrixNoTranslation.copy(object.matrixWorld).setPosition(0, 0, 0)
    const geometry = AcTrBufferGeometryUtil.transformForAppend(
      object.geometry,
      _matrixNoTranslation,
      2
    )
    if (!geometry) {
      return null
    }
    const geometryId = batchedPoint.addGeometry(geometry, -1, worldOffset)
    batchedPoint.setGeometryInfo(geometryId, userData)
    geometry.dispose()

    return {
      batchedObjectId: batchedPoint.id,
      batchId: geometryId
    }
  }

  /**
   * Resolves an existing batch container for one material and world offset, or
   * creates a new container when every existing origin is too far away.
   *
   * When multiple containers are eligible, picks the one whose established
   * origin is closest to `worldOffset` so rebased vertex magnitudes stay small.
   */
  private resolveOriginBatch<T extends AcTrOriginBatch>(
    batches: AcTrOriginBatchMap<T>,
    materialId: number,
    worldOffset: THREE.Vector3,
    create: () => T
  ): T {
    let list = batches.get(materialId)
    if (list == null) {
      list = []
      batches.set(materialId, list)
    }

    let best: T | undefined
    let bestDistance = Infinity

    for (const batch of list) {
      if (!canMergeIntoBatchOrigin(batch.origin, worldOffset)) {
        continue
      }

      const origin = batch.origin
      if (origin == null) {
        return batch
      }

      const distance = batchOriginOffsetDistance(origin, worldOffset)
      if (distance < bestDistance) {
        bestDistance = distance
        best = batch
      }
    }

    if (best) {
      this.ensureBatchHighlightRenderer(best)
      return best
    }

    const batch = create()
    if (this._compareEnabled) {
      batch.setCompareDisplayColors({
        enabled: true,
        baseColor: this._compareBaseColor,
        deletedColor: this._compareDeletedColor,
        addedColor: this._compareAddedColor,
        modifiedColor: this._compareModifiedColor
      })
    }
    list.push(batch)
    this._originBatchById.set(batch.id, batch)
    this.add(batch)
    this.ensureBatchHighlightRenderer(batch)
    return batch
  }

  /**
   * Applies ACI-7 / foreground colour to every owned batch material clone.
   *
   * Style-manager cache entries are updated by {@link AcTrMaterialManager.changeForeground};
   * batch containers keep private clones so they must be repainted separately.
   *
   * @param color - Resolved foreground colour for the current canvas background.
   */
  repaintForegroundMaterials(color: number) {
    const threeColor = new THREE.Color(color)
    const paint = (material: THREE.Material) => {
      if (getMaterialMetadata(material).isForeground === true) {
        AcTrMaterialUtil.setMaterialColor(material, threeColor)
      }
    }

    for (const group of this.groups) {
      group.forEach(batches => {
        batches.forEach(batch => {
          const material = batch.material
          if (Array.isArray(material)) {
            material.forEach(paint)
          } else if (material) {
            paint(material)
          }
        })
      })
    }

    this._unbatchedObjects.traverse(object => {
      if (!('material' in object)) {
        return
      }
      const material = (
        object as THREE.Mesh | THREE.Line | THREE.LineSegments | THREE.Points
      ).material
      if (Array.isArray(material)) {
        material.forEach(paint)
      } else if (material) {
        paint(material)
      }
    })
  }

  /**
   * Applies LWDISPLAY to every owned batch material clone.
   *
   * Style-manager cache entries are updated by
   * {@link AcTrStyleManager.showLineWeight}; batch containers keep private
   * clones so they must be updated separately.
   *
   * @param show - Whether lineweights should be displayed
   */
  applyShowLineWeight(show: boolean) {
    const paint = (material: THREE.Material) => {
      applyLineWeightDisplay(material, show)
    }

    for (const group of this.groups) {
      group.forEach(batches => {
        batches.forEach(batch => {
          const material = batch.material
          if (Array.isArray(material)) {
            material.forEach(paint)
          } else if (material) {
            paint(material)
          }
        })
      })
    }

    this._unbatchedObjects.traverse(object => {
      if (!('material' in object)) {
        return
      }
      const material = (
        object as THREE.Mesh | THREE.Line | THREE.LineSegments | THREE.Points
      ).material
      if (Array.isArray(material)) {
        material.forEach(paint)
      } else if (material) {
        paint(material)
      }
    })
  }

  /**
   * Applies canvas-background colour to every owned batch material clone
   * marked as {@link getMaterialMetadata}'s `isBackgroundFill` (wipeouts).
   *
   * Style-manager cache entries are updated by
   * {@link AcTrMaterialManager.changeBackground}; batch containers keep
   * private clones so they must be repainted separately.
   *
   * @param color - Current canvas background colour.
   */
  repaintBackgroundMaterials(color: number) {
    const threeColor = new THREE.Color(color)
    const paint = (material: THREE.Material) => {
      if (getMaterialMetadata(material).isBackgroundFill === true) {
        AcTrMaterialUtil.setMaterialColor(material, threeColor)
      }
    }

    for (const group of this.groups) {
      group.forEach(batches => {
        batches.forEach(batch => {
          const material = batch.material
          if (Array.isArray(material)) {
            material.forEach(paint)
          } else if (material) {
            paint(material)
          }
        })
      })
    }

    this._unbatchedObjects.traverse(object => {
      if (!('material' in object)) {
        return
      }
      const material = (
        object as THREE.Mesh | THREE.Line | THREE.LineSegments | THREE.Points
      ).material
      if (Array.isArray(material)) {
        material.forEach(paint)
      } else if (material) {
        paint(material)
      }
    })
  }

  /**
   * Clones a style-cached material for exclusive use by one batch container.
   *
   * Batches are still grouped by the source `material.id`, but each container
   * must own a distinct `THREE.Material` instance. Highlight mask uniforms are
   * stored on the material; sharing one instance across point-symbol and line
   * batches lets a selected slot tint the same slot index in sibling batches.
   */
  private createOwnedBatchMaterial(source: THREE.Material): THREE.Material {
    const owned = AcTrMaterialUtil.cloneMaterial(source) as THREE.Material
    setMaterialMetadata(owned, { ...getMaterialMetadata(source) })
    return owned
  }

  /**
   * Ensures the batch rebinds its own highlight mask before every draw.
   *
   * Required when multiple batches share one style-cached material; otherwise
   * a selected sibling's mask stays bound and other batches' slot 0 tint.
   */
  private ensureBatchHighlightRenderer(batch: AcTrOriginBatch) {
    const state = (
      batch as AcTrOriginBatch & { _highlightState?: AcTrBatchHighlightState }
    )._highlightState
    if (state) {
      installBatchHighlightRenderer(batch, state)
    }
  }

  /**
   * Counts batch containers across all material keys in one batch map.
   */
  private countBatchContainers<T extends AcTrOriginBatch>(
    map: AcTrOriginBatchMap<T>
  ) {
    let count = 0
    map.forEach(batches => {
      count += batches.length
    })
    return count
  }

  /**
   * Estimates geometry memory size for all objects in one batch map.
   */
  private getBatchedGeometrySize<T extends AcTrOriginBatch>(
    batch: AcTrOriginBatchMap<T>
  ) {
    let memory = 0
    batch.forEach(batches => {
      batches.forEach(value => {
        memory += this.getGeometrySize(value)
      })
    })
    return memory
  }

  /**
   * Estimates mapping metadata memory size for all objects in one batch map.
   */
  private getBatchedGeometryMappingSize<T extends AcTrOriginBatch>(
    batch: AcTrOriginBatchMap<T>
  ) {
    let memory = 0
    batch.forEach(batches => {
      batches.forEach(item => {
        memory += item.mappingStats.size
      })
    })
    return memory
  }

  /**
   * Resolves matching line batch map by geometry/index mode.
   */
  private getMatchedLineBatches(object: THREE.LineSegments) {
    if (getSceneDrawableUserData(object).isPoint) {
      return this._pointSymbolBatches
    } else {
      const hasIndex = object.geometry.getIndex() !== null
      let batches = this._lineBatches
      if (hasIndex) {
        batches = this._lineWithIndexBatches
      }
      return batches
    }
  }

  /**
   * Resolves matching mesh batch map by geometry/index mode.
   */
  private getMatchedMeshBatches(object: THREE.Mesh) {
    const hasIndex = object.geometry.getIndex() !== null
    let batches = this._meshBatches
    if (hasIndex) {
      batches = this._meshWithIndexBatches
    }
    return batches
  }

  /**
   * Estimates geometry memory usage for one render object.
   */
  private getGeometrySize(object: THREE.Object3D) {
    const visitedBuffers = new Set<ArrayBufferLike>()
    let memory = 0

    // Geometry memory usage
    if (this.hasGeometry(object)) {
      const geometry = object.geometry as THREE.BufferGeometry

      Object.keys(geometry.attributes).forEach(attributeName => {
        const attribute = geometry.attributes[attributeName] as
          | THREE.BufferAttribute
          | THREE.InterleavedBufferAttribute
        const array = this.getAttributeArray(attribute)
        if (array && !visitedBuffers.has(array.buffer)) {
          memory += array.byteLength
          visitedBuffers.add(array.buffer)
        }
      })

      if (geometry.index) {
        const indexArray = geometry.index.array
        if (!visitedBuffers.has(indexArray.buffer)) {
          memory += indexArray.byteLength
          visitedBuffers.add(indexArray.buffer)
        }
      }
    }
    return memory
  }

  /**
   * Computes summary stats for objects that were not batched.
   */
  private getUnbatchedStats(): AcTrUnbatchedGroupStats {
    const stats: AcTrUnbatchedGroupStats = {
      count: 0,
      geometrySize: 0,
      byType: {
        line: 0,
        mesh: 0,
        point: 0,
        other: 0
      }
    }
    this._unbatchedObjects.children.forEach(object => {
      stats.count += 1
      stats.geometrySize += this.getGeometrySize(object)
      if (this.isLineObject(object)) {
        stats.byType.line += 1
      } else if (object instanceof THREE.Mesh) {
        stats.byType.mesh += 1
      } else if (object instanceof THREE.Points) {
        stats.byType.point += 1
      } else {
        stats.byType.other += 1
      }
    })
    return stats
  }

  /**
   * Clones an unbatched object into world space for group ownership.
   *
   * Leaf drawables keep local geometry buffers and receive the source world
   * transform on the clone root. This preserves precision for entities that
   * rebase vertices around a local origin (lines, wide lines) instead of baking
   * large world coordinates into float32 attributes.
   */
  private cloneUnbatchedObject(source: THREE.Object3D) {
    if (this.shouldCloneUnbatchedSubtree(source)) {
      return this.cloneUnbatchedSubtree(source)
    }

    const cloned = source.clone() as THREE.Object3D
    this.copyWorldMatrixOntoClone(source, cloned)
    if (this.hasMaterial(source) && this.hasMaterial(cloned)) {
      const sourceMaterial = source.material
      // Textured leaves (AcTrImage) must own cloned geometry/material/map:
      // AcTrView2d disposes the convert-time entity right after addEntity, and
      // sharing those resources leaves a blank mesh in the scene.
      const ownsTexturedMaterial = this.materialHasTextureMap(sourceMaterial)
      if (ownsTexturedMaterial) {
        cloned.material = this.cloneUnbatchedTexturedMaterial(sourceMaterial)
        if (this.hasGeometry(source) && this.hasGeometry(cloned)) {
          cloned.geometry = source.geometry.clone()
        }
      } else {
        cloned.material = sourceMaterial
      }
      const sourceDrawable = getSceneDrawableUserData(source)
      const clonedDrawable = getSceneDrawableUserData(cloned)
      clonedDrawable.styleMaterialId =
        sourceDrawable.styleMaterialId ?? this.getMaterialId(source.material)
      clonedDrawable.bboxIntersectionCheck =
        sourceDrawable.bboxIntersectionCheck
      clonedDrawable.sharesTemplateGeometry = ownsTexturedMaterial
        ? false
        : sourceDrawable.sharesTemplateGeometry
      clonedDrawable.bakedWorldMatrix = source.matrixWorld.toArray(
        new Array<number>(16)
      )
      if (sourceDrawable.textEntityTraits) {
        clonedDrawable.textEntityTraits = AcTrMTextColorUtil.cloneEntityTraits(
          sourceDrawable.textEntityTraits
        )
      }
    }
    this.finalizeUnbatchedLineClone(cloned)
    return cloned
  }

  /**
   * True when a material (or any entry in a material array) carries a color map.
   */
  private materialHasTextureMap(
    material: THREE.Material | THREE.Material[]
  ): boolean {
    if (Array.isArray(material)) {
      return material.some(item => this.materialHasTextureMap(item))
    }
    return !!(material as THREE.MeshBasicMaterial).map
  }

  /**
   * Deep-clones a textured material so convert-time {@link AcTrEntity.dispose}
   * cannot free the map still referenced by the scene's unbatched copy.
   */
  private cloneUnbatchedTexturedMaterial(
    material: THREE.Material | THREE.Material[]
  ): THREE.Material | THREE.Material[] {
    if (Array.isArray(material)) {
      return material.map(item =>
        this.cloneUnbatchedTexturedMaterial(item)
      ) as THREE.Material[]
    }
    const cloned = material.clone()
    const sourceMap = (material as THREE.MeshBasicMaterial).map
    if (sourceMap) {
      const mapClone = sourceMap.clone()
      mapClone.needsUpdate = true
      ;(cloned as THREE.MeshBasicMaterial).map = mapClone
    }
    return cloned
  }

  /**
   * Copies the entity layer onto an unbatched clone and its materials when
   * they lack layer metadata (typical for {@link AcTrImage} / OLE frames).
   */
  private stampUnbatchedDrawableLayer(
    object: THREE.Object3D,
    layerName: string | undefined
  ): void {
    if (!layerName) {
      return
    }
    const objectData = getObjectUserData(object)
    if (objectData.layerName == null || objectData.layerName === '') {
      objectData.layerName = layerName
    }
    if (!this.hasMaterial(object)) {
      return
    }
    const material = object.material
    const materials = Array.isArray(material) ? material : [material]
    for (const entry of materials) {
      if (!entry) continue
      if (getMaterialMetadata(entry).layer == null) {
        setMaterialMetadata(entry, { layer: layerName })
      }
    }
  }

  /**
   * Applies line-specific setup so unbatched wide/basic lines render reliably
   * at large world coordinates (matches batched line frustum-culling behavior).
   */
  private finalizeUnbatchedLineClone(cloned: THREE.Object3D) {
    if (!this.isLineObject(cloned)) {
      return
    }

    cloned.frustumCulled = false
    const geometry = this.getDrawableGeometry(cloned)
    if (!geometry) {
      return
    }
    AcTrBufferGeometryUtil.safeComputeBoundingBox(geometry)
    AcTrBufferGeometryUtil.safeComputeBoundingSphere(geometry)
  }

  /**
   * Resolves drawable geometry from supported line/mesh/point object types.
   */
  private getDrawableGeometry(
    object: THREE.Object3D
  ): THREE.BufferGeometry | undefined {
    if (object instanceof LineSegments2) {
      return object.geometry as THREE.BufferGeometry
    }
    if (
      object instanceof THREE.Mesh ||
      object instanceof THREE.LineSegments ||
      object instanceof THREE.Line ||
      object instanceof THREE.Points
    ) {
      return object.geometry
    }
    return undefined
  }

  /**
   * Returns true when an unbatched source is a placement root with child drawables.
   */
  private shouldCloneUnbatchedSubtree(source: THREE.Object3D) {
    if (source.children.length === 0) return false
    // AcTrLine / similar containers store a geometry handle for bounds while
    // render leaves live in children — still clone the full subtree.
    if (source instanceof AcTrEntity) return true
    return !this.hasGeometry(source)
  }

  /**
   * Clones an {@link AcTrEntity} into a plain Object3D shell.
   *
   * `AcTrGroup` / `AcTrEntity.clone()` re-enter typed constructors that expect
   * conversion-time arguments, so unbatched annotative roots must use a plain
   * THREE container while preserving world matrix + annotationScale metadata.
   */
  private cloneEntityAsPlainShell(entity: AcTrEntity) {
    const shell = new THREE.Object3D()
    this.copyWorldMatrixOntoClone(entity, shell)
    shell.userData = { ...entity.userData }
    const sourceDrawable = getSceneDrawableUserData(entity)
    const shellDrawable = getSceneDrawableUserData(shell)
    shellDrawable.noBatch = true
    shellDrawable.bboxIntersectionCheck = sourceDrawable.bboxIntersectionCheck
    shellDrawable.bakedWorldMatrix = entity.matrixWorld.toArray(
      new Array<number>(16)
    )
    if (sourceDrawable.textEntityTraits) {
      shellDrawable.textEntityTraits = AcTrMTextColorUtil.cloneEntityTraits(
        sourceDrawable.textEntityTraits
      )
    }

    for (const child of entity.children) {
      // After flatten, children are Mesh/Line leaves. Nested AcTrEntity shells
      // (rare pre-flatten) contribute their drawable children instead.
      if (child instanceof AcTrEntity) {
        for (const leaf of child.children) {
          shell.add(leaf.clone(true))
        }
      } else {
        shell.add(child.clone(true))
      }
    }

    shell.traverse(node => {
      if (!this.hasMaterial(node)) return
      const drawable = getSceneDrawableUserData(node)
      if (drawable.styleMaterialId == null) {
        drawable.styleMaterialId = this.getMaterialId(
          (node as THREE.Mesh).material as THREE.Material
        )
      }
    })
    return shell
  }

  /**
   * Clones a no-batch placement root together with its render children. MTEXT
   * keeps merged glyph geometry in local space under one insertion transform.
   */
  private cloneUnbatchedSubtree(source: THREE.Object3D) {
    // AcTr* .clone() re-enters typed constructors; use a plain Object3D shell.
    if (source instanceof AcTrEntity) {
      return this.cloneEntityAsPlainShell(source)
    }

    const cloned = source.clone(true) as THREE.Object3D
    this.copyWorldMatrixOntoClone(source, cloned)

    const sourceDrawable = getSceneDrawableUserData(source)
    const clonedDrawable = getSceneDrawableUserData(cloned)
    clonedDrawable.bboxIntersectionCheck = sourceDrawable.bboxIntersectionCheck
    clonedDrawable.bakedWorldMatrix = source.matrixWorld.toArray(
      new Array<number>(16)
    )
    if (sourceDrawable.textEntityTraits) {
      clonedDrawable.textEntityTraits = AcTrMTextColorUtil.cloneEntityTraits(
        sourceDrawable.textEntityTraits
      )
    }

    cloned.traverse(child => {
      if (!this.hasMaterial(child)) {
        return
      }
      const childDrawable = getSceneDrawableUserData(child)
      if (childDrawable.styleMaterialId == null) {
        childDrawable.styleMaterialId = this.getMaterialId(
          (child as THREE.Mesh).material as THREE.Material
        )
      }
    })

    return cloned
  }

  /**
   * Places an unbatched clone in world space using the source's exact
   * {@link THREE.Object3D.matrixWorld}.
   *
   * Avoids {@link THREE.Matrix4.decompose}: mirrored INSERT scales produce
   * negative determinants that do not round-trip through TRS, which previously
   * shoved attribute text (e.g. DOOR_FIRE_TEXT) tens of millions of units away
   * and blew up zoom-to-extents / layer-fit boxes.
   */
  private copyWorldMatrixOntoClone(
    source: THREE.Object3D,
    cloned: THREE.Object3D
  ) {
    source.updateMatrixWorld(true)
    cloned.matrixAutoUpdate = false
    cloned.matrix.copy(source.matrixWorld)
    cloned.matrixWorld.copy(source.matrixWorld)
    cloned.matrixWorldNeedsUpdate = false
  }

  /**
   * Clones `LineSegments2` geometry and bakes non-translation transforms.
   */
  private cloneLineSegments2Geometry(
    object: LineSegments2,
    transform: THREE.Matrix4
  ): LineSegmentsGeometry | null {
    const source = object.geometry as LineSegmentsGeometry
    const instanceStart = source.getAttribute('instanceStart')
    const instanceEnd = source.getAttribute('instanceEnd')
    const count = instanceStart.count
    const segmentPositions: number[] = []

    for (let i = 0; i < count; i++) {
      _v1.fromBufferAttribute(instanceStart, i).applyMatrix4(transform)
      _v2.fromBufferAttribute(instanceEnd, i).applyMatrix4(transform)
      if (
        !Number.isFinite(_v1.x) ||
        !Number.isFinite(_v1.y) ||
        !Number.isFinite(_v1.z) ||
        !Number.isFinite(_v2.x) ||
        !Number.isFinite(_v2.y) ||
        !Number.isFinite(_v2.z)
      ) {
        continue
      }
      segmentPositions.push(_v1.x, _v1.y, _v1.z, _v2.x, _v2.y, _v2.z)
    }

    if (segmentPositions.length < 6) {
      return null
    }

    const geometry = new LineSegmentsGeometry()
    geometry.setPositions(new Float32Array(segmentPositions))
    if (source.hasAttribute('instanceColorStart')) {
      geometry.setAttribute(
        'instanceColorStart',
        source.getAttribute('instanceColorStart').clone()
      )
      geometry.setAttribute(
        'instanceColorEnd',
        source.getAttribute('instanceColorEnd').clone()
      )
    }
    // Note: dash distance attributes are not cloned here. The wide-line
    // batch (AcTrBatchedLine2) owns distance maintenance and restarts the
    // dash phase at each packed entity, which also covers geometries
    // entering via appendLine2Geometry.
    AcTrBufferGeometryUtil.safeComputeBoundingBox(geometry)
    AcTrBufferGeometryUtil.safeComputeBoundingSphere(geometry)
    return geometry
  }

  /**
   * Recursively disposes one object subtree owned by this group.
   *
   * Skips {@link THREE.BufferGeometry} borrowed from an immutable block
   * template (`sharesTemplateGeometry`); unbatched INSERT clones may alias
   * those buffers via {@link THREE.Object3D.clone}.
   */
  private disposeObject(object: THREE.Object3D) {
    object.removeFromParent()
    if (
      this.hasGeometry(object) &&
      !getSceneDrawableUserData(object).sharesTemplateGeometry
    ) {
      object.geometry.dispose()
    }
    object.children.forEach(child => this.disposeObject(child))
  }

  /**
   * Disposes all highlight children of one highlight container.
   */
  private clearHighlightGroup(group: THREE.Group) {
    const objects = [...group.children]
    objects.forEach(obj => this.disposeHighlightObject(obj))
    group.clear()
  }

  /**
   * Disposes highlight object resources (cloned material and optional geometry).
   */
  private disposeHighlightObject(object: THREE.Object3D) {
    disposePreviewObjectTree(object)
  }

  /**
   * Unions world-space bounds from one unbatched drawable or its geometry leaves.
   */
  private unionUnbatchedObjectBounds(
    object: THREE.Object3D,
    target: THREE.Box3,
    scratch: THREE.Box3
  ) {
    const geometry = this.getDrawableGeometry(object)
    if (geometry) {
      AcTrBufferGeometryUtil.safeComputeBoundingBox(geometry)
      if (!geometry.boundingBox) {
        return
      }
      scratch.copy(geometry.boundingBox).applyMatrix4(object.matrixWorld)
      target.union(scratch)
      return
    }

    for (const child of object.children) {
      if (child.visible === false) continue
      this.unionUnbatchedObjectBounds(child, target, scratch)
    }
  }

  /**
   * Ray-tests one unbatched drawable, honoring bbox-only pick metadata.
   */
  private isUnbatchedDrawableIntersecting(
    object: THREE.Object3D,
    raycaster: THREE.Raycaster
  ) {
    if (getSceneDrawableUserData(object).bboxIntersectionCheck) {
      return this.isUnbatchedBboxIntersecting(object, raycaster)
    }
    return raycaster.intersectObject(object, true).length > 0
  }

  /**
   * Tests ray intersection against the world-space bounds of one unbatched drawable.
   */
  private isUnbatchedBboxIntersecting(
    object: THREE.Object3D,
    raycaster: THREE.Raycaster
  ) {
    object.updateMatrixWorld(true)
    _intersectBox.makeEmpty()

    const geometry = this.getDrawableGeometry(object)
    if (geometry) {
      AcTrBufferGeometryUtil.safeComputeBoundingBox(geometry)
      if (!geometry.boundingBox) {
        return false
      }
      _intersectBox.copy(geometry.boundingBox).applyMatrix4(object.matrixWorld)
    } else {
      this.unionUnbatchedObjectBounds(
        object,
        _intersectBox,
        _intersectScratchBox
      )
      if (_intersectBox.isEmpty()) {
        return false
      }
    }

    return raycaster.ray.intersectBox(_intersectBox, _v1) !== null
  }

  /**
   * Type guard for objects that expose `material`.
   */
  private hasMaterial(
    object: THREE.Object3D
  ): object is THREE.Mesh | THREE.Line | THREE.Points {
    return 'material' in object
  }

  /**
   * Type guard for objects that expose `geometry`.
   */
  private hasGeometry(
    object: THREE.Object3D
  ): object is THREE.Mesh | THREE.Line | THREE.Points {
    return 'geometry' in object
  }

  /**
   * Returns typed array backing one geometry attribute.
   */
  private getAttributeArray(
    attribute: THREE.BufferAttribute | THREE.InterleavedBufferAttribute
  ):
    | (ArrayLike<number> & { buffer: ArrayBufferLike; byteLength: number })
    | null {
    if ('array' in attribute && attribute.array) {
      return attribute.array
    }
    if ('data' in attribute && attribute.data && attribute.data.array) {
      return attribute.data.array
    }
    return null
  }

  /**
   * Returns true when object should be counted as line-like for stats.
   */
  private isLineObject(object: THREE.Object3D): boolean {
    if (object instanceof THREE.Line) return true
    return !!(object as THREE.Object3D & { isLineSegments2?: boolean })
      .isLineSegments2
  }

  /**
   * Gets deterministic material id from single/multi-material values.
   */
  private getMaterialId(material: THREE.Material | THREE.Material[]) {
    if (Array.isArray(material)) {
      return material[0]?.id ?? -1
    }
    return material.id
  }
}

/**
 * Disposes one preview subset tree created by {@link AcTrBatchedGroup.createPreviewSubset}.
 *
 * Shared batch template buffers are never disposed. Overlay clones (Line2
 * sub-geometry and shared-INSERT previews) are released with the subset.
 *
 * @param group - Preview subset root group to dispose
 */
export function disposePreviewSubset(group: THREE.Group): void {
  disposePreviewObjectTree(group)
}

/**
 * Recursively disposes preview overlay drawables without touching shared batch buffers.
 *
 * @param object - Preview subset root or descendant node
 */
function disposePreviewObjectTree(object: THREE.Object3D): void {
  for (const child of [...object.children]) {
    disposePreviewObjectTree(child)
  }
  disposePreviewObject(object)
}

/**
 * Disposes cloned preview materials and optional Line2-owned geometry on one node.
 *
 * @param object - Preview drawable node to release
 */
function disposePreviewObject(object: THREE.Object3D): void {
  if (hasPreviewDrawableMaterial(object)) {
    const material = object.material
    if (Array.isArray(material)) {
      material.forEach(item => item.dispose())
    } else {
      material.dispose()
    }
  }
  if (
    hasPreviewDrawableGeometry(object) &&
    getHighlightUserData(object).disposeGeometryOnRemove
  ) {
    object.geometry.dispose()
  }
}

/**
 * Type guard for drawable nodes that own preview-cloned materials.
 *
 * @param object - Candidate drawable node
 */
function hasPreviewDrawableMaterial(
  object: THREE.Object3D
): object is THREE.Object3D & { material: THREE.Material | THREE.Material[] } {
  return 'material' in object && object.material != null
}

/**
 * Type guard for drawable nodes that own disposable preview geometry.
 *
 * @param object - Candidate drawable node
 */
function hasPreviewDrawableGeometry(
  object: THREE.Object3D
): object is THREE.Object3D & { geometry: THREE.BufferGeometry } {
  return 'geometry' in object && object.geometry != null
}

/**
 * Returns the column length of a transform when x/y/z scales match.
 *
 * Non-uniform scales return null so dashed linetypes can be baked instead of
 * instanced (dash length lives in geometry space).
 *
 * @param matrix - World matrix of one drawable.
 * @returns Uniform scale, or null when the 3×3 is not a similarity.
 */
function uniformColumnScale(matrix: THREE.Matrix4): number | null {
  const e = matrix.elements
  const sx = Math.hypot(e[0], e[1], e[2])
  const sy = Math.hypot(e[4], e[5], e[6])
  const sz = Math.hypot(e[8], e[9], e[10])
  const max = Math.max(sx, sy, sz)
  const min = Math.min(sx, sy, sz)
  if (max === 0) return null
  if ((max - min) / max > 1e-4) return null
  return sx
}

const _v1 = /*@__PURE__*/ new THREE.Vector3()
const _v2 = /*@__PURE__*/ new THREE.Vector3()
const _intersectBox = /*@__PURE__*/ new THREE.Box3()
const _intersectScratchBox = /*@__PURE__*/ new THREE.Box3()
const _matrixNoTranslation = /*@__PURE__*/ new THREE.Matrix4()
