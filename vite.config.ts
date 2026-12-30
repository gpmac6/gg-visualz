import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { theme } from './src/config/theme.ts'
import { site } from './src/config/site.ts'

/**
 * On GitHub Pages the site lives at https://<user>.github.io/<repo>/, so all
 * asset paths need that prefix. The deploy workflow sets BASE_PATH
 * automatically; with a custom domain it becomes "/".
 */
const base = (process.env.BASE_PATH || '/').replace(/\/?$/, '/')

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** Injects brand colours, fonts and default SEO tags from src/config into index.html */
function ggHtml(): Plugin {
  return {
    name: 'gg-visualz-html',
    transformIndexHtml(html) {
      const c = theme.colors
      const vars = `:root{--gg-black:${c.black};--gg-charcoal:${c.charcoal};--gg-white:${c.white};--gg-accent:${c.accent};--gg-muted:${c.muted};--gg-font-display:${theme.fonts.display};--gg-font-body:${theme.fonts.body};--gg-grain:${theme.grain}}`
      return html
        .replace('<!--GG_THEME-->', `<style id="gg-theme">${vars}</style>`)
        .replaceAll('%GG_TITLE%', esc(site.seo.title))
        .replaceAll('%GG_DESCRIPTION%', esc(site.seo.description))
        .replaceAll('%GG_NAME%', esc(site.brand.name))
        .replaceAll('%GG_COLOR%', c.black)
    },
  }
}

export default defineConfig({
  base,
  plugins: [react(), tailwindcss(), ggHtml()],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three') || id.includes('@react-three')) return 'three'
          if (id.includes('node_modules/motion') || id.includes('framer-motion')) return 'motion'
          if (id.includes('node_modules/react') || id.includes('react-router') || id.includes('scheduler')) return 'react'
        },
      },
    },
  },
})
