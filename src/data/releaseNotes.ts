/** One entry of the Ship's Log: what changed in a release, shown once to returning visitors. */
export interface ReleaseNotes {
  /** Compared with the version saved in localStorage; a new value shows the card again. */
  version: string
  date: string
  title: string
  highlights: { lead: string; text: string }[]
}

export const CURRENT_RELEASE: ReleaseNotes = {
  version: '2026.12.07.6',
  date: 'December 2026',
  title: 'The Lore & Media Update',
  highlights: [
    {
      lead: 'Words From the Time',
      text: 'Thirty-six flagship entries now open with a period quotation in a brass-bordered epigraph: Clark’s “Ocian in view! O! the joy.”, Nelson’s signal at Trafalgar, Shackleton, Lindbergh and more.',
    },
    {
      lead: 'Thematic & Route Crossovers',
      text: 'Beside the 60 nm crossovers, the Reading now links entries by story: Marco Polo to Samarkand, Dunhuang and the Maritime Silk ports; Earhart to Howland and Midway; Lewis & Clark to Cape Disappointment Light; Greenwich to the Beagle and Endeavour; plus every other stop on the same flight or trade route.',
    },
    {
      lead: 'Wreck Dives & Harbor Lore',
      text: 'ROV dives for the Edmund Fitzgerald and USS Arizona join Titanic, Endurance, Bismarck and Monitor, and fourteen harbor and research-ship cams gain a “What You’re Watching & Nearby Maritime Lore” note.',
    },
    {
      lead: 'Pirate Ships & Charts Then vs. Now',
      text: 'Thirty pirate entries name their flagship and rig, eighteen with uncertain sites carry an approximate-location badge, and each chart region’s Cartographer’s Plaque adds a Then vs. Now Coastline Shift.',
    },
  ],
}
