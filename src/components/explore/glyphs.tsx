import { MarkerGlyph } from '../AtlasMarkers'
import { type CatalogIcon } from '../../data/catalogRegistry'
import type { GlyphKind } from '../../lib/markerGlyphs'
import { type ReactNode } from 'react'
import { PirateIcon } from '../icons'

const glyph = (d: ReactNode) => (
  <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
)
export const G = {
  light: glyph(<path d="M7 17h6M8 17l.8-9h2.4l.8 9M7.5 8h5l-1-3h-3zM3 6.5 6 7.2M17 6.5 14 7.2" />),
  wreck: glyph(<path d="M3.5 11h13l-1.6 3.2H5.1zM8 11V5.5l4 3.3M3 16.5c1.2-.8 2.4-.8 3.6 0s2.4.8 3.6 0 2.4-.8 3.6 0" />),
  battle: glyph(<path d="M5 15 14 6M15 15 6 6M4.2 12.8l3 3M15.8 12.8l-3 3" />),
  strait: glyph(<path d="M3 5c2.5 0 4 1.5 5.5 3.5M17 5c-2.5 0-4 1.5-5.5 3.5M3 15c2.5 0 4-1.5 5.5-3.5M17 15c-2.5 0-4-1.5-5.5-3.5M5.5 10h9M12.2 7.8 14.5 10l-2.3 2.2" />),
  island: glyph(<path d="M4 13.5 8.5 6l2.2 3.4 1.6-2 3.7 6.1M3 16.5c1.2-.8 2.4-.8 3.6 0s2.4.8 3.6 0 2.4-.8 3.6 0" />),
  observatory: glyph(<path d="M4.5 11.5a5.5 5.5 0 0 1 11 0zM10 6v5.5M5.5 11.5v4h9v-4M3.5 15.5h13" />),
  cable: glyph(<path d="M3 13c1.7-2 3.3-2 5 0s3.3 2 5 0 3-2 4-.5M10.5 3.5 8 8h3l-2 4" />),
  museum: glyph(<path d="M3.5 7.5 10 3.5l6.5 4M5 8v6M10 8v6M15 8v6M3 16.5h14" />),
  mystery: glyph(<path d="M4.5 13.5h11l-1.8 2.8H6.3zM10 5v8.5M10 6l4 5h-4M3 18h3M8.5 18h3M14 18h3" />),
  myth: glyph(<path d="M5.5 3.5h10a2 2 0 0 1 0 4H15v8a2.5 2.5 0 0 1-2.5 2.5h-8a2 2 0 0 1 0-4h1zM10 6v9M7.5 6.5v2a2.5 2.5 0 0 0 5 0v-2" />),
  current: glyph(<path d="M3 7c2-2 4-2 6 0s4 2 6 0M3 12c2-2 4-2 6 0s4 2 6 0M14 10.2l2 1.8-2 1.8" />),
  dividers: glyph(<path d="M10 3v2.5M10 5.5 5 17M10 5.5 15 17M7.2 12h5.6" />),
  voyage: glyph(<path d="M3 14c3-6 6 2 9-4s4-4 5-3" strokeDasharray="2 2" />),
  pirate: <PirateIcon />,
  landmark: glyph(<path d="M4 16V8l2-1.5L8 8v-3h4v3l2-1.5L16 8v8zM8.5 16v-3h3v3" />),
  stream: glyph(<path d="M3.5 7h9v6.5h-9zM12.5 9l4-2v6l-4-2z" />),
  heat: glyph(<path d="M10 3c1 3 4 4.5 4 8a4 4 0 0 1-8 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-4 0-7z" />),
  osm: glyph(<path d="M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM3 10h14M10 3c2 2 3 4.5 3 7s-1 5-3 7c-2-2-3-4.5-3-7s1-5 3-7z" />),
  radar: glyph(<path d="M10 17a7 7 0 1 1 7-7M10 13a3 3 0 1 1 3-3M10 10l5-5" />),
  cloud: glyph(<path d="M6 15.5h8.5a3 3 0 0 0 .3-6 4.5 4.5 0 0 0-8.7-1A3.5 3.5 0 0 0 6 15.5z" />),
  plane: glyph(<path d="M10 2.5v5l6.5 4v1.6L10 11v4l2 1.4V18l-2-.6-2 .6v-1.6L10 15v-4l-6.5 2.1v-1.6l6.5-4z" />),
  leaf: glyph(<path d="M4 16c0-7 5-11 12-12-1 7-5 12-12 12zM4 16l7-7" />),
  wind: glyph(<path d="M3 7.5h9a2.5 2.5 0 1 0-2.5-2.5M3 11h12.5a2.5 2.5 0 1 1-2.5 2.5M3 14.5h6" />),
  gauge: glyph(<path d="M3.5 13.5a6.5 6.5 0 1 1 13 0M10 13.5l3-4.5M6 13.5h0M14 13.5h0" />),
  rain: glyph(<path d="M6 11.5h8a2.6 2.6 0 0 0 .2-5.2 4 4 0 0 0-7.7-.8A3 3 0 0 0 6 11.5zM7 14l-1 2.5M10.5 14l-1 2.5M14 14l-1 2.5" />),
  thermo: glyph(<path d="M10 3.5a1.8 1.8 0 0 0-1.8 1.8v6.8a3.3 3.3 0 1 0 3.6 0V5.3A1.8 1.8 0 0 0 10 3.5zM10 8v6M13.5 6h2M13.5 9h2" />),
  sun: glyph(<path d="M10 6.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M4.7 15.3l1.4-1.4M13.9 6.1l1.4-1.4" />),
  meridian: glyph(<path d="M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM10 3v14M6.5 4c-1.5 3.5-1.5 8.5 0 12M13.5 4c1.5 3.5 1.5 8.5 0 12M10 10l2.5-2" />),
  buoy: glyph(<path d="M8 6h4l1.2 7H6.8zM10 6V3.5M8.6 3.5h2.8M7.5 9.5h5M3 16.5c1.2-.8 2.4-.8 3.6 0s2.4.8 3.6 0 2.4-.8 3.6 0" />),
  moon: glyph(<path d="M13.5 4.2a6 6 0 1 0 2.3 8.6 5 5 0 0 1-2.3-8.6z" />),
  stars: glyph(<path d="M5 6l1 1M5 7l1-1M14 4.5l.8.8M14 5.3l.8-.8M4 14l6-5 3 2 3.5-3M10 9v0M15 14.5l.8.8M15 15.3l.8-.8" />),
}

/* ------------------------------------------------------------ presets */

const GLYPH_ICONS: CatalogIcon[] = ['wreck', 'battle', 'strait', 'island', 'observatory', 'cable', 'museum', 'mystery', 'myth', 'wonder', 'sacred', 'river', 'deep', 'quarantine']

/** A registry icon as artwork: an engraved map glyph, or one of the drawer's line icons. */
export function iconFor(icon: CatalogIcon): ReactNode {
  if (icon === 'lighthouse') return <MarkerGlyph kind="lighthouse" />
  if (GLYPH_ICONS.includes(icon)) return <MarkerGlyph kind={icon as GlyphKind} />
  return G[icon as keyof typeof G]
}
