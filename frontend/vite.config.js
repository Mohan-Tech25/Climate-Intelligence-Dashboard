import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Vite config: dev server proxies /api to the Flask backend so the
// frontend never hardcodes localhost:5000 in fetch calls -- the same
// relative /api path works in dev (proxied) and in prod (same-origin
// or VITE_API_BASE_URL override).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: process.env.VITE_BACKEND_URL || 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
})
