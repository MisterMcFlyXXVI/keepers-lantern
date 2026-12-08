# Keeper’s Lantern

An editorial 3D maritime, celestial and historical atlas for desktop and touch devices:
a globe of lighthouses, shipwrecks, pirate history and great voyages, with the sky
and sea worked out for any point you tap.

Built with React 19, Vite, TypeScript, Tailwind CSS 4, MapLibre GL (globe projection)
and astronomy-engine. There are no accounts and nothing is required to run it: it is a
static site. Nine small server routes (`api/*.ts`) run beside it on Vercel: the keyless
ones (NOAA tides, NDBC buoys, NOAA charted wrecks, OpenSky aircraft, Native Land and
antique-chart titles), the `relay` that keeps the site's own OpenWeatherMap, OpenWaters
and NASA keys off the client, and two thin proxies (`nasa-tile`, `historical-weather`).
`npm run dev` serves the same routes through Vite, so the live feeds work locally too.
**Device Sync** can copy a reader's treasures between devices through an optional
Supabase vault (see *Device Sync*, below). Without any of it the atlas still works on
its bundled data.

## Run it locally

```bash
npm install
npm run dev      # open the printed http://localhost:5173 address
npm run build    # type-check and build into dist/
npm run check    # the data checker on its own (build runs it too)
npm run lint     # oxlint
npm run preview  # serve dist/ (the service worker only runs in a build)
```

## Architecture

```
src/
  App.tsx              state, layout, flying the globe, the reading drawer / sheet
  state.ts             the Selection type (what a reading is about) and layer settings
  components/          Globe, ControlBar, ReadingDrawer/BottomSheet, ReadingContent,
                       explore/ (the Explore & Layers drawer: tabs, presets, Find a layer),
                       reading/ (one file per kind of reading: lights, wrecks, voyages…),
                       PlaceCard, SkyInspector, CelestialDome, WeatherTelemetry,
                       CloudGeneraCard, TideGaugeCard, OnThisDayCard, MythReadingCard, SkyForecast,
                       HorizonSightline, AtlasMarkers (engraved glyphs, chart key),
                       GlobeCelestialLayer (sub-lunar point, night-sky projection),
                       GuidedVoyage, SavedTreasures, GlobalSearch, map layers
  data/                hand-written content, by topic: lights/ wrecks/ voyages/ tours/
                       pirates/ places/ wartime/ earth/ sky/ maps/; types.ts,
                       catalogRegistry.ts (every layer) and releaseNotes.ts at the top
  lib/                 pure helpers: sky, twilight, light characters, weather, vessels,
                       land lookup, Wikipedia, treasures, persisted stores, networking
  utils/               OpenStreetMap layers, request queues, place context, crossovers,
                       cloud classifier, coastal soundscape, print dossier
  hooks/               useMediaQuery, usePlace, useConditions
sw/sw.template.js      service worker, filled in with the build's file list
scripts/               the data checker (check-data.mjs, dataChecks.ts, land-baseline.json)
docs/FEATURES.md       every feature and dataset, in detail
```

- **One selection, many readings.** Clicking a pin, a streamed OpenStreetMap feature,
  a ship, a search result, a treasure or bare globe sets a `Selection`; the drawer
  (desktop, 440 px) or bottom sheet (phones, three stops) renders the matching reading.
- **Small stores, not a framework.** Saved Treasures, reader settings, theme and the
  welcome flag live in localStorage through `lib/persisted.ts`; live vessels and
  OpenStreetMap features live in in-memory stores that components subscribe to.
- **Polite networking.** Every request has a timeout (`lib/net.ts`). Overpass and
  Nominatim each go through their own queue (below); answers are cached.

### External services

