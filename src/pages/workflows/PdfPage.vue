<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist'

const props = defineProps<{ pdf: PDFDocumentProxy; page: number; zh: boolean }>()
const emit = defineEmits<{ change: [page: number] }>()
const stage = ref<HTMLElement>()
const paper = ref<HTMLElement>()
const mini = ref<HTMLCanvasElement>()
const region = ref({})
const defaultZoom = () => (props.page === 1 ? 1 : 0.5)
const zoom = ref(defaultZoom())
// Focus the first open branch only when the viewer explicitly selects the example.
function positionMap() {
  const el = stage.value
  if (!el || !width) return
  const compact = el.clientWidth < 700
  zoom.value = compact ? Math.min(5, width / (el.clientWidth - 32)) : 2
  size()
  el.scrollTo(width * scale * (compact ? 0.45 : 0.374), 0)
}
function syncRegion() {
  const el = stage.value,
    sheet = paper.value
  if (!el || !sheet || !width || props.page !== 1) return
  const a = el.getBoundingClientRect(),
    b = sheet.getBoundingClientRect()
  const left = Math.max(a.left - b.left, 0),
    top = Math.max(a.top - b.top, 0)
  region.value = {
    left: `${(left * 100) / b.width}%`,
    top: `${(top * 100) / b.height}%`,
    width: `${((Math.min(a.right, b.right) - b.left - left) * 100) / b.width}%`,
    height: `${((Math.min(a.bottom, b.bottom) - b.top - top) * 100) / b.height}%`,
  }
}
function jump(e: PointerEvent) {
  const el = stage.value,
    map = mini.value
  if (!el || !map) return
  const r = map.getBoundingClientRect()
  el.scrollTo(
    16 + ((e.clientX - r.left) / r.width) * width * scale - el.clientWidth / 2,
    20 + ((e.clientY - r.top) / r.height) * height * scale - el.clientHeight / 2,
  )
}
const error = ref(false)
const loading = ref(true)
let width = 0,
  height = 0,
  scale = 1,
  revision = 0
let task: RenderTask | undefined
let timer: ReturnType<typeof setTimeout>
const pointers = new Map<number, { x: number; y: number }>()

