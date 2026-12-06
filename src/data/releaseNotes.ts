/** One entry of the Ship's Log: what changed in a release, shown once to returning visitors. */
export interface ReleaseNotes {
  /** Compared with the version saved in localStorage; a new value shows the card again. */
  version: string
  date: string
  title: string
  highlights: { lead: string; text: string }[]
}

export const CURRENT_RELEASE: ReleaseNotes = {
  version: '2026.12.06.2',
  date: 'December 2026',
  title: 'The Live Sea & Survival Voyages Update',
  highlights: [
    {
      lead: 'One Home for Live Science Overlays',
      text: 'Clouds, radar, ocean currents, new Sea Surface Temperature (°C/°F), seamarks, sunlight & city lights, time zones and sky projections now sit together in Explore & Layers, with an active count and a one-tap Clear.',
    },
    {
      lead: 'Live Ocean Currents & Sea State',
      text: 'Animated streamlines from this hour’s marine model, coloured by speed, and a new Water Temp, Current & Swell card in every Sky & Sea reading.',
    },
    {
      lead: 'Travel Through Time',
      text: 'A Historic Era Slider (1500–1950) filters wrecks, voyages, lights, pirates and battles by year, and the star dome now scrubs 12 hours either side of tonight or the event.',
    },
    {
      lead: 'Six New Voyages of Survival & Discovery',
      text: 'The Sea Venture and Jamestown, Shackleton’s James Caird, Bligh’s Bounty launch, the Jeannette, Hōkūleʻa’s 1976 wayfinding voyage and the Trieste’s dive to the Challenger Deep.',
    },
    {
      lead: 'More Wrecks, Pirates, Lights & Battles',
      text: 'The Sea Venture, Méduse, Essex, Wager, Flor de la Mar and Baychimo; richer pirate chapters with Roberts’ full Articles; Stannard Rock; Samar, the Glorious First of June and Clipperton.',
    },
  ],
}
