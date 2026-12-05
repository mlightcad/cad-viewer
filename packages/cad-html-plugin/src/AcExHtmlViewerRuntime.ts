import type { AcExHtmlPackageManifest } from '@mlightcad/cad-html-core'
import type {
  AcExHtmlExtents,
  AcExHtmlHostCommand,
  AcExHtmlHostState,
  AcExHtmlLayoutSnapshot,
  AcExHtmlLineBatch,
  AcExHtmlMeshBatch,
  AcExHtmlSnapshot,
  AcExHtmlViewerMode
} from '@mlightcad/cad-html-core'
import { acexHtmlLayoutBackground } from '@mlightcad/cad-html-core'
import { acexHtmlDecodeChunkPayload } from '@mlightcad/cad-html-core'
import { acexHtmlSetDocsBaseUrl } from '@mlightcad/cad-html-core'
import {
  acexHtmlCreateAccessKey,
  acexHtmlDecryptSnapshotPayload,
  acexHtmlIsAccessExpired,
  acexHtmlParseAccessManifest
} from '@mlightcad/cad-html-core'
import { acexHtmlParseBinaryEncoding } from '@mlightcad/cad-html-core'
import {
  acexHtmlCreateDomEmbeddedPackageFetch,
  acexHtmlDecryptEmbeddedManifest,
  acexHtmlParseEmbeddedPackageConfig
} from '@mlightcad/cad-html-core'
import {
  acexHtmlDetectLocale,
  AcExHtmlI18n,
  acexHtmlNormalizeHostBridgeConfig
} from '@mlightcad/cad-html-core'
import { AcExHtmlIcons } from '@mlightcad/cad-html-core'
import {
  ACEX_PACKAGE_DIRECTORY_ORIGIN,
  acexHtmlChooseInitialManifestHref,
  acexHtmlGlobalFetch,
  acexHtmlProbePackageManifest,
  acexHtmlResolveViewerManifestUrl
} from '@mlightcad/cad-html-core'
import {
  ACEX_HTML_CAMERA_NEAR,
  ACEX_HTML_DEFAULT_DEPTH_HALF,
  type AcExHtmlBatchExtentEntry,
  acexHtmlCollectLayoutBatchExtentEntries,
  acexHtmlComputeIntelligentExtentsFromBatchEntries,
  acexHtmlComputeLayerExtentsMap,
  acexHtmlCreateEmptyDepthRange,
  acexHtmlExpandDepthRangeFromBatches,
  acexHtmlFitOrthographicDepthRange,
  type AcExHtmlMutableDepthRange,
  acexHtmlResolveLayoutFallbackExtents,
  acexHtmlResolveLayoutViewExtents
} from '@mlightcad/cad-html-core'
import {
  ACEX_GEOMETRY_CHUNK_FETCH_CONCURRENCY,
  acexHtmlCreateOrderedBytePrefetcher,
  acexHtmlLoadPackageLayoutOsnap,
  acexHtmlResolveChunkUrl,
  acexHtmlSnapshotSkeletonFromManifest
} from '@mlightcad/cad-html-core'
import {
  AcExHtmlCameraZoomUniform,
  acexHtmlCreateViewerLineMaterial,
  acexHtmlCreateViewerMeshMaterial,
  acexHtmlCreateViewerPointsMaterial
} from '@mlightcad/cad-html-core'
import {
  acexHtmlDecodeSnapshotFromCompressedBytes,
  acexHtmlSnapshotPayloadToCompressedBytes
} from '@mlightcad/cad-html-core'
import { ACEX_MAX_COMPRESSED_BYTES } from '@mlightcad/cad-html-core'
import { accmYieldForPaint, FLOAT_TOL, log } from '@mlightcad/data-model'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js'
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js'
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js'

import {
  AcExCommandSessionPanel,
  type AcExCommandSessionUiState
} from './AcExCommandSessionPanel.js'
import { acexCssTopLeftRectToGl, acexWcsBoxToCssRect } from './AcExCssRect.js'
import {
  ACEX_HTML_MAX_PASSWORD_ATTEMPTS,
  lockAcExHtmlAccessGate,
  promptAcExHtmlAccessPassword,
  showAcExHtmlAccessExpired
} from './AcExHtmlAccessGate.js'
import {
  acexHtmlIsPhoneLayout,
  setupAcExHtmlDrawerSheets
} from './AcExHtmlDrawerSheet.js'
import { setupAcExHtmlExpiryMonitor } from './AcExHtmlExpiryUi.js'
import {
  AcExHtmlHostBridgeError,
  setupAcExHtmlHostBridge
} from './AcExHtmlHostBridge.js'
import {
  type AcExHtmlMainToolbarController,
  type AcExHtmlMainToolbarHandlers,
  setupAcExHtmlMainToolbar
} from './AcExHtmlMainToolbar.js'
import { setupAcExHtmlMeasurePanel } from './AcExHtmlMeasurePanel.js'
import { setupAcExHtmlMeasureSettings } from './AcExHtmlMeasureSettings.js'
import { acexHtmlMouseButtons } from './AcExHtmlMouseButtons.js'
import {
  AcExHtmlMouseSettings,
  acexHtmlReadMouseBindings
} from './AcExHtmlMouseSettings.js'
import { setupAcExHtmlNavTools } from './AcExHtmlNavTools.js'
import {
  acexHtmlCacheOrbitBounds,
  acexHtmlComputeOrbitBounds,
  acexHtmlFitOrbitCamera,
  acexHtmlFitOrbitDepth
} from './AcExHtmlOrbitCamera.js'
import { promptAcExHtmlPackageSource } from './AcExHtmlPackageSourceGate.js'
import { setupAcExHtmlReviewPanel } from './AcExHtmlReviewPanel.js'
import {
  type AcExHtmlShortCutSelectionContext,
  acexOpenHtmlSelectionColor,
  acexOpenHtmlSelectionTextHeight,
  acexSyncHtmlShortCutSelection
} from './AcExHtmlShortCutSelection.js'
import { setupAcExHtmlShortCutToolbar } from './AcExHtmlShortCutToolbar.js'
import {
  acapMatchesMouseConfirm,
  acapMatchesMouseSelection,
  type AcApMouseBindings,
  acapRegisterHtmlViewerControlsI18n,
  acapResolveMouseNavigation,
  AcApViewCubeCompassController,
  AcApViewCubeCompassOverlay,
  type AcApViewCubeOrientation,
  acedClearDomSelection,
  acedGuardCanvasTouchCallout
} from './AcExHtmlSimpleViewerUi.js'
import {
  type AcExIdlePointerHost,
  acexIdlePointerStrategy
} from './AcExIdlePointerStrategy.js'
import { AcExMarkupController } from './AcExMarkup.js'
import { AcExMeasureController } from './AcExMeasurement.js'
import {
  acexBindMobileSnapLoupe,
  acexHideMobileSnapLoupe,
  acexRefreshMobileSnapLoupe,
  acexSetMobileSnapLoupePreciseCapture
} from './AcExMobileSnapLoupe.js'
import {
  type AcExCircleOrArcNearHit,
  AcExOsnapIndex,
  estimateOsnapRebuildWork
} from './AcExOsnap.js'
import { AcExOsnapMarker } from './AcExOsnapMarker.js'
import {
  computeOnscreenPaperViewportPass,
  computeViewportCamera,
  findDrillThroughViewport,
  modelPointToPaper,
  paperPointToModel,
  snapshotHasPaperViewports,
  viewportPaperToModelScale
} from './AcExPaperViewport.js'
import { acexSelectionModeFromDrag } from './AcExSelectionBox.js'
import { setupAcExSessionDrawStyle } from './AcExSessionDrawStyle.js'
import { createAcExSessionHistory } from './AcExSessionHistory.js'
import {
  acexHideSimulatedMouseCursor,
  acexRefreshSimulatedMouseCursor
} from './AcExSimulatedMouseCursor.js'
import {
  ACEX_SNAP_LOUPE_INSET_PX,
  ACEX_SNAP_LOUPE_SIZE_PX,
  ACEX_SNAP_LOUPE_ZOOM,
  AcExSnapLoupe
} from './AcExSnapLoupe.js'
import {
  acexIsSimulatedMouseEnabled,
  acexSetSimulatedMouseEnabled,
  type AcExTouchPickHudHost,
  acexTouchPickStrategy
} from './AcExTouchPickStrategy.js'
import {
  acexShouldIgnoreCompatMouse,
  acexSinkFollowingClick,
  AcExTouchPointSession
} from './AcExTouchPointSession.js'
import { acexMaybeShowTouchPointTutorial } from './AcExTouchPointTutorial.js'
import {
  acexHtmlWithAllLayerGroupsVisible,
  assignLayoutGeometryFrom,
  layoutHasBatchGeometry,
  releaseInactiveLayoutBatchBuffers,
  releaseLayerGroupsGeometryCpuArrays,
  releaseLayoutBatchBuffers,
  releaseSnapshotBatchBuffers,
  releaseSnapshotOsnapCatalogs,
  removeSnapshotElement
} from './AcExViewerMemory.js'

/** Matches {@link AcTrBaseView} orthographic half-height in world units. */
const ACEX_CAMERA_FRUSTUM = 400
/**
 * Default camera Z / half-depth band. Matches {@link ACEX_HTML_DEFAULT_DEPTH_HALF}.
 * Elevated geometry grows the band via {@link acexHtmlFitOrthographicDepthRange}.
 */
const ACEX_CAMERA_DISTANCE = ACEX_HTML_DEFAULT_DEPTH_HALF

function hideLoading(): void {
  const loading = document.getElementById('mlcad-loading')
  if (!loading) return
  // Keep the node so the access/expiry gate can be shown again after open.
  loading.classList.add('mlcad-loading--done')
}

function showViewerError(message: string): void {
  const loading = document.getElementById('mlcad-loading')
  if (!loading) return
  loading.replaceChildren()
  const box = document.createElement('div')
  box.style.cssText =
    'padding:24px;color:#e8eaed;text-align:center;max-width:480px;line-height:1.5'
  box.textContent = message
  loading.appendChild(box)
  loading.classList.remove('mlcad-loading--done')
}

/**
 * Set by {@link bootstrap} once `render` exists so async IMAGE/OLE textures can
 * force a frame after decode (mesh materials start at opacity 0).
 */
let requestViewerTextureRepaint: (() => void) | null = null

/** Fallback when view mode omits the footer status bar. */
function createHiddenStatusSink(): HTMLElement {
  const el = document.createElement('div')
  el.hidden = true
  el.setAttribute('aria-hidden', 'true')
  return el
}

/** Keeps `#mlcad-status-bar` hidden when empty so it does not reserve chrome. */
function wireStatusBarVisibility(el: HTMLElement): void {
  const sync = () => {
    el.hidden = !el.textContent?.trim()
  }
  sync()
  const observer = new MutationObserver(sync)
  observer.observe(el, {
    characterData: true,
    childList: true,
    subtree: true
  })
}

const ACEX_HTML_THEME_STORAGE_KEY = 'mlcad-html-theme'

type AcExHtmlTheme = 'dark' | 'light'

function loadStoredTheme(): AcExHtmlTheme {
  try {
    const raw = localStorage.getItem(ACEX_HTML_THEME_STORAGE_KEY)
    if (raw === 'light' || raw === 'dark') return raw
  } catch {
    /* private mode */
  }
  return 'dark'
}

function applyHtmlTheme(theme: AcExHtmlTheme): void {
  document.documentElement.setAttribute('data-mlcad-theme', theme)
  try {
    localStorage.setItem(ACEX_HTML_THEME_STORAGE_KEY, theme)
  } catch {
    /* private mode */
  }
  const btn = document.getElementById('mlcad-theme-btn')
  if (!btn) return
  const icon = btn.querySelector('.mlcad-tool-btn-icon')
  const label = btn.querySelector('.mlcad-tool-btn-label')
  // Match cad-simple-ui-plugin: show the current theme icon; the label is the
  // action (switch to the other theme).
  const nextKey = theme === 'light' ? 'toolbar.themeLight' : 'toolbar.themeDark'
  const nextIcon =
    theme === 'light' ? AcExHtmlIcons.themeLight : AcExHtmlIcons.themeDark
  const nextTitle = theme === 'light' ? 'Light' : 'Dark'
  if (icon) icon.innerHTML = nextIcon
  btn.setAttribute('data-i18n-key', nextKey)
  btn.setAttribute('data-i18n-attr', 'title aria-label')
  btn.setAttribute('title', nextTitle)
  btn.setAttribute('aria-label', nextTitle)
  if (label) {
    label.setAttribute('data-i18n-key', nextKey)
    label.setAttribute('data-i18n-text', '')
  }
}

/**
 * Syncs the simulated-mouse settings button label / active class with the
 * persisted preference.
 *
 * @param enabled - Current preference value.
 * @param i18n - Active i18n instance used to refresh visible labels.
 */
function syncSimulatedMouseButton(enabled: boolean, i18n: AcExHtmlI18n): void {
  const btn = document.getElementById('mlcad-simulated-mouse-btn')
  if (!btn) return
  const key = enabled ? 'toolbar.simulatedMouseOn' : 'toolbar.simulatedMouseOff'
  btn.classList.toggle('active', enabled)
  btn.setAttribute('data-i18n-key', key)
  btn.setAttribute('data-i18n-attr', 'title aria-label')
  const title = i18n.t(key)
  btn.setAttribute('title', title)
  btn.setAttribute('aria-label', title)
  const label = btn.querySelector('.mlcad-tool-btn-label')
  if (label) {
    label.setAttribute('data-i18n-key', key)
    label.setAttribute('data-i18n-text', '')
    label.textContent = title
  }
}

/** Luminance heuristic matching live-viewer black/white background toggles. */
function isLightRgb(hex: number): boolean {
  const r = (hex >> 16) & 0xff
  const g = (hex >> 8) & 0xff
  const b = hex & 0xff
  return (r * 299 + g * 587 + b * 114) / 1000 >= 128
}

function invertNearBlackWhite(hex: number): number | null {
  const r = (hex >> 16) & 0xff
  const g = (hex >> 8) & 0xff
  const b = hex & 0xff
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  // Near grayscale extremes only (ACI 7 / black ink).
  if (max - min > 16) return null
  if (max <= 40) return 0xffffff
  if (min >= 215) return 0x000000
  return null
}

function flipColorValue(color: THREE.Color | undefined): void {
  if (!color?.getHex) return
  const next = invertNearBlackWhite(color.getHex())
  if (next != null) color.setHex(next)
}

function flipMaterialColor(material: THREE.Material): void {
  const colorMats = material as THREE.MeshBasicMaterial & {
    color?: THREE.Color
    map?: THREE.Texture | null
    uniforms?: {
      u_color?: { value: THREE.Color }
      u_startColor?: { value: THREE.Color }
      u_endColor?: { value: THREE.Color }
    }
  }
  // Image and OLE rasters stay white so the texture is not tinted.
  if (colorMats.map) return
  flipColorValue(colorMats.color)
  const uniforms = colorMats.uniforms
  if (!uniforms) return
  // Skip when u_color is the same Color already inverted above.
  if (uniforms.u_color?.value !== colorMats.color) {
    flipColorValue(uniforms.u_color?.value)
  }
  // Gradient hatches store the two ends separately from u_color.
  flipColorValue(uniforms.u_startColor?.value)
  flipColorValue(uniforms.u_endColor?.value)
}

function flipNearBlackWhiteMaterials(root: THREE.Object3D): void {
  root.traverse(obj => {
    const mat = (obj as THREE.Mesh).material
    if (!mat) return
    if (Array.isArray(mat)) {
      for (const m of mat) flipMaterialColor(m)
    } else {
      flipMaterialColor(mat)
    }
  })
}

/**
 * Opens a self-contained HTML that embeds progressive ACEX chunks
 * (`#mlcad-package` with `mode: "embedded"`).
 *
 * Chunk `<script>` nodes stay in the document; bytes are re-read on demand
 * so open does not decode every gzip payload into a resident Map / IndexedDB.
 */
async function openAcExHtmlEmbeddedPackageSession(
  packageEl: HTMLElement,
  i18n: AcExHtmlI18n
): Promise<{
  manifest: AcExHtmlPackageManifest
  decryptKey: CryptoKey | null
  expiresAt: number | null
} | null> {
  const config = acexHtmlParseEmbeddedPackageConfig(packageEl.textContent)
  if (!config) {
    showViewerError(
      i18n.t('status.loadFailed', { error: 'Invalid embedded package.' })
    )
    return null
  }

  const accessEl = document.getElementById('mlcad-access')
  const access = acexHtmlParseAccessManifest(accessEl?.textContent)
  const expiresAt = access?.expiresAt ?? null

  if (access && acexHtmlIsAccessExpired(access)) {
    showAcExHtmlAccessExpired(i18n, expiresAt)
    return null
  }

  let manifest: AcExHtmlPackageManifest | null = null
  let decryptKey: CryptoKey | null = null

  if (config.encrypted) {
    if (!access?.encrypted || !access.salt) {
      showViewerError(
        i18n.t('status.loadFailed', { error: 'Missing access metadata.' })
      )
      return null
    }

    let failedAttempts = 0
    let pendingError: 'access.wrongPassword' | undefined

    while (failedAttempts < ACEX_HTML_MAX_PASSWORD_ATTEMPTS) {
      try {
        const password = await promptAcExHtmlAccessPassword(i18n, {
          errorKey: pendingError,
          expiresAt
        })
        pendingError = undefined
        try {
          const { key } = await acexHtmlCreateAccessKey(password, access.salt)
          manifest = await acexHtmlDecryptEmbeddedManifest(
            config.encryptedManifest,
            key
          )
          decryptKey = key
          break
        } catch {
          failedAttempts++
          if (failedAttempts >= ACEX_HTML_MAX_PASSWORD_ATTEMPTS) {
            lockAcExHtmlAccessGate(i18n)
            return null
          }
          pendingError = 'access.wrongPassword'
        }
      } catch {
        return null
      }
    }
    if (!manifest || !decryptKey) {
      return null
    }
  } else {
    manifest = config.manifest
  }

  return {
    manifest,
    decryptKey,
    expiresAt
  }
}

/**
 * Resolves a multi-file package session for generic `viewer.html`:
 * query `?manifest=` / `?acex=` → config → sibling `drawing.acex.json` →
 * folder / URL picker when the default file is missing.
 */
async function openAcExHtmlPackageSession(options: {
  pageUrl: string
  search: string
  configManifestUrl?: string
  i18n: AcExHtmlI18n
}): Promise<{
  manifest: AcExHtmlPackageManifest
  manifestUrl: string
  fetchImpl: typeof fetch
} | null> {
  const { i18n } = options
  const initial = acexHtmlChooseInitialManifestHref({
    search: options.search,
    configManifestUrl: options.configManifestUrl
  })

  const tryUrl = async (
    href: string,
    fetchImpl: typeof fetch = acexHtmlGlobalFetch
  ): Promise<
    | { ok: true; manifest: AcExHtmlPackageManifest; manifestUrl: string }
    | { ok: false; reason: 'not-found' | 'invalid' | 'network'; error: Error }
  > => {
    let manifestUrl: string
    try {
      manifestUrl = acexHtmlResolveViewerManifestUrl(href, options.pageUrl)
    } catch (error) {
      return {
        ok: false,
        reason: 'invalid',
        error: error instanceof Error ? error : new Error(String(error))
      }
    }
    const probed = await acexHtmlProbePackageManifest(manifestUrl, fetchImpl)
    if (!probed.ok) {
      return { ok: false, reason: probed.reason, error: probed.error }
    }
    return { ok: true, manifest: probed.manifest, manifestUrl }
  }

  const first = await tryUrl(initial.href)
  if (first.ok) {
    return {
      manifest: first.manifest,
      manifestUrl: first.manifestUrl,
      fetchImpl: acexHtmlGlobalFetch
    }
  }

  // Query / explicit URL failures are fatal (show error, no picker).
  if (initial.fromQuery || first.reason === 'invalid') {
    const message =
      first.reason === 'invalid'
        ? i18n.t('package.invalidManifest', { error: first.error.message })
        : i18n.t('package.loadFailed', { error: first.error.message })
    showViewerError(message)
    return null
  }

  // Sibling default missing → let the user pick a folder or paste a URL.
  let gateErrorKey:
    | 'package.manifestNotFound'
    | 'package.invalidManifest'
    | 'package.folderMissingManifest'
    | 'package.loadFailed'
    | undefined = 'package.manifestNotFound'
  let gateErrorMessage: string | undefined

  for (;;) {
    let choice: Awaited<ReturnType<typeof promptAcExHtmlPackageSource>>
    try {
      choice = await promptAcExHtmlPackageSource(i18n, {
        errorKey: gateErrorKey,
        errorMessage: gateErrorMessage
      })
    } catch {
      showViewerError(i18n.t('package.manifestNotFound'))
      return null
    }

    if (choice.kind === 'url') {
      const loaded = await tryUrl(choice.href)
      if (loaded.ok) {
        return {
          manifest: loaded.manifest,
          manifestUrl: loaded.manifestUrl,
          fetchImpl: acexHtmlGlobalFetch
        }
      }
      gateErrorKey =
        loaded.reason === 'invalid'
          ? 'package.invalidManifest'
          : 'package.loadFailed'
      gateErrorMessage = i18n.t(gateErrorKey, {
        error: loaded.error.message
      })
      continue
    }

    const loaded = await tryUrl(choice.manifestUrl, choice.fetchImpl)
    if (loaded.ok) {
      return {
        manifest: loaded.manifest,
        manifestUrl: loaded.manifestUrl,
        fetchImpl: choice.fetchImpl
      }
    }
    gateErrorKey =
      loaded.reason === 'invalid'
        ? 'package.invalidManifest'
        : 'package.loadFailed'
    gateErrorMessage = i18n.t(gateErrorKey, {
      error: loaded.error.message
    })
  }
}

