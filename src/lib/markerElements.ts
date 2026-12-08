import { lightAnimation, lightParts } from './lightCharacter'
import { BEACON_COLOR, HEADING_SHIP, LIGHTHOUSE_PIN, glyphSvg, lightHexes } from './markerGlyphs'

/** DOM factories for the custom globe pins. All are keyboard-reachable buttons. */

const LANTERN_PIN = LIGHTHOUSE_PIN
const WRECK_SVG = glyphSvg('wreck', 'kl-wreck-svg')

/** Brass compass rose crossed by a cutlass — the Pirate Era emblem. */
export const PIRATE_SVG = `
<svg class="kl-pirate-svg" viewBox="0 0 36 36" aria-hidden="true">
  <circle cx="18" cy="18" r="16" fill="var(--kl-pirate-fill)" stroke="var(--kl-pirate-brass)" stroke-width="1.4"/>
  <circle cx="18" cy="18" r="12.6" fill="none" stroke="var(--kl-pirate-brass)" stroke-width=".7" stroke-dasharray="1.2 2.1" opacity=".8"/>
  <path d="M18 4.5 20.2 15.8 18 18l-2.2-2.2z M18 31.5l-2.2-11.3L18 18l2.2 2.2z M4.5 18l11.3-2.2L18 18l-2.2 2.2z M31.5 18l-11.3 2.2L18 18l2.2-2.2z" fill="var(--kl-pirate-brass)" opacity=".9"/>
  <g stroke="var(--kl-pirate-steel)" stroke-width="1.7" stroke-linecap="round" fill="none">
    <path d="M9 27.5c4.8-3.2 10-8.5 16.8-18.2"/>
  </g>
  <path d="M7.4 26.2l3.4 3.4M8.4 29.8l-1.9 1.9" stroke="var(--kl-pirate-brass)" stroke-width="2" stroke-linecap="round"/>
  <path d="M10.3 25.3c-.3 1.8.6 3.4 2.3 3.9" fill="none" stroke="var(--kl-pirate-brass)" stroke-width="1.2" stroke-linecap="round"/>
</svg>`

function baseButton(className: string, label: string, onActivate: () => void) {
  const el = document.createElement('button')
  el.type = 'button'
  el.className = `kl-pin ${className}`
  // Out of the Tab order: the atlas layers give a tab stop to the selected pin only.
  el.tabIndex = -1
  el.setAttribute('aria-label', label)
  el.title = label
  const activate = (e: Event) => {
    e.stopPropagation()
    onActivate()
  }
  el.addEventListener('click', activate)
  // Keep the map from starting a drag when a pin is pressed.
  el.addEventListener('mousedown', (e) => e.stopPropagation())
  el.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true })
  return el
}

export function lighthousePin(name: string, character: string | undefined, onActivate: () => void, historical = false) {
  if (historical) character = undefined
  const el = baseButton('kl-pin-light', `${name} lighthouse${character ? `, ${character}` : historical ? ', historical light' : ''}`, onActivate)
  if (historical) el.classList.add('is-historical')
  const beam = document.createElement('span')
  beam.className = 'kl-beam'
  // Where the characteristic is not given, the beam glows steadily rather than flash a guessed pattern.
  if (character) beam.style.animation = lightAnimation(character)
  // The lens and its sector rays take the light's charted colour(s).
  const [first, second] = lightHexes(character ? lightParts(character).colour : undefined)
  el.style.setProperty('--kl-light', first)
  if (second) el.style.setProperty('--kl-light-2', second)
  el.dataset.lightColour = first
  el.appendChild(beam)
  el.insertAdjacentHTML('beforeend', LANTERN_PIN)
  return el
}

export function wreckPin(name: string, isPirate: boolean, onActivate: () => void) {
  const el = baseButton('kl-pin-wreck', `Shipwreck: ${name}`, onActivate)
  el.innerHTML = WRECK_SVG + (isPirate ? `<span class="kl-pirate-face">${PIRATE_SVG}</span>` : '')
  if (isPirate) el.classList.add('is-pirate-wreck')
  return el
}

export function pirateSitePin(name: string, onActivate: () => void) {
  const el = baseButton('kl-pin-pirate', `Pirate history: ${name}`, onActivate)
  el.innerHTML = PIRATE_SVG
  return el
}

/**
 * A numbered voyage stop with a small ship turned to the leg's true azimuth
 * (the bearing on to the next point, or in from the last at the final stop).
 * The ship counter-rotates with the map bearing (--kl-map-bearing on the container).
 */
