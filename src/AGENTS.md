## 前端源码

本目录维护 Vue 主页、导航卡片、展示文案与主题状态，继承项目根目录规则。

### Important files

- `App.vue` — 桌面个人卡片与项目滚动区垂直居中，窄屏上下排列；顶部操作区保留语言、主题和设置。
- `components/NavGrid/NavGrid.vue` — 按分类顺序展平为单一列表，不渲染切换栏；文档卡片通过 `kind` 显示左侧绿点和标题右侧 SKILL 标识，点击整卡进入图文介绍，不显示额外入口文案，也不参与服务在线检测。
- `config/` — 导航及个人资料配置，细则见 `config/AGENTS.md`。
- `i18n/zh.ts` / `i18n/en.ts` — 中英文展示文案；包括进入项目、演示徽标与打开演示。
- `pages/design-workflow/` — 图文介绍、JS 下载与 Skill 参考，细则见目录内 `AGENTS.md`。

### Implementation notes

- 分类与卡片类型独立维护；调整分类不能改变文档卡片的展示与检测行为。
- 修改后在项目根目录运行 `pnpm run build`，并检查所有项目顺序、独立滚动及中英文展示。
- 首屏偏好在 `main.ts` 挂载前初始化，首页同步加载并直接渲染，不恢复延迟挂载或整卡入场淡入。`index.html` 提前读取 darkMode 铺设背景；App 的主题监听与 hash 路由分别同步根节点 data-theme/data-page，背景颜色调整时同步首屏壳。

- NavGrid 的主链接通过伪元素覆盖整卡；GitHub 等图标、底部子入口是独立同级链接并保持更高层级。不要嵌套链接或绑定重复跳转，鼠标与键盘均应只打开目标页面。

- 外链使用原生 `a` 标签直接打开，不以 Google 探测或 VPN 判断拦截访问；不恢复 NetCheck 和 useNetworkCheck。项目状态绿点检测独立保留，不影响跳转。

- `main.ts` 通过 `/workflow`（兼容旧 `#/workflows`）异步加载 `pages/workflows/WorkflowViewer.vue`。PDF 阅读器、目录、缩放与服务端解锁约定见该目录 AGENTS.md。

- `pages/ad-workbench/` 是广告独立入口的演示与全量切换外壳，不随主页 `main.ts` 挂载；私有资源边界与回归规则见子目录。
