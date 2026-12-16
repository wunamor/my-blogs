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
    effect="light"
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
	position: relative;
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

/* 触屏热区：视觉仍是 15px 圆点，可点范围扩到 24×24（WCAG 2.2 的最小目标尺寸）。
   伪元素挂在按钮上，点/悬停扩出来的区域依旧命中按钮本身；
   取 24px 而不是更大，是因为标题行只有 6px 间距，再大会压到标题文字上。 */
.setting-hint::after {
	content: '';
	position: absolute;
	inset: -4.5px;
	border-radius: 50%;
}

.setting-hint:hover,
.setting-hint:focus-visible {
	border-color: var(--vp-c-brand-1);
	color: var(--vp-c-brand-1);
}
</style>

<style>
/* 气泡被 teleport 到 body 下，scoped 样式够不到，只能写成全局。

   effect="light" 只给 1px 边框、没有阴影，浅色主题下白底白气泡会糊在页面上；
   而 Element 默认的 dark 气泡用的是「正文主色」做底，深色主题下正文是浅色，
   气泡就会变成一块接近纯白的卡片，跟站点风格不搭。
   所以底色/边框/阴影统一跟站点浮层变量走，和设置面板本身（--vp-c-bg-elv）一致。 */
.setting-hint-popper.el-popper.is-light {
	max-width: 220px;
	border: 1px solid var(--vp-c-divider);
	border-radius: 8px;
	background-color: var(--vp-c-bg-elv);
	box-shadow: var(--vp-shadow-3);
	color: var(--vp-c-text-1);
	font-size: 13px;
	line-height: 1.6;
}

/* 箭头必须跟着改，否则会露出 Element 默认的深色/白色三角 */
.setting-hint-popper.el-popper.is-light > .el-popper__arrow::before {
	border: 1px solid var(--vp-c-divider);
	background-color: var(--vp-c-bg-elv);
}
</style>
