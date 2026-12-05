<template>
  <div class="landing">
    <div class="landing-inner">
      <div class="landing-top">
        <div
          ref="localeRoot"
          class="locale"
          :class="{ 'is-open': localeOpen }"
          @keydown="onLocaleKeydown"
        >
          <button
            type="button"
            class="locale-trigger"
            aria-haspopup="listbox"
            :aria-expanded="localeOpen"
            :aria-controls="localeMenuId"
            :aria-label="t('example.fileUpload.language')"
            @click="toggleLocaleMenu"
          >
            <span class="locale-globe" aria-hidden="true"></span>
            <span class="locale-label">{{ currentLocaleLabel }}</span>
            <span class="locale-chevron" aria-hidden="true"></span>
          </button>
          <ul
            v-if="localeOpen"
            :id="localeMenuId"
            class="locale-menu"
            role="listbox"
            :aria-label="t('example.fileUpload.language')"
            :aria-activedescendant="localeActiveOptionId"
            tabindex="-1"
          >
            <li v-for="(option, index) in LOCALE_OPTIONS" :key="option.locale">
              <button
                :id="localeOptionId(option.locale)"
                type="button"
                role="option"
                class="locale-option"
                :class="{
                  'is-active': option.locale === currentLocale,
                  'is-focused': index === localeActiveIndex
                }"
                :aria-selected="option.locale === currentLocale"
                tabindex="-1"
                @click="selectLocale(option.locale)"
              >
                <span>{{ option.label }}</span>
                <span
                  v-if="option.locale === currentLocale"
                  class="locale-check"
                  aria-hidden="true"
                ></span>
              </button>
            </li>
          </ul>
        </div>
      </div>

      <header class="hero">
        <div class="hero-copy">
          <div class="brand-row">
            <div class="brand-mark" aria-hidden="true">
              {{ t('example.fileUpload.productMark') }}
            </div>
            <div class="brand-text">
              <h1 class="brand-title">
                <span class="brand-name">{{
                  t('example.fileUpload.productName')
                }}</span>
                <span class="brand-accent">{{
                  t('example.fileUpload.productAccent')
                }}</span>
                <span class="brand-version">{{
                  t('example.fileUpload.versionTag', { version: appVersion })
                }}</span>
              </h1>
            </div>
          </div>
          <p class="hero-lede">
            {{ t('example.fileUpload.title') }}
          </p>
          <p class="hero-support">
            {{ t('example.fileUpload.subtitle') }}
          </p>
        </div>
        <div class="hero-art">
          <LandingBlueprintArt />
        </div>
      </header>

      <div class="work-area">
        <section class="glass-card open-card">
          <div ref="fileOpenHost" class="file-open-host"></div>
          <p class="font-cdn-notice">
            {{ t('example.fileUpload.fontCdnNotice') }}
          </p>
        </section>

        <section
          class="glass-card settings-section"
          :class="{ 'is-expanded': isSettingsExpanded }"
        >
          <button
            type="button"
            class="settings-header"
            :aria-expanded="isSettingsExpanded"
            aria-controls="open-options-panel"
            @click="toggleSettings"
          >
            <h2 class="settings-title">
              {{ t('example.fileUpload.openOptions') }}
            </h2>
            <span class="settings-chevron" aria-hidden="true"></span>
          </button>

          <div
            id="open-options-panel"
            class="settings-grid"
            :hidden="!isSettingsExpanded"
          >
            <div class="setting-block setting-block--full">
              <h3 class="setting-label">
                {{ t('example.fileUpload.initialView') }}
              </h3>
              <div
                class="pill-segment"
                role="radiogroup"
                :aria-label="t('example.fileUpload.initialView')"
              >
                <button
                  v-for="option in openViewModes"
                  :key="option.value"
                  type="button"
                  class="pill-option"
                  :class="{
                    'is-active': selectedOpenViewMode === option.value
                  }"
                  role="radio"
                  :aria-checked="selectedOpenViewMode === option.value"
                  :title="option.description"
                  @click="selectedOpenViewMode = option.value"
                >
                  {{ option.label }}
                </button>
              </div>
            </div>

            <div class="setting-block setting-block--full">
              <h3 class="setting-label">
                {{ t('example.fileUpload.accessMode') }}
              </h3>
              <div
                class="pill-segment"
                role="radiogroup"
                :aria-label="t('example.fileUpload.accessMode')"
              >
                <button
                  v-for="mode in accessModes"
                  :key="mode.value"
                  type="button"
                  class="pill-option"
                  :class="{ 'is-active': selectedMode === mode.value }"
                  role="radio"
                  :aria-checked="selectedMode === mode.value"
                  :title="mode.description"
                  @click="selectedMode = mode.value"
                >
                  {{ mode.label }}
                </button>
              </div>
            </div>

            <div class="setting-block setting-block--full">
              <h3 class="setting-label">
                {{ t('example.fileUpload.curveQuality') }}
              </h3>
              <div
                class="pill-segment"
                role="radiogroup"
                :aria-label="t('example.fileUpload.curveQuality')"
              >
                <button
                  v-for="option in curveQualityOptions"
                  :key="option.value"
                  type="button"
                  class="pill-option"
                  :class="{
                    'is-active': selectedCircleSides === option.value
                  }"
                  role="radio"
                  :aria-checked="selectedCircleSides === option.value"
                  :title="option.description"
                  @click="selectedCircleSides = option.value"
                >
                  {{ option.label }}
                </button>
              </div>
            </div>

            <div class="setting-block setting-block--full">
              <h3 class="setting-label">
                {{ t('example.fileUpload.navigationQuality') }}
              </h3>
              <div
                class="pill-segment"
                role="radiogroup"
                :aria-label="t('example.fileUpload.navigationQuality')"
              >
                <button
                  v-for="option in navigationQualityOptions"
                  :key="option.value"
                  type="button"
                  class="pill-option"
                  :class="{ 'is-active': navigationQuality === option.value }"
                  role="radio"
                  :aria-checked="navigationQuality === option.value"
                  :title="option.description"
                  @click="navigationQuality = option.value"
                >
                  {{ option.label }}
                </button>
              </div>
            </div>

            <div class="setting-block">
              <h3 class="setting-label">
                {{ t('example.fileUpload.textRendering') }}
              </h3>
              <div
                class="pill-segment"
                role="radiogroup"
                :aria-label="t('example.fileUpload.textRendering')"
              >
                <button
                  type="button"
                  class="pill-option"
                  :class="{ 'is-active': !useMainThreadDraw }"
                  role="radio"
                  :aria-checked="!useMainThreadDraw"
                  :title="t('example.fileUpload.workerHint')"
                  @click="useMainThreadDraw = false"
                >
                  {{ t('example.fileUpload.worker') }}
                </button>
                <button
                  type="button"
                  class="pill-option"
                  :class="{ 'is-active': useMainThreadDraw }"
                  role="radio"
                  :aria-checked="useMainThreadDraw"
                  :title="t('example.fileUpload.mainThreadHint')"
                  @click="useMainThreadDraw = true"
                >
                  {{ t('example.fileUpload.mainThread') }}
                </button>
              </div>
            </div>

            <div class="setting-block">
              <h3 class="setting-label">
                {{ t('example.fileUpload.progressive') }}
              </h3>
              <div
                class="pill-segment"
                role="radiogroup"
                :aria-label="t('example.fileUpload.progressiveRendering')"
              >
                <button
                  type="button"
                  class="pill-option"
                  :class="{ 'is-active': progressiveRendering }"
                  role="radio"
                  :aria-checked="progressiveRendering"
                  :title="t('example.fileUpload.progressiveOnHint')"
                  @click="progressiveRendering = true"
                >
                  {{ t('example.fileUpload.on') }}
                </button>
                <button
                  type="button"
                  class="pill-option"
                  :class="{ 'is-active': !progressiveRendering }"
                  role="radio"
                  :aria-checked="!progressiveRendering"
                  :title="t('example.fileUpload.progressiveOffHint')"
                  @click="progressiveRendering = false"
                >
                  {{ t('example.fileUpload.off') }}
                </button>
              </div>
            </div>

            <div class="setting-block">
              <h3 class="setting-label">
                {{ t('example.fileUpload.nonPlottable') }}
              </h3>
              <div
                class="pill-segment"
                role="radiogroup"
                :aria-label="t('example.fileUpload.nonPlottableLayers')"
              >
                <button
                  type="button"
                  class="pill-option"
                  :class="{ 'is-active': !drawNoPlotLayers }"
                  role="radio"
                  :aria-checked="!drawNoPlotLayers"
                  :title="t('example.fileUpload.hideHint')"
                  @click="drawNoPlotLayers = false"
                >
                  {{ t('example.fileUpload.hide') }}
                </button>
                <button
                  type="button"
                  class="pill-option"
                  :class="{ 'is-active': drawNoPlotLayers }"
                  role="radio"
                  :aria-checked="drawNoPlotLayers"
                  :title="t('example.fileUpload.showHint')"
                  @click="drawNoPlotLayers = true"
                >
                  {{ t('example.fileUpload.show') }}
                </button>
              </div>
            </div>

            <div class="setting-block setting-block--half">
              <h3 class="setting-label">
                {{ t('example.fileUpload.export') }}
              </h3>
              <div
                class="pill-segment"
                role="radiogroup"
                :aria-label="t('example.fileUpload.export')"
              >
                <button
                  type="button"
                  class="pill-option"
                  :class="{ 'is-active': !disableExport }"
                  role="radio"
                  :aria-checked="!disableExport"
                  :title="t('example.fileUpload.exportEnableHint')"
                  @click="disableExport = false"
                >
                  {{ t('example.fileUpload.exportEnable') }}
                </button>
                <button
                  type="button"
                  class="pill-option"
                  :class="{ 'is-active': disableExport }"
                  role="radio"
                  :aria-checked="disableExport"
                  :title="t('example.fileUpload.exportDisableHint')"
                  @click="disableExport = true"
                >
                  {{ t('example.fileUpload.exportDisable') }}
                </button>
              </div>
            </div>

            <div class="setting-block setting-block--half">
              <h3 class="setting-label">
                {{ t('example.fileUpload.paperSpaceBackground') }}
              </h3>
              <div
                class="pill-segment"
                role="radiogroup"
                :aria-label="t('example.fileUpload.paperSpaceBackground')"
              >
                <button
                  type="button"
                  class="pill-option"
                  :class="{
                    'is-active':
                      paperSpaceBackground === ACGI_PAPER_SPACE_BACKGROUND
                  }"
                  role="radio"
                  :aria-checked="
                    paperSpaceBackground === ACGI_PAPER_SPACE_BACKGROUND
                  "
                  :title="t('example.fileUpload.paperSpaceWhiteHint')"
                  @click="paperSpaceBackground = ACGI_PAPER_SPACE_BACKGROUND"
                >
                  {{ t('example.fileUpload.paperSpaceWhite') }}
                </button>
                <button
                  type="button"
                  class="pill-option"
                  :class="{
                    'is-active':
                      paperSpaceBackground === ACGI_MODEL_SPACE_BACKGROUND
                  }"
                  role="radio"
                  :aria-checked="
                    paperSpaceBackground === ACGI_MODEL_SPACE_BACKGROUND
                  "
                  :title="t('example.fileUpload.paperSpaceBlackHint')"
                  @click="paperSpaceBackground = ACGI_MODEL_SPACE_BACKGROUND"
                >
                  {{ t('example.fileUpload.paperSpaceBlack') }}
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>

      <footer class="landing-footer">
        <div class="footer-links">
          <a
            class="footer-link"
            :href="SITE_LINKS.website"
            target="_blank"
            rel="noopener noreferrer"
          >
            {{ t('example.fileUpload.website') }}
          </a>
          <span class="footer-sep" aria-hidden="true"></span>
          <a
            class="footer-link"
            :href="SITE_LINKS.docs"
            target="_blank"
            rel="noopener noreferrer"
          >
            {{ t('example.fileUpload.docs') }}
          </a>
          <span class="footer-sep" aria-hidden="true"></span>
          <a
            class="footer-link"
            :href="SITE_LINKS.github"
            target="_blank"
            rel="noopener noreferrer"
          >
            {{ t('example.fileUpload.github') }}
          </a>
        </div>
        <span class="footer-copyright">{{
          t('example.fileUpload.copyright')
        }}</span>
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { LOCALE_OPTIONS, useLocale } from '@mlightcad/cad-editor'
import { AcApSettingManager } from '@mlightcad/cad-simple-viewer'
import {
  AcApDataSourceManager,
  type AcApLocale,
  AcApOpenViewMode,
  AcEdOpenMode,
  type AcEdUiTheme,
  AcUiFileOpenLanding,
  type AcUiFileOpenRequest
} from '@mlightcad/cad-simple-viewer/file-open-panel'
import {
  ACDB_DRAW_CIRCLE_SIDES_DRAFT,
  ACDB_DRAW_CIRCLE_SIDES_HIGH,
  ACDB_DRAW_CIRCLE_SIDES_STANDARD,
  ACGI_MODEL_SPACE_BACKGROUND,
  ACGI_PAPER_SPACE_BACKGROUND
} from '@mlightcad/data-model'
import {
  computed,
  nextTick,
  onMounted,
  onUnmounted,
  ref,
  watch
} from 'vue'
import { useI18n } from 'vue-i18n'

