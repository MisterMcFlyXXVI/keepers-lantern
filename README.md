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
- **Keeper's Logbook**: star any place to bookmark it and keep your own notes on it
  (stored only in this browser's localStorage)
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
- Queries go to the Overpass API (`src/lib/overpass.ts`). The view is split into
  fixed grid cells; only unseen cells are asked for (debounced, one request at a
  time, backing off when Overpass is busy), and loaded cells are kept for the visit.
- Clicking a streamed feature opens its reading: the charted particulars, a
  history and photo from Wikipedia's REST summary API (`src/lib/wikipedia.ts`:
  the feature's `wikipedia` tag, then `wikidata`, then a name match checked against
  the topic) with a plain fallback, the Sky & Sea inspector and crossovers.
- OpenStreetMap entries can be starred into the Logbook. Each one keeps its own
  name and tags, so it reopens on a later visit.
- The **Pirate Era Filter** adds an era pill bar under the control bar: All Eras,
  1650–1700 Buccaneers, 1700–1730 Golden Age, 1790–1820 Eastern Seas.

Data © OpenStreetMap contributors (ODbL). Wikipedia text CC BY-SA 4.0.

### Resilience

- Every live feed (Open-Meteo, RainViewer, Wayback catalogue, Digitraffic, Allmaps) goes
  through `fetchWithTimeout` (`src/lib/net.ts`) and ends in a quiet status note.
- A cloud provider that draws nothing within 25 s is passed over for the next one.
- Each Time-Travel Chart is checked on load (`src/lib/chartHealth.ts`): its Allmaps
  annotation must give an extent and a real tile from the middle of the chart must come
  back as an image. A chart that fails is left off the list; a chart whose tiles stop
  arriving while shown is removed with a short note under the control bar.

## Curated datasets (`src/data/`)

| File | Contents |
| --- | --- |
| `lighthouses.ts` | 25 lights with built year, height, focal plane, chart light characteristic, story and wreck lore. Pins flash at each light's real rhythm (`src/lib/lightCharacter.ts`). |
| `voyages.ts` | Beagle, Endurance, Cutty Sark (1872 tea race), Magellan–Elcano and Mayflower, with numbered stops and paraphrased log précis. |
| `shipwrecks.ts` | 25 wrecks; `isPirate: true` marks pirate wrecks, `approx: true` marks generalised positions. |
| `pirates.ts` | 55 entries: Caribbean buccaneers and the golden age, the Barbary corsairs, the Indian Ocean Pirate Round and the Red Flag Fleet, plus the Flota de Indias and Manila Galleon lanes (silver). Each has a year span for the era pills. |
| `shipTraps.ts` | Weighted points for the Seafloor Graveyard heatmap (Outer Banks, Goodwin Sands, Cape Horn, the Great Lakes and others). |
| `livestreams.ts` | 14 cameras in two groups (fixed harbour & lighthouse; shipboard & expedition). Each links to the broadcaster's own page; add an `embedUrl` to play one inside the drawer. |
| `historicCharts.ts` | Time-Travel Charts: three Allmaps maps (title and extent read live from Allmaps) and two USGS historical topographic views. Any that cannot be reached are hidden for that visit. |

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
