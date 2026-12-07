import type { PlaceContext } from '../hooks/usePlace'
import { compassPoint } from '../lib/format'
import { NEARBY_RADIUS_NM, type PlaceFacts } from '../utils/placeContext'
import { SovereigntyStrip } from './SovereigntyStrip'
import { IndigenousHomelandsCard } from './IndigenousNationsLayer'
import type { Selection } from '../state'

const WATER_LABEL: Record<string, string> = {
  ocean: 'Ocean',
  sea: 'Sea',
  strait: 'Strait',
  gulf: 'Gulf',
  bay: 'Bay',
  channel: 'Channel',
  sound: 'Sound',
  water: 'Waters',
}

function Row({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5 border-t border-hairline py-2 first:border-t-0 first:pt-0">
      <dt className="kl-eyebrow">{label}</dt>
      <dd className="font-serif text-[1rem] leading-snug text-ink">
        {value}
        {sub && <span className="block font-serif text-[0.85rem] italic text-faint first-letter:uppercase">{sub}</span>}
      </dd>
    </div>
  )
}

function Waiting({ children }: { children: string }) {
  return <p className="font-serif text-[0.92rem] italic text-muted">{children}</p>
}

function Facts({ p }: { p: PlaceFacts }) {
  const status = p.internationalWaters
    ? p.maritimeZone
      ? `High seas within ${p.maritimeZone.name}`
      : p.waters.length
        ? 'International waters (the high seas)'
        : 'No country recorded here'
    : undefined
  return (
    <dl className="flex flex-col">
      {p.waters.map((w) => (
        <Row key={w.name} label={WATER_LABEL[w.kind]} value={w.name} sub={w.description} />
      ))}
      {p.island && <Row label="Island" value={p.island.name} sub={p.island.description} />}
      {p.country && <Row label="Country or territory" value={p.country.name} sub={p.region ? p.region.name : undefined} />}
      {p.locality && p.country && <Row label="Nearest place" value={p.locality} />}
      {status && <Row label="Sovereignty" value={status} />}
      {!p.internationalWaters && p.maritimeZone && <Row label="Maritime zone" value={p.maritimeZone.name} />}
      {p.continent && <Row label="Continent" value={p.continent} />}
    </dl>
  )
}

