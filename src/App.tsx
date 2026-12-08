import type { Map as MLMap, PaddingOptions } from 'maplibre-gl'
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AtlasLayers } from './components/AtlasLayers'
import { CompassRose } from './components/CompassRose'
import { BottomSheet, type SheetSnap } from './components/BottomSheet'
import { ChartLayer } from './components/ChartLayer'
import { SumnerLineLayer } from './components/SumnerLineLayer'
import { SkyOverlayGate } from './components/SkyOverlayGate'
import { SightlineLayer } from './components/SightlineLayer'
import { OsmLayers } from './components/OsmLayers'
import { OceanCurrentsLayer } from './components/OceanCurrentsLayer'
import { LiveCurrentsLayer } from './components/LiveCurrentsLayer'
import { SstLayer } from './components/SstLayer'
import { ChlorophyllLayer } from './components/ChlorophyllLayer'
import { OwmMapLayer } from './components/OwmMapLayer'
import { currentsOpacity } from './lib/scienceOverlays'
import { currentsOn } from './lib/currents'
import { VesselRadarDrawer } from './components/VesselRadarDrawer'
import { FollowPill } from './components/FollowPill'
import { NauticalLandmarksLayer } from './components/NauticalLandmarksLayer'
import { WondersLayer } from './components/WondersLayer'
import { TradeRoutesLayer } from './components/TradeRoutesLayer'
import { HurricanesLayer } from './components/HurricanesLayer'
import { WartimeLayer } from './components/WartimeLayer'
import { exitCampaign, startCampaign } from './lib/wartime'
import { CampaignScrubberBar } from './components/CampaignControls'
import { NoaaWrecksLayer } from './components/NoaaWrecksLayer'
import { LiveAircraftLayer } from './components/LiveAircraftLayer'
import { AviationLayer } from './components/AviationLayer'
import { defaultLayerSwitches } from './data/catalogRegistry'
import { CloudLayer, type CloudStatus } from './components/CloudLayer'
import { LiveSunlightLayer } from './components/LiveSunlightLayer'
import { TimeZonesLayer } from './components/TimeZonesLayer'
import { HistoricBordersLayer, HistoricTerritoryBanner } from './components/HistoricBordersLayer'
import { IndigenousHomelandsCard, IndigenousNationsLayer } from './components/IndigenousNationsLayer'
import { indigenousOn } from './utils/indigenousNations'
import { HistoricYearScrubberBar } from './components/HistoricEraSlider'
import { ChartSuggestion } from './components/ChartSuggestion'
import { WelcomeCard } from './components/WelcomeCard'
import { OnThisDayCard } from './components/OnThisDayCard'
import { DesktopControlBar, MobileControlBar, type AtlasControls } from './components/ControlBar'
import type { DiscoverStatus } from './components/ChartWorkbench'
import { ChartPlaque, type ChartMode } from './components/ChartPlaque'
import { Globe, type LngLat } from './components/Globe'
import { LiveShipsLayer, type ShipStatus } from './components/LiveShipsLayer'
import { RadarLayer, type RadarStatus } from './components/RadarLayer'
import { ReadingDrawer } from './components/ReadingDrawer'
import { ReadingFrame } from './components/ReadingFrame'
import { ReaderSettings, SaveTreasureButton } from './components/ReaderTools'
import { SavedTreasures } from './components/SavedTreasures'
import type { SearchPick } from './components/GlobalSearch'
import { setViewGetter, type Treasure } from './lib/treasures'
import { Spyglass } from './components/Spyglass'
import { CHART_COLLECTIONS, HISTORIC_CHARTS, allmapsChart, chartRegion, chartYear, type ChartEntry, type ChartRegion, type HistoricChart } from './data/maps/historicCharts'
import { VOYAGES } from './data/voyages/voyages'
import { useMediaQuery } from './hooks/useMediaQuery'
import { discoverAllmaps, fetchAllmapsMeta, type AllmapsMeta } from './lib/allmaps'
import { checkChart, type ChartHealth } from './lib/chartHealth'
import { safeSetItem, useStore } from './lib/persisted'
import { ConnectionBanner } from './components/ConnectionBanner'
import { StorageNotice } from './components/StorageNotice'
import { SeamarkWatch } from './components/SeamarkWatch'
import { dismissWelcome, welcomed } from './lib/welcome'
import { BASE_MAPS, WAYBACK_RELEASE, type BaseMapId } from './lib/basemaps'
import { fetchWaybackReleaseDate } from './lib/weather'
import { vesselStore } from './lib/vessels'
import { selectionPosition } from './utils/crossovers'
import { describeSelection } from './utils/describe'
import { dividers, placeDividerPoint } from './lib/dividers'
import { mapHandle, setFramePadding, sheetRequest } from './lib/mapHandle'
import { BrassDividersTool } from './components/BrassDividersTool'
import { cameraPadding, hiddenByPanel, NO_PADDING } from './lib/cameraPadding'
import { TOURS, tourById, tourOfTheWeek, type Tour } from './data/tours/voyageOfTheWeek'
import { GuidedVoyage } from './components/GuidedVoyage'
import { DedicationBar } from './components/DedicationBar'
import { ReleaseUpdateCard } from './components/ReleaseUpdateCard'
import { InstallBanner, InstallGuideModal } from './components/InstallAppGuide'
import { AntiqueStyleLayer, WorldSkinLayer, WorldSkinPlaque } from './components/WorldSkin'
import { dropLiveMap, vectorSkin } from './lib/vintageSkins'
import { dropInView, inViewMaps, inViewOn, scanInView } from './lib/inViewMaps'
import { AllmapsFootprintLayer } from './components/AllmapsFootprintLayer'
import { detailLine, mapDetails, resolveMapDetails, type AllmapsHit } from './utils/allmapsDiscovery'
import { PREF_APPLIED_EVENT, PREF_CHANGED_EVENT, startVaultSync } from './utils/vaultSync'
import { worldSkin, type WorldSkin } from './lib/worldSkins'
import { surprisePick } from './lib/surprise'
import { markVisited, visitKey } from './lib/visited'
import { selectionKey, type AtlasLayerState, type PirateEra, type Selection, type WeatherState } from './state'
import { historicalSkyRequest } from './lib/skyOverlays'
import { storiesReady } from './lib/stories'

