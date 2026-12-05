import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  logLevel: 'info',
  server: {
    port: 3000,
    host: true
  }
})