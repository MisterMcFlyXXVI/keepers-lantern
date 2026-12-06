import { lightAnimation } from './lightCharacter'

/** DOM factories for the custom globe pins. All are keyboard-reachable buttons. */

const LANTERN_PIN = `
<svg class="kl-pin-svg" viewBox="0 0 34 44" aria-hidden="true">
  <path d="M17 43 L11 30 H23 Z" fill="var(--kl-pin-stem)" />
  <g fill="none" stroke="var(--kl-pin-brass)" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">
    <circle cx="17" cy="3.4" r="1.6" fill="var(--kl-pin-brass)"/>
    <path d="M11 9.5 17 5.2l6 4.3z" fill="var(--kl-pin-brass)"/>
    <path d="M9.5 9.8h15"/>
    <rect x="11" y="10.8" width="12" height="11.5" rx="1.2" fill="var(--kl-pin-glass)"/>
    <path d="M14.9 10.8v11.5M19.1 10.8v11.5" opacity=".55"/>
    <path d="M9.5 23.2h15l-1.6 4.6h-11.8z" fill="var(--kl-pin-brass)"/>
  </g>
</svg>`

const WRECK_SVG = `
<svg class="kl-wreck-svg" viewBox="0 0 28 28" aria-hidden="true">
  <circle cx="14" cy="14" r="12.5" fill="var(--kl-wreck-fill)" stroke="var(--kl-wreck-ring)" stroke-width="1.3"/>
  <g fill="none" stroke="var(--kl-wreck-ink)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M6.5 15.5h15l-2.2 4.2H8.7z"/>
    <path d="M11 15.5V8.2l5.6 4.6"/>
    <path d="M11 9.6l4.6 3.3" opacity=".6"/>
    <path d="M5.5 22.4c1.4-.9 2.8-.9 4.2 0s2.8.9 4.2 0 2.8-.9 4.2 0 2.8.9 4.2 0" opacity=".75"/>
  </g>
</svg>`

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

