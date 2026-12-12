import { defineConfig } from 'vite'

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
  }],
  server: {
    headers: crossOriginIsolationHeaders,
  },
  preview: {
    headers: crossOriginIsolationHeaders,
  },
})
