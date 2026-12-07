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
  title: 'The Wartime Atlas Update',
  highlights: [
    {
      lead: 'Wartime Frontlines & Campaigns',
      text: 'Six campaigns, from Rome against Carthage to the fall of Berlin and the Pacific surrender, now live under Explore & Layers › Time & Maps. Pick one to see who held which lands, where the front ran and where the armies and fleets moved, phase by phase.',
    },
    {
      lead: 'The Campaign Phase Scrubber',
      text: 'While a campaign is on, the bar at the foot of the globe steps through its phases: ◀ Prev Phase, Next Phase ▶, or ▶ Play Campaign to cross-fade through the war one phase every few seconds. The legend shows each side, occupied ground and the frontline.',
    },
    {
      lead: 'Theater & Frontline Dispatches',
      text: 'Tap a battle or a zone of control to open its dispatch: who held the ground on that date, what happened, who commanded, and a one-tap Sky on Event Date that shows the stars over the battlefield that night.',
    },
    {
      lead: 'Six Guided Wartime Tours',
      text: 'The Tours tab has a new Wartime Campaigns filter. Each tour flies to the front, sets the map to that phase and opens its turning-point battle.',
    },
  ],
}
