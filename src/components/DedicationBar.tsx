import { useEffect, useRef } from 'react'

/** Fired on window whenever the bar's height changes, so the mobile sheet can re-measure. */
export const DEDICATION_EVENT = 'kl-dedication-resize'

/** A small engraved golden Jolly Roger: a skull over crossed cutlasses. */
function JollyRoger() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" className="kl-dedication-flag" aria-hidden="true" focusable="false">
      <g fill="none" stroke="#C8A252" strokeLinecap="round" strokeLinejoin="round">
        {/* Crossed cutlasses */}
        <path d="M4 21.5 19.2 8.6" strokeWidth="1.4" />
        <path d="M20 21.5 4.8 8.6" strokeWidth="1.4" />
        <path d="M2.6 19.6l3.2 3.2M21.4 19.6l-3.2 3.2" strokeWidth="1.5" />
        <path d="M19.2 8.6c1-.9 1.6-2 1.8-3.3M4.8 8.6c-1-.9-1.6-2-1.8-3.3" strokeWidth="1" />
      </g>
      {/* Skull */}
      <path
        d="M12 2.2c-3.6 0-6 2.4-6 5.6 0 1.9.9 3.3 2.2 4.1v1.9c0 .5.4.9.9.9h5.8c.5 0 .9-.4.9-.9v-1.9c1.3-.8 2.2-2.2 2.2-4.1 0-3.2-2.4-5.6-6-5.6Z"
        fill="#0B131E"
        stroke="#C8A252"
        strokeWidth="1.2"
      />
      <ellipse cx="9.7" cy="8.3" rx="1.45" ry="1.6" fill="#C8A252" />
      <ellipse cx="14.3" cy="8.3" rx="1.45" ry="1.6" fill="#C8A252" />
      <path d="M12 10.4 11.2 11.9h1.6Z" fill="#C8A252" />
      {/* Engraved teeth and brow hatching */}
      <path d="M10.2 13.4v1.3M12 13.4v1.3M13.8 13.4v1.3" stroke="#C8A252" strokeWidth="0.7" strokeLinecap="round" />
      <path d="M8.6 4.6c.9-.6 2-.9 3.4-.9M15.4 4.6c-.5-.3-1-.5-1.6-.7" stroke="#C8A252" strokeWidth="0.6" strokeLinecap="round" fill="none" opacity="0.7" />
    </svg>
  )
}

/**
 * A personal dedication, framed along the bottom edge of the globe. It sits
 * under the reading drawer and modals, covers the home-indicator strip, and
 * publishes its height as --kl-ded-h so the sheet, compass rose, plaque and
 * map attribution can sit just above it.
 */
export function DedicationBar() {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const root = document.documentElement.style
    let last = -1
    const publish = () => {
      const h = Math.round(el.getBoundingClientRect().height * 100) / 100
      if (h === last) return
      last = h
      root.setProperty('--kl-ded-h', `${h}px`)
      window.dispatchEvent(new Event(DEDICATION_EVENT))
    }
    // iOS 26 home-screen web apps can end the page short of the screen's bottom edge,
    // leaving a blank strip that already covers the home indicator.
    const strip = () => {
      const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true
      const portrait = window.innerHeight >= window.innerWidth
      const full = portrait ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height)
      const gap = full - window.innerHeight
      const on = standalone && gap >= 8 && gap <= 120
      el.toggleAttribute('data-strip', on)
      if (on) root.setProperty('--kl-ded-pad-b', '8px')
      else root.removeProperty('--kl-ded-pad-b')
      publish()
    }
    strip()
    const ro = new ResizeObserver(publish)
    ro.observe(el)
    window.addEventListener('resize', strip)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', strip)
      root.removeProperty('--kl-ded-pad-b')
      root.removeProperty('--kl-ded-h')
      window.dispatchEvent(new Event(DEDICATION_EVENT))
    }
  }, [])

  return (
    <footer ref={ref} className="kl-dedication" data-dedication aria-label="Dedication">
      <JollyRoger />
      <p className="kl-dedication-text">
        <span className="kl-dedication-line">Built for my dad, C. K. M.</span>
        <span className="kl-dedication-sep"> - </span>
        <span className="kl-dedication-line">Would that I could give you real sails and the wind to fill them</span>
      </p>
      <JollyRoger />
    </footer>
  )
}
