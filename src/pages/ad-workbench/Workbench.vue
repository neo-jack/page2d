<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { cleanStoreLabels } from './storeLabels'

const base = import.meta.env.BASE_URL
const demo = ref<HTMLIFrameElement>()
const full = ref<HTMLIFrameElement>()
const dialog = ref<HTMLDialogElement>()
const password = ref<HTMLInputElement>()
const message = ref('')
const busy = ref(false)
const fullUrl = ref('')
let request: AbortController | undefined
let destination = ''
let store = ''
let resumeLaunch = false

// The single-file workbench loads its currently selected store into a nested iframe.
function storeFrame(outer?: HTMLIFrameElement) {
  return outer?.contentDocument?.querySelector<HTMLIFrameElement>('#adwbUnitFrame')
}
function open(route = '') {
  if (fullUrl.value || dialog.value?.open) return
  const child = storeFrame(demo.value)?.contentWindow
  resumeLaunch = !!child?.document.querySelector('.pv-dialog[open]')
  destination = route || child?.location.hash || '#store'
  store = child?.document.querySelector<HTMLElement>('[data-fleet-uk]:disabled')?.dataset.fleetUk || ''
  dialog.value?.showModal()
}
function fromDemo(e: MessageEvent) {
  if (e.origin !== location.origin || e.source !== storeFrame(demo.value)?.contentWindow) return
  if (e.data?.type !== 'ad-preview-unlock' || !/^#[\w/-]+$/.test(e.data.route)) return
  open(e.data.route)
}
// In srcdoc, a plain href="#tune/..." resolves to the outer HTML or blob URL.
// Keep route changes in the active store, including links rendered after initial load.
function followStoreLink(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0) return
  const link = (event.target as Element | null)?.closest?.('a[href^="#"]')
  const hash = link?.getAttribute('href')
  const win = link?.ownerDocument.defaultView
  if (!link || !hash || !win || link.hasAttribute('download') || link.getAttribute('target') === '_blank')
    return
  if (/^#(?:store|prod|work|review|par|settings|p|tune)(?:\/[\w-]+)*$/.test(hash)) {
    event.preventDefault()
    win.location.hash = hash
    scheduleRouteReset(win)
  } else {
    const section = link.ownerDocument.getElementById(hash.slice(1))
    if (!section) return
    event.preventDefault()
    section.scrollIntoView({ block: 'start' })
  }
}

