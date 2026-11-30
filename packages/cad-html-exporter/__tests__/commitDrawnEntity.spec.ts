import {
  type AcTrBatchedGroup,
  AcTrEntity,
  AcTrGroup,
  type AcTrRenderContext
} from '@mlightcad/three-renderer'
import * as THREE from 'three'

import {
  commitDrawnEntity,
  type LayoutBucket
} from '../src/convertDatabase'

/** Records what each layer batch group receives. */
function createLayout(layerNames: string[]): {
  layout: LayoutBucket
  added: Map<string, AcTrEntity[]>
} {
  const added = new Map<string, AcTrEntity[]>()
  const layers = new Map<string, { group: AcTrBatchedGroup }>()
  for (const name of layerNames) {
    const list: AcTrEntity[] = []
    added.set(name, list)
    layers.set(name, {
      group: {
        addEntity: (entity: AcTrEntity) => list.push(entity)
      } as unknown as AcTrBatchedGroup
    })
  }
  return {
    layout: {
      btrId: 'ms',
      isModelSpace: true,
      layers,
      insertLayerByObjectId: new Map()
    },
    added
  }
}

function leaf(layerName: string): THREE.Object3D {
  const object = new THREE.Object3D()
  object.userData.layerName = layerName
  return object
}

/** Builds an INSERT-like multi-layer group without running conversion. */
function createInsert(children: THREE.Object3D[]): AcTrGroup {
  // AcTrGroup's constructor needs conversion-time arguments, so start from a
  // plain Object3D (own matrix/userData fields) and adopt the group prototype.
  const group = Object.setPrototypeOf(
    new THREE.Object3D(),
    AcTrGroup.prototype
  ) as AcTrGroup
  Object.assign(group, {
    _isOnTheSameLayer: false,
    _context: {} as AcTrRenderContext,
    objectId: 'insert-1',
    ownerId: 'ms'
  })
  group.matrix.makeTranslation(100, 50, 0)
  group.matrixAutoUpdate = false
  group.children = children
  for (const child of children) {
    child.parent = group
  }
  return group
}

describe('commitDrawnEntity', () => {
  it('splits a multi-layer INSERT into per-layer fragments', () => {
    const { layout, added } = createLayout(['INS', 'OFF'])
    const zeroLeaf = leaf('0')
    const offLeaf = leaf('OFF')
    const drawn = createInsert([zeroLeaf, offLeaf])
    const dispose = jest.spyOn(drawn, 'dispose')

    commitDrawnEntity({ drawn, layout, layerName: 'INS' })

    const insFragments = added.get('INS') ?? []
    const offFragments = added.get('OFF') ?? []
    expect(insFragments).toHaveLength(1)
    expect(offFragments).toHaveLength(1)
    // Layer-0 block content inherits the INSERT layer.
    expect(insFragments[0]?.children).toEqual([zeroLeaf])
    expect(offFragments[0]?.children).toEqual([offLeaf])
    for (const fragment of [...insFragments, ...offFragments]) {
      expect(fragment).toBeInstanceOf(AcTrEntity)
      expect(fragment.objectId).toBe('insert-1')
      expect(fragment.ownerId).toBe('ms')
      expect(fragment.userData.insertLayerName).toBe('INS')
      expect(fragment.matrix.equals(drawn.matrix)).toBe(true)
    }
    expect(offFragments[0]?.layerName).toBe('OFF')
    expect(drawn.children).toHaveLength(0)
    // Disposing the emptied group would free materials the fragments render.
    expect(dispose).not.toHaveBeenCalled()
  })

  it('keeps annotative metadata on every fragment', () => {
    const { layout, added } = createLayout(['INS', 'A'])
    const drawn = createInsert([leaf('0'), leaf('A')])
    const annotationScale = {
      drawnScaleFactor: 1,
      supportedScaleFactors: [1],
      supportedScaleNames: ['1:1']
    }
    drawn.userData.annotationScale = annotationScale

    commitDrawnEntity({ drawn, layout, layerName: 'INS' })

    expect(added.get('INS')?.[0]?.userData.annotationScale).toBe(
      annotationScale
    )
    expect(added.get('A')?.[0]?.userData.annotationScale).toBe(
      annotationScale
    )
  })

  it('adds a group whose children resolve to one layer unchanged', () => {
    const { layout, added } = createLayout(['INS'])
    const drawn = createInsert([leaf('0'), leaf('INS')])

    commitDrawnEntity({ drawn, layout, layerName: 'INS' })

    expect(added.get('INS')).toEqual([drawn])
    expect(drawn.children).toHaveLength(2)
  })
})
