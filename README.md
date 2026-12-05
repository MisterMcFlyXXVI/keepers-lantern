# Keeper’s Lantern

An editorial 3D maritime, celestial and historical atlas for desktop and touch devices.

Built with React, Vite, TypeScript, Tailwind CSS, MapLibre GL (globe projection) and astronomy-engine.

## Run it locally

```bash
npm install
npm run dev      # open the printed http://localhost:5173 address
npm run build    # production build into dist/
```

## What is in the first cut

- 3D globe on a starfield with an atmospheric horizon glow
- Chart & Imagery: Satellite (ESRI), Archive Imagery (ESRI Wayback, optional sepia plate),
  Night Watch (CartoDB Dark Matter), Vellum Chart (CartoDB Voyager with a parchment wash),
  Brass & Slate (offline Natural Earth wireframe) and Ocean Floor (ESRI Ocean bathymetry)
- Bundled coastlines always draw beneath the imagery, so the globe is never blank if a
  tile server is down; a notice offers the offline Brass & Slate mode
- Weather & Sky Overlays with opacity sliders: **Live Cloud Cover** (total cloud %, current
  hour of the latest ECMWF IFS run, drawn on the client by `@openmeteo/weather-map-layer`;
  falls back to OpenWeatherMap if `VITE_OWM_KEY` is set, then to NASA VIIRS passes),
  RainViewer precipitation radar (latest frame or a short loop), OpenSeaMap seamarks
- **Spatial Crossover Engine** (`src/utils/crossovers.ts`): every reading lists the atlas
  entries, cameras, live ships and antique charts within 60 nautical miles (Haversine);
  each brass card flies the globe there and opens it
- **Live at Sea**: 14 nautical livestreams (harbour, lighthouse and shipboard cameras) and
  the **Live Vessel Radar** (off by default): Baltic AIS from Digitraffic, a clearly
  labelled simulated fleet on the main shipping lanes, and an OpenWaters AIS stream when
  zoomed to 4.5+
- **Sky & Sea inspector** in every reading, including any point clicked on the globe:
  - Open-Meteo current conditions (no key): a cloud-deck diagram (high cirrus, mid
    altocumulus, low marine stratus), wind in knots, barometer in hPa/mb, visibility,
    and the Beaufort force with its sea-state wording and the man-of-war's canvas
  - a Polar Star Dome drawn with astronomy-engine: the 57 Nautical Almanac stars plus
    Polaris (`src/data/navStars.ts`), the planets, and the Moon's phase and illumination;
    tap or hover for altitude and bearing
  - Time-Travel Sky: switches between tonight's sky and the night of the event for
    wrecks, lighthouse first-lightings, pirate battles and voyage stops (shown at 9 pm
    local mean time; pre-1582 dates read as Julian)
- Reader comfort: text size (Standard, Large, Extra Large) and serif or sans-serif,
  remembered in this browser
- **Saved Treasures** (`src/lib/treasures.ts`, `src/components/SavedTreasures.tsx`):
  every reading has a **Save Treasure** button in its header (featured and OSM
  lighthouses, wrecks, pirate events, voyage stops, islands, cameras, live ships and
  any tapped point). Each treasure keeps a title, a category, your reading notes, the
  date, the camera position and zoom, and any historic chart that was laid over the
  globe. The brass chest in the control bar opens the collection, with category
  filters, search across titles and notes, **Fly there**, and **Export / Import
  Treasures (.json)** backups. Stored in this browser's localStorage; old Keeper's
  Logbook entries are carried over automatically (the old storage key is kept as a
  backup).
- **Search & jump** (`src/components/GlobalSearch.tsx`): the search button or the
  `/` key searches your treasures, the featured lights, voyages and their stops,
  wrecks, pirate events, loaded islands and cameras, and accepts coordinates
  (`35.22, -75.52`, `35°13'N 75°31'W`, `N35.22 W75.52`; parser in `src/lib/coords.ts`).
- **48-hour sky forecast** (`src/components/SkyForecast.tsx`): in the Sky & Sea
  section, an hour-by-hour strip of low, mid and high cloud, wind and visibility from
  Open-Meteo, under a band showing daylight fading to darkness. Drag across it or use
  the slider; an hour-by-hour table is included. Evening sunset and civil, nautical
  and astronomical twilight times are computed locally with `astronomy-engine`.
- Live solar terminator with civil, nautical and astronomical twilight bands
- Night Watch (default) and Vellum Chart themes
- Desktop reading drawer (440 px) and a three-stop mobile bottom sheet
- A one-time **Welcome Aboard** note for first visits (dismissed for good once closed,
  or as soon as the visitor opens a panel or a reading; stored as `kl.welcomed`)
