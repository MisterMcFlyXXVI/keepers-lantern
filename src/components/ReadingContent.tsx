import { useLayoutEffect, useRef, useState } from 'react'
import { findMaritime } from '../data/places/maritimeLandmarks'
import { LIGHTHOUSES } from '../data/lights/lighthouses'
import { vesselStore } from '../lib/vessels'
import { KeeperNote } from './ReaderTools'
import { useStore } from '../lib/persisted'
import { visitKey, visited } from '../lib/visited'
import { HorizonSightline } from './HorizonSightline'
import { PlaceCard } from './PlaceCard'
import { NationReading } from './IndigenousNationsLayer'
import { placeTitle, usePlace } from '../hooks/usePlace'
import { useModule } from '../hooks/useModule'
import { type Selection } from '../state'
import { landmarkKind } from '../utils/globalNauticalLandmarks'
import {
  selectionPosition,
} from '../utils/crossovers'
import { type Props, ReadingPlace, loadSky, loadTide, useNow } from './reading/helpers'
import { Header, Position } from './reading/parts'
import { LighthouseReading } from './reading/lights'
import { WreckReading } from './reading/wrecks'
import { PirateReading } from './reading/pirates'
import { CurrentReading, MaritimeReading } from './reading/maritime'
import { VoyageReading } from './reading/voyages'
import { AircraftReading, ShipReading, StreamReading } from './reading/live'
import { Crossovers } from './reading/crossovers'
import { OsmReading } from './reading/osm'
import { CampaignReading } from './reading/campaign'

function PointReading({ lat, lng, onSelect }: { lat: number; lng: number; onSelect: Props['onSelect'] }) {
  const now = useNow()
  const ctx = usePlace(lat, lng)
  const title = placeTitle(ctx.place.state === 'ready' ? ctx.place.value : undefined)
  return (
    <article className="flex flex-col gap-6 pb-6">
      <Header
        eyebrow={`Reading · ${now.toISOString().slice(11, 16)} UTC`}
        title={title ?? 'An Unwritten Reach'}
        lede={title ? undefined : 'A position marked by the keeper’s lantern. The chart is fixed; its stories have yet to be set in type.'}
      />
      <PlaceCard ctx={ctx} onRetry={ctx.retry} lat={lat} lon={lng} onSelect={onSelect} />
      <Position lat={lat} lon={lng} />
      <p className="font-mono text-[0.72rem] tabular-nums text-faint">
        {lat.toFixed(5)}, {(((((lng + 180) % 360) + 360) % 360) - 180).toFixed(5)}
      </p>
    </article>
  )
}

function Reading({ selection, onSelect, shipsOn }: { selection: Selection; onSelect: Props['onSelect']; shipsOn: boolean }) {
  switch (selection.kind) {
    case 'point':
      return <PointReading lat={selection.lat} lng={selection.lng} onSelect={onSelect} />
    case 'lighthouse':
      return <LighthouseReading id={selection.id} />
    case 'wreck':
      return <WreckReading id={selection.id} onSelect={onSelect} />
    case 'pirate':
      return <PirateReading id={selection.id} />
    case 'maritime':
      return <MaritimeReading id={selection.id} onSelect={onSelect} />
    case 'waypoint':
      return <VoyageReading voyageId={selection.voyageId} index={selection.index} onSelect={onSelect} />
    case 'stream':
      return <StreamReading id={selection.id} />
    case 'ship':
      return <ShipReading id={selection.id} lat={selection.lat} lng={selection.lng} shipsOn={shipsOn} />
    case 'current':
      return <CurrentReading id={selection.id} lat={selection.lat} lng={selection.lng} />
    case 'osm':
      return <OsmReading s={selection} />
    case 'aircraft':
      return <AircraftReading s={selection} onSelect={onSelect} />
    case 'campaign':
      return <CampaignReading s={selection} onSelect={onSelect} />
    case 'nation':
      return <NationReading id={selection.id} onSelect={onSelect} />
  }
}

