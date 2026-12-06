import type { Map as MLMap } from 'maplibre-gl'
import { useModule } from '../hooks/useModule'
import { useStore } from '../lib/persisted'
import { moonArcOn, nightSkyOn } from '../lib/skyOverlays'

const loadCelestial = () => import('./GlobeCelestialLayer')

/** Loads the globe's sky overlays (and their star catalogue) only once one is switched on. */
export function SkyOverlayGate({ map }: { map: MLMap }) {
  const moon = useStore(moonArcOn)
  const night = useStore(nightSkyOn)
  return moon || night ? <Loaded map={map} /> : null
}

function Loaded({ map }: { map: MLMap }) {
  const mod = useModule(loadCelestial)
  return mod ? <mod.GlobeCelestialLayer map={map} /> : null
}
