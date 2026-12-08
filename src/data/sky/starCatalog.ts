/**
 * The night-sky catalogue behind the Polar Star Dome and the globe's sky
 * overlays: constellation stick figures, four deep-sky showpieces, the Milky Way
 * band, the ecliptic and the celestial equator, and wayfinding lore and
 * distances for the brighter stars.
 *
 * Positions are J2000 right ascension (decimal hours) and declination (decimal
 * degrees), rounded for a chart. Stars that are also Almanac stars take their
 * places from NAV_STARS, so the two never disagree. Distances are rounded
 * modern (mostly Hipparcos/Gaia-era) values in light-years; for the distant
 * supergiants they are uncertain by tens of per cent and are marked "about".
 */
import { NAV_STARS, type NavStar } from './navStars'

export interface CatalogStar {
  name: string
  ra: number
  dec: number
  mag: number
  constellation: string
}

/** Figure stars that are not among the Almanac's 57 (plus Polaris). */
const EXTRA: CatalogStar[] = [
  // Orion
  { name: 'Saiph', ra: 5.796, dec: -9.67, mag: 2.1, constellation: 'Orion' },
  { name: 'Alnitak', ra: 5.679, dec: -1.943, mag: 1.8, constellation: 'Orion' },
  { name: 'Mintaka', ra: 5.533, dec: -0.299, mag: 2.2, constellation: 'Orion' },
  { name: 'Meissa', ra: 5.585, dec: 9.934, mag: 3.3, constellation: 'Orion' },
  // Ursa Major
  { name: 'Merak', ra: 11.031, dec: 56.382, mag: 2.4, constellation: 'Ursa Major' },
  { name: 'Phecda', ra: 11.897, dec: 53.695, mag: 2.4, constellation: 'Ursa Major' },
  { name: 'Megrez', ra: 12.257, dec: 57.033, mag: 3.3, constellation: 'Ursa Major' },
  { name: 'Mizar', ra: 13.399, dec: 54.925, mag: 2.2, constellation: 'Ursa Major' },
  // Crux
  { name: 'Mimosa', ra: 12.795, dec: -59.689, mag: 1.3, constellation: 'Crux' },
  { name: 'Imai', ra: 12.252, dec: -58.749, mag: 2.8, constellation: 'Crux' },
  { name: 'Ginan', ra: 12.356, dec: -60.401, mag: 3.6, constellation: 'Crux' },
  // Scorpius
  { name: 'Acrab', ra: 16.091, dec: -19.806, mag: 2.6, constellation: 'Scorpius' },
  { name: 'Dschubba', ra: 16.006, dec: -22.622, mag: 2.3, constellation: 'Scorpius' },
  { name: 'Fang', ra: 15.981, dec: -26.114, mag: 2.9, constellation: 'Scorpius' },
  { name: 'Alniyat', ra: 16.353, dec: -25.593, mag: 2.9, constellation: 'Scorpius' },
  { name: 'Paikauhale', ra: 16.598, dec: -28.216, mag: 2.8, constellation: 'Scorpius' },
  { name: 'Larawag', ra: 16.836, dec: -34.293, mag: 2.3, constellation: 'Scorpius' },
  { name: 'Xamidimura', ra: 16.864, dec: -38.047, mag: 3.0, constellation: 'Scorpius' },
  { name: 'Zeta Scorpii', ra: 16.91, dec: -42.362, mag: 3.6, constellation: 'Scorpius' },
  { name: 'Eta Scorpii', ra: 17.203, dec: -43.239, mag: 3.3, constellation: 'Scorpius' },
  { name: 'Sargas', ra: 17.622, dec: -42.998, mag: 1.9, constellation: 'Scorpius' },
  { name: 'Iota Scorpii', ra: 17.793, dec: -40.127, mag: 3.0, constellation: 'Scorpius' },
  { name: 'Girtab', ra: 17.708, dec: -39.03, mag: 2.4, constellation: 'Scorpius' },
  { name: 'Lesath', ra: 17.513, dec: -37.296, mag: 2.7, constellation: 'Scorpius' },
  // Cassiopeia
  { name: 'Caph', ra: 0.153, dec: 59.15, mag: 2.3, constellation: 'Cassiopeia' },
  { name: 'Navi', ra: 0.945, dec: 60.717, mag: 2.5, constellation: 'Cassiopeia' },
  { name: 'Ruchbah', ra: 1.43, dec: 60.235, mag: 2.7, constellation: 'Cassiopeia' },
  { name: 'Segin', ra: 1.907, dec: 63.67, mag: 3.4, constellation: 'Cassiopeia' },
  // Cygnus
  { name: 'Sadr', ra: 20.37, dec: 40.257, mag: 2.2, constellation: 'Cygnus' },
  { name: 'Aljanah', ra: 20.77, dec: 33.97, mag: 2.5, constellation: 'Cygnus' },
  { name: 'Fawaris', ra: 19.75, dec: 45.131, mag: 2.9, constellation: 'Cygnus' },
  { name: 'Albireo', ra: 19.512, dec: 27.96, mag: 3.1, constellation: 'Cygnus' },
  // Leo
  { name: 'Algieba', ra: 10.333, dec: 19.842, mag: 2.1, constellation: 'Leo' },
  { name: 'Eta Leonis', ra: 10.122, dec: 16.763, mag: 3.5, constellation: 'Leo' },
  { name: 'Adhafera', ra: 10.278, dec: 23.417, mag: 3.4, constellation: 'Leo' },
  { name: 'Rasalas', ra: 9.879, dec: 26.007, mag: 3.9, constellation: 'Leo' },
  { name: 'Algenubi', ra: 9.764, dec: 23.774, mag: 3.0, constellation: 'Leo' },
  { name: 'Zosma', ra: 11.235, dec: 20.524, mag: 2.6, constellation: 'Leo' },
  { name: 'Chertan', ra: 11.237, dec: 15.43, mag: 3.3, constellation: 'Leo' },
  // Taurus
  { name: 'Tianguan', ra: 5.627, dec: 21.143, mag: 3.0, constellation: 'Taurus' },
  { name: 'Theta Tauri', ra: 4.478, dec: 15.871, mag: 3.4, constellation: 'Taurus' },
  { name: 'Prima Hyadum', ra: 4.33, dec: 15.628, mag: 3.7, constellation: 'Taurus' },
  { name: 'Secunda Hyadum', ra: 4.382, dec: 17.543, mag: 3.8, constellation: 'Taurus' },
  { name: 'Ain', ra: 4.477, dec: 19.18, mag: 3.5, constellation: 'Taurus' },
  { name: 'Lambda Tauri', ra: 4.011, dec: 12.49, mag: 3.4, constellation: 'Taurus' },
  // Gemini
  { name: 'Castor', ra: 7.577, dec: 31.888, mag: 1.6, constellation: 'Gemini' },
  { name: 'Alhena', ra: 6.629, dec: 16.399, mag: 1.9, constellation: 'Gemini' },
  { name: 'Mebsuta', ra: 6.732, dec: 25.131, mag: 3.0, constellation: 'Gemini' },
  { name: 'Tejat', ra: 6.383, dec: 22.514, mag: 2.9, constellation: 'Gemini' },
  { name: 'Propus', ra: 6.248, dec: 22.507, mag: 3.3, constellation: 'Gemini' },
  { name: 'Wasat', ra: 7.335, dec: 21.982, mag: 3.5, constellation: 'Gemini' },
  { name: 'Mekbuda', ra: 7.069, dec: 20.57, mag: 3.8, constellation: 'Gemini' },
]