/* ------------------------------------------------------------ wartime dispatch */

/** Which readings show the astronomical tide: coastal places always; a tapped point only near a coast. */
function tideFor(s: Selection): 'always' | 'if-coastal' | null {
  switch (s.kind) {
    case 'lighthouse':
    case 'wreck':
    case 'pirate':
    case 'waypoint':
    case 'osm':
      return 'always'
    case 'maritime':
      // Myths stand on volcano rims and headlands as well as at sea.
      return findMaritime(s.id)?.myth ? 'if-coastal' : 'always'
    case 'point':
    case 'stream':
      return 'if-coastal'
    default:
      return null
  }
}

/** Where a Horizon Sightline can be taken from, and how high the eye stands. */
function sightFrom(s: Selection): { eyeM: number; skipKey: string | null } | null {
  switch (s.kind) {
    case 'lighthouse': {
      const l = LIGHTHOUSES.find((x) => x.id === s.id)
      return l ? { eyeM: l.focalPlaneM ?? l.heightM ?? 20, skipKey: `lighthouse:${l.id}` } : null
    }
    case 'osm': {
      if (s.layer === 'wreck') return null
      if (s.layer === 'landmark') {
        const h = parseFloat(s.tags.ele ?? '')
        const k = landmarkKind(s.tags)
        if (k === 'hazard' || k === 'strait' || k === 'lock') return null
        return { eyeM: Number.isFinite(h) && h > 0 ? Math.min(h + 10, 2000) : k === 'fort' ? 15 : 3, skipKey: `osm:${s.id}` }
      }
      const raw = s.layer === 'lighthouse' ? (s.tags['seamark:light:height'] ?? s.tags.height) : s.tags.ele
      const h = parseFloat(raw ?? '')
      return { eyeM: Number.isFinite(h) && h > 0 ? Math.min(h, 2000) : s.layer === 'lighthouse' ? 15 : 2, skipKey: `osm:${s.id}` }
    }
    case 'point':
    case 'pirate':
      return { eyeM: 2, skipKey: null }
    default:
      return null
  }
}

/**
 * The brass "Charted" stamp on a featured place, voyage leg or landmark: its
 * first-explored date, or "Newly charted" when this is the first opening.
 */
function ChartedStamp({ selection }: { selection: Selection }) {
  const log = useStore(visited)
  const key = visitKey(selection)
  // Read once, before this opening is logged, to tell a return visit from a first.
  const [before] = useState(() => (key ? visited.get()[key] : undefined))
  if (!key || !log[key]) return null
  const date = new Date(before ?? log[key]).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
  return (
    <div className="pointer-events-none flex justify-end">
      <span
        role="note"
        aria-label={before ? `Explored on ${date}` : 'Newly explored: added to your Atlas Progress'}
        className="kl-stamp inline-flex -rotate-3 items-center gap-1.5 rounded-md border-2 border-double px-2 py-0.5 font-mono text-[0.58rem] uppercase tracking-[0.16em]"
      >
        <span aria-hidden="true">✦</span>
        {before ? `Explored · ${date}` : 'Newly explored'}
      </span>
    </div>
  )
}

/** The scrolling pane that holds the reading (bottom sheet or side panel). */
function scrollPane(node: HTMLElement | null) {
  let pane = node?.parentElement ?? null
  while (pane && !/(auto|scroll)/.test(getComputedStyle(pane).overflowY)) pane = pane.parentElement
  return pane
}

