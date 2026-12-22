## 108my-2dpage

本目录是独立 Git 仓库，使用 Vue 3 + TypeScript + Vite 的个人主页/导航页项目，包含导航数据、主题/语言状态、网络检测、静态资源和 Docker + Nginx 部署配置。

**Important:** 不要把 `node_modules/`、`dist/` 当作源码维护；修改源码、配置或部署文件后优先用 `pnpm run build` 验证。

**Important:** 源码、依赖、资源和 CI 全部在本仓库；不依赖同级其他项目。

### Important files

- `README.md` — GitHub 项目入口，沿用 miniReact 的简洁结构：项目简介、在线体验、快速开始、构建与验证；标题使用 GitHub 仓库名，只保留必要接入配置，不混入本机目录编号、迁移记录或提交历史说明。

- `package.json` — 项目脚本和依赖入口；`build` 会先运行 `vue-tsc -b` 再执行 Vite 构建。
- `index.html` — Vue 挂载壳、浏览器标题及 favicon / Apple 主屏幕图标引用入口。
- `pnpm-lock.yaml` — 当前依赖锁文件；调整依赖时保持锁文件同步。
- `vite.config.ts` — Vite 与 Vue 插件配置；变更构建行为时同步检查 TypeScript 配置。
- `tsconfig.json` / `tsconfig.app.json` / `tsconfig.node.json` — TypeScript 工程引用与严格检查配置。
- `Dockerfile` / `nginx.conf` / `.dockerignore` — 生产镜像、静态站点服务和构建上下文边界。
- `.github/workflows/2dpage-cicd.yml` — 本项目独立构建、GHCR 镜像发布和 SSH 部署，仅更新内网 `100my-page-2d` 容器。
- `src/` — 前端源码主目录，子目录有更具体的 AGENTS.md。
- `public/` — 原样发布头像、图标与 `ad-workbench.html` 静态演示；不要在公开资源中放维护文档、原工程、日志或未获准公开的数据。演示单文件由上游生成，整体替换并核对构建后哈希，不手改混淆载荷。

### Implementation notes

- 面向用户的展示文案优先进入 `src/i18n/`，导航、菜单、个人信息等数据优先进入 `src/config/`。
- `public/fulang-lab.html` — AI 员工单文件演示。左侧主导航仅保留相邻的员工和设置，工作流、交付记录、业务模型、数据表与知识库从设置进入。保留工位、交付物与业务关系图的脱敏界面快照；模拟配置按浏览器保存，检查字段映射、房间授权、审批、工作流检查点和交付记录。
- `public/data-center.html` — 独立 BI 数据面板演示，默认经营看板（#overview），左上导航按经营看板、产品库、竞品研究、评论分析、销量预测、利润分析、广告费用、库存仓储、售后分析、选品报告排列。结构参考数据中心周报中的采集/清洗、SKU 与订单关联、指标计算、BI 呈现、运营核对流程；看板与明细共用样本，按品牌联动，支持利润、广告实际/预算、库存 DOS/MOS、RMA→PO→SKU 追溯和导出。评论明细和差评归因共享品牌或产品范围。保留员工交付物所用的 #research、#products、#reviews、#causes、#forecast、#report 锚点；新增模块使用 #profit、#ads、#inventory、#afterSales。两份 HTML 的 `#samples` 仅使用隔离渲染的快照与合成数据，不发布原工程、真实账号或数据库配置。验证离线打开、产品对比、归因钻取、预测、业务模块联动和构建副本哈希。
- 首页按原分类顺序合并成单一列表。首项 AI 广告工作台以 `BASE_URL` 链接独立 HTML（线上 `/2D/ad-workbench.html`）；其他项目和子入口在本地也使用生产网址。
- 浏览器标题在 `index.html` 中维护，使用 `LBQ©2D©2025`；2025 是固定展示年份，不随当前日期自动变化。标签页图标采用透明底蓝青双色交叠圆环，在本项目 `public/` 中独立维护；Apple 主屏幕图标保留透明底蓝色 L。
- 主题、语言等跨组件状态放在 `src/store/`；单组件临时状态留在组件内部。
- 刷新首屏背景由 `index.html` 内联样式和主题读取脚本提供，`main.ts` 在挂载前恢复偏好；主题默认值、日夜渐变和设计介绍页背景需与组件保持一致，避免白屏或主题闪切。
- 本地 `.env` 不跟踪、不进入 Docker；仓库与镜像只使用空白 `.env.example`，构建使用 Node.js 24 + pnpm 10 frozen-lockfile。
- 修改部署链路时同时核对 `package.json` 脚本、`Dockerfile` 安装/构建命令和 `.dockerignore`。
- `vite.config.ts` 使用 `VITE_BASE_PATH` 控制构建基础路径，默认 `/`；统一站点构建设置为 `/2D/`，配置图片使用 `import.meta.env.BASE_URL`，HTML 图标路径由 Vite 处理。
- 本目录 Dockerfile/Nginx 保留为根路径本地部署配置；生产工作流使用 `.github/deploy/Dockerfile.2d` 和 `nginx-2d.conf`，以 `/2D/` 为前缀，仅接入 Docker 内网，由主入口按 `page-2d` 别名转发，不发布宿主端口。
- Git 状态和提交以本目录独立仓库为准。
- Windows 下重命名项目目录时，同时修正本地 pnpm 安装元数据、依赖 junction 和生成启动器中的绝对路径；它们属于安装产物，不作为源码维护。

- GitHub 远程为 `neo-jack/page2d`，公开仓库、master 主分支；主分支以独立项目初始提交重建，旧历史保存在本机归档。上传默认仅 CI，部署需仓库变量 DEPLOY_ENABLED=true。

- 公网2D入口为根路径 `/`，由入口Nginx内部转发本服务 `/2D/`；生产资源继续以 `/2D/` 构建和服务，避免与3D资源冲突。旧 `/2D/` 页面在入口跳转根路径；本容器 `/2D/` 健康探测保持。src/config/nav.ts中的3D卡片链接必须为HTTPS `/3D/`，站内hash页面经旧前缀跳转后保留fragment。