import packageJson from '../../package.json'
import LandingBlueprintArt from './LandingBlueprintArt.vue'

interface Props {
  onFileSelect: (
    file: File,
    mode: AcEdOpenMode,
    useMainThreadDraw: boolean,
    drawNoPlotLayers: boolean,
    progressiveRendering: boolean,
    openViewMode: AcApOpenViewMode | undefined,
    circleSides: number,
    paperSpaceBackground: number,
    disableExport: boolean
  ) => void
  onNewDrawing?: (
    mode: AcEdOpenMode,
    useMainThreadDraw: boolean,
    drawNoPlotLayers: boolean,
    progressiveRendering: boolean,
    openViewMode: AcApOpenViewMode | undefined,
    circleSides: number,
    paperSpaceBackground: number,
    disableExport: boolean
  ) => void
  onUrlSelect?: (
    url: string,
    mode: AcEdOpenMode,
    useMainThreadDraw: boolean,
    drawNoPlotLayers: boolean,
    progressiveRendering: boolean,
    openViewMode: AcApOpenViewMode | undefined,
    circleSides: number,
    paperSpaceBackground: number,
    disableExport: boolean
  ) => void
  /**
   * Shared landing registry (owned by the parent so it outlives this screen
   * and can be attached to DocManager after the viewer mounts).
   */
  landingManager: AcApDataSourceManager
  /**
   * File-open card theme. Omit to follow the document / host theme.
   */
  theme?: AcEdUiTheme
}

