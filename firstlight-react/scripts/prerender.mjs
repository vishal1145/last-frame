// Prerender: snapshot each built page so its headings, text and links are in the HTML before any script runs (SEO).
//
// Run it AFTER `vite build`, before deploying dist:
//   VITE_API_URL=https://api.lastframe.studio npm run build && npm run prerender
//   npx wrangler pages deploy dist --project-name lastframe --branch main
//
// How it works: it serves the freshly built dist, opens each page in headless Chrome with prefers-reduced-motion (so the
// cinematic intro is skipped and the settled content renders straight away), waits for the catalog to load, then writes the
// rendered HTML back over the page's file in dist. The page keeps its module <script>, so on a real visit React boots and takes
// over exactly as before — nothing about the live app changes. Needs puppeteer-core + a local Chrome (not available on the
// Cloudflare CI builder), which is why this is a separate local step and not part of `npm run build`.
import { createServer } from 'node:http'
import { readFile, writeFile, stat } from 'node:fs/promises'
import { join, extname, resolve } from 'node:path'
import puppeteer from 'puppeteer-core'

const DIST = resolve('dist')
const PORT = 5099
const CHROME = process.env.PUPPETEER_EXECUTABLE_PATH || '/usr/bin/google-chrome'
// route -> file in dist (Cloudflare serves the extensionless URLs this way in production)
const ROUTES = { '/': 'index.html', '/ads': 'ads.html', '/movies': 'movies.html', '/terms': 'terms.html', '/privacy': 'privacy.html' }
const WAIT_FOR = { '/': '#work', '/ads': '#screening', '/movies': '#movies' }

const TYPES = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.ico': 'image/x-icon',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.woff2': 'font/woff2', '.woff': 'font/woff',
  '.xml': 'application/xml', '.txt': 'text/plain', '.m3u8': 'application/vnd.apple.mpegurl',
}

const serveFile = async (res, file) => {
  try {
    const body = await readFile(file)
    res.writeHead(200, { 'Content-Type': TYPES[extname(file).toLowerCase()] || 'application/octet-stream' })
    res.end(body)
  } catch {
    res.writeHead(404); res.end('not found')
  }
}

const server = createServer((req, res) => {
  const path = decodeURIComponent(req.url.split('?')[0])
  if (ROUTES[path]) return serveFile(res, join(DIST, ROUTES[path]))
  return serveFile(res, join(DIST, path.replace(/^\/+/, '')))
})

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const run = async () => {
  await stat(join(DIST, 'index.html')) // fails loudly if dist isn't built yet
  await new Promise((r) => server.listen(PORT, r))
  // --disable-web-security: this throwaway local browser can then read the live catalog (api.lastframe.studio), whose CORS
  // only allows the real origin; without it /ads would snapshot empty. It never touches a browser the user browses in.
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-web-security', '--disable-features=IsolateOrigins,site-per-process'] })
  let wrote = 0
  try {
    for (const [route, file] of Object.entries(ROUTES)) {
      const page = await browser.newPage()
      await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
      await page.evaluateOnNewDocument(() => { try { localStorage.setItem('lf-intro-seen', '1') } catch {} })
      await page.setViewport({ width: 1280, height: 900 })
      // let the catalog (api.lastframe.studio) load so the films render and their VideoObject JSON-LD is written; keep the
      // real analytics endpoints from receiving prerender hits
      await page.setRequestInterception(true)
      page.on('request', (r) => (/googletagmanager|google-analytics|mixpanel\.com/.test(r.url()) ? r.abort() : r.continue()))
      await page.goto(`http://localhost:${PORT}${route}`, { waitUntil: 'networkidle2', timeout: 60000 })
      if (WAIT_FOR[route]) await page.waitForSelector(WAIT_FOR[route], { timeout: 15000 }).catch(() => {})
      // give the film cards + injected JSON-LD a moment to settle
      await page.waitForSelector('script[data-ld="videos"]', { timeout: 8000 }).catch(() => {})
      await sleep(1200)
      // Move the rendered content out of #root into an off-screen, media-free fallback and leave #root empty. A crawler reads
      // the headings, text and links from the HTML; a real visitor sees #root empty exactly as today, so the live app (and its
      // intro) renders with no flash of this snapshot. main.jsx removes the fallback the moment it boots. The JSON-LD lives in
      // <head>, so it is untouched.
      const { html, textLen } = await page.evaluate(() => {
        const root = document.getElementById('root')
        const textLen = ((root && root.innerText) || '').replace(/\s+/g, ' ').trim().length
        if (root && root.children.length) {
          const seo = document.createElement('div')
          seo.id = 'seo-prerender'
          seo.setAttribute('aria-hidden', 'true')
          seo.setAttribute('style', 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0;margin:-1px;padding:0')
          while (root.firstChild) seo.appendChild(root.firstChild)
          root.parentNode.insertBefore(seo, root.nextSibling)
          seo.querySelectorAll('img, video, source, canvas, iframe, svg, style').forEach((n) => n.remove())
        }
        document.documentElement.classList.remove('js') // restore the original <html>; main.jsx adds it back at runtime
        return { html: '<!doctype html>\n' + document.documentElement.outerHTML, textLen }
      })
      await page.close()
      if (textLen < 300) { console.warn(`  ${route} -> only ${textLen} chars of text, keeping the built file`); continue }
      await writeFile(join(DIST, file), html)
      wrote++
      console.log(`  ${route} -> ${file}  (${Math.round(html.length / 1024)} KB, ${textLen} chars of text)`)
    }
  } finally {
    await browser.close()
    server.close()
  }
  console.log(`prerendered ${wrote}/${Object.keys(ROUTES).length} pages`)
  if (!wrote) process.exitCode = 1
}

run().catch((e) => { console.error('prerender failed:', e.message); server.close(); process.exit(1) })
