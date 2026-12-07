/** One entry of the Ship's Log: what changed in a release, shown once to returning visitors. */
export interface ReleaseNotes {
  /** Compared with the version saved in localStorage; a new value shows the card again. */
  version: string
  date: string
  title: string
  highlights: { lead: string; text: string }[]
}

export const CURRENT_RELEASE: ReleaseNotes = {
  version: '2026.12.07.2',
  date: 'December 2026',
  title: 'The Clear Charts Update',
  highlights: [
    {
      lead: 'Back to the Chart',
      text: 'The tilted “View from the Lantern Room” camera is gone. Every place now opens in the standard overhead globe view, and saved treasures open flat too.',
    },
    {
      lead: 'The Data Overlays Stay',
      text: 'The Horizon Sightline bearing ray, the Polar Star Dome and live Open-Meteo cloud and Beaufort readings are unchanged.',
    },
    {
      lead: 'Trade Routes, Sky Monuments & Polar Voyages',
      text: 'Recently added: four historic trade and spice routes, eight archaeoastronomy monuments, Franklin, the South Pole race, Mawson and the Polynesian star-compass corridor, with two new guided tours.',
    },
  ],
}
