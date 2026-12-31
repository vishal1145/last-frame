import React, { useEffect, useRef, useState } from 'react'
import { SOCIAL, EMAIL } from '../data.js'
import LfLogo from './Logo.jsx'
const WA_NUMBER = '919953813100' // footer contact line; same number as the WhatsApp buttons (Nav.jsx). 2026-12-31 (user): was …3101
import { SOC } from './Team.jsx'
import { wa, waLead, WA_MSG, WA_ICON } from './Nav.jsx'
const FOOT_SOC = ['instagram', 'youtube', 'facebook'].map((k) => SOC.find(([n]) => n === k)).filter(([k]) => SOCIAL[k])

// every letter of the footer wordmark is a different film ("creative attractive and awesome"): nine clips, one per letter —
// nine frames of one strip, and the E is the last frame
// 2026-12-07 (user: "footer me real video use kro naki google wala"): the studio's own films, not the stock clips
const LETTER_FILMS = ['b02', 's04', 'e05', 'b06', 's09', 'e03', 'b13', 's06', 'e01']
const WORD = 'LASTFRAME'

const RUN = 7600, HOLD = 1500, REW = 650 // the playhead crosses the name · rests on the last frame · rewinds

// 2026-12-30 (user, "redesign this section and add label"): a small amber icon before the address, the phone and the email
const ico = (d) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
const PinIcon = () => ico(<><path d="M12 21s-6.5-5.6-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z" /><circle cx="12" cy="10.5" r="2.3" /></>)
const PhoneIcon = () => ico(<path d="M5 4h3.2l1.8 4.6-2.1 1.4a11.5 11.5 0 0 0 6.1 6.1l1.4-2.1L20 15.8V19a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z" />)
const MailIcon = () => ico(<><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="m3.5 7.5 8.5 6 8.5-6" /></>)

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
          {/* 2026-12-30 (user): the LF STUDIO lockup (Logo.jsx), same as the nav */}
          <p className="cred-brand"><LfLogo /></p>
          <p className="cred-tag">Cinematic ad films, made in-house.</p>
          <p className="cred-div">© 2026 Last Frame Studio, a division of AlgoFolks</p>{/* 2026-12-30 (user): the © first */}
          {/* 2026-12-30 (user: "this section showing blank"): the logo block was shorter than the two columns beside it — a WhatsApp
              button fills the space; the click counts as a lead like every other one. (A services line sat above it for a while; user: "remove this line") */}
          <div className="cred-cta">
            {/* 2026-12-30 (user, arrow in the screenshot): the social icons moved here from under the contact lines.
                2026-12-31 (user: "WhatsApp ko bhi icon bana do"): the "Chat on WhatsApp" pill is now the first icon of that row, in WhatsApp green; the click still counts as a lead */}
            <p className="tm-soc cred-soc">
              <a className="s-whatsapp" href={wa(WA_MSG.nav)} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" title="WhatsApp" onClick={waLead('footer')}><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d={WA_ICON} /></svg></a>
              {FOOT_SOC.map(([k, label, icon]) => <a key={k} className={'s-' + k} href={SOCIAL[k]} target="_blank" rel="noopener noreferrer" aria-label={`Last Frame Studio on ${label}`} title={label}>{icon}</a>)}
            </p>
          </div>
        </div>
        {/* 2026-12-29 (user): two stacked columns on the right — the links, and the studio's address/phone/email with its socials */}
        {/* 2026-12-30 (user): a label over each column, in the call sheet's mono voice, and an icon before each contact line */}
        <div className="cred-cols">
          <nav className="credits cred-links" aria-labelledby="cred-links-label">
            <h3 className="cred-label" id="cred-links-label">Links</h3>
            <a href="/#wrap-sec">Contact us</a>
            <a href="/terms">Terms &amp; Conditions</a>
            <a href="/privacy">Privacy Policy</a>
          </nav>
          <div className="cred-contact-col">
            <h3 className="cred-label">Contact</h3>
            <span className="cred-line"><PinIcon />Delhi NCR, India</span>
            <a className="cred-line" href={`tel:+${WA_NUMBER}`}><PhoneIcon />+91&nbsp;99538&nbsp;13100</a>
            <a className="cred-line" href={`mailto:${EMAIL}`}><MailIcon />{EMAIL}</a>
          </div>
        </div>
      </div>

      {/* 2026-12-30 (user: "remove this border"): the edge-to-edge rule that sat between the credits and the wordmark is gone; .horizon's top margin keeps the same air */}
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
