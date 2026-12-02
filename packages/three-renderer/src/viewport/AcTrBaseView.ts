import {
  AcCmEventManager,
  AcGeBox2d,
  AcGePoint2d,
  AcGePoint2dLike,
  AcGeVector2d
} from '@mlightcad/data-model'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

import { AcTrEntityPreview } from '../renderer/AcTrEntityPreview.js'
import { AcTrRenderer } from '../renderer/AcTrRenderer.js'
import { AcTrCamera } from './AcTrCamera.js'

export interface AcTrBaseViewEventArgs {
  view: AcTrBaseView
}

/**
 * Camera orientation for 3D / ViewCube navigation.
 *
 * `directionFromTarget` is the unit vector from the orbit target toward the
 * camera (AutoCAD "view direction from target").
 */
export interface AcTrViewOrientation {
  directionFromTarget: THREE.Vector3
  up: THREE.Vector3
}

/**
 * The base class for all kinds of views.
 */
export class AcTrBaseView {
  protected _frustum: number
  protected _width: number
  protected _height: number
  protected _renderer: AcTrRenderer
  protected _camera: AcTrCamera
  protected _cameraControls: OrbitControls
  protected _raycaster: THREE.Raycaster
  /**
   * DVIEW / PLAN twist in radians. `flyTo` resets Euler rotation, so this is
   * re-applied afterward (same pattern as paper-space {@link AcTrViewportView}).
   */
  private _viewTwistAngle = 0
  /**
   * Unit vector from orbit target toward the camera. Plan views keep `(0,0,1)`.
   */
  private readonly _viewDirFromTarget = new THREE.Vector3(0, 0, 1)
  /**
   * Last known scene AABB for tilted-view near/far fitting. Empty until
   * {@link fitSceneClipBox} / {@link fitDepthRange} supplies bounds.
   */
  private readonly _clipBox = new THREE.Box3()
  /** Scratch vectors for orientation / picking. */
  private readonly _tmpDir = new THREE.Vector3()
  private readonly _tmpUp = new THREE.Vector3()
  private readonly _tmpRight = new THREE.Vector3()
  private readonly _tmpNdc = new THREE.Vector2()
  private readonly _pickPlane = new THREE.Plane()
  private readonly _pickHit = new THREE.Vector3()
  private readonly _tmpCorner = new THREE.Vector3()

  public readonly events = {
    viewChanged: new AcCmEventManager<AcTrBaseViewEventArgs>()
  }

  /**
   * Construct one instance of this class
   * @param renderer Input renderer
   * @param width Input width of this view
   * @param height Input height of this view
   */
  constructor(renderer: AcTrRenderer, width: number, height: number) {
    this._renderer = renderer
    this._width = width
    this._height = height
    this._frustum = height / 2
    const camera = this.createCamera()
    this._camera = new AcTrCamera(camera)
    this._cameraControls = this.createCameraControls()

    this._cameraControls.addEventListener('change', () => {
      this.events.viewChanged.dispatch({ view: this })
    })
    this._raycaster = new THREE.Raycaster()
  }

  /**
   * Width of canvas (not width of window) in pixel
   */
  get width() {
    return this._width
  }
  set width(value: number) {
    this._width = value
  }

  /**
   * Height of canvas (not height of window) in pixel
   */
  get height() {
    return this._height
  }
  set height(value: number) {
    this._height = value
  }

  /**
   * The flag whether to enable camera controller
   */
  get enabled() {
    return this._cameraControls.enabled
  }
  set enabled(value: boolean) {
    this._cameraControls.enabled = value
  }

  /**
   * View twist angle in radians (DXF group 51 / PLAN of current UCS).
   * Rotates the orthographic camera so WCS content appears twisted on screen.
   * In non-plan (tilted) views the value is kept for VPORT round-trip but the
   * live camera basis comes from {@link setViewOrientation}.
   */
  get viewTwistAngle() {
    return this._viewTwistAngle
  }
  set viewTwistAngle(value: number) {
    const angle = Number.isFinite(value) ? value : 0
    if (this.isPlanView()) {
      this._viewTwistAngle = angle
      this.applyViewTwist()
      this.events.viewChanged.dispatch({ view: this })
      return
    }
    if (this._viewTwistAngle === angle) return
    this._viewTwistAngle = angle
  }

