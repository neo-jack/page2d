<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { getDocument, GlobalWorkerOptions, type PDFDocumentProxy } from 'pdfjs-dist'
import worker from 'pdfjs-dist/build/pdf.worker.min.mjs?worker&url'
import { useLocaleStore } from '../../store/locale'
import PdfPage from './PdfPage.vue'

GlobalWorkerOptions.workerSrc = worker
const locale = useLocaleStore()
const zh = computed(() => locale.locale === 'zh')
const text = (cn: string, en: string) => (zh.value ? cn : en)
const pdf = shallowRef<PDFDocumentProxy>()
const page = ref(1)
const outline = ref<string[]>([])
const full = ref(false)
const drawer = ref(false)
const busy = ref(false)
const message = ref('')
const dialog = ref<HTMLDialogElement>()
const password = ref<HTMLInputElement>()
const base = import.meta.env.BASE_URL
const src = `${base}workflows-demo.pdf`
const oldTitle = document.title
let currentRequest: AbortController | undefined
let demo: PDFDocumentProxy | undefined
let publicOutline: string[] = []
const roles = ['运营', '设计', '客服']
const navigation = computed(() =>
  roles.map((role, n) => ({
    title: text(role, ['Operations', 'Design', 'Support'][n]!),
    items: outline.value
      .slice(1)
      .map((label, i) => ({
        num: i + 2,
        label: label.split(' / ')[1],
        hidden: label.includes('未公开分支'),
        role: label.split(' / ')[0],
      }))
      .filter((x) => x.role === role),
  })),
)
function go(n: number) {
  if (!pdf.value || n < 1 || n > pdf.value.numPages) return
  page.value = n
  drawer.value = false
}
function closeDialog() {
  currentRequest?.abort()
  if (password.value) password.value.value = ''
  dialog.value?.close()
  busy.value = false
  message.value = ''
}
function lock() {
  closeDialog()
  if (!full.value) return
  void pdf.value?.loadingTask.destroy()
  full.value = false
  pdf.value = demo
  outline.value = publicOutline
  drawer.value = false
}
async function load(unlock = false) {
  if (busy.value) return
  busy.value = true
  message.value = ''
  const request = new AbortController()
  currentRequest = request
  let loaded: PDFDocumentProxy | undefined
  try {
    const headers = new Headers()
    if (unlock) {
      if (
        location.protocol !== 'https:' &&
        !['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
      ) {
        message.value = text('请通过 HTTPS 访问全量版。', 'Use HTTPS to unlock.')
        return
      }
      const bytes = new TextEncoder().encode(`viewer:${password.value!.value}`)
      password.value!.value = ''
      headers.set('Authorization', `Basic ${btoa(String.fromCharCode(...bytes))}`)
    }
    const response = await fetch(unlock ? `${base}workflow-access` : src, {
      headers,
      signal: request.signal,
      credentials: 'omit',
      redirect: 'error',
      cache: 'no-store',
      mode: 'same-origin',
    })
    if (response.status === 429) {
      message.value = text('尝试过于频繁，请稍后再试。', 'Too many attempts. Try again later.')
      return
    }
    if (unlock && [401, 403].includes(response.status)) {
      message.value = text('密码不正确，请重试。', 'Incorrect password. Try again.')
      return
    }
    if (!response.ok || !response.headers.get('Content-Type')?.includes('application/pdf')) throw Error()
    loaded = await getDocument({ data: await response.arrayBuffer() }).promise
    const labels = (await loaded.getOutline())?.map((x) => x.title)
    if (!labels || labels[0] !== '原始导图' || labels.length !== loaded.numPages) throw Error()
    if (request.signal.aborted) return
    if (!unlock) {
      demo = loaded
      publicOutline = labels
    }
    full.value = unlock
    outline.value = labels
    pdf.value = loaded
    loaded = undefined
    dialog.value?.close()
  } catch {
    if (!request.signal.aborted)
      message.value = text('暂时无法加载文件，请稍后重试。', 'Unable to load the document. Try again later.')
  } finally {
    void loaded?.loadingTask.destroy()
    if (currentRequest === request) {
      busy.value = false
      currentRequest = undefined
      if (message.value) password.value?.focus()
    }
  }
}
function key(e: KeyboardEvent) {
  if (dialog.value?.open) return
  if (e.key === 'Escape') drawer.value = false
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault()
    go(page.value + (e.key === 'ArrowRight' ? 1 : -1))
  }
}
onMounted(() => {
  document.title = text('工作流图谱', 'Workflow Atlas') + ' · LBQ'
  window.addEventListener('keydown', key)
  window.addEventListener('pagehide', lock)
  void load()
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', key)
  window.removeEventListener('pagehide', lock)
  lock()
  void demo?.loadingTask.destroy()
  document.title = oldTitle
})
</script>

