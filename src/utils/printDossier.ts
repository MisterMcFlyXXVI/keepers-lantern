import { LIGHTHOUSES } from '../data/lights/lighthouses'
import { findStream } from '../data/places/livestreams'
import { MARITIME_CATEGORY_LABEL, findMaritime } from '../data/places/maritimeLandmarks'
import { MYTH_TRADITION_LABEL, voyagesThrough } from '../data/places/maritimeMyths'
import { FLOW_KIND_LABEL, findFlow } from '../data/earth/oceanCurrents'
import { PIRATE_SITES } from '../data/pirates/pirates'
import { SHIPWRECKS } from '../data/wrecks/shipwrecks'
import { VOYAGES } from '../data/voyages/voyages'
import { campaignSubject, factionLabel } from '../data/wartime/wartimeCampaigns'
import { findNation } from '../data/earth/indigenousNations'
import { clockFor, clockMode } from '../lib/clock'
import { isWaypoint } from '../lib/curves'
import { eventDateFor } from '../lib/eventDate'
import { formatDM } from '../lib/format'
import { fetchConditions, peekConditions, type Conditions } from '../lib/marineWeather'
import { readSky, tonight } from '../lib/sky'
import { readTide } from '../lib/tides'
import { treasureKey, treasures } from '../lib/treasures'
import { vesselStore } from '../lib/vessels'
import type { Selection } from '../state'
import { classifyClouds } from './cloudClassifier'
import { describeSelection } from './describe'

/**
 * The Armchair Voyage Dossier: a clean, high-contrast, printer-friendly
 * almanac page for one place or a whole collection of Saved Treasures, with
 * coordinates, the history, the vessel or light's particulars, a live
 * sky, cloud and tide summary, and the keeper's own notes.
 *
 * It opens as an on-screen proof (a white sheet over the globe) with "Print /
 * Save as PDF"; the print stylesheet in index.css prints that sheet alone.
 */

export interface DossierSection {
  heading: string
  paras: string[]
}

export interface DossierEntry {
  key: string
  eyebrow: string
  title: string
  lat: number | null
  lon: number | null
  /** "First lit 1870", "Lost 15 Apr 1912". */
  dated: string | null
  specs: [string, string][]
  sections: DossierSection[]
  notes: string
}

const paras = (t: string | undefined | null) =>
  (t ?? '')
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter(Boolean)

const spec = (rows: [string, string | number | undefined | null | false][]): [string, string][] =>
  rows.filter((r): r is [string, string | number] => r[1] !== undefined && r[1] !== null && r[1] !== false && String(r[1]).trim() !== '').map(([k, v]) => [k, String(v)])

const wrap = (lon: number) => ((((lon + 180) % 360) + 360) % 360) - 180

