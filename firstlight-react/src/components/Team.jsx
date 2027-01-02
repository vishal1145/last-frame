import React, { useEffect, useRef } from 'react'
import { team } from '../data.js'

// The crew, in motion (2026-12-05, fifth take: "creative and animation full"). A dark stage with drifting gold dust; each person is a
// round portrait that floats, with their role turning round it as a ring of type, a dashed ring turning the other way and a spark in
// orbit. A dashed line of light runs between the three. Names rise letter by letter when the section arrives; everything leans a
// little toward the pointer. People live in data.js (team); no photo yet = a backlit silhouette.
const Silhouette = () => (
  <svg className="tm-sil" viewBox="0 0 200 200" aria-hidden="true">
    <defs>
      <radialGradient id="tmGlow" cx="50%" cy="42%" r="58%"><stop offset="0" stopColor="#E8A013" stopOpacity=".6" /><stop offset=".55" stopColor="#E8A013" stopOpacity=".12" /><stop offset="1" stopColor="#E8A013" stopOpacity="0" /></radialGradient>
      <linearGradient id="tmRim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E8A013" /><stop offset=".6" stopColor="#E8A013" stopOpacity=".5" /><stop offset="1" stopColor="#E8A013" stopOpacity="0" /></linearGradient>
    </defs>
    <rect width="200" height="200" fill="#0E0C08" /><rect width="200" height="200" fill="url(#tmGlow)" />
    <g fill="#070605" stroke="url(#tmRim)" strokeWidth="1.6">
      <path d="M30 200c0-44 28-64 54-69v-12h32v12c26 5 54 25 54 69Z" />
      <ellipse cx="100" cy="86" rx="30" ry="36" />
    </g>
  </svg>
)
const ringText = (role) => Array(4).fill(`${role} `).join('✦ ')

