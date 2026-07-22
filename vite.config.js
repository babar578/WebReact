import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const publishOutDir = path.resolve(__dirname, '../../publish/Web Publish')

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  // Default http://localhost:5157 — both VS launch profiles expose this port.
  // Override in .env with VITE_API_PROXY_TARGET if your API runs elsewhere.
  const apiProxyTarget = env.VITE_API_PROXY_TARGET || 'https://localhost:7014'

  return {
    plugins: [react()],
    build: {
      outDir: publishOutDir,
      emptyOutDir: true,
    },
    server: {
      // Proxy API calls to the bmSmartX backend during development.
      // A 502 here means the proxy could not reach the API (backend not running / wrong port).
      proxy: {
        '/api': {
          target: apiProxyTarget,
          changeOrigin: true,
          secure: false,
        },
      },
    },
  }
})
