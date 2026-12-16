<script setup lang="ts">
// 「设置」面板的正文。
// 只负责把 settings-config.ts 里的 SETTINGS 渲染成控件；
// 自身不读不写 localStorage，状态由父组件传入，交互通过事件抛出去。
import { SETTINGS, type SettingOption } from './settings-config'

const props = defineProps<{ values: Record<string, string> }>()

const emit = defineEmits<{
  (event: 'select', id: string, value: string): void
  (event: 'reset'): void
}>()

/** 判断某个色板选项是否处于选中态 */
function isActive(groupId: string, option: SettingOption): boolean {
  return props.values[groupId] === option.value
}
</script>

<template>
  <div class="settings-body">
    <div class="settings-head">
      <span class="settings-title">设置</span>
      <button type="button" class="settings-reset" @click="emit('reset')">恢复默认</button>
    </div>

    <section v-for="group in SETTINGS" :key="group.id" class="settings-group">
      <h3 class="settings-group-title">{{ group.title }}</h3>
      <p v-if="group.description" class="settings-group-desc">{{ group.description }}</p>

      <!-- 色板：每个选项一个圆点 + 名字，选中态用描边和勾选表示 -->
      <div v-if="group.type === 'palette'" class="settings-palettes">
        <button
          v-for="option in group.options"
          :key="option.value"
          type="button"
          class="settings-palette"
          :class="{ active: isActive(group.id, option) }"
          :aria-pressed="isActive(group.id, option)"
          @click="emit('select', group.id, option.value)"
        >
          <span class="settings-swatch" :style="{ backgroundColor: option.preview }" />
          <span class="settings-label">{{ option.label }}</span>
        </button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.settings-body {
	padding: 14px;
}

.settings-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 12px;
}

.settings-title {
	font-size: 14px;
	font-weight: 600;
	color: var(--vp-c-text-1);
}

.settings-reset {
	font-size: 12px;
	color: var(--vp-c-text-3);
	transition: color 0.2s;
}

.settings-reset:hover {
	color: var(--vp-c-brand-1);
}

.settings-group + .settings-group {
	margin-top: 14px;
	padding-top: 14px;
	border-top: 1px solid var(--vp-c-divider);
}

.settings-group-title {
	font-size: 13px;
	font-weight: 600;
	color: var(--vp-c-text-2);
}

.settings-group-desc {
	margin-top: 4px;
	font-size: 12px;
	line-height: 1.5;
	color: var(--vp-c-text-3);
}

.settings-palettes {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 6px;
	margin-top: 10px;
}

.settings-palette {
	display: flex;
	align-items: center;
	gap: 8px;
	padding: 6px 8px;
	border: 1px solid var(--vp-c-divider);
	border-radius: 8px;
	font-size: 12px;
	color: var(--vp-c-text-2);
	background-color: var(--vp-c-bg);
	transition:
		border-color 0.2s,
		background-color 0.2s,
		color 0.2s;
}

.settings-palette:hover {
	border-color: var(--vp-c-brand-1);
	color: var(--vp-c-text-1);
}

.settings-palette.active {
	border-color: var(--vp-c-brand-1);
	color: var(--vp-c-brand-1);
	background-color: var(--vp-c-brand-soft);
}

.settings-swatch {
	width: 14px;
	height: 14px;
	border-radius: 50%;
	flex-shrink: 0;
	box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.12);
}

.settings-label {
	white-space: nowrap;
}
</style>
