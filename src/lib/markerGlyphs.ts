/**
 * Engraved map glyphs: one 24×24 vector silhouette per atlas category.
 *
 * Each glyph is drawn on a 24-unit grid with whole and half-unit strokes so it
 * stays crisp at 20–26 px. Colours come from CSS custom properties, so the same
 * artwork serves the Night Watch and Vellum themes, the map pins, the reading
 * emblems and the layer panel:
 *   --kl-wreck-fill       medallion ground
 *   --kl-pin-brass        frame and brass details
 *   --kl-maritime-ink     engraved line-work
 *   --kl-glyph-accent     the category's own accent (falls back to brass)
 */

export type GlyphKind =
  | 'wreck'
  | 'battle'
  | 'strait'
  | 'observatory'
  | 'island'
  | 'cable'
  | 'museum'
  | 'mystery'
  | 'myth'
  | 'wonder'
  | 'sacred'
  | 'river'
  | 'deep'
  | 'quarantine'

const INK = 'var(--kl-maritime-ink)'
const BRASS = 'var(--kl-pin-brass)'
const ACCENT = 'var(--kl-glyph-accent, var(--kl-pin-brass))'
const FILL = 'var(--kl-wreck-fill)'

const RING = `<circle cx="12" cy="12" r="10.9" fill="${FILL}" stroke="${BRASS}" stroke-width="1.1"/>`
const WAVES = (y: number, o = 0.6) =>
  `<path d="M4.6 ${y}c1.2-.7 2.4-.7 3.6 0s2.4.7 3.6 0 2.4-.7 3.6 0 2.4.7 3.6 0" fill="none" stroke="${INK}" stroke-width="1" stroke-linecap="round" opacity="${o}"/>`

