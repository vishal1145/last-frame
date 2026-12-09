// The intro's middle act as a "video-wall vortex" (2026-12-09, user reference: a tunnel made of hundreds of small film tiles, twisting
// into a bright light with a play mark at its heart). Our own film stills line a twisting tunnel; the camera rushes down it while light
// streaks fly past, toward a warm amber core. Colours are the studio's (amber / ember), not the reference's red.
// Same API as createParticles3d / createShards: { update(t, act0, act1), destroy() }. Throws without WebGL (the caller falls back).
// Cheap on weak GPUs: one instanced draw for ~800 tiles (a single atlas texture), one for the streaks, one quad for the core.
import * as THREE from 'three'
import { VX, VX_FILM0, VX_FILM, VX_TUNNEL0, VX_TOTAL } from './vortexTiming.js'

const clamp01 = (v) => Math.max(0, Math.min(1, v))
const BARS = false
const sstep = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t) }

const COLS = 8, ROWS = 8, CW = 256, CH = 144 // the atlas: 64 cells of 256×144 in one 2048×1152 texture
const PER_RING = 18, RINGS = 46, R = 6, GAP = 1.07
const WALL_Z = 21, GCOLS = 36 // the opening wall: its distance from the lens · tiles per row
const TW = (2 * Math.PI * R / PER_RING) / GAP, TH = TW * 9 / 16, L = RINGS * TH * GAP // tile size on the wall · the tunnel's length

const TILE_VERT = /* glsl */`
  attribute vec3 aInst; /* angle, depth offset, atlas cell */
  attribute float aRnd;
  attribute vec2 aGrid; /* the tile's place in the flat wall the act opens on */
  uniform float uTravel, uTwist, uSpin, uMorph, uBorn;
  varying vec2 vUv, vQ; varying float vD, vRnd, vWave, vBorn;
  void main() {
    vWave = length(aGrid);
    float d = ${L.toFixed(4)} - mod(aInst.y + uTravel, ${L.toFixed(4)});      /* distance down the tunnel; wraps from 0 back to L */
    float dd = d - position.y * ${TH.toFixed(4)};
    float a = aInst.x + uSpin + dd * uTwist + position.x * ${(TW / R).toFixed(5)};
    vec3 p = vec3(cos(a) * ${R.toFixed(1)}, sin(a) * ${R.toFixed(1)}, -dd);
    /* the wall: every tile flat, facing the lens; each one leaves for the tunnel at its own moment (the outer ones last) */
    float th = min(vWave / 30., 1.) * .74 + aRnd * .08;                       /* nearer the middle = born sooner */
    vBorn = smoothstep(th, th + .18, uBorn);
    float pop = (.15 + .85 * vBorn) * (1. + .28 * sin(vBorn * 3.14159));      /* each tile pops out and settles */
    vec3 w = vec3(aGrid * (1. + .12 * (1. - vBorn)) + position.xy * vec2(${TW.toFixed(4)}, ${TH.toFixed(4)}) * pop, -${WALL_Z.toFixed(1)} + (1. - vBorn) * 5.);
    float m = smoothstep(0., 1., clamp(uMorph * 1.6 - length(aGrid) * .012 - aRnd * .25, 0., 1.));
    p = mix(w, p, m);
    float col = mod(aInst.z, ${COLS}.), row = floor(aInst.z / ${COLS}.);
    vUv = vec2((col + uv.x) / ${COLS}., 1. - (row + 1. - uv.y) / ${ROWS}.);
    vQ = uv; vD = mix(.3, dd / ${L.toFixed(4)}, m); vRnd = aRnd;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
  }`