  /**
   * True when the camera looks along world ±Z (TOP / BOTTOM).
   */
  isPlanView(): boolean {
    return Math.abs(this._viewDirFromTarget.z) > 0.999
  }

  /**
   * Current view orientation (direction from target to camera + up).
   */
  getViewOrientation(): AcTrViewOrientation {
    const camera = this._camera.internalCamera
    return {
      directionFromTarget: this._viewDirFromTarget.clone(),
      up: camera.up.clone()
    }
  }

  /**
   * Orbit / look-at target in world coordinates.
   */
  get orbitTarget(): THREE.Vector3 {
    return this._cameraControls.target
  }

  /**
   * Reorients the orthographic camera around an orbit pivot (ViewCube / 3D).
   *
   * Preserves the current camera–target distance and frustum zoom. When the
   * result is a plan view, {@link viewTwistAngle} is derived from `up` so
   * VPORT twist stays in sync.
   *
   * @param orientation - Target direction / up (need not be normalized).
   * @param pivot - Optional orbit center; defaults to the current target.
   */
  setViewOrientation(
    orientation: AcTrViewOrientation,
    pivot?: { x: number; y: number; z?: number }
  ) {
    const dir = this._tmpDir.copy(orientation.directionFromTarget)
    if (dir.lengthSq() < 1e-12) return
    dir.normalize()

    const up = this._tmpUp.copy(orientation.up)
    if (up.lengthSq() < 1e-12) {
      up.set(0, Math.abs(dir.z) > 0.999 ? 1 : 0, Math.abs(dir.z) > 0.999 ? 0 : 1)
    }
    // Orthonormalize: right = up × dir, up = dir × right.
    this._tmpRight.crossVectors(up, dir)
    if (this._tmpRight.lengthSq() < 1e-12) {
      up.set(0, Math.abs(dir.z) > 0.999 ? 1 : 0, Math.abs(dir.z) > 0.999 ? 0 : 1)
      this._tmpRight.crossVectors(up, dir)
    }
    this._tmpRight.normalize()
    up.crossVectors(dir, this._tmpRight).normalize()

    const target = this._cameraControls.target
    if (pivot) {
      target.set(pivot.x, pivot.y, pivot.z ?? target.z)
    }

    const camera = this._camera.internalCamera
    let distance = camera.position.distanceTo(target)
    if (!Number.isFinite(distance) || distance < 1) {
      distance = Math.max(camera.position.z - target.z, AcTrCamera.DEFAULT_DEPTH_HALF)
    }

    this._viewDirFromTarget.copy(dir)
    camera.up.copy(up)
    camera.position.copy(target).addScaledVector(dir, distance)
    camera.lookAt(target)
    camera.updateProjectionMatrix()
    this._cameraControls.update()

    if (this.isPlanView()) {
      // Match applyViewTwist: twist 0 ⇒ up = +Y when looking from +Z.
      const sign = dir.z >= 0 ? 1 : -1
      this._viewTwistAngle = Math.atan2(-sign * up.x, sign * up.y)
      this.applyViewTwist()
    } else {
      this._viewTwistAngle = 0
      // Re-fit near/far to the scene AABB so a tilted view of a large flat
      // drawing is not sliced by the plan-view depth band.
      this.applyClipVolume()
    }

    this.events.viewChanged.dispatch({ view: this })
  }

