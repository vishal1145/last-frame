import React, { useEffect, useRef, useState } from 'react'
import { wa, WA_MSG, WA_ICON } from './Nav.jsx'
import { workShown as projects } from '../data.js'

// One film frame. The open frame plays its clip; on touch devices clips play while in view. No native video controls.
function Frame({ p, i, open, after, d, playing, onOpen }) {
  const vid = useRef(null)
  const [broken, setBroken] = useState(false)
  // 2026-12-09 (manager: "load each [video] only when it scrolls into view"): until the card is within ~600px of the screen its loop is
  // not fetched at all - only the poster shows
  const [near, setNear] = useState(false)
  useEffect(() => {
    const v = vid.current
    if (!v) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: '600px 0px' })
    io.observe(v)
    return () => io.disconnect()
  }, [])
  // A film shot for phones (taller than wide) is spotted from the video's own size, nothing is marked by hand, and the reel
  // follows its shape (styles.css, `.frame.tall`): 2026-12-08, manager: "jab mobile wali video chale to baki video chhoti ho
  // jaye, aur desktop [video] to unke according rahe" - opened, a vertical film stands upright and whole in a 9:16 frame with
  // the other films as thin strips beside it; a wide film opens wide as before. Phones show it as an upright card.
  // (Earlier the same day wide screens played a re-cropped 16:9 cut, `p.wide` in data.js; the files are kept, nothing reads them.)
  const [tall, setTall] = useState(false)
  const measure = (e) => { const v = e.currentTarget; if (v.videoWidth && v.videoHeight) setTall(v.videoHeight > v.videoWidth) }
  const f = p
  // what the <video> is showing: the silent loop ('clip'), or the clicked film as one MP4 file ('mp4').
  // (HLS streaming was switched off 2026-12-09, "abhi ke liye": the player code is kept in video-originals/hls-off/scripts/hls-player.removed.txt and the
  // stream files in video-originals/hls-off/; `hls` in data.js is not read.)
  const how = playing && f.full ? 'mp4' : 'clip'
  const src = how === 'mp4' ? f.full : f.clip
  useEffect(() => {
    const v = vid.current
    if (!v) return
    v.muted = !playing
    if ((open && near) || playing) v.play().catch(() => {}); else v.pause()
  }, [open, playing, how, near])
  // 2026-12-09 (user: "jaise desktop me dikh raha hai waise mobile me bhi dikhe"): phones now use the same deck as desktop, so only the open
  // film's loop plays there too (before, every card in view played)
  // no native controls anywhere: while a film plays, tapping it pauses / resumes it silently
  const toggle = () => { const v = vid.current; if (!v) return; if (v.paused) v.play().catch(() => {}); else v.pause() }
  return (
    <div role="button" tabIndex={0} className={'frame' + (open ? ' open' : '') + (playing ? ' playing' : '') + (tall ? ' tall' : '')} style={{ '--d': d, '--sh': after ? '30px' : '-30px' }}
         onClick={() => playing ? toggle() : onOpen(i)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); playing ? toggle() : onOpen(i) } }} aria-label={`Play ${p.title}`}>
      {p.clip && !broken
        ? <video ref={vid} className="art" src={src} poster={(near && f.poster) || undefined} muted={!playing} loop={how === 'clip'} playsInline preload={near ? 'metadata' : 'none'} onLoadedMetadata={measure} onError={() => setBroken(true)} aria-hidden={!playing} aria-label={`${p.title}, ${p.kind.toLowerCase()} by Last Frame Studio`} />
        : <span className="art" style={{ background: p.art }} aria-hidden="true"></span>}
      <span className="fside" aria-hidden="true">{p.title}</span>
      <span className="fmeta">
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
  const n = projects.length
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
    <section id="work" style={{ '--n': n }}>
      <div className="gut rail">
        <div className="sec-head-row rv">
          <h2 className="sec-h nw one">See what <span className="ser ser-in">we have delivered.</span></h2>
        </div>
        <div className="reel-track" id="films" ref={trackRef}>{/* #films: the hero button lands here, with the film cards filling the screen */}
        <div className="reel-pin" ref={pinRef}>
          <div className="reel rv" style={{ '--oi': open }}>{/* --oi: which film is open, so an upright film can be centred on the page */}
            {projects.map((p, i) => <Frame key={p.no} p={p} i={i} open={i === open} after={i > open} d={Math.abs(i - open)} playing={i === playing} onOpen={openFilm} />)}
          </div>
          {/* phones: the WhatsApp button rides with the pinned deck, so the screen under it is not empty (styles.css, 2026-12-09) */}
          <div className="work-cta pin-cta"><a className="wa-pill" href={wa(WA_MSG.films)} target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d={WA_ICON} /></svg><span>Want a film like this?</span></a></div>
        </div>
        <div className="reel-space" aria-hidden="true"></div>
        </div>
        <div className="work-cta out-cta rv">
          <a className="wa-pill" href={wa(WA_MSG.films)} target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d={WA_ICON} /></svg><span>Want a film like this?</span></a>
        </div>
      </div>
    </section>
  )
}
