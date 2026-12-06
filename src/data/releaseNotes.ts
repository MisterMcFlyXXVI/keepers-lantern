/** One entry of the Ship's Log: what changed in a release, shown once to returning visitors. */
export interface ReleaseNotes {
  /** Compared with the version saved in localStorage; a new value shows the card again. */
  version: string
  date: string
  title: string
  highlights: { lead: string; text: string }[]
}

export const CURRENT_RELEASE: ReleaseNotes = {
  version: '2026.12.06.6',
  date: 'December 2026',
  title: 'The Sacred Sites & Four Tabs Update',
  highlights: [
    {
      lead: 'Explore & Layers, in Four Tabs',
      text: 'Atlas, Live Sea & Sky, Time & Maps and Tours, each with a count of what is on. The Atlas tab gathers the curated layers into four cards with a master switch each.',
    },
    {
      lead: 'Speculated Biblical Sites',
      text: 'Seven sites from Sinai and Solomon’s Temple to Ararat, Babel and the Red Sea crossing, each candidate drawn as its own dotted, hatched zone, with a reading callout on the text and the evidence.',
    },
    {
      lead: 'Tours, Searchable',
      text: 'Every guided tour and historic voyage in one list you can search and filter (Maritime, Pirates, Ancient & Biblical, Polar), with a new tour: Ancient Wonders & Biblical Crossroads.',
    },
    {
      lead: 'Ancient & Biblical Preset',
      text: 'One tap sets the Era Slider before 1500 and shows the wonders, sacred sites, ancient battles and myths.',
    },
  ],
}
