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
npm run lint     # oxlint
npm run preview  # serve dist/ (the service worker only runs in a build)
```

## Architecture

```
src/
  App.tsx              state, layout, flying the globe, the reading drawer / sheet
  state.ts             the Selection type (what a reading is about) and layer settings
  components/          Globe, ControlBar, ReadingDrawer/BottomSheet, ReadingContent,
                       PlaceCard, SkyInspector, CelestialDome, WeatherTelemetry,
                       CloudGeneraCard, TideGaugeCard, OnThisDayCard, MythReadingCard, SkyForecast,
                       HorizonSightline, AtlasMarkers (engraved glyphs, chart key),
                       GlobeCelestialLayer (sub-lunar point, night-sky projection),
                       GuidedVoyage, SavedTreasures, GlobalSearch, map layers
  data/                hand-written content (lights, wrecks, pirates, voyages, tours,
                       charts, cameras, stars) plus lookup tables (seas, continents)
  lib/                 pure helpers: sky, twilight, light characters, weather, vessels,
                       land lookup, Wikipedia, treasures, persisted stores, networking
  utils/               OpenStreetMap layers, request queues, place context, crossovers,
                       cloud classifier, coastal soundscape, print dossier
  hooks/               useMediaQuery, usePlace, useConditions
sw/sw.template.js      service worker, filled in with the build's file list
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

## Features

### Controls
- **Phones (under 768 px)**: the top bar always shows the lantern and the full title
  (on two lines below 375 px) and four 44 px buttons: Search, Surprise Me,
  **Explore & Layers** (its badge counts the layers switched on) and Saved Treasures.
- **Explore & Layers** opens full height (`100dvh`) and clears the notch and the home
  indicator (`env(safe-area-inset-*)`). It is a modal dialog: Tab stays inside it, the
  page behind is inert, it has a large close button, and Escape also closes it (focus
  returns to the button that opened it). At the top are Guided Voyages, the Brass
  Dividers, the theme and five **Quick Presets**: **Full Atlas** (every curated layer,
  pirate lore and mythic voyages, all eras), **Age of Sail** (1500–1750), **Ancient &
  Biblical** (before 1500), **Live Weather & Ocean** and **Clean Globe**. A preset
  shows as pressed only while the layers still match it. Below them are four tabs
  (`EXPLORE_TABS` in `data/catalogRegistry.ts`), each with a badge counting what is on:
  - **Atlas**: Show All / Hide All, the chart key, and four cards of curated layers
    (Maritime & Beacons; Voyages & Pirates; Wonders & Sacred Sites; Astronomy & Cams),
    each layer with its pin and count, the pirate-era, tradition and wonder pills, the
    OpenStreetMap deep-zoom layers, NOAA's official charted wrecks for U.S. coasts and
    the Great Lakes (zoom 7+), and the ten historic hurricane tracks (category-coloured
    and era-synced).
  - **Live Sea & Sky**: Live Sunlight & City Lights, Time Zones, Trade Winds &
    Currents, sea temperature, live currents, clouds, rain radar and seamarks (with
    status lines, opacity sliders and Try again on a failed feed), the Moon's arc and
    night sky, and the Live Vessel Radar.
  - **Time & Maps**: the base globe skins, the Historic Era Slider, historic borders
    with their year scrubber, and the Time-Travel Charts Workbench.
  - **Tours**: the Voyages & Tours Directory.
- **Desktops** have an **Antique Brass Dividers** button in the top bar.
- **Desktops** keep the same presets and tabs in the panel under the layers button;
  its lists scroll inside the rounded bar.
- **The camera keeps clear of the reading panel** (`lib/cameraPadding.ts`). Every move
  to a place (voyage Next / Previous, Guided Voyages, search, Surprise Me, Saved
  Treasures' Fly there, crossovers, the radar) is padded by the panel: on phones by the
  sheet's stop (`peek` 116 px; `half`, half the screen; `full`, 90% of the screen but
  never under the top bar; the camera pads for about 72% at full) and the top bar, on
  desktops by the 452 px drawer. A pin tapped where the panel is about
  to cover it slides into view. Stepping a voyage with the sheet at full eases it to
  half, so the ship can be seen moving. Closing the drawer eases the globe back to the
  centre of the screen.

### The globe
- Starfield and atmosphere glow.
- **Live Sunlight & City Lights** (`components/LiveSunlightLayer.tsx`): the sub-solar
  point and the twilight bands (sunset, civil, nautical, astronomical) from
  `astronomy-engine`, recomputed every minute. **Populated Night Lights** (on with it
  by default) draws NASA's Black Marble city lights (GIBS `VIIRS_CityLights_2012`,
  Web-Mercator tiles to zoom 8) through a `klnight://` tile protocol that repaints
  each tile on the device: brightness becomes a warm gold glow and every pixel's
  alpha is scaled by how far the sun is below the horizon there, so lights show only
  on the night side, fading in through civil twilight, while the sunlit half keeps the
  base map. Where the tiles can't be read, nothing is drawn and the panel says so.
  Its switch is remembered as `kl_night_lights_enabled_v1`, and a **City Lights Glow**
  slider (0–100 %, a subtle 35 % by default, remembered as `kl_night_lights_opacity_v1`)
  sets the lights' opacity. At 0 % no light tiles are requested; the day/night
  terminator shadow stays either way.
  The **Time-of-Day Scrubber** (`components/SunScrubber.tsx`) moves the sun through
  today in UTC, five minutes a step; **Reset to Live** returns to the clock.
- **Time Zones** (`components/TimeZonesLayer.tsx`, `lib/timeZones.ts`): Natural
  Earth's 1:10m time zones (public domain), simplified and bundled as TopoJSON
  (`data/earth/timeZones.topo.json`, loaded only when switched on) so it works offline with
  no keys. Thin brass borders, small offset labels (`UTC−5`, `UTC+5:30`, `UTC+9`) and
  a dashed International Date Line (the borders between zones east and west of UTC
  near ±180°, extracted from the data and carried to the poles). Hover a zone on a
  desktop, or tap it, for a pill with its live wall-clock time and UTC offset, the
  same tz-lookup clock as the reading header; Natural Earth's standard offset and
  places are listed under it.
- Chart & Imagery: Satellite, Archive Imagery (optional sepia), Night Watch, Vellum
  Chart, Brass & Slate (offline Natural Earth wireframe) and Ocean Floor. Bundled
  coastlines always draw beneath, so the globe is never blank.
- **Night Watch and Vellum Chart need no API key.** The visitor's browser fetches
  OpenFreeMap's `dark` and `positron` vector styles; `lib/vectorBase.ts` adds their
  layers to the globe re-inked to the atlas palette. Night Watch has a deep-slate sea
  (`#0B131E`), dark-navy land (`#111B29`) and a fine antique-brass shoreline. Vellum
  Chart has archival parchment (`#F4EFE6`) with iron-gall ink lettering. Sprites are
  not loaded, so icon-only layers (POIs, road shields) are left out. If OpenFreeMap
  cannot be reached, or its tiles never arrive, Night Watch falls back to the bundled
  Natural Earth night globe and says so. Vellum Chart falls back to Esri's World Light
  Gray Base, washed in parchment.