// Size immediately for responsive gestures; render only the current page, with a pixel budget.
function size() {
  if (!stage.value || !paper.value || !width) return
  scale = Math.min((stage.value.clientWidth - 32) / width, 1.18) * zoom.value
  paper.value.style.width = `${width * scale}px`
  paper.value.style.height = `${height * scale}px`
}
function schedule(delay = 100) {
  const id = ++revision
  clearTimeout(timer)
  task?.cancel()
  timer = setTimeout(async () => {
    try {
      const page = await props.pdf.getPage(props.page)
      if (revision !== id) return
      const bounds = page.getViewport({ scale: 1 })
      width = bounds.width
      height = bounds.height
      size()
      syncRegion()
      const ratio = Math.min(scale * Math.max(devicePixelRatio, 1.5), Math.sqrt(13500000 / (width * height)))
      const viewport = page.getViewport({ scale: ratio })
      const canvas = document.createElement('canvas')
      canvas.width = Math.ceil(viewport.width)
      canvas.height = Math.ceil(viewport.height)
      canvas.style.cssText = 'width:100%;height:100%;display:block;pointer-events:none'
      task = page.render({ canvas, viewport })
      await task.promise
      if (revision === id) {
        paper.value?.replaceChildren(canvas)
        if (mini.value)
          mini.value.getContext('2d')?.drawImage(canvas, 0, 0, mini.value.width, mini.value.height)
      }
    } catch {
      if (revision === id) error.value = true
    } finally {
      if (revision === id) loading.value = false
    }
  }, delay)
}
function resetPage(preserve = false) {
  pointers.clear()
  if (!preserve) zoom.value = defaultZoom()
  mini.value?.getContext('2d')?.clearRect(0, 0, mini.value.width, mini.value.height)
  error.value = false
  loading.value = true
  paper.value?.replaceChildren()
  if (!preserve) stage.value?.scrollTo(0, 0)
  schedule(0)
}
function magnify(value: number, x?: number, y?: number) {
  const el = stage.value,
    sheet = paper.value
  if (!el || !sheet || !width) return
  const area = el.getBoundingClientRect()
  const px = x ?? area.left + area.width / 2,
    py = y ?? area.top + area.height / 2
  const before = sheet.getBoundingClientRect()
  const old = zoom.value
  zoom.value = Math.min(8, Math.max(0.18, value))
  size()
  const after = sheet.getBoundingClientRect()
  el.scrollBy(
    after.left + ((px - before.left) * zoom.value) / old - px,
    after.top + ((py - before.top) * zoom.value) / old - py,
  )
  schedule()
}
function wheel(e: WheelEvent) {
  if (!e.ctrlKey && !e.metaKey) return
  e.preventDefault()
  magnify(zoom.value * Math.exp(-e.deltaY * 0.003), e.clientX, e.clientY)
}
function start(e: PointerEvent) {
  if (e.button !== 0 || pointers.size >= 2) return
  stage.value?.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
}
function move(e: PointerEvent) {
  const a = pointers.get(e.pointerId)
  if (!a) return
  const b = [...pointers.values()].find((p) => p !== a)
  if (b) {
    const ratio = Math.hypot(e.clientX - b.x, e.clientY - b.y) / Math.max(1, Math.hypot(a.x - b.x, a.y - b.y))
    magnify(zoom.value * ratio, (e.clientX + b.x) / 2, (e.clientY + b.y) / 2)
  } else stage.value?.scrollBy(a.x - e.clientX, a.y - e.clientY)
  a.x = e.clientX
  a.y = e.clientY
}
const observer = new ResizeObserver(() => {
  size()
  schedule()
})
onMounted(() => {
  observer.observe(stage.value!)
  resetPage()
})
watch(
  () => props.page,
  () => resetPage(),
)
watch(
  () => props.pdf,
  () => resetPage(true),
)
onBeforeUnmount(() => {
  revision++
  observer.disconnect()
  task?.cancel()
  clearTimeout(timer)
})
function overview() {
  if (!stage.value || !width) return
  if (zoom.value < 0.95) positionMap()
  else {
    zoom.value = Math.min(
      0.94,
      ((stage.value.clientHeight - 110) * width) / (height * (stage.value.clientWidth - 32)),
    )
    size()
    stage.value.scrollTo(0, 0)
  }
  schedule(0)
}
function fit() {
  zoom.value = 1
  size()
  schedule(0)
  void nextTick(() => stage.value?.scrollTo(0, 0))
}
</script>

<template>
  <section class="surface">
    <div
      class="viewport"
      ref="stage"
      tabindex="0"
      :aria-label="zh ? '工作流 PDF，可拖动浏览' : 'Workflow PDF, drag to pan'"
      @scroll="syncRegion"
      @pointerdown="start"
      @pointermove="move"
      @lostpointercapture="pointers.delete($event.pointerId)"
      @wheel="wheel"
      @dblclick="magnify(zoom > 1 ? 1 : 1.75, $event.clientX, $event.clientY)"
    >
      <div ref="paper" class="paper" />
    </div>
    <div v-if="loading || error" class="notice" role="status">
      <button v-if="error" @click="resetPage()">
        {{ zh ? '页面渲染失败，点击重试' : 'Rendering failed. Retry' }}
      </button>
      <span v-else>{{ zh ? '正在加载图谱…' : 'Loading…' }}</span>
    </div>
    <div
      v-if="page === 1"
      class="mini"
      :title="zh ? '点击定位到导图任意位置' : 'Click to navigate the map'"
      @pointerdown="jump"
    >
      <canvas ref="mini" width="200" height="456" />
      <div :style="region" />
    </div>
    <div class="tools">
      <button
        :disabled="page === 1"
        :aria-label="zh ? '上一页' : 'Previous page'"
        @click="emit('change', page - 1)"
      >
        ‹
      </button>
      <span>{{ page }} / {{ pdf.numPages }}</span>
      <button
        :disabled="page === pdf.numPages"
        :aria-label="zh ? '下一页' : 'Next page'"
        @click="emit('change', page + 1)"
      >
        ›
      </button>
      <i />
      <button :aria-label="zh ? '缩小' : 'Zoom out'" @click="magnify(zoom / 1.25)">−</button>
      <button class="percent" :title="zh ? '恢复适宽' : 'Fit width'" @click="fit">
        {{ Math.round(zoom * 100) }}%
      </button>
      <button :aria-label="zh ? '放大' : 'Zoom in'" @click="magnify(zoom * 1.25)">+</button>
      <i />
      <button :aria-label="zh ? '适合宽度' : 'Fit width'" @click="fit">
        <svg viewBox="0 0 24 24"><path d="M3 5v14M21 5v14M6 12h12M9 9l-3 3 3 3m6-6 3 3-3 3" /></svg>
      </button>
      <button v-if="page === 1" class="overview" @click="overview">
        {{ zoom < 0.95 ? (zh ? '示例' : 'Focus') : zh ? '全图' : 'Map' }}
      </button>
    </div>
  </section>
