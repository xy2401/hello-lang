import { fileURLToPath } from 'node:url'
import { defineConfig, normalizePath } from 'vite'

const localPath = (relative: string) => normalizePath(fileURLToPath(new URL(relative, import.meta.url)))
const demos = localPath('../demos/')
const outputs = localPath('./.vitepress/theme/data/demoOutputs.data.ts')

const crossOriginIsolationHeaders = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
}

function installCrossOriginHeaders(server: { middlewares: { use: (fn: (_req: unknown, res: any, next: () => void) => void) => void } }) {
  server.middlewares.use((_request, response, next) => {
    response.setHeader('Cross-Origin-Opener-Policy', 'same-origin')
    response.setHeader('Cross-Origin-Embedder-Policy', 'require-corp')
    next()
  })
}

export default defineConfig({
  envDir: '..',
  plugins: [{
    name: 'hello-lang-local-cross-origin-isolation',
    configureServer: installCrossOriginHeaders,
    configurePreviewServer: installCrossOriginHeaders,
  }, {
    name: 'hello-lang-example-evidence',
    configureServer(server) {
      // 示例、断言和镜像锁位于 Vite 的 docs/ 根目录外。
      server.watcher.add([demos, localPath('../scripts/'), localPath('../.env.versions')])
    },
    hotUpdate({ type, file, modules }) {
      // VitePress 的数据加载器处理已有文件的修改。初次采集和移除记录也会改变结果。
      if (type === 'update' || !file.startsWith(demos) || !file.endsWith('.example.json')) return
      const loaders = this.environment.moduleGraph.getModulesByFile(outputs)
      if (loaders?.size) return [...new Set([...modules, ...loaders])]
    },
  }],
  server: {
    headers: crossOriginIsolationHeaders,
  },
  preview: {
    headers: crossOriginIsolationHeaders,
  },
})