const TILE_FRAG = /* glsl */`
  uniform sampler2D map; uniform float uAlpha, uGlow, uBorn, uTime, uShimmer;
  varying vec2 vUv, vQ; varying float vD, vRnd, vWave, vBorn;
  void main() {
    vec2 e = min(vQ, 1. - vQ);
    if (min(e.x * 1.78, e.y) < .035) discard;                       /* a dark seam between the tiles */
    vec3 c = texture2D(map, vUv).rgb;
    float lum = dot(c, vec3(.299, .587, .114));
    c = mix(vec3(lum), c, 1.35) * (1.05 + .5 * vRnd);                /* richer colour, each tile lit a little differently */
    float far = smoothstep(.3, 1., vD);
    c = mix(c, vec3(1., .66, .26) * 1.5, far * far * uGlow);          /* the wall dissolves into the light at the far end */
    c *= .55 + .45 * smoothstep(0., .1, vD);                          /* tiles right at the lens are in shadow */
    /* the wall is alive: rings of light roll outward from the middle, and every tile flickers a little on its own */
    float ring = smoothstep(.55, 1., sin(vWave * .34 - uTime * 2.6));
    c *= 1. + uShimmer * (ring * .55 - .12 + .1 * sin(uTime * 5. + vRnd * 60.));
    c *= 1. + (1. - uShimmer) * .4 * smoothstep(.72, 1., sin(vD * 42. - uTime * 9.)); /* in the tunnel: rings of light race down the wall */
    if (vBorn < .01) discard;
    c = mix(vec3(1., .78, .45) * 1.6, c, smoothstep(.35, 1., vBorn));       /* a tile is born white-hot amber and cools into its picture */
    gl_FragColor = vec4(c * vBorn, uAlpha * smoothstep(0., .022, vD));
  }`
const STREAK_VERT = /* glsl */`
  attribute vec4 aS; /* angle, depth offset, length, speed */
  uniform float uTravel, uTwist, uSpin;
  varying vec2 vQ; varying float vHue, vD;
  void main() {
    float d = ${L.toFixed(4)} - mod(aS.y + uTravel * aS.w, ${L.toFixed(4)});
    float dd = d - position.y * aS.z;
    float a = aS.x + uSpin + dd * uTwist + position.x * .012;
    vec3 p = vec3(cos(a), sin(a), 0.) * ${(R * .965).toFixed(3)} + vec3(0., 0., -dd);
    vQ = uv; vHue = fract(aS.x * 7.31); vD = dd / ${L.toFixed(4)};
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
  }`
const STREAK_FRAG = /* glsl */`
  uniform float uAlpha, uStreak; varying vec2 vQ; varying float vHue, vD;
  void main() {
    float a = sin(vQ.y * 3.14159) * (1. - abs(vQ.x - .5) * 2.);
    vec3 c = mix(vec3(1., .32, .12), vec3(1., .78, .36), vHue);     /* ember to amber */
    gl_FragColor = vec4(c * a * uAlpha * uStreak * (.35 + .65 * smoothstep(0., .25, vD)) * 1.6, 1.);
  }`
const CORE_FRAG = /* glsl */`
  uniform float uAlpha, uPulse; varying vec2 vUv;
  void main() {
    vec2 p = vUv - .5; float r = length(p);
    float g = exp(-r * r * 26.) * 1.15 + exp(-r * r * 220.) * 1.4 + exp(-abs(p.y) * 90.) * exp(-abs(p.x) * 5.) * .55; /* halo · hot heart · a lens streak */
    vec3 c = mix(vec3(1., .42, .12), vec3(1., .86, .6), clamp(g, 0., 1.)) * g * (1. + .12 * uPulse);
    vec2 q = p * 1.6;                                                   /* a play mark: a triangle pointing right */
    float t = smoothstep(0., .004, min(q.x + .035, (.045 - q.x) * .5625 - abs(q.y)));
    c = mix(c, vec3(1.), t * .95);
    gl_FragColor = vec4(c * uAlpha, 1.);
  }`

