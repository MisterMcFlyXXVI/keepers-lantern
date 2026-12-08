import { ENGRAVED_STYLE, type VectorStyle } from '../../lib/antique'

/**
 * The Vintage Globe Gallery.
 *
 * Built in, offline: the Antiquarian Engraved Globe and six period styles, all
 * drawn on the device over the bundled Natural Earth land, coasts, borders,
 * graticule and rhumb lines, so they work at once with no network.
 *
 * Live from Allmaps: world maps found at run time with Allmaps' geospatial query
 * (`https://annotations.allmaps.org/maps?intersects=0,0&limit=50`), keeping only
 * footprints at least 250° wide and 100° tall (see src/lib/vintageSkins.ts).
 *
 * The catalogue: 24 famous world maps from 1570 to 1895. Allmaps has no text
 * search, so each is matched by its cartographer and keywords against the world
 * maps Allmaps returns; a map with a curated Allmaps id loads directly. Until
 * one is on Allmaps, the nearest built-in period style stands in for it.
 */

export type SkinEra = '1500s' | '1600s' | '1700s' | '1800s'

/** Swatch colours for a gallery card. */
export interface SkinPalette {
  sea: string
  land: string
  ink: string
}

export interface VintageSkin {
  id: string
  /** Gallery order. */
  n: number
  title: string
  cartographer: string
  year: number
  era: SkinEra
  /** 'builtin': drawn on the device; 'allmaps': a catalogue map, from Allmaps when it is there. */
  source: 'builtin' | 'allmaps'
  /**
   * Catalogue maps: words matched against the titles of Allmaps' world maps
   * (every word of one keyword must appear), beside the cartographer's surname.
   */
  keywords: string[]
  /** The map's Allmaps id (16 hex digits), where it is known: it then loads directly. */
  mapId?: string
  /** The built-in style drawn for this card, or beneath and in place of its Allmaps map. */
  style: string
  palette: SkinPalette
}

export const eraOf = (y: number): SkinEra => (y < 1600 ? '1500s' : y < 1700 ? '1600s' : y < 1800 ? '1700s' : '1800s')

interface BuiltinRow {
  id: string
  title: string
  note: string
  year: number
  style: VectorStyle
}

/** The six offline period styles, with the engraved globe first. */
const BUILTINS: BuiltinRow[] = [
  { id: 'antiquarian-engraved', title: '17th-Century Antiquarian Engraved Globe', note: 'Sepia ink, stippled coasts, compass roses', year: 1650, style: ENGRAVED_STYLE },
  {
    id: 'portolan-1550',
    title: '1550s Portolan Vellum & Rhumb Lines',
    note: 'Sheepskin, iron-gall coasts, crimson & green rhumbs',
    year: 1550,
    style: {
      sea: '#EFE4CC',
      land: '#E3D0A8',
      landOpacity: 0.85,
      coast: '#2B2118',
      coastWidth: [1, 1.8],
      shore: 'stipple',
      shoreInk: '#2B2118',
      graticule: '#2B2118',
      graticuleOpacity: 0.12,
      prime: '#2B2118',
      rhumbs: { wind: '#2B2118', half: '#26533D', quarter: '#8B2626', opacity: 0.62 },
      rules: '#2B2118',
      rulesOpacity: 0.35,
      borders: null,
      rose: { ring: '#2B2118', star: '#8B2626' },
      names: true,
    },
  },
  {
    id: 'dutch-1630',
    title: '1630s Dutch Golden Age Copperplate',
    note: 'Buff sea, sage & ochre lands, double-ruled tropics',
    year: 1630,
    style: {
      sea: '#E5D7B8',
      land: ['#B9C29A', '#D9B872', '#CDBB8C'],
      landOpacity: 0.88,
      coast: '#3A2C1C',
      coastWidth: [0.9, 1.6],
      shore: 'stipple',
      shoreInk: '#5C4428',
      graticule: '#5C4428',
      graticuleOpacity: 0.38,
      prime: '#5C4428',
      rhumbs: { wind: '#3A2C1C', half: '#5E6B3E', quarter: '#8B4A2B', opacity: 0.3 },
      rules: '#3A2C1C',
      rulesOpacity: 0.9,
      borders: '#8A6A3E',
      rose: { ring: '#3A2C1C', star: '#C49A4A' },
      names: true,
    },
  },
  {
    id: 'coronelli-1680',
    title: '1680s Coronelli Celestial-Terrestrial Azure',
    note: 'Indigo sea, parchment lands, gold meridians',
    year: 1680,
    style: {
      sea: '#14263D',
      land: '#DFCFA8',
      landOpacity: 0.95,
      coast: '#3A2A16',
      coastWidth: [0.9, 1.6],
      shore: 'stipple',
      shoreInk: '#C8A252',
      graticule: '#C8A252',
      graticuleOpacity: 0.7,
      prime: '#C8A252',
      rhumbs: { wind: '#C8A252', half: '#C8A252', quarter: '#C8A252', opacity: 0.22 },
      rules: '#C8A252',
      rulesOpacity: 0.85,
      borders: null,
      rose: { ring: '#C8A252', star: '#C8A252' },
      names: false,
    },
  },
  {
    id: 'admiralty-1770',
    title: '1770s Enlightenment Admiralty Chart',
    note: 'Rag paper, hachured slate coasts, crimson prime meridian',
    year: 1770,
    style: {
      sea: '#F3EFE4',
      land: '#E7DEC8',
      landOpacity: 0.9,
      coast: '#1E2936',
      coastWidth: [0.8, 1.4],
      shore: 'hachure',
      shoreInk: '#1E2936',
      graticule: '#1E2936',
      graticuleOpacity: 0.32,
      prime: '#A3262A',
      rhumbs: null,
      rules: '#1E2936',
      rulesOpacity: 0.6,
      borders: null,
      rose: { ring: '#1E2936', star: '#A3262A' },
      names: true,
    },
  },
  {
    id: 'victorian-1850',
    title: '1850s Victorian Library Atlas',
    note: 'Ivory sea, rose, ochre & sage washes, 15° graticule',
    year: 1850,
    style: {
      sea: '#EAE1CE',
      land: ['#E3B9B0', '#E3C98F', '#BFCDA6'],
      landOpacity: 0.9,
      coast: '#3D3326',
      coastWidth: [0.8, 1.4],
      shore: 'stipple',
      shoreInk: '#6B7F8C',
      graticule: '#6B5A44',
      graticuleOpacity: 0.45,
      prime: '#6B5A44',
      rhumbs: null,
      rules: '#3D3326',
      rulesOpacity: 0.55,
      borders: '#9A6B5B',
      rose: null,
      names: true,
    },
  },
  {
    id: 'telegraph-1890',
    title: '1890s Submarine Telegraph & Bathymetric Plate',
    note: 'Slate-blue sea, sepia lands, brass graticule',
    year: 1890,
    style: {
      sea: '#182A3A',
      land: '#D8C7A6',
      landOpacity: 0.95,
      coast: '#5B4630',
      coastWidth: [0.9, 1.5],
      shore: 'stipple',
      shoreInk: '#8FA6B8',
      graticule: '#B89A5A',
      graticuleOpacity: 0.55,
      prime: '#B89A5A',
      rhumbs: null,
      rules: '#B89A5A',
      rulesOpacity: 0.7,
      borders: '#8C7350',
      rose: null,
      names: false,
    },
  },
]

