<script setup lang="ts">
// 下拉框控件：选项少时是普通下拉，选项多时自动在列表顶部出现搜索框。
// 用自己写的下拉而不是原生 <select>，是为了在下拉项里渲染颜色圆点，
// 也让「搜不到结果」这种状态有地方显示。
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { SettingGroup } from './settings-config'

const props = defineProps<{
  group: SettingGroup
  value: string
}>()

const emit = defineEmits<{
  (event: 'select', value: string): void
}>()

const open = ref(false)
const query = ref('')
const rootEl = ref<HTMLElement | null>(null)
const searchEl = ref<HTMLInputElement | null>(null)

/** 当前选中项；数据异常时退回第一项，避免界面空着 */
const current = computed(
  () => props.group.options.find((option) => option.value === props.value) ?? props.group.options[0],
)

/** 选项超过 5 个才值得搜索，否则搜索框只是噪音 */
const showSearch = computed(
  () => props.group.searchable !== false && props.group.options.length > 5,
)

const filtered = computed(() => {
  const keyword = query.value.trim().toLowerCase()
  if (!keyword) return props.group.options
  return props.group.options.filter(
    (option) =>
      option.label.toLowerCase().includes(keyword) || option.value.toLowerCase().includes(keyword),
  )
})

function openList() {
  open.value = true
  query.value = ''
  // 有搜索框时打开即聚焦，没搜索框就直接用键盘上下选择
  if (showSearch.value) requestAnimationFrame(() => searchEl.value?.focus())
}

function closeList() {
  open.value = false
}

function toggleList() {
  if (open.value) closeList()
  else openList()
}

function choose(value: string) {
  emit('select', value)
  closeList()
}

/** 点面板外收起；面板内部（含下拉列表）不收起 */
function onDocumentPointerDown(event: PointerEvent) {
  if (!open.value) return
  const target = event.target as Node | null
  if (rootEl.value && target && !rootEl.value.contains(target)) closeList()
}

/** Esc 只收起下拉，不关闭整个设置面板 */
function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && open.value) {
    event.stopPropagation()
    closeList()
  }
}

// 监听放在 onMounted 里：SSR 阶段没有 document，写在 setup 顶层会直接报错
onMounted(() => {
  document.addEventListener('pointerdown', onDocumentPointerDown)
  document.addEventListener('keydown', onKeydown, true)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocumentPointerDown)
  document.removeEventListener('keydown', onKeydown, true)
})

// 选中值变化时（例如「恢复默认」）同步收起
watch(
  () => props.value,
  () => closeList(),
)
</script>

<template>
  <div ref="rootEl" class="setting-select">
    <button
      type="button"
      class="select-trigger"
      :class="{ open }"
      aria-haspopup="listbox"
      :aria-expanded="open"
      @click="toggleList"
    >
      <!-- 主题色这类选项带颜色圆点，其它项没有 preview 就不渲染 -->
      <span
        v-if="current.preview"
        class="select-dot"
        :style="{ backgroundColor: current.preview }"
      />
      <span class="select-value">{{ current.label }}</span>
      <svg class="select-chevron" viewBox="0 0 12 12" width="10" height="10" aria-hidden="true">
        <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5" />
      </svg>
    </button>

    <Transition name="select-pop">
      <div v-if="open" class="select-panel">
        <input
          v-if="showSearch"
          ref="searchEl"
          v-model="query"
          class="select-search"
          type="text"
          placeholder="搜索选项"
          aria-label="搜索选项"
        />

        <ul class="select-list" role="listbox" :aria-label="group.title">
          <li v-for="option in filtered" :key="option.value">
            <button
              type="button"
              class="select-option"
              :class="{ active: option.value === value }"
              role="option"
              :aria-selected="option.value === value"
              @click="choose(option.value)"
            >
              <span
                v-if="option.preview"
                class="select-dot"
                :style="{ backgroundColor: option.preview }"
              />
              <span class="select-option-label">{{ option.label }}</span>
              <svg
                v-if="option.value === value"
                class="select-check"
                viewBox="0 0 12 12"
                width="10"
                height="10"
                aria-hidden="true"
              >
                <path d="M2 6.4l2.6 2.6L10 3.4" fill="none" stroke="currentColor" stroke-width="1.6" />
              </svg>
            </button>
          </li>
          <li v-if="filtered.length === 0" class="select-empty">没有匹配的选项</li>
        </ul>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.setting-select {
	position: relative;
}

.select-trigger {
	display: flex;
	align-items: center;
	gap: 8px;
	width: 100%;
	padding: 7px 10px;
	border: 1px solid var(--vp-c-divider);
	border-radius: 8px;
	background-color: var(--vp-c-bg);
	font-size: 13px;
	color: var(--vp-c-text-1);
	transition:
		border-color 0.2s,
		background-color 0.2s;
}

.select-trigger:hover,
.select-trigger.open {
	border-color: var(--vp-c-brand-1);
}

.select-trigger.open {
	background-color: var(--vp-c-brand-soft);
}

.select-value {
	flex: 1;
	text-align: left;
}

.select-chevron {
	flex-shrink: 0;
	color: var(--vp-c-text-3);
	transition: transform 0.2s;
}

.select-trigger.open .select-chevron {
	transform: rotate(180deg);
}

.select-dot {
	width: 12px;
	height: 12px;
	border-radius: 50%;
	flex-shrink: 0;
	box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.12);
}

.select-panel {
	position: absolute;
	top: calc(100% + 4px);
	left: 0;
	right: 0;
	z-index: 10;
	border: 1px solid var(--vp-c-divider);
	border-radius: 10px;
	background-color: var(--vp-c-bg-elv);
	box-shadow: var(--vp-shadow-3);
	overflow: hidden;
}

.select-search {
	width: 100%;
	padding: 8px 10px;
	border: none;
	border-bottom: 1px solid var(--vp-c-divider);
	background-color: transparent;
	font-size: 12px;
	color: var(--vp-c-text-1);
	outline: none;
}

.select-list {
	max-height: 208px;
	overflow-y: auto;
	padding: 4px;
}

.select-option {
	display: flex;
	align-items: center;
	gap: 8px;
	width: 100%;
	padding: 7px 8px;
	border-radius: 6px;
	font-size: 13px;
	color: var(--vp-c-text-2);
	text-align: left;
	transition:
		background-color 0.15s,
		color 0.15s;
}

.select-option:hover {
	background-color: var(--vp-c-default-soft);
	color: var(--vp-c-text-1);
}

.select-option.active {
	color: var(--vp-c-brand-1);
}

.select-option-label {
	flex: 1;
}

.select-check {
	flex-shrink: 0;
}

.select-empty {
	padding: 10px 8px;
	font-size: 12px;
	color: var(--vp-c-text-3);
	text-align: center;
}

.select-pop-enter-active,
.select-pop-leave-active {
	transition:
		opacity 0.14s ease,
		transform 0.14s ease;
}

.select-pop-enter-from,
.select-pop-leave-to {
	opacity: 0;
	transform: translateY(-3px);
}
</style>