  /**
   * The center point of the current layout view
   */
  get center() {
    if (this.isPlanView()) {
      return this._camera.screenToWorld(
        { x: this._width / 2, y: this._height / 2 },
        this._width,
        this._height
      )
    }
    const target = this._cameraControls.target
    return new AcGePoint2d(target.x, target.y)
  }
  set center(value: AcGePoint2d) {
    const position = this._camera.position
    const target = this._cameraControls.target
    const dx = value.x - (this.isPlanView() ? position.x : target.x)
    const dy = value.y - (this.isPlanView() ? position.y : target.y)
    position.x += dx
    position.y += dy
    // Keep the orbit target on the same vertical as the camera. A later
    // controls.update() otherwise lookAt()s the old target and tilts this
    // orthographic camera, clipping elevated geometry out of the view.
    target.x += dx
    target.y += dy
    this._camera.updateProjectionMatrix()
  }

  /**
   * Convert point cooridinate from the screen coordinate system to the world coordinate system.
   * The origin of the screen coordinate system is the left-top corner of the browser.
   * @param point Input point to convert
   * @returns Return point coordinate in the world coordinate system
   */
  screenToWorld(point: AcGePoint2dLike): AcGePoint2d {
    if (this.isPlanView()) {
      return this._camera.screenToWorld(point, this._width, this._height)
    }
    // Intersect the pick ray with the WCS Z = target.z plane so 2D commands
    // still resolve points when the camera is tilted (ViewCube / 3D).
    this._tmpNdc.set(
      (point.x / this._width) * 2 - 1,
      -(point.y / this._height) * 2 + 1
    )
    this._raycaster.setFromCamera(
      this._tmpNdc,
      this._camera.internalCamera
    )
    const z = this._cameraControls.target.z
    this._pickPlane.set(this._tmpDir.set(0, 0, 1), -z)
    if (this._raycaster.ray.intersectPlane(this._pickPlane, this._pickHit)) {
      return new AcGePoint2d(this._pickHit.x, this._pickHit.y)
    }
    return this._camera.screenToWorld(point, this._width, this._height)
  }

  /**
   * Convert point cooridinate from the world coordinate system to the screen coordinate system.
   * The origin of the screen coordinate system is the left-top corner of the browser.
   * @param point Input point to convert
   * @returns Return point coordinate in the screen coordinate system
   */
  worldToScreen(point: AcGePoint2dLike): AcGePoint2d {
    if (this.isPlanView()) {
      return this._camera.worldToScreen(point, this._width, this._height)
    }
    // Match {@link screenToWorld}: project on the orbit-target Z plane (or an
    // explicit point.z) so rubber-bands / grips round-trip under ViewCube tilts.
    const pointZ = (point as AcGePoint2dLike & { z?: number }).z
    const z =
      typeof pointZ === 'number' && Number.isFinite(pointZ)
        ? pointZ
        : this._cameraControls.target.z
    this._tmpCorner.set(point.x, point.y, z)
    this._tmpCorner.project(this._camera.internalCamera)
    return new AcGePoint2d(
      ((this._tmpCorner.x + 1) / 2) * this._width,
      ((-this._tmpCorner.y + 1) / 2) * this._height
    )
  }

  /**
   * Convert one point in the world coorindate system to one bounding box by extending the point with the
   * specified margin in pixel unit.
   * @param margin Input the margin in pixel unit.
   * @returns Return one bounding box
   */
  pointToBox(point: AcGePoint2dLike, margin: number) {
    const cwcsCoord = this.worldToScreen(point)
    const p1 = this.screenToWorld({
      x: cwcsCoord.x + margin,
      y: cwcsCoord.y + margin
    })
    const p2 = this.screenToWorld({
      x: cwcsCoord.x - margin,
      y: cwcsCoord.y - margin
    })
    return new AcGeBox2d().setFromPoints([p1, p2])
  }

