import React, { useRef, useState } from 'react'
import Nav from './Nav.jsx'
import Contact, { LOOKING } from './Contact.jsx'
import Lightbox from './Lightbox.jsx'
import { useWorkFilms, usePlayback } from '../api.js'
import { isTouch, usePlayWhenVisible } from '../video.js'
import { useReveal } from '../reveal.js'
import '../ad-studio.css'

// /ad-studio: the studio's screening room. A paper intro, then one dark band with every ad as a card, then the same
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

// One film: poster, loop, slate number, progress line, title and running time
function AdCard({ film, index, onPlay }) {
  const { vid, progress, roll, rewind, videoProps } = useLoop()
  usePlayWhenVisible(vid, isTouch)
  return (
    <li className="ad-card" style={{ '--i': index }}>
      <button type="button" className="ad-open" onClick={() => onPlay(film)} onMouseEnter={roll} onMouseLeave={rewind} onFocus={roll} onBlur={rewind}
              aria-label={`Play ${film.title}, ${film.kind.toLowerCase()}, ${film.tc}`}>
        <span className="ad-art">
          <img src={film.poster} alt="" loading="lazy" decoding="async" />
          <video {...videoProps} src={film.clip} />
          <span className="slate">{film.no}</span>
          <span className="ad-play" aria-hidden="true"><PlayGlyph /></span>
          <span className="bar" style={{ '--p': progress }} aria-hidden="true" />
        </span>
        <span className="ad-meta">
          <b className="ad-title">{film.title}</b>
          <span className="ad-tc">{film.tc}</span>
        </span>
      </button>
    </li>
  )
}

export default function AdStudio() {
  useReveal() // the contact section's .rv blocks fade up as they scroll into view
  const films = useWorkFilms(CATEGORY) // null until the server answers
  const [open, setOpen] = useState(null) // the film playing in the lightbox
  const stream = usePlayback(open?.id)
  return (
    <>
      <div className="grain" aria-hidden="true"></div>
      <Nav />
      <section id="ad-studio">
        <header className="ads-intro gut rail">
          <div className="ads-lead">
            <h1 className="sec-h nw one">Every ad, <span className="ser ser-in">one studio.</span></h1>
            <p className="ads-sub">Product commercials, animated films and series, straight from our edit suite. Hover a film to preview it, click to watch it with sound.</p>
          </div>
          <a className="ads-go" href="#wrap-sec">Want an ad? Contact us <DownGlyph /></a>{/* the contact section, below the films (the footer links there too) */}
        </header>

        <div className="room">
          <div className="gut rail">
            {films && (films.length > 0
              ? <ul className="ads-grid">{films.map((f, i) => <AdCard key={f.slug} film={f} index={i} onPlay={setOpen} />)}</ul>
              : <p className="ads-empty">Nothing here yet. The first ads go up soon.</p>)}
          </div>
        </div>

        <Contact looking={['Ad film', ...LOOKING]} />{/* "Got a product? let's make it a film.", with the footer; an "Ad film" chip first on this page */}
      </section>
      <Lightbox item={open && { title: open.title, sub: `${open.kind} · ${open.tc}`, poster: open.poster, stream }} onClose={() => setOpen(null)} />
    </>
  )
}