const BY_NAME = new Map<string, CatalogStar>()
for (const s of NAV_STARS) BY_NAME.set(s.name, s)
for (const s of EXTRA) BY_NAME.set(s.name, s)

export function catalogStar(name: string): CatalogStar | undefined {
  return BY_NAME.get(name)
}

export interface Constellation {
  id: string
  name: string
  /** What the figure is, in a few words. */
  figure: string
  /** Stick-figure segments, as pairs (or chains) of star names. */
  lines: string[][]
  /** Where to put the name: a star near the middle of the figure. */
  labelStar: string
  lore: string
}

export const CONSTELLATIONS: Constellation[] = [
  {
    id: 'orion',
    name: 'Orion',
    figure: 'The Hunter',
    lines: [
      ['Meissa', 'Betelgeuse', 'Alnitak', 'Saiph'],
      ['Meissa', 'Bellatrix', 'Mintaka', 'Rigel'],
      ['Betelgeuse', 'Bellatrix'],
      ['Mintaka', 'Alnilam', 'Alnitak'],
    ],
    labelStar: 'Alnilam',
    lore: 'Mintaka, the westernmost belt star, lies less than half a degree south of the celestial equator, so it rises almost due east and sets almost due west from anywhere on Earth: a natural compass for any latitude.',
  },
  {
    id: 'ursa-major',
    name: 'Ursa Major',
    figure: 'The Plough or Big Dipper',
    lines: [
      ['Dubhe', 'Merak', 'Phecda', 'Megrez', 'Dubhe'],
      ['Megrez', 'Alioth', 'Mizar', 'Alkaid'],
    ],
    labelStar: 'Megrez',
    lore: 'Merak and Dubhe are the Pointers: carry the line between them about five times its length and it lands near Polaris.',
  },
  {
    id: 'crux',
    name: 'Crux',
    figure: 'The Southern Cross',
    lines: [
      ['Gacrux', 'Acrux'],
      ['Imai', 'Mimosa'],
    ],
    labelStar: 'Ginan',
    lore: 'The long axis, from Gacrux through Acrux, points toward the south celestial pole, which has no bright star of its own; carry it about four and a half lengths. Rigil Kentaurus and Hadar, the Pointers, tell the true Cross from the fainter False Cross.',
  },
  {
    id: 'scorpius',
    name: 'Scorpius',
    figure: 'The Scorpion · Maui’s fishhook',
    lines: [
      ['Acrab', 'Dschubba', 'Fang'],
      ['Dschubba', 'Alniyat', 'Antares', 'Paikauhale', 'Larawag', 'Xamidimura', 'Zeta Scorpii', 'Eta Scorpii', 'Sargas', 'Iota Scorpii', 'Girtab', 'Shaula', 'Lesath'],
    ],
    labelStar: 'Paikauhale',
    lore: 'In much of Polynesia the curl of Scorpius is the fishhook with which the demigod Māui hauled islands from the sea; in Hawaiian it is Ka Makau Nui o Māui.',
  },
  {
    id: 'cassiopeia',
    name: 'Cassiopeia',
    figure: 'The Queen on her throne · the W',
    lines: [['Caph', 'Schedar', 'Navi', 'Ruchbah', 'Segin']],
    labelStar: 'Navi',
    lore: 'Cassiopeia stands opposite the Plough across the pole: when the Dipper is low on a northern evening, the W is high, and the pole star lies between them.',
  },
  {
    id: 'cygnus',
    name: 'Cygnus',
    figure: 'The Swan · the Northern Cross',
    lines: [
      ['Deneb', 'Sadr', 'Albireo'],
      ['Aljanah', 'Sadr', 'Fawaris'],
    ],
    labelStar: 'Sadr',
    lore: 'The Swan flies down the Milky Way; with Vega and Altair, Deneb makes the Summer Triangle of northern skies.',
  },
  {
    id: 'leo',
    name: 'Leo',
    figure: 'The Lion · the Sickle',
    lines: [
      ['Regulus', 'Eta Leonis', 'Algieba', 'Adhafera', 'Rasalas', 'Algenubi'],
      ['Algieba', 'Zosma', 'Denebola', 'Chertan', 'Regulus'],
      ['Zosma', 'Chertan'],
    ],
    labelStar: 'Chertan',
    lore: 'Regulus lies almost on the ecliptic, so the Moon often passes close by it or in front of it: one of the stars of the old lunar-distance tables.',
  },
  {
    id: 'taurus',
    name: 'Taurus',
    figure: 'The Bull · the Hyades',
    lines: [
      ['Elnath', 'Ain', 'Secunda Hyadum', 'Prima Hyadum', 'Theta Tauri', 'Aldebaran', 'Tianguan'],
      ['Prima Hyadum', 'Lambda Tauri'],
    ],
    labelStar: 'Secunda Hyadum',
    lore: 'The V of the Hyades is the Bull’s face, with red Aldebaran as its eye; the Pleiades ride on its shoulder.',
  },
  {
    id: 'gemini',
    name: 'Gemini',
    figure: 'The Twins',
    lines: [
      ['Castor', 'Mebsuta', 'Tejat', 'Propus'],
      ['Pollux', 'Wasat', 'Mekbuda', 'Alhena'],
      ['Castor', 'Pollux'],
    ],
    labelStar: 'Wasat',
    lore: 'Castor and Pollux were the sailors’ protectors in Greek and Roman lore; the paired glow of St Elmo’s fire at the masthead was taken as the Twins aboard.',
  },
]

