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
