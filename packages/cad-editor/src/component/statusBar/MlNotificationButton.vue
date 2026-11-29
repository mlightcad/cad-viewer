<template>
  <el-tooltip
    :content="t('main.statusBar.notification.tooltip')"
    :hide-after="0"
  >
    <el-button
      class="ml-notification-button"
      :icon="Bell"
      @click="toggleNotificationCenter"
    >
      <el-badge
        v-if="unreadCount > 0"
        :value="unreadCount"
        :max="99"
        class="ml-notification-badge"
      />
    </el-button>
  </el-tooltip>
</template>

<script setup lang="ts">
import { Bell } from '@element-plus/icons-vue'
import { ElBadge, ElButton, ElTooltip } from 'element-plus'
import { useI18n } from 'vue-i18n'

import { useNotificationCenter } from '../../composable/useNotificationCenter'

const { t } = useI18n()
const { unreadCount } = useNotificationCenter()

const emit = defineEmits<{
  click: []
}>()

const toggleNotificationCenter = () => {
  emit('click')
}
</script>

<style scoped>
.ml-notification-button {
  border: none;
  padding: 0px;
  cursor: pointer;
  width: 30px;
  position: relative;
  overflow: visible;
}

/*
 * Empty el-badge is only an anchor. Element Plus defaults
 * (right + translateX(100%)) hang the count outside the 30px button, where
 * the next status-bar control clips it. Keep the content inset instead.
 */
.ml-notification-badge {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.ml-notification-badge :deep(.el-badge__content.is-fixed) {
  top: 2px;
  right: 2px;
  transform: none;
  font-size: 9px;
  min-width: 14px;
  height: 14px;
  line-height: 14px;
  padding: 0 3px;
  border-width: 0;
}
</style>