- **Vintage Globe Skins** (a section of the Chart & Imagery picker): the **Vintage Globe
  Gallery** (`components/VintageSkinGallery.tsx`, `data/maps/vintageGlobeSkins.ts`,
  `lib/vintageSkins.ts`) has era pills (All, 1500s, 1600s, 1700s, 1800s) and three
  groups. Each card has a round preview, a credit line and a status line. Allmaps has no
  text search (`?q=` is not supported), so nothing here searches by name.
  - **Built in · works offline** (`lib/antique.ts`, `styleAntique`): seven period styles,
    drawn instantly on the device over the bundled Natural Earth land, coasts and
    borders, with a 15° graticule, double-ruled equator and tropics, dotted polar
    circles, compass roses with 32 rhumb lines each (traced straight on Mercator, so they
    keep a constant bearing) and engraved Latin sea names. Each style sets its own sea,
    land (one colour, or three washes alternating country by country), coast ink, shore
    rules (stippled or hachured), graticule, prime meridian, rhumbs, borders and roses:
    - *17th-Century Antiquarian Engraved Globe*: vellum `#E8DEC8`, sepia ink, stippled coasts;
    - *1550s Portolan Vellum & Rhumb Lines*: sheepskin `#EFE4CC`, iron-gall coasts
      `#2B2118`, crimson `#8B2626` and green `#26533D` rhumbs;
    - *1630s Dutch Golden Age Copperplate*: buff sea `#E5D7B8`, sage and ochre lands,
      double-ruled equator and tropics, coloured borders;
    - *1680s Coronelli Celestial-Terrestrial Azure*: indigo sea `#14263D`, parchment
      lands `#DFCFA8`, gold meridians and roses `#C8A252`;
    - *1770s Enlightenment Admiralty Chart*: rag paper `#F3EFE4`, hachured slate coasts
      `#1E2936`, crimson prime meridian, no rhumbs;
    - *1850s Victorian Library Atlas*: ivory sea `#EAE1CE`, pastel rose, ochre and sage
      washes, 15° graticule, rose-brown borders;
    - *1890s Submarine Telegraph & Bathymetric Plate*: slate-blue sea `#182A3A`, sepia
      lands `#D8C7A6`, brass graticule, pale-blue sounding stipple along the coasts.
    The chosen style is kept in localStorage (`kl_vintage_vector_skin_v1`) and drawn
    whenever the base map is the vintage globe.
  - **Order**: working Allmaps world maps first (catalogue maps that are on Allmaps,
    then the other live finds, each map once), then the built-in offline period styles.
    Catalogue maps Allmaps doesn't have yet wait in a closed "Famous world maps not on
    Allmaps yet" section at the bottom.
  - **Live & verified Allmaps world maps**: when the gallery first opens, the browser asks
    `annotations.allmaps.org/maps?intersects=0,0&limit=100` and keeps maps whose
    footprint spans at least 250° of longitude and 100° of latitude, then checks each
    one's ground control points (`checkWorldGeometry` in `utils/allmapsDiscovery.ts`,
    reading the full annotation when the search reply lacks them) and keeps it unless it
    is severely twisted:
    - it needs at least 4 control points;
    - no more than 35% of point pairs may be out of left–right order (longitude against
      pixel x, unwrapped at the best seam so Pacific-centred maps pass) or up–down order
      (latitude against pixel y);
    - a least-squares affine fit of the points may be rotated or sheared no more than 45°.
    This passes 16th–19th-century world maps in any projection and turns away heavily
    warped pictorial maps. A catalogue map with a curated Allmaps id passes the same
    check. The list is cached in localStorage for a week (`kl_allmaps_world_maps_v3`); if
    Allmaps can't be reached, an older cached list still serves, else the card says so
    with a retry.
  - **Curated world maps · 1570s–1890s**: Ortelius 1570, Rumold Mercator 1587, Plancius 1594,
    Hondius 1606, Speed 1626, Blaeu 1630, Sanson 1651, Visscher 1658, Blaeu 1665, De Wit
    1670, Coronelli's globe 1688, Moll 1709, Homann 1716, Delisle 1720, Bellin 1755, Dunn
    1774, Cassini's globe 1790, Arrowsmith 1811, Tanner 1823, Colton 1855, Johnston 1861,
    Stieler 1875, Stanford 1885 and Bartholomew 1895. A card with a curated Allmaps map id
    (the optional sixth column) loads that map directly; otherwise it is matched by the
    cartographer's surname or its keywords against the titles of the live world maps.
    Until Allmaps has it, the card sits in the closed section at the bottom and draws the
    built-in style nearest its date instead.
  - A wrapped Allmaps map is drawn from `allmaps.xyz/maps/{id}/{z}/{x}/{y}.png` up to the
    scan's native zoom, then overzoomed smoothly (`raster-resampling: linear`, 150 ms
    fade), over the base and under every overlay, with a Cartographer's Plaque. It lies
    on the built-in style nearest its date, which shows through any tile Allmaps can't
    draw; a map whose tiles won't load is taken off the list and that style stands in.
    From zoom 7, faint antique-ink coast strokes (`#3B2F1E` over `#C8A252`) are laid over
    it. A world map and a regional Time-Travel Chart never show together.
- **Sub-Lunar Point & Horizon Moonrise Arc** (`components/GlobeCelestialLayer.tsx`,
  `lib/celestialOverlay.ts`): the point where the Moon stands in the zenith (from
  astronomy-engine's geocentric Moon, latitude = declination, longitude = −GHA) in a
  silver-brass medallion showing tonight's phase, and the great circle 90° from it
  where the Moon is on the horizon. Along the half west of the sub-lunar point the
  Moon is in the east, rising (solid silver); along the eastern half it is setting
  (dashed brass). Parallax and refraction roughly cancel the Moon's semi-diameter at
  globe scale, so the geometric circle is drawn.
- **Night-Sky Constellation & Ecliptic Projection**: Orion, Ursa Major, Crux, Scorpius,
  Cassiopeia, Cygnus, Leo, Taurus and Gemini drawn at their stars' geographical
  positions, with the ecliptic (between the tropics) and the celestial equator (over
  the equator), the deep-sky showpieces labelled, all clipped to where the Sun is more
  than 6° below the horizon. Both overlays follow the Time-of-Day Scrubber when it is
  set and otherwise advance each minute, and load (with the star catalogue) only when
  switched on.
- Weather & Sky Overlays (in the Live Sea & Sky tab): Live Sunlight & City Lights, Time Zones,
  the two sky overlays above, Trade Winds & Currents, and with opacity: Live Cloud Cover (Open-Meteo, falling back to
  OpenWeatherMap if `OWM_KEY` is set on the server, then NASA VIIRS), RainViewer radar,
  OpenSeaMap seamarks.
- Night Watch (default) and Vellum Chart themes.

### Pins and the compass
- **Engraved category glyphs** (`lib/markerGlyphs.ts`, `components/AtlasMarkers.tsx`):
  each category has its own 24×24 vector silhouette, drawn to whole and half units so
  it stays crisp at 20–24 px, and coloured through CSS variables for both themes:
  a broken, tilted hull in a dashed depth ring for wrecks (crimson-brass for pirate
  wrecks); crossed cannon for naval battles; two headlands framing a compass needle
  for straits; an armillary sphere for observatories; a peaked island for islands; a
  cable drum and spark for telegraph stations; a full-rigged three-master for
  museums; a spectral hull with a swung needle for mysteries; a trident through a
  scroll for myths. Lighthouses are a tapered banded tower with a gallery and a
  Fresnel lantern whose lens and sector rays take the light's charted colour (white,
  red, green, amber; a second colour lights the right-hand sector). The layer toggles
  use the same glyphs, and a **Chart Key** in Historical & Nautical Layers pairs each
  with its world-zoom beacon colour.