- Installable app tile: `public/apple-touch-icon.png` (180), `icon-192.png`,
  `icon-512.png`, `favicon.png` and `manifest.webmanifest` (standalone, `#0B131E`)

### The worldwide atlas (OpenStreetMap, no keys)

Two tiers: the hand-written entries above are the brass **Featured** pins and are
always shown; OpenStreetMap fills in the rest of the world as you zoom in. All of
it is switched on in Map & Overlays → Atlas Layers & Filters.

- **All World Lighthouses (OSM Seamarks)** (`src/utils/globalLighthouses.ts`):
  `man_made=lighthouse` and `seamark:type=light_major` from zoom 6. Each light's
  `seamark:light:*` tags become a chart characteristic, so it blinks at its real
  cadence on the canvas.
- **All Charted Shipwrecks** (`src/utils/globalShipwrecks.ts`): `historic=wreck` and
  `seamark:type=wreck` from zoom 6. **Named Wrecks Only** is on by default and
  filters on the server.
- **Seafloor Graveyard Heatmap**: a glow over notorious ship traps.
- **Islands & Historic Capes** (`src/utils/globalIslands.ts`): islands,
  archipelagos and capes that carry a Wikipedia or Wikidata link, from zoom 5.5.
- Queries go to the Overpass API through one shared queue
  (`src/utils/overpassQueue.ts`), used by the map layers and the place card alike:
  one request at a time, at least 1.2 s apart, each abandoned after 10 s; a refused
  (HTTP 429), failed or timed-out request moves to the backup mirror
  (`overpass.kumi.systems`) and the failing mirror is rested for a minute; answers
  are kept in a small least-recently-used cache, and a reader's own tap goes ahead
  of background map loading. The view is split into fixed grid cells
  (`src/lib/overpass.ts`); only unseen cells are asked for.
- Clicking a streamed feature opens its reading: the charted particulars, a
  history and photo from Wikipedia's REST summary API (`src/lib/wikipedia.ts`:
  the feature's `wikipedia` tag, then `wikidata`, then a name match checked against
  the topic) with a plain fallback, the Sky & Sea inspector and crossovers.
- OpenStreetMap entries can be saved as treasures. Each one keeps its own name and
  tags, so it reopens on a later visit.
- The **Pirate Era Filter** adds an era pill bar under the control bar: All Eras,
  1650–1700 Buccaneers, 1700–1730 Golden Age, 1790–1820 Eastern Seas.

Data © OpenStreetMap contributors (ODbL). Wikipedia text CC BY-SA 4.0. Wikidata CC0.
Place names by BigDataCloud.

### Reading tools (no keys)

- **Place, Physiography & Historic Sovereignty** (`src/utils/placeContext.ts`,
  `src/components/PlaceCard.tsx`): tap any sea, shore or summit and the reading opens
  with:
  - the ocean, marginal sea, strait, gulf or bay; the country or territory and region;
    the continent; or "International waters" (BigDataCloud's free client-side
    reverse geocoder);
  - named mountain ranges, ridges, straits, bays and charted sea areas within
    75 nautical miles (Overpass);
  - who has held the place over time (Wikidata SPARQL);
  - a short history of the island, strait, sea or country (Wikipedia REST summary).
- **Horizon Sightline** (`src/lib/sightline.ts`, `src/components/HorizonSightline.tsx`,
  `src/components/SightlineLayer.tsx`): from a lighthouse, island, cape or any tapped
  point, a 0–359° compass slider swings a great-circle ray across the globe.
  - The ray is solid to the visible horizon and dashed beyond.
  - The eye height starts at the light's focal plane (or summit, or 2 m on a shore)
    and can be changed.
  - Shows the geometric horizon √(2Rh + h²) and the horizon with standard
    refraction.
  - Lists every light, island and wreck within 150 nm along the bearing, and says
    whether each one's top clears the horizon.
  - Shows which navigational stars, planets, the Moon and the Sun rise or set within
    5° of the bearing tonight (`astronomy-engine`).
- **Voyage of the Week** (`src/data/voyageOfTheWeek.ts`, `src/components/GuidedVoyage.tsx`):
  **Start Guided Voyage** (in the control bar on desktop, in the menu on phones)
  runs a narrated five-chapter tour with Previous and Next. Four tours: The Outer
  Cape, Graveyard of the Atlantic, Pirate Republic of Nassau, and Scottish Hebrides &
  Northern Lights. One is featured each ISO week; the picker in the tour card
  switches to any other. Add more to `TOURS`.
