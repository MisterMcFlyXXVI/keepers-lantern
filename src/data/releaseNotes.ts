/** One entry of the Ship's Log: what changed in a release, shown once to returning visitors. */
export interface ReleaseNotes {
  /** Compared with the version saved in localStorage; a new value shows the card again. */
  version: string
  date: string
  title: string
  highlights: { lead: string; text: string }[]
}

export const CURRENT_RELEASE: ReleaseNotes = {
  version: '2026.12.07.4',
  date: 'December 2026',
  title: 'The Inland & Aviation Update',
  highlights: [
    {
      lead: 'Historic Aviation Crossings',
      text: 'Six pioneering flights from 1919 to 1937 as silver-gold great-circle arcs: Alcock & Brown, the airship Norge over the North Pole, Lindbergh, the Graf Zeppelin round the world, the China Clipper to Manila, and Earhart’s last flight with the Howland and Nikumaroro search zones. Switch them on in Atlas → Voyages & Pirates.',
    },
    {
      lead: 'Lost Cities & Silk Road Oases',
      text: 'Fourteen inland cities, from Pompeii, Troy, Persepolis and Mohenjo-daro to Tikal, Cahokia and Great Zimbabwe, and the caravan hubs of Samarkand, Bukhara, Dunhuang, Kashgar and Timbuktu, each with its certainty badge and sky on the day.',
    },
    {
      lead: 'Overland Expeditions & Two New Tours',
      text: 'Lewis & Clark, Marco Polo, Humboldt in the Americas and the Trans-Siberian Railway, marked as overland journeys, with the tours “Overland Across Continents” and “Pioneers of the Sky”.',
    },
    {
      lead: 'Courses Kept at Sea',
      text: 'Recently: every voyage, pirate and sea trade course now stays in open water, and every place opens in the standard overhead globe view.',
    },
  ],
}
