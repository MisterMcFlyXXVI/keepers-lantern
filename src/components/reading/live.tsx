import { useMemo, useState, useSyncExternalStore } from 'react'
import { findStream, liveEmbedUrl, STREAM_GROUPS } from '../../data/places/livestreams'
import { AVIATION_FLIGHTS, AVIATION_STOPS } from '../../data/voyages/aviationRoutes'
import { aircraftById } from '../../lib/aircraft'
import { flightLines } from '../../lib/aviation'
import { nearestOnPath } from '../../utils/crossovers'
import { compassPoint, formatAzimuth } from '../../lib/format'
import { vesselStore, type Vessel } from '../../lib/vessels'
import { useStore } from '../../lib/persisted'
import { treasures } from '../../lib/treasures'
import { CuratedLinks } from '../WreckVideoCard'
import { type Selection } from '../../state'
import { type Props, useNow } from './helpers'
import { Chapter, Header, Position, Readout } from './parts'

export function StreamReading({ id }: { id: string }) {
  // The player loads only when asked: a channel that is off the air shows YouTube's "unavailable" screen.
  const [playing, setPlaying] = useState<string | null>(null)
  const c = findStream(id)
  if (!c) return null
  const group = STREAM_GROUPS.find((g) => g.id === c.group)?.title
  const embed = liveEmbedUrl(c)
  const highlights = c.highlightsYoutubeId && /^[\w-]{11}$/.test(c.highlightsYoutubeId) ? c.highlightsYoutubeId : null
  const playingHighlights = !!highlights && playing === `${c.id}:highlights`
  return (
    <article className="flex flex-col gap-6 pb-6">
      <Header eyebrow={`Livestream · ${group}`} title={c.name} lede={c.view} />
      <div className="relative w-full overflow-hidden rounded-xl border border-line bg-[#05080E]" style={{ aspectRatio: '16 / 9' }}>
        {playingHighlights ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${highlights}?autoplay=1&rel=0`}
            title={`${c.name} highlights`}
            className="absolute inset-0 h-full w-full"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : embed && playing === c.id ? (
          <iframe
            src={embed}
            title={`${c.name} live stream`}
            className="absolute inset-0 h-full w-full"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-full border-2 border-brass/80 text-brass">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden="true">
                <rect x="3" y="7" width="12" height="10" rx="1.6" />
                <path d="M15 10.5l5-2.8v8.6l-5-2.8z" strokeLinejoin="round" />
              </svg>
            </span>
            <p className="max-w-[22rem] font-serif text-[0.95rem] italic leading-snug text-[#C9C2B3]">
              {embed
                ? `${c.provider} broadcasts on YouTube when it is live. Play the channel’s live feed here, or open the direct page below.`
                : `${c.provider} plays this camera on its own page, so it opens there with its own controls.`}
            </p>
            {embed && (
              <button
                type="button"
                onClick={() => setPlaying(c.id)}
                className="kl-touch kl-focus rounded-full border border-brass px-4 font-mono text-[0.66rem] uppercase tracking-[0.14em] text-brass hover:bg-brass/15"
              >
                ▶ Play live feed here
              </button>
            )}
            {highlights && (
              <button
                type="button"
                onClick={() => setPlaying(`${c.id}:highlights`)}
                className="kl-touch kl-focus rounded-full border border-line px-4 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-[#C9C2B3] hover:bg-brass/15"
              >
                ▶ Off the air? Watch highlights
              </button>
            )}
          </div>
        )}
      </div>
      <a
        href={c.pageUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="kl-touch kl-focus -mt-2 flex items-center justify-center gap-2 rounded-full border border-brass bg-brass px-5 font-mono text-[0.72rem] font-medium uppercase tracking-[0.14em] text-[#0B131E] hover:brightness-110"
      >
        Open Direct Stream in New Tab
        <span aria-hidden="true">↗</span>
      </a>
      {highlights && (
        <a
          href={`https://www.youtube.com/watch?v=${highlights}`}
          target="_blank"
          rel="noopener noreferrer"
          className="kl-touch kl-focus -mt-4 inline-flex items-center justify-center rounded-full border border-line px-4 font-mono text-[0.64rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft"
        >
          Expedition highlights on YouTube ↗
        </a>
      )}
      <div className="grid grid-cols-2 gap-2">
        <Readout label="Broadcaster" value={c.provider.split(' (')[0]} />
        <Readout label="Station" value={c.place} />
      </div>
      <Chapter numeral="I." title="On Watch">{c.note}</Chapter>
      {c.lore && (
        <Chapter numeral="II." title="What You’re Watching & Nearby Maritime Lore">
          {c.lore}
        </Chapter>
      )}
      {c.links && <CuratedLinks links={c.links} title="The expedition behind the camera" />}
      <Position lat={c.lat} lon={c.lon} approx={c.roaming} />
      {c.roaming && (
        <p className="-mt-4 font-serif text-[0.85rem] italic text-faint">This camera sails with its ship; the pin marks its usual waters.</p>
      )}
    </article>
  )
}