/** Everything the atlas holds about a selection, in printable form. */
export function dossierFor(s: Selection): DossierEntry {
  const { title, subtitle } = describeSelection(s)
  const base: DossierEntry = { key: treasureKey(s), eyebrow: subtitle, title, lat: null, lon: null, dated: null, specs: [], sections: [], notes: '' }
  const ev = eventDateFor(s)
  if (ev) base.dated = `${ev.what} ${ev.label}`
  base.notes = treasures.get()[base.key]?.notes ?? ''
  switch (s.kind) {
    case 'lighthouse': {
      const l = LIGHTHOUSES.find((x) => x.id === s.id)
      if (!l) break
      Object.assign(base, { lat: l.lat, lon: l.lon })
      base.specs = spec([
        ['Place', l.place],
        ['First lit', l.built],
        ['Tower height', l.heightM ? `${l.heightM} m` : null],
        ['Focal plane', l.focalPlaneM ? `${l.focalPlaneM} m above high water` : null],
        ['Light', l.character],
        ['Status', l.status],
      ])
      base.sections = [
        { heading: 'History of the light', paras: paras(l.story) },
        { heading: 'Wrecks & rescues', paras: paras(l.wreckLore) },
        ...(l.keepers ? [{ heading: 'The keepers', paras: paras(l.keepers) }] : []),
      ]
      break
    }
    case 'wreck': {
      const w = SHIPWRECKS.find((x) => x.id === s.id)
      if (!w) break
      Object.assign(base, { lat: w.lat, lon: w.lon })
      const v = w.specs
      base.specs = spec([
        ['Vessel', w.vessel],
        ['Date', w.date],
        ['Cause', w.cause],
        ['Depth', w.depthM ? `${w.depthM} m` : null],
        ['Position', w.approx ? 'approximate' : null],
        ['Launched', v?.launched],
        ['Builder', v?.builder],
        ['Tonnage', v?.tonnage],
        ['Length', v?.lengthM ? `${v.lengthM} m` : null],
        ['Master', v?.captain],
        ['Aboard', v?.aboard],
        ['Cargo', v?.cargo],
        ['Armament', v?.armament],
      ])
      base.sections = [
        { heading: 'The loss', paras: paras(w.narrative) },
        ...(w.discovery ? [{ heading: 'Discovery', paras: paras(w.discovery) }] : []),
      ]
      break
    }
    case 'pirate': {
      const p = PIRATE_SITES.find((x) => x.id === s.id)
      if (!p) break
      Object.assign(base, { lat: p.lat, lon: p.lon })
      base.specs = spec([
        ['Era', p.era],
        ['Figures', p.figures],
        ['Flagship', p.flagship],
        ['Years', `${p.years[0]}–${p.years[1]}`],
      ])
      base.sections = [{ heading: 'The account', paras: paras(p.narrative) }]
      break
    }
    case 'maritime': {
      const m = findMaritime(s.id)
      if (!m) break
      Object.assign(base, { lat: m.lat, lon: m.lon })
      base.eyebrow = `${MARITIME_CATEGORY_LABEL[m.category]} · ${m.place}`
      base.specs = spec([[m.dateWhat || 'Date', m.date], ...m.facts.map((f) => [f.label, f.value] as [string, string]), ['Weather', m.weather], ['Position', m.approx ? 'approximate' : null]])
      if (m.myth) {
        base.eyebrow = `${MARITIME_CATEGORY_LABEL[m.category]} · ${MYTH_TRADITION_LABEL[m.myth.tradition]} · ${m.place}`
        base.specs = spec([[m.dateWhat || 'Date', m.date], ['Primary source', m.myth.source], ...m.facts.map((f) => [f.label, f.value] as [string, string]), ['Position', m.approx ? 'approximate' : null]])
        base.sections = [
          { heading: 'In brief', paras: paras(m.lede) },
          { heading: 'The myth & classical lore', paras: [...paras(m.story), ...(m.myth.sourceNote ? [m.myth.sourceNote] : [])] },
          { heading: 'The mariner’s reality', paras: paras(m.myth.reality) },
          ...voyagesThrough(m.id).map(({ voyage: v, index }) => ({ heading: `On the mythic voyage: ${v.name}`, paras: [`Stop ${index + 1} of ${v.stops.length}: ${v.stops[index].name}. ${v.stops[index].note}`] })),
        ]
        break
      }
      base.sections = [
        { heading: 'In brief', paras: paras(m.lede) },
        { heading: 'The story', paras: paras(m.story) },
        ...(m.theories?.length ? [{ heading: 'Competing explanations', paras: m.theories.map((t) => `${t.name}. ${t.text}`) }] : []),
        ...(m.routeNote ? [{ heading: 'On the chart', paras: paras(m.routeNote) }] : []),
      ]
      break
    }
    case 'waypoint': {
      const v = VOYAGES.find((x) => x.id === s.voyageId)
      const wp = v?.route.filter(isWaypoint)[s.index]
      if (!v || !wp) break
      Object.assign(base, { lat: wp.lat, lon: wp.lon })
      base.eyebrow = `${v.name} · stop ${s.index + 1}`
      base.specs = spec([
        ['Ship', v.ship],
        ['Commander', v.commander],
        ['Voyage', v.years],
        ['Date here', wp.date],
      ])
      base.sections = [
        { heading: 'From the log (précis)', paras: paras(wp.log) },
        { heading: 'The voyage', paras: paras(v.summary) },
      ]
      break
    }
    case 'current': {
      const f = findFlow(s.id)
      Object.assign(base, { lat: s.lat, lon: s.lng })
      if (!f) break
      base.eyebrow = FLOW_KIND_LABEL[f.kind]
      base.specs = spec([
        ['Speed', f.speed],
        ['Temperature', f.temperature],
      ])
      base.sections = [
        { heading: 'Routes it carried', paras: paras(f.routes) },
        { heading: 'Chokepoints & haunts', paras: paras(f.chokepoints) },
        { heading: 'Wrecks & losses', paras: paras(f.wrecks) },
      ]
      break
    }
    case 'stream': {
      const c = findStream(s.id)
      if (!c) break
      Object.assign(base, { lat: c.lat, lon: c.lon })
      base.specs = spec([
        ['Place', c.place],
        ['Provider', c.provider],
        ['Camera page', c.pageUrl],
      ])
      base.sections = [{ heading: 'The view', paras: [...paras(c.view), ...paras(c.note)] }]
      break
    }
    case 'ship': {
      const v = vesselStore.get(s.id)
      Object.assign(base, { lat: v?.lat ?? s.lat, lon: v?.lon ?? s.lng })
      if (!v) break
      base.specs = spec([
        ['Type', v.shipType],
        ['MMSI', v.mmsi],
        ['IMO', v.imo],
        ['Call sign', v.callSign],
        ['Speed', v.sog !== undefined ? `${v.sog.toFixed(1)} kn` : null],
        ['Course', v.cog !== undefined ? `${Math.round(v.cog)}° T` : null],
        ['Status', v.navStatus],
        ['Bound for', v.destination],
        ['Fix', new Date(v.time).toISOString().slice(0, 16).replace('T', ' ') + ' UTC'],
      ])
      break
    }
    case 'osm': {
      Object.assign(base, { lat: s.lat, lon: s.lng })
      const t = s.tags
      base.specs = spec([
        ['Light', t['seamark:light:character'] ? `${t['seamark:light:character']} ${t['seamark:light:colour'] ?? ''} ${t['seamark:light:period'] ? `${t['seamark:light:period']}s` : ''}`.trim() : null],
        ['Height', t.height ? `${t.height} m` : t['seamark:light:height'] ? `${t['seamark:light:height']} m` : null],
        ['Elevation', t.ele ? `${t.ele} m` : null],
        ['Built', t.start_date ?? t.construction_date],
        ['Sunk', t['wreck:date_sunk']],
        ['Operator', t.operator],
        ['OpenStreetMap', s.id],
      ])
      if (t.description) base.sections = [{ heading: 'Description', paras: paras(t.description) }]
      break
    }
    case 'campaign': {
      const { campaign, phase, battle, zone } = campaignSubject(s)
      Object.assign(base, battle ? { lat: battle.lat, lon: battle.lon } : { lat: s.lat, lon: s.lng })
      if (!campaign || !phase) break
      base.specs = spec([
        ['Campaign', `${campaign.title} (${campaign.span})`],
        ['Phase', `${phase.dateLabel} · ${phase.title}`],
        ['Held by', zone ? `${factionLabel(campaign, zone.faction)} (${zone.controlStatus})` : null],
        ['Turning point', phase.turningPointBattle],
        ...phase.commanders.map((c): [string, string] => [`Commanders, ${factionLabel(campaign, c.faction)}`, c.names.join(', ')]),
      ])
      base.sections = [
        ...(battle ? [{ heading: 'Dispatch', paras: paras(battle.dispatch) }] : []),
        { heading: 'The theater', paras: paras(phase.strategicSummary) },
      ]
      break
    }
    case 'point': {
      Object.assign(base, { lat: s.lat, lon: s.lng })
      break
    }
    case 'nation': {
      Object.assign(base, { lat: s.lat, lon: s.lng })
      const n = findNation(s.id)
      if (!n) break
      base.specs = spec([
        ['Homeland', n.homeland],
        ['Language family', n.languageFamily],
        ['Language', n.language],
      ])
      base.sections = [
        { heading: 'The nation', paras: paras(n.lede) },
        { heading: 'Governance', paras: paras(n.governance) },
        { heading: 'Lifeways', paras: paras(n.lifeways) },
        { heading: 'Treaties & turning points', paras: n.treaties.map((t) => `${t.year} · ${t.name}: ${t.note}`) },
        { heading: 'Recognition today', paras: n.recognition.map((r) => `${r.year}: ${r.status}`) },
      ]
      break
    }
  }
  if (base.lat !== null && base.lon !== null) base.lon = wrap(base.lon)
  base.sections = base.sections.filter((x) => x.paras.length)
  return base
}

