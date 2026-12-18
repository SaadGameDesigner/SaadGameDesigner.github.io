import { defineConfig } from 'vite'

const cloudPreviewHost = process.env.PORTFOLIO_PREVIEW_HOST

export default defineConfig({
  base: './',
  build: { rollupOptions: { input: ['index.html', 'project.html'] } },
  preview: {
    allowedHosts: cloudPreviewHost ? [cloudPreviewHost] : [],
  },
})
