import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: Number(process.env.PORT) || 5173,
    proxy: { '/api': 'http://127.0.0.1:8787' }, // the backend, so the sign-in cookie stays on one origin
  },
})
