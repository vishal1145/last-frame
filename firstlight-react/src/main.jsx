import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import Legal from './components/Legal.jsx'
import AdStudio from './components/AdStudio.jsx'
import './styles.css'
import './analytics.js' // Google Analytics, when VITE_GA_ID is set

document.documentElement.classList.add('js')
// terms.html, privacy.html and ad-studio.html set data-page on <body>; every other page is the landing page
const PAGES = { terms: <Legal page="terms" />, privacy: <Legal page="privacy" />, 'ad-studio': <AdStudio /> }
const { page } = document.body.dataset
createRoot(document.getElementById('root')).render(PAGES[page] ?? <App />)
