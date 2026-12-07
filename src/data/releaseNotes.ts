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
  title: 'The Historical Atlas Update',
  highlights: [
    {
      lead: 'Borders That Follow the Coast',
      text: 'Historic Borders & Empires now hug real coastlines, bays and peninsulas instead of cutting straight across the sea. Frontiers before 1850 are softened into hand-drawn curves, and a faint parchment wash keeps unmapped lands from showing as holes.',
    },
    {
      lead: 'Two Kinds of Frontier',
      text: 'Treaty borders are drawn in crisp antique brass. Homelands and frontiers that were never surveyed are drawn as soft dotted lines.',
    },
    {
      lead: 'Play Through History',
      text: 'Press ▶ Play History on the year bar to watch the map cross-fade through 19 eras, from 1500 to today, including 1763, 1860 and the Scramble for Africa.',
    },
    {
      lead: 'How This Land Changed Hands',
      text: 'Tap any land while the borders are on to see who held it in each era, from 1500 to today. Tap an era to show it on the globe. Empires in View lists the largest powers on screen; tap one to light up all its territories.',
    },
  ],
}
