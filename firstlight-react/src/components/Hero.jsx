import React, { useEffect, useRef, useState } from 'react'
import { projects, workFilms, heroVideo } from '../data.js'
import { LAND, INDIA } from '../globeDots.js'
import FilmReel from './FilmReel.jsx'
import { wa, waLead, WA_MSG, WA_ICON } from './Nav.jsx'
import Lightbox from './Lightbox.jsx'
import '../hero-motion.css'
import { VX_TOTAL } from '../vortexTiming.js'
import { createShards } from '../shards.js'
import { createTunnel } from '../tunnel.js'
import { createGlass3d } from '../glass3d.js'
import { track } from '../analytics.js'

// the hero's colours, one palette for the whole section (2026-12-03: black, midnight blue, three pastels, ivory, blue-violet, wine, two
// emeralds and royal purple were each tried in one afternoon, so the candidates live here side by side; ?bg=name previews one).
// c = the lens scene's glows at top-left, top-right, bottom-right, bottom-left, bottom · base/dark = its floor and its shadows ·
// g = the section's top / middle / bottom gradient · glow, ember = the soft lights of the later scenes (hero-motion.css reads these as --h*)
const VF_BG = {
  royal: { base: '#12062E', dark: '12,5,30', c: ['110,40,220', '170,60,240', '80,30,180', '230,150,40', '140,40,200'], g: ['#0C0422', '#1C0A48', '#10062C'], glow: '120,50,220', ember: '230,150,40' },
  wine: { base: '#1C0410', dark: '20,2,10', c: ['176,14,48', '120,10,44', '222,28,56', '236,160,60', '190,20,70'], g: ['#14030A', '#4A0A1E', '#22050F'], glow: '190,30,60', ember: '230,160,70' },
  sapphire: { base: '#04102E', dark: '3,8,26', c: ['24,70,200', '14,40,140', '30,90,230', '226,170,70', '20,60,180'], g: ['#030A1E', '#0B2A6B', '#06143A'], glow: '40,90,220', ember: '230,170,80' },
  // built from the site's own tokens: --night #131310, --ink #191A16, --amber #E8A013, tally red #E34F2F
  brand: { base: '#131310', dark: '12,12,9', c: ['110,72,10', '46,32,8', '84,54,8', '120,44,24', '64,44,10'], g: ['#0E0E0B', '#2B1E0A', '#131310'], glow: '232,160,19', ember: '227,79,47' },
  // bright + on-brand trials: all three lean on the site's amber (#E8A013) and tally red (#E34F2F)
  blaze: { base: '#6A2006', dark: '46,12,2', c: ['255,170,20', '255,96,40', '240,70,40', '255,205,70', '255,130,20'], g: ['#4A1404', '#C4500E', '#6A2006'], glow: '255,150,30', ember: '255,210,100' },
  dusk: { base: '#3A1466', dark: '22,8,44', c: ['150,60,240', '255,150,20', '255,90,50', '120,50,230', '255,190,60'], g: ['#2A0E5A', '#8A2E6E', '#D8640F'], glow: '255,140,40', ember: '255,200,90' },
  rosegold: { base: '#7A1638', dark: '44,8,22', c: ['255,80,110', '255,160,30', '230,50,90', '255,200,80', '255,110,60'], g: ['#5A0E2C', '#C2324A', '#E07A12'], glow: '255,120,70', ember: '255,205,100' },
  // light stage (user picked "light background" 2026-12-04): the page's own paper with sunny amber/peach washes. light:true flips the canvas ink + adds .hx-light
  paper: { light: true, base: '#F4F0E4', dark: '236,212,166', c: ['255,190,70', '255,160,120', '255,214,120', '255,140,90', '255,200,90'], g: ['#F6F2E6', '#FBE2AE', '#F2F1EC'], glow: '232,160,19', ember: '227,79,47' },
  // the opening only (VF_LENS): a black-hole look from the user's reference (2026-12-04) - black space, a fiery accretion swirl round the lens
  vortex: { swirl: true, base: '#050404', dark: '3,2,2', c: ['26,10,3', '8,6,8', '30,12,3', '20,8,3', '10,6,6'], g: ['#050404', '#1A0C04', '#0A0604'], glow: '255,140,40', ember: '255,190,90' },
  // the original committed hero: navy-black night with an amber glow (user, 2026-12-04: "phle jaisa tha black, not purple")
  night: { base: '#04050C', dark: '3,4,9', c: ['40,30,16', '10,12,28', '34,22,10', '16,14,30', '24,16,10'], g: ['#04060E', '#090C1A', '#0C0F17'], glow: '255,190,120', ember: '232,120,50' },
  noir: { base: '#070605', dark: '4,3,2', c: ['120,80,14', '60,40,8', '150,100,20', '232,160,19', '200,130,20'], g: ['#050403', '#1A1206', '#0A0805'], glow: '160,110,30', ember: '232,160,19' },
  peacock: { base: '#041A20', dark: '2,14,18', c: ['10,120,140', '8,80,110', '14,140,150', '224,130,60', '10,110,130'], g: ['#03141A', '#0A4A5A', '#06222B'], glow: '16,130,150', ember: '220,130,70' },
  aubergine: { base: '#180614', dark: '14,3,12', c: ['140,30,110', '90,20,100', '170,40,120', '236,160,130', '150,30,100'], g: ['#12040F', '#3E1038', '#1E0719'], glow: '150,40,120', ember: '236,170,140' },
  emeraldgold: { base: '#061C12', dark: '4,18,11', c: ['24,128,78', '15,81,50', '18,110,66', '200,162,90', '200,162,122'], g: ['#04140C', '#0D4429', '#072417'], glow: '30,140,84', ember: '200,162,122' }, // the user's reference card (#0F5132 + #C8A27A): turned down once built
}
const VF_BG_DEFAULT = 'night' // user asked for a light background (2026-12-04); royal was the earlier pick from the six-up sheet
const VF_BG_PICK = (() => { try { const q = new URLSearchParams(window.location.search).get('bg'); return VF_BG[q] ? q : VF_BG_DEFAULT } catch { return VF_BG_DEFAULT } })()
// the lens opening paints its own stage, so it can differ from the rest of the hero: ?lens=name previews, 'same' follows ?bg
const VF_LENS = (() => { try { const q = new URLSearchParams(window.location.search).get('lens'); return q === 'same' ? VF_BG[VF_BG_PICK] : VF_BG[q] || VF_BG.vortex } catch { return VF_BG.vortex } })()
const VF_LIGHT = !!VF_BG[VF_BG_PICK].light, LENS_LIGHT = !!VF_LENS.light, VF_INK = LENS_LIGHT ? '25,26,22' : '242,241,236', VF_LINE = LENS_LIGHT ? '232,160,19' : '232,160,19'
if (VF_LIGHT) try { document.documentElement.classList.add('hx-lt') } catch { /* no document */ }
const HERO_VARS = (({ g, glow, ember, dark }) => ({ '--hb0': g[0], '--hb1': g[1], '--hb2': g[2], '--hglow': glow, '--hember': ember, '--hdark': dark }))(VF_BG[VF_BG_PICK])
const SHOW_REEL = false
const reduceMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

// Studio-ident hero, all in one 3D language. Stars → the dotted earth (the site's own globe data, India lit) grows toward
// the camera → through the atmosphere and the clouds → a film corridor: the eight films hang in deep space and the camera
// flies between them → the light of the field gathers into one point that flares into the brand mark, the wordmark joins
// it → the logo flies into the nav, and an amber lead runs from it to the headline, the button and the film ring, which
// ignites and keeps turning. The stage the hero settles into (night, stars, drifting bokeh dust, rays from the logo) is
// the same space the corridor flew through. Everything is drawn in code; no stock footage.
// the opening, act by act (ms). ≈14.1 s, then the lead (LEAD_MS) and the ring lighting card by card: ~18 s to settled
// (user, 2026-11-22: "poora animation 15–20 sec tak chale"; before that it was 7.2 s + a 1.5 s lead)
// (the 3.2 s "set" act with four lamp cones was cut the same night: "mountain part looking bakwas" — its time went to the corridor)
// (2026-11-23, "ye blank jaisa kyu aa rha hai": the haze + soft clouds held an empty screen for ~1.3 s. Now the haze is a
// short glow at the rim, the clouds rush outward like a tunnel and the first film is already in the middle of the view)
const T = { space: 1200, approach: 1750, clouds: 350, corridor: 4550, converge: 1000, logo: 900, hold: 1550, dock: 700 }
// (2026-11-25, user: "ye earth thoda slow work krna hai": space 1400→2000, approach 1900→3200 — the earth comes in calmly)
const M = {}; { let a = 0; for (const k in T) { M[k] = [a, a + T[k]]; a += T[k] } M.end = a }
// 2026-12-09 (manager: "Intro: cut to about 3 seconds, skip it on repeat visits"). The 3-second cut was tried twice the same day (only the
// logo act; then everything fast-forwarded) and the user turned both down: "jaise pehle tha sab rakho, bas animation use na dikhe jo pehle
// dekh liye hai". So the opening plays in full, as before, and only the repeat-visit skip stays: a browser that has seen the intro once
// goes straight to the hero; ?intro=1 plays it again.
const INTRO_KEY = 'lf-intro-seen'
// 2026-12-30 (user: "jo intro start hota hai use hta do"): the opening no longer plays for anyone — every visit goes straight to the
// settled hero (the repeat-visit path below). ?intro=1 still plays it, for a look at it; ?hx_t=<ms> still pins a frame of it.
const INTRO_SEEN = !(typeof location !== 'undefined' && (new URLSearchParams(location.search).has('intro') || new URLSearchParams(location.search).has('hx_t')))
const LEAD_MS = 800 // was 2600 until 2026-12-09 ("5 sec ka do": 3 × 1.0 s screens + 0.7 s dock + 1.3 s lead = 5.0 s)
// 2026-12-09 (user: "abhi sabka 1.5 sec karna, saari screen ka"): the opening keeps every act, but each of its three screens — the
// earth (space → clouds), the film tunnel (corridor) and the logo (converge → hold) — now plays in SCREEN_MS of real time. The acts keep
// their own lengths in T; warp() maps the real clock onto them. The dock after it runs at normal speed. SCREEN_MS = 0 → the old full length.
// 2026-12-09, evening (user, with a reference clip: "aise… ek video close-up chale, phir logo aaye, logo navbar pe, then hero section as it
// is"): the opening is now  wall of films → vortex → rush  (the corridor act, vortex3d.js), then the film-strip close-up and the logo (the
// converge → hold acts, as before), then the dock. The earth acts (space → clouds) are no longer played: the clock starts at the corridor.
// Later the same evening ("starting me jo ACTION wala aa raha hai wo na aaye, thoda slow karo, ek video aaye phir jaye… phir logo ban jaye"):
// the old viewfinder opening (the "we make … ACTION" words) is not rendered at all now (VORTEX_OPEN), the clock starts just after its
// exposure flash would have ended (VX0), everything is slower, and the vortex act ends on one film in close-up (vortex3d.js).
// Real lengths: 4.6 s vortex + film close-up, 1.6 s strip and logo, 0.7 s dock, 0.8 s lead = 7.7 s. An empty SCREEN_MS = the old full opening.
const VORTEX_OPEN = true
const VX0 = M.corridor[0] + 430
const SCREEN_MS = [VX_TOTAL, 900] // the vortex act (vortexTiming.js: logo → wall → three films open one after another → vortex → the logo comes out of its light) · 0.9 s: the logo holds, lit · then 0.7 dock + 0.8 lead
// the film-strip reveal (converge → logo acts) is skipped now: the logo is born in the vortex, so the clock jumps to the end of the hold
const VX1 = M.converge[0] - 340 // the vortex act ends before the old film-strip layer (which wakes 300 ms ahead of the converge act) can show
const SCREENS = [[VX0, VX1], [M.hold[1] - 420, M.dock[0]]]
const warp = (r) => {
  if (!SCREEN_MS.length) return r
  for (let i = 0; i < SCREENS.length; i++) { if (r < SCREEN_MS[i]) return SCREENS[i][0] + (SCREENS[i][1] - SCREENS[i][0]) * Math.max(0, r) / SCREEN_MS[i]; r -= SCREEN_MS[i] }
  return M.dock[0] + r
}
const SPIN = 11 // deg/s: the film ring's resting spin (a full turn in ~33 s)
const DAY_STAGE = false // was on with the 3D glass hero (HERO_GL, defined below) (ink type on greige, like the reference); before: greige settled stage rejected the same day ("background not looking good"); history: back on 2026-11-23 as the HyperFrames-like greige studio (user: dark settled bg "theek nahi lag raha"); was false since 2026-11-22 — true = the pastel "lights on" stage after the logo docks; off since 2026-11-22 (user: "jaisa pehle tha background waise hi rehne do")
// pastel light in the night stage (user, 2026-11-22: "use pastel colour also"): peach, rose, lavender, mint, sky, butter
const PASTEL = [[255, 211, 182], [249, 197, 213], [216, 204, 244], [198, 241, 223], [197, 227, 246], [255, 241, 184]]
const PASTEL_CSS = PASTEL.map((c) => `rgb(${c.join(',')})`)
const PIN = typeof location !== 'undefined' && new URLSearchParams(location.search).has('hx_t') ? +new URLSearchParams(location.search).get('hx_t') : null

const F = (p, word) => p && { title: p.title, word, poster: p.poster, clip: p.clip }
const FILMS = [
  { title: heroVideo.title, word: 'product ads', poster: heroVideo.poster, clip: heroVideo.src },
  F(projects[2], 'fashion films'), F(projects[3], 'launch films'), F(projects[5], 'social reels'), F(workFilms[6], 'explainer videos'),
  F(projects[4], 'brand films'), F(projects[1], 'food films'), F(projects[0], 'beauty ads'),
].filter(Boolean)
const N = FILMS.length
// the settled tunnel's own films (2026-11-25: "new and clean video not blur"): sharp 1280×720 Mixkit clips (Free licence,
// mixkit.co/license) in public/video/tunnel/ — the old ones were 480×270/960×540 copies that smeared on the near frames
const two0 = (n) => String(n).padStart(2, '0')
const TN = (n, title, dir = 'tunnel') => ({ title, poster: `/video/${dir}/${n}.jpg`, clip: `/video/${dir}/${n}.mp4` })
// 26 different films ("duplicate video hta kar sb me new video"): the tunnel lays 8 consecutive ones round each ring, so the
// three rings nearest the camera never repeat a clip. The 720p ones lead; the six 480p stock clips fill the far end of the list.
// 2026-12-04 (user: "jo real video hamne use kiya hai uske thode thode part kaat kar hero ke videos replace karo"): every film in the
// hero is now a cut from the studio's own two films - 13 x ~5 s from Barbarik (real/b01..b13) and 13 from Snow Gate (real/s01..s13),
// 1280x720, silent, in public/video/real/. The stock list they replaced is kept below as TUNNEL_STOCK.
const REAL = Array.from({ length: 26 }, (_, i) => { const sn = i % 2 === 1, n = (sn ? 's' : 'b') + two0((i >> 1) + 1); return TN(n, sn ? 'Snow Gate' : 'Barbarik', 'real') })
  .concat(['e01', 'e02', 'e03', 'e04', 'e05', 'e06'].map((n) => TN(n, 'The Broken Wheel', 'real'))) // 2026-12-07: six cuts from the third film, appended so the indices above them stay put
// 2026-12-09 (manager: "compress videos and load each only when it scrolls into view"): the tunnel's frames are small and dimmed, so they
// use the 960×540 copies in /video/real/sm/ (about half the bytes); a clicked frame still opens the 720p film (REAL) in the lightbox.
const TUNNEL_FILMS = REAL.map((f) => ({ ...f, poster: f.poster.replace('/real/', '/real/sm/'), clip: f.clip.replace('/real/', '/real/sm/') }))
// eslint-disable-next-line no-unused-vars
const TUNNEL_STOCK = [TN('soda', 'The Pour'), TN('fashion', 'Studio Fashion'), TN('launch', 'The Launch'), TN('social', 'Social Reel'),
  TN('explainer', 'The Explainer'), TN('brand', 'Fresh Press'), TN('food', 'Food Film'), TN('beauty', 'Beauty Close-Up'), TN('chocolate', 'Dark Chocolate'),
  TN('edit', 'The Edit Suite', 'work'), TN('studio2', 'Studio Light', 'work'), TN('snowgate', 'Snow Gate', 'work'), TN('interview', 'The Interview', 'work'),
  TN('perfume', 'Perfume', 'work'), TN('sneakers', 'Sneakers', 'work'), TN('unboxing', 'Unboxing', 'work'), TN('coffee', 'Coffee', 'work'),
  TN('runway', 'Runway', 'work'), TN('ember', 'Ember', 'work'), TN('main', 'On Set', 'hero'),
  TN('heels', 'Heels', 'shapes'), TN('honey', 'Golden Hour', 'shapes'), TN('ink', 'Colour Burst', 'shapes'), TN('juice', 'Juice', 'shapes'),
  TN('mascara', 'Close-Up', 'shapes'), TN('model', 'The Model', 'shapes')]
const two = (n) => String(n).padStart(2, '0')
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v)
const easeIn = (t) => t * t * t
const easeOut = (t) => 1 - Math.pow(1 - t, 3)
const smooth = (t) => t * t * (3 - 2 * t)
const easeInOut = (t) => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)
const prng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296 }

