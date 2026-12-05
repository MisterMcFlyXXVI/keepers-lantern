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
})

const USGS_TOPO =
  'https://historical1.arcgis.com/arcgis/rest/services/USA_Historical_Topo_Maps/ImageServer/exportImage' +
  '?bbox={bbox-epsg-3857}&bboxSR=3857&imageSR=3857&size=256,256&format=png32&transparent=true&f=image'

const USGS_ATTRIBUTION = 'Historical topographic maps courtesy of the U.S. Geological Survey · Esri'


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