export function waypointPin(n: number, label: string, color: string, onActivate: () => void, heading?: number) {
  const el = baseButton('kl-pin-waypoint', label, onActivate)
  el.style.setProperty('--kl-voyage', color)
  if (heading != null && Number.isFinite(heading)) {
    const ship = document.createElement('span')
    ship.className = 'kl-waypoint-heading'
    ship.style.setProperty('--kl-heading', `${Math.round(heading)}deg`)
    ship.dataset.heading = String(Math.round(heading))
    ship.innerHTML = HEADING_SHIP
    el.appendChild(ship)
  }
  const disc = document.createElement('span')
  disc.className = 'kl-waypoint-disc'
  disc.textContent = String(n)
  el.appendChild(disc)
  return el
}

const STREAM_SVG = `
<svg class="kl-stream-svg" viewBox="0 0 30 30" aria-hidden="true">
  <circle cx="15" cy="15" r="13.4" fill="var(--kl-stream-fill)" stroke="var(--kl-pin-brass)" stroke-width="1.5"/>
  <circle cx="15" cy="15" r="10.6" fill="none" stroke="var(--kl-pin-brass)" stroke-width=".6" opacity=".7"/>
  <g fill="none" stroke="var(--kl-stream-ink)" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">
    <rect x="7.6" y="11" width="10.6" height="8" rx="1.4"/>
    <path d="M18.2 13.6l4.2-2.3v7.4l-4.2-2.3z"/>
  </g>
  <circle cx="10.4" cy="13.6" r="1" fill="#E5484D"/>
</svg>`

export function streamPin(name: string, onActivate: () => void) {
  const el = baseButton('kl-pin-stream', `Livestream: ${name}`, onActivate)
  el.innerHTML = STREAM_SVG + '<span class="kl-stream-pulse"></span>'
  return el
}

const MARITIME_PIN = {
  island: ['Island', glyphSvg('island')],
  battle: ['Naval battle', glyphSvg('battle')],
  strait: ['Strait or canal', glyphSvg('strait')],
  observatory: ['Observatory', glyphSvg('observatory')],
  cable: ['Telegraph cable or wireless station', glyphSvg('cable')],
  museum: ['Maritime museum or tall ship', glyphSvg('museum')],
  mystery: ['Sea mystery', glyphSvg('mystery')],
  myth: ['Myth or sea legend', glyphSvg('myth')],
  'ancient-wonder': ['Ancient wonder', glyphSvg('wonder')],
  'modern-wonder': ['World wonder or landmark', glyphSvg('wonder')],
  'lost-legend': ['Legendary or disputed site', glyphSvg('wonder')],
  'biblical-speculated': ['Speculated biblical site', glyphSvg('sacred')],
  'sky-monument': ['Archaeoastronomy monument', glyphSvg('observatory')],
  'trade-route': ['Trade route waystation', glyphSvg('cable')],
  aviation: ['Historic flight airfield or waypoint', glyphSvg('observatory')],
  hurricane: ['Historic hurricane or tempest', glyphSvg('mystery')],
  'lost-city': ['Lost city or caravan oasis', glyphSvg('wonder')],
  'norse-site': ['Norse or Viking site', glyphSvg('wonder')],
  river: ['Great river delta or port', glyphSvg('river')],
  'deep-ocean': ['Deep-ocean landmark or vent', glyphSvg('deep')],
  quarantine: ['Quarantine station or migration gateway', glyphSvg('quarantine')],
} as const

/** The pin artwork, for the brass emblem at the head of a reading. */
export function emblemSvg(kind: 'lighthouse' | 'wreck' | 'pirate' | keyof typeof MARITIME_PIN): string {
  if (kind === 'lighthouse') return LANTERN_PIN
  if (kind === 'wreck') return WRECK_SVG
  if (kind === 'pirate') return PIRATE_SVG
  return MARITIME_PIN[kind][1]
}

export function maritimePin(name: string, category: keyof typeof MARITIME_PIN, onActivate: () => void) {
  const [what, svg] = MARITIME_PIN[category]
  const el = baseButton(`kl-pin-maritime kl-pin-${category}`, `${what}: ${name}`, onActivate)
  const dot = category === 'deep-ocean' ? 'deep' : category
  el.style.setProperty('--kl-dot', dot in BEACON_COLOR ? BEACON_COLOR[dot as keyof typeof BEACON_COLOR] : BEACON_COLOR.wonder)
  el.innerHTML = svg
  return el
}

/**
 * A text label beside a pin: the name, and a short subtitle shown at local zoom.
 * Hidden by default; AtlasLayers shows it where it has room (kl-label-on).
 */
export function attachLabel(el: HTMLElement, name: string, sub?: string) {
  const label = document.createElement('span')
  label.className = 'kl-pin-label'
  label.setAttribute('aria-hidden', 'true')
  label.textContent = name
  if (sub) {
    const s = document.createElement('span')
    s.className = 'kl-pin-sub'
    s.textContent = sub
    label.appendChild(s)
  }
  el.appendChild(label)
  return label
}
