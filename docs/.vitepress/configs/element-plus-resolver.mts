// .vitepress/configs/element-plus-resolver.mts
// Element Plus 的按需引入解析器，替代官方的 ElementPlusResolver。
//
// 为什么不用官方 resolver：
// 它把组件从 'element-plus/es' 这个桶文件导入，而桶文件末尾有一句
//   const installer = makeInstaller([...全部组件])
// 这种顶层函数调用摇树摇不掉，rollup 只能把整个库都留下。
// 实测（element-plus 2.14.9 + 本项目配置）：
//   官方 resolver  → theme chunk 从 186.9KB 涨到 484.2KB gzip（+297KB）
//   深路径导入     → 只涨约 25KB gzip（单组件 min 66KB / gzip 24.5KB）
//
// 维护提示：
// - 组件目录默认就是组件名的 kebab-case（ElTooltip → components/tooltip）
// - 少数子组件没有独立目录，挂在父组件下（ElOption 在 select 里），见 SUB_COMPONENT_DIR
// - 这张表按 element-plus 2.14.9 的 es/components 导出关系生成；
//   升级大版本后若构建报 "Failed to resolve import"，照报错补表即可
import type { ComponentResolver } from 'unplugin-vue-components'

/** 子组件所在目录：key 是组件名的 kebab-case，value 是实际目录名 */
const SUB_COMPONENT_DIR: Record<string, string> = {
  'anchor-link': 'anchor',
  aside: 'container',
  'auto-resizer': 'table-v2',
  'avatar-group': 'avatar',
  'breadcrumb-item': 'breadcrumb',
  'button-group': 'button',
  'carousel-item': 'carousel',
  'checkbox-button': 'checkbox',
  'checkbox-group': 'checkbox',
  'collapse-item': 'collapse',
  'descriptions-item': 'descriptions',
  'dropdown-item': 'dropdown',
  'dropdown-menu': 'dropdown',
  footer: 'container',
  'form-item': 'form',
  header: 'container',
  'loading-directive': 'loading',
  'loading-service': 'loading',
  main: 'container',
  'menu-item': 'menu',
  'menu-item-group': 'menu',
  'only-child': 'slot',
  option: 'select',
  'option-group': 'select',
  'popover-directive': 'popover',
  'popper-arrow': 'popper',
  'popper-content': 'popper',
  'popper-trigger': 'popper',
  'radio-button': 'radio',
  'radio-group': 'radio',
  'roving-focus-item': 'roving-focus-group',
  'skeleton-item': 'skeleton',
  'splitter-panel': 'splitter',
  step: 'steps',
  'sub-menu': 'menu',
  'tab-pane': 'tabs',
  'table-column': 'table',
  'timeline-item': 'timeline',
  'tour-step': 'tour',
}

/** ElRadioButton → radio-button（去掉 El 前缀后按大写字母断词） */
function toKebab(name: string): string {
  return name
    .slice(2)
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase()
}

/**
 * 生成深路径导入的解析器。
 * 返回的 sideEffects 是组件的样式入口，模板命中组件时 unplugin 会一并引入。
 */
export function elementPlusDeepResolver(): ComponentResolver {
  return {
    type: 'component',
    resolve: (name: string) => {
      // 只管 Element Plus 的组件名，其它交给别的解析器/本地组件
      if (!/^El[A-Z]/.test(name)) return

      // 图标是独立包：ElIconEdit 这类名字去掉 ElIcon 前缀后去 icons-vue 找
      if (/^ElIcon.+/.test(name)) {
        return { name: name.replace(/^ElIcon/, ''), from: '@element-plus/icons-vue' }
      }

      const dir = SUB_COMPONENT_DIR[toKebab(name)] ?? toKebab(name)
      return {
        name,
        from: `element-plus/es/components/${dir}/index.mjs`,
        sideEffects: `element-plus/es/components/${dir}/style/css.mjs`,
      }
    },
  }
}