const SOURCE_LABEL: Record<Vessel['source'], string> = {
  openwaters: 'Live AIS · OpenWaters',
  aisstream: 'Live AIS · AISStream.io',
  digitraffic: 'Live AIS · Digitraffic (Finland)',
}

export function ShipReading({ id, lat, lng, shipsOn }: { id: string; lat: number; lng: number; shipsOn: boolean }) {
  const now = useNow()
  const live = useSyncExternalStore(vesselStore.subscribe, () => vesselStore.get(id))
  const [last, setLast] = useState<Vessel | undefined>(live)
  if (live && live !== last) setLast(live)
  // A ship saved in Treasures keeps a snapshot, shown once the ship itself is gone.
  const chest = useStore(treasures)
  const saved = useMemo(() => Object.values(chest).find((t) => t.selection.kind === 'ship' && t.selection.id === id), [chest, id])
  const snapshot = !live && !last ? saved?.vessel : undefined
  const v = live ?? last ?? snapshot
  if (!v) {
    return (
      <article className="flex flex-col gap-6 pb-6">
        <Header eyebrow="Vessel" title="Signal lost" lede="This vessel has dropped out of the radar picture." />
        <Position lat={lat} lon={lng} />
      </article>
    )
  }
  const age = Math.max(0, Math.round((now.getTime() - v.time) / 60000))
  return (
    <article className="flex flex-col gap-6 pb-6">
      <Header eyebrow={SOURCE_LABEL[v.source] ?? 'Vessel'} title={v.name} lede={[v.shipType, v.destination && `bound ${v.destination}`].filter(Boolean).join(' · ') || undefined} />
      {snapshot && saved && (
        <p className="-mt-3 rounded-lg border border-accent/60 px-3 py-2 font-serif text-[0.9rem] italic text-muted">
          Saved snapshot from {new Date(saved.savedAt).toISOString().slice(0, 10)}. This ship is not on the radar now, so its last saved
          position, course and route are shown.
        </p>
      )}
      <div className="grid grid-cols-2 gap-2">
        <Readout label="Speed over ground" value={v.sog !== undefined ? `${v.sog.toFixed(1)} kn` : '—'} sub={v.sog !== undefined ? `${(v.sog * 1.852).toFixed(1)} km/h` : undefined} />
        <Readout label="Course over ground" value={v.cog !== undefined ? formatAzimuth(v.cog) : '—'} sub={v.cog !== undefined ? compassPoint(v.cog) : undefined} />
        <Readout label="Heading" value={v.heading !== undefined ? formatAzimuth(v.heading) : '—'} />
        <Readout label="MMSI" value={v.mmsi ? String(v.mmsi) : '—'} />
      </div>
      <div className="rounded-lg border border-hairline px-3 py-2.5">
        <span className="kl-eyebrow">Navigational status</span>
        <p className="mt-1 font-serif text-[1rem] italic text-ink">{v.navStatus ?? 'Not reported'}</p>
        <p className="mt-1 font-mono text-[0.68rem] text-faint" aria-live="polite">
          {live
            ? age < 1
              ? 'Fix under a minute old'
              : `Fix ${age} min old`
            : snapshot
              ? `Saved fix from ${new Date(v.time).toISOString().slice(0, 16).replace('T', ' ')} UTC`
              : shipsOn
                ? 'Out of range: showing the last fix'
                : 'Radar off: showing the last fix'}
        </p>
      </div>
      <Position lat={v.lat} lon={v.lon} />
    </article>
  )
}