const BODY: Record<GlyphKind, string> = {
  /* A broken hull settling at an angle, its mast leaning, inside a dashed depth ring. */
  wreck: `
  <circle cx="12" cy="12" r="10.9" fill="${FILL}" stroke="${ACCENT}" stroke-width="1.1" stroke-dasharray="2.3 1.5"/>
  <circle cx="12" cy="12" r="8.5" fill="none" stroke="${ACCENT}" stroke-width=".5" opacity=".45"/>
  <g transform="rotate(-14 12 14.6)" fill="${INK}" fill-opacity=".22" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round">
    <path d="M4.8 13.4h6.3l-.9 1.3.9 1.1-.8 1.8H7z"/>
    <path d="M12.9 13.4h6.3l-2 3.6h-3.4l.7-1.6-1-1z"/>
  </g>
  <g fill="none" stroke="${INK}" stroke-width="1.2" stroke-linecap="round">
    <path d="M9.6 13 8 5.3M8.3 6.9l3.6 1.5M8.8 9.4l2.6 1"/>
  </g>
  <circle cx="16.6" cy="7.2" r=".7" fill="${ACCENT}"/>
  <circle cx="18.2" cy="9.6" r=".5" fill="${ACCENT}" opacity=".7"/>
  ${WAVES(19.3)}`,

  /* Crossed cannon on a brass lozenge, a round shot between the muzzles. */
  battle: `
  <path d="M12 1.1 22.9 12 12 22.9 1.1 12z" fill="${FILL}" stroke="${BRASS}" stroke-width="1.1" stroke-linejoin="round"/>
  <g fill="${INK}">
    <g transform="rotate(42 12 12)">
      <path d="M5.4 10.7 18.4 11.2v1.6L5.4 13.3z"/><circle cx="4.5" cy="12" r=".95"/>
      <path d="M18.3 10.6h.9v2.8h-.9zM8.8 10.5h.8v3h-.8z"/>
    </g>
    <g transform="rotate(-42 12 12)">
      <path d="M5.4 10.7 18.4 11.2v1.6L5.4 13.3z"/><circle cx="4.5" cy="12" r=".95"/>
      <path d="M18.3 10.6h.9v2.8h-.9zM8.8 10.5h.8v3h-.8z"/>
    </g>
  </g>
  <circle cx="12" cy="5.4" r="1.3" fill="${ACCENT}"/>
  <path d="M8.6 19.2h6.8" stroke="${BRASS}" stroke-width="1" stroke-linecap="round" opacity=".7"/>`,

  /* Two headlands framing a channel, a compass needle steering through it. */
  strait: `
  <rect x="1.2" y="1.2" width="21.6" height="21.6" rx="6" fill="${FILL}" stroke="${BRASS}" stroke-width="1.1"/>
  <g fill="${INK}" fill-opacity=".3" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round">
    <path d="M2.4 5.2c3.4.2 5.9 2.6 6.2 6.8.1 3.8-2.4 6.6-6.2 6.9z"/>
    <path d="M21.6 5.2c-3.4.2-5.9 2.6-6.2 6.8-.1 3.8 2.4 6.6 6.2 6.9z"/>
  </g>
  <path d="M12 4.4 13.6 12h-3.2z" fill="${ACCENT}"/>
  <path d="M12 19.6 10.4 12h3.2z" fill="${INK}" opacity=".85"/>
  <circle cx="12" cy="12" r=".9" fill="${FILL}" stroke="${BRASS}" stroke-width=".7"/>`,

  /* An armillary sphere: meridian, equator and the tilted ecliptic band on a stand. */
  observatory: `
  ${RING}
  <g fill="none" stroke="${INK}" stroke-width="1.05">
    <circle cx="12" cy="10.4" r="6.1"/>
    <ellipse cx="12" cy="10.4" rx="6.1" ry="1.9"/>
    <ellipse cx="12" cy="10.4" rx="2" ry="6.1"/>
    <path d="M8.6 4.6 15.4 16.2" stroke-linecap="round"/>
    <path d="M12 16.5v2.4M8.8 19.6h6.4" stroke-linecap="round"/>
  </g>
  <ellipse cx="12" cy="10.4" rx="6.1" ry="1.9" transform="rotate(-27 12 10.4)" fill="none" stroke="${ACCENT}" stroke-width="1.3"/>
  <circle cx="12" cy="10.4" r="1.2" fill="${ACCENT}"/>`,

  /* A peaked island rising from the waves inside a hexagon, the sun above. */
  island: `
  <path d="M12 1.2 21.4 6.6v10.8L12 22.8 2.6 17.4V6.6z" fill="${FILL}" stroke="${BRASS}" stroke-width="1.1" stroke-linejoin="round"/>
  <path d="M5.8 15.4 10.4 8l2.1 3.1 1.7-2.1 4 6.4z" fill="${INK}" fill-opacity=".3" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
  <circle cx="16.8" cy="6.6" r="1.25" fill="${ACCENT}"/>
  ${WAVES(17.8, 0.75)}`,

  /* A cable drum with its coils and paid-out end, a spark of telegraphy above. */
  cable: `
  ${RING}
  <g fill="none" stroke="${INK}" stroke-linecap="round">
    <path d="M6.4 9.4h10.2M6.4 18.4h10.2" stroke-width="1.6"/>
    <path d="M7.6 11.2h7.8M7.6 13h7.8M7.6 14.8h7.8M7.6 16.6h7.8" stroke-width=".9" opacity=".8"/>
    <path d="M15.4 16.6c2.4 0 3.2 1.4 4.4 2.8" stroke-width="1.1"/>
  </g>
  <path d="M12.9 2.9 10.6 6.5h2.6l-1.8 3" fill="none" stroke="${ACCENT}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`,

  /* A full-rigged three-master under plain sail, pennant at the main truck. */
  museum: `
  <path d="M12 1.2 22.6 6.4v12.2a2.2 2.2 0 0 1-2.2 2.2H3.6a2.2 2.2 0 0 1-2.2-2.2V6.4z" fill="${FILL}" stroke="${BRASS}" stroke-width="1.1" stroke-linejoin="round"/>
  <g stroke="${INK}" stroke-width=".8" stroke-linecap="round">
    <path d="M7.6 15.4V5.6M12 15.4V3.9M16.6 15.4V6.8M19.4 15.2l2.1-2.6"/>
  </g>
  <g fill="${INK}" opacity=".9">
    <path d="M5.7 6.4h3.8l-.3 3H6zM5.4 9.9h4.4l-.4 4.3H5.8z"/>
    <path d="M9.9 5h4.2l-.3 3.6h-3.6zM9.6 9.1h4.8l-.4 5.1H10z"/>
    <path d="M15 7.6h3.2l-.3 2.6h-2.6zM14.8 10.7h3.6l-.3 3.5h-3z"/>
  </g>
  <path d="M3.8 15.4h16.8l-2.3 3.4H6.2z" fill="${ACCENT}"/>
  <path d="M12 3.9l2.6.8-2.6.8" fill="${ACCENT}"/>`,

  /* A spectral hull adrift in the mist, its compass needle swung off north. */
  mystery: `
  <circle cx="12" cy="12" r="10.9" fill="${FILL}" stroke="${BRASS}" stroke-width="1.1" stroke-dasharray="2.6 1.8"/>
  <g fill="none" stroke="${INK}" stroke-linecap="round" stroke-linejoin="round">
    <path d="M5.4 14.4h11.4l-2 3H7.4z" stroke-width="1.2"/>
    <path d="M9.4 14.4V6.2M13.4 14.4V7.6" stroke-width=".9"/>
    <path d="M7.6 7.4h3.6l-.4 2.4M7.4 10.6h3.9M11.8 8.8h3.2M11.6 11.6h3.6" stroke-width=".9" stroke-dasharray="1.4 .9" opacity=".7"/>
    <path d="M4.8 19.6h3M10.4 19.6h3.4M16 19.6h3" stroke-width="1" opacity=".5"/>
  </g>
  <g transform="rotate(38 18 7)">
    <path d="M18 3.8 19 7h-2z" fill="${ACCENT}"/>
    <path d="M18 10.2 17 7h2z" fill="${INK}" opacity=".7"/>
  </g>`,

  /* A trident rising through an unrolled scroll, on a double-ringed medallion. */
  myth: `
  <circle cx="12" cy="12" r="10.9" fill="${FILL}" stroke="${ACCENT}" stroke-width="1.2"/>
  <circle cx="12" cy="12" r="9" fill="none" stroke="${ACCENT}" stroke-width=".5" stroke-dasharray="1 1.4" opacity=".75"/>
  <g fill="none" stroke="${ACCENT}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 4.4v15"/>
    <path d="M8.4 5.8v2.6a3.6 3.6 0 0 0 7.2 0V5.8"/>
    <path d="M7.7 6.6l.7-1 .7 1M11.3 5.2l.7-1 .7 1M14.9 6.6l.7-1 .7 1"/>
  </g>
  <path d="M5.6 13h12.8v3.4H5.6z" fill="${FILL}" stroke="${INK}" stroke-width="1"/>
  <path d="M5.6 13a1.7 1.7 0 0 0 0 3.4M18.4 13a1.7 1.7 0 0 1 0 3.4" fill="none" stroke="${INK}" stroke-width="1"/>
  <path d="M7.6 14.7h2.8M13.6 14.7h2.8" stroke="${INK}" stroke-width=".8" stroke-linecap="round" opacity=".6"/>`,
  /* A classical arch framing a stepped pyramid, on a brass medallion. */
  wonder: `
  <circle cx="12" cy="12" r="10.9" fill="${FILL}" stroke="${ACCENT}" stroke-width="1.2"/>
  <path d="M5.6 18.6V10.4a6.4 6.4 0 0 1 12.8 0v8.2" fill="none" stroke="${ACCENT}" stroke-width="1.3" stroke-linejoin="round"/>
  <path d="M4.6 18.6h14.8" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>
  <path d="M12 8.6 16.4 18.6H7.6z" fill="${ACCENT}" fill-opacity=".28" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>
  <path d="M9.4 14.4h5.2M10.6 11.6h2.8" stroke="${INK}" stroke-width=".7" opacity=".7"/>`,
  /* Two tablets of the Law under a dotted arc, on a brass medallion. */
  sacred: `
  <circle cx="12" cy="12" r="10.9" fill="${FILL}" stroke="${ACCENT}" stroke-width="1.2"/>
  <circle cx="12" cy="12" r="9" fill="none" stroke="${ACCENT}" stroke-width=".5" stroke-dasharray=".6 1.4" opacity=".8"/>
  <path d="M6.6 18.2V9.6a2.7 2.7 0 0 1 5.4 0v8.6zM12 18.2V9.6a2.7 2.7 0 0 1 5.4 0v8.6z" fill="${ACCENT}" fill-opacity=".22" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>
  <path d="M8 11.4h2.6M8 13.4h2.6M8 15.4h2.6M13.4 11.4h2.6M13.4 13.4h2.6M13.4 15.4h2.6" stroke="${INK}" stroke-width=".7" opacity=".7"/>`,
  /* A river winding between two banks to a delta fan, a port bollard at its mouth. */
  river: `
  ${RING}
  <path d="M8.2 3.6c-1.6 2.4 2.2 3.6.8 6.2s-3.4 3.2-1.6 5.8c1.2 1.7 3.4 2.2 4.6 4.6" fill="none" stroke="${ACCENT}" stroke-width="2" stroke-linecap="round"/>
  <path d="M12 20.2l-3.2 1.2M12 20.2l3.2 1.1M12 20.2l.1 1.9" stroke="${ACCENT}" stroke-width="1" stroke-linecap="round"/>
  <path d="M15.4 5.2c1.4 1.6 1.2 3.4.4 5.2M17.6 8.4c.8 1.6.6 3.2-.2 4.6" fill="none" stroke="${INK}" stroke-width=".9" stroke-linecap="round" opacity=".7"/>
  <circle cx="16.4" cy="16" r="1.4" fill="${INK}" fill-opacity=".35" stroke="${INK}" stroke-width=".9"/>`,

  /* A sounding lead on its line, dropping through banded depth zones into a trench. */
  deep: `
  <circle cx="12" cy="12" r="10.9" fill="${FILL}" stroke="${BRASS}" stroke-width="1.1"/>
  <path d="M2.6 8.6h18.8M2.2 12.4h19.6M2.8 16.2h18.4" stroke="${INK}" stroke-width=".6" stroke-dasharray="1.4 1.2" opacity=".55"/>
  <path d="M5.2 18.6 9 14.2l1.6 2 1.4-4.4 1.6 4.6 1.8-2.4 3.6 4.6" fill="${INK}" fill-opacity=".3" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>
  <path d="M12 2.4v8" stroke="${BRASS}" stroke-width=".9"/>
  <path d="M10.7 7.4h2.6l-.4 4.2h-1.8z" fill="${ACCENT}" stroke="${ACCENT}" stroke-width=".6" stroke-linejoin="round"/>`,

  /* The yellow quarantine flag (code letter Q) flying from a staff above the waves. */
  quarantine: `
  ${RING}
  <path d="M7.4 4.8v13.6" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>
  <path d="M7.9 5.4h9.6v7H7.9z" fill="${ACCENT}" stroke="${INK}" stroke-width=".9" stroke-linejoin="round"/>
  <circle cx="7.4" cy="4.4" r=".9" fill="${BRASS}"/>
  ${WAVES(19, 0.75)}`,
}

