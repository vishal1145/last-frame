import React, { useEffect, useRef, useState } from 'react'
import { SOCIAL, EMAIL } from '../data.js'
const WA_NUMBER = '919953813101' // footer contact line; same number as the WhatsApp buttons (Nav.jsx)
import { SOC } from './Team.jsx'
const FOOT_SOC = ['instagram', 'youtube', 'facebook'].map((k) => SOC.find(([n]) => n === k)).filter(([k]) => SOCIAL[k])

// every letter of the footer wordmark is a different film ("creative attractive and awesome"): nine clips, one per letter —
// nine frames of one strip, and the E is the last frame
// 2026-12-07 (user: "footer me real video use kro naki google wala"): the studio's own films, not the stock clips
const LETTER_FILMS = ['b02', 's04', 'e05', 'b06', 's09', 'e03', 'b13', 's06', 'e01']
const WORD = 'LASTFRAME'

const RUN = 7600, HOLD = 1500, REW = 650 // the playhead crosses the name · rests on the last frame · rewinds

export default function Footer() {
  const reelRef = useRef(null), textRef = useRef(null), cellsRef = useRef(null), headRef = useRef(null), tcRef = useRef(null)
  const [cells, setCells] = useState(null) // per letter: its column in the film layer + the letter's own box (SVG units)
  const [seen, setSeen] = useState(false), hold = useRef(false), pos = useRef({ p: 0, phase: 'run', t: 0 })
  // measure where each letter sits, so each film column ends in the gap between two letters
  useEffect(() => {
    const measure = () => {
      const t = textRef.current; if (!t?.getExtentOfChar) return
      try {
        const ex = [...WORD].map((_, i) => t.getExtentOfChar(i))
        if (!(ex[8].x > ex[0].x)) return
        const b = [-20]; for (let i = 0; i < 8; i++) b.push((ex[i].x + ex[i].width + ex[i + 1].x) / 2); b.push(1020)
        setCells(ex.map((e, i) => ({ left: b[i] + 20, width: b[i + 1] - b[i], x: e.x, w: e.width })))
      } catch { /* not rendered yet */ }
    }
    measure(); document.fonts?.ready.then(measure)
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.05 })
    io.observe(reelRef.current)
    return () => io.disconnect()
  }, [])
  // the name is a timeline ("creative kro kuchh", 2026-12-03): the word waits in ink, a playhead runs across it and every letter it
  // has passed is rolling film. It reaches the E — the last frame — rests there, rewinds, and plays again. The pointer scrubs it.
  const x0 = cells ? cells[0].x - 5 : 39, x1 = cells ? cells[8].x + cells[8].w + 5 : 961
  const apply = (p) => {
    if (!cells || !cellsRef.current) return
    const ux = x0 + p * (x1 - x0), end = p >= 1
    cellsRef.current.style.width = (ux + 20).toFixed(1) + 'px'
    if (headRef.current) { headRef.current.style.transform = `translateX(${ux.toFixed(1)}px)`; headRef.current.classList.toggle('end', end); headRef.current.classList.toggle('flip', p > .86) }
    if (tcRef.current) { const f = Math.round(p * 215), tc = `00:00:0${Math.floor(f / 24)}:${String(f % 24).padStart(2, '0')}`; const tx = end ? '■ LAST FRAME' : '▶ ' + tc; if (tcRef.current.textContent !== tx) tcRef.current.textContent = tx }
    cellsRef.current.querySelectorAll('video').forEach((v, i) => { const on = seen && ux > cells[i].x; if (on && v.paused) v.play().catch(() => {}); else if (!on && !v.paused) v.pause() })
  }
  useEffect(() => {
    if (!cells) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { pos.current.p = 1; apply(1); return }
    if (!seen) { apply(pos.current.p); return }
    let raf, last = performance.now()
    const tick = (now) => {
      const dt = Math.min(64, now - last), s = pos.current; last = now
      if (!hold.current) {
        if (s.phase === 'run') { s.p += dt / RUN; if (s.p >= 1) { s.p = 1; s.phase = 'hold'; s.t = 0 } }
        else if (s.phase === 'hold') { s.t += dt; if (s.t > HOLD) s.phase = 'rew' }
        else { s.p -= dt / REW; if (s.p <= 0) { s.p = 0; s.phase = 'run' } }
      }
      apply(s.p); raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [seen, cells])
  const onMove = (e) => {
    if (!cells) return
    const r = e.currentTarget.querySelector('svg').getBoundingClientRect(), ux = 39 + ((e.clientX - r.left) / r.width) * 922
    hold.current = true; pos.current.p = Math.max(0, Math.min(1, (ux - x0) / (x1 - x0))); pos.current.phase = pos.current.p >= 1 ? 'hold' : 'run'; pos.current.t = 0
  }
  return (
  <div className="gut rail">
    <footer className="wrapfoot">

      <div className="cred">
        <div className="cred-lead">
          <p className="cred-brand"><img src="/brand/logo-phoenix-paper.webp?v=6" alt="Last Frame Studio logo" width="520" height="485" loading="lazy" decoding="async" /></p>
          <p className="cred-tag">Cinematic ad films, made in-house.</p>
          <p className="cred-div">Last Frame Studio, a division of AlgoFolks · © 2026</p>
        </div>
        {/* 2026-12-29 (user): two stacked columns on the right — the links, and the studio's address/phone/email with its socials */}
        <div className="cred-cols">
          <nav className="credits cred-links" aria-label="Footer">
            <a href="/#wrap-sec">Contact us</a>
            <a href="/terms">Terms &amp; Conditions</a>
            <a href="/privacy">Privacy Policy</a>
          </nav>
          <div className="cred-contact-col">
            <span>Delhi NCR, India</span>
            <a href={`tel:+${WA_NUMBER}`}>+91&nbsp;99538&nbsp;13101</a>
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <p className="tm-soc cred-soc">{FOOT_SOC.map(([k, label, icon]) => <a key={k} className={'s-' + k} href={SOCIAL[k]} target="_blank" rel="noopener noreferrer" aria-label={`Last Frame Studio on ${label}`} title={label}>{icon}</a>)}</p>
          </div>
        </div>
      </div>

      {/* 2026-12-29 (user, "give full"): the rule between the credits and the wordmark runs edge to edge of the screen */}
      <div className="foot-rule" aria-hidden="true" />

      <div className="horizon" aria-hidden="true">
        {/* the wordmark is a window — the film plays inside the letters (SVG text clip) */}
        <div className="giant-wrap" ref={reelRef} onPointerMove={onMove} onPointerLeave={() => { hold.current = false }}>
          {/* nine films, one in each letter. The word waits in ink; everything left of the playhead is rolling, in colour. */}
          <svg className="giant-svg" viewBox="39 50 922 170" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
            <defs>
              <clipPath id="wm-clip"><text x="500" y="214" textAnchor="middle" textLength="936" lengthAdjust="spacing">{WORD}</text></clipPath>
            </defs>
            <text ref={textRef} className="giant-fallback" x="500" y="214" textAnchor="middle" textLength="936" lengthAdjust="spacing">{WORD}</text>
            {cells && <foreignObject x="-20" y="-20" width="1040" height="260" clipPath="url(#wm-clip)">
              <div xmlns="http://www.w3.org/1999/xhtml" className="giant-cells" ref={cellsRef} style={{ width: 0 }}>
                {cells.map((c, i) => <video key={i} className="giant-cell" style={{ left: c.left, width: c.width }} src={`/video/real/sm/${LETTER_FILMS[i]}.mp4`} poster={`/video/real/sm/${LETTER_FILMS[i]}.jpg`} muted loop playsInline preload="none" />)}
              </div>
            </foreignObject>}
            <text className="giant-edge" x="500" y="214" textAnchor="middle" textLength="936" lengthAdjust="spacing">{WORD}</text>
            {cells && <g ref={headRef} className="giant-head">
              <line x1="0" y1="51" x2="0" y2="220" />
              <path d="M-5 45H5V51L0 56L-5 51Z" />
              <text ref={tcRef} className="giant-tc" x="10" y="52.5">▶ 00:00:00:00</text>
            </g>}
          </svg>
        </div>
      </div>
    </footer>
  </div>
  )
}
