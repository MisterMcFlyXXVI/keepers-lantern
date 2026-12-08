/**
 * Time-Travel Charts: georeferenced antique maps served as XYZ tiles.
 *
 * Allmaps charts: the title and extent are read live from the map's Georeference
 * Annotation (see lib/allmaps.ts), so nothing about them is hard-coded beyond the ID.
 *
 * USGS charts: the USGS Historical Topographic Map Collection (1884–2006) served by
 * Esri's USA_Historical_Topo_Maps image service. MapLibre fills in each tile's
 * Web-Mercator bounding box. NOAA's historical chart collection has no public tile
 * service (its raster chart tile service was retired in 2021), so it is not offered.
 *
 * Every chart is checked at runtime (lib/chartHealth.ts) and silently left out if its
 * tiles do not load. To add a chart from anywhere in the world, georeference it on
 * allmaps.org and add one line, allmaps('<map id>'), to the list below.
 */

export type ChartSource = 'allmaps' | 'usgs'

export type ChartRegion = 'na-caribbean' | 'british-isles' | 'mediterranean' | 'indian-ocean' | 'east-asia' | 'pacific-polar'

/**
 * The six regional collections of the Time-Travel Charts workbench. Each has a set
 * of old ports and capes: "Search the archives" asks Allmaps
 * (annotations.allmaps.org/maps?intersects=lon,lat) for georeferenced maps over
 * each of them, so period charts can be loaded anywhere with one tap.
 */
export interface ChartCollection {
  id: ChartRegion
  title: string
  blurb: string
  /** [lon, lat] points sent to Allmaps' intersects query: the region's centre first, then its old ports. */
  queries: [number, number][]
  /** Then vs. Now: how this region's coasts have shifted since the old charts, for the Cartographer's Plaque. */
  thenNow: string
}

export const CHART_COLLECTIONS: ChartCollection[] = [
  {
    id: 'na-caribbean',
    title: 'North America & Caribbean',
    blurb: 'Harbours, capes and the Spanish Main',
    thenNow: 'Then vs. now: about two-thirds of Port Royal, Jamaica, slid into the harbour in the earthquake of 1692, and its old streets lie under the water on these charts’ shoreline. The Outer Banks’ inlets have opened, moved and closed with the hurricanes.',
    queries: [
      [-75.0, 16.0], // the Caribbean Sea
      [-71.06, 42.36], // Boston
      [-74.01, 40.7], // New York
      [-79.93, 32.78], // Charleston
      [-82.36, 23.14], // Havana
      [-76.84, 17.94], // Port Royal, Jamaica
    ],
  },
  {
    id: 'british-isles',
    title: 'British Isles & North Sea',
    blurb: 'Admiralty coasts, the Channel and the Low Countries',
    thenNow: 'Then vs. now: the Dutch have won great polders from the sea and closed off the Zuiderzee (1932), while on England’s east coast the medieval port of Dunwich has been lost to the waves. The Goodwin Sands still shift on every survey.',
    queries: [
      [3.0, 55.0], // the North Sea
      [-0.1, 51.5], // London
      [-3.19, 55.95], // Edinburgh
      [-6.26, 53.35], // Dublin
      [4.9, 52.37], // Amsterdam
      [-4.14, 50.37], // Plymouth
    ],
  },
  {
    id: 'mediterranean',
    title: 'Mediterranean & Red Sea',
    blurb: 'Portolan waters from Gibraltar to Suez',
    thenNow: 'Then vs. now: before the Suez Canal opened in 1869, goods for India crossed the isthmus overland between the Mediterranean and the Red Sea, so older charts show no waterway there. Silting has left ancient harbours such as Ephesus kilometres inland.',
    queries: [
      [14.5, 36.9], // the central Mediterranean
      [12.33, 45.44], // Venice
      [28.98, 41.01], // Istanbul
      [29.92, 31.2], // Alexandria
      [-5.35, 36.14], // Gibraltar
      [39.17, 21.49], // Jeddah
    ],
  },
  {
    id: 'indian-ocean',
    title: 'Indian Ocean & Spice Routes',
    blurb: 'The Cape, the Malabar coast and the Spice Islands',
    thenNow: 'Then vs. now: Bombay was seven separate islands until land reclamation joined them in the 18th and 19th centuries, and Batavia’s old harbour has silted and sunk behind today’s Jakarta shoreline.',
    queries: [
      [73.5, 12.0], // the Arabian Sea off Malabar
      [72.83, 18.95], // Bombay
      [79.86, 6.93], // Colombo
      [106.81, -6.13], // Batavia
      [18.42, -33.92], // Cape Town
      [102.25, 2.19], // Malacca
    ],
  },
  {
    id: 'east-asia',
    title: 'East Asia & South China Sea',
    blurb: 'Canton, Macau, Nagasaki and the China coast',
    thenNow: 'Then vs. now: the Pearl River delta has grown seaward with silt and reclamation, so Canton’s old anchorages and Macau’s Praia Grande waterfront now lie inland. Nagasaki’s fan-shaped Dejima island is surrounded by land today.',
    queries: [
      [114.0, 15.0], // the South China Sea
      [113.26, 23.13], // Canton
      [113.54, 22.19], // Macau
      [129.87, 32.74], // Nagasaki
      [120.97, 14.59], // Manila
      [121.47, 31.23], // Shanghai
    ],
  },
  {
    id: 'pacific-polar',
    title: 'Pacific & Polar Voyages',
    blurb: 'Cook’s Pacific, Australasia and the high latitudes',
    thenNow: 'Then vs. now: Arctic and Antarctic charts drew ice fronts and glacier snouts that have since retreated a long way, and atoll channels and reef passes have changed with storms and dredging.',
    queries: [
      [151.21, -33.86], // Sydney
      [-157.86, 21.31], // Honolulu
      [-149.57, -17.54], // Tahiti
      [174.78, -41.29], // Wellington
      [-21.94, 64.15], // Reykjavík
    ],
  },
]

