// The video server (see ../server). Used only when VITE_API_URL is set at build time; without it the site plays the
// films that ship with it (public/video/work/), exactly as before.
import { useEffect, useState } from 'react'

export const API = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '')

// LLD step 1, "page load -> metadata": one GET for the catalog, or for one category of it (/ad-studio asks for the ads).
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
        meta: v.duration ? `2026 · ${v.duration}` : '2026',
        tc: v.duration || '',
        poster: v.poster,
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
// Asked once per film per page view; a film that could not be started is not asked for again.
const started = new Map()
export const startPlayback = (id) => {
  if (!started.has(id)) {
    started.set(id, fetch(`${API}/api/videos/${id}/playback`, { method: 'POST', signal: AbortSignal.timeout(6000) })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d) => d.playback)
      .catch(() => null))
  }
  return started.get(id)
}

// The stream of one server film for a player: its address once the server has answered "press play", null before that,
// when the film cannot be streamed, and for films that are not on the server (no id).
export function usePlayback(id) {
  const [url, setUrl] = useState(null)
  useEffect(() => {
    setUrl(null)
    if (!id) return
    let live = true
    startPlayback(id).then((pb) => { if (live) setUrl(pb?.manifestUrl || null) })
    return () => { live = false }
  }, [id])
  return url
}
