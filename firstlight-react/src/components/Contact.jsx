import React, { useEffect, useRef, useState } from 'react'
import { track } from '../analytics.js'
import { EMAIL } from '../data.js'
import { wa, waLead, WA_MSG, WA_ICON } from './Nav.jsx'
import Footer from './Footer.jsx'
// ribbon.js (WebGL strip), formatStage.js (projector stage) and the viewfinder (in git-less backups) were replaced 2026-11-23 by
// the glass mosaic below (shapeGlass.js): the chosen shape is built of glass, and breaks and re-forms into the next one
import { createWallGlass } from '../wallGlass.js' // shapeGlass.js (the floating mosaic) was the step before: "poora whole background me ho"

// "Films in every shape. let's make it happen." — the old Shapes section and the contact block as one scene (2026-11-22).
// One strip of film flies through the whole section in 3D (ribbon.js, drawn on a canvas): it comes in far away at the
// top-left, sweeps down across the open half close to the viewer, turns back into the depth behind the brief and runs
// out at the top-right, twisting as it goes. Every frame on the strip is a different delivery shape — 2.39:1, 16:9,
// 1:1, 4:5, 9:16 — each playing a live film, the same films coming round in other shapes. The chosen shape's frames carry
// an amber edge; it walks the five shapes on its own until the visitor picks one (a frame on the strip or a chip), and
// the brief says where the film will run. The brief form itself is unchanged. Clips: free Mixkit stock (854×480) and
// 854px copies of three of ours (shapes/sneakers, unboxing, coffee, from work/).
export const SHAPES = [
  { k: 'cine', ar: 2.39, label: '2.39:1', dims: '4096 × 1716', use: 'Cinema · TVC' },
  { k: 'wide', ar: 16 / 9, label: '16:9', dims: '1920 × 1080', use: 'YouTube · Web' },
  { k: 'sq', ar: 1, label: '1:1', dims: '1080 × 1080', use: 'Feed' },
  { k: 'port', ar: 4 / 5, label: '4:5', dims: '1080 × 1350', use: 'Post' },
  { k: 'tall', ar: 9 / 16, label: '9:16', dims: '1080 × 1920', use: 'Reels · Shorts' },
]
const S = (n, w = 854, h = 480) => ({ src: `/video/shapes/${n}.mp4`, w, h })
const FILMS = { runway: S('runway'), sneakers: S('sneakers'), dance: S('dance', 480, 854), ink: S('ink'), mascara: S('mascara'), juice: S('juice'), unboxing: S('unboxing'), heels: S('heels'), honey: S('honey'), coffee: S('coffee') }
// the frames along the strip, in order: [shape, film]. Phones carry fewer films (fewer decoders), so films repeat in other shapes.
const REEL = {
  desk: [['wide', 'sneakers'], ['tall', 'dance'], ['sq', 'ink'], ['cine', 'mascara'], ['port', 'juice'], ['tall', 'unboxing'], ['wide', 'heels'], ['sq', 'honey'], ['cine', 'coffee']],
  stack: [['wide', 'sneakers'], ['tall', 'dance'], ['sq', 'ink'], ['cine', 'mascara'], ['port', 'juice'], ['tall', 'juice'], ['wide', 'ink'], ['sq', 'dance'], ['cine', 'sneakers'], ['port', 'mascara'], ['tall', 'ink'], ['wide', 'juice']],
}
// machines with few cores decode fewer films at once: the later films fold back onto the first ones (other shapes, same films)
const MAX_FILMS = typeof navigator !== 'undefined' && navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4 ? 6 : 9
const fold = (list) => { const u = [...new Set(list.map((f) => f[1]))]; return list.map(([k, f]) => [k, u.indexOf(f) < MAX_FILMS ? f : u[u.indexOf(f) % MAX_FILMS]]) }
// the projector stage: one film per shape, warm and bright clips only
const STAGE = [['cine', 'coffee'], ['wide', 'sneakers'], ['sq', 'honey'], ['port', 'mascara'], ['tall', 'runway']]
const WALK = 4600 // long enough to watch each shape break and re-form // ms the amber edge stays on a shape before moving to the next (until the visitor picks)
export const LOOKING = ['Product ad film', 'Brand film', 'Social reels', 'Explainer / demo', 'Launch film', 'Testimonial film'] // the "I'm looking for" chips; a page can pass its own list
const reduceMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