<template>
  <main class="viewer">
    <header>
      <button class="menu" :aria-label="text('目录', 'Contents')" @click="drawer = !drawer">
        <svg viewBox="0 0 24 24"><path d="M3 5h18M3 12h18M3 19h18" /></svg>
      </button>
      <a class="home" href="/">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7" /></svg>
        {{ text('返回作品集', 'Back to portfolio') }}
      </a>
      <h1>{{ text('工作流图谱', 'Workflow Atlas') }}</h1>
      <div class="demo-info">
        <span class="version">{{ full ? text('全量版', 'Full') : text('演示版', 'Preview') }}</span>
        <span v-if="!full" class="demo-notice">
          {{
            text(
              '本页面采用脱敏数据，展示部分功能，修改了部分业务逻辑及界面样式。',
              'This page uses anonymized data to demonstrate selected features. Some business rules and interface styles have been modified.',
            )
          }}
        </span>
      </div>
      <div class="actions">
        <button class="primary" :disabled="!pdf" @click="full ? lock() : dialog?.showModal()">
          <svg viewBox="0 0 24 24">
            <rect x="5" y="10" width="14" height="11" rx="2" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3" />
          </svg>
          {{ full ? text('返回演示版', 'Lock') : text('全量解锁', 'Unlock') }}
        </button>
      </div>
    </header>
    <div class="body">
      <div v-if="drawer" class="scrim" @click="drawer = false" />
      <aside :class="{ open: drawer }">
        <div class="section-title">
          {{ text('流程目录', 'Contents') }} <span>{{ text('21 条工作流', '21 workflows') }}</span>
        </div>
        <nav>
          <button class="map-entry" :aria-current="page === 1 ? 'page' : undefined" @click="go(1)">
            <svg viewBox="0 0 24 24">
              <rect x="2" y="9" width="6" height="6" rx="1" />
              <rect x="16" y="3" width="6" height="6" rx="1" />
              <rect x="16" y="15" width="6" height="6" rx="1" />
              <path d="M8 12h4M16 6h-4v12h4" />
            </svg>
            {{ text('原始导图', 'Original map') }} <small>PDF</small>
          </button>
          <section v-for="(group, i) in navigation" :key="group.title">
            <h2><i :style="{ background: ['#087969', '#7356bc', '#3273bf'][i] }" />{{ group.title }}</h2>
            <button
              v-for="item in group.items"
              :key="item.num"
              :aria-current="page === item.num ? 'page' : undefined"
              @click="go(item.num)"
            >
              <small>0{{ item.num - 1 }}</small>
              {{ item.hidden ? text('未公开分支', 'Private section') : item.label }}
              <svg v-if="item.hidden" viewBox="0 0 24 24">
                <rect x="5" y="10" width="14" height="11" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              </svg>
            </button>
          </section>
        </nav>
        <footer>
          {{ text('拖动浏览 · 双击缩放 · ← → 翻页', 'Drag to pan · Double-click to zoom') }}
        </footer>
      </aside>
      <PdfPage v-if="pdf" :pdf="pdf" :page="page" :zh="zh" @change="go" />
      <div v-else class="empty" role="status">
        {{ message || text('正在加载图谱…', 'Loading…') }}
        <button v-if="message" @click="load()">{{ text('重试', 'Retry') }}</button>
      </div>
    </div>
    <dialog
      ref="dialog"
      aria-labelledby="unlock-title"
      @cancel.prevent="closeDialog"
      @click.self="closeDialog"
    >
      <form @submit.prevent="load(true)">
        <h2 id="unlock-title">{{ text('解锁全量工作流', 'Unlock all workflows') }}</h2>
        <p>
          {{
            text(
              '输入访问密码，查看运营、设计和客服的全部 21 条工作流。',
              'Enter your password to view all 21 workflows.',
            )
          }}
        </p>
        <label
          >{{ text('访问密码', 'Password')
          }}<input
            ref="password"
            type="password"
            required
            autofocus
            maxlength="72"
            autocomplete="off"
            :disabled="busy"
        /></label>
        <p class="error" role="alert">{{ message }}</p>
        <div class="actions">
          <button type="button" @click="closeDialog">{{ text('取消', 'Cancel') }}</button
          ><button class="primary" :disabled="busy">
            {{ busy ? text('验证中…', 'Checking…') : text('解锁', 'Unlock') }}
          </button>
        </div>
      </form>
    </dialog>
  </main>
</template>
<style scoped src="./viewer.css"></style>
