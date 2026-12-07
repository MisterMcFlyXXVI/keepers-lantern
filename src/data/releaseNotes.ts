/** One entry of the Ship's Log: what changed in a release, shown once to returning visitors. */
export interface ReleaseNotes {
  /** Compared with the version saved in localStorage; a new value shows the card again. */
  version: string
  date: string
  title: string
  highlights: { lead: string; text: string }[]
}

export const CURRENT_RELEASE: ReleaseNotes = {
  version: '2026.12.07.1',
  date: 'December 2026',
  title: 'The Trade Winds & Star Paths Update',
  highlights: [
    {
      lead: 'Historic Trade & Spice Routes',
      text: 'Four great routes in dashed gold (sea) and terracotta (caravan): the Maritime Silk & Spice Route, Phoenician tin, the Viking North Atlantic and the Frankincense trail to Petra. Tap any waystation to read it. They follow the Era Slider.',
    },
    {
      lead: 'Archaeoastronomy & Sky Monuments',
      text: 'Newgrange, Carnac, Karnak, Chaco Canyon, Teotihuacan, Nan Madol, Ulugh Beg’s observatory and Jantar Mantar join Wonders & Sacred Sites. Open the sky on the event date to see the alignments their builders watched.',
    },
    {
      lead: 'Polar Voyages & Star Paths',
      text: 'Franklin’s lost expedition, the Race to the South Pole, Mawson in the home of the blizzard, and the Polynesian star-compass corridor from Hawaiʻi to Tahiti.',
    },
    {
      lead: 'Two New Guided Tours',
      text: 'Ancient Silk & Spice Routes, and Race to the Bottom of the World: 1911–1915. Find them in the Tours tab.',
    },
  ],
}
