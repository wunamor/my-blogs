<script setup lang="ts">
// 开关控件：用于只有两个状态、语义是「开 / 关」的配置（比如过渡动画）。
// 约定 options[0] 是「开」、options[1] 是「关」，值与其它控件一样走 localStorage。
import { computed } from 'vue'
import type { SettingGroup } from './settings-config'

const props = defineProps<{
  group: SettingGroup
  value: string
}>()

const emit = defineEmits<{
  (event: 'select', value: string): void
}>()

/** 「开」选项（含 value / label），取整个对象方便同时拿文案和值 */
const onOption = computed(() => props.group.options[0])
/** 「关」选项；控件只支持两个状态，缺项时按「关」处理 */
const offOption = computed(() => props.group.options[1])

/**
 * 是否处于「开」状态。
 * 注意比的是选项的 value 字符串，不是 computed 本身，
 * 否则会拿字符串和对象相比、永远为 false（这正是上一版点不亮的原因）。
 */
const isOn = computed(() => props.value === onOption.value?.value)

/** 点击切换：开 → 关，其余一律当关 → 开 */
function toggle() {
  emit('select', isOn.value ? offOption.value?.value : onOption.value?.value)
}
</script>

<template>
  <button
    type="button"
    class="setting-toggle"
    role="switch"
    :aria-checked="isOn"
    :aria-label="group.title"
    @click="toggle"
  >
    <span class="toggle-track" :class="{ on: isOn }">
      <span class="toggle-thumb" />
    </span>
    <span class="toggle-label">{{ isOn ? onOption?.label : offOption?.label }}</span>
  </button>
</template>

<style scoped>
.setting-toggle {
	display: flex;
	align-items: center;
	gap: 10px;
	margin-top: 10px;
	padding: 2px 0;
	width: 100%;
}

.toggle-track {
	position: relative;
	width: 36px;
	height: 20px;
	border-radius: 999px;
	background-color: var(--vp-c-default-3);
	transition: background-color 0.2s;
	flex-shrink: 0;
}

.toggle-track.on {
	background-color: var(--vp-c-brand-1);
}

.toggle-thumb {
	position: absolute;
	top: 2px;
	left: 2px;
	width: 16px;
	height: 16px;
	border-radius: 50%;
	background-color: #fff;
	box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
	transition: transform 0.2s;
}

.toggle-track.on .toggle-thumb {
	transform: translateX(16px);
}

.toggle-label {
	font-size: 13px;
	color: var(--vp-c-text-2);
}
</style>
