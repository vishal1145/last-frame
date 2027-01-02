import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Nav from './Nav.jsx'
import Contact from './Contact.jsx'
import Lightbox from './Lightbox.jsx'
import { useWorkFilms, usePlayback, warmPlayback } from '../api.js'
import { isTouch, usePlayWhenVisible, warmPlayer } from '../video.js'
import { useReveal } from '../reveal.js'
import { track, watchSections } from '../analytics.js'
import { injectVideoLd } from '../seo.js'
import { CONCEPT_FILMS, AD_BLURBS } from '../data.js'
import '../ad-studio.css'

// /ads and /movies: the studio's screening rooms. One dark band with every film as a card, then the same contact section (brief
// form, WhatsApp, footer) as the landing page. A card's silent loop runs on hover (on touch screens: while the card is in view); a
// click opens the full film, with sound, in the lightbox. The films come from the video server, published ones in the admin's
// order; unlike Work.jsx these pages have no built-in fallback: the room stays empty until the server answers.
// 2027-01-02 (user: "one more page, movies, same as the ads page"): one component, `page` (main.jsx) picks the room —
//   ads: every film whose admin "Category" is "Ad", wide ones first, then the upright ones (Groups)
//   movies: every other published film, under a heading per category (CategoryGroups)
const ROOMS = {
  ads: { category: 'Ad', section: 'screening', h1: 'Ads made to stop the scroll.', noun: 'ad film', go: 'Get your ad made', cta: 'get your ad made', empty: 'Nothing here yet. The first ads go up soon.' },
  movies: { category: '', section: 'movies', h1: 'Films by Last Frame Studio.', noun: 'film', go: 'Want a film like this?', cta: 'want a film like this', empty: 'Nothing here yet. The first films go up soon.' },
}

const PlayGlyph = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z" /></svg>
const DownGlyph = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 5v14M5 12l7 7 7-7" /></svg>