function bootstrap(): void {
  void accmYieldForPaint().then(() => startViewer())
}

async function resolveSnapshotPayload(
  snapshotEl: HTMLElement,
  i18n: AcExHtmlI18n
): Promise<{ payload: string; expiresAt: number | null } | null> {
  const accessEl = document.getElementById('mlcad-access')
  const manifest = acexHtmlParseAccessManifest(accessEl?.textContent)
  const expiresAt = manifest?.expiresAt ?? null

  if (manifest && acexHtmlIsAccessExpired(manifest)) {
    showAcExHtmlAccessExpired(i18n, expiresAt)
    return null
  }

  const payload = snapshotEl.textContent?.trim() ?? ''

  if (!manifest?.encrypted) {
    return { payload, expiresAt }
  }

  if (!manifest.salt) {
    showViewerError(
      i18n.t('status.loadFailed', { error: 'Missing access metadata.' })
    )
    return null
  }

  let failedAttempts = 0
  let pendingError: 'access.wrongPassword' | undefined

  while (failedAttempts < ACEX_HTML_MAX_PASSWORD_ATTEMPTS) {
    try {
      const password = await promptAcExHtmlAccessPassword(i18n, {
        errorKey: pendingError,
        expiresAt
      })
      pendingError = undefined
      try {
        const encoding = acexHtmlParseBinaryEncoding(
          snapshotEl.getAttribute('type')
        )
        return {
          payload: await acexHtmlDecryptSnapshotPayload(
            password,
            payload,
            manifest.salt,
            encoding
          ),
          expiresAt
        }
      } catch {
        failedAttempts++
        if (failedAttempts >= ACEX_HTML_MAX_PASSWORD_ATTEMPTS) {
          lockAcExHtmlAccessGate(i18n)
          return null
        }
        pendingError = 'access.wrongPassword'
      }
    } catch {
      return null
    }
  }

  return null
}

