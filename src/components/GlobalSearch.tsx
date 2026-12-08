import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { LIGHTHOUSES } from '../data/lights/lighthouses'
import { MARITIME_CATEGORY_LABEL, MARITIME_LANDMARKS, type MaritimeCategory } from '../data/places/maritimeLandmarks'
import { RIVER_SYSTEMS, riverOf } from '../data/places/riverSystems'
import { isWonder, WONDER_CATEGORY_LABEL } from '../data/places/wonders'
import { MYTH_TRADITION_LABEL } from '../data/places/maritimeMyths'
import { FLOW_KIND_LABEL, OCEAN_FLOWS, flowAnchor } from '../data/earth/oceanCurrents'
import { LIVESTREAMS } from '../data/places/livestreams'
import { PIRATE_CHAPTER_LABEL, PIRATE_SITES, pirateChapter } from '../data/pirates/pirates'
import { SHIPWRECKS } from '../data/wrecks/shipwrecks'
import { VOYAGES } from '../data/voyages/voyages'
import { INDIGENOUS_NATIONS, NATION_SCOPE_LABEL } from '../data/earth/indigenousNations'
import { parseCoordinates } from '../lib/coords'
import { isWaypoint } from '../lib/curves'
import { formatDM } from '../lib/format'
import { useStore } from '../lib/persisted'
import { CATEGORY_LABEL, treasures, type Treasure } from '../lib/treasures'
import type { Selection } from '../state'
import { islandKind, worldIslands } from '../utils/globalIslands'
import { worldLighthouses } from '../utils/globalLighthouses'
import { worldWrecks } from '../utils/globalShipwrecks'
import { LANDMARK_LABEL, landmarkKind, landmarkSubtitle, worldLandmarks } from '../utils/globalNauticalLandmarks'
import type { OsmFeature } from '../lib/overpass'

export type SearchPick = { kind: 'selection'; selection: Selection; zoom: number } | { kind: 'treasure'; treasure: Treasure }

interface Result {
  key: string
  label: string
  sub: string
  tag: string
  haystack: string
  pick: SearchPick
}

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’']/g, '')
    .toLowerCase()

const MARITIME_TAG: Record<MaritimeCategory, string> = {
  battle: 'Naval battle',
  strait: 'Strait & cape',
  island: 'Island',
  observatory: 'Observatory',
  cable: 'Cable & wireless',
  museum: 'Museum & tall ship',
  mystery: 'Sea mystery',
  myth: 'Sea legend',
  'ancient-wonder': 'Ancient wonder',
  'modern-wonder': 'World wonder',
  'lost-legend': 'Lost & legendary',
  'biblical-speculated': 'Biblical site',
  'sky-monument': 'Sky monument',
  'trade-route': 'Trade route stop',
  aviation: 'Historic flight',
  hurricane: 'Historic storm',
  'lost-city': 'Lost city & oasis',
  'norse-site': 'Norse & Viking site',
  river: 'Great river',
  'deep-ocean': 'Deep ocean',
  quarantine: 'Quarantine & migration',
}
const MARITIME_WORDS: Record<MaritimeCategory, string> = {
  battle: 'battle',
  strait: 'strait cape',
  island: 'island',
  observatory: 'observatory',
  cable: 'telegraph cable wireless marconi',
  museum: 'museum tall ship',
  mystery: 'mystery ghost ship',
  myth: 'myth legend mythology folklore',
  'ancient-wonder': 'wonder wonders of the world seven ancient monument',
  'modern-wonder': 'wonder wonders of the world new seven monument landmark',
  'lost-legend': 'wonder lost legend legendary disputed monument',
  'biblical-speculated': 'biblical bible sacred holy land speculated old testament exodus',
  'sky-monument': 'archaeoastronomy astronomy solstice equinox alignment megalith observatory sky',
  'trade-route': 'trade route caravan spice silk incense tin waystation port',
  aviation: 'aviation flight aircraft airship zeppelin flying boat clipper airfield transatlantic transpacific polar pilot',
  'lost-city': 'lost city ancient capital ruins archaeology silk road caravan oasis sahara',
  'norse-site': 'norse viking vikings saga rune runestone thing althing fortress emporium jomsvikings scandinavia',
  hurricane: 'hurricane storm tempest typhoon gale noreaster nor’easter cyclone weather',
  river: 'river rivers delta inland waterway port steamboat barge navigation basin',
  'deep-ocean': 'deep ocean trench abyss hadal vent hydrothermal canyon blue hole seafloor geology submersible depth',
  quarantine: 'quarantine lazaretto lazzaretto immigration immigrant emigrant migration gateway plague cholera typhus inspection station',
}

