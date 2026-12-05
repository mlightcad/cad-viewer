<template>
  <div class="ai-prompt-card">
    <div class="ai-prompt-card__header">
      <span class="ai-prompt-card__title">{{ title }}</span>
      <button
        type="button"
        class="ai-prompt-card__copy"
        :class="{ 'is-copied': copied }"
        :aria-label="copied ? labels.copied : labels.copy"
        :title="copied ? labels.copied : labels.copy"
        @click="copyPrompt"
      >
        <svg v-if="copied" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"
          />
        </svg>
        <svg v-else viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"
          />
        </svg>
        <span aria-live="polite">{{
          copied ? labels.copied : labels.copy
        }}</span>
      </button>
    </div>
    <p class="ai-prompt-card__text">{{ prompt }}</p>
  </div>
</template>

<script setup lang="ts">
import { useData } from 'vitepress'
import { computed, onBeforeUnmount, ref } from 'vue'

const props = defineProps<{
  /** Task name shown above the prompt. */
  title: string
  /** Prompt text written to the clipboard. */
  prompt: string
}>()

const COPY_LABELS: Record<string, { copy: string; copied: string }> = {
  en: { copy: 'Copy', copied: 'Copied' },
  zh: { copy: '复制', copied: '已复制' },
  ja: { copy: 'コピー', copied: 'コピーしました' },
  ko: { copy: '복사', copied: '복사됨' },
  tr: { copy: 'Kopyala', copied: 'Kopyalandı' },
  cs: { copy: 'Kopírovat', copied: 'Zkopírováno' },
  ar: { copy: 'نسخ', copied: 'تم النسخ' }
}

const { lang } = useData()
const labels = computed(
  () => COPY_LABELS[lang.value.split('-')[0]] ?? COPY_LABELS.en
)

const copied = ref(false)
let copiedTimer: ReturnType<typeof setTimeout> | undefined

/** Copies the prompt, falling back to a temporary textarea when needed. */
async function copyPrompt() {
  let ok = false
  try {
    await navigator.clipboard.writeText(props.prompt)
    ok = true
  } catch {
    const previousFocus = document.activeElement
    const textarea = document.createElement('textarea')
    textarea.value = props.prompt
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    try {
      textarea.select()
      ok = document.execCommand('copy')
    } catch {
      ok = false
    } finally {
      textarea.remove()
      if (previousFocus instanceof HTMLElement) previousFocus.focus()
    }
  }
  if (!ok) return

  copied.value = true
  if (copiedTimer) clearTimeout(copiedTimer)
  copiedTimer = setTimeout(() => {
    copied.value = false
  }, 1600)
}

onBeforeUnmount(() => {
  if (copiedTimer) clearTimeout(copiedTimer)
})
</script>

<style scoped>
.ai-prompt-card {
  margin: 12px 0;
  padding: 10px 12px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
}

.ai-prompt-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.ai-prompt-card__title {
  font-size: 14px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.ai-prompt-card__copy {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 12px;
  line-height: 1.4;
  cursor: pointer;
  transition:
    color 0.2s,
    border-color 0.2s;
}

.ai-prompt-card__copy:hover,
.ai-prompt-card__copy.is-copied {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.ai-prompt-card__copy svg {
  width: 13px;
  height: 13px;
}

.ai-prompt-card__text {
  margin: 8px 0 0;
  font-size: 14px;
  line-height: 1.7;
  color: var(--vp-c-text-2);
}
</style>
