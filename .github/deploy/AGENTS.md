## 原站点兼容部署

当前仓库自行维护的服务器兼容发布文件；不是多个项目共同引用的源码。容器名称、网络别名与现有服务器配置保留，项目可选择自身独立部署入口。

**Important:** 发布仅更新所选组件；失败恢复旧容器，保留证书、环境配置和持久数据。禁止将模型凭据或 SSH Secrets 写入源码。

### Important files

- `*.sh` — 独立发布与回滚；使用受控环境和 GitHub Secrets。
- `*.test.mjs` — Docker 替身事务回归；integration 测试需要真实 Linux Docker。
- 本目录存在的 Nginx / Dockerfile 是本站兼容路由或集成测试配置，不从其他仓库读取。

### Implementation notes

- Windows 使用 Git Bash，通过 DEPLOY_TEST_SHELL 指定；测试不得误用真实生产服务。
- 公网 `/ad`、`/data`、`/workflow` 和 `/team` 由站点入口网关改写到本服务 `/2D/` 下的对应 HTML；本服务继续使用 `/2D/` 资源前缀。变更入口需分别验证网关与页面构建。
- 静态入口保留旧资源拒绝、HTML 不缓存、哈希资源长缓存；AI config/chat 经原站点同源代理，跨域直接接入由 AI 白名单控制。
- 更换真实域名和服务器资源前修改对应部署配置；通用 Compose 不需要原站点的外部网络。

- 工作流全量 PDF 须在服务器私有目录 `/opt/100my-page/workflows/` 独立配置 `workflows.pdf` 和 `users`（htpasswd 格式，用户名 viewer，bcrypt）；只给管理员及容器内 Nginx 读取权限。`deploy.sh` 只读挂载到 `/run/workflows`，不打入镜像或 Git。通过 HTTPS 网关透传 Authorization；`nginx-2d.conf` 仅在精确路径 `/2D/workflow-access` 鉴权返回文件，限流并禁用缓存。无凭据/错密不得返回 PDF，正确凭据应返回受保护的 PDF，未挂载时保持不可访问。

- 广告完整单文件 `ad-workbench.html` 也需单独放到上述私有挂载，共用 viewer 密码及限流。`/2D/ad-access` 鉴权后仅返回不可缓存的 application/octet-stream。公开站点同名 `ad-workbench.html` 是 Vite 入口壳，不是旧版单文件；`ad-preview.html` 是独立裁剪版。测试两条接口互不串文件。
