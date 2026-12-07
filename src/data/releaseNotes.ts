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
  title: 'The Storm & Survey Update',
  highlights: [
    {
      lead: 'Historic Hurricanes & Tempests',
      text: 'Ten landmark storms, from the 1609 tempest that wrecked the Sea Venture to the 1991 Perfect Storm, drawn as tracks coloured by strength with their dated positions. They follow the Historic Era Slider, and a wreck or light near a storm’s path now shows it among its crossovers.',
    },
    {
      lead: 'Official NOAA Charted Wrecks',
      text: 'Switch on NOAA’s own wrecks and obstructions for U.S. coasts and the Great Lakes, and zoom in: each one opens with the year it sank, its charted depth and NOAA’s survey notes.',
    },
  ],
}
