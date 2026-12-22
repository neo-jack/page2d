const siteOrigin = "https://www.lanbinquan.top/";
const skillsSourceUrl = "https://github.com/neo-jack/all-project/tree/master/.codex/skills";
const skillUrl = (name: string) => `${skillsSourceUrl}/${name}`;

// 导航分类
export type NavCategory = "AI" | "提效" | "研究" | "其他";

export const NAV_CATEGORIES: NavCategory[] = ["AI", "提效", "研究", "其他"];

// 导航图标配置
export interface NavIcon {
  // icon-park 图标名称或自定义图片路径（以 / 开头）
  icon: string;
  url: string;
  title: string;
}

export interface NavSubPage {
  path: string;
  name: string;
  nameEn: string;
  prodUrl: string;
}

// 导航项配置
export interface NavItem {
  id: number;
  name: string;
  nameEn: string;
  icons: NavIcon[];
  prodUrl: string;
  color: string;
  description: string;
  descriptionEn: string;
  techStack: string[];
  techStackEn: string[];
  highlights: string[];
  highlightsEn: string[];
  category: NavCategory;
  kind?: "skill" | "demo";
  subPages?: NavSubPage[];
}

export const navItems: NavItem[] = [
  {
    id: 1,
    name: "手写 React 源码核心",
    nameEn: "React Core from Scratch",
    icons: [
      {
        icon: `${import.meta.env.BASE_URL}icon/github.svg`,
        url: "https://github.com/neo-jack/102my-react",
        title: "GitHub",
      },
      {
        icon: `${import.meta.env.BASE_URL}icon/figma.svg`,
        url: "https://www.figma.com/design/66yZgdnDIB3orW1hM58aku/102%E6%BA%90%E7%A0%81?node-id=0-1&p=f",
        title: "Figma",
      },
    ],
    prodUrl:
      "https://www.lanbinquan.top/React/",
    color: "#4a9eff",
    description:
      "围绕 React 核心机制，从组件与虚拟 DOM 到 Fiber、协调更新与 Hooks，梳理渲染和状态管理的实现",
    descriptionEn:
      "Explore React internals through components, virtual DOM, Fiber, reconciliation, and Hooks",
    techStack: ["React", "TypeScript", "Rollup"],
    techStackEn: ["React", "TypeScript", "Rollup"],
    highlights: ["Fiber架构", "Hooks实现", "Reconciler", "并发模式"],
    highlightsEn: [
      "Fiber Architecture",
      "Hooks",
      "Reconciler",
      "Concurrent Mode",
    ],
    category: "研究",
  },
  {
    id: 13,
    name: "AI 广告工作台",
    nameEn: "AI Ad Workbench",
    kind: "demo",
    icons: [],
    prodUrl: "/ad",
    color: "#51cfbe",
    description: "与广告运营团队一起梳理投放流程，结合自己的运营思路，把选品、广告搭建和竞价调整整合到同一个工作台。",
    descriptionEn: "I mapped the campaign workflow with the ad operations team and combined their feedback with my own approach to build a workspace for product selection, campaign setup, and bid adjustments.",
    techStack: ["HTML", "JavaScript"],
    techStackEn: ["HTML", "JavaScript"],
    highlights: ["经营概览", "广告搭建", "竞价预览"],
    highlightsEn: ["Store metrics", "Campaign setup", "Bid preview"],
    category: "AI",
  },
  {
    id: 16,
    name: "BI 数据面板",
    nameEn: "BI Dashboard",
    kind: "demo",
    icons: [],
    prodUrl: "/data",
    color: "#71c8dc",
    description: "采集亚马逊等平台的销售数据，导入鲸汇订单、业务表格和内部数据库记录。清洗后按订单号和 SKU 关联，分别生成库存周转、售后分析和销量预测看板。",
    descriptionEn: "Collect sales data from Amazon and other marketplaces. Import orders from Jinghui and records from spreadsheets and internal databases. Clean and match records by order number and SKU to build separate dashboards for inventory turnover, returns and sales forecasts.",
    techStack: ["HTML", "JavaScript"],
    techStackEn: ["HTML", "JavaScript"],
    highlights: ["库存周转", "售后分析", "销量预测"],
    highlightsEn: ["Inventory turnover", "After-sales analysis", "Sales forecasts"],
    category: "AI",
  },
  {
    id: 14,
    name: "AI 员工工作流图谱",
    nameEn: "AI Workflow Atlas",
    kind: "demo",
    icons: [],
    prodUrl: "/workflow",
    color: "#30b9a4",
    description: "通过与运营团队沟通交流，提取实际工作流并整理成图谱。",
    descriptionEn: "Extracted through conversations with operations teams and organized into a workflow atlas.",
    techStack: ["PDF"],
    techStackEn: ["PDF"],
    highlights: ["岗位协作", "流程拆解", "输入与交付"],
    highlightsEn: ["Team roles", "Process maps", "Deliverables"],
    category: "AI",
  },
  {
    id: 15,
    name: "AI 员工工作台",
    nameEn: "AI Team Workspace",
    kind: "demo",
    icons: [],
    prodUrl: "/team",
    color: "#d88750",
    description: "为 AI 员工分配调研任务，配置数据表和访问权限。团队分工分析竞品和买家反馈，交付打样建议。",
    descriptionEn: "Set up AI roles, data sources and permissions for product research. Follow the team from competitor and review analysis to approval of prototyping recommendations.",
    techStack: ["HTML", "JavaScript"],
    techStackEn: ["HTML", "JavaScript"],
    highlights: ["工作流装配", "业务模型", "字段映射"],
    highlightsEn: ["Workflow builder", "Business model", "Field mapping"],
    category: "AI",
  },
  {
    id: 11,
    name: "AI 竞品分析工作台",
    nameEn: "AI Competitive Analysis Workbench",
    icons: [
      {
        icon: `${import.meta.env.BASE_URL}icon/github.svg`,
        url: "https://github.com/neo-jack/ai-app-studio",
        title: "GitHub",
      },
    ],
    prodUrl: "/Ai/",
    subPages: [
      { path: "/admin/", name: "后台", nameEn: "Admin", prodUrl: "/Ai/admin/" },
      { path: "/observability/", name: "模型监控", nameEn: "Models", prodUrl: "/Ai/observability/" },
    ],
    color: "#c9794a",
    description: "面向 AI 竞品研究的调研工作台，支持范围确认、资料采集、协作编排与结构化报告",
    descriptionEn: "An AI competitive research workbench for scope confirmation, evidence collection, orchestration, and structured reports",
    techStack: ["React", "FastAPI", "SQLite"],
    techStackEn: ["React", "FastAPI", "SQLite"],
    highlights: ["范围确认", "证据采集", "协作编排", "结构化报告"],
    highlightsEn: ["Scope Review", "Evidence Collection", "Orchestration", "Structured Reports"],
    category: "AI",
  },
  {
    id: 8,
    name: "界面元素选择器",
    nameEn: "UI Element Selector",
    icons: [
      {
        icon: `${import.meta.env.BASE_URL}icon/github.svg`,
        url: "https://github.com/neo-jack/101my-agent",
        title: "GitHub",
      },
    ],
    prodUrl: "/AItool/",
    color: "#22c55e",
    description: "选择网页 DOM 元素，一键定位源码、转为 Figma 元素，复制网页信息",
    descriptionEn: "Select webpage DOM elements, locate source code in one click, convert elements to Figma, and copy webpage information",
    techStack: ["JavaScript", "Bookmarklet"],
    techStackEn: ["JavaScript", "Bookmarklet"],
    highlights: ["DOM 选择", "源码定位", "转为 Figma", "信息复制"],
    highlightsEn: ["DOM Selection", "Source Lookup", "Figma Conversion", "Copy Information"],
    category: "提效",
  },
  {
    id: 9,
    name: "desginer · 设计稿还原",
    nameEn: "desginer · UI Restoration",
    icons: [
      {
        icon: `${import.meta.env.BASE_URL}icon/github.svg`,
        url: skillUrl("desginer"),
        title: "GitHub",
      },
    ],
    prodUrl: "/#/design-workflow",
    color: "#06b6d4",
    description: "对照设计稿与运行页面，用组件截图、叠图和热力图定位差异，经定量测量、修复与复核逐步还原 UI",
    descriptionEn: "Compare designs with live pages using component screenshots, overlays and heatmaps, then measure, fix and verify UI differences",
    techStack: ["Playwright", "CDP"],
    techStackEn: ["Playwright", "CDP"],
    highlights: ["组件对比", "定量测量", "迭代修复"],
    highlightsEn: ["Component Comparison", "Measurements", "Iterative Fixes"],
    category: "提效",
    kind: "skill",
  },
  /* 暂时隐藏手写 Vue 核心，恢复时核对项目入口。
  {
    id: 10,
    name: "手写vue核心",
    nameEn: "Vue Core",
    icons: [
      {
        icon: `${import.meta.env.BASE_URL}icon/github.svg`,
        url: "https://github.com/neo-jack",
        title: "GitHub",
      },
    ],
    prodUrl: "https://github.com/neo-jack",
    color: "#8b949e",
    description: "从零实现 Vue 核心源码，包含响应式、依赖收集、渲染更新与组件机制",
    descriptionEn: "Build Vue core from scratch, including reactivity, dependency tracking, rendering updates, and component mechanisms",
    techStack: ["Vue", "TypeScript", "Vite"],
    techStackEn: ["Vue", "TypeScript", "Vite"],
    highlights: ["响应式原理", "依赖收集", "渲染更新", "组件机制"],
    highlightsEn: ["Reactivity", "Dependency Tracking", "Rendering Updates", "Components"],
    category: "研究",
  },
  */
  {
    id: 12,
    name: "AI 向导 · 复杂交互",
    nameEn: "AI Guide · Rich Interactions",
    icons: [
      {
        icon: `${import.meta.env.BASE_URL}icon/github.svg`,
        url: "https://github.com/neo-jack/page3d",
        title: "GitHub",
      },
    ],
    prodUrl: "https://www.lanbinquan.top/3D/",
    subPages: [
      { path: "/3D/monitor/", name: "前端监控", nameEn: "Frontend Monitor", prodUrl: "/3D/monitor/" },
    ],
    color: "#8b5cf6",
    description: "融合 AI 向导与复杂交互的 3D 体验，通过对话触发砸窗互动，结合纸艺入口、开门转场与空中飞行探索三维场景",
    descriptionEn: "A 3D experience with an AI guide, conversation-driven glass breaking, a paper-art entrance, door transitions, and flight through the clouds",
    techStack: ["React", "TypeScript", "Three.js"],
    techStackEn: ["React", "TypeScript", "Three.js"],
    highlights: ["AI 对话", "场景联动", "飞行交互"],
    highlightsEn: ["AI Chat", "Scene Interaction", "Flight Controls"],
    category: "AI",
  },
];

// 单文件演示与主页一起构建，其余项目在开发预览中也使用线上入口。
export const getNavUrl = (item: NavItem | NavSubPage): string => {
  if ("kind" in item && item.kind === "demo") return item.prodUrl;
  return new URL(item.prodUrl, siteOrigin).href;
};