async function startViewer(): Promise<void> {
  const root = document.getElementById('mlcad-root')
  const snapshotEl = document.getElementById('mlcad-snapshot')
  const packageEl = document.getElementById('mlcad-package')
  if (!root || (!snapshotEl && !packageEl)) {
    hideLoading()
    return
  }

  const i18n = new AcExHtmlI18n(acexHtmlDetectLocale())
  i18n.applyToDocument()

  const statusEl =
    document.getElementById('mlcad-status-bar') ?? createHiddenStatusSink()
  wireStatusBarVisibility(statusEl)

  let snapshot: AcExHtmlSnapshot
  let expiresAt: number | null = null
  /** Gzip ACEX retained for monolithic multi-layout CPU rehydrate after release. */
  let monolithicCompressed: Uint8Array | null = null
  let packageSession: {
    manifest: AcExHtmlPackageManifest
    manifestUrl: string
    fetchImpl: typeof fetch
    loadedLayouts: Set<string>
    loadedOsnapLayouts: Set<string>
  } | null = null
  /** Embedded progressive package pending fetch wiring after layout flags. */
  let pendingEmbedded: {
    manifest: AcExHtmlPackageManifest
    decryptKey: CryptoKey | null
    expiresAt: number | null
  } | null = null

  try {
    if (packageEl) {
      const rawConfig = packageEl.textContent?.trim() || '{}'
      let packageMode: string | undefined
      try {
        packageMode = (JSON.parse(rawConfig) as { mode?: string }).mode
      } catch {
        packageMode = undefined
      }

      if (packageMode === 'embedded') {
        const opened = await openAcExHtmlEmbeddedPackageSession(packageEl, i18n)
        if (!opened) {
          return
        }
        snapshot = acexHtmlSnapshotSkeletonFromManifest(opened.manifest)
        expiresAt = opened.expiresAt
        pendingEmbedded = opened
        removeSnapshotElement(packageEl)
      } else {
        const config = JSON.parse(rawConfig) as {
          manifestUrl?: string
        }
        const opened = await openAcExHtmlPackageSession({
          pageUrl: window.location.href,
          search: window.location.search,
          configManifestUrl: config.manifestUrl,
          i18n
        })
        if (!opened) {
          return
        }
        snapshot = acexHtmlSnapshotSkeletonFromManifest(opened.manifest)
        packageSession = {
          manifest: opened.manifest,
          manifestUrl: opened.manifestUrl,
          fetchImpl: opened.fetchImpl,
          loadedLayouts: new Set(),
          loadedOsnapLayouts: new Set()
        }
        removeSnapshotElement(packageEl)
      }
    } else if (snapshotEl) {
      const resolved = await resolveSnapshotPayload(snapshotEl, i18n)
      if (!resolved) {
        return
      }
      expiresAt = resolved.expiresAt
      // Retain gzip so layouts can be rehydrated after CPU release on switch.
      monolithicCompressed = acexHtmlSnapshotPayloadToCompressedBytes(
        resolved.payload,
        snapshotEl.getAttribute('type') ?? undefined
      )
      snapshot = acexHtmlDecodeSnapshotFromCompressedBytes(monolithicCompressed)
      removeSnapshotElement(snapshotEl)
    } else {
      hideLoading()
      return
    }
  } catch (error) {
    showViewerError(i18n.t('status.loadFailed', { error: String(error) }))
    return
  }

  const viewerMode: AcExHtmlViewerMode = snapshot.meta.viewerMode ?? 'measure'
  const enable3DNavigation = snapshot.meta.enable3DNavigation === true
  const measureEnabled = viewerMode === 'measure'

  if (snapshot.meta.docsBaseUrl) {
    acexHtmlSetDocsBaseUrl(snapshot.meta.docsBaseUrl)
  }

  const grip = snapshot.meta.grip
  root.style.setProperty('--ml-ui-grip-size', `${grip?.size ?? 8}px`)
  root.style.setProperty('--ml-ui-grip-normal', grip?.colorCss ?? '#0080ff')
  root.style.setProperty('--ml-ui-grip-hot', grip?.hotColorCss ?? '#ff0000')

  applyHtmlTheme(loadStoredTheme())
  syncSimulatedMouseButton(acexIsSimulatedMouseEnabled(), i18n)
  i18n.applyToDocument()
  acapRegisterHtmlViewerControlsI18n(i18n.locale)
  let mouseBindings = acexHtmlReadMouseBindings(error => {
    log.warn('Unable to load HTML viewer mouse bindings', error)
    statusEl.textContent = i18n.t('mouseBindings.storageError')
  })

  const initialLayout =
    snapshot.layouts.find(l => l.btrId === snapshot.activeLayoutBtrId) ??
    snapshot.layouts[0]
  if (!initialLayout) {
    showViewerError(i18n.t('status.noLayout'))
    return
  }
  let layout = initialLayout

  /**
   * Last-resort box for a layout with neither geometry nor an export-time fit
   * box. See {@link acexHtmlResolveLayoutFallbackExtents} for why the active layout
   * prefers `meta.viewExtents`.
   */
  const fallbackExtentsForLayout = (
    target: AcExHtmlLayoutSnapshot
  ): AcExHtmlExtents => acexHtmlResolveLayoutFallbackExtents(target, snapshot)

  const layerVisible = new Map(
    snapshot.layers.map(layer => [layer.name, layer.visible])
  )

  const canvasHost = document.getElementById('mlcad-canvas-host') ?? root
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  canvasHost.insertBefore(renderer.domElement, canvasHost.firstChild)
  // Block iOS Safari Copy / selection callout on long-press so the snap loupe wins.
  // Page-lifetime canvas: no dispose path; listeners end with document unload.
  acedGuardCanvasTouchCallout(renderer.domElement, canvasHost)

  const scene = new THREE.Scene()
  const originalBackground = snapshot.meta.background >>> 0
  const spaceMode = snapshot.meta.backgroundMode === 'space'
  let backgroundSwapped = false
  /** Model materials are inverted from the colors baked at export. */
  let modelInkFlipped = false
  /** Paper materials are inverted from the colors baked at export. */
  let paperInkFlipped = false
  scene.background = new THREE.Color(originalBackground)

  const getCanvasSize = () => ({
    width: canvasHost.clientWidth || window.innerWidth,
    height: canvasHost.clientHeight || window.innerHeight
  })

  const { width: initialWidth, height: initialHeight } = getCanvasSize()
  let is3DOrbitEnabled = false
  const readiness = { geometry: false, osnap: false }
  let viewCube: AcApViewCubeCompassController | null = null
  let viewCubeOverlay: AcApViewCubeCompassOverlay | null = null
  let resetOrbitControlsFn: (() => void) | null = null
  const orbitSceneSphere = new THREE.Sphere()
  let saved2DView: {
    centerX: number
    centerY: number
    zoom: number
    navMode: 'select' | 'pan' | 'zoom-window'
  } | null = null
  const camera = new THREE.OrthographicCamera(
    -initialWidth / 2,
    initialWidth / 2,
    initialHeight / 2,
    -initialHeight / 2,
    ACEX_HTML_CAMERA_NEAR,
    2 * ACEX_CAMERA_DISTANCE
  )
  camera.position.set(0, 0, ACEX_CAMERA_DISTANCE)
  camera.up.set(0, 1, 0)
  camera.updateProjectionMatrix()

  const controls = createOrbitControls(
    camera,
    renderer.domElement,
    mouseBindings
  )
  const orbitCamera = new THREE.OrthographicCamera(
    -initialWidth / 2,
    initialWidth / 2,
    initialHeight / 2,
    -initialHeight / 2,
    ACEX_HTML_CAMERA_NEAR,
    2 * ACEX_CAMERA_DISTANCE
  )
  orbitCamera.up.set(0, 0, 1)
  let orbitControls = new OrbitControls(orbitCamera, renderer.domElement)
  orbitControls.enabled = false
  orbitControls.enableDamping = false
  orbitControls.zoomSpeed = 5
  orbitControls.zoomToCursor = true
  orbitControls.mouseButtons = acexHtmlMouseButtons(mouseBindings, '3d', true)
  orbitControls.touches = {
    ONE: THREE.TOUCH.ROTATE,
    TWO: THREE.TOUCH.DOLLY_PAN
  }

  const modelLayout = snapshot.layouts.find(item => item.isModelSpace)
  const hasPaperViewports = snapshotHasPaperViewports(snapshot.layouts)

  if (pendingEmbedded) {
    const embeddedFetch = acexHtmlCreateDomEmbeddedPackageFetch({
      manifest: pendingEmbedded.manifest,
      decryptKey: pendingEmbedded.decryptKey
    })
    packageSession = {
      manifest: pendingEmbedded.manifest,
      manifestUrl: embeddedFetch.manifestUrl,
      fetchImpl: embeddedFetch.fetchImpl,
      loadedLayouts: new Set(),
      loadedOsnapLayouts: new Set()
    }
    pendingEmbedded = null
  }

  const paperLayerGroups = new Map<string, THREE.Group>()
  const modelLayerGroups = new Map<string, THREE.Group>()
  const paperWideLineMaterials: LineMaterial[] = []
  const modelWideLineMaterials: LineMaterial[] = []
  const wideLineResolution = new THREE.Vector2(initialWidth, initialHeight)

  const paperRoot = new THREE.Group()
  paperRoot.name = 'paper-space'
  const modelRoot = new THREE.Group()
  modelRoot.name = 'model-space'
  const modelScene = new THREE.Scene()
  const viewportCamera = new THREE.OrthographicCamera(
    -1,
    1,
    1,
    -1,
    ACEX_HTML_CAMERA_NEAR,
    2 * ACEX_CAMERA_DISTANCE
  )
  viewportCamera.position.z = ACEX_CAMERA_DISTANCE
  viewportCamera.up.set(0, 1, 0)
  /** Orthographic camera used only for the snap-loupe scissor pass. */
  const loupeCamera = new THREE.OrthographicCamera(
    -1,
    1,
    1,
    -1,
    ACEX_HTML_CAMERA_NEAR,
    2 * ACEX_CAMERA_DISTANCE
  )
  loupeCamera.position.z = ACEX_CAMERA_DISTANCE
  loupeCamera.up.set(0, 1, 0)

  /**
   * Grow-only WCS Z of loaded batches. Survey contours / elevation labels sit
   * at their real height; a fixed ±500 band clips them (same bug fixed in
   * cad-simple-viewer by `AcTrCamera.fitDepthRange`).
   */
  const geometryDepthRange: AcExHtmlMutableDepthRange =
    acexHtmlCreateEmptyDepthRange()

  const fitCamerasDepth = () => {
    const { min, max } = geometryDepthRange
    acexHtmlFitOrthographicDepthRange(camera, min, max)
    acexHtmlFitOrthographicDepthRange(viewportCamera, min, max)
    acexHtmlFitOrthographicDepthRange(loupeCamera, min, max)
  }
  const savedViewportBox = new THREE.Vector4()
  /** DOM chrome (border and OSNAP glyph) for the snap loupe. */
  const snapLoupe = new AcExSnapLoupe(canvasHost)
  /** Last client sample while the loupe is visible; `null` when hidden. */
  let loupeSample: { clientX: number; clientY: number } | null = null

  const getOrCreateLayerGroup = (
    groups: Map<string, THREE.Group>,
    parent: THREE.Object3D,
    layerName: string
  ): THREE.Group => {
    let group = groups.get(layerName)
    if (!group) {
      group = new THREE.Group()
      group.name = layerName
      group.visible = layerVisible.get(layerName) !== false
      groups.set(layerName, group)
      parent.add(group)
    }
    return group
  }

  const appendBatchesToScene = (
    lineBatches: AcExHtmlLineBatch[],
    meshBatches: AcExHtmlMeshBatch[],
    groups: Map<string, THREE.Group>,
    parent: THREE.Object3D,
    materials: LineMaterial[]
  ) => {
    // Scan before GPU upload / CPU release so elevated Z survives for depth fit.
    acexHtmlExpandDepthRangeFromBatches(
      geometryDepthRange,
      lineBatches,
      meshBatches
    )
    const created: THREE.Object3D[] = []
    for (const batch of lineBatches) {
      const object = createLineObject(batch, materials, wideLineResolution)
      if (!object) continue
      getOrCreateLayerGroup(groups, parent, batch.layer).add(object)
      created.push(object)
    }
    for (const batch of meshBatches) {
      const object = batch.points
        ? createPointObject(batch)
        : createMeshObject(batch)
      if (!object) continue
      getOrCreateLayerGroup(groups, parent, batch.layer).add(object)
      created.push(object)
    }
    const flipped =
      parent === modelRoot
        ? modelInkFlipped
        : parent === paperRoot
          ? paperInkFlipped
          : false
    if (!flipped) return
    for (const object of created) flipNearBlackWhiteMaterials(object)
  }

  const populateLayoutGeometry = (
    next: AcExHtmlLayoutSnapshot,
    groups: Map<string, THREE.Group>,
    parent: THREE.Object3D,
    materials: LineMaterial[]
  ) => {
    appendBatchesToScene(
      next.lineBatches,
      next.meshBatches,
      groups,
      parent,
      materials
    )
  }

  /** Set after {@link render} exists; paints each package chunk as it arrives. */
  let paintPackageChunk: (() => void) | null = null

  const disposeMaterial = (material: THREE.Material) => {
    const textured = material as THREE.MeshBasicMaterial & {
      map?: THREE.Texture | null
    }
    if (textured.map) {
      textured.map.dispose()
      textured.map = null
    }
    material.dispose()
  }

  const disposeObject3D = (object: THREE.Object3D) => {
    object.traverse(child => {
      const mesh = child as THREE.Mesh
      if (mesh.geometry) mesh.geometry.dispose()
      const material = mesh.material
      if (Array.isArray(material)) {
        material.forEach(item => disposeMaterial(item))
      } else if (material) {
        disposeMaterial(material)
      }
    })
  }

  /**
   * Drops CPU batches (+ optional GPU) for a package layout that is no longer
   * on screen so it can be re-fetched later. Model space is kept when paper
   * viewports still need it.
   */
  const unloadPackageLayout = (
    target: AcExHtmlLayoutSnapshot,
    options: { disposeGpu: boolean }
  ) => {
    if (!packageSession) return
    if (options.disposeGpu) {
      clearLayoutSceneGeometry(target)
    }
    releaseLayoutBatchBuffers(target)
    target.osnap = undefined
    packageSession.loadedLayouts.delete(target.btrId)
    packageSession.loadedOsnapLayouts.delete(target.btrId)
  }

  const layoutGpuResident = (target: AcExHtmlLayoutSnapshot): boolean => {
    if (target.isModelSpace) return modelLayerGroups.size > 0
    return paperLayerGroups.size > 0
  }

  const packageLayoutHasChunks = (btrId: string): boolean => {
    if (!packageSession) return false
    const ref = packageSession.manifest.layouts.find(
      item => item.btrId === btrId
    )
    return (ref?.chunkIds.length ?? 0) > 0
  }

  /**
   * True when the layout has no GPU and no CPU batches but a reload source exists.
   */
  const layoutNeedsGeometrySource = (
    target: AcExHtmlLayoutSnapshot
  ): boolean => {
    if (layoutGpuResident(target) || layoutHasBatchGeometry(target)) {
      return false
    }
    if (packageSession) return packageLayoutHasChunks(target.btrId)
    return monolithicCompressed != null
  }

  const rehydrateMonolithicLayout = (target: AcExHtmlLayoutSnapshot): void => {
    if (!monolithicCompressed) return
    const full = acexHtmlDecodeSnapshotFromCompressedBytes(monolithicCompressed)
    const source = full.layouts.find(item => item.btrId === target.btrId)
    if (!source) return
    assignLayoutGeometryFrom(target, source)
  }

  /**
   * Per-batch AABBs captured while CPU positions are resident. Intelligent fit
   * must use this after {@link releaseCpuAfterGpuUpload} clears batches —
   * including model space loaded as a paper-viewport sidecar.
   */
  const batchExtentsByLayout = new Map<string, AcExHtmlBatchExtentEntry[]>()
  const refreshBatchExtentCache = (target: AcExHtmlLayoutSnapshot) => {
    const entries = acexHtmlCollectLayoutBatchExtentEntries(target)
    if (entries.length > 0) {
      batchExtentsByLayout.set(target.btrId, entries)
    }
  }

  /**
   * After GPU upload (+ hybrid OSNAP when measure is on), drop CPU typed arrays.
   * GPU buffers stay; layout switch reloads from package chunks or monolithic gzip.
   *
   * Layers that start off (`visible: false` in the snapshot) sit in invisible
   * THREE groups and are skipped by the first `render()`. Force one upload pass
   * with every layer group visible before releasing CPU arrays.
   */
  const releaseCpuAfterGpuUpload = () => {
    acexHtmlWithAllLayerGroupsVisible(
      [paperLayerGroups, modelLayerGroups],
      () => {
        render()
      }
    )
    // Paint the correct visibility; the upload pass above may have drawn
    // every layer into the framebuffer.
    render()

    // Snapshot every layout that still has CPU batches (active + sidecar model).
    for (const target of snapshot.layouts) {
      refreshBatchExtentCache(target)
    }
    acexHtmlCacheOrbitBounds(modelRoot)
    releaseLayerGroupsGeometryCpuArrays(paperLayerGroups)
    releaseLayerGroupsGeometryCpuArrays(modelLayerGroups)
    releaseSnapshotBatchBuffers(snapshot)
    releaseSnapshotOsnapCatalogs(snapshot)
    // Force ACEO re-fetch when geometry is rehydrated for a later rebuild.
    packageSession?.loadedOsnapLayouts.clear()
  }

  const disposePaperGeometry = () => {
    for (const group of paperLayerGroups.values()) {
      paperRoot.remove(group)
      disposeObject3D(group)
    }
    paperLayerGroups.clear()
    paperWideLineMaterials.length = 0
    paperInkFlipped = false
  }

  const clearLayoutSceneGeometry = (target: AcExHtmlLayoutSnapshot) => {
    if (target.isModelSpace) {
      for (const group of modelLayerGroups.values()) {
        modelRoot.remove(group)
        disposeObject3D(group)
      }
      modelLayerGroups.clear()
      modelWideLineMaterials.length = 0
      modelInkFlipped = false
    } else {
      disposePaperGeometry()
    }
  }

  /**
   * Download window for package chunks. Remote packages fetch up to six
   * chunks in parallel so latency/bandwidth overlap; inflate + GPU upload +
   * paint still consume chunks strictly in `chunkIds` order below, so
   * progressive rendering is unchanged. Embedded / local-directory packages
   * resolve bytes from DOM nodes / an in-memory map (with synchronous base64
   * decode), where a wider window only adds startup jank — keep them serial.
   */
  const packageChunkFetchConcurrency = packageSession?.manifestUrl.startsWith(
    ACEX_PACKAGE_DIRECTORY_ORIGIN
  )
    ? 1
    : ACEX_GEOMETRY_CHUNK_FETCH_CONCURRENCY

  /**
   * Fetches package geometry chunks into `target` batches. When `uploadToGpu` is
   * true, paints each chunk; when false, only restores CPU arrays (hybrid OSNAP)
   * without touching an already-resident GPU scene.
   */
  const fetchPackageLayoutChunks = async (
    target: AcExHtmlLayoutSnapshot,
    options: { uploadToGpu: boolean }
  ): Promise<void> => {
    if (!packageSession) return
    const session = packageSession
    const layoutRef = session.manifest.layouts.find(
      item => item.btrId === target.btrId
    )
    if (!layoutRef) {
      session.loadedLayouts.add(target.btrId)
      return
    }

    const chunkById = new Map(
      session.manifest.chunks.map(chunk => [chunk.id, chunk])
    )
    const chunks = layoutRef.chunkIds
      .map(id => chunkById.get(id))
      .filter((chunk): chunk is NonNullable<typeof chunk> => chunk != null)

    // Parallel download window; bytes may arrive out of order but the
    // prefetcher hands them back in manifest (paint) order.
    const prefetcher = acexHtmlCreateOrderedBytePrefetcher(
      chunks,
      packageChunkFetchConcurrency,
      async chunkRef => {
        const url = acexHtmlResolveChunkUrl(session.manifestUrl, chunkRef.href)
        const response = await session.fetchImpl(url)
        if (!response.ok) {
          throw new Error(`Failed to load geometry chunk (${response.status})`)
        }
        const contentLength = response.headers.get('content-length')
        if (contentLength != null) {
          const declared = Number(contentLength)
          if (
            Number.isFinite(declared) &&
            declared > ACEX_MAX_COMPRESSED_BYTES
          ) {
            throw new Error('Geometry chunk exceeds size limit')
          }
        }
        const buffer = await response.arrayBuffer()
        if (buffer.byteLength > ACEX_MAX_COMPRESSED_BYTES) {
          throw new Error('Geometry chunk exceeds size limit')
        }
        return new Uint8Array(buffer)
      }
    )

    let loadedChunks = 0
    for (;;) {
      const entry = await prefetcher.next()
      if (!entry) {
        break
      }
      statusEl.textContent = i18n.t('status.loadingChunks', {
        loaded: String(loadedChunks),
        total: String(chunks.length)
      })
      const decoded = acexHtmlDecodeChunkPayload(entry.bytes)
      const lineStart = target.lineBatches.length
      const meshStart = target.meshBatches.length
      target.lineBatches.push(...decoded.lineBatches)
      target.meshBatches.push(...decoded.meshBatches)

      if (options.uploadToGpu) {
        const isModel = target.isModelSpace
        appendBatchesToScene(
          target.lineBatches.slice(lineStart),
          target.meshBatches.slice(meshStart),
          isModel ? modelLayerGroups : paperLayerGroups,
          isModel ? modelRoot : paperRoot,
          isModel ? modelWideLineMaterials : paperWideLineMaterials
        )
        // Show this chunk immediately — do not wait for remaining downloads.
        paintPackageChunk?.()
        await accmYieldForPaint()
      }

      loadedChunks += 1
      statusEl.textContent = i18n.t('status.loadingChunks', {
        loaded: String(loadedChunks),
        total: String(chunks.length)
      })
    }

    session.loadedLayouts.add(target.btrId)
  }

  const loadPackageLayoutGeometry = async (
    target: AcExHtmlLayoutSnapshot
  ): Promise<void> => {
    if (!packageSession) return
    // GPU still holds this layout (CPU was released after upload) — do not reload.
    if (
      packageSession.loadedLayouts.has(target.btrId) &&
      (layoutHasBatchGeometry(target) || layoutGpuResident(target))
    ) {
      return
    }
    // CPU was released and GPU torn down — allow a fresh fetch.
    packageSession.loadedLayouts.delete(target.btrId)
    const layoutRef = packageSession.manifest.layouts.find(
      item => item.btrId === target.btrId
    )
    if (!layoutRef) {
      packageSession.loadedLayouts.add(target.btrId)
      return
    }
    clearLayoutSceneGeometry(target)
    target.lineBatches.length = 0
    target.meshBatches.length = 0
    syncBackground()

    try {
      await fetchPackageLayoutChunks(target, { uploadToGpu: true })
    } catch (error) {
      // Drop partial batches and scene objects so a retry cannot duplicate geometry.
      target.lineBatches.length = 0
      target.meshBatches.length = 0
      clearLayoutSceneGeometry(target)
      throw error
    }
  }

  /**
   * Restores CPU line/mesh batches for hybrid OSNAP without disposing GPU meshes
   * that are already on screen (e.g. model space kept for paper viewports).
   */
  const ensureLayoutCpuBatches = async (
    target: AcExHtmlLayoutSnapshot
  ): Promise<void> => {
    if (layoutHasBatchGeometry(target)) return
    if (packageSession && packageLayoutHasChunks(target.btrId)) {
      target.lineBatches.length = 0
      target.meshBatches.length = 0
      try {
        await fetchPackageLayoutChunks(target, { uploadToGpu: false })
      } catch (error) {
        target.lineBatches.length = 0
        target.meshBatches.length = 0
        throw error
      }
      return
    }
    if (monolithicCompressed) {
      rehydrateMonolithicLayout(target)
    }
  }

  /**
   * Downloads OSNAP after geometry is already visible. Multiple ACEO chunks are
   * fetched in parallel; viewing does not depend on this data.
   */
  const loadPackageLayoutOsnap = async (
    target: AcExHtmlLayoutSnapshot
  ): Promise<void> => {
    if (!packageSession || !measureEnabled) {
      return
    }
    // Catalog may have been dropped after hybrid index build (CPU release).
    if (
      packageSession.loadedOsnapLayouts.has(target.btrId) &&
      target.osnap != null
    ) {
      return
    }
    packageSession.loadedOsnapLayouts.delete(target.btrId)
    await acexHtmlLoadPackageLayoutOsnap(
      packageSession.manifest,
      packageSession.manifestUrl,
      target.btrId,
      target,
      {
        fetchImpl: packageSession.fetchImpl,
        fetchConcurrency: packageChunkFetchConcurrency,
        yieldFn: async () => {
          paintPackageChunk?.()
          await accmYieldForPaint()
        },
        onChunk: progress => {
          statusEl.textContent = i18n.t('status.loadingOsnap', {
            loaded: String(progress.loadedChunks),
            total: String(progress.totalChunks)
          })
        }
      }
    )
    packageSession.loadedOsnapLayouts.add(target.btrId)
  }

  /**
   * Canvas color for the layout on screen. `'space'` follows model/paper;
   * the background toggle inverts that natural color.
   */
  const displayBackground = (target: AcExHtmlLayoutSnapshot): number => {
    const natural = acexHtmlLayoutBackground(
      spaceMode ? 'space' : undefined,
      target.isModelSpace,
      originalBackground
    )
    if (!backgroundSwapped) return natural
    return isLightRgb(natural) ? 0x000000 : 0xffffff
  }

  /**
   * Near-black and near-white ink is baked for one canvas per space. When the
   * canvas on screen has the opposite lightness, flip those materials. Batches
   * appended while the flag is set are flipped as they arrive.
   */
  const ensureInk = (isModel: boolean) => {
    const canvas = displayBackground(layout)
    const bake = spaceMode
      ? isModel
        ? 0x000000
        : 0xffffff
      : originalBackground
    const wanted = isLightRgb(bake) !== isLightRgb(canvas)
    const current = isModel ? modelInkFlipped : paperInkFlipped
    const hasGeometry = isModel
      ? modelLayerGroups.size > 0
      : paperLayerGroups.size > 0
    if (hasGeometry && wanted !== current) {
      flipNearBlackWhiteMaterials(isModel ? modelRoot : paperRoot)
    }
    if (isModel) modelInkFlipped = wanted
    else paperInkFlipped = wanted
  }

  const syncBackground = () => {
    scene.background = new THREE.Color(displayBackground(layout))
    ensureInk(true)
    ensureInk(false)
  }

  // Attach roots before any progressive fetch so appended batches are visible.
  if (layout.isModelSpace) {
    scene.add(modelRoot)
  } else {
    scene.add(paperRoot)
    if (hasPaperViewports) {
      modelScene.add(modelRoot)
    }
  }

  syncBackground()

  if (!packageSession) {
    if (modelLayout) {
      populateLayoutGeometry(
        modelLayout,
        modelLayerGroups,
        modelRoot,
        modelWideLineMaterials
      )
    }
    if (!layout.isModelSpace) {
      populateLayoutGeometry(
        layout,
        paperLayerGroups,
        paperRoot,
        paperWideLineMaterials
      )
    }
    // Drop CPU for layouts not needed for first paint (still in gzip).
    const keep = new Set<string>([layout.btrId])
    if (!layout.isModelSpace && hasPaperViewports && modelLayout) {
      keep.add(modelLayout.btrId)
    } else if (layout.isModelSpace && modelLayout) {
      keep.add(modelLayout.btrId)
    }
    releaseInactiveLayoutBatchBuffers(snapshot, keep)
  }

  const layerExtents = acexHtmlComputeLayerExtentsMap(
    layout.lineBatches,
    layout.meshBatches
  )
  /** Per-layout layer extents kept after CPU batch release for layer-zoom. */
  const layerExtentsByLayout = new Map<
    string,
    Map<string, AcExHtmlExtents | null>
  >()
  layerExtentsByLayout.set(layout.btrId, new Map(layerExtents))
  refreshBatchExtentCache(layout)

  let osnapIndex: AcExOsnapIndex | null = null
  let modelOsnapIndex: AcExOsnapIndex | null = null
  let osnapMarker: AcExOsnapMarker | null = null
  let osnapThresholdWcs = 0
  let snapCacheKey = 0
  const recomputeOsnapThresholdWcs = () => {
    if (!measureEnabled) return
    const a = screenToWcs(0, 0)
    const b = screenToWcs(osnapHitRadiusPx, 0)
    osnapThresholdWcs = Math.abs(b.x - a.x)
  }
  const bumpSnapCacheKey = () => {
    snapCacheKey++
  }

  const applyOsnapLayerVisibility = (index: AcExOsnapIndex | null) => {
    if (!index) return
    for (const layer of snapshot.layers) {
      if (!layer.visible) {
        index.setLayerHidden(layer.name, true)
      }
    }
  }

  const clearStatusBar = () => {
    statusEl.textContent = ''
    statusEl.hidden = true
  }

  const osnapIndexYield = (): Promise<void> =>
    // Prefer a macrotask over `accmYieldForPaint` / rAF: waiting a full frame
    // per slice turned million-edge hybrid indexes into multi-minute jobs.
    new Promise(resolve => {
      setTimeout(resolve, 0)
    })

  const rebuildOsnapForLoadedGeometry = async () => {
    if (!measureEnabled) return
    if (!osnapIndex) {
      osnapIndex = new AcExOsnapIndex()
      osnapMarker = new AcExOsnapMarker(root)
    }
    // Skip when CPU batches were released but GPU (and an existing index) remain.
    const canRebuildActive = layoutHasBatchGeometry(layout)
    const canRebuildModel =
      hasPaperViewports &&
      modelLayout != null &&
      layoutHasBatchGeometry(modelLayout)
    if (!canRebuildActive && !canRebuildModel) {
      return
    }
    const workEstimate =
      (canRebuildActive ? estimateOsnapRebuildWork(layout) : 0) +
      (canRebuildModel && modelLayout
        ? estimateOsnapRebuildWork(modelLayout)
        : 0)
    if (workEstimate > 8000) {
      statusEl.hidden = false
      statusEl.textContent = i18n.t('status.buildingOsnap')
      await accmYieldForPaint()
    }
    try {
      if (canRebuildActive) {
        await osnapIndex.rebuildAsync(layout, osnapIndexYield)
        applyOsnapLayerVisibility(osnapIndex)
      }
      if (canRebuildModel && modelLayout) {
        if (!modelOsnapIndex) {
          modelOsnapIndex = new AcExOsnapIndex()
        }
        await modelOsnapIndex.rebuildAsync(modelLayout, osnapIndexYield)
        applyOsnapLayerVisibility(modelOsnapIndex)
      }
      releaseSnapshotOsnapCatalogs(snapshot)
    } finally {
      clearStatusBar()
    }
  }

  // Create empty indexes now; hybrid rebuild runs after first paint so the
  // canvas is interactive while tessellated line snap is prepared.
  if (measureEnabled) {
    osnapIndex = new AcExOsnapIndex()
    osnapMarker = new AcExOsnapMarker(root)
  }

  const updateCameraFrustum = (width?: number, height?: number) => {
    const size = getCanvasSize()
    const w = width ?? size.width
    const h = height ?? size.height
    const aspect = w / h
    camera.left = -aspect * ACEX_CAMERA_FRUSTUM
    camera.right = aspect * ACEX_CAMERA_FRUSTUM
    camera.top = ACEX_CAMERA_FRUSTUM
    camera.bottom = -ACEX_CAMERA_FRUSTUM
    camera.updateProjectionMatrix()
    orbitCamera.left = camera.left
    orbitCamera.right = camera.right
    orbitCamera.top = camera.top
    orbitCamera.bottom = camera.bottom
    orbitCamera.updateProjectionMatrix()
    updateCameraZoomUniform()
    controls.update()
    orbitControls.update()
  }

  const updateCameraZoomUniform = () => {
    if (!is3DOrbitEnabled) {
      AcExHtmlCameraZoomUniform.value = camera.zoom
      return
    }

    AcExHtmlCameraZoomUniform.value = orbitCamera.zoom
  }

  const fit3DOrbitView = (bounds: THREE.Box3) => {
    const { width, height } = getCanvasSize()
    const direction = orbitCamera.position.clone().sub(orbitControls.target)
    orbitControls.target.copy(
      acexHtmlFitOrbitCamera(orbitCamera, bounds, width, height, direction)
    )
    if (resetOrbitControlsFn) resetOrbitControlsFn()
    else orbitControls.update()
    updateCameraZoomUniform()
  }

  const flyTo = (centerX: number, centerY: number, zoom?: number) => {
    const target = new THREE.Vector3(centerX, centerY, 0)
    camera.position.x = centerX
    camera.position.y = centerY
    fitCamerasDepth()
    camera.lookAt(target)
    camera.setRotationFromEuler(new THREE.Euler(0, 0, 0))
    controls.target.copy(target)
    if (zoom != null) camera.zoom = zoom
    camera.updateProjectionMatrix()
    AcExHtmlCameraZoomUniform.value = camera.zoom
    controls.update()
    recomputeOsnapThresholdWcs()
    bumpSnapCacheKey()
  }

  const resize = () => {
    const { width, height } = getCanvasSize()
    renderer.setSize(width, height)
    wideLineResolution.set(width, height)
    for (const material of paperWideLineMaterials) {
      material.resolution.copy(wideLineResolution)
    }
    for (const material of modelWideLineMaterials) {
      material.resolution.copy(wideLineResolution)
    }
    updateCameraFrustum(width, height)
    // Keep OSNAP threshold and committed measure/markup overlays in sync when
    // the WebGL viewport / camera frustum change (window resize, tool strip, …).
    recomputeOsnapThresholdWcs()
    bumpSnapCacheKey()
  }

  const zoomToExtents = (extents: AcExHtmlExtents, margin = 0.9) => {
    if (is3DOrbitEnabled) {
      fit3DOrbitView(
        acexHtmlComputeOrbitBounds(modelRoot, extents, { clipToExtents: true })
      )
      render()
      return
    }

    const { width, height } = getCanvasSize()
    const spanX = Math.max(extents.maxX - extents.minX, FLOAT_TOL)
    const spanY = Math.max(extents.maxY - extents.minY, FLOAT_TOL)
    const centerX = (extents.minX + extents.maxX) / 2
    const centerY = (extents.minY + extents.maxY) / 2
    const zoom = Math.min(width / spanX, height / spanY) * margin
    flyTo(centerX, centerY, zoom)
    render()
  }

  /**
   * Zoom-to-fit box for one layout.
   *
   * Prefers the export-time box persisted in the snapshot so the initial
   * framing and the toolbar “Extents” action always agree, and so progressive
   * packages do not frame a partial chunk set. Falls back to live geometry for
   * snapshots produced before `fitExtents` existed.
   */
  const viewExtentsForLayout = (
    target: AcExHtmlLayoutSnapshot
  ): AcExHtmlExtents =>
    acexHtmlResolveLayoutViewExtents(target, fallbackExtentsForLayout(target))

  const refreshOrbitDepthBounds = () => {
    acexHtmlComputeOrbitBounds(
      modelRoot,
      viewExtentsForLayout(layout)
    ).getBoundingSphere(orbitSceneSphere)
  }

  const fit = () => {
    // Initial open and toolbar "Zoom extents" both frame the same export-time
    // layout box (viewport frames + geometry), never a partially painted one.
    if (is3DOrbitEnabled) {
      fit3DOrbitView(
        acexHtmlComputeOrbitBounds(modelRoot, viewExtentsForLayout(layout))
      )
      render()
      return
    }
    zoomToExtents(viewExtentsForLayout(layout))
  }

  const fitSmart = () => {
    const cached = batchExtentsByLayout.get(layout.btrId) ?? []
    const liveEntries =
      layout.lineBatches.length > 0 || layout.meshBatches.length > 0
        ? acexHtmlCollectLayoutBatchExtentEntries(layout)
        : []
    const entries = liveEntries.length > 0 ? liveEntries : cached
    const smart = acexHtmlComputeIntelligentExtentsFromBatchEntries(entries, {
      isLayerVisible: layerName => layerVisible.get(layerName) !== false,
      viewports: layout.viewports,
      sampleFromLayout: liveEntries.length > 0 ? layout : undefined
    })
    zoomToExtents(smart ?? viewExtentsForLayout(layout))
  }

  const captureViewState = () => ({
    centerX: controls.target.x,
    centerY: controls.target.y,
    zoom: camera.zoom
  })
  const originalByLayout = new Map<
    string,
    { centerX: number; centerY: number; zoom: number }
  >()
  const lastViewByLayout = new Map<
    string,
    { centerX: number; centerY: number; zoom: number }
  >()
  const restoreSavedView = () => {
    const savedExtents = layout.savedView
    if (savedExtents) {
      // Exact AutoCAD saved box — no extra 0.9 framing margin.
      zoomToExtents(savedExtents, 1)
      return
    }
    // Legacy snapshots without embedded savedView: fall back to the view
    // captured when the layout was first framed (previous "Original" behavior).
    const saved = originalByLayout.get(layout.btrId)
    if (saved) {
      if (is3DOrbitEnabled) {
        const halfWidth = (camera.right - camera.left) / (2 * saved.zoom)
        const halfHeight = (camera.top - camera.bottom) / (2 * saved.zoom)
        zoomToExtents(
          {
            minX: saved.centerX - halfWidth,
            minY: saved.centerY - halfHeight,
            maxX: saved.centerX + halfWidth,
            maxY: saved.centerY + halfHeight
          },
          1
        )
        return
      }
      flyTo(saved.centerX, saved.centerY, saved.zoom)
      render()
      return
    }
    fit()
  }

  let readyStatus = ''

  const switchDrawingBackground = () => {
    backgroundSwapped = !backgroundSwapped
    syncBackground()
    render()
  }

  const screenToWcs = (clientX: number, clientY: number): THREE.Vector2 => {
    const rect = renderer.domElement.getBoundingClientRect()
    const ndc = new THREE.Vector3(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -(((clientY - rect.top) / rect.height) * 2 - 1),
      0
    )
    const wcs = ndc.unproject(camera)
    return new THREE.Vector2(wcs.x, wcs.y)
  }

  const wcsToScreen = (wcs: THREE.Vector2): { x: number; y: number } => {
    const rect = renderer.domElement.getBoundingClientRect()
    const ndc = new THREE.Vector3(wcs.x, wcs.y, 0).project(camera)
    return {
      x: rect.left + ((ndc.x + 1) / 2) * rect.width,
      y: rect.top + ((1 - ndc.y) / 2) * rect.height
    }
  }

  const formatLength = (value: number): string => {
    const prec = snapshot.meta.units.luprec
    return `${value.toFixed(prec)}`
  }

  const formatAngle = (valueDeg: number): string => {
    const prec = snapshot.meta.units.auprec
    return `${valueDeg.toFixed(prec)}°`
  }

  const osnapHitRadiusPx = 20
  if (measureEnabled) {
    recomputeOsnapThresholdWcs()
  }

  const resolveMeasurePoint = (clientX: number, clientY: number) => {
    const raw = screenToWcs(clientX, clientY)
    if (!osnapIndex) {
      return { point: raw, snap: null }
    }
    if (!layout.isModelSpace && modelOsnapIndex) {
      const viewport = findDrillThroughViewport(
        layout.viewports,
        raw.x,
        raw.y,
        osnapThresholdWcs
      )
      if (viewport) {
        const modelPt = paperPointToModel(viewport, raw.x, raw.y)
        const modelThresh =
          osnapThresholdWcs * viewportPaperToModelScale(viewport)
        const modelSnap = modelOsnapIndex.findSnap(
          modelPt.x,
          modelPt.y,
          modelThresh
        )
        if (modelSnap) {
          const paper = modelPointToPaper(viewport, modelSnap.x, modelSnap.y)
          return {
            point: new THREE.Vector2(paper.x, paper.y),
            snap: { ...modelSnap, x: paper.x, y: paper.y }
          }
        }
      }
    }
    const snap = osnapIndex.findSnap(raw.x, raw.y, osnapThresholdWcs)
    const point = snap ? new THREE.Vector2(snap.x, snap.y) : raw
    return { point, snap: snap ?? null }
  }

  /**
   * Hides the snap-loupe HUD and drops the last sample so the overlay pass
   * is skipped on the next frame.
   */
  const hideSnapLoupe = () => {
    loupeSample = null
    snapLoupe.hide()
  }

  /**
   * Positions the loupe HUD (and optional OSNAP glyph) around a client sample.
   * The sample is stored so the magnified overlay pass can draw on the next
   * frame.
   *
   * @param clientX - Sample X in client CSS pixels.
   * @param clientY - Sample Y in client CSS pixels.
   */
  const refreshSnapLoupeHud = (clientX: number, clientY: number) => {
    loupeSample = { clientX, clientY }
    const canvasRect = renderer.domElement.getBoundingClientRect()
    const canvasX = clientX - canvasRect.left
    const canvasY = clientY - canvasRect.top
    const { point, snap } = resolveMeasurePoint(clientX, clientY)
    if (snap) {
      const screen = wcsToScreen(point)
      snapLoupe.show(
        canvasX,
        canvasY,
        { x: screen.x - canvasRect.left, y: screen.y - canvasRect.top },
        snap.mode
      )
    } else {
      snapLoupe.show(canvasX, canvasY)
    }
  }

  let measure: AcExMeasureController | null = null
  let markup: AcExMarkupController | null = null
  let hostBridge: ReturnType<typeof setupAcExHtmlHostBridge> | null = null
  let hostStateTimer: number | null = null
  const scheduleHostStateNotification = () => {
    if (!hostBridge || hostStateTimer !== null) return
    hostStateTimer = window.setTimeout(() => {
      hostStateTimer = null
      hostBridge?.notifyState()
    }, 50)
  }
  const sessionHistory = createAcExSessionHistory()
  let measureSession: AcExCommandSessionUiState | null = null
  let markupSession: AcExCommandSessionUiState | null = null
  let sessionPanelVisible = false
  const sessionHost =
    document.getElementById('mlcad-canvas-host') ??
    document.getElementById('mlcad-root')
  const sessionPanel = sessionHost
    ? new AcExCommandSessionPanel(sessionHost, i18n)
    : null
  const drawerSheetsRef: {
    current: ReturnType<typeof setupAcExHtmlDrawerSheets> | null
  } = { current: null }
  const sessionDrawStyleRef: {
    current: ReturnType<typeof setupAcExSessionDrawStyle> | null
  } = { current: null }
  const shortCutToolbarRef: {
    current: ReturnType<typeof setupAcExHtmlShortCutToolbar> | null
  } = { current: null }

  const runSessionUndo = () => {
    if (measure?.canUndoLastVertex()) {
      measure.undoLastVertex()
      shortCutToolbarRef.current?.syncActionState()
      return
    }
    sessionHistory.undo()
    shortCutToolbarRef.current?.syncActionState()
  }
  const runSessionRedo = () => {
    sessionHistory.redo()
    shortCutToolbarRef.current?.syncActionState()
  }
  sessionHistory.subscribe(() => {
    shortCutToolbarRef.current?.syncActionState()
    hostBridge?.notifyState()
  })

  const shortCutSelection: AcExHtmlShortCutSelectionContext = {
    i18n,
    getKind: () => {
      if (measure?.isActive) return 'measure'
      if (markup?.isActive) return 'markup'
      if (measure?.hasSelection) return 'measure'
      if (markup?.hasSelection) return 'markup'
      return undefined
    },
    hasSelection: kind =>
      kind === 'measure'
        ? measure?.hasSelection === true
        : markup?.hasSelection === true,
    getStyle: kind => {
      const style =
        kind === 'measure' ? measure!.getDrawStyle() : markup!.getDrawStyle()
      return {
        color: style.color,
        fontSize: style.fontSize,
        textHeightMode: style.textHeightMode,
        textHeightWcs: style.textHeightWcs
      }
    },
    applyStyle: (kind, patch) => {
      if (kind === 'measure') measure!.setDrawStyle(patch)
      else markup!.setDrawStyle(patch)
    },
    wcsToScreen: p => wcsToScreen(new THREE.Vector2(p.x, p.y)),
    setExtensionItems: items =>
      shortCutToolbarRef.current?.setExtensionItems(items)
  }
  const syncHtmlShortCutSelection = () => {
    if (shortCutToolbarRef.current) {
      acexSyncHtmlShortCutSelection(shortCutSelection)
      shortCutToolbarRef.current.syncActionState()
    }
    hostBridge?.notifyState()
  }

  /** Saved side panels closed for canvas space during a draw session. */
  let chromeBeforeSession: {
    layerOpen: boolean
    reviewOpen: boolean
    measureOpen: boolean
  } | null = null
  const sessionChromeRef: {
    current: {
      hide: () => void
      restore: () => void
    }
  } = {
    current: {
      hide: () => undefined,
      restore: () => undefined
    }
  }
  const applySessionUi = () => {
    const state = measureSession ?? markupSession
    const nowVisible = state != null
    sessionPanel?.setState(state)
    sessionPanel?.setAccessory(
      state
        ? (sessionDrawStyleRef.current?.createSessionAccessory() ?? null)
        : null
    )
    drawerSheetsRef.current?.syncInset()
    if (nowVisible && !sessionPanelVisible) {
      sessionChromeRef.current.hide()
      void acexMaybeShowTouchPointTutorial(i18n)
    } else if (!nowVisible && sessionPanelVisible) {
      sessionChromeRef.current.restore()
    }
    sessionPanelVisible = nowVisible
    shortCutToolbarRef.current?.syncActionState()
  }
  const confirmDrawingSession = () => {
    if (sessionPanel && markup?.confirmSession(sessionPanel.getStringValue())) {
      return true
    }
    return measure?.confirmSession() ?? false
  }
  sessionPanel?.setHandlers({
    onConfirm: () => {
      confirmDrawingSession()
    },
    onCancel: () => {
      if (measure?.isActive) measure.cancelSession()
      else markup?.cancelSession()
    },
    onChip: id => {
      if (id === 'undo') runSessionUndo()
    }
  })
  const measureSettingsRef: {
    current: ReturnType<typeof setupAcExHtmlMeasureSettings> | null
  } = { current: null }
  const mainToolbarRef: {
    current: AcExHtmlMainToolbarController | null
  } = { current: null }
  const navToolsRef: {
    current: ReturnType<typeof setupAcExHtmlNavTools> | null
  } = { current: null }
  let expiryMonitor: ReturnType<typeof setupAcExHtmlExpiryMonitor> | null = null

  const isToolActive = () =>
    measure?.isActive === true || markup?.isActive === true

  /** True while the snap loupe is open; one-finger pan stays off until it closes. */
  let preciseCaptureActive = false

  /**
   * Wires OrbitControls pan for idle nav vs drawing tools.
   *
   * Drawing tools keep mouse left-click free for picks, but one-finger touch
   * pan stays on until precise capture (loupe) so the canvas can still be
   * dragged before a long-press — matches cad-simple-viewer.
   */
  const setLeftPanForTools = () => {
    if (isToolActive()) {
      navToolsRef.current?.cancelZoomWindow()
    }
    const idlePan = navToolsRef.current?.isPanEnabled() ?? !isToolActive()
    const drawing = isToolActive()
    const navMode = navToolsRef.current?.getMode()
    const idleTouchPan =
      navMode != null && acexIdlePointerStrategy().enablesIdleTouchPan(navMode)
    setOrbitPanButtons(controls, {
      bindings: mouseBindings,
      selectionPans: idlePan,
      oneFingerPan:
        (idlePan || drawing || idleTouchPan) && !preciseCaptureActive
    })
    controls.enabled = !is3DOrbitEnabled && !preciseCaptureActive
    orbitControls.enabled = is3DOrbitEnabled
    orbitControls.mouseButtons = acexHtmlMouseButtons(
      mouseBindings,
      '3d',
      idlePan
    )
    orbitControls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN
    }
    sessionDrawStyleRef.current?.refresh()
    navToolsRef.current?.syncButtons()
  }

  /**
   * Disables navigation while the snap loupe tracks a long-press, then
   * restores idle / drawing pan rules.
   *
   * @param active - True when precise capture (loupe) is visible.
   */
  const setPreciseCaptureActive = (active: boolean) => {
    preciseCaptureActive = active
    setLeftPanForTools()
  }

  acexBindMobileSnapLoupe({
    refresh: refreshSnapLoupeHud,
    hide: hideSnapLoupe,
    setPreciseCaptureActive
  })

  const paperWorldToScreen = (
    x: number,
    y: number,
    width: number,
    height: number
  ) => {
    const ndc = new THREE.Vector3(x, y, 0).project(camera)
    return {
      x: ((ndc.x + 1) / 2) * width,
      y: ((-ndc.y + 1) / 2) * height
    }
  }

  /**
   * Fits an orthographic camera so `extents` fills a CSS rectangle of
   * `vpW` × `vpH`, matching {@link computeViewportCamera}.
   *
   * @param target - Camera to update.
   * @param extents - World box to show.
   * @param vpW - Target CSS width in pixels.
   * @param vpH - Target CSS height in pixels.
   * @param twist - Optional DVIEW twist in radians.
   */
  const applyOrthoFit = (
    target: THREE.OrthographicCamera,
    extents: AcExHtmlExtents,
    vpW: number,
    vpH: number,
    twist = 0
  ) => {
    const fitted = computeViewportCamera(extents, vpW, vpH)
    target.left = -fitted.aspect * fitted.frustum
    target.right = fitted.aspect * fitted.frustum
    target.top = fitted.frustum
    target.bottom = -fitted.frustum
    target.position.x = fitted.centerX
    target.position.y = fitted.centerY
    acexHtmlFitOrthographicDepthRange(
      target,
      geometryDepthRange.min,
      geometryDepthRange.max
    )
    target.lookAt(fitted.centerX, fitted.centerY, 0)
    target.up.set(-Math.sin(twist), Math.cos(twist), 0)
    target.setRotationFromEuler(new THREE.Euler(0, 0, twist))
    target.zoom = fitted.zoom
    target.updateProjectionMatrix()
    AcExHtmlCameraZoomUniform.value = fitted.zoom
  }

  /**
   * Temporarily hides model-space layer groups listed in a viewport's
   * VPLAYER freeze list. Returns prior visibility for restoration.
   */
  const hideViewportFrozenLayers = (
    frozenLayers: readonly string[] | undefined
  ): Array<[THREE.Object3D, boolean]> => {
    if (!frozenLayers?.length) return []
    const frozenNames = new Set(frozenLayers)
    const restored: Array<[THREE.Object3D, boolean]> = []
    for (const child of modelRoot.children) {
      if (!frozenNames.has(child.name) || !child.visible) continue
      restored.push([child, child.visible])
      child.visible = false
    }
    return restored
  }

  const renderPaperViewports = () => {
    const viewports = layout.viewports
    if (
      layout.isModelSpace ||
      !viewports?.length ||
      modelRoot.children.length === 0
    ) {
      return
    }
    const { width, height } = getCanvasSize()
    if (width <= 0 || height <= 0) return

    const autoClear = renderer.autoClear
    renderer.autoClear = false
    renderer.getViewport(savedViewportBox)
    renderer.clearDepth()

    const canvasRect = { x: 0, y: 0, width, height }
    for (const viewport of viewports) {
      const pMin = paperWorldToScreen(
        viewport.paper.minX,
        viewport.paper.minY,
        width,
        height
      )
      const pMax = paperWorldToScreen(
        viewport.paper.maxX,
        viewport.paper.maxY,
        width,
        height
      )
      const minX = Math.min(pMin.x, pMax.x)
      const maxX = Math.max(pMin.x, pMax.x)
      const minY = Math.min(pMin.y, pMax.y)
      const maxY = Math.max(pMin.y, pMax.y)
      const pass = computeOnscreenPaperViewportPass(
        viewport,
        {
          x: minX,
          y: minY,
          width: maxX - minX,
          height: maxY - minY
        },
        canvasRect
      )
      if (!pass) continue

      const gl = acexCssTopLeftRectToGl(pass.hit, height)
      renderer.setViewport(gl.x, gl.y, gl.width, gl.height)
      renderer.setScissor(gl.x, gl.y, gl.width, gl.height)
      renderer.setScissorTest(true)
      applyOrthoFit(
        viewportCamera,
        pass.model,
        pass.hit.width,
        pass.hit.height,
        viewport.twist ?? 0
      )
      const restored = hideViewportFrozenLayers(viewport.frozenLayers)
      try {
        renderer.render(modelScene, viewportCamera)
      } finally {
        for (const [object, visible] of restored) {
          object.visible = visible
        }
        renderer.setScissorTest(false)
      }
    }

    renderer.setViewport(
      savedViewportBox.x,
      savedViewportBox.y,
      savedViewportBox.z,
      savedViewportBox.w
    )
    renderer.autoClear = autoClear
    AcExHtmlCameraZoomUniform.value = camera.zoom
  }

  /**
   * Draws the magnified snap loupe into a screen-fixed scissor after the main
   * layout and paper viewports. Nested paper-space viewports that intersect
   * the loupe are scissor-clipped so model content stays visible inside it.
   */
  const renderSnapLoupe = () => {
    if (!loupeSample || !snapLoupe.isVisible) return
    const { width, height } = getCanvasSize()
    if (width <= 0 || height <= 0) return
    const half = ACEX_SNAP_LOUPE_SIZE_PX / ACEX_SNAP_LOUPE_ZOOM / 2
    const p1 = screenToWcs(
      loupeSample.clientX - half,
      loupeSample.clientY - half
    )
    const p2 = screenToWcs(
      loupeSample.clientX + half,
      loupeSample.clientY + half
    )
    const viewBox: AcExHtmlExtents = {
      minX: Math.min(p1.x, p2.x),
      minY: Math.min(p1.y, p2.y),
      maxX: Math.max(p1.x, p2.x),
      maxY: Math.max(p1.y, p2.y)
    }
    const loupeRect = {
      x: ACEX_SNAP_LOUPE_INSET_PX,
      y: snapLoupe.topInsetPx,
      width: ACEX_SNAP_LOUPE_SIZE_PX,
      height: ACEX_SNAP_LOUPE_SIZE_PX
    }
    const gl = acexCssTopLeftRectToGl(loupeRect, height)
    const autoClear = renderer.autoClear
    renderer.autoClear = false
    renderer.getViewport(savedViewportBox)
    renderer.setScissor(gl.x, gl.y, gl.width, gl.height)
    renderer.setScissorTest(true)
    renderer.setViewport(gl.x, gl.y, gl.width, gl.height)
    renderer.clear()
    applyOrthoFit(loupeCamera, viewBox, loupeRect.width, loupeRect.height)
    renderer.render(scene, loupeCamera)

    if (
      !layout.isModelSpace &&
      layout.viewports?.length &&
      modelRoot.children.length > 0
    ) {
      for (const viewport of layout.viewports) {
        const magRect = acexWcsBoxToCssRect(viewport.paper, viewBox, loupeRect)
        const pass = computeOnscreenPaperViewportPass(
          viewport,
          magRect,
          loupeRect
        )
        if (!pass) continue
        const nestedGl = acexCssTopLeftRectToGl(pass.hit, height)
        renderer.setScissor(
          nestedGl.x,
          nestedGl.y,
          nestedGl.width,
          nestedGl.height
        )
        renderer.setViewport(
          nestedGl.x,
          nestedGl.y,
          nestedGl.width,
          nestedGl.height
        )
        renderer.clearDepth()
        applyOrthoFit(
          loupeCamera,
          pass.model,
          pass.hit.width,
          pass.hit.height,
          viewport.twist ?? 0
        )
        const restored = hideViewportFrozenLayers(viewport.frozenLayers)
        try {
          renderer.render(modelScene, loupeCamera)
        } finally {
          for (const [object, visible] of restored) {
            object.visible = visible
          }
        }
      }
    }

    renderer.setScissorTest(false)
    renderer.setViewport(
      savedViewportBox.x,
      savedViewportBox.y,
      savedViewportBox.z,
      savedViewportBox.w
    )
    renderer.autoClear = autoClear
    AcExHtmlCameraZoomUniform.value = camera.zoom
  }

  const render = () => {
    // Keep near/far in sync every frame (OrbitControls / flyTo only move XY).
    fitCamerasDepth()
    viewCube?.sync()
    if (is3DOrbitEnabled) {
      acexHtmlFitOrbitDepth(orbitCamera, orbitSceneSphere)
      updateCameraZoomUniform()
      renderer.render(scene, orbitCamera)
      return
    }

    measure?.syncOverlays()
    markup?.syncOverlays()
    renderer.render(scene, camera)
    renderPaperViewports()
    renderSnapLoupe()
  }

  const toggle3DOrbit = () => {
    if (!enable3DNavigation) return
    if (is3DOrbitEnabled) {
      is3DOrbitEnabled = false
      orbitControls.enabled = false
      controls.enabled = true
      if (saved2DView) {
        const saved = saved2DView
        saved2DView = null
        flyTo(saved.centerX, saved.centerY, saved.zoom)
        navToolsRef.current?.setMode(saved.navMode)
      }
    } else {
      if (!layout.isModelSpace || !readiness.geometry) return
      navToolsRef.current?.cancelZoomWindow()
      const currentMode = navToolsRef.current?.getMode() ?? 'pan'
      saved2DView = {
        centerX: controls.target.x,
        centerY: controls.target.y,
        zoom: camera.zoom,
        navMode: currentMode === 'zoom-window' ? 'select' : currentMode
      }
      measure?.cancelMode()
      markup?.cancelMode()
      if (measure?.hasSelection) measure.clearSelection()
      if (markup?.hasSelection) markup.clearSelection()
      navToolsRef.current?.setMode('pan')
      is3DOrbitEnabled = true
      controls.enabled = false
      orbitControls.enabled = true
      refreshOrbitDepthBounds()
      orbitCamera.up.copy(camera.up)
      orbitCamera.position.copy(camera.position)
      orbitControls.target.copy(controls.target)
      fit3DOrbitView(
        acexHtmlComputeOrbitBounds(modelRoot, viewExtentsForLayout(layout))
      )
    }

    for (const id of ['mlcad-measure-overlays', 'mlcad-markup-overlays']) {
      const overlay = document.getElementById(id)
      if (overlay) overlay.hidden = is3DOrbitEnabled
    }
    setLeftPanForTools()
    mainToolbarRef.current?.refresh()
    render()
  }

  const getOrbitOrientation = (): AcApViewCubeOrientation =>
    is3DOrbitEnabled
      ? {
          directionFromTarget: orbitCamera.position
            .clone()
            .sub(orbitControls.target)
            .normalize(),
          up: new THREE.Vector3(0, 1, 0).applyQuaternion(orbitCamera.quaternion)
        }
      : {
          directionFromTarget: { x: 0, y: 0, z: 1 },
          up: { x: 0, y: 1, z: 0 }
        }

  const onOrbitControlsChange = () => {
    if (!is3DOrbitEnabled) return
    updateCameraZoomUniform()
    recomputeOsnapThresholdWcs()
    bumpSnapCacheKey()
    render()
    scheduleHostStateNotification()
  }
  const resetOrbitControls = () => {
    const target = orbitControls.target.clone()
    // OrbitControls caches its up-axis quaternion when constructed.
    orbitControls.dispose()
    orbitControls = new OrbitControls(orbitCamera, renderer.domElement)
    orbitControls.target.copy(target)
    orbitControls.enabled = is3DOrbitEnabled
    orbitControls.enableDamping = false
    orbitControls.zoomSpeed = 5
    orbitControls.zoomToCursor = true
    const selectionPans = navToolsRef.current?.isPanEnabled() ?? true
    orbitControls.mouseButtons = acexHtmlMouseButtons(
      mouseBindings,
      '3d',
      selectionPans
    )
    orbitControls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN
    }
    orbitControls.addEventListener('change', onOrbitControlsChange)
    orbitControls.update()
  }
  resetOrbitControlsFn = resetOrbitControls

  const prepareOrbitAxis = () => {
    if (orbitCamera.up.equals(new THREE.Vector3(0, 0, 1))) return
    const target = orbitControls.target
    const direction = orbitCamera.position.clone().sub(target)
    const distance = direction.length()
    if (distance > 0 && Math.abs(direction.z / distance) > 0.9999999999) {
      const screenUp = new THREE.Vector3(0, 1, 0).applyQuaternion(
        orbitCamera.quaternion
      )
      screenUp.z = 0
      if (screenUp.lengthSq() < 1e-12) screenUp.set(0, 1, 0)
      screenUp.normalize()
      const tilt = THREE.MathUtils.degToRad(0.001)
      const sign = direction.z >= 0 ? 1 : -1
      orbitCamera.position
        .copy(target)
        .addScaledVector(screenUp, -sign * Math.sin(tilt) * distance)
        .addScaledVector(
          new THREE.Vector3(0, 0, 1),
          sign * Math.cos(tilt) * distance
        )
    }
    orbitCamera.up.set(0, 0, 1)
    orbitCamera.lookAt(target)
    resetOrbitControls()
  }

  const applyOrbitOrientation = (
    orientation: AcApViewCubeOrientation,
    finalize: boolean
  ): void => {
    const direction = new THREE.Vector3()
      .copy(orientation.directionFromTarget)
      .normalize()
    const up = new THREE.Vector3()
      .copy(orientation.up)
      .addScaledVector(direction, -direction.dot(orientation.up))
      .normalize()
    if (direction.lengthSq() === 0 || up.lengthSq() === 0) return

    const distance = Math.max(
      orbitCamera.position.distanceTo(orbitControls.target),
      1
    )
    orbitCamera.up.copy(up)
    orbitCamera.position
      .copy(orbitControls.target)
      .addScaledVector(direction, distance)
    orbitCamera.lookAt(orbitControls.target)
    if (finalize) resetOrbitControls()
    updateCameraZoomUniform()
  }

  if (enable3DNavigation) {
    viewCubeOverlay = new AcApViewCubeCompassOverlay(canvasHost)
    viewCube = new AcApViewCubeCompassController(viewCubeOverlay, {
      getViewOrientation: getOrbitOrientation,
      setViewOrientation: (orientation, options) => {
        if (!is3DOrbitEnabled) toggle3DOrbit()
        if (!is3DOrbitEnabled) return
        applyOrbitOrientation(orientation, options?.persistVportTwist === true)
        render()
      },
      isModelSpace: () => layout.isModelSpace,
      isFreeOrbitEnabled: () => is3DOrbitEnabled,
      isCompassEnabled: () => readiness.geometry,
      getWidth: () => getCanvasSize().width,
      getTop: () => {
        const shortcut = root.querySelector<HTMLElement>(
          '.ml-ui-shortcut-toolbar-shell'
        )
        const bar = shortcut?.getBoundingClientRect()
        return bar && bar.width > 0
          ? Math.max(
              12,
              bar.bottom - canvasHost.getBoundingClientRect().top + 8
            )
          : 12
      },
      getCanvas: () => renderer.domElement,
      worldOnly: true
    })
  }

  orbitControls.addEventListener('change', onOrbitControlsChange)

  paintPackageChunk = () => {
    const next = acexHtmlComputeLayerExtentsMap(
      layout.lineBatches,
      layout.meshBatches
    )
    layerExtents.clear()
    for (const [name, extents] of next) {
      layerExtents.set(name, extents)
    }
    layerExtentsByLayout.set(layout.btrId, new Map(layerExtents))
    refreshBatchExtentCache(layout)
    layerPanel?.syncLayerZoomButtons()
    render()
  }
  requestViewerTextureRepaint = () => {
    render()
  }

  if (measureEnabled) {
    measure = new AcExMeasureController({
      root,
      i18n,
      statusEl,
      getReadyStatus: () => readyStatus,
      drawingName: snapshot.meta.title,
      onOsnapMarker: (snap, screen) => {
        if (snap && screen) {
          osnapMarker?.show(screen.x, screen.y, snap.mode)
        } else {
          osnapMarker?.hide()
        }
      },
      getTrackingOptions: () =>
        measureSettingsRef.current?.getTrackingOptions() ?? null,
      onActiveChange: () => {
        setLeftPanForTools()
        markup?.setPeerToolActive(measure?.isActive === true)
        hostBridge?.notifyState()
      },
      onSessionUi: state => {
        measureSession = state
        applySessionUi()
      },
      onStyleChange: () => {
        sessionDrawStyleRef.current?.refresh()
        syncHtmlShortCutSelection()
      },
      getActiveLayoutId: () => layout.btrId,
      sessionHistory,
      view: {
        screenToWcs,
        wcsToScreen,
        render,
        getSnapCacheKey: () => snapCacheKey,
        getCameraZoom: () => camera.zoom,
        resolvePoint: resolveMeasurePoint,
        findCircleOrArcNear: (x, y) => {
          if (!layout.isModelSpace && modelOsnapIndex) {
            const viewport = findDrillThroughViewport(
              layout.viewports,
              x,
              y,
              osnapThresholdWcs
            )
            if (viewport) {
              const modelPt = paperPointToModel(viewport, x, y)
              const modelScale = viewportPaperToModelScale(viewport)
              const hit = modelOsnapIndex.findCircleOrArcNear(
                modelPt.x,
                modelPt.y,
                osnapThresholdWcs * modelScale
              )
              if (hit) {
                const onCurve = modelPointToPaper(viewport, hit.x, hit.y)
                const center = modelPointToPaper(viewport, hit.cx, hit.cy)
                const result: AcExCircleOrArcNearHit = {
                  cx: center.x,
                  cy: center.y,
                  r: modelScale === 0 ? hit.r : hit.r / modelScale,
                  x: onCurve.x,
                  y: onCurve.y
                }
                if (hit.arc) {
                  const start = modelPointToPaper(
                    viewport,
                    hit.arc.start.x,
                    hit.arc.start.y
                  )
                  const end = modelPointToPaper(
                    viewport,
                    hit.arc.end.x,
                    hit.arc.end.y
                  )
                  const through = modelPointToPaper(
                    viewport,
                    hit.arc.through.x,
                    hit.arc.through.y
                  )
                  result.arc = { start, end, through }
                }
                return result
              }
            }
          }
          if (!osnapIndex) return null
          return osnapIndex.findCircleOrArcNear(x, y, osnapThresholdWcs) ?? null
        },
        formatLength,
        formatAngle,
        zoomToExtents
      }
    })

    markup = new AcExMarkupController({
      root,
      i18n,
      statusEl,
      getReadyStatus: () => readyStatus,
      drawingName: snapshot.meta.title,
      onOsnapMarker: (snap, screen) => {
        if (snap && screen) {
          osnapMarker?.show(screen.x, screen.y, snap.mode)
        } else {
          osnapMarker?.hide()
        }
      },
      onBeforeActivate: () => {
        measure?.cancelMode()
      },
      onActiveChange: () => {
        setLeftPanForTools()
        measure?.setPeerToolActive(markup?.isActive === true)
        hostBridge?.notifyState()
      },
      onSessionUi: state => {
        markupSession = state
        applySessionUi()
      },
      onStyleChange: () => {
        sessionDrawStyleRef.current?.refresh()
        syncHtmlShortCutSelection()
      },
      getTrackingOptions: () =>
        measureSettingsRef.current?.getTrackingOptions() ?? null,
      getActiveLayoutId: () => layout.btrId,
      sessionHistory,
      view: {
        screenToWcs,
        wcsToScreen,
        render,
        getSnapCacheKey: () => snapCacheKey,
        getCameraZoom: () => camera.zoom,
        resolvePoint: resolveMeasurePoint,
        zoomToExtents
      }
    })

    measureSettingsRef.current = setupAcExHtmlMeasureSettings({
      i18n,
      measure,
      angbase: snapshot.meta.units.angbase,
      angdir: snapshot.meta.units.angdir
    })

    sessionDrawStyleRef.current = setupAcExSessionDrawStyle({
      i18n,
      getKind: () => {
        if (measure?.isActive) return 'measure'
        if (markup?.isActive) return 'markup'
        if (measure && measure.hasSelection) return 'measure'
        if (markup?.hasSelection) return 'markup'
        return undefined
      },
      getStyle: kind => {
        const style =
          kind === 'measure' ? measure!.getDrawStyle() : markup!.getDrawStyle()
        return {
          color: style.color,
          fontSize: style.fontSize,
          textHeightMode: style.textHeightMode,
          textHeightWcs: style.textHeightWcs
        }
      },
      applyStyle: (kind, patch) => {
        if (kind === 'measure') {
          measure!.setDrawStyle(patch)
        } else {
          markup!.setDrawStyle(patch)
        }
      },
      wcsToScreen: p => wcsToScreen(new THREE.Vector2(p.x, p.y))
    })
    applySessionUi()
    syncHtmlShortCutSelection()
  }

  const eraseSelected = () => {
    if (markup?.hasSelection) {
      markup.deleteSelected()
      return
    }
    if (measure?.hasSelection) {
      measure.handleSelectionKeyDown('Delete')
    }
  }

  if (!shortCutToolbarRef.current) {
    shortCutToolbarRef.current = setupAcExHtmlShortCutToolbar({
      i18n,
      container: root,
      statusEl,
      actions: {
        undo: () => runSessionUndo(),
        redo: () => runSessionRedo(),
        erase: eraseSelected
      },
      getActionState: () => ({
        undo: measure?.canUndoLastVertex() === true || sessionHistory.canUndo(),
        redo: sessionHistory.canRedo(),
        erase: markup?.hasSelection === true || measure?.hasSelection === true
      })
    })
    syncHtmlShortCutSelection()
    shortCutToolbarRef.current.syncActionState()
  }

  const closeLayerDrawer = () => {
    const layerDrawer = document.getElementById('mlcad-layer-drawer')
    const layersBtn = document.getElementById('mlcad-layers-btn')
    if (layerDrawer) layerDrawer.hidden = true
    layersBtn?.classList.remove('active')
    layersBtn?.setAttribute('aria-expanded', 'false')
  }

  let reviewPanel: ReturnType<typeof setupAcExHtmlReviewPanel> = null
  let measurePanel: ReturnType<typeof setupAcExHtmlMeasurePanel> = null
  let layerPanel: ReturnType<typeof setupLayerPanel> | null = null

  const drawerSheets = setupAcExHtmlDrawerSheets({
    closeStrips: () => {
      mainToolbarRef.current?.dismissOpenChildren()
    }
  })
  drawerSheetsRef.current = drawerSheets

  const dismissToolbarChrome = () => {
    mainToolbarRef.current?.dismissOpenChildren()
    measureSettingsRef.current?.close()
  }

  const onToolbarChromeChange = () => {
    // Layout rebuild may replace toolbar buttons; re-apply nav pressed state.
    navToolsRef.current?.syncButtons()
    drawerSheets.syncInset()
    resize()
    recomputeOsnapThresholdWcs()
    bumpSnapCacheKey()
    render()
  }

  let layoutSwitchInProgress = false
  const switchLayout = (btrId: string) => {
    void switchLayoutAsync(btrId).catch(error => {
      statusEl.textContent = i18n.t('status.loadFailed', {
        error: String(error)
      })
    })
  }

  const toolbarHandlers: AcExHtmlMainToolbarHandlers = {
    toggle3DOrbit,
    is3DOrbit: () => is3DOrbitEnabled,
    canOrbit3D: () => enable3DNavigation && layout.isModelSpace,
    openMouseBindings: () => {
      AcExHtmlMouseSettings.open(
        root,
        i18n,
        mouseBindings,
        value => {
          mouseBindings = value
          setLeftPanForTools()
        },
        enable3DNavigation
      )
    },
    setNavMode: mode => {
      if (is3DOrbitEnabled && mode !== 'pan') toggle3DOrbit()
      navToolsRef.current?.setMode(mode)
    },
    fit: () => {
      navToolsRef.current?.cancelZoomWindow()
      measure?.cancelMode()
      markup?.cancelMode()
      fit()
    },
    fitSmart: () => {
      navToolsRef.current?.cancelZoomWindow()
      measure?.cancelMode()
      markup?.cancelMode()
      fitSmart()
    },
    restoreSavedView: () => {
      navToolsRef.current?.cancelZoomWindow()
      measure?.cancelMode()
      markup?.cancelMode()
      restoreSavedView()
    },
    cancelZoomWindow: () => navToolsRef.current?.cancelZoomWindow(),
    toggleLayerDrawer: () => {
      if (layerPanel) {
        layerPanel.setOpen(!layerPanel.isOpen())
        return
      }
      const drawer = document.getElementById('mlcad-layer-drawer')
      if (!drawer) return
      const open = drawer.hidden
      if (open) {
        reviewPanel?.close()
        measurePanel?.close()
        if (acexHtmlIsPhoneLayout()) drawerSheets.preparePhoneOpen(drawer)
      }
      drawer.hidden = !open
      const layersBtn = document.getElementById('mlcad-layers-btn')
      layersBtn?.classList.toggle('active', open)
      layersBtn?.setAttribute('aria-expanded', String(open))
    },
    switchLayout,
    setMeasureMode: mode => {
      if (is3DOrbitEnabled) toggle3DOrbit()
      markup?.cancelMode()
      measure?.setMode(mode)
    },
    toggleMeasurePanel: () => {
      measure?.cancelMode()
      markup?.cancelMode()
      const drawer = document.getElementById('mlcad-measure-drawer')
      measurePanel?.setOpen(Boolean(drawer?.hidden))
    },
    toggleMeasureVisibility: () => {
      measure?.toggleVisible()
    },
    isMeasureVisible: () => measure?.visible !== false,
    clearMeasurements: () => {
      measure?.clearAll()
    },
    importMeasurements: () => {
      measure?.importSidecar()
    },
    exportMeasurements: () => {
      measure?.exportSidecar()
    },
    setMarkupMode: mode => {
      if (is3DOrbitEnabled) toggle3DOrbit()
      measure?.cancelMode()
      markup?.setMode(mode)
    },
    toggleMarkupPanel: () => {
      measure?.cancelMode()
      markup?.cancelMode()
      const drawer = document.getElementById('mlcad-review-drawer')
      reviewPanel?.setOpen(Boolean(drawer?.hidden))
    },
    toggleMarkupVisibility: () => {
      markup?.toggleVisible()
    },
    isMarkupVisible: () => markup?.visible !== false,
    clearMarkups: () => {
      markup?.clearAll()
    },
    importMarkups: () => {
      markup?.importSidecar()
    },
    exportMarkups: () => {
      markup?.exportSidecar()
    },
    applyTheme: theme => {
      applyHtmlTheme(theme)
      i18n.applyToDocument()
      mainToolbarRef.current?.refresh()
    },
    getTheme: () =>
      (document.documentElement.getAttribute(
        'data-mlcad-theme'
      ) as AcExHtmlTheme | null) ?? 'dark',
    switchBackground: () => {
      switchDrawingBackground()
    },
    toggleOrtho: () => {
      measureSettingsRef.current?.toggleOrtho()
      mainToolbarRef.current?.refresh()
    },
    isOrtho: () => measureSettingsRef.current?.isOrtho() === true,
    togglePolarPanel: () => {
      const open = measureSettingsRef.current?.togglePolarPanel() ?? false
      mainToolbarRef.current?.refresh()
      return open
    },
    isPolarPanelOpen: () =>
      measureSettingsRef.current?.isPolarPanelOpen() === true,
    onChromeChange: onToolbarChromeChange,
    onExclusiveOpen: () => {
      if (!acexHtmlIsPhoneLayout()) return
      closeLayerDrawer()
      reviewPanel?.close()
      measurePanel?.close()
    },
    onCollapse: () => {
      dismissToolbarChrome()
      closeLayerDrawer()
      reviewPanel?.close()
      measurePanel?.close()
    }
  }

  const toolbarHost = document.getElementById('mlcad-toolbar')
  if (toolbarHost) {
    mainToolbarRef.current = setupAcExHtmlMainToolbar({
      host: toolbarHost,
      themeHost: root,
      i18n,
      viewerMode,
      enable3DNavigation,
      exportLayouts: snapshot.meta.exportLayouts !== false,
      layouts: snapshot.layouts.map(item => ({
        btrId: item.btrId,
        name: item.name
      })),
      getActiveLayoutBtrId: () => layout.btrId,
      readiness,
      handlers: toolbarHandlers
    })
  }

  const markGeometryReady = (ready: boolean) => {
    readiness.geometry = ready
    mainToolbarRef.current?.setGeometryReady(ready)
    viewCube?.sync()
    hostBridge?.notifyState()
  }
  const markOsnapReady = (ready: boolean) => {
    // View-only HTML has no measure/annotation buttons; treat OSNAP as ready
    // whenever geometry is ready so readiness stays consistent.
    if (!measureEnabled) {
      readiness.osnap = true
      mainToolbarRef.current?.setOsnapReady(true)
      hostBridge?.notifyState()
      return
    }
    readiness.osnap = ready
    mainToolbarRef.current?.setOsnapReady(ready)
    hostBridge?.notifyState()
  }

  const sortedLayerNames = [
    ...new Set([
      ...snapshot.layers.map(layer => layer.name),
      ...paperLayerGroups.keys(),
      ...modelLayerGroups.keys()
    ])
  ].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))

  layerPanel = setupLayerPanel({
    snapshot,
    layerVisible,
    layerGroupMaps: [paperLayerGroups, modelLayerGroups],
    layerExtents,
    statusEl,
    i18n,
    render,
    onVisibilityChange: () => {
      if (is3DOrbitEnabled) refreshOrbitDepthBounds()
    },
    zoomToLayer: (name, extents) => {
      if (!is3DOrbitEnabled) {
        zoomToExtents(extents)
        return
      }
      const layerRoot = modelLayerGroups.get(name)
      fit3DOrbitView(
        acexHtmlComputeOrbitBounds(layerRoot ?? modelRoot, extents, {
          includeHidden: layerRoot != null,
          clipToExtents: layerRoot == null
        })
      )
      render()
    },
    cancelZoomWindow: () => navToolsRef.current?.cancelZoomWindow(),
    osnapIndexes: [osnapIndex, modelOsnapIndex].filter(
      (index): index is AcExOsnapIndex => index != null
    ),
    sortedLayerNames,
    onChange: () => hostBridge?.notifyState(),
    closeOtherDrawers: () => {
      reviewPanel?.close()
      measurePanel?.close()
    },
    onPhoneOpen: drawer => drawerSheets.preparePhoneOpen(drawer)
  })

  reviewPanel = setupAcExHtmlReviewPanel({
    i18n,
    getMarkup: () => markup,
    closeOtherDrawers: () => {
      closeLayerDrawer()
      measurePanel?.close()
    },
    onPhoneOpen: drawer => drawerSheets.preparePhoneOpen(drawer)
  })

  measurePanel = setupAcExHtmlMeasurePanel({
    i18n,
    getMeasure: () => measure,
    closeOtherDrawers: () => {
      closeLayerDrawer()
      reviewPanel?.close()
    },
    onPhoneOpen: drawer => drawerSheets.preparePhoneOpen(drawer)
  })

  // While measure/markup is active, hide the toolbar sidebar and any open
  // results / layer drawers so they do not compete with session chrome.
  // Do not resize the canvas — session UI floats over the existing viewport.
  sessionChromeRef.current = {
    hide: () => {
      if (chromeBeforeSession) return
      const reviewDrawer = document.getElementById('mlcad-review-drawer')
      const measureDrawer = document.getElementById('mlcad-measure-drawer')
      chromeBeforeSession = {
        layerOpen: layerPanel?.isOpen() === true,
        reviewOpen: reviewDrawer != null && !reviewDrawer.hidden,
        measureOpen: measureDrawer != null && !measureDrawer.hidden
      }
      dismissToolbarChrome()
      if (chromeBeforeSession.layerOpen) layerPanel?.close()
      if (chromeBeforeSession.reviewOpen) reviewPanel?.close()
      if (chromeBeforeSession.measureOpen) measurePanel?.close()
      render()
    },
    restore: () => {
      const saved = chromeBeforeSession
      chromeBeforeSession = null
      if (saved?.layerOpen) layerPanel?.setOpen(true)
      if (saved?.reviewOpen) reviewPanel?.setOpen(true)
      if (saved?.measureOpen) measurePanel?.setOpen(true)
      render()
    }
  }

  const remountLayoutRoots = (
    target: AcExHtmlLayoutSnapshot,
    rebuildPaper: boolean
  ) => {
    layout = target
    syncBackground()
    if (target.isModelSpace) {
      scene.add(modelRoot)
    } else {
      scene.add(paperRoot)
      if (rebuildPaper) {
        populateLayoutGeometry(
          target,
          paperLayerGroups,
          paperRoot,
          paperWideLineMaterials
        )
      }
      if (hasPaperViewports) {
        modelScene.add(modelRoot)
      }
    }
  }

  const ensureLayoutGeometrySource = async (
    target: AcExHtmlLayoutSnapshot
  ): Promise<'package' | 'monolithic' | 'resident'> => {
    if (layoutGpuResident(target) || layoutHasBatchGeometry(target)) {
      return 'resident'
    }
    if (packageSession && packageLayoutHasChunks(target.btrId)) {
      await loadPackageLayoutGeometry(target)
      return 'package'
    }
    if (monolithicCompressed) {
      rehydrateMonolithicLayout(target)
      return 'monolithic'
    }
    return 'resident'
  }

  const switchLayoutAsync = async (btrId: string, reportFailures = false) => {
    if (layoutSwitchInProgress) {
      throw new AcExHtmlHostBridgeError(
        'busy',
        'A layout switch is in progress'
      )
    }
    layoutSwitchInProgress = true
    try {
      await performSwitchLayoutAsync(btrId, reportFailures)
    } finally {
      layoutSwitchInProgress = false
      hostBridge?.notifyState()
    }
  }

  const performSwitchLayoutAsync = async (
    btrId: string,
    reportFailures: boolean
  ) => {
    if (btrId === layout.btrId) return
    const next = snapshot.layouts.find(item => item.btrId === btrId)
    if (!next) return

    if (is3DOrbitEnabled) toggle3DOrbit()

    const previousLayout = layout
    const previousWasPaper = !previousLayout.isModelSpace

    lastViewByLayout.set(layout.btrId, captureViewState())
    navToolsRef.current?.cancelZoomWindow()
    measure?.cancelMode()
    markup?.cancelMode()
    osnapMarker?.hide()

    if (!layout.isModelSpace) {
      disposePaperGeometry()
    }
    paperRoot.removeFromParent()
    modelRoot.removeFromParent()

    layout = next

    // Mount roots before any progressive fetch so each chunk can paint.
    // (First open already attaches roots before package load; switch used to
    // defer scene.add until after all chunks finished.)
    if (layout.isModelSpace) {
      scene.add(modelRoot)
    } else {
      scene.add(paperRoot)
      if (hasPaperViewports) {
        modelScene.add(modelRoot)
      }
    }

    syncBackground()

    // Frame the target layout BEFORE geometry / OSNAP reload. Otherwise the
    // camera stays on the previous paper/model view and progressive chunks
    // paint off-screen until load finishes.
    const cachedLayerExtents = layerExtentsByLayout.get(btrId)
    if (cachedLayerExtents) {
      layerExtents.clear()
      for (const [name, extents] of cachedLayerExtents) {
        layerExtents.set(name, extents)
      }
    } else {
      layerExtents.clear()
    }
    const savedBeforeLoad = lastViewByLayout.get(btrId)
    if (savedBeforeLoad) {
      flyTo(
        savedBeforeLoad.centerX,
        savedBeforeLoad.centerY,
        savedBeforeLoad.zoom
      )
    } else {
      fit()
      originalByLayout.set(btrId, captureViewState())
    }
    layerPanel?.syncLayerZoomButtons()
    render()

    let geometrySource: 'package' | 'monolithic' | 'resident' = 'resident'
    try {
      const needsActiveLoad = layoutNeedsGeometrySource(layout)
      const needsModelLoad =
        !layout.isModelSpace &&
        hasPaperViewports &&
        modelLayout != null &&
        layoutNeedsGeometrySource(modelLayout)
      if (needsActiveLoad || needsModelLoad) {
        markGeometryReady(false)
        if (measureEnabled) markOsnapReady(false)
        geometrySource = await ensureLayoutGeometrySource(layout)
        if (needsModelLoad && modelLayout) {
          await ensureLayoutGeometrySource(modelLayout)
        }
        markGeometryReady(true)
      }
    } catch (error) {
      statusEl.textContent = i18n.t('status.loadFailed', {
        error: String(error)
      })
      if (!next.isModelSpace) {
        disposePaperGeometry()
      }
      paperRoot.removeFromParent()
      modelRoot.removeFromParent()
      try {
        await ensureLayoutGeometrySource(previousLayout)
      } catch {
        // Fall through to remount whatever is left.
      }
      remountLayoutRoots(
        previousLayout,
        previousWasPaper &&
          (layoutHasBatchGeometry(previousLayout) ||
            layoutGpuResident(previousLayout))
      )
      const restored = lastViewByLayout.get(previousLayout.btrId)
      if (restored) {
        flyTo(restored.centerX, restored.centerY, restored.zoom)
      } else {
        fit()
      }
      const cachedPrevExtents = layerExtentsByLayout.get(previousLayout.btrId)
      if (cachedPrevExtents) {
        layerExtents.clear()
        for (const [name, extents] of cachedPrevExtents) {
          layerExtents.set(name, extents)
        }
      } else if (layoutHasBatchGeometry(previousLayout)) {
        const restoredExtents = acexHtmlComputeLayerExtentsMap(
          previousLayout.lineBatches,
          previousLayout.meshBatches
        )
        layerExtents.clear()
        for (const [name, extents] of restoredExtents) {
          layerExtents.set(name, extents)
        }
      }
      layerPanel?.syncLayerZoomButtons()

      measure?.syncLayoutVisibility()
      markup?.syncLayoutVisibility()
      markGeometryReady(true)
      // Unlock measure even if snap rebuild is skipped; avoid leaving chrome gated.
      markOsnapReady(true)
      mainToolbarRef.current?.refresh()
      recomputeOsnapThresholdWcs()
      bumpSnapCacheKey()
      render()
      if (reportFailures) throw error
      return
    }

    if (!layout.isModelSpace) {
      // Package load already uploaded batches; monolithic rehydrate needs populate.
      if (
        geometrySource !== 'package' &&
        paperLayerGroups.size === 0 &&
        layoutHasBatchGeometry(layout)
      ) {
        populateLayoutGeometry(
          layout,
          paperLayerGroups,
          paperRoot,
          paperWideLineMaterials
        )
      }
    } else if (
      geometrySource === 'monolithic' &&
      modelLayerGroups.size === 0 &&
      layoutHasBatchGeometry(layout)
    ) {
      // Model root is already on the scene; rebuild GPU from rehydrated batches.
      populateLayoutGeometry(
        layout,
        modelLayerGroups,
        modelRoot,
        modelWideLineMaterials
      )
    }

    // Free the previous package layout only after the next one is on screen.
    if (packageSession) {
      if (!previousLayout.isModelSpace) {
        unloadPackageLayout(previousLayout, { disposeGpu: false })
      } else if (!hasPaperViewports && !layout.isModelSpace) {
        unloadPackageLayout(previousLayout, { disposeGpu: true })
      }
    } else if (!previousLayout.isModelSpace) {
      releaseLayoutBatchBuffers(previousLayout)
      previousLayout.osnap = undefined
    } else if (!hasPaperViewports && !layout.isModelSpace) {
      clearLayoutSceneGeometry(previousLayout)
      releaseLayoutBatchBuffers(previousLayout)
      previousLayout.osnap = undefined
    }

    // Hybrid OSNAP indexes lineBatches; restore CPU when GPU stayed resident
    // (e.g. model space kept under paper viewports) after releaseCpuAfterGpuUpload.
    let layoutFailure: Error | undefined
    if (measureEnabled) {
      try {
        await ensureLayoutCpuBatches(layout)
        if (!layout.isModelSpace && hasPaperViewports && modelLayout) {
          await ensureLayoutCpuBatches(modelLayout)
        }
      } catch (error) {
        layoutFailure =
          error instanceof Error ? error : new Error(String(error))
        statusEl.textContent = i18n.t('status.loadFailed', {
          error: String(error)
        })
      }
    }

    if (layoutHasBatchGeometry(layout)) {
      const nextLayerExtents = acexHtmlComputeLayerExtentsMap(
        layout.lineBatches,
        layout.meshBatches
      )
      layerExtents.clear()
      for (const [name, extents] of nextLayerExtents) {
        layerExtents.set(name, extents)
      }
      layerExtentsByLayout.set(layout.btrId, new Map(layerExtents))
    }
    // Always attempt a refresh (same as paintPackageChunk). When CPU batches
    // were already released, collect yields nothing and the helper keeps the
    // pre-release cache so fitSmart still works.
    refreshBatchExtentCache(layout)
    layerPanel?.syncLayerZoomButtons()

    if (measureEnabled) {
      markOsnapReady(false)
    }

    if (osnapIndex && layoutHasBatchGeometry(layout)) {
      // Defer rebuild when ACEO sidecars are still pending — tessellating all
      // line/mesh batches first would freeze the UI and delay Network fetches.
      const layoutRef = packageSession?.manifest.layouts.find(
        item => item.btrId === layout.btrId
      )
      const pendingOsnap =
        packageSession != null &&
        measureEnabled &&
        (layout.osnap == null ||
          !packageSession.loadedOsnapLayouts.has(layout.btrId)) &&
        (layoutRef?.osnapChunkIds?.length ?? 0) > 0
      if (!pendingOsnap) {
        const workEstimate = estimateOsnapRebuildWork(layout)
        if (workEstimate > 8000) {
          statusEl.textContent = i18n.t('status.buildingOsnap')
          await accmYieldForPaint()
        }
        try {
          await osnapIndex.rebuildAsync(layout, osnapIndexYield)
          for (const [name, visible] of layerVisible) {
            osnapIndex.setLayerHidden(name, visible === false)
          }
          clearStatusBar()
        } catch (error) {
          layoutFailure =
            error instanceof Error ? error : new Error(String(error))
          statusEl.textContent = i18n.t('status.loadFailed', {
            error: String(error)
          })
        }
      }
    }

    // Camera was already restored before progressive load; keep the same view.

    measure?.syncLayoutVisibility()
    markup?.syncLayoutVisibility()
    mainToolbarRef.current?.refresh()
    recomputeOsnapThresholdWcs()
    bumpSnapCacheKey()
    render()

    // OSNAP last: geometry is already on screen.
    if (packageSession && measureEnabled) {
      try {
        await loadPackageLayoutOsnap(layout)
        if (!layout.isModelSpace && hasPaperViewports && modelLayout) {
          await loadPackageLayoutOsnap(modelLayout)
        }
        await rebuildOsnapForLoadedGeometry()
        bumpSnapCacheKey()
        render()
        measure?.refreshIdleStatus()
        markOsnapReady(true)
      } catch (error) {
        layoutFailure =
          error instanceof Error ? error : new Error(String(error))
        statusEl.textContent = i18n.t('status.loadFailed', {
          error: String(error)
        })
        markOsnapReady(true)
      }
    } else if (measureEnabled) {
      try {
        await rebuildOsnapForLoadedGeometry()
        markOsnapReady(true)
      } catch (error) {
        layoutFailure =
          error instanceof Error ? error : new Error(String(error))
        markOsnapReady(true)
      }
    }

    // Drop CPU again now that the new layout is on GPU (+ snap index ready).
    releaseCpuAfterGpuUpload()
    if (reportFailures && layoutFailure) throw layoutFailure
  }

  controls.addEventListener('change', () => {
    AcExHtmlCameraZoomUniform.value = camera.zoom
    recomputeOsnapThresholdWcs()
    bumpSnapCacheKey()
    render()
    scheduleHostStateNotification()
  })

  const navTools = setupAcExHtmlNavTools({
    root,
    i18n,
    screenToWcs,
    zoomToExtents,
    exitDrawingTools: () => {
      measure?.cancelMode()
      markup?.cancelMode()
    },
    isDrawingActive: isToolActive,
    onModeChange: () => {
      setLeftPanForTools()
      hostBridge?.notifyState()
    },
    getReadyStatus: () => readyStatus,
    statusEl
  })
  navToolsRef.current = navTools
  setLeftPanForTools()

  setupToolPointerInput({
    domElement: renderer.domElement,
    root,
    screenToWcs,
    getMeasure: () => measure,
    getMarkup: () => markup,
    getNavTools: () => navToolsRef.current,
    getMouseBindings: () => mouseBindings,
    is3DOrbitEnabled: () => is3DOrbitEnabled,
    prepareOrbitAxis,
    confirmDrawingSession,
    render
  })

  setupPanCursorFeedback(renderer.domElement, event => {
    const mode = is3DOrbitEnabled ? '3d' : '2d'
    const selectionPans = navToolsRef.current?.isPanEnabled() ?? !isToolActive()
    if (
      selectionPans &&
      !event.shiftKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      acapMatchesMouseSelection(mouseBindings, mode, event)
    ) {
      return true
    }
    return acapResolveMouseNavigation(mouseBindings, mode, event) === 'pan'
  })

  renderer.domElement.addEventListener('contextmenu', event => {
    event.preventDefault()
  })

  i18n.setOnChange(() => {
    acapRegisterHtmlViewerControlsI18n(i18n.locale)
    readyStatus = ''
    if (!measure?.isActive && !markup?.isActive) {
      measure?.refreshIdleStatus()
      markup?.refreshIdleStatus()
    }
    layerPanel?.refreshLayerLabels()
    reviewPanel?.refreshLabels()
    measurePanel?.refreshLabels()
    sessionPanel?.refreshLabels()
    measureSettingsRef.current?.refreshLabels()
    sessionDrawStyleRef.current?.refreshLabels()
    mainToolbarRef.current?.refreshLabels()
    viewCube?.refreshLabels()
    expiryMonitor?.refreshLabels()
    // Re-apply visibility button label after i18n DOM refresh.
    if (markup) {
      markup.setVisible(markup.visible)
    }
    if (measure) {
      measure.setVisible(measure.visible)
    }
    // Theme button keys may have been overwritten by applyToDocument; re-sync.
    applyHtmlTheme(
      (document.documentElement.getAttribute(
        'data-mlcad-theme'
      ) as AcExHtmlTheme | null) ?? 'dark'
    )
    i18n.applyToDocument()
    mainToolbarRef.current?.refresh()
    // Refresh rebuilds toolbar DOM; restore nav pressed state afterward.
    navToolsRef.current?.syncButtons()
    sessionDrawStyleRef.current?.refresh()
    hostBridge?.notifyState()
  })

  let pendingFileDialog: HTMLDialogElement | null = null
  const isHostAccessOpen = () => {
    const loading = document.getElementById('mlcad-loading')
    return (
      loading?.classList.contains('mlcad-loading--done') === true &&
      (expiresAt == null || Date.now() <= expiresAt)
    )
  }

  const getHostState = (): AcExHtmlHostState => ({
    viewerMode,
    readiness: { ...readiness },
    exportLayouts: snapshot.meta.exportLayouts !== false,
    activeLayoutId: layout.btrId,
    layouts: snapshot.layouts.map(item => ({
      id: item.btrId,
      name: item.name,
      isModelSpace: item.isModelSpace
    })),
    layers: sortedLayerNames.map(name => ({
      name,
      visible: layerVisible.get(name) !== false
    })),
    layerPanelOpen: layerPanel?.isOpen() === true,
    navigation: navTools.getMode(),
    camera: is3DOrbitEnabled
      ? {
          centerX: orbitControls.target.x,
          centerY: orbitControls.target.y,
          zoom: orbitCamera.zoom
        }
      : captureViewState(),
    measurement: measure
      ? {
          mode: measure.mode,
          visible: measure.visible,
          panelOpen:
            document.getElementById('mlcad-measure-drawer')?.hidden === false
        }
      : null,
    markup: markup
      ? {
          mode: markup.mode,
          visible: markup.visible,
          panelOpen:
            document.getElementById('mlcad-review-drawer')?.hidden === false
        }
      : null,
    history: {
      canUndo:
        measure?.canUndoLastVertex() === true || sessionHistory.canUndo(),
      canRedo: sessionHistory.canRedo(),
      canErase: markup?.hasSelection === true || measure?.hasSelection === true
    },
    settings: {
      theme: toolbarHandlers.getTheme(),
      locale: i18n.locale,
      simulatedMouse: acexIsSimulatedMouseEnabled(),
      backgroundSwapped,
      ortho: measureSettingsRef.current?.state.ortho === true,
      polar: measureSettingsRef.current?.state.polar === true,
      polarAngle: measureSettingsRef.current?.state.polarAng ?? null,
      polarPanelOpen: measureSettingsRef.current?.isPolarPanelOpen() === true
    }
  })

  const requireGeometry = () => {
    if (layoutSwitchInProgress) {
      throw new AcExHtmlHostBridgeError(
        'busy',
        'A layout switch is in progress'
      )
    }
    if (!readiness.geometry) {
      throw new AcExHtmlHostBridgeError(
        'not-ready',
        'Drawing geometry is not ready'
      )
    }
  }

  const requireReview = () => {
    if (!measure || !markup || !measureSettingsRef.current) {
      throw new AcExHtmlHostBridgeError(
        'unsupported',
        'Measurement and markup are not available in this viewer'
      )
    }
    return { measure, markup, settings: measureSettingsRef.current }
  }

  const requireReviewReady = () => {
    const review = requireReview()
    requireGeometry()
    if (!readiness.osnap) {
      throw new AcExHtmlHostBridgeError(
        'not-ready',
        'Measurement and markup are not ready'
      )
    }
    return review
  }

  const requestFileAction = (
    key:
      | 'toolbar.measureImport'
      | 'toolbar.measureExport'
      | 'toolbar.markupImport'
      | 'toolbar.markupExport',
    action: () => void
  ): 'awaiting-user' => {
    if (pendingFileDialog) {
      throw new AcExHtmlHostBridgeError(
        'busy',
        'Another file interaction is already open'
      )
    }
    const dialog = document.createElement('dialog')
    const label = i18n.t(key)
    dialog.setAttribute('aria-label', label)
    dialog.style.cssText =
      'background:var(--mlcad-ui-bg-elevated);color:var(--mlcad-ui-text);border:1px solid var(--mlcad-ui-border);border-radius:8px;padding:20px;'
    const confirm = document.createElement('button')
    confirm.type = 'button'
    confirm.textContent = label
    const cancel = document.createElement('button')
    cancel.type = 'button'
    cancel.textContent = i18n.t('drawStyle.cancel')
    cancel.style.marginInlineStart = '8px'
    dialog.append(confirm, cancel)
    root.appendChild(dialog)
    pendingFileDialog = dialog
    dialog.addEventListener('close', () => {
      if (pendingFileDialog === dialog) pendingFileDialog = null
      dialog.remove()
    })
    cancel.addEventListener('click', () => dialog.close())
    confirm.addEventListener('click', () => {
      try {
        if (!isHostAccessOpen()) {
          throw new AcExHtmlHostBridgeError(
            'access-blocked',
            'The viewer access gate is closed'
          )
        }
        action()
      } catch (error) {
        console.error('HTML host bridge file interaction failed', error)
        statusEl.textContent = i18n.t('status.loadFailed', {
          error: String(error)
        })
      } finally {
        dialog.close()
      }
    })
    try {
      dialog.showModal()
    } catch (error) {
      pendingFileDialog = null
      dialog.remove()
      throw error
    }
    return 'awaiting-user'
  }

  const executeHostCommand = async (
    command: AcExHtmlHostCommand
  ): Promise<void | 'awaiting-user'> => {
    switch (command.type) {
      case 'get-state':
        return
      case 'set-navigation':
        requireGeometry()
        toolbarHandlers.setNavMode(command.mode)
        break
      case 'zoom':
        requireGeometry()
        if (command.mode === 'saved') toolbarHandlers.restoreSavedView()
        else if (command.mode === 'extents') toolbarHandlers.fit()
        else if (command.mode === 'smart') toolbarHandlers.fitSmart()
        else {
          const factor = command.mode === 'in' ? 1.2 : 1 / 1.2
          const activeCamera = is3DOrbitEnabled ? orbitCamera : camera
          const activeControls = is3DOrbitEnabled ? orbitControls : controls
          const zoom = Math.min(
            activeControls.maxZoom,
            Math.max(activeControls.minZoom, activeCamera.zoom * factor)
          )
          if (!Number.isFinite(zoom) || zoom <= 0) {
            throw new AcExHtmlHostBridgeError(
              'operation-failed',
              'Cannot apply the requested zoom'
            )
          }
          if (is3DOrbitEnabled) {
            orbitCamera.zoom = zoom
            orbitCamera.updateProjectionMatrix()
            orbitControls.update()
            scheduleHostStateNotification()
          } else {
            flyTo(controls.target.x, controls.target.y, zoom)
          }
          render()
        }
        break
      case 'cancel':
        navTools.cancelZoomWindow()
        measure?.cancelMode()
        markup?.cancelMode()
        break
      case 'layer-panel':
        requireGeometry()
        if (!layerPanel) {
          throw new AcExHtmlHostBridgeError('unsupported', 'Layers unavailable')
        }
        layerPanel.setOpen(command.open)
        break
      case 'set-layer':
        requireGeometry()
        if (!layerPanel?.setLayerVisible(command.name, command.visible)) {
          throw new AcExHtmlHostBridgeError('invalid-command', 'Unknown layer')
        }
        break
      case 'set-all-layers':
        requireGeometry()
        if (!layerPanel) {
          throw new AcExHtmlHostBridgeError('unsupported', 'Layers unavailable')
        }
        layerPanel.setAllLayersVisible(command.visible)
        break
      case 'zoom-layer':
        requireGeometry()
        if (!sortedLayerNames.includes(command.name)) {
          throw new AcExHtmlHostBridgeError('invalid-command', 'Unknown layer')
        }
        if (!layerPanel?.zoomToLayer(command.name)) {
          throw new AcExHtmlHostBridgeError(
            'not-ready',
            'Layer has no available extents'
          )
        }
        break
      case 'set-layout':
        requireGeometry()
        if (snapshot.meta.exportLayouts === false) {
          throw new AcExHtmlHostBridgeError(
            'unsupported',
            'Layout switching was not exported'
          )
        }
        if (!snapshot.layouts.some(item => item.btrId === command.id)) {
          throw new AcExHtmlHostBridgeError('invalid-command', 'Unknown layout')
        }
        if (measureEnabled && !readiness.osnap) {
          throw new AcExHtmlHostBridgeError(
            'not-ready',
            'Object-snap indexing is not ready'
          )
        }
        await switchLayoutAsync(command.id, true)
        break
      case 'measure-mode':
        requireReviewReady()
        toolbarHandlers.setMeasureMode(command.mode)
        break
      case 'measure-panel': {
        requireReviewReady()
        const drawer = document.getElementById('mlcad-measure-drawer')
        if (!drawer || !measurePanel) {
          throw new AcExHtmlHostBridgeError(
            'unsupported',
            'Measurement panel unavailable'
          )
        }
        if (drawer.hidden === command.open) toolbarHandlers.toggleMeasurePanel()
        break
      }
      case 'measure-visible': {
        const review = requireReviewReady()
        if (review.measure.visible !== command.visible) {
          toolbarHandlers.toggleMeasureVisibility()
        }
        break
      }
      case 'measure-clear':
        requireReviewReady()
        toolbarHandlers.clearMeasurements()
        break
      case 'measure-import':
        requireReviewReady()
        return requestFileAction('toolbar.measureImport', () =>
          toolbarHandlers.importMeasurements()
        )
      case 'measure-export':
        requireReviewReady()
        return requestFileAction('toolbar.measureExport', () =>
          toolbarHandlers.exportMeasurements()
        )
      case 'markup-mode':
        requireReviewReady()
        toolbarHandlers.setMarkupMode(command.mode)
        break
      case 'markup-panel': {
        requireReviewReady()
        const drawer = document.getElementById('mlcad-review-drawer')
        if (!drawer || !reviewPanel) {
          throw new AcExHtmlHostBridgeError(
            'unsupported',
            'Markup panel unavailable'
          )
        }
        if (drawer.hidden === command.open) toolbarHandlers.toggleMarkupPanel()
        break
      }
      case 'markup-visible': {
        const review = requireReviewReady()
        if (review.markup.visible !== command.visible) {
          toolbarHandlers.toggleMarkupVisibility()
        }
        break
      }
      case 'markup-clear':
        requireReviewReady()
        toolbarHandlers.clearMarkups()
        break
      case 'markup-import':
        requireReviewReady()
        return requestFileAction('toolbar.markupImport', () =>
          toolbarHandlers.importMarkups()
        )
      case 'markup-export':
        requireReviewReady()
        return requestFileAction('toolbar.markupExport', () =>
          toolbarHandlers.exportMarkups()
        )
      case 'undo':
        requireReviewReady()
        if (!getHostState().history.canUndo) {
          throw new AcExHtmlHostBridgeError('not-ready', 'Nothing to undo')
        }
        runSessionUndo()
        break
      case 'redo':
        requireReviewReady()
        if (!sessionHistory.canRedo()) {
          throw new AcExHtmlHostBridgeError('not-ready', 'Nothing to redo')
        }
        runSessionRedo()
        break
      case 'erase':
        requireReviewReady()
        if (!getHostState().history.canErase) {
          throw new AcExHtmlHostBridgeError('not-ready', 'Nothing is selected')
        }
        eraseSelected()
        break
      case 'selection-color':
      case 'selection-text-height': {
        requireReviewReady()
        const dialog =
          command.type === 'selection-color'
            ? acexOpenHtmlSelectionColor(shortCutSelection)
            : acexOpenHtmlSelectionTextHeight(shortCutSelection)
        if (!dialog) {
          throw new AcExHtmlHostBridgeError('not-ready', 'Nothing is selected')
        }
        void dialog.catch(error => {
          console.error('HTML host bridge selection dialog failed', error)
          statusEl.textContent = i18n.t('status.loadFailed', {
            error: String(error)
          })
        })
        return 'awaiting-user'
      }
      case 'set-theme':
        toolbarHandlers.applyTheme(command.theme)
        break
      case 'toggle-background':
        toolbarHandlers.switchBackground()
        break
      case 'set-locale':
        i18n.setLocale(command.locale)
        break
      case 'set-simulated-mouse':
        acexSetSimulatedMouseEnabled(command.enabled)
        if (acexIsSimulatedMouseEnabled() !== command.enabled) {
          throw new AcExHtmlHostBridgeError(
            'operation-failed',
            'Could not save the simulated mouse setting'
          )
        }
        syncSimulatedMouseButton(command.enabled, i18n)
        break
      case 'set-ortho': {
        const { settings } = requireReview()
        if (settings.isOrtho() !== command.enabled) settings.toggleOrtho()
        break
      }
      case 'polar-panel':
        requireReview().settings.setPolarPanelOpen(command.open)
        break
      case 'set-polar':
        requireReview().settings.setPolarAngle(command.angle)
        break
    }
    mainToolbarRef.current?.refresh()
  }

  const initializeHostBridge = () => {
    const configElement = document.getElementById('mlcad-host-bridge')
    if (!configElement || window.parent === window) return
    try {
      const config: unknown = JSON.parse(configElement.textContent ?? '')
      if (
        typeof config !== 'object' ||
        config === null ||
        !('parentOrigin' in config) ||
        typeof config.parentOrigin !== 'string'
      ) {
        throw new Error('Invalid host bridge configuration')
      }
      const { parentOrigin } = acexHtmlNormalizeHostBridgeConfig({
        parentOrigin: config.parentOrigin
      })
      hostBridge = setupAcExHtmlHostBridge({
        window,
        parentOrigin,
        getState: getHostState,
        execute: executeHostCommand,
        isAccessible: isHostAccessOpen,
        onConnect: () => {
          if (
            new URLSearchParams(window.location.search).get('toolbar') !==
            'host'
          ) {
            return
          }
          mainToolbarRef.current?.dismissOpenChildren()
          measureSettingsRef.current?.close()
          mainToolbarRef.current?.destroy()
          mainToolbarRef.current = null
          if (toolbarHost) toolbarHost.style.display = 'none'
          root.classList.add('mlcad-host-controls')
          shortCutToolbarRef.current?.dispose()
          shortCutToolbarRef.current = null
          drawerSheets.syncInset()
          resize()
          render()
        }
      })
      root.addEventListener('click', scheduleHostStateNotification, true)
      root.addEventListener('change', scheduleHostStateNotification, true)
    } catch (error) {
      console.error('Could not start HTML host bridge', error)
    }
  }

  window.addEventListener('keydown', event => {
    // Don't steal keys from real text fields; markup inline edit uses
    // stopPropagation on its own keydown handler.
    const target = event.target as HTMLElement | null
    if (
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement ||
      (target?.isContentEditable &&
        target.closest('.mlcad-markup-text-editing'))
    ) {
      return
    }
    if (
      event.key === 'Escape' &&
      !isToolActive() &&
      navToolsRef.current?.getMode() === 'zoom-window'
    ) {
      event.preventDefault()
      navToolsRef.current.cancelZoomWindow()
      return
    }
    if (!measure || !markup) return
    if (
      measure.handleKeyDown(event.key, event) ||
      markup.handleKeyDown(event.key)
    ) {
      event.preventDefault()
      return
    }
    if (
      measure.handleSelectionKeyDown(event.key, event) ||
      markup.handleSelectionKeyDown(event.key, event)
    ) {
      event.preventDefault()
    }
  })

  window.addEventListener('resize', () => {
    resize()
    mainToolbarRef.current?.syncLayout()
    recomputeOsnapThresholdWcs()
    bumpSnapCacheKey()
    render()
  })

  window.addEventListener('pagehide', () => {
    viewCube?.dispose()
    viewCubeOverlay?.dispose()
    hostBridge?.dispose()
    hostBridge = null
    if (hostStateTimer !== null) window.clearTimeout(hostStateTimer)
    pendingFileDialog?.close()
    mainToolbarRef.current?.destroy()
    mainToolbarRef.current = null
  })

  resize()
  if (snapshot.meta.initialView === 'current' && snapshot.meta.viewState) {
    const { centerX, centerY, zoom } = snapshot.meta.viewState
    flyTo(centerX, centerY, zoom)
    render()
  } else {
    fit()
  }
  const initialView = captureViewState()
  originalByLayout.set(layout.btrId, initialView)
  lastViewByLayout.set(layout.btrId, initialView)
  // Shared typed arrays back the snapshot and THREE attributes until hybrid
  // OSNAP (measure) finishes. After that, release CPU — GPU stays; switching
  // layouts rehydrates from package chunks or retained monolithic gzip.
  if (!packageSession && !measureEnabled) {
    releaseCpuAfterGpuUpload()
  }
  measure?.refreshIdleStatus()
  if (expiresAt != null) {
    expiryMonitor = setupAcExHtmlExpiryMonitor({
      expiresAt,
      i18n,
      onExpire: () => {
        // Keep the canvas mounted under the expired gate; interaction is blocked
        // by the loading overlay.
        shortCutToolbarRef.current?.syncTopOffset()
        pendingFileDialog?.close()
      }
    })
    shortCutToolbarRef.current?.syncTopOffset()
  }
  // Reveal the canvas before package chunks / OSNAP indexing finish so the
  // drawing paints while background work continues. Toolbar stays disabled
  // until geometry is ready; canvas wheel / pinch zoom still works.
  hideLoading()
  initializeHostBridge()

  if (!packageSession) {
    markGeometryReady(true)
    if (measureEnabled) {
      markOsnapReady(false)
      try {
        await rebuildOsnapForLoadedGeometry()
        recomputeOsnapThresholdWcs()
        bumpSnapCacheKey()
        measure?.refreshIdleStatus()
        render()
        markOsnapReady(true)
      } catch (error) {
        showViewerError(i18n.t('status.loadFailed', { error: String(error) }))
        // Drawing is visible; allow measure/annotation without a full snap index.
        markOsnapReady(true)
      }
      releaseCpuAfterGpuUpload()
    } else {
      markOsnapReady(true)
    }
  }

  if (packageSession) {
    try {
      const firstPaintLayouts: AcExHtmlLayoutSnapshot[] = [layout]
      if (!layout.isModelSpace && hasPaperViewports && modelLayout) {
        firstPaintLayouts.push(modelLayout)
      }
      for (const target of firstPaintLayouts) {
        await loadPackageLayoutGeometry(target)
      }
      // Leave the last "n/n" up only while chunks are in flight. View-only
      // packages never replace it with an OSNAP status, so clear it now.
      clearStatusBar()
      layerPanel?.syncLayerZoomButtons()
      recomputeOsnapThresholdWcs()
      bumpSnapCacheKey()
      measure?.refreshIdleStatus()
      render()
      markGeometryReady(true)

      // Cache per-layer extents while CPU batches are still resident.
      const paintedExtents = acexHtmlComputeLayerExtentsMap(
        layout.lineBatches,
        layout.meshBatches
      )
      layerExtents.clear()
      for (const [name, extents] of paintedExtents) {
        layerExtents.set(name, extents)
      }
      layerExtentsByLayout.set(layout.btrId, new Map(layerExtents))
      refreshBatchExtentCache(layout)
      layerPanel?.syncLayerZoomButtons()

      // ACEO now holds curves/points only (lines come from geometry batches).
      // Load the small catalog first, then build a hybrid index while CPU
      // lineBatches are still resident — before releaseCpuAfterGpuUpload.
      if (measureEnabled) {
        markOsnapReady(false)
        for (const target of firstPaintLayouts) {
          await loadPackageLayoutOsnap(target)
        }
        await rebuildOsnapForLoadedGeometry()
        recomputeOsnapThresholdWcs()
        bumpSnapCacheKey()
        measure?.refreshIdleStatus()
        render()
        markOsnapReady(true)
      } else {
        markOsnapReady(true)
      }

      releaseCpuAfterGpuUpload()
    } catch (error) {
      showViewerError(i18n.t('status.loadFailed', { error: String(error) }))
      // Unlock chrome even when package geometry / OSNAP failed mid-stream so
      // the toolbar does not stay permanently disabled after the error gate.
      markGeometryReady(true)
      markOsnapReady(true)
    }
  }
}

