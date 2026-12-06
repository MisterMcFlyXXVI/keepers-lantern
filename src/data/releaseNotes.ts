/** One entry of the Ship's Log: what changed in a release, shown once to returning visitors. */
export interface ReleaseNotes {
  /** Compared with the version saved in localStorage; a new value shows the card again. */
  version: string
  date: string
  title: string
  highlights: { lead: string; text: string }[]
}

export const CURRENT_RELEASE: ReleaseNotes = {
  version: '2026.12.06.3',
  date: 'December 2026',
  title: 'The 1609 Tempest Update',
  highlights: [
    {
      lead: 'New Guided Tour: 1609 Tempest',
      text: 'Follow the Sea Venture from Plymouth Sound through the July 1609 hurricane to the reef off St. George’s, Bermuda, the building of Deliverance & Patience, and on to Cape Henry and Jamestown Island.',
    },
    {
      lead: 'Sky & Chart at the Wreck',
      text: 'At the Bermuda stop the star dome opens on the Historical Sky of that night, and the atlas looks for a georeferenced Bermuda chart on Allmaps to lay over the reef.',
    },
    {
      lead: 'One-Tap Atlas Scene Presets',
      text: 'A new strip in Explore & Layers: Full Atlas, Age of Sail (era set to 1750, with voyages, pirates and wrecks), Live Weather & Ocean, and Clean Globe.',
    },
    {
      lead: 'A Faster Start on Phones',
      text: 'The Reading Room now loads on first use and the encyclopedia is cached on its own, so the globe appears sooner, and the compass and install banner no longer sit under the welcome or chart cards.',
    },
  ],
}
