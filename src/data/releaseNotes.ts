/** One entry of the Ship's Log: what changed in a release, shown once to returning visitors. */
export interface ReleaseNotes {
  /** Compared with the version saved in localStorage; a new value shows the card again. */
  version: string
  date: string
  title: string
  highlights: { lead: string; text: string }[]
}

export const CURRENT_RELEASE: ReleaseNotes = {
  // The app's own version from package.json (set at build time by vite.config.ts).
  version: __APP_VERSION__,
  date: 'December 2026',
  title: 'The Norse & Viking Update',
  highlights: [
    {
      lead: 'Five Viking voyages',
      text: 'Follow Erik the Red to Greenland, Leif Erikson to Vinland, Ohthere round the North Cape to the White Sea, the Varangians down the rivers to Constantinople, and Ingvar the Far-Travelled to the Caspian. River and portage legs are marked as such.',
    },
    {
      lead: 'Viking ships and sea battles',
      text: 'The Skuldelev ships, the Oseberg and Gokstad burials and the Hedeby harbour wrecks join Featured Shipwrecks, and the battles of Hjörungavágr and Svolder join Naval Battles, each with the sky on the day.',
    },
    {
      lead: 'Norse & Viking Sites',
      text: 'A new Atlas switch under Wonders & Sacred Sites: Þingvellir, Birka, Hedeby and the Danevirke, Jelling, Trelleborg, the Rök runestone, and a hatched search zone for the lost Jomsborg.',
    },
    {
      lead: 'Sagas of the sea',
      text: 'Three Norse sea legends (Rán and Ægir, the hafgufa, and Raven-Flóki’s ravens and sun-stone) and a new tour, Saga of the Longships: From Scandinavia to Vinland.',
    },
  ],
}
