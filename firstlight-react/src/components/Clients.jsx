import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { clients } from '../data.js'
import { LAND, INDIA } from '../globeDots.js'
import { LfMark } from './Logo.jsx'

// 2026-12-31 (user, after apex-chess-academy's "Meet the Coach"): the section plays as a pinned scene. The title first stands in
// the middle of the screen as two centred lines — "TRUSTED BY BRANDS" / "across india." — then, scrolling, its three pieces move
// and resize into the usual three-line lockup on the left, and the globe rises in on the right.
// The section is a tall track, its stage sticks to the viewport (styles.css), and the scroll position through the track drives
// it: each line gets its own translate/scale (from where it stands in the two-line title to its place in the lockup, both measured
// from the real layout, so the settled state is exactly the layout as it is) and --t2 (globe: 0 hidden → 1 in). As the title
// arrives its words rise out of their lines once, on a clock (.up). Phones (one
// column) keep the lockup as it is and only slide it up into place. Off (plain static layout) for reduced motion and on short
// screens, where a pinned 100svh stage could not hold the globe: SCENE is the same condition the CSS uses.
const SCENE = '(prefers-reduced-motion: no-preference) and (min-height: 560px)'
const NAV = 64 // the fixed nav's height (styles.css --nav): the title centres in the room under it
const clamp01 = (v) => Math.min(1, Math.max(0, v))
const inOut = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const out = (t) => 1 - Math.pow(1 - t, 3)
function useScene(secRef, stageRef, flyRef) {
  useLayoutEffect(() => {
    const sec = secRef.current, stage = stageRef.current, fly = flyRef.current
    if (!sec || !stage || !fly) return
    const mq = matchMedia(SCENE)
    const lines = [...fly.querySelectorAll('.lk')] // "Trusted by", "Brands", "across India."
    let raf = 0, from = null, off = 0 // from[i]: how far (dx, dy) and how big (k) line i starts from its layout place; off: the title's top below the stage's top
    const measure = () => {
      if (!mq.matches) return
      lines.forEach((l) => { l.style.translate = ''; l.style.scale = '' }) // the layout's own rects, not mid-scene ones
      const s = stage.getBoundingClientRect(), r = lines.map((l) => l.getBoundingClientRect()), fs = lines.map((l) => parseFloat(getComputedStyle(l).fontSize))
      if (!s.height || r.some((b) => !b.width)) return
      const room = s.height - NAV
      let k, X, Y
      if (innerWidth > 900) { // two columns: the two-line centred title
        // "TRUSTED BY" and "BRANDS" share one size F on the first line; "across india." keeps the lockup's own ratio to "TRUSTED BY".
        // F: 84% of the screen's width, or 80% of the room under the nav, whichever comes first
        const gw = .22, gh = .08 // the word space on the first line and the gap under it, in em of F
        // the caret after "Brands" is hidden in the two-line title (user: "cursor hata do bas is place se"), so it does not count in the width
        const caret = lines[1].querySelector('.tw-caret'), w1 = r[1].width - (caret ? caret.offsetWidth + parseFloat(getComputedStyle(caret).marginLeft) : 0)
        const F = Math.min((.84 * s.width) / (r[0].width / fs[0] + w1 / fs[1] + gw), (.8 * room) / ((r[0].height + r[2].height) / fs[0] + gh))
        k = [F / fs[0], F / fs[1], F / fs[0]]
        const wA = k[0] * r[0].width + gw * F + k[1] * w1, hA = k[0] * r[0].height, hB = k[2] * r[2].height
        const cx = s.left + s.width / 2, top = s.top + NAV + (room - (hA + gh * F + hB)) / 2
        X = [cx - wA / 2, cx - wA / 2 + k[0] * r[0].width + gw * F, cx - (k[2] * r[2].width) / 2]
        Y = [top, top + (hA - k[1] * r[1].height) / 2, top + hA + gh * F]
        off = top - s.top
      } else { // one column: the lockup as it is, centred in the room, slides up into place
        const top = s.top + NAV + (room - (r[2].bottom - r[0].top)) / 2, dy = top - r[0].top
        k = [1, 1, 1]; X = r.map((b) => b.left); Y = r.map((b) => b.top + dy)
        off = top - s.top
      }
      // each line scales about its own centre: its start centre has to land where the two-line title puts it
      from = r.map((b, i) => ({ dx: X[i] + (k[i] * b.width) / 2 - (b.left + b.width / 2), dy: Y[i] + (k[i] * b.height) / 2 - (b.top + b.height / 2), k: k[i] }))
    }
    // everything follows one number, the section's top in the viewport — smoothed (user: "smoothly ho"): a wheel scrolls in steps,
    // so the scene runs a frame loop that eases its own copy of that number towards the real one (a ~160ms lag, like the
    // reference's scrub) and stops once they meet. Resize and the first run snap to it.
    let cur = null, last = 0
    const apply = (top) => {
      const travel = sec.offsetHeight - stage.offsetHeight // the stage sticks at the top while the track scrolls past (styles.css --scene)
      const p = clamp01(-top / Math.max(1, travel))
      // coming in (user: "gap work section ke baad"): the title does not wait in the middle of a screen that is still mostly below the
      // fold — it starts at the section's top edge, right under the films, and glides to the middle at half the scroll's pace as
      // the stage pins; once pinned (top ≤ 0) it is where the two-line layout puts it
      const lift = Math.min(off, Math.max(0, top) / 2)
      // the words come out as the title arrives (user: "nikal kar aa raha hai", then "jab aaye to animation ho"): once the title's top
      // has climbed into the lower 12% of the screen, the five words rise out of their lines one after the other on their own clock
      // (styles.css .sphere-fly.up .w) — an entrance that reads at any scroll speed, where a rise tied to the scroll itself looked
      // still under a fast wheel. Armed again once the title is back under the fold, so it plays each time the section is reached.
      const y = top + off - lift // the title's top in the viewport
      if (y < innerHeight * .88) fly.classList.add('up'); else if (y > innerHeight) fly.classList.remove('up')
      // the title settles over the first half of the track. Heights and sizes go first (a), the sideways moves after (b), so
      // "BRANDS" drops under "TRUSTED BY" before it slides left and never crosses it
      const t = clamp01((p - .06) / .5), a = out(clamp01(t / .55)), b = inOut(clamp01((t - .25) / .75))
      lines.forEach((l, i) => { const f = from[i]; l.style.translate = `${(f.dx * (1 - b)).toFixed(1)}px ${(f.dy * (1 - a) - lift).toFixed(1)}px`; l.style.scale = (1 + (f.k - 1) * (1 - a)).toFixed(4) })
      sec.style.setProperty('--tc', a.toFixed(3)) // the caret after "Brands" grows in as the lockup lands (styles.css)
      sec.style.setProperty('--t2', out(clamp01((p - .42) / .46)).toFixed(4)) // the globe comes in as the title lands, then a short hold
    }
    const tick = (now) => {
      raf = 0
      if (!mq.matches || !from) return
      const top = sec.getBoundingClientRect().top, dt = last ? Math.min(64, now - last) : 16
      last = now
      cur = cur == null ? top : cur + (top - cur) * (1 - Math.exp(-dt / 160))
      if (Math.abs(top - cur) < .4) cur = top
      apply(cur)
      if (cur !== top) raf = requestAnimationFrame(tick); else last = 0
    }
    const onScroll = () => { if (!raf) { last = 0; raf = requestAnimationFrame(tick) } }
    const update = () => { cur = null; last = 0; if (raf) cancelAnimationFrame(raf); raf = 0; tick(performance.now()) } // snap, no easing
    const onResize = () => { measure(); update() }
    measure(); update()
    document.fonts?.ready.then(onResize) // the display font changes the lockup's width when it arrives
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onResize)
    mq.addEventListener('change', onResize)
    return () => { removeEventListener('scroll', onScroll); removeEventListener('resize', onResize); mq.removeEventListener('change', onResize); if (raf) cancelAnimationFrame(raf) }
  }, [])
}

