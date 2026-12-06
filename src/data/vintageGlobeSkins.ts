/**
 * The Vintage Globe Gallery: 25 world maps to wrap round the globe.
 *
 * The first is the atlas's own Antiquarian Engraved Globe, drawn on the device
 * from bundled Natural Earth data and always available offline. The other 24
 * are historic world maps georeferenced on Allmaps. A map with a curated Allmaps
 * id (the optional sixth column below) loads directly; any other is found at
 * run time by asking Allmaps' annotation search for its curated query
 * (`https://annotations.allmaps.org/maps?q=…`), then drawn from Allmaps' XYZ
 * tiles (`https://allmaps.xyz/maps/{id}/{z}/{x}/{y}.png`). The ids found are
 * cached in the browser. Where Allmaps has no match, or its tiles fail, the
 * engraved globe stands in, tinted to that era's palette.
 */

export type SkinEra = '1500s' | '1600s' | '1700s' | '1800s'

export interface SkinPalette {
  /** Open sea. */
  sea: string
  /** Land fill. */
  land: string
  /** Coastline and lettering ink. */
  ink: string
}

export interface VintageSkin {
  id: string
  /** Gallery order, 1–24. */
  n: number
  title: string
  cartographer: string
  year: number
  era: SkinEra
  /** 'builtin': the offline engraved globe; 'allmaps': resolved from Allmaps at run time. */
  source: 'builtin' | 'allmaps'
  /** Allmaps annotation search terms, most specific first. */
  queries: string[]
  /**
   * The map's Allmaps id (16 hex digits), where it is known: the gallery then
   * loads it directly and searches only if it no longer covers the world.
   */
  mapId?: string
  palette: SkinPalette
}

const eraOf = (y: number): SkinEra => (y < 1600 ? '1500s' : y < 1700 ? '1600s' : y < 1800 ? '1700s' : '1800s')

/** Engraved-globe palettes: warm vellum for the 1500s to cool lithograph tones for the 1800s. */
export const ERA_PALETTE: Record<SkinEra, SkinPalette> = {
  '1500s': { sea: '#E6D6B4', land: '#D2B583', ink: '#4A3420' },
  '1600s': { sea: '#E8DEC8', land: '#DAC69C', ink: '#4A3420' },
  '1700s': { sea: '#DCE2D4', land: '#E3D3A8', ink: '#3B2F1E' },
  '1800s': { sea: '#D3DEE2', land: '#E8DCC0', ink: '#2F2A24' },
}

type Row = [id: string, title: string, cartographer: string, year: number, queries: string[], mapId?: string]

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
  {
    id: 'antiquarian-engraved',
    n: 1,
    title: '17th-Century Antiquarian Engraved Globe',
    cartographer: 'Keeper’s Lantern · built in, offline',
    year: 1650,
    era: '1600s',
    source: 'builtin',
    queries: [],
    palette: ERA_PALETTE['1600s'],
  },
  ...ROWS.map(([id, title, cartographer, year, queries, mapId], i): VintageSkin => ({
    id,
    n: i + 2,
    title,
    cartographer,
    year,
    era: eraOf(year),
    source: 'allmaps',
    queries,
    ...(mapId ? { mapId } : {}),
    palette: ERA_PALETTE[eraOf(year)],
  })),
]

export const SKIN_ERAS: SkinEra[] = ['1500s', '1600s', '1700s', '1800s']
