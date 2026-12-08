import { landmarkSubtitle } from './globalNauticalLandmarks'
import { LIGHTHOUSES } from '../data/lights/lighthouses'
import { findStream } from '../data/places/livestreams'
import { MARITIME_CATEGORY_LABEL, findMaritime } from '../data/places/maritimeLandmarks'
import { FLOW_KIND_LABEL, findFlow } from '../data/earth/oceanCurrents'
import { PIRATE_SITES } from '../data/pirates/pirates'
import { SHIPWRECKS } from '../data/wrecks/shipwrecks'
import { VOYAGES } from '../data/voyages/voyages'
import { campaignSubject } from '../data/wartime/wartimeCampaigns'
import { findNation, NATION_SCOPE_LABEL } from '../data/earth/indigenousNations'
import { isWaypoint } from '../lib/curves'
import { formatDM } from '../lib/format'
import { vesselStore } from '../lib/vessels'
import type { Selection } from '../state'

/** A one-line title and subtitle for any selection, for Saved Treasures. */
export function describeSelection(s: Selection): { title: string; subtitle: string } {
  switch (s.kind) {
    case 'point': {
      const lng = ((((s.lng + 180) % 360) + 360) % 360) - 180
      return { title: `${formatDM(s.lat, 'lat')}  ${formatDM(lng, 'lon')}`, subtitle: 'Marked position' }
    }
    case 'lighthouse': {
      const l = LIGHTHOUSES.find((x) => x.id === s.id)
      return { title: l?.name ?? 'Lighthouse', subtitle: l ? `Lighthouse · ${l.place}` : 'Lighthouse' }
    }
    case 'wreck': {
      const w = SHIPWRECKS.find((x) => x.id === s.id)
      return { title: w?.name ?? 'Shipwreck', subtitle: w ? `Shipwreck · ${w.date}` : 'Shipwreck' }
    }
    case 'pirate': {
      const p = PIRATE_SITES.find((x) => x.id === s.id)
      return { title: p?.name ?? 'Pirate history', subtitle: p ? `Pirate history · ${p.era}` : 'Pirate history' }
    }
    case 'maritime': {
      const m = findMaritime(s.id)
      return { title: m?.name ?? 'Maritime history', subtitle: m ? (m.myth ? `Sea legend · ${m.myth.figures}` : `${MARITIME_CATEGORY_LABEL[m.category]} · ${m.date}`) : 'Maritime history' }
    }
    case 'waypoint': {
      const v = VOYAGES.find((x) => x.id === s.voyageId)
      const wp = v?.route.filter(isWaypoint)[s.index]
      return { title: wp?.name ?? 'Voyage stop', subtitle: v && wp ? `${v.ship} · ${wp.date}` : 'Voyage stop' }
    }
    case 'current': {
      const f = findFlow(s.id)
      return { title: f?.name ?? 'Ocean current', subtitle: f ? FLOW_KIND_LABEL[f.kind] : 'Trade winds & currents' }
    }
    case 'stream': {
      const c = findStream(s.id)
      return { title: c?.name ?? 'Livestream', subtitle: c ? `Livestream · ${c.place}` : 'Livestream' }
    }
    case 'ship': {
      const v = vesselStore.get(s.id)
      return { title: v?.name ?? 'Vessel', subtitle: 'Vessel (last fix)' }
    }
    case 'campaign': {
      const { title, subtitle } = campaignSubject(s)
      return { title, subtitle: `Dispatch · ${subtitle}` }
    }
    case 'nation': {
      const n = findNation(s.id)
      return { title: n?.name ?? 'Indigenous nation', subtitle: n ? `Indigenous nation · ${NATION_SCOPE_LABEL[n.scope]}` : 'Indigenous nation' }
    }
    case 'aircraft':
      return { title: s.callsign || s.id.toUpperCase(), subtitle: `Live aircraft · ${s.country}` }
    case 'osm': {
      if (s.layer === 'landmark') return { title: s.name ?? 'Unnamed landmark', subtitle: `${landmarkSubtitle(s.tags)} · OpenStreetMap` }
      const what = s.layer === 'lighthouse' ? 'Lighthouse' : s.layer === 'wreck' ? 'Charted wreck' : s.tags.natural === 'cape' ? 'Cape' : 'Island'
      const fallback = s.layer === 'lighthouse' ? 'Unnamed light' : s.layer === 'wreck' ? 'Unnamed wreck' : 'Unnamed island'
      return { title: s.name ?? fallback, subtitle: `${what} · OpenStreetMap` }
    }
  }
}