const props = defineProps<Props>()
const { t } = useI18n({ useScope: 'global' })
const { currentLocale, setLocale } = useLocale()

const appVersion = packageJson.version

const SITE_LINKS = {
  website: 'https://mlightcad.com',
  docs: 'https://mlightcad.com/mlightcad/docs/',
  github: 'https://github.com/mlightcad/mlightcad'
} as const

const localeRoot = ref<HTMLElement | null>(null)
const localeOpen = ref(false)
const localeMenuId = 'landing-locale-menu'
const localeActiveIndex = ref(0)

const currentLocaleLabel = computed(
  () =>
    LOCALE_OPTIONS.find(option => option.locale === currentLocale.value)
      ?.label ?? ''
)

const localeOptionId = (locale: AcApLocale) => `landing-locale-option-${locale}`

const localeActiveOptionId = computed(() => {
  const option = LOCALE_OPTIONS[localeActiveIndex.value]
  return option ? localeOptionId(option.locale) : undefined
})

const applyDocumentDirection = (locale: AcApLocale) => {
  document.documentElement.lang = locale
  document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr'
}

const focusLocaleTrigger = () => {
  void nextTick(() =>
    localeRoot.value
      ?.querySelector<HTMLButtonElement>('.locale-trigger')
      ?.focus()
  )
}

