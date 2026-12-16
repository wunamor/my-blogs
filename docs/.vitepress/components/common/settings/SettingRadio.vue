<script setup lang="ts">
// 单选控件：把互斥的几个选项排成一行分段按钮。
// 选项数量本来就不多（≤ 4），一行放得下，比下拉少一次点击。
import { computed } from 'vue'
import type { SettingGroup } from './settings-config'

const props = defineProps<{
  group: SettingGroup
  value: string
}>()

const emit = defineEmits<{
  (event: 'select', value: string): void
}>()

/** 列数跟着选项数量走，3 项就三列、4 项就四列 */
const columns = computed(() => `repeat(${props.group.options.length}, minmax(0, 1fr))`)
</script>

<template>
  <div
    class="setting-radio"
    role="radiogroup"
    :aria-label="group.title"
    :style="{ gridTemplateColumns: columns }"
  >
    <button
      v-for="option in group.options"
      :key="option.value"
      type="button"
      role="radio"
      class="radio-item"
      :class="{ active: option.value === value }"
      :aria-checked="option.value === value"
      @click="emit('select', option.value)"
    >
      {{ option.label }}
    </button>
  </div>
</template>

<style scoped>
.setting-radio {
	display: grid;
	gap: 4px;
	margin-top: 10px;
	padding: 3px;
	border: 1px solid var(--vp-c-divider);
	border-radius: 8px;
	background-color: var(--vp-c-bg-alt);
}

.radio-item {
	padding: 5px 4px;
	border-radius: 6px;
	font-size: 12px;
	color: var(--vp-c-text-2);
	white-space: nowrap;
	transition:
		background-color 0.18s,
		color 0.18s,
		box-shadow 0.18s;
}

.radio-item:hover {
	color: var(--vp-c-text-1);
}

.radio-item.active {
	background-color: var(--vp-c-bg);
	color: var(--vp-c-brand-1);
	font-weight: 500;
	box-shadow: var(--vp-shadow-1);
}
</style>