/** Everything the bar can find, built once (plus the reader's treasures and loaded islands). */
function staticIndex(): Result[] {
  const out: Result[] = []
  for (const l of LIGHTHOUSES)
    out.push({ key: `l:${l.id}`, label: l.name, sub: l.place, tag: 'Lighthouse', haystack: `${l.name} ${l.place} lighthouse`, pick: { kind: 'selection', selection: { kind: 'lighthouse', id: l.id }, zoom: 8 } })
  for (const w of SHIPWRECKS)
    out.push({ key: `w:${w.id}`, label: w.name, sub: `Shipwreck · ${w.date}`, tag: 'Shipwreck', haystack: `${w.name} ${w.vessel} ${w.date} ${w.specs?.captain ?? ''} wreck`, pick: { kind: 'selection', selection: { kind: 'wreck', id: w.id }, zoom: 7 } })
  for (const p of PIRATE_SITES)
    out.push({ key: `p:${p.id}`, label: p.name, sub: `${PIRATE_CHAPTER_LABEL[pirateChapter(p)]} · ${p.era}`, tag: 'Pirates', haystack: `${p.name} ${p.era} ${p.figures} ${p.flagship ?? ''} ${PIRATE_CHAPTER_LABEL[pirateChapter(p)]} pirate`, pick: { kind: 'selection', selection: { kind: 'pirate', id: p.id }, zoom: 6 } })
  for (const v of VOYAGES) {
    const stops = v.route.filter(isWaypoint)
    out.push({
      key: `v:${v.id}`,
      label: v.name,
      sub: `${v.ship} · ${v.years}`,
      tag: 'Voyage',
      haystack: `${v.name} ${v.ship} ${v.commander} ${v.years} voyage`,
      pick: { kind: 'selection', selection: { kind: 'waypoint', voyageId: v.id, index: 0 }, zoom: 4 },
    })
    stops.forEach((wp, i) =>
      out.push({
        key: `v:${v.id}:${i}`,
        label: wp.name,
        sub: `${v.ship} · ${wp.date}`,
        tag: 'Voyage stop',
        haystack: `${wp.name} ${v.ship}`,
        pick: { kind: 'selection', selection: { kind: 'waypoint', voyageId: v.id, index: i }, zoom: 6 },
      }),
    )
  }
  for (const m of MARITIME_LANDMARKS)
    out.push({
      key: `m:${m.id}`,
      label: m.name,
      sub: m.myth ? `${m.myth.figures} · ${MYTH_TRADITION_LABEL[m.myth.tradition]}` : `${MARITIME_CATEGORY_LABEL[m.category]} · ${m.date}`,
      tag: MARITIME_TAG[m.category],
      haystack: `${m.name} ${m.place} ${m.date}${m.category === 'river' ? ` ${riverOf(m.id)?.name ?? ''}` : ''} ${m.facts.map((f) => f.value).join(' ')} ${(m.theories ?? []).map((t) => t.name).join(' ')} ${MARITIME_CATEGORY_LABEL[m.category]} ${MARITIME_WORDS[m.category]}${m.myth ? ` ${m.myth.figures} ${m.myth.source} ${MYTH_TRADITION_LABEL[m.myth.tradition]} ${m.lede}` : ''}${isWonder(m) ? ` ${WONDER_CATEGORY_LABEL[m.category]} ${m.lede}${m.tradition ? ` ${m.tradition.source}` : ''}` : ''}`,
      pick: { kind: 'selection', selection: { kind: 'maritime', id: m.id }, zoom: isWonder(m) ? m.zoom : m.category === 'observatory' || m.category === 'museum' ? 11 : 6 },
    })
  // A great river by name: opens its delta & mouth, with the river line.
  for (const r of RIVER_SYSTEMS)
    out.push({
      key: `r:${r.id}`,
      label: r.name,
      sub: `Great river · ${r.lengthKm.toLocaleString('en-GB')} km to the ${r.mouthSea.split(',')[0]}`,
      tag: 'Great river',
      haystack: `${r.name} river ${r.sourceRegion} ${r.mouthSea} ${r.countries} ${r.historicVessels.join(' ')} ${r.notableHazard} delta basin waterway`,
      pick: { kind: 'selection', selection: { kind: 'maritime', id: r.stops[0] }, zoom: 4 },
    })
  for (const f of OCEAN_FLOWS) {
    const at = flowAnchor(f)
    out.push({
      key: `c:${f.id}`,
      label: f.name,
      sub: `${FLOW_KIND_LABEL[f.kind]} · ${f.speed.split(';')[0]}`,
      tag: f.kind === 'wind' || f.kind === 'calm' ? 'Wind belt' : 'Ocean current',
      haystack: `${f.name} ${FLOW_KIND_LABEL[f.kind]} current wind trade clipper`,
      pick: { kind: 'selection', selection: { kind: 'current', id: f.id, lng: at.lon, lat: at.lat }, zoom: 3 },
    })
  }
  for (const n of INDIGENOUS_NATIONS)
    out.push({
      key: `n:${n.id}`,
      label: n.name,
      sub: `${NATION_SCOPE_LABEL[n.scope]} · ${n.languageFamily}`,
      tag: 'Indigenous nation',
      haystack: `${n.name} ${(n.altNames ?? []).join(' ')} ${n.homeland} ${n.languageFamily} ${n.language ?? ''} ${n.treaties.map((t) => t.name).join(' ')} indigenous native nation tribe first nations homeland territory`,
      pick: { kind: 'selection', selection: { kind: 'nation', id: n.id, lng: n.center[0], lat: n.center[1] }, zoom: n.zoom },
    })
  for (const c of LIVESTREAMS)
    out.push({ key: `s:${c.id}`, label: c.name, sub: `Livestream · ${c.place}`, tag: 'Livestream', haystack: `${c.name} ${c.place} ${c.provider} camera webcam`, pick: { kind: 'selection', selection: { kind: 'stream', id: c.id }, zoom: 7 } })
  return out
}

