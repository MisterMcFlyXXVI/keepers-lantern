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
  title: 'The Wind & Buoy Update',
  highlights: [
    {
      lead: 'Live Wind and Pressure Maps',
      text: 'Live Sea & Sky now has a Live Wind Map and Barometric Pressure Contours from OpenWeatherMap, each with its own opacity slider and colour key. OpenWeatherMap is also the first choice for Live Global Cloud Cover.',
    },
    {
      lead: 'Real Buoys, Real Seas',
      text: 'When a lighthouse, wreck, harbour or any point at sea lies within 100 nautical miles of a live NOAA buoy, its reading now shows what that buoy actually measured: wave height, swell period and water temperature, beside the Open-Meteo forecast.',
    },
  ],
}
