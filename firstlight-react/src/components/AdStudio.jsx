import React, { useCallback, useEffect, useRef, useState } from 'react'
import Nav from './Nav.jsx'
import Contact from './Contact.jsx'
import Lightbox from './Lightbox.jsx'
import { useWorkFilms, usePlayback, warmPlayback } from '../api.js'
import { isTouch, usePlayWhenVisible, warmPlayer } from '../video.js'
import { useReveal } from '../reveal.js'
import { track, watchSections } from '../analytics.js'
import { injectVideoLd } from '../seo.js'
import { CONCEPT_FILMS } from '../data.js'
import '../ad-studio.css'

// /ads: the studio's screening room. A paper intro, then one dark band with every ad as a card, then the same
// contact section (brief form, WhatsApp, footer) as the landing page. A card's silent loop runs on hover (on touch
// screens: while the card is in view); a click opens the full film, with sound, in the lightbox. The ads come from the video server: every published film whose admin "Category" is "Ad", in the admin's
// order. Nothing else ever shows here, so unlike Work.jsx this page has no built-in fallback: the room stays empty until
// the server answers.
const CATEGORY = 'Ad'

const PlayGlyph = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z" /></svg>
const DownGlyph = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 5v14M5 12l7 7 7-7" /></svg>

// A film's silent loop. `rolling` while it plays (the loop then fades in over the poster), `progress` 0..1 for the amber line.
function useLoop() {
  const vid = useRef(null)
  const [rolling, setRolling] = useState(false)
  const [progress, setProgress] = useState(0)
  const roll = () => vid.current?.play().catch(() => {})
  const rewind = () => { const v = vid.current; if (!v) return; v.pause(); v.currentTime = 0; setProgress(0) }
  const videoProps = {
    ref: vid, muted: true, loop: true, playsInline: true, preload: 'none', 'aria-hidden': true,
    className: rolling ? 'rolling' : undefined,
    onPlaying: () => setRolling(true),
    onPause: () => setRolling(false),
    onTimeUpdate: (e) => { const v = e.currentTarget; setProgress(v.duration ? v.currentTime / v.duration : 0) },
  }
  return { vid, progress, roll, rewind, videoProps }
}

// One film: poster, loop, progress line and title (2026-12-29: the slate number and the running time were dropped)
function AdCard({ film, index, onPlay }) {
  const { vid, progress, roll, rewind, videoProps } = useLoop()
  // a film in view (and a hovered one) is fetched ahead, so a click plays it at once
  const warm = useCallback(() => { warmPlayback(film.id); warmPlayer() }, [film.id])
  const preview = () => { roll(); warm() }
  usePlayWhenVisible(vid, isTouch, warm)
  return (
    <li className="film-card" style={{ '--i': index }}>
      <button type="button" className="film-open" onClick={() => onPlay(film)} onMouseEnter={preview} onMouseLeave={rewind} onFocus={preview} onBlur={rewind}
              aria-label={`Play ${film.title}, ${film.kind.toLowerCase()}`}>
        <span className="film-art">
          <img src={film.poster} alt={`${film.title} — ad film by Last Frame Studio`} loading="lazy" decoding="async" />
          <video {...videoProps} src={film.clip} />
          <span className="film-play" aria-hidden="true"><PlayGlyph /></span>
          <span className="bar" style={{ '--p': progress }} aria-hidden="true" />
        </span>
        <span className="film-meta">
          {CONCEPT_FILMS.includes(film.title) && <span className="film-tag">Concept film</span>}
          <b className="film-title">{film.title}</b>
        </span>
      </button>
    </li>
  )
}

export default function AdStudio() {
  useReveal() // the contact section's .rv blocks fade up as they scroll into view
  useEffect(() => watchSections(), []) // analytics: section_view for the films and the contact section
  const films = useWorkFilms(CATEGORY) // null until the server answers
  useEffect(() => injectVideoLd(films), [films]) // SEO: a VideoObject per ad once the catalog is in (seo.js)
  const [open, setOpen] = useState(null) // the film playing in the lightbox
  const [attempt, setAttempt] = useState(0) // +1 = ask the server for the stream again (the player's retry)
  const stream = usePlayback(open?.id, attempt)
  // a click on a card opens the film in the lightbox and counts as one film_play (GA and Mixpanel)
  // the contact section's film strips carry the ads' own stills (a film's poster until the worker has made its stills)
  const frames = films?.flatMap((f) => (f.frames.length ? f.frames : [f.poster]).map((src) => ({ src, alt: `${f.title}, ad film by Last Frame Studio` }))) || []
  const play = (film) => { setOpen(film); track('film_play', { film: film.title, kind: film.kind }) }
  return (
    <>
      <div className="grain" aria-hidden="true"></div>
      <Nav />
      <main id="studio">
        <header className="studio-intro gut rail">
          <div className="studio-lead">
            <h1 className="sec-h nw one">Ads made to <span className="ser ser-in">stop the scroll.</span></h1>
            <p className="studio-sub">Product commercials, straight from our edit suite. Tap a film to watch it with sound.</p>
          </div>
          <a className="studio-go" href="#wrap-sec" onClick={() => track('cta_click', { cta: 'get your ad made' })}>Get your ad made <DownGlyph /></a>{/* the contact section, below the films (the footer links there too) */}
        </header>

        <section id="screening" className="room">
          <div className="gut rail">
            {films && (films.length > 0
              ? <ul className="studio-grid">{films.map((f, i) => <AdCard key={f.slug} film={f} index={i} onPlay={play} />)}</ul>
              : <p className="studio-empty">Nothing here yet. The first ads go up soon.</p>)}
          </div>
        </section>

        <Contact frames={frames} />{/* "Got a product? let's make it a film.", with the footer; the same chips as the landing page ("Product ad film" first) */}
      </main>
      <Lightbox bare item={open && { title: open.title, poster: open.poster, width: open.width, height: open.height, stream }} onClose={() => setOpen(null)} onRetry={() => setAttempt((a) => a + 1)} />
    </>
  )
}