</template>
<style scoped>
.surface {
  min-width: 0;
  min-height: 0;
  position: relative;
  flex: 1;
  background: #e8eef2 radial-gradient(#cdd7df 0.85px, transparent 1px) 0 0 / 18px 18px;
}
.viewport {
  position: absolute;
  inset: 0;
  overflow: auto;
  overscroll-behavior: contain;
  padding: 20px 16px 90px;
  cursor: grab;
  touch-action: none;
  user-select: none;
  scrollbar-width: thin;
  scrollbar-color: #aebdc8 transparent;
}
.viewport:active {
  cursor: grabbing;
}
.viewport:focus-visible {
  outline: 2px solid #087969;
  outline-offset: -3px;
}
.paper {
  margin: auto;
  background: white;
  box-shadow: 0 3px 14px #27405417;
  border-radius: 5px;
  overflow: hidden;
}
.notice,
.tools {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  background: white;
  color: #263f51;
  box-shadow: 0 4px 20px #152b4020;
  border: 1px solid #dbe4e9;
  border-radius: 14px;
  white-space: nowrap;
  font-size: 14px;
}
.notice {
  top: 35%;
  padding: 15px;
}
.tools {
  bottom: max(18px, env(safe-area-inset-bottom));
  display: flex;
  align-items: center;
  padding: 5px;
  gap: 2px;
  font-variant-numeric: tabular-nums;
  font-size: 13px;
}
button {
  background: none;
  border: none;
  color: inherit;
  cursor: pointer;
}
.tools button {
  height: 34px;
  min-width: 33px;
  border-radius: 8px;
  font-size: 22px;
  display: grid;
  place-items: center;
}
.tools .percent {
  font-size: 13px;
  font-weight: 600;
  min-width: 48px;
}
.tools span {
  margin: 0 4px;
}
.tools i {
  width: 1px;
  height: 18px;
  background: #dce4ea;
  margin: 0 4px;
}
.tools button:hover {
  background: #ebf6f3;
}
.tools button:disabled {
  color: #b6c1c9;
  cursor: default;
}
svg {
  width: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.7;
  stroke-linecap: round;
}

.mini {
  position: absolute;
  bottom: 22px;
  right: 24px;
  width: 98px;
  border: 1px solid #c8d5dc;
  border-radius: 6px;
  background: white;
  box-shadow: 0 3px 16px #18314a20;
  overflow: hidden;
  cursor: crosshair;
}
.mini canvas {
  display: block;
  width: 100%;
  height: auto;
}
.mini div {
  position: absolute;
  border: 1.5px solid #087969;
  background: #0a937920;
  pointer-events: none;
}
.tools .overview {
  font-size: 13px;
  color: #087969;
  padding: 0 7px;
  font-weight: 600;
}
@media (max-width: 830px), (max-height: 500px) {
  .mini {
    display: none;
  }
}
@media (max-width: 375px) {
  .tools {
    gap: 0;
  }
  .tools button {
    min-width: 27px;
  }
  .tools i {
    margin: 0 2px;
  }
}
</style>
