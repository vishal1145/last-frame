// SEO structured data (JSON-LD). Organization + WebSite are static in each page's <head> (index.html / ads.html), so they
// are crawlable with no script. This module adds one VideoObject per film once the catalog has loaded, so Google can list the
// films as video results (name, description, thumbnail, length, upload date). One <script data-ld="videos"> per page, rewritten
// when the films change. The prerender step (scripts/prerender.mjs) snapshots the DOM, so this JSON-LD lands in the static HTML too.
const SITE = 'https://lastframe.studio'
const abs = (u) => (!u ? u : /^https?:\/\//.test(u) ? u : SITE + (u.startsWith('/') ? u : '/' + u))

// seconds (or a mm:ss / hh:mm:ss timecode) -> ISO 8601 duration, e.g. 19 -> "PT19S", "01:30" -> "PT1M30S"
const isoDuration = (secs, tc) => {
  const s = secs || (tc ? tc.split(':').reduce((a, n) => a * 60 + (+n || 0), 0) : 0)
  if (!s) return undefined
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60
  return `PT${h ? h + 'H' : ''}${m ? m + 'M' : ''}${r}S`
}

const videoLd = (f) => {
  const year = (f.meta && /\b(20\d\d)\b/.exec(f.meta)?.[1]) || '2026' // the catalog carries the year, not an exact date
  const o = {
    '@type': 'VideoObject',
    name: f.title,
    description: `${f.title} — ${(f.kind || f.cat || 'ad film').toLowerCase()} by Last Frame Studio.`,
    thumbnailUrl: abs(f.poster),
    uploadDate: `${year}-01-01`,
  }
  const d = isoDuration(f.durationSeconds, f.tc)
  if (d) o.duration = d
  if (f.full || f.clip) o.contentUrl = abs(f.full || f.clip)
  return o
}

// Build VideoObject JSON-LD from the loaded films and put it in <head>; a no-op until films arrive.
export const injectVideoLd = (films) => {
  if (typeof document === 'undefined' || !films || !films.length) return
  const data = films.map(videoLd).filter((v) => v.name && v.thumbnailUrl)
  if (!data.length) return
  let el = document.querySelector('script[data-ld="videos"]')
  if (!el) {
    el = document.createElement('script')
    el.type = 'application/ld+json'
    el.dataset.ld = 'videos'
    document.head.appendChild(el)
  }
  el.textContent = JSON.stringify(data.length === 1 ? data[0] : data)
}
