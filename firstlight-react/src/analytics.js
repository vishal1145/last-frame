// Google Analytics 4 (gtag.js). The Measurement ID comes from the VITE_GA_ID env var at build time: locally from .env (see
// .env.example), on the live site from the Cloudflare Pages project's variables (Settings → Variables and Secrets), since
// Pages builds from GitHub and never sees a local .env. No ID → no analytics. It loads only in production builds, so `vite`
// dev and the ngrok tunnel never show up in the reports. All three pages (index, terms, privacy) go through main.jsx, so
// one import there covers the site.
const ID = import.meta.env.VITE_GA_ID

if (ID && import.meta.env.PROD) {
  window.dataLayer = window.dataLayer || []
  // gtag must push the Arguments object itself (not an array): that is the shape the GA library reads
  window.gtag = function () { window.dataLayer.push(arguments) }
  window.gtag('js', new Date())
  window.gtag('config', ID)
  const s = document.createElement('script')
  s.async = true
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ID)
  document.head.appendChild(s)
}

// Send a GA event; a no-op when analytics is not loaded. Names: https://support.google.com/analytics/answer/9267735
export const track = (name, params) => { if (window.gtag) window.gtag('event', name, params) }

// Section views (user, 2026-12-02: "har section pe add karna"): one `section_view` event the first time each <section id> reaches
// the middle band of the screen, with `section` = a readable name (the ids are layout names). GA's own scroll event only fires
// at 90 % of the page, so this is what shows how far down people get. Register `section` as an event-scoped custom
// dimension in GA (Admin → Custom definitions) to break the event down per section in the reports.
const SECTION_NAMES = { call: 'hero', work: 'work', craft: 'clients', 'wrap-sec': 'contact', legal: 'legal' }
export const watchSections = () => {
  if (!window.gtag || typeof IntersectionObserver === 'undefined') return () => {}
  const seen = new Set()
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return
    io.unobserve(e.target)
    const name = SECTION_NAMES[e.target.id] || e.target.id
    if (seen.has(name)) return
    seen.add(name)
    track('section_view', { section: name })
  }), { rootMargin: '-35% 0px -35% 0px', threshold: 0 }) // "in the middle 30 % of the viewport", so very tall sections count too
  document.querySelectorAll('section[id]').forEach((sec) => io.observe(sec))
  return () => io.disconnect()
}