/** "Place, Physiography & Historic Sovereignty": the top of every tap-anywhere reading. */
export function PlaceCard({ ctx, onRetry, lat, lon, onSelect }: { ctx: PlaceContext; onRetry?: () => void; lat?: number; lon?: number; onSelect?: (s: Selection) => void }) {
  const { place, nearby, history, sovereignty } = ctx
  // Features already named under Physiography (the point is in them) are not repeated.
  const inside = new Set(place.state === 'ready' ? place.value.physiography.map((h) => `physio:${h.feature.id}`) : [])
  const nearbyList = nearby.state === 'ready' ? nearby.value.filter((f) => !inside.has(f.id)) : []
  return (
    <section aria-label="Place, physiography and historic sovereignty" className="flex flex-col gap-4 rounded-2xl border border-line px-4 py-4">
      <span className="kl-eyebrow">Place, Physiography &amp; Historic Sovereignty</span>

      {place.state === 'loading' && <Waiting>Taking a fix on this position…</Waiting>}
      {place.state === 'failed' && <Waiting>The gazetteer could not be reached just now. The position and sky below are still exact.</Waiting>}
      {place.state === 'ready' && <Facts p={place.value} />}
      {place.state === 'ready' && place.value.partial && <Waiting>Town and region names could not be read just now; the country and waters are worked out here.</Waiting>}

      {place.state === 'ready' && (place.value.physiography ?? []).length > 0 && (
        <div className="flex flex-col gap-1.5" data-physiography>
          <span className="kl-eyebrow">Physiography</span>
          <ul className="flex flex-col gap-2">
            {place.value.physiography.map((h) => (
              <li key={h.feature.id} className="flex flex-col gap-0.5">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0">
                    <span className="font-serif text-[1rem] text-ink">{h.feature.name}</span>{' '}
                    <span className="font-mono text-[0.62rem] uppercase tracking-[0.1em] text-faint">{h.feature.kind}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[0.68rem] tabular-nums text-muted">
                    {h.bearing === undefined ? (h.feature.ring ? 'within' : 'on its spine') : `${Math.round(h.distanceNm)} nm ${compassPoint(h.bearing)}`}
                  </span>
                </span>
                <span className="font-serif text-[0.88rem] italic leading-snug text-muted">{h.feature.context}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {nearbyList.length > 0 && (
        <div className="flex flex-col gap-1.5" data-nearby>
          <span className="kl-eyebrow">Within {NEARBY_RADIUS_NM} nautical miles</span>
          <ul className="flex flex-col gap-1">
            {nearbyList.map((f) => (
              <li key={f.id} className="flex items-baseline justify-between gap-3">
                <span className="min-w-0">
                  <span className="font-serif text-[1rem] text-ink">{f.name}</span>{' '}
                  <span className="font-mono text-[0.62rem] uppercase tracking-[0.1em] text-faint">{f.kind}</span>
                </span>
                <span className="shrink-0 font-mono text-[0.68rem] tabular-nums text-muted">
                  {f.distanceNm < 1 ? 'here' : `${Math.round(f.distanceNm)} nm ${compassPoint(f.bearing)}`}
                </span>
              </li>
            ))}
          </ul>
          {nearbyList.some((f) => f.source === 'physiography') && (
            <p className="font-mono text-[0.6rem] text-faint">Ranges, trenches, ridges and banks are measured to their nearest edge, from generalised outlines.</p>
          )}
          {nearbyList.some((f) => f.source === 'osm') && <p className="font-mono text-[0.6rem] text-faint">Within 20 nm, from OpenStreetMap</p>}
        </div>
      )}

      {lat !== undefined && lon !== undefined && <SovereigntyStrip lat={lat} lon={lon} />}

      {lat !== undefined && lon !== undefined && onSelect && <IndigenousHomelandsCard lat={lat} lon={lon} onSelect={onSelect} />}

      {(sovereignty.state === 'ready' && sovereignty.value.length > 0) && (
        <div className="flex flex-col gap-1.5">
          <span className="kl-eyebrow">Held by</span>
          <ol className="flex flex-col gap-1 border-l border-line pl-3">
            {sovereignty.value.map((s) => (
              <li key={`${s.name}-${s.start ?? ''}`} className="flex items-baseline justify-between gap-3">
                <span className="font-serif text-[0.98rem] text-ink">{s.name}</span>
                <span className="shrink-0 font-mono text-[0.68rem] tabular-nums text-muted">
                  {s.start !== undefined || s.end !== undefined ? `${s.start ?? '…'}–${s.end ?? 'today'}` : ''}
                </span>
              </li>
            ))}
          </ol>
          <p className="font-mono text-[0.6rem] text-faint">From Wikidata</p>
        </div>
      )}

      {history.state === 'ready' && history.value && (
        <div className="flex flex-col gap-2 border-t border-hairline pt-3">
          <span className="kl-eyebrow">{history.value.title}</span>
          {history.value.thumbnail && (
            <img
              src={history.value.thumbnail.source}
              alt={history.value.title}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="max-h-[200px] w-full rounded-lg border border-hairline object-cover"
              onError={(e) => (e.currentTarget.style.display = 'none')}
            />
          )}
          <p className="font-serif text-[1rem] leading-relaxed text-ink/90">{history.value.extract}</p>
          <p className="flex flex-wrap gap-x-3 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-faint">
            <a href={history.value.url} target="_blank" rel="noopener noreferrer" className="kl-focus text-accent hover:underline">
              Read on Wikipedia →
            </a>
            <span>Text CC BY-SA 4.0</span>
          </p>
        </div>
      )}
      {history.state === 'loading' && place.state !== 'failed' && <Waiting>Opening the history books…</Waiting>}
      {history.state === 'failed' && place.state === 'ready' && <Waiting>Wikipedia could not be reached for this place’s history just now.</Waiting>}
      {onRetry && ([place, history, sovereignty].some((p) => p.state === 'failed') || (place.state === 'ready' && place.value.partial)) && (
        <button
          type="button"
          onClick={onRetry}
          className="kl-touch kl-focus self-start rounded-full border border-line px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft"
        >
          ↻ Retry what failed
        </button>
      )}

      <p className="font-mono text-[0.6rem] leading-relaxed text-faint">
        Place names: Nominatim · © OpenStreetMap contributors (ODbL) · Seas, coasts and maritime zones are approximate, worked out here from Natural Earth · Great ranges, ridges, trenches and seas from a curated outline, approximate
      </p>
    </section>
  )
}
