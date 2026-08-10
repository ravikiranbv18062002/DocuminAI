import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// See README.md in this folder for what each setting does.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
})
