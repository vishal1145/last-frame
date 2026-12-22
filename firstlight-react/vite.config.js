import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const ngrokHosts = ['.ngrok-free.app', '.ngrok-free.dev', '.ngrok.app', '.ngrok.dev']

// /terms and /privacy without ".html": Cloudflare serves them that way in production (and redirects the .html form);
// this makes the dev and preview servers do the same
const cleanUrls = () => {
  const mw = (req, _res, next) => { const [path, q] = req.url.split('?'); if (path === '/terms' || path === '/privacy') req.url = path + '.html' + (q ? '?' + q : ''); next() }
  return { name: 'clean-urls', configureServer: (s) => { s.middlewares.use(mw) }, configurePreviewServer: (s) => { s.middlewares.use(mw) } }
}

export default defineConfig({
  plugins: [react(), cleanUrls()],
  build: {
    rollupOptions: { input: ['index.html', 'terms.html', 'privacy.html'] },
  },
  // Allow any ngrok tunnel host (leading dot = all subdomains),
  // so the free-tier URL changing on each restart doesn't break dev.
  server: { allowedHosts: ngrokHosts },
  preview: { allowedHosts: ngrokHosts },
})
