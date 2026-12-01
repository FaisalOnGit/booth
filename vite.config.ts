import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import basicSsl from '@vitejs/plugin-basic-ssl'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    basicSsl({
      name: 'brutal-booth',
      domains: ['localhost', '192.168.0.78', '192.168.100.2'],
    }),
  ],
  server: {
    host: true,
    port: 5173,
  },
})