// Dotted globe with the TheRoughCut mark at the centre: arcs fly out from it to every client logo around the globe.
const RADIUS = 41, LONG = 1.6, GAP = 8.5, BOW = .16 // LONG: the straight-on logos sit a touch further out, so their wires are a little longer
// every second logo "slipped" out of its slot: nudged off, tilted, a different size, and still settling.
const SLIP = [{ dr: -2.5, da: 7, rot: -17, sc: 1.08 }, { dr: -2, da: -7, rot: 15, sc: .9 }, { dr: -3, da: -7, rot: -20, sc: .86 }, { dr: -2.5, da: 7, rot: 18, sc: .78 }]
const at = (deg, r) => { const a = (deg * Math.PI) / 180; return [50 + r * Math.cos(a), 50 + r * Math.sin(a)] }
// logos whose artwork sits smaller / bigger inside its image file: tweak so the visible gap to the wire is the same for all
const SIZE = { SocialRipple: 1.18, Lyro: 1.15 } // extra size for straight-on logos
const PAD = { MITRO: -1.3, ApnaMunshi: -.4 }
const gapOf = (name, sc) => 6.2 * sc + (GAP - 6.2) + (PAD[name] || 0) // same visible gap between a wire tip and its logo
const BUBBLES = clients.map((c, i) => {
  const odd = i % 2 === 1, sl = odd ? SLIP[(i >> 1) % SLIP.length] : { dr: 0, da: 0, rot: 0, sc: SIZE[c.name] || 1 }
  const base = -90 + (i * 360) / clients.length, r = odd ? RADIUS + sl.dr : RADIUS + LONG - GAP + gapOf(c.name, sl.sc) // long wires (straight-on logos) are all the same length; slipped logos sit closer in, so their wires are shorter
  const [x, y] = at(base + sl.da, r), [gx, gy] = at(base, RADIUS)
  return { name: c.name, logo: c.logo, odd, r, rot: sl.rot, sc: sl.sc, x, y, gx, gy }
})
const ARCS = BUBBLES.map((b, i) => {
  const dx = b.x - 50, dy = b.y - 50, side = i % 2 ? 1 : -1
  const gap = gapOf(b.name, b.sc)
  const endX = b.x - (dx / b.r) * gap, endY = b.y - (dy / b.r) * gap
  return `M50,50 Q${50 + dx / 2 - dy * BOW * side},${50 + dy / 2 + dx * BOW * side} ${endX},${endY}`
})
const STEP = 2600 // ms each logo stays lit

