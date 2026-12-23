import { fileURLToPath, URL } from 'node:url'

import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [vue(), vueDevTools()],
  server: {
    // En desarrollo la API se sirve desde el mismo origen (/api) para que viaje la cookie del refresh.
    proxy: {
      '/api': {
        target: loadEnv(mode, process.cwd()).VITE_API_PROXY_TARGET || 'https://localhost:7017',
        changeOrigin: true,
        secure: false, // acepta el certificado de desarrollo de .NET
      },
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      'devextreme/ui': 'devextreme/esm/ui',
    },
  },
}))