/* ------------------------------------------------------------ live almanac */

export interface LiveSummary {
  sky: string[]
  weather: string[]
  tide: string[]
}

function skySummary(lat: number, lon: number): string[] {
  const t = tonight(lat, lon)
  const sky = readSky(lat, lon, t)
  const stars = sky.stars
    .filter((s) => s.alt > 10 && s.n > 0)
    .sort((a, b) => a.mag - b.mag)
    .slice(0, 4)
    .map((s) => `${s.name} ${s.alt.toFixed(0)}° high, bearing ${String(Math.round(s.az)).padStart(3, '0')}°`)
  const planets = sky.planets.filter((p) => p.alt > 5).map((p) => p.name)
  const clock = clockFor(clockMode.get(), lat, lon)
  return [
    `Tonight from ${clock.day(t.getTime())} ${clock.hhmm(t.getTime())} (${clock.label}): the Moon ${sky.moon.phaseName.toLowerCase()}, ${Math.round(sky.moon.illumination * 100)}% lit${sky.moon.alt > 0 ? `, ${sky.moon.alt.toFixed(0)}° up` : ', below the horizon'}.`,
    `${sky.stars.filter((s) => s.alt > 0 && s.n > 0).length} of the 57 navigational stars above the horizon${stars.length ? `; brightest: ${stars.join('; ')}` : ''}.`,
    planets.length ? `Planets up: ${planets.join(', ')}.` : 'No bright planet above 5°.',
  ]
}

