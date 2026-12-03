import {
  AcCmEventManager,
  AcGeBox2d,
  AcGePoint2d,
  AcGePoint2dLike,
  AcGePoint3d,
  AcGePoint3dLike,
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

const ORBIT_TOP_TILT_DEG = 0.001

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
  private readonly _pickHit = new THREE.Vector3()
  private readonly _tmpCorner = new THREE.Vector3()
  private _orbiting = false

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
      this.syncViewOrientation()
      this.events.viewChanged.dispatch({ view: this })
    })
    this._cameraControls.addEventListener('start', () => {
      // OrbitControls' internal states distinguish rotation from pan and zoom.
      const controls = this._cameraControls
      if (
        this._orbiting &&
        'state' in controls &&
        (controls.state === 0 || controls.state === 3 || controls.state === 6)
      ) {
        this.prepareOrbitAxis()
      }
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
      up: new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion)
    }
  }

  /**
   * Orbit / look-at target in world coordinates.
   */
  get orbitTarget(): THREE.Vector3 {
    return this._cameraControls.target
  }

  private syncViewOrientation(): void {
    const camera = this._camera.internalCamera
    this._tmpDir.copy(camera.position).sub(this._cameraControls.target)
    if (this._tmpDir.lengthSq() < 1e-12) return
    this._viewDirFromTarget.copy(this._tmpDir).normalize()
    if (this._orbiting) return
    if (this.isPlanView()) {
      const sign = this._viewDirFromTarget.z >= 0 ? 1 : -1
      this._viewTwistAngle = Math.atan2(-sign * camera.up.x, sign * camera.up.y)
    } else {
      this._viewTwistAngle = 0
    }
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
      up.set(
        0,
        Math.abs(dir.z) > 0.999 ? 1 : 0,
        Math.abs(dir.z) > 0.999 ? 0 : 1
      )
    }
    // Orthonormalize: right = up × dir, up = dir × right.
    this._tmpRight.crossVectors(up, dir)
    if (this._tmpRight.lengthSq() < 1e-12) {
      up.set(
        0,
        Math.abs(dir.z) > 0.999 ? 1 : 0,
        Math.abs(dir.z) > 0.999 ? 0 : 1
      )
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
      distance = Math.max(
        camera.position.z - target.z,
        AcTrCamera.DEFAULT_DEPTH_HALF
      )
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
      // Fit clipping without moving the camera away from the chosen pivot.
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
    const hit = this.screenToWorkPlane(point)
    if (hit) return new AcGePoint2d(hit.x, hit.y)
    return this._camera.screenToWorld(point, this._width, this._height)
  }

  /**
   * World-space hit under a canvas pixel on the active work plane.
   *
   * Uses an axis-aligned plane through the orbit target: Z for most tilts,
   * X or Y for pure side elevations (where the ray is parallel to Z = const).
   * Last resort is a camera-facing plane so commands never fall back to the
   * plan-style unproject (near-plane garbage on elevations).
   */
  screenToWorkPlane(canvasPoint: AcGePoint2dLike): AcGePoint3d | undefined {
    const target = this._cameraControls.target
    const dir = this._viewDirFromTarget
    if (Math.abs(dir.x) > 0.999) {
      return this.screenToPlane(
        canvasPoint,
        target,
        this._tmpDir.set(1, 0, 0)
      )
    }
    if (Math.abs(dir.y) > 0.999) {
      return this.screenToPlane(
        canvasPoint,
        target,
        this._tmpDir.set(0, 1, 0)
      )
    }
    return (
      this.screenToPlane(canvasPoint, target, this._tmpDir.set(0, 0, 1)) ??
      this.screenToPlane(canvasPoint, target)
    )
  }

  /**
   * Builds a ray through a canvas pixel and scales line/point hit tolerance
   * from pixels into world units.
   */
  resetRaycasterFromScreen(
    canvasPoint: AcGePoint2dLike,
    hitRadiusPx: number
  ): THREE.Raycaster {
    const camera = this._camera.internalCamera
    // lookAt / OrbitControls may leave matrixWorld dirty until the next
    // render; setFromCamera reads matrixWorld for the ray direction.
    camera.updateMatrixWorld(true)
    this._raycaster.setFromCamera(
      new THREE.Vector2(
        (canvasPoint.x / this._width) * 2 - 1,
        -(canvasPoint.y / this._height) * 2 + 1
      ),
      camera
    )
    this._raycaster.near = Math.min(0, camera.near)
    this._raycaster.far = camera.far
    const worldPerPixel =
      (camera.top - camera.bottom) / camera.zoom / Math.max(this._height, 1)
    const threshold = hitRadiusPx * worldPerPixel
    this._raycaster.params.Line.threshold = threshold
    this._raycaster.params.Points.threshold = threshold
    return this._raycaster
  }

  /**
   * Returns the world point under a canvas pixel on a plane through `through`.
   * By default the plane faces the camera; pass a normal for a fixed work plane.
   */
  screenToPlane(
    canvasPoint: AcGePoint2dLike,
    through: AcGePoint3dLike,
    normal?: THREE.Vector3
  ): AcGePoint3d | undefined {
    const ray = this.resetRaycasterFromScreen(canvasPoint, 0).ray
    const cameraNormal =
      normal ?? this._camera.internalCamera.getWorldDirection(this._tmpDir)
    const denominator = ray.direction.dot(cameraNormal)
    if (Math.abs(denominator) < 1e-10) return undefined
    const planePoint = this._pickHit.set(
      through.x,
      through.y,
      through.z ?? 0
    )
    const distance = planePoint.sub(ray.origin).dot(cameraNormal) / denominator
    const hit = ray.at(distance, this._tmpCorner)
    if (!Number.isFinite(hit.x + hit.y + hit.z)) return undefined
    return new AcGePoint3d(hit.x, hit.y, hit.z)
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
    const camera = this._camera.internalCamera
    camera.updateMatrixWorld(true)
    this._tmpCorner.set(point.x, point.y, z)
    this._tmpCorner.project(camera)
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
   * Starts free orbit around the current target using world Z as the rotation
   * axis, as expected by CAD navigation.
   */
  protected beginOrbitView() {
    if (this._orbiting) return

    const camera = this._camera.internalCamera
    const controls = this._cameraControls
    const target = controls.target
    const direction = this._tmpDir.copy(camera.position).sub(target)
    const distance = Math.max(direction.length(), AcTrCamera.NEAR)
    const sign = direction.z >= 0 ? 1 : -1
    const screenUp = this._tmpUp
      .set(0, 1, 0)
      .applyQuaternion(camera.quaternion)
    screenUp.z = 0
    if (screenUp.lengthSq() < 1e-12) screenUp.set(0, sign, 0)
    screenUp.normalize()
    if (Math.abs(direction.z / distance) > 0.999) {
      const tilt = THREE.MathUtils.degToRad(ORBIT_TOP_TILT_DEG)
      camera.position
        .copy(target)
        .addScaledVector(screenUp, -sign * Math.sin(tilt) * distance)
        .addScaledVector(
          this._tmpRight.set(0, 0, 1),
          sign * Math.cos(tilt) * distance
        )
    }

    this.setOrbitAxis(new THREE.Vector3(0, 0, 1))
    camera.lookAt(target)
    camera.updateProjectionMatrix()
    this._orbiting = true
    this._viewDirFromTarget.copy(camera.position).sub(target).normalize()
    controls.update()
  }

  private prepareOrbitAxis() {
    const camera = this._camera.internalCamera
    if (camera.up.equals(new THREE.Vector3(0, 0, 1))) return

    const target = this._cameraControls.target
    const direction = this._tmpDir.copy(camera.position).sub(target)
    const distance = direction.length()
    if (distance > 0 && Math.abs(direction.z / distance) > 0.9999999999) {
      const screenUp = this._tmpUp
        .set(0, 1, 0)
        .applyQuaternion(camera.quaternion)
      screenUp.z = 0
      if (screenUp.lengthSq() < 1e-12) screenUp.set(0, 1, 0)
      screenUp.normalize()
      const tilt = THREE.MathUtils.degToRad(ORBIT_TOP_TILT_DEG)
      const sign = direction.z >= 0 ? 1 : -1
      camera.position
        .copy(target)
        .addScaledVector(screenUp, -sign * Math.sin(tilt) * distance)
        .addScaledVector(
          this._tmpRight.set(0, 0, 1),
          sign * Math.cos(tilt) * distance
        )
    }

    this.setOrbitAxis(new THREE.Vector3(0, 0, 1))
    camera.lookAt(target)
    this._cameraControls.update()
    this.syncViewOrientation()
  }

  /**
   * Returns to the XY plane and restores OrbitControls' default Y-up axis.
   */
  protected endOrbitView() {
    if (!this._orbiting) return

    const camera = this._camera.internalCamera
    const controls = this._cameraControls
    const target = controls.target
    const distance = Math.max(
      camera.position.distanceTo(target),
      AcTrCamera.NEAR
    )

    this._orbiting = false
    target.z = 0
    camera.position.set(target.x, target.y, distance)
    this.setOrbitAxis(new THREE.Vector3(0, 1, 0))
    this._viewDirFromTarget.set(0, 0, 1)
    this.applyViewTwist()
    controls.update()
  }

  private setOrbitAxis(axis: THREE.Vector3) {
    const controls = this._cameraControls as unknown as {
      _quat?: THREE.Quaternion
      _quatInverse?: THREE.Quaternion
    }
    this._camera.internalCamera.up.copy(axis)
    if (controls._quat && controls._quatInverse) {
      controls._quat.setFromUnitVectors(axis, new THREE.Vector3(0, 1, 0))
      controls._quatInverse.copy(controls._quat).invert()
    }
  }

  /**
   * Applies {@link viewTwistAngle} to the orthographic camera (up + Z rotation)
   * when in plan view. Tilted ViewCube orientations keep their own basis.
   */
  protected applyViewTwist() {
    if (this._orbiting) {
      this._camera.lookAt(this._cameraControls.target)
      this._camera.updateProjectionMatrix()
      return
    }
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
   * Tilted views and free orbit preserve camera position, fitting only the
   * near/far planes to the stored scene AABB.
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
   * Applies near/far from
   * {@link _clipBox} or the legacy Z-only band in plan view.
   */
  private applyClipVolume() {
    if (
      !this._cameraControls.enableRotate &&
      this._viewDirFromTarget.z > 0.999
    ) {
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
   * Fits clipping for a tilted orthographic camera so every corner of {@link _clipBox}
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

    // Orthographic cameras support negative near planes. Moving the camera
    // here would undo OrbitControls and make the drawing jump during a drag.
    const distance = camera.position.distanceTo(target)
    const nearDepth = distance - maxT - margin
    const farDepth = distance - minT + margin
    camera.near = nearDepth
    camera.far = farDepth
    camera.updateProjectionMatrix()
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
