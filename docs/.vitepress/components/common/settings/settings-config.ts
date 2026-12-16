// .vitepress/components/common/settings/settings-config.ts
// 站点「设置」面板的唯一数据源。
// 新增一项配置 = 在 SETTINGS 里加一个分组 + 在 SettingsPanel.vue 里补一种控件渲染
// （如果用了新的 control 类型）。
// 具体色值/宽度不写在这里，只写 data-* 属性值，
// 真正的规则在 theme/style.css 里按亮/暗两套声明，方便新增和回滚。

/** 面板里可用的控件类型：
 *  - select：下拉框（选项多时自动出现搜索框）
 *  - radio ：互斥单选，视觉上是分段按钮（选项 ≤ 4 时最舒服）
 *  - toggle：二选一开关（选项固定为「开 / 关」两项）
 */
export type SettingControl = 'select' | 'radio' | 'toggle'

export interface SettingOption {
  /** 存进 localStorage、同时作为 data-* 属性值 */
  value: string
  /** 面板里展示的名字 */
  label: string
  /** 可选：选项前面的小圆点预览色，只有主题色这类需要 */
  preview?: string
}

export interface SettingGroup {
  /** 同时作为 localStorage 里的字段名和 html 上的 data-* 属性名 */
  id: string
  title: string
  /** 一句话说明这项设置影响什么，避免用户误以为是换肤 */
  description?: string
  control: SettingControl
  /**
   * 默认档位。必须显式写出来，不能默认取 options[0]：
   * 「默认值不写 data-* 属性」这条约定要求默认档位等于站点本身的样式，
   * 而它未必排在选项第一位（例如字号默认是「标准」而不是「小」）。
   */
  default: string
  /** 下拉框是否允许搜索（默认允许）；选项 ≤ 5 时即使允许也不会显示搜索框 */
  searchable?: boolean
  options: SettingOption[]
}

export const SETTINGS: SettingGroup[] = [
  {
    id: 'themeColor',
    title: '主题色',
    description: '影响链接、按钮、侧栏高亮与正文加粗',
    control: 'select',
    default: 'default',
    options: [
      { value: 'default', label: '靛蓝', preview: '#3451b2' },
      { value: 'cyan', label: '青蓝', preview: '#0e7490' },
      { value: 'emerald', label: '松绿', preview: '#047857' },
      { value: 'orange', label: '暖橙', preview: '#c2410c' },
      { value: 'fuchsia', label: '玫紫', preview: '#a21caf' },
    ],
  },
  {
    id: 'docWidth',
    title: '阅读宽度',
    description: '只改正文列宽，导航与侧栏不动',
    control: 'radio',
    // 标准 = VitePress 原生 688px，不写属性即走原生样式
    default: 'standard',
    options: [
      { value: 'standard', label: '标准' },
      { value: 'wide', label: '宽' },
      { value: 'full', label: '全宽' },
    ],
  },
  {
    id: 'fontSize',
    title: '正文字号',
    description: '只影响正文文字，标题与导航不变',
    control: 'radio',
    // 标准 = 站点原生 16px
    default: 'md',
    options: [
      { value: 'sm', label: '小' },
      { value: 'md', label: '标准' },
      { value: 'lg', label: '大' },
    ],
  },
  {
    id: 'motion',
    title: '过渡动画',
    description: '关闭后，主题切换扩散、菜单与浮层弹入、悬停反馈都不再播放动画',
    control: 'toggle',
    default: 'on',
    options: [
      { value: 'on', label: '开' },
      { value: 'off', label: '关' },
    ],
  },
]

/** localStorage 的键：带版本号，日后结构变化时可以整体作废旧配置 */
export const STORAGE_KEY = 'my-notes:settings:v1'

/** 每组的默认值，供「恢复默认」、落盘和 CSS 兜底判断共用 */
export const DEFAULT_SETTINGS: Record<string, string> = Object.fromEntries(
  SETTINGS.map((group) => [group.id, group.default]),
)

/** 配置项 id 集合：同时用作 data-* 属性名，所以要求 id 就是 dataset 的驼峰键 */
const SETTING_IDS = new Set(SETTINGS.map((group) => group.id))

/**
 * 判断某个值是否属于该配置项的合法选项。
 * 用途：挡住手改 localStorage、旧版本残留（如已删除的 wider）、
 * 以及早期 bug 写进去的对象值（"[object Object]"）。
 */
export function isAllowedValue(id: string, value: unknown): value is string {
  if (typeof value !== 'string') return false
  const group = SETTINGS.find((item) => item.id === id)
  return !!group && group.options.some((option) => option.value === value)
}

/**
 * 读取已保存的设置并做白名单过滤；非法字段直接丢弃，由调用方回落默认值。
 * SSR 阶段没有 localStorage，直接返回空对象。
 */
export function loadSettings(): Record<string, string> {
  if (typeof window === 'undefined') return {}
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return {}

    const safe: Record<string, string> = {}
    for (const [id, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (SETTING_IDS.has(id) && isAllowedValue(id, value)) safe[id] = value
    }
    return safe
  } catch {
    // 坏 JSON、隐私模式读失败等：当作没有保存过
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

/**
 * 把某一项设置作用到 DOM 上。
 * 约定：值是默认值时不写属性，直接交回站点本身的默认样式，
 * 这样以后调整默认值只需要改 CSS，不用迁移用户数据。
 * 非默认值统一写到 html 的 data-<id> 上，由 style.css 消费。
 */
export function applySetting(id: string, value: string): void {
  if (typeof document === 'undefined') return
  // 未知 id 或非法值（脏数据）一律忽略，避免把 "[object Object]" 写进属性
  if (!SETTING_IDS.has(id) || !isAllowedValue(id, value)) return

  const root = document.documentElement
  if (value === DEFAULT_SETTINGS[id]) delete root.dataset[id]
  else root.dataset[id] = value
}

/** 一次性应用全部设置：用于首屏挂载和「恢复默认」 */
export function applyAllSettings(values: Record<string, string>): void {
  for (const [id, value] of Object.entries(values)) applySetting(id, value)
}