/** Named OpenStreetMap lighthouses, wrecks, islands and capes loaded on the map so far. */
// `_loaded` names what has been loaded, so the index is rebuilt when it changes.
function osmIndex(_loaded: string): Result[] {
  const out: Result[] = []
  const add = (layer: 'lighthouse' | 'wreck' | 'island' | 'landmark', f: OsmFeature, tag: string, sub: string, words: string) => {
    if (!f.name) return
    out.push({
      key: `o:${layer}:${f.id}`,
      label: f.name,
      sub: `${sub} · OpenStreetMap`,
      tag,
      haystack: `${f.name} ${words}`,
      pick: { kind: 'selection', selection: { kind: 'osm', layer, id: f.id, lng: f.lon, lat: f.lat, name: f.name, tags: f.tags }, zoom: 9 },
    })
  }
  for (const f of worldLighthouses.features()) add('lighthouse', f, 'Lighthouse', 'Charted light', 'lighthouse light')
  for (const f of worldWrecks.features()) add('wreck', f, 'Shipwreck', 'Charted wreck', 'wreck shipwreck')
  for (const f of worldLandmarks.features()) {
    const k = landmarkKind(f.tags)
    if (k) add('landmark', f, LANDMARK_LABEL[k], landmarkSubtitle(f.tags), `${LANDMARK_LABEL[k]} landmark port fort harbour reef`)
  }
  for (const f of worldIslands.features()) {
    const cape = islandKind(f.tags) === 'cape'
    add('island', f, cape ? 'Cape' : 'Island', cape ? 'Cape' : 'Island', 'island cape')
  }
  return out
}

function score(r: Result, q: string): number {
  const label = fold(r.label)
  if (label === q) return 0
  if (label.startsWith(q)) return 1
  if (label.split(/[\s—–-]+/).some((w) => w.startsWith(q))) return 2
  if (label.includes(q)) return 3
  const words = q.split(/\s+/).filter(Boolean)
  const hay = fold(`${r.label} ${r.haystack}`)
  if (words.every((w) => hay.includes(w))) return 4
  return -1
}

interface Props {
  onPick: (p: SearchPick) => void
  onClose: () => void
}