export const GLYPH_LABEL: Record<GlyphKind, string> = {
  wreck: 'Shipwreck',
  battle: 'Naval battle',
  strait: 'Strait, canal or cape',
  observatory: 'Observatory',
  island: 'Island',
  cable: 'Telegraph cable or wireless station',
  museum: 'Maritime museum or tall ship',
  mystery: 'Sea mystery',
  myth: 'Myth or sea legend',
  wonder: 'World wonder or monument',
  sacred: 'Speculated biblical site',
  river: 'Great river delta or port',
  deep: 'Deep-ocean landmark or vent',
  quarantine: 'Quarantine station or migration gateway',
}

/** World-view beacon colour per category (the zoomed-out dot). */
export const BEACON_COLOR: Record<GlyphKind | 'lighthouse' | 'pirate' | 'pirateWreck' | 'stream', string> = {
  lighthouse: '#FFD98A',
  wreck: '#9FB7C9',
  pirateWreck: '#C2413B',
  pirate: '#D9B062',
  battle: '#E07A5F',
  strait: '#6CC4C9',
  island: '#8FCB7A',
  observatory: '#B8A6F0',
  cable: '#D9B062',
  museum: '#F0A868',
  mystery: '#C9D6E3',
  myth: '#E2BE78',
  wonder: '#C8A252',
  sacred: '#D8B77A',
  river: '#2EC4C9',
  deep: '#5B8DEF',
  quarantine: '#F2C94C',
  stream: '#E5484D',
}