// the three social icons under each person (icon only, no text)
export const SOC = [
  ['youtube', 'YouTube', <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21.6 7.2a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.84.43A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.84-.43a2.5 2.5 0 0 0 1.76-1.77A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15V9l5.2 3L10 15Z" /></svg>],
  ['instagram', 'Instagram', <svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="tm-ig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#FEDA75" /><stop offset=".25" stopColor="#FA7E1E" /><stop offset=".5" stopColor="#D62976" /><stop offset=".75" stopColor="#962FBF" /><stop offset="1" stopColor="#4F5BD5" /></linearGradient></defs><rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="url(#tm-ig)" strokeWidth="1.9" /><circle cx="12" cy="12" r="3.9" fill="none" stroke="url(#tm-ig)" strokeWidth="1.9" /><circle cx="17" cy="7" r="1.2" fill="#D62976" /></svg>],
  ['facebook', 'Facebook', <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.6 21v-7.5h2.5l.4-3h-2.9V8.6c0-.87.25-1.46 1.5-1.46h1.5V4.46a21 21 0 0 0-2.24-.16c-2.2 0-3.76 1.36-3.76 3.86v2.34H8v3h2.6V21h3Z" /></svg>],
]

export default function Team() {
  const ref = useRef(null), cvRef = useRef(null)
  useEffect(() => {
    const sec = ref.current, cv = cvRef.current, g = cv.getContext('2d')
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let W = 0, H = 0, raf = 0, on = false, mx = 0, my = 0, tx = 0, ty = 0
    const dust = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: .6 + Math.random() * 1.8, s: .00004 + Math.random() * .00012, ph: Math.random() * 6.28, a: .15 + Math.random() * .55 }))
    const size = () => { const d = Math.min(devicePixelRatio || 1, 1.5); W = sec.clientWidth; H = sec.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0) }
    const draw = (t) => {
      if (!on) return
      mx += (tx - mx) * .06; my += (ty - my) * .06
      sec.style.setProperty('--mx', mx.toFixed(3)); sec.style.setProperty('--my', my.toFixed(3))
      g.clearRect(0, 0, W, H)
      for (const p of dust) {
        const y = ((p.y - t * p.s) % 1 + 1) % 1, x = p.x + Math.sin(t * .0004 + p.ph) * .02 + mx * .012 * p.r
        g.fillStyle = `rgba(232,160,19,${Math.min(1, p.a * 1.5 * (.5 + .5 * Math.sin(t * .0015 + p.ph)) * Math.sin(y * Math.PI)).toFixed(3)})` // a touch deeper and stronger: the stage is light now
        g.beginPath(); g.arc(x * W, y * H, p.r, 0, 6.283); g.fill()
      }
      raf = requestAnimationFrame(draw)
    }
    const io = new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { size(); raf = requestAnimationFrame(draw) } }, { threshold: 0 })
    io.observe(sec)
    const move = (e) => { const r = sec.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width * 2 - 1; ty = (e.clientY - r.top) / r.height * 2 - 1 }
    const leave = () => { tx = 0; ty = 0 }
    sec.addEventListener('pointermove', move); sec.addEventListener('pointerleave', leave); addEventListener('resize', size)
    return () => { io.disconnect(); cancelAnimationFrame(raf); sec.removeEventListener('pointermove', move); sec.removeEventListener('pointerleave', leave); removeEventListener('resize', size) }
  }, [])
  return (
    <section id="team" ref={ref}>
      <canvas className="tm-dust" ref={cvRef} aria-hidden="true"></canvas>
      <div className="gut tm-in">
        <div className="tm-top rv">
          <h2 className="sec-h nw one">Meet the crew <span className="ser ser-in">behind every frame.</span></h2>
        </div>
        <div className="tm-orbit rv">
          <div className="tm-marq" aria-hidden="true"><span>Write · Design · Edit · Grade · Deliver ·&nbsp;</span><span>Write · Design · Edit · Grade · Deliver ·&nbsp;</span></div>
          <svg className="tm-wire" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><path d="M-20 120C150 20 250 20 500 110S850 200 1020 70" /><path className="tm-streak" pathLength="100" d="M-20 120C150 20 250 20 500 110S850 200 1020 70" /></svg>
          <ul className="tm-crew">
            {team.map((m, i) => (
              <li key={m.name} className="tm-mate" style={{ '--i': i }} tabIndex={0}>
                <div className="tm-float">
                  <div className="tm-orb">
                    <span className="tm-halo" aria-hidden="true"></span>
                    <svg className="tm-ring" viewBox="0 0 300 300" aria-hidden="true">
                      <defs><path id={`tmc${i}`} d="M150 150m-134 0a134 134 0 1 1 268 0a134 134 0 1 1-268 0" /></defs>
                      <text><textPath href={`#tmc${i}`} textLength="836" lengthAdjust="spacing">{ringText(m.role)}</textPath></text>
                    </svg>
                    <span className="tm-dash" aria-hidden="true"></span>
                    <span className="tm-spark" aria-hidden="true"><b></b><i></i></span>
                    <div className="tm-face">{m.photo ? <img src={m.photo} alt={`${m.name}, ${m.role.replace(' · ', ' and ')}`} loading="lazy" decoding="async" /> : <Silhouette />}</div>
                  </div>
                </div>
                <h3 className="tm-name" aria-label={m.name}>{[...m.name].map((ch, k) => <span key={k} aria-hidden="true" style={{ '--k': k }}>{ch === ' ' ? ' ' : ch}</span>)}</h3>
                {/* 2027-01-02 (user: "remove these red mark section"): the amber role pill is gone; the role still turns round the portrait (ringText) and is in the photo's alt */}
                <p className="tm-bio">{m.bio}</p>
                {m.links && <span className="tm-soc">{SOC.filter(([k]) => m.links[k]).map(([k, label, icon]) => <a key={k} className={'s-' + k} href={m.links[k]} target="_blank" rel="noopener noreferrer" aria-label={`${m.name} on ${label}`} title={label}>{icon}</a>)}</span>}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
