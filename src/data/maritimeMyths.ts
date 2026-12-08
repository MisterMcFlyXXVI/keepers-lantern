import type { MaritimeFact, MaritimePoi, MythTradition } from './maritimeLandmarks'

/**
 * Myths & Legends of the Sea: 50 stories anchored to the real islands, straits,
 * cliffs and shoals where sailors and storytellers set them, in five traditions,
 * and two mythic voyages drawn as dashed lines.
 *
 * Each entry has two halves: the myth as its oldest surviving sources tell it,
 * and the Mariner's Reality, the tide, volcano, current, mirage or landmark that
 * made the place a fitting home for the story. Where a story's location is a
 * later identification rather than the source's own, the entry says so.
 *
 * Mythic places have no single night for the historical sky, so most dates are
 * centuries or BC, which the date parser leaves alone. Pictures come from
 * Wikipedia and Wikimedia Commons (`art`), looked up live in the reader's
 * browser.
 */

export const MYTH_TRADITIONS: { id: MythTradition; label: string; short: string }[] = [
  { id: 'greek', label: 'Greek & Mediterranean', short: 'Greek & Med' },
  { id: 'norse', label: 'Norse, Celtic & North Atlantic', short: 'Norse & Celtic' },
  { id: 'polynesian', label: 'Polynesian & Pacific', short: 'Polynesian' },
  { id: 'eastern', label: 'Arabian, Indian Ocean & East Asian', short: 'Eastern & Arabian' },
  { id: 'phantom', label: 'Maritime Folklore & Phantom Waters', short: 'Phantom Seas' },
]

export const MYTH_TRADITION_LABEL = Object.fromEntries(MYTH_TRADITIONS.map((t) => [t.id, t.label])) as Record<MythTradition, string>

const f = (label: string, value: string): MaritimeFact => ({ label, value })

const HOMER = 'Homer, Odyssey'
const APOLLONIUS = 'Apollonius of Rhodes, Argonautica'