function weatherSummary(c: Conditions | null): string[] {
  if (!c) return ['Live weather could not be read (offline, or Open-Meteo did not answer).']
  const v = classifyClouds({
    low: c.cloudLow,
    mid: c.cloudMid,
    high: c.cloudHigh,
    total: c.cloudCover,
    pressureHpa: c.pressureHpa,
    pressureMslHpa: c.pressureMslHpa,
    humidity: c.humidity,
    weatherCode: c.weatherCode,
    precipMm: c.precipMm,
  })
  const glass = v.glass ? `barometer ${v.glass.hpa.toFixed(0)} hPa (${v.glass.word})` : null
  return [
    v.genus ? `Cloud: ${v.genus.name} (${v.genus.id}) ${v.confidence === 'likely' ? 'likely' : 'possibly'} overhead; ${Math.round(c.cloudCover)}% cover (low ${Math.round(c.cloudLow)}%, middle ${Math.round(c.cloudMid)}%, high ${Math.round(c.cloudHigh)}%).` : `Sky clear: ${Math.round(c.cloudCover)}% cover.`,
    [
      Number.isFinite(c.windKn) ? `Wind ${c.windKn.toFixed(0)} kn${Number.isFinite(c.windFrom) ? ` from ${String(Math.round(c.windFrom)).padStart(3, '0')}°` : ''}` : null,
      glass,
      Number.isFinite(c.humidity) ? `humidity ${Math.round(c.humidity)}%` : null,
    ]
      .filter(Boolean)
      .join(', ') + '.',
    ...(v.genus ? [`“${v.genus.proverbs[0].text}”`] : []),
    `Open-Meteo model estimate${c.time ? `, ${c.time.replace('T', ' ')} UTC` : ''}.`,
  ]
}