// 2026-12-29 (user): the "Get your ad made" button that used to sit in the intro now floats at the bottom of the screen, like a
// "scroll down" pill, and slides away once the contact section it points to is on screen
function GoPill({ label, cta }) {
  const [away, setAway] = useState(false)
  useEffect(() => {
    const target = document.getElementById('wrap-sec')
    if (!target) return
    // "on screen" = the section's top has climbed into the upper 45% of the viewport — not its first pixel peeking in at the bottom
    // (with a short catalog the section's top is already inside a tall viewport at load, which hid the pill before anyone saw it)
    const io = new IntersectionObserver(([e]) => setAway(e.isIntersecting), { rootMargin: '0px 0px -55% 0px', threshold: 0 })
    io.observe(target)
    return () => io.disconnect()
  }, [])
  return (
    <a className={'studio-go' + (away ? ' away' : '')} href="#wrap-sec" tabIndex={away ? -1 : undefined} aria-hidden={away || undefined}
       onClick={() => track('cta_click', { cta })}><DownGlyph /> {label}</a>
  )
}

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
function AdCard({ film, index, onPlay, noun, genre }) {
  const { vid, progress, roll, rewind, videoProps } = useLoop()
  // a film in view (and a hovered one) is fetched ahead, so a click plays it at once
  const warm = useCallback(() => { warmPlayback(film.id); warmPlayer() }, [film.id])
  const preview = () => { roll(); warm() }
  usePlayWhenVisible(vid, isTouch, warm)
  // 2026-12-30: a server film carries its own chip and line (set in the admin: "Concept film" and "Line"); the title lists in
  // data.js only serve the built-in fallback films, shown when the server cannot be reached
  const fromServer = film.id != null
  const concept = fromServer ? film.concept : CONCEPT_FILMS.includes(film.title), blurb = fromServer ? film.blurb : AD_BLURBS[film.title]
  // 2026-12-31 (user: "mobile wali 2 video mobile format me dikhe" … "mobile section make like this, card size use this"): a film shot
  // for phones, told by the catalog's own size like on the home deck (Work.jsx), gets an upright 9:16 card of the same width as the
  // wide cards, the film filling it (ad-studio.css .tall), listed under "Mobile ads" (Groups)
  const tall = isTall(film)
  return (
    <li className={'film-card' + (tall ? ' tall' : '')} style={{ '--i': index }}>
      <button type="button" className="film-open" onClick={() => onPlay(film)} onMouseEnter={preview} onMouseLeave={rewind} onFocus={preview} onBlur={rewind}
              aria-label={`Play ${film.title}, ${film.kind.toLowerCase()}`}>
        <span className="film-art">
          <img src={film.poster} alt={`${film.title} — ${noun} by Last Frame Studio`} loading="lazy" decoding="async" />
          <video {...videoProps} src={film.clip} />
          <span className="film-play" aria-hidden="true"><PlayGlyph /></span>
          <span className="film-cta" aria-hidden="true"><span className="film-cta-label">Watch</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg></span>{/* 2026-12-29 (user): the "Open link ↗" chip of the reference card; 2026-12-30: the arrow is always there, "Watch" unfolds on hover */}
          <span className="bar" style={{ '--p': progress }} aria-hidden="true" />
        </span>
        {/* 2026-12-29 (user, reference card): one line about the product under the picture; 2026-12-30: the admin's "Line" field */}
        {blurb && <span className="film-foot">{blurb}</span>}
        {/* 2026-12-30 (user, reference card): the concept tag and the title are small chips under the paragraph, like the "Guides · Blender" chips */}
        <span className="film-chips">
          {concept && <span className="film-tag"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z"/><path d="m6.2 5.3 3.1 3.9"/><path d="m12.4 3.4 3.1 4"/><path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/></svg>Concept film</span>}
          {genre && <span className="film-tag">{genre}</span>}{/* 2027-01-02 (manager: "use movie genre in the pills"): on /movies the film's genre (its admin category) before the title */}
          <span className="film-tag">{film.title}</span>
        </span>
      </button>
    </li>
  )
}

// 2026-12-31 (user, mockup "Desktop Ads / Mobile ads"): the wide films first, then the films shot for phones in a grid of their own
// (the same card size; the upright film stands inside on black, ad-studio.css .tall). The two headings only when there are both
// kinds; one kind alone lists as before.
const isTall = (f) => !!(f.width && f.height) && f.height > f.width
function Groups({ films, onPlay, noun }) {
  const wide = films.filter((f) => !isTall(f)), tall = films.filter(isTall), both = wide.length > 0 && tall.length > 0
  return (
    <>
      {wide.length > 0 && <>
        {both && <h2 className="studio-h">Ads for TV, YouTube &amp; web</h2>}{/* 2026-12-31 (user: "title something meaningful"): where each kind runs, instead of "Desktop Ads / Mobile ads" */}
        <ul className="studio-grid">{wide.map((f, i) => <AdCard key={f.slug} film={f} index={i} onPlay={onPlay} noun={noun} />)}</ul>
      </>}
      {tall.length > 0 && <>
        {both && <h2 className="studio-h">Ads for Reels, Shorts &amp; Stories</h2>}
        <ul className="studio-grid">{tall.map((f, i) => <AdCard key={f.slug} film={f} index={wide.length + i} onPlay={onPlay} noun={noun} />)}</ul>
      </>}
    </>
  )
}

// /movies: a heading per admin category (in the order the categories first appear, i.e. the admin's film order), the heading left
// out when there is only one category. Within a category the wide films come first, the upright ones in a grid of their own under
// them, so a 9:16 card never stretches a row of 16:9 cards.
function CategoryGroups({ films, onPlay, noun }) {
  const cats = [...new Set(films.map((f) => f.cat || 'Films'))]
  let n = 0
  return cats.map((c) => {
    const here = films.filter((f) => (f.cat || 'Films') === c), wide = here.filter((f) => !isTall(f)), tall = here.filter(isTall)
    return (
      <React.Fragment key={c}>
        {cats.length > 1 && <h2 className="studio-h">{c}</h2>}
        {wide.length > 0 && <ul className="studio-grid">{wide.map((f) => <AdCard key={f.slug} film={f} index={n++} onPlay={onPlay} noun={noun} genre={f.cat} />)}</ul>}
        {tall.length > 0 && <ul className="studio-grid">{tall.map((f) => <AdCard key={f.slug} film={f} index={n++} onPlay={onPlay} noun={noun} genre={f.cat} />)}</ul>}
      </React.Fragment>
    )
  })
}

export default function AdStudio({ page = 'ads' }) {
  const room = ROOMS[page]
  useReveal() // the contact section's .rv blocks fade up as they scroll into view
  useEffect(() => watchSections(), []) // analytics: section_view for the films and the contact section
  const all = useWorkFilms(room.category) // null until the server answers; /ads asks for the ads only, /movies for the whole catalog
  const films = useMemo(() => all && (room.category ? all : all.filter((f) => f.cat !== 'Ad')), [all, room.category])
  useEffect(() => injectVideoLd(films), [films]) // SEO: a VideoObject per film once the catalog is in (seo.js)
  const [open, setOpen] = useState(null) // the film playing in the lightbox
  const [attempt, setAttempt] = useState(0) // +1 = ask the server for the stream again (the player's retry)
  const stream = usePlayback(open?.id, attempt)
  // a click on a card opens the film in the lightbox and counts as one film_play (GA and Mixpanel); `from` = ads / movies
  const play = (film) => { setOpen(film); track('film_play', { film: film.title, kind: film.kind, from: page }) } // 2026-12-31 (user): from tells the card pages from the home deck (Work.jsx: 'work')
  const List = room.category ? Groups : CategoryGroups
  return (
    <>
      <div className="grain" aria-hidden="true"></div>
      <Nav />
      <main id="studio">
        {/* 2026-12-29 (user): the intro (headline, line, "Get your ad made" button) is gone; the page opens on the films.
            The h1 stays for search engines and screen readers only (the /ads SEO checklist wants one). */}
        <h1 className="sr-only">{room.h1}</h1>

        <section id={room.section} className="room">
          <div className="gut rail">
            {films && (films.length > 0
              ? <List films={films} onPlay={play} noun={room.noun} />
              : <p className="studio-empty">{room.empty}</p>)}
          </div>
        </section>

        <GoPill label={room.go} cta={room.cta} />
        <Contact />{/* "Got a product? let's make it a film.", with the footer; the same chips as the landing page ("Product ad film" first) */}
      </main>
      <Lightbox bare from={page} item={open && { title: open.title, poster: open.poster, width: open.width, height: open.height, stream }} onClose={() => setOpen(null)} onRetry={() => setAttempt((a) => a + 1)} />
    </>
  )
}
