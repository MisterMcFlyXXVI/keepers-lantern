import { type ReactNode } from 'react'
import { type BaseMapId } from '../../lib/basemaps'
import { type AtlasLayerState, type PirateEra, type WeatherState } from '../../state'
import type { RadarStatus } from '../RadarLayer'
import type { CloudStatus } from '../CloudLayer'
import type { ShipStatus } from '../LiveShipsLayer'
import type { Theme } from '../../App'
import { type WorkbenchProps } from '../ChartWorkbench'
import { type WorldSkin } from '../../lib/worldSkins'
import { type SearchPick } from '../GlobalSearch'

export interface AtlasControls extends WorkbenchProps {
  theme: Theme
  setTheme: (t: Theme) => void
  baseMap: BaseMapId
  setBaseMap: (b: BaseMapId) => void
  sepia: boolean
  setSepia: (v: boolean) => void
  waybackDate: string | null
  weather: WeatherState
  setWeather: (fn: (w: WeatherState) => WeatherState) => void
  radarStatus: RadarStatus
  cloudStatus: CloudStatus
  radarPlaying: boolean
  setRadarPlaying: (v: boolean) => void
  terminator: boolean
  setTerminator: (v: boolean) => void
  treasuresOpen: boolean
  onToggleTreasures: () => void
  /** Wrap a Historic World Chart round the globe (null unwraps it). */
  onWrapSkin: (skin: WorldSkin | null) => void
  /** A result chosen in the search & jump bar. */
  onSearchPick: (p: SearchPick) => void
  shipsOn: boolean
  setShipsOn: (v: boolean) => void
  shipStatus: ShipStatus | null
  /** Opens the Vessel Radar Console (and turns the radar on). */
  onOpenRadar: () => void
  /** Spin the globe: fly to a random place not yet explored and open its reading. */
  onSurprise: () => void
  onOpenStream: (id: string) => void
  layers: AtlasLayerState
  setLayers: (fn: (l: AtlasLayerState) => AtlasLayerState) => void
  onShowVoyage: (voyageId: string) => void
  /** Starts a Guided Tour from its first stop. */
  onLaunchTour: (tourId: string) => void
  /** The Guided Tour now running, if any. */
  activeTourId?: string | null
  pirateMode: boolean
  setPirateMode: (v: boolean) => void
  pirateEra: PirateEra
  setPirateEra: (e: PirateEra) => void
  /** A passing note (a chart or base map that isn't reaching the browser), stacked under the bar. */
  notice?: ReactNode
  /** Told when a drop-down panel opens or closes, so floating cards can step aside. */
  onPanelOpen?: (open: boolean) => void
  /** Starts (or ends) a narrated Guided Voyage. */
  onStartVoyage?: () => void
  voyageActive?: boolean
}

/* ---------------------------------------------------------------- pieces */
