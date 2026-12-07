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
  title: 'The 3D Scan Update',
  highlights: [
    {
      lead: '3D Photogrammetry & Artifact Scans',
      text: 'Readings for shipwrecks, wonders, lost cities, museum ships, coastal forts and lighthouses can now hold a real 3D scan. Press “Launch Interactive 3D Scan” to turn it in your hands; nothing loads until you do.',
    },
    {
      lead: 'Curated scans',
      text: 'NOAA’s photogrammetry of the USS Monitor wreck, a stoneware jug raised from the Batavia, the Castillo de San Marcos seawall, the capstone of a Giza pyramid, the Mary Rose hull, Vasa’s upper gun deck, the Cutty Sark’s carved cat’s head, Stonehenge, Chichén Itzá’s Caracol, Petra’s Treasury, the Colosseum and Angkor Wat.',
    },
    {
      lead: 'Found for you',
      text: 'Elsewhere the atlas looks for a public scan of the place on Sketchfab, skips game and sci-fi models, and stays quiet when there is none.',
    },
  ],
}