const focusLocaleMenu = () => {
  void nextTick(() =>
    localeRoot.value
      ?.querySelector<HTMLElement>('.locale-menu')
      ?.focus({ preventScroll: true })
  )
}

const closeLocaleMenu = (refocus = false) => {
  localeOpen.value = false
  if (refocus) focusLocaleTrigger()
}

const openLocaleMenu = () => {
  const selectedIndex = LOCALE_OPTIONS.findIndex(
    option => option.locale === currentLocale.value
  )
  localeActiveIndex.value = selectedIndex >= 0 ? selectedIndex : 0
  localeOpen.value = true
  focusLocaleMenu()
}

const toggleLocaleMenu = () => {
  if (localeOpen.value) closeLocaleMenu(true)
  else openLocaleMenu()
}

const moveLocaleActiveIndex = (delta: number) => {
  const count = LOCALE_OPTIONS.length
  if (count === 0) return
  localeActiveIndex.value = (localeActiveIndex.value + delta + count) % count
}

const selectLocale = (locale: AcApLocale) => {
  setLocale(locale)
  closeLocaleMenu(true)
}

const onLocaleKeydown = (event: KeyboardEvent) => {
  if (!localeOpen.value) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      openLocaleMenu()
    }
    return
  }

  switch (event.key) {
    case 'Escape':
      event.preventDefault()
      event.stopPropagation()
      closeLocaleMenu(true)
      break
    case 'ArrowDown':
      event.preventDefault()
      moveLocaleActiveIndex(1)
      break
    case 'ArrowUp':
      event.preventDefault()
      moveLocaleActiveIndex(-1)
      break
    case 'Home':
      event.preventDefault()
      localeActiveIndex.value = 0
      break
    case 'End':
      event.preventDefault()
      localeActiveIndex.value = Math.max(0, LOCALE_OPTIONS.length - 1)
      break
    case 'Enter':
    case ' ': {
      event.preventDefault()
      const option = LOCALE_OPTIONS[localeActiveIndex.value]
      if (option) selectLocale(option.locale)
      break
    }
    default:
      break
  }
}

const onDocumentPointerDown = (event: PointerEvent) => {
  if (!localeRoot.value?.contains(event.target as Node)) {
    closeLocaleMenu()
  }
}

