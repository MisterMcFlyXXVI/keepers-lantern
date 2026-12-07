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
  title: 'The Drowned Lands Update',
  highlights: [
    {
      lead: 'Doggerland',
      text: 'A new lost land under Wonders › Lost cities: the low country that joined Britain to Europe until the sea rose over it about 8,000 years ago, with a Then & Now panel.',
    },
    {
      lead: 'Thirty lighthouse anniversaries',
      text: 'Evangelistas, Eckmühl and Cape Byron join the lights with an exact first-lit day, so thirty now appear in On This Day.',
    },
    {
      lead: 'The San José’s first finds',
      text: 'The galleon’s reading now lists the cannon, coins and porcelain cup raised by Colombia in 2025.',
    },
    {
      lead: 'Honest pins',
      text: 'Fifteen more pirate stories that happened across a bay, a strait or a stretch of coast now say their pin is approximate.',
    },
  ],
}