function tideSummary(lat: number, lon: number): string[] {
  const r = readTide(lat, lon)
  const clock = clockFor(clockMode.get(), lat, lon)
  const at = (t: number | undefined) => (t ? `${clock.day(t)} ${clock.hhmm(t)}` : '—')
  return [
    `${r.phase === 'spring' ? 'Spring tides' : 'Neap tides'} (Moon and Sun pulling ${r.pull.toFixed(2)}× the Moon alone); the tide is ${r.rising ? 'rising' : 'falling'}.`,
    `Astronomical high water ${at(r.nextHigh?.t)}, low water ${at(r.nextLow?.t)} (${clock.label}), drawn at the Moon’s meridian passage: each port lags this by its own interval. Not for navigation.`,
  ]
}

async function weatherFor(lat: number, lon: number): Promise<Conditions | null> {
  const hit = peekConditions(lat, lon)
  if (hit) return hit
  const ctrl = new AbortController()
  const timer = window.setTimeout(() => ctrl.abort(), 8_000)
  try {
    return await fetchConditions(lat, lon, ctrl.signal)
  } catch {
    return null
  } finally {
    window.clearTimeout(timer)
  }
}

/** The live sky, cloud and tide lines for each entry (weather fetched a few at a time). */
export async function liveSummaries(entries: DossierEntry[]): Promise<(LiveSummary | null)[]> {
  const out: (LiveSummary | null)[] = entries.map(() => null)
  let next = 0
  const worker = async () => {
    while (next < entries.length) {
      const i = next++
      const e = entries[i]
      if (e.lat === null || e.lon === null) continue
      const c = await weatherFor(e.lat, e.lon)
      out[i] = { sky: skySummary(e.lat, e.lon), weather: weatherSummary(c), tide: tideSummary(e.lat, e.lon) }
    }
  }
  await Promise.all(Array.from({ length: 3 }, worker))
  return out
}

/* ------------------------------------------------------------ the sheet */

const esc = (v: unknown) =>
  String(v ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!)

function entryHtml(e: DossierEntry, live: LiveSummary | null, n: number, total: number): string {
  const pos =
    e.lat !== null && e.lon !== null
      ? `${esc(formatDM(e.lat, 'lat'))} &nbsp; ${esc(formatDM(e.lon, 'lon'))} <span class="kl-d-dim">(${e.lat.toFixed(4)}, ${e.lon.toFixed(4)})</span>`
      : 'Position not fixed'
  const specs = e.specs.length
    ? `<table class="kl-d-specs"><tbody>${e.specs.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table>`
    : ''
  const sections = e.sections.map((s) => `<h3>${esc(s.heading)}</h3>${s.paras.map((p) => `<p>${esc(p)}</p>`).join('')}`).join('')
  const almanac = live
    ? `<div class="kl-d-almanac"><h3>Live almanac</h3>
        <h4>Sky</h4>${live.sky.map((l) => `<p>${esc(l)}</p>`).join('')}
        <h4>Cloud &amp; weather</h4>${live.weather.map((l) => `<p>${esc(l)}</p>`).join('')}
        <h4>Tide</h4>${live.tide.map((l) => `<p>${esc(l)}</p>`).join('')}
      </div>`
    : ''
  const notes = e.notes
    ? `<div class="kl-d-notes"><h3>Keeper’s notes</h3>${paras(e.notes).map((p) => `<p>${esc(p)}</p>`).join('')}</div>`
    : `<div class="kl-d-notes kl-d-blank"><h3>Keeper’s notes</h3><div class="kl-d-rule"></div><div class="kl-d-rule"></div><div class="kl-d-rule"></div></div>`
  return `<section class="kl-dossier-entry" data-dossier-entry="${esc(e.key)}">
    <div class="kl-d-eyebrow">${total > 1 ? `No. ${n} of ${total} · ` : ''}${esc(e.eyebrow)}</div>
    <h2>${esc(e.title)}</h2>
    <div class="kl-d-pos" data-dossier-position>${pos}</div>
    ${e.dated ? `<div class="kl-d-dated">${esc(e.dated)}</div>` : ''}
    ${specs}
    ${sections}
    ${almanac}
    ${notes}
  </section>`
}

