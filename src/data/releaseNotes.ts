/** One entry of the Ship's Log: what changed in a release, shown once to returning visitors. */
export interface ReleaseNotes {
  /** Compared with the version saved in localStorage; a new value shows the card again. */
  version: string
  date: string
  title: string
  highlights: { lead: string; text: string }[]
}

export const CURRENT_RELEASE: ReleaseNotes = {
  version: '2026.12.06',
  date: 'December 2026',
  title: 'The Maritime Almanac & Device Sync Update',
  highlights: [
    {
      lead: 'Passwordless Device Sync',
      text: 'Share a short nautical sync code in Saved Treasures to keep your bookmarks, field notes, and explored stamps synced across phone, tablet, and PC.',
    },
    {
      lead: 'Richer Maritime Encyclopedia',
      text: 'Full Admiralty flash rhythms on every active lighthouse, recovered cargo & artifact spotlights on shipwrecks, and authentic Pirate Ship Articles & ciphers.',
    },
    {
      lead: 'Streamlined Explore & Layers Menu',
      text: 'Calm initial globe view with a clean 3-zone drawer and verified antique world maps right at the top of Vintage Globe Skins.',
    },
    {
      lead: 'Mobile Bottom-Sheet & Dedication Polish',
      text: 'Cleaner bottom framing on phones and faster loading across mobile and desktop.',
    },
  ],
}