// the corridor: film i hangs at depth z, off to one side, angled in toward the flight line
const GAP = 560
// the corridor carries more films than the ring: the ring's eight, the rest of the work reel, and four stock films with set names
const EXTRA = [['The Edit Suite', workFilms[7]], ['Studio Light', workFilms[8]]].filter(([, f]) => f).map(([title, f]) => ({ title, poster: f.poster, clip: f.clip }))
const STOCK = [['Golden Hour', 'honey'], ['Close-Up', 'mascara'], ['Fresh Press', 'juice'], ['Colour Burst', 'ink']].map(([title, n]) => ({ title, poster: `/video/shapes/${n}.jpg`, clip: `/video/shapes/${n}.mp4` }))
const CORR = [...FILMS, ...EXTRA, ...STOCK].slice(0, 14)
// the corridor act since 2026-11-23 (user reference: hyperframes.dev — "background screen colour kuch aisa, aur ye design bhi"):
// out of the clouds into a warm greige studio with a soft rainbow arc; three films arrive as thick glass triangles, lock into
// the picture, turn, and burst past the camera; then the lights go down for the logo. The old poster corridor is off.
const SHOW_CORRIDOR = false
// 2026-12-02 (manager: the space + globe opening "looking very weak"; user: "ye section change krke kuchh creative kro"):
// the opening is shot through the camera now — a viewfinder frame, a running timecode, and the four things the studio makes
// pulled into focus one by one, then ACTION and a flash into the film corridor. false brings the earth opening back.
const OPEN_VF = true
// same day, the logo reveal ("this section looking not creative, very weak" — it was a sun with pastel rays under a washed
// logo): the shutter closes on the corridor (an amber-rimmed iris), and on black the mark's ring lights pill by pill, the
// wordmark wipes in, and the running REC timecode stops on "CUT" — the last frame. false brings the sun + rays back.
// what the camera is shooting behind each word ("this is not feel like studio section"): the set, the shoot, the edit suite
const VF_SHOTS = ['real/b02', 'real/s04', 'real/b06', 'real/s09', 'real/b13'] // was: 'tunnel/explainer', 'hero/main', 'work/edit', 'tunnel/social', 'tunnel/fashion'
const CUT_REVEAL = true
// the fire in the last frame: fixed random numbers (so a pinned frame always draws the same) and one soft ember sprite
const FIRE = Array.from({ length: 170 }, (_, i) => Array.from({ length: 6 }, (_, j) => { const v = Math.sin((i + 1) * 127.1 + (j + 1) * 311.7) * 43758.5453; return v - Math.floor(v) }))
const EMBER = typeof document !== 'undefined' ? (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,244,214,1)'); r.addColorStop(.18, 'rgba(255,196,84,.85)'); r.addColorStop(.5, 'rgba(232,130,19,.32)'); r.addColorStop(1, 'rgba(200,60,10,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c })() : null
const VF_BEATS = [['DEMOS', 600], ['LAUNCH FILMS', 1100], ['EXPLAINERS', 1600], ['APP TRAILERS', 2100], ['ACTION', 2600]]
// the letter the camera flies through at the end of each take: [index in the word, where across that letter] — a solid stem
const VF_EYE = [[0, .27], [8, .5], [5, .5], [7, .5], [3, .5]]
const VF_CLAPS = [] // the clapperboard snaps shut on the first take and on ACTION
// the settled stage, clean (2026-11-23, after the greige and the murky purple both read badly): the brand's deep ink with one
// warm amber pool under the ring — no aurora, no rays from the logo, fewer stars; the ring's film light still spills over it
const CLEAN_STAGE = true
// the settled hero since 2026-11-23 (user, on the ring: "creative nahi lag raha, awesome feel nahi, kuch new and modern try karo"):
// giant type with the films INSIDE the headline — rounded video capsules between the words. The middle one plays the film the
// amber word names; the two others hold stills of other films with a slow push-in. Films change every few seconds with a wipe;
// hovering a capsule widens it (the words make room), clicking plays the film. A small "now playing" strip sits bottom right.
// The ring is off (its code stays behind this flag).
const HERO_PILLS = false // the pill headline + big frame was rejected the same hour ("not looking good, creative nahi lag raha")
// the settled hero now: an endless tunnel of the films (tunnel.js), the headline centred in the light at its end
const HERO_TUNNEL = true // back the same day: the 3D glass hero was rejected ("pehle jaisa tha vaise karo") // the tunnel was the hero the manager called "much better, we need some more effort"
// the tunnel in real 3D (tunnel3d.js, three.js) since 2026-11-24 (user: "three.js sample use kr skte hai, can make more better"):
// true perspective, frames bent to the wall, the near ones playing their film, dust, hover lift. false = the 2D canvas tunnel
const TUNNEL_3D = true
// the settled hero now (manager: "try the reference I sent — hyperframes — check three.js samples"): the glass ribbon in real
// 3D (glass3d.js, WebGL2), on the reference's warm greige studio with a soft spectral light, the headline in ink
const HERO_GL = false
const PILL_MS = 4200
// the settled hero (2026-11-23, "isko bhi kuch behtar banao"): the glass ribbon keeps flowing on the dark stage, carrying the
// film the (now invisible) ring has in front — the counter, the caption, drag and click still drive it; the headline word follows.
const SETTLED_RIBBON = false // off 2026-11-23: the ribbon in the settled hero was rejected twice (dark: "achha nahi lag raha", greige: "creativity not looking good") — the ring is back
// the glass act in real 3D (shards3d.js, three.js) since 2026-11-24 (user: "this section can make more better and creative"): on the
// night stage, glass assembles into a clean screen per film, shatters toward the camera, the last one falls into the point the
// logo flares from. false = the 2D glass ribbon on the greige studio
const SHARDS_3D = true
// the vortex's films: the tunnel's stills plus the third film (The Broken Wheel, e01-e06 in /video/real/sm/); the last one (e05: the rider facing the line of horsemen) is opened full screen; e03 (the wounded man asleep) was dropped by the user
const VX_FILMS = TUNNEL_FILMS.concat(['e01', 'e03', 'e05'].map((n) => ({ title: 'The Broken Wheel', poster: `/video/real/sm/${n}.jpg`, clip: `/video/real/sm/${n}.mp4` })))
const SHARD_FILMS = [REAL[6], REAL[5], REAL[18]] // Barbarik (the horse ride), Snow Gate (the gate), Barbarik (the last light); was FILMS[0], Runway, STOCK[0]
// the clouds we punch through: set round the middle (never on it), each flies outward as it grows, so the view opens
const CLOUDS = Array.from({ length: 9 }, (_, i) => { const a = i * 2.4 + .6, r = .15 + (i % 3) * .055; return { x: 50 + Math.cos(a) * r * 125, y: 50 + Math.sin(a) * r * 100, w: 300 + ((i * 131) % 380) } })
const FLY = CORR.map((_, i) => { const r = prng(100 + i); return { sgn: i % 2 ? 1 : -1, xr: .24 + r() * .1, yr: (r() - .5) * .26, ry: 12 + r() * 12, rz: (r() - .5) * 6, z: -(900 + i * GAP) } })
const CUT_FILMS = [REAL[0], REAL[1], REAL[8], REAL[7], REAL[12], REAL[17], REAL[22]] // was CORR.slice(0, 7) // the frames that run past before the last one
// the frames after the logo ("logo ke bad blank dikh rha hai … video aisa jo in poore me na ho"): clips used nowhere else on the site, playing
// later the same day: "logo ke baad video aise na ho, last me logo" — nothing follows the logo: the film itself ends after it
const CUT_TAIL = []
const CAM_TOTAL = 900 + (CORR.length - 1) * GAP + 600 // the camera ends just past the last film
// two films the camera flies straight through (they play for real): corridor progress at the pass solved from camZ = (.35co + .65co²)·CAM_TOTAL
const THRUS = [[3.5, FILMS[0]], [9.5, STOCK[2]]].map(([k, film]) => { const z = -(900 + k * GAP), co = (-.35 + Math.sqrt(.35 * .35 + 4 * .65 * ((-z - 90) / CAM_TOTAL))) / (2 * .65); return { z, film, co } })

function pathFrom(pts, r = 14) {
  const P = pts.filter((p, i) => i === 0 || Math.abs(p.x - pts[i - 1].x) > .5 || Math.abs(p.y - pts[i - 1].y) > .5)
  let d = `M${P[0].x} ${P[0].y}`
  for (let i = 1; i < P.length; i++) {
    const A = P[i - 1], B = P[i], C = P[i + 1]
    if (!C) { d += ` L${B.x} ${B.y}`; break }
    const ab = Math.hypot(B.x - A.x, B.y - A.y), bc = Math.hypot(C.x - B.x, C.y - B.y), rr = Math.min(r, ab / 2, bc / 2)
    const ux = (B.x - A.x) / ab, uy = (B.y - A.y) / ab, vx = (C.x - B.x) / bc, vy = (C.y - B.y) / bc
    d += ` L${B.x - ux * rr} ${B.y - uy * rr} Q${B.x} ${B.y} ${B.x + vx * rr} ${B.y + vy * rr}`
  }
  return d
}

// the hero button: glide down to the film cards (2026-12-05, "slide hokr nhi aa rha hai" — the browser's own anchor jump was instant
// here), landing with the cards right under the nav. Our own eased scroll, so it works whatever the browser's smooth-scroll setting.
const slideToFilms = (e) => {
  track('cta_click', { cta: 'see our films' }) // 2026-12-31 (user): GA + Mixpanel, like the other buttons (cta_click, cta = the button)
  const el = document.getElementById('films'); if (!el) return
  e.preventDefault()
  const from = scrollY, to = Math.max(0, el.getBoundingClientRect().top + scrollY - 80), t0 = performance.now(), dur = Math.min(1400, 700 + Math.abs(to - from) * .5)
  const root = document.documentElement, prev = root.style.scrollBehavior; root.style.scrollBehavior = 'auto'
  const step = (now) => { const k = Math.min(1, (now - t0) / dur), e2 = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; scrollTo(0, from + (to - from) * e2); if (k < 1) requestAnimationFrame(step); else { root.style.scrollBehavior = prev; history.replaceState(null, '', '#films') } }
  requestAnimationFrame(step)
}

