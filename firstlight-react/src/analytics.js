// Analytics: Google Analytics 4 (gtag.js) and Mixpanel, each switched on by its own env var, read at build time by Vite: locally
// from .env (see .env.example), on the live site from the Cloudflare Pages project's variables (Settings → Variables and
// Secrets), since Pages builds from GitHub and never sees a local .env. No ID / token → that tool stays off. Both load only in
// production builds, so `vite` dev and the ngrok tunnel never show up in the reports. All four pages (index, terms, privacy,
// ads) go through main.jsx, so one import there covers the site. track() sends every event to whichever of the two is on, under the
// same name and params, so the GA and Mixpanel reports line up.
const GA_ID = import.meta.env.VITE_GA_ID
const MP_TOKEN = import.meta.env.VITE_MIXPANEL_TOKEN
const GA_ON = !!GA_ID && import.meta.env.PROD
// VITE_MIXPANEL_IN_DEV=1 in .env also sends from `npm run dev` (port 5173), for checking events while building. Those events
// land in the same project, so turn it back off when done (or filter them out by Current URL containing localhost).
const MP_ON = !!MP_TOKEN && (import.meta.env.PROD || import.meta.env.VITE_MIXPANEL_IN_DEV === '1')

if (GA_ON) {
  window.dataLayer = window.dataLayer || []
  // gtag must push the Arguments object itself (not an array): that is the shape the GA library reads
  window.gtag = function () { window.dataLayer.push(arguments) }
  window.gtag('js', new Date())
  window.gtag('config', GA_ID)
  const s = document.createElement('script')
  s.async = true
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID)
  document.head.appendChild(s)
}

// Mixpanel (2026-12-02). The project lives on Mixpanel's EU data centre (eu.mixpanel.com), hence api-eu: the default US host
// silently drops its events. The SDK is a separate ~140 KB (gzipped) chunk, imported only when there is a token (Vite drops the
// chunk from builds without one); events sent before it arrives wait in `mpQueue`. track_pageview sends `$mp_web_page_view` on
// each page open, the counterpart of GA's page_view. The SDK honours the browser's Do Not Track setting (the privacy page says so).
let mixpanel = null
let mpQueue = MP_ON ? [] : null
if (MP_ON) {
  import('mixpanel-browser').then(({ default: mp }) => {
    mp.init(MP_TOKEN, { api_host: 'https://api-eu.mixpanel.com', track_pageview: true, persistence: 'localStorage' })
    mixpanel = mp
    mpQueue.splice(0).forEach(([name, params]) => mp.track(name, params))
    mpQueue = null
  }).catch(() => { mpQueue = null }) // ad blocker refused the chunk: carry on without Mixpanel
}

// Send an event to every analytics tool that is on; a no-op when none is. GA names: https://support.google.com/analytics/answer/9267735
export const track = (name, params) => {
  if (window.gtag) window.gtag('event', name, params)
  if (mixpanel) mixpanel.track(name, params)
  else if (mpQueue) mpQueue.push([name, params])
}

// Section views (user, 2026-12-02: "har section pe add karna"): one `section_view` event the first time each <section id> reaches
// the middle band of the screen, with `section` = a readable name (the ids are layout names). GA's own scroll event only fires
// at 90 % of the page, so this is what shows how far down people get. Register `section` as an event-scoped custom
// dimension in GA (Admin → Custom definitions) to break the event down per section in the reports; Mixpanel breaks it down
// by the property as it is. Called once per page: App.jsx (the landing page) and AdStudio.jsx.
const SECTION_NAMES = { call: 'hero', work: 'work', craft: 'clients', team: 'team', 'wrap-sec': 'contact', legal: 'legal', screening: 'ad films' }
export const watchSections = () => {
  if (!(GA_ON || MP_ON) || typeof IntersectionObserver === 'undefined') return () => {}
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
