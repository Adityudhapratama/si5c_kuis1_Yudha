import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

const frontendRoot = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig(({ mode }) => {
  const frontendEnv = loadEnv(mode, frontendRoot, '')
  const backendEnv = loadEnv(mode, path.resolve(frontendRoot, '..'), 'API_KEY')
  const apiKey = backendEnv.API_KEY

  return {
    devtools: { apply: 'serve' },
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target: frontendEnv.API_PROXY_TARGET || 'http://localhost:3000',
          changeOrigin: true,
          rewrite: (requestPath) => requestPath.replace(/^\/api/, ''),
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyRequest, request) => {
              const isPodcastWrite = ['POST', 'PUT', 'DELETE'].includes(request.method)
                && request.url.startsWith('/api/podcasts')
              if (apiKey && isPodcastWrite) {
                proxyRequest.setHeader('x-api-key', apiKey)
              }
            })
          },
        },
      },
    },
  }
})