// Brief form. With the three EmailJS values set (see .env.example) the brief is sent straight from the page through EmailJS and
// lands in the studio inbox. Without them, or if EmailJS fails, submit opens the visitor's email app with the brief pre-filled.
const EJ = { service: import.meta.env.VITE_EMAILJS_SERVICE, template: import.meta.env.VITE_EMAILJS_TEMPLATE, key: import.meta.env.VITE_EMAILJS_KEY }
const EJ_ON = !!(EJ.service && EJ.template && EJ.key)
// 2026-12-08 "use validation": the form checks itself (the browser's own bubbles are off) and says what is wrong under the field.
// Phone is the only required field: 10 to 15 digits, with + spaces - ( ) allowed around them. Name, email and the message are
// optional but checked once something is typed. A field is checked when it is left and again on every keystroke after an error.
const RULES = {
  phone: (v) => { const d = v.replace(/\D/g, ''); return !v ? 'Enter your phone number.' : /[^\d+\-\s()]/.test(v) ? 'Use digits only.' : d.length < 10 ? 'Enter a full number — at least 10 digits.' : d.length > 15 ? 'That number is too long.' : '' },
  name: (v) => !v ? '' : v.length < 2 ? 'Enter your full name.' : /[^\p{L}\p{M}\s.'-]/u.test(v) ? 'Use letters only.' : '',
  email: (v) => !v ? '' : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Enter a valid email, like name@company.com.',
  message: (v) => v.length > 1000 ? 'Keep it under 1000 characters.' : '',
}
function BriefForm({ live, shape, looking }) {
  const [err, setErr] = useState({}) // field name -> message, only for fields that are wrong
  const check = (e) => { const { name, value } = e.target; if (RULES[name]) setErr((o) => ({ ...o, [name]: RULES[name](value.trim()) })) }
  const recheck = (e) => { if (err[e.target.name]) check(e) } // once a field has shown an error, clear it as soon as it is fixed
  const Err = ({ k }) => err[k] ? <span className="bf-err" id={`bf-${k}-err`} role="alert">{err[k]}</span> : null
  const bad = (k) => (err[k] ? { 'aria-invalid': true, 'aria-describedby': `bf-${k}-err` } : {})
  const [sent, setSent] = useState(false) // false | 'sending' | 'ok' | 'mail' (fell back to the email app)
  // the slate (2026-11-23, "contact form aise hi rahega, bas design unique and creative"): same fields, now a production
  // slate — a running REC timecode, chalk cells, and sprocket holes down both edges that light up as the brief fills in
  const tc = useRef(null)
  useEffect(() => {
    if (!live || reduceMotion()) return
    const t0 = performance.now() - (tc.current?._ms || 0)
    const id = setInterval(() => {
      const ms = performance.now() - t0, f = Math.floor(ms / 40) % 25, sec = Math.floor(ms / 1000)
      if (!tc.current) return
      tc.current._ms = ms
      tc.current.textContent = [Math.floor(sec / 3600), Math.floor(sec / 60) % 60, sec % 60, f].map((n) => String(n).padStart(2, '0')).join(':')
    }, 80)
    return () => clearInterval(id)
  }, [live])
  const onInput = (e) => {
    const flds = [...e.currentTarget.querySelectorAll('.fld')]
    let n = 0
    flds.forEach((f) => { const v = f.querySelector('input,select,textarea'); const full = v?.type === 'radio' ? !!f.querySelector('input:checked') : !!(v && v.value.trim()); f.dataset.full = full ? '1' : ''; n += full })
    e.currentTarget.style.setProperty('--fill', (n / flds.length).toFixed(3))
  }
  const onSubmit = (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const g = (k) => (f.get(k) || '').toString().trim()
    const found = Object.fromEntries(Object.keys(RULES).map((k) => [k, RULES[k](g(k))]))
    setErr(found)
    const first = Object.keys(found).find((k) => found[k])
    if (first) { e.currentTarget.elements[first]?.focus(); return } // nothing is sent until every field is right
    const subject = `Brief: ${g('looking') || 'Product ad film'} — ${g('name') || g('phone')}`
    const body = [
      `Phone: ${g('phone')}`, `Name: ${g('name')}`, `Email: ${g('email')}`,
      `Looking for: ${g('looking')}`, `Runs on: ${shape.use} (${shape.label})`, '', g('message'),
    ].join('\n')
    const mailto = () => { window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`; setSent('mail') }
    if (!EJ_ON) return mailto()
    if (sent === 'sending') return
    const form = e.currentTarget
    setSent('sending')
    // EmailJS REST call (no library needed). The template can use: {{subject}} {{phone}} {{name}} {{email}} {{looking_for}} {{runs_on}} {{message}} {{reply_to}}
    fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ service_id: EJ.service, template_id: EJ.template, user_id: EJ.key, template_params: {
        subject, phone: g('phone'), name: g('name') || '—', email: g('email') || '—', reply_to: g('email') || EMAIL,
        looking_for: g('looking') || '—', runs_on: `${shape.use} (${shape.label})`, message: g('message') || '—',
      } }),
    }).then((r) => {
      if (!r.ok) throw new Error(String(r.status))
      setSent('ok')
      // the site's conversion, with the WhatsApp clicks (Nav.jsx waLead) — mark generate_lead as a key event in GA to see it in
      // the reports. 2026-12-29 (reviewer): counted only once the brief has gone (EmailJS answered 200), in GA and Mixpanel
      // both; before, it was counted on submit, before sending. The mailto fallback is not counted: the visitor may not send it.
      track('generate_lead', { method: 'email', looking_for: g('looking') || 'Product ad film' })
      form.reset(); form.querySelectorAll('.fld').forEach((x) => { x.dataset.full = '' }); form.style.setProperty('--fill', '0') })
      .catch(() => mailto()) // never lose a brief: if EmailJS is down or over its quota, hand it to the visitor's email app
  }
  return (
    <form id="contact" noValidate className={'bform' + (live ? ' live' : '') + (sent ? ' sent' : '')} onSubmit={onSubmit} onInput={(e) => { onInput(e); recheck(e) }} onChange={onInput} onBlur={check} aria-label="Send a brief">
      <span className="clapstick" aria-hidden="true"></span>
      <span className="bf-stick" aria-hidden="true"></span>
      <span className="bf-perf bf-l" aria-hidden="true"></span><span className="bf-perf bf-r" aria-hidden="true"></span>
      {/* the "Send a brief" title was removed 2026-12-03 (the button says it); the REC clock in it was already hidden */}
      <p className="mk-runs">Runs on <b key={shape.k}>{shape.use} · {shape.label}</b></p>
      {/* 2026-12-03: the Company field was removed, the card widened, and "I'm looking for" became chips instead of a dropdown */}
      {/* 2026-12-04: only the phone number is required, and it leads; name + email share the second row */}
      <div className="fld"><label htmlFor="bf-phone">Phone *</label><input id="bf-phone" name="phone" type="tel" required autoComplete="tel" inputMode="tel" maxLength={20} {...bad('phone')} /><Err k="phone" /></div>
      <div className="row2">
        <div className="fld"><label htmlFor="bf-name">Name</label><input id="bf-name" name="name" autoComplete="name" maxLength={60} {...bad('name')} /><Err k="name" /></div>
        <div className="fld"><label htmlFor="bf-email">Email</label><input id="bf-email" name="email" type="email" autoComplete="email" maxLength={120} {...bad('email')} /><Err k="email" /></div>
      </div>
      <div className="fld" role="radiogroup" aria-labelledby="bf-looking-l">
        <span className="bf-lab" id="bf-looking-l">I'm looking for</span>
        <div className="bf-chips">
          {looking.map((o) => <label key={o} className="bf-chip"><input type="radio" name="looking" value={o} /><span>{o}</span></label>)}
        </div>
      </div>
      <div className="fld"><label htmlFor="bf-msg">The product, the audience, the deadline</label>
        <textarea id="bf-msg" name="message" placeholder="A few lines is plenty — we'll write the full brief with you." {...bad('message')} /><Err k="message" /></div>
      <button className="btn btn-amber sub" type="submit" disabled={sent === 'sending'}>{sent === 'sending' ? 'Sending…' : 'Send the brief'}</button>
      {sent === 'ok' && (
        <div className="ok-box" role="status">
          <p className="ok-msg">Thanks! We'll reply within a day.</p>
          <a className="wa-pill" href={wa(WA_MSG.contact)} target="_blank" rel="noopener noreferrer" onClick={waLead('contact')}><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d={WA_ICON} /></svg><span>Chat on WhatsApp</span></a>
        </div>
      )}
      {sent === 'mail' && <p className="ok-msg" role="status">Opening your email app — if nothing happens, write to {EMAIL}</p>}
    </form>
  )
}

// The light contact stage (2026-12-05, "background me kuchh creativity add kro"): the section seen through a camera — frame corners and
// thirds lines, a big aperture turning slowly behind the heading, a lens barrel of tick marks turning the other way behind the form,
// a REC light with a running timecode, and a soft pool of amber light that follows the pointer.
const pad2 = (n) => String(n).padStart(2, '0')
const FX_A = ['b02', 'e03', 's04', 'b06', 'e05', 's09', 'b13', 's01', 'e01', 'b08', 's11'], FX_B = ['s06', 'e06', 'b04', 's12', 'e02', 'b10', 's03', 'b01', 'e04', 's08', 'b12']
const still = (n) => ({ src: `/video/real/${n}.jpg`, alt: `${{ b: 'Barbarik', s: 'Snow Gate', e: 'The Broken Wheel' }[n[0]] || 'Film'}, short film by Last Frame Studio` })
// `frames`: the page's own pictures for the two strips, { src, alt } each (the /ads page passes stills from the ads; an
// empty list while they load); none = our short films' stills
function ContactFx({ frames }) {
  const ref = useRef(null), tc = useRef(null)
  useEffect(() => {
    const el = ref.current, host = el.parentElement
    const move = (e) => { const r = host.getBoundingClientRect(); el.style.setProperty('--px', `${e.clientX - r.left}px`); el.style.setProperty('--py', `${e.clientY - r.top}px`); el.classList.add('lit') }
    const leave = () => el.classList.remove('lit')
    host.addEventListener('pointermove', move); host.addEventListener('pointerleave', leave)
    let on = false, f = 0
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting }, { threshold: 0 }); io.observe(host)
    const id = setInterval(() => { if (!on || !tc.current) return; f += 3; const s = Math.floor(f / 24); tc.current.textContent = `${pad2(Math.floor(s / 3600) % 100)}:${pad2(Math.floor(s / 60) % 60)}:${pad2(s % 60)}:${pad2(f % 24)}` }, 125)
    return () => { host.removeEventListener('pointermove', move); host.removeEventListener('pointerleave', leave); io.disconnect(); clearInterval(id) }
  }, [])
  const odd = frames?.filter((_, i) => i % 2) // the ads' stills alternate between the two strips
  const lists = frames ? [frames.filter((_, i) => !(i % 2)), odd.length ? odd : frames] : [FX_A.map(still), FX_B.map(still)]
  return (
    <div className="mk-fx" ref={ref} aria-hidden="true">
      <span className="fx-pool"></span>
      {/* 2026-12-05 ("pta nhi chl rha hai kya creativity hai"): the quiet viewfinder marks were too faint to read as an idea. Now two
          strips of real film run across the top and bottom of the section, our own frames in them, moving in opposite directions. */}
      {[['top', lists[0]], ['bot', lists[1]]].map(([k, list]) => (
        <div className={`fx-strip fx-${k}`} key={k}>
          <div className="fx-run">
            {/* the run is two identical halves (the animation slides it half-way, then starts over), each of 20+ frames so it fills the widest strip */}
            {list.length > 0 && Array.from({ length: 2 * Math.ceil(20 / list.length) }, (_, r) => list.map((f, i) => <span className="fx-fr" key={`${r}-${i}`}><img src={f.src} alt={f.alt} loading="lazy" decoding="async" /></span>))}
          </div>
        </div>
      ))}
      <span className="fx-rec"><b></b>REC <em ref={tc}>00:00:00:00</em></span>
    </div>
  )
}

export default function Contact({ looking = LOOKING, frames }) {
  const root = useRef(null), glassHost = useRef(null), region = useRef(null), glass = useRef(null), ptr = useRef({ x: 0, y: 0, in: false })
  const [live, setLive] = useState(false) // on screen: the strip runs, clips play, the clapper claps
  const [idx, setIdx] = useState(0)
  const [auto, setAuto] = useState(true) // the amber edge walks the shapes until the visitor picks
  const idxRef = useRef(0); idxRef.current = idx
  const shape = SHAPES[idx]
  const pick = (i) => { setAuto(false); setIdx(i) }

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { threshold: 0.06 })
    io.observe(root.current)
    return () => io.disconnect()
  }, [])
  // the glass mosaic
  useEffect(() => {
    const films = Object.fromEntries(STAGE.map(([k, film]) => [k, FILMS[film]]))
    const gl = createWallGlass(glassHost.current, {
      shapes: SHAPES, films, reduce: reduceMotion(),
      getChosen: () => SHAPES[idxRef.current].k,
      getPointer: () => ptr.current,
      getRegion: () => { const h = glassHost.current.getBoundingClientRect(), r = region.current?.getBoundingClientRect(); return r && r.width ? { x: r.left - h.left, y: r.top - h.top, w: r.width, h: r.height } : null },
    })
    glass.current = gl
    return () => { gl.destroy(); glass.current = null }
  }, [])
  useEffect(() => { glass.current?.[live ? 'start' : 'stop']() }, [live])
  useEffect(() => {
    if (!auto || !live || reduceMotion()) return
    const id = setInterval(() => setIdx((i) => (i + 1) % SHAPES.length), WALK)
    return () => clearInterval(id)
  }, [auto, live])

  return (
    <section id="wrap-sec" ref={root}>
      <div className="mk" onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); ptr.current = { x: e.clientX - r.left, y: e.clientY - r.top, in: true } }} onPointerLeave={() => { ptr.current = { ...ptr.current, in: false } }}>
        <span className="mk-bg" aria-hidden="true"></span>
        <div className="sg" ref={glassHost} aria-hidden="true"></div>
        <ContactFx frames={frames} />
        <div className="gut rail rb-ui">
          <div className="rb-left">
            {/* rewritten 2026-11-26 ("thoda behtar tareeke se likho"): a label, the ask, one line on what happens next, and the direct lines */}
            <div className="mk-head rv" id="formats">
              <h2 className="sec-h">Got a product? <span className="ser">let's make it a film.</span></h2>
              <p className="mk-sub">Tell us what you're launching and where it will run. We'll come back with an <strong>idea, a timeline and a quote</strong>.</p>
              <ul className="mk-reach">
                <li><span><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" d="M3.5 5.5h17v13h-17z"/><path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" d="m3.5 6 8.5 7 8.5-7"/></svg>Email</span><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
                <li><span><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>WhatsApp</span><a href={wa(WA_MSG.contact)} target="_blank" rel="noopener noreferrer" onClick={waLead('details')}>Chat with us</a></li>
              </ul>
            </div>
            {/* the film window (sg-region) was removed 2026-11-26 ("remove this, keep word only"); put it back to show a film again */}
            {/* the format chips were removed 2026-11-23 ("not looking good"): the shapes walk on their own */}
          </div>
          <div className="rb-right rv">
            <BriefForm live={live} shape={shape} looking={looking} />
          </div>
        </div>
      </div>

      <Footer />
    </section>
  )
}
