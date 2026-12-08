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
  title: 'Wayfinders, Triremes & the Age of Sail',
  highlights: [
    {
      lead: 'Two ancient voyages',
      text: 'Hanno of Carthage sails past the Pillars of Hercules to the “Chariot of the Gods”, Mount Cameroon, and St Paul’s grain ship drifts for fourteen days to its wreck on Malta. Cook’s Endeavour now stops at Raiatea and Rurutu with the navigator-priest Tupaia, and Pytheas rounds Cape Finisterre.',
    },
    {
      lead: 'Rams, gold and a lost first-rate',
      text: 'The bronze rams of the Battle of the Aegates join Featured Shipwrecks. La Girona and HMS Victory (1744) gain fuller ship details and quotations, and Victory’s pin moves to where the wreck was really found.',
    },
    {
      lead: 'Homelands, harbours and lost treasure',
      text: 'Hatched zones for Hawaiki, Atlantis and the Treasure of Lima on Cocos Island, and the drowned harbours of Carthage and Caesarea, with Then & Now.',
    },
    {
      lead: 'Polynesian myths and two tours',
      text: 'Maui’s fishhook and Kanaloa, lord of the deep, join Myths & Legends, with two new tours: Star Compass of the Pacific and Bronze & Triremes.',
    },
  ],
}