watch(localeOpen, open => {
  if (open) document.addEventListener('pointerdown', onDocumentPointerDown)
  else document.removeEventListener('pointerdown', onDocumentPointerDown)
})

const fileOpenHost = ref<HTMLElement | null>(null)
let fileOpenLanding: AcUiFileOpenLanding | null = null

const emitOpenOptions = () =>
  [
    selectedMode.value,
    useMainThreadDraw.value,
    drawNoPlotLayers.value,
    progressiveRendering.value,
    resolveOpenViewMode(),
    selectedCircleSides.value,
    paperSpaceBackground.value,
    disableExport.value
  ] as const

const handleLandingOpen = (request: AcUiFileOpenRequest) => {
  const options = emitOpenOptions()
  if (request.kind === 'file') {
    if (!isValidFile(request.file)) return
    props.onFileSelect(request.file, ...options)
    return
  }
  if (request.kind === 'url') {
    props.onUrlSelect?.(request.url, ...options)
    return
  }
  props.onNewDrawing?.(...options)
}

const mountFileOpenLanding = () => {
  if (!fileOpenHost.value || fileOpenLanding) return
  fileOpenLanding = new AcUiFileOpenLanding({
    host: fileOpenHost.value,
    theme: props.theme,
    showNewDrawing: true,
    manager: props.landingManager,
    onOpen: handleLandingOpen
  })
}

const remountFileOpenLanding = () => {
  fileOpenLanding?.dispose()
  fileOpenLanding = null
  mountFileOpenLanding()
}

watch(
  () => props.theme,
  theme => {
    fileOpenLanding?.setTheme(theme)
  }
)

watch(currentLocale, locale => {
  applyDocumentDirection(locale)
  remountFileOpenLanding()
})

type OpenViewModeChoice = 'auto' | AcApOpenViewMode

const MOBILE_MAX_WIDTH = '(max-width: 768px)'

const getIsMobileLayout = () =>
  typeof window !== 'undefined' && window.matchMedia(MOBILE_MAX_WIDTH).matches

const isMobileLayout = ref(getIsMobileLayout())
const settingsExpanded = ref(!getIsMobileLayout())
const isSettingsExpanded = computed(
  () => !isMobileLayout.value || settingsExpanded.value
)

const selectedMode = ref<AcEdOpenMode>(AcEdOpenMode.Write)
const selectedOpenViewMode = ref<OpenViewModeChoice>('auto')
const selectedCircleSides = ref(ACDB_DRAW_CIRCLE_SIDES_DRAFT)
const useMainThreadDraw = ref(true)
const drawNoPlotLayers = ref(false)
const progressiveRendering = ref(false)
const paperSpaceBackground = ref(ACGI_PAPER_SPACE_BACKGROUND)
const disableExport = ref(false)
const navigationQuality = ref(
  AcApSettingManager.instance.get('navigationQuality')
)

watch(navigationQuality, value => {
  AcApSettingManager.instance.set('navigationQuality', value)
})

let mobileMediaQuery: MediaQueryList | null = null

const syncMobileLayout = () => {
  const matches = mobileMediaQuery?.matches ?? false
  const wasMobile = isMobileLayout.value
  isMobileLayout.value = matches
  if (matches && !wasMobile) {
    settingsExpanded.value = false
  } else if (!matches) {
    settingsExpanded.value = true
  }
}

const toggleSettings = () => {
  if (!isMobileLayout.value) return
  settingsExpanded.value = !settingsExpanded.value
}

onMounted(() => {
  mobileMediaQuery = window.matchMedia(MOBILE_MAX_WIDTH)
  syncMobileLayout()
  mobileMediaQuery.addEventListener('change', syncMobileLayout)
  applyDocumentDirection(currentLocale.value)
  mountFileOpenLanding()
})

onUnmounted(() => {
  mobileMediaQuery?.removeEventListener('change', syncMobileLayout)
  mobileMediaQuery = null
  document.removeEventListener('pointerdown', onDocumentPointerDown)
  fileOpenLanding?.dispose()
  fileOpenLanding = null
})

const openViewModes = computed(
  () =>
    [
      {
        value: 'auto' as const,
        label: t('example.fileUpload.auto'),
        description: t('example.fileUpload.autoHint')
      },
      {
        value: AcApOpenViewMode.Extents,
        label: t('example.fileUpload.extents'),
        description: t('example.fileUpload.extentsHint')
      },
      {
        value: AcApOpenViewMode.Saved,
        label: t('example.fileUpload.saved'),
        description: t('example.fileUpload.savedHint')
      }
    ] as const
)

