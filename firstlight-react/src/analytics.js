// Analytics: Google Analytics 4 (gtag.js) and Mixpanel, each switched on by its own env var, read at build time by Vite: locally
// from .env (see .env.example), on the live site from the Cloudflare Pages project's variables (Settings → Variables and
// Secrets), since Pages builds from GitHub and never sees a local .env. No ID / token → that tool stays off. Both load only in
// production builds, so `vite` dev and the ngrok tunnel never show up in the reports. All four pages (index, terms, privacy,
// ads) go through main.jsx, so one import there covers the site. track() sends every event to whichever of the two is on, under the
// same name and params, so the GA and Mixpanel reports line up.
import { useEffect } from 'react'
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
// opts.beacon: the page is being left (pagehide / tab hidden) — both tools then send with sendBeacon, which outlives the page.
export const track = (name, params, opts) => {
  if (window.gtag) window.gtag('event', name, opts?.beacon ? { ...params, transport_type: 'beacon' } : params)
  if (mixpanel) mixpanel.track(name, params, opts?.beacon ? { transport: 'sendBeacon' } : undefined)
  else if (mpQueue) mpQueue.push([name, params])
}

// Film watching (2027-01-02, user: "kitna video dekha, kahan chhoda, funnel mein dikhe"). For a film playing with sound — the home
// deck's clicked frame, every Lightbox — `film_progress` once each at 25 / 50 / 75 / 100 % (property `percent`), and one `film_stop`
// when the visitor leaves it (closes the player, clicks another film, scrolls on, hides the tab, leaves the page) with the furthest
// point reached: `watched_seconds`, `percent`, `duration`, `completed`. Callers pass film = null while only the muted loop preview
// plays, so previews never count. A new source in the same <video> (the stream replacing the clip) starts the count afresh; a film
// that never got going (max 0) sends no stop. Mixpanel funnel: film_play → film_progress (percent = 100) → generate_lead;
// film_stop broken down by `film` gives each film's average watch % and drop-off point. GA: register `film` and `percent` as
// custom dimensions (Admin → Custom definitions) to see them in its reports.
export const useFilmProgress = (ref, film, from) => {
  useEffect(() => {
    const v = ref.current
    if (!film || !v) return
    const st = { max: 0, dur: 0, sent: new Set(), stopped: false }
    const pct = () => (st.dur > 0 ? Math.min(100, Math.round((st.max / st.dur) * 100)) : 0)
    const mark = (m) => { if (!st.sent.has(m)) { st.sent.add(m); track('film_progress', { film, from, percent: m, duration: Math.round(st.dur) }) } }
    const onTime = () => {
      if (isFinite(v.duration) && v.duration > 0) st.dur = v.duration
      if (v.currentTime > st.max) st.max = v.currentTime
      const p = pct(); for (const m of [25, 50, 75]) if (p >= m) mark(m)
    }
    const onEnded = () => { if (st.dur) st.max = st.dur; mark(100) }
    const onNew = () => { st.max = 0; st.dur = 0; st.sent.clear() } // the element got a new source: count from its start
    const stop = (beacon) => {
      if (st.stopped || !(st.max > 0)) return
      st.stopped = true
      track('film_stop', { film, from, watched_seconds: Math.round(st.max), percent: pct(), duration: Math.round(st.dur), completed: st.sent.has(100) }, beacon ? { beacon: true } : undefined)
    }
    const onHide = () => { if (document.visibilityState === 'hidden') stop(true) }
    const onGone = () => stop(true)
    v.addEventListener('timeupdate', onTime); v.addEventListener('ended', onEnded); v.addEventListener('emptied', onNew)
    document.addEventListener('visibilitychange', onHide); addEventListener('pagehide', onGone)
    return () => {
      v.removeEventListener('timeupdate', onTime); v.removeEventListener('ended', onEnded); v.removeEventListener('emptied', onNew)
      document.removeEventListener('visibilitychange', onHide); removeEventListener('pagehide', onGone)
      stop(false)
    }
  }, [ref, film, from])
}

// Section views (user, 2026-12-02: "har section pe add karna"): one `section_view` event the first time each <section id> reaches
// the middle band of the screen, with `section` = a readable name (the ids are layout names). GA's own scroll event only fires
// at 90 % of the page, so this is what shows how far down people get. Register `section` as an event-scoped custom
// dimension in GA (Admin → Custom definitions) to break the event down per section in the reports; Mixpanel breaks it down
// by the property as it is. Called once per page: App.jsx (the landing page) and AdStudio.jsx.
const SECTION_NAMES = { call: 'hero', work: 'work', craft: 'clients', team: 'team', 'wrap-sec': 'contact', legal: 'legal', screening: 'ad films', movies: 'movies' }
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
