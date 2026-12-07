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
  title: 'The Shipshape Update',
  highlights: [
    {
      lead: 'Easier to Reach, Easier to Read',
      text: 'Small print is darker in both themes, every pill and toggle is a full finger-sized target, and the Explore sheet, Radar Console, install guide and picture viewer keep the keyboard inside them until you close them. Map pins no longer fill the Tab order: Search and the Directory take you straight to any place.',
    },
    {
      lead: 'Truer Tides, Lights and Seas',
      text: 'Spring and neap tides now count down the right way, quick-flashing lights blink at their charted speed, Bell Rock, Eddystone and Cape Hatteras carry their first-lighting days for On This Day, and the oceans and time zones are named correctly around the edges.',
    },
    {
      lead: 'Every Voyage in the Directory',
      text: 'All historic voyages and tours are now listed, with a new Overland Expeditions group, and Full Atlas really does switch on everything, pirate lore and mythic voyages included.',
    },
    {
      lead: 'A Lighter Globe',
      text: 'The map now builds pins only for the layers you have switched on and checks the far side of the globe less often, so spinning it is smoother on phones.',
    },
  ],
}
