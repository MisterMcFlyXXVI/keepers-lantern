import type { Livestream, StreamGroup } from './types'

/**
 * Fourteen curated maritime livestreams.
 *
 * Every link points at a broadcaster's or a long-running host's own page, as
 * found in December 2026. Webcams come and go, and most hosts forbid framing
 * their players, so no embed address is invented here. A stream can play inside
 * the reading drawer when it has an `embedUrl` the broadcaster publishes for
 * embedding, or a `youtubeChannelId`, which gives YouTube's channel-level live
 * player (it follows the channel's current broadcast, so it does not break when
 * a stream is restarted under a new video). The player loads only when the
 * reader asks for it, and every entry keeps its direct page link (checked by
 * auditLivestreams below).
 */

/** The most resilient player for a stream: its own embed, else the channel's live feed. */
export function liveEmbedUrl(c: Livestream): string | null {
  if (c.embedUrl) return c.embedUrl
  if (c.youtubeChannelId && /^UC[\w-]{22}$/.test(c.youtubeChannelId))
    return `https://www.youtube.com/embed/live_stream?channel=${c.youtubeChannelId}`
  return null
}

/** Problems with the list: every stream needs an https page link and a sane embed. Empty means all is well. */
export function auditLivestreams(list: Livestream[] = LIVESTREAMS): string[] {
  const problems: string[] = []
  const ids = new Set<string>()
  for (const c of list) {
    if (ids.has(c.id)) problems.push(`${c.id}: duplicate id`)
    ids.add(c.id)
    try {
      if (new URL(c.pageUrl).protocol !== 'https:') problems.push(`${c.id}: page link is not https`)
    } catch {
      problems.push(`${c.id}: page link is not a URL`)
    }
    if (c.embedUrl && !c.embedUrl.startsWith('https://')) problems.push(`${c.id}: embed is not https`)
    if (c.youtubeChannelId && !/^UC[\w-]{22}$/.test(c.youtubeChannelId)) problems.push(`${c.id}: channel ID is not a YouTube channel ID`)
    if (!Number.isFinite(c.lat) || !Number.isFinite(c.lon) || Math.abs(c.lat) > 90) problems.push(`${c.id}: bad position`)
  }
  return problems
}
export const STREAM_GROUPS: { id: StreamGroup; title: string }[] = [
  { id: 'fixed', title: 'Fixed Harbor & Lighthouse Cams' },
  { id: 'shipboard', title: 'Active Shipboard & Expedition Cams' },
]

