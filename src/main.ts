import { createApp, defineAsyncComponent, defineComponent, h, onUnmounted, ref } from "vue";
import { createPinia } from "pinia";
import Home from "./App.vue";
import { useThemeStore } from "./store/theme";
import { useLocaleStore } from "./store/locale";
import "./assets/styles/global.scss";

const DesignWorkflow = defineAsyncComponent(() => import("./pages/design-workflow/DesignWorkflow.vue"));
const Workflows = defineAsyncComponent(() => import("./pages/workflows/WorkflowViewer.vue"));

function currentPage() {
  // 旧书签的 fragment 不会发给服务器，首次渲染前统一为短路径。
  if (location.hash === "#/workflows") history.replaceState(null, "", `/workflow${location.search}`);
  if (location.pathname === "/workflow") return "workflow";
  return location.hash === "#/design-workflow" ? "design-workflow" : "home";
}

const Root = defineComponent({
  setup() {
    const page = ref(currentPage());
    const syncPage = () => {
      page.value = currentPage();
      document.documentElement.dataset.page = page.value === "design-workflow" ? "design-workflow" : "home";
    };
    window.addEventListener("hashchange", syncPage);
    window.addEventListener("popstate", syncPage);
    onUnmounted(() => {
      window.removeEventListener("hashchange", syncPage);
      window.removeEventListener("popstate", syncPage);
    });
    return () => h(page.value === "workflow" ? Workflows : page.value === "design-workflow" ? DesignWorkflow : Home);
  },
});
const app = createApp(Root);
const pinia = createPinia();

app.use(pinia);
// 首次渲染前恢复偏好，避免子组件先渲染默认主题和语言。
try { useThemeStore(pinia).init(); } catch { /* 存储不可用时沿用默认主题。 */ }
try { useLocaleStore(pinia).init(); } catch { /* 存储不可用时沿用默认语言。 */ }
app.mount("#app");
