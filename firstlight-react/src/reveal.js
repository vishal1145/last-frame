import { useEffect } from 'react'

// Scroll reveal: an element with the class "rv" is invisible (styles.css) until it scrolls into view, then gets "in" and
// fades up. Elements added after the first paint (sections that mount later, hot reloads) are picked up too, or they
// would stay invisible. Called once per page: App.jsx (the landing page) and AdStudio.jsx.
export function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } })
    }, { threshold: 0.14 })
    const watch = (root) => root.querySelectorAll?.('.rv:not(.in)').forEach((el) => io.observe(el))
    watch(document)
    const mo = new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => {
      if (n.nodeType !== 1) return
      if (n.matches('.rv:not(.in)')) io.observe(n)
      watch(n)
    })))
    mo.observe(document.body, { childList: true, subtree: true })
    return () => { io.disconnect(); mo.disconnect() }
  }, [])
}
