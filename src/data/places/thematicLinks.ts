/**
 * Thematic & Route Crossovers: hand-made links between entries that share a
 * story rather than a stretch of coast: a caravan road and the sea route it fed,
 * an aviator and the islands she flew for, an expedition and the light that now
 * stands where it ended. The Reading Drawer lists these beside the 60 nm
 * Spatial Crossovers (utils/crossovers.ts), whatever the distance.
 *
 * A member is a curated entry by kind and id; a voyage member matches any of its
 * stops. Ids that do not resolve are skipped when the links are read.
 */

export type ThemeMember =
  | { kind: 'maritime'; id: string }
  | { kind: 'lighthouse'; id: string }
  | { kind: 'wreck'; id: string }
  | { kind: 'voyage'; id: string }

export interface Theme {
  id: string
  title: string
  /** Why these belong together, in a line. */
  why: string
  members: ThemeMember[]
}

const m = (id: string): ThemeMember => ({ kind: 'maritime', id })
const voyage = (id: string): ThemeMember => ({ kind: 'voyage', id })
const light = (id: string): ThemeMember => ({ kind: 'lighthouse', id })
const wreck = (id: string): ThemeMember => ({ kind: 'wreck', id })

export const THEMES: Theme[] = [
  {
    id: 'sea-venture-tempest',
    title: 'The 1609 tempest and the rescue of Jamestown',
    why: 'The hurricane that wrecked the Sea Venture on Bermuda, and the voyage on to Virginia in the boats her castaways built.',
    members: [m('storm-1609-sea-venture'), wreck('sea-venture-1609'), voyage('sea-venture-deliverance-patience-1609')],
  },
  {
    id: 'gales-of-november',
    title: 'The gales of November, 1975',
    why: 'The storm that sank the Edmund Fitzgerald, and the lights she was steering for.',
    members: [m('storm-1975-great-lakes-gale'), wreck('edmund-fitzgerald'), light('whitefish-point'), light('split-rock')],
  },
  {
    id: 'silk-roads',
    title: 'The Silk Roads by land and sea',
    why: 'Caravan oases and the monsoon ports that carried the same silk, spice and ideas between China and the Mediterranean.',
    members: [
      voyage('marco-polo-1271'),
      m('samarkand-registan'),
      m('bukhara'),
      m('kashgar'),
      m('dunhuang-mogao'),
      m('silk-guangzhou'),
      m('silk-malacca'),
      m('silk-calicut'),
      m('silk-hormuz'),
      m('silk-alexandria'),
      voyage('zheng-he'),
    ],
  },
  {
    id: 'earhart-pacific',
    title: 'Earhart, Noonan and the Pacific stepping-stones',
    why: 'Fred Noonan navigated the China Clipper across Pan Am’s island bases in 1935 before he and Earhart vanished near Howland in 1937.',
    members: [m('earhart-howland'), m('earhart-lae'), m('midway-atoll'), m('clipper-midway'), m('clipper-wake'), m('clipper-honolulu'), m('clipper-manila')],
  },
  {
    id: 'corps-columbia',
    title: 'The Corps of Discovery at the Pacific',
    why: 'Lewis and Clark reached the ocean at Cape Disappointment in November 1805; the lighthouse there was lit fifty years later.',
    members: [voyage('lewis-clark-1804'), light('cape-disappointment')],
  },
  {
    id: 'reading-the-sky',
    title: 'Reading the sky: from solstice tombs to the sextant',
    why: 'Builders who aligned stone to the sun, astronomers who measured the heavens, and navigators who crossed oceans by the same stars.',
    members: [
      m('newgrange'),
      m('stonehenge'),
      m('jantar-mantar-jaipur'),
      m('greenwich'),
      voyage('polynesian-star-compass'),
      voyage('hokulea-1976'),
      voyage('endeavour'),
    ],
  },
  {
    id: 'greenwich-longitude',
    title: 'Greenwich, time and longitude',
    why: 'The Royal Observatory was founded to find longitude at sea; Cook’s Endeavour carried a Greenwich astronomer for the transit of Venus, and the Beagle carried 22 chronometers to fix longitudes around the world.',
    members: [m('greenwich'), voyage('endeavour'), voyage('beagle')],
  },
  {
    id: 'transatlantic-firsts',
    title: 'First across the Atlantic: cable, wireless and wings',
    why: 'Telegraph cable, Marconi’s wireless and then the aeroplane each crossed the North Atlantic between Newfoundland and Ireland first.',
    members: [m('cable-valentia'), m('cable-hearts-content'), m('wireless-signal-hill'), m('ab-lesters-field'), m('ab-derrygimlagh'), m('lindbergh-st-johns'), m('lindbergh-le-bourget')],
  },
  {
    id: 'heroic-polar',
    title: 'The heroic age of polar exploration',
    why: 'Ships, sledges and an airship at both ends of the Earth, from Amundsen’s Gjøa to the Norge over the North Pole.',
    members: [voyage('endurance'), wreck('endurance-wreck'), voyage('james-caird-1916'), voyage('south-pole-race-1911'), voyage('mawson-aae-1911'), voyage('gjoa'), voyage('franklin-1845'), m('norge-ny-alesund'), m('norge-north-pole')],
  },
  {
    id: 'pacific-war-1941',
    title: 'From Pearl Harbor to Midway',
    why: 'The Pacific war began at Pearl Harbor in December 1941 and turned at Midway six months later, around the same islands the Clippers had flown.',
    members: [wreck('uss-arizona'), m('midway'), m('midway-atoll'), m('clipper-honolulu')],
  },
  {
    id: 'norse-west-over-sea',
    title: 'West over sea: Iceland, Greenland and Vinland',
    why: 'The Norse road west in knarrs like Skuldelev 1: the Icelandic parliament, Erik the Red’s Greenland and Leif’s Vinland.',
    members: [
      light('lindesnes'),
      wreck('skuldelev-ships'),
      m('myth-floki-ravens'),
      m('thingvellir'),
      voyage('erik-red-greenland-982'),
      voyage('leif-erikson-vinland-1000'),
      m('viking-brattahlid'),
      m('vinland'),
      m('myth-hafgufa'),
    ],
  },
  {
    id: 'norse-eastern-way',
    title: 'The eastern way: Birka to Miklagard and Serkland',
    why: 'The Baltic markets, the runestones that remember the men who went east, and the river roads to Byzantium and the Caspian.',
    members: [
      m('birka-hovgarden'),
      m('hedeby-danevirke'),
      wreck('hedeby-harbour-wrecks'),
      m('rok-runestone'),
      voyage('varangian-route-900'),
      voyage('ingvar-caspian-1036'),
      voyage('ohthere-white-sea-890'),
    ],
  },
  {
    id: 'norse-kings-jomsvikings',
    title: 'Harald Bluetooth, the Jomsvikings and the battles for Norway',
    why: 'The Danish kings’ monuments and fortresses, the mercenary fortress of Jomsborg, and the sea battles of 986 and 1000.',
    members: [
      m('jelling'),
      m('trelleborg-slagelse'),
      m('jomsborg'),
      m('hjorungavagr'),
      m('svolder'),
      wreck('oseberg-gokstad'),
      m('myth-ran-aegir'),
    ],
  },
]