/** Every built-in style by id. */
export const BUILTIN_STYLES: Record<string, VectorStyle> = Object.fromEntries(BUILTINS.map((b) => [b.id, b.style]))

const paletteOf = (st: VectorStyle): SkinPalette => ({ sea: st.sea, land: typeof st.land === 'string' ? st.land : st.land[1], ink: st.coast })

/** The built-in style nearest a year: drawn beneath an Allmaps map, and in place of a missing one. */
export function nearestStyle(year: number | undefined): string {
  if (!year) return 'antiquarian-engraved'
  let best = BUILTINS[0]
  for (const b of BUILTINS) if (Math.abs(b.year - year) < Math.abs(best.year - year)) best = b
  return best.id
}

export const builtinTitle = (id: string) => BUILTINS.find((b) => b.id === id)?.title ?? BUILTINS[0].title

type Row = [id: string, title: string, cartographer: string, year: number, keywords: string[], mapId?: string]

const ROWS: Row[] = [
  ['ortelius-1570', 'Typus Orbis Terrarum (Theatrum Orbis Terrarum)', 'Abraham Ortelius', 1570, ['Ortelius Typus Orbis Terrarum', 'Theatrum Orbis Terrarum', 'Ortelius world']],
  ['mercator-rumold-1587', 'Orbis Terrae Compendiosa Descriptio', 'Rumold Mercator', 1587, ['Rumold Mercator Orbis Terrae', 'Orbis Terrae Compendiosa Descriptio', 'Mercator 1587']],
  ['plancius-1594', 'Orbis Terrarum Typus de Integro', 'Petrus Plancius', 1594, ['Plancius Orbis Terrarum', 'Plancius 1594', 'Plancius world']],
  ['hondius-1606', 'Nova Totius Terrarum Orbis Geographica', 'Jodocus Hondius', 1606, ['Hondius Nova Totius Terrarum', 'Hondius world map', 'Hondius 1606']],
  ['speed-1626', 'A New and Accurat Map of the World', 'John Speed', 1626, ['Speed New and Accurat Map of the World', 'John Speed world', 'Speed 1626']],
  ['blaeu-1630', 'Nova Totius Terrarum Orbis Geographica ac Hydrographica Tabula', 'Willem Blaeu', 1630, ['Blaeu Nova Totius Terrarum 1630', 'Blaeu Nova Totius Terrarum', 'Blaeu world']],
  ['sanson-1651', 'Mappe-Monde Geo-Hydrographique', 'Nicolas Sanson', 1651, ['Sanson Mappe-Monde', 'Sanson world', 'Sanson 1651']],
  ['visscher-1658', 'Orbis Terrarum Nova et Accuratissima Tabula', 'Nicolaes Visscher', 1658, ['Visscher Orbis Terrarum', 'Visscher world', 'Visscher 1658']],
  ['blaeu-1665', 'Nova et Accuratissima Totius Terrarum Orbis Tabula', 'Joan Blaeu', 1665, ['Blaeu Nova et Accuratissima Totius Terrarum', 'Joan Blaeu world', 'Blaeu 1665']],
  ['de-wit-1670', 'Nova Totius Terrarum Orbis Tabula', 'Frederick de Wit', 1670, ['De Wit Nova Totius Terrarum', 'Frederick de Wit world', 'de Wit 1670']],
  ['coronelli-1688', 'Terrestrial Globe Gores', 'Vincenzo Coronelli', 1688, ['Coronelli globe', 'Coronelli terrestrial globe', 'Coronelli']],
  ['moll-1709', 'A New and Correct Map of the Whole World', 'Herman Moll', 1709, ['Moll New and Correct Map of the Whole World', 'Herman Moll world', 'Moll 1709']],
  ['homann-1716', 'Planiglobii Terrestris cum Utroq Hemisphaerio Caelesti', 'Johann Baptist Homann', 1716, ['Homann Planiglobii', 'Homann world', 'Homann 1716']],
  ['delisle-1720', 'Mappemonde a l’usage du Roy', 'Guillaume Delisle', 1720, ['Delisle Mappemonde', 'De l\'Isle mappemonde', 'Delisle 1720']],
  ['bellin-1755', 'Carte Réduite du Globe Terrestre', 'Jacques-Nicolas Bellin', 1755, ['Bellin Carte Reduite du Globe Terrestre', 'Bellin world', 'Bellin 1755']],
  ['dunn-1774', 'A General Map of the World', 'Samuel Dunn', 1774, ['Dunn General Map of the World', 'Samuel Dunn world', 'Dunn 1774']],
  ['cassini-1790', 'Terrestrial Globe Gores', 'Giovanni Maria Cassini', 1790, ['Cassini globe', 'Cassini terrestrial globe', 'Cassini 1790']],
  ['arrowsmith-1811', 'Map of the World on a Globular Projection', 'Aaron Arrowsmith', 1811, ['Arrowsmith Map of the World', 'Arrowsmith world', 'Arrowsmith 1811']],
  ['tanner-1823', 'Map of the World on Mercator’s Projection', 'Henry Schenck Tanner', 1823, ['Tanner Map of the World', 'Tanner world', 'Tanner 1823']],
  ['colton-1855', 'Colton’s Map of the World on Mercator’s Projection', 'Joseph Hutchins Colton', 1855, ['Colton Map of the World', 'Colton world', 'Colton 1855']],
  ['johnston-1861', 'The World on Mercator’s Projection', 'Alexander Keith Johnston', 1861, ['Johnston World Mercator Projection', 'Keith Johnston world', 'Johnston 1861']],
  ['stieler-1875', 'Weltkarte in Mercator’s Projection', 'Adolf Stieler', 1875, ['Stieler Weltkarte', 'Stieler world', 'Stieler 1875']],
  ['stanford-1885', 'Stanford’s Library Map of the World', 'Edward Stanford', 1885, ['Stanford Map of the World', 'Stanford world', 'Stanford 1885']],
  ['bartholomew-1895', 'Chart of the World on Mercator’s Projection', 'John George Bartholomew', 1895, ['Bartholomew Chart of the World', 'Bartholomew world', 'Bartholomew 1895']],
]

export const VINTAGE_SKINS: VintageSkin[] = [
  ...BUILTINS.map((b, i): VintageSkin => ({
    id: b.id,
    n: i + 1,
    title: b.title,
    cartographer: i === 0 ? 'Keeper’s Lantern · built in, offline' : b.note,
    year: b.year,
    era: eraOf(b.year),
    source: 'builtin',
    keywords: [],
    style: b.id,
    palette: paletteOf(b.style),
  })),
  ...ROWS.map(([id, title, cartographer, year, keywords, mapId], i): VintageSkin => {
    const style = nearestStyle(year)
    return {
      id,
      n: BUILTINS.length + i + 1,
      title,
      cartographer,
      year,
      era: eraOf(year),
      source: 'allmaps',
      keywords,
      ...(mapId ? { mapId } : {}),
      style,
      palette: paletteOf(BUILTIN_STYLES[style]),
    }
  }),
]

export const SKIN_ERAS: SkinEra[] = ['1500s', '1600s', '1700s', '1800s']
