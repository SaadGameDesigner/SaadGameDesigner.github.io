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
  build: {
    rollupOptions: {
      input: ['index.html', 'project.html', 'resume.html'],
      output: {
        // Keep renderer code cacheable when the portfolio models change.
        manualChunks(id) {
          if (id.includes('/three/build/three.core.js')) return 'three-core'
          if (id.includes('/three/build/three.module.js')) return 'three-renderer'
        }
      }
    }
  },
  preview: {
    allowedHosts: cloudPreviewHost ? [cloudPreviewHost] : [],
  },
})
