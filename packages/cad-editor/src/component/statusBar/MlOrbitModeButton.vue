<template>
  <el-button-group class="ml-orbit-mode-controls">
    <el-tooltip :content="tooltipWithOptions" :hide-after="0">
      <el-button
        class="ml-orbit-mode-button"
        :icon="viewCubeCompass"
        :style="{ color: iconColor }"
        :disabled="!orbitAvailable"
        :aria-label="tooltip"
        :aria-pressed="orbitModeEnabled"
        @click="toggleOrbitMode"
        @contextmenu.prevent="openNavigationOptions"
      />
    </el-tooltip>
    <el-dropdown
      ref="navigationDropdown"
      trigger="click"
      placement="top-end"
      @command="selectNavigationQuality"
    >
      <el-button
        class="ml-orbit-mode-options"
        :aria-label="t('main.statusBar.navigationQuality.title')"
        :title="t('main.statusBar.navigationQuality.title')"
      >
        <el-icon><ArrowDown /></el-icon>
      </el-button>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item
            v-for="option in navigationQualityOptions"
            :key="option.value"
            :command="option.value"
            :icon="navigationQuality === option.value ? Check : undefined"
            :title="option.hint"
            :aria-label="
              navigationQuality === option.value
                ? t('main.statusBar.navigationQuality.selected', {
                    level: option.label
                  })
                : option.label
            "
          >
            {{ option.label }}
          </el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
  </el-button-group>
</template>

<script setup lang="ts">
import { ArrowDown, Check } from '@element-plus/icons-vue'
import {
  AcApDocManager,
  type AcApNavigationQuality,
  AcApSettingManager
} from '@mlightcad/cad-simple-viewer'
import { acdbHostApplicationServices } from '@mlightcad/data-model'
import {
  ElButton,
  ElButtonGroup,
  ElDropdown,
  ElDropdownItem,
  ElDropdownMenu,
  ElIcon,
  ElTooltip
} from 'element-plus'
import { computed, onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { viewCubeCompass } from '../../svg'

const manager = AcApDocManager.instance
let view = manager.curView
const orbitModeEnabled = ref(view.isFreeOrbit)
const orbitAvailable = ref(view.canOrbit)
const navigationQuality = ref<AcApNavigationQuality>(
  AcApSettingManager.instance.get('navigationQuality')
)
const navigationDropdown = ref<InstanceType<typeof ElDropdown>>()
const { t } = useI18n()

const tooltip = computed(() =>
  orbitModeEnabled.value
    ? t('main.statusBar.orbitMode.on')
    : t('main.statusBar.orbitMode.off')
)
const tooltipWithOptions = computed(
  () => `${tooltip.value}. ${t('main.statusBar.navigationQuality.rightClick')}`
)

const navigationQualityOptions = computed(() => [
  {
    value: 'performance' as const,
    label: t('main.statusBar.navigationQuality.performance'),
    hint: t('main.statusBar.navigationQuality.performanceHint')
  },
  {
    value: 'balanced' as const,
    label: t('main.statusBar.navigationQuality.balanced'),
    hint: t('main.statusBar.navigationQuality.balancedHint')
  },
  {
    value: 'quality' as const,
    label: t('main.statusBar.navigationQuality.quality'),
    hint: t('main.statusBar.navigationQuality.qualityHint')
  }
])

const openNavigationOptions = () => {
  navigationDropdown.value?.handleOpen()
}

const iconColor = computed(() => {
  if (!orbitAvailable.value) return 'var(--el-text-color-disabled)'
  return orbitModeEnabled.value
    ? 'var(--el-color-primary)'
    : 'var(--el-text-color-regular)'
})

const updateOrbitState = () => {
  const currentView = manager.curView
  orbitAvailable.value = currentView.canOrbit
  orbitModeEnabled.value = currentView.isFreeOrbit
}

const updateNavigationQuality = (value: unknown) => {
  if (value === 'performance' || value === 'balanced' || value === 'quality') {
    navigationQuality.value = value
  }
}

const onSettingsModified = (args: { key: string; value: unknown }) => {
  if (args.key === 'navigationQuality') {
    updateNavigationQuality(args.value)
  }
}

const selectNavigationQuality = (quality: AcApNavigationQuality) => {
  AcApSettingManager.instance.set('navigationQuality', quality)
}

const toggleOrbitMode = () => {
  if (manager.editor.isActive) return
  manager.curView.setFreeOrbitEnabled(!manager.curView.isFreeOrbit)
}

const bindCurrentView = () => {
  const currentView = manager.curView
  if (currentView !== view) {
    view.events.viewChanged.removeEventListener(updateOrbitState)
    view = currentView
    view.events.viewChanged.addEventListener(updateOrbitState)
  }
  updateOrbitState()
}

view.events.viewChanged.addEventListener(updateOrbitState)
const layoutEvents = acdbHostApplicationServices().layoutManager.events
layoutEvents.layoutSwitched.addEventListener(updateOrbitState)
manager.events.documentActivated.addEventListener(bindCurrentView)
AcApSettingManager.instance.events.modified.addEventListener(onSettingsModified)

onBeforeUnmount(() => {
  view.events.viewChanged.removeEventListener(updateOrbitState)
  layoutEvents.layoutSwitched.removeEventListener(updateOrbitState)
  manager.events.documentActivated.removeEventListener(bindCurrentView)
  AcApSettingManager.instance.events.modified.removeEventListener(
    onSettingsModified
  )
})
</script>

<style scoped>
.ml-orbit-mode-controls {
  display: inline-flex;
  vertical-align: middle;
}

.ml-orbit-mode-button {
  border: none;
  padding: 0;
  width: 30px;
  height: var(--ml-status-bar-height, 30px);
  background: transparent;
}

.ml-orbit-mode-options {
  border: none;
  padding: 0;
  cursor: pointer;
  width: 10px;
  min-width: 10px;
  height: var(--ml-status-bar-height, 30px);
}

.ml-orbit-mode-options :deep(.el-icon) {
  font-size: 10px;
}
</style>