export function createVortex3d(host, films, { getPointer } = {}) {
  let tiltX = 0, tiltY = 0
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'high-performance' })
  if (!renderer.getContext()) throw new Error('no webgl')
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.25))
  renderer.setClearColor(0x000000, 0)
  const cv = renderer.domElement; cv.className = 'vx3-cv'; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;opacity:0'; host.appendChild(cv)
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(78, 1, .05, L + 20)

  // the atlas: every still drawn into its cells as it arrives (cells repeat the stills in order); a warm dark fill until then
  const ac = document.createElement('canvas'); ac.width = COLS * CW; ac.height = ROWS * CH
  const g = ac.getContext('2d'); g.fillStyle = '#1a120a'; g.fillRect(0, 0, ac.width, ac.height)
  const atlas = new THREE.CanvasTexture(ac); atlas.colorSpace = THREE.SRGBColorSpace; atlas.minFilter = THREE.LinearFilter; atlas.generateMipmaps = false
  const posters = films.map((f) => f.poster).filter(Boolean), imgs = []
  let alive = true, atlasDirty = false, atlasAt = 0 // the 9 MB atlas is re-sent to the GPU at most every 300 ms, not once per arriving still
  posters.forEach((src, i) => {
    const im = new Image(); im.decoding = 'async'; imgs.push(im)
    im.onload = () => {
      if (!alive) return
      for (let c = i; c < COLS * ROWS; c += posters.length) g.drawImage(im, (c % COLS) * CW, Math.floor(c / COLS) * CH, CW, CH)
      atlasDirty = true
    }
    im.src = src
  })

  const U = { uTravel: { value: 0 }, uTwist: { value: 0 }, uSpin: { value: 0 }, uAlpha: { value: 0 }, uGlow: { value: 1 }, uPulse: { value: 0 }, uMorph: { value: 0 }, uStreak: { value: 0 }, uBorn: { value: 0 }, uTime: { value: 0 }, uShimmer: { value: 1 }, map: { value: atlas } }
  const inst = (n, name, size, fill) => { const a = new Float32Array(n * size); for (let i = 0; i < n; i++) fill(a, i * size, i); return [name, new THREE.InstancedBufferAttribute(a, size)] }
  const quad = () => { const q = new THREE.InstancedBufferGeometry(); const p = new THREE.PlaneGeometry(1, 1); q.index = p.index; q.setAttribute('position', p.getAttribute('position')); q.setAttribute('uv', p.getAttribute('uv')); return q }

  const n = PER_RING * RINGS, tiles = quad(); tiles.instanceCount = n
  tiles.setAttribute(...inst(n, 'aInst', 3, (a, o, i) => { const ring = Math.floor(i / PER_RING), k = i % PER_RING; a[o] = (k + (ring % 2) * .5) / PER_RING * Math.PI * 2; a[o + 1] = ring * TH * GAP; a[o + 2] = (i * 7 + ring * 3) % (COLS * ROWS) }))
  const grows = Math.ceil(n / GCOLS)
  tiles.setAttribute(...inst(n, 'aGrid', 2, (a, o, i) => { a[o] = ((i % GCOLS) - (GCOLS - 1) / 2) * TW * GAP; a[o + 1] = (Math.floor(i / GCOLS) - (grows - 1) / 2) * TH * GAP }))
  tiles.setAttribute(...inst(n, 'aRnd', 1, (a, o) => { a[o] = Math.random() }))
  const tileMat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: TILE_VERT, fragmentShader: TILE_FRAG, transparent: true, side: THREE.DoubleSide })
  const tileMesh = new THREE.Mesh(tiles, tileMat); tileMesh.frustumCulled = false; scene.add(tileMesh)

  const sn = 70, streaks = quad(); streaks.instanceCount = sn
  streaks.setAttribute(...inst(sn, 'aS', 4, (a, o) => { a[o] = Math.random() * Math.PI * 2; a[o + 1] = Math.random() * L; a[o + 2] = 5 + Math.random() * 12; a[o + 3] = 1.5 + Math.random() * 1.5 }))
  const add = { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }
  const streakMesh = new THREE.Mesh(streaks, new THREE.ShaderMaterial({ uniforms: U, vertexShader: STREAK_VERT, fragmentShader: STREAK_FRAG, ...add })); streakMesh.frustumCulled = false; scene.add(streakMesh)

  const core = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: CORE_FRAG, ...add, depthTest: false }))
  core.position.z = -L * .8; core.scale.setScalar(L * .62); core.renderOrder = 5; scene.add(core)

  // the close-ups (the reference: one tile of the wall grows until it is the whole screen, plays, drops back into the wall, and then
  // the next one opens): for each, the camera flies to its tile; once it fills the view a real <video> of that film fades in and plays.
  const midRow = Math.floor(grows / 2), pitchX = TW * GAP, pitchY = TH * GAP
  const SPOTS = [[GCOLS / 2, midRow, 6], [GCOLS / 2 - 4, midRow + 2, 5], [GCOLS / 2 + 3, midRow - 2, films.length - 1, 1.85]].slice(0, VX.FILMS) // tile column, row · which film · (optional) stop at this second, before the clip cuts to its next scene
  const shots = SPOTS.map(([col, row, fi, stop]) => {
    const f = films[((fi % films.length) + films.length) % films.length], cellNo = films.indexOf(f)
    tiles.getAttribute('aInst').setZ(row * GCOLS + col, cellNo)
    const v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'; v.poster = f.poster; v.src = f.clip
    v.style.cssText = 'position:absolute;left:0;top:50%;width:100%;transform:translateY(-50%);object-fit:cover;opacity:0;display:block'
    // warm the decoder now (a muted play, paused on the first frame) so opening the film later is instant: no seek, no buffering hitch
    v.addEventListener('canplay', () => { if (!v._warm) { v._warm = true; v.play().then(() => { if (!v._live) { v.pause(); v.currentTime = 0 } }).catch(() => {}) } }, { once: true })
    host.appendChild(v)
    // the film's name, set like a title card in the lower corner while it plays
    const cap = document.createElement('div')
    cap.style.cssText = 'position:absolute;left:clamp(18px,6vw,84px);bottom:clamp(64px,12vh,120px);opacity:0;color:#F2F1EC;pointer-events:none;text-shadow:0 2px 18px rgba(0,0,0,.65)'
    cap.innerHTML = '<i style="display:block;width:clamp(36px,5vw,64px);height:3px;background:#E8A013;border-radius:2px;margin-bottom:12px;transform-origin:0 50%"></i>'
      + '<b style="display:block;font-family:var(--disp);font-weight:800;text-transform:uppercase;letter-spacing:.03em;line-height:.95;font-size:clamp(34px,6.4vw,88px)"></b>'
      + '<span style="display:block;margin-top:8px;font-family:var(--mono);font-size:clamp(10px,1.1vw,13px);letter-spacing:.22em;text-transform:uppercase;opacity:.82"></span>'
    cap.querySelector('b').textContent = f.title || ''
    cap.querySelector('span').textContent = `Film 0${SPOTS.findIndex((x) => x[0] === col && x[1] === row) + 1} / 0${SPOTS.length} · A Last Frame Studio film`
    host.appendChild(cap)
    return { v, stop, cap, bar: cap.querySelector('i'), title: cap.querySelector('b'), on: false, x: (col - (GCOLS - 1) / 2) * pitchX, y: (row - (grows - 1) / 2) * pitchY }
  })
  // extra craft (user: "is intro section ko thoda aur creative karo"):
  // · a warm light leak that washes over the picture every time the camera moves fast (a film opening / closing)
  // · cinema bars that slide in while a film plays full screen (wide screens only: on a tall phone the film already sits in a band)
  // · a ring of light that bursts outward when the logo comes out of the tunnel's glare
  const leak = document.createElement('div'); leak.style.cssText = 'position:absolute;inset:0;opacity:0;pointer-events:none;mix-blend-mode:screen;background:radial-gradient(90% 70% at 18% 30%,rgba(255,170,60,.75),transparent 60%),radial-gradient(70% 60% at 86% 78%,rgba(255,90,40,.55),transparent 62%)'
  const bars = [0, 1].map((k) => { const b = document.createElement('div'); b.style.cssText = `position:absolute;left:0;right:0;${k ? 'bottom' : 'top'}:0;height:9vh;background:#050505;transform:scaleY(0);transform-origin:50% ${k ? '100%' : '0'};pointer-events:none`; return b })
  const ringEl = document.createElement('div'); ringEl.style.cssText = 'position:absolute;left:50%;top:50%;width:26vmin;height:26vmin;margin:-13vmin 0 0 -13vmin;border-radius:50%;border:2px solid rgba(255,200,110,.9);box-shadow:0 0 40px 6px rgba(255,160,50,.55),inset 0 0 30px rgba(255,160,50,.4);opacity:0;pointer-events:none'
  const sparkCv = document.createElement('canvas'); sparkCv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:none'
  const sg = sparkCv.getContext('2d')
  const SPARKS = Array.from({ length: 90 }, () => ({ a: Math.random() * Math.PI * 2, v: .25 + Math.random() * .75, r: .6 + Math.random() * 1.8, d: Math.random() * .25, c: Math.random() }))
  const drawSparks = (k, cx, cy, reach) => { // k: 0 → 1 over the burst
    const on = k > 0 && k < 1
    if (on !== sparkCv._on) { sparkCv._on = on; sparkCv.style.display = on ? 'block' : 'none' }
    if (!on) return
    if (sparkCv.width !== vw || sparkCv.height !== vh) { sparkCv.width = vw; sparkCv.height = vh }
    sg.clearRect(0, 0, vw, vh); sg.globalCompositeOperation = 'lighter'; sg.lineCap = 'round'
    for (const p of SPARKS) {
      const u = clamp01((k - p.d) / (1 - p.d)); if (u <= 0) continue
      const e = 1 - Math.pow(1 - u, 2.4), e0 = 1 - Math.pow(1 - Math.max(0, u - .07), 2.4)
      const x = cx + Math.cos(p.a) * reach * p.v * e, y = cy + Math.sin(p.a) * reach * p.v * e + u * u * reach * .08 // a little gravity
      const x0 = cx + Math.cos(p.a) * reach * p.v * e0, y0 = cy + Math.sin(p.a) * reach * p.v * e0
      sg.strokeStyle = `rgba(255,${Math.round(150 + 80 * p.c)},${Math.round(40 + 60 * p.c)},${((1 - u) * .9).toFixed(3)})`; sg.lineWidth = p.r
      sg.beginPath(); sg.moveTo(x0, y0); sg.lineTo(x, y); sg.stroke()
    }
  }
  const extras = [leak, ...bars, ringEl, sparkCv]
  // the act opens on the studio's mark alone (the reference opens on its own logo); the wall of films then lights up behind it
  const mark = document.createElement('img'); mark.alt = ''; mark.decoding = 'async'; mark.src = '/brand/logo-phoenix-light.webp?v=6'
  mark.style.cssText = 'position:absolute;left:50%;top:50%;width:min(46vmin,340px);height:auto;opacity:0;pointer-events:none;will-change:transform,opacity'
  host.appendChild(bars[0]); host.appendChild(bars[1]); host.appendChild(leak); host.appendChild(ringEl); host.appendChild(sparkCv); host.appendChild(mark)

  let vw = 0, vh = 0
  const size = () => { const w = host.clientWidth || innerWidth, h = host.clientHeight || innerHeight; if (w === vw && h === vh) return; vw = w; vh = h; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix() }
  size(); addEventListener('resize', size)
  let shown = false
  return {
    update(t, act0, act1) {
      const p = (t - act0) / (act1 - act0)
      if (p < -.06 || p > 1.001) { if (shown) { shown = false; cv.style.opacity = 0; mark.style.opacity = 0; leak.style.opacity = 0; ringEl.style.opacity = 0; drawSparks(0, 0, 0, 0); bars.forEach((b) => { b.style.transform = 'scaleY(0)' }); shots.forEach((h) => { h.v.style.opacity = 0; h.cap.style.opacity = 0; h.v.pause(); h.on = false }) } return }
      // the act, beat by beat (vortexTiming.js holds the lengths): the logo alone → it shrinks away while the wall of films lights up →
      // the wall → film after film: the camera flies in, the film fills the screen and plays, the camera backs out → the wall peels into a
      // twisting tunnel, the rush down it, and the light floods (the logo act takes over)
      const q = clamp01(p), ms = q * VX_TOTAL, seg = (a, b) => sstep(a, b, ms)
      const a = seg(VX.LOGO - 150, VX.LOGO + 350) * (1 - seg(VX_TOTAL - 420, VX_TOTAL - 60)) // the tunnel fades once the logo is out of the light
      const pushes = shots.map((h, k) => { const s0 = VX_FILM0 + k * VX_FILM; return seg(s0, s0 + VX.IN) * (1 - seg(s0 + VX.IN + VX.PLAY, s0 + VX_FILM)) })
      const m = seg(VX_TUNNEL0 + 150, VX_TUNNEL0 + 1000), rush = seg(VX_TUNNEL0 + 250, VX_TOTAL), flood = seg(VX_TOTAL - 1150, VX_TOTAL - 550)
      U.uBorn.value = seg(VX.LOGO - 100, VX.LOGO + VX.BORN)
      // the logo: alone at the start (it shrinks away as the wall lights up) … and at the end it comes OUT of the light at the tunnel's
      // far end (user: "jo center me light aa rahi hai wahan se logo aaye"): it grows from a point in the glare to the size and place of
      // the page's own logo (.sk-logo), which takes over for the move to the nav
      const mk = 1 - seg(VX.LOGO, VX.LOGO + 500), breathe = 1 + .035 * Math.sin(t * .006)
      const born2 = seg(VX_TOTAL - 1000, VX_TOTAL - 250), e2 = 1 - Math.pow(1 - born2, 3)
      const ref = host.parentElement?.querySelector('.sk-logo'), w1 = ref?.offsetWidth || 236, top1 = ref ? ref.offsetTop / (host.clientHeight || 1) * 100 : 44
      if (ms < VX_TOTAL / 2) {
        mark.style.width = 'min(46vmin,340px)'; mark.style.top = '50%'
        mark.style.opacity = (sstep(-.01, .008, p) * mk).toFixed(3)
        mark.style.transform = `translate(-50%,-50%) scale(${((.25 + .75 * mk) * breathe).toFixed(3)})`
        mark.style.filter = `drop-shadow(0 0 ${(18 + 14 * Math.sin(t * .006)).toFixed(0)}px rgba(232,160,19,.55))`
      } else {
        mark.style.width = w1 + 'px'; mark.style.top = (50 + (top1 - 50) * e2).toFixed(2) + '%'
        mark.style.opacity = seg(VX_TOTAL - 1000, VX_TOTAL - 700).toFixed(3)
        mark.style.transform = `translate(-50%,-50%) scale(${(.04 + .96 * e2).toFixed(3)})`
        mark.style.filter = `brightness(${(1 + 1.6 * (1 - born2)).toFixed(2)}) drop-shadow(0 0 ${(46 - 28 * born2).toFixed(0)}px rgba(255,190,90,${(.95 - .45 * born2).toFixed(2)}))` // white-hot as it leaves the light
      }
      if (!shown) { shown = true; size() }
      cv.style.opacity = a.toFixed(3)
      U.uAlpha.value = 1
      U.uMorph.value = m
      U.uTravel.value = rush * 22 + rush * rush * rush * 95
      U.uSpin.value = rush * 1.7
      U.uTwist.value = .02 + .07 * rush                      // the wall winds up as we speed down it
      U.uGlow.value = .7 + .6 * rush + 3 * flood
      U.uPulse.value = Math.sin(t * .012)
      U.uStreak.value = rush
      const tall = vw < vh, fov0 = tall ? 86 : 74, tanv = Math.tan(fov0 * Math.PI / 360), asp = vw / vh
      // how close the lens must come for the tile to fill the view: wide screens are covered edge to edge; a tall phone fits the film's width
      const dFill = (tall ? TW / (2 * tanv * asp) : Math.min(TH / (2 * tanv), TW / (2 * tanv * asp))) * .93
      let cx = 0, cy = 0, cz = 2.2 * seg(VX.LOGO, VX_FILM0) * (1 - m) // a slow push-in on the wall
      pushes.forEach((u, k) => { cx += shots[k].x * u; cy += shots[k].y * u; cz = Math.max(cz, (WALL_Z - dFill) * (1 - Math.pow(1 - u, 2.2))) }) // fast off the mark, easing onto the film
      camera.position.set(cx, cy, -cz)
      // the reference's zoom blur: the picture smears while the camera is moving fast (in and out of each film), sharp when it rests
      let speed = 0
      shots.forEach((h, k) => { const s0 = VX_FILM0 + k * VX_FILM; speed += Math.sin(Math.PI * seg(s0, s0 + VX.IN)) + Math.sin(Math.PI * seg(s0 + VX.IN + VX.PLAY, s0 + VX_FILM)) })
      const bl = Math.round(speed * 4) // whole pixels only, 4 px at most: a big blur on a full-screen canvas was part of the stutter
      if (bl !== cv._bl) { cv._bl = bl; cv.style.filter = bl ? `blur(${bl}px)` : '' }
      U.uTime.value = t * .001; U.uShimmer.value = 1 - m
      const lk = Math.min(.8, speed * .55); leak.style.display = lk > .02 ? 'block' : 'none'; leak.style.opacity = lk.toFixed(3)
      let playing = 0
      shots.forEach((h, k) => { const s0 = VX_FILM0 + k * VX_FILM; playing = Math.max(playing, seg(s0 + VX.IN - 100, s0 + VX.IN + 300) * (1 - seg(s0 + VX.IN + VX.PLAY - 150, s0 + VX.IN + VX.PLAY + 150))) })
      // the cinema bars are off (user: "top and bottom black aa raha hai, kat raha hai"): the film now shows edge to edge. BARS = true brings them back.
      bars.forEach((b) => { b.style.transform = `scaleY(${(BARS && vw >= vh ? playing : 0).toFixed(3)})` })
      // two bursts: when the logo gives way to the wall (the films blast out from it), and when it comes back out of the tunnel's light
      const burst0 = seg(VX.LOGO - 60, VX.LOGO + 900) , burst1 = seg(VX_TOTAL - 760, VX_TOTAL - 60), first = ms < VX_TOTAL / 2, burst = first ? burst0 : burst1
      ringEl.style.top = mark.style.top
      ringEl.style.opacity = (Math.sin(Math.PI * Math.min(1, burst * 1.15)) * .9).toFixed(3)
      ringEl.style.transform = `scale(${(.2 + (first ? 11 : 7) * (1 - Math.pow(1 - burst, 2))).toFixed(3)})`
      drawSparks(burst, vw / 2, vh * parseFloat(mark.style.top) / 100, Math.max(vw, vh) * (first ? .62 : .46))
      camera.fov = fov0 + (tall ? 22 : 38) * seg(VX_TUNNEL0 + 900, VX_TOTAL) // the lens opens in the rush: the warp
      camera.rotation.z = -rush * .55 + speed * .035 // a slight roll with every move
      // the wall leans toward the pointer (not while a film is open); in the rush the camera trembles
      const P = getPointer?.(), still = 1 - Math.max(0, ...pushes)
      tiltX += (((P && P.in ? P.x / vw - .5 : 0) * still) - tiltX) * .06; tiltY += (((P && P.in ? P.y / vh - .5 : 0) * still) - tiltY) * .06
      const shake = rush * rush * (1 - flood) * .012
      camera.rotation.y = -tiltX * .16 + Math.sin(t * .071) * shake; camera.rotation.x = -tiltY * .11 + Math.sin(t * .093 + 1.7) * shake
      camera.updateProjectionMatrix()
      core.scale.setScalar(L * (.4 * m + .5 * rush * rush + 2.6 * flood)) // no light on the wall · the tunnel's far end · the flash
      // the live film over its tile
      shots.forEach((h, k) => {
        const u = pushes[k], want = u > .4
        if (want !== h.on) { h.on = want; h.v._live = want; if (want) h.v.play().catch(() => {}); else h.v.pause() }
        if (h.stop && h.on && h.v.currentTime > h.stop) h.v.pause() // hold the last frame of the wanted scene
        h.v.style.opacity = sstep(.86, 1, u).toFixed(3)
        // the name comes up a beat after the film has opened and leaves just before it closes
        const s0 = VX_FILM0 + k * VX_FILM, c = seg(s0 + VX.IN + 150, s0 + VX.IN + 550) * (1 - seg(s0 + VX.IN + VX.PLAY - 250, s0 + VX.IN + VX.PLAY + 50))
        h.cap.style.opacity = (h.cap.querySelector('b').textContent ? c : 0).toFixed(3)
        h.cap.style.transform = `translateY(${((1 - c) * 18).toFixed(1)}px)`; h.bar.style.transform = `scaleX(${c.toFixed(3)})`
        h.title.style.clipPath = `inset(0 ${((1 - Math.min(1, c * 1.25)) * 100).toFixed(1)}% 0 0)` // the name is unveiled left to right
        if (tall) { h.v.style.height = 'auto'; h.v.style.aspectRatio = '16 / 9' } else { h.v.style.height = '100%'; h.v.style.aspectRatio = '' }
      })
      const now = performance.now()
      if (atlasDirty && now - atlasAt > 300) { atlasDirty = false; atlasAt = now; atlas.needsUpdate = true }
      // a film that covers the whole screen (wide screens) hides the wall completely: do not draw the 800 tiles behind it, the video gets the GPU
      const covered = !tall && shots.some((h, k) => pushes[k] > .995)
      if (!covered) renderer.render(scene, camera)
    },
    destroy() {
      alive = false; removeEventListener('resize', size); shots.forEach((h) => { h.v.pause(); h.v.removeAttribute('src'); h.v.remove(); h.cap.remove() }); mark.remove(); extras.forEach((x) => x.remove())
      imgs.forEach((im) => { im.onload = null; im.src = '' })
      ;[tiles, streaks, core.geometry].forEach((x) => x.dispose()); [tileMat, streakMesh.material, core.material].forEach((x) => x.dispose()); atlas.dispose()
      renderer.dispose(); renderer.forceContextLoss?.(); cv.remove()
    },
  }
}
