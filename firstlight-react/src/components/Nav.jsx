import React, { useEffect, useState } from 'react'
import { track } from '../analytics.js'
import LfLogo from './Logo.jsx'

// WhatsApp number, country code + digits only (e.g. 919876543210). Empty = opens WhatsApp without a number.
const WA_NUMBER = '919953813100' // 2026-12-31 (user): was …3101
// every WhatsApp button opens the chat with its own pre-typed message, so the studio can tell where on the site the visitor wrote from
export const wa = (text) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`
// 2026-12-29 (reviewer): a click on any WhatsApp button counts as a lead, in GA and Mixpanel both, like a sent brief;
// `from` = which button (nav, hero, films, contact, details), so the reports can say where people write from
export const waLead = (from) => () => track('generate_lead', { method: 'whatsapp', from })
export const WA_MSG = {
  nav: "Hi Last Frame Studio, I'd like to talk about an ad film.",
  hero: 'Hi Last Frame Studio, I want an ad film for my product.',
  films: 'Hi, I saw your films on the website and want something like this for my brand.',
  contact: 'Hi Last Frame Studio, here is my brief:',
}

// the "Cinematic Ads" pill opens the page with every ad film (/ads: ads.html, AdStudio.jsx); "Movies" the page with every other film
// (/movies, 2027-01-02: user, "one more page, movies, same as the ads page"). The pill of the page one is on shows pressed.
const AD_STUDIO_URL = '/ads', MOVIES_URL = '/movies'
const here = location.pathname.replace(/\.html$/, '')
const onAdStudio = here === AD_STUDIO_URL, onMovies = here === MOVIES_URL

export const WA_ICON = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z'

// 2026-12-30 (user: "dark and light mode remove icon"): the sun/moon button that switched the theme is gone from the nav, so the site
// simply stays dark (the <head> script that honours a stored lf-theme=light and the light-theme CSS are left in place — the button is in
// git before this commit if it is wanted back). The clapperboard that sat before "Ads" went the same day ("remove icon before ads").

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [past, setPast] = useState(false)
  useEffect(() => {
    // transparent over the hero film; solid paper once the hero has scrolled past
    // top: transparent · inside the hero: dark glass (so the title never shows through) · after the hero: paper
    const on = () => { const hero = document.getElementById('call'); setScrolled(window.scrollY > 8); setPast(!hero || window.scrollY > hero.offsetHeight - 72) }
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])
  return (
    <div className={'nav-wrap' + (scrolled ? ' scrolled' : '') + (past ? ' past' : '')}>
      <div className="gut rail">
        <nav>
          {/* 2026-12-30 (user): the LF STUDIO lockup (Logo.jsx) in place of the phoenix emblem; it takes the nav's own colour, the gold stays */}
          <a className="brand" href="/#call" aria-label="Last Frame Studio — home"><LfLogo /></a>
          <div className="nav-actions">
            {/* 2026-12-30 (user: "remove studio only give Ads"): the link reads "Ads"; the tracked cta name stays "ad studio" so the analytics series
                is unbroken. (It was moved to the nav's centre for a moment the same day; the user asked for it back here.) */}
            {/* 2027-01-02 (user: "movies give here", red box left of Cinematic Ads): the films page, before the ads */}
            <a className="nav-pill" href={MOVIES_URL} aria-current={onMovies ? 'page' : undefined} onClick={() => track('cta_click', { cta: 'movies' })}><span>Movies</span></a>
            <a className="nav-pill" href={AD_STUDIO_URL} aria-current={onAdStudio ? 'page' : undefined} onClick={() => track('cta_click', { cta: 'ad studio' })}><span>Cinematic Ads</span></a>
            <a className="wa-btn" href={wa(WA_MSG.nav)} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp" onClick={waLead('nav')}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d={WA_ICON}/></svg>
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </nav>
      </div>
    </div>
  )
}