export const MARITIME_MYTHS: MaritimePoi[] = [
  // --- Greek & Mediterranean (14) ----------------------------------------------
  {
    id: 'myth-ithaca',
    category: 'myth',
    name: 'Ithaca: Odysseus Comes Home',
    place: 'Ithaca, Ionian Islands, Greece',
    lat: 38.367,
    lon: 20.718,
    date: '8th century BC',
    dateWhat: 'Earliest telling',
    lede: 'The rocky island Odysseus spent twenty years trying to reach.',
    facts: [
      f('Figures', 'Odysseus, Penelope, Telemachus, the suitors, the swineherd Eumaeus, the old dog Argos'),
      f('Where', 'Modern Ithaki; some scholars argue Homer’s Ithaca was the Paliki peninsula of neighbouring Kefalonia'),
    ],
    story:
      'Ten years at Troy and ten more at sea brought Odysseus home alone. The Phaeacians set him ashore asleep in the harbour of Phorcys, and Athena disguised him as a beggar. Only his old dog Argos knew him, wagged his tail, and died.\n\nPenelope had held off the suitors by weaving a shroud by day and unpicking it by night. She set them a test: to string Odysseus’s great bow and shoot an arrow through twelve axe-heads. None could but the beggar, who then turned the bow on the suitors.',
    wiki: 'Ithaca',
    myth: {
      tradition: 'greek',
      figures: 'Odysseus & Penelope',
      source: HOMER,
      sourceNote: 'Books 13–23, the homecoming. The poem was probably written down in the late 8th or 7th century BC.',
      reality:
        'Ithaca is a mountainous island of narrow bays, and its main harbour at Vathy is one of the most sheltered in Greece: a ship can lie there out of every wind. Homer’s Ithaca “lies low, farthest out to sea towards the west”, which fits the real island poorly, and the puzzle has driven two centuries of rival maps.\n\nIn the cave at Polis Bay archaeologists found bronze tripods like those the Phaeacians gave Odysseus, and a clay mask fragment inscribed as a vow to Odysseus: by the Hellenistic age, islanders were honouring him as a local hero.',
      art: { wiki: 'Penelope', search: 'Penelope', context: 'suitors' },
    },
  },
  {
    id: 'myth-scylla-charybdis',
    category: 'myth',
    name: 'Scylla & Charybdis',
    place: 'Strait of Messina, between Sicily and Calabria, Italy',
    lat: 38.245,
    lon: 15.655,
    date: '8th century BC',
    dateWhat: 'Earliest telling',
    lede: 'A six-headed monster on one side of the strait, a swallowing whirlpool on the other.',
    facts: [
      f('Figures', 'Scylla, Charybdis, Odysseus; the Argo passed the same strait guided by the sea nymph Thetis'),
      f('Where', 'Charybdis off Capo Peloro on the Sicilian shore; Scylla’s rock at the town of Scilla in Calabria'),
      f('In English', '“Between Scylla and Charybdis”: between two dangers, where avoiding one means meeting the other'),
    ],
    story:
      'Circe warned Odysseus of the two dangers. Scylla lived in a cave high on a cliff, with six long necks and six heads, each with three rows of teeth; she took a sailor in every mouth from any ship that passed. Across the strait, under a fig tree, Charybdis sucked down the black water three times a day and spewed it up again.\n\nOdysseus steered close to Scylla rather than lose the whole ship to the whirlpool. Six of his men were snatched from the deck, the most pitiful sight, he said, of all his wanderings.',
    wiki: 'Strait of Messina',
    myth: {
      tradition: 'greek',
      figures: 'Scylla & Charybdis',
      source: HOMER,
      sourceNote: 'Book 12. Apollonius’s Argonautica (3rd century BC) brings the Argo through the same strait.',
      reality:
        'The strait is barely 3 km wide at its northern end, and it joins two seas whose tides are out of step: when the Tyrrhenian is high, the Ionian is low. Water pours through first one way and then the other, at several knots, with standing waves, sharp current edges that sailors call tagli, and eddies (the garofali) off Capo Peloro.\n\nFor an oared ship that strayed into an eddy or was driven onto the Calabrian cliffs, the two dangers were real. Deep cold water welling up here also brings deep-sea fish to the surface, and on still summer days the Fata Morgana mirage builds towers and walls above the far shore.',
      art: { wiki: 'Scylla', search: 'Scylla', context: 'Charybdis' },
    },
  },
  {
    id: 'myth-aeolia',
    category: 'myth',
    name: 'Aeolia: The Bag of the Winds',
    place: 'Stromboli, Aeolian Islands, Italy',
    lat: 38.794,
    lon: 15.211,
    date: '8th century BC',
    dateWhat: 'Earliest telling',
    lede: 'Where the keeper of the winds sewed up every storm in an ox-hide bag.',
    facts: [
      f('Figures', 'Aeolus, son of Hippotes, keeper of the winds; Odysseus and his crew'),
      f('Where', 'The Aeolian Islands bear his name; Lipari and Stromboli have both been called his seat'),
    ],
    story:
      'Aeolus lived on a floating island ringed with a wall of bronze. He feasted Odysseus for a month, then gave him an ox-hide bag holding every wind but the gentle west wind that would carry him home.\n\nFor nine days they sailed, until Ithaca was in sight and the watch-fires could be seen. Odysseus fell asleep at last; his crew, sure the bag held treasure, opened it. The winds burst out and drove them all the way back to Aeolia, where the keeper turned them away as men the gods must hate.',
    wiki: 'Stromboli',
    myth: {
      tradition: 'greek',
      figures: 'Aeolus',
      source: HOMER,
      sourceNote: 'Book 10. Virgil’s Aeneid (Book 1) shows Aeolus keeping the winds penned in a cave.',
      reality:
        'Stromboli has erupted in small bursts every few minutes for at least two thousand years, so it has long been called the Lighthouse of the Mediterranean. Sailors used its glow by night and its plume by day as a seamark.\n\nThe plume also showed the wind. The geographer Strabo, citing Polybius, says the islanders could foretell the wind three days ahead from the smoke and flame of Strongyle, which is how they explained the story of Aeolus as master of the winds.',
      art: { wiki: 'Aeolus', search: 'Aeolus', context: 'winds' },
    },
  },
  {
    id: 'myth-sirens',
    category: 'myth',
    name: 'The Sirens’ Islands',
    place: 'Li Galli, off Positano, Amalfi Coast, Italy',
    lat: 40.581,
    lon: 14.431,
    date: '8th century BC',
    dateWhat: 'Earliest telling',
    lede: 'Three islets where singers on a meadow of bones lured sailors to their deaths.',
    facts: [
      f('Figures', 'The Sirens; Odysseus bound to the mast; in the Argonautica, Orpheus and Butes'),
      f('Ancient name', 'Sirenoussai, the Sirens’ islands; Strabo also places a sanctuary of the Sirens on the nearby Sorrento peninsula'),
      f('Later owners', 'The choreographer Léonide Massine, then the dancer Rudolf Nureyev'),
    ],
    story:
      'Circe told Odysseus how to pass the Sirens. His crew stopped their ears with beeswax; he had himself bound to the mast to hear the song and ordered them to tie him tighter if he begged to be freed. The Sirens sang that they knew everything that happened at Troy and everything on earth. He begged; they rowed on.\n\nIn the Argonautica, Orpheus drowned their song with his lyre. Only Butes leapt overboard, and Aphrodite snatched him from the sea.',
    wiki: 'Li Galli',
    myth: {
      tradition: 'greek',
      figures: 'The Sirens',
      source: HOMER,
      sourceNote: 'Book 12; also Apollonius, Argonautica, Book 4. Homer gives no number; later writers name two or three Sirens.',
      reality:
        'Homer says that as the ship neared the Sirens the wind dropped to a dead calm and the men took to the oars. Steep headlands like the Sorrento peninsula throw wind shadows: a ship running before a breeze can slat in a sudden calm under the cliffs, then be caught by a gust where the wind wraps round.\n\nThe islets themselves are steep limestone with surf at their feet and no beach to land on. A ship becalmed nearby with swell setting onto the rocks was in real danger, and a pleasant shore with singing on it would be the worst place to steer for.',
      art: { wiki: 'Siren (mythology)', search: 'Ulysses and the Sirens' },
    },
  },
  {
    id: 'myth-aeaea',
    category: 'myth',
    name: 'Aeaea: Circe’s Island',
    place: 'Monte Circeo, Lazio, Italy',
    lat: 41.232,
    lon: 13.05,
    date: '8th century BC',
    dateWhat: 'Earliest telling',
    lede: 'The witch’s island where Odysseus’s men were turned into swine.',
    facts: [
      f('Figures', 'Circe, daughter of the Sun; Odysseus; Hermes, who gave him the herb moly; Elpenor'),
      f('Where', 'Identified with Monte Circeo since antiquity; the name itself remembers her'),
    ],
    story:
      'Odysseus’s scouts found a stone house in a forest clearing, with wolves and lions fawning round it. Circe gave them cheese, barley and honey laced with drugs, and with a touch of her wand they became pigs.\n\nHermes met Odysseus on the path and gave him moly, a herb with a black root and a milk-white flower, against her magic. Circe’s potion failed on him; she restored his men, and they stayed a full year. When they left, she sent Odysseus to the edge of the world to consult the dead.',
    wiki: 'Monte Circeo',
    myth: {
      tradition: 'greek',
      figures: 'Circe',
      source: HOMER,
      sourceNote: 'Books 10–12. Theophrastus and Pliny the Elder report that Circeii was once an island.',
      reality:
        'Monte Circeo is a limestone ridge 541 m high, standing alone at the sea’s edge. Behind it lay the Pontine Marshes, so flat and low that from a ship it looked like an island. Ancient writers thought it had been one, cut off by water that later silted up.\n\nFor coasting ships it was the great landmark between Rome and Naples, visible far out to sea. Its caves have long histories of their own: in the Grotta Guattari, in 1939, Neanderthal remains were found.',
      art: { wiki: 'Circe', search: 'Circe', context: 'Odysseus' },
    },
  },
  {
    id: 'myth-lotus-eaters',
    category: 'myth',
    name: 'The Land of the Lotus-Eaters',
    place: 'Djerba, Gulf of Gabès, Tunisia',
    lat: 33.808,
    lon: 10.858,
    date: '8th century BC',
    dateWhat: 'Earliest telling',
    lede: 'Where a sweet fruit made sailors forget their way home.',
    facts: [
      f('Figures', 'The Lotophagi (Lotus-Eaters); three of Odysseus’s scouts'),
      f('Where', 'Herodotus places the Lotus-Eaters on the Libyan coast; Djerba has been named their island since antiquity'),
      f('In English', 'Tennyson’s poem “The Lotos-Eaters” (1832)'),
    ],
    story:
      'After rounding Cape Malea, Odysseus was blown south for nine days by a north wind. On the tenth he reached the land of the Lotus-Eaters, a peaceful people who offered his scouts the honey-sweet lotus.\n\nThose who ate it lost all wish to return home and wanted only to stay and eat lotus. Odysseus dragged them weeping back to the ships, tied them under the benches and put to sea before anyone else could taste it.',
    wiki: 'Djerba',
    myth: {
      tradition: 'greek',
      figures: 'The Lotus-Eaters',
      source: HOMER,
      sourceNote: 'Book 9. Herodotus (Histories 4.177) describes a lotus fruit the size of a mastic berry, sweet as a date, made into wine.',
      reality:
        'A northerly gale blowing for days, like the summer meltemi, would drive a ship from the southern capes of Greece towards Africa, as the poem says. The Gulf of Gabès was also feared for the Lesser Syrtis: wide, shallow, shifting shoals where ships went aground far from land. It has the largest tides in the Mediterranean.\n\nThe lotus itself is usually identified with the jujube, Ziziphus lotus, whose sweet fruit grows wild here, or with the date and its wine.',
      art: { wiki: 'Lotophagi', search: 'Lotus-eaters' },
    },
  },
  {
    id: 'myth-cyclops',
    category: 'myth',
    name: 'The Cyclops’ Island',
    place: 'Favignana, Egadi Islands, Sicily, Italy',
    lat: 37.928,
    lon: 12.328,
    date: '8th century BC',
    dateWhat: 'Earliest telling',
    lede: 'A goat-filled island off the land of the one-eyed giants.',
    facts: [
      f('Figures', 'Polyphemus, son of Poseidon; Odysseus, who called himself “Nobody”'),
      f('Where', 'Favignana was ancient Aegusa, “goat island”, like the Goat Island off the Cyclopes’ land; Aci Trezza near Etna claims Polyphemus too, its sea stacks the rocks he threw'),
    ],
    story:
      'Odysseus and twelve men entered a cave full of cheeses and lambs. Its owner, the one-eyed Polyphemus, came home with his flocks, rolled a huge stone across the door, and began eating the Greeks two at a time.\n\nOdysseus gave him strong wine and told him his name was Nobody. When the giant slept, they drove a burning olive stake into his eye. His neighbours asked who was hurting him: “Nobody!” he roared, and they went away. The Greeks escaped under the bellies of the rams. Odysseus shouted his real name from the ship, and Polyphemus prayed to Poseidon for revenge.',
    wiki: 'Favignana',
    myth: {
      tradition: 'greek',
      figures: 'Polyphemus',
      source: HOMER,
      sourceNote: 'Book 9. Samuel Butler’s The Authoress of the Odyssey (1897) set much of the poem around Trapani and the Egadi Islands.',
      reality:
        'Sicily and Malta were once home to dwarf elephants. Their skulls have one great opening in the middle of the face, where the trunk attached. In 1914 the palaeontologist Othenio Abel suggested that ancient people who found such skulls in caves took them for the skulls of one-eyed giants.\n\nThe volcanic coast near Etna adds boulders and sea stacks that look hurled. Favignana itself is flat limestone with tuna fisheries and quarries, a natural first landfall for ships coming from Africa.',
      art: { wiki: 'Polyphemus', search: 'Polyphemus', context: 'Odysseus' },
    },
  },
  {
    id: 'myth-ogygia',
    category: 'myth',
    name: 'Ogygia: Calypso’s Isle',
    place: 'Gozo, Maltese Islands',
    lat: 36.058,
    lon: 14.268,
    date: '8th century BC',
    dateWhat: 'Earliest telling',
    lede: 'Seven years with a nymph who offered Odysseus immortality.',
    facts: [
      f('Figures', 'Calypso, daughter of Atlas; Odysseus; Hermes, messenger of the gods'),
      f('Where', 'Gozo’s Calypso’s Cave above Ramla Bay; Perejil Island near Ceuta and other places are also proposed'),
    ],
    story:
      'Odysseus was washed up alone on Ogygia, “the navel of the sea”, where Calypso lived in a cave hung with vines, among alders, poplars and cypress. She kept him seven years and offered to make him immortal, but he sat on the shore each day weeping for home.\n\nAt last Zeus sent Hermes to order his release. Calypso gave him tools to build a raft, and a fair wind. Poseidon saw him on the sea and wrecked him off the land of the Phaeacians.',
    wiki: 'Gozo',
    myth: {
      tradition: 'greek',
      figures: 'Calypso',
      source: HOMER,
      sourceNote: 'Books 5 and 7.',
      reality:
        'The Maltese islands lie in mid-sea between Sicily and Africa: a lone landfall for a raft or a storm-driven ship, much as Homer’s “navel of the sea” suggests. Gozo has a red-sand bay at Ramla, sheltered from the north, with caves in the cliffs above it.\n\nThe island was already ancient in Homer’s day. Its Ġgantija temples were built around 3600 BC, before the pyramids of Egypt; local legend says a giantess raised them.',
      art: { wiki: 'Calypso (mythology)', search: 'Calypso', context: 'Odysseus' },
    },
  },
  {
    id: 'myth-scheria',
    category: 'myth',
    name: 'Scheria: Land of the Phaeacians',
    place: 'Corfu, Ionian Islands, Greece',
    lat: 39.592,
    lon: 19.924,
    date: '8th century BC',
    dateWhat: 'Earliest telling',
    lede: 'The island of master seafarers who carried Odysseus home in a single night.',
    facts: [
      f('Figures', 'Nausicaa, King Alcinous, Queen Arete, the bard Demodocus'),
      f('Where', 'Identified with Corfu (Kerkyra) since antiquity; the islet of Pontikonisi is said to be the Phaeacian ship turned to stone'),
    ],
    story:
      'Washed ashore naked from Calypso’s raft, Odysseus woke to girls playing ball by a river. The princess Nausicaa, who had come to wash clothes, gave him a cloak and led him to her father’s palace. There, when the bard sang of Troy, he wept, and told his story.\n\nThe Phaeacians’ ships needed no helmsmen: they knew the minds of men and every harbour. They carried him home asleep. As the ship came back, Poseidon struck it to stone at the mouth of the harbour.',
    wiki: 'Corfu',
    myth: {
      tradition: 'greek',
      figures: 'Nausicaa & the Phaeacians',
      source: HOMER,
      sourceNote: 'Books 6–13. Thucydides reports that the Corcyraeans boasted of the Phaeacians’ naval fame.',
      reality:
        'Corfu commands the entrance to the Adriatic and the crossing to Italy. In the 5th century BC Corcyra had the second-largest navy in Greece, and its quarrel with Corinth helped start the Peloponnesian War: a people famous for ships, like Homer’s Phaeacians.\n\nThe small rock of Pontikonisi, with its chapel at the mouth of the Chalkiopoulos lagoon, looks like a ship under sail from the shore, which is why it is shown as the petrified Phaeacian vessel.',
      art: { wiki: 'Nausicaa', search: 'Nausicaa', context: 'Odysseus' },
    },
  },
  {
    id: 'myth-symplegades',
    category: 'myth',
    name: 'The Clashing Rocks',
    place: 'Northern entrance of the Bosporus, Istanbul, Türkiye',
    lat: 41.232,
    lon: 29.118,
    date: '3rd century BC',
    dateWhat: 'The Argonautica written',
    lede: 'Two rocks that crashed together on any ship that tried to pass.',
    facts: [
      f('Figures', 'Jason and the Argonauts; Phineus the blind seer; Athena; the dove'),
      f('Ancient names', 'The Symplegades or Cyanean (dark-blue) Rocks'),
      f('Where', 'Rocks off Rumelifeneri at the Black Sea mouth of the Bosporus are pointed out as the Cyanean Rocks'),
    ],
    story:
      'The blind seer Phineus told the Argonauts how to pass the rocks that guarded the Black Sea: let a dove fly first. If it got through, they should row with all their strength.\n\nThe dove passed, losing only the tips of its tail feathers. The Argo shot through as the rocks came together again, with Athena pushing the stern; the rocks sheared off only its ornament. Fated to stand still once a ship had passed, the rocks never moved again.',
    wiki: 'Symplegades',
    myth: {
      tradition: 'greek',
      figures: 'The Symplegades & the Argo',
      source: APOLLONIUS,
      sourceNote: 'Book 2. The Odyssey (Book 12) mentions the Wandering Rocks and says the Argo alone passed them.',
      reality:
        'Seen from a ship moving across the strait mouth, rocks on either side slide against each other: they seem to open and close. Sudden fog and spray add to it.\n\nThe Bosporus is also a one-way street on the surface. Fresher water from the rivers that feed the Black Sea runs south through the strait at several knots, with saltier Mediterranean water running north beneath it. For an oared ship heading into the Black Sea, the last narrows meant rowing hard against the stream, often against a north wind too.',
      art: { wiki: 'Argonauts', search: 'Argonauts', context: 'Argo' },
    },
  },
  {
    id: 'myth-colchis',
    category: 'myth',
    name: 'Colchis: The Golden Fleece',
    place: 'Poti, mouth of the Rioni (ancient Phasis), Georgia',
    lat: 42.149,
    lon: 41.671,
    date: '3rd century BC',
    dateWhat: 'The Argonautica written',
    lede: 'The far shore of the Black Sea where Jason won the fleece.',
    facts: [
      f('Figures', 'Jason, Medea, King Aeëtes, the sleepless dragon'),
      f('Where', 'The Argo anchored in the river Phasis, the modern Rioni, which reaches the sea at Poti'),
    ],
    story:
      'King Aeëtes promised the fleece if Jason could yoke fire-breathing bulls, plough a field and sow it with dragon’s teeth. Medea, the king’s daughter, fell in love with him and gave him an ointment that made him proof against fire and iron.\n\nArmed men sprang from the furrows; Jason threw a stone among them and they killed one another. Medea then sang the dragon guarding the fleece to sleep in its sacred grove, and they fled down the Phasis to the sea with the fleece shining like lightning.',
    wiki: 'Colchis',
    myth: {
      tradition: 'greek',
      figures: 'Jason & Medea',
      source: APOLLONIUS,
      sourceNote: 'Books 3–4; the story was already old, and Pindar’s 4th Pythian Ode (462 BC) tells it.',
      reality:
        'Colchis was rich in gold. Strabo writes that in the mountains above it, people caught the gold dust carried down by torrents in fleeces and perforated troughs: a sheepskin pegged in a stream traps flakes of gold in its wool. A golden fleece may be a memory of the practice.\n\nThe Phasis was the end of the known sea for early Greek sailors, at the far eastern corner of the Black Sea, and the voyage there was the great test of seamanship.',
      art: { wiki: 'Golden Fleece', search: 'Golden Fleece', context: 'Jason' },
    },
  },
  {
    id: 'myth-sounion',
    category: 'myth',
    name: 'Cape Sounion: Aegeus’s Leap',
    place: 'Cape Sounion, Attica, Greece',
    lat: 37.65,
    lon: 24.025,
    date: '1st century AD',
    dateWhat: 'Plutarch’s Life of Theseus',
    lede: 'Where a king watching for a white sail saw a black one, and gave the Aegean its name.',
    facts: [
      f('Figures', 'King Aegeus, his son Theseus, Poseidon'),
      f('The temple', 'The Temple of Poseidon, built about 440 BC on the cliff top'),
      f('Where', 'Some tellings, Plutarch’s among them, have Aegeus fall from the Acropolis instead'),
    ],
    story:
      'Theseus sailed to Crete with the youths sent as tribute to the Minotaur. His father Aegeus asked him to hoist a white sail on the way home if he lived; the ship would come back under its black sail if he had died.\n\nTheseus killed the Minotaur but forgot the signal. Aegeus, watching from the headland, saw the black sail, believed his son dead and threw himself into the sea, which has carried his name ever since.',
    wiki: 'Cape Sounion',
    myth: {
      tradition: 'greek',
      figures: 'Aegeus & Theseus',
      source: 'Plutarch, Life of Theseus',
      sourceNote: 'Plutarch (about AD 100) gathers older accounts; the black-sail story is told by Catullus and others.',
      reality:
        'Sounion is the last headland of Attica, where every ship bound for Athens from the Aegean turns up into the Saronic Gulf. A watcher there sees ships hours before they reach harbour, which is why the story puts Aegeus on this cliff.\n\nThe marble temple, about 60 m above the sea, was a seamark for sailors: the first sight of home and the last of it. Byron is said to have carved his name on one of its columns.',
      art: { wiki: 'Aegeus', search: 'Temple of Poseidon', context: 'Sounion' },
    },
  },
  {
    id: 'myth-delos',
    category: 'myth',
    name: 'Delos: The Floating Island',
    place: 'Delos, Cyclades, Greece',
    lat: 37.396,
    lon: 25.27,
    date: '6th century BC',
    dateWhat: 'Homeric Hymn to Apollo',
    lede: 'A wandering island anchored so a goddess could give birth.',
    facts: [
      f('Figures', 'Leto, Apollo, Artemis, Zeus; Hera, who forbade every land to receive Leto'),
      f('Today', 'Uninhabited except for site staff; a UNESCO World Heritage site'),
    ],
    story:
      'Pregnant by Zeus, Leto was refused by every land, for Hera had forbidden any place under the sun to receive her. Only Delos, a rocky island drifting on the sea and not yet rooted to the earth, would take her in.\n\nThere, holding a palm tree, she gave birth to Artemis and Apollo. In later tellings Zeus, or Poseidon, anchored the island to the sea floor on pillars, and it floated no more.',
    wiki: 'Delos',
    myth: {
      tradition: 'greek',
      figures: 'Leto, Apollo & Artemis',
      source: 'Homeric Hymn to Apollo',
      sourceNote: 'The Delian part of the hymn, probably 6th century BC; Callimachus’s Hymn to Delos (3rd century BC) tells of the wandering island.',
      reality:
        'The Cyclades take their name from the circle (kyklos) they form around Delos. Islands in this sea are almost always in sight of one another, and early sailors crossed the Aegean by hopping from one to the next; Delos, small and central, became their meeting place.\n\nIn summer haze low islands often seem to hover above the horizon, and a mirage can lift them clean off the sea. Later, under the Romans, the island’s sheltered harbour made it a free port and one of the busiest markets of the Mediterranean.',
      art: { wiki: 'Leto', search: 'Leto', context: 'Apollo' },
    },
  },
  {
    id: 'myth-thera-knossos',
    category: 'myth',
    name: 'Thera & Knossos: The Minotaur and Atlantis',
    place: 'Santorini caldera, Aegean Sea (Knossos lies 110 km south on Crete)',
    lat: 36.404,
    lon: 25.396,
    date: '4th century BC',
    dateWhat: 'Plato tells of Atlantis',
    lede: 'A bull-headed monster in a maze, and an island empire swallowed by the sea.',
    facts: [
      f('Figures', 'King Minos, the Minotaur, Theseus, Ariadne, Daedalus; Plato’s Atlanteans'),
      f('The eruption', 'Thera erupted in the Late Bronze Age, in the 17th or 16th century BC, one of the largest eruptions of the last 10,000 years'),
      f('Knossos', 'The great Minoan palace on Crete, excavated by Arthur Evans from 1900'),
    ],
    story:
      'King Minos of Crete kept the Minotaur, half man and half bull, in the Labyrinth built by Daedalus, and fed it Athenian youths. Theseus volunteered to go; Ariadne, Minos’s daughter, gave him a ball of thread to find his way out, and he killed the beast in the heart of the maze.\n\nPlato’s Timaeus and Critias tell of Atlantis, a great sea power beyond the Pillars of Heracles that attacked Athens and was swallowed by the sea “in a single day and night of misfortune”.',
    wiki: 'Santorini',
    myth: {
      tradition: 'greek',
      figures: 'The Minotaur & Atlantis',
      source: 'Plato, Timaeus and Critias; Plutarch, Life of Theseus',
      sourceNote: 'Plato wrote about 360 BC and presents Atlantis as a story from Egyptian priests; most scholars read it as his own invention.',
      reality:
        'The Thera eruption blew out the middle of a round island and left the flooded caldera, up to about 400 m deep, that ships sail into today. Ash and pumice buried the Bronze Age town of Akrotiri. In 1939 Spyridon Marinatos argued that the eruption and its tsunamis broke Minoan sea power on Crete; linking it to Atlantis is still speculation.\n\nKnossos itself, a palace of corridors and hundreds of rooms decorated with bulls and double axes (labrys), may explain the Labyrinth. Bull-leaping was a Minoan sport shown in its frescoes.',
      art: { wiki: 'Minotaur', search: 'Minotaur', context: 'Theseus' },
    },
  },

  // --- Norse, Celtic & North Atlantic (12) --------------------------------------
  {
    id: 'myth-maelstrom',
    category: 'myth',
    name: 'The Maelstrom',
    place: 'Moskenstraumen, Lofoten, Norway (and Saltstraumen near Bodø)',
    lat: 67.8,
    lon: 12.8,
    approx: true,
    date: '1539',
    dateWhat: 'Drawn on the Carta Marina',
    lede: 'The great whirlpool at the end of Lofoten, said to reach the bottom of the sea.',
    facts: [
      f('Figures', 'In Norse myth, the giantesses Fenja and Menja turning the mill Grotti; later, the sailors of Poe and Verne'),
      f('On the chart', 'Olaus Magnus’s Carta Marina of 1539 shows it as a vast whirlpool off Lofoten'),
      f('In literature', 'Poe, “A Descent into the Maelström” (1841); Verne, Twenty Thousand Leagues Under the Seas (1870)'),
    ],
    story:
      'In the Norse Grottasöngr, King Fródi’s magic mill Grotti ground out gold and peace, turned by two captive giantesses. A sea-king stole it and ordered it to grind salt; it ground so much that his ship sank, and the mill went on turning on the sea floor, making a whirlpool where the water pours down through its eye. That is why the sea is salt.\n\nLater writers made the Maelstrom a hole into the earth that could suck down whales and ships. Poe’s fisherman survives by letting go of his boat and clinging to a barrel.',
    wiki: 'Moskstraumen',
    myth: {
      tradition: 'norse',
      figures: 'The mill Grotti',
      source: 'Grottasöngr (the Mill Song), Prose Edda',
      sourceNote: 'Preserved in 13th-century Icelandic manuscripts; Snorri Sturluson tells the salt mill story in the Prose Edda.',
      reality:
        'Twice a day the tide fills and empties the great Vestfjord behind Lofoten. Between Lofotodden and the island of Mosken the flow crosses a shallow ridge, and the streams run fast in opposite directions on either side of it, throwing off eddies and whirlpools. With a gale against the tide, the sea becomes a deadly chaos of breaking water.\n\nSaltstraumen, near Bodø, is one of the strongest tidal currents in the world: a narrow sound through which the tide rushes at up to about 20 knots, with whirlpools several metres across.',
      art: { wiki: 'Grottasǫngr', search: 'Maelstrom' },
    },
  },
  {
    id: 'myth-staffa',
    category: 'myth',
    name: 'Fingal’s Cave',
    place: 'Staffa, Inner Hebrides, Scotland',
    lat: 56.432,
    lon: -6.338,
    date: '1772',
    dateWhat: 'Joseph Banks lands',
    lede: 'A cathedral of basalt columns, named for the giant Fionn mac Cumhaill.',
    facts: [
      f('Figures', 'Fionn mac Cumhaill (Fingal) and the giant Benandonner'),
      f('Gaelic name', 'An Uamh Bhinn, the melodious cave'),
      f('Visitors', 'Mendelssohn (1829, inspiring The Hebrides overture), Keats, Wordsworth, Turner, Queen Victoria'),
    ],
    story:
      'The legend says Fionn mac Cumhaill built a causeway across the sea from Ireland to fight the Scottish giant Benandonner. The Giant’s Causeway in Antrim is one end of it; Staffa’s columns are the other.\n\nIn one telling, Fionn saw how huge his rival was and fled home, where his wife dressed him as a baby. Benandonner saw the size of the “baby” and ran back to Scotland, tearing up the causeway behind him. James Macpherson’s Ossian poems of the 1760s gave the hero the name Fingal, and the cave was named after him.',
    wiki: 'Fingal’s Cave',
    myth: {
      tradition: 'norse',
      figures: 'Fionn mac Cumhaill',
      source: 'Irish and Scottish Gaelic oral tradition; James Macpherson, Ossian (1760s)',
      sourceNote: 'The Fenian Cycle of Irish tales goes back to medieval manuscripts; the causeway story was written down much later.',
      reality:
        'About 60 million years ago, as the North Atlantic opened, thick lava flows ponded and cooled slowly. Shrinking as it cooled, the basalt cracked into columns, mostly six-sided, like mud drying in a pond. The same lava field forms the Giant’s Causeway in Ireland: the giant’s two ends of the road are one rock.\n\nSwell running into the cave booms and echoes off its roof, hence the “melodious cave”. Staffa has no harbour; boats land only in calm weather, and in an Atlantic swell the island is unapproachable.',
      art: { wiki: 'Fingal’s Cave', search: "Fingal's Cave" },
    },
  },
  {
    id: 'myth-corryvreckan',
    category: 'myth',
    name: 'Corryvreckan & the Blue Men of the Minch',
    place: 'Gulf of Corryvreckan, between Jura and Scarba, Scotland (the Minch lies to the north)',
    lat: 56.155,
    lon: -5.72,
    date: 'Aug 1947',
    dateWhat: 'George Orwell capsizes here',
    lede: 'A witch’s washtub of a whirlpool, and storm-kelpies who challenge captains in rhyme.',
    facts: [
      f('Figures', 'The Cailleach Bheur, hag of winter; Prince Breacan; the Blue Men (na Fir Ghorma)'),
      f('Blue Men', 'Said to live in the Sound of Shiant, the “Stream of the Blue Men”, in the Minch'),
      f('Near miss', 'George Orwell, writing Nineteen Eighty-Four on Jura, capsized in the gulf in August 1947 and survived'),
    ],
    story:
      'The Cailleach Bheur washes her great plaid in the whirlpool to bring on winter; when the roar can be heard far inland, the cloth comes out white, and snow covers the hills. Another tale says Prince Breacan anchored here for three days with ropes of hemp, wool and maidens’ hair, to prove his worth. One hair in the last rope came from a faithless girl; it parted, and he drowned.\n\nIn the Minch, the Blue Men rise from the water to call out two lines of verse to a passing captain. If he can answer with the next two, the ship goes free; if not, they swamp it.',
    wiki: 'Gulf of Corryvreckan',
    myth: {
      tradition: 'norse',
      figures: 'The Cailleach & the Blue Men',
      source: 'Scottish Gaelic oral tradition',
      sourceNote: 'Collected by folklorists such as Donald A. Mackenzie (Wonder Tales from Scottish Myth and Legend, 1917).',
      reality:
        'The flood tide from the Atlantic is squeezed between Jura and Scarba, over a sea bed that drops into a deep pit and rises to a rock pinnacle close below the surface. The stream races through at around 8 knots and breaks into whirlpools, upwellings and standing waves; with a westerly gale against the flood the roar carries for miles.\n\nThe Minch has fast, confused streams around the Shiant Isles. Sailors watching dark, boiling water and capsizing seas there gave the danger faces.',
      art: { wiki: 'Blue men of the Minch', search: 'Corryvreckan' },
    },
  },
  {
    id: 'myth-skellig',
    category: 'myth',
    name: 'Skellig Michael & the House of Donn',
    place: 'Skellig Michael, County Kerry, Ireland',
    lat: 51.772,
    lon: -10.539,
    date: '9th century',
    dateWhat: 'The Voyage of St Brendan written',
    lede: 'A monk’s rock at the edge of the world, near the island where the dead gather.',
    facts: [
      f('Figures', 'Donn, lord of the dead; St Brendan the Navigator; the whale Jasconius'),
      f('Tech Duinn', 'The House of Donn, where souls gather, is usually placed on Bull Rock off the Beara peninsula, south-east of the Skelligs'),
      f('The monastery', 'Stone beehive cells on a ledge about 180 m up, occupied from roughly the 6th to the 12th century'),
    ],
    story:
      'In Irish tradition the dead journey west to Tech Duinn, the House of Donn, a rocky island off the south-west coast. Donn was one of the Sons of Míl, drowned off this coast when the Gaels first came to Ireland.\n\nThe Voyage of St Brendan tells how Brendan and his monks sailed west in a leather boat to find the Promised Land of the Saints. They celebrated Easter on an island that turned out to be a whale, Jasconius, and met Judas on a rock in the sea.',
    wiki: 'Skellig Michael',
    myth: {
      tradition: 'norse',
      figures: 'Donn & St Brendan',
      source: 'Navigatio Sancti Brendani Abbatis (The Voyage of St Brendan)',
      sourceNote: 'Latin, probably 9th century; Tech Duinn appears in early Irish texts and the Lebor Gabála Érenn.',
      reality:
        'The Skelligs rise sheer from the Atlantic 12 km off Kerry. The full swell of the ocean breaks on them, and landings are impossible for much of the year: the monks’ isolation was the point.\n\nWestward voyages in skin boats were possible. In 1976–77 Tim Severin sailed a replica leather curragh, Brendan, from Ireland to Newfoundland by way of the Hebrides, the Faroes and Iceland, the stepping-stone route the Navigatio seems to describe.',
      art: { wiki: 'Brendan the Navigator', search: 'Saint Brendan', context: 'whale' },
    },
  },
  {
    id: 'myth-hy-brasil',
    category: 'myth',
    name: 'Hy-Brasil & Rockall',
    place: 'Rockall, North Atlantic, about 300 km west of the Outer Hebrides',
    lat: 57.596,
    lon: -13.687,
    date: '1325',
    dateWhat: 'Brasil first charted',
    lede: 'A phantom island west of Ireland, seen once every seven years.',
    facts: [
      f('Figures', 'The island of Hy-Brasil; Bristol merchants who sent ships to find it in 1480 and 1481'),
      f('On the charts', 'From Angelino Dalorto’s chart of 1325 until the 1860s, an island called Brasil appears west of Ireland'),
      f('Rockall', 'A granite stump about 17 m high; the emigrant ship Norge struck nearby Helen’s Reef in 1904 and some 635 people died'),
    ],
    story:
      'Irish tradition tells of Hy-Brasil, an island hidden in mist off the west coast. It shows itself once every seven years, and whoever lands on it or throws fire onto it will make it stay, a land of plenty where no one grows old.\n\nMapmakers believed in it for five centuries, often drawing it as a ring of land around a central lake. Merchants from Bristol sailed in search of the “Isle of Brasil” in 1480 and 1481, a decade before Columbus.',
    wiki: 'Rockall',
    myth: {
      tradition: 'norse',
      figures: 'Hy-Brasil',
      source: 'Irish oral tradition; medieval portolan charts',
      sourceNote: 'The name has no link to the country Brazil, which was named after brazilwood.',
      reality:
        'Over cold water, warm air above it bends light downward: a superior mirage can lift a distant coast, or the sea itself, into the view as cliffs and headlands that are not there. Seen once in a long while, then lost, such a “land” fits the legend well.\n\nThe ocean floor west of Ireland also has real shallows: the Porcupine Bank, about 200 km offshore, has been suggested as the root of Hy-Brasil. Rockall is the only rock above water in that sea, and has been claimed by four countries.',
      art: { wiki: 'Brasil (mythical island)', search: 'Hy-Brasil' },
    },
  },
  {
    id: 'myth-selkies',
    category: 'myth',
    name: 'The Selkies of Shetland',
    place: 'Shetland Islands, Scotland',
    lat: 60.3,
    lon: -1.3,
    approx: true,
    date: '19th century',
    dateWhat: 'Tales collected',
    lede: 'Seals who shed their skins on midsummer nights to dance as people.',
    facts: [
      f('Figures', 'The selkie folk; a fisherman and his selkie wife'),
      f('Ballad', '“The Great Silkie of Sule Skerry”, Child Ballad 113, collected in Shetland'),
    ],
    story:
      'On certain nights the seals come ashore, slip off their skins and dance on the sand as men and women. A fisherman once hid a selkie woman’s skin; unable to return to the sea, she married him and bore him children, but she was always looking at the water.\n\nYears later one of her children found the skin hidden in the rafters. She put it on, and went back to the sea and her selkie husband, though she was sometimes seen swimming close to the shore, watching her children.',
    wiki: 'Shetland',
    myth: {
      tradition: 'norse',
      figures: 'The selkie folk',
      source: 'Orkney and Shetland oral tradition',
      sourceNote: 'Collected in the 19th and early 20th centuries; Francis James Child published the Sule Skerry ballad in 1886.',
      reality:
        'Grey and common seals haul out on the skerries of Shetland and Orkney in large numbers. They watch boats with large, dark, very human eyes, and their calls carry over the water at night like voices.\n\nIn the late 17th century, Orkney people several times reported “Finnmen” paddling skin boats in the firths, and a kayak said to come from one of them was kept in Aberdeen. They were probably Inuit, carried across or taken captive by whalers, and may have strengthened belief in people who belonged to the sea.',
      art: { wiki: 'Selkie', search: 'Selkie' },
    },
  },
  {
    id: 'myth-thule',
    category: 'myth',
    name: 'Ultima Thule',
    place: 'Faroe Islands, North Atlantic',
    lat: 62.011,
    lon: -6.771,
    date: '4th century BC',
    dateWhat: 'Pytheas sails north',
    lede: 'The farthest land, six days’ sail beyond Britain, where the sea turns to jelly.',
    facts: [
      f('Figures', 'Pytheas of Massalia, the Greek explorer; later the Irish hermits (papar)'),
      f('Where', 'Pytheas’s Thule has been placed in Shetland, the Faroes, Iceland and Norway; the Faroes are one of the oldest candidates'),
      f('Dicuil', 'In 825 the Irish monk Dicuil described islands two days’ sail north of Britain, full of sheep, where hermits had lived'),
    ],
    story:
      'Around 325 BC Pytheas of Massalia sailed out past the Pillars of Heracles and round Britain. He told of Thule, six days’ sail north of Britain and a day from the frozen sea, where the summer sun barely sets.\n\nBeyond it, he said, there was neither land nor sea nor air, but a mixture like a “sea-lung” (jellyfish) that could be neither walked on nor sailed through. Later poets made Ultima Thule the end of the world.',
    wiki: 'Faroe Islands',
    myth: {
      tradition: 'norse',
      figures: 'Thule',
      source: 'Pytheas of Massalia, On the Ocean (lost), quoted by Strabo and Pliny',
      sourceNote: 'Pytheas’s own book is lost; Strabo, who disbelieved him, preserves much of what we know.',
      reality:
        'At 62° N the midsummer sun dips only a little below the horizon and the night stays light, just as Pytheas said. His “sea-lung” may describe slush ice and pancake ice in fog, where the sea thickens and the horizon disappears.\n\nThe Faroes lie on the stepping-stone route from Scotland to Iceland. Their Norse name means “sheep islands”, and the sheep Dicuil wrote of were already there when the Norse arrived.',
      art: { wiki: 'Thule', search: 'Thule', context: 'Carta Marina' },
    },
  },
  {
    id: 'myth-heligoland',
    category: 'myth',
    name: 'Heligoland: The Island of Fosite',
    place: 'Heligoland, North Sea, Germany',
    lat: 54.182,
    lon: 7.885,
    date: '8th century',
    dateWhat: 'Willibrord lands',
    lede: 'A holy red island whose god demanded silence at his spring.',
    facts: [
      f('Figures', 'The god Fosite (perhaps Forseti); St Willibrord; St Liudger'),
      f('Source', 'Alcuin’s Life of Willibrord (about 796) calls the island Fositesland'),
      f('Landmark', 'Lange Anna, a 47 m red sandstone sea stack'),
    ],
    story:
      'The Frisians held the island sacred to the god Fosite. No one might touch the animals that grazed there, and water from its spring had to be drawn in silence.\n\nAround 700, the missionary Willibrord landed, killed some of the sacred cattle and baptised three men in the spring, speaking aloud. The islanders waited for the god to strike him dead; when nothing happened, the Frisian king Radbod had one of the converts put to death by lot. Later St Liudger destroyed the shrines and the island became Helgoland, “holy land”.',
    wiki: 'Heligoland',
    myth: {
      tradition: 'norse',
      figures: 'Fosite',
      source: 'Alcuin, Vita Willibrordi',
      sourceNote: 'Altfrid’s Life of Liudger (9th century) describes the later mission.',
      reality:
        'Heligoland is the only rock island in the German Bight: a red sandstone block 60 m high in a sea of shallow sands, visible far out over a coast with no other landmarks. Such a place easily becomes holy ground for a seafaring people.\n\nIt is also wearing away. Waves undercut the soft cliffs, and the island was larger in the Middle Ages. In April 1947 the Royal Navy blew up its fortifications in one of the largest non-nuclear explosions ever made.',
      art: { wiki: 'Forseti', search: 'Heligoland', context: 'engraving' },
    },
  },
  {
    id: 'myth-ys',
    category: 'myth',
    name: 'The Sunken City of Ys',
    place: 'Bay of Douarnenez, Brittany, France',
    lat: 48.13,
    lon: -4.42,
    approx: true,
    date: '15th century',
    dateWhat: 'First written down',
    lede: 'A city below sea level, drowned when a princess opened its gates to the tide.',
    facts: [
      f('Figures', 'King Gradlon, his daughter Dahut, St Guénolé'),
      f('In music', 'Lalo’s opera Le roi d’Ys (1888); Debussy’s prelude La cathédrale engloutie (1910)'),
      f('A saying', 'Breton folklore says Paris was named Par-Is, “equal to Ys”, and that Ys will rise when Paris is swallowed'),
    ],
    story:
      'King Gradlon built Ys for his daughter Dahut, protected from the sea by a dyke and gates whose key he kept around his neck. Dahut made the city wild and wicked. A stranger, the Devil in disguise, persuaded her to steal the key, and she opened the gates at high tide.\n\nGradlon fled on horseback with Dahut behind him and the sea at their heels. St Guénolé told him to throw off the demon he carried; he let her fall and the waves stopped. On calm days fishermen say the bells of Ys can be heard ringing under the bay.',
    wiki: 'Douarnenez',
    myth: {
      tradition: 'norse',
      figures: 'Gradlon & Dahut',
      source: 'Breton legend',
      sourceNote: 'Written versions date from the 15th century onwards; the popular form owes much to 19th-century collectors such as Émile Souvestre.',
      reality:
        'At the end of the Ice Age the sea rose more than 100 m, and the coasts of Brittany were drowned bit by bit: stumps of submerged forests still show on some beaches at very low tides. Low land behind dykes is always at risk when a storm surge meets a spring tide, and Brittany’s spring tidal range is around 6 to 7 m.\n\nThe Bay of Douarnenez is broad and sheltered, with Roman fish-salting tanks along its shores. Stories of a drowned city fit a coast that has visibly lost land to the sea.',
      art: { wiki: 'Ys', search: 'Gradlon' },
    },
  },

  {
    id: 'myth-ran-aegir',
    category: 'myth',
    name: 'Rán & Ægir: The Sea-Net of the Drowned',
    place: 'Hlésey (Læsø), Kattegat, Denmark',
    lat: 57.27,
    lon: 11.02,
    approx: true,
    date: '13th century',
    dateWhat: 'Written down in the Prose Edda',
    lede: 'The sea-giant who brews ale for the gods, and the goddess who nets drowned sailors.',
    facts: [
      f('Figures', 'Ægir, the giant of the sea; Rán, his wife; their nine daughters, the waves'),
      f('Ægir’s hall', 'On Hlésey, the island of Læsø in the Kattegat, lit by shining gold instead of fire'),
      f('In the sagas', 'Egil Skallagrímsson curses Rán for taking his son; in Eyrbyggja saga the drowned come to their own funeral feast, a sign that Rán has welcomed them'),
    ],
    story:
      'Ægir lives on Hlésey and brews ale for the gods in a cauldron Thor stole from the giant Hymir; at one of his feasts Loki insults every guest in turn. His hall is lit by gold, so the skalds call gold “Ægir’s fire”. His wife Rán owns a net, and with it she catches those who drown and drags them down to her hall.\n\nTheir nine daughters are the waves, with names such as Hrönn (the swell), Bylgja (the billow), Kólga (the cold one) and Blóðughadda (bloody-hair). Sailors said a man going to sea should carry a little gold, so that he would not come empty-handed to Rán’s hall.',
    wiki: 'Rán',
    myth: {
      tradition: 'norse',
      figures: 'Rán and Ægir',
      source: 'Snorri Sturluson, Prose Edda (Skáldskaparmál); Poetic Edda (Lokasenna, Hymiskviða); Egil Skallagrímsson, Sonatorrek',
      sourceNote: 'Written down in Iceland in the 13th century from older skaldic poetry, some of it from the 10th.',
      reality:
        'The Kattegat is shallow and quick to rise. Short, steep seas build fast over its sandbanks, and Læsø is ringed by reefs and shoals where hundreds of ships have been lost; its saltworkers stripped the island’s forests, and it was long known for its wrecks and its poverty.\n\nFor Norse seafarers drowning was a common death, and a body lost at sea had no grave. The sagas give drowned men a hall and a host, and a feast at home to mark that they had arrived.',
      art: { wiki: 'Rán', search: 'Ran Aegir daughters waves', context: 'Norse mythology' },
    },
  },
  {
    id: 'myth-hafgufa',
    category: 'myth',
    name: 'Hafgufa & Lyngbakr: The Island-Beasts of the Greenland Sea',
    place: 'The Greenland Sea (Grænlandshaf), between Iceland and Greenland',
    lat: 66.5,
    lon: -27,
    approx: true,
    date: '13th century',
    dateWhat: 'Described in the King’s Mirror',
    lede: 'The sea-mist monster that baits fish with its breath, and the whale mistaken for an island.',
    facts: [
      f('Figures', 'The hafgufa (“sea-mist”) and the lyngbakr (“heather-back”), the two greatest monsters of the sea'),
      f('The King’s Mirror', 'A Norwegian handbook of about 1250 lists the whales and wonders of the Greenland Sea, the hafgufa among them'),
      f('Later', 'Olaus Magnus’s Carta Marina (1539) and Bishop Pontoppidan’s kraken (1752) grew from these tales'),
    ],
    story:
      'The King’s Mirror says the hafgufa is so huge it is rarely seen, and that when it feeds it belches up food so that fish crowd into its open mouth, and then it shuts its jaws on them all. In Örvar-Odds saga the hero meets both monsters: the hafgufa, whose head and jaws look like two rocks rising from the sea, and the lyngbakr, a beast so vast and covered in heather that sailors take it for an island.\n\nSeafarers land on the lyngbakr, light a fire to cook, and it dives, drowning them all. The same tale is told of the whale Jasconius in the voyage of Saint Brendan.',
    wiki: 'Hafgufa',
    myth: {
      tradition: 'norse',
      figures: 'Hafgufa and Lyngbakr',
      source: 'Konungs skuggsjá (the King’s Mirror); Örvar-Odds saga',
      sourceNote: 'The King’s Mirror was written in Norway about 1250; Örvar-Odds saga in Iceland in the late 13th century.',
      reality:
        'In 2023 the scholar John McCarthy and colleagues linked the hafgufa to “trap-feeding”, filmed in humpback and Bryde’s whales only since about 2011: the whale lies still with its jaws open at the surface until fish swim in, as if to shelter, and then closes them.\n\nThe Denmark Strait, where cold polar water meets the warm Irminger Current, is famous for mirages (the Norse called them hafgerðingar, “sea-fences”): islands and walls of water that loom above the horizon and vanish. Whales basking at the surface, and icebergs dark with gravel, could pass for islands.',
      art: { wiki: 'Hafgufa', search: 'Kraken Olaus Magnus sea monster', context: 'Carta Marina' },
    },
  },
  {
    id: 'myth-floki-ravens',
    category: 'myth',
    name: 'Hrafna-Flóki’s Three Ravens & Sun-Stone Navigation',
    place: 'Vatnsfjörður, Barðaströnd, Iceland',
    lat: 65.53,
    lon: -23.17,
    approx: true,
    date: '9th century',
    dateWhat: 'Flóki sails for Iceland (Landnámabók)',
    lede: 'The Viking who found Iceland by following a raven, and the crystal that found the Sun in cloud.',
    facts: [
      f('Figures', 'Flóki Vilgerðarson (Raven-Flóki), with his shipmates Herjólfr and Þórólfr'),
      f('The ravens', 'The first flew back astern, the second circled and returned, the third flew ahead to land'),
      f('The name', 'From a mountain he saw a fjord full of drift ice and called the land Ísland, Iceland'),
      f('Sun-stone', 'Rauðúlfs þáttr tells of King Olaf finding the hidden Sun with a sólarsteinn'),
    ],
    story:
      'Landnámabók tells that Flóki made a sacrifice and took three ravens to sea, for in those days sailors had no lodestone. Off the Faroes he set them free one at a time. The first flew back the way they had come; the second flew up, found nothing and came back to the ship; the third flew straight ahead, and they followed it to land.\n\nThey wintered at Vatnsfjörður in the west. The fishing was so good that they forgot to make hay, and their cattle died. In spring Flóki climbed a mountain, saw a fjord choked with drift ice, and named the country Iceland. He went home disgusted; but Þórólfr swore that butter dripped from every blade of grass.',
    wiki: 'Hrafna-Flóki Vilgerðarson',
    myth: {
      tradition: 'norse',
      figures: 'Hrafna-Flóki',
      source: 'Landnámabók (the Book of Settlements); Rauðúlfs þáttr (the sun-stone)',
      sourceNote: 'Landnámabók survives in 13th-century versions, Sturlubók and Hauksbók, drawing on older lists of settlers.',
      reality:
        'Ravens are land birds that will not settle on the sea. Freed from a ship, one flies high, looks for land, and heads for it if it sees any; if not, it comes back. From 1,000 m a raven can see a mountain more than 100 km away, much further than a lookout at the masthead.\n\nIceland spar, a clear calcite found in eastern Iceland, splits light in two. Turning it against a cloudy sky, the two images match in brightness when it points at the hidden Sun. Experiments since 2011 have found the Sun this way to within a few degrees in overcast, and a calcite crystal was found beside the navigation instruments of an Elizabethan wreck off Alderney.',
      art: { wiki: 'Hrafna-Flóki Vilgerðarson', search: 'Iceland spar calcite sunstone', context: 'Viking navigation' },
    },
  },
  // --- Polynesian & Pacific (8) --------------------------------------------------
  {
    id: 'myth-taputapuatea',
    category: 'myth',
    name: 'Raiatea: Hawaiki & Taputapuātea',
    place: 'Taputapuātea, Ōpoa, Raiatea, Society Islands, French Polynesia',
    lat: -16.835,
    lon: -151.36,
    date: '1976',
    dateWhat: 'Hōkūleʻa sails to Tahiti',
    lede: 'The sacred heart of the Polynesian voyaging world.',
    facts: [
      f('Figures', 'The god ʻOro; Taʻaroa (Tangaroa); the ariʻi and navigators of the voyaging chiefdoms'),
      f('Ancient name', 'Havaiʻi, one of the islands remembered as Hawaiki, the homeland'),
      f('Today', 'The Taputapuātea marae complex became a UNESCO World Heritage site in 2017'),
    ],
    story:
      'Raiatea was once called Havaiʻi, and many Polynesian traditions name Hawaiki as the homeland from which their ancestors sailed and to which the spirits of the dead return. At Taputapuātea, the great marae facing the sea, voyaging chiefs from across the ocean gathered for ceremonies to ʻOro, god of war and fertility.\n\nCanoes left for the far islands through the reef pass Te Ava Moʻa, the sacred pass. A stone from the marae was carried to found new marae on new islands, binding them to this one.',
    wiki: 'Taputapuātea marae',
    myth: {
      tradition: 'polynesian',
      figures: 'Hawaiki & ʻOro',
      source: 'Tahitian and wider Polynesian oral tradition and chant',
      sourceNote: 'Recorded by missionaries and scholars from the early 19th century, including Teuira Henry’s Ancient Tahiti (1928).',
      reality:
        'Polynesian navigators crossed thousands of miles without instruments, reading the rising and setting points of stars, the shape and direction of ocean swells, homing seabirds, and the colour of clouds over islands beyond the horizon. Raiatea, at the centre of the Society Islands, was a natural hub for that world.\n\nIn 1976 the double canoe Hōkūleʻa sailed from Hawaiʻi to Tahiti navigated by Mau Piailug without instruments, proving such voyages could be made on purpose. Raiatea and Tahaʻa share one lagoon inside a single barrier reef.',
      art: { wiki: 'Hawaiki', search: 'Taputapuatea' },
    },
  },
  {
    id: 'myth-pele',
    category: 'myth',
    name: 'Halemaʻumaʻu: Pele’s Home',
    place: 'Kīlauea, Island of Hawaiʻi (above Hilo Bay)',
    lat: 19.406,
    lon: -155.283,
    date: '1823',
    dateWhat: 'William Ellis describes the crater',
    lede: 'The fire pit where the volcano goddess came to rest after crossing the ocean.',
    facts: [
      f('Figures', 'Pele, goddess of volcanoes; her sister Nāmakaokahaʻi, goddess of the sea; Māui, who fished up the islands'),
      f('Where', 'Halemaʻumaʻu crater in Kīlauea’s summit caldera, Hawaiʻi Volcanoes National Park'),
    ],
    story:
      'Pele came from Kahiki by canoe, pursued by her sister Nāmakaokahaʻi, the sea. On each island she dug a fire pit, and each time the sea flooded it. She moved south-east along the chain, from Kauaʻi to Oʻahu to Maui, until at last she made her home in Halemaʻumaʻu, on the island of Hawaiʻi, where the sea could not reach her.\n\nThe islands themselves were fished from the sea by the demigod Māui with his magic hook Manaiakalani; on Maui he snared the sun from the summit of Haleakalā to make the days longer.',
    wiki: 'Halemaʻumaʻu',
    myth: {
      tradition: 'polynesian',
      figures: 'Pele & Māui',
      source: 'Hawaiian oral tradition: chants (mele) and stories of Pele and Hiʻiaka',
      sourceNote: 'Recorded in Hawaiian-language newspapers in the 19th century and by William Ellis, who visited Kīlauea in 1823.',
      reality:
        'The Hawaiian islands sit on a moving plate over a fixed hot spot. Kauaʻi in the north-west is about five million years old with long-dead volcanoes; the island of Hawaiʻi in the south-east is under a million years old and still erupting. Pele’s journey from island to island follows the real ages of the volcanoes.\n\nKīlauea is one of the most active volcanoes on earth. Its lava flows reach the sea and build new land, and Hilo Bay below it was struck by Pacific tsunamis in 1946 and 1960.',
      art: { wiki: 'Pele (deity)', search: 'Pele', context: 'Kilauea' },
    },
  },
  {
    id: 'myth-cape-reinga',
    category: 'myth',
    name: 'Te Rerenga Wairua: The Leaping Place of Spirits',
    place: 'Cape Reinga, Northland, Aotearoa New Zealand',
    lat: -34.428,
    lon: 172.68,
    date: '1941',
    dateWhat: 'The lighthouse first lit',
    lede: 'Where the spirits of the dead leap into the sea to return to Hawaiki.',
    facts: [
      f('Figures', 'The wairua (spirits) of the dead'),
      f('Where', 'A pōhutukawa tree said to be more than 800 years old clings to the headland; the spirits climb down its roots'),
      f('Manawatāwhi', 'The Three Kings Islands, where the spirits climb out for a last look back at the land'),
    ],
    story:
      'In Māori tradition, the spirits of the dead travel the length of the land to its northern tip. At Te Rerenga Wairua they slide down the roots of an ancient pōhutukawa into the sea, then surface on Manawatāwhi, the Three Kings Islands, to look back one last time.\n\nFrom there they continue across the ocean to Hawaiki, the ancestral homeland.',
    wiki: 'Cape Reinga',
    myth: {
      tradition: 'polynesian',
      figures: 'The wairua',
      source: 'Māori oral tradition',
      sourceNote: 'The headland is sacred (tapu) to Māori; visitors are asked not to eat or drink there.',
      reality:
        'Off the cape the Tasman Sea meets the Pacific, and the meeting is visible: lines of breaking, confused water where two seas and their tidal streams collide. It looks like a boundary between worlds.\n\nThe Three Kings lie about 55 km to the north-west, and on a clear day they can be seen from the headland. Cape Reinga lighthouse, first lit in 1941, marks one of the most dangerous corners of the New Zealand coast.',
      art: { wiki: 'Cape Reinga', search: 'Cape Reinga' },
    },
  },
  {
    id: 'myth-aitutaki',
    category: 'myth',
    name: 'Aitutaki: Ru’s Landfall',
    place: 'Aitutaki, Cook Islands',
    lat: -18.856,
    lon: -159.786,
    date: '1789',
    dateWhat: 'Bligh sights the island in the Bounty',
    lede: 'A lagoon island found by the navigator Ru, whose canoe sailed from the Society Islands.',
    facts: [
      f('Figures', 'The navigator Ru and his people; Tangiʻia, the voyaging chief remembered across the southern Cook Islands'),
      f('Europeans', 'Bligh found Aitutaki in the Bounty in April 1789, weeks before the mutiny'),
    ],
    story:
      'Aitutaki’s traditions say the island was found by Ru, a navigator who sailed from Tupuaki, often identified with Raiatea, with his family and followers in a great canoe. Finding the lagoon, they settled, and the island is remembered as Ararau Enua o Ru, the land of Ru.\n\nThe island’s stories also recall later voyagers. Among the chiefs of that age was Tangiʻia, whose voyages and quarrels are told across the southern Cook Islands and at Raiatea itself.',
    wiki: 'Aitutaki',
    myth: {
      tradition: 'polynesian',
      figures: 'Ru & Tangiʻia',
      source: 'Cook Islands Māori oral tradition',
      sourceNote: 'Genealogies and voyage stories were recorded in the 19th and 20th centuries; details differ between families and islands.',
      reality:
        'Aitutaki is an “almost-atoll”: a small volcanic island inside a triangular barrier reef with a wide, shallow lagoon. The turquoise of such a lagoon is reflected on the underside of clouds above it, and navigators used that green tint in the sky to find islands still below the horizon.\n\nReef passes are few and narrow, and swell breaks across the reef everywhere else: landing on an unknown island meant finding the pass. Ships still anchor outside the reef here.',
      art: { wiki: 'Polynesian navigation', search: 'Hokulea' },
    },
  },
  {
    id: 'myth-nuku-hiva',
    category: 'myth',
    name: 'Nuku Hiva: The Realm of Tangaroa',
    place: 'Taiohae Bay, Nuku Hiva, Marquesas Islands, French Polynesia',
    lat: -8.913,
    lon: -140.1,
    date: '1842',
    dateWhat: 'Herman Melville jumps ship',
    lede: 'High, reefless islands where the sea god’s name rings through the creation chants.',
    facts: [
      f('Figures', 'Tanaoa (Tangaroa), god of the sea and the dark; Atea, god of light'),
      f('In literature', 'Herman Melville deserted a whaler here in 1842 and wrote Typee (1846)'),
    ],
    story:
      'In Marquesan creation chants, in the beginning there was Tanaoa, the darkness and the sea. Atea, the light, rose and struggled with him and drove back the night, and from Atea and his wife came the gods and the land.\n\nAcross Polynesia, Tangaroa is lord of the ocean and its creatures, honoured before every fishing trip and voyage; in some islands he is the creator of all things.',
    wiki: 'Nuku Hiva',
    myth: {
      tradition: 'polynesian',
      figures: 'Tangaroa (Tanaoa)',
      source: 'Marquesan creation chants',
      sourceNote: 'Recorded in the 19th century by missionaries and collectors; Tangaroa appears in traditions from Aotearoa to Hawaiʻi (as Kanaloa).',
      reality:
        'The Marquesas have almost no coral reefs: steep volcanic cliffs drop straight into deep, cold water, and the open-ocean swell breaks directly on the rocks. This is a coast where the sea is close and powerful, ruled by the god of the ocean.\n\nArchaeology suggests the Marquesas were settled about a thousand years ago, and that from here or the Society Islands voyagers went on to Hawaiʻi, Rapa Nui and Aotearoa. Taiohae Bay is a flooded volcanic crater, one of the best anchorages in the group.',
      art: { wiki: 'Tangaroa', search: 'Tangaroa' },
    },
  },
  {
    id: 'myth-anakena',
    category: 'myth',
    name: 'Anakena: Hotu Matuʻa’s Landing',
    place: 'Anakena, Rapa Nui (Easter Island), Chile',
    lat: -27.073,
    lon: -109.323,
    date: '5 Apr 1722',
    dateWhat: 'Roggeveen sights the island (Easter Day)',
    lede: 'The white-sand beach where the first king of Rapa Nui came ashore.',
    facts: [
      f('Figures', 'Hotu Matuʻa, the first ariki (high chief); his wife Vakai; the seven scouts; the spirit-traveller Haumaka'),
      f('Moai', 'Ahu Nau Nau, restored in 1978, stands above the beach'),
    ],
    story:
      'The priest Haumaka dreamed that his spirit flew east over the ocean and found an island with craters and fine beaches. Hotu Matuʻa, chief of the homeland Hiva, sent seven scouts to find it, then followed with his people in two great canoes.\n\nThey came ashore at Anakena, the only wide sandy beach on the island. Hotu Matuʻa’s descendants became the royal line of Rapa Nui, and Anakena remained a royal place.',
    wiki: 'Anakena',
    myth: {
      tradition: 'polynesian',
      figures: 'Hotu Matuʻa',
      source: 'Rapa Nui oral tradition',
      sourceNote: 'Recorded from islanders in the 19th and early 20th centuries, among others by Katherine Routledge (1914–15).',
      reality:
        'Rapa Nui is one of the most isolated inhabited islands on earth, about 2,000 km from Pitcairn, its nearest inhabited neighbour. Finding it meant sailing towards a speck the size of a small city, probably by following seabirds and reading swells deflected by the island.\n\nAlmost all its coast is cliff and lava rock pounded by swell. Anakena is the one wide beach where a canoe could land safely, and archaeology places some of the earliest settlement here, around AD 1200.',
      art: { wiki: "Hotu Matu'a", search: 'Anakena', context: 'moai' },
    },
  },
  {
    id: 'myth-maui-fishhook',
    category: 'myth',
    name: 'Te Matau-a-Māui: Maui’s Fishhook & the Raising of the Islands',
    place: 'Cape Kidnappers (Te Matau-a-Māui), Hawke’s Bay, Aotearoa New Zealand',
    lat: -39.645,
    lon: 177.09,
    date: '15 Oct 1769',
    dateWhat: 'Cook names Cape Kidnappers',
    lede: 'The trickster hero who hauled whole islands out of the deep with a hook of his grandmother’s jawbone.',
    facts: [
      f('Figures', 'Māui-tikitiki-a-Taranga, his brothers, and his ancestress Muri-ranga-whenua, whose jawbone made the hook'),
      f('The land', 'Te Ika-a-Māui, “the fish of Māui”, is the North Island; Te Waka-a-Māui, his canoe, the South Island; Stewart Island its anchor stone'),
      f('In the sky', 'In Hawaiʻi and across Polynesia the curve of Scorpius is Ka Makau Nui o Māui, Maui’s great fishhook'),
    ],
    story:
      'Māui, the youngest and cleverest of his brothers, hid in the bottom of their canoe and came out when they were far at sea. He baited his enchanted hook with blood from his own nose and let it down into the depths, and it caught on something enormous. He hauled up a great fish, the land itself. While he went to make an offering, his brothers began to cut it up, which is why the North Island is all mountains and valleys.\n\nThe same Māui fishes up islands across the Pacific: in Hawaiʻi he pulls up the island chain and tries to join it into one, until his brothers look back and the line breaks; in Tonga he raises the islands of the group. He also snares the Sun to slow it and steals fire from the underworld.',
    wiki: 'Te Ika-a-Māui',
    myth: {
      tradition: 'polynesian',
      figures: 'Māui & the great fish',
      source: 'Māori, Hawaiian, Tongan and wider Polynesian oral tradition',
      sourceNote: 'Recorded from the 19th century, notably in George Grey’s Polynesian Mythology (1855) from Māori sources, and in Hawaiian chants such as the Kumulipo.',
      reality:
        'To voyagers the story fits the sea: islands really do rise out of the ocean as a canoe approaches, first a cloud, then a peak, then a whole coast. The North Island is shaped like a stingray, its head at Wellington and its tail at Cape Reinga, and the sharp point of Cape Kidnappers, the barb of the hook, juts into Hawke Bay.\n\nCook named the cape on 15 October 1769, when men in a canoe seized Taiata, the young servant of the Raiatean navigator Tupaia, from the Endeavour’s side; he leapt into the sea and was saved. The cape now holds the world’s largest mainland gannet colony. Scorpius, Maui’s hook, rides high in the southern winter sky.',
      art: { wiki: 'Māui (Māori mythology)', search: 'Maui fishing up the North Island', context: 'Maori' },
    },
  },
  {
    id: 'myth-kanaloa-kahoolawe',
    category: 'myth',
    name: 'Kanaloa & Tangaroa: Lords of the Deep Ocean',
    place: 'Kahoʻolawe (Kohemālamalama o Kanaloa), Hawaiʻi',
    lat: 20.55,
    lon: -156.61,
    date: '1976',
    dateWhat: 'Protect Kahoʻolawe ʻOhana’s first landing',
    lede: 'The god of the deep sea and of voyaging, whose own island points the way to Tahiti.',
    facts: [
      f('Figures', 'Kanaloa (Hawaiʻi), Tangaroa (Māori, Cook Islands), Taʻaroa (Tahiti), Tagaloa (Samoa), Tanaoa (Marquesas)'),
      f('His island', 'Kahoʻolawe’s ancient name, Kohemālamalama o Kanaloa, makes it the island body of the god; its western point Kealaikahiki means “the way to Tahiti”'),
      f('Today', 'Used as a US Navy bombing range from 1941 to 1990; returned to Hawaiʻi and held as the Kahoʻolawe Island Reserve for Native Hawaiian cultural use'),
    ],
    story:
      'In Hawaiian tradition Kanaloa is one of the four great gods, with Kāne, Kū and Lono: lord of the ocean’s depths, of the creatures of the sea, and of voyaging and navigation. Kāne and Kanaloa travelled together, opening springs of fresh water with their staffs. The squid and the octopus are his.\n\nFurther south he is Tangaroa, god of the sea and father of fish and reptiles; in Tahiti, as Taʻaroa, he is the creator who broke out of the shell of the cosmic egg and made the world from his own body. In Māori tradition his quarrel with Tāwhirimātea, god of the winds, raises every storm at sea, and fishermen still return their first catch to him.',
    wiki: 'Kanaloa',
    myth: {
      tradition: 'polynesian',
      figures: 'Kanaloa & Tangaroa',
      source: 'Hawaiian, Māori, Tahitian and Samoan oral tradition and chant',
      sourceNote: 'Recorded from the 19th century by Hawaiian scholars such as David Malo and Samuel Kamakau and by missionaries; see also Nuku Hiva for the Marquesan Tanaoa.',
      reality:
        'Kahoʻolawe lies in the rain shadow of Haleakalā, dry and windswept, but it was a navigators’ island: at Kealaikahiki, its western tip, canoes are said to have lined up their departure for the long passage south, and a stone platform near Moaʻulaiki on its summit is remembered as a school of navigation. The channel beyond, also called Kealaikahiki, is where the star-compass route on the globe begins.\n\nFrom 1976 the Protect Kahoʻolawe ʻOhana occupied the island in protest at the bombing, a key moment in the Hawaiian Renaissance alongside Hōkūleʻa’s first voyage that same year.',
      art: { wiki: 'Kahoʻolawe', search: 'Kanaloa', context: 'Hawaiian' },
    },
  },

  // --- Arabian, Indian Ocean & East Asian (6) ----------------------------------------
  {
    id: 'myth-socotra',
    category: 'myth',
    name: 'Socotra & Hormuz: Sinbad and the Magnetic Mountain',
    place: 'Socotra, Arabian Sea, Yemen (and the Strait of Hormuz)',
    lat: 12.65,
    lon: 54.02,
    date: '18th century',
    dateWhat: 'Galland’s Thousand and One Nights',
    lede: 'Islands of giant birds, dragon’s blood trees and a mountain that pulls the nails from ships.',
    facts: [
      f('Figures', 'Sinbad the Sailor; the Roc; the merchants of Basra'),
      f('Socotra', 'The dragon’s blood tree (Dracaena cinnabari) grows nowhere else; its red resin was traded as a dye and medicine'),
      f('Hormuz', 'The great trading port at the mouth of the Persian Gulf, through which the merchants of the tales sailed'),
    ],
    story:
      'Sinbad, merchant of Baghdad, sailed seven times from Basra down the Gulf past Hormuz into the Indian Ocean. On one voyage he was left on an island where he found a huge white dome: the egg of the Roc, a bird so large it carried off elephants. He tied himself to its leg to escape.\n\nOther tales of the Nights tell of a mountain of lodestone in the sea that drew every iron nail out of passing ships, so that they fell apart and sank.',
    wiki: 'Socotra',
    myth: {
      tradition: 'eastern',
      figures: 'Sinbad & the Roc',
      source: 'One Thousand and One Nights (Sinbad the Sailor)',
      sourceNote: 'Sinbad’s voyages were added to the Nights in Antoine Galland’s French translation (1704–1717) from an Arabic manuscript; the magnetic mountain appears in the Third Qalandar’s Tale.',
      reality:
        'Indian Ocean sailors lived by the monsoon: south-west winds from about June to September, north-east from about November to March. In the south-west monsoon Socotra is lashed by gales and heavy seas and could hardly be approached, an island that appeared and vanished with the seasons.\n\nThe ships of the Indian Ocean were built with planks sewn together with coconut-fibre rope, not nailed. Medieval travellers explained this with the magnetic rocks; in fact sewn hulls flexed in the surf of beach landings and were easy to repair.',
      art: { wiki: 'Sinbad the Sailor', search: 'Sinbad', context: 'Roc' },
    },
  },
  {
    id: 'myth-rama-setu',
    category: 'myth',
    name: 'Adam’s Bridge: Rama Setu',
    place: 'Palk Strait, between Rameswaram (India) and Mannar (Sri Lanka)',
    lat: 9.12,
    lon: 79.52,
    date: '1st millennium BC',
    dateWhat: 'The Ramayana composed',
    lede: 'A causeway of floating stones built by an army of monkeys to rescue Sita.',
    facts: [
      f('Figures', 'Rama, Sita, Hanuman, the vanara (monkey) builder Nala, the demon king Ravana'),
      f('Length', 'A chain of limestone shoals and sandbanks about 48 km long'),
    ],
    story:
      'When Ravana carried Sita off to Lanka, Rama and his army of vanaras marched to the southern sea. The ocean god told Rama that Nala could build a bridge. The monkeys threw rocks and trees into the sea, and they floated, bearing Rama’s name; in five days the causeway reached Lanka.\n\nRama’s army crossed, Ravana was defeated and Sita rescued. Pilgrims still come to Rameswaram, where Rama is said to have worshipped Shiva before and after the war.',
    wiki: 'Adam’s Bridge',
    myth: {
      tradition: 'eastern',
      figures: 'Rama, Sita & Hanuman',
      source: 'Valmiki, Ramayana',
      sourceNote: 'Yuddha Kanda (Book 6). The epic was composed over several centuries in the 1st millennium BC.',
      reality:
        'The bridge is a line of shoals, sandbanks and coral rubble from Pamban Island to Mannar Island, much of it only a metre or so deep. Ships cannot cross it: traffic between India’s east and west coasts must sail round Sri Lanka, and a canal through it has been proposed and fought over for more than a century.\n\nSome coral and pumice really does float, and pumice washes up on these shores. Later tradition holds that the bridge could be walked until a storm broke it in the 15th century.',
      art: { wiki: 'Rama', search: 'Rama', context: 'bridge' },
    },
  },
  {
    id: 'myth-penglai',
    category: 'myth',
    name: 'Mount Penglai: Isle of the Immortals',
    place: 'Penglai Pavilion, Shandong, China (Bohai Strait)',
    lat: 37.828,
    lon: 120.748,
    date: '219 BC',
    dateWhat: 'Xu Fu sails for the isles',
    lede: 'A mountain of immortals in the eastern sea, seen in mirages over the water.',
    facts: [
      f('Figures', 'The Eight Immortals; Xu Fu; the First Emperor, Qin Shi Huang'),
      f('Where', 'Penglai Pavilion, first built in 1061, stands on the cliffs where the Eight Immortals are said to have set out across the sea'),
    ],
    story:
      'Somewhere in the eastern sea lay Penglai, Fangzhang and Yingzhou, mountains where immortals lived in palaces of gold and jade and the herb of immortality grew. Approached by ship, the islands sank beneath the waves or were blown away.\n\nThe First Emperor sent Xu Fu with thousands of boys and girls to find the elixir; he never returned. In later legend the Eight Immortals crossed the sea from Penglai, each riding on his own magic object, rather than by cloud.',
    wiki: 'Penglai Pavilion',
    myth: {
      tradition: 'eastern',
      figures: 'The Eight Immortals',
      source: 'Sima Qian, Records of the Grand Historian (Shiji)',
      sourceNote: 'About 94 BC; the Eight Immortals Crossing the Sea is a later folk tale, popular from the Ming dynasty.',
      reality:
        'The coast at Penglai is famous for haishi shenlou, the “sea-market and clam towers”: superior mirages that build cities, towers and mountains above the sea when warm air lies over the cold spring water of the strait. Old belief held that a giant clam (shen) breathed them out.\n\nIslands that appear, rise and vanish as a ship approaches are exactly what such mirages do. The Miaodao islands across the strait sometimes seem to float, and mirages here are still reported and photographed.',
      art: { wiki: 'Eight Immortals', search: 'Eight Immortals' },
    },
  },
  {
    id: 'myth-ryugu',
    category: 'myth',
    name: 'Ryūgū-jō: The Dragon Palace',
    place: 'Yonaguni, Ryukyu Islands, Japan',
    lat: 24.435,
    lon: 123.012,
    date: '8th century',
    dateWhat: 'Earliest telling of Urashima',
    lede: 'A palace under the sea where three days are three hundred years.',
    facts: [
      f('Figures', 'Urashima Tarō, the princess Otohime, the sea god Ryūjin, the turtle'),
      f('Where', 'The Urashima story is set on the Tango coast; in the Ryukyus the sea paradise is Nirai Kanai. Yonaguni’s underwater rock terraces, found in 1986, are sometimes linked to the legend'),
      f('Yonaguni Monument', 'Most geologists read it as natural sandstone split along straight joints; a few argue it was shaped by people'),
    ],
    story:
      'The fisherman Urashima Tarō saved a turtle from children who were tormenting it. In thanks it carried him down to Ryūgū-jō, the palace of the Dragon King under the sea, where the princess Otohime entertained him.\n\nAfter three days he longed for home. Otohime gave him a lacquered box and told him never to open it. On shore no one knew him: three hundred years had passed. He opened the box; a white mist rose from it, and he became an old man.',
    wiki: 'Yonaguni Monument',
    myth: {
      tradition: 'eastern',
      figures: 'Urashima Tarō & Otohime',
      source: 'Nihon Shoki and Man’yōshū; the Otogizōshi tale',
      sourceNote: 'The earliest versions (8th century) tell of Urashimako of Tango and a turtle princess; the Dragon Palace form is later.',
      reality:
        'Yonaguni is the westernmost island of Japan; on clear days Taiwan can be seen 110 km away. The Kuroshio, one of the strongest currents in the world, sweeps warm water past it northwards at several knots, and winter brings schools of hammerhead sharks.\n\nA world of the sea that sends back gifts and strangers, where time runs differently, suits a people living on small islands at the edge of a great current that can carry a boat far away and bring it home years later, or never.',
      art: { wiki: 'Urashima Tarō', search: 'Urashima' },
    },
  },
  {
    id: 'myth-nyai-roro-kidul',
    category: 'myth',
    name: 'Nyai Roro Kidul: Queen of the Southern Sea',
    place: 'Parangtritis, south coast of Java, Indonesia',
    lat: -8.025,
    lon: 110.33,
    date: '16th century',
    dateWhat: 'Mataram’s founding legend',
    lede: 'The sea queen who calls swimmers in green into the Indian Ocean.',
    facts: [
      f('Figures', 'Nyai Roro Kidul (Ratu Kidul); Panembahan Senopati, founder of the Mataram dynasty'),
      f('Custom', 'Visitors are warned not to wear green on the south-coast beaches, her colour'),
      f('A reserved room', 'Room 308 of the Samudra Beach Hotel at Pelabuhan Ratu is kept for her'),
    ],
    story:
      'Nyai Roro Kidul rules the Indian Ocean from a palace beneath the waves off Java’s south coast. Javanese court chronicles tell how Senopati, the founder of Mataram, met her at Parangtritis; she became his spiritual consort, and of every ruler of his line after him.\n\nThe sultans of Yogyakarta still make offerings to her at the shore each year. Those who drown off the southern beaches are said to have been taken into her service.',
    wiki: 'Parangtritis',
    myth: {
      tradition: 'eastern',
      figures: 'Nyai Roro Kidul',
      source: 'Babad Tanah Jawi (Javanese court chronicles)',
      sourceNote: 'The chronicles date from the 17th and 18th centuries; the legend is older and told in many versions.',
      reality:
        'Java’s south coast faces the open Indian Ocean, with nothing between it and Antarctica. Long-travelled swell breaks heavily on steep sand beaches, and strong rip currents run back out through the surf. Drownings are common, and lifeguards still post warnings.\n\nOffshore lies the Java Trench, where one plate dives beneath another; in 2006 an earthquake there sent a tsunami onto the coast at Pangandaran. The queen’s sea is truly dangerous.',
      art: { wiki: 'Nyai Roro Kidul', search: 'Nyai Roro Kidul' },
    },
  },
  {
    id: 'myth-seolmundae',
    category: 'myth',
    name: 'Jeju: Seolmundae Halmang',
    place: 'Seongsan Ilchulbong, Jeju Island, South Korea',
    lat: 33.458,
    lon: 126.942,
    date: '19th century',
    dateWhat: 'Tales recorded',
    lede: 'A giant grandmother who scooped the island out of the sea with her skirt.',
    facts: [
      f('Figures', 'Seolmundae Halmang, the giant creator grandmother of Jeju'),
      f('Where', 'Hallasan, Jeju’s volcano, is her pillow; the island’s hundreds of oreum (small cones) are the earth she spilled'),
      f('The haenyeo', 'Jeju’s women divers, who free-dive for shellfish, were listed by UNESCO in 2016'),
    ],
    story:
      'Seolmundae Halmang was so tall she could lie down with her head on Hallasan and her feet in the sea. She made Jeju by carrying earth in her skirt; soil falling through the holes in it became the island’s many small hills.\n\nShe promised the islanders a bridge to the mainland if they would make her a new skirt, which needed a hundred rolls of silk. They could gather only ninety-nine, so the bridge was never built. By one telling she drowned testing the depth of a deep pool on Hallasan.',
    wiki: 'Jeju Island',
    myth: {
      tradition: 'eastern',
      figures: 'Seolmundae Halmang',
      source: 'Jeju oral tradition',
      sourceNote: 'Recorded by local scholars in the 19th and 20th centuries; Jeju has its own rich mythology of 18,000 gods.',
      reality:
        'Jeju is a shield volcano with Hallasan, 1,947 m, at its centre and around 360 parasitic cones on its flanks: the oreum of the story. Seongsan Ilchulbong, a tuff cone that rose out of the sea about 5,000 years ago, shows how new land can be built quickly from the water.\n\nThe Korea Strait separates the island from the mainland by about 80 km of often rough water. A bridge that was never quite finished suits an island always just out of reach.',
      art: { wiki: 'Seolmundae Halmang', search: 'Hallasan' },
    },
  },

  // --- Maritime Folklore & Phantom Waters (5) --------------------------------------
  {
    id: 'myth-sargasso',
    category: 'myth',
    name: 'The Sargasso Sea',
    place: 'North Atlantic, east of Bermuda',
    lat: 28,
    lon: -60,
    approx: true,
    date: 'Sep 1492',
    dateWhat: 'Columbus’s fleet meets the weed',
    lede: 'A sea without shores, said to trap ships in weed and calm.',
    facts: [
      f('Figures', 'Columbus and his crews; the derelicts of sailors’ yarns; the eels'),
      f('Area', 'Bounded not by land but by currents: the Gulf Stream, North Atlantic, Canary and North Equatorial Currents'),
      f('Eels', 'European and American eels spawn here; Johannes Schmidt traced them in the 1920s'),
    ],
    story:
      'In September 1492 Columbus’s crews found the sea covered with weed and feared they would run aground or be held fast. Later sailors told of ships caught in weed so thick that they could not move, rotting with their crews dead on deck, and of a graveyard of lost ships in the heart of the sea.\n\nThe horse latitudes on its edges were said to be named for horses thrown overboard by becalmed ships short of water.',
    wiki: 'Sargasso Sea',
    myth: {
      tradition: 'phantom',
      figures: 'The weed sea',
      source: 'Columbus’s journal of the first voyage; sailors’ yarns',
      sourceNote: 'Columbus’s log survives in an abstract by Bartolomé de las Casas; the trapped-ship legend flourished in 19th-century fiction.',
      reality:
        'Sargassum weed floats in rafts held up by tiny gas bladders, and it gathers in the slowly turning centre of the North Atlantic gyre. It is never thick enough to stop a ship.\n\nThe calm is real. The sea lies under the subtropical high-pressure belt, where winds are light and variable for days at a time, and a sailing ship could lie becalmed long enough to run short of water. The sea is also among the clearest and bluest in the world.',
      art: { wiki: 'Sargassum', search: 'Sargassum' },
    },
  },
  {
    id: 'myth-flying-dutchman',
    category: 'myth',
    name: 'The Flying Dutchman',
    place: 'Cape of Good Hope, South Africa',
    lat: -34.357,
    lon: 18.474,
    date: '11 Jul 1881',
    dateWhat: 'Sighting logged aboard HMS Bacchante (off Australia)',
    lede: 'A ghost ship doomed to beat against the wind off the Cape until Judgement Day.',
    facts: [
      f('Figures', 'The captain (Van der Decken, or Bernard Fokke, in different tellings) and his crew'),
      f('In music', 'Wagner’s opera Der fliegende Holländer (1843)'),
      f('Sighting', 'Prince George, the future George V, recorded a sighting while a midshipman in HMS Bacchante in 1881, off Australia'),
    ],
    story:
      'A Dutch captain, beating for days against a gale off the Cape, swore he would round it if it took him until doomsday. He was taken at his word. His ship still sails the Cape waters, under full sail in the worst weather, and to see her is a sign of disaster.\n\nShe sometimes hails passing ships and asks them to carry letters home to people long dead.',
    wiki: 'Cape of Good Hope',
    myth: {
      tradition: 'phantom',
      figures: 'The Flying Dutchman',
      source: 'Sailors’ legend, in print from the 1790s',
      sourceNote: 'John MacDonald’s Travels (1790) and George Barrington’s Voyage to Botany Bay (1795) give early versions.',
      reality:
        'The Cape is one of the stormiest corners of the sea. The Agulhas Current runs south-west along the coast at several knots, and when westerly gales blow against it they raise steep, freak waves. Sailing ships could spend weeks trying to round it against the wind.\n\nPhantom ships are also an optical fact. Over cold water a superior mirage can show a ship beyond the horizon, upside down or stretched, floating in the air. The old lighthouse at Cape Point was built so high that it was often hidden in cloud, and in 1919 it was replaced by one lower down.',
      art: { wiki: 'Flying Dutchman', search: 'Flying Dutchman', context: 'ship' },
    },
  },
  {
    id: 'myth-goodwin-sands',
    category: 'myth',
    name: 'Goodwin Sands: The Drowned Isle of Lomea',
    place: 'Goodwin Sands, off Deal, Kent, England',
    lat: 51.25,
    lon: 1.5,
    approx: true,
    date: '27 Nov 1703',
    dateWhat: 'The Great Storm wrecks four warships',
    lede: 'The “Shippe Swallower”: an earl’s drowned island and the ghost ship Lady Lovibond.',
    facts: [
      f('Figures', 'Earl Godwin; the Lady Lovibond and her jealous mate'),
      f('Legend', 'Lomea, Godwin’s island, said to have been drowned in a great flood in the 11th century'),
      f('The Great Storm', 'In November 1703 the warships Stirling Castle, Northumberland, Mary and Restoration were lost here with more than a thousand men'),
    ],
    story:
      'Legend says the Goodwins were once Lomea, the fertile island of Earl Godwin, father of King Harold. When the sea wall was neglected, a great storm drowned the island, leaving only the sands.\n\nThe best-known ghost is the Lady Lovibond, said to have been wrecked here on 13 February 1748 when her jealous mate ran her onto the sands on the captain’s wedding voyage. She is supposed to reappear every fifty years; no record of the ship has ever been found.',
    wiki: 'Goodwin Sands',
    myth: {
      tradition: 'phantom',
      figures: 'Lomea & the Lady Lovibond',
      source: 'Kentish legend; William Lambarde, A Perambulation of Kent (1576)',
      sourceNote: 'Lambarde repeats the Godwin story; the Lady Lovibond tale appears only in the 20th century.',
      reality:
        'The Goodwins are about 16 km of sandbanks lying 6 km off Deal. At low water parts dry out hard enough to walk on, and cricket matches have been played there; at high water they vanish. The sand is soft and shifting, and a ship that grounds is soon swallowed: over 2,000 wrecks are thought to lie here.\n\nThe sands also shelter the Downs, the anchorage where fleets waited for a fair wind, which is why so many ships were close by when storms came. In 1954 the South Goodwin lightship broke loose in a gale and was lost with all but one of her crew.',
      art: { wiki: 'Goodwin Sands', search: 'Goodwin Sands' },
    },
  },
  {
    id: 'myth-sable-island',
    category: 'myth',
    name: 'Sable Island: Graveyard of the Atlantic',
    place: 'Sable Island, off Nova Scotia, Canada',
    lat: 43.95,
    lon: -59.92,
    date: '1801',
    dateWhat: 'The Humane Establishment founded',
    lede: 'A wandering crescent of sand, wild horses, and the ghost of a lady in white.',
    facts: [
      f('Figures', 'Mrs Copeland, the lady in white; the wreckers; the lifesavers of the Humane Establishment'),
      f('Wrecks', 'About 350 recorded'),
      f('Horses', 'Several hundred wild horses, descended from animals brought in the 18th century'),
    ],
    story:
      'The island’s best-known ghost is the lady in white. She is said to be Mrs Copeland, a passenger wrecked with the Amelia in 1802, murdered for her rings by wreckers who cut off her finger. She walks the dunes looking for it.\n\nOther tales speak of false lights and of wreckers who lived on the island before the government station came, and of drowned sailors seen walking the beach in fog.',
    wiki: 'Sable Island',
    myth: {
      tradition: 'phantom',
      figures: 'The lady in white',
      source: 'Nova Scotia folklore',
      sourceNote: 'Collected by Helen Creighton and others in the 20th century; the wreck of the Amelia is recorded, the murder is legend.',
      reality:
        'Sable is a crescent of sand about 42 km long, lying across the shipping routes to North America. Fog is common where the cold Labrador Current meets the warm Gulf Stream; long shallow bars reach out from both ends, and the island itself moves as storms reshape it.\n\nIn 1801 Nova Scotia set up a lifesaving station, the Humane Establishment, to rescue castaways. Today the island is a national park reserve.',
      art: { wiki: 'Sable Island horse', search: 'Sable Island' },
    },
  },
  {
    id: 'myth-st-elmos-fire',
    category: 'myth',
    name: 'Diamond Shoals: St Elmo’s Fire',
    place: 'Diamond Shoals, off Cape Hatteras, North Carolina, USA',
    lat: 35.15,
    lon: -75.3,
    approx: true,
    date: '1st century AD',
    dateWhat: 'Pliny describes the twin lights',
    lede: 'Blue flames on mastheads, a sign from the sailors’ saint in the stormiest waters of the coast.',
    facts: [
      f('Figures', 'St Erasmus (St Elmo), patron of sailors; in antiquity, the twins Castor and Pollux'),
      f('Names', 'Corposant, from corpo santo, “holy body”'),
      f('In literature', 'Shakespeare’s Tempest, where Ariel “flamed amazement” on the topmast; Melville’s Moby-Dick'),
    ],
    story:
      'In storms, sailors would see a pale blue fire burning on the mastheads and yardarms. They took it as the sign of St Elmo, their patron saint, showing that he was watching over them and that the worst of the storm had passed.\n\nThe Romans read the same lights as the twin gods Castor and Pollux: two flames meant safety, a single flame, called Helen, meant danger.',
    wiki: 'Diamond Shoals',
    myth: {
      tradition: 'phantom',
      figures: 'St Elmo & the Dioscuri',
      source: 'Pliny the Elder, Natural History',
      sourceNote: 'Book 2. Columbus, Magellan’s chronicler Pigafetta and Darwin all describe the lights at sea.',
      reality:
        'St Elmo’s fire is a corona discharge: in the strong electric field before or during a thunderstorm, the air around a pointed object such as a mast ionises and glows blue or violet. It is harmless in itself but means lightning is close.\n\nOff Cape Hatteras the warm Gulf Stream meets cold water from the north, breeding sudden squalls and thunderstorms. Diamond Shoals reach about 14 km out from the cape, and the waters here, the Graveyard of the Atlantic, hold hundreds of wrecks.',
      art: { wiki: 'St. Elmo’s fire', search: "St. Elmo's fire" },
    },
  },
  // --- Phantom Seas: sea-monster & giant-squid sightings from ships' logs -------
  {
    id: 'myth-daedalus-serpent',
    category: 'myth',
    name: 'HMS Daedalus Sea-Serpent Sighting',
    place: 'South Atlantic, between the Cape of Good Hope and St Helena',
    lat: -24.73,
    lon: 9.37,
    date: '6 Aug 1848',
    dateWhat: 'Sighted from HMS Daedalus, late afternoon',
    lede: 'A Royal Navy frigate’s officers report a sea serpent sixty feet long, and London argues for months.',
    primaryQuote: { text: 'It was discovered to be an enormous serpent, with head and shoulders kept about four feet constantly above the surface of the sea', attribution: 'Captain Peter M’Quhae’s report to the Admiralty, printed in The Times', year: '1848' },
    facts: [
      f('Figures', 'Captain Peter M’Quhae; Lieutenant Edgar Drummond; the officer of the watch and the midshipman who first saw it'),
      f('Logged position', '24°44′S, 9°22′E, homeward bound from the East Indies'),
      f('Reported', 'About sixty feet of body in a straight line at the surface; it held its course and passed within a few hundred yards'),
      f('The debate', 'Richard Owen, the leading anatomist, argued it was a large seal; M’Quhae refused to give way'),
    ],
    story:
      'On 6 August 1848 a midshipman on HMS Daedalus reported something coming towards the ship. Captain M’Quhae and several officers watched it pass for some twenty minutes, head held above the water, moving fast and steadily without any visible fins or flukes.\n\nWhen the ship reached Plymouth, the story got out, and the Admiralty asked for a report. Printed in The Times and illustrated in the Illustrated London News, it set off one of the great scientific quarrels of Victorian London.',
    wiki: 'HMS Daedalus (1826)',
    myth: {
      tradition: 'phantom',
      figures: 'The Daedalus serpent',
      source: 'Captain M’Quhae’s report to the Admiralty, October 1848',
      sourceNote: 'Printed in The Times and the Illustrated London News; Lieutenant Drummond’s journal gives a slightly different account.',
      reality:
        'No sea serpent of that kind is known to science, and the officers’ honesty was never in doubt. Owen thought they had seen a large seal, such as a southern elephant seal, swimming with its head up. In 2015 the zoologist Gary Galbreath argued for a sei whale skim-feeding at the surface: its long back and open, upturned jaw can look like a snake’s head and neck at a distance.\n\nAt sea, size and distance are hard to judge without anything to compare. A dark animal against bright, low evening light shows only as a silhouette, and a straight wake behind it can read as a long body.',
      art: { wiki: 'Sea serpent', search: 'Daedalus sea serpent 1848', context: 'Illustrated London News' },
      realityTitle: 'Marine Biology & Optical Reality',
      realityKicker: 'What the crew most likely saw',
    },
  },
  {
    id: 'myth-gloucester-serpent',
    category: 'myth',
    name: 'Gloucester Harbor Sea-Serpent Sightings',
    place: 'Gloucester Harbor, Cape Ann, Massachusetts, USA',
    lat: 42.6,
    lon: -70.66,
    date: '14 Aug 1817',
    dateWhat: 'Matthew Gaffney fires at the serpent',
    lede: 'A whole New England town watches a serpent in its harbour for weeks, and a learned society takes sworn statements.',
    primaryQuote: { text: 'I had a good gun, and took good aim', attribution: 'Matthew Gaffney, ship carpenter, in his deposition to the Linnaean Society of New England', year: '1817' },
    facts: [
      f('Figures', 'Matthew Gaffney; the mariners Amos Story and Solomon Allen; Lonson Nash, the justice of the peace who took the depositions'),
      f('Reported', 'A dark, jointed back like a string of buoys or casks, a head like a turtle’s, moving with a vertical, caterpillar-like motion'),
      f('Investigation', 'The Linnaean Society of New England sent a committee and printed the witnesses’ sworn statements (Boston, 1817)'),
      f('Scoliophis', 'A deformed black snake found nearby was named Scoliophis atlanticus as the serpent’s young, until Charles Alexandre Lesueur showed it was a common snake'),
    ],
    story:
      'In August 1817 dozens of people in Gloucester said they saw a sea serpent in the harbour and off Cape Ann, some from the shore, some from boats within a few yards. Gaffney fired at its head from about thirty feet away; it sank and came up again further off.\n\nThe Linnaean Society in Boston took the matter seriously enough to appoint a committee. Sightings off Cape Ann went on for years, and the Gloucester serpent became part of the town’s lore.',
    wiki: 'Gloucester sea serpent',
    myth: {
      tradition: 'phantom',
      figures: 'The Gloucester serpent',
      source: 'Report of a Committee of the Linnaean Society of New England, relative to a large marine animal, supposed to be a serpent (Boston, 1817)',
      sourceNote: 'Gives the sworn depositions of the witnesses, taken in August 1817.',
      reality:
        'Snakes and eels swim by bending side to side, but the witnesses described humps rising and falling, the movement of a swimming mammal. A line of porpoises or dolphins surfacing one after another, or a group of bluefin tuna or basking sharks, can look like a single long, humped body.\n\nOn a calm sea, a dark object’s wake and its reflection make it look larger and more continuous than it is, and over cool northern water light can bend enough to stretch low objects on the horizon. The sheer number of honest witnesses shows how hard it is to judge a moving animal at sea.',
      art: { wiki: 'Gloucester sea serpent', search: 'Gloucester sea serpent 1817' },
      realityTitle: 'Marine Biology & Optical Reality',
      realityKicker: 'What the watchers most likely saw',
    },
  },
  {
    id: 'myth-valhalla-sea-monster',
    category: 'myth',
    name: 'RYS Valhalla Sea-Monster Log',
    place: 'South Atlantic, off Paraíba, Brazil',
    lat: -7.23,
    lon: -34.45,
    date: '7 Dec 1905',
    dateWhat: 'Sighted from the yacht Valhalla, 10:15 am',
    lede: 'Two trained naturalists see a great frilled fin and a long neck rise beside a scientific yacht.',
    primaryQuote: { text: 'Is that the fin of a great fish?', attribution: 'Michael J. Nicoll to E. G. B. Meade-Waldo aboard the Valhalla, as Meade-Waldo reported to the Zoological Society of London', year: '1906' },
    facts: [
      f('Figures', 'E. G. B. Meade-Waldo and Michael J. Nicoll, naturalists and Fellows of the Zoological Society'),
      f('Ship', 'The Earl of Crawford’s steam yacht Valhalla, of the Royal Yacht Squadron, on an ornithological voyage'),
      f('Reported', 'A dark seaweed-brown fin or frill, crinkled at the edge; then a long neck with a turtle-like head and eye; a large brownish-black body under the water'),
      f('Published', 'Proceedings of the Zoological Society of London, 1906'),
    ],
    story:
      'The two men were on the poop of the Valhalla when Nicoll pointed out a large fin breaking the surface about a hundred yards away. As they watched through field glasses, a neck rose in front of the fin, with a head like a turtle’s, and swept from side to side.\n\nThe yacht was under way and could not turn in time. Because both men were experienced naturalists who wrote careful, measured accounts, the Valhalla sighting is often counted among the most credible of all sea-serpent reports.',
    wiki: 'Paraíba River',
    myth: {
      tradition: 'phantom',
      figures: 'The Valhalla monster',
      source: 'E. G. B. Meade-Waldo, account read to the Zoological Society of London (Proceedings, 1906)',
      sourceNote: 'Nicoll published his own account in Three Voyages of a Naturalist (1908).',
      reality:
        'No known animal fits the whole description, and there is no agreed answer. Suggestions have included a large leatherback turtle raising its head and front flipper, a whale shark or other large fish with its fin up, and a pair of animals swimming together that the eye joined into one.\n\nThe frill was seen first and the neck later, and never clearly together, so the observers had to assume they belonged to the same creature. Glare, a moving deck and an object seen only partly above the surface make that kind of joining very easy.',
      art: { wiki: 'Sea serpent', search: 'Valhalla sea serpent 1905', context: 'Meade-Waldo' },
      realityTitle: 'Marine Biology & Optical Reality',
      realityKicker: 'What the naturalists may have seen',
    },
  },
  {
    id: 'myth-alecton-giant-squid',
    category: 'myth',
    name: 'French Aviso Alecton Giant Squid Battle',
    place: 'Atlantic, off Tenerife, Canary Islands',
    lat: 28.45,
    lon: -16.05,
    date: '30 Nov 1861',
    dateWhat: 'The Alecton fights a giant squid',
    lede: 'A French warship harpoons and lassoes a giant squid, and brings home a piece of its tail.',
    primaryQuote: { text: '…pris la résolution de m’emparer du monstre', attribution: 'Lieutenant Frédéric Bouyer, commander of the Alecton: “(I) resolved to seize the monster”, in his account of the encounter', year: '1861' },
    facts: [
      f('Figures', 'Lieutenant Frédéric Bouyer and the crew of the steam aviso Alecton, bound for Cayenne'),
      f('Reported', 'A huge reddish squid with a body some 5–6 m long without its arms, floating at the surface'),
      f('The fight', 'Musket shots and harpoons seemed to do little; a noose slipped round the tail, which tore off as the crew hauled'),
      f('Evidence', 'A piece of the tail, said to weigh about 14 kg, was brought aboard and reported to the Académie des Sciences'),
    ],
    story:
      'The lookout reported a large body lying half-submerged near the ship. Bouyer decided to capture it, and for some three hours the crew chased it, firing muskets and throwing harpoons.\n\nAt last they got a running noose round the animal, but as they hauled it up the side the body tore apart and only the tail came aboard. The French Academy was sceptical, but Jules Verne read the report, and the Alecton is named in Twenty Thousand Leagues Under the Seas (1870).',
    wiki: 'French corvette Alecton',
    myth: {
      tradition: 'phantom',
      figures: 'The Alecton’s kraken',
      source: 'Lieutenant Bouyer’s report to the Ministry of Marine, read at the Académie des Sciences in December 1861',
      sourceNote: 'Bouyer’s fuller account was printed in 1867; a sketch made aboard was widely reproduced.',
      reality:
        'This was almost certainly a giant squid, Architeuthis dux, which is real: a few years later carcasses washed up in Newfoundland, and one was first photographed alive in its deep home in 2004. Females can reach some 12–13 m including the two long feeding tentacles.\n\nGiant squid keep afloat with ammonium-rich tissue, and a sick or dying one drifts at the surface, which is how ships met them. The soft, watery body would not stop a musket ball, and it would tear under its own weight out of the water, just as the Alecton’s crew found.',
      art: { wiki: 'French corvette Alecton', search: 'Alecton giant squid 1861' },
      realityTitle: 'Marine Biology & Optical Reality',
      realityKicker: 'The animal behind the legend',
    },
  },
  {
    id: 'myth-pearl-giant-squid',
    category: 'myth',
    name: 'Schooner Pearl Giant Squid Encounter',
    place: 'Bay of Bengal, east of Ceylon (Sri Lanka)',
    lat: 8.83,
    lon: 84.08,
    date: '10 May 1874',
    dateWhat: 'The Pearl is dragged under, about 5 pm',
    lede: 'A schooner’s master tells how a squid as big as his ship pulled her down in a flat calm.',
    primaryQuote: { text: 'the brute holding on by his arms, slipped his vast body overboard, and pulled the vessel down with him on her beam ends', attribution: 'James Floyd, late master of the schooner Pearl, in the account printed in the newspapers', year: '1874' },
    facts: [
      f('Figures', 'James Floyd, master of the Pearl; the passengers and officers of the steamer Strathowen, said to have watched'),
      f('Logged position', '8°50′N, 84°05′E, the Pearl becalmed on passage from Mauritius to Rangoon'),
      f('Reported', 'A squid whose body was half the length of the 150-ton schooner, which Floyd shot at with his rifle'),
      f('Doubts', 'A correspondent of The Field could find neither the Pearl nor the Strathowen in the shipping registers, and Lloyd’s had no report of the loss'),
    ],
    story:
      'Floyd said that as the schooner lay becalmed, a great mass rose from the sea a few hundred yards off, and his crew told him it was a squid. Floyd fired at it, and the animal swam at the ship, threw its arms over her and pulled her over on her side. Some of the crew were lost; the rest were picked up by the Strathowen.\n\nPrinted in The Times on 4 July 1874 and copied round the world, the story became one of the best known of all kraken tales, and one of the most doubted.',
    wiki: 'Bay of Bengal',
    myth: {
      tradition: 'phantom',
      figures: 'The Pearl’s kraken',
      source: 'Captain James Floyd’s account, The Times, 4 July 1874',
      sourceNote: 'Reprinted in Indian, Australian and New Zealand papers; Bernard Heuvelmans later judged it unconfirmed and possibly a hoax.',
      reality:
        'A giant squid weighs a few hundred kilograms at most, far too little to capsize a 150-ton schooner, and no squid is known to attack a ship. Sperm whales really do hunt giant squid in deep water, and their skin is often scarred by the suckers, so fights at the surface may sometimes have been seen.\n\nA dark mass in a glassy calm, its outline blurred by the water, is easy to overestimate. Without the ship in any register, the tale may have been invented or much embroidered by the time it reached the papers.',
      art: { wiki: 'Giant squid', search: 'giant squid attacking ship engraving', context: 'kraken' },
      realityTitle: 'Marine Biology & Optical Reality',
      realityKicker: 'What lies behind the tale',
    },
  },
]

