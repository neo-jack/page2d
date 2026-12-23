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
- `public/` — 原样发布头像、图标与 `ad-preview.html` 裁剪版演示；不要在公开资源中放维护文档、原工程、日志或未获准公开的数据。演示单文件由上游生成，整体替换并核对构建后哈希，不手改混淆载荷。

### Implementation notes

- 四个演示页顶栏参考广告工作台，按「返回作品集」按钮、项目名、版本标签、脱敏说明排列，沿用各自配色，窄屏允许换行。首页卡片保留「脱敏演示」徽标。BI 和员工页顶栏随单文件保留，不依赖外部资源；在线返回 `/`，离线返回公开作品集。

- 面向用户的展示文案优先进入 `src/i18n/`，导航、菜单、个人信息等数据优先进入 `src/config/`。
- `public/fulang-lab.html` — AI 员工单文件演示。左侧主导航仅保留相邻的员工和设置，工作流、交付记录、业务模型、数据表与知识库从设置进入。保留工位、评论与预测交付物、业务关系图的脱敏界面快照；其他交付表格须与 BI 床头柜样本一致，交付物名称与跳转的 BI 栏目分开维护；模拟配置按浏览器保存，检查字段映射、房间授权、审批、工作流检查点和交付记录。
- `public/data-center.html` — 独立 BI 数据面板，默认经营看板（#overview）。`/data` 读取员工交付链接的栏目和范围后以 history.state 保持当前栏目，地址栏不追加锚点；离线 HTML 仍使用原锚点。内层卡片与评论 iframe 使用白底，趋势图不加渐变或面积底色，更新快照时检查嵌入页自身的背景。自有产品库（#products）与竞品跟踪库（#competitors）可跨库对比。竞品按月销排名，支持每日比价、优缺点回查评论及模拟供应链打样核对；#report 仅兼容旧链接，转入竞品库。市场变化（#research）独立展示全样本趋势、价格带、品牌份额和类目快照，不混入选品决策。经营、利润、广告、库存与售后仅统计自有 SKU；评论明细（#reviews）与差评归因（#causes）共用产品范围，预测（#forecast）默认自有。两份 HTML 的 `#samples` 仅使用隔离渲染的快照与合成数据，不发布周报原文、真实账号或数据库配置。检查离线打开、月度钻取、评论分组、打样表导出、预测复盘、海外仓差异、RMA→PO→SKU、移动布局及构建副本哈希。
- 首页按原分类顺序合并成单一列表。四个演示入口固定为 `/ad`、`/data`、`/workflow`、`/team`，不加资源前缀。Vite 开发与预览、独立 `nginx.conf` 及生产站点入口网关都使用内部改写；线上由网关将请求转入 `/2D/` 下对应的 HTML，生产资源和解锁接口仍用 `BASE_URL`。其他项目和子入口在本地也使用生产网址。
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

### 工作流图谱

- `/workflow` 兼容旧书签 `#/workflows`，默认先展示 XMind 原始导图，后附九页流程说明。仅 `public/workflows-demo.pdf` 可公开；首页、`dist/` 和镜像内禁止包含全量文档、源导图、密码或密码文件。切勿用前端遮罩代替文件脱敏。
- `vite.config.ts` 的开发及预览接口仅允许本机回环请求，读取用户主目录下 `.page2d-workflows/vault/` 中的 `users`、`workflows.pdf` 和 `ad-workbench.html`。生产部署配置见 `.github/deploy/AGENTS.md`；独立根路径镜像同样需要将私有目录只读挂载至 `/run/workflows`。只上传静态站点无法解锁。

### AI 广告工作台

- `ad-workbench.html` 是根目录的第二个 Vite 入口，与 `index.html` 同时构建；Dockerfile 也要复制两者。`public/ad-preview.html` 仅为上游生成的三店铺裁剪版，不能用旧的完整单文件覆盖。`src/pages/ad-workbench/` 处理解锁；全量单文件只能放在私有挂载中，不放入源码、公开目录或构建产物。