/* ------------------------------------------------------------ crossovers */

/** Historic flights whose course passes within this distance of a live aircraft. */
const FLIGHT_NEAR_NM = 200

/** A live aircraft from OpenSky: its flight data, and the historic flights it is retracing. */
export function AircraftReading({ s, onSelect }: { s: Extract<Selection, { kind: 'aircraft' }>; onSelect: Props['onSelect'] }) {
  const a = aircraftById.get(s.id)
  const lat = a?.lat ?? s.lat
  const lon = a?.lon ?? s.lng
  const altM = a?.altM ?? s.altM
  const speed = a?.speedKn ?? s.speedKn
  const track = a?.trackDeg ?? s.trackDeg
  const near = useMemo(
    () =>
      AVIATION_FLIGHTS.map((f) => {
        const { flown, lost } = flightLines(f)
        const path = [...flown, ...lost]
        return path.length ? { f, nm: nearestOnPath({ lat, lon }, path).nm } : null
      })
        .filter((x): x is { f: (typeof AVIATION_FLIGHTS)[number]; nm: number } => !!x && x.nm <= FLIGHT_NEAR_NM)
        .sort((x, y) => x.nm - y.nm),
    [lat, lon],
  )
  const callsign = (a?.callsign ?? s.callsign) || s.id.toUpperCase()
  return (
    <article className="flex flex-col gap-6 pb-6">
      <Header eyebrow={`Live aircraft · ${a?.country ?? s.country}`} title={callsign} lede={`ICAO ${s.id.toUpperCase()} · OpenSky Network`} />
      <div className="grid grid-cols-2 gap-2">
        <Readout label="Altitude" value={`${Math.round(altM * 3.28084).toLocaleString()} ft`} sub={`${Math.round(altM).toLocaleString()} m`} />
        <Readout label="Groundspeed" value={speed === null ? '—' : `${speed} kn`} />
        <Readout label="Heading" value={track === null ? '—' : `${formatAzimuth(track)}`} sub={track === null ? undefined : compassPoint(track)} />
        <Readout label="Origin country" value={a?.country ?? s.country ?? '—'} />
      </div>
      {near.length > 0 && (
        <section className="flex flex-col gap-2" data-flight-crossovers>
          <span className="kl-eyebrow">Retracing history · within {FLIGHT_NEAR_NM} nm of a historic flight</span>
          <ul className="flex flex-col gap-1.5">
            {near.map(({ f, nm }) => {
              const first = AVIATION_STOPS.find((x) => x.flightId === f.id)
              return (
                <li key={f.id}>
                  <button
                    type="button"
                    disabled={!first}
                    onClick={() => first && onSelect({ kind: 'maritime', id: first.id })}
                    className="kl-focus flex min-h-[44px] w-full flex-col items-start rounded-lg border border-hairline px-3 py-2 text-left hover:bg-accent-soft"
                  >
                    <span className="font-serif text-[0.98rem] text-ink">{f.name}</span>
                    <span className="font-mono text-[0.66rem] text-faint">
                      {f.span} · {f.aircraft} · course {Math.round(nm)} nm away
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      )}
      <p className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-faint">Position as last reported · not for navigation</p>
      <Position lat={lat} lon={lon} />
    </article>
  )
}
