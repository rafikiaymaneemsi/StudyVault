import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      fs: fileURLToPath(new URL('./src/empty.ts', import.meta.url)),
      path: fileURLToPath(new URL('./src/empty.ts', import.meta.url)),
      crypto: fileURLToPath(new URL('./src/empty.ts', import.meta.url)),
    }
  },
  optimizeDeps: {
    exclude: []
  },
  build: {
    target: 'es2022'
  }
})
