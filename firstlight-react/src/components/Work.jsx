import React, { useEffect, useRef, useState } from 'react'
import { wa, waLead, WA_MSG, WA_ICON } from './Nav.jsx'
import { workShown as fallbackFilms, CONCEPT_FILMS } from '../data.js'
import { API, useCatalog, useWorkFilms, startPlayback } from '../api.js'
import { injectVideoLd } from '../seo.js'
import { STREAM } from '../video.js' // how this browser plays a stream ('js' / 'native'); null = it cannot, so the film plays as its single file

// One film frame. The open frame plays its clip; on touch devices clips play while in view. No native video controls.
// `remote` = this film's entry on the video server, when the site is built with one and the server can stream it (else undefined);
// `asking` = the server has not answered yet which films it has
function Frame({ p, i, open, after, d, playing, onOpen, remote, asking }) {
  const vid = useRef(null)
  const [broken, setBroken] = useState(false)
  // 2026-12-09 (manager: "load each [video] only when it scrolls into view"): until the card is within ~600px of the screen its loop is
  // not fetched at all - only the poster shows
  const [near, setNear] = useState(false)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const v = vid.current
    if (!v) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: '600px 0px' })
    const visibilityIo = new IntersectionObserver(([e]) => setVisible(e.isIntersecting && e.intersectionRatio >= .5), { threshold: [0, .5] })
    io.observe(v)
    visibilityIo.observe(v)
    return () => { io.disconnect(); visibilityIo.disconnect() }
  }, [])
  // A film shot for phones (taller than wide) is spotted from the video's own size, nothing is marked by hand, and the reel
  // follows its shape (styles.css, `.frame.tall`): 2026-12-08, manager: "jab mobile wali video chale to baki video chhoti ho
  // jaye, aur desktop [video] to unke according rahe" - opened, a vertical film stands upright and whole in a 9:16 frame with
  // the other films as thin strips beside it; a wide film opens wide as before. Phones show it as an upright card.
  // (Earlier the same day wide screens played a re-cropped 16:9 cut, `p.wide` in data.js; the files are kept, nothing reads them.)
  const [tall, setTall] = useState(!!(p.width && p.height) && p.height > p.width) // the catalog gives the shape, so a vertical film sizes the deck right without loading its clip
  const measure = (e) => { const v = e.currentTarget; if (v.videoWidth && v.videoHeight) setTall(v.videoHeight > v.videoWidth) }
  const f = p
  // What the <video> is showing: the silent loop ('clip'), or the clicked film - streamed from the video server ('js' / 'native', see
  // STREAM above) or, without a server or when streaming fails, as its one MP4 file ('mp4').
  // 2026-12-17: streaming is back, now from the video server (../server) and only when the site is built with VITE_API_URL. Without it
  // nothing here runs and a click plays `full`, as it has since 2026-12-09. (The 2026-12-08 stream files in video-originals/hls-off/ are not used.)
  const [stream, setStream] = useState(null) // the stream's address, once the server has answered "press play"
  const [noStream, setNoStream] = useState(false) // streaming is not possible for this film here: play the single file
  // Decided once, when the film is clicked. A click that comes before the server has said which films it has waits for that answer
  // (a moment) instead of starting the single file and then jumping to the stream halfway.
  const wantStream = playing && (!!remote || asking) && !!STREAM && !noStream
  useEffect(() => {
    if (!wantStream || stream || !remote) return
    let live = true
    startPlayback(remote.id).then((pb) => { if (live) pb?.manifestUrl ? setStream(pb.manifestUrl) : setNoStream(true) })
    return () => { live = false }
  }, [wantStream, stream, remote])
  // while the server is being asked (a moment), the loop keeps showing
  const how = !playing ? 'clip' : wantStream ? (stream ? STREAM : 'clip') : f.full ? 'mp4' : 'clip'
  const src = how === 'clip' ? f.clip : how === 'native' ? stream : how === 'mp4' ? f.full : undefined // 'js': hls.js sets it
  // 2026-12-29 (reviewer: "load only the first film's video at start, each other when it comes into view"): the pinned deck sits
  // right under the hero, so the old 600px "near" test pulled every film's clip at once (~15 MB). Fetch a film's clip only when
  // it is the open one (it plays its loop) or it is being streamed on a click; the rest show just their poster until opened.
  const load = playing || (open && near)
  // Fragrance's card plays its own film with sound only when the SAME file is its loop and its full (the built-in
  // fallback). From the video server the loop is a muted preview and the full streams on click, like every film.
  const autoAudio = f.title === 'Fragrance Film' && f.clip === f.full && open && visible && !playing
  useEffect(() => {
    if (how !== 'js') return
    const v = vid.current
    let hls = null, dead = false
    import('hls.js').then(({ default: Hls }) => { // fetched only when a film is first streamed
      if (dead) return
      if (!Hls.isSupported()) { setNoStream(true); return }
      hls = new Hls({ capLevelToPlayerSize: true }) // never fetch a bigger picture than the frame can show
      hls.on(Hls.Events.ERROR, (_, e) => { if (e.fatal) { hls.destroy(); hls = null; setNoStream(true) } })
      hls.on(Hls.Events.MANIFEST_PARSED, () => { v.muted = false; v.play().catch(() => {}) })
      hls.loadSource(stream)
      hls.attachMedia(v)
    }).catch(() => setNoStream(true))
    return () => { dead = true; if (hls) hls.destroy() }
  }, [how, stream])
  useEffect(() => {
    const v = vid.current
    if (!v) return
    if (f.title === 'Fragrance Film' && f.clip === f.full && !playing) {
      v.muted = !autoAudio
      if (!autoAudio) { v.pause(); return }
      v.currentTime = 0
      v.play().catch(() => {
        // Most browsers reject audible autoplay until the visitor interacts with the page.
        v.muted = true
        v.play().catch(() => {})
      })
      return
    }
    v.muted = !playing
    if ((open && near) || playing) v.play().catch(() => {}); else v.pause()
  }, [open, playing, how, near, autoAudio, f.title])
  // 2026-12-09 (user: "jaise desktop me dikh raha hai waise mobile me bhi dikhe"): phones now use the same deck as desktop, so only the open
  // film's loop plays there too (before, every card in view played)
  // no native controls anywhere: while a film plays, tapping it pauses / resumes it silently
  const toggle = () => { const v = vid.current; if (!v) return; if (v.paused) v.play().catch(() => {}); else v.pause() }
  const handleClick = () => {
    if (playing) return toggle()
    // Fragrance uses the same file for its preview and full film. Start it unmuted
    // inside the click gesture so browsers don't block audio until a second click.
    const v = vid.current
    if (f.clip && f.clip === f.full && v) { v.muted = false; v.play().catch(() => {}) }
    onOpen(i)
  }
  return (
    <div role="button" tabIndex={0} className={'frame' + (open ? ' open' : '') + (playing ? ' playing' : '') + (tall ? ' tall' : '')} style={{ '--d': d, '--sh': after ? '30px' : '-30px' }}
         onClick={handleClick} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleClick() } }} aria-label={`Play ${p.title}`}>
      {p.clip && !broken
        ? <video ref={vid} className="art" src={load ? src : undefined} poster={(near && f.poster) || undefined} muted={!playing && !autoAudio} loop={how === 'clip' && !autoAudio} playsInline preload={load ? 'metadata' : 'none'} onLoadedMetadata={measure} onError={() => { if (how === 'native') setNoStream(true); else if (how !== 'js') setBroken(true) }} aria-hidden={!playing} aria-label={`${p.title}, ${p.kind.toLowerCase()} by Last Frame Studio`} />
        : <span className="art" style={{ background: p.art }} aria-hidden="true"></span>}
      <span className="fside" aria-hidden="true">{p.title}</span>
      <span className="fmeta">
        {/* 2026-12-30: a server film carries its own chip (ticked in the admin); the title list only serves the built-in fallback films */}
        {(p.id != null ? p.concept : CONCEPT_FILMS.includes(p.title)) && <span className="ftag">Concept film</span>}
        <b>{p.title}</b>
        {p.yt && <a className="fwatch" href={p.yt} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()} aria-label={`Watch the full film: ${p.title} (opens YouTube in a new tab)`}>Watch the full film <i aria-hidden="true">→</i></a>}
      </span>
    </div>
  )
}

