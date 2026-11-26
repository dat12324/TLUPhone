import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import siteConfig from './src/data/siteConfig.js'

const siteMetadata = {
  SITE_ICON_TYPE: siteConfig.favicon.type,
  SITE_ICON_URL: siteConfig.favicon.url,
  SITE_DESCRIPTION: siteConfig.description,
  SITE_TITLE: siteConfig.title,
}

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'site-metadata',
      transformIndexHtml: {
        order: 'pre',
        handler: html => html.replace(/%(SITE_[A-Z_]+)%/g, (match, key) =>
          siteMetadata[key]?.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;') ?? match
        ),
      },
    },
  ],
  server: {
    port: 3000,
    strictPort: true,
    open: true,
  },
})
