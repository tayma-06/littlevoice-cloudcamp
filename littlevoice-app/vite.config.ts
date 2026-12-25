import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.littlevoice/**', '**/*.sqlite*'] },
    // Keep the browser's Host header so the API can check the request Origin.
    proxy: {
      '/api': {
        target: process.env.LITTLEVOICE_API_URL || 'http://127.0.0.1:4173',
        changeOrigin: false,
      },
    },
  },
})
