// .vitepress/theme/index.ts
// 🧪 Teek 试装分支：主题从 VitePress 默认主题换成 vitepress-theme-teek，
// 但保留本工程原有的 Layout 插槽注入与 enhanceApp 逻辑。
import Teek from 'vitepress-theme-teek'
import { onMounted, watch, nextTick, h } from 'vue'
import { useRoute } from 'vitepress'

// 1. 引入 Viewer.js 及其核心 CSS 样式
import Viewer from 'viewerjs'
import 'viewerjs/dist/viewer.css'

// 2. 引入抽离出来的数学公式交互逻辑
import { initMathCopy } from './math-interaction'
import { initCodeTools } from './code-interaction'

// 2.4 🧪 Teek 主题样式（必引，否则组件只有结构没有外观）。
// 必须放在项目自己的 style.css 之前，保证两者的覆盖顺序与主分支一致。
import 'vitepress-theme-teek/index.css'

// 2.45 Element Plus 暗色变量：站点用 html.dark 切深色，和 Element 的约定一致，
// 引了它之后 el-tooltip 的气泡在深色主题下才会跟着反转配色。
// 组件自身的 CSS 由 unplugin-vue-components 按需引入，这里只补这一份全局变量。
import 'element-plus/theme-chalk/dark/css-vars.css'

// 2.5 运行时锚点兜底层（Obsidian 风格链接的浏览器端自愈）
import { attachClickFallback, fixHashAnchors, patchRouter } from './anchor-compat'

// 3. 引入全局样式
import './style.css'

// 💡 新增：引入你刚写的马赛克组件 (使用你配置好的别名)
import Spoiler from '@components/common/content/Spoiler.vue'
import ArticleMetadata from '@components/common/content/ArticleMetadata.vue'
// 🌳 导读页子树速览表格（数据来自 theme/tree.data.ts）
import DirectoryTree from '@components/common/content/DirectoryTree.vue'
// ⚙️ 导航栏右侧的站点设置入口（主题色等，见 components/common/settings/）
import SettingsMenu from '@components/common/settings/SettingsMenu.vue'

export default {
	extends: Teek,

	// 使用 Layout 渲染函数，利用插槽把组件注入到页面中
	// 说明：Teek 的 Layout 会先渲染自己的内容，再把未消费的插槽转发给默认主题，
	// 所以下面这三个插槽名仍然沿用 VitePress 的约定。
	Layout: () => {
		return h(Teek.Layout, null, {
			'doc-before': () => h(ArticleMetadata),
			// 桌面端：导航栏右侧、GitHub 图标之后的设置入口
			'nav-bar-content-after': () => h(SettingsMenu),
			// 移动端：窄屏时导航栏这块会被汉堡菜单替代，把设置区铺进菜单里
			'nav-screen-content-after': () => h(SettingsMenu, { mode: 'inline' }),
		})
	},

	// 💡 新增：enhanceApp 专门用来扩展 Vue 应用级别的内容（如注册全局组件）
	// ⚠️ 换成 Teek 后必须手动调用 Teek 的 enhanceApp，否则它的全局组件与
	//    首页/归档页等功能组件不会注册（覆盖 enhanceApp 等于覆盖父主题实现）。
	async enhanceApp({ app, router, siteData }) {
		await Teek.enhanceApp({ app, siteData, router })
		// 2. 注册基础排版组件
		app.component('Spoiler', Spoiler)
		app.component('ArticleMetadata', ArticleMetadata)
		app.component('DirectoryTree', DirectoryTree)
		// 运行时锚点兜底：包裹路由钩子，SPA 切页后自动修正 Obsidian 风格锚点
		patchRouter(router)
	},

	setup() {
		const route = useRoute()
		let viewer: Viewer | null = null // 用于存储当前页面的看图实例

		const initViewer = () => {
			// 1. 如果之前有实例，先销毁，防止切换页面时内存泄漏或重复绑定
			if (viewer) {
				viewer.destroy()
			}

			// 2. 选中文章的正文区域
			const content = document.querySelector('.vp-doc')
			if (content) {
				// 3. 将该区域内的所有图片绑定为相册
				viewer = new Viewer(content as HTMLElement, {
					inline: false, // 弹窗模式
					button: true, // 显示右上角关闭按钮
					navbar: false, // 隐藏底部那一排缩略图（让界面更清爽）
					title: false, // 隐藏图片标题
					toolbar: true, // 显示底部工具栏（放大、缩小、旋转等）
					tooltip: false, // 缩放时不显示百分比提示
					movable: true, // 【核心】允许鼠标拖拽平移
					// 默认值是 0.1（即每次滚动缩放 10%）。
					// 你可以改成 0.3（30%）、0.5（50%），数值越大，轻轻一滚放得越大。
					zoomRatio: 0.3,
					zoomable: true, // 【核心】允许滚轮缩放
					rotatable: false, // 禁用旋转（看代码通常不需要旋转）
					scalable: false, // 禁用翻转
					transition: true, // 开启平滑过渡动画
					fullscreen: false, // 禁用按 F11 网页全屏的功能
					keyboard: true, // 允许使用键盘方向键切换上下张图片
					// 背景遮罩的透明度，你可以根据喜好调整（0-1 之间）
					backdrop: true,
				})
			}
		}

		// 页面首次加载时挂载
		onMounted(() => {
			initViewer()
			initMathCopy() // 注入数学公式复制监听
      initCodeTools()
			attachClickFallback() // 同页锚点点击兜底
			fixHashAnchors() // 首屏深链锚点自愈
		})

		// 监听路由变化，确保点击左侧菜单切换文章后，新页面的图片和公式也能重新绑定
		watch(
			() => route.path,
			() =>
				nextTick(() => {
					initViewer()
					initMathCopy() // 路由切换后重新注入复制监听
				}),
		)
	},
}
