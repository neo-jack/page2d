<template>
  <div class="nav-grid" role="region" :aria-label="t.navTitle.text">
    <article v-for="item in projects" :key="item.id" class="nav-card" :style="{ '--item-color': item.color }">
      <div class="card-header">
        <div class="project-heading">
          <span class="status-dot" :class="{
            online: item.kind === 'skill' || siteStatus[item.id] === true,
            offline: siteStatus[item.id] === false,
          }" aria-hidden="true"></span>
          <a v-if="item.kind === 'skill'" class="primary-link project-name" :href="getNavUrl(item)"
             target="_blank" rel="noopener noreferrer">{{ nameOf(item) }}</a>
          <span v-else class="project-name">{{ nameOf(item) }}</span>
          <span v-if="item.kind" class="badge">{{ item.kind === 'skill' ? 'SKILL' : t.project.demo }}</span>
        </div>
        <div v-if="item.icons.length" class="icon-group">
          <a v-for="icon in item.icons" :key="icon.url" :href="icon.url" :title="icon.title"
             :aria-label="icon.title" class="nav-icon-link" target="_blank" rel="noopener noreferrer">
            <img v-if="icon.icon.startsWith('/')" :src="icon.icon" alt="" width="17" height="17" />
            <component v-else :is="getIcon(icon.icon)" theme="filled" size="17" fill="currentColor" />
          </a>
        </div>
      </div>
      <p class="description">{{ isZh ? item.description : item.descriptionEn }}</p>
      <div class="tags">
        <span v-for="tech in isZh ? item.techStack : item.techStackEn" :key="tech" class="tag">{{ tech }}</span>
        <span v-for="hl in isZh ? item.highlights : item.highlightsEn" :key="hl" class="tag highlight">{{ hl }}</span>
      </div>
      <div v-if="item.kind !== 'skill'" class="actions">
        <a v-for="page in item.subPages" :key="page.path" :href="getNavUrl(page)"
           class="sub-page-link" target="_blank" rel="noopener noreferrer">
          <svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">
            <path v-if="page.path === '/admin/'" d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z" />
            <path v-else d="M2 12h5l3-8 4 16 3-8h5" />
          </svg>
          {{ nameOf(page) }}
        </a>
        <a class="primary-link open-project" :href="getNavUrl(item)" target="_blank" rel="noopener noreferrer"
           :aria-label="`${actionOf(item)} · ${nameOf(item)}`">
          {{ actionOf(item) }}
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3.5 12.5l9-9m-8 0h8v8" />
          </svg>
        </a>
      </div>
    </article>
  </div>
</template>

<script setup lang="ts">
import * as IconPark from "@icon-park/vue-next";
import { computed, onMounted, ref, type Component } from "vue";
import { navItems, getNavUrl, NAV_CATEGORIES, type NavItem } from "../../config/nav";
import { useLocaleStore } from "../../store/locale";
import { zh, en } from "../../i18n";
import { checkSite, getSiteList } from "../../api/siteCheck";

const localeStore = useLocaleStore();
const isZh = computed(() => localeStore.locale === "zh");
const t = computed(() => isZh.value ? zh : en);
const projects = NAV_CATEGORIES.flatMap(category => navItems.filter(item => item.category === category));
const siteStatus = ref<Record<number, boolean>>({});
const nameOf = (item: Pick<NavItem, "name" | "nameEn">) => isZh.value ? item.name : item.nameEn;
const actionOf = (item: NavItem) => item.kind === "demo" ? t.value.project.openDemo : t.value.project.open;
const getIcon = (name: string) => (IconPark as Record<string, Component>)[name];

onMounted(() => {
  for (const { id, url } of getSiteList()) {
    checkSite(url).then(online => { siteStatus.value[id] = online; });
  }
});
</script>

<style lang="scss" scoped>
.nav-grid {
  display: flex;
  flex-direction: column;
  gap: 11px;
  padding: 3px 5px 5px 1px;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: var(--border-light) transparent;
}

.nav-card {
  position: relative;
  flex: none;
  padding: 13px 15px 14px;
  color: var(--text-light);
  background: color-mix(in srgb, var(--card-bg-solid) 73%, var(--card-bg));
  backdrop-filter: blur(var(--glass-blur));
  border: 1px solid var(--border-light);
  border-radius: 14px;
  transition: transform .18s, border-color .18s, background .18s;
}

// 主链接覆盖整卡；独立入口在覆盖层之上，不嵌套可交互元素。
.primary-link::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 14px;
}

.nav-icon-link, .sub-page-link {
  position: relative;
  z-index: 1;
}

a:focus-visible {
  outline: 2px solid var(--primary-color);
  outline-offset: 2px;
}

.card-header, .project-heading, .icon-group, .tags, .actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.card-header { margin-bottom: 6px; min-height: 29px; }
.project-heading { gap: 8px; }
.project-name { font-size: 15px; font-weight: 600; color: var(--text-light); }
.icon-group { margin-left: auto; }
.badge {
  padding: 2px 6px;
  border: 1px solid currentColor;
  border-radius: 5px;
  color: var(--item-color);
  font-size: 11px;
  font-weight: 600;
}
:global(.light-mode) .badge { color: #095966; }

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #888;
  &.online { background: #6aff58; }
  &.offline { background: #f44030; }
}

.description {
  font-size: 13px;
  color: var(--text-muted);
  margin-bottom: 7px;
  line-height: 1.55;
}
.tags { gap: 4px 8px; }
.tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: var(--text-muted);
  &::before {
    content: "";
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: #86acd9;
  }
  &.highlight::before { background: #ff9500; }
}
:global(.light-mode) .tag:not(.highlight)::before { background: #286395; }

.actions { margin-top: 12px; }
.sub-page-link, .nav-icon-link, .open-project {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 0 8px;
  height: 30px;
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
  border-radius: 8px;
  border: 1px solid color-mix(in srgb, var(--text-light) 16%, transparent);
  background: color-mix(in srgb, var(--text-light) 6%, transparent);
  color: var(--text-light);
  transition: background .16s, transform .16s, border-color .16s;
}
.nav-icon-link {
  width: 29px;
  height: 29px;
  padding: 0;
  border-radius: 50%;
}
.open-project {
  margin-left: auto;
  padding-inline: 11px;
  gap: 6px;
  background: #b2c9fa;
  color: #14284a;
  font-weight: 600;
  border-color: transparent;
  svg { transition: transform .18s; }
}
:global(.light-mode) .open-project { background: #265795; color: white; }

@media (hover: hover) {
  .nav-card:hover {
    border-color: var(--primary-color);
    background: var(--card-bg-solid);
    transform: translateY(-2px);
  }
  .sub-page-link:hover, .nav-icon-link:hover {
    transform: translateY(-1px);
    background: color-mix(in srgb, var(--primary-color) 26%, transparent);
    border-color: var(--primary-color);
  }
  .open-project:hover svg { transform: translate(1px, -1px); }
}
.nav-card:has(.primary-link:active) { transform: scale(.99); }
.sub-page-link:active, .nav-icon-link:active { transform: scale(.95); }
@media (max-width: 410px) {
  .actions { gap: 4px; }
  .sub-page-link { padding-inline: 6px; }
  .sub-page-link svg { display: none; }
  .open-project { padding-inline: 8px; }
  .actions a { height: 34px; }
}
@media (prefers-reduced-motion: reduce) {
  .nav-card, .nav-card a, .nav-card svg { transition: none; transform: none; }
}
</style>
