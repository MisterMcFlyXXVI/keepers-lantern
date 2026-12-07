import type { Map as MLMap } from 'maplibre-gl'
import { CHART_ANCHOR } from '../lib/basemaps'
import { useStore } from '../lib/persisted'
import { sstOverlay, sstRetry, sstStatus } from '../lib/scienceOverlays'
import { GibsOceanLayer, type GibsProduct } from './GibsOceanLayer'

/**
 * Sea Surface Temperature: GHRSST Level 4 MUR Global Foundation SST (v4.1), a
 * daily, gap-free 1 km blend of satellite and buoy readings, from NASA GIBS
 * (layer GHRSST_L4_MUR_Sea_Surface_Temperature). Through /api/nasa-tile when the
 * server holds NASA_EARTHDATA_TOKEN, otherwise straight from public GIBS.
 */

const PRODUCTS: GibsProduct[] = [
  {
    key: 'sst',
    id: 'GHRSST_L4_MUR_Sea_Surface_Temperature',
    matrix: 'GoogleMapsCompatible_Level7',
    maxzoom: 7,
    label: 'GHRSST MUR L4 foundation SST',
    attribution: 'SST: GHRSST MUR L4 via <a href="https://earthdata.nasa.gov/gibs" target="_blank" rel="noopener">NASA GIBS</a>',
  },
]

export function SstLayer({ map }: { map: MLMap }) {
  const setting = useStore(sstOverlay)
  const retry = useStore(sstRetry)
  return <GibsOceanLayer map={map} id="live-sst" setting={setting} retry={retry} products={PRODUCTS} maxBack={5} beforeId={CHART_ANCHOR} status={sstStatus.set} />
}
