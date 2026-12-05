import type { AcExHtmlExtents } from '@mlightcad/cad-html-core'
import * as THREE from 'three'

function geometryBounds(geometry: THREE.BufferGeometry): THREE.Box3 {
  if (geometry.boundingBox) return geometry.boundingBox
  const bounds = new THREE.Box3().makeEmpty()
  const vertex = new THREE.Vector3()
  const start = geometry.getAttribute('instanceStart')
  const end = geometry.getAttribute('instanceEnd')
  const attributes =
    start && end ? [start, end] : [geometry.getAttribute('position')]
  for (const attribute of attributes) {
    if (!attribute) continue
    for (let i = 0; i < attribute.count; i++) {
      const x = attribute.getX(i)
      const y = attribute.getY(i)
      const z = attribute.itemSize > 2 ? attribute.getZ(i) : 0
      if (Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z)) {
        bounds.expandByPoint(vertex.set(x, y, z))
      }
    }
  }
  geometry.boundingBox = bounds
  return bounds
}

/**
 * Preserves each drawable's local XYZ bounds before its CPU buffers are freed.
 * Hidden layers are included so their bounds remain available when enabled.
 */
export function acexHtmlCacheOrbitBounds(root: THREE.Object3D): void {
  root.traverse(object => {
    const geometry = (object as THREE.Mesh).geometry
    if (geometry) geometryBounds(geometry)
  })
}

/**
 * Collects visible world-space geometry bounds for the HTML orbit camera.
 *
 * @param root - Root containing the active model-space geometry.
 * @param fallback - Two-dimensional view extents used when geometry is empty.
 * @param options - Restrict XY to the requested extents or include hidden layers.
 * @returns World-space bounds including the fallback when no vertices exist.
 */
export function acexHtmlComputeOrbitBounds(
  root: THREE.Object3D,
  fallback: AcExHtmlExtents,
  options: { clipToExtents?: boolean; includeHidden?: boolean } = {}
): THREE.Box3 {
  const bounds = new THREE.Box3().makeEmpty()
  root.updateMatrixWorld(true)

  const collect = (object: THREE.Object3D) => {
    const geometry = (object as THREE.Mesh).geometry
    if (!geometry) return
    const local = geometryBounds(geometry)
    if (local.isEmpty()) return
    const world = local.clone().applyMatrix4(object.matrixWorld)
    if (
      options.clipToExtents &&
      (world.max.x < fallback.minX ||
        world.min.x > fallback.maxX ||
        world.max.y < fallback.minY ||
        world.min.y > fallback.maxY)
    ) {
      return
    }
    bounds.union(world)
  }
  if (options.includeHidden) root.traverse(collect)
  else root.traverseVisible(collect)

  if (bounds.isEmpty()) {
    bounds.set(
      new THREE.Vector3(fallback.minX, fallback.minY, 0),
      new THREE.Vector3(fallback.maxX, fallback.maxY, 0)
    )
  } else if (options.clipToExtents) {
    bounds.min.x = fallback.minX
    bounds.min.y = fallback.minY
    bounds.max.x = fallback.maxX
    bounds.max.y = fallback.maxY
  }
  return bounds
}

/**
 * Frames world-space bounds with a Z-up orthographic camera.
 *
 * @param camera - Orthographic camera to position and configure.
 * @param bounds - World-space model bounds.
 * @param width - Viewport width in CSS pixels.
 * @param height - Viewport height in CSS pixels.
 * @param direction - Existing target-to-camera direction, or undefined for the initial view.
 * @returns The center point for the orbit controls target.
 */
export function acexHtmlFitOrbitCamera(
  camera: THREE.OrthographicCamera,
  bounds: THREE.Box3,
  width: number,
  height: number,
  direction?: THREE.Vector3
): THREE.Vector3 {
  const sphere = bounds.getBoundingSphere(new THREE.Sphere())
  const radius = Math.max(sphere.radius, 1)
  const aspect = width / Math.max(height, 1)
  const halfHeight = (camera.top - camera.bottom) / 2
  const distance = radius * 2
  const near = Math.max(radius / 10000, 0.01)

  camera.left = -halfHeight * aspect
  camera.right = halfHeight * aspect
  camera.zoom = (halfHeight * Math.min(aspect, 1)) / (radius * 1.2)
  camera.near = near
  camera.far = Math.max(distance + radius * 10, near + 1)
  if (!direction) camera.up.set(0, 0, 1)
  const viewDirection =
    direction && direction.lengthSq() > 0
      ? direction.clone().normalize()
      : new THREE.Vector3(1, -1, 1).normalize()
  camera.position.copy(sphere.center).addScaledVector(viewDirection, distance)
  camera.lookAt(sphere.center)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld(true)
  return sphere.center
}

/**
 * Keeps all visible model geometry within the orbit camera's depth range.
 * Orthographic near planes may lie behind the camera when zooming into a
 * layer with other geometry closer to the current view.
 *
 * @param camera - Current orbit camera.
 * @param scene - Bounding sphere of the visible model.
 */
export function acexHtmlFitOrbitDepth(
  camera: THREE.OrthographicCamera,
  scene: THREE.Sphere
): void {
  const forward = camera.getWorldDirection(new THREE.Vector3())
  const depth = scene.center.clone().sub(camera.position).dot(forward)
  const radius = Math.max(scene.radius, 1)
  const margin = Math.max(radius * 0.05, 0.1)
  const near = depth - radius - margin
  const far = depth + radius + margin
  if (camera.near === near && camera.far === far) return
  camera.near = near
  camera.far = far
  camera.updateProjectionMatrix()
}
