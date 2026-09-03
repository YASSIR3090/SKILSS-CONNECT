// vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    open: true, // Fungua browser kiotomatiki
    port: 5173, // Tumia port ya Vite
    host: true, // Inaruhusu ku-expose kwenye network
    allowedHosts: [
      'localhost',
      '127.0.0.1',
      '.ngrok-free.dev', // Inaruhusu domains zote za ngrok
      'monsieur-expert-marry.ngrok-free.dev' // Link yako ya backend
    ],
    proxy: {
      '/api': {
        target: 'https://monsieur-expert-marry.ngrok-free.dev', // Backend yako
        changeOrigin: true,
        secure: false,
      }
    }
  }
})