const navigationQualityOptions = computed(() => [
  {
    value: 'performance' as const,
    label: t('example.fileUpload.navigationPerformance'),
    description: t('example.fileUpload.navigationPerformanceHint')
  },
  {
    value: 'balanced' as const,
    label: t('example.fileUpload.navigationBalanced'),
    description: t('example.fileUpload.navigationBalancedHint')
  },
  {
    value: 'quality' as const,
    label: t('example.fileUpload.navigationFullDetail'),
    description: t('example.fileUpload.navigationFullDetailHint')
  }
])

const resolveOpenViewMode = (): AcApOpenViewMode | undefined =>
  selectedOpenViewMode.value === 'auto' ? undefined : selectedOpenViewMode.value

const curveQualityOptions = computed(
  () =>
    [
      {
        value: ACDB_DRAW_CIRCLE_SIDES_DRAFT,
        label: t('example.fileUpload.curveDraft'),
        description: t('example.fileUpload.curveDraftHint')
      },
      {
        value: ACDB_DRAW_CIRCLE_SIDES_STANDARD,
        label: t('example.fileUpload.curveStandard'),
        description: t('example.fileUpload.curveStandardHint')
      },
      {
        value: ACDB_DRAW_CIRCLE_SIDES_HIGH,
        label: t('example.fileUpload.curveHigh'),
        description: t('example.fileUpload.curveHighHint')
      }
    ] as const
)

const accessModes = computed(
  () =>
    [
      {
        value: AcEdOpenMode.Read,
        label: t('example.fileUpload.read'),
        description: t('example.fileUpload.readHint')
      },
      {
        value: AcEdOpenMode.Review,
        label: t('example.fileUpload.review'),
        description: t('example.fileUpload.reviewHint')
      },
      {
        value: AcEdOpenMode.Write,
        label: t('example.fileUpload.write'),
        description: t('example.fileUpload.writeHint')
      }
    ] as const
)

const isValidFile = (file: File): boolean => {
  const validExtensions = ['.dwg', '.dxf', '.svg']
  const fileName = file.name.toLowerCase()
  return validExtensions.some(ext => fileName.endsWith(ext))
}
</script>

<style scoped>
.landing {
  --landing-bg: #070c16;
  --landing-panel: rgba(18, 28, 46, 0.72);
  --landing-border: rgba(120, 160, 220, 0.14);
  --landing-border-strong: rgba(122, 168, 240, 0.28);
  --landing-text: #e9eefb;
  --landing-text-dim: #93a3bd;
  --landing-text-faint: #64748b;
  --landing-accent: #3b82f6;
  --landing-accent-strong: #2563eb;

  position: relative;
  width: 100%;
  min-height: 100%;
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  color: var(--landing-text);
  isolation: isolate;
}

.landing::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background:
    radial-gradient(
      90% 70% at 72% 8%,
      rgba(59, 130, 246, 0.22),
      transparent 58%
    ),
    radial-gradient(
      70% 55% at 18% 90%,
      rgba(37, 99, 235, 0.12),
      transparent 62%
    ),
    linear-gradient(180deg, #0c1b36 0%, var(--landing-bg) 42%, #050a14 100%);
}

.landing::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background-image:
    linear-gradient(rgba(96, 165, 250, 0.055) 1px, transparent 1px),
    linear-gradient(90deg, rgba(96, 165, 250, 0.055) 1px, transparent 1px);
  background-size: 52px 52px;
  mask-image: radial-gradient(120% 95% at 62% 0%, #000 0%, transparent 74%);
  -webkit-mask-image: radial-gradient(
    120% 95% at 62% 0%,
    #000 0%,
    transparent 74%
  );
}

.landing-inner {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
  max-width: 1120px;
  margin: 0 auto;
  padding: 10px 20px 12px;
  box-sizing: border-box;
}

.landing-top {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  min-height: 34px;
}

.locale {
  position: relative;
  z-index: 5;
}

.locale-trigger {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 32px;
  padding-inline: 10px 9px;
  border: 1px solid rgba(140, 175, 230, 0.2);
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.04);
  color: var(--landing-text-dim);
  font-family: inherit;
  font-size: 12.5px;
  line-height: 1;
  cursor: pointer;
  transition:
    border-color 0.16s ease,
    background-color 0.16s ease,
    color 0.16s ease;
}

.locale-trigger:hover {
  border-color: rgba(140, 175, 230, 0.36);
  background: rgba(255, 255, 255, 0.06);
  color: var(--landing-text);
}

.locale-trigger:focus-visible {
  outline: none;
  border-color: rgba(122, 168, 240, 0.55);
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.16);
}

.locale.is-open .locale-trigger {
  border-color: rgba(122, 168, 240, 0.42);
  background: rgba(255, 255, 255, 0.07);
  color: var(--landing-text);
}

