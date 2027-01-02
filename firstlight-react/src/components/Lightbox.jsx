import React, { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { STREAM, useHls } from '../video.js'
import { useFilmProgress } from '../analytics.js'

// Full-screen player. Rendered into <body> (portal) so transformed ancestors can't trap position:fixed.
// `item`: { title, sub?, poster?, src?, stream?, width?, height? }: `src` is a video file; `stream` the address of a film's
// stream on the video server (usePlayback): null while the server is being asked, false when it could not be asked. The
// poster shows until the stream plays.
// `bare`: only the film (the /ads page), on the whole display: the player goes full screen as it opens, and leaving full
// screen (Esc) closes it, as does a click beside the film. Where the browser has no full screen (iPhone) it covers the page
// instead and shows a close button. The film keeps its exact shape (`width` x `height` from the catalog, 16:9 if unknown), as big as the display fits without
// cutting anything off, over a blurred copy of its poster. A loading ring shows while it loads or buffers (after a moment,
// so a brief catch-up never flashes it), a play disc while it is paused (a click on the film pauses and resumes it), and
// when the stream could not be loaded a note with `onRetry`. Otherwise a titled box.
const PlayGlyph = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 4.5v15l12-7.5z" /></svg>
const canFullscreen = typeof document !== 'undefined' && !!document.fullscreenEnabled

// `from`: where this player was opened (ads, hero, carousel, services), on the film-watching events (analytics.js useFilmProgress)
export default function Lightbox({ item, onClose, onRetry, bare = false, from = 'player' }) {
  const vid = useRef(null), box = useRef(null)
  const [failed, setFailed] = useState(null) // 'network' (too slow, offline, blocked) or 'media' (this browser cannot play it)
  const [doing, setDoing] = useState('loading') // what the film is doing: loading | playing | paused
  const onFail = useCallback((kind) => setFailed(kind), [])
  useEffect(() => { setFailed(null); setDoing('loading') }, [item?.stream, item?.src]) // the next film, or a retry, gets a fresh try
  const stream = STREAM && !failed ? item?.stream || null : null
  useHls(vid, STREAM === 'js' ? stream : null, onFail)
  useFilmProgress(vid, item ? item.title : null, from) // 2027-01-02: how far each film is watched, and where it is left
  useEffect(() => {
    if (!item) return
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    vid.current?.play().catch(() => {})
    // full screen is granted only right after a click (opening the player is one); leaving it (Esc) closes the player,
    // and closing the player (its element goes) leaves it
    const onFull = () => { if (!document.fullscreenElement) onClose() }
    if (bare && canFullscreen) {
      if (!document.fullscreenElement) box.current.requestFullscreen().catch(() => {})
      document.addEventListener('fullscreenchange', onFull)
    }
    return () => { removeEventListener('keydown', onKey); document.removeEventListener('fullscreenchange', onFull); document.body.style.overflow = prev }
  }, [item, onClose, bare])
  if (!item) return null
  const src = item.src || (STREAM === 'native' ? stream : undefined) // 'js': hls.js feeds the <video> itself
  // why the film is not playing: the server could not be asked, this browser cannot stream, or the stream failed
  const problem = failed || (item.stream === false && 'network') || (!item.src && item.stream && !STREAM && 'media') || null
  const shape = bare ? { '--w': item.width || 16, '--h': item.height || 9 } : undefined
  const toggle = () => { const v = vid.current; if (v) v.paused ? v.play().catch(() => {}) : v.pause() }
  // the browser may refuse to start the sound on its own (autoplay rules): then the play disc shows, a click starts it
  const onCanPlay = () => { const v = vid.current; if (v?.paused) v.play().catch(() => setDoing('paused')) }
  return createPortal(
    <div ref={box} className={bare ? 'lb lb-bare' : 'lb'} onClick={onClose} role="dialog" aria-modal="true" aria-label={item.title}>
      {bare && item.poster && <div className="lb-bg" style={{ backgroundImage: `url(${item.poster})` }} aria-hidden="true" />}
      <div className="lb-box" onClick={(e) => { e.stopPropagation(); if (bare && e.target === e.currentTarget) onClose() }}>
        {bare
          ? !canFullscreen && <button className="lb-close" type="button" onClick={onClose} aria-label="Close">✕</button>
          : <div className="lb-bar">
              <span className="lb-title"><b>{item.title}</b>{item.sub && <span>{item.sub}</span>}</span>
              <button className="lb-close" type="button" onClick={onClose} aria-label="Close">✕</button>
            </div>}
        <video ref={vid} src={src} poster={item.poster || undefined} style={shape} autoPlay playsInline onClick={bare ? toggle : undefined}
          onPlaying={() => setDoing('playing')} onWaiting={() => setDoing('loading')} onPause={() => setDoing('paused')} onCanPlay={onCanPlay} />
        {bare && !problem && doing === 'loading' && <div className="lb-wait" role="status"><span /><em>Loading</em></div>}
        {bare && !problem && doing === 'paused' && <button className="lb-play" type="button" onClick={toggle} aria-label="Play"><PlayGlyph /></button>}
        {problem && (
          <p className="lb-note">
            {problem === 'media' ? 'This film cannot play in this browser.' : 'The film is taking too long to load.'}
            {problem === 'network' && onRetry && <button className="lb-retry" type="button" onClick={onRetry}>Try again</button>}
          </p>)}
      </div>
    </div>,
    document.body
  )
}