function resetChildScroll(win: Window) {
  requestAnimationFrame(() => requestAnimationFrame(() => win.scrollTo(0, 0)))
}
function scheduleRouteReset(win: Window) {
  resetChildScroll(win)
  window.setTimeout(() => win.scrollTo(0, 0), 80)
  window.setTimeout(() => win.scrollTo(0, 0), 320)
  window.setTimeout(() => win.scrollTo(0, 0), 800)
}
function bindStore(outer?: HTMLIFrameElement) {
  const frame = storeFrame(outer)
  if (!frame) return
  let restoring = outer === full.value
  function ready() {
    const doc = frame?.contentDocument
    const child = doc?.defaultView
    if (!doc || !child || !doc.querySelector('.app-top')) return
    if (!doc.documentElement.dataset.adLinksBound) {
      doc.documentElement.dataset.adLinksBound = '1'
      cleanStoreLabels(doc)
      doc.addEventListener('click', followStoreLink)
      // The source renderer has deliberate scroll-preserving rerenders. A real route change
      // must still start at the top of the newly selected product/workbench page.
      child.addEventListener('hashchange', () => scheduleRouteReset(child), true)
    }
    if (!restoring) return
    if (store && /^\w+$/.test(store)) {
      const site = child.document.querySelector<HTMLButtonElement>(`[data-fleet-uk="${store}"]`)
      store = ''
      if (site && !site.disabled) {
        site.click()
        return
      }
    }
    restoring = false
    if (!/^#[\w/-]+$/.test(destination)) return
    // Relative URL navigation in srcdoc resolves against the parent shell. Change only the hash.
    if (resumeLaunch) {
      const launch = () =>
        child.document
          .querySelector<HTMLButtonElement>(
            destination.startsWith('#tune/') ? '#pcLaunchStart' : '#wbLaunchStart',
          )
          ?.click()
      if (child.location.hash === destination) launch()
      else child.addEventListener('hashchange', launch, { once: true })
    }
    child.location.hash = destination
    scheduleRouteReset(child)
  }
  frame.addEventListener('load', ready)
  ready()
}
function cancel() {
  request?.abort()
  if (password.value) password.value.value = ''
  message.value = ''
  dialog.value?.close()
}
function lock() {
  cancel()
  if (fullUrl.value) URL.revokeObjectURL(fullUrl.value)
  fullUrl.value = ''
}
async function unlock() {
  if (busy.value || !password.value) return
  if (location.protocol !== 'https:' && !['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
    message.value = '请通过 HTTPS 访问全量版。'
    return
  }
  const bytes = new TextEncoder().encode(`viewer:${password.value.value}`)
  password.value.value = ''
  busy.value = true
  message.value = ''
  const controller = new AbortController()
  request = controller
  try {
    const response = await fetch(`${base}ad-access`, {
      headers: { Authorization: `Basic ${btoa(String.fromCharCode(...bytes))}` },
      signal: controller.signal,
      mode: 'same-origin',
      credentials: 'omit',
      cache: 'no-store',
      redirect: 'error',
    })
    if (response.status === 429) message.value = '尝试过于频繁，请稍后再试。'
    else if ([401, 403].includes(response.status)) message.value = '密码不正确，请重试。'
    else {
      if (!response.ok || !response.headers.get('Content-Type')?.startsWith('application/octet-stream'))
        throw Error()
      const content = await response.blob()
      if (controller.signal.aborted || !content.size) return
      fullUrl.value = URL.createObjectURL(new Blob([content], { type: 'text/html;charset=utf-8' }))
      dialog.value?.close()
      storeFrame(demo.value)?.contentDocument?.querySelector<HTMLDialogElement>('.pv-dialog')?.close()
    }
  } catch {
    if (!controller.signal.aborted) message.value = '暂时无法加载全量版，请稍后再试。'
  } finally {
    busy.value = false
    request = undefined
    if (message.value) password.value?.focus()
  }
}
onMounted(() => {
  window.addEventListener('message', fromDemo)
  window.addEventListener('pagehide', lock)
})
onBeforeUnmount(() => {
  window.removeEventListener('message', fromDemo)
  window.removeEventListener('pagehide', lock)
  lock()
})
</script>

<template>
  <main>
    <header>
      <a href="/">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M20 12H4m7-7-7 7 7 7" />
        </svg>
        返回作品集
      </a>
      <span class="divider"></span>
      <strong>AI 广告工作台</strong>
      <span v-if="fullUrl" class="badge active">全量版</span>
      <div v-else class="demo-info">
        <span class="badge">演示版</span>
        <span>本页面采用脱敏数据，展示部分功能，修改了部分业务逻辑及界面样式。</span>
      </div>
      <button class="primary" @click="fullUrl ? lock() : open()">
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.9"
          stroke-linecap="round"
        >
          <rect x="4.5" y="10" width="15" height="11" rx="3" />
          <path :d="fullUrl ? 'M8 10V7a4 4 0 0 1 8 0' : 'M8 10V7a4 4 0 0 1 8 0v3'" />
        </svg>
        {{ fullUrl ? '返回演示版' : '全量解锁' }}
      </button>
    </header>
    <iframe
      v-show="!fullUrl"
      ref="demo"
      title="广告工作台演示版"
      :src="`${base}ad-preview.html`"
      @load="bindStore(demo)"
      allowfullscreen
    />
    <iframe
      v-if="fullUrl"
      ref="full"
      title="广告工作台全量版"
      :src="fullUrl"
      @load="bindStore(full)"
      allowfullscreen
    />
    <dialog ref="dialog" aria-labelledby="unlock-title" @cancel.prevent="cancel" @click.self="cancel">
      <form @submit.prevent="unlock">
        <h2 id="unlock-title">解锁全量广告工作台</h2>
        <p>查看预算与分时、拓词、词位诊断和全部广告活动，体验广告搭建流程。</p>
        <label
          >访问密码<input
            ref="password"
            type="password"
            autocomplete="off"
            maxlength="72"
            autofocus
            required
            :readonly="busy"
        /></label>
        <div class="error" role="alert">{{ message }}</div>
        <footer>
          <button type="button" @click="cancel">取消</button
          ><button class="primary" :disabled="busy">{{ busy ? '验证中…' : '解锁' }}</button>
        </footer>
      </form>
    </dialog>
  </main>
</template>

<style scoped>
main {
  height: 100vh;
  height: 100dvh;
  display: flex;
  flex-direction: column;
  background: #fff;
  color: #202327;
  font:
    14px/1.5 system-ui,
    'Microsoft YaHei',
    sans-serif;
}
header,
footer,
button,
a {
  display: flex;
  align-items: center;
  gap: 7px;
}
header {
  padding: 9px 20px;
  border-bottom: 1px solid #e4e6e9;
  gap: 12px;
  white-space: nowrap;
}
a {
  border-color: #cbd1da;
  color: #202b3c;
  background: #f7f8fa;
  text-decoration: none;
}
a:hover {
  background: #edf0f4;
  border-color: #98a2b0;
}
.divider {
  height: 16px;
  width: 1px;
  background: #ddd;
}
.demo-info {
  display: flex;
  align-items: baseline;
  gap: 9px;
  font-size: 13px;
  font-weight: 500;
  color: #28364a;
  white-space: normal;
}
.badge {
  white-space: nowrap;
  font-size: 12px;
  font-weight: 600;
  border-radius: 6px;
  color: #28364a;
  background: #f0f2f5;
  padding: 2px 8px;
}
.active {
  color: #087969;
  background: #e6f5ef;
}
iframe {
  border: none;
  flex: 1;
  min-height: 0;
  width: 100%;
  display: block;
}
button {
  border-color: #e2e3e6;
  background: white;
  color: inherit;
}
button,
a {
  box-sizing: border-box;
  border-width: 1px;
  border-style: solid;
  border-radius: 9px;
  cursor: pointer;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  padding: 7px 14px;
  min-height: 34px;
}
.primary {
  background: #202123;
  color: white;
  border-color: transparent;
}
header button {
  margin-left: auto;
}
.primary:hover {
  background: #393b40;
}
button:disabled {
  opacity: 0.6;
  cursor: wait;
}
dialog {
  border: 0;
  border-radius: 18px;
  width: min(400px, 90vw);
  padding: 0;
  color: inherit;
  box-shadow: 0 20px 60px #10162229;
}
dialog::backdrop {
  background: #10162266;
  backdrop-filter: blur(3px);
}
form {
  padding: 26px;
}
h2 {
  margin: 0;
  font-size: 20px;
}
p {
  color: #626974;
  line-height: 1.7;
  margin: 8px 0 18px;
}
label {
  font-weight: 600;
}
input {
  display: block;
  width: 100%;
  box-sizing: border-box;
  margin-top: 6px;
  border-radius: 9px;
  border: 1px solid #ccc;
  padding: 10px;
  font-size: 16px;
  outline-color: #087969;
}
.error {
  color: #b83838;
  font-size: 13px;
  min-height: 24px;
  margin: 5px 0;
}
footer {
  justify-content: flex-end;
}
@media (max-width: 940px) {
  header {
    flex-wrap: wrap;
    row-gap: 6px;
  }
  .demo-info {
    order: 1;
    flex-basis: 100%;
  }
}
@media (max-width: 520px) {
  header {
    padding: 7px 10px;
    gap: 7px;
  }
  header strong {
    font-size: 13px;
  }
  header button,
  a {
    padding: 6px 8px;
    gap: 4px;
    font-size: 12px;
  }
}
@media (max-width: 360px) {
  header {
    padding-inline: 8px;
    gap: 6px;
  }
  header button svg {
    display: none;
  }
  .demo-info {
    font-size: 12px;
    gap: 6px;
  }
}
</style>
