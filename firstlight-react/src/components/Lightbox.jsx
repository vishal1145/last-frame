import React, { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { STREAM, useHls } from '../video.js'

// Full-screen player. Rendered into <body> (portal) so transformed ancestors can't trap position:fixed.
// `item`: { title, sub?, poster?, src?, stream? }: `src` is a video file; `stream` the address of a film's stream on the
// video server (usePlayback), which may arrive a moment after the player opens: the poster shows until it does.
export default function Lightbox({ item, onClose }) {
  const vid = useRef(null)
  const [failed, setFailed] = useState(false) // the stream cannot be played in this browser
  const onFail = useCallback(() => setFailed(true), [])
  useEffect(() => setFailed(false), [item?.stream]) // the next film gets a fresh try
  const stream = STREAM && !failed ? item?.stream : null
  useHls(vid, STREAM === 'js' ? stream : null, onFail)
  useEffect(() => {
    if (!item) return
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    vid.current?.play().catch(() => {})
    return () => { removeEventListener('keydown', onKey); document.body.style.overflow = prev }
  }, [item, onClose])
  if (!item) return null
  const src = item.src || (STREAM === 'native' ? stream : undefined) // 'js': hls.js feeds the <video> itself
  const stuck = !item.src && !!item.stream && !stream // the film is only on the server, and its stream cannot play here
  return createPortal(
    <div className="lb" onClick={onClose} role="dialog" aria-modal="true" aria-label={item.title}>
      <div className="lb-box" onClick={(e) => e.stopPropagation()}>
        <div className="lb-bar">
          <span className="lb-title"><b>{item.title}</b>{item.sub && <span>{item.sub}</span>}</span>
          <button className="lb-close" type="button" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <video ref={vid} src={src} poster={item.poster || undefined} autoPlay playsInline />
        {stuck && <p className="lb-note">This film cannot play in this browser.</p>}
      </div>
    </div>,
    document.body
  )
}