/** A dashed mythic voyage on the globe, with its stops. */
export interface MythicVoyage {
  id: string
  name: string
  hero: string
  source: string
  summary: string
  /** The line on the globe (lon, lat), generalised and kept to the sea where it can be. */
  path: [number, number][]
  /** Stops in order; those with a myth id open that reading. */
  stops: { name: string; mythId?: string; note: string }[]
}

export const MYTHIC_VOYAGES: MythicVoyage[] = [
  {
    id: 'mythic-nostos',
    name: 'Odysseus’ Homecoming (Nostos)',
    hero: 'Odysseus',
    source: 'Homer, Odyssey',
    summary:
      'Ten years from Troy to Ithaca, by the places later writers identified with each adventure. The Odyssey gives no map: this is one traditional reading of it.',
    path: [
      [26.24, 39.96],
      [25.4, 40.6],
      [25.0, 39.6],
      [24.4, 37.8],
      [23.3, 36.3],
      [20.5, 35.3],
      [15.5, 34.4],
      [11.4, 33.9],
      [11.6, 35.6],
      [11.9, 37.3],
      [12.33, 37.93],
      [13.5, 38.4],
      [15.21, 38.79],
      [12.5, 40.2],
      [9.25, 41.33],
      [11.6, 41.1],
      [13.05, 41.21],
      [14.43, 40.58],
      [15.3, 39.4],
      [15.655, 38.245],
      [15.35, 37.55],
      [15.2, 36.6],
      [14.27, 36.0],
      [16.5, 37.0],
      [19.0, 38.9],
      [19.92, 39.59],
      [20.5, 38.9],
      [20.718, 38.367],
    ],
    stops: [
      { name: 'Troy', note: 'The Greek fleet sails for home after the fall of the city.' },
      { name: 'Ismarus, land of the Cicones', note: 'A raid in Thrace; the Cicones strike back and kill six men from every ship.' },
      { name: 'Cape Malea', note: 'A north wind catches the fleet rounding the cape and blows it south for nine days.' },
      { name: 'The Lotus-Eaters', mythId: 'myth-lotus-eaters', note: 'Scouts eat the lotus and forget their homes.' },
      { name: 'The Cyclops', mythId: 'myth-cyclops', note: 'Polyphemus is blinded, and Poseidon’s anger begins.' },
      { name: 'Aeolia', mythId: 'myth-aeolia', note: 'The bag of winds, opened within sight of home.' },
      { name: 'The Laestrygonians', note: 'Cannibal giants sink every ship but Odysseus’s own; often placed at Bonifacio in Corsica.' },
      { name: 'Aeaea', mythId: 'myth-aeaea', note: 'A year with Circe, and the voyage to the dead.' },
      { name: 'The Sirens', mythId: 'myth-sirens', note: 'Bound to the mast, he hears the song.' },
      { name: 'Scylla & Charybdis', mythId: 'myth-scylla-charybdis', note: 'Six men lost to Scylla; later the whirlpool takes the wreck.' },
      { name: 'Thrinacia', note: 'The crew eat the Sun’s cattle; Zeus destroys the ship and every man but Odysseus. Usually identified with Sicily.' },
      { name: 'Ogygia', mythId: 'myth-ogygia', note: 'Seven years with Calypso.' },
      { name: 'Scheria', mythId: 'myth-scheria', note: 'The Phaeacians hear his story and carry him home.' },
      { name: 'Ithaca', mythId: 'myth-ithaca', note: 'Home at last, and the reckoning with the suitors.' },
    ],
  },
  {
    id: 'mythic-argo',
    name: 'Jason & the Argonauts: Voyage to Colchis',
    hero: 'Jason',
    source: 'Apollonius of Rhodes, Argonautica',
    summary:
      'The outward voyage of the Argo from Iolcus through the Hellespont and the Clashing Rocks to the river Phasis, as Apollonius tells it. The return journey wanders through rivers and seas that no map can follow.',
    path: [
      [22.95, 39.36],
      [23.3, 39.15],
      [24.0, 39.3],
      [25.25, 39.87],
      [25.55, 40.4],
      [26.1, 40.05],
      [26.4, 40.15],
      [26.7, 40.4],
      [27.88, 40.4],
      [28.98, 40.98],
      [29.05, 41.12],
      [29.118, 41.232],
      [30.2, 41.35],
      [31.42, 41.33],
      [33.5, 42.05],
      [35.15, 42.1],
      [37.0, 41.4],
      [38.43, 41.0],
      [40.0, 41.3],
      [41.671, 42.149],
    ],
    stops: [
      { name: 'Iolcus', note: 'Jason gathers the heroes and the Argo sails from the Gulf of Pagasae.' },
      { name: 'Lemnos', note: 'An island of women who had killed their men; the Argonauts stay a long while.' },
      { name: 'Samothrace', note: 'Orpheus has them initiated into the island’s mysteries for a safe voyage.' },
      { name: 'The Hellespont', note: 'Into the strait named for Helle, who fell from the golden ram.' },
      { name: 'Cyzicus', note: 'A friendly king killed in a tragic night battle.' },
      { name: 'The Bosporus', note: 'Boxing with Amycus; the blind seer Phineus freed from the Harpies.' },
      { name: 'The Clashing Rocks', mythId: 'myth-symplegades', note: 'The dove flies first; the Argo rows through.' },
      { name: 'The Mariandyni', note: 'The seer Idmon and the helmsman Tiphys die on the south coast of the Black Sea.' },
      { name: 'Sinope', note: 'New companions join the crew.' },
      { name: 'The Island of Ares', note: 'Birds that shoot their feathers like arrows; often identified with Giresun Island.' },
      { name: 'Colchis', mythId: 'myth-colchis', note: 'Up the Phasis to the city of Aeëtes and the fleece.' },
    ],
  },
]

/** The mythic voyage, and the stop's place in it, for a myth entry on one. */
export function voyagesThrough(mythId: string) {
  return MYTHIC_VOYAGES.flatMap((v) => {
    const i = v.stops.findIndex((s) => s.mythId === mythId)
    return i < 0 ? [] : [{ voyage: v, index: i }]
  })
}