// Scroll-driven: the section is tall, its content pins to the viewport, and scrolling steps through the films
// one at a time (1 → 2 → 3 …). After the last one the page scrolls on. Phones: the same deck, narrower strips (styles.css, 2026-12-09).
export default function Work() {
  const trackRef = useRef(null)
  const pinRef = useRef(null)
  const [scrollOpen, setOpen] = useState(0) // frame the scroll position has opened
  const [pick, setPick] = useState(null) // frame the visitor clicked: it opens and plays its film inline, with sound
  const open = pick ?? scrollOpen
  const playing = pick
  const serverFilms = useWorkFilms() // the admin's published films, in order; null without a server or until it answers
  const listed = serverFilms ?? fallbackFilms // then the built-in list ships as the fallback
  useEffect(() => injectVideoLd(listed), [listed]) // SEO: a VideoObject per film shown (seo.js)
  // 2026-12-29 (reviewer): the ads come first, then the other films under an "Our films" mark. Within each group the
  // admin's order holds. The mark is a thin labelled strip in the deck (styles.css, .reel-mark); none when a group is empty.
  const isAd = (p) => p.cat === 'Ad'
  const projects = [...listed.filter(isAd), ...listed.filter((p) => !isAd(p))]
  const mark = projects.findIndex((p) => !isAd(p)) // the first of the other films; -1 = only ads, 0 = only films
  const n = projects.length
  const catalog = useCatalog() // null without a video server, or until it answers
  // click plays the film right inside its frame (no popup)
  const openFilm = (i) => { if (projects[i].clip) setPick(i) }
  useEffect(() => { setPick(null) }, [scrollOpen]) // scrolling on hands control back to the scroll
  useEffect(() => {
    const pinned = () => matchMedia('(prefers-reduced-motion: no-preference)').matches
    let raf = 0
    const update = () => {
      raf = 0
      const track = trackRef.current, pin = pinRef.current
      if (!track || !pin || !pinned()) return
      // the reel sticks at T inside .reel-track; it travels until the track's bottom pushes it off
      const T = parseFloat(getComputedStyle(pin).top) || 0
      const trackTop = track.getBoundingClientRect().top + scrollY
      const start = trackTop - T
      const end = trackTop + track.offsetHeight - pin.offsetHeight - T
      const p = Math.min(1, Math.max(0, (scrollY - start) / Math.max(1, end - start)))
      setOpen(Math.min(n - 1, Math.floor(p * n)))
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onScroll)
    return () => { removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); if (raf) cancelAnimationFrame(raf) }
  }, [n])
  return (
    <section id="work" style={{ '--n': n, '--marks': mark > 0 ? 1 : 0, '--ms': mark > open ? 1 : -1 }}>{/* --ms: the mark stands right (1) or left (-1) of the open film */}
      <div className="gut rail">
        <div className="sec-head-row rv">
          <h2 className="sec-h nw one">See what <span className="ser ser-in">we make.</span></h2>
        </div>
        <div className="reel-track" id="films" ref={trackRef}>{/* #films: the hero button lands here, with the film cards filling the screen */}
        <div className="reel-pin" ref={pinRef}>
          <div className="reel rv" style={{ '--oi': open }}>{/* --oi: which film is open, so an upright film can be centred on the page */}
            {projects.map((p, i) => <React.Fragment key={p.no}>
              {i === mark && mark > 0 && <div className="reel-mark" style={{ '--d': Math.abs(mark - 0.5 - open) }} aria-hidden="true"><span>Our films</span></div>}
              <Frame p={p} i={i} open={i === open} after={i > open} d={Math.abs(i - open)} playing={i === playing} onOpen={openFilm} remote={catalog?.get(p.slug)?.canStream ? catalog.get(p.slug) : undefined} asking={!!API && !!p.slug && !catalog} />
            </React.Fragment>)}
          </div>
          {/* phones: the WhatsApp button rides with the pinned deck, so the screen under it is not empty (styles.css, 2026-12-09) */}
          <div className="work-cta pin-cta"><a className="wa-pill" href={wa(WA_MSG.films)} target="_blank" rel="noopener noreferrer" onClick={waLead('films')}><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d={WA_ICON} /></svg><span>Want a film like this?</span></a></div>
        </div>
        <div className="reel-space" aria-hidden="true"></div>
        </div>
        <div className="work-cta out-cta rv">
          <a className="wa-pill" href={wa(WA_MSG.films)} target="_blank" rel="noopener noreferrer" onClick={waLead('films')}><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d={WA_ICON} /></svg><span>Want a film like this?</span></a>
        </div>
      </div>
    </section>
  )
}