/** Which collection a chart belongs to, from the centre of its extent. */
export function chartRegion([w, s, e, n]: [number, number, number, number]): ChartRegion {
  const lon = e < w ? (((w + e + 360) / 2 + 180) % 360) - 180 : (w + e) / 2
  const lat = (s + n) / 2
  if (lat > 66 || lat < -55) return 'pacific-polar'
  if (lon >= -12 && lon <= 30 && lat >= 48) return 'british-isles'
  if (lon >= -10 && lon <= 45 && lat >= 10 && lat < 48) return 'mediterranean'
  if (lon >= 100 && lon <= 150 && lat >= 5) return 'east-asia'
  if (lon >= 20 && lon < 100 && lat >= -45 && lat < 30) return 'indian-ocean'
  if (lon >= 100 && lon <= 150 && lat > -12 && lat < 5) return 'indian-ocean'
  if (lon >= -170 && lon <= -50 && lat >= 5) return 'na-caribbean'
  if (lon > 150 || lon < -170 || (lon >= 100 && lat <= -12)) return 'pacific-polar'
  // Elsewhere: the collection whose ports lie nearest.
  let best: ChartRegion = 'pacific-polar'
  let bestD = Infinity
  for (const c of CHART_COLLECTIONS)
    for (const [qx, qy] of c.queries) {
      const d = (qx - lon) ** 2 + (qy - lat) ** 2
      if (d < bestD) {
        bestD = d
        best = c.id
      }
    }
  return best
}

/** The years in a chart's title, if it gives them ("1776", "1840–1852"). */
export function chartYear(title: string): string | undefined {
  const m = /\b(1[4-9]\d\d)(?:\s*[–-]\s*(1[4-9]\d\d|\d\d))?\b/.exec(title)
  if (!m) return undefined
  return m[2] ? `${m[1]}–${m[2]}` : m[1]
}

export interface HistoricChart {
  id: string
  source: ChartSource
  /** Shown until (or instead of) a live title from Allmaps. */
  title: string
  subtitle: string
  tiles: string
  tileSize: number
  /** [west, south, east, north]; Allmaps charts learn theirs at runtime. */
  bounds?: [number, number, number, number]
  allmapsId?: string
  /** Offered automatically when the Pirate Era filter is switched on. */
  pirateNote?: string
  attribution: string
  /** For the Cartographer's Plaque: the date of the survey or map, when known. */
  year?: string
  /** For the Cartographer's Plaque: the archive the map comes from. */
  archive?: string
  /** For the Cartographer's Plaque: how the old coastline differs from today's. */
  coastNote?: string
}

/** A chart from Allmaps by its map ID (also used for charts discovered near the view at runtime). */
export const allmapsChart = (id: string): HistoricChart => ({
  id: `allmaps-${id}`,
  source: 'allmaps',
  allmapsId: id,
  title: `Allmaps chart ${id.slice(0, 6)}`,
  subtitle: 'Georeferenced antique map · Allmaps',
  tiles: `https://allmaps.xyz/maps/${id}/{z}/{x}/{y}.png`,
  tileSize: 256,
  attribution: 'Antique map georeferenced with <a href="https://allmaps.org" target="_blank" rel="noopener">Allmaps</a>',
  archive: 'Allmaps · IIIF image',
})

const USGS_TOPO =
  'https://historical1.arcgis.com/arcgis/rest/services/USA_Historical_Topo_Maps/ImageServer/exportImage' +
  '?bbox={bbox-epsg-3857}&bboxSR=3857&imageSR=3857&size=256,256&format=png32&transparent=true&f=image'

