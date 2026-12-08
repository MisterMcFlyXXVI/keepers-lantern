import type { Livestream, StreamGroup } from '../types'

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
    lore: 'Ships reach the berths through Government Cut, the channel dug across the southern tip of Miami Beach in the early 1900s, and PortMiami now calls itself the cruise capital of the world. Out on the reef line, Fowey Rocks Light has warned ships off the Florida Reef since 1878, where Spanish treasure fleets and later wreckers worked the same shoals.',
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
    lore: 'Calshot Castle, the low round fort at the tip of the spit, was built for Henry VIII in 1539–40. RAF flying boats flew from Calshot, and the Schneider Trophy seaplane races of 1929 and 1931 roared over these waters. The Titanic steamed down this channel on 10 April 1912, and the Mary Rose sank in the Solent beyond, off Southsea, in 1545.',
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
    lore: 'The first lock here opened in 1855; the Poe Lock, 1,200 feet long, takes the thousand-footers. Every boat bound up or down Lake Superior passes this way, as the Edmund Fitzgerald was trying to on 10 November 1975 when she foundered short of Whitefish Bay, about 17 miles from shelter.',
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
    lore: 'In the 1800s Key West grew rich on wrecking: licensed salvors raced to ships stranded on the Florida Reef and took a share of the cargo. Mel Fisher’s divers found the 1622 Spanish galleon Nuestra Señora de Atocha off the Keys in 1985, and her silver is shown at his museum a few streets from the docks.',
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
    lore: 'Portland Head Light was first lit in January 1791, among the first lighthouses finished by the new United States government. The wreck of the bark Annie C. Maguire on the rocks below in 1886 is painted on a ledge beside the tower.',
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
    lore: 'The Nieuwe Waterweg, dug in 1866–72, gave Rotterdam a straight deep channel to the North Sea; the Maasvlakte terminals stand on land won back from the sea. Rotterdam was the world’s busiest port from 1962 until Asian ports overtook it in the 2000s, and is still Europe’s largest.',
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
    lore: 'Boston Light was first lit in 1716, blown up by the British in 1776 and rebuilt in 1783. It was the last US light station to be automated, in 1998, and kept a resident keeper until 2023.',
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
    lore: 'The Kiel Canal, opened in 1895 as the Kaiser Wilhelm Canal, cuts across Jutland to the North Sea and is the world’s busiest artificial waterway. Every June the fjord fills with sail for Kiel Week. In November 1918 a sailors’ revolt here set off the German revolution; at the fjord’s mouth the naval memorial at Laboe stands beside the submarine U-995.',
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
    lore: 'The red Poolbeg lighthouse at the end of the Great South Wall was first lit in 1768. The Bull Wall opposite followed a survey of Dublin Bay made in 1800 by Captain William Bligh of the Bounty. In October 1918 the mail boat RMS Leinster was torpedoed off the Kish Bank outside the bay with the loss of more than 500 lives.',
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
    // EVNautilus on YouTube (@evnautilus): channel ID supplied by the owner as verified.
    // The build machine cannot reach YouTube; a wrong ID would only show YouTube's
    // "unavailable" player, and the direct link to nautiluslive.org always works.
    youtubeChannelId: 'UC1KOOWHthbQVXH2kZue3_xA',
    // Highlights video supplied by the owner as verified (E/V Nautilus deep-sea ROV
    // expedition highlights), offered when the ship is between expeditions.
    highlightsYoutubeId: 'U7R1oabhpPM',
    view: 'ROV dives on the deep seafloor, narrated live by the science team aboard.',
    lore: 'The Ocean Exploration Trust was founded by Robert Ballard, who found the Titanic in 1985. Its ROVs Hercules and Argus dive to about 4,000 m while scientists aboard and on shore talk viewers through each discovery: shipwrecks, hydrothermal vents and creatures new to science.',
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
    lore: 'Okeanos Explorer began life as the Navy surveillance ship USNS Capable and was recommissioned for NOAA in 2008 as “America’s Ship for Ocean Exploration”. Her dives are watched by scientists ashore through telepresence, and her multibeam sonar has mapped vast areas of seafloor never seen before.',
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
    lore: 'The second camera usually shows the wide view from Seirios, the camera sled that hangs above the ROV Deep Discoverer and lights its way.',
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
    lore: 'The Norwegian coastal express, the Hurtigruten, has carried mail, freight and passengers between Bergen and Kirkenes since Captain Richard With began the service in 1893.',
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
    lore: 'Above the Arctic Circle the coastal express calls at towns with no road to the south for much of the year; in midwinter the sun does not rise at Tromsø for about two months.',
    note: 'The pin marks Tromsø, a regular call; the ship sails the whole Bergen to Kirkenes coast.',
  },
]

export const findStream = (id: string) => LIVESTREAMS.find((s) => s.id === id)