- **Heading-rotated vessels**: live AIS hulls are drawn bow-up and turned to the
  vessel's true heading (course over ground where no heading is sent) on the map
  plane. Each Historic Voyage stop carries a small ship pointing along the leg's
  initial great-circle azimuth (on to the next point, or in from the last at the final
  stop), counter-rotating as the chart is turned.
- **Zoom-responsive pins** (`components/AtlasLayers.tsx`). Zoomed out to the world
  (below zoom 3.5) the featured pins are small glowing beacons with no labels, coloured
by category (amber lights in their own colour, steel-blue wrecks, crimson pirate
wrecks, coral battles, teal straits, green islands, violet observatories, gold
myths). At
  regional zoom (3.5–6.5) they become 18–24 px markers and their names are placed
  greedily on screen, the selected pin first, then landmarks, lights, wrecks and
  pirates. Each label keeps 6 px of clear space, and when two pins sit within 50 px
  of each other (Cape Horn and Cape Horn Light) only the selected or higher-ranked
  one keeps its name until zooming in pulls them apart. Closer in,
  pins draw at full size with light beams and a subtitle under each name.
- **Focused Beacon**: a pin reached by Surprise Me, search, Saved Treasures or a
  crossover card is always drawn, even if its layer is switched off, with a pulsing
  brass ring. It disappears again when the selection ends; the layer itself is left
  as you set it.
- **Compass rose** (`components/CompassRose.tsx`) in the lower left (above the
  reading sheet on phones) turns with the map's bearing; tap it to return to north
  up and flat.
- **Dedication bar** (`components/DedicationBar.tsx`) along the bottom edge: a slim
  navy strip with a brass hairline, the dedication in Cormorant Garamond italic and
  a small golden Jolly Roger at each end. It covers the home-indicator strip and sits
  under the reading drawer and modals. Below 640 px it wraps into two centred lines. Its bottom padding clears the home indicator (22 px, not the full 34 px inset). In an iOS 26 home-screen app that leaves a blank strip below the page, it drops to 8 px, since the strip already covers the indicator.
  It publishes its height as `--kl-ded-h`, so the reading sheet, compass rose,
  Cartographer's Plaque, cards and map attribution all sit just above it.

### The atlas
Two tiers. The brass **Featured** pins are hand-written and always shown;
OpenStreetMap fills in the rest of the world as you zoom in (Explore & Layers →
Atlas tab, the OpenStreetMap layers).

- **All World Lighthouses** (`utils/globalLighthouses.ts`), from zoom 6: each light's
  `seamark:light:*` tags become its chart characteristic, and it blinks at that
  cadence (slower with "reduce motion").
- **All Charted Shipwrecks** (`utils/globalShipwrecks.ts`), from zoom 6; **Named
  Wrecks Only** is on by default.