// The reading panel (encyclopedia text, galleries, sky and tide cards) is the
// largest piece of UI and is not needed to draw the globe: it loads on first use.
// Its long texts arrive separately (lib/stories), so it waits for them too.
const ReadingContent = lazy(() => Promise.all([import('./components/ReadingContent'), storiesReady()]).then(([m]) => ({ default: m.ReadingContent })))

export type Theme = 'night' | 'vellum'

const THEME_COLOR: Record<Theme, string> = { night: '#0B131E', vellum: '#F4EFE6' }

function useStoredState<T extends string>(key: string, fallback: T, allowed: readonly T[]) {
  const [value, setValue] = useState<T>(() => {
    let stored: T | null = null
    try {
      stored = localStorage.getItem(key) as T | null
    } catch {
      /* storage blocked */
    }
    return stored && allowed.includes(stored) ? stored : fallback
  })
  const firstWrite = useRef(true)
  useEffect(() => {
    const initial = firstWrite.current
    firstWrite.current = false
    let stored: string | null = null
    try {
      stored = localStorage.getItem(key)
    } catch {
      /* storage blocked */
    }
    if (stored === value) return
    safeSetItem(key, value)
    // A change the reader made (not the default written on a first visit): Device Sync
    // stamps it and carries it to other devices.
    if (!initial) window.dispatchEvent(new CustomEvent(PREF_CHANGED_EVENT, { detail: key }))
  }, [key, value])
  // A setting pulled from another device.
  useEffect(() => {
    const onApplied = (e: Event) => {
      if (!(e as CustomEvent<string[]>).detail.includes(key)) return
      const stored = localStorage.getItem(key) as T | null
      if (stored && allowed.includes(stored)) setValue(stored)
    }
    window.addEventListener(PREF_APPLIED_EVENT, onApplied)
    return () => window.removeEventListener(PREF_APPLIED_EVENT, onApplied)
  }, [key, allowed])
  return [value, setValue] as const
}

/** Room around a chart fitted to the view: the panel's padding plus a margin. */
function chartPadding(p: PaddingOptions): PaddingOptions {
  const m = 40
  return { top: (p.top ?? 0) + m, bottom: (p.bottom ?? 0) + m, left: (p.left ?? 0) + m, right: (p.right ?? 0) + m }
}