export function ReadingContent(props: Props) {
  const { selection, onSelect, shipsOn } = props
  const root = useRef<HTMLDivElement>(null)
  // A moving ship keeps one reading; anything else is a new reading per selection.
  const readingId = !selection ? null : selection.kind === 'ship' ? `ship:${selection.id}` : JSON.stringify(selection)
  // A new reading opens at its top: the marker's own story first, the tide and sky below it.
  useLayoutEffect(() => {
    if (readingId) scrollPane(root.current)?.scrollTo({ top: 0 })
  }, [readingId])
  if (!selection) {
    return (
      <div className="flex flex-col gap-2 py-1">
        <span className="kl-eyebrow">The atlas awaits</span>
        <p className="font-serif text-[1.02rem] italic leading-relaxed text-muted">
          Touch a lantern, a wreck, a voyage stop, a camera — or any sea, shore or summit — to open its reading.
        </p>
      </div>
    )
  }
  const at = selectionPosition(selection, vesselStore.get)
  const sight = sightFrom(selection)
  // A moving ship only asks again for its place when it crosses into a new tenth of a degree.
  const fix = placeKey(at)
  return (
    <ReadingPlace.Provider value={fix}>
    <div ref={root} className="flex flex-col gap-1 pb-6">
      <ChartedStamp key={visitKey(selection) ?? 'none'} selection={selection} />
      {/* 1–2. Header, narrative, specs and gallery */}
      <Reading key={selection.kind === 'ship' ? `ship:${selection.id}` : undefined} selection={selection} onSelect={onSelect} shipsOn={shipsOn} />
      {/* 3. Place, physiography and historic sovereignty (a bare point carries it inside its reading) */}
      {fix && selection.kind !== 'point' && <ReadingLocation lat={fix.lat} lon={fix.lon} />}
      {/* 4. Nearby landmarks, lights and wrecks */}
      <div className="h-2" />
      <Crossovers {...props} selection={selection} />
      <div className="h-5" />
      <KeeperNote selection={selection} />
      {/* 5. The live instruments last: horizon sightline, tide, sky, moon and cloud */}
      {at && sight && (
        <div className="mt-6">
          <HorizonSightline
            key={JSON.stringify(selection)}
            lat={at.lat}
            lon={at.lon}
            defaultEyeM={sight.eyeM}
            skipKey={sight.skipKey}
            onSelect={props.onCrossover}
          />
        </div>
      )}
      {at && (
        <div className="mt-6">
          <Instruments selection={selection} lat={at.lat} lon={at.lon} />
        </div>
      )}
    </div>
    </ReadingPlace.Provider>
  )
}

/** The place card for any reading: waters, country, features, sovereignty and Wikipedia's history. */
function ReadingLocation({ lat, lon }: { lat: number; lon: number }) {
  const ctx = usePlace(lat, lon)
  return (
    <div className="mb-6">
      <PlaceCard ctx={ctx} onRetry={ctx.retry} lat={lat} lon={lon} />
    </div>
  )
}

/** The tide gauge and the Sky & Sea inspector, loaded on first use. */
function Instruments({ selection, lat, lon }: { selection: Selection; lat: number; lon: number }) {
  const sky = useModule(loadSky)
  const tide = useModule(loadTide)
  const key = JSON.stringify(selection)
  const want = tideFor(selection)
  if (!sky || (want && !tide)) {
    return <div className="h-40 animate-pulse rounded-xl border border-hairline bg-accent-soft/40" aria-label="Loading the instruments…" />
  }
  return (
    <>
      {want && tide && <tide.TideGaugeCard key={key} lat={lat} lon={lon} coastalOnly={want === 'if-coastal'} />}
      <sky.SkyInspector key={key} selection={selection} lat={lat} lon={lon} />
    </>
  )
}

/** A stable context value: a moving ship's clock only changes zone, not every fix. */
const places = new Map<string, { lat: number; lon: number }>()
function placeKey(at: { lat: number; lon: number } | null | undefined) {
  if (!at) return null
  const k = `${at.lat.toFixed(1)},${at.lon.toFixed(1)}`
  let v = places.get(k)
  if (!v) {
    v = { lat: at.lat, lon: at.lon }
    if (places.size > 500) places.clear()
    places.set(k, v)
  }
  return v
}
