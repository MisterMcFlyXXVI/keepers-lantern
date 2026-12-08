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
  title: 'A Faster, Tidier Lantern',
  highlights: [
    {
      lead: 'Faster to open',
      text: 'The globe now asks for about a third less before it appears, and a lantern glows while it loads. The long stories follow a moment later, before you have time to open one.',
    },
    {
      lead: 'Find a layer',
      text: 'Type in the box at the top of Explore & Layers (“wrecks”, “clouds”, “borders”) to find any of the atlas’s layers at once. The Atlas tab now lists what is on the globe, and one tap hides it.',
    },
    {
      lead: 'Truer courses',
      text: 'The Odyssey and the Argo, eight mystery courses and drifts, and Drake’s grounding off Celebes no longer cut across land; the Joyita and Sarah Joe drifts no longer wrap the wrong way round the world.',
    },
  ],
}