export default function App() {
  const isDesktop = useMediaQuery('(min-width: 768px)')

  const [theme, setTheme] = useStoredState<Theme>('kl.theme', 'night', ['night', 'vellum'])
  const [baseMap, setBaseMap] = useStoredState<BaseMapId>(
    'kl.basemap',
    'satellite',
    BASE_MAPS.map((b) => b.id),
  )
  const [sepia, setSepia] = useState(false)
  const [waybackDate, setWaybackDate] = useState<string | null>(null)
  const [baseTrouble, setBaseTrouble] = useState<BaseMapId | null>(null)
  const [weather, setWeather] = useState<WeatherState>({
    clouds: { on: false, opacity: 0.55 },
    radar: { on: false, opacity: 0.8 },
    seamarks: { on: false, opacity: 1 },
  })
  const [radarStatus, setRadarStatus] = useState<RadarStatus>({ state: 'off' })
  const [cloudStatus, setCloudStatus] = useState<CloudStatus>({ state: 'off' })
  const [radarPlaying, setRadarPlaying] = useState(false)
  const [terminator, setTerminator] = useState(true)
  const [shipsOn, setShipsOn] = useState(false)
  const [shipStatus, setShipStatus] = useState<ShipStatus | null>(null)
  const [radarOpen, setRadarOpen] = useState(false)
  const [followId, setFollowId] = useState<string | null>(null)
  // Turning the radar off also ends any follow.
  const setRadarOn = useCallback((on: boolean) => {
    setShipsOn(on)
    if (!on) setFollowId(null)
  }, [])

  const [map, setMap] = useState<MLMap | null>(null)
  useEffect(() => mapHandle.set(map), [map])
  // Every switch's starting state comes from the catalog registry (data/catalogRegistry).
  const [layers, setLayers] = useState<AtlasLayerState>(() => ({
    ...defaultLayerSwitches(),
    voyages: Object.fromEntries(VOYAGES.map((v) => [v.id, v.id === 'beagle'])),
  }))
  const [pirateMode, setPirateModeRaw] = useState(false)
  const [pirateEra, setPirateEra] = useState<PirateEra>('all')
  const [panelOpen, setPanelOpen] = useState(false)
  const [suggestOpen, setSuggestOpen] = useState(false)

  const [chartId, setChartId] = useState<string | null>(null)
  const [chartOpacity, setChartOpacity] = useState(0.85)
  const [chartMode, setChartMode] = useState<ChartMode>('fade')
  const [regionStatus, setRegionStatus] = useState<Partial<Record<ChartRegion, DiscoverStatus>>>({})
  const [allmapsMeta, setAllmapsMeta] = useState<Record<string, AllmapsMeta>>({})
  const [chartHealth, setChartHealth] = useState<Record<string, ChartHealth>>({})
  const [chartTrouble, setChartTrouble] = useState<string | null>(null)
  // Charts found near the view with "Discover Period Charts Near View", kept for the visit.
  const [discovered, setDiscovered] = useState<HistoricChart[]>([])
  const [discoverStatus, setDiscoverStatus] = useState<DiscoverStatus>({ state: 'idle' })
  const allCharts = useMemo(() => [...HISTORIC_CHARTS, ...discovered], [discovered])

  const [selection, setSelection] = useState<Selection | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [view, setView] = useState<'reading' | 'treasures'>('reading')
  const [snap, setSnap] = useState<SheetSnap>('peek')
  const welcomeSeen = useStore(welcomed)

  // Device Sync: pull on load and on returning to the tab, push after changes (off without Supabase settings).
  useEffect(() => startVaultSync(), [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme])
  }, [theme])

  // Exact date of the Wayback archive plate, once someone opens it.
  useEffect(() => {
    if (baseMap !== 'archive' || waybackDate) return
    fetchWaybackReleaseDate(WAYBACK_RELEASE).then((d) => d && setWaybackDate(d))
  }, [baseMap, waybackDate])

  // Learn titles and extents of the Allmaps charts from their annotations.
  useEffect(() => {
    for (const c of HISTORIC_CHARTS) {
      if (!c.allmapsId) continue
      const id = c.allmapsId
      fetchAllmapsMeta(id).then((meta) => setAllmapsMeta((m) => ({ ...m, [id]: meta })))
    }
    resolveMapDetails(HISTORIC_CHARTS.flatMap((c) => (c.allmapsId ? [{ id: c.allmapsId }] : [])))
    // Check every chart once; any that cannot be reached is left off the list.
    // Staggered, so the tile servers are not asked for a dozen images at once.
    const timers = HISTORIC_CHARTS.map((c, i) =>
      window.setTimeout(() => {
        checkChart(c).then((h) => {
          setChartHealth((m) => ({ ...m, [c.id]: h }))
          if (h === 'failed') setChartId((cur) => (cur === c.id ? null : cur))
        })
      }, i * 250),
    )
    return () => timers.forEach((t) => window.clearTimeout(t))
  }, [])

  // Real titles, dates and collections read from Allmaps maps' IIIF manifests.
  const details = useStore(mapDetails)
  const charts = useMemo(
    () =>
      allCharts.filter((c) => chartHealth[c.id] !== 'failed').map((c): ChartEntry => {
        const meta = c.allmapsId ? allmapsMeta[c.allmapsId] : undefined
        const d = c.allmapsId ? details[c.allmapsId] : undefined
        const bounds = c.bounds ?? meta?.bounds
        const displayTitle = d?.title ?? meta?.title ?? d?.placeTitle ?? c.title
        const line = d && (d.collection || d.creator) ? detailLine({ ...d, date: undefined }, meta?.archive) : ''
        return {
          ...c,
          displayTitle,
          bounds,
          region: bounds ? chartRegion(bounds) : null,
          year: c.year ?? d?.date ?? chartYear(displayTitle),
          archive: line ? `${line} · via Allmaps` : meta?.archive ? `${meta.archive} · via Allmaps` : c.archive,
        }
      }),
    [allCharts, allmapsMeta, chartHealth, details],
  )
  const activeChart = charts.find((c) => c.id === chartId) ?? null

  // A chart whose tiles stop arriving is put away with a note, never left broken on the globe.
  const onChartFail = useCallback((id: string, title: string) => {
    setChartHealth((m) => ({ ...m, [id]: 'failed' }))
    if (id.startsWith('allmaps-')) dropInView(id.slice('allmaps-'.length))
    setChartId((cur) => (cur === id ? null : cur))
    setChartTrouble(title)
  }, [])

  // The panel as the camera code last saw it; updated at once by select(), so a
  // flight started in the same tap uses the snap point the sheet is moving to.
  const snapRef = useRef(snap)
  const drawerOpenRef = useRef(drawerOpen)
  useEffect(() => {
    snapRef.current = snap
    drawerOpenRef.current = drawerOpen
  }, [snap, drawerOpen])

  // Keep the camera's padding in step with the panel. Closing eases the globe back to
  // the centre of the screen. Opening or dragging the sheet slides the selected place
  // into view if the panel would cover it; otherwise the view stays where it is. A
  // flight already under way carries its own padding and is left alone.
  useEffect(() => {
    if (!map) return
    const pad = cameraPadding(isDesktop, drawerOpen, snap)
    const now = map.getPadding()
    const same = (['top', 'bottom', 'left', 'right'] as const).every((k) => Math.abs((now[k] ?? 0) - (pad[k] ?? 0)) < 1)
    if (!drawerOpen) {
      if (!same) map.easeTo({ padding: NO_PADDING, duration: 350 })
      return
    }
    if (map.isMoving()) return
    const target = selection ? selectionPosition(selection, vesselStore.get) : null
    const box = map.getContainer()
    const w = box.clientWidth
    const h = box.clientHeight
    if (target && hiddenByPanel(map.project([target.lon, target.lat]), pad, w, h)) {
      map.easeTo({ center: [target.lon, target.lat], padding: pad, duration: 700 })
    } else if (!same) {
      // Same view, new padding: the point now in the middle of the open area becomes the centre.
      const x = (pad.left ?? 0) + (w - (pad.left ?? 0) - (pad.right ?? 0)) / 2
      const y = (pad.top ?? 0) + (h - (pad.top ?? 0) - (pad.bottom ?? 0)) / 2
      const c = map.unproject([x, y])
      const back = map.project(c)
      // Over open space (beyond the globe's edge) keep the centre and only change the padding.
      map.jumpTo(Math.hypot(back.x - x, back.y - y) < 2 ? { center: c, padding: pad } : { padding: pad })
    }
  }, [map, isDesktop, drawerOpen, snap, selection])

  /**
   * Opens a reading. Returns the camera padding for the panel as it will be, so a
   * caller that flies the camera itself keeps the place clear of the panel.
   *
   * On phones the sheet rises from peek to half. Stepping a voyage (fly to a
   * waypoint) with the sheet at full eases it to half, so the ship can be seen
   * moving to the next stop. `sheet` forces a snap point.
   */
  const select = useCallback(
    (s: Selection, fly = false, zoom?: number, sheet?: SheetSnap): PaddingOptions => {
      // With the Brass Dividers out, a tap on the globe or a pin sets a point instead of opening a reading.
      if (dividers.get().active) {
        const at = selectionPosition(s, vesselStore.get)
        if (at) placeDividerPoint({ lat: at.lat, lon: at.lon, label: s.kind === 'point' || s.kind === 'current' ? undefined : describeSelection(s).title })
        return cameraPadding(isDesktop, drawerOpenRef.current, snapRef.current)
      }
      // A current found by search or a crossover brings its overlay with it.
      if (s.kind === 'current') currentsOn.set(true)
      setSelection(s)
      setView('reading')
      setDrawerOpen(true)
      drawerOpenRef.current = true
      dismissWelcome()
      const cur = snapRef.current
      const next: SheetSnap = sheet ?? (cur === 'peek' || (cur === 'full' && fly && s.kind === 'waypoint') ? 'half' : cur)
      if (next !== cur) {
        snapRef.current = next
        setSnap(next)
      }
      const padding = cameraPadding(isDesktop, true, next)
      const target = selectionPosition(s, vesselStore.get)
      if (fly && map && target) {
        map.easeTo({
          center: [target.lon, target.lat],
          duration: zoom ? 1600 : 900,
          padding,
          ...(zoom ? { zoom: Math.max(map.getZoom(), zoom) } : {}),
        })
      }
      return padding
    },
    [map, isDesktop],
  )

  // On phones, taking out the Brass Dividers lowers the sheet to peek so the globe is free to tap.
  useEffect(
    () =>
      dividers.subscribe(() => {
        if (!dividers.get().active || isDesktop || snapRef.current === 'peek') return
        snapRef.current = 'peek'
        setSnap('peek')
      }),
    [isDesktop],
  )

  // A reading can ask for the globe (the Sumner line, the tide's place): on phones the sheet drops to peek.
  useEffect(() => {
    setFramePadding((s) => cameraPadding(isDesktop, drawerOpenRef.current, s ?? snapRef.current))
    return sheetRequest.subscribe(() => {
      const r = sheetRequest.get()
      if (!r || isDesktop || snapRef.current === r.snap) return
      snapRef.current = r.snap
      setSnap(r.snap)
    })
  }, [isDesktop])

  const currentsShown = useStore(currentsOn)
  const currentsAlpha = useStore(currentsOpacity)
  const selectCurrent = useCallback((id: string, lng: number, lat: number) => void select({ kind: 'current', id, lng, lat }), [select])

  // A Historic World Chart skin and a regional chart are never on the globe together: one plaque at a time.
  const skin = useStore(worldSkin)
  const vectorStyle = useStore(vectorSkin)
  const wrapSkin = useCallback(
    (s: WorldSkin | null) => {
      worldSkin.set(s)
      // A gallery chart lies on the vintage globe, drawn in the built-in style nearest its
      // date, which shows through any tile Allmaps cannot draw.
      if (s?.gallery) {
        vectorSkin.set(s.gallery.style)
        setBaseMap('antique')
      }
      if (!s) return
      setChartId(null)
      // Stand back far enough to see the whole chart wrapped round the globe.
      map?.easeTo({ zoom: Math.min(map.getZoom(), 1.8), pitch: 0, bearing: 0, duration: 1400 })
    },
    [map, setBaseMap],
  )
  const onSkinFail = useCallback(
    (id: string) => {
      const failed = worldSkin.get()
      dropLiveMap(id)
      if (failed?.id !== id) return
      worldSkin.set(null)
      // Its tiles will not load: the built-in period style stands in for it.
      if (failed.gallery) {
        vectorSkin.set(failed.gallery.style)
        setBaseMap('antique')
      }
    },
    [setBaseMap],
  )

  const flyToChart = useCallback(
    async (id: string) => {
      worldSkin.set(null)
      setChartId(id)
      setChartTrouble(null)
      setSuggestOpen(false)
      setChartOpacity((o) => (o < 0.15 ? 0.85 : o))
      const chart = allCharts.find((c) => c.id === id)
      if (!chart || !map) return
      const bounds = chart.bounds ?? (chart.allmapsId ? (await fetchAllmapsMeta(chart.allmapsId)).bounds : undefined)
      if (bounds) {
        map.fitBounds(
          [
            [bounds[0], bounds[1]],
            [bounds[2], bounds[3]],
          ],
          { padding: chartPadding(cameraPadding(isDesktop, drawerOpenRef.current, snapRef.current)), duration: 2200, maxZoom: 13 },
        )
      }
    },
    [map, isDesktop, allCharts],
  )

  /**
   * Asks Allmaps for period charts over some points and adds the ones whose tiles
   * load. Throws only when Allmaps could not be reached for any point.
   */
  const discoverAt = useCallback(
    async (points: [number, number][], subtitle: string) => {
      const results = await Promise.allSettled(points.map(([lon, lat]) => discoverAllmaps(lon, lat, 6)))
      if (results.every((r) => r.status === 'rejected')) throw new Error('Allmaps unreachable')
      const ids = [...new Set(results.flatMap((r) => (r.status === 'fulfilled' ? r.value : [])))]
      const known = new Set(allCharts.map((c) => c.allmapsId).filter(Boolean))
      const fresh = ids.filter((id) => !known.has(id)).slice(0, 16).map(allmapsChart)
      const healthy: HistoricChart[] = []
      await Promise.all(
        fresh.map(async (c) => {
          const [h, meta] = await Promise.all([checkChart(c), fetchAllmapsMeta(c.allmapsId!)])
          setAllmapsMeta((m) => ({ ...m, [c.allmapsId!]: meta }))
          if (h !== 'failed') healthy.push({ ...c, subtitle })
        }),
      )
      setDiscovered((d) => [...d, ...healthy.filter((c) => !d.some((x) => x.id === c.id))])
      resolveMapDetails(healthy.map((c) => ({ id: c.allmapsId! })))
      return { found: ids.length, added: healthy.length }
    },
    [allCharts],
  )

  /** "Discover Period Charts Near View": charts over the centre of the view. */
  const discoverCharts = useCallback(async () => {
    if (!map) return
    const { lng, lat } = map.getCenter()
    setDiscoverStatus({ state: 'loading' })
    try {
      setDiscoverStatus({ state: 'done', ...(await discoverAt([[lng, lat]], 'Discovered near your view · Allmaps')) })
    } catch {
      setDiscoverStatus({ state: 'error' })
    }
  }, [map, discoverAt])

  /** One-tap regional query: charts over a collection's old ports. */
  const searchRegion = useCallback(
    async (region: ChartRegion) => {
      const col = CHART_COLLECTIONS.find((c) => c.id === region)
      if (!col) return
      setRegionStatus((m) => ({ ...m, [region]: { state: 'loading' } }))
      try {
        const r = await discoverAt(col.queries, `From the ${col.title} archives · Allmaps`)
        setRegionStatus((m) => ({ ...m, [region]: { state: 'done', ...r } }))
      } catch {
        setRegionStatus((m) => ({ ...m, [region]: { state: 'error' } }))
      }
    },
    [discoverAt],
  )

  /** "Historical Maps in View (Allmaps)": every map over the centre of the view. */
  const inViewShown = useStore(inViewOn)
  const inView = useStore(inViewMaps)
  const scanView = useCallback(() => {
    if (!map) return
    const { lng, lat } = map.getCenter()
    void scanInView(lng, lat, map.getZoom())
  }, [map])
  /** Lays a listed map over the globe as the active chart (the camera stays put). */
  const pickInView = useCallback((h: AllmapsHit) => {
    const chart: HistoricChart = { ...allmapsChart(h.id), title: h.title, bounds: h.bounds, subtitle: 'Historical map in view · Allmaps' }
    if (h.archive) chart.archive = `${h.archive} · via Allmaps`
    setDiscovered((d) => (d.some((c) => c.id === chart.id) ? d : [...d, chart]))
    setChartHealth((m) => {
      if (m[chart.id] !== 'failed') return m
      const next = { ...m }
      delete next[chart.id]
      return next
    })
    worldSkin.set(null)
    setChartTrouble(null)
    setChartId(chart.id)
    setChartOpacity((o) => (o < 0.15 ? 0.85 : o))
  }, [])
  const fitInView = useCallback(
    (h: AllmapsHit) => {
      map?.fitBounds(
        [
          [h.bounds[0], h.bounds[1]],
          [h.bounds[2], h.bounds[3]],
        ],
        { padding: chartPadding(cameraPadding(isDesktop, drawerOpenRef.current, snapRef.current)), duration: 1800, maxZoom: 13 },
      )
    },
    [map, isDesktop],
  )

  const setPirateMode = (v: boolean) => {
    setPirateModeRaw(v)
    setSuggestOpen(v && !chartId)
  }

  useEffect(() => {
    if (!suggestOpen) return
    const t = window.setTimeout(() => setSuggestOpen(false), 20_000)
    return () => window.clearTimeout(t)
  }, [suggestOpen])

  // The wartime campaign's own camera moves keep the place clear of the open panel.
  const wartimePadding = useCallback(() => cameraPadding(isDesktop, drawerOpenRef.current, snapRef.current), [isDesktop])

  // ---- Voyage of the Week: a narrated tour across the globe ----------------------
  const weekTour = useMemo(() => tourOfTheWeek(), [])
  const [tourId, setTourId] = useState(weekTour.id)
  const tour = tourById(tourId) ?? weekTour
  const [tourStop, setTourStop] = useState<number | null>(null)
  const tourSeq = useRef(0)
  const goTour = useCallback(
    (i: number, which?: Tour) => {
      const t = which ?? tour
      const stop = t.stops[i]
      if (!stop) return
      const seq = ++tourSeq.current
      historicalSkyRequest.set(stop.historicalSky ? selectionKey(stop.selection) : null)
      if (which) setTourId(which.id)
      setTourStop(i)
      setSuggestOpen(false)
      if (stop.voyageId) setLayers((l) => ({ ...l, voyages: { ...l.voyages, [stop.voyageId!]: true } }))
      // A wartime stop puts its campaign phase on the globe (the tour does the flying).
      if (stop.campaign) startCampaign(stop.campaign.id, stop.campaign.phase, { fly: false })
      const padding = select(stop.selection, false, undefined, isDesktop ? undefined : 'half')
      const chartReady = stop.chart && charts.some((c) => c.id === stop.chart!.id)
      if (stop.chart && chartReady) {
        flyToChart(stop.chart.id)
        setChartOpacity(stop.chart.opacity)
      } else {
        const pos = selectionPosition(stop.selection, vesselStore.get)
        const at = stop.center ? { lon: stop.center[0], lat: stop.center[1] } : pos
        if (map && at) map.flyTo({ center: [at.lon, at.lat], zoom: stop.zoom, duration: 2600, padding, essential: true })
      }
      if (stop.chartNear) {
        // No listed chart covers this stop: look for a regional Allmaps map over it.
        const near = stop.chartNear
        void discoverAllmaps(near.lon, near.lat, 6)
          .then(async (ids) => {
            for (const id of ids) {
              if (tourSeq.current !== seq) return
              const meta = await fetchAllmapsMeta(id).catch(() => null)
              const b = meta?.bounds
              if (!b || b[2] - b[0] > 25 || b[3] - b[1] > 20) continue
              if (near.lon < b[0] || near.lon > b[2] || near.lat < b[1] || near.lat > b[3]) continue
              if (tourSeq.current !== seq) return
              const chart = allmapsChart(id)
              pickInView({ ...chart, id, title: meta?.title ?? 'Antique chart · Allmaps', archive: meta?.archive, bounds: b, area: (b[2] - b[0]) * (b[3] - b[1]), placeholder: false })
              setChartOpacity(near.opacity)
              return
            }
          })
          .catch(() => {
            /* Allmaps unreachable: the stop simply has no chart. */
          })
      }
      if (stop.showSky) {
        // Scroll only the reading pane (scrollIntoView would also shift the page under the globe),
        // and keep the chart near the top for a few seconds while the place card above it fills in.
        let tries = 0
        let lastTop = -1
        const started = Date.now()
        const toSky = () => {
          const el = document.querySelector('svg[aria-label^="Sky chart"]')
          let pane = el?.parentElement ?? null
          while (pane && !/(auto|scroll)/.test(getComputedStyle(pane).overflowY)) pane = pane.parentElement
          if (!el || !pane) {
            if (++tries < 20) window.setTimeout(toSky, 200)
            return
          }
          // The reader has scrolled away: leave the pane alone.
          if (lastTop >= 0 && Math.abs(pane.scrollTop - lastTop) > 4) return
          const top = el.getBoundingClientRect().top - pane.getBoundingClientRect().top + pane.scrollTop
          lastTop = Math.min(pane.scrollHeight - pane.clientHeight, Math.max(0, Math.round(top - 64)))
          pane.scrollTo({ top: lastTop })
          if (Date.now() - started < 5000) window.setTimeout(toSky, 400)
        }
        window.setTimeout(toSky, 900)
      }
    },
    [tour, select, isDesktop, charts, flyToChart, map, setLayers, pickInView],
  )
  const endTour = useCallback(() => {
    if (tour.stops.some((st) => st.campaign)) exitCampaign()
    tourSeq.current++
    historicalSkyRequest.set(null)
    setTourStop(null)
  }, [tour])
  const tourCard =
    tourStop !== null ? (
      <GuidedVoyage
        tour={tour}
        tours={TOURS}
        weekTourId={weekTour.id}
        index={tourStop}
        onGo={goTour}
        onPickTour={(id) => {
          const t = tourById(id)
          if (t) goTour(0, t)
        }}
        onClose={endTour}
        onLaunchVoyage={(id) => {
          endTour()
          setLayers((l) => ({ ...l, voyages: { ...l.voyages, [id]: true } }))
          select({ kind: 'waypoint', voyageId: id, index: 0 }, true)
        }}
        compact={!isDesktop}
      />
    ) : null

  // ---- Saved Treasures ----------------------------------------------------------
  const treasuresOpen = drawerOpen && view === 'treasures'
  const toggleTreasures = () => {
    if (treasuresOpen) {
      setView('reading')
      if (!selection) setDrawerOpen(false)
      return
    }
    dismissWelcome()
    setView('treasures')
    setDrawerOpen(true)
    setSnap((cur) => (cur === 'peek' ? 'half' : cur))
  }

  // A treasure is saved with the camera and any chart laid over the globe.
  useEffect(() => {
    setViewGetter(() =>
      map ? { zoom: map.getZoom(), bearing: map.getBearing(), pitch: map.getPitch(), chartId } : { zoom: 6, chartId },
    )
  }, [map, chartId])

  /** Flies to a saved treasure's camera, restores its chart and opens its reading. */
  const openTreasure = useCallback(
    (t: Treasure) => {
      const padding = select(t.selection)
      if (t.chartId && charts.some((c) => c.id === t.chartId)) {
        setChartId(t.chartId)
        setChartOpacity((o) => (o < 0.15 ? 0.85 : o))
      }
      map?.flyTo({
        center: [t.camera.lng, t.camera.lat],
        zoom: t.camera.zoom,
        bearing: t.camera.bearing ?? map.getBearing(),
        // Always flat: a treasure saved in the old tilted lantern-room view opens overhead.
        pitch: 0,
        duration: 2400,
        padding,
        essential: true,
      })
    },
    [select, charts, map],
  )

  // Every featured place, voyage leg and landmark opened goes in the Atlas Progress log.
  useEffect(() => markVisited(selection), [selection])

  /** Surprise Me: roll the globe to a place not yet explored and open its reading. */
  const onSurprise = useCallback(() => {
    const pick = surprisePick(Math.random, visitKey(selection))
    if (!pick) return
    if (pick.selection.kind === 'osm') setLayers((l) => ({ ...l, landmarks: true }))
    const padding = select(pick.selection)
    const at = selectionPosition(pick.selection, vesselStore.get)
    if (map && at) map.flyTo({ center: [at.lon, at.lat], zoom: pick.zoom, duration: 3200, curve: 1.6, padding, essential: true })
  }, [select, map, selection, setLayers])

  const onSearchPick = useCallback(
    (p: SearchPick) => {
      if (p.kind === 'treasure') return openTreasure(p.treasure)
      if (p.selection.kind === 'waypoint') {
        const id = p.selection.voyageId
        setLayers((l) => ({ ...l, voyages: { ...l.voyages, [id]: true } }))
      }
      if (p.selection.kind === 'stream') setLayers((l) => ({ ...l, livestreams: true }))
      if (p.selection.kind === 'nation') indigenousOn.set(true)
      const padding = select(p.selection)
      const at = selectionPosition(p.selection, vesselStore.get)
      if (map && at) map.flyTo({ center: [at.lon, at.lat], zoom: p.zoom, duration: 2400, padding, essential: true })
    },
    [openTreasure, select, map, setLayers],
  )

  // Passing notes ride under the control bar, so they never sit beneath an open panel.
  const noteClass = 'kl-glass mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl px-4 py-3'
  const dismissButton = (onClick: () => void) => (
    <button
      type="button"
      onClick={onClick}
      aria-label="Dismiss"
      className="kl-touch kl-focus -mr-2 inline-flex shrink-0 items-center justify-center rounded-full text-muted hover:text-ink"
    >
      ×
    </button>
  )
  const notice =
    baseTrouble && baseTrouble === baseMap ? (
      <aside role="alert" className={noteClass}>
        <p className="min-w-[15rem] flex-1 font-serif text-[0.95rem] italic text-muted">
          The {BASE_MAPS.find((b) => b.id === baseTrouble)?.label} tiles aren’t reaching this browser. The brass coastlines
          underneath are drawn offline.
        </p>
        <button
          type="button"
          onClick={() => setBaseMap('wireframe')}
          className="kl-touch kl-focus shrink-0 rounded-full border border-accent px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft"
        >
          Use Brass &amp; Slate
        </button>
        {dismissButton(() => setBaseTrouble(null))}
      </aside>
    ) : chartTrouble ? (
      <aside role="status" className={noteClass}>
        <p className="min-w-[15rem] flex-1 font-serif text-[0.95rem] italic text-muted">
          The chart “{chartTrouble}” isn’t reaching this browser just now, so the keeper has put it back in the drawer.
        </p>
        {dismissButton(() => setChartTrouble(null))}
      </aside>
    ) : null

  const controls: AtlasControls = {
    onWrapSkin: wrapSkin,
    theme,
    setTheme,
    baseMap,
    setBaseMap,
    sepia,
    setSepia,
    waybackDate,
    weather,
    setWeather,
    radarStatus,
    cloudStatus,
    radarPlaying,
    setRadarPlaying,
    terminator,
    setTerminator,
    shipsOn,
    setShipsOn: setRadarOn,
    treasuresOpen,
    onToggleTreasures: toggleTreasures,
    onSearchPick,
    shipStatus,
    onSurprise,
    onOpenRadar: () => {
      setRadarOn(true)
      setRadarOpen(true)
    },
    onOpenStream: (id) => {
      setLayers((l) => ({ ...l, livestreams: true }))
      select({ kind: 'stream', id }, true, 4)
    },
    layers,
    setLayers,
    onShowVoyage: (id) => {
      setLayers((l) => ({ ...l, voyages: { ...l.voyages, [id]: true } }))
      select({ kind: 'waypoint', voyageId: id, index: 0 }, true)
    },
    pirateMode,
    setPirateMode,
    pirateEra,
    setPirateEra,
    onPanelOpen: setPanelOpen,
    onStartVoyage: () => (tourStop === null ? goTour(0) : endTour()),
    onLaunchTour: (id) => {
      const t = tourById(id)
      if (t) goTour(0, t)
    },
    activeTourId: tourStop !== null ? tour.id : null,
    voyageActive: tourStop !== null,
    charts,
    chartId,
    flyToChart,
    clearChart: () => setChartId(null),
    chartOpacity,
    setChartOpacity,
    chartMode,
    setChartMode,
    onDiscoverCharts: discoverCharts,
    discoverStatus,
    onSearchRegion: searchRegion,
    regionStatus,
    onScanInView: scanView,
    onPickInView: pickInView,
    onFitInView: fitInView,
    activeAllmapsId: activeChart?.allmapsId ?? null,
    notice: isDesktop ? notice : (notice || tourCard) && (
      <>
        {notice}
        {tourCard}
      </>
    ),
  }

  // On a phone the welcome card and the pirate-chart suggestion span the foot of the
  // screen: while either is up, the compass rose and the install banner stand aside.
  const showWelcome = !welcomeSeen && !suggestOpen && !drawerOpen && tourStop === null
  const showSuggestion = suggestOpen && !panelOpen && tourStop === null && charts.some((c) => c.pirateNote)
  const mobileFootCard = !isDesktop && (showWelcome || showSuggestion)

  const reading = (
    <Suspense fallback={<p className="px-5 py-6 font-display text-sm italic text-ink-faint">Opening the logbook…</p>}>
      <ReadingContent
        selection={selection}
        onSelect={(s) => select(s, true)}
        onCrossover={(s) => select(s, true, 6)}
        charts={charts}
        onFlyToChart={flyToChart}
        shipsOn={shipsOn}
      />
    </Suspense>
  )
  const tools = (
    <>
      {selection && view === 'reading' && <SaveTreasureButton selection={selection} compact={!isDesktop} />}
      <ReaderSettings />
    </>
  )
  const sailTo = (sel: Selection) => void select(sel, true, sel.kind === 'waypoint' ? 5 : 6)
  const readingAt = selection ? selectionPosition(selection, vesselStore.get) : null
  const drawerBody = (
    <ReadingFrame>
      {view === 'treasures' ? (
        <SavedTreasures onOpen={openTreasure} onSail={sailTo} />
      ) : (
        <>
          {readingAt && <HistoricTerritoryBanner lat={readingAt.lat} lon={readingAt.lon} expanded={selection?.kind === 'point'} onSelect={(s) => select(s, true)} />}
          {/* A point reading has the homelands inside its place card; a nation's profile has its own. */}
          {readingAt && selection && selection.kind !== 'point' && selection.kind !== 'nation' && (
            <div className="mb-6">
              <IndigenousHomelandsCard lat={readingAt.lat} lon={readingAt.lon} onSelect={(s) => select(s, true)} />
            </div>
          )}
          {reading}
        </>
      )}
    </ReadingFrame>
  )
  const pointSelected = selection?.kind === 'point' ? { lng: selection.lng, lat: selection.lat } : null

  /** Closes the reading drawer (desktop) or sheet (phone) the same way. */
  const closeReading = () => {
    setDrawerOpen(false)
    setSelection(null)
    setView('reading')
  }

  return (
    <main className="fixed inset-0 overflow-hidden bg-bg">
      <Globe
        baseMap={baseMap}
        sepia={sepia}
        weather={weather}
        terminator={terminator}
        theme={theme}
        selected={pointSelected}
        onSelect={(p: LngLat) => select({ kind: 'point', ...p })}
        onReady={setMap}
        onBaseTrouble={setBaseTrouble}
      />

      {map && (
        <>
          <LiveSunlightLayer map={map} on={terminator} />
          <TimeZonesLayer map={map} />
          <HistoricBordersLayer map={map} />
          <IndigenousNationsLayer map={map} selection={selection} />
          <CloudLayer map={map} setting={weather.clouds} onStatus={setCloudStatus} />
          <RadarLayer map={map} setting={weather.radar} playing={radarPlaying} onStatus={setRadarStatus} />
          <LiveShipsLayer
            map={map}
            on={shipsOn}
            selectedId={selection?.kind === 'ship' ? selection.id : null}
            followId={followId}
            onFollowEnd={() => setFollowId(null)}
            onSelect={select}
            onStatus={setShipStatus}
          />
          <AtlasLayers map={map} layers={layers} pirateMode={pirateMode} pirateEra={pirateEra} selection={selection} onSelect={select} />
          <OsmLayers map={map} layers={layers} selection={selection} onSelect={select} />
          <NauticalLandmarksLayer map={map} on={layers.landmarks} selection={selection} />
          <WondersLayer map={map} on={layers.wonders} biblicalOn={layers.biblical} skyOn={layers.skyMonuments} lostCitiesOn={layers.lostCities} norseOn={layers.norseSites} selection={selection} onSelect={select} />
          <TradeRoutesLayer map={map} on={layers.tradeRoutes} selection={selection} onSelect={select} />
          <HurricanesLayer map={map} on={layers.hurricanes} selection={selection} onSelect={select} />
          <WartimeLayer map={map} selection={selection} onSelect={select} padding={wartimePadding} />
          <NoaaWrecksLayer map={map} on={layers.noaaWrecks} selection={selection} onSelect={select} />
          <LiveAircraftLayer map={map} selection={selection} onSelect={select} />
          <AviationLayer map={map} on={layers.aviation} selection={selection} onSelect={select} />
          <OceanCurrentsLayer map={map} on={currentsShown} opacity={currentsAlpha} selectedId={selection?.kind === 'current' ? selection.id : null} onSelect={selectCurrent} />
          <LiveCurrentsLayer map={map} on={currentsShown} opacity={currentsAlpha} />
          <SstLayer map={map} />
          <ChlorophyllLayer map={map} />
          <OwmMapLayer map={map} layer="wind" />
          <OwmMapLayer map={map} layer="pressure" />
          <SeamarkWatch map={map} on={weather.seamarks.on} />
          <SightlineLayer map={map} />
          <SumnerLineLayer map={map} />
          <SkyOverlayGate map={map} />
          <BrassDividersTool
            map={map}
            style={
              isDesktop
                ? { right: drawerOpen ? 468 : 20, top: 'calc(env(safe-area-inset-top, 0px) + 84px)', width: 340 }
                : { left: 12, right: 12, top: 'calc(env(safe-area-inset-top, 0px) + 66px)', maxHeight: 'calc(100dvh - var(--kl-sheet-h, 116px) - var(--kl-ded-h, 0px) - 90px)' }
            }
          />
          {skin && <WorldSkinLayer key={skin.id} map={map} skin={skin} onFail={onSkinFail} />}
          {baseMap === 'antique' && <AntiqueStyleLayer map={map} styleId={vectorStyle} />}
          {inViewShown && inView.state !== 'idle' && (
            <AllmapsFootprintLayer map={map} hits={inView.hits} activeId={activeChart?.allmapsId ?? null} />
          )}
          <ChartLayer
            map={map}
            chart={activeChart}
            bounds={activeChart?.bounds}
            opacity={chartOpacity}
            hidden={chartMode !== 'fade'}
            onFail={onChartFail}
          />
          {chartMode !== 'fade' && activeChart && (
            <Spyglass key={chartMode} map={map} chart={activeChart} bounds={activeChart.bounds} opacity={1} compact={!isDesktop} mode={chartMode} />
          )}
        </>
      )}

      {radarOpen && (
        <VesselRadarDrawer
          status={shipStatus}
          shipsOn={shipsOn}
          setShipsOn={setRadarOn}
          followId={followId}
          compact={!isDesktop}
          onClose={() => setRadarOpen(false)}
          onOpen={(v) => {
            if (!isDesktop) setRadarOpen(false)
            select({ kind: 'ship', id: v.id, lng: v.lon, lat: v.lat }, true, 7)
          }}
          onFollow={(v) => {
            setFollowId(v?.id ?? null)
            if (v && map) map.easeTo({ center: [v.lon, v.lat], zoom: Math.max(map.getZoom(), 7), duration: 1400 })
            if (v && !isDesktop) setRadarOpen(false)
          }}
        />
      )}
      {followId && shipsOn && (
        <FollowPill
          id={followId}
          onStop={() => setFollowId(null)}
          onOpen={() => {
            const v = vesselStore.get(followId)
            if (v) select({ kind: 'ship', id: v.id, lng: v.lon, lat: v.lat })
          }}
        />
      )}

      {activeChart && (isDesktop || !drawerOpen || snap !== 'full') && (
        <ChartPlaque
          chart={activeChart}
          mode={chartMode}
          compact={!isDesktop}
          onClose={() => setChartId(null)}
          style={
            isDesktop
              ? { right: drawerOpen ? 468 : 20, bottom: 'calc(var(--kl-ded-h, 0px) + 52px)', width: 340 }
              : { left: 72, right: 12, bottom: 'calc(var(--kl-bottom-h, var(--kl-ded-h, 0px)) + 12px)' }
          }
        />
      )}

      {skin && !activeChart && (isDesktop || !drawerOpen || snap !== 'full') && (
        <WorldSkinPlaque
          skin={skin}
          onClose={() => wrapSkin(null)}
          style={
            isDesktop
              ? { right: drawerOpen ? 468 : 20, bottom: 'calc(var(--kl-ded-h, 0px) + 52px)', width: 340 }
              : { left: 72, right: 12, bottom: 'calc(var(--kl-bottom-h, var(--kl-ded-h, 0px)) + 12px)' }
          }
        />
      )}

      {map && (isDesktop || !drawerOpen || snap !== 'full') && !mobileFootCard && (
        <CompassRose
          map={map}
          style={
            isDesktop
              ? {
                  // Beside, not under, the tour or welcome card in the lower left.
                  left: (tourStop !== null && !panelOpen) || (!welcomeSeen && !suggestOpen && !drawerOpen && tourStop === null) ? 436 : 20,
                  bottom: 'calc(var(--kl-ded-h, 0px) + var(--kl-attrib-h, 0px) + 20px)',
                }
              : { left: 12, bottom: 'calc(var(--kl-bottom-h, calc(var(--kl-ded-h, 0px) + var(--kl-attrib-h, 0px))) + 12px)' }
          }
        />
      )}
      {/* The year control for Historic Borders & Empires, shown whenever the borders are on. */}
      {(isDesktop || !drawerOpen || snap !== 'full') && <HistoricYearScrubberBar isDesktop={isDesktop} drawerOpen={drawerOpen} />}
      {/* While a wartime campaign is on, the Campaign Phase Scrubber takes the year bar's place. */}
      {(isDesktop || !drawerOpen || snap !== 'full') && <CampaignScrubberBar isDesktop={isDesktop} drawerOpen={drawerOpen} />}
      {showWelcome && <WelcomeCard compact={!isDesktop} />}
      {isDesktop && map && welcomeSeen && tourStop === null && !panelOpen && !suggestOpen && (
        <OnThisDayCard key={drawerOpen ? 'beside-reading' : 'free'} autoFold={drawerOpen} onSail={sailTo} style={{ left: 20, bottom: 'calc(var(--kl-ded-h, 0px) + 82px)' }} />
      )}

      {showSuggestion && (
        <ChartSuggestion
          charts={charts.filter((c) => c.pirateNote)}
          onFly={flyToChart}
          onDismiss={() => setSuggestOpen(false)}
          compact={!isDesktop}
        />
      )}

      <DedicationBar />
      <ConnectionBanner />
      <StorageNotice />
      <ReleaseUpdateCard />
      <InstallBanner hidden={drawerOpen || mobileFootCard || (!isDesktop && (!!activeChart || !!skin))} />
      <InstallGuideModal />

      {isDesktop ? (
        <>
          <DesktopControlBar {...controls} />
          {!panelOpen && tourCard}
          <ReadingDrawer
            open={drawerOpen}
            title={view === 'treasures' ? 'Saved Treasures' : 'The Reading Room'}
            tools={tools}
            onClose={closeReading}
          >
            {drawerBody}
          </ReadingDrawer>
        </>
      ) : (
        <>
          <MobileControlBar {...controls} />
          {/* Only with something to read: no empty "The atlas awaits" sheet over the globe. */}
          {drawerOpen && (
            <BottomSheet
              snap={snap}
              onSnapChange={setSnap}
              onClose={closeReading}
              header={
                <div className="flex items-center justify-between gap-1">
                  <span className="kl-eyebrow pl-2">{view === 'treasures' ? 'Saved Treasures' : 'The Reading Room'}</span>
                  <div className="flex items-center">{tools}</div>
                </div>
              }
            >
              {drawerBody}
            </BottomSheet>
          )}
        </>
      )}
    </main>
  )
}