/** The glyph as an SVG string with the given class (pin, emblem or panel). */
export function glyphSvg(kind: GlyphKind, className = 'kl-maritime-svg'): string {
  return `<svg class="${className} kl-glyph kl-glyph-${kind}" viewBox="0 0 24 24" aria-hidden="true">${BODY[kind]}</svg>`
}

/** Admiralty light colours, as drawn in the lantern and its sector rays. */
const LIGHT_HEX: Record<string, string> = {
  White: '#FFF3D0',
  Red: '#FF6B5E',
  Green: '#5EDC8A',
  Yellow: '#FFB547',
  Blue: '#7FB2FF',
}
export const DEFAULT_LIGHT = '#FFE7A3'

/** The colour(s) of a light from its colour words ("White & Red"): the first lights the lens. */
export function lightHexes(colourWords: string | undefined): string[] {
  if (!colourWords) return [DEFAULT_LIGHT]
  const out = colourWords
    .split('&')
    .map((w) => LIGHT_HEX[w.trim()])
    .filter(Boolean)
  return out.length ? out : [DEFAULT_LIGHT]
}

/**
 * The lighthouse pin (34×44, hangs from its foot): a tapered banded tower, a
 * gallery, a Fresnel lantern under a brass cupola, and sector rays in the
 * light's own colour (--kl-light; a second colour lights the right-hand sector).
 */
