import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { z } from 'zod'
export default defineConfig(({ mode }) => {
  const { API_TARGET } = z
    .object({
      API_TARGET: z
        .url({ protocol: /^https?$/ })
        .default('http://127.0.0.1:3000'),
    })
    .parse(loadEnv(mode, process.cwd(), 'API_TARGET'))
  return {
    plugins: [react()],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: { proxy: { '/api': API_TARGET } },
  }
})