.locale-globe {
  width: 14px;
  height: 14px;
  border: 1.5px solid currentColor;
  border-radius: 50%;
  box-shadow: inset 0 0 0 0.5px currentColor;
  opacity: 0.85;
  background:
    linear-gradient(currentColor, currentColor) center / 1.5px 100% no-repeat,
    linear-gradient(currentColor, currentColor) center / 100% 1.5px no-repeat;
}

.locale-label {
  color: var(--landing-text);
  white-space: nowrap;
}

.locale-chevron {
  width: 0.4rem;
  height: 0.4rem;
  margin-inline-start: 1px;
  border-right: 1.5px solid currentColor;
  border-bottom: 1.5px solid currentColor;
  transform: rotate(45deg) translateY(-1px);
  color: var(--landing-text-faint);
  transition: transform 0.18s ease;
}

.locale.is-open .locale-chevron {
  transform: rotate(225deg) translateY(-1px);
}

.locale-menu {
  position: absolute;
  inset-inline-end: 0;
  top: calc(100% + 8px);
  z-index: 20;
  min-width: 100%;
  margin: 0;
  padding: 5px;
  list-style: none;
  border: 1px solid rgba(122, 168, 240, 0.22);
  border-radius: 11px;
  background: rgba(13, 23, 40, 0.96);
  box-shadow:
    0 18px 40px rgba(2, 6, 16, 0.55),
    0 2px 8px rgba(2, 6, 16, 0.4),
    inset 0 1px 0 rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(14px);
}

.locale-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  width: 100%;
  padding: 7px 9px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--landing-text-dim);
  font-family: inherit;
  font-size: 12.5px;
  line-height: 1.35;
  text-align: start;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background-color 0.14s ease,
    color 0.14s ease;
}

.locale-option:hover,
.locale-option:focus-visible,
.locale-option.is-focused {
  outline: none;
  background: rgba(96, 150, 255, 0.14);
  color: var(--landing-text);
}

.locale-option.is-active {
  background: rgba(59, 130, 246, 0.16);
  color: var(--landing-text);
}

.locale-option.is-active.is-focused {
  background: rgba(59, 130, 246, 0.24);
}

.locale-check {
  width: 0.45rem;
  height: 0.75rem;
  border-right: 1.6px solid var(--landing-accent);
  border-bottom: 1.6px solid var(--landing-accent);
  transform: rotate(45deg) translateY(-1px);
}

.hero {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
  align-items: center;
  gap: 4px 20px;
  min-height: 0;
}

.hero-copy {
  position: relative;
  z-index: 1;
  min-width: 0;
}

.brand-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 6px;
}

.brand-mark {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: linear-gradient(145deg, #55a0ff 0%, #1d4ed8 100%);
  color: #ffffff;
  font-size: 19px;
  font-weight: 800;
  letter-spacing: -0.04em;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.28),
    0 8px 20px rgba(37, 99, 235, 0.32);
}

.brand-title {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px 8px;
  margin: 0;
  line-height: 1.15;
}

.brand-name {
  font-size: clamp(1.25rem, 2vw, 1.65rem);
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--landing-text);
}

.brand-accent {
  font-size: clamp(1.25rem, 2vw, 1.65rem);
  font-weight: 700;
  letter-spacing: -0.03em;
  background: linear-gradient(105deg, #6aa8ff 0%, #2f7bff 48%, #1d4ed8 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.brand-version {
  display: inline-flex;
  align-items: center;
  padding: 1px 7px;
  border-radius: 999px;
  border: 1px solid var(--landing-border-strong);
  background: rgba(59, 130, 246, 0.1);
  color: #9cc4ff;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.hero-lede {
  margin: 0;
  font-size: clamp(0.95rem, 1.4vw, 1.15rem);
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.3;
  color: var(--landing-text);
}

.hero-support {
  margin: 4px 0 0;
  font-size: 13px;
  line-height: 1.4;
  color: var(--landing-text-dim);
}

.hero-art {
  justify-self: end;
  width: min(100%, 320px);
  max-height: 140px;
  margin-inline-end: -8px;
  opacity: 0.9;
  overflow: hidden;
}

.hero-art :deep(.blueprint) {
  max-height: 140px;
  width: auto;
  margin-inline-start: auto;
}

.work-area {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 12px;
  align-items: stretch;
}

.glass-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 14px 14px 12px;
  border-radius: 14px;
  border: 1px solid var(--landing-border);
  background: linear-gradient(
    180deg,
    rgba(20, 31, 51, 0.78),
    rgba(10, 17, 30, 0.86)
  );
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.32);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.open-card {
  gap: 8px;
}

