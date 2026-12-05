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

const allmaps = (id: string): HistoricChart => ({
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

export const HISTORIC_CHARTS: HistoricChart[] = [
  allmaps('a38b4ed7ea01a36a'),
  allmaps('135dfd2d58dc26ec'),
  allmaps('25b0d49e1b659498'),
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
]