- **Coastal Ambience** (`src/lib/ambience.ts`): a switch in the reading-comfort (Aa)
  menu. Surf and a distant foghorn are synthesised with the Web Audio API from
  brown and pink noise and low oscillators. No sound files are downloaded. It starts
  only when tapped and goes quiet while the tab is hidden.
- **Offline**: a service worker (`sw/sw.template.js`) is emitted at build time with
  the hashed app files listed for precaching. Once the atlas has been opened online,
  it reopens offline with your Saved Treasures and their readings; the globe falls back
  to the built-in brass coastlines. Wikipedia summaries and fonts are cached as
  they are used. Map tiles, weather and live feeds are never cached. The worker is
  only registered in production builds.

### Resilience

- Every live feed (Open-Meteo, RainViewer, Wayback catalogue, Digitraffic, Allmaps) goes
  through `fetchWithTimeout` (`src/lib/net.ts`) and ends in a quiet status note.
- A cloud provider that draws nothing within 25 s is passed over for the next one.
- The place card renders from BigDataCloud (ocean, sea, country, continent) and the
  Wikipedia summary even when Wikidata's SPARQL service is slow (6 s limit) or has
  nothing for open ocean; parts that failed are asked for again on the next tap.
- Each Time-Travel Chart is checked on load (`src/lib/chartHealth.ts`): its Allmaps
  annotation must give an extent and a real tile from the middle of the chart must come
  back as an image. A chart that fails is left off the list; a chart whose tiles stop
  arriving while shown is removed with a short note under the control bar.

## Curated datasets (`src/data/`)

| File | Contents |
| --- | --- |
| `lighthouses.ts` | 25 lights with built year, height, focal plane, chart light characteristic, story and wreck lore. Pins flash at each light's real rhythm (`src/lib/lightCharacter.ts`). |
| `voyages.ts` | Ten expeditions: Beagle, Endurance, Cutty Sark (1872 tea race), Magellan–Elcano, Mayflower, Cook's Endeavour (1768–71), HMS Challenger (1872–76), Drake's Golden Hind (1577–80), Amundsen's Gjøa (1903–06) and Kon-Tiki (1947), with numbered stops and paraphrased log précis. |
| `shipwrecks.ts` | 25 wrecks; `isPirate: true` marks pirate wrecks, `approx: true` marks generalised positions. |
| `pirates.ts` | 55 entries: Caribbean buccaneers and the golden age, the Barbary corsairs, the Indian Ocean Pirate Round and the Red Flag Fleet, plus the Flota de Indias and Manila Galleon lanes (silver). Each has a year span for the era pills. |
| `shipTraps.ts` | Weighted points for the Seafloor Graveyard heatmap (Outer Banks, Goodwin Sands, Cape Horn, the Great Lakes and others). |
| `livestreams.ts` | 14 cameras in two groups (fixed harbour & lighthouse; shipboard & expedition). Each links to the broadcaster's own page. Add an `embedUrl`, or a `youtubeChannelId` for YouTube's channel-level live player, to offer playback inside the drawer (loaded only when the reader presses play). `auditLivestreams()` checks every entry has an https direct link; it runs in development. |
| `historicCharts.ts` | Eighteen Time-Travel Charts: three Allmaps maps (title and extent read live from Allmaps) and fifteen USGS historical topographic views of U.S. Atlantic, Gulf and Pacific harbours and the Great Lakes. Any that cannot be reached are hidden for that visit. To add a chart from anywhere in the world, georeference it on allmaps.org and add `allmaps('<map id>')`. |

## Optional keys (environment variables)

Nothing is required: every layer works without a key. Two optional keys widen what
the atlas can show. They are read at build time and never shown or asked for in the app.

| Variable | What it does |
| --- | --- |
| `VITE_OPENWATERS_TOKEN` | Widens the live AIS window from 4° × 4° to 18° × 18°. |
| `VITE_OWM_KEY` | OpenWeatherMap key, used only if Open-Meteo's clouds cannot load. |

Locally, put them in `.env.local` at the project root (it is git-ignored):

```
VITE_OPENWATERS_TOKEN=your-token
VITE_OWM_KEY=your-key
```

On Vercel: Project → Settings → Environment Variables, add each name and value, then
redeploy. Anything prefixed `VITE_` is compiled into the JavaScript the browser
downloads, so anyone can read it: use only keys that are meant for browsers, and set
limits on them with the provider where you can.
