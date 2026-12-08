/** One entry of the Ship's Log: what changed in a release, shown once to returning visitors. */
export interface ReleaseNotes {
  /** Compared with the version saved in localStorage; a new value shows the card again. */
  version: string
  date: string
  title: string
  highlights: { lead: string; text: string }[]
}

export const CURRENT_RELEASE: ReleaseNotes = {
  // The app's own version from package.json (set at build time by vite.config.ts).
  version: __APP_VERSION__,
  date: 'December 2026',
  title: 'Rivers, the Deep, Quarantine & Sea Monsters',
  highlights: [
    {
      lead: 'Great Rivers & Deltas',
      text: 'The Nile, Amazon, Yangtze, Danube, Mississippi, Mekong and Rhine run in teal from source to sea, with 21 delta and port stops. Each opens a River Basin & Navigation Profile: length, source, mouth, the boats that worked it and the hazard every pilot feared.',
    },
    {
      lead: 'Into the deep',
      text: 'Seven deep-ocean landmarks, from the Challenger Deep and the Lost City vents to the Great Blue Hole and the Molloy Deep, each with a depth profile through the sunlight, twilight, midnight, abyssal and hadal zones beside the Titanic’s wreck.',
    },
    {
      lead: 'Quarantine & migration gateways',
      text: 'Venice’s Lazzaretto Vecchio, Ellis Island, Angel Island, Grosse Île and North Head, with Then & Now, their own words and links to the harbour lights, wrecks and steamship voyages around them.',
    },
    {
      lead: 'Sea monsters in the log',
      text: 'Five logged sightings join Phantom Seas: the Daedalus serpent, the Gloucester serpent, the Valhalla monster, the Alecton’s giant squid and the Pearl, each with the sky on the night and a Marine Biology & Optical Reality reading.',
    },
  ],
}