/** The search & jump bar: treasures, the atlas's own entries, loaded islands, and raw coordinates. */
export function GlobalSearch({ onPick, onClose }: Props) {
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const chest = useStore(treasures)
  const base = useMemo(() => staticIndex(), [])
  // OpenStreetMap features arrive as the map loads them; search what has been loaded so far.
  const islandsV = useSyncExternalStore(worldIslands.subscribe, worldIslands.version)
  const lightsV = useSyncExternalStore(worldLighthouses.subscribe, worldLighthouses.version)
  const wrecksV = useSyncExternalStore(worldWrecks.subscribe, worldWrecks.version)
  const landmarksV = useSyncExternalStore(worldLandmarks.subscribe, worldLandmarks.version)
  const loaded = `${islandsV}:${lightsV}:${wrecksV}:${landmarksV}`
  const osm = useMemo(() => osmIndex(loaded), [loaded])

  useEffect(() => {
    input.current?.focus()
  }, [])

  const results = useMemo((): Result[] => {
    const query = fold(q.trim())
    if (!query) return []
    const out: Result[] = []
    const at = parseCoordinates(q)
    if (at) {
      out.push({
        key: 'coords',
        label: `${formatDM(at.lat, 'lat')}  ${formatDM(at.lon, 'lon')}`,
        sub: 'Fly to this position and read it',
        tag: 'Coordinates',
        haystack: '',
        pick: { kind: 'selection', selection: { kind: 'point', lat: at.lat, lng: at.lon }, zoom: 8 },
      })
    }
    const treasureResults: Result[] = Object.values(chest).map((t) => ({
      key: `t:${t.key}`,
      label: t.title,
      sub: `${CATEGORY_LABEL[t.category]} · ${t.subtitle}`,
      tag: 'Treasure',
      haystack: `${t.notes} ${t.subtitle}`,
      pick: { kind: 'treasure', treasure: t },
    }))
    const ranked = [...treasureResults, ...base, ...osm]
      .map((r, i) => ({ r, s: score(r, query), i }))
      .filter((x) => x.s >= 0)
      // Treasures first among equals: they are the reader's own.
      .sort((a, b) => a.s - b.s || Number(b.r.tag === 'Treasure') - Number(a.r.tag === 'Treasure') || a.i - b.i)
      .slice(0, 12)
      .map((x) => x.r)
    return [...out, ...ranked]
  }, [q, chest, base, osm])

  const choose = (r: Result | undefined) => {
    if (!r) return
    onPick(r.pick)
  }

  const shown = Math.min(active, Math.max(0, results.length - 1))
  return (
    <div className="flex flex-col gap-2" role="search">
      <div className="flex items-center gap-2 rounded-full border border-line px-3 focus-within:border-accent">
        <span aria-hidden="true" className="font-mono text-[0.7rem] text-faint">
          /
        </span>
        <input
          ref={input}
          value={q}
          onChange={(e) => {
            setQ(e.target.value)
            setActive(0)
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault()
              setActive((a) => Math.min(a + 1, results.length - 1))
            } else if (e.key === 'ArrowUp') {
              e.preventDefault()
              setActive((a) => Math.max(a - 1, 0))
            } else if (e.key === 'Enter') {
              e.preventDefault()
              choose(results[shown])
            } else if (e.key === 'Escape') {
              e.preventDefault()
              onClose()
            }
          }}
          type="search"
          role="combobox"
          aria-expanded={results.length > 0}
          aria-controls="kl-search-results"
          aria-activedescendant={results[shown] ? `kl-sr-${shown}` : undefined}
          aria-label="Search the atlas or type coordinates"
          placeholder="Lighthouse, wreck, voyage, pirate, island… or 35.22, -75.52"
          className="min-h-[44px] w-full bg-transparent font-serif text-[1.02rem] text-ink outline-none placeholder:italic placeholder:text-faint"
        />
      </div>
      {q.trim() && results.length === 0 && (
        <p className="px-2 font-serif text-[0.92rem] italic text-muted">
          Nothing by that name. Try a lighthouse, a wreck, a voyage, a pirate, or a position such as 41.93, -69.98.
        </p>
      )}
      {results.length > 0 && (
        <ul id="kl-search-results" role="listbox" aria-label="Search results" className="flex flex-col">
          {results.map((r, i) => (
            // Options are plain list items (no nested buttons): focus stays in the box and
            // aria-activedescendant points at the highlighted one; a tap or click picks it.
            <li
              key={r.key}
              id={`kl-sr-${i}`}
              role="option"
              aria-selected={i === shown}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(r)}
              className={`flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-left ${i === shown ? 'bg-accent-soft' : ''}`}
            >
              <span className="flex min-w-0 flex-col">
                <span className="truncate font-serif text-[1rem] text-ink">{r.label}</span>
                <span className="truncate font-serif text-[0.82rem] italic text-muted">{r.sub}</span>
              </span>
              <span className={`shrink-0 font-mono text-[0.56rem] uppercase tracking-[0.12em] ${r.tag === 'Treasure' ? 'text-accent' : 'text-faint'}`}>{r.tag}</span>
            </li>
          ))}
        </ul>
      )}
      <p className="px-2 font-mono text-[0.58rem] text-faint">↑ ↓ to choose · Enter to fly there · Esc to close</p>
    </div>
  )
}