interface AcExLayerRowRefs {
  /** Layer name shown in the row. */
  name: string
  /** Per-layer zoom button whose `title` / `aria-label` are retranslated. */
  zoomBtn: HTMLButtonElement
}

/** Dependencies passed into {@link setupLayerPanel}. */
interface AcExLayerPanelContext {
  /** Full snapshot (layer table and metadata). */
  snapshot: AcExHtmlSnapshot
  /** Mutable visibility map shared with the THREE layer groups. */
  layerVisible: Map<string, boolean>
  /** THREE groups keyed by layer name (paper and/or model space). */
  layerGroupMaps: Map<string, THREE.Group>[]
  /** Precomputed XY extents per layer for zoom-to-layer. */
  layerExtents: Map<string, AcExHtmlExtents | null>
  /** Footer status bar element. */
  statusEl: HTMLElement
  /** I18n instance for drawer strings. */
  i18n: AcExHtmlI18n
  /** Redraws the WebGL canvas after visibility changes. */
  render: () => void
  /** Refreshes any cached bounds affected by a visibility change. */
  onVisibilityChange: () => void
  /** Fits the camera to the given layer extents and redraws. */
  zoomToLayer: (name: string, extents: AcExHtmlExtents) => void
  /** Clears an in-progress zoom-window rubber band / mode before layer zoom. */
  cancelZoomWindow: () => void
  /** Object-snap indexes updated when layer visibility changes. */
  osnapIndexes: AcExOsnapIndex[]
  /** Sorted layer names for bulk show/hide actions. */
  sortedLayerNames: string[]
  /** Close the review drawer when the layer drawer opens. */
  closeOtherDrawers?: () => void
  /** Phone: park the drawer and dismiss open strips. */
  onPhoneOpen?: (drawer: HTMLElement) => void
  /** Reports layer visibility or drawer changes to an embedding host. */
  onChange?: () => void
}

