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
  title: 'The Calm Seas Update',
  highlights: [
    {
      lead: 'A Calmer Globe',
      text: 'The globe now opens with just the featured lighthouses, shipwrecks, historic voyages and live sunlight. Every other layer is one tap away in Explore & Layers.',
    },
    {
      lead: 'Live Transoceanic Aircraft',
      text: 'Beside the vessel radar, switch on the airliners cruising above 5,000 m. Tap one for its callsign, altitude, speed and heading, and for any historic flight whose course it is retracing.',
    },
    {
      lead: 'Skywatching & Weather on the Day',
      text: 'The 48-hour sky forecast adds a fog-risk row, moonrise and moonset, and a countdown to each twilight. For events since 1940, the Historical Sky also shows the actual weather on the day.',
    },
    {
      lead: 'Say It Right',
      text: 'Tricky names like Skerryvore, Phare d’Ar-Men, Hōkūleʻa and L’Anse aux Meadows now carry a pronunciation guide and a speaker button.',
    },
  ],
}
