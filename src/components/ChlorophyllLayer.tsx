import type { Map as MLMap } from 'maplibre-gl'
import { CHART_ANCHOR } from '../lib/basemaps'
import { useStore } from '../lib/persisted'
import { chlorophyllOverlay, chlorophyllRetry, chlorophyllStatus } from '../lib/scienceOverlays'
import { GibsOceanLayer, type GibsProduct } from './GibsOceanLayer'

/**
 * Ocean Color & Chlorophyll-a: how green the sea is, a measure of plankton. It
 * lights up blooms, river plumes and the edges of currents like the Gulf
 * Stream. Daily satellite swaths, so cloud leaves gaps. VIIRS on Suomi NPP
 * first, MODIS on Aqua as its backup (NASA retired the older
 * MODIS_Aqua_Chlorophyll_A layer in 2022; these L2 layers replaced it).
 */

const ATTRIBUTION = 'Chlorophyll a: <a href="https://earthdata.nasa.gov/gibs" target="_blank" rel="noopener">NASA GIBS</a> · OB.DAAC'

const PRODUCTS: GibsProduct[] = [
  { key: 'chl-viirs', id: 'VIIRS_SNPP_L2_Chlorophyll_A', matrix: 'GoogleMapsCompatible_Level7', maxzoom: 7, label: 'VIIRS Suomi NPP chlorophyll a', attribution: ATTRIBUTION },
  { key: 'chl-modis', id: 'MODIS_Aqua_L2_Chlorophyll_A', matrix: 'GoogleMapsCompatible_Level7', maxzoom: 7, label: 'MODIS Aqua chlorophyll a', attribution: ATTRIBUTION },
]

export function ChlorophyllLayer({ map }: { map: MLMap }) {
  const setting = useStore(chlorophyllOverlay)
  const retry = useStore(chlorophyllRetry)
  return <GibsOceanLayer map={map} id="live-chlorophyll" setting={setting} retry={retry} products={PRODUCTS} maxBack={4} beforeId={CHART_ANCHOR} status={chlorophyllStatus.set} />
}
