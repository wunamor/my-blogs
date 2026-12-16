<script setup lang="ts">
// 「设置」面板的正文。
// 只负责把 settings-config.ts 里的 SETTINGS 渲染成控件；
// 自身不读不写 localStorage，状态由父组件传入，交互通过事件抛出去。
import { SETTINGS } from './settings-config'
import SettingRadio from './SettingRadio.vue'
import SettingSelect from './SettingSelect.vue'
import SettingToggle from './SettingToggle.vue'

defineProps<{ values: Record<string, string> }>()

const emit = defineEmits<{
  (event: 'select', id: string, value: string): void
  (event: 'reset'): void
}>()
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

      <SettingSelect
        v-if="group.control === 'select'"
        :group="group"
        :value="values[group.id]"
        @select="(value) => emit('select', group.id, value)"
      />
      <SettingRadio
        v-else-if="group.control === 'radio'"
        :group="group"
        :value="values[group.id]"
        @select="(value) => emit('select', group.id, value)"
      />
      <SettingToggle
        v-else-if="group.control === 'toggle'"
        :group="group"
        :value="values[group.id]"
        @select="(value) => emit('select', group.id, value)"
      />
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
</style>