/** Handles returned by {@link setupLayerPanel} for locale-driven UI updates. */
interface AcExLayerPanelController {
  /** Reapplies `layers.zoomTo` labels on every per-layer zoom button. */
  refreshLayerLabels: () => void
  /** Enables/disables per-layer zoom after the active layout changes. */
  syncLayerZoomButtons: () => void
  /** Opens or closes the layer drawer. */
  setOpen: (open: boolean) => void
  /** Closes the layer drawer. */
  close: () => void
  /** Whether the layer drawer is currently open. */
  isOpen: () => boolean
  /** Sets one known layer's visibility; returns false for an unknown layer. */
  setLayerVisible: (name: string, visible: boolean) => boolean
  /** Sets the visibility of every exported layer. */
  setAllLayersVisible: (visible: boolean) => void
  /** Zooms to a layer with available extents. */
  zoomToLayer: (name: string) => boolean
}

function setupLayerPanel(
  ctx: AcExLayerPanelContext
): AcExLayerPanelController | null {
  const {
    snapshot,
    layerVisible,
    layerGroupMaps,
    layerExtents,
    statusEl,
    i18n,
    render,
    onVisibilityChange,
    zoomToLayer: fitLayer,
    cancelZoomWindow,
    osnapIndexes,
    sortedLayerNames,
    closeOtherDrawers,
    onPhoneOpen,
    onChange
  } = ctx

  const layersBtn = document.getElementById('mlcad-layers-btn')
  const layerDrawer = document.getElementById('mlcad-layer-drawer')
  const layerList = document.getElementById('mlcad-layer-list')
  const layerClose = document.getElementById('mlcad-layer-close')
  const showAllBtn = document.getElementById('mlcad-layer-show-all')
  const hideAllBtn = document.getElementById('mlcad-layer-hide-all')
  if (!layerDrawer || !layerList) return null

  const layerRows: AcExLayerRowRefs[] = []

  const sortedLayers = sortedLayerNames
  const layerNames = new Set(sortedLayers)

  const layerMeta = new Map(snapshot.layers.map(layer => [layer.name, layer]))

  const checkboxes = new Map<string, HTMLInputElement>()

  const setGroupsVisible = (name: string, visible: boolean) => {
    for (const groups of layerGroupMaps) {
      const group = groups.get(name)
      if (group) group.visible = visible
    }
  }

  const setLayerVisible = (name: string, visible: boolean) => {
    if (!layerNames.has(name)) return false
    layerVisible.set(name, visible)
    setGroupsVisible(name, visible)
    for (const index of osnapIndexes) {
      index.setLayerHidden(name, !visible)
    }
    onVisibilityChange()
    const checkbox = checkboxes.get(name)
    if (checkbox) checkbox.checked = visible
    render()
    onChange?.()
    return true
  }

  const setAllLayersVisible = (visible: boolean) => {
    for (const name of sortedLayers) {
      layerVisible.set(name, visible)
      setGroupsVisible(name, visible)
    }
    if (visible) {
      for (const index of osnapIndexes) {
        index.showAllLayers()
      }
    } else {
      for (const index of osnapIndexes) {
        index.hideAllLayers(sortedLayers)
      }
    }
    for (const checkbox of checkboxes.values()) {
      checkbox.checked = visible
    }
    onVisibilityChange()
    render()
    onChange?.()
  }

  const zoomToLayer = (name: string) => {
    const extents = layerExtents.get(name)
    if (!extents) return false
    cancelZoomWindow()
    fitLayer(name, extents)
    statusEl.textContent = i18n.t('status.zoomLayer', { name })
    return true
  }

  for (const name of sortedLayers) {
    const meta = layerMeta.get(name)
    const row = document.createElement('label')
    row.className = 'mlcad-layer-item'

    const checkbox = document.createElement('input')
    checkbox.type = 'checkbox'
    checkbox.checked = layerVisible.get(name) !== false
    checkbox.addEventListener('change', () => {
      setLayerVisible(name, checkbox.checked)
    })
    checkboxes.set(name, checkbox)

    const swatch = document.createElement('span')
    swatch.className = 'mlcad-layer-swatch'
    const color = meta?.color ?? 0xffffff
    swatch.style.background = `#${color.toString(16).padStart(6, '0')}`

    const nameEl = document.createElement('span')
    nameEl.className = 'mlcad-layer-name'
    nameEl.textContent = name
    nameEl.title = name

    const zoomBtn = document.createElement('button')
    zoomBtn.type = 'button'
    zoomBtn.className = 'mlcad-layer-zoom'
    const updateZoomLabels = () => {
      const label = i18n.t('layers.zoomTo', { name })
      zoomBtn.title = label
      zoomBtn.setAttribute('aria-label', label)
    }
    updateZoomLabels()
    zoomBtn.innerHTML = AcExHtmlIcons.zoomBox
    const extents = layerExtents.get(name)
    zoomBtn.disabled = !extents
    zoomBtn.addEventListener('click', event => {
      event.preventDefault()
      event.stopPropagation()
      zoomToLayer(name)
    })
    layerRows.push({ name, zoomBtn })

    row.append(checkbox, swatch, nameEl, zoomBtn)
    layerList.appendChild(row)
  }

  const setDrawerOpen = (open: boolean) => {
    if (open) {
      closeOtherDrawers?.()
      onPhoneOpen?.(layerDrawer)
    }
    layerDrawer.hidden = !open
    layersBtn?.classList.toggle('active', open)
    layersBtn?.setAttribute('aria-expanded', String(open))
    onChange?.()
  }

  // Layer open/close is driven by MainToolbar `layer` action via
  // {@link AcExHtmlMainToolbarHandlers.toggleLayerDrawer}; do not bind the
  // annotated `#mlcad-layers-btn` click here (would double-toggle).

  layerClose?.addEventListener('click', () => setDrawerOpen(false))
  layerDrawer
    .querySelector('.mlcad-drawer-sheet-close')
    ?.addEventListener('click', () => setDrawerOpen(false))

  showAllBtn?.addEventListener('click', () => setAllLayersVisible(true))
  hideAllBtn?.addEventListener('click', () => setAllLayersVisible(false))

  document.addEventListener('click', event => {
    if (layerDrawer.hidden) return
    const target = event.target
    if (!(target instanceof Node)) return
    const sidebar = document.getElementById('mlcad-sidebar')
    if (sidebar?.contains(target)) return
    setDrawerOpen(false)
  })

  return {
    refreshLayerLabels: () => {
      for (const row of layerRows) {
        const label = i18n.t('layers.zoomTo', { name: row.name })
        row.zoomBtn.title = label
        row.zoomBtn.setAttribute('aria-label', label)
      }
    },
    syncLayerZoomButtons: () => {
      for (const row of layerRows) {
        row.zoomBtn.disabled = !layerExtents.get(row.name)
      }
    },
    setOpen: setDrawerOpen,
    close: () => setDrawerOpen(false),
    isOpen: () => !layerDrawer.hidden,
    setLayerVisible,
    setAllLayersVisible,
    zoomToLayer
  }
}

