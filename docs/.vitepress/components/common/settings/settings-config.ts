// .vitepress/components/common/settings/settings-config.ts
// 站点「设置」面板的唯一数据源。
// 新增一项配置 = 在 SETTINGS 里加一个分组 + 在 SettingsPanel.vue 里补对应渲染分支
// + 在 applySetting 里补一条应用逻辑（如果它需要作用到 DOM）。
// 主题色的具体色值不写在这里，只写 data-theme-color 属性，
// 真正的色值在 theme/style.css 里按亮/暗两套声明，方便新增和回滚。

export interface SettingOption {
  /** 存进 localStorage、同时作为 data-* 属性值 */
  value: string
  /** 面板里展示的名字 */
  label: string
  /** 面板上的小圆点预览色，与实际生效色值保持一致即可 */
  preview: string
}

export interface SettingGroup {
  /** 同时作为 localStorage 里的字段名 */
  id: string
  title: string
  /** 一句话说明这项设置影响什么，避免用户误以为是换肤 */
  description?: string
  /** 目前只有色板；后续可扩展成 select / toggle / range */
  type: 'palette'
  options: SettingOption[]
}

export const SETTINGS: SettingGroup[] = [
  {
    id: 'themeColor',
    title: '主题色',
    description: '影响链接、按钮、侧栏高亮与正文加粗',
    type: 'palette',
    options: [
      { value: 'default', label: '靛蓝', preview: '#3451b2' },
      { value: 'cyan', label: '青蓝', preview: '#0e7490' },
      { value: 'emerald', label: '松绿', preview: '#047857' },
      { value: 'orange', label: '暖橙', preview: '#c2410c' },
      { value: 'fuchsia', label: '玫紫', preview: '#a21caf' },
    ],
  },
]

/** localStorage 的键：带版本号，日后结构变化时可以整体作废旧配置 */
export const STORAGE_KEY = 'my-notes:settings:v1'

/** 每组的第一个选项就是默认值 */
export const DEFAULT_SETTINGS: Record<string, string> = Object.fromEntries(
  SETTINGS.map((group) => [group.id, group.options[0].value]),
)

/** 读取已保存的设置；SSR 阶段没有 localStorage，直接返回空对象 */
export function loadSettings(): Record<string, string> {
  if (typeof window === 'undefined') return {}
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Record<string, string>) : {}
  } catch {
    return {}
  }
}

/** 保存设置；隐私模式下 localStorage 可能不可写，失败时静默忽略 */
export function saveSettings(values: Record<string, string>): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(values))
  } catch {
    // 忽略：本次会话内的选择仍然生效，只是刷新后回到默认值
  }
}

/** 把某一项设置作用到 DOM 上；新增配置项时在这里加对应分支 */
export function applySetting(id: string, value: string): void {
  if (typeof document === 'undefined') return
  if (id === 'themeColor') {
    // default 表示「不覆盖」，交回 VitePress 自带的靛蓝
    if (value === 'default') delete document.documentElement.dataset.themeColor
    else document.documentElement.dataset.themeColor = value
  }
}

/** 一次性应用全部设置：用于首屏挂载和「恢复默认」 */
export function applyAllSettings(values: Record<string, string>): void {
  for (const [id, value] of Object.entries(values)) applySetting(id, value)
}