| Service | Used for | Notes |
| --- | --- | --- |
| Esri | base imagery | Satellite, Archive (Wayback), Ocean Floor; World Light Gray Base as Vellum Chart's fallback |
| OpenFreeMap (`tiles.openfreemap.org`) | Night Watch and Vellum Chart vector maps | no key; styles `dark` and `positron`, re-inked at runtime (`lib/vectorBase.ts`) |
| Open-Meteo | current conditions (cloud decks, wind, MSL pressure, humidity, weather code), 48-hour hourly forecast, cloud layer | no key |
| RainViewer, NASA GIBS, OpenSeaMap | radar, satellite cloud fallback, Black Marble night lights, seamarks | |
| Overpass API (`overpass-api.de`, backup `overpass.kumi.systems`) | OpenStreetMap lighthouses, wrecks, islands, nautical landmarks, nearby physiography | `utils/overpassQueue.ts`: 1.2 s apart, 10 s timeout, mirror failover, LRU cache |
| Nominatim (OpenStreetMap) | place names on land and close inshore | `utils/nominatimQueue.ts`: 1.1 s apart, 10 s timeout, cached; not asked about open sea |
| Wikipedia REST, Wikidata | histories, lead pictures, who has held a place | failures are not cached; readings offer Retry |
| Wikimedia Commons API | illustrated plates: photographs, engravings, plans | `utils/wikimediaGallery.ts`; images only, with caption, artist and licence |
| Digitraffic, OpenWaters, AISStream.io | live AIS ships | OpenWaters works without a token (small window); AISStream needs the reader's own key |
| Allmaps, USGS (Esri) | Time-Travel Charts, Historical Maps in View, Vintage Globe Skins | each chart is checked before it is offered |
| YouTube | Nautilus Live player, on request | other cameras open on the broadcaster's page |

## Checks before a release

`npm run build` runs, in order: the TypeScript check, the **data checker** and the
Vite build. `npm run lint` runs oxlint. The data checker (`scripts/dataChecks.ts`) loads
all of `src/data` and fails the build on:

- two entries in one list with the same id, or a latitude/longitude that cannot be on Earth;
- a link that points nowhere: `relatedIds`, a stop's `wreckId`, a theme member, a myth
  stop, a trade-route stop, or a tour stop (including a tour naming a voyage stop that
  is not on that voyage);
- a voyage or tour missing from the Tours directory, or a tour with no era;
- a sea route (voyage, pirate course, sea trade leg, mythic voyage, drift or course line)
  that newly crosses land on the 1:50m Natural Earth coastline. Crossings known when the
  check was written, mostly fjords, rivers and harbour mouths, are listed in
  `scripts/land-baseline.json`. Fix a line rather than add to that list.

## Stories on demand

The long reading texts in `src/data` (`story`, `narrative`, `log`, `reality`, `discovery`,
`wreckLore`) are lifted out at build time into one `assets/stories-<hash>.json` file
(`storySplit` in `vite.config.ts`) and put back by `src/lib/stories.ts` once the globe is
up, so the first download is about a third smaller. Anything that shows one of those
fields must wait for `storiesReady()`; the readings, myth cards and printed dossier
already do. In `npm run dev` the texts stay inline.

## Adding content

- A new place, wreck, light or voyage: add it to its file under `src/data/<topic>/`,
  then run `npm run check`.
- A new voyage or tour: also add it to `src/data/tours/directory.ts`.
- A new layer: one entry in `src/data/catalogRegistry.ts` (plus its switch in
  `AtlasLayerState`). It then appears in Explore & Layers and in Find a layer.
- A new release: bump `version` in `package.json` and add a card in
  `src/data/releaseNotes.ts`.

See [docs/FEATURES.md](docs/FEATURES.md) for every feature and dataset in detail.

## Device Sync (optional)
- **Device Sync** (`utils/vaultSync.ts`, `components/DeviceSync.tsx`, in the Saved
  Treasures drawer under Export / Import): Saved Treasures with their notes, Explored
  stamps and settings (theme, base map, vintage skin, night lights, time zones,
  currents, sky overlays, clock, reader, myth filter, Allmaps-in-view) follow
  the reader between devices by a **Sync Code** such as `LANTERN-7KQ4-M2XD`, made on first
  visit and kept in `kl_sync_code_v1`. No login. Copy the code, then on another device
  choose **Link Another Device / Change Code** and **Link & Merge**.