const ROOT_ID = 'kl-print-root'
let restoreFocus: HTMLElement | null = null

export function closeDossier() {
  document.getElementById(ROOT_ID)?.remove()
  document.documentElement.classList.remove('kl-printing')
  window.removeEventListener('keydown', onKey, true)
  restoreFocus?.focus?.()
  restoreFocus = null
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    e.stopPropagation()
    closeDossier()
  }
}

/**
 * Opens the dossier proof for one place or a collection. The sheet appears at
 * once; the live almanac fills in as the weather arrives.
 */
export async function openDossier(selections: Selection[], heading?: string): Promise<void> {
  closeDossier()
  restoreFocus = document.activeElement as HTMLElement | null
  const entries = selections.map(dossierFor)
  const compiled = new Date()
  const root = document.createElement('div')
  root.id = ROOT_ID
  root.setAttribute('role', 'dialog')
  root.setAttribute('aria-modal', 'true')
  root.setAttribute('aria-label', 'Armchair Voyage Dossier')
  const titleText = heading ?? (entries.length === 1 ? entries[0].title : `${entries.length} places`)
  const render = (live: (LiveSummary | null)[] | null) => `
    <div class="kl-print-toolbar">
      <span class="kl-print-toolbar-title">Armchair Voyage Dossier · ${esc(titleText)}</span>
      <span class="kl-print-toolbar-status" aria-live="polite">${live ? 'Ready to print' : 'Reading the live almanac…'}</span>
      <button type="button" data-dossier-print>Print / Save as PDF</button>
      <button type="button" data-dossier-close>Close</button>
    </div>
    <article class="kl-print-doc" data-dossier-count="${entries.length}">
      <header class="kl-d-head">
        <div class="kl-d-eyebrow">Keeper’s Lantern · A Maritime, Celestial &amp; Historical Atlas</div>
        <h1>Armchair Voyage Dossier</h1>
        <div class="kl-d-dim">${esc(titleText)} · compiled ${esc(compiled.toLocaleString(undefined, { dateStyle: 'long', timeStyle: 'short' }))}${entries.length > 1 ? ` · ${entries.length} entries` : ''}</div>
      </header>
      ${entries.map((e, i) => entryHtml(e, live?.[i] ?? null, i + 1, entries.length)).join('')}
      <footer class="kl-d-foot">
        Sky computed in the browser with astronomy-engine; weather from the Open-Meteo forecast model; tide is an astronomical
        estimate, not a tide table. History from the Keeper’s Lantern atlas. Not for navigation.
      </footer>
    </article>`
  root.innerHTML = render(null)
  document.body.appendChild(root)
  document.documentElement.classList.add('kl-printing')
  window.addEventListener('keydown', onKey, true)
  root.addEventListener('click', (ev) => {
    const t = ev.target as HTMLElement
    if (t.closest('[data-dossier-close]')) closeDossier()
    else if (t.closest('[data-dossier-print]')) window.print()
  })
  ;(root.querySelector('[data-dossier-print]') as HTMLButtonElement | null)?.focus()

  const live = await liveSummaries(entries)
  // Closed or replaced while the weather was on its way.
  if (document.getElementById(ROOT_ID) !== root) return
  const scroll = root.scrollTop
  root.innerHTML = render(live)
  root.scrollTop = scroll
  root.setAttribute('data-ready', 'true')
  ;(root.querySelector('[data-dossier-print]') as HTMLButtonElement | null)?.focus()
}
