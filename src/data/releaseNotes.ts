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
  title: 'The Tide Table Update',
  highlights: [
    {
      lead: 'Real Tide Tables on U.S. Coasts',
      text: 'Near a U.S. coast, the tide card now lists NOAA’s own predicted high and low waters, with times and heights, from the nearest tide station. Elsewhere it keeps the global astronomical tide.',
    },
    {
      lead: 'Swell You Can Read',
      text: 'Every point at sea now shows the primary swell’s height, period and the direction it comes from, with the peak period of the whole sea. Live buoys also report gusts.',
    },
    {
      lead: 'Barometric Pressure Isobars',
      text: 'The pressure map in Live Sea & Sky now goes by its proper name, beside the Live Wind Map.',
    },
  ],
}
