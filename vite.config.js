import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ['API_PROXY_TARGET', 'CONTACT_PORT', 'PORT'])

  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        '/api': {
          target: env.API_PROXY_TARGET || `http://127.0.0.1:${env.CONTACT_PORT || env.PORT || 3001}`,
          changeOrigin: true,
        },
      },
    },
  }
})
