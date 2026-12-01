import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
export default defineConfig({
  base: '/menu-qr-restaurante/',
  plugins: [react(), tailwindcss()],
})
