import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The preview hostname is issued per cloud workspace. If the workspace is
// recreated with a new hostname, update PREVIEW_HOSTS below.
const PREVIEW_HOSTS = [
  'o7c9kcxre6-3000.agent37.app',
  'pv-290ca3728422-a37l-e52f2adf-83b4-4381-b547-c6e3d82e3393.freebuff.site',
]

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    allowedHosts: [...PREVIEW_HOSTS, 'localhost', '127.0.0.1'],
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: [...PREVIEW_HOSTS, 'localhost', '127.0.0.1'],
  },
})
