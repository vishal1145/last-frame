import { useEffect } from 'react'

// touch / no-hover devices can't hover to play, so clips there play while in view
export const isTouch = typeof matchMedia !== 'undefined' && matchMedia('(hover:none)').matches

export function usePlayWhenVisible(ref, enabled) {
  useEffect(() => {
    const v = ref.current
    if (!enabled || !v) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause() }, { threshold: 0.5 })
    io.observe(v)
    return () => io.disconnect()
  }, [ref, enabled])
}

// How this browser plays a stream: 'js' = hls.js feeds the pieces to the <video> (Chrome, Firefox, Edge, desktop Safari),
// 'native' = the browser plays the playlist itself (iPhone), null = neither.
export const STREAM = typeof document === 'undefined' ? null
  : 'MediaSource' in window || 'ManagedMediaSource' in window ? 'js'
  : document.createElement('video').canPlayType('application/vnd.apple.mpegurl') ? 'native' : null

// Plays a stream (the address of its playlist) in the <video> through hls.js, for the 'js' browsers; nothing without a
// url. `onFail` (keep it stable: useCallback) is called when the stream cannot be played here.
export function useHls(ref, url, onFail) {
  useEffect(() => {
    const v = ref.current
    if (!url || !v) return
    let hls = null, dead = false
    import('hls.js').then(({ default: Hls }) => { // fetched only when a film is first streamed
      if (dead) return
      if (!Hls.isSupported()) return onFail()
      hls = new Hls({ capLevelToPlayerSize: true }) // never fetch a bigger picture than the player can show
      hls.on(Hls.Events.ERROR, (_, e) => { if (e.fatal) { hls.destroy(); hls = null; onFail() } })
      hls.on(Hls.Events.MANIFEST_PARSED, () => v.play().catch(() => {}))
      hls.loadSource(url)
      hls.attachMedia(v)
    }).catch(onFail)
    return () => { dead = true; if (hls) hls.destroy() }
  }, [ref, url, onFail])
}
