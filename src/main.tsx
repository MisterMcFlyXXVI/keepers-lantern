import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'maplibre-gl/dist/maplibre-gl.css'
import './index.css'
import App from './App.tsx'
import { prefetchStories } from './lib/stories'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// The reading texts load once the globe is up (see lib/stories).
prefetchStories()

// Offline support: the shell, the code and Saved Treasures (production builds only).
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      /* Offline mode is a bonus; the atlas works without it. */
    })
  })
}

// While developing, flag any livestream entry without a working direct link.
if (import.meta.env.DEV) {
  void import('./data/places/livestreams').then(({ auditLivestreams }) => {
    const problems = auditLivestreams()
    if (problems.length) console.warn('Livestream list problems:', problems)
  })
}
