import { readFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { compare } from 'bcryptjs'
import { defineConfig, type PreviewServer, type ViteDevServer } from 'vite'
import vue from '@vitejs/plugin-vue'

// Keep page URLs at the origin root even when assets use the /2D/ base.
function pageRoutes(server: ViteDevServer | PreviewServer) {
  const pages = new Map([
    ['/', 'index.html'],
    ['/workflow', 'index.html'],
    ['/ad', 'ad-workbench.html'],
    ['/data', 'data-center.html'],
    ['/team', 'fulang-lab.html'],
  ])
  server.middlewares.use((req, _res, next) => {
    const url = req.url ?? ''
    const path = url.split('?', 1)[0]!
    const page = pages.get(path)
    if (page) req.url = server.config.base + page + url.slice(path.length)
    next()
  })
}

// Only local Vite servers use this handler. Production uses Nginx auth_basic.
function privateFiles(server: ViteDevServer | PreviewServer) {
  const vault = join(homedir(), '.page2d-workflows', 'vault')
  const paths = new Map([
    [`${server.config.base}workflow-access`, { file: 'workflows.pdf', type: 'application/pdf' }],
    [`${server.config.base}ad-access`, { file: 'ad-workbench.html', type: 'application/octet-stream' }],
  ])
  let attempts: number[] = []
  server.middlewares.use(async (req, res, next) => {
    const asset = paths.get(req.url ?? '')
    if (!asset) return next()
    res.setHeader('Cache-Control', 'private, no-store')
    res.setHeader('Vary', 'Authorization')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    const deny = (status: number) => {
      res.writeHead(status).end()
    }
    if (req.method !== 'GET') return deny(405)
    const address = req.socket.remoteAddress
    if (!address || !['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(address)) return deny(403)
    const now = Date.now()
    attempts = attempts.filter((time) => now - time < 60000)
    if (attempts.length >= 8) return deny(429)
    const auth = /^Basic ([A-Za-z0-9+/=]+)$/.exec(req.headers.authorization ?? '')
    if (!auth) return deny(403)
    attempts.push(now)
    const user = Buffer.from(auth[1]!, 'base64').toString('utf8')
    if (!user.startsWith('viewer:') || Buffer.byteLength(user) > 79) return deny(403)
    try {
      const record = (await readFile(join(vault, 'users'), 'utf8')).trim()
      if (!record.startsWith('viewer:') || !(await compare(user.slice(7), record.slice(7)))) return deny(403)
      const content = await readFile(join(vault, asset.file))
      res.writeHead(200, {
        'Content-Type': asset.type,
        ...(asset.type === 'application/pdf'
          ? { 'Content-Disposition': 'inline; filename="workflows.pdf"' }
          : {}),
      })
      res.end(content)
    } catch {
      deny(503)
    }
  })
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  build: { rollupOptions: { input: ['index.html', 'ad-workbench.html'] } },
  plugins: [
    vue({ script: { defineModel: true } }),
    {
      name: 'public-page-routes',
      configureServer: pageRoutes,
      configurePreviewServer: pageRoutes,
    },
    {
      name: 'local-private-files',
      configureServer: privateFiles,
      configurePreviewServer: privateFiles,
    },
  ],
})
