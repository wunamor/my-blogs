<script setup lang="ts">
// 设置项标题后面的「?」提示图标。
// 说明文字仍然只存在 settings-config.ts 的 description 字段里，
// 这里只负责把它塞进 el-tooltip：鼠标悬停、键盘 Tab 聚焦、触屏点按都能看到，
// 这样面板里就不用再为每组配置留一行小字。
defineProps<{
  /** 要展示的说明文字；为空时不渲染问号，避免出现点了没反应的图标 */
  text?: string
}>()
</script>

<template>
  <!-- el-tooltip 由 unplugin-vue-components + ElementPlusResolver 按需引入，
       见 .vitepress/configs/vite-plugins.mts，不要改成从 'element-plus' 根导入 -->
  <el-tooltip
    v-if="text"
    :content="text"
    placement="left"
    :trigger="['hover', 'focus']"
    :show-after="80"
    :offset="8"
    popper-class="setting-hint-popper"
  >
    <button type="button" class="setting-hint" :aria-label="`说明：${text}`">?</button>
  </el-tooltip>
</template>

<style scoped>
.setting-hint {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	width: 15px;
	height: 15px;
	border: 1px solid var(--vp-c-divider);
	border-radius: 50%;
	color: var(--vp-c-text-3);
	font-size: 11px;
	line-height: 1;
	cursor: help;
	transition:
		color 0.2s,
		border-color 0.2s;
}

.setting-hint:hover,
.setting-hint:focus-visible {
	border-color: var(--vp-c-brand-1);
	color: var(--vp-c-brand-1);
}
</style>

<style>
/* 气泡被 teleport 到 body 下，scoped 样式够不到，只能写成全局 */
.setting-hint-popper {
	max-width: 220px;
	line-height: 1.6;
}
</style>