function applyBatchPose(
  object: THREE.Object3D,
  batch: { offset: [number, number, number]; renderOrder?: number }
): void {
  object.position.set(batch.offset[0], batch.offset[1], batch.offset[2])
  if (batch.renderOrder != null) {
    object.renderOrder = batch.renderOrder
  }
  // Match live AcTrBatched* / mesh-glyph InstancedMeshes. The post-load
  // "upload then drop CPU arrays" pass renders once under the opening camera;
  // with `initialView: 'current'` that frustum often excludes the title block,
  // so frustum-culled meshes never reach the GPU and vanish after CPU release.
  object.frustumCulled = false
}

/**
 * Hatch-tier fills sit below linework on the shared Z plane.
 * Prefer the exported `renderOrder` (from `drawOrder`); patterned/gradient
 * batches without that field still fall back to `-1`.
 */
function resolveMeshRenderOrder(batch: AcExHtmlMeshBatch): number | undefined {
  if (batch.renderOrder != null) {
    return batch.renderOrder
  }
  if (batch.hatchPattern || batch.gradientFill) {
    return -1
  }
  return undefined
}

function createLineObject(
  batch: AcExHtmlLineBatch,
  wideLineMaterials: LineMaterial[],
  wideLineResolution: THREE.Vector2
): THREE.Object3D | null {
  if (batch.positions.length < 6) return null

  if (batch.lineWidth != null && batch.lineWidth > 0) {
    const geometry = new LineSegmentsGeometry()
    geometry.setPositions(batch.positions)
    const material = acexHtmlCreateViewerLineMaterial(
      batch,
      wideLineResolution
    ) as LineMaterial
    wideLineMaterials.push(material)
    const object = new LineSegments2(geometry, material)
    applyBatchPose(object, batch)
    return object
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute(
    'position',
    new THREE.BufferAttribute(batch.positions, 3)
  )
  if (batch.indices && batch.indices.length > 0) {
    geometry.setIndex(new THREE.BufferAttribute(batch.indices, 1))
  }
  if (
    batch.linePattern &&
    batch.lineDistances &&
    batch.lineDistances.length > 0
  ) {
    geometry.setAttribute(
      'lineDistance',
      new THREE.BufferAttribute(batch.lineDistances, 1)
    )
  }
  const material = acexHtmlCreateViewerLineMaterial(batch)
  const object = new THREE.LineSegments(geometry, material)
  applyBatchPose(object, batch)
  return object
}

/** Creates the 2D controls using the active CAD mouse assignments. */
function createOrbitControls(
  camera: THREE.OrthographicCamera,
  domElement: HTMLElement,
  bindings: AcApMouseBindings
): OrbitControls {
  const controls = new OrbitControls(camera, domElement)
  controls.enableDamping = false
  controls.autoRotate = false
  controls.enableRotate = false
  controls.zoomSpeed = 5
  controls.zoomToCursor = true
  setOrbitPanButtons(controls, {
    bindings,
    selectionPans: true,
    oneFingerPan: true
  })
  controls.update()
  return controls
}

/**
 * Configures OrbitControls mouse and touch pan independently.
 *
 * The pan tool temporarily maps the selection button to pan; drawing tools
 * keep that button free for picks. Touch handling remains independent.
 */
function setOrbitPanButtons(
  controls: OrbitControls,
  options: {
    bindings: AcApMouseBindings
    selectionPans: boolean
    oneFingerPan: boolean
  }
): void {
  controls.mouseButtons = acexHtmlMouseButtons(
    options.bindings,
    '2d',
    options.selectionPans
  )
  controls.touches = options.oneFingerPan
    ? {
        ONE: THREE.TOUCH.PAN,
        TWO: THREE.TOUCH.DOLLY_PAN
      }
    : {
        TWO: THREE.TOUCH.DOLLY_PAN
      }
}

/** Grabbing cursor while a configured pan gesture is held. */
function setupPanCursorFeedback(
  domElement: HTMLElement,
  isPan: (event: PointerEvent) => boolean
): void {
  let panPointerId: number | null = null

  const clearPanCursor = (event: PointerEvent) => {
    if (panPointerId === null || event.pointerId !== panPointerId) return
    panPointerId = null
    domElement.style.cursor = ''
  }

  domElement.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch' || !isPan(event)) return
    panPointerId = event.pointerId
    domElement.style.cursor = 'grabbing'
  })
  // Capture release even when the pointer leaves the canvas.
  window.addEventListener('pointerup', clearPanCursor)
  window.addEventListener('pointercancel', clearPanCursor)
}

