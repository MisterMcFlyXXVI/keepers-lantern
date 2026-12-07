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
  title: 'The Ocean Color Update',
  highlights: [
    {
      lead: 'Ocean Color & Chlorophyll',
      text: 'A new Ocean Color & Chlorophyll-a layer in Live Sea & Sky shows where the sea is rich in plankton, from NASA’s VIIRS and MODIS satellites: spring blooms, river plumes spilling into the sea, and the sharp edges of the Gulf Stream.',
    },
    {
      lead: 'A Sharper Sea Temperature',
      text: 'Sea Surface Temperature reads NASA’s 1 km GHRSST MUR foundation analysis, with a °C/°F key, and tells you which day it shows. If NASA’s newest day is late, it quietly shows the one before.',
    },
  ],
}