/** Star → its constellation figure, for the inspector card. */
export const FIGURE_OF = new Map<string, Constellation>()
for (const c of CONSTELLATIONS) for (const chain of c.lines) for (const n of chain) if (!FIGURE_OF.has(n)) FIGURE_OF.set(n, c)

export interface DeepSky {
  id: string
  name: string
  designation: string
  kind: string
  ra: number
  dec: number
  mag: number
  /** Light-years, rounded. */
  distanceLy: number
  note: string
}

export const DEEP_SKY: DeepSky[] = [
  {
    id: 'm45',
    name: 'The Pleiades',
    designation: 'M45',
    kind: 'Open star cluster',
    ra: 3.79,
    dec: 24.117,
    mag: 1.6,
    distanceLy: 444,
    note: 'The Seven Sisters; Matariki in Māori and Makaliʻi in Hawaiian. Its first dawn rising marks the Māori new year, and its evening rising the start of the Hawaiian season of Makahiki.',
  },
  {
    id: 'm42',
    name: 'Orion Nebula',
    designation: 'M42',
    kind: 'Emission nebula',
    ra: 5.588,
    dec: -5.391,
    mag: 4.0,
    distanceLy: 1344,
    note: 'The misty “star” in Orion’s sword: a nursery of new stars lit by the Trapezium cluster at its heart.',
  },
  {
    id: 'm31',
    name: 'Andromeda Galaxy',
    designation: 'M31',
    kind: 'Spiral galaxy',
    ra: 0.712,
    dec: 41.269,
    mag: 3.4,
    distanceLy: 2_500_000,
    note: 'The most distant thing most people can see without a telescope: a faint oval smudge on a dark night, its light 2.5 million years old.',
  },
  {
    id: 'omega-cen',
    name: 'Omega Centauri',
    designation: 'NGC 5139',
    kind: 'Globular cluster',
    ra: 13.447,
    dec: -47.479,
    mag: 3.9,
    distanceLy: 17_100,
    note: 'Ptolemy catalogued it as a star; it is some ten million suns in one ball, the largest globular cluster of the Milky Way.',
  },
]