/**
 * Pointer wiring for {@link setupToolPointerInput}.
 */
interface AcExToolPointerInputOptions {
  /** Canvas (or host) that receives pointer events. */
  domElement: HTMLElement
  /** Overlay host for the selection rubber band. */
  root: HTMLElement
  /** Converts a client point to world XY. */
  screenToWcs: (clientX: number, clientY: number) => { x: number; y: number }
  /** Active measure controller, or `null` when measure is disabled. */
  getMeasure: () => AcExMeasureController | null
  /** Active markup controller, or `null` when markup is disabled. */
  getMarkup: () => AcExMarkupController | null
  /** Navigation tools (zoom-window, etc.), or `null` before they are created. */
  getNavTools: () => ReturnType<typeof setupAcExHtmlNavTools> | null
  /** Current mouse-button assignments. */
  getMouseBindings: () => AcApMouseBindings
  /** True while the orbit camera owns pointer input. */
  is3DOrbitEnabled: () => boolean
  /** Restore the CAD world-Z axis before beginning a canvas orbit. */
  prepareOrbitAxis: () => void
  /** Confirm the active measurement or markup session. */
  confirmDrawingSession: () => boolean
  /** Redraws the scene, overlays, paper viewports, and snap loupe. */
  render: () => void
}

/**
 * Tool picking / selection on capture so selection can block OrbitControls
 * pan. While a drawing tool is active, selection-button pan is off
 * (clicks pick) but one-finger touch pan stays on until the snap loupe opens.
 * Touch drawing tools defer commit until pointerup so a long-press can open
 * the loupe; jig preview also waits until that precise-capture phase.
 *
 * The snap loupe is driven through {@link acexRefreshMobileSnapLoupe} so
 * drawing picks and overlay grip drags share one implementation.
 *
 * @param options - Canvas, tool accessors, and render callback.
 */
