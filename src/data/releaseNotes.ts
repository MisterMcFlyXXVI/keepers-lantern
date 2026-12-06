/** One entry of the Ship's Log: what changed in a release, shown once to returning visitors. */
export interface ReleaseNotes {
  /** Compared with the version saved in localStorage; a new value shows the card again. */
  version: string
  date: string
  title: string
  highlights: { lead: string; text: string }[]
}

export const CURRENT_RELEASE: ReleaseNotes = {
  version: '2026.12.06.7',
  date: 'December 2026',
  title: 'The Year Scrubber Update',
  highlights: [
    {
      lead: 'A Year Bar for Borders & Empires',
      text: 'Switch on Historic Borders and a brass year bar appears at the foot of the globe: the map’s year and era, Prev and Next Era, a slider from Antiquity to the present, and one-tap years from 1500 to Today. Hide it any time.',
    },
    {
      lead: 'Right in the Menu, Too',
      text: 'Under the Borders switch in Time & Maps, the same year controls open as soon as you turn it on.',
    },
    {
      lead: 'Tap the Badge',
      text: 'The Borders badge at the top of the globe now brings the year bar back and puts the slider in your hand.',
    },
  ],
}
