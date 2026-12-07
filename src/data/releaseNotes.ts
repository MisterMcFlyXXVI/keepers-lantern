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
  title: 'The Homelands Update',
  highlights: [
    {
      lead: 'Indigenous Nations & Ancestral Territories',
      text: 'A new layer under Explore & Layers › Time & Maps, right beneath Historic Borders. Thirty-four nations are drawn at once, even offline, from the Chickahominy, Pamunkey and Powhatan’s Tsenacommacah to the Haudenosaunee, Diné, Māori and Sámi. Homelands are soft, dotted washes that overlap, the way they did.',
    },
    {
      lead: 'Native Land Digital, live',
      text: 'Zoom in and the layer adds Native Land Digital’s own territories for the view. With Historic Borders on, a Homelands chip lays them over any year from 1500 to today.',
    },
    {
      lead: 'Homelands, Treaties & Languages at any spot',
      text: 'Tap anywhere on land, or open a lighthouse or wreck, to see every nation whose homeland holds that spot, local nations first, with the treaties and language families mapped there. Tap a nation to read its profile: governance, lifeways, treaties such as 1614, 1646 and 1677, and its recognition today.',
    },
    {
      lead: 'Search by nation',
      text: 'Search “Chickahominy” (or any nation) to fly to its homeland and open its profile.',
    },
  ],
}
