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
  title: 'A Livelier Globe',
  highlights: [
    {
      lead: 'Easier to tap',
      text: 'A tap just beside a lighthouse, wreck or stop now opens it, instead of the sea beneath. Crowded pins fold into numbered brass bubbles when you zoom out; tap one to zoom in until they part.',
    },
    {
      lead: 'Voyages that sail',
      text: 'Switch on a voyage and its route draws itself from the first stop, with a small ship at the tip. Step from stop to stop and the ship sails that stretch.',
    },
    {
      lead: 'A warmer sky',
      text: 'The globe wears a soft glow all the way round, a few stars twinkle, pins fade over the horizon, and on a computer Explore & Layers opens as a neat side panel that leaves the globe in view.',
    },
  ],
}
