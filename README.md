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
- Base charts: ESRI World Imagery, CartoDB Dark Matter, CartoDB Voyager
- Optional OpenSeaMap seamark overlay (from zoom 5)
- Live solar terminator with civil, nautical and astronomical twilight bands
- Night Watch (default) and Vellum Chart themes
- Desktop reading drawer (440 px) and a three-stop mobile bottom sheet

## Curated datasets (`src/data/`)

| File | Contents |
| --- | --- |
| `lighthouses.ts` | 25 lights with built year, height, focal plane, chart light characteristic, story and wreck lore. Pins flash at each light's real rhythm (`src/lib/lightCharacter.ts`). |
| `voyages.ts` | Beagle, Endurance, Cutty Sark (1872 tea race), Magellan–Elcano and Mayflower, with numbered stops and paraphrased log précis. |
| `shipwrecks.ts` | 25 wrecks; `isPirate: true` marks pirate wrecks, `approx: true` marks generalised positions. |
| `pirates.ts` | 18 havens, battles, treasure sites and two sea routes, shown by the Pirate Era filter. |
| `historicCharts.ts` | Time-Travel Charts: three Allmaps maps (title and extent read live from Allmaps) and two USGS historical topographic views. |
