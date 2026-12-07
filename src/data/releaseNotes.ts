/** One entry of the Ship's Log: what changed in a release, shown once to returning visitors. */
export interface ReleaseNotes {
  /** Compared with the version saved in localStorage; a new value shows the card again. */
  version: string
  date: string
  title: string
  highlights: { lead: string; text: string }[]
}

export const CURRENT_RELEASE: ReleaseNotes = {
  version: '2026.12.07.5',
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
      lead: 'Almanac Tools in the Reading',
      text: 'Tap any of the 57 navigational stars, the Sun, the Moon or a planet in the Polar Star Dome for a Celestial Sight Reduction: observed altitude, true azimuth, GHA, declination and the zenith distance in nautical miles, tonight or on the event date. The cloud card is now a Cloud & Barometer Field Card that also reads wind, visibility and the glass’s three-hour tendency.',
    },
    {
      lead: 'Ranges, Ridges & Sovereignty',
      text: 'Tap anywhere to see the great ranges, rifts, ocean ridges, trenches and seas nearby with their height or depth, and a “Historical Sovereignty Across Eras” strip from 1500 to today, read from the Historic Borders maps. Tap a year to move the scrubber there.',
    },
  ],
}
