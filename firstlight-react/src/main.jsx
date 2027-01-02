import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import Legal from './components/Legal.jsx'
import AdStudio from './components/AdStudio.jsx'
import './styles.css'
import './analytics.js' // Google Analytics, when VITE_GA_ID is set

document.documentElement.classList.add('js')
// a prerendered page (scripts/prerender.mjs) ships the content in an off-screen #seo-prerender block for crawlers; drop it now
// that the real app is taking over, so only #root renders
document.getElementById('seo-prerender')?.remove()
// terms.html, privacy.html, ads.html and movies.html set data-page on <body>; every other page is the landing page
const PAGES = { terms: <Legal page="terms" />, privacy: <Legal page="privacy" />, ads: <AdStudio page="ads" />, movies: <AdStudio page="movies" /> }
const { page } = document.body.dataset
createRoot(document.getElementById('root')).render(PAGES[page] ?? <App />)
