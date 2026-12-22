<script setup lang="ts">
import { watch, computed } from "vue";
import BackgroundLayer from "./components/BackgroundLayer/BackgroundLayer.vue";
import ProfileCard from "./components/ProfileCard/ProfileCard.vue";
import NavGrid from "./components/NavGrid/NavGrid.vue";
import SettingsMenu from "./components/SettingsMenu/SettingsMenu.vue";
import { useLocaleStore } from "./store/locale";
import { useThemeStore } from "./store/theme";
import { zh, en } from "./i18n";

const localeStore = useLocaleStore();
const themeStore = useThemeStore();

// 国际化文案
const t = computed(() => (localeStore.locale === "zh" ? zh : en));

// 监听主题色变化
watch(
  () => themeStore.themeColor,
  (color) => {
    document.documentElement.style.setProperty("--primary-color", color);
  },
  { immediate: true },
);

watch(() => themeStore.darkMode, (dark) => {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}, { immediate: true });
</script>

<template>
  <div
    class="app-container"
    :class="{
      'dark-mode': themeStore.darkMode,
      'light-mode': !themeStore.darkMode,
    }"
  >
    <!-- 背景层 -->
    <BackgroundLayer />

    <!-- 主内容区 -->
    <main class="main-content">
      <div class="main-actions">
        <!-- 语言切换按钮 -->
        <button
          class="locale-toggle-btn"
          type="button"
          title="切换语言"
          @click="localeStore.toggleLocale"
        >
          {{ t.locale.switch }}
        </button>
        <!-- 主题切换按钮 -->
        <button
          class="theme-toggle-btn"
          type="button"
          :title="themeStore.darkMode ? t.theme.toLight : t.theme.toDark"
          @click="themeStore.toggleDarkMode"
        >
          <span v-if="themeStore.darkMode" class="icon">&#9728;</span>
          <span v-else class="icon">&#9790;</span>
        </button>
        <SettingsMenu />
      </div>
      <div class="content-wrapper">
        <!-- 左侧：个人信息卡片 -->
        <section class="left-section">
          <ProfileCard />
        </section>

        <!-- 右侧：功能区 -->
        <section class="right-section">
          <NavGrid />
        </section>
      </div>
    </main>
  </div>
</template>

<style lang="scss" scoped>
.app-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.main-content {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  z-index: 1;
}

.main-actions {
  position: absolute;
  top: 1.25rem;
  right: 1.25rem;
  z-index: 5;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.locale-toggle-btn {
  height: 42px;
  padding: 0 1rem;
  border: 1px solid var(--border-light);
  border-radius: 21px;
  background: var(--btn-main-actions-bg);
  color: var(--text-light);
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.3s;
  display: inline-flex;
  align-items: center;
  justify-content: center;

  &:hover {
    opacity: 0.8;
  }
}

.theme-toggle-btn {
  width: 42px;
  height: 42px;
  padding: 0;
  border: 1px solid var(--border-light);
  border-radius: 50%;
  background: var(--btn-main-actions-bg);
  color: var(--text-light);
  font-size: 1.2rem;
  cursor: pointer;
  transition: all 0.3s;
  display: inline-flex;
  align-items: center;
  justify-content: center;

  &:hover {
    opacity: 0.8;
  }

  .icon {
    line-height: 0;
  }
}

.content-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  margin: auto;
  width: 100%;
  padding-inline: 1rem;
}

.left-section {
  width: 380px;
  min-width: 0;
}

.right-section {
  width: 400px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  max-height: min(530px, calc(100dvh - 150px));
}

@media (max-width: 768px) {
  .content-wrapper {
    flex-direction: column;
    justify-content: flex-start;
    gap: 10px;
    padding: 5rem 1rem 0;
    height: 100%;
    min-height: 0;
    overflow-y: auto;
  }

  .left-section { width: 100%; }
  .right-section {
    width: 100%;
    flex: 1 1 auto;
    min-height: 150px;
    max-height: none;
  }
}
</style>