function setupToolPointerInput(options: AcExToolPointerInputOptions): void {
  const {
    domElement,
    root,
    screenToWcs,
    getMeasure,
    getMarkup,
    getNavTools,
    getMouseBindings,
    is3DOrbitEnabled,
    prepareOrbitAxis,
    confirmDrawingSession,
    render
  } = options
  let confirmGesture: {
    pointerId: number
    startX: number
    startY: number
    moved: boolean
  } | null = null
  let pendingMove: { clientX: number; clientY: number } | null = null
  let moveRaf = 0
  const touchSession = new AcExTouchPointSession()
  const touchPickHudHost: AcExTouchPickHudHost = {
    refreshSnapLoupe: (clientX, clientY) => {
      acexRefreshMobileSnapLoupe(clientX, clientY)
    },
    hideSnapLoupe: () => {
      acexHideMobileSnapLoupe()
    },
    refreshSimulatedCursor: (clientX, clientY) => {
      acexRefreshSimulatedMouseCursor(root, clientX, clientY)
    },
    hideSimulatedCursor: () => {
      acexHideSimulatedMouseCursor()
    }
  }
  const hideTouchPreciseHud = () => {
    acexHideMobileSnapLoupe()
    acexHideSimulatedMouseCursor()
  }
  const applyTouchPreciseSample = (fingerX: number, fingerY: number) => {
    const sample = acexTouchPickStrategy().mapFingerToSample(fingerX, fingerY)
    previewDrawingPoint(sample.x, sample.y)
    acexTouchPickStrategy().showPreciseHud(touchPickHudHost, sample.x, sample.y)
  }
  /** Idle box-select / zoom-window rubber band after a long-press or mouse down. */
  let boxGesture: {
    kind: 'select' | 'zoom-window'
    pointerId: number
    pointerType: string
    startX: number
    startY: number
    activated: boolean
  } | null = null
  const releaseBoxPointerCapture = (pointerId: number) => {
    try {
      if (domElement.hasPointerCapture(pointerId)) {
        domElement.releasePointerCapture(pointerId)
      }
    } catch {
      // Pointer may already be released.
    }
  }

  const selectionRect = document.createElement('div')
  selectionRect.id = 'mlcad-selection-rect'
  selectionRect.hidden = true
  root.appendChild(selectionRect)

  const hideSelectionRect = () => {
    selectionRect.hidden = true
  }

  const updateSelectionRect = (
    startX: number,
    startY: number,
    clientX: number,
    clientY: number,
    kind: 'select' | 'zoom-window'
  ) => {
    const left = Math.min(startX, clientX)
    const top = Math.min(startY, clientY)
    selectionRect.style.left = `${left}px`
    selectionRect.style.top = `${top}px`
    selectionRect.style.width = `${Math.abs(clientX - startX)}px`
    selectionRect.style.height = `${Math.abs(clientY - startY)}px`
    if (kind === 'select') {
      selectionRect.dataset.mode = acexSelectionModeFromDrag(startX, clientX)
    } else {
      delete selectionRect.dataset.mode
    }
    selectionRect.hidden = false
  }

  /**
   * Drops a coalesced pointer-move frame so it cannot revive OSNAP / jig
   * after a successful pick (or aborted touch gesture).
   */
  const cancelPendingPointerMove = () => {
    if (moveRaf !== 0) {
      cancelAnimationFrame(moveRaf)
      moveRaf = 0
    }
    pendingMove = null
  }

  /**
   * Whether measure or markup is currently drawing.
   *
   * @returns True when a drawing tool should receive the next pick.
   */
  const isDrawingToolActive = () =>
    getMeasure()?.isActive === true || getMarkup()?.isActive === true

  /**
   * Commits a measure or markup point at the given client sample.
   *
   * @param clientX - Sample X in client CSS pixels.
   * @param clientY - Sample Y in client CSS pixels.
   */
  const commitDrawingPoint = (clientX: number, clientY: number) => {
    // A move sample queued before this pick must not re-show the OSNAP glyph
    // after handlePointerDown clears it.
    cancelPendingPointerMove()
    const measure = getMeasure()
    const markup = getMarkup()
    if (measure?.isActive) {
      if (measure.handlePointerDown(clientX, clientY)) {
        if (measure.hasSelection) markup?.clearSelection()
        render()
      }
      return
    }
    if (markup?.isActive) {
      if (markup.handlePointerDown(clientX, clientY)) {
        if (markup.hasSelection) measure?.clearSelection()
        render()
      }
    }
  }

  /**
   * Updates the in-progress measure or markup preview without committing.
   *
   * @param clientX - Sample X in client CSS pixels.
   * @param clientY - Sample Y in client CSS pixels.
   */
  const previewDrawingPoint = (clientX: number, clientY: number) => {
    const measure = getMeasure()
    const markup = getMarkup()
    if (measure?.isActive) {
      measure.handlePointerMove(clientX, clientY)
      render()
      return
    }
    if (markup?.isActive) {
      markup.handlePointerMove(clientX, clientY)
      render()
    }
  }

  /**
   * Applies the latest coalesced pointer-move sample: tool preview, precise HUD
   * while long-pressing, or zoom-window rubber band.
   */
  const flushPointerMove = () => {
    moveRaf = 0
    const sample = pendingMove
    pendingMove = null
    if (!sample) return
    const measure = getMeasure()
    const markup = getMarkup()
    if (measure?.isActive) {
      if (touchSession.isLoupe) {
        applyTouchPreciseSample(sample.clientX, sample.clientY)
        render()
        return
      }
      measure.handlePointerMove(sample.clientX, sample.clientY)
      render()
      return
    }
    if (markup?.isActive) {
      if (touchSession.isLoupe) {
        applyTouchPreciseSample(sample.clientX, sample.clientY)
        render()
        return
      }
      markup.handlePointerMove(sample.clientX, sample.clientY)
      render()
      return
    }
    if (boxGesture?.activated) {
      if (boxGesture.kind === 'zoom-window') {
        getNavTools()?.handlePointerMove(sample.clientX, sample.clientY)
      } else {
        updateSelectionRect(
          boxGesture.startX,
          boxGesture.startY,
          sample.clientX,
          sample.clientY,
          boxGesture.kind
        )
      }
      return
    }
    getNavTools()?.handlePointerMove(sample.clientX, sample.clientY)
  }

  const idleNavMode = (): 'select' | 'pan' | 'zoom-window' | null => {
    if (isDrawingToolActive()) return null
    return getNavTools()?.getMode() ?? null
  }

  const applyClickSelect = (clientX: number, clientY: number): boolean => {
    const markup = getMarkup()
    const measure = getMeasure()
    if (markup?.handleSelectionPointerDown(clientX, clientY)) {
      if (markup.hasSelection) measure?.clearSelection()
      render()
      return true
    }
    if (measure?.handleSelectionPointerDown(clientX, clientY)) {
      if (measure.hasSelection) markup?.clearSelection()
      render()
      return true
    }
    return false
  }

  const applyBoxSelect = (
    startX: number,
    startY: number,
    endX: number,
    endY: number
  ) => {
    const a = screenToWcs(startX, startY)
    const b = screenToWcs(endX, endY)
    const box: AcExHtmlExtents = {
      minX: Math.min(a.x, b.x),
      minY: Math.min(a.y, b.y),
      maxX: Math.max(a.x, b.x),
      maxY: Math.max(a.y, b.y)
    }
    const mode = acexSelectionModeFromDrag(startX, endX)
    getMarkup()?.handleSelectionBox(box, mode)
    getMeasure()?.handleSelectionBox(box, mode)
    render()
  }

  const finishBoxGesture = (
    clientX: number,
    clientY: number,
    commit: boolean
  ) => {
    const gesture = boxGesture
    boxGesture = null
    hideSelectionRect()
    acexSetMobileSnapLoupePreciseCapture(false)
    if (gesture) releaseBoxPointerCapture(gesture.pointerId)
    // Compat mouse after touch, not a real mouse box-select.
    if (gesture?.pointerType === 'touch') acexSinkFollowingClick()
    if (!gesture) return
    if (!commit || !gesture.activated) {
      if (gesture.kind === 'zoom-window') {
        getNavTools()?.cancelZoomWindow()
      }
      return
    }
    const moved =
      Math.hypot(clientX - gesture.startX, clientY - gesture.startY) >= 8
    if (gesture.kind === 'zoom-window') {
      if (moved) {
        getNavTools()?.handlePointerDown(clientX, clientY)
      } else {
        getNavTools()?.cancelZoomWindow()
      }
      return
    }
    if (moved) {
      applyBoxSelect(gesture.startX, gesture.startY, clientX, clientY)
    } else {
      applyClickSelect(clientX, clientY)
    }
  }

  /**
   * Ends a touch pick. When `commit` is true, a short tap or loupe release
   * places the drawing point; otherwise the gesture is aborted.
   *
   * @param event - Pointer event that ended or cancelled the gesture.
   * @param commit - When false, abort without placing a point.
   */
  const endTouchPick = (event: PointerEvent, commit: boolean) => {
    if (event.pointerType !== 'touch') return
    if (touchSession.phase === 'idle') return
    if (event.pointerId !== touchSession.pointerId) return
    if (boxGesture) {
      const gesture = boxGesture
      const wasActivated = gesture.activated
      cancelPendingPointerMove()
      if (!commit) {
        if (!wasActivated && touchSession.isPicking) {
          return
        }
        touchSession.cancel()
        finishBoxGesture(event.clientX, event.clientY, false)
        render()
        return
      }
      const action = touchSession.end()
      if (action === 'ignore') {
        finishBoxGesture(event.clientX, event.clientY, false)
        render()
        return
      }
      if (!wasActivated) {
        boxGesture = null
        hideSelectionRect()
        acexSetMobileSnapLoupePreciseCapture(false)
        releaseBoxPointerCapture(gesture.pointerId)
        acexSinkFollowingClick()
        if (gesture.kind === 'select') {
          applyClickSelect(event.clientX, event.clientY)
        }
        return
      }
      finishBoxGesture(event.clientX, event.clientY, true)
      return
    }
    acexSetMobileSnapLoupePreciseCapture(false)
    // Loupe moves coalesce into RAF; cancel before commit/abort so a late
    // flush cannot set live pointer and bring the OSNAP glyph back.
    cancelPendingPointerMove()
    // Chrome synthesizes mouse pointerdown+click after touchup near the finger.
    // Without this, a two-point tool would commit the second point immediately
    // and clear the confirmed-point plus mark.
    acexSinkFollowingClick()
    if (!commit) {
      touchSession.cancel()
      hideTouchPreciseHud()
      render()
      return
    }
    const wasPrecise = touchSession.isLoupe
    const action = touchSession.end()
    hideTouchPreciseHud()
    if (action === 'commit') {
      if (wasPrecise) {
        const sample = acexTouchPickStrategy().mapFingerToSample(
          event.clientX,
          event.clientY
        )
        commitDrawingPoint(sample.x, sample.y)
      } else {
        commitDrawingPoint(event.clientX, event.clientY)
      }
    } else {
      render()
    }
  }

  const idlePointerHost: AcExIdlePointerHost = {
    navMode: () => idleNavMode(),
    shouldIgnoreCompatMouse: () => acexShouldIgnoreCompatMouse(),
    startTouchBox: (kind, event) => {
      // preventDefault only: do not stopImmediatePropagation so OrbitControls
      // still receives pointerdown and can pan if the finger moves first.
      event.preventDefault()
      boxGesture = {
        kind,
        pointerId: event.pointerId,
        pointerType: 'touch',
        startX: event.clientX,
        startY: event.clientY,
        activated: false
      }
      touchSession.start(event.pointerId, event.clientX, event.clientY, () => {
        if (!boxGesture || boxGesture.pointerId !== event.pointerId) return
        boxGesture.activated = true
        boxGesture.startX = touchSession.x
        boxGesture.startY = touchSession.y
        acedClearDomSelection()
        acexSetMobileSnapLoupePreciseCapture(true)
        if (kind === 'zoom-window') {
          getNavTools()?.handlePointerDown(touchSession.x, touchSession.y)
        } else {
          updateSelectionRect(
            touchSession.x,
            touchSession.y,
            touchSession.x,
            touchSession.y,
            kind
          )
        }
      })
      domElement.setPointerCapture(event.pointerId)
    },
    startMouseBox: event => {
      event.stopImmediatePropagation()
      boxGesture = {
        kind: 'select',
        pointerId: event.pointerId,
        pointerType: event.pointerType,
        startX: event.clientX,
        startY: event.clientY,
        activated: true
      }
      try {
        domElement.setPointerCapture(event.pointerId)
      } catch {
        // Capture is best-effort so the rubber band tracks off-canvas.
      }
      updateSelectionRect(
        event.clientX,
        event.clientY,
        event.clientX,
        event.clientY,
        'select'
      )
    },
    finishMouseBox: (event, commit) => {
      if (!boxGesture || event.pointerId !== boxGesture.pointerId) {
        return false
      }
      if (boxGesture.pointerType === 'touch') return false
      finishBoxGesture(event.clientX, event.clientY, commit)
      return true
    },
    handleNavPointerDown: event => {
      if (getNavTools()?.handlePointerDown(event.clientX, event.clientY)) {
        event.stopImmediatePropagation()
        return true
      }
      return false
    },
    applyClickSelect: event => {
      if (!applyClickSelect(event.clientX, event.clientY)) return false
      event.stopImmediatePropagation()
      return true
    }
  }

  domElement.addEventListener(
    'pointerdown',
    event => {
      if (is3DOrbitEnabled()) {
        const bindings = getMouseBindings()
        const selectionPans = getNavTools()?.isPanEnabled() ?? true
        const swapped = event.shiftKey || event.ctrlKey || event.metaKey
        if (
          event.pointerType === 'touch' ||
          acapResolveMouseNavigation(bindings, '3d', event) === 'orbit' ||
          (selectionPans &&
            swapped &&
            acapMatchesMouseSelection(bindings, '3d', event))
        ) {
          prepareOrbitAxis()
        }
        return
      }
      if (event.pointerType !== 'touch') {
        const bindings = getMouseBindings()
        if (
          isDrawingToolActive() &&
          acapMatchesMouseConfirm(bindings, '2d', event)
        ) {
          confirmGesture = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            moved: false
          }
        }
        if (!acapMatchesMouseSelection(bindings, '2d', event)) return
      }
      if (event.pointerType !== 'touch' && acexShouldIgnoreCompatMouse()) {
        event.stopImmediatePropagation()
        return
      }
      const measure = getMeasure()
      const markup = getMarkup()
      if (event.pointerType === 'touch' && isDrawingToolActive()) {
        // Match cad-simple-viewer: keep the OS from turning a still finger into
        // scroll / context-menu `pointercancel` before the precise timer fires.
        event.preventDefault()
        touchSession.start(
          event.pointerId,
          event.clientX,
          event.clientY,
          () => {
            // Precise capture only: lock pan and start jig / HUD preview.
            acedClearDomSelection()
            acexSetMobileSnapLoupePreciseCapture(true)
            applyTouchPreciseSample(touchSession.x, touchSession.y)
            render()
          }
        )
        domElement.setPointerCapture(event.pointerId)
        return
      }
      if (measure?.isActive) {
        cancelPendingPointerMove()
        if (measure.handlePointerDown(event.clientX, event.clientY)) {
          if (measure.hasSelection) markup?.clearSelection()
          render()
        }
        return
      }
      if (markup?.isActive) {
        cancelPendingPointerMove()
        if (markup.handlePointerDown(event.clientX, event.clientY)) {
          if (markup.hasSelection) measure?.clearSelection()
          render()
        }
        return
      }
      acexIdlePointerStrategy().onPointerDown(event, idlePointerHost)
    },
    true
  )
  window.addEventListener('pointermove', event => {
    if (
      confirmGesture?.pointerId === event.pointerId &&
      Math.hypot(
        event.clientX - confirmGesture.startX,
        event.clientY - confirmGesture.startY
      ) >= 8
    ) {
      confirmGesture.moved = true
    }
  })
  domElement.addEventListener('pointermove', event => {
    const measure = getMeasure()
    const markup = getMarkup()
    const zoomWindow = getNavTools()?.getMode() === 'zoom-window'
    if (event.pointerType === 'touch' && touchSession.phase !== 'idle') {
      if (event.pointerId !== touchSession.pointerId) return
      // Movement before the loupe aborts the pick so OrbitControls can pan.
      const moved = touchSession.move(event.clientX, event.clientY, true)
      if (moved === 'panning') {
        if (boxGesture) {
          boxGesture = null
          hideSelectionRect()
        }
        return
      }
      if (!touchSession.isLoupe) return
    }
    if (boxGesture && event.pointerId === boxGesture.pointerId) {
      if (boxGesture.activated) {
        pendingMove = { clientX: event.clientX, clientY: event.clientY }
        if (moveRaf === 0) {
          moveRaf = requestAnimationFrame(flushPointerMove)
        }
      }
      return
    }
    if (!measure?.isActive && !markup?.isActive && !zoomWindow) return
    pendingMove = { clientX: event.clientX, clientY: event.clientY }
    if (moveRaf === 0) {
      moveRaf = requestAnimationFrame(flushPointerMove)
    }
  })
  window.addEventListener('pointerup', event => {
    if (confirmGesture?.pointerId === event.pointerId) {
      const moved =
        confirmGesture.moved ||
        Math.hypot(
          event.clientX - confirmGesture.startX,
          event.clientY - confirmGesture.startY
        ) >= 8
      confirmGesture = null
      if (!moved && !is3DOrbitEnabled() && confirmDrawingSession()) {
        render()
      }
    }
    if (acexIdlePointerStrategy().onPointerUp(event, idlePointerHost)) return
    endTouchPick(event, true)
  })
  window.addEventListener('pointercancel', event => {
    if (confirmGesture?.pointerId === event.pointerId) confirmGesture = null
    if (acexIdlePointerStrategy().onPointerCancel(event, idlePointerHost)) {
      return
    }
    endTouchPick(event, false)
  })
}

function createPointObject(batch: AcExHtmlMeshBatch): THREE.Points | null {
  if (batch.positions.length < 3) return null
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute(
    'position',
    new THREE.BufferAttribute(batch.positions, 3)
  )
  const material = acexHtmlCreateViewerPointsMaterial(batch)
  const object = new THREE.Points(geometry, material)
  applyBatchPose(object, {
    offset: batch.offset,
    renderOrder: batch.renderOrder
  })
  return object
}

function createMeshObject(batch: AcExHtmlMeshBatch): THREE.Mesh | null {
  const vertexCount = (batch.positions.length / 3) | 0
  let indices = batch.indices
  if (!indices || indices.length < 3) {
    // Shared block fills are often triangle lists without an index. The live
    // viewer draws them directly; playback needs an index buffer.
    if (vertexCount < 3 || vertexCount % 3 !== 0) return null
    indices = new Uint32Array(vertexCount)
    for (let i = 0; i < vertexCount; i++) indices[i] = i
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute(
    'position',
    new THREE.BufferAttribute(batch.positions, 3)
  )
  geometry.setIndex(new THREE.BufferAttribute(indices, 1))
  if (
    batch.gradientFill &&
    batch.gradientPositions &&
    batch.gradientPositions.length >= 2
  ) {
    geometry.setAttribute(
      'gradientPosition',
      new THREE.BufferAttribute(batch.gradientPositions, 2)
    )
  }
  if (batch.uvs && batch.uvs.length >= 2) {
    geometry.setAttribute('uv', new THREE.BufferAttribute(batch.uvs, 2))
  }
  const material = acexHtmlCreateViewerMeshMaterial(batch, {
    onTextureLoad: () => {
      requestViewerTextureRepaint?.()
    }
  })
  const object = new THREE.Mesh(geometry, material)
  applyBatchPose(object, {
    offset: batch.offset,
    renderOrder: resolveMeshRenderOrder(batch)
  })
  return object
}

bootstrap()