export const LIGHTHOUSE_PIN = `
<svg class="kl-pin-svg kl-glyph kl-glyph-lighthouse" viewBox="0 0 34 44" aria-hidden="true">
  <g class="kl-light-rays">
    <path d="M17 10.6 1.5 5.6v10z" fill="var(--kl-light, ${DEFAULT_LIGHT})" opacity=".34"/>
    <path d="M17 10.6 32.5 5.6v10z" fill="var(--kl-light-2, var(--kl-light, ${DEFAULT_LIGHT}))" opacity=".34"/>
    <path d="M17 10.6 1.5 10.6M17 10.6h15.5" stroke="var(--kl-light, ${DEFAULT_LIGHT})" stroke-width=".7" opacity=".55"/>
  </g>
  <circle cx="17" cy="2.2" r="1.1" fill="${BRASS}"/>
  <path d="M12.4 7.2a4.6 3.9 0 0 1 9.2 0z" fill="${BRASS}"/>
  <rect x="13" y="7.2" width="8" height="6.8" rx=".6" fill="var(--kl-pin-glass)" stroke="${BRASS}" stroke-width="1"/>
  <ellipse cx="17" cy="10.6" rx="2.5" ry="2.9" fill="var(--kl-light, ${DEFAULT_LIGHT})"/>
  <path d="M14.8 9.4h4.4M14.6 10.6h4.8M14.8 11.8h4.4" stroke="var(--kl-pin-glass)" stroke-width=".55" opacity=".6"/>
  <path d="M11.2 14h11.6l-.8 1.7h-10z" fill="${BRASS}"/>
  <path d="M11.6 14v-1.6M22.4 14v-1.6" stroke="${BRASS}" stroke-width=".8"/>
  <path d="M13 15.7h8l1.8 20.5H11.2z" fill="var(--kl-pin-glass)" stroke="${BRASS}" stroke-width="1.2" stroke-linejoin="round"/>
  <path d="M12.6 20.5h8.8l.35 3.6h-9.5zM12 27.5h10l.35 3.6H11.65z" fill="${BRASS}" opacity=".6"/>
  <path d="M16 36.2v-2.8a1 1 0 0 1 2 0v2.8" fill="none" stroke="${BRASS}" stroke-width=".9"/>
  <path d="M9.4 36.2h15.2l-1 2.2H10.4z" fill="${BRASS}"/>
  <path d="M17 43.4 14.6 38.4h4.8z" fill="var(--kl-pin-stem)"/>
</svg>`

/**
 * A ship seen from above, bow up (north), for heading-rotated markers. Drawn to
 * a 24-unit grid; rotate it by the vessel's course or the voyage leg's azimuth.
 */
export const HEADING_SHIP = `
<svg class="kl-heading-svg" viewBox="0 0 24 24" aria-hidden="true">
  <path d="M12 2.2c2.6 2.4 3.9 5.6 3.9 9.4v7.6L14.6 21H9.4l-1.3-1.8v-7.6c0-3.8 1.3-7 3.9-9.4z" fill="var(--kl-voyage, var(--kl-accent))" stroke="#0b131e" stroke-width="1.1" stroke-linejoin="round"/>
  <path d="M12 6.2v11.6M9.8 11.4h4.4M10 15.2h4" stroke="#0b131e" stroke-width=".9" stroke-linecap="round" opacity=".7"/>
</svg>`
