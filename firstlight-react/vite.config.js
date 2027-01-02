import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const ngrokHosts = ['.ngrok-free.app', '.ngrok-free.dev', '.ngrok.app', '.ngrok.dev']

// the site's other pages, one HTML entry each (plus index.html)
const PAGES = ['terms', 'privacy', 'ads', 'movies'] // 2027-01-02: /movies, the films room (AdStudio.jsx page="movies")

// /terms, /privacy, /ads, /movies without ".html": Cloudflare serves them that way in production (and redirects the .html form);
// this makes the dev and preview servers do the same
const cleanUrls = () => {
  const mw = (req, _res, next) => { const [path, q] = req.url.split('?'); if (PAGES.includes(path.slice(1))) req.url = path + '.html' + (q ? '?' + q : ''); next() }
  return { name: 'clean-urls', configureServer: (s) => { s.middlewares.use(mw) }, configurePreviewServer: (s) => { s.middlewares.use(mw) } }
}

export default defineConfig({
  plugins: [react(), cleanUrls()],
  build: {
    rollupOptions: { input: ['index.html', ...PAGES.map((p) => `${p}.html`)] },
  },
  // Allow any ngrok tunnel host (leading dot = all subdomains),
  // so the free-tier URL changing on each restart doesn't break dev.
  server: { allowedHosts: ngrokHosts },
  preview: { allowedHosts: ngrokHosts },
})