.file-open-host {
  width: 100%;
  flex: 1;
  min-height: 0;
}

.font-cdn-notice {
  margin: 0;
  padding: 9px 11px;
  border-radius: 10px;
  border: 1px solid
    color-mix(in srgb, var(--landing-accent) 32%, var(--landing-border));
  background: color-mix(in srgb, var(--landing-accent) 10%, transparent);
  color: var(--landing-text-dim);
  font-size: 11px;
  line-height: 1.45;
}

.settings-section {
  justify-content: flex-start;
}

.settings-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  margin: 0 0 8px;
  padding: 0;
  border: none;
  background: transparent;
  text-align: left;
  cursor: default;
  color: inherit;
}

.settings-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--landing-text);
}

.settings-title::before {
  content: '';
  width: 3px;
  height: 14px;
  border-radius: 2px;
  background: linear-gradient(
    180deg,
    #6aa8ff 0%,
    var(--landing-accent-strong) 100%
  );
}

.settings-chevron {
  display: none;
  flex-shrink: 0;
  width: 0.45rem;
  height: 0.45rem;
  border-right: 1.5px solid currentColor;
  border-bottom: 1.5px solid currentColor;
  transform: rotate(45deg);
  color: var(--landing-text-dim);
  transition: transform 0.2s ease;
}

.settings-section.is-expanded .settings-chevron {
  transform: rotate(225deg);
}

.settings-grid {
  display: grid;
  /* Six tracks so a row of three options is thirds and a row of two is halves. */
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 8px 10px;
}

.settings-grid[hidden] {
  display: none;
}

.setting-block {
  display: flex;
  flex-direction: column;
  gap: 5px;
  grid-column: span 2;
}

.setting-block--full {
  grid-column: 1 / -1;
}

.setting-block--half {
  grid-column: span 3;
}

.setting-label {
  margin: 0;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--landing-text-dim);
}

.pill-segment {
  display: flex;
  gap: 0;
  border: 1px solid var(--landing-border-strong);
  border-radius: 8px;
  background: rgba(7, 12, 22, 0.55);
  overflow: hidden;
}

.pill-option {
  flex: 1;
  padding: 7px 8px;
  border: none;
  background: transparent;
  font-size: 11px;
  font-weight: 600;
  color: var(--landing-text-dim);
  cursor: pointer;
  text-align: center;
  white-space: nowrap;
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
}

.pill-option:not(:last-child) {
  border-inline-end: 1px solid var(--landing-border);
}

.pill-option:hover:not(.is-active) {
  background: rgba(59, 130, 246, 0.1);
  color: var(--landing-text);
}

.pill-option.is-active {
  background: rgba(59, 130, 246, 0.22);
  color: #9cc4ff;
}

.landing-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px 14px;
  margin-top: 2px;
  padding-top: 8px;
  border-top: 1px solid var(--landing-border);
  font-size: 12px;
  color: var(--landing-text-faint);
}

.footer-links {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.footer-link {
  color: var(--landing-text-dim);
  text-decoration: none;
  transition: color 0.16s ease;
}

.footer-link:hover {
  color: #9cc4ff;
}

.footer-sep {
  width: 1px;
  height: 12px;
  background: var(--landing-text-faint);
  opacity: 0.55;
}

.footer-copyright {
  color: var(--landing-text-faint);
}

@media (max-width: 900px) {
  .hero {
    grid-template-columns: 1fr;
  }

  .hero-art {
    position: absolute;
    top: 0;
    inset-inline-end: 0;
    width: min(48%, 260px);
    max-height: 110px;
    margin: 0;
    opacity: 0.22;
    pointer-events: none;
    z-index: 0;
  }

  .hero-copy {
    max-width: 36rem;
  }
}

@media (max-width: 768px) {
  .landing-inner {
    padding: 8px 12px 10px;
    gap: 8px;
  }

  .work-area {
    grid-template-columns: 1fr;
  }

  .settings-header {
    margin-bottom: 0;
    cursor: pointer;
  }

  .settings-section.is-expanded .settings-header {
    margin-bottom: 8px;
  }

  .settings-chevron {
    display: inline-block;
  }

  .settings-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .setting-block,
  .setting-block--half {
    grid-column: auto;
  }

  .setting-block--full {
    grid-column: 1 / -1;
  }

  .hero-art {
    display: none;
  }
}

@media (max-width: 400px) {
  .glass-card {
    padding: 14px;
  }

  .settings-grid {
    grid-template-columns: 1fr;
  }

  .setting-block,
  .setting-block--half,
  .setting-block--full {
    grid-column: auto;
  }

  .brand-mark {
    width: 42px;
    height: 42px;
    font-size: 19px;
  }
}
</style>
