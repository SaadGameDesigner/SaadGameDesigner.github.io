import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'

const cloudPreviewHost = process.env.PORTFOLIO_PREVIEW_HOST

export default defineConfig({
  base: './',
  plugins: [{
    name: 'portfolio-resume',
    apply: 'build',
    generateBundle() {
      const fileName = 'assets/Resume/Saad_Ahmed_Game_Designer.pdf'
      this.emitFile({ type: 'asset', fileName, source: readFileSync(fileName) })
    }
  }],
  build: { rollupOptions: { input: ['index.html', 'project.html', 'resume.html'] } },
  preview: {
    allowedHosts: cloudPreviewHost ? [cloudPreviewHost] : [],
  },
})
