import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    strictPort: false,
    host: '127.0.0.1',
    hmr: {
      port: 3000,
      host: '127.0.0.1'
    }
  }
})









