import {
  AcApDocManager,
  AcApUcsService,
  AcEdBaseView,
  AcEdMouseEventArgs
} from '@mlightcad/cad-simple-viewer'
import { AcGePoint2d, AcGePoint3d } from '@mlightcad/data-model'
import { computed, onMounted, onUnmounted, ref } from 'vue'

function formatCoordinatePair(x: number, y: number): string {
  const db = AcApDocManager.instance.curDocument?.database
  if (!db) {
    return `${x.toFixed(3)}, ${y.toFixed(3)}`
  }
  return db.formatter.formatPoint2d(new AcGePoint2d(x, y))
}

function formatCoordinateTriple(x: number, y: number, z: number): string {
  const db = AcApDocManager.instance.curDocument?.database
  if (!db) {
    return `${x.toFixed(3)}, ${y.toFixed(3)}, ${z.toFixed(3)}`
  }
  return db.formatter.formatPoint3d(new AcGePoint3d(x, y, z))
}

/**
 * Live cursor coordinates for the status bar, expressed in the current UCS.
 *
 * {@link AcEdBaseView} mouse events stay in WCS; display numbers go through
 * {@link AcApUcsService.wcsToUcs}.
 */
export function useCurrentPos(view: AcEdBaseView) {
  const wcsX = ref(0)
  const wcsY = ref(0)
  const wcsZ = ref<number | undefined>()
  /** Bumped on UCS change so computed display re-projects the last WCS sample. */
  const ucsEpoch = ref(0)

  function update(event: AcEdMouseEventArgs) {
    wcsX.value = event.x
    wcsY.value = event.y
    update3dPosition()
  }

  function update3dPosition() {
    const point = view.cursorPosition3d()
    if (!point) {
      const flatPoint = view.screenToWorld(view.curMousePos)
      wcsX.value = flatPoint.x
      wcsY.value = flatPoint.y
      wcsZ.value = undefined
      return
    }
    wcsX.value = point.x
    wcsY.value = point.y
    wcsZ.value = point.z ?? 0
  }

  function onViewChanged() {
    if (view.hasCursorPos) update3dPosition()
  }

  function onUcsChanged() {
    ucsEpoch.value++
  }

  onMounted(() => {
    view.events.mouseMove.addEventListener(update)
    view.events.viewChanged.addEventListener(onViewChanged)
    AcApUcsService.events.ucsChanged.addEventListener(onUcsChanged)
  })
  onUnmounted(() => {
    view.events.mouseMove.removeEventListener(update)
    view.events.viewChanged.removeEventListener(onViewChanged)
    AcApUcsService.events.ucsChanged.removeEventListener(onUcsChanged)
  })

  const display = computed(() => {
    void ucsEpoch.value
    return AcApUcsService.wcsToUcs({
      x: wcsX.value,
      y: wcsY.value,
      z: wcsZ.value ?? 0
    })
  })

  const x = computed(() => display.value.x)
  const y = computed(() => display.value.y)
  const z = computed(() => display.value.z)
  const text = computed(() =>
    wcsZ.value === undefined
      ? formatCoordinatePair(x.value, y.value)
      : formatCoordinateTriple(x.value, y.value, z.value)
  )

  return { x, y, z, text }
}