  /**
   * Reset ray of raycaster associated with this view by the provided parameters and return
   * the raycaster associated with this view.
   * @param point Input 2D coordinates of the mouse in the world coordinate system.
   * @param threshold Input line and point threshold to check for intersection with the ray.
   * @returns Return the raycaster associated with this view.
   */
  resetRaycaster(point: AcGePoint2dLike, threshold: number) {
    const ndcCoord = this._camera.wcs2Ndc(point, this._width, this._height)
    this._raycaster.setFromCamera(
      new THREE.Vector2(ndcCoord.x, ndcCoord.y),
      this._camera.internalCamera
    )
    this._raycaster.params.Line.threshold = threshold
    this._raycaster.params.Points.threshold = threshold

    return this._raycaster
  }

  /**
   * The internal THREE camera used by this layout view.
   */
  get internalCamera() {
    return this._camera.internalCamera
  }

  /**
   * The camera wrapper used by the renderer pipeline.
   */
  get trCamera() {
    return this._camera
  }

  /**
   * Renders a THREE scene with this view's camera and renderer-side uniforms.
   */
  renderObject(scene: THREE.Object3D) {
    this._renderer.render(scene, this._camera)
  }

  /**
   * Fits the camera to a world box using export pixel dimensions.
   *
   * Does not update OrbitControls target so interactive pan/zoom stay intact.
   */
  applyExportCamera(box: AcGeBox2d, pixelWidth: number, pixelHeight: number) {
    AcTrEntityPreview.fitExportCamera(
      this._camera.internalCamera,
      box,
      pixelWidth,
      pixelHeight
    )
  }

  zoomTo(box: AcGeBox2d, margin: number = 1.1) {
    const size = new AcGeVector2d()
    box.getSize(size)

    const center = new AcGeVector2d()
    box.getCenter(center)

    const fitWidth = Math.max(Math.abs(size.x) * margin, Number.EPSILON)
    const fitHeight = Math.max(Math.abs(size.y) * margin, Number.EPSILON)
    const aspect = this._width / Math.max(this._height, 1)
    const scale = Math.min(
      (2 * aspect * this._frustum) / fitWidth,
      (2 * this._frustum) / fitHeight
    )

    this.flyTo(center, scale)
    this.updateCameraFrustum()
  }

  /**
   * Moves the current view to the specified 2D point at the given scale.
   *
   * @param point - Target location in world coordinates to fly the view to.
   * @param scale - The optional target zoom scale to apply after the transition.
   * If not specified, the scale will not change.
   */
  flyTo(point: AcGePoint2dLike, scale?: number) {
    // TOP plan keeps the historical XY-locked flyTo. BOTTOM / tilted views
    // translate the camera–target pair without resetting the view axis.
    if (!(this._viewDirFromTarget.z > 0.999)) {
      const target = this._cameraControls.target
      const camera = this._camera.internalCamera
      const dx = point.x - target.x
      const dy = point.y - target.y
      target.x = point.x
      target.y = point.y
      camera.position.x += dx
      camera.position.y += dy
      if (scale != null) this._camera.zoom = scale
      camera.lookAt(target)
      this._camera.updateProjectionMatrix()
      this._cameraControls.update()
      return
    }

    const threeCenter = new THREE.Vector3(point.x, point.y, 0)
    this._camera.position.set(point.x, point.y, this._camera.position.z)

    this._camera.lookAt(threeCenter)
    this._camera.setRotationFromEuler(new THREE.Euler(0, 0, 0))

    this._cameraControls.target = threeCenter

    if (scale != null) this._camera.zoom = scale
    this._camera.updateProjectionMatrix()
    // lookAt + identity Euler clear twist; restore PLAN / DVIEW orientation.
    this.applyViewTwist()
  }

  protected updateCameraFrustum(width?: number, height?: number) {
    const aspect = (width ?? this._width) / (height ?? this._height)
    this._camera.left = -aspect * this._frustum
    this._camera.right = aspect * this._frustum
    this._camera.top = this._frustum
    this._camera.bottom = -this._frustum
    this._camera.updateProjectionMatrix()
    this._cameraControls.update()
    this.applyViewTwist()
  }

