// docs/.vitepress/configs/vite-plugins.mts
import Components from 'unplugin-vue-components/vite'
import { elementPlusDeepResolver } from './element-plus-resolver.mts'

// 导出一个插件数组
export const vitePlugins = [
	Components({
		// 告诉插件，哪些目录下的组件需要自动按需注册
		dirs: ['.vitepress/components/algorithm/sort', '.vitepress/components/oj'],
		// 允许在 Vue 文件和 Markdown 文件中生效
		include: [/\.vue$/, /\.vue\?vue/, /\.md$/],
		// 自动生成类型声明文件
		dts: '.vitepress/components.d.ts',
		// Element Plus 按需引入：模板里写 <el-tooltip>，插件自动补上组件与样式。
		// 用自己的深路径解析器，不用官方 ElementPlusResolver（原因见 element-plus-resolver.mts）。
		// ⚠️ 业务代码里也不要写 `import { ElXxx } from 'element-plus'` 根导入，同理会全量打包。
		resolvers: [elementPlusDeepResolver()],
	}),

	// 💡 以后再有其他的 Vite 插件，直接往这个数组里加就行了，主配置文件零污染！
]
