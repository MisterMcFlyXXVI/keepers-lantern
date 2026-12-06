/** One entry of the Ship's Log: what changed in a release, shown once to returning visitors. */
export interface ReleaseNotes {
  /** Compared with the version saved in localStorage; a new value shows the card again. */
  version: string
  date: string
  title: string
  highlights: { lead: string; text: string }[]
}

export const CURRENT_RELEASE: ReleaseNotes = {
  version: '2026.12.06.5',
  date: 'December 2026',
  title: 'The Wonders of the World Update',
  highlights: [
    {
      lead: 'World Wonders & Monuments',
      text: 'A new layer in Explore & Layers adds 24 wonders: the Seven Wonders of the Ancient World, the New Seven Wonders and great landmarks, and five legendary or disputed sites, with All, Ancient & Lost and Modern & Standing pills.',
    },
    {
      lead: 'Honest Maps of Lost Places',
      text: 'Standing sites get a solid brass emblem, destroyed ones a dashed ring, and places no one has found, like the Hanging Gardens or Ophir, dotted and cross-hatched search zones you can tap.',
    },
    {
      lead: 'Cartographic Certainty',
      text: 'Every wonder’s reading opens with a badge that says how sure the map is of the site, and why.',
    },
    {
      lead: 'Back to Antiquity',
      text: 'The Era Slider gains an Antiquity (Pre-1500) tick, and the sky on the event date reaches back to the pyramid builders, with Thuban at the pole.',
    },
  ],
}