  /**
   * Applies {@link viewTwistAngle} to the orthographic camera (up + Z rotation)
   * when in plan view. Tilted ViewCube orientations keep their own basis.
   */
  protected applyViewTwist() {
    if (!this.isPlanView()) {
      this._camera.lookAt(this._cameraControls.target)
      this._camera.updateProjectionMatrix()
      return
    }
    const angle = this._viewTwistAngle
    const camera = this._camera.internalCamera
    // Keep TOP (+Z) vs BOTTOM (−Z); only rebuild the in-plane twist.
    const fromTop = this._viewDirFromTarget.z >= 0
    this._viewDirFromTarget.set(0, 0, fromTop ? 1 : -1)
    const sign = fromTop ? 1 : -1
    camera.up.set(-sign * Math.sin(angle), sign * Math.cos(angle), 0)
    // Bottom view looks along +Z in camera space after lookAt; skip the
    // plan-only Z Euler when looking from −Z so up stays correct.
    if (fromTop) {
      this._camera.setRotationFromEuler(new THREE.Euler(0, 0, angle))
    }
    this._camera.lookAt(this._cameraControls.target)
    this._camera.updateProjectionMatrix()
  }

  /**
   * Fits the orthographic camera's Z position and near/far planes so geometry
   * whose WCS Z lies in `[minZ, maxZ]` is not clipped.
   *
   * Plan views ignore Z for placement, but the GPU still clips by depth.
   * Survey drawings put contour polylines at their real height (elevation
   * 1000+), which a fixed depth band hides. See {@link AcTrCamera.fitDepthRange}.
   *
   * Tilted views project the stored scene AABB (see {@link fitSceneClipBox})
   * onto the view axis so large flat drawings are not sliced by near/far.
   *
   * @param minZ - Lowest WCS Z of the geometry to show.
   * @param maxZ - Highest WCS Z of the geometry to show.
   */
  fitDepthRange(minZ: number, maxZ: number) {
    const usable =
      AcTrCamera.isUsableDepthZ(minZ) && AcTrCamera.isUsableDepthZ(maxZ)
    if (usable) {
      if (this._clipBox.isEmpty()) {
        const half = AcTrCamera.DEFAULT_DEPTH_HALF
        this._clipBox.min.set(-half, -half, minZ)
        this._clipBox.max.set(half, half, maxZ)
      } else {
        this._clipBox.min.z = Math.min(this._clipBox.min.z, minZ)
        this._clipBox.max.z = Math.max(this._clipBox.max.z, maxZ)
      }
    }
    this.applyClipVolume()
  }

  /**
   * Stores the scene world AABB used for tilted-view near/far fitting and
   * applies the clip volume immediately.
   */
  fitSceneClipBox(box: THREE.Box3) {
    if (box.isEmpty()) return
    const min = box.min
    const max = box.max
    if (
      !AcTrCamera.isUsableDepthZ(min.z) ||
      !AcTrCamera.isUsableDepthZ(max.z) ||
      !Number.isFinite(min.x) ||
      !Number.isFinite(min.y) ||
      !Number.isFinite(max.x) ||
      !Number.isFinite(max.y)
    ) {
      return
    }
    this._clipBox.copy(box)
    this.applyClipVolume()
  }

  /**
   * Applies near/far (and camera distance on tilted views) from
   * {@link _clipBox} or the legacy Z-only band in plan view.
   */
  private applyClipVolume() {
    if (this._viewDirFromTarget.z > 0.999) {
      if (this._clipBox.isEmpty()) {
        // Non-finite → AcTrCamera keeps the default ±DEFAULT_DEPTH_HALF band.
        this._camera.fitDepthRange(Infinity, -Infinity)
      } else {
        this._camera.fitDepthRange(this._clipBox.min.z, this._clipBox.max.z)
      }
      return
    }
    this.fitOrientedDepthFromClipBox()
  }

