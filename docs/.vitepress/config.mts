// .vitepress/config.mts
import { defineConfig } from 'vitepress'
import { defineTeekConfig } from 'vitepress-theme-teek/config'
import { fileURLToPath } from 'node:url'

// 💡 导入各种抽离出来的配置和逻辑
import { vitePlugins } from './configs/vite-plugins.mts'
import { themeConfig } from './configs/theme-config.mts'
import { transformPageData } from './configs/page-transform.mts'

// 导入自己写的 Markdown 插件
import { autoLinkKeywordsPlugin } from './plugins/glossary/markdown-glossary.mts'
import { autoDownloadPlugin } from './plugins/markdown-download.mts'
import { mathToolPlugin } from './plugins/markdown-math-tool.mts'
// 💡 从统一的插件文件中引入语法糖合集
import { syntaxSugarPlugin } from './plugins/markdown-syntax-sugar.mts'
import { imageCaptionPlugin } from './plugins/markdown-image-caption.mts'
import { codeToolPlugin } from './plugins/markdown-code-tool.mts'
import { obsidianAnchorCompat } from './configs/obsidian-anchor-compat.mts'
import { mysqlLanguage } from './languages/mysql.mts'

// 🧪 Teek 试装配置。
// 只取它带来的「主题外观」，把与现有工程重叠的插件全部关掉：
//   - sidebar      → 继续用项目自己的 vitepress-sidebar（theme-config.mts）
//   - permalink    → 现有路径规则不变，附件死链豁免也不受影响
//   - mdH1         → 由 obsidianAnchorCompat 生成 #dir-title 锚点，避免双写 H1
//   - docAnalysis  → 字数/阅读时长用自己的 word-count.mjs 口径
// 另外关掉与自研功能重复的 UI：
//   - themeEnhance → 自研设置面板（导航栏齿轮）
//   - codeBlock    → 自研 codeToolPlugin（复制/折叠按钮）
//   - articleAnalyze.showInfo / imageViewer → 自研 ArticleMetadata + Viewer.js
//   - articleUpdate → VitePress 自带 lastUpdated 已经有了
const teek = defineTeekConfig({
	teekHome: false,
	vpHome: true,
	vitePlugins: {
		sidebar: false,
		permalink: false,
		mdH1: false,
		docAnalysis: false,
	},
	themeEnhance: { enabled: false },
	codeBlock: { enabled: false },
	articleAnalyze: {
		showInfo: false,
		imageViewer: { enabled: false },
	},
	articleUpdate: { enabled: false },
	// 站点没有评论系统，Teek 却会无条件渲染「前往评论」按钮（commentConfig.enabled 恒为 true），
	// 点下去没有目标，直接关掉；回到顶部按钮不受影响。
	toComment: { enabled: false },
})

export default defineConfig({
	lang: 'zh-CN',
	title: '我的学习笔记',
	description: '记录驾考与编程知识',
	head: [
		['link', { rel: 'icon', href: '/logo.png' }],
		// 首屏渲染前应用已保存的站点设置（主题色 / 阅读宽度 / 字号 / 动效），
		// 避免刷新时先按默认样式渲染一下再跳到用户的选择。
		// 存储键与字段名必须和 components/common/settings/settings-config.ts 保持一致；
		// 这里额外带一份选项白名单，手改 localStorage 或旧版本残留（含早期 bug 存进去的对象）
		// 不会被写成 data-* 属性。
		[
			'script',
			{},
			`try{var s=JSON.parse(localStorage.getItem("my-notes:settings:v1")||"{}")||{},d=document.documentElement,
ok={themeColor:["default","cyan","emerald","orange","fuchsia"],docWidth:["standard","wide","full"],fontSize:["sm","md","lg"],motion:["on","off"]},
def={themeColor:"default",docWidth:"standard",fontSize:"md",motion:"on"};
for(var k in ok){var v=s[k];if(typeof v==="string"&&ok[k].indexOf(v)>-1&&v!==def[k])d.dataset[k]=v}}catch(e){}`,
		],
	],
	cleanUrls: true,
	lastUpdated: true,

	// docs/test 是本地临时草稿目录（已在 .gitignore 中，不会上线），
	// 这里一并排除，避免它进入构建产物和本地搜索索引。
	srcExclude: ['test/**'],

	// 附件下载链接（/attachments/... 指向 docs/public）不是页面：
	// VitePress 的死链检查只认 pages 与 `${path}.html`，而 .sql 这类后缀
	// 又不在它的 KNOWN_EXTENSIONS 资源白名单里（xlsx/zip/pdf 在，所以旧链接没事），
	// 于是会被误判为死链。这里只豁免附件目录，其余死链照旧严格检查。
	ignoreDeadLinks: [/^\/attachments\//],

	vite: {
		// 注意：Teek 的插件与项目自己的插件是「并集」，两边都要保留
		plugins: [...vitePlugins, ...(teek.vite?.plugins ?? [])],
		// Teek 在 SSR 阶段会 import VitePress 的 CSS，必须让它走 Vite 处理，
		// 否则渲染页面时会报 Unknown file extension ".css"（来自 defineTeekConfig 的默认值）。
		// Element Plus 同理：按需引入注入的是 `element-plus/es/components/*/style/css`，
		// 里面直接 import .css，外部化给 Node 会直接崩。
		ssr: { noExternal: ['vitepress-theme-teek', 'element-plus'] },
		resolve: {
			alias: {
				// 核心魔法：以后代码里遇到 '@components'，就等同于指向当前目录下的 components 文件夹
				'@components': fileURLToPath(new URL('./components', import.meta.url)),
			},
		},
	},

	// 💡 VitePress 提供的页面数据转换钩子，在编译每一个 Markdown 文件时都会触发
	transformPageData,

	// 核心 Markdown 渲染配置
	markdown: {
		// 额外加载的 TextMate 语法：```mysql 用真·MySQL 语法（内置只有 sql，见 languages/README.md）
		languages: [mysqlLanguage],
		config: (md) => {
			md.use(autoLinkKeywordsPlugin)
			md.use(autoDownloadPlugin)
			md.use(mathToolPlugin)
			md.use(syntaxSugarPlugin)
			md.use(imageCaptionPlugin)
			md.use(codeToolPlugin)
			// 兼容层放最后：需要等其余核心规则把标题 token 全部就绪
			md.use(obsidianAnchorCompat)
			// Teek 的 Markdown 扩展（:::demo / :::note / 任务列表等）是纯 opt-in 语法，
			// 不写就不会影响现有笔记的渲染
			teek.markdown?.config?.(md)
		},
		math: true,
	},

	// 直接挂载外部引入的主题配置
	// Teek 的配置项（teekHome / banner / footerInfo 等）与项目自己的配置键不重叠，
	// 这里把项目配置放在后面，确保 nav / sidebar / search / footer 仍以项目为准。
	themeConfig: { ...(teek.themeConfig ?? {}), ...themeConfig },
})