- Everything stays in localStorage first and works offline. Sync runs on load, when
  the tab comes back into view, when the connection returns, and 1.5 s after any
  change. Each sync reads the vault, merges, writes it back (`POST
  /rest/v1/atlas_vaults?on_conflict=sync_code` with `Prefer: resolution=merge-duplicates`),
  so an older copy never wins: each treasure keeps its newest change (`updatedAt`),
  a deletion wins only if newer than the treasure (deletions are remembered in
  `kl_treasure_tombstones_v1` for 120 days), Explored stamps keep the earliest date,
  and each setting keeps its latest change.
- **Privacy**: a vault can be read by anyone who has its code. Row-level security
  (`supabase/atlas_vaults.sql`) lets a request see only the row whose code it sends,
  so the table can't be listed, but a 4-character code can be guessed with enough
  tries: share it only with your own devices, and link a longer code of your own
  (up to 40 letters, numbers and hyphens) for anything private. A new code is twelve
  characters, about 60 bits, so it is not guessable in practice. (A reader's own AIS
  key stays in their browser and never travels with Device Sync.)
- **Setting it up** (only needed once; without it the card says "Sync off" and
  nothing is sent anywhere):
  1. Create a free project at supabase.com.
  2. In the Supabase dashboard open **SQL Editor → New query**, paste the whole of
     `supabase/atlas_vaults.sql`, and press **Run**.
  3. In **Project Settings → API**, copy the **Project URL** and the **anon public** key.
  4. In Vercel open the project → **Settings → Environment Variables** and add
     `VITE_SUPABASE_URL` (the Project URL) and `VITE_SUPABASE_ANON_KEY` (the anon
     key), for Production, Preview and Development.
  5. Redeploy (Vercel → **Deployments** → the latest → **Redeploy**): `VITE_` values
     are built into the site, so they only take effect after a new build. For
     `npm run dev`, put the same two lines in a `.env.local` file in the project folder
     (it is ignored by git).

## Optional keys (environment variables)

Nothing is required. Optional server keys widen what the atlas can show. They are read
only on the server (`api/relay.ts`, `api/opensky.ts`, `api/nasa-tile.ts`,
`api/native-land.ts`), never compiled into the app, so they carry no `VITE_` prefix.
The keyless routes need nothing at all. (Separately, a reader can paste their own AIS
key into the Radar Console; that stays in their browser and never travels with Device
Sync.)

| Variable | What it does |
| --- | --- |
| `OPENWATERS_TOKEN` | Widens the live OpenWaters window from 4° × 4° to 18° × 18° (the view, clamped). |
| `OWM_KEY` | OpenWeatherMap key: the first-choice cloud layer, and the live wind and pressure maps. |
| `OPEN_SKY_CLIENT_ID`, `OPEN_SKY_CLIENT_SECRET` | An OpenSky API client, which raises the aircraft layer's daily allowance above the small anonymous one. |
| `NASA_EARTHDATA_TOKEN` | NASA Earthdata login, for the chlorophyll and sharper sea-temperature tiles through `/api/nasa-tile`. |
| `NATIVE_LAND_KEY` | Native Land Digital's free API key, for the live territories, treaties and languages. |

On Vercel: Project → Settings → Environment Variables, then redeploy. Without them
(or when running `npm run dev`, which has no relay) the app uses its open feeds.

The OpenWaters stream is a browser WebSocket, which a serverless function cannot relay,
so the relay hands the token to same-site pages when the radar is switched on. It is no
longer inside every copy of the app, and it can be rotated without a rebuild, but a
determined visitor to the site can still read it.

Device Sync needs `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (the public anon
key, safe in the browser) and the table in `supabase/atlas_vaults.sql`.

## Credits

Map data © OpenStreetMap contributors (ODbL), via Overpass and Nominatim. Natural
Earth outlines via world-atlas (public domain). Wikipedia text CC BY-SA 4.0;
Wikidata CC0. Pictures from Wikimedia Commons under the licence shown with each.
Weather by Open-Meteo. Live AIS from Digitraffic (Fintraffic), OpenWaters and AISStream.io. Imagery by Esri; vector maps by OpenFreeMap (© OpenMapTiles, data © OpenStreetMap contributors); historical maps by
the USGS and Allmaps contributors.