const USGS_ATTRIBUTION = 'Historical topographic maps courtesy of the U.S. Geological Survey · Esri'
const USGS_ARCHIVE = 'USGS Historical Topographic Map Collection, via Esri'
const USGS_YEAR = 'Survey sheets 1884–2006'
export const USGS_COAST_NOTE =
  'Sheets from different survey years are mosaicked by zoom level, so beaches, inlets, fills and harbour works appear as each was surveyed and can differ from today’s shoreline.'
export const ALLMAPS_COAST_NOTE =
  'Coasts are drawn as the surveyors of the day saw them. Warping the sheet onto modern coordinates shows where their headlands, soundings and shoals now fall, and where the coast itself has moved.'


const usgs = (id: string, title: string, bounds: [number, number, number, number], pirateNote?: string): HistoricChart => ({
  id: `usgs-${id}`,
  source: 'usgs',
  title,
  subtitle: 'USGS Historical Topographic Maps',
  tiles: USGS_TOPO,
  tileSize: 256,
  bounds,
  ...(pirateNote ? { pirateNote } : {}),
  attribution: USGS_ATTRIBUTION,
  year: USGS_YEAR,
  archive: USGS_ARCHIVE,
})

export const HISTORIC_CHARTS: HistoricChart[] = [
  allmapsChart('a38b4ed7ea01a36a'),
  allmapsChart('135dfd2d58dc26ec'),
  allmapsChart('25b0d49e1b659498'),
  {
    id: 'usgs-ocracoke',
    source: 'usgs',
    title: 'Ocracoke Inlet & Pamlico Sound',
    subtitle: 'USGS Historical Topographic Maps',
    tiles: USGS_TOPO,
    tileSize: 256,
    bounds: [-76.35, 34.95, -75.7, 35.35],
    pirateNote: 'The inlet where Blackbeard made his last stand in 1718.',
    attribution: USGS_ATTRIBUTION,
    year: USGS_YEAR,
    archive: USGS_ARCHIVE,
    coastNote: 'The Outer Banks are barrier islands that storms reshape: inlets along them have opened, moved and closed within the span of these surveys.',
  },
  {
    id: 'usgs-outer-cape',
    source: 'usgs',
    title: 'Outer Cape Cod — Wellfleet',
    subtitle: 'USGS Historical Topographic Maps',
    tiles: USGS_TOPO,
    tileSize: 256,
    bounds: [-70.15, 41.82, -69.9, 42.08],
    pirateNote: 'The bars where the pirate ship Whydah Gally broke apart in 1717.',
    attribution: USGS_ATTRIBUTION,
    year: USGS_YEAR,
    archive: USGS_ARCHIVE,
    coastNote: 'The ocean bluffs of the Outer Cape erode a little every year, so older sheets draw the shoreline seaward of today’s.',
  },
  // U.S. Atlantic and Gulf coasts
  usgs('portland-casco', 'Casco Bay & Portland Head', [-70.35, 43.55, -70.1, 43.72]),
  usgs('boston-harbor', 'Boston Harbor & the Brewsters', [-71.1, 42.25, -70.85, 42.42]),
  usgs('chesapeake-capes', 'Chesapeake Capes — Cape Henry', [-76.45, 36.8, -75.9, 37.2]),
  usgs('cape-hatteras', 'Cape Hatteras & Diamond Shoals', [-75.75, 35.1, -75.4, 35.35]),
  usgs('charleston', 'Charleston Harbor', [-80.05, 32.65, -79.8, 32.85], 'The harbour bar Blackbeard blockaded in May 1718.'),
  usgs('key-west', 'Key West & the Florida Reef', [-81.9, 24.5, -81.65, 24.65]),
  usgs('barataria', 'Barataria Bay & Grand Terre', [-90.1, 29.2, -89.8, 29.45], 'Jean Lafitte’s smugglers’ base before 1815.'),
  usgs('galveston', 'Galveston Island', [-94.95, 29.2, -94.7, 29.4], 'Lafitte’s Campeche settlement, 1817–1821.'),
  // U.S. Pacific coast
  usgs('golden-gate', 'The Golden Gate & San Francisco Bay', [-122.6, 37.7, -122.3, 37.9]),
  usgs('columbia-bar', 'Columbia River Bar', [-124.15, 46.15, -123.85, 46.35]),
  // The Great Lakes
  usgs('split-rock', 'Lake Superior — the North Shore at Split Rock', [-91.6, 47.1, -91.3, 47.3]),
  usgs('whitefish-point', 'Lake Superior — Whitefish Point', [-85.1, 46.65, -84.85, 46.85]),
  usgs('mackinac', 'Straits of Mackinac', [-84.95, 45.7, -84.55, 45.92]),
]

/** A chart as the workbench lists it: its live title and extent, and its collection. */
export type ChartEntry = HistoricChart & { displayTitle: string; region: ChartRegion | null }
