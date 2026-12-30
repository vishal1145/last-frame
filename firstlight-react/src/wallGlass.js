// "Films in every shape" as a wall of glass (2026-11-23, user: the glass mosaic should fill "poora whole background").
// The whole section is a wall of dark glass triangles. Through it, in the chosen delivery shape, a film shines: the tiles
// inside that window carry the picture (clipped exactly to the shape, so 2.39:1 or 9:16 reads true, with the glass seams
// across it). When the shape changes, the tiles flip in a wave from the window outward — mid-flip each shows its iridescent
// back — and land on the other side with the new film in the new shape. Tiles near the pointer tip toward it; a sheen of
// light crosses the wall now and then. One 2D canvas over the section background.
const clamp01 = (v) => Math.max(0, Math.min(1, v))
const sstep = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t) }
const prng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296 }

export function createWallGlass(host, { shapes, films, getChosen, getRegion, getPointer, reduce }) {
  const cv = document.createElement('canvas'); cv.className = 'sg-cv'; host.appendChild(cv)
  const g = cv.getContext('2d')
  const pat = (w, hh, stops) => { const c = document.createElement('canvas'); c.width = w; c.height = hh; const x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, w, hh); stops.forEach(([o, col]) => gr.addColorStop(o, col)); x.fillStyle = gr; x.fillRect(0, 0, w, hh); return g.createPattern(c, 'repeat') }
  const DARK = pat(520, 520, [[0, '#050505'], [1, '#050505']])
  const BACK = pat(380, 380, [[0, '#2f8f84'], [.3, '#6a5aa8'], [.55, '#c98a52'], [.8, '#2f8f84'], [1, '#6a5aa8']])
  const media = {}
  for (const s of shapes) {
    const f = films[s.k], v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none'; v.src = f.src
    const im = new Image() // its poster is fetched on the first start(), i.e. when the section scrolls into view
    media[s.k] = { v, im, ar: s.ar, poster: f.src.replace('.mp4', '.jpg') }
  }
  let vw = 0, vh = 0, tiles = []
  const cache = document.createElement('canvas'), cg = cache.getContext('2d'); let cacheOk = false
  // 2026-12-30 ("add something more unique and premium"), without a film box: the wall sits on a warm dark base (a film playing
  // behind the glass was tried the same day and taken out: "ye video acha nahi lag raha"), each tile translucent over it.
  const GLASS = 'rgba(5,5,5,.6)' // a tile: what the old opaque DARK fill becomes
  const base = () => { const rg = g.createRadialGradient(vw * .3, vh * .45, 0, vw * .3, vh * .45, Math.hypot(vw, vh) * .7); rg.addColorStop(0, '#2b2218'); rg.addColorStop(1, '#0d0c0a'); g.fillStyle = rg; g.fillRect(0, 0, vw, vh) }
  // Light running through the seams: a few pulses wander along the tile edges, each a bright amber head with a fading tail, choosing a
  // new edge at every vertex. Edges and the vertices that join them come from the mesh (build()).
  let edges = [], atVertex = new Map()
  const pulses = [], PULSE = 420 // ms per edge
  const vkey = (p) => `${Math.round(p[0])},${Math.round(p[1])}`
  const pulseTick = (now) => {
    if (!edges.length) return
    if (pulses.length < 3 && (!pulses.length || now - pulses[pulses.length - 1].born > 700) && Math.random() < .02) { const e = edges[(Math.random() * edges.length) | 0]; pulses.push({ e, from: 0, t0: now, born: now, trail: [], life: 6 + ((Math.random() * 8) | 0) }) }
    for (let i = pulses.length - 1; i >= 0; i--) {
      const p = pulses[i], f = (now - p.t0) / PULSE
      if (f >= 1) { // on to the next edge, out of the vertex just reached
        p.trail.unshift({ e: p.e, from: p.from }); if (p.trail.length > 4) p.trail.pop()
        const at = p.from ? p.e.a : p.e.b, next = (atVertex.get(vkey(at)) || []).filter((e) => e !== p.e)
        if (--p.life <= 0 || !next.length) { pulses.splice(i, 1); continue }
        p.e = next[(Math.random() * next.length) | 0]; p.from = vkey(p.e.a) === vkey(at) ? 0 : 1; p.t0 = now
      }
    }
  }
  const seg = (e, from) => from ? [e.b, e.a] : [e.a, e.b]
  const drawPulses = (now) => {
    g.lineCap = 'round'
    for (const p of pulses) {
      const f = clamp01((now - p.t0) / PULSE), [A, B] = seg(p.e, p.from), hx = A[0] + (B[0] - A[0]) * f, hy = A[1] + (B[1] - A[1]) * f
      p.trail.forEach((t, k) => { const [a, b] = seg(t.e, t.from), al = .5 * (1 - k / 4) * (1 - f * .25); g.strokeStyle = `rgba(232,160,19,${al.toFixed(3)})`; g.lineWidth = 1.2; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke() })
      g.strokeStyle = 'rgba(232,160,19,.22)'; g.lineWidth = 6; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(hx, hy); g.stroke()
      g.strokeStyle = 'rgba(255,214,120,.95)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(hx, hy); g.stroke()
      const rg = g.createRadialGradient(hx, hy, 0, hx, hy, 14); rg.addColorStop(0, 'rgba(255,230,160,.8)'); rg.addColorStop(1, 'rgba(232,160,19,0)'); g.fillStyle = rg; g.fillRect(hx - 14, hy - 14, 28, 28)
    }
    g.lineCap = 'butt'
  }
  const lamp = () => { // a warm pool of light on the glass behind the headline
    const rg = g.createRadialGradient(vw * .27, vh * .44, 0, vw * .27, vh * .44, Math.max(vw * .3, 240)); rg.addColorStop(0, 'rgba(232,160,19,.13)'); rg.addColorStop(1, 'rgba(232,160,19,0)'); g.fillStyle = rg; g.fillRect(0, 0, vw, vh)
  }
  const build = () => { // a jittered triangle mesh over the whole section
    vw = host.clientWidth; vh = host.clientHeight; cv.width = vw; cv.height = vh; cache.width = vw; cache.height = vh; cacheOk = false
    const rnd = prng(77), cell = Math.max(70, Math.min(120, vw / 12)), cols = Math.ceil(vw / cell) + 1, rows = Math.ceil(vh / (cell * .86)) + 1
    const P = []
    for (let r = 0; r <= rows; r++) { P[r] = []; for (let c = 0; c <= cols; c++) P[r][c] = [(c - .5) * cell + (r % 2) * cell * .5 + (rnd() - .5) * cell * .35, (r - .5) * cell * .86 + (rnd() - .5) * cell * .3] }
    tiles = []
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const a = P[r][c], b = P[r][c + 1], d = P[r + 1][c], e = P[r + 1][c + 1]
      for (const tri of ((r + c) % 2 ? [[a, b, e], [a, e, d]] : [[a, b, d], [b, e, d]])) {
        const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3, cy = (tri[0][1] + tri[1][1] + tri[2][1]) / 3
        tiles.push({ v: tri.map((p) => [cx + (p[0] - cx) * .94, cy + (p[1] - cy) * .94]), cx, cy, ph: rnd() * 6.28, tip: 0, e: tri })
      }
    }
    // the seams as a graph: one edge per pair of mesh points, and at each point the edges that meet there (for the pulses)
    const seen = new Map(); edges = []; atVertex = new Map()
    for (const t of tiles) for (let k = 0; k < 3; k++) {
      const a = t.e[k], b = t.e[(k + 1) % 3], key = [vkey(a), vkey(b)].sort().join('|')
      if (seen.has(key)) continue
      const e = { a, b }; seen.set(key, e); edges.push(e)
      for (const p of [a, b]) { const vk = vkey(p); if (!atVertex.has(vk)) atVertex.set(vk, []); atVertex.get(vk).push(e) }
    }
    pulses.length = 0
  }
  const ro = new ResizeObserver(build); ro.observe(host); build()
  // the window: the chosen shape contained in the region
  const windowFor = (k, R) => { const ar = media[k].ar, w = Math.min(R.w, R.h * ar) * .96, h = w / ar; return { x: R.x + (R.w - w) / 2, y: R.y + (R.h - h) / 2, w, h } }
  let cur = null, prev = null, switchAt = -1e9, raf = 0, running = false, full = true // full: the whole wall needs a redraw
  const NONE = { x: -1e5, y: -1e5, w: 0, h: 0 } // the window when there is no film box: off the wall, touching no tile
  const FLIP = 520, WAVE = 900 // each tile's flip, and how long the wave takes to cross the wall
  const drawFilm = (k, W, clipTri) => {
    const m = media[k], src = m.v.readyState >= 2 ? m.v : (m.im.complete && m.im.naturalWidth ? m.im : null)
    g.save(); g.beginPath(); g.moveTo(...clipTri[0]); g.lineTo(...clipTri[1]); g.lineTo(...clipTri[2]); g.closePath(); g.clip()
    g.beginPath(); g.rect(W.x, W.y, W.w, W.h); g.clip()
    if (src) { const sw = src.videoWidth || src.naturalWidth, sh = src.videoHeight || src.naturalHeight, s = Math.max(W.w / sw, W.h / sh); g.drawImage(src, W.x + (W.w - sw * s) / 2, W.y + (W.h - sh * s) / 2, sw * s, sh * s) }
    else { g.fillStyle = '#2a2620'; g.fillRect(W.x, W.y, W.w, W.h) }
    g.restore()
  }
  const hits = (t, W) => { // does the tile touch the window
    const xs = t.v.map((p) => p[0]), ys = t.v.map((p) => p[1])
    return Math.max(...xs) > W.x && Math.min(...xs) < W.x + W.w && Math.max(...ys) > W.y && Math.min(...ys) < W.y + W.h
  }
  const tri = (c, v) => { c.beginPath(); c.moveTo(v[0][0], v[0][1]); c.lineTo(v[1][0], v[1][1]); c.lineTo(v[2][0], v[2][1]); c.closePath() }
  const paintCache = () => { // the still wall: dark glass, a soft highlight, hairline rims — drawn once
    cg.clearRect(0, 0, vw, vh)
    for (const t of tiles) { tri(cg, t.v); cg.fillStyle = GLASS; cg.fill(); cg.fillStyle = `rgba(255,236,210,${(.05 + .03 * Math.sin(t.ph)).toFixed(3)})`; cg.fill(); cg.strokeStyle = 'rgba(255,255,255,.07)'; cg.lineWidth = 1; cg.stroke() }
    cacheOk = true
  }
  const filmRect = (k, W) => { // the film, clipped to the window
    const m = media[k], src = m.v.readyState >= 2 ? m.v : (m.im.complete && m.im.naturalWidth ? m.im : null)
    g.save(); g.beginPath(); g.rect(W.x, W.y, W.w, W.h); g.clip()
    if (src) { const sw = src.videoWidth || src.naturalWidth, sh = src.videoHeight || src.naturalHeight, s = Math.max(W.w / sw, W.h / sh); g.drawImage(src, W.x + (W.w - sw * s) / 2, W.y + (W.h - sh * s) / 2, sw * s, sh * s) }
    else { g.fillStyle = '#2a2620'; g.fillRect(W.x, W.y, W.w, W.h) }
    // the glass seams across the picture, and a little shade so it sits behind the glass
    for (const t of tiles) if (hits(t, W)) { tri(g, t.v); g.fillStyle = 'rgba(255,240,220,.04)'; g.fill(); g.strokeStyle = 'rgba(10,10,12,.55)'; g.lineWidth = 2.2; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = .8; g.stroke() }
    g.restore()
  }
  const overlays = (now, P) => { // one sheen band crossing the wall, and the pointer's light
    const sx = ((now * .00012) % 1.6 - .3) * (vw + vh), lg = g.createLinearGradient(sx - 220, 0, sx + 220, 220)
    lg.addColorStop(0, 'rgba(255,236,210,0)'); lg.addColorStop(.5, 'rgba(255,236,210,.1)'); lg.addColorStop(1, 'rgba(255,236,210,0)')
    g.fillStyle = lg; g.fillRect(0, 0, vw, vh)
    if (P.in) { const rg = g.createRadialGradient(P.x, P.y, 0, P.x, P.y, 200); rg.addColorStop(0, 'rgba(232,160,19,.12)'); rg.addColorStop(1, 'rgba(232,160,19,0)'); g.fillStyle = rg; g.fillRect(P.x - 200, P.y - 200, 400, 400) }
  }
  const frame = (now) => {
    raf = running ? requestAnimationFrame(frame) : 0
    if (!vw || !vh) return // the host is hidden (the light theme keeps its paper): nothing to draw, and no drawImage errors on a 0×0 canvas
    // No window (2026-11-26: the film box was removed, "keep word only"): until 2026-12-30 that meant a still wall; now the wall stays
    // alive without a film — the sheen crosses, tiles tip toward the pointer, and each shape change still flips the wall in a wave
    // (the backs flash iridescent) — only nothing shines through. NONE is a window no tile can touch, so every film path is skipped.
    const R = getRegion()
    const want = getChosen()
    if (want !== cur) { prev = cur; cur = want; switchAt = reduce || !prev ? -1e9 : now; if (R) media[cur].v.play().catch(() => {}) }
    const Wn = R ? windowFor(cur, R) : NONE, Wo = R && prev ? windowFor(prev, R) : Wn
    const since = now - switchAt, ocx = Wn.x + Wn.w / 2, ocy = Wn.y + Wn.h / 2, far = Math.hypot(vw, vh)
    if (prev && since > WAVE + FLIP + 50) { if (prev !== cur) media[prev].v.pause(); prev = null }
    const P = getPointer()
    pulseTick(now)
    g.setTransform(1, 0, 0, 1, 0, 0); if (prev) { g.clearRect(0, 0, vw, vh); base() }
    if (!prev) { // idle: the cached wall + the film in its window + the tiles the pointer tips
      if (!cacheOk) { paintCache(); full = true }
      if (R && !P.in && !tiles.some((t) => t.tip > .02)) { // nothing moves but the film: repaint only its window
        if (full) { g.clearRect(0, 0, vw, vh); g.drawImage(cache, 0, 0); full = false }
        const x = Math.floor(Wn.x) - 3, y = Math.floor(Wn.y) - 3, w = Math.ceil(Wn.w) + 6, h = Math.ceil(Wn.h) + 6
        g.clearRect(x, y, w, h); g.drawImage(cache, x, y, w, h, x, y, w, h)
        filmRect(cur, Wn)
        g.strokeStyle = 'rgba(232,160,19,.75)'; g.lineWidth = 1.5; g.strokeRect(Wn.x + .5, Wn.y + .5, Wn.w - 1, Wn.h - 1)
        return
      }
      full = true
      g.clearRect(0, 0, vw, vh); base(); g.drawImage(cache, 0, 0)
      if (R) filmRect(cur, Wn)
      for (const t of tiles) {
        const pd = P.in ? Math.hypot(t.cx - P.x, t.cy - P.y) : 1e9, tipW = P.in ? Math.pow(clamp01(1 - pd / 190), 2) : 0
        t.tip += (tipW - t.tip) * .12; if (t.tip < .02) continue
        const sx = 1 - t.tip * .35, v = t.v.map((p) => [t.cx + (p[0] - t.cx) * sx, p[1] + (p[1] - t.cy) * t.tip * .06])
        if (hits(t, Wn)) { tri(g, t.v); g.strokeStyle = `rgba(232,160,19,${(.2 + t.tip * .6).toFixed(3)})`; g.lineWidth = 1.4; g.stroke(); continue } // film tiles only glow at the rim
        tri(g, t.v); g.fillStyle = 'rgba(11,10,12,.5)'; g.fill() // the gap the tipped tile leaves (the film shows through it)
        tri(g, v); g.fillStyle = BACK; g.globalAlpha = t.tip * .55; g.fill(); g.globalAlpha = 1
        g.fillStyle = hits(t, Wn) ? 'rgba(0,0,0,0)' : GLASS; if (!hits(t, Wn)) { g.globalAlpha = 1 - t.tip * .5; g.fill(); g.globalAlpha = 1 }
        g.strokeStyle = `rgba(232,160,19,${(.15 + t.tip * .5).toFixed(3)})`; g.lineWidth = 1; g.stroke()
      }
      overlays(now, P); lamp(); drawPulses(now)
      if (R) { g.strokeStyle = 'rgba(232,160,19,.75)'; g.lineWidth = 1.5; g.strokeRect(Wn.x + .5, Wn.y + .5, Wn.w - 1, Wn.h - 1) }
      return
    }
    full = true
    const sheenX = ((now * .00012) % 1.6 - .3) * (vw + vh) // a band of light sweeping the wall
    for (const t of tiles) {
      // the flip: delayed by distance from the window, 0 → π
      const d = Math.hypot(t.cx - ocx, t.cy - ocy) / far
      const f = prev ? clamp01((since - d * WAVE) / FLIP) : 1
      const ang = sstep(0, 1, f) * Math.PI, side = ang < Math.PI / 2 ? 'old' : 'new'
      // the pointer tips nearby tiles a little
      const pd = P.in ? Math.hypot(t.cx - P.x, t.cy - P.y) : 1e9, tipW = P.in ? Math.pow(clamp01(1 - pd / 190), 2) : 0
      t.tip += (tipW - t.tip) * .12
      const sx = Math.abs(Math.cos(ang)) * (1 - t.tip * .35) // the triangle squashes across its vertical axis as it turns
      const v = t.v.map((p) => [t.cx + (p[0] - t.cx) * sx, p[1] + (p[1] - t.cy) * t.tip * .06])
      g.beginPath(); g.moveTo(...v[0]); g.lineTo(...v[1]); g.lineTo(...v[2]); g.closePath()
      const edgeOn = Math.abs(Math.cos(ang)) < .35 && prev
      if (edgeOn) { g.fillStyle = BACK; g.globalAlpha = .9; g.fill(); g.globalAlpha = 1 }
      else {
        g.fillStyle = GLASS; g.fill()
        const k = side === 'old' && prev ? prev : cur, W = side === 'old' && prev ? Wo : Wn
        if (hits(t, W)) { drawFilm(k, W, v); g.beginPath(); g.moveTo(...v[0]); g.lineTo(...v[1]); g.lineTo(...v[2]); g.closePath() } // restore() keeps the clip's path: rebuild ours
      }
      // glass: a soft highlight, the sheen band, the pointer glow and a hairline rim
      const sh = Math.max(0, 1 - Math.abs(t.cx + t.cy - sheenX) / 160)
      const lit = .05 + sh * .16 + t.tip * .22 + .03 * Math.sin(now * .0008 + t.ph)
      g.fillStyle = `rgba(255,236,210,${lit.toFixed(3)})`; g.fill()
      g.strokeStyle = `rgba(255,255,255,${(.07 + t.tip * .3 + sh * .15).toFixed(3)})`; g.lineWidth = 1; g.stroke()
    }
    // the window's edge: an amber hairline round the chosen shape, faded in once the wave has passed
    lamp(); drawPulses(now)
    if (!R) return
    const wa = prev ? sstep(WAVE * .4, WAVE + FLIP, since) : 1
    g.strokeStyle = `rgba(232,160,19,${(.75 * wa).toFixed(3)})`; g.lineWidth = 1.5; g.strokeRect(Wn.x + .5, Wn.y + .5, Wn.w - 1, Wn.h - 1)
  }
  return {
    start() { if (running) return; running = true; if (getRegion()) for (const k in media) if (!media[k].im.src) media[k].im.src = media[k].poster; raf = requestAnimationFrame(frame); if (cur && getRegion()) media[cur].v.play().catch(() => {}) },
    stop() { running = false; cancelAnimationFrame(raf); raf = 0; for (const k in media) media[k].v.pause() },
    destroy() { this.stop(); ro.disconnect(); host.replaceChildren() },
  }
}
