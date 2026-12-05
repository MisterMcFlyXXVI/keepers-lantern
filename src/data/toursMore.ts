import type { Selection } from '../state'
import { isWaypoint } from '../lib/curves'
import type { Tour } from './voyageOfTheWeek'
import { VOYAGES } from './voyages'

const waypoint = (voyageId: string, name: string): Selection => ({
  kind: 'waypoint',
  voyageId,
  index: Math.max(0, VOYAGES.find((v) => v.id === voyageId)?.route.filter(isWaypoint).findIndex((w) => w.name === name) ?? 0),
})

/** Five more guided tours, from the Mediterranean to the high Arctic. */
export const TOURS_MORE: Tour[] = [
  {
    id: 'middle-sea',
    title: 'The Middle Sea',
    subtitle: 'Galleys, the Pharos and the battles of the Mediterranean',
    stops: [
      {
        chapter: 'I',
        title: 'Triremes in the narrows',
        narration:
          'In 480 BC the Greek fleet lured the much larger Persian navy into the narrow strait behind Salamis. Packed together, the Persian ships could not manoeuvre, and the Greek triremes rammed them one after another while Xerxes watched from the shore.',
        selection: { kind: 'maritime', id: 'salamis' },
        zoom: 8,
      },
      {
        chapter: 'II',
        title: 'The first lighthouse',
        narration:
          'Around 280 BC the Ptolemies finished a great tower on the island of Pharos at Alexandria, one of the Seven Wonders of the ancient world. Its name became the word for lighthouse in many languages. Earthquakes brought it down in the Middle Ages, and its stones went into the fortress that stands on the site today.',
        selection: { kind: 'lighthouse', id: 'pharos-alexandria' },
        zoom: 9,
      },
      {
        chapter: 'III',
        title: 'Antony and Cleopatra',
        narration:
          'On 2 September 31 BC Octavian’s fleet under Agrippa met Mark Antony and Cleopatra off Actium. In the middle of the battle Cleopatra’s squadron broke away for Egypt and Antony followed her. The victory made Octavian the first emperor of Rome. The sky in the reading is shown for that night.',
        selection: { kind: 'maritime', id: 'actium' },
        zoom: 8,
      },
      {
        chapter: 'IV',
        title: 'The last battle of the galleys',
        narration:
          'In October 1571 more than four hundred oared galleys met at the mouth of the Gulf of Patras. The Holy League’s victory at Lepanto ended the age of great galley fleets. Among the wounded was Miguel de Cervantes.',
        selection: { kind: 'maritime', id: 'lepanto' },
        zoom: 7,
      },
      {
        chapter: 'V',
        title: 'Tonight at the Pillars of Hercules',
        narration:
          'At the western door of the Mediterranean, the Atlantic pours in over a sill of rock. Ancient sailors thought this was the edge of the world. Here is tonight’s sky over the strait.',
        selection: { kind: 'maritime', id: 'strait-of-gibraltar' },
        zoom: 8,
        showSky: true,
      },
    ],
  },
  {
    id: 'spice-monsoon',
    title: 'The Spice & Monsoon Route',
    subtitle: 'Treasure fleets, pepper and the winds of the Indian Ocean',
    stops: [
      {
        chapter: 'I',
        title: 'The treasure fleet in Africa',
        narration:
          'Early in the fifteenth century the Ming treasure fleets of Zheng He crossed the Indian Ocean as far as the coast of East Africa. Malindi sent a giraffe to the emperor’s court, where people took it for a creature of good omen.',
        selection: waypoint('zheng-he', 'Malindi'),
        zoom: 6,
        voyageId: 'zheng-he',
      },
      {
        chapter: 'II',
        title: 'Da Gama reaches India',
        narration:
          'Eighty years later Vasco da Gama came up the same coast from the south. At Malindi he took on a pilot who knew the monsoon route, and on 20 May 1498 the Portuguese anchored off Calicut, the great pepper market of the Malabar coast.',
        selection: waypoint('da-gama', 'Calicut (Kappad)'),
        zoom: 6,
        voyageId: 'da-gama',
      },
      {
        chapter: 'III',
        title: 'The market of the Gulf',
        narration:
          'Hormuz, a small red island at the mouth of the Gulf, controlled one of the richest trades in the world. The Portuguese took it in 1507 and held it until 1622.',
        selection: { kind: 'maritime', id: 'hormuz-island' },
        zoom: 9,
      },
      {
        chapter: 'IV',
        title: 'The gate of grief',
        narration:
          'Every ship between the Red Sea and the Indian Ocean must pass through Bab-el-Mandeb. After the Suez Canal opened in 1869 it became one of the busiest sea gates on earth.',
        selection: { kind: 'maritime', id: 'bab-el-mandeb' },
        zoom: 8,
      },
      {
        chapter: 'V',
        title: 'Tonight over Zanzibar',
        narration:
          'The dhows still come to Zanzibar on the monsoon winds, as they have for a thousand years. Here is tonight’s sky over Stone Town.',
        selection: { kind: 'maritime', id: 'zanzibar-stone-town' },
        zoom: 10,
        showSky: true,
      },
    ],
  },
  {
    id: 'south-china-sea',
    title: 'South China Sea & Malacca',
    subtitle: 'Junks, pirates and the lights of the narrow seas',
    stops: [
      {
        chapter: 'I',
        title: 'A Song dynasty merchantman',
        narration:
          'The Nanhai One, a merchant ship of the Southern Song, sank off the coast of Guangdong with a cargo of porcelain and metalwork bound for the markets of the south. In 2007 the whole wreck was lifted in a steel box and moved into a museum, where it is still being excavated.',
        selection: { kind: 'wreck', id: 'nanhai-one' },
        zoom: 8,
      },
      {
        chapter: 'II',
        title: 'The fleet’s storehouse',
        narration:
          'Zheng He made Malacca the base and storehouse of the treasure fleets, and under Chinese protection the little port grew into one of the great markets of Asia.',
        selection: waypoint('zheng-he', 'Malacca'),
        zoom: 7,
        voyageId: 'zheng-he',
      },
      {
        chapter: 'III',
        title: 'The light on the white rock',
        narration:
          'Horsburgh Lighthouse was built on the rock of Pedra Branca at the eastern entrance to the Singapore Strait, and first lit in 1851. It is named after James Horsburgh, the hydrographer of the East India Company.',
        selection: { kind: 'lighthouse', id: 'horsburgh' },
        zoom: 10,
      },
      {
        chapter: 'IV',
        title: 'The pirate queen',
        narration:
          'In the first years of the nineteenth century Zheng Yi Sao commanded the Red Flag Fleet, a confederation of hundreds of junks in the Pearl River Delta. She fought the Qing navy to a standstill, and in 1810 she negotiated a surrender on her own terms.',
        selection: { kind: 'pirate', id: 'red-flag-fleet' },
        zoom: 8,
      },
      {
        chapter: 'V',
        title: 'Tonight over Victoria Harbour',
        narration:
          'The Hong Kong Observatory was founded in 1883 to give the harbour accurate time and warning of typhoons. Here is tonight’s sky over Kowloon.',
        selection: { kind: 'maritime', id: 'hong-kong-observatory' },
        zoom: 11,
        showSky: true,
      },
    ],
  },
  {
    id: 'roaring-forties',
    title: 'The Roaring Forties & Cape Horn',
    subtitle: 'The great capes of the clipper route',
    stops: [
      {
        chapter: 'I',
        title: 'The Cape of Good Hope',
        narration:
          'Bartolomeu Dias rounded the tip of Africa in 1488, and the cape opened the sea road to India. The legend of the Flying Dutchman grew up among the sailors who beat against its winds.',
        selection: { kind: 'maritime', id: 'cape-of-good-hope' },
        zoom: 8,
      },
      {
        chapter: 'II',
        title: 'Running the easting down',
        narration:
          'From the Cape, ships bound for Australia ran east for weeks in the westerly gales of the forties. Matthew Flinders made his landfall at Cape Leeuwin, the south-west corner of the continent, in December 1801.',
        selection: waypoint('investigator', 'Cape Leeuwin'),
        zoom: 6,
        voyageId: 'investigator',
      },
      {
        chapter: 'III',
        title: 'Landfall in the dark',
        narration:
          'At the end of that long run, the clipper Loch Ard struck the cliffs of Victoria’s Shipwreck Coast before dawn on 1 June 1878. Only two of the fifty-four people aboard survived, both young: the apprentice Tom Pearce and Eva Carmichael.',
        selection: { kind: 'wreck', id: 'loch-ard' },
        zoom: 9,
      },
      {
        chapter: 'IV',
        title: 'The Horn',
        narration:
          'Schouten and Le Maire rounded the southern tip of the Americas in 1616 and named it for the town of Hoorn. For three centuries the square-riggers fought their way west around it against the gales, sometimes for weeks.',
        selection: { kind: 'maritime', id: 'cape-horn' },
        zoom: 7,
      },
      {
        chapter: 'V',
        title: 'Tonight at the end of the world',
        narration:
          'The little lighthouse of Les Éclaireurs stands in the Beagle Channel off Ushuaia. Here is tonight’s sky over the channel, where the Southern Cross rides high.',
        selection: { kind: 'lighthouse', id: 'les-eclaireurs' },
        zoom: 10,
        showSky: true,
      },
    ],
  },
  {
    id: 'high-arctic',
    title: 'High Arctic Explorers',
    subtitle: 'Fram, Gjøa and the frozen top of the world',
    stops: [
      {
        chapter: 'I',
        title: 'The top of Europe',
        narration:
          'Richard Chancellor named the North Cape in 1553, searching for a north-east passage to China. Every Arctic expedition from Norway since has passed under its cliff.',
        selection: { kind: 'maritime', id: 'nordkapp' },
        zoom: 8,
      },
      {
        chapter: 'II',
        title: 'Frozen in on purpose',
        narration:
          'In September 1893 Nansen let the Fram freeze into the pack north of Siberia. Her rounded hull was built to be squeezed up by the ice instead of crushed, and for almost three years she drifted west across the Arctic Ocean.',
        selection: waypoint('fram', 'Frozen in, north of the New Siberian Islands'),
        zoom: 4,
        voyageId: 'fram',
      },
      {
        chapter: 'III',
        title: 'North on skis',
        narration:
          'In March 1895 Nansen and Hjalmar Johansen left the ship with dogs, sledges and kayaks. They reached 86°14′N, further north than anyone before them, then wintered in a stone hut on Franz Josef Land.',
        selection: waypoint('fram', 'Nansen and Johansen leave the ship'),
        zoom: 4,
        voyageId: 'fram',
      },
      {
        chapter: 'IV',
        title: 'Through the Northwest Passage',
        narration:
          'A few years later Roald Amundsen, who had learned from Nansen, took the little Gjøa through the Northwest Passage. He spent two winters at Gjøa Haven learning from the Netsilik Inuit how to travel and dress in the Arctic.',
        selection: waypoint('gjoa', 'Gjøa Haven, King William Island'),
        zoom: 6,
        voyageId: 'gjoa',
      },
      {
        chapter: 'V',
        title: 'Tonight over Svalbard',
        narration:
          'Svalbard was the jumping-off point for the race to the Pole, from Andrée’s balloon to Amundsen’s airship. Here is tonight’s sky over the islands, in the polar night or the midnight sun, depending on the season.',
        selection: { kind: 'maritime', id: 'svalbard' },
        zoom: 7,
        showSky: true,
      },
    ],
  },
]
