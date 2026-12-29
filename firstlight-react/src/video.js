import { useEffect } from 'react'

// touch / no-hover devices can't hover to play, so clips there play while in view (usePlayWhenVisible with `enabled`);
// `onSeen` runs each time the element comes into view, on every device
export const isTouch = typeof matchMedia !== 'undefined' && matchMedia('(hover:none)').matches

export function usePlayWhenVisible(ref, enabled, onSeen) {
  useEffect(() => {
    const v = ref.current
    if (!v || (!enabled && !onSeen)) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) onSeen?.()
      if (enabled) e.isIntersecting ? v.play().catch(() => {}) : v.pause()
    }, { threshold: 0.5 })
    io.observe(v)
    return () => io.disconnect()
  }, [ref, enabled, onSeen])
}

// How this browser plays a stream: 'js' = hls.js feeds the pieces to the <video> (Chrome, Firefox, Edge, desktop Safari),
// 'native' = the browser plays the playlist itself (iPhone), null = neither.
export const STREAM = typeof document === 'undefined' ? null
  : 'MediaSource' in window || 'ManagedMediaSource' in window ? 'js'
  : document.createElement('video').canPlayType('application/vnd.apple.mpegurl') ? 'native' : null

// How long a playlist or a piece of the film may take before it counts as failed, and how often to retry. Generous: the
// films come through the video server's own proxy for now (be/.env MEDIA_PROXY), which is slow, and a slow start is
// better than a "cannot play" message.
const LOAD = { maxTimeToFirstByteMs: 20000, maxLoadTimeMs: 90000, timeoutRetry: { maxNumRetry: 3, retryDelayMs: 0, maxRetryDelayMs: 0 }, errorRetry: { maxNumRetry: 5, retryDelayMs: 1000, maxRetryDelayMs: 8000 } }

// Plays a stream (the address of its playlist) in the <video> through hls.js, for the 'js' browsers; nothing without a
// url. `onFail` (keep it stable: useCallback) is called when the stream cannot be played here, with 'network' (too slow,
// offline, blocked) or 'media' (this browser cannot play it).
// Fetches the player's code ahead of the first film (hovering a card), so opening it does not wait for that too.
export const warmPlayer = () => { if (STREAM === 'js') import('hls.js') }

export function useHls(ref, url, onFail) {
  useEffect(() => {
    const v = ref.current
    if (!url || !v) return
    let hls = null, dead = false
    import('hls.js').then(({ default: Hls }) => { // fetched only when a film is first streamed
      if (dead) return
      if (!Hls.isSupported()) return onFail('media')
      hls = new Hls({
        capLevelToPlayerSize: true, // never fetch a bigger picture than the player can show
        startLevel: 0, // begin with the smallest picture, step up as the line is measured
        abrEwmaDefaultEstimate: 1000000, // assume a slow line until measured
        abrBandWidthUpFactor: 0.6, // step up only when the measured speed is well above what the bigger picture needs
        manifestLoadPolicy: { default: LOAD }, playlistLoadPolicy: { default: LOAD }, fragLoadPolicy: { default: LOAD },
      })
      hls.on(Hls.Events.ERROR, (_, e) => { if (e.fatal) { hls.destroy(); hls = null; onFail(e.type === Hls.ErrorTypes.NETWORK_ERROR ? 'network' : 'media') } })
      hls.on(Hls.Events.MANIFEST_PARSED, () => v.play().catch(() => {}))
      // The first piece may come from the browser's cache (warmPlayback fetched it ahead): instant, and useless as a measure
      // of the line. So the player holds the smallest size until a piece has truly come over the line, forgetting a cached
      // piece's speed once counted, and only then hands the choice to the picker, which by then has a real measurement.
      const fromCache = (stats) => stats.loaded > 20000 * Math.max(1, stats.loading.end - stats.loading.first) // over 20 MB/s
      hls.once(Hls.Events.LEVEL_LOADED, () => { hls.loadLevel = 0 })
      hls.on(Hls.Events.FRAG_BUFFERED, (_, { frag, stats }) => {
        if (frag.type !== 'main' || frag.sn === 'initSegment' || hls.autoLevelEnabled) return
        if (fromCache(stats)) hls.bandwidthEstimate = hls.config.abrEwmaDefaultEstimate
        else hls.loadLevel = -1
      })
      hls.loadSource(url)
      hls.attachMedia(v)
    }).catch(() => onFail('network')) // the hls.js chunk did not arrive (offline, blocked)
    return () => { dead = true; if (hls) hls.destroy() }
  }, [ref, url, onFail])
}