// 2026-12-31 (user: "erase na ho"): "BRANDS" no longer erases and types itself again (2026-11-23); the word stands, the amber caret stays.

export default function Clients() {
  const [active, setActive] = useState(0)
  const [hold, setHold] = useState(false)
  // the glow steps through the logos one at a time; hovering a logo lights just that one and holds it
  useEffect(() => {
    if (hold || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setTimeout(() => setActive((a) => (a + 1) % clients.length), STEP)
    return () => clearTimeout(id)
  }, [active, hold])
  const secRef = useRef(null), stageRef = useRef(null), flyRef = useRef(null)
  useScene(secRef, stageRef, flyRef)
  return (
    // --t2 starts at 0 so the first paint in the scene has the globe hidden (useScene places the title before paint); outside the
    // scene's media condition the CSS ignores it and the layout is the plain one
    <section id="craft" ref={secRef} style={{ '--t2': 0, '--tc': 0 }}>
      <div className="sphere-stage" ref={stageRef}>
      <div className="gut rail sphere-grid">
        <div className="sphere-copy">
          {/* a type lockup: every line runs the full column width, BRANDS the biggest word, so the heading stands as tall as the globe (2026-11-23) */}
          {/* the scene (useScene) moves each .lk line; the words (.w, numbered for the stagger) rise out of their lines when the title
              arrives (the title's own reveal fade is gone) */}
          <div className="sphere-fly" ref={flyRef}>
            <h2 className="sec-h nw lockup">
              <span className="lk lk-1"><span className="li"><span className="w" style={{ '--n': 0 }}>Trusted</span> <span className="w" style={{ '--n': 1 }}>by</span></span></span>
              <span className="lk lk-2"><span className="li"><span className="w" style={{ '--n': 2 }}>Brands</span><i className="tw-caret" aria-hidden="true"></i></span></span>
              <span className="ser lk lk-3"><span className="li"><span className="w" style={{ '--n': 3 }}>across</span> <span className="w" style={{ '--n': 4 }}>India.</span></span></span>
            </h2>
          </div>
        </div>
        <div className="sphere" aria-hidden="true">
          <span className="sphere-glow"></span>
          <svg className="net" viewBox="0 0 100 100">
            <defs>
              <radialGradient id="globe-body" cx=".36" cy=".3" r=".85">
                <stop offset="0" stopColor="#fff" stopOpacity=".95" />
                <stop offset=".6" stopColor="#dfe7ec" stopOpacity=".8" />
                <stop offset="1" stopColor="#b9cad6" stopOpacity=".75" />
              </radialGradient>
            </defs>
            <circle className="globe-body" cx="50" cy="50" r="29.6" fill="url(#globe-body)" />
            <g className="orbit o-out"><circle cx="50" cy="50" r="47.6" /><circle className="sat" cx="97.6" cy="50" r="1.1" /><circle className="sat" cx="16.4" cy="83.6" r=".8" /></g>
            <g className="orbit o-in"><circle cx="50" cy="50" r="35.8" /><circle className="sat" cx="50" cy="14.2" r=".9" /><circle className="sat" cx="81" cy="68" r=".7" /></g>
            {LAND.map((l) => <path className="globe-dots" key={l.w} d={l.d} strokeWidth={l.w} opacity={l.o} />)}
            <path className="globe-india" d={INDIA} />
            {ARCS.map((d, i) => (
              <g key={i} className={i === active ? 'on' : ''}>
                <path className="net-line" d={d} />
                <path className="net-pulse" d={d} pathLength="100" style={{ animationDelay: `${i * -.38}s` }} />
                <circle className="net-dot" r=".8">
                  <animateMotion dur={`${3.4 + (i % 3) * .6}s`} begin={`${i * -.55}s`} repeatCount="indefinite" path={d} />
                  <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.12;.85;1" dur={`${3.4 + (i % 3) * .6}s`} begin={`${i * -.55}s`} repeatCount="indefinite" />
                </circle>
              </g>
            ))}
            <circle className="net-ring" cx="50" cy="50" r="11" />
            <circle className="net-ring late" cx="50" cy="50" r="11" />
          </svg>
          <span className="hub"><LfMark /></span>{/* 2026-12-31 (user, a line from the nav's LF mark to the old badge here: "fix this"): the hub carries the LF mark, like the nav and the footer, not the phoenix badge */}
          {BUBBLES.map((b, i) => (
            <span className={'bubble' + (b.odd ? ' odd' : '') + (i === active ? ' on' : '')} key={b.name} style={{ left: `${b.x}%`, top: `${b.y}%`, '--rot': `${b.rot}deg`, '--sc': b.sc, '--wd': `${i * -.7}s` }}
                  onMouseEnter={() => { setHold(true); setActive(i) }} onMouseLeave={() => setHold(false)}>
              <img src={b.logo} alt={`${b.name} logo`} loading="lazy" />
            </span>
          ))}
        </div>
      </div>
      </div>
    </section>
  )
}
