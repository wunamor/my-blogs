<script setup lang="ts">
// 导航栏右侧的「设置」入口，两种形态：
// - popover（桌面端）：齿轮按钮 + 浮层，插在 GitHub 图标之后
// - inline（移动端）：汉堡菜单展开后的整块设置区，不套浮层
import { onBeforeUnmount, onMounted, ref } from 'vue'
import SettingsPanel from './SettingsPanel.vue'
import {
  DEFAULT_SETTINGS,
  applyAllSettings,
  applySetting,
  loadSettings,
  saveSettings,
} from './settings-config'

const props = withDefaults(defineProps<{ mode?: 'popover' | 'inline' }>(), {
  mode: 'popover',
})

const open = ref(false)
const rootEl = ref<HTMLElement | null>(null)

// 服务端渲染时一律用默认值：避免与客户端读到的 localStorage 产生 hydration 不一致
const values = ref<Record<string, string>>({ ...DEFAULT_SETTINGS })

/** 选中某个配置项：更新状态 → 应用到 DOM → 持久化 */
function selectOption(id: string, value: string) {
  values.value = { ...values.value, [id]: value }
  applySetting(id, value)
  saveSettings(values.value)
}

/** 恢复默认：状态与 DOM 一起回滚，然后落盘 */
function resetAll() {
  values.value = { ...DEFAULT_SETTINGS }
  applyAllSettings(DEFAULT_SETTINGS)
  saveSettings(values.value)
}

/** 齿轮按钮：开/关浮层 */
function togglePanel() {
  open.value = !open.value
  // 每次打开都从 localStorage 同步一次：桌面端与移动端是两个实例，
  // 另一端改过设置后，这里需要重新读取才不会显示旧值。
  if (open.value) values.value = { ...DEFAULT_SETTINGS, ...loadSettings() }
}

/** 点击浮层外部时收起（齿轮按钮在 rootEl 内部，不会误关） */
function onDocumentClick(event: MouseEvent) {
  if (!open.value) return
  const target = event.target as Node | null
  if (rootEl.value && target && !rootEl.value.contains(target)) open.value = false
}

/** Esc 收起，和 VitePress 搜索框的行为保持一致 */
function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') open.value = false
}

onMounted(() => {
  // 首屏由 config.mts 的内联脚本先应用一次，这里再补一次，保证界面与 DOM 状态一致
  values.value = { ...DEFAULT_SETTINGS, ...loadSettings() }
  applyAllSettings(values.value)
  document.addEventListener('click', onDocumentClick)
  document.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocumentClick)
  document.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <!-- 移动端：直接铺在汉堡菜单里，不套浮层 -->
  <div v-if="props.mode === 'inline'" class="settings-inline">
    <SettingsPanel :values="values" @select="selectOption" @reset="resetAll" />
  </div>

  <!-- 桌面端：齿轮按钮 + 下拉浮层 -->
  <div v-else ref="rootEl" class="settings">
    <button
      type="button"
      class="settings-trigger"
      :class="{ active: open }"
      :aria-expanded="open"
      aria-haspopup="dialog"
      aria-label="站点设置"
      @click="togglePanel"
    >
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path
          fill="currentColor"
          d="M12 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7Zm7.43-2.07a7.9 7.9 0 0 0 .05-1.43 7.9 7.9 0 0 0-.05-1.43l1.62-1.26a.5.5 0 0 0 .12-.64l-1.54-2.66a.5.5 0 0 0-.6-.22l-1.9.76a7.6 7.6 0 0 0-2.47-1.43l-.29-2.02a.5.5 0 0 0-.5-.42h-3.08a.5.5 0 0 0-.5.42l-.29 2.02a7.6 7.6 0 0 0-2.47 1.43l-1.9-.76a.5.5 0 0 0-.6.22L2.4 8.67a.5.5 0 0 0 .12.64l1.62 1.26a7.9 7.9 0 0 0-.05 1.43c0 .48.02.96.05 1.43l-1.62 1.26a.5.5 0 0 0-.12.64l1.54 2.66c.12.21.37.3.6.22l1.9-.76a7.6 7.6 0 0 0 2.47 1.43l.29 2.02c.04.24.25.42.5.42h3.08c.25 0 .46-.18.5-.42l.29-2.02a7.6 7.6 0 0 0 2.47-1.43l1.9.76c.23.08.48 0 .6-.22l1.54-2.66a.5.5 0 0 0-.12-.64l-1.62-1.26Z"
        />
      </svg>
    </button>

    <Transition name="settings-pop">
      <div v-if="open" class="settings-panel" role="dialog" aria-label="站点设置">
        <SettingsPanel :values="values" @select="selectOption" @reset="resetAll" />
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.settings {
	position: relative;
	display: flex;
	align-items: center;
	height: var(--vp-nav-height);
	padding-left: 8px;
}

.settings-trigger {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 36px;
	height: 36px;
	border-radius: 8px;
	color: var(--vp-c-text-2);
	transition:
		color 0.2s,
		background-color 0.2s;
}

.settings-trigger:hover,
.settings-trigger.active {
	color: var(--vp-c-brand-1);
	background-color: var(--vp-c-default-soft);
}

/* 浮层：贴着导航栏下沿，宽度固定，避免把导航撑开 */
.settings-panel {
	position: absolute;
	top: calc(100% + 4px);
	right: 0;
	width: 300px;
	border: 1px solid var(--vp-c-divider);
	border-radius: 12px;
	background-color: var(--vp-c-bg-elv);
	box-shadow: var(--vp-shadow-3);
	z-index: 80;
}

/* 窗口特别矮时才允许浮层内部滚动：平时不设 overflow，
   否则下拉列表会被浮层的裁剪边界切掉。
   代价是矮窗口下展开下拉时可能需要滚一下，正常屏幕不会遇到。 */
@media (max-height: 720px) {
	.settings-panel {
		max-height: calc(100vh - var(--vp-nav-height) - 24px);
		overflow-y: auto;
	}
}

/* 移动端内嵌形态：与汉堡菜单里的其它区块保持一致的间距 */
.settings-inline {
	border-top: 1px solid var(--vp-c-divider);
	padding: 12px 0 4px;
}

.settings-pop-enter-active,
.settings-pop-leave-active {
	transition:
		opacity 0.15s ease,
		transform 0.15s ease;
}

.settings-pop-enter-from,
.settings-pop-leave-to {
	opacity: 0;
	transform: translateY(-4px);
}

/* 窄屏时导航栏这块会被汉堡菜单替代，桌面形态隐藏，避免出现两个入口 */
@media (max-width: 767px) {
	.settings {
		display: none;
	}
}
</style>
