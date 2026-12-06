/** One entry of the Ship's Log: what changed in a release, shown once to returning visitors. */
export interface ReleaseNotes {
  /** Compared with the version saved in localStorage; a new value shows the card again. */
  version: string
  date: string
  title: string
  highlights: { lead: string; text: string }[]
}

export const CURRENT_RELEASE: ReleaseNotes = {
  version: '2026.12.06.4',
  date: 'December 2026',
  title: 'The Borders & Empires Update',
  highlights: [
    {
      lead: 'Historic Borders & Empires',
      text: 'A new overlay in Explore & Layers draws the world’s kingdoms, colonies and empires in a muted atlas wash with brass-and-sepia borders, from 1500 to today, from the open historical-basemaps project.',
    },
    {
      lead: 'In Step with the Era Slider',
      text: 'Borders follow the Historic Era Slider to the nearest of 17 snapshots (1500, 1715, 1815, 1914… and modern Natural Earth), with a Borders chip right on the slider and a badge naming the year drawn.',
    },
    {
      lead: 'Whose Land Was This?',
      text: 'Hover or tap anywhere for the territory and the power it belonged to, and every reading opens with the polity it stood in that year.',
    },
    {
      lead: 'The Slider Now Reaches the Present',
      text: 'The Historic Era Slider runs from 1500 to today, so you can step through decolonisation and the end of the Cold War too.',
    },
  ],
}
