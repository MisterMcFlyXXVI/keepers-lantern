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
  title: 'The Archive Update',
  highlights: [
    {
      lead: 'Lights you can read',
      text: 'Twenty-six more lighthouses now show their real flash pattern, from Waglan and Horsburgh to Bengtskär and Stannard Rock. Lights that have gone dark, such as Sable Island West and Loggerhead Key, are marked as historical.',
    },
    {
      lead: 'First lit, to the day',
      text: 'Twenty-seven lighthouses now carry the exact day they were first lit, so they turn up in On This Day: Skerryvore on 1 February 1844, Fastnet on 27 June 1904, Tillamook Rock on 21 January 1881 and more.',
    },
    {
      lead: 'Then & Now',
      text: 'Port Royal, the Suez and Panama canals, the Strait of Malacca, Cape Hatteras and the Pharos of Alexandria now set the place as it was beside what stands there today.',
    },
    {
      lead: 'What the sea gave back',
      text: 'Fuller lists of recovered treasures for ten great wrecks, from the Queen Anne’s Revenge’s 1705 bell to the SS Central America’s 80 lb “Eureka” gold bar.',
    },
    {
      lead: 'Pictures for every pirate story',
      text: 'Every pirate and privateer entry now points to its own archive article, so the engravings and charts in each reading match the story.',
    },
    {
      lead: 'Reading the sky',
      text: 'A new link joins Newgrange, Stonehenge, Jantar Mantar and Greenwich with the Polynesian star compass, Hōkūleʻa and Cook’s Endeavour.',
    },
  ],
}
