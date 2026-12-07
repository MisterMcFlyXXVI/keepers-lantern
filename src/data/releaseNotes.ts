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
  title: 'The Stepping Stones Update',
  highlights: [
    {
      lead: 'Shetland on the Viking route',
      text: 'The North Atlantic stepping-stone route now calls at Unst in Shetland, thought to be the Vikings’ first landfall, between Bergen and the Faroes.',
    },
    {
      lead: 'Franklin’s last harbours',
      text: 'Franklin’s 1845 voyage gains three stops: Stromness in Orkney, the last sighting by whalers in Baffin Bay, and Peel Sound. Every stop now links to the wrecks of HMS Erebus and HMS Terror.',
    },
    {
      lead: 'Truer straits',
      text: 'The Maritime Silk Route now threads the Strait of Hormuz and Bab-el-Mandeb at their charted mid-channel points, and the Phoenician route passes the Pillars of Hercules mid-strait.',
    },
    {
      lead: 'The Pole on foot',
      text: 'The Race to the South Pole is now marked as an overland expedition, since its whole course runs across ice shelf and polar plateau.',
    },
  ],
}