  /**
   * Places a tilted orthographic camera so every corner of {@link _clipBox}
   * (falling back to the current frustum × Z band) stays inside near/far.
   *
   * Plan-view depth fitting only considers WCS Z. After a ViewCube tilt, a
   * large flat drawing spans a huge depth along the view axis — without XY
   * in the box, near/far still slice the sheet with a hard screen-horizontal
   * cut.
   */
  private fitOrientedDepthFromClipBox() {
    const margin = 100
    const half = AcTrCamera.DEFAULT_DEPTH_HALF
    const target = this._cameraControls.target
    const dir = this._viewDirFromTarget
    const camera = this._camera.internalCamera

    let minX: number
    let minY: number
    let minZ: number
    let maxX: number
    let maxY: number
    let maxZ: number
    if (this._clipBox.isEmpty()) {
      const worldW = (camera.right - camera.left) / Math.max(camera.zoom, 1e-6)
      const worldH = (camera.top - camera.bottom) / Math.max(camera.zoom, 1e-6)
      const hx = Math.max(Math.abs(worldW) * 0.5, half)
      const hy = Math.max(Math.abs(worldH) * 0.5, half)
      minX = target.x - hx
      maxX = target.x + hx
      minY = target.y - hy
      maxY = target.y + hy
      minZ = target.z - half
      maxZ = target.z + half
    } else {
      minX = this._clipBox.min.x
      minY = this._clipBox.min.y
      minZ = this._clipBox.min.z
      maxX = this._clipBox.max.x
      maxY = this._clipBox.max.y
      maxZ = this._clipBox.max.z
    }

    // Projection of AABB corners onto the view axis (target → camera).
    let minT = Infinity
    let maxT = -Infinity
    for (let ix = 0; ix < 2; ix++) {
      for (let iy = 0; iy < 2; iy++) {
        for (let iz = 0; iz < 2; iz++) {
          this._tmpCorner.set(
            ix === 0 ? minX : maxX,
            iy === 0 ? minY : maxY,
            iz === 0 ? minZ : maxZ
          )
          const t =
            (this._tmpCorner.x - target.x) * dir.x +
            (this._tmpCorner.y - target.y) * dir.y +
            (this._tmpCorner.z - target.z) * dir.z
          if (t < minT) minT = t
          if (t > maxT) maxT = t
        }
      }
    }
    if (!Number.isFinite(minT) || !Number.isFinite(maxT)) {
      minT = -half
      maxT = half
    }

    // Camera must sit beyond the farthest corner on the +dir side.
    const distance = Math.max(maxT + margin + half, half * 2, 1)
    camera.position.copy(target).addScaledVector(dir, distance)
    // Depth from camera along look (−dir): distance - t for each corner.
    const nearDepth = Math.max(AcTrCamera.NEAR, distance - maxT - margin)
    const farDepth = Math.max(nearDepth + 1, distance - minT + margin)
    camera.near = nearDepth
    camera.far = farDepth
    camera.lookAt(target)
    camera.updateProjectionMatrix()
    this._cameraControls.update()
  }

  private createCamera() {
    const half = AcTrCamera.DEFAULT_DEPTH_HALF
    const camera = new THREE.OrthographicCamera(
      -this._width / 2,
      this._width / 2,
      this._height / 2,
      -this._height / 2,
      AcTrCamera.NEAR,
      2 * half
    )
    camera.position.set(0, 0, half)
    camera.up.set(0, 1, 0)
    camera.updateProjectionMatrix()
    return camera
  }

  private createCameraControls() {
    const cameraControls = new OrbitControls(
      this._camera.internalCamera,
      this._renderer.domElement
    )
    cameraControls.enableDamping = false
    cameraControls.autoRotate = false
    cameraControls.enableRotate = false
    cameraControls.zoomSpeed = 5
    cameraControls.zoomToCursor = true
    cameraControls.mouseButtons = {
      MIDDLE: THREE.MOUSE.PAN
    }
    cameraControls.touches = {
      ONE: THREE.TOUCH.PAN,
      TWO: THREE.TOUCH.DOLLY_PAN
    }
    cameraControls.update()
    return cameraControls
  }
}