export function lighthousePin(name: string, character: string | undefined, onActivate: () => void) {
  const el = baseButton('kl-pin-light', `${name} lighthouse${character ? `, ${character}` : ''}`, onActivate)
  const beam = document.createElement('span')
  beam.className = 'kl-beam'
  // Where the characteristic is not given, the beam glows steadily rather than flash a guessed pattern.
  if (character) beam.style.animation = lightAnimation(character)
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

export function waypointPin(n: number, label: string, color: string, onActivate: () => void) {
  const el = baseButton('kl-pin-waypoint', label, onActivate)
  el.style.setProperty('--kl-voyage', color)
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

/** Naval battle: a brass lozenge with crossed cannons' smoke and two crossed swords. */
const BATTLE_SVG = `
<svg class="kl-maritime-svg" viewBox="0 0 32 32" aria-hidden="true">
  <path d="M16 1.8 30.2 16 16 30.2 1.8 16z" fill="var(--kl-wreck-fill)" stroke="var(--kl-pin-brass)" stroke-width="1.4" stroke-linejoin="round"/>
  <g fill="none" stroke="var(--kl-maritime-ink)" stroke-width="1.6" stroke-linecap="round">
    <path d="M10 22 21.5 10.5M22 22 10.5 10.5"/>
    <path d="M9 19.6l3.4 3.4M23 19.6l-3.4 3.4"/>
  </g>
  <circle cx="16" cy="16" r="1.3" fill="var(--kl-pin-brass)"/>
</svg>`

/** Strait or canal: two shores with a channel and a ship's arrow through it. */
const STRAIT_SVG = `
<svg class="kl-maritime-svg" viewBox="0 0 32 32" aria-hidden="true">
  <rect x="2" y="2" width="28" height="28" rx="8" fill="var(--kl-wreck-fill)" stroke="var(--kl-pin-brass)" stroke-width="1.4"/>
  <g fill="none" stroke="var(--kl-maritime-ink)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M6 9.5c3 0 5 1.8 7 4.5M26 9.5c-3 0-5 1.8-7 4.5" opacity=".7"/>
    <path d="M6 22.5c3 0 5-1.8 7-4.5M26 22.5c-3 0-5-1.8-7-4.5" opacity=".7"/>
    <path d="M8.5 16h14M19 12.8l3.5 3.2-3.5 3.2"/>
  </g>
</svg>`

/** Observatory: a domed building with its meridian slit open. */
const OBSERVATORY_SVG = `
<svg class="kl-maritime-svg" viewBox="0 0 32 32" aria-hidden="true">
  <circle cx="16" cy="16" r="14.2" fill="var(--kl-wreck-fill)" stroke="var(--kl-pin-brass)" stroke-width="1.4"/>
  <g fill="none" stroke="var(--kl-maritime-ink)" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">
    <path d="M8.5 17.5a7.5 7.5 0 0 1 15 0z"/>
    <path d="M16 10v7.5" stroke="var(--kl-pin-brass)" stroke-width="1.8"/>
    <path d="M9.5 17.5v5h13v-5M7.5 22.5h17"/>
  </g>
  <circle cx="23.5" cy="8.5" r="1" fill="var(--kl-pin-brass)"/>
</svg>`

/** Remote or historic island: a hexagon with a peak rising from the waves. */
const ISLAND_SVG = `
<svg class="kl-maritime-svg" viewBox="0 0 32 32" aria-hidden="true">
  <path d="M16 1.8 28.3 8.9v14.2L16 30.2 3.7 23.1V8.9z" fill="var(--kl-wreck-fill)" stroke="var(--kl-pin-brass)" stroke-width="1.4" stroke-linejoin="round"/>
  <g fill="none" stroke="var(--kl-maritime-ink)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M9 19.5 14.2 11l2.6 4 2-2.6 4.2 7.1"/>
    <path d="M7.5 23c1.4-1 2.8-1 4.2 0s2.8 1 4.2 0 2.8-1 4.2 0 2.8 1 4.2 0" opacity=".8"/>
  </g>
  <circle cx="21.5" cy="9.5" r="1.1" fill="var(--kl-pin-brass)"/>
</svg>`

/** Telegraph cable & wireless: a roundel with a cable coil and a spark. */
const CABLE_SVG = `
<svg class="kl-maritime-svg" viewBox="0 0 32 32" aria-hidden="true">
  <circle cx="16" cy="16" r="14.2" fill="var(--kl-wreck-fill)" stroke="var(--kl-pin-brass)" stroke-width="1.4"/>
  <g fill="none" stroke="var(--kl-maritime-ink)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M6.5 20c2.2-2.6 4.4-2.6 6.6 0s4.4 2.6 6.6 0 4.4-2.6 6.2-.4"/>
    <path d="M16.5 6.5 13 13h4l-3 5.5" stroke="var(--kl-pin-brass)" stroke-width="1.7"/>
  </g>
</svg>`

/** Maritime museum & tall ship: a portico over a three-masted hull. */
const MUSEUM_SVG = `
<svg class="kl-maritime-svg" viewBox="0 0 32 32" aria-hidden="true">
  <path d="M16 1.8 29.5 9.5v19.7h-27V9.5z" fill="var(--kl-wreck-fill)" stroke="var(--kl-pin-brass)" stroke-width="1.4" stroke-linejoin="round"/>
  <g fill="none" stroke="var(--kl-maritime-ink)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M10 8.5v12M16 7v13.5M22 8.5v12"/>
    <path d="M7.5 20.5h17l-2.2 4h-12.6z"/>
    <path d="M10 11.5h4M16 10.5h4.5M22 11.5h2.5" opacity=".8"/>
  </g>
</svg>`

/** Sea mystery & ghost ship: a pale hull fading into mist in a dashed ring. */
const MYSTERY_SVG = `
<svg class="kl-maritime-svg" viewBox="0 0 32 32" aria-hidden="true">
  <circle cx="16" cy="16" r="14.2" fill="var(--kl-wreck-fill)" stroke="var(--kl-pin-brass)" stroke-width="1.4" stroke-dasharray="3 2.2"/>
  <g fill="none" stroke="var(--kl-maritime-ink)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M9 19.5h14l-2.4 3.5h-9.2z"/>
    <path d="M16 8v11.5M16 9.5l5 6.5h-5M16 11l-4.5 5.5H16" opacity=".75"/>
    <path d="M6.5 25.5h4M14 25.5h4M21.5 25.5h4" opacity=".55"/>
  </g>
</svg>`

/** Myth & sea legend: an antique brass scroll with a trident across it. */
const MYTH_SVG = `
<svg class="kl-maritime-svg" viewBox="0 0 32 32" aria-hidden="true">
  <path d="M8 5.5h15.5a3.2 3.2 0 0 1 0 6.4H23v13a3.6 3.6 0 0 1-3.6 3.6H6.5a3.2 3.2 0 0 1 0-6.4H8z" fill="var(--kl-wreck-fill)" stroke="var(--kl-pin-brass)" stroke-width="1.4" stroke-linejoin="round"/>
  <path d="M23.5 11.9a3.2 3.2 0 0 1-3.2-3.2 3.2 3.2 0 0 1 3.2-3.2M6.5 22.1a3.2 3.2 0 0 1 3.2 3.2 3.2 3.2 0 0 1-3.2 3.2" fill="none" stroke="var(--kl-pin-brass)" stroke-width="1.2"/>
  <g fill="none" stroke="var(--kl-pin-brass)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M15.5 9v15.5"/>
    <path d="M11.5 10v3.4a4 4 0 0 0 8 0V10"/>
    <path d="M10.6 11.2l.9-1.2.9 1.2M14.6 10.2l.9-1.2.9 1.2M18.6 11.2l.9-1.2.9 1.2"/>
  </g>
  <path d="M10.5 18.5h2.5M18 18.5h2.5M10.5 21h2.5M18 21h2.5" stroke="var(--kl-maritime-ink)" stroke-width="1" stroke-linecap="round" opacity=".55"/>
</svg>`

const MARITIME_PIN = {
  island: ['Island', ISLAND_SVG],
  battle: ['Naval battle', BATTLE_SVG],
  strait: ['Strait or canal', STRAIT_SVG],
  observatory: ['Observatory', OBSERVATORY_SVG],
  cable: ['Telegraph cable or wireless station', CABLE_SVG],
  museum: ['Maritime museum or tall ship', MUSEUM_SVG],
  mystery: ['Sea mystery', MYSTERY_SVG],
  myth: ['Myth or sea legend', MYTH_SVG],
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