- **Islands & Historic Capes** (`utils/globalIslands.ts`), from zoom 5.5.
- **Nautical Landmarks & Ports** (`utils/globalNauticalLandmarks.ts`,
  `components/NauticalLandmarksLayer.tsx`, `data/places/coastalLandmarks.ts`), on by default.
  90 famous coastal forts, sea batteries, historic naval dockyards and canals
  (Fort Sumter, Fort McHenry, Castillo de San Marcos, Kronborg, Suomenlinna, Portsmouth
  Historic Dockyard, Valletta's Grand Harbour, Elmina, Fort Jesus, Galle Fort, the
  Miraflores, Kiel and Soo locks, the Suez Canal…) are bundled and drawn at every zoom
  with no network request. From zoom 8.5, OpenStreetMap adds the rest for a box of at
  most 1.5° × 1.5° about the view's centre. The query asks for nodes and ways only, at most 120 at a time
  (`out center tags 120;`), through the shared Overpass queue, which rotates across two
  mirrors (overpass-api.de and overpass.kumi.systems) on HTTP 429/504,
  errors or timeouts. If both are busy, a light Wikidata SPARQL lookup of forts,
  castles and harbours in the same box stands in, and Overpass is tried again shortly
  after. OpenStreetMap's layer covers named coastal
  forts, castles and watchtowers (kept only within about 5 nm of the sea, measured on
  the device from Natural Earth's coastline), harbours and marinas, canal locks,
  lightships and museum ships, reefs, shoals and straits. Each kind has its own
  brass-and-slate pin; names are labelled most important first, and a label that
  would overlap another is left out.
- **Seafloor Graveyard Heatmap** over notorious ship traps.
- **Pirate Era Filter** with one pill per chapter of the pirate encyclopedia: All Eras,
  Elizabethan, Buccaneers, Golden Age, Pirate Round, Barbary and Eastern Seas (& Wokou). The pills
  wrap onto a second row rather than scroll, so all seven show at 375 px; each pill's
  full name and years are its accessible name and tooltip.
- **Naval Battles (27)**, **Straits, Canals & Capes (25)**, **Remote & Historic Islands
  (31)** and **Maritime Observatories (12)** (`data/places/maritimeLandmarks.ts`, with later
  batches in `maritimeMore.ts` and `maritimeIslands.ts`), each layer with its own pin and
  toggle. Battles carry the date, commanders, fleets, the course of the action and the
  wind and weather; straits, canals and capes a dated crossing, rounding or opening;
  islands a dated moment in their history; observatories their founding.
  Each is in search, Surprise Me, Atlas Progress and crossovers (the nearby wrecks,
  lights and other places), and Time-Travel Sky shows the night of the event.
  Dates before 15 October 1582 are Julian, as recorded; Salamis uses the traditional
  date (about 29 September 480 BC), which is not certain, and Actium 2 September 31 BC.
- **Telegraph Cables & Wireless (14)**, **Maritime Museums & Tall Ships (18)** and
  **Sea Mysteries & Ghost Ships (16)** (`data/places/expandedMaritimeAtlas.ts`), three more
  curated layers with their own pins and toggles, in search, crossovers, Surprise Me,
  Atlas Progress and Time-Travel Sky like the others. Cable stations draw their
  cable routes (generalised arcs, not surveyed paths); each sea mystery draws its
  drift line or last course from its last known position, and its reading weighs the
  **Competing Explanations**. Legends with no surviving record (Ourang Medan, Octavius,
  the Flying Dutchman) say so. The selected line glows.
- **Trade Winds & Currents** (`data/earth/oceanCurrents.ts`,
  `components/OceanCurrentsLayer.tsx`; Weather & Sky Overlays, off by default): the Gulf
  Stream, North Atlantic Drift, Kuroshio, Humboldt, Agulhas and Antarctic Circumpolar
  currents as animated dashed streamlines running in the direction of flow (warm in
  amber, cold in cyan; still with "reduce motion"), the Northeast and Southeast Trades
  and the Roaring Forties as brass lines with arrows, and the Horse Latitudes and the
  Doldrums as dotted belts. A tap opens a compact card: speed in knots, temperature
  profile, and the clipper routes, pirate chokepoints and wrecks each one shaped. The
  lines are bundled and generalised; nothing is fetched.
- **Antique Brass Dividers** (`components/BrassDividersTool.tsx`, `lib/dividers.ts`):
  tap point A and point B anywhere on the globe, or on a lighthouse, port, wreck or any
  other pin to snap to it (no reading opens while the dividers are out). The true
  great-circle arc is drawn between brass A and B needles, with the initial and final
  true bearings, the distance in nautical miles, leagues (3 nm) and fathoms, and the
  passage time at 11 knots (19th-century tea clipper), 14 knots (early steamship) and
  21 knots (modern container vessel). Escape or the close button puts them away.
- **Historic voyages** (`data/voyages/voyages.ts`, `voyagesMore.ts`, `voyagesOverland.ts`): 30
  routes with numbered, dated stops, drawn as smoothed tracks kept off land. Four are
  overland (`routeType: 'overland'`: Marco Polo, Lewis & Clark, Humboldt and the
  Trans-Siberian), and their land legs are intentional. Two **Mythic Voyages**
  (Odysseus and the Argo) draw dashed with the myths layer.
- **Wonders & Sacred Sites** (`data/places/wonders.ts`, `components/WondersLayer.tsx`): 53
  places in six kinds: 7 ancient wonders, 12 modern wonders, 5 lost legends, 7
  biblical sites of debated location, 8 sky monuments and 14 lost cities. Each has a
  certainty (verified site, ruins, or an estimated zone drawn as a soft outline), and
  the Wonders pill filters them; sky monuments and lost cities have their own switches.
- **Historic Trade & Spice Routes** (`data/voyages/tradeRoutes.ts`,
  `components/TradeRoutesLayer.tsx`): 4 routes (the Maritime Silk & Spice Route, the
  Phoenician tin trade, the Viking North Atlantic stepping stones and the Frankincense
  & Petra caravan trail) with 21 waystations; sea
  legs in dashed gold, caravan legs in terracotta, each shown under the Era Slider only
  in its own years.
- **Pioneers of the Sky** (`data/voyages/aviationRoutes.ts`, `components/AviationLayer.tsx`):
  6 record and lost flights from 1919 to 1937 with 34 airfield stops, drawn as
  great-circle arcs (`lib/aviation.ts`), with search zones for flights that vanished.
  A waystation or airfield that shares a spot with another pin hangs just beneath it
  (`lib/sharedStops.ts`).
- **Within 75 nm** (`data/earth/physiography.ts`, `physiographyMore.ts`): tapping open water
  or land lists the ranges, trenches, ridges, banks and island arcs nearby (89
  features, kept in the app), plus the atlas's own entries; OpenStreetMap is asked
  only when nothing local is near.
- **Thematic crossovers** (`data/places/thematicLinks.ts`): readings link entries by story as
  well as by distance (Marco Polo to Samarkand, Earhart to Howland and Midway).
- **Live at Sea**: 14 harbour, lighthouse and shipboard cameras, and the **Live
  Vessel Radar** (off by default). Every ship on the globe and in the console is a
  genuine AIS transmission; nothing is simulated. Sources:
  - **OpenWaters global AIS vector tiles**
    (`https://ais.openwaters.io/v1/vessels/tiles/{z}/{x}/{y}`, vector source
    `openwaters-global-tiles`, attribution "Open Waters AIS (openwaters.io/ais)"): brass-gold
    dots at every zoom, so the world's shipping lanes show with the whole Earth in view.
    No key is needed. Tap a dot to open the ship's reading. Its MMSI and properties come from
    the tile, and full details are then asked for at `/v1/vessels?mmsi=…`. A ship already drawn as a
    detailed hull is hidden from the dots by MMSI. The tiles' internal layer name could
    not be checked from the build sandbox, so `vessels`, `ships` and `ais` are each drawn.
  - **OpenWaters regional snapshot** (`https://ais.openwaters.io/v1/vessels?bbox=w,s,e,n`)
    from zoom 4: the view's box (same clamp as the stream), fetched after the map comes to rest and each minute.
  - **OpenWaters** (`wss://ais.openwaters.io/v1/stream`), the primary worldwide feed,
    opens from zoom 3.5. It subscribes to the view's bounding box, clamped to
    18° × 18° with a token (`OPENWATERS_TOKEN` on the server or one saved in the console) or
    4° × 4° anonymously, and re-subscribes 450 ms after the map comes to rest, so
    panning along the US East Coast, the Caribbean, the Channel, the Mediterranean,
    Panama, Suez or East Asia streams the ships there. With an AISStream.io key saved,
    AISStream streams the view instead (up to 40° × 40° from zoom 3).
  - Ships heard on the stream stay in memory (`Map` keyed by MMSI) for 15 minutes
    after their last message, so a region stays populated and searchable as you pan.
  - **Digitraffic Marine** (`meri.digitraffic.fi/api/ais/v1/locations` and
    `/metadata`): the Baltic and northern Europe at any zoom, refreshed each minute.
  - Where no ship is in view once the feeds have answered, the console says: "No
    coastal AIS receiver coverage in this ocean sector — zoom into a coastline or
    major strait".
- **Radar Console** (`components/VesselRadarDrawer.tsx`): a badge naming the real
  feeds supplying ships and how many (for example "OpenWaters Live + Digitraffic ·
  412 real ships"), and the number in view; **Search Active Vessels** by name,
  MMSI, destination or type, with Cargo, Tanker, Passenger & Cruise, Sailing, Research,
  Tug and Fishing filters (AIS has no research code, so research ships are recognised
  by name); **Follow** keeps the camera on a moving ship with its wake drawn behind it
  until you drag the map or press Stop; and **AIS feed settings**, where a reader can
  paste an AISStream.io key or an OpenWaters token. Keys are kept only in that
  browser's localStorage and override the site's built-in token.
- **Time-Travel Charts Workbench** (`components/ChartWorkbench.tsx`):
  - A **comparison switcher** at the top: **Fade** (opacity 0–100%), **Spyglass**
    (a draggable round brass lens) and **Split Curtain** (a draggable brass divider:
    the antique chart on the left, today's globe on the right; arrow keys move it).
    Spyglass and Split draw the chart on a second, camera-locked globe clipped with
    CSS, so the main globe stays fully interactive.
  - **Six regional collections** (`CHART_COLLECTIONS` in `data/maps/historicCharts.ts`):
    North America & Caribbean, British Isles & North Sea, Mediterranean & Red Sea,
    Indian Ocean & Spice Routes, East Asia & South China Sea, and Pacific & Polar.
    Every chart is filed by the centre of its extent (Allmaps charts by the extent
    their annotation reports). Each collection has **Search the archives**, which asks
    Allmaps (`annotations.allmaps.org/maps?intersects=lon,lat`) for maps over five of
    its old ports and adds the ones whose tiles load; **Discover Period Charts Near
    View** does the same for the centre of the view.
  - **Historical Maps in View (Allmaps)** (`lib/inViewMaps.ts`,
    `utils/allmapsDiscovery.ts`): a toggle (kept in `kl_allmaps_in_view_v1`) and a
    **Scan Current View** button that ask Allmaps' live database for every map over the
    centre of the view (`maps?intersects=lon,lat&limit=30`). Each map's 16-hex id, title
    (the IIIF manifest or canvas label, else its archive, else its extent) and footprint
    are read from the AnnotationPage. At zoom 6 and closer the most local maps come
    first; further out, the broadest. Tapping one lays
    `allmaps.xyz/maps/{id}/{z}/{x}/{y}.png` over the globe with the opacity slider,
    Spyglass and Split Curtain; **Fit Bounds** frames its footprint. Footprints are
    outlined on the globe in dashed brass, the chosen one bold.
  - **Real titles, years and cartographers**, laid out like a library catalogue: the
    map's own title in serif, then "1630 | Blaeu, Willem Janszoon", then the archive and
    angular coverage ("David Rumsey Map Collection · 345° × 148°"). `resolveMapDetails`
    in `utils/allmapsDiscovery.ts` caches real titles in localStorage
    (`kl_allmaps_resolved_v3`); a map still without one is not cached and is asked
    again after five minutes. It asks, in order:
    1. **The title proxy** `api/allmaps-title.ts`, a Vercel Serverless Function. For
       each map it first reads the manifest the annotation names first, with a plain
       JSON request; only if that gives no title does it try the other manifest
       locations, Allmaps' image record and a browser-like request:
       `GET /api/allmaps-title?ids=<id>,<id>,…` (up to 12 maps a request; `?id=` for
       one). The app sends every uncached map it lists, in sequential batches of 10,
       and each batch's titles reach the cards as soon as it answers. On the server it reads each map's annotation from
       `annotations.allmaps.org/maps/<id>`, finds the parent IIIF Presentation Manifest
       (`body._allmaps.image.canvases[].manifests[]`, `target.source.partOf[0]` and its
       own `partOf[0]`, `target.partOf[0]`, `body.partOf[0]`, the manifests Allmaps'
       image record `annotations.allmaps.org/images/<encoded image URL>` lists for
       David Rumsey's Luna images, or a manifest derived from a Luna image URL) and reads
       up to three of them, 9 seconds each, with a browser-like `User-Agent` and
       `Accept: application/ld+json, application/json`, where archives' CORS rules don't
       apply. `vercel.json` gives the function up to 60 seconds. It returns `{ results: { <id>: { title, year, creator,
       archive } } }`: title from the IIIF v2/v3 `label` (a leading "Covers:" dropped);
       year from `metadata` (Date, Published, Year, Date Issued) or `navDate`; creator
       from Creator, Author or Cartographer (else Publisher); archive from the
       manifest or the image host. Where `metadata` lacks them, IIIF v2 `within`,
       `attribution` and `description` are read too. Replies are cached by Vercel's CDN
       (`Cache-Control: s-maxage=86400, stale-while-revalidate=604800`); a reply where
       Allmaps failed for any map is not cached. No setup or key is needed: Vercel
       deploys every file in `api/` as a function with the site.
    2. If the proxy is unreachable (offline, or `npm run dev`, which has no `/api`) or
       finds no manifest, the browser reads Allmaps' own open endpoints, four maps at a time:
       `annotations.allmaps.org/maps/<id>` (the annotation's `label` and `metadata`,
       `target.source.label`, and every `partOf` ancestor's `label`, `title` and
       `metadata`), then `annotations.allmaps.org/images/<image id>` (the record's own
       id, else the first 16 hex digits of the SHA-1 of the image URL), then the
       archive's manifest where the browser may read it. Labels such as "Image 1" or
       "Page 3" are never taken as a title.
  - **Never "Map from <domain>"**: while a map's title loads, or when no manifest
    names it, the card is titled from its footprint, with a short id badge; the
    archive's proper name (David Rumsey Map Collection, New York Public Library, Library
    of Congress, Leventhal Map Center, British Library, Leiden University, Nationaal
    Archief, National Library of Scotland, Stanford Rumsey Map Center) goes on the badge
    line below. A world map (≥ 250° wide) is named by its shape and latitude range:
    "Double-Hemisphere / World Chart (74°N–74°S) #a38b", "Mercator World Projection
    (80°N–65°S) #…" or "Antique World Planisphere (…) #…". A regional chart is named
    from the place at its centre, with the same on-device sea and land lookups as
    `utils/placeContext.ts` (`data/earth/seaRegions.ts`, `lib/landLookup.ts`): "Historical
    Chart of Chesapeake Bay · #…", "Antique Coastal Chart · Strait of Dover · #…",
    "Historical Map · France · #…", "Antique Coastal Chart · Coast of Portugal · #…",
    or the ocean for a chart of open water. World-map lists cached by earlier versions
    have their stand-in titles replaced the same way. These titles also name the live
    world maps in the Vintage Globe Gallery, help match the catalogue cards, and name
    the chart on the Cartographer's Plaque.
  - The **Cartographer's Plaque** (`components/ChartPlaque.tsx`) names the chart on
    the globe: title, date (from the title for Allmaps maps; the collection's
    1884–2006 range for USGS sheets), archive (the IIIF host for Allmaps maps) and a
    note on how its coastline differs from today's. It folds to one line on phones.
  - Every chart is probed (its annotation and one real tile) before it is listed;
    one that fails is skipped for the visit, and one whose tiles stop arriving is
    put away with a note.

### Device Sync (optional)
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

### Readings
Every reading (featured or OpenStreetMap entry, voyage stop, camera, ship or tapped
point) has:

- a **Save Treasure** button in the reading's top bar (the drawer's bar on desktop,
  shortened to **Save** above the sheet on phones), and a **live local clock** badge (ticking each
  second, with its zone abbreviation and UTC offset, from the same tz-lookup zone).
- **A brass emblem** for its kind (lighthouse, wreck, pirate site, island, battle,
  strait or cape, observatory) and, on islands, battles, straits and observatories,
  badges for the sea or ocean and the coordinates (`≈` where the position is
  approximate).
- **Crossovers** (`utils/crossovers.ts`): every atlas entry, camera, ship and chart
  within 60 nautical miles, each a card that flies there.
- **Reading order** (`components/ReadingContent.tsx`), the same for every entry: header
  and crest (title, category, coordinates, Explored stamp; Save in the drawer's bar);
  then the narrative, vessel or light specs and the Wikimedia gallery; then **Place,
  Physiography & Historic Sovereignty** (`PlaceCard.tsx`); then Crossovers (nearby
  landmarks, lights and wrecks) and the keeper's note; and last the live instruments
  (horizon sightline, tide gauge, and Sky & Sea).
- **Sky & Sea** (`components/SkyInspector.tsx`):
  - Open-Meteo conditions now: cloud decks, wind, barometer, visibility and the
    Beaufort force with its sea state and the man-of-war's canvas;
  - **Next 48 hours** (`components/SkyForecast.tsx`): an hour-by-hour strip of low,
    mid and high cloud, wind and visibility under a daylight-to-darkness band; drag
    or use the slider, with an hour-by-hour table;
  - **Evening twilight**: sunset and the ends of civil, nautical and astronomical
    twilight for each evening in the window, computed on the device;
  - the **Navigation Dome** (`components/CelestialDome.tsx`): the 57 Nautical Almanac
    stars, Polaris, the planets and the Moon, with **Time-Travel Sky** (Tonight or the
    **Historical Sky**) for the night of a wreck, battle or landfall.
    It also draws the stick figures of nine constellations (with their figure stars
    beyond the Almanac's), a soft Milky Way band along the galactic equator, the
    dashed ecliptic and four deep-sky showpieces (M45, M42, M31 and Omega Centauri).
  - **The sky scrubber**: a slider 12 hours either side of the moment shown, in
    10-minute steps, with the night shaded on its track and Play/Pause to run the sky
    round. The Time-Travel Sky toggle stays beside it.
  - **Tap card**: tapping a star, planet, the Moon, a constellation or a deep-sky
    object shows its magnitude, distance (light-years for stars and deep-sky objects,
    AU for planets, km for the Moon), wayfinding lore (Polaris and latitude, the
    Southern Cross and the south pole, Arcturus as Hōkūleʻa, Sirius, and more), and
    its live altitude Ho and azimuth Zn. For any star, almanac or figure star, a
    **Plot Sextant Line of Position** switch works the sight and draws its Sumner line.
  - **Sextant sight reduction** (`components/CelestialDome.tsx`, `lib/sightReduction.ts`):
    switch on **Plot Sextant Line of Position** in a star's card. astronomy-engine
    gives its Greenwich hour angle (GHA ♈ + SHA) and declination of date for the
    chronometer time (live, or the historical night), and the altitude and true
    azimuth from the place. The sight is taken from the place itself, so the observed
    altitude Ho equals the computed Hc and the intercept is nil; the sextant reading Hs
    adds back refraction and dip for a 4 m eye. **Show on the globe** draws the Sumner
    line of position (`components/SumnerLineLayer.tsx`): a 180-mile arc of the circle
    of equal altitude about the star's geographical position, at right angles to the
    azimuth, with the azimuth dashed. A fold-out explains sextant, chronometer and
    almanac, Sumner's 1837 discovery and the fix from two or three stars.
- **Cloud Genera Field Card** (`utils/cloudClassifier.ts`, `components/CloudGeneraCard.tsx`,
  in `components/WeatherTelemetry.tsx`): Open-Meteo's low, mid and high cover, weather
  code, mean-sea-level pressure and humidity are scored against the ten WMO genera
  (Cirrus, Cirrocumulus, Cirrostratus, Altocumulus, Altostratus, Nimbostratus,
  Stratocumulus, Stratus, Cumulus, Cumulonimbus) to name the likeliest sky, with the
  runner-up and the reasons. The card draws the genus in profile against an altitude
  ladder, gives its base and top in feet and metres, the physics, what it foretells and
  19th-century weather lore; chips browse all ten. It is a model estimate from grid
  data, not an observation.
- **Tide & Moon-Pull** (`lib/tides.ts`, `components/TideGaugeCard.tsx`) on lighthouses,
  wrecks, pirate sites, landmarks, voyage stops and OpenStreetMap features, and on
  tapped points within 25 nm of a coast: a 24-hour semi-diurnal equilibrium curve from
  the Moon's and Sun's hour angles, declinations and distances (astronomy-engine), with
  rising or falling, next high and low water, and a Spring or Neap badge from the
  Moon's elongation, a pull gauge and the next springs and neaps. Times are the
  astronomical tide at this meridian; real ports lag it by their own interval. Not for
  navigation.
  - **Local Clock / Solar LMT** (`lib/clock.ts`): the 48-hour strip and the twilight
    table read in civil clock time by default: the IANA zone from
    `@photostructure/tz-lookup` (CC0), formatted with `Intl.DateTimeFormat`, so
    national zone borders and daylight saving apply (`EST · UTC−5` off New York in
    winter, `UTC+5:30` in India). At sea tz-lookup gives the 15° nautical zone. The
    pill switches to solar local mean time and the choice is remembered. The dome's
    caption stays in local mean time, with UTC alongside.
- **Wikipedia history** for OpenStreetMap features (`lib/wikipedia.ts`: the feature's
  `wikipedia` tag, then `wikidata`, then a checked name match).
- **Illustrated Plates & Photographs** (`components/MediaGallery.tsx`) for featured
  lighthouses, wrecks and pirate sites, voyage stops and every OpenStreetMap light,
  wreck, island and landmark: the Wikipedia lead picture plus up to four Wikimedia
  Commons files (from the feature's `wikimedia_commons` tag, its Commons category, or
  a search on its name), in a brass frame with a full-size view, caption, artist and
  licence. A plate that will not load is dropped; with nothing found, no gallery
  appears. Search matches are on the name, so an occasional plate may be off topic.
- **Expedition & ROV footage** (`components/WreckVideoCard.tsx`) on wrecks that have
  been filmed, such as Titanic, Endurance, Bismarck, Hood, Britannic, USS Monitor,
  Queen Anne’s Revenge, Whydah, Vasa, Mary Rose and HMS Terror: who filmed it, and a
  link to the footage on YouTube. A wreck's `expeditionVideo.youtubeId`, where set, adds
  a player that loads from youtube-nocookie.com only when pressed. Endurance, Titanic,
  Bismarck and USS Monitor have IDs, supplied by the project owner; YouTube could not be
  reached from the build environment, so they have not been checked there. The search
  link stays on every card in case a video is taken down.
- **Light characteristic** on every featured light: the chart abbreviation and its
  three parts (Character, Period, Colour), e.g. Group flashing (6) · 30 s · White.

- **Print / Save Dossier** (`utils/printDossier.ts`) under the keeper's note: an
  almanac-style proof sheet (coordinates in degrees and minutes, the narrative,
  particulars, a live sky, cloud and tide summary computed when it is opened, and your
  notes or ruled lines for them) and the browser's print dialog, where Save as PDF
  gives a file. The print stylesheet prints only the sheet, black on white.

**Tap anywhere**: the place card (`utils/placeContext.ts`, `components/PlaceCard.tsx`):
- Land or sea, the nearest coast and whose it is, worked out on the device from the
  Natural Earth outlines the globe already carries (`lib/landLookup.ts`). At sea: the
  named sea, strait, gulf or bay (`data/earth/seaRegions.ts`) and the ocean, the territorial
  sea (12 nm) or exclusive economic zone (200 nm) it lies in, or international waters.
  These are approximate: the boxes are not the IHO limits, and zones ignore treaties
  and median lines.
- On land and within 12 nm of a coast: country, region, nearest town and island from
  Nominatim; continent from the country code (`data/earth/continents.ts`).
- Named mountain ranges, ridges, straits, bays and charted sea areas within 75 nm
  (Overpass), who has held the place (Wikidata) and a short history (Wikipedia).
- Anything that could not be reached is said plainly, with **Retry what failed**.

**Horizon Sightline** (`lib/sightline.ts`): swing a bearing from a light, cape or any
point; see the geometric and refracted horizon for an eye height, which lights,
islands and wrecks along the ray clear it, and which stars rise or set on it tonight.

### Myths & Legends of the Sea
`data/places/maritimeMyths.ts`, `components/MythReadingCard.tsx`, `lib/mythFilter.ts`
- **40 myths and sea legends**, each pinned to the real island, strait, cliff or shoal
  where it is set, in five traditions: Greek & Mediterranean (14), Norse, Celtic &
  North Atlantic (9), Polynesian & Pacific (6), Arabian, Indian Ocean & East Asian (6),
  and Maritime Folklore & Phantom Waters (5). Where a story's place is a later
  identification rather than the source's own, the entry says so.
- **Myths & Sea Legends** in Explore & Layers, with a brass scroll-and-trident pin and
  tradition pills (All Traditions, Greek & Med, Norse & Celtic, Polynesian, Eastern &
  Arabian, Phantom Seas); the chosen pill is remembered.
- **Mythic Voyages**: Odysseus' Homecoming (Nostos) and Jason & the Argonauts' Voyage
  to Colchis, drawn as dashed lines (generalised: the Odyssey gives no map). A myth on a
  voyage shows its stop, the way to the stops before and after, and the whole list; its
  voyage glows while it is open.
- The reading has two halves. **The Myth & Classical Lore**: the story, the primary
  source (Homer, Apollonius, Plato, the Navigatio, the Ramayana, oral tradition) and
  **Classical Art & Engravings** from Wikipedia and Wikimedia Commons. **The Mariner's
  Reality**: the tide, current, volcano, mirage or landmark that set the story there,
  beside live Open-Meteo wind, barometer and cloud genus, tonight's brightest stars,
  the nearest featured light and wreck, and photographs of the place today. The full
  place card, Crossovers, and then the tide gauge (on coasts) and Sky & Sea instruments follow.
- Myths are in Global Search, Saved Treasures (as **Myth & Legend**), Surprise Me,
  Crossovers, Atlas Progress and the print dossier.

### On This Day
`lib/onThisDay.ts`, `components/OnThisDayCard.tsx`
- The **Morning Dispatch** at the bottom left of the globe (desktop) and inside Saved
  Treasures lists the wrecks, battles, captures, first lightings and voyage stops in
  the atlas that fell on today's month and day. With fewer than two, it widens to two
  days either side and says so. **Sail There** flies to the place and opens its reading.
- It folds to its header (the choice is remembered), and folds itself while a reading
  is open beside it.

### Saved Treasures
`lib/treasures.ts`, `components/SavedTreasures.tsx`
- The brass chest in the control bar opens the collection and shows the count.
- Each treasure keeps a title, a category, your notes, the date, the camera position
  and zoom, and any historic chart laid over the globe at the time. A saved ship also
  keeps a snapshot (name, type, lane or destination, position, course), shown if the
  ship is no longer on the radar when you reopen it.
- Categories and filters: Lighthouses, Shipwrecks, Pirates, Voyages, Islands,
  Landmarks, Livestreams, Vessels and Sky Spots (tapped points). Search covers titles and notes.
- **Fly there** restores the camera and chart and opens the reading.
- **Export Treasures (.json)** / **Import Treasures**: imports merge and never delete.
- **Print / Save Dossier (N)**: one proof sheet for the treasures shown (after any
  filter or search), each entry on its own printed page.
- Kept in this browser (`kl.treasures`). Entries from the old Keeper's Logbook
  (`kl.logbook`) were carried over automatically; the old key is left as a backup.

### Surprise Me & Atlas Progress
`lib/surprise.ts`, `lib/visited.ts`
- **Surprise Me** (the brass compass die in the top bar) flies
  to a random featured lighthouse, wreck or pirate site, or a loaded coastal landmark,
  that you have not opened yet, and opens its reading. Once everything has been
  explored, any place will do; it never repeats the place you are on.
- Every featured lighthouse, wreck, pirate event, voyage stop, battle, strait,
  observatory and landmark you open is logged with the date (`kl_visited_v1`). The
  reading shows a brass stamp: **Newly explored** on a first visit, **Explored · date**
  after.
- **Atlas Progress** in Saved Treasures counts lighthouses, wrecks, pirate sites,
  voyage stops, and battles, straits, islands & observatories explored out of the
  totals, plus the OpenStreetMap landmarks opened (which have no fixed total). **Reset progress** asks to
  confirm. The backup file includes progress unless you untick it; importing merges it
  and keeps the earlier date.

### Search & jump
`components/GlobalSearch.tsx`: the search button or `/`. Finds your treasures, the
featured lights, wrecks, pirate events, battles, straits, observatories, voyages and their stops, cameras, and the
OpenStreetMap lighthouses, wrecks, islands and capes loaded so far; also accepts
coordinates (`35.22, -75.52`, `35°13'N 75°31'W`, `N35.22 W75.52`; `lib/coords.ts`).

### Guided Voyages
`data/tours/voyageOfTheWeek.ts`, `components/GuidedVoyage.tsx`: narrated tours with
Previous and Next: The Outer Cape, Graveyard of the Atlantic, Pirate Republic of
Nassau, Scottish Hebrides & Northern Lights, The Gales of November, Sea Dogs & Silver,
Found in the Deep, 1609 Tempest: The Sea Venture & Rescue of Jamestown, Ancient
Wonders & Biblical Crossroads, Ancient Silk & Spice Routes, Race to the Bottom of the
World, Overland Across Continents, Pioneers of the Sky, The Middle Sea, The Spice &
Monsoon Route, South China Sea & Malacca, The Roaring Forties & Cape Horn, and High
Arctic Explorers: 18 in all (the last five in `data/tours/toursMore.ts`). One is featured
each ISO week; the picker in the card switches to any other. **Guided Voyages** is in
the top bar on desktop and at the top of Explore & Layers on phones. Six more,
from the Wartime Campaigns (Rome, the Revolution, the Civil War, the Western Front,
WW2 Europe and the Pacific), live in `data/tours/toursWartime.ts` and bring the directory
to 24 guided tours.

**Voyages & Tours Directory** (`components/VoyageDirectory.tsx`, groups in
`data/tours/directory.ts`): all 30 historic voyages and 24 guided tours (18 + the 6 wartime campaigns), grouped by region
(with Overland Expeditions and Across the Continents groups), each with its years or
era, its number of stops and a **Start** button; the counts are of what is listed, and
in development `directoryProblems()` warns of anything left out. It is the **Tours**
tab of Explore & Layers, and **Browse all tours & voyages** opens it inside the tour
card.

### Comfort and offline
- Reader settings (Aa): text size, serif or sans-serif, and the **Coastal Ambience**
  mixer (`utils/coastalAudio.ts`), all synthesised with Web Audio, no sound files:
  four faders for Ocean Surf, Distant Foghorn, Creaking Oak Hull & Rigging Wind and
  Ship's Bell, levels remembered. With the watch bells on, the bell strikes the
  half-hours of the watch in pairs (one to eight bells; the last dog watch rings one,
  two, three, then eight). **Ring Ship's Bell** strikes the bells for the time now,
  even with the soundscape off.
- On phones the control bar keeps the title and four buttons (Search, Surprise Me,
  Explore & Layers and the chest); everything else is in Explore & Layers.
- **Accessible by keyboard and touch**: every control is at least 44 × 44 px, small
  text keeps a 4.5:1 contrast in both themes, the dialogs (Explore & Layers, What's
  New, the install guide, the picture viewer and the Radar Console) hold focus while
  open and give it back when closed (`lib/useModal.ts`), and map pins stay out of the
  Tab order (Search and the Directory reach every place; the selected pin keeps one
  tab stop).
- **What's New** (`components/ReleaseUpdateCard.tsx`, `data/releaseNotes.ts`): a
  returning visitor sees the Ship's Log card once per release. Its version is the
  `version` in `package.json`, passed in at build time (`__APP_VERSION__`).
- **Install the Atlas** (`components/InstallAppGuide.tsx`, `lib/installApp.ts`): a
  banner on phones and a step-by-step guide with tabs for iPhone Safari, other iPhone
  browsers and Android, using the browser's own install prompt where there is one.
  Manifest and icons are in `public/`.
- **Offline** (`sw/sw.template.js`): the app files are precached at build time. Once
  opened online, the atlas reopens offline with your treasures; the globe falls back
  to its built-in coastlines and the place card's land and sea lookup still works.
  Wikipedia summaries and fonts are cached as used; tiles, weather and live feeds
  never are.

## Curated datasets (`src/data/`)

| File | Contents |
| --- | --- |
| `lighthouses.ts` | 113 lights (with `lighthousesNorth.ts` and `lighthousesSouth.ts`) with year, height, focal plane, light characteristic, history and, for some, keepers and rescues. Retired or ruined lights (Roter Sand, Kīlauea Point, Cape Bruny, the Pharos of Alexandria and others) carry a `status` and no characteristic; `lightState()` marks them historical, with a dimmed steady pin and a "Historical light" badge. |
| `shipwrecks.ts` | 119 wrecks (with `shipwrecksModern.ts` and `shipwrecksHistoric.ts`); `specs` (builder, tonnage, command, aboard, cargo, armament), `discovery`, `expeditionVideo`, `links` (curated museum and expedition pages); `isPirate` marks pirate wrecks, `approx` generalised positions. |
| `pirates.ts` | 116 entries: havens (with `piratesMore.ts`), battles, treasures and routes in eight chapters (`pirateChapter`), with flagships where known. |
| `maritimeLandmarks.ts` | 95 places: 27 naval battles (Salamis and Actium to the Philippine Sea) with commanders, fleets, account and weather; 25 straits, canals and capes; 31 remote and historic islands; 12 observatories and meridians. It also gathers the wonders, trade waystations and airfields below into one list for search and crossovers. Later batches in `maritimeMore.ts` and `maritimeIslands.ts`. |
| `expandedMaritimeAtlas.ts` | 48 places: 14 telegraph cable and wireless stations (Valentia, Heart's Content, the Great Eastern's grappling ground, the All Red Line at Bamfield and Fanning Island, Porthcurno, Poldhu, Signal Hill, Cape Race, Wellfleet, the French cable at Orleans, Darwin, and the MAREA and FASTER landings) with cable routes; 18 museums and preserved ships; 16 sea mysteries and ghost ships with drift lines and competing explanations. |
| `oceanCurrents.ts` | Six currents, three wind belts and two belts of calms: generalised lines in the direction of flow, typical speed and temperature, and their history. |
| `voyages.ts` | 30 expeditions. In `voyages.ts`: Beagle, Endurance, Cutty Sark, Magellan–Elcano, Mayflower, Cook's Endeavour, HMS Challenger, Drake's Golden Hind, Amundsen's Gjøa, Kon-Tiki, the Sea Venture, the James Caird, the Bounty's launch, the Jeannette, Hōkūleʻa, the Trieste, Franklin, the South Pole race, Mawson and the Polynesian star-compass corridor; in `voyagesMore.ts` Pytheas, Zheng He, Vasco da Gama, Flinders' Investigator, Nansen's Fram and the Carpathia; in `voyagesOverland.ts` Marco Polo, Lewis & Clark, Humboldt and the Trans-Siberian. All with paraphrased log précis. |
| `wonders.ts` | 53 wonders and sacred sites in six categories, with certainty, era (`built`) and the dated moment at the pin (`date`). |
| `tradeRoutes.ts` | 4 historic trade routes and their 21 waystations, with sea and caravan legs. |
| `aviationRoutes.ts` | 6 pioneering flights (1919–1937) and their 34 stops, with search zones for lost flights. |
| `physiography.ts`, `physiographyMore.ts` | 89 undersea and coastal features for the Within 75 nm list. |
| `thematicLinks.ts` | Story links between entries for the thematic crossovers. |
| `directory.ts`, `catalogRegistry.ts` | The Tours directory's groups; every Explore layer, its tab, card, icon and count. |
| `releaseNotes.ts` | The current What's New card. |
| `voyageOfTheWeek.ts`, `toursMore.ts` | The 18 Guided Voyages. |
| `maritimeMyths.ts` | 40 myths and sea legends in five traditions, each with its story, primary source, the Mariner's Reality and a Wikipedia/Commons art query; the two mythic voyages with their stops. |
| `historicCharts.ts` | 18 Time-Travel Charts (three Allmaps maps and fifteen USGS historical topographic views of U.S. harbours and the Great Lakes) and the six regional collections with their Allmaps query ports. Add a chart from anywhere with `allmapsChart('<map id>')` after georeferencing it on allmaps.org. |
| `wartimeCampaigns.ts`, `wartimeRome.ts`, `wartimeRevolution.ts`, `wartimeCivilWar.ts`, `wartimeWW1.ts`, `wartimeWW2Europe.ts`, `wartimeWW2Pacific.ts` | 6 campaigns, 36 phases and 140 key battles, each with zones of control, frontlines, movement arrows, commanders, a dispatch and an `isoDate` for the sky on the day. `wartimeGeo.ts` holds the shapes, `lib/wartime.ts` the phase logic. |
| `historicHurricanes.ts` | 10 storm tracks (Sea Venture 1609 to the Perfect Storm 1991) with category, track points and the atlas entries they touch. |
| `indigenousNations.ts`, `utils/indigenousNations.ts` | 34 Indigenous nations and ancestral territories with language and treaty notes; Native Land Digital adds live territories through `/api/native-land`. |
| `colonialNorthAmerica.ts` | Colonial powers in North America by era, for the historic-borders atlas. |
| `thenVsNow.ts` | Then-and-now pairs for six well-documented places (Port Royal, Suez, Panama, Malacca, Cape Hatteras, the Pharos). |
| `toursWartime.ts` | The six Wartime Campaign tours and their eras. |
| 3D models (`model3d` on an entry) | Twelve curated Sketchfab scans across fourteen readings (the Monitor, the Batavia jug, the Castillo de San Marcos seawall, the Giza capstone, the Mary Rose, Vasa, the Cutty Sark cat's head, Stonehenge, the Caracol, Petra, the Colosseum, Angkor Wat). Nothing loads until the reader presses launch. |
| `timeZones.topo.json` | Natural Earth `ne_10m_time_zones` (public domain), 120 zones, shared borders simplified once (0.08°) and the date line extracted. |
| `livestreams.ts` | 14 cameras. Each links to the broadcaster's own page; an `embedUrl` or `youtubeChannelId` adds an in-drawer player; `highlightsYoutubeId` offers a recorded highlights video for when the channel is off the air (E/V Nautilus); `links` adds the expedition or institution behind it. `auditLivestreams()` checks the links in development. |
| `seaRegions.ts`, `continents.ts` | Approximate named-water boxes and ocean rules; country code to continent. |
| `navStars.ts`, `shipTraps.ts` | The navigational stars; weighted points for the heatmap. |
| `starCatalog.ts` | Nine constellation stick figures with their figure stars (J2000 places, rounded), four deep-sky objects, rounded distances and wayfinding lore for the brighter stars, and generators for the ecliptic, celestial equator and the Milky Way band (galactic to equatorial, IAU 1958 frame). Distances to distant supergiants are uncertain and marked as approximate. |

**Encyclopedia depth.** Featured lights carry `lensOrder`, `originalIlluminant`,
`fogSignal`, `notableKeeper` and `triggeringWreck`, shown in an *Optical & Engineering
Profile* card with the geometric range 2.08 × (√focal plane + √5 m eye) in nautical miles;
retired lights set `extinguished`. Wrecks add `specs.propulsion`, a `vesselRigType`
(drawn as a silhouette badge) and `notableArtifacts` (the *Recovered Cargo & Museum
Artifacts* callout). Pirate entries add `approximateLocation` for broad seas and routes,
a `periodExcerpt` printed as a parchment quotation, and a `wikiQuery` (Wikipedia article
and Commons search) that the gallery uses in place of the name. Voyage stops add
`prevailingWindOrCurrent` (season-typical climatology from latitude, ocean and month),
`legDistanceNm` (measured along the drawn track from the previous stop), `navigationMethod`
and, for a few legs, a verbatim `primaryQuote` with its source. The Sky & Sea panel reads
the live glass, its three-hour tendency (Open-Meteo hourly `pressure_msl` with
`past_days=1`), humidity and the cloud decks against traditional sailors' weather rules.

The narration in the tours, voyages and entries is written from standard histories
and has not been checked line by line against sources; corrections are welcome.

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