/** Rounded distances in light-years, and wayfinding lore, for named stars. */
export interface StarNote {
  distanceLy?: number
  /** Distance uncertain by tens of per cent. */
  approx?: boolean
  lore?: string
}

export const STAR_NOTES: Record<string, StarNote> = {
  Polaris: {
    distanceLy: 430,
    approx: true,
    lore: 'The pole star lies within a degree of the north celestial pole, so it hardly moves while the sky turns about it. Its altitude above the horizon is very nearly the observer’s latitude: the Almanac’s Polaris tables give the small correction. It cannot be seen south of the equator.',
  },
  Acrux: {
    distanceLy: 320,
    approx: true,
    lore: 'The foot of the Southern Cross. Carry the Cross’s long axis from Gacrux through Acrux about four and a half times and you reach the south celestial pole; drop straight down to the horizon for due south.',
  },
  Gacrux: { distanceLy: 88, lore: 'The head of the Southern Cross: the long axis runs from here through Acrux toward the south pole of the sky.' },
  Mimosa: { distanceLy: 280, approx: true },
  Arcturus: {
    distanceLy: 37,
    lore: 'Hōkūleʻa, “star of gladness”, in Hawaiian. With a declination near 19° N it passes through the zenith over the Hawaiian Islands, so voyagers sailing north from Tahiti knew they had reached the islands’ latitude when it climbed to the top of the sky. The voyaging canoe Hōkūleʻa, which sailed Hawaiʻi to Tahiti by traditional wayfinding in 1976, is named for it.',
  },
  Sirius: {
    distanceLy: 8.6,
    lore: 'The brightest star of the night. In ancient Egypt its first appearance before dawn heralded the Nile flood; in Hawaiian it is ʻA‘ā, and, with a declination near 17° S, it passes almost overhead at Tahiti, a zenith star for voyagers bound there.',
  },
  Canopus: { distanceLy: 310, lore: 'The second-brightest star; low in the south, it guided Arab and Indian Ocean pilots, who measured latitude by its height.' },
  Betelgeuse: { distanceLy: 550, approx: true, lore: 'A red supergiant at Orion’s shoulder, so large it would swallow the orbit of Mars.' },
  Rigel: { distanceLy: 860, approx: true },
  Bellatrix: { distanceLy: 250 },
  Alnilam: { distanceLy: 2000, approx: true },
  Antares: { distanceLy: 550, approx: true, lore: 'The red heart of the Scorpion; its name means “rival of Mars”, whose colour it matches when the planet passes nearby.' },
  Shaula: { distanceLy: 570, approx: true },
  Aldebaran: { distanceLy: 65, lore: 'The red eye of the Bull, close to the ecliptic: the Moon often slips in front of it.' },
  Elnath: { distanceLy: 134 },
  Pollux: { distanceLy: 34 },
  Castor: { distanceLy: 51 },
  Regulus: { distanceLy: 79 },
  Denebola: { distanceLy: 36 },
  Deneb: { distanceLy: 2600, approx: true, lore: 'One of the most luminous stars visible to the eye, its light some two and a half thousand years on the way.' },
  Vega: { distanceLy: 25, lore: 'Some 12,000 years ago, and again about 13,000 years from now, the slow precession of Earth’s axis made and will make Vega the pole star.' },
  Dubhe: { distanceLy: 123, lore: 'The upper of the two Pointers: from Merak through Dubhe, about five times the gap, to Polaris.' },
  Alioth: { distanceLy: 83 },
  Alkaid: { distanceLy: 104 },
  Mizar: { distanceLy: 83, lore: 'With faint Alcor beside it, the old test of good eyesight at sea and ashore.' },
  Schedar: { distanceLy: 228 },
  'Rigil Kentaurus': { distanceLy: 4.37, lore: 'The nearest star system to the Sun, and the brighter of the Southern Pointers to the Cross.' },
  Hadar: { distanceLy: 390, approx: true, lore: 'The second of the Southern Pointers: the line from Rigil Kentaurus through Hadar leads to the Southern Cross.' },
  Capella: { distanceLy: 43 },
  Procyon: { distanceLy: 11.5 },
  Spica: { distanceLy: 250 },
  Altair: { distanceLy: 17 },
  Fomalhaut: { distanceLy: 25 },
  Achernar: { distanceLy: 139 },
}