export const LIVESTREAMS: Livestream[] = [
  // --- Fixed Harbor & Lighthouse Cams -------------------------------------
  {
    id: 'port-miami',
    name: 'Port Miami',
    group: 'fixed',
    place: 'Biscayne Bay, Florida',
    lat: 25.7745,
    lon: -80.1705,
    provider: 'PTZtv (via Mangolink)',
    pageUrl: 'https://www.mangolinkworld.com/webcams/transport/ships-port-miami.html',
    view: 'Panorama over Biscayne Bay and the cruise berths of Dodge Island.',
    note: 'PTZtv’s pan-tilt-zoom camera tracks arriving and departing cruise ships. PTZtv forbids re-streaming, so watch it at the source.',
  },
  {
    id: 'solent-calshot',
    name: 'Solent Ships · Calshot',
    group: 'fixed',
    place: 'Southampton Water, England',
    lat: 50.8185,
    lon: -1.3077,
    provider: 'Camsecure',
    pageUrl: 'https://camsecure.co.uk/solent_webcam_calshot.html',
    view: 'Looking across the mouth of Southampton Water to the Solent.',
    note: 'The Solent Ships YouTube channel took down its Southampton camera; this long-running Calshot cam watches the same deep-water channel.',
  },
  {
    id: 'soo-locks',
    name: 'Soo Locks',
    group: 'fixed',
    place: 'Sault Ste. Marie, Michigan',
    lat: 46.5034,
    lon: -84.3522,
    provider: 'SkylineWebcams',
    pageUrl: 'https://www.skylinewebcams.com/webcam/united-states/michigan/sault-ste-marie/soo-locks.html',
    view: 'Thousand-foot lake freighters stepping between Lake Superior and Lake Huron.',
    note: 'The locks close each winter, from mid-January to late March, for maintenance; the freighters return with the spring.',
  },
  {
    id: 'key-west',
    name: 'Key West Harbor',
    group: 'fixed',
    place: 'Mallory Square, Florida Keys',
    lat: 24.5594,
    lon: -81.8078,
    provider: 'Florida Keys & Key West (official tourism)',
    pageUrl: 'https://visitfloridakeys.com/webcams/key-west/',
    view: 'The Mallory Square docks, cruise arrivals and the famous sunset crowd.',
    note: 'The official visitor site lists several harbour cams, including the rotating tower camera above the Shipwreck Museum.',
  },
  {
    id: 'portland-head-cam',
    name: 'Portland Head Light',
    group: 'fixed',
    place: 'Cape Elizabeth, Maine',
    lat: 43.6229,
    lon: -70.2075,
    provider: 'Mangolink',
    pageUrl: 'https://www.mangolinkworld.com/webcams/scenery/portland-head-lighthouse.html',
    view: 'Casco Bay from the rocks beside the light: ships bound for Portland pass close in.',
    note: 'Some cameras here look out from the lighthouse grounds, so the tower itself may be out of frame.',
  },
  {
    id: 'rotterdam',
    name: 'Port of Rotterdam',
    group: 'fixed',
    place: 'Nieuwe Waterweg & Maasvlakte, Netherlands',
    lat: 51.9786,
    lon: 4.0581,
    provider: 'Port of Rotterdam (official)',
    pageUrl: 'https://portofrotterdam.com/en/experience-online/webcams',
    view: 'Europe’s largest port: the main entrance channel and the Maasvlakte container terminals.',
    note: 'The port authority’s page maps its public cameras; choose one to open its live picture.',
  },
  {
    id: 'boston-light-cam',
    name: 'Boston Light',
    group: 'fixed',
    place: 'Little Brewster Island, Massachusetts',
    lat: 42.3277,
    lon: -70.8898,
    provider: 'National Park Service (official)',
    pageUrl: 'https://www.nps.gov/boha/learn/photosmultimedia/webcams.htm',
    view: 'America’s oldest light station and the approaches to Boston Harbor.',
    note: 'The Coast Guard installed public webcams on Little Brewster Island; the park service links them here.',
    links: [
      { label: 'The islands and Boston Light', host: 'Boston Harbor Islands (NPS)', url: 'https://www.nps.gov/boha' },
    ],
  },
  {
    id: 'kiel',
    name: 'Port of Kiel',
    group: 'fixed',
    place: 'Kiel Fjord, Germany',
    lat: 54.3166,
    lon: 10.1405,
    provider: 'Port of Kiel (official)',
    pageUrl: 'https://portofkiel.com/webcam-en.html',
    view: 'Schwedenkai: Baltic ferries to Gothenburg and Oslo, and summer cruise ships.',
    note: 'A short sail from the Kiel Canal, the world’s busiest artificial waterway.',
  },
  {
    id: 'dublin',
    name: 'Dublin Port',
    group: 'fixed',
    place: 'Liffey mouth, Ireland',
    lat: 53.3464,
    lon: -6.1955,
    provider: 'Dublin Port Company (official)',
    pageUrl: 'https://dublinport.ie/webcam',
    view: 'Irish Sea ferries and container ships turning in the Liffey basin.',
    note: 'The port’s own camera, beside the Poolbeg chimneys.',
  },

  // --- Active Shipboard & Expedition Cams ----------------------------------
  {
    id: 'nautilus',
    name: 'E/V Nautilus',
    group: 'shipboard',
    place: 'Pacific Ocean (current season)',
    lat: 19.6,
    lon: -156.6,
    roaming: true,
    provider: 'Ocean Exploration Trust · Nautilus Live',
    pageUrl: 'https://nautiluslive.org',
    // EVNautilus on YouTube (@evnautilus). The ID was found through a public mirror of
    // the channel and could not be opened from the build machine: confirm it at
    // youtube.com/@evnautilus/about before relying on it. A wrong ID only shows
    // YouTube's "unavailable" player; the direct link below it always works.
    youtubeChannelId: 'UC1KOOWHthbQVXH2kZue3_xA',
    // Highlights video supplied by the owner (not reachable from the build sandbox),
    // offered for the weeks when the ship is between expeditions.
    highlightsYoutubeId: 'U7R1oabhpPM',
    view: 'ROV dives on the deep seafloor, narrated live by the science team aboard.',
    note: 'Streams run during expeditions, around the clock. Between seasons the ship is in port and the page shows highlights.',
    links: [
      { label: 'Expeditions and dive archive', host: 'Ocean Exploration Trust', url: 'https://oceanexplorationtrust.org' },
    ],
  },
  {
    id: 'okeanos',
    name: 'NOAA Ship Okeanos Explorer',
    group: 'shipboard',
    place: 'Home port: Honolulu, Hawai‘i',
    lat: 21.3069,
    lon: -157.8664,
    roaming: true,
    provider: 'NOAA Ocean Exploration (official)',
    pageUrl: 'https://oceanexplorer.noaa.gov/livestreams/',
    view: 'Deep-sea ROV video, seafloor mapping and deck cameras from America’s ship for ocean exploration.',
    note: 'The livestream page shows the ship’s status: at sea it carries several camera feeds; in port it shows a holding card.',
    links: [
      { label: 'Expeditions and dive archive', host: 'NOAA Ocean Exploration', url: 'https://oceanexplorer.noaa.gov' },
    ],
  },
  {
    id: 'okeanos-cam2',
    name: 'Okeanos Explorer · Camera 2',
    group: 'shipboard',
    place: 'Central Pacific',
    lat: 21.2,
    lon: -158.1,
    roaming: true,
    provider: 'NOAA Ocean Exploration (official)',
    pageUrl: 'https://oceanexplorer.noaa.gov/livestreams/camera2.html',
    view: 'The second ROV feed: usually the wide view from the camera sled during dives.',
    note: 'Only live when the ship is on an expedition.',
    links: [
      { label: 'Expeditions and dive archive', host: 'NOAA Ocean Exploration', url: 'https://oceanexplorer.noaa.gov' },
    ],
  },
  {
    id: 'north-sea-ferry',
    name: 'North Sea Ferry Bow Cam',
    group: 'shipboard',
    place: 'Norwegian coast · MS Nordkapp',
    lat: 62.47,
    lon: 6.15,
    roaming: true,
    provider: 'Hurtigruten (via Cruising Earth)',
    pageUrl: 'https://www.cruisingearth.com/ship-webcams/hurtigruten/ms-nordkapp',
    view: 'Looking ahead from the coastal ferry as she works the fjords and the open North Sea coast.',
    note: 'No public bow camera on the Newcastle or Harwich ferries could be found, so this is the Norwegian coastal express. Its picture refreshes every few minutes.',
  },
  {
    id: 'polarlys',
    name: 'MS Polarlys Bridge Cam',
    group: 'shipboard',
    place: 'Arctic Norway',
    lat: 69.65,
    lon: 18.96,
    roaming: true,
    provider: 'Hurtigruten (via Cruising Earth)',
    pageUrl: 'https://www.cruisingearth.com/ship-webcams/hurtigruten/ms-polarlys/',
    view: 'Above the Arctic Circle: snowbound harbours, the polar night and the northern lights in season.',
    note: 'The pin marks Tromsø, a regular call; the ship sails the whole Bergen to Kirkenes coast.',
  },
]

export const findStream = (id: string) => LIVESTREAMS.find((s) => s.id === id)
