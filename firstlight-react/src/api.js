// The video server (see ../server). Used only when VITE_API_URL is set at build time; without it the site plays the
// films that ship with it (public/video/work/), exactly as before.
import { useEffect, useState } from 'react'

export const API = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '')

// LLD step 1, "page load -> metadata": one GET for the catalog, or for one category of it (/ads asks for the ads).
// Asked once per page and category, shared by everything that needs it. Films come back in the admin's order
// (sort_order): useWorkFilms reads the ordered list, useCatalog the by-slug map.
const catalogs = new Map()
const loadCatalog = (category = '') => {
  if (!catalogs.has(category)) {
    const url = `${API}/api/videos${category ? `?category=${encodeURIComponent(category)}` : ''}`
    catalogs.set(category, fetch(url, { signal: AbortSignal.timeout(5000) }) // a server that does not answer must not keep a clicked film waiting
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d) => d.videos)
      .catch(() => null)) // server unreachable: no streaming, the site shows its built-in films instead
  }
  return catalogs.get(category)
}

// The films the server can stream, by slug. Null until the answer arrives, and an empty map when there is no server.
export function useCatalog() {
  const [films, setFilms] = useState(null)
  useEffect(() => {
    if (!API) return
    let live = true
    loadCatalog().then((vs) => { if (live) setFilms(new Map((vs || []).map((v) => [v.slug, v]))) })
    return () => { live = false }
  }, [])
  return films
}

// default gradients shown behind a film's name while its loop loads; server films get one by position
const WORK_ART = [
  'radial-gradient(circle at 50% 45%,#C9A24B,#140F07 72%)',
  'radial-gradient(circle at 35% 50%,#F2B34A,#120C07 70%)',
  'radial-gradient(circle at 50% 40%,#E8552F,#120C07 72%)',
  'radial-gradient(circle at 50% 45%,#3E5A6B,#0B0E10 72%)',
  'radial-gradient(circle at 50% 45%,#2F6B4A,#0B140F 72%)',
  'radial-gradient(circle at 50% 45%,#8A2F3A,#160B0D 72%)',
]
// "Watch the full film" YouTube links by slug (the server does not store them). Add a slug here to show the button.
const WORK_YT = { barbarik: 'https://youtu.be/q43XZK6sJ-I', 'snow-gate': 'https://youtu.be/SZlIAk2wHc0', 'the-broken-wheel': 'https://youtu.be/iqlDpRafeCw' }

// The Work reel's films, straight from the video server in the admin's order; with `category`, only the films of that
// category (the admin's "Category"). Every published film shows, so a film is put on the site by publishing it in the
// admin and placed by its Order there — no code change. Returns null until the answer arrives (the page shows the
// built-in list meanwhile) and when the server is unreachable; [] when the server has no such films.
export function useWorkFilms(category = '') {
  const [films, setFilms] = useState(null)
  useEffect(() => {
    if (!API) return
    let live = true
    loadCatalog(category).then((vs) => {
      if (!live || !vs) return // unreachable: keep the built-in list
      setFilms(vs.map((v, i) => ({
        no: `PRJ ${String(i + 1).padStart(2, '0')}`,
        id: v.id, // on the video server: startPlayback(id) asks it for the film's stream
        slug: v.slug,
        title: v.title,
        kind: v.kind || 'Film',
        cat: v.category || '',
        concept: !!v.concept, // the "Concept film" chip, ticked in the admin (2026-12-30; before: a title list in data.js)
        blurb: v.description || '', // the one line under the card on /ads, written in the admin
        meta: v.duration ? `2026 · ${v.duration}` : '2026',
        tc: v.duration || '',
        poster: v.poster,
        width: v.width, height: v.height, // the film's shape, so the player can take exactly that shape
        clip: v.clip,
        full: null, // the full film comes from the server stream on click; no single-file fallback here
        durationSeconds: v.durationSeconds,
        art: WORK_ART[i % WORK_ART.length],
        yt: WORK_YT[v.slug],
      })))
    })
    return () => { live = false }
  }, [category])
  return films
}

// LLD step 2, "press play": asks the server where the film's stream is. Resolves to { manifestUrl, … } or null.
// Asked once per film per page view; a film that could not be started (slow line, server down) can be asked again.
const started = new Map()
export const startPlayback = (id) => {
  if (!started.has(id)) {
    started.set(id, fetch(`${API}/api/videos/${id}/playback`, { method: 'POST', signal: AbortSignal.timeout(15000) })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d) => d.playback)
      .catch(() => { started.delete(id); return null }))
  }
  return started.get(id)
}

// Warms the browser's cache with the start of a film's stream while its card is in view: the playlists, the first picture
// and the first piece at the smallest size (where the player begins, video.js). Opened later, the player then starts at
// once instead of waiting on the line. Once per film per page view; a failed warm-up is forgotten so a later look tries
// again, and the player itself never depends on it.
const warmed = new Set()
export const warmPlayback = (id) => {
  if (!id || warmed.has(id)) return
  warmed.add(id)
  const text = (u) => fetch(u).then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
  const lines = (m3u8) => m3u8.split('\n').map((l) => l.trim())
  startPlayback(id).then(async (pb) => {
    if (!pb?.manifestUrl) throw new Error('no stream')
    const master = lines(await text(pb.manifestUrl))
    const variants = master.flatMap((l, i) => { const m = /^#EXT-X-STREAM-INF:.*BANDWIDTH=(\d+)/.exec(l); return m ? [{ bw: +m[1], uri: master[i + 1] }] : [] })
    const smallest = new URL(variants.sort((a, b) => a.bw - b.bw)[0].uri, pb.manifestUrl)
    const list = lines(await text(smallest))
    const init = list.map((l) => /^#EXT-X-MAP:URI="([^"]+)"/.exec(l)?.[1]).find(Boolean)
    const first = list.find((l) => l && !l.startsWith('#'))
    await Promise.all([init, first].filter(Boolean).map((u) => fetch(new URL(u, smallest))))
  }).catch(() => warmed.delete(id))
}

// The stream of one server film for a player: its address once the server has answered "press play", null before that
// and for films that are not on the server (no id), false when the server could not be asked (the player offers a retry:
// a new `attempt` asks again).
export function usePlayback(id, attempt = 0) {
  const [url, setUrl] = useState(null)
  useEffect(() => {
    setUrl(null)
    if (!id) return
    let live = true
    startPlayback(id).then((pb) => { if (live) setUrl(pb?.manifestUrl || false) })
    return () => { live = false }
  }, [id, attempt])
  return url
}