/* --------------------------------------------------- the sky's great circles */

const RAD = Math.PI / 180

/** J2000 obliquity of the ecliptic, degrees. */
const OBLIQUITY = 23.4393

/** Mean obliquity of the ecliptic of date, degrees (IAU 1980, Meeus 22.2; T in Julian centuries from J2000). */
export function obliquityOfDate(date: Date): number {
  const T = (date.getTime() - Date.UTC(2000, 0, 1, 12)) / (36_525 * 86_400_000)
  return OBLIQUITY - (46.815 * T + 0.00059 * T * T - 0.001813 * T * T * T) / 3600
}

/**
 * The ecliptic as (RA hours, Dec degrees) points every `step` degrees of longitude:
 * of date when `date` is given (equinox and obliquity of that date), else J2000.
 */
export function eclipticPoints(step = 5, date?: Date): [number, number][] {
  const out: [number, number][] = []
  const ε = (date ? obliquityOfDate(date) : OBLIQUITY) * RAD
  for (let l = 0; l <= 360; l += step) {
    const λ = l * RAD
    const ra = Math.atan2(Math.sin(λ) * Math.cos(ε), Math.cos(λ))
    const dec = Math.asin(Math.sin(ε) * Math.sin(λ))
    out.push([(((ra / RAD + 360) % 360) / 15), dec / RAD])
  }
  return out
}

/** The celestial equator: declination 0 all the way round. */
export function equatorPoints(step = 5): [number, number][] {
  const out: [number, number][] = []
  for (let a = 0; a <= 360; a += step) out.push([a / 15, 0])
  return out
}

/**
 * The Milky Way band: points along galactic latitude `b` (degrees), converted
 * from galactic to J2000 equatorial coordinates (IAU 1958 frame: the north
 * galactic pole at RA 192.859°, Dec +27.128°, galactic longitude of the
 * celestial pole 122.932°).
 */
export function galacticPoints(b: number, step = 4): [number, number][] {
  const raP = 192.859508 * RAD
  const decP = 27.128336 * RAD
  const lNCP = 122.932 * RAD
  const out: [number, number][] = []
  const β = b * RAD
  for (let l = 0; l <= 360; l += step) {
    const ℓ = l * RAD
    const sinDec = Math.sin(decP) * Math.sin(β) + Math.cos(decP) * Math.cos(β) * Math.cos(lNCP - ℓ)
    const dec = Math.asin(sinDec)
    const y = Math.cos(β) * Math.sin(lNCP - ℓ)
    const x = Math.cos(decP) * Math.sin(β) - Math.sin(decP) * Math.cos(β) * Math.cos(lNCP - ℓ)
    const ra = raP + Math.atan2(y, x)
    out.push([(((ra / RAD) % 360) + 360) % 360 / 15, dec / RAD])
  }
  return out
}

/** A NavStar-shaped record, so any catalogue star can have its sight worked. */
export function asNavStar(s: CatalogStar): NavStar {
  const nav = NAV_STARS.find((n) => n.name === s.name)
  return nav ?? { n: -1, name: s.name, ra: s.ra, dec: s.dec, mag: s.mag, constellation: s.constellation }
}
