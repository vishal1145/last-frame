// The video server (see ../server). Used only when VITE_API_URL is set at build time; without it the site plays the
// films that ship with it (public/video/work/), exactly as before.
import { useEffect, useState } from 'react'

export const API = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '')

// LLD step 1, "page load -> metadata": one GET for the catalog. Asked once per page, shared by everything that needs it.
let catalog = null
const loadCatalog = () => (catalog ||= fetch(`${API}/api/videos`, { signal: AbortSignal.timeout(5000) }) // a server that does not answer must not keep a clicked film waiting
  .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
  .then((d) => new Map(d.videos.map((v) => [v.slug, v])))
  .catch(() => new Map())) // server unreachable: no streaming, the films still play from their own files

// The films the server can stream, by slug. Empty until the answer arrives, and for good when there is no server.
export function useCatalog() {
  const [films, setFilms] = useState(null)
  useEffect(() => {
    if (!API) return
    let live = true
    loadCatalog().then((m) => { if (live) setFilms(m) })
    return () => { live = false }
  }, [])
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