export default function Hero() {
  const sec = useRef(null), cv = useRef(null)
  const R = useRef({}) // scene element refs by name
  const el = (k) => (n) => { R.current[k] = n }
  const svg = useRef(null), trace = useRef(null), comet = useRef(null), cometGlow = useRef(null), lead = useRef(null), halo = useRef(null)
  const [stage, setStage] = useState('ident') // ident → live (the lead runs) → settled
  const [lift, setLift] = useState(false)      // the night stage is up (from the corridor on)
  const [seen, setSeen] = useState({})
  const [pillHold, setPillHold] = useState(false)
  const [wi, setWi] = useState(0)
  const [play, setPlay] = useState(null) // a ring card clicked: its film plays full-screen
  const [day, setDay] = useState(false) // the lights are on: the pastel studio stage (after the logo has docked)
  const st = useRef({ skip: false, skipAt: 0 })

  useEffect(() => {
    if (!(HERO_PILLS || HERO_TUNNEL || HERO_GL) || !seen.ring || pillHold || reduceMotion()) return
    const id = setTimeout(() => setWi((i) => (i + 1) % N), PILL_MS)
    return () => clearTimeout(id)
  }, [seen.ring, wi, pillHold])
  st.current.wi = wi // the glass and the tunnel read the current film from here (the ring used to set it)
  const glRef = useRef(null)
  useEffect(() => { // the settled hero's 3D glass ribbon
    if (!HERO_GL || !R.current.g3 || reduceMotion()) return
    let g3 = null
    try {
      g3 = createGlass3d(R.current.g3, FILMS, {
        getIndex: () => st.current.wi || 0, alpha: () => st.current.g3A || 0, getPointer: () => st.current.ptr || { x: 0, y: 0, in: false },
        path: (vw, vh, phone) => phone
          ? { A: [vw * 1.3, vh * .56, 160], B: [-vw * .4, vh * .1, -360], bend: [0, -vh * .03, 0], h: vw * .1, flipU: true, flipV: false }
          : { A: [vw * 1.14, vh * 1.02, 160], B: [vw * .08, vh * .02, -360], bend: [0, -vh * .08, 0], h: Math.min(vh * .095, 80), flipU: true, flipV: false }, // derived: canvas x must run down-right along the band, canvas y down-left across it
      })
    } catch (e) { console.warn('glass3d', e) }
    glRef.current = g3
    return () => { g3?.destroy(); glRef.current = null }
  }, [])
  const tunnelRef = useRef(null)
  useEffect(() => { // the settled hero's film tunnel
    if (!HERO_TUNNEL || !R.current.tunnel || reduceMotion()) return
    const opts = {
      getPointer: () => st.current.ptr || { x: 0, y: 0, in: false }, alpha: () => st.current.tnA || 0,
      onPick: (i) => { const f = REAL[i]; setPlay({ title: f.title, sub: f.word, src: f.clip, poster: f.poster }) },
    }
    const host = R.current.tunnel
    let tn = null, gone = false
    const flat = () => { host.replaceChildren(); tn = tunnelRef.current = createTunnel(host, TUNNEL_FILMS, opts) } // no WebGL: the 2D canvas tunnel
    // three.js loads in its own chunk while the opening plays (the tunnel only shows once the logo docks)
    if (TUNNEL_3D) import('../tunnel3d.js').then(({ createTunnel3d }) => {
      if (gone) return
      try { tn = tunnelRef.current = createTunnel3d(host, TUNNEL_FILMS, opts) } catch (e) { console.warn('tunnel3d', e); flat() }
    }, flat)
    else flat()
    return () => { gone = true; tn?.destroy(); tunnelRef.current = null }
  }, [])
  const shardsRef = useRef(null), ribbonRef = useRef(null)
  useEffect(() => { // the settled hero's ribbon
    if (!SETTLED_RIBBON || !R.current.ribbon || reduceMotion()) return
    const rb = createShards(R.current.ribbon, FILMS, {
      loop: true, getIndex: () => st.current.wi || 0, alpha: () => st.current.ribA || 0,
      // a gentle diagonal across the upper right (the steep version read as a heavy slab with sideways text: "not looking good")
      path: (vw, vh, phone) => phone
        ? { A: [vw * 1.3, vh * .5, 160], B: [-vw * .4, vh * .02, -360], bend: [0, -vh * .03, 0] }
        : { A: [vw * 1.14, vh * .8, 160], B: [vw * .16, -vh * .14, -360], bend: [0, -vh * .07, 0] },
      h: (vw, vh, phone) => (phone ? vw * .1 : Math.min(vh * .095, 80)), // smaller glass: a lighter band
      getPointer: () => st.current.ptr || { x: 0, y: 0, in: false },
    })
    ribbonRef.current = rb
    return () => { rb.destroy(); ribbonRef.current = null }
  }, [])
  useEffect(() => { // the glass films of the corridor act (shards.js), built once; the frame loop drives them
    if (!R.current.shards || reduceMotion() || INTRO_SEEN) return // a repeat visit has no opening: its three films are not fetched
    const host = R.current.shards
    let sh = null, gone = false
    const flat = () => { host.replaceChildren(); sh = shardsRef.current = createShards(host, SHARD_FILMS, { start: M.corridor[0] + 250, step: 1350 }) }
    // three.js loads in its own chunk during the first acts (space, the globe, the clouds: ~3.8 s before the glass)
    // 2026-11-25: the films now form out of a particle storm (user: "kuchh awsome look wala"); ?hx_fx=shards shows the glass shards
    // 2026-12-09 (user, with a reference picture: "I want something on intro, this type of creativity"): the act is now a video-wall
    // vortex - a twisting tunnel of our film stills rushing into a light (vortex3d.js). ?hx_fx=particles shows the particle storm again.
    const fx = new URLSearchParams(location.search).get('hx_fx'), glass = fx === 'shards', vortex = !glass && fx !== 'particles'
    if (SHARDS_3D) (glass ? import('../shards3d.js').then((m) => m.createShards3d) : vortex ? import('../vortex3d.js').then((m) => m.createVortex3d) : import('../particles3d.js').then((m) => m.createParticles3d)).then((create) => {
      if (gone) return
      try { sh = shardsRef.current = create(host, vortex ? VX_FILMS : SHARD_FILMS, { getPointer: () => st.current.ptr || { x: 0, y: 0, in: false } }) } catch (e) { console.warn('films3d', e); flat() }
    }, () => { if (!gone) flat() })
    else flat()
    return () => { gone = true; sh?.destroy(); shardsRef.current = null }
  }, [])
  useEffect(() => {
    const root = sec.current, canvas = cv.current
    if (!root || !canvas) return
    const html = document.documentElement
    const Q = R.current
    const ctx = canvas.getContext('2d')
    const brandEl = () => document.querySelector('.nav-wrap .brand .lg-light') || document.querySelector('.nav-wrap .brand')
    const setRail = () => { const b = brandEl()?.getBoundingClientRect(); if (b) root.style.setProperty('--rail', (b.left + b.height / 2).toFixed(1) + 'px') }
    const flyEls = [...root.querySelectorAll('.sk-fly:not(.sk-thru)')], thruEls = [...root.querySelectorAll('.sk-thru')]; let thruPlaying = false
    let W = 0, H = 0, dpr = 1
    const placeFly = () => { const mob = W <= 860; flyEls.forEach((e, i) => { const m = FLY[i]; const x = m.sgn * (mob ? m.xr * .7 : m.xr) * W, y = m.yr * H * (mob ? .7 : 1); e.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${m.z}px) rotateY(${(-m.sgn * m.ry).toFixed(1)}deg) rotateZ(${m.rz.toFixed(1)}deg)` }); thruEls.forEach((e, i) => { e.style.transform = `translate3d(0,0,${THRUS[i].z}px)` }) }
    const fitPills = () => { // the longest headline row (a pill + "explainer videos" ≈ 9.6em with a hovered pill) must end before the film frame
      const h = root.querySelector('.pl-h'), st = root.querySelector('.pl-stage'); if (!h || !st) return
      if (W <= 860) { h.style.removeProperty('--plcap'); return }
      const room = st.getBoundingClientRect().left - h.getBoundingClientRect().left - 48
      h.style.setProperty('--plcap', Math.max(44, room / 9.6).toFixed(1) + 'px')
    }
    // a real night sky (2026-11-25, user: "nyt me jaise sky hota hai vaisa kro"): drawn once per size — the Milky Way as a
    // diagonal band of glow with dark dust lanes, thousands of faint stars (denser in the band), true star colours
    const SKYC = [[170, 192, 255], [200, 214, 255], [232, 238, 255], [255, 255, 255], [255, 247, 234], [255, 229, 196], [255, 205, 158]]
    const skyCol = (r) => SKYC[r < .1 ? 0 : r < .26 ? 1 : r < .5 ? 2 : r < .72 ? 3 : r < .87 ? 4 : r < .96 ? 5 : 6]
    // its own layer under the stars: drawn only when the size changes, faded by the compositor (opacity), never redrawn per frame
    // (2026-11-25, user: "is it work very slow" — it was a full-screen drawImage every frame on top of the 3D)
    const skyC = document.createElement('canvas'); skyC.className = 'sk-starsky'; skyC.setAttribute('aria-hidden', 'true'); root.prepend(skyC)
    let skyW = 0, skyH = 0, skyO = ''
    const buildSky = () => {
      if (Math.abs(W - skyW) < 2 && Math.abs(H - skyH) < 60) return // ignore tiny resizes (mobile toolbars)
      skyW = W; skyH = H
      const q = Math.min(dpr, 1.5), c = skyC; c.width = Math.max(1, Math.round(W * q)); c.height = Math.max(1, Math.round(H * q))
      const g = c.getContext('2d'); g.setTransform(q, 0, 0, q, 0, 0)
      const r = prng(7), gauss = () => (r() + r() + r() + r() - 2) / 2
      const ax = -.05 * W, ay = .92 * H, bx = 1.05 * W, by = .06 * H, L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L, nx = -uy, ny = ux
      const band = Math.min(W, H) * .2
      g.globalCompositeOperation = 'lighter'
      for (let i = 0; i < 170; i++) { // the band's glow: soft overlapping clouds, warmer at the core
        const t = r(), o = gauss() * band * .55, x = ax + ux * L * t + nx * o, y = ay + uy * L * t + ny * o, rad = band * (.35 + r() * .6)
        const core = 1 - Math.min(1, Math.abs(t - .55) * 1.6), col = '120,140,200' // a faint cool tint, not a white smoke (user: "ye white color ka kyu aa rha hai")
        const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, `rgba(${col},${(.003 + core * .003).toFixed(3)})`); gr.addColorStop(1, `rgba(${col},0)`)
        g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2)
      }
      g.globalCompositeOperation = 'source-over'
      for (let i = 0; i < 26; i++) { // dark dust lanes along the middle of the band
        const t = r(), o = gauss() * band * .18, x = ax + ux * L * t + nx * o, y = ay + uy * L * t + ny * o, rad = band * (.18 + r() * .3)
        g.save(); g.translate(x, y); g.rotate(Math.atan2(uy, ux)); g.scale(2.4, 1)
        const gr = g.createRadialGradient(0, 0, 0, 0, 0, rad); gr.addColorStop(0, 'rgba(3,5,12,0)'); gr.addColorStop(1, 'rgba(3,5,12,0)')
        g.fillStyle = gr; g.fillRect(-rad, -rad, rad * 2, rad * 2); g.restore()
      }
      const dot = (x, y, a) => { const s = .35 + Math.pow(r(), 3) * 1.1, k = skyCol(r()); g.fillStyle = `rgba(${k[0]},${k[1]},${k[2]},${a.toFixed(3)})`; g.fillRect(x - s / 2, y - s / 2, s, s) }
      const nAll = Math.round(W * H / 700), nBand = Math.round(L * band / 110)
      for (let i = 0; i < nAll; i++) dot(r() * W, r() * H, .12 + Math.pow(r(), 2.5) * .7)
      for (let i = 0; i < nBand; i++) { const t = r(), o = gauss() * band * .6; dot(ax + ux * L * t + nx * o, ay + uy * L * t + ny * o, .08 + Math.pow(r(), 3) * .55) }
    }
    const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = root.clientWidth; H = root.clientHeight; canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); buildSky(); setRail(); placeFly(); fitPills(); if (Q.amb) { Q.amb.width = W >= H ? 96 : 54; Q.amb.height = Math.max(8, Math.round(Q.amb.width * H / W)) } }
    size(); const ro = new ResizeObserver(size); ro.observe(root)

    // particles
    const rnd = prng(42)
    const stars = Array.from({ length: 240 }, (_, i) => ({ x: rnd(), y: rnd(), z: .3 + rnd() * .7, ph: rnd() * 6.28, c: skyCol(rnd()), big: i % 24 === 0, mid: false, sp: .6 + rnd() * .9 })) // brighter since 2026-11-23 (user: "stars bahut dim hai", then "chamak nahi rahe")
    // star sprite, drawn once: a soft glow round the brightest stars (no four-point glints: the real sky has none)
    const sprite = (n, draw) => { const c = document.createElement('canvas'); c.width = c.height = n; draw(c.getContext('2d'), n / 2); return c }
    const GLOW = sprite(64, (g, h) => { const r = g.createRadialGradient(h, h, 0, h, h, h); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.12, 'rgba(255,250,240,.85)'); r.addColorStop(.35, 'rgba(220,230,255,.22)'); r.addColorStop(1, 'rgba(200,215,255,0)'); g.fillStyle = r; g.fillRect(0, 0, h * 2, h * 2) })
    // bokeh dust: points in a depth field that drift toward the camera, parallax with the pointer, and gather into the mark
    const dust = Array.from({ length: 130 }, (_, i) => ({ x: rnd() * 2 - 1, y: rnd() * 2 - 1, z: .25 + rnd(), r: .5 + rnd() * 1.5, ph: rnd() * 6.28, sp: .5 + rnd(), c: PASTEL[i % PASTEL.length] }))
    const clouds = CLOUDS.map((c, i) => ({ ...c, start: M.clouds[0] - 450 + (i / 9) * (T.clouds + 250) }))
    const ptr = { x: 0, y: 0, in: false, hot: false }
    st.current.ptr = ptr // the settled ribbon's glass reacts to it
    const par = { x: 0, y: 0 }

    const rm = reduceMotion()
    let dayOn = false
    const lightsOn = () => { if (dayOn || !DAY_STAGE) return; dayOn = true; setDay(true); html.classList.add('hx-day') } // the night gives way to the pastel stage (off: DAY_STAGE)
    const finishInstant = () => { lightsOn(); html.classList.remove('hx-intro'); setLift(true); setStage('settled'); setSeen({ h1: 1, cta: 1, ring: 1 }); ['globe', 'haze', 'clouds', 'logo', 'sun', 'skip', 'corridor', 'flash', 'nebula', 'meteors', 'shards'].forEach((k) => Q[k] && (Q[k].style.display = 'none')); Q.rays && (Q.rays.style.opacity = .6) }
    if (rm) { finishInstant(); skyC.style.opacity = '1'; return () => { ro.disconnect(); skyC.remove() } }
    // a repeat visit: no opening at all — the clock starts after the end, so the first frame goes straight to the hero and its tunnel
    const quick = INTRO_SEEN
    if (quick) ['globe', 'haze', 'clouds', 'logo', 'sun', 'skip', 'corridor', 'flash', 'nebula', 'meteors', 'shards', 'vf', 'cut'].forEach((k) => Q[k] && (Q[k].style.display = 'none'))
    else html.classList.add('hx-intro')
    try { localStorage.setItem(INTRO_KEY, '1') } catch { /* private mode */ }
    // the page stays at the top until the whole opening has played (the lead has lit the ring); a pinned frame or a #hash load is left alone
    // (except #call: that is this hero, the nav logo links to it)
    const lockable = PIN == null && !quick && (!location.hash || location.hash === '#call'), keys = new Set(['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '])
    const block = (e) => { if (e.type === 'keydown' && !keys.has(e.key)) return; if (e.cancelable) e.preventDefault() }
    // the page must sit at the very top while the opening plays: a refresh restores the old scroll position and a #hash in the URL
    // scrolls to its target after we have locked, which left the hero cut off with the next section showing under it (2026-12-03)
    const pin = () => { if (scrollY !== 0) scrollTo({ top: 0, behavior: 'instant' }) }
    const sr0 = history.scrollRestoration
    const unlock = () => { html.classList.remove('hx-lock'); removeEventListener('scroll', pin); removeEventListener('load', pin); try { history.scrollRestoration = sr0 } catch { /* not supported */ } for (const t of ['wheel', 'touchmove', 'keydown']) removeEventListener(t, block) }
    if (lockable) { html.classList.add('hx-lock'); try { history.scrollRestoration = 'manual' } catch { /* not supported */ } scrollTo({ top: 0, behavior: 'instant' }); addEventListener('scroll', pin, { passive: true }); addEventListener('load', pin); for (const t of ['wheel', 'touchmove', 'keydown']) addEventListener(t, block, { passive: false }) }
    const safety = setTimeout(() => { html.classList.remove('hx-intro'); unlock() }, 26000)

    let pings = null
    let brightS = 0, raf = 0, on = true, t0 = 0, leadRun = null, docked = false, ended = false, lifted = false, starsV = 0, zoomV = 0, hazeV = 0, dustV = 0, pullV = 0, raysV = 0, rayA = 0, last = 0, sunX = 0, sunY = 0
    // the film ring: resting spin, drag with inertia, the card facing the camera is "front"
    const ringEl = Q.ring, ringCards = [...root.querySelectorAll('.sk-orbit:not(.sk-mirror) > .sk-card')], mirrorCards = [...root.querySelectorAll('.sk-mirror > .sk-card')]
    const ambCtx = Q.amb?.getContext('2d'); let ambN = 0
    const sparks = [...root.querySelectorAll('.sk-spark i')].map((el) => [+el.dataset.k, el])
    let spin = 0, vel = 0, drag = null, hoverRing = false, frontI = -1, dragMoved = 0, lastX = 0, lastT = 0, target = null, holdUntil = 0
    // the counter under the ring: bring film i to the front by the shortest way, then hold it a few seconds
    st.current.goTo = (i) => { const want = -i * 360 / N, d = ((want - spin) % 360 + 540) % 360 - 180; target = spin + d; holdUntil = performance.now() + 5000 }
    let downCard = null // the card under the finger at pointerdown: with pointer capture on the ring, the click's target is the ring itself
    const rDown = (e) => { if (e.button || e.target.closest?.('.sk-count')) return; drag = true; lastX = e.clientX; lastT = performance.now(); dragMoved = 0; downCard = e.target.closest?.('.sk-card[data-i]'); ringEl.setPointerCapture?.(e.pointerId); ringEl.classList.add('drag') }
    const rMove = (e) => { if (!drag) return; const now = performance.now(), dx = e.clientX - lastX, dtm = Math.max(1, now - lastT); spin += dx * .45; vel = Math.max(-1.8, Math.min(1.8, dx * .45 / dtm)); dragMoved += Math.abs(dx); lastX = e.clientX; lastT = now }
    const rUp = () => { if (!drag) return; drag = null; ringEl.classList.remove('drag') }
    const rClick = (e) => {
      if (dragMoved > 6) { e.preventDefault(); e.stopPropagation(); return }
      const card = e.target.closest?.('.sk-card[data-i]') || downCard; downCard = null; if (!card) return
      e.preventDefault(); e.stopPropagation()
      const f = FILMS[+card.dataset.i]; setPlay({ title: f.title, sub: f.word, src: f.clip, poster: f.poster })
    }
    const rEnter = () => { hoverRing = true }, rLeave = () => { hoverRing = false }
    if (ringEl) { ringEl.addEventListener('pointerdown', rDown); ringEl.addEventListener('pointermove', rMove); ringEl.addEventListener('pointerup', rUp); ringEl.addEventListener('pointercancel', rUp); ringEl.addEventListener('click', rClick, true); ringEl.addEventListener('pointerenter', rEnter); ringEl.addEventListener('pointerleave', rLeave) }
    const u = (t, a, b) => clamp01((t - a) / (b - a))
    const set = (k, prop, v) => { const n = Q[k]; if (n) n.style[prop] = v }

    const drawCanvas = (now, dt) => {
      ctx.clearRect(0, 0, W, H)
      const cx = W / 2, cy = H / 2
      const skyA = starsV * (1 - clamp01(zoomV * 4)) // the still sky fades as the warp starts
      const so = skyA < .01 ? '0' : skyA.toFixed(2); if (so !== skyO) { skyO = so; skyC.style.opacity = so }
      if (starsV > .01) {
        for (const s of stars) {
          const x = s.x * W, y = s.y * H, tw = .78 + .22 * Math.sin(now * .0021 * s.sp + s.ph) * Math.sin(now * .0013 + s.ph * 2)
          const a = Math.min(1, starsV * tw * (s.big ? 1 : .18 + .82 * s.z * s.z * s.z)) // a natural sky: most stars faint and fine, a few bright ("ye dots achhe nahi lag rahe")
          if (a < .01) continue
          ctx.fillStyle = `rgba(${s.c[0]},${s.c[1]},${s.c[2]},${a.toFixed(3)})`
          if (zoomV > .02) { // warp (2026-11-24, user: "ye dot line wali bni hai, ese behtr"): the stars really fly out from the centre,
            // faster toward the edges, each with a tail that fades to nothing — instead of fixed dashes that read as a dotted pattern
            const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1, R = Math.max(W, H) * .5
            const grow = 1 + zoomV * (.0009 + s.z * .0016) * dt // perspective: the further out, the faster
            s.x = (cx + dx * grow) / W; s.y = (cy + dy * grow) / H
            s.fin = Math.min(1, (s.fin ?? 1) + dt / 400)
            if (s.x < -.05 || s.x > 1.05 || s.y < -.05 || s.y > 1.05) { // gone off screen: born again near the middle
              const ang = Math.random() * 6.283, r = (.04 + Math.random() * .22) * R
              s.x = (cx + Math.cos(ang) * r) / W; s.y = (cy + Math.sin(ang) * r) / H; s.fin = 0
            }
            const len = zoomV * (8 + 150 * s.z * s.z) * (d / R), hx = s.x * W, hy = s.y * H
            const tx = hx - dx / d * len, ty = hy - dy / d * len, aa = a * s.fin * Math.min(1, .35 + d / R)
            const gr = ctx.createLinearGradient(tx, ty, hx, hy)
            gr.addColorStop(0, `rgba(${s.c[0]},${s.c[1]},${s.c[2]},0)`); gr.addColorStop(1, `rgba(${s.c[0]},${s.c[1]},${s.c[2]},${aa.toFixed(3)})`)
            ctx.strokeStyle = gr; ctx.lineWidth = .5 + s.z * 1.1; ctx.lineCap = 'round'
            ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke()
          } else if (s.big || s.mid) {
            // the brightest stars: a crisp point with a soft halo that breathes a little
            const gs = 4 + s.z * 4 + 1.2 * Math.sin(now * .0017 * s.sp + s.ph)
            ctx.globalCompositeOperation = 'lighter'
            ctx.fillRect(x - .9, y - .9, 1.8, 1.8)
            ctx.globalAlpha = Math.min(1, a * .6); ctx.drawImage(GLOW, x - gs, y - gs, gs * 2, gs * 2)
            ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
          } else { const r = .5 + s.z * s.z * .9; ctx.fillRect(x - r / 2, y - r / 2, r, r) }
        }
      }
      if (dustV > .01) {
        ctx.globalCompositeOperation = dayOn ? 'source-over' : 'lighter' // on the pastel stage the bokeh is soft discs, not light
        const k = 1 - pullV * .92, gx = cx + (sunX - cx) * pullV, gy = cy + (sunY - cy) * pullV
        for (const d of dust) {
          d.z -= (.00003 + zoomV * .00025) * dt
          if (d.z < .22) { d.z = 1.25; d.x = rnd() * 2 - 1; d.y = rnd() * 2 - 1 }
          const f = .9 / d.z, depth = 1.3 - d.z
          const x = gx + (d.x * k + par.x * .2 * depth) * W * .55 * f, y = gy + (d.y * k + par.y * .14 * depth + Math.sin(now * .0003 * d.sp + d.ph) * .03) * H * .55 * f
          if (x < -40 || x > W + 40 || y < -40 || y > H + 40) continue
          const edge = Math.min(1, (1.25 - d.z) / .2, (d.z - .22) / .18)
          const a = dustV * edge * (.07 + .2 * Math.abs(Math.sin(now * .0009 * d.sp + d.ph))) * (1 + pullV * 1.6) * (dayOn ? .7 : 1)
          if (a < .01) continue
          const s = d.r * (1.4 + depth * 5)
          const c = d.c.join(','), g = ctx.createRadialGradient(x, y, 0, x, y, s); g.addColorStop(0, `rgba(${c},${Math.min(1, a).toFixed(3)})`); g.addColorStop(.5, `rgba(${c},${(a * .45).toFixed(3)})`); g.addColorStop(1, `rgba(${c},0)`)
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, s, 0, 6.283); ctx.fill()
        }
        ctx.globalCompositeOperation = 'source-over'
      }
      if (ptr.in && !ptr.hot && lifted) { // the pointer carries a little light over the stage
        ctx.globalCompositeOperation = 'lighter'
        const g = ctx.createRadialGradient(ptr.x, ptr.y, 0, ptr.x, ptr.y, 170); g.addColorStop(0, 'rgba(255,220,180,.09)'); g.addColorStop(.5, 'rgba(216,204,244,.035)'); g.addColorStop(1, 'rgba(216,204,244,0)')
        ctx.fillStyle = g; ctx.fillRect(ptr.x - 170, ptr.y - 170, 340, 340)
        ctx.globalCompositeOperation = 'source-over'
      }
    }

    const dock = () => {
      docked = true
      const logo = Q.logo, b = brandEl()
      if (quick || !logo || !b) { html.classList.remove('hx-intro'); return afterDock() }
      const lr = logo.getBoundingClientRect(), br = b.getBoundingClientRect(), hr = root.getBoundingClientRect()
      const sc = br.height / lr.height
      // from here the rays fan out from the nav mark: the light has become the logo
      root.style.setProperty('--sx', (br.left - hr.left + br.height / 2).toFixed(1) + 'px'); root.style.setProperty('--sy', (br.top - hr.top + br.height / 2).toFixed(1) + 'px')
      const dx = (br.left + br.width / 2) - (lr.left + lr.width / 2), dy = (br.top + br.height / 2) - (lr.top + lr.height / 2)
      logo.style.transformOrigin = '50% 50%'
      logo.animate([{ transform: 'translate(-50%,-50%) translate(0px,0px) scale(1)' }, { transform: `translate(-50%,-50%) translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(${sc.toFixed(4)})` }], { duration: T.dock, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' })
        .finished.then(() => { if (!on) return; html.classList.remove('hx-intro'); logo.style.opacity = 0; afterDock() }).catch(() => {})
    }
    const afterDock = async () => {
      setStage('live'); lightsOn()
      // the lead: from the docked logo down the rail to the headline and button, then across to the film ring
      const b = brandEl().getBoundingClientRect(), logo = { x: b.left + b.height / 2, y: b.top + b.height / 2, size: b.height }
      const q = (s) => root.querySelector(s)?.getBoundingClientRect()
      const h1 = q('.vf-h'), cta = q('.vf-btn'), ring = q('.sk-ring') || q('.pl-meta') || cta
      const mobile = W <= 860, railX = mobile ? 12 : logo.x
      const yCta = cta.top + cta.height / 2, ringCX = ring.left + ring.width / 2, ringMidY = ring.top + ring.height / 2, ringLow = ring.bottom + 18
      const y1 = logo.y + logo.size / 2 + 16
      const pts = [{ x: logo.x, y: logo.y }, { x: logo.x, y: y1 }, { x: railX, y: y1 }]
      let ringHit
      if (mobile && ring === cta) { // 2026-12-09 (user: "ye line neeche ki taraf… what we deliver us taraf"): no ring on the phone hero, so the
        // line runs down the rail past the words, turns in under the "See our films" button and ends pointing down, at the films below
        const yLow = cta.bottom + 18, yEnd = Math.min(H - 14, yLow + 44)
        ringHit = { x: ringCX, y: yEnd }
        pts.push({ x: railX, y: yLow }, { x: ringCX, y: yLow }, { x: ringCX, y: yEnd })
      } else if (mobile) { // the ring sits above the words: visit it first, loop round it, then down the rail past the words
        ringHit = { x: ringCX, y: ringMidY }
        pts.push({ x: railX, y: ringMidY }, { x: ringCX, y: ringMidY }, { x: ringCX, y: ringLow }, { x: railX, y: ringLow }, { x: railX, y: yCta })
      } else {
        ringHit = { x: ringCX, y: ringLow }
        pts.push({ x: railX, y: yCta }, { x: ringCX, y: yCta }, { x: ringCX, y: ringLow })
      }
      const S = svg.current; S.setAttribute('viewBox', `0 0 ${W} ${H}`)
      const d = pathFrom(pts); [trace, comet, cometGlow].forEach((r) => r.current.setAttribute('d', d))
      const L = trace.current.getTotalLength(); trace.current.style.strokeDasharray = L; trace.current.style.strokeDashoffset = L
      S.classList.add('on')
      // waypoints are resolved to a distance along the path up front, so a slow frame can never jump past one
      const onRail = (pt) => Math.abs(pt.x - railX) < 2
      const tests = {
        h1: (pt) => onRail(pt) && pt.y >= h1.top + h1.height * .3 && pt.y < yCta,
        cta: (pt) => onRail(pt) && pt.y >= yCta - 18, // just before the rounded corner leaves the rail
        ring: (pt) => Math.hypot(pt.x - ringHit.x, pt.y - ringHit.y) < 4,
      }
      const SAMPLES = 900, P = Array.from({ length: SAMPLES }, (_, i) => trace.current.getPointAtLength(L * i / (SAMPLES - 1)))
      const lenOf = (test) => { const i = P.findIndex(test); return i < 0 ? L : L * i / (SAMPLES - 1) }
      const wps = Object.entries(tests).map(([k, test]) => [k, lenOf(test)])
      const done = new Set(), tl = performance.now()
      leadRun = (now) => {
        const t = Math.min(1, (now - tl) / (quick ? 1 : LEAD_MS)), e = easeInOut(t), len = e * L, pt = trace.current.getPointAtLength(len)
        trace.current.style.strokeDashoffset = L - len
        const tail = Math.min(150, len)
        for (const r of [comet, cometGlow]) { r.current.style.strokeDasharray = `${tail} ${L}`; r.current.style.strokeDashoffset = -(len - tail) }
        lead.current.setAttribute('cx', pt.x); lead.current.setAttribute('cy', pt.y); halo.current.setAttribute('cx', pt.x); halo.current.setAttribute('cy', pt.y)
        for (const [k, at] of wps) if (!done.has(k) && (t >= 1 || len >= at)) { done.add(k); setSeen((s) => ({ ...s, [k]: true })) }
        if (t >= 1) { leadRun = null; setStage('settled'); unlock(); S.classList.add('done'); setTimeout(() => S.classList.add('gone'), 1000) }
      }
    }

    const frame = (now) => {
      raf = requestAnimationFrame(frame)
      if (!t0) t0 = now
      const dt = Math.min(now - last || 16, 50); last = now
      const real = now - t0
      let t = quick ? real + M.end + 60 : warp(real)
      if (PIN != null) t = PIN // ?hx_t=<ms> freezes the ident at that moment (for checking frames)
      if (st.current.skip && !st.current.skipAt) st.current.skipAt = real || 1
      if (st.current.skipAt) t = Math.max(t, M.dock[0] + (real - st.current.skipAt)) // skip: jump to the dock
      par.x += ((ptr.in ? (ptr.x / W - .5) : 0) - par.x) * .04; par.y += ((ptr.in ? (ptr.y / H - .5) : 0) - par.y) * .04

      if (!ended) {
        const ap = u(t, M.approach[0], M.approach[1]), cl = u(t, M.clouds[0], M.clouds[1]), co = u(t, M.corridor[0], M.corridor[1]), cvg = u(t, M.converge[0] - 300, M.converge[1])
        // space + approach: the globe grows toward the camera, stars streak; after the clouds the stars come back and streak again through the corridor
        // the studio lights: up as we leave the clouds, down before the logo
        const brightV = SHOW_CORRIDOR || SHARDS_3D ? 0 : smooth(u(t, M.corridor[0] - 350, M.corridor[0] + 250)) * (1 - smooth(u(t, M.corridor[1] - 800, M.corridor[1] - 100)))
        set('bright', 'opacity', brightV.toFixed(3))
        shardsRef.current?.update(t, VORTEX_OPEN ? VX0 : M.corridor[0], VORTEX_OPEN ? VX1 : M.corridor[1])
        starsV = Math.max(u(t, 0, 900) * (1 - cl), .8 * u(t, M.clouds[0] + 150, M.corridor[0] + 500)) * (1 - brightV)
        // space: a pastel nebula breathes behind the stars and two meteors cross
        set('nebula', 'opacity', (u(t, 150, 1100) * (1 - u(t, M.approach[0] + 600, M.clouds[0]))).toFixed(3))
        if (Q.meteors) for (const [k, s0] of [[0, 450], [1, 1000]]) { const m = Q.meteors.children[k]; if (!m) continue; const life = u(t, s0, s0 + 650); m.style.opacity = (Math.sin(life * Math.PI) * .9).toFixed(3); m.style.transform = `translate(${(life * 34 - 17).toFixed(1)}vw,${(life * 14 - 7).toFixed(1)}vh) rotate(-22deg)` }
        zoomV = Math.max(easeIn(ap) * (1 - cl), .5 * u(t, M.corridor[0] - 100, M.corridor[0] + 500) * (1 - u(t, M.corridor[1] - 200, M.converge[0] + 500)))
        const gs = .62 + u(t, 0, M.approach[0]) * .1 + easeIn(ap) * 3.02, gop = u(t, 350, 1150) * (1 - u(t, M.approach[1] - 200, M.clouds[0] + 150)) // a slow push-in through the space act, then the approach (ends at 3.74 as before)
        if (Q.globe) { // the beacon on India: two rings ride out, then the rim takes over
          pings ||= Q.globe.querySelectorAll('.sk-ping')
          pings.forEach((n, k) => { const life = u(t, 900 + k * 750, 900 + k * 750 + 1300); n.setAttribute('r', (1.2 + easeOut(life) * 8).toFixed(2)); n.style.opacity = (Math.pow(1 - life, 1.6) * .85 * (life > 0 ? 1 : 0)).toFixed(3) })
        }
        set('globe', 'transform', `translate(-50%,-50%) scale(${gs.toFixed(3)}) rotate(${(-5 + ap * 7).toFixed(2)}deg)`); set('globe', 'opacity', gop.toFixed(3))
        Q.globe?.style.setProperty('--rim', u(t, M.approach[0] + 300, M.approach[1] - 300).toFixed(3)) // the sunrise rim comes up as we close in
        hazeV = smooth(u(t, M.approach[1] - 800, M.approach[1] - 100)) * (1 - smooth(u(t, M.clouds[0] - 100, M.clouds[1] + 100))) // a short swell of light at the rim, not a held fog
        set('haze', 'opacity', (hazeV * .82).toFixed(3))
        if (Q.clouds) for (let i = 0; i < clouds.length; i++) {
          const c = clouds[i], n = Q.clouds.children[i]; if (!n) continue
          const life = u(t, c.start, c.start + 900), e = easeIn(life), s = .45 + e * 3.4, k = e * 1.6, op = Math.sin(life * Math.PI) * .8
          n.style.opacity = op.toFixed(3); n.style.transform = `translate(calc(-50% + ${((c.x - 50) * k).toFixed(2)}vw),calc(-50% + ${((c.y - 50) * k).toFixed(2)}vh)) scale(${s.toFixed(3)})`
        }
        if (OPEN_VF) { // the viewfinder opening replaces the earth, the nebula, the meteors and the clouds
          const T0 = M.corridor[0]
          set('globe', 'opacity', '0'); set('nebula', 'opacity', '0'); set('meteors', 'opacity', '0'); set('clouds', 'opacity', '0')
          starsV = .8 * u(t, M.clouds[0] + 150, T0 + 500) * (1 - brightV)
          zoomV = .5 * u(t, T0 - 100, T0 + 500) * (1 - u(t, M.corridor[1] - 200, M.converge[0] + 500))
          hazeV = smooth(u(t, T0 - 420, T0 - 60)) * (1 - smooth(u(t, T0 - 40, T0 + 420))) // the exposure flash on ACTION
          set('haze', 'opacity', (hazeV * .9).toFixed(3))
          set('vf', 'opacity', (u(t, 0, 350) * (1 - u(t, T0 - 150, T0 + 150))).toFixed(3))
          if (Q.vfmon && t >= T0 + 200 && Q.vfmon._s !== -1) { Q.vfmon._s = -1; Q.vfmon?.querySelectorAll('video').forEach((v) => v.pause()) }
          if (Q.vf && t < T0 + 200) {
            const fr = Math.floor(t / 1000 * 24)
            if (Q.vftc) Q.vftc.textContent = `00:00:${two(Math.floor(t / 1000))}:${two(fr % 24)}`
            if (Q.vfleak) Q.vfleak.style.transform = `translate3d(${(Math.sin(t * .0005) * 6).toFixed(2)}%,${(Math.cos(t * .0004) * 5).toFixed(2)}%,0) rotate(${(t * .004).toFixed(2)}deg)`
            let bi = -1; for (let i = 0; i < VF_BEATS.length; i++) if (t >= VF_BEATS[i][1]) bi = i
            const shot = Math.max(0, bi)
            if (Q.vfmon && Q.vfmon._s !== shot) { // a hard cut to the next set-up; only the shot on screen decodes
              Q.vfmon._s = shot
              Q.vfmon.querySelectorAll('video').forEach((v, i) => { v.classList.toggle('on', i === shot); if (i === shot) v.play().catch(() => {}); else if (i !== shot - 1) v.pause() }) // the outgoing take keeps running under the dissolve
              if (Q.vfsc) Q.vfsc.textContent = two(shot + 1)
            }
            if (Q.vfvu) for (let i = 0; i < 2; i++) Q.vfvu.children[i].style.transform = `scaleY(${(.3 + .6 * Math.abs(Math.sin(t * .011 + i * 1.7) * Math.sin(t * .0037 + i))).toFixed(3)})`
            if (Q.vfclap) {
              let op = 0, ang = -9, dy = 0
              for (const c of VF_CLAPS) if (t > c - 380 && t < c + 480) { op = u(t, c - 380, c - 260) * (1 - u(t, c + 260, c + 480)); ang = -9 * (1 - easeIn(u(t, c - 150, c))); dy = -40 * easeIn(u(t, c + 260, c + 480)) }
              Q.vfclap.style.opacity = op.toFixed(3); Q.vfclap.style.transform = `translate3d(0,${dy.toFixed(1)}px,0)`; Q.vfclap.firstChild.style.transform = `rotate(${ang.toFixed(2)}deg)`
            }
            const cv = Q.vfcv
            if (cv) {
              const r = Math.min(dpr || 1, 1.5), cw = Math.round(W * r), ch = Math.round(H * r)
              if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch }
              if (!cv._f) { cv._f = true; document.fonts?.load('900 100px "Big Shoulders Display"'); document.fonts?.load('italic 400 40px "Instrument Serif"') }
              const g = cv.getContext('2d')
              // one unbroken shot through a lens ("smooth … stylish"): an iris opens on the take, the barrel's engraving turns slowly,
              // "we make" + each service dissolve through in turn (no cuts, no HUD), and on ACTION the camera goes through the glass
              g.setTransform(r, 0, 0, r, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.shadowBlur = 0; g.filter = 'none'; g.textAlign = 'left'; g.clearRect(0, 0, W, H)
              const F = (px) => `900 ${px}px "Big Shoulders Display",sans-serif`, n = VF_BEATS.length, cx = W / 2, cy = H / 2, TAU = Math.PI * 2
              const open = easeOut(u(t, 120, 900)), z = easeIn(u(t, VF_BEATS[n - 1][1] + 350, T0 + 80)) // iris opening · the push through the glass
              const Rb = Math.min(W * .36, H * .31), grow = 1 + .1 * u(t, 700, T0) + z * (Math.hypot(W, H) / Rb) // everything rides this scale
              const R = Rb * open * grow, B = Rb * 1.3 * grow, keep = 1 - clamp01(z * 1.4)
              // the site's own night ("vo alag ho ja rha hai poore section me"): the same #070708 and the same low ember corner as the
              // film-strip / logo scene that follows, plus a lift of the site ink behind the lens — nothing the rest of the page doesn't use
              // background: light pastel ("can we use light color background light pastel", 2026-12-03; midnight blue the same day before
              // that) — warm cream with peach, lavender, mint and rose pools, the site's own pastels. Everything outside the lens is ink now.
              // second combination the same day ("koi aur color combination try kro"): cool, two tones only — powder blue into lavender, white behind
              // the lens — so the amber ring is the one warm thing on the screen; the ink outside the lens is deep navy to match
              // the stage behind the lens: a dark base with four colours screened on as slow-drifting glows, a darker well behind the lens and
              // dark corners, so the gold ring is the brightest thing in frame. The colours come from VF_BG (top of file); ?bg=name previews one.
              const bg = VF_LENS
              g.fillStyle = bg.base; g.fillRect(0, 0, W, H)
              g.globalCompositeOperation = bg.light ? 'source-over' : 'screen'
              const dr = t * .00035
              for (const [px, py, pr, pc, pa, ph] of [[.04, .06, .62, bg.c[0], .95, 0], [.76, -.05, .52, bg.c[1], .9, 1.7], [1, .82, .62, bg.c[2], .92, 3.1], [.02, 1.02, .52, bg.c[3], .9, 4.4], [.5, 1.1, .4, bg.c[4], .5, 5.6]].map((b) => bg.light ? [b[0], b[1], b[2], b[3], b[4] * .7, b[5]] : b)) { const bx = W * (px + .05 * Math.sin(dr + ph)), by = H * (py + .06 * Math.cos(dr * 1.3 + ph)), pg = g.createRadialGradient(bx, by, 0, bx, by, Math.max(W, H) * pr); pg.addColorStop(0, `rgba(${pc},${pa})`); pg.addColorStop(.5, `rgba(${pc},${(pa * .38).toFixed(3)})`); pg.addColorStop(1, `rgba(${pc},0)`); g.fillStyle = pg; g.fillRect(0, 0, W, H) }
              g.globalCompositeOperation = 'source-over'
              const well = g.createRadialGradient(cx, cy, B * .9, cx, cy, B * 2.3); well.addColorStop(0, `rgba(${bg.dark},${bg.light ? .5 : .66})`); well.addColorStop(1, `rgba(${bg.dark},0)`); g.fillStyle = well; g.fillRect(0, 0, W, H)
              const vg = g.createRadialGradient(cx, cy, Math.min(W, H) * .5, cx, cy, Math.hypot(W, H) * .6); vg.addColorStop(0, `rgba(${bg.dark},0)`); vg.addColorStop(1, `rgba(${bg.dark},${bg.light ? .35 : .55})`); g.fillStyle = vg; g.fillRect(0, 0, W, H)
              // the lens is backlit, like an eclipse ("attractive bhi lage aur different bhi na jaye"): the site's amber burning hot at the
              // rim and cooling through orange to ember — strong where it is gold, gone before it can thin out into olive
              // colour ("color aur better"): no brown wash any more - the black stays black, and the light is a tight white-hot-to-gold
              // corona with slow rays turning out of it. Creative: the five takes orbit the lens as small frames; on every beat the
              // ring turns one step and the film now playing in the glass comes round to the front, lit.
              if (bg.swirl) { // accretion disk (2nd reference, 2026-12-04): a dense white-hot ring of fine filaments hugging the hole, a dark gap,
                // then two spiral arms of short comet-dashes (blue-white and orange) that end in slow clouds of fire at the corners
                if (!cv._sw) {
                  const R0 = Math.random, ga = () => (R0() + R0() + R0() - 1.5) / 1.5, few = W < 700 ? .55 : 1, mk = (n, f) => Array.from({ length: Math.round(n * few) }, f)
                  const arm = (q) => (R0() < .5 ? 0 : Math.PI) + q * 4.4 + ga() * .4, span = Math.max(1.2, Math.hypot(W, H) * .5 / B - 1.45) // the arms fill the frame, whatever its shape
                  cv._sw = {
                    ring: mk(460, () => { const q = Math.pow(R0(), 2.1); return { r: 1.035 + q * .8, a: R0() * TAU, len: .05 + R0() * .32, w: .5 + R0() * 1.3, sp: .7 + R0() * .6, h: 1 - q, al: .3 + R0() * .7 } }),
                    dash: mk(420, () => { const q = R0(); return { r: 1.5 + q * span, a: arm(q), len: .03 + R0() * .13, w: 1 + R0() * 2.2, sp: .7 + R0() * .6, blue: R0() < .45, hot: R0() < .2, al: .35 + R0() * .65 } }),
                    fire: mk(70, () => { const q = .3 + R0() * .7; return { r: 1.5 + q * span, a: arm(q) + ga() * .22, s: .3 + R0() * .6, sp: .7 + R0() * .5, k: Math.floor(R0() * 3), al: .16 + R0() * .22, ph: R0() * TAU } }),
                    comet: mk(8, () => ({ r: 1.5 + R0() * span * .8, a: R0() * TAU, len: .16 + R0() * .2, sp: .9 + R0() * .5, s: 2.5 + R0() * 3.5 })),
                    star: mk(170, () => ({ x: R0(), y: R0(), s: .5 + R0() * 1.4, ph: R0() * TAU, b: R0() < .55 })),
                    puff: ['255,120,24', '214,58,10', '255,176,70'].map((c) => { const o = document.createElement('canvas'); o.width = o.height = 128; const q = o.getContext('2d'), gr = q.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, `rgba(${c},1)`); gr.addColorStop(.35, `rgba(${c},.5)`); gr.addColorStop(1, `rgba(${c},0)`); q.fillStyle = gr; q.fillRect(0, 0, 128, 128); return o }),
                  }
                }
                const S = cv._sw, sa = keep * (.45 + .55 * open), zz = 1 + z * 2.2, spin = (p) => p.a + t * .0011 * p.sp / Math.pow(p.r, 1.5)
                const arc = (rad, ang, len, flare) => { g.beginPath(); for (let i = 0; i <= 5; i++) { const aa = ang - len * i / 5, ri = rad * (1 + flare * i / 5); g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(aa) * ri, cy + Math.sin(aa) * ri) } g.stroke() }
                g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'
                for (const st of []) { // 2026-12-05 eclipse: calm sky, no dots
                const a = sa * (.25 + .6 * Math.abs(Math.sin(t * .0012 + st.ph))); g.fillStyle = `rgba(${st.b ? '255,120,40' : '255,170,80'},${(a * .5).toFixed(3)})`; g.fillRect(st.x * W, st.y * H, st.s, st.s) }
                // the fire itself is a fragment shader (2026-12-04: the stroked version read as line art, "not attractive"): fbm noise sampled
                // in log-spiral coordinates, so the flames are sheared into filaments that wind inward and turn; drawn small, then scaled up
                if (cv._fx === undefined) {
                  try {
                    const o = document.createElement('canvas'), gl = o.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true }); if (!gl) throw new Error('no webgl')
                    const sh = (ty, src) => { const x = gl.createShader(ty); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x }
                    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'))
                    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision highp float;uniform vec2 uR,uC;uniform float uB,uT,uZ,uO;
float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*noise(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}
void main(){
vec2 p=vec2(gl_FragCoord.x-uC.x,(uR.y-gl_FragCoord.y)-uC.y)/uB;
float r=length(p)/uZ,a=atan(p.y,p.x),d=max(r-1.,0.),ar=a+uT*.035;
vec2 c=vec2(cos(ar),sin(ar)),c2=vec2(cos(a-uT*.05),sin(a-uT*.05));
float st=fbm(vec3(c*2.4,uT*.06)),fine=fbm(vec3(c2*16.,uT*.1)),mid=fbm(vec3(c*7.+3.,uT*.08));
float rays=pow(st,3.)*5.+pow(mid,4.)*3.+pow(fine,5.)*3.;
float corona=(.012+rays)*exp(-d*(2.4-1.9*st))/(1.+d*4.);
float ring=exp(-pow((r-1.014)/.012,2.))*3.+.4/(1.+d*46.);
float a0=-.75+uT*.05;vec2 q=p/uZ-vec2(cos(a0),sin(a0))*1.012;float lq=length(q);
float bead=exp(-lq*lq*110.)*4.+.0011/(abs(q.x*q.y)+.0009)*exp(-lq*3.2)+.05/(lq*lq*9.+.05);
float i=(ring+corona*1.5)*smoothstep(.985,1.006,r)+bead*smoothstep(.97,1.01,r);
vec3 col=vec3(.91,.56,.07)*i+vec3(1.,.96,.86)*pow(i,2.)*.42;
gl_FragColor=vec4(1.-exp(-col*1.35),1.);}`))
                    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link'); gl.useProgram(pr)
                    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
                    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
                    cv._fx = { o, gl, u: Object.fromEntries(['uR', 'uC', 'uB', 'uT', 'uZ', 'uO'].map((k) => [k, gl.getUniformLocation(pr, k)])) }
                  } catch { cv._fx = null }
                }
                if (cv._fx) {
                  const { o, gl, u: U } = cv._fx, sc = Math.min(1, 1200 / W), w = Math.max(2, Math.round(W * sc)), h = Math.max(2, Math.round(H * sc))
                  if (o.width !== w || o.height !== h) { o.width = w; o.height = h; gl.viewport(0, 0, w, h) }
                  gl.uniform2f(U.uR, w, h); gl.uniform2f(U.uC, cx * sc, cy * sc); gl.uniform1f(U.uB, B * sc); gl.uniform1f(U.uT, t * .001); gl.uniform1f(U.uZ, zz); gl.uniform1f(U.uO, Math.hypot(W, H) * .5 / B)
                  gl.drawArrays(gl.TRIANGLES, 0, 3); g.globalAlpha = sa; g.drawImage(o, 0, 0, W, H); g.globalAlpha = 1
                } else {
                  for (const f of S.fire) { const rad = B * f.r * zz, an = spin(f), sz = B * f.s * zz * (1 + .12 * Math.sin(t * .0016 + f.ph)); g.globalAlpha = sa * f.al * (.75 + .25 * Math.sin(t * .0023 + f.ph)); g.drawImage(S.puff[f.k], cx + Math.cos(an) * rad - sz, cy + Math.sin(an) * rad - sz, sz * 2, sz * 2) }
                  g.globalAlpha = 1
                  const hz = g.createRadialGradient(cx, cy, B * .96, cx, cy, B * 2 * zz); hz.addColorStop(0, `rgba(255,196,104,${(.6 * sa).toFixed(3)})`); hz.addColorStop(.3, `rgba(255,120,28,${(.3 * sa).toFixed(3)})`); hz.addColorStop(.62, `rgba(170,46,8,${(.07 * sa).toFixed(3)})`); hz.addColorStop(1, 'rgba(120,30,6,0)'); g.fillStyle = hz; g.fillRect(0, 0, W, H)
                }
                for (const p of []) { g.strokeStyle = `rgba(${p.h > .7 ? '255,236,196' : p.h > .35 ? '255,168,60' : '232,96,22'},${(sa * p.al * (cv._fx ? .5 : 1) * (.35 + .65 * p.h)).toFixed(3)})`; g.lineWidth = p.w * (.7 + .6 * p.h); arc(B * p.r * zz, spin(p), p.len, .05) }
                for (const p of []) {
                  if (p.al < .8) continue // 2026-12-04 ("its look messy"): a third of the sparks, no comets — the ring of fire is the picture
                  const rad = B * p.r * zz, an = spin(p), col = p.blue ? '255,96,20' : p.hot ? '255,176,70' : '255,128,36', fade = 1
                  g.strokeStyle = `rgba(${col},${(sa * p.al * .32 * fade).toFixed(3)})`; g.lineWidth = p.w * .6; arc(rad, an, p.len, .04)
                  g.strokeStyle = `rgba(${col},${(sa * p.al * fade).toFixed(3)})`; g.lineWidth = p.w; arc(rad, an, p.len * .3, .012)
                }
                for (const c of []) {
                  const rad = B * c.r * zz, an = spin(c), hx = cx + Math.cos(an) * rad, hy = cy + Math.sin(an) * rad
                  g.strokeStyle = `rgba(255,150,50,${(.5 * sa).toFixed(3)})`; g.lineWidth = c.s * .8; arc(rad, an, c.len, .05)
                  g.globalAlpha = sa; g.drawImage(S.puff[2], hx - c.s * 3, hy - c.s * 3, c.s * 6, c.s * 6); g.globalAlpha = 1
                  g.fillStyle = `rgba(255,190,110,${sa.toFixed(3)})`; g.beginPath(); g.arc(hx, hy, c.s * .5, 0, TAU); g.fill()
                }
                g.restore()
              }
              const ck = open * keep, pulse = 1 + .04 * Math.sin(t * .0021), cor = g.createRadialGradient(cx, cy, B * .92, cx, cy, B * 1.9 * pulse)
              cor.addColorStop(0, `rgba(255,240,200,${(.98 * ck).toFixed(3)})`); cor.addColorStop(.06, `rgba(255,196,80,${(.75 * ck).toFixed(3)})`); cor.addColorStop(.18, `rgba(255,160,70,${(.3 * ck).toFixed(3)})`); cor.addColorStop(.4, `rgba(255,150,110,${(.07 * ck).toFixed(3)})`); cor.addColorStop(1, 'rgba(255,150,110,0)')
              g.fillStyle = cor; g.fillRect(0, 0, W, H)
              const ray = g.createRadialGradient(cx, cy, B, cx, cy, B * 2.6); ray.addColorStop(0, `rgba(${bg.light ? '240,150,20' : '232,160,19'},${((bg.swirl ? 0 : bg.light ? .34 : .2) * ck).toFixed(3)})`); ray.addColorStop(1, `rgba(${bg.light ? '240,150,20' : '232,160,19'},0)`)
              g.fillStyle = ray; g.beginPath()
              for (let i = 0; i < 28; i++) { const an = t * .00007 + i * TAU / 28 + Math.sin(i * 12.7) * .08, hw = .008 + .014 * Math.abs(Math.sin(i * 7.3)), len = B * (1.5 + 1.1 * Math.abs(Math.sin(i * 3.1 + t * .0006))); g.moveTo(cx + Math.cos(an - hw) * B * .98, cy + Math.sin(an - hw) * B * .98); g.lineTo(cx + Math.cos(an) * len, cy + Math.sin(an) * len); g.lineTo(cx + Math.cos(an + hw) * B * .98, cy + Math.sin(an + hw) * B * .98); g.closePath() }
              g.fill()
              if (bg.swirl && ck > .02) { // 2026-12-05 eclipse: on every word a ring of light leaves the rim; three focus arcs turn slowly round it
                g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'
                if (bi >= 0) { const k = clamp01((t - VF_BEATS[bi][1]) / 1100), e = 1 - Math.pow(1 - k, 3); g.strokeStyle = `rgba(255,214,140,${(.7 * ck * (1 - k) * (1 - k)).toFixed(3)})`; g.lineWidth = 1 + 5 * (1 - k); g.beginPath(); g.arc(cx, cy, B * (1.03 + 1.5 * e), 0, TAU); g.stroke() }
                g.restore(); g.save()
                // 2026-12-05 film reel: a strip of film wound round the lens, backlit by the corona, our own frames in it; it creeps round and
                // advances one frame on every word, and the frame in the gate (3 o'clock, on the flare line) is the lit one
                if (!cv._th) cv._th = VF_SHOTS.map((nm) => { const im = new Image(); im.src = `/video/${nm}.jpg`; return im })
                const NF = 12, stp = TAU / NF, ang = t * .00006 + (bi <= 0 ? 0 : bi - 1 + easeInOut(clamp01((t - VF_BEATS[bi][1]) / 400))) * stp, zs = 1 + z * 2.2
                const r0 = B * 1.2 * zs, r1 = B * 1.31 * zs, r2 = B * 1.66 * zs, r3 = B * 1.77 * zs, hw = stp / 2 - .022
                g.globalAlpha = ck; g.fillStyle = 'rgba(13,10,7,.93)'; g.beginPath(); g.arc(cx, cy, r3, 0, TAU); g.arc(cx, cy, r0, TAU, 0, true); g.fill()
                for (let i = 0; i < NF; i++) {
                  const th = ang + i * stp, dth = Math.abs(Math.atan2(Math.sin(th), Math.cos(th))), lit = Math.pow(clamp01(1 - dth / stp), 2), im = cv._th[i % cv._th.length]
                  g.save(); g.beginPath(); g.arc(cx, cy, r2, th - hw, th + hw); g.arc(cx, cy, r1, th + hw, th - hw, true); g.closePath(); g.clip()
                  g.fillStyle = '#1a140c'; g.fillRect(0, 0, W, H)
                  if (im.complete && im.naturalWidth) { const rm = (r1 + r2) / 2, bh = Math.max(r2 - r1, 2 * r2 * Math.sin(hw)) * 1.12, bw = bh * 16 / 9, k = Math.max(bw / im.naturalWidth, bh / im.naturalHeight), dw = im.naturalWidth * k, dh = im.naturalHeight * k; g.drawImage(im, cx + Math.cos(th) * rm - dw / 2, cy + Math.sin(th) * rm - dh / 2, dw, dh) } // upright, whatever the frame's place on the reel
                  g.fillStyle = `rgba(8,6,4,${(.58 * (1 - lit)).toFixed(3)})`; g.fillRect(0, 0, W, H); g.restore()
                  if (lit > .03) { g.save(); g.globalAlpha = ck * lit; g.strokeStyle = '#E8A013'; g.lineWidth = 2.5; g.shadowColor = 'rgba(232,160,19,.9)'; g.shadowBlur = 22; g.beginPath(); g.arc(cx, cy, r2, th - hw, th + hw); g.arc(cx, cy, r1, th + hw, th - hw, true); g.closePath(); g.stroke(); g.restore() }
                }
                g.strokeStyle = '#050505'; g.lineCap = 'butt'; g.lineWidth = (r1 - r0) * .46
                for (const rs of [(r0 + r1) / 2, (r2 + r3) / 2]) { g.beginPath(); for (let j = 0; j < NF * 4; j++) { const a0 = ang + (j + .5) * stp / 4 - stp / 2, ha = stp / 4 * .27; g.moveTo(cx + Math.cos(a0 - ha) * rs, cy + Math.sin(a0 - ha) * rs); g.arc(cx, cy, rs, a0 - ha, a0 + ha) } g.stroke() }
                g.strokeStyle = 'rgba(232,160,19,.45)'; g.lineWidth = 1; for (const rr of [r0, r3]) { g.beginPath(); g.arc(cx, cy, rr, 0, TAU); g.stroke() }
                g.restore()
              }
              if (!cv._th) cv._th = VF_SHOTS.map((nm) => { const im = new Image(); im.src = `/video/${nm}.jpg`; return im })
              const kk = bi <= 0 ? 0 : bi - 1 + easeInOut(clamp01((t - VF_BEATS[bi][1]) / 400)), orx = Math.min(W * .43, B * 2.2) * (1 + z * 3), ory = B * .26, ocy = cy + B * .64
              const orbit = (front) => {
                if (ck < .02 || bg.swirl) return // the film reel carries the frames now
                g.strokeStyle = `rgba(${VF_LINE},${(.5 * ck).toFixed(3)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(cx, ocy, orx, ory, 0, front ? 0 : Math.PI, front ? Math.PI : TAU); g.stroke()
                for (let i = 0; i < VF_SHOTS.length; i++) {
                  const th = Math.PI / 2 + (i - kk) * TAU / VF_SHOTS.length, d = Math.sin(th); if ((d >= 0) !== front) continue
                  const dn = d * .5 + .5, lit = Math.pow(clamp01((d - .8) / .2), 2), tw = B * (.3 + .2 * dn), thh = tw * 9 / 16, x = cx + Math.cos(th) * orx - tw / 2, y = ocy + d * ory - thh / 2, im = cv._th[i]
                  g.save(); g.globalAlpha = ck * (.3 + .7 * dn); g.beginPath(); g.roundRect ? g.roundRect(x, y, tw, thh, tw * .05) : g.rect(x, y, tw, thh); g.fillStyle = '#0b0b0d'; g.fill()
                  g.save(); g.clip(); if (im.complete && im.naturalWidth) g.drawImage(im, x, y, tw, thh); g.fillStyle = `rgba(${bg.light ? '244,240,228' : bg.dark},${(.3 * (1 - lit)).toFixed(3)})`; g.fillRect(x, y, tw, thh); g.restore()
                  g.lineWidth = 1 + lit * 1.5; g.strokeStyle = lit > .05 ? `rgba(255,190,80,${(.5 + .5 * lit).toFixed(3)})` : `rgba(${VF_INK},.4)`; if (lit > .05) { g.shadowColor = 'rgba(232,160,19,.8)'; g.shadowBlur = 16 * lit } g.stroke(); g.restore()
                }
              }
              orbit(false)
              g.fillStyle = '#0a0a0b'; g.beginPath(); g.arc(cx, cy, B, 0, TAU); g.fill(); g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0
              // nine blades: the opening is their inner polygon, each blade edge running out to the barrel
              const NB = 9, rot = (1 - open) * 1.5 + t * .00006, poly = () => { g.beginPath(); for (let i = 0; i < NB; i++) { const an = rot + i * TAU / NB; g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(an) * R, cy + Math.sin(an) * R) } g.closePath() }
              g.strokeStyle = `rgba(242,241,236,${(.13 * keep).toFixed(3)})`; g.lineWidth = 1; g.beginPath()
              for (let i = 0; i < NB; i++) { const an = rot + i * TAU / NB, bn = an + 1.05; g.moveTo(cx + Math.cos(an) * R, cy + Math.sin(an) * R); g.lineTo(cx + Math.cos(bn) * B, cy + Math.sin(bn) * B) }
              g.stroke()
              if (R > 1) {
                g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; poly(); g.fill(); g.globalCompositeOperation = 'source-over'
                g.save(); poly(); g.clip() // glass: the edge falls off, a soft highlight sits high on the left
                const edge = g.createRadialGradient(cx, cy, R * .55, cx, cy, R * 1.02); edge.addColorStop(0, 'rgba(4,4,5,0)'); edge.addColorStop(1, `rgba(4,4,5,${(.72 * keep).toFixed(3)})`); g.fillStyle = edge; g.fillRect(cx - R, cy - R, R * 2, R * 2)
                const hi = g.createRadialGradient(cx - R * .45, cy - R * .55, 0, cx - R * .45, cy - R * .55, R * .9); hi.addColorStop(0, `rgba(255,236,200,${(.13 * keep).toFixed(3)})`); hi.addColorStop(1, 'rgba(255,236,200,0)'); g.fillStyle = hi; g.fillRect(cx - R, cy - R, R * 2, R * 2)
                g.restore()
                g.strokeStyle = `rgba(232,160,19,${(.5 * keep).toFixed(3)})`; g.lineWidth = 1.2; poly(); g.stroke()
              }
              // the barrel: two rings, a turning scale of ticks, and the engraving going the other way
              g.strokeStyle = `rgba(232,160,19,${(.55 * open * keep).toFixed(3)})`; g.lineWidth = 1.4; g.beginPath(); g.arc(cx, cy, B * .985, 0, TAU); g.stroke()
              g.strokeStyle = `rgba(${VF_INK},${(.4 * open * keep).toFixed(3)})`; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, B * 1.085, 0, TAU); g.stroke()
              g.beginPath(); const tr = t * .00012 + (1 - open) * .8
              for (let i = 0; i < 90; i++) { const an = tr + i * TAU / 90, r0 = B * 1.085, r1 = B * (i % 5 ? 1.105 : 1.13); g.moveTo(cx + Math.cos(an) * r0, cy + Math.sin(an) * r0); g.lineTo(cx + Math.cos(an) * r1, cy + Math.sin(an) * r1) }
              g.strokeStyle = `rgba(${VF_INK},${(.65 * open * keep).toFixed(3)})`; g.stroke()
              if (open * keep > .02) {
                const eng = 'LASTFRAME STUDIO  ·  50MM  1:1.8  ·  DEMOS  ·  LAUNCH FILMS  ·  EXPLAINERS  ·  APP TRAILERS  ·  ', er = B * 1.19, px = Math.max(9, Math.min(12, Rb * .045)) * grow
                g.font = `500 ${px}px "Spline Sans Mono",monospace`; g.fillStyle = `rgba(${VF_INK},${(.9 * open * keep).toFixed(3)})`; g.textAlign = 'center'
                for (let i = 0; i < eng.length; i++) { const an = -t * .00009 - 1.9 + i * TAU / eng.length; g.save(); g.translate(cx + Math.cos(an) * er, cy + Math.sin(an) * er); g.rotate(an + Math.PI / 2); g.fillText(eng[i], 0, 0); g.restore() }
                g.textAlign = 'left'
              }
              orbit(true)
              // an anamorphic streak crosses the glass as it opens, then rests faintly on the axis
              const sw = u(t, 80, 1900), sI = Math.sin(Math.PI * sw) * .85 + .12 * open * keep
              if (sI > .01) { g.save(); g.translate(W * (.12 + .76 * easeInOut(sw)), cy); g.scale(1, .014); const sg = g.createRadialGradient(0, 0, 0, 0, 0, W * .62); sg.addColorStop(0, `rgba(255,250,236,${sI.toFixed(3)})`); sg.addColorStop(.25, `rgba(232,160,19,${(sI * .45).toFixed(3)})`); sg.addColorStop(1, 'rgba(232,160,19,0)'); g.fillStyle = sg; g.beginPath(); g.arc(0, 0, W * .62, 0, TAU); g.fill(); g.restore() }
              // type: the italic "we make" holds while the services dissolve through beneath it, letter by letter
              let fs0 = Math.min(H * .2, W * .2); g.font = F(fs0)
              for (const [w] of VF_BEATS) { const ww = g.measureText(w).width * 1.06; if (ww > W * .84) fs0 *= W * .84 / ww }
              const kA = u(t, 400, 750) * (1 - u(t, VF_BEATS[n - 1][1] - 250, VF_BEATS[n - 1][1] + 50))
              if (kA > 0) { const ks = fs0 * .3; g.font = `italic 400 ${ks}px "Instrument Serif",serif`; g.textAlign = 'center'; g.fillStyle = `rgba(232,160,19,${kA.toFixed(3)})`; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 14; g.fillText('we make', cx, cy - fs0 * .64 + (1 - easeOut(kA)) * ks * .4); g.shadowBlur = 0; g.textAlign = 'left' }
              for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) { // pass 0: ink, everywhere outside the lens · pass 1: cream (amber for ACTION), on the lens
                const [word, s0] = VF_BEATS[i], last = i === n - 1, dur = last ? T0 - s0 : VF_BEATS[i + 1][1] - s0, lt = t - s0
                if (lt < 0 || lt > dur + 260) continue
                const out = last ? 1 - clamp01(z * 1.7) : 1 - easeInOut(clamp01((lt - (dur - 120)) / 380)), sc = (1 + .05 * lt / dur + (1 - out) * .06) * (last ? 1 + z * .9 : 1)
                g.save(); g.beginPath(); if (!pass) g.rect(0, 0, W, H); g.arc(cx, cy, B, 0, TAU); g.clip(pass ? 'nonzero' : 'evenodd'); g.translate(cx, cy); g.scale(sc, sc); g.translate(-cx, -cy); g.font = F(fs0)
                const gap = fs0 * .02, tw = g.measureText(word).width + gap * (word.length - 1); let x = cx - tw / 2
                const bl = (1 - easeOut(clamp01(lt / 420))) * 9 + (1 - out) * 7; if (bl > .4) g.filter = `blur(${bl.toFixed(1)}px)`
                if (pass) { g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 22 }
                for (let j = 0; j < word.length; j++) {
                  const li = easeOut(clamp01((lt - j * 30) / 460)), cw = g.measureText(word[j]).width
                  if (word[j] !== ' ' && li > 0) { g.globalAlpha = li * out; g.fillStyle = !pass ? (LENS_LIGHT ? (last ? '#E8A013' : '#191A16') : last ? '#E8A013' : '#F2F1EC') : last ? '#E8A013' : '#F2F1EC'; g.fillText(word[j], x, cy + fs0 * .36 + (1 - li) * fs0 * .22 - (1 - out) * fs0 * .1) }
                  x += cw + gap
                }
                g.restore(); g.globalAlpha = 1; g.filter = 'none'; g.shadowBlur = 0
              }
              cv.style.opacity = (1 - clamp01((z - .7) / .3)).toFixed(3); Q.vf.style.setProperty('--hud', '0')
              if (Q.vfmon) Q.vfmon.style.transform = `scale(${(1.04 + .1 * u(t, 0, T0) + z * .25).toFixed(4)})`
              if (Q.vfaf) Q.vfaf.style.opacity = '0'
            }
          }
        }
        // out of the clouds into the night stage: dust field up, the corridor flies past
        if (t >= M.corridor[0] - 250 && !lifted) { lifted = true; setLift(true) }
        dustV = u(t, M.corridor[0] - 200, M.corridor[0] + 1000)
        // while the vortex plays, the old layers behind it (star warp, streaks, dust) are not drawn at all: they were hidden work that made
        // the films stutter (user: "video beech beech me stuck ho ja raha hai")
        if (VORTEX_OPEN && t < VX1 + 60) { starsV = 0; zoomV = 0; dustV = 0 }
        const camZ = (.35 * co + .65 * co * co) * CAM_TOTAL // gentle start, then the flight keeps gathering speed
        const corrOn = t >= M.corridor[0] - 300 && t <= M.converge[0] + 200 // up while the clouds part: the first film waits in the middle
        if (Q.corridor) Q.corridor.classList.toggle('on', corrOn)
        if (Q.cam) Q.cam.style.transform = `translateZ(${camZ.toFixed(1)}px) rotateZ(${(Math.sin(co * Math.PI * 2) * 1.6 - par.x * 2).toFixed(2)}deg) translate(${(-par.x * 30).toFixed(1)}px,${(-par.y * 20).toFixed(1)}px)`
        if (corrOn) for (let i = 0; i < flyEls.length; i++) {
          const depth = -(FLY[i].z + camZ) // distance in front of the camera; negative once it has flown past
          const op = clamp01((3400 - depth) / 1100) * clamp01((depth + 500) / 700) * (1 - u(t, M.converge[0] - 200, M.converge[0] + 200))
          flyEls[i].style.opacity = op.toFixed(3); flyEls[i].style.setProperty('--dim', (clamp01((depth - 500) / 2600) * .75).toFixed(3))
        }
        if (corrOn) for (let i = 0; i < thruEls.length; i++) { // the films we fly straight through: each fills the view, then a flash and we are out the other side
          const depth = -(THRUS[i].z + camZ)
          const op = clamp01((3400 - depth) / 1100) * (depth > 90 ? 1 : 0) * (1 - u(t, M.converge[0] - 200, M.converge[0] + 200))
          thruEls[i].style.opacity = op.toFixed(3); thruEls[i].style.setProperty('--dim', (clamp01((depth - 500) / 2600) * .75).toFixed(3))
        }
        if (corrOn && !thruPlaying) { thruPlaying = true; thruEls.forEach((e) => e.querySelector('video')?.play().catch(() => {})) }
        if (!corrOn && thruPlaying && t > M.corridor[1]) { thruPlaying = false; thruEls.forEach((e) => e.querySelector('video')?.pause()) }
        let passFlash = 0; if (SHOW_CORRIDOR) for (const h of THRUS) { const tp = M.corridor[0] + h.co * T.corridor; passFlash = Math.max(passFlash, Math.sin(Math.PI * u(t, tp - 80, tp + 260)) * .9) }
        // converge: the dust gathers into one point that flares into the mark; the light then glides into the logo's mark
        pullV = smooth(cvg) * (1 - smooth(u(t, M.logo[0], M.logo[1])))
        const sunV = easeOut(cvg), gl = easeInOut(u(t, M.logo[0] - 200, M.logo[0] + 300))
        const logoR = Q.logo?.getBoundingClientRect(), hr = root.getBoundingClientRect()
        const markX = logoR ? logoR.left - hr.left + logoR.height / 2 : W / 2, markY = logoR ? logoR.top - hr.top + logoR.height / 2 : H * .44, markS = logoR ? logoR.height : 120
        const sx = W / 2 + (markX - W / 2) * gl, sy = H * .47 + (markY - H * .47) * gl
        sunX = sx; sunY = sy
        const ss = (.12 + .88 * sunV) * (1 + (markS / 150 - 1) * gl)
        if (!docked) {
          set('sun', 'opacity', u(t, M.converge[0] - 100, M.converge[0] + 250).toFixed(3)); set('sun', 'transform', `translate(-50%,-50%) scale(${ss.toFixed(3)})`); set('sun', 'left', sx.toFixed(1) + 'px'); set('sun', 'top', sy.toFixed(1) + 'px')
          root.style.setProperty('--sx', sx.toFixed(1) + 'px'); root.style.setProperty('--sy', sy.toFixed(1) + 'px')
          raysV = sunV * .95; set('rays', 'opacity', raysV.toFixed(3))
          set('flash', 'opacity', Math.max(Math.sin(Math.PI * u(t, M.converge[1] - 200, M.converge[1] + 260)) * .6, passFlash).toFixed(3))
          set('logo', 'opacity', u(t, M.logo[0], M.logo[1]).toFixed(3))
          if (CUT_REVEAL) {
            set('sun', 'opacity', '0'); set('rays', 'opacity', '0'); raysV = 0
            const c0 = M.converge[0], c1 = M.converge[1], iris = easeInOut(u(t, c0, c1 - 120)), R = Math.hypot(W, H) * (1 - iris)
            if (Q.cut) {
              Q.cut.style.opacity = u(t, c0 - 60, c0).toFixed(2)
              Q.cut.style.background = R < 1 ? VF_BG[VF_BG_PICK].g[0] : `radial-gradient(circle at ${markX.toFixed(0)}px ${markY.toFixed(0)}px,transparent ${Math.max(0, R - 3).toFixed(1)}px,rgba(232,160,19,.95) ${Math.max(0, R - 3).toFixed(1)}px,rgba(232,160,19,.9) ${R.toFixed(1)}px,${VF_BG[VF_BG_PICK].g[0]} ${(R + 1.5).toFixed(1)}px)`
              Q.cut.classList.toggle('shut', t >= c1 - 120)
              Q.cut.classList.toggle('done', t >= M.hold[0] - 150)
              if (Q.cuttc && t < M.hold[0] - 150) Q.cuttc.textContent = `00:00:${two(Math.floor(t / 1000))}:${two(Math.floor(t / 1000 * 24) % 24)}`
            }
            // the film strip (user: "esko aur better and creative"): the studio's films run past and brake; the LAST FRAME is the logo
            const L = Math.min(W * .62, 560), fw = L + 90, pitch = fw + 14, land = M.hold[0] - 150
            // two speeds ("ek bar me hi aa ja rha, aata dikhe center me"): the films whip past, then the last frame — the logo —
            // enters from the right edge and takes a full second to glide to the centre, braking all the way
            const sA = c0 - 150 // the strip takes over as the corridor lets go — no black beat in between ("poora screen blank ho ja rha")
            const D0 = (CUT_FILMS.length - .5) * pitch, D1 = W / 2 + fw / 2 + 20, tB = c1 + 50
            const pA = u(t, sA, tB), pB = u(t, tB, land), run = u(t, sA, land)
            const e = 1 - (pB > 0 ? D1 * Math.pow(1 - pB, 3) : D0 - (D0 - D1) * pA) / D0
            if (Q.cutstrip) {
              Q.cut.style.setProperty('--fw', fw.toFixed(0) + 'px'); Q.cut.style.setProperty('--fh', (L * .282 + 90).toFixed(0) + 'px')
              Q.cutstrip.style.opacity = t - land > 900 ? '0' : u(t, sA, sA + 280).toFixed(2)
              const tx = -(CUT_FILMS.length * pitch + fw / 2) + (1 - e) * (CUT_FILMS.length - .5) * pitch
              Q.cuttrack.style.transform = `translate3d(${tx.toFixed(1)}px,0,0)`
              Q.cuttrack.style.filter = pB <= 0 ? 'blur(6px)' : pB < .5 ? `blur(${(Math.pow(1 - pB * 2, 2) * 6).toFixed(1)}px)` : 'none'
              Q.cut.classList.toggle('land', run >= 1)
              if (!Q.cut._vp && t >= sA) { Q.cut._vp = true; Q.cut.querySelectorAll('video').forEach((v) => v.play().catch(() => {})) }
            }
            // 2026-12-08 the phoenix rises ("es section kya ham aur creative bna skte hai"): the last frame lands empty with one ember in it,
            // catches fire, the film burns away outward along the strip, and the phoenix mark climbs out of the flames and sparks
            const tau = t - land, sh = (L * .282 + 154) / 2, cx = W / 2, cy = H * .44
            if (Q.cutstrip) {
              const bp = u(tau, 0, 900), BR = (bp * bp * .75 + bp * .25) * (W * .5 + 120)
              const lin = 'linear-gradient(90deg,transparent 0,#000 calc(50% - var(--fw,650px) / 2),#000 calc(50% + var(--fw,650px) / 2),transparent 100%)'
              const mk = tau > 0 ? `radial-gradient(ellipse ${BR.toFixed(0)}px ${(BR * .55).toFixed(0)}px at 50% 50%,transparent 0 86%,#000 100%),${lin}` : ''
              Q.cutstrip.style.webkitMaskImage = mk; Q.cutstrip.style.maskImage = mk
              if (Q.fire) {
                const fc = Q.fire
                if (tau <= 0 || t >= M.dock[0]) { if (fc._on) { fc._on = false; fc.getContext('2d').clearRect(0, 0, fc.width, fc.height) } }
                else {
                  const fw2 = Math.round(W * dpr), fh2 = Math.round(H * dpr); if (fc.width !== fw2 || fc.height !== fh2) { fc.width = fw2; fc.height = fh2 }
                  const g = fc.getContext('2d'); fc._on = true
                  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'
                  const blob = (x, y, r, al) => { if (al <= .01 || r <= .3) return; g.globalAlpha = Math.min(1, al); g.drawImage(EMBER, x - r, y - r, r * 2, r * 2) }
                  const fade = 1 - u(tau, 1250, 1700), env = Math.sin(Math.PI * u(tau, 0, 950)), lw = Q.logo?.offsetWidth || 236, lh = Q.logo?.offsetHeight || 220
                  blob(cx, cy + lh * .1, lw * (.9 + .5 * env), .42 * env) // the fire's own light behind the bird
                  const edge = 1 - u(tau, 760, 940) // the burning edge of the film, eating outward
                  for (let k = 0; k < 64; k++) { const f = FIRE[k], a = (k + f[0]) / 64 * Math.PI * 2, rr = BR * .93 + (f[1] - .5) * 30 + Math.sin(tau / 80 + k) * 7, y = cy + rr * .55 * Math.sin(a); if (Math.abs(y - cy) < sh + 8) blob(cx + rr * Math.cos(a), y, 16 + f[2] * 26, (.45 + .5 * f[3]) * edge) }
                  for (let k = 0; k < 16; k++) { const f = FIRE[k + 64], age = (tau + f[0] * 420) % 420 / 420; blob(cx + (f[1] - .5) * lw * .9 + Math.sin(tau / 130 + k) * 8, cy + lh * .46 - age * lh * (.7 + f[2] * .4), (34 + f[3] * 30) * (1 - age * .75), .3 * (1 - age) * env) } // flame tongues
                  for (let k = 0; k < 90; k++) { // sparks: thrown up and out, cooling as they climb
                    const f = FIRE[k + 80], age = tau - f[0] * 1050, life = 650 + f[1] * 750; if (age < 0 || age > life) continue
                    const q = age / life, x = cx + (f[2] - .5) * fw * .9 + (f[2] - .5) * 150 * q + Math.sin(age / 240 + f[3] * 6.3) * (8 + f[4] * 20), y = cy + sh * (.7 * f[5] - .1) - q * (150 + f[1] * 240)
                    blob(x, y, (2.2 + f[4] * 4.5) * (1 - q * .5), Math.pow(Math.sin(Math.PI * q), .6) * fade * (.6 + .4 * f[3]))
                  }
                  // "something more creative, attractive, awesome": light bursts out from behind the bird, a shockwave rolls off the frame,
                  // and two wings of fire unfold from its shoulders, beat once, and burn out as the mark settles
                  const rayp = easeOut(u(tau, 80, 700)) * (1 - u(tau, 1150, 1650))
                  if (rayp > .01) {
                    const RL = Math.max(W, H) * .62 * (.35 + .65 * rayp), rg = g.createRadialGradient(cx, cy, lw * .25, cx, cy, RL)
                    rg.addColorStop(0, 'rgba(255,206,110,.34)'); rg.addColorStop(.35, 'rgba(232,160,19,.13)'); rg.addColorStop(1, 'rgba(232,120,19,0)')
                    g.fillStyle = rg; g.globalAlpha = rayp
                    for (let k = 0; k < 16; k++) { const f = FIRE[k + 20], a = (k + f[0] * .7) / 16 * Math.PI * 2 + tau / 3800, hw = .018 + f[1] * .05; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + RL * Math.cos(a - hw), cy + RL * Math.sin(a - hw)); g.lineTo(cx + RL * Math.cos(a + hw), cy + RL * Math.sin(a + hw)); g.closePath(); g.fill() }
                  }
                  const sw = u(tau, 0, 620)
                  if (sw > 0 && sw < 1) { g.globalAlpha = (1 - sw) * .16; g.strokeStyle = 'rgba(255,214,140,1)'; g.lineWidth = 3 + 14 * (1 - sw); g.beginPath(); g.ellipse(cx, cy, easeOut(sw) * W * .55, easeOut(sw) * W * .2, 0, 0, Math.PI * 2); g.stroke() }
                  const wp = easeOut(u(tau, 140, 760)), wf = 1 - u(tau, 1150, 1650), beat = Math.sin(Math.PI * u(tau, 700, 1250)) * .16
                  if (wp > .01 && wf > .01) for (let sd = -1; sd <= 1; sd += 2) for (let j = 0; j < 9; j++) { // nine feathers a side, fanned from near-upright to spread wide
                    const th = (78 - j * 9.5) * Math.PI / 180 * (1 - beat) + beat * .5, len = lw * (1.55 - Math.abs(j - 3) * .11) * wp, fl = FIRE[j + (sd > 0 ? 40 : 52)]
                    for (let m = 0; m < 26; m++) {
                      const q = m / 25, d = lw * .5 + len * q, fk = Math.sin(tau / 70 + j * 1.7 + m * .9 + fl[0] * 6) * (2 + 7 * q)
                      const x = cx + sd * (d * Math.cos(th) + fk * Math.sin(th)), y = cy - lh * .12 - d * Math.sin(th) + q * q * len * .34 + fk * Math.cos(th) // the tips droop, like primaries
                      blob(x, y, (lw * .2) * (1 - q * .8) * (.8 + .4 * fl[1]), (.17 - .08 * q) * Math.min(1, .15 + q * 3) * wf * Math.min(1, wp * 1.6))
                    }
                  }
                  g.globalAlpha = 1
                }
              }
            }
            set('flash', 'opacity', (Math.sin(Math.PI * u(t, land - 40, land + 260)) * .3).toFixed(3)) // the frame catching
            if (Q.cut) { const sk = tau > 0 && tau < 320 ? (1 - tau / 320) * 5 : 0; Q.cut.style.translate = sk ? `${(Math.sin(tau / 17) * sk).toFixed(1)}px ${(Math.cos(tau / 13) * sk).toFixed(1)}px` : '' }
            if (Q.logo) {
              const rp = easeOut(u(tau, 60, 800)), ls = Q.logo.style
              ls.opacity = tau > 60 ? '1' : '0'; Q.logo.classList.remove('sk-cut')
              if (tau < 900) {
                ls.translate = `0px ${((1 - rp) * 40).toFixed(1)}px`; ls.scale = (.88 + .12 * rp).toFixed(3)
                const mk = `linear-gradient(0deg,#000 ${(rp * 135 - 35).toFixed(1)}%,transparent ${(rp * 135).toFixed(1)}%)`; ls.webkitMaskImage = mk; ls.maskImage = mk
                ls.filter = `brightness(${(1 + 1.7 * (1 - rp)).toFixed(2)}) drop-shadow(0 0 ${(30 + 44 * (1 - rp)).toFixed(0)}px rgba(232,160,19,${(.35 + .55 * (1 - rp)).toFixed(2)}))`
              } else { ls.translate = '0px 0px'; ls.scale = ''; ls.webkitMaskImage = ''; ls.maskImage = ''; ls.filter = '' }
            }
          }
        } else if (CUT_REVEAL && Q.cut) { Q.logo?.classList.remove('sk-cut'); if (Q.logo) { const ls = Q.logo.style; ls.translate = ''; ls.scale = ''; ls.webkitMaskImage = ''; ls.maskImage = ''; ls.filter = '' } if (Q.fire?._on) { Q.fire._on = false; Q.fire.getContext('2d').clearRect(0, 0, Q.fire.width, Q.fire.height) } Q.cut.style.opacity = (1 - u(t, M.dock[0], M.dock[0] + 450)).toFixed(2) }
        if (!CUT_REVEAL && t >= M.logo[0] && Q.logo && !Q.logo.classList.contains('sk-lit')) Q.logo.classList.add('sk-lit')
        set('skip', 'opacity', (u(t, 1200, 1800) * (1 - u(t, M.hold[1] - 200, M.hold[1]))).toFixed(3))
        if (t >= M.dock[0] && !docked) { dock(); set('sun', 'transition', 'opacity .6s'); set('sun', 'opacity', 0) }
        if (t >= M.end + 50) { ended = true; ['globe', 'haze', 'clouds', 'skip', 'corridor', 'flash', 'nebula', 'meteors', 'shards', 'vf', 'cut'].forEach((k) => Q[k] && (Q[k].style.display = 'none')); Q.cut?.querySelectorAll('video').forEach((v) => v.pause()) }
      } else {
        // the night stage: stars, the dust field, rays from the logo
        const k = Math.min(1, dt * .0012)
        starsV += ((dayOn ? 0 : CLEAN_STAGE ? .45 : .8) - starsV) * k; zoomV += (0 - zoomV) * k; pullV += (0 - pullV) * k; dustV = Math.min(1, dustV + dt / 1600)
        raysV += ((dayOn || CLEAN_STAGE ? 0 : SETTLED_RIBBON ? .28 : .6) - raysV) * k; set('rays', 'opacity', raysV.toFixed(3))
        // lights on: the same greige studio + rainbow arcs as the glass act
        brightS += ((dayOn ? 1 : 0) - brightS) * Math.min(1, dt * .0016); set('bright', 'opacity', brightS.toFixed(3))
      }
      // the film ring: resting spin (slower under the pointer), drag inertia eases back to it; the card facing the
      // camera is lit, plays its clip and names the headline's amber word
      root.style.setProperty('--mx', par.x.toFixed(3)); root.style.setProperty('--my', par.y.toFixed(3)) // pointer parallax for the copy
      if (Q.orbit) {
        const auto = SPIN / 1000 * (hoverRing && !drag ? .25 : 1)
        // the ring only starts turning once the lead has lit it, from rest, so film 01 faces the camera as the words appear
        if (target != null) { spin += (target - spin) * Math.min(1, dt * .005); vel = 0; if (Math.abs(target - spin) < .15) { spin = target; target = null } }
        else if (!drag && ringEl?.classList.contains('in')) { const want = now < holdUntil ? 0 : auto; vel += (want - vel) * Math.min(1, dt * .0015); spin += vel * dt }
        // a spark runs along the film's lower edge, round and round, with its reflection
        if (sparks.length && ringEl?.classList.contains('in')) {
          const r = (ringCards[0].offsetWidth || 200) * 1.42 + 10, phi = -(now / 1000) * 42
          for (const [k, el] of sparks) el.style.transform = `rotateY(${(phi - k * 2.6).toFixed(2)}deg) translateZ(${r}px)`
        }
        // a camera on a slider: the tilt, a slow dolly and the eye point all breathe, on top of the pointer parallax
        const ts = now / 1000, tilt = -12 - par.y * 7 + 2.5 * Math.sin(ts * .23), dz = 30 * Math.sin(ts * .19), px = par.x * 22 + 10 * Math.sin(ts * .13), py = par.y * 14 + 6 * Math.sin(ts * .29)
        Q.orbit.style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,${dz.toFixed(1)}px) rotateX(${tilt.toFixed(2)}deg) rotateY(${spin.toFixed(2)}deg)`
        ringEl.style.perspectiveOrigin = `${(50 + 6 * Math.sin(ts * .15)).toFixed(2)}% ${(36 + 3 * Math.sin(ts * .11)).toFixed(2)}%`
        if (Q.mirror) { // the floor sits at the lowest edge of the nearest card: half a card height plus what the tilt pushes it down
          const cw = ringCards[0].offsetWidth || 200, floor = cw * .28125 * Math.cos(tilt * Math.PI / 180) + cw * 1.42 * Math.sin(-tilt * Math.PI / 180)
          Q.mirror.style.transform = `translate3d(${px.toFixed(1)}px,${(py + 2 * floor).toFixed(1)}px,${dz.toFixed(1)}px) scaleY(-1) rotateX(${tilt.toFixed(2)}deg) rotateY(${spin.toFixed(2)}deg)`
        }
        let best = -2, bi = 0
        for (let i = 0; i < ringCards.length; i++) {
          const c = Math.cos((i * 360 / N + spin) * Math.PI / 180)
          ringCards[i].style.setProperty('--lit', (.18 + .82 * (c + 1) / 2).toFixed(3))
          if (mirrorCards[i]) mirrorCards[i].style.setProperty('--mf', (.06 + .4 * Math.pow((c + 1) / 2, 2)).toFixed(3))
          if (c > best) { best = c; bi = i }
        }
        // the front film's light spills over the whole stage: a tiny canvas, blended frame over frame, scaled up by CSS
        if (ambCtx && frontI >= 0 && (ambN++ & 1)) {
          const fc = ringCards[frontI], v = fc.querySelector('video'), src = v && v.readyState >= 2 ? v : fc.querySelector('img')
          if (src && (src.videoWidth || src.naturalWidth)) { const aw = Q.amb.width, ah = Q.amb.height, sw = src.videoWidth || src.naturalWidth, sh = src.videoHeight || src.naturalHeight, k = Math.max(aw / sw, ah / sh) * 1.15; ambCtx.globalAlpha = .1; ambCtx.filter = 'blur(3px) saturate(1.7)'; ambCtx.drawImage(src, (aw - sw * k) / 2, (ah - sh * k) / 2, sw * k, sh * k) }
        }
        if (bi !== frontI) {
          if (frontI >= 0) { ringCards[frontI].classList.remove('front'); mirrorCards[frontI]?.classList.remove('front'); ringCards[frontI].querySelector('video')?.pause() }
          frontI = bi; const fc = ringCards[bi]; fc.classList.add('front'); mirrorCards[bi]?.classList.add('front')
          const v = fc.querySelector('video'); if (v && !SETTLED_RIBBON) { if (!v.getAttribute('src')) v.src = v.dataset.src; v.play().catch(() => {}) } // the ribbon plays the film now
          setWi(bi); st.current.wi = bi
        }
      }
      rayA += dt * .0018; set('rays', 'transform', `translate(-50%,-50%) rotate(${rayA.toFixed(2)}deg)`)
      drawCanvas(now, dt)
      if (glRef.current) { // the glass comes in with the studio lights
        st.current.g3A = (st.current.g3A || 0) + ((dayOn ? 1 : 0) - (st.current.g3A || 0)) * Math.min(1, dt * .0014)
        glRef.current.update(now)
      }
      if (tunnelRef.current) { // the tunnel opens as the logo docks
        st.current.tnA = (st.current.tnA || 0) + ((ended || docked ? 1 : 0) - (st.current.tnA || 0)) * Math.min(1, dt * .0012)
        root.classList.toggle('tn-on', st.current.tnA > .02) // the stars go out as soon as the tunnel starts to show (hero-motion.css)
        tunnelRef.current.update(now)
      }
      if (ribbonRef.current) { // fades in once the lead has lit the ring's place
        const want = ended && ringEl?.classList.contains('in') ? 1 : 0
        st.current.ribA = (st.current.ribA || 0) + (want - (st.current.ribA || 0)) * Math.min(1, dt * .002)
        ribbonRef.current.update(now, 0, 0)
      }
      if (leadRun) leadRun(now)
      const f = Q.focus
      if (f) { f.style.opacity = ptr.in ? 1 : 0; f.style.transform = `translate3d(${ptr.x.toFixed(1)}px,${ptr.y.toFixed(1)}px,0) translate(-50%,-50%) scale(${ptr.hot ? .72 : 1})`; f.classList.toggle('hot', ptr.hot) }
      const p = +clamp01(scrollY / (H * .9)).toFixed(3); root.style.setProperty('--p', p)
    }
    raf = requestAnimationFrame(frame)
    const btn = root.querySelector('.vf-btn')
    const magnet = (x, y) => { // the button leans toward a pointer that comes near
      if (!btn) return
      const b = btn.getBoundingClientRect(), r = root.getBoundingClientRect(), dx = x - (b.left - r.left + b.width / 2), dy = y - (b.top - r.top + b.height / 2), d = Math.hypot(dx, dy)
      const k = d < 120 ? .3 : 0; btn.style.setProperty('--bx', (dx * k).toFixed(1) + 'px'); btn.style.setProperty('--by', (dy * k).toFixed(1) + 'px')
    }
    const move = (e) => { const r = root.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.in = true; ptr.hot = !!e.target.closest?.('a, button'); magnet(ptr.x, ptr.y) }
    const leave = () => { ptr.in = false; ptr.hot = false; magnet(-1e4, -1e4) }
    root.addEventListener('pointermove', move); root.addEventListener('pointerleave', leave)
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); raf = 0; if (e.isIntersecting) { last = 0; raf = requestAnimationFrame(frame) } }, { threshold: 0 })
    io.observe(root)
    return () => { on = false; cancelAnimationFrame(raf); clearTimeout(safety); ro.disconnect(); skyC.remove(); io.disconnect(); root.removeEventListener('pointermove', move); root.removeEventListener('pointerleave', leave); html.classList.remove('hx-intro'); html.classList.remove('hx-day'); unlock()
      if (ringEl) { ringEl.removeEventListener('pointerdown', rDown); ringEl.removeEventListener('pointermove', rMove); ringEl.removeEventListener('pointerup', rUp); ringEl.removeEventListener('pointercancel', rUp); ringEl.removeEventListener('click', rClick, true); ringEl.removeEventListener('pointerenter', rEnter); ringEl.removeEventListener('pointerleave', rLeave) } }
  }, [])

  if (SHOW_REEL) return <section id="call" className="hx has-reel"><FilmReel /></section>

  const In = (k) => (seen[k] ? ' in' : '')
  const Pill = ({ film, live, k }) => (
    <button type="button" className={'pill pill-' + k} onClick={() => setPlay({ title: film.title, sub: film.word, src: film.clip, poster: film.poster })}
            onMouseEnter={() => setPillHold(true)} onMouseLeave={() => setPillHold(false)} aria-label={`Play ${film.title}`}>
      <span className="pill-in" key={film.title}>
        <img src={film.poster} alt={`${film.title}, short film by Last Frame Studio`} decoding="async" />
        {live && <video src={film.clip} poster={film.poster} muted loop playsInline autoPlay preload="auto" />}
      </span>
    </button>
  )
  const word = FILMS[wi].word
  return (
    <>
      <svg ref={svg} className="ld-path" aria-hidden="true">
        <path ref={trace} className="ld-trace" /><path ref={cometGlow} className="ld-cometglow" /><path ref={comet} className="ld-comet" />
        <circle ref={halo} className="ld-halo" r="12" /><circle ref={lead} className="ld-lead" r="4.5" />
      </svg>
      <section id="call" ref={sec} style={HERO_VARS} className={'hx hx-sky ' + (VF_LIGHT ? 'hx-light ' : '') + stage + (lift ? ' lift' : '') + (day ? ' day' : '') + (SETTLED_RIBBON ? ' rbn' : '') + (CLEAN_STAGE ? ' clean' : '') + (HERO_GL ? ' gl' : '')} onClick={(e) => { if (stage === 'ident') { st.current.skip = true; return } if (glRef.current && stage === 'settled' && !e.target.closest('a,button')) { const f = FILMS[wi]; setPlay({ title: f.title, sub: f.word, src: f.clip, poster: f.poster }); return } if (tunnelRef.current && !e.target.closest('a,button')) { const r = e.currentTarget.getBoundingClientRect(); tunnelRef.current.click(e.clientX - r.left, e.clientY - r.top) } }}>
        <span className="sk-sky sk-night" aria-hidden="true"></span>
        <span className="sk-sky sk-stage" aria-hidden="true"></span>
        <span className="sk-sky sk-day" aria-hidden="true"></span>
        {CLEAN_STAGE && <span className="sk-sky sk-clean" aria-hidden="true"></span>}
        <span ref={el('nebula')} className="sk-nebula" aria-hidden="true"></span>
        <span className="sk-aurora" aria-hidden="true"></span>
        <canvas ref={el('amb')} className="sk-ambient" width="96" height="54" aria-hidden="true"></canvas>
        <canvas ref={cv} className="sk-canvas" aria-hidden="true"></canvas>

        {/* the earth: the site's own dotted globe */}
        <div ref={el('globe')} className="sk-globe" aria-hidden="true">
          {/* 2026-12-02 (manager: "this section looking very weak"): the earth is lit now — the sun sits behind the upper-left
              limb from the first frame (corona under the disc, an anamorphic flare across the limb, land dots brighter toward
              the light), India is a beacon that sends out two pings, and the sun rises over the rim as we close in (--rim) */}
          <span className="sk-corona"></span>
          <svg viewBox="0 0 100 100">
            <defs>
              <radialGradient id="sk-gb" cx="38%" cy="34%" r="70%"><stop offset="0" stopColor="#1b3350" /><stop offset=".7" stopColor="#0a1322" /><stop offset="1" stopColor="#050912" /></radialGradient>
              <radialGradient id="sk-gl" gradientUnits="userSpaceOnUse" cx="30" cy="28" r="64"><stop offset="0" stopColor="#D6EBFF" /><stop offset=".4" stopColor="#86B6E8" /><stop offset="1" stopColor="#2A5280" /></radialGradient>
            </defs>
            <circle cx="50" cy="50" r="29.6" fill="url(#sk-gb)" />
            {LAND.map((l) => <path key={l.w} className="sk-dots" d={l.d} strokeWidth={l.w} opacity={l.o} />)}
            <path className="sk-india" d={INDIA} />
            <circle className="sk-ping" cx="49.8" cy="34.9" r="1" /><circle className="sk-ping" cx="49.8" cy="34.9" r="1" />
          </svg>
          <span className="sk-sunflare"></span>
        </div>
        {OPEN_VF && !INTRO_SEEN && !VORTEX_OPEN && ( /* the opening's five takes are only fetched when the opening will play */
          <div ref={el('vf')} className="opn" aria-hidden="true">
            <div ref={el('vfmon')} className="opn-shot">
              {VF_SHOTS.map((n) => <video key={n} src={`/video/${n}.mp4`} poster={`/video/${n}.jpg`} muted loop playsInline preload="auto" />)}
            </div>
            <canvas ref={el('vfcv')} className="opn-cv"></canvas>
            <span ref={el('vfleak')} className="opn-leak"></span>
            <span ref={el('vfclap')} className="opn-clap"><i></i><i></i></span>
            <span className="opn-lens"><b>50MM</b>F/1.8<b>ISO 800</b>24 FPS<b>4K</b></span>
            <span ref={el('vfvu')} className="opn-vu"><i></i><i></i></span>
            <span className="opn-slate"><em>LASTFRAME STUDIO</em><b>SCENE <i ref={el('vfsc')}>01</i></b><b>TAKE 01</b></span>
            <span ref={el('vfaf')} className="opn-af"><i></i><i></i><i></i><i></i><b>AF</b></span>
            <span className="opn-c tl"></span><span className="opn-c tr"></span><span className="opn-c bl"></span><span className="opn-c br"></span>
            <span className="opn-rec"><i></i>REC</span>
            <span ref={el('vftc')} className="opn-tc">00:00:00:00</span>
            <span className="opn-bar"><i ref={el('vffoc')}></i></span>
          </div>
        )}
        <span ref={el('haze')} className="sk-haze" aria-hidden="true"></span>
        <span ref={el('meteors')} className="sk-meteors" aria-hidden="true"><i></i><i></i></span>
        <div ref={el('clouds')} className="sk-clouds" aria-hidden="true">
          {CLOUDS.map((c, i) => <i key={i} style={{ left: `${c.x.toFixed(1)}%`, top: `${c.y.toFixed(1)}%`, width: `${c.w}px` }}></i>)}
        </div>

        {/* the studio (warm greige, a rainbow arc) and the glass films — the corridor act since 2026-11-23 */}
        <div ref={el('bright')} className="sk-bright" aria-hidden="true"><span className="sk-rb"></span><span className="sk-rb sk-rb2"></span><span className="sk-spec"></span><span className="sk-spec sk-spec2"></span></div>
        <div ref={el('shards')} className="sk-shards" aria-hidden="true"></div>
        {HERO_GL && <div ref={el('g3')} className="sk-g3" aria-hidden="true"></div>}
        {HERO_TUNNEL && <div ref={el('tunnel')} className="sk-tunnel" aria-hidden="true"></div>}
        {SETTLED_RIBBON && <div ref={el('ribbon')} className="sk-shards sk-ribbon" aria-hidden="true"></div>}

        {/* the film corridor the camera flies through (off: SHOW_CORRIDOR) */}
        {SHOW_CORRIDOR && <div ref={el('corridor')} className="sk-corridor" aria-hidden="true">
          <div ref={el('cam')} className="sk-cam">
            {CORR.map((f, i) => (
              <div key={i} className="sk-fly">
                <img src={f.poster} alt={`${f.title}, short film by Last Frame Studio`} decoding="async" />
                <b>{two(i + 1)}</b><span>{f.title}</span>
              </div>
            ))}
            {THRUS.map((h, i) => (
              <div key={'t' + i} className="sk-fly sk-thru">
                <video src={h.film.clip} poster={h.film.poster} muted loop playsInline preload="metadata"></video>
                <b>▶</b><span>{h.film.title}</span>
              </div>
            ))}
          </div>
        </div>}

        {/* the light: rays, the gathering point, the flash, and the brand arriving */}
        <span ref={el('rays')} className="sk-rays" aria-hidden="true"></span>
        <span ref={el('sun')} className="sk-sun" aria-hidden="true"></span>
        <span ref={el('flash')} className="sk-flash" aria-hidden="true"></span>
        {CUT_REVEAL && (
          <div ref={el('cut')} className="cut" aria-hidden="true">
            <span className="opn-c tl"></span><span className="opn-c tr"></span><span className="opn-c bl"></span><span className="opn-c br"></span>
            <div ref={el('cutstrip')} className="cut-strip">
              <div ref={el('cuttrack')} className="cut-track">
                {CUT_FILMS.map((f, i) => <span key={i} className="cut-fr">{!INTRO_SEEN && <img src={f.poster.replace('/real/', '/real/sm/')} alt={`${f.title}, short film by Last Frame Studio`} decoding="async" />}</span>)}
                <span className="cut-fr last"></span>
                <span className="cut-fr lead"></span>
                {CUT_TAIL.map((n) => <span key={n} className="cut-fr tail"><video src={`/video/3d/${n}.mp4`} poster={`/video/3d/${n}.jpg`} muted loop playsInline preload="auto" /></span>)}
              </div>
            </div>
            <span className="cut-cap"><i></i><b className="r">REC</b><b className="c">CUT</b><em ref={el('cuttc')}>00:00:00:00</em></span>
          </div>
        )}
        <img ref={el('logo')} className="sk-logo" src="/brand/logo-phoenix-light.webp?v=6" alt="Last Frame Studio logo" aria-hidden="true" />
        {CUT_REVEAL && <canvas ref={el('fire')} className="cut-fire" aria-hidden="true"></canvas>}
        <span ref={el('skip')} className="sk-skip" aria-hidden="true">Skip ▸</span>

        {/* the hero itself */}
        <div className={'dv-copy' + (HERO_PILLS ? ' pl' : '') + (HERO_TUNNEL ? ' tn' : '')}>
          {HERO_PILLS ? (
            <h1 className={'vf-h pl-h' + In('h1')}>
              <span className="pl-row"><span className="l"><i>We cut</i></span><Pill k="a" film={FILMS[(wi + 3) % N]} /></span>
              <span className="pl-row"><Pill k="b" film={FILMS[wi]} /><span className="w"><em key={word}>{word}</em></span></span>
              <span className="pl-row"><span className="l l2"><i>that sell.</i></span><Pill k="c" film={FILMS[(wi + 5) % N]} /></span>
            </h1>
          ) : (
          <h1 className={'vf-h' + In('h1')}>
            <span className="l"><i>Ad films that look</i></span>
            <br />
            <span className="l l2"><i>like <em>cinema.</em></i></span>
          </h1>)}
          <p className={'vf-sub' + In('cta')}>Product ad films, brand films and social reels for consumer brands across India. Made in Delhi NCR.</p>
          <div className={'vf-cta' + In('cta')}>
            <a className="vf-wa" href={wa(WA_MSG.hero)} target="_blank" rel="noreferrer" onClick={waLead('hero')}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d={WA_ICON} /></svg>
              <span>Tell us about your product</span>
            </a>
            <a className="vf-btn" href="#films" onClick={slideToFilms}><span className="vb-t"><b>See our</b><em>films</em></span><i aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M6 13l6 6 6-6" /></svg></i></a>{/* 2026-12-30 (user: "check arrow sat raha hai"): a drawn arrow instead of the ↓ glyph, so it sits dead centre in the disc */}
          </div>
        </div>

        <span className="sk-flare" aria-hidden="true"></span>
        {HERO_PILLS && (
          <div className={'pl-stage' + In('ring')}>
          {/* the film itself, big, on the right (user: "this side showing blank"); the next two wait behind it like a deck */}
          <div className="pl-frame-wrap">
            <span className="pl-deck pl-d2" aria-hidden="true"><img src={FILMS[(wi + 2) % N].poster} alt={`${FILMS[(wi + 2) % N].title}, film by Last Frame Studio`} /></span>
            <span className="pl-deck pl-d1" aria-hidden="true"><img src={FILMS[(wi + 1) % N].poster} alt={`${FILMS[(wi + 1) % N].title}, film by Last Frame Studio`} /></span>
            <button type="button" className="pl-frame" onClick={() => { const f = FILMS[wi]; setPlay({ title: f.title, sub: f.word, src: f.clip, poster: f.poster }) }}
                    onMouseEnter={() => setPillHold(true)} onMouseLeave={() => setPillHold(false)} aria-label={`Play ${FILMS[wi].title}`}>
              <span className="pl-frame-in" key={wi}>
                <img src={FILMS[wi].poster} alt={`${FILMS[wi].title}, film by Last Frame Studio`} />
                <video src={FILMS[wi].clip} poster={FILMS[wi].poster} muted loop playsInline autoPlay preload="auto" />
              </span>
              <span className="pl-play" aria-hidden="true">▶</span>
            </button>
          </div>
          <div className={'pl-meta' + In('ring')}>
            <p className="pl-now"><b key={'n' + wi}>{two(wi + 1)}</b><span key={'t' + wi}>{FILMS[wi].title}</span></p>
            <span className="pl-bar"><i key={'p' + wi} style={{ animationDuration: PILL_MS + 'ms', animationPlayState: pillHold ? 'paused' : 'running' }}></i></span>
            <ol className="pl-count" aria-label="Films">
              {FILMS.map((f, i) => <li key={i}><button type="button" className={i === wi ? 'on' : ''} onClick={() => setWi(i)} aria-label={`Show ${f.title}`} aria-current={i === wi}>{two(i + 1)}</button></li>)}
            </ol>
          </div>
          </div>
        )}
        {/* the film ring: the eight films orbit in the light; drag to spin, the front one plays, click one to watch it */}
        {!HERO_PILLS && !HERO_TUNNEL && !HERO_GL && <div ref={el('ring')} className={'sk-ring' + In('ring')}>
          <div ref={el('orbit')} className="sk-orbit">
            {FILMS.map((f, i) => (
              <a key={i} href="#work" className="sk-card" data-i={i} style={{ '--a': (i * 360 / N) + 'deg', '--i': i, '--pc': PASTEL_CSS[i % PASTEL_CSS.length] }} aria-label={`Play ${f.title}`} draggable="false">
                <span className="face">
                  <img src={f.poster} alt={`${f.title}, film by Last Frame Studio`} loading="lazy" decoding="async" draggable="false" />
                  <video data-src={f.clip} muted loop playsInline preload="none"></video>
                  <b>{two(i + 1)}</b>
                </span>
                <span className="back"><b>{two(i + 1)}</b><span>{f.title}</span></span>
              </a>
            ))}
            <span className="sk-spark" aria-hidden="true">{[0, 1, 2, 3, 4, 5].map((k) => <i key={k} data-k={k} style={{ '--k': k }}></i>)}</span>
          </div>
          {/* the glossy floor: the ring mirrored below its lowest edge, each reflection fading with its distance (--mf) */}
          <div ref={el('mirror')} className="sk-orbit sk-mirror" aria-hidden="true">
            {FILMS.map((f, i) => (
              <span key={i} className="sk-card sk-mcard" style={{ '--a': (i * 360 / N) + 'deg', '--i': i }}>
                <span className="face"><img src={f.poster} alt={`${f.title}, film by Last Frame Studio`} loading="lazy" decoding="async" draggable="false" /></span>
              </span>
            ))}
            <span className="sk-spark sk-spark-m" aria-hidden="true">{[0, 1, 2, 3, 4, 5].map((k) => <i key={k} data-k={k} style={{ '--k': k }}></i>)}</span>
          </div>
          <span className="sk-ring-shadow" aria-hidden="true"></span>
          <p className="sk-ring-cap"><b key={'n' + wi}>{two(wi + 1)}</b><span key={'t' + wi}>{FILMS[wi].title}</span></p>
          <ol className="sk-count" aria-label="Films">
            {FILMS.map((f, i) => <li key={i} className={i === wi ? 'on' : ''}><button type="button" onClick={() => st.current.goTo?.(i)} aria-label={`Show ${f.title}`} aria-current={i === wi}>{two(i + 1)}</button></li>)}
          </ol>
        </div>}

        <span ref={el('focus')} className="vf-focus" aria-hidden="true"><i></i><i></i><i></i><i></i><em>AF</em></span>
        <div className="hx-grain" aria-hidden="true"></div>
      </section>
      <Lightbox item={play} onClose={() => setPlay(null)} />
    </>
  )
}
