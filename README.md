# Noema

A browser-based series of seeded landscape prints. The composition is drawn with Canvas 2D; optional three-tone sound is synthesized with Web Audio.

[Open Noema](https://abdihersii.github.io/Noema/)

![Noema landscape study](docs/preview.png)

## Implementation

- Five terrain layers, four ink palettes, seed-specific contour lines and paper grain.
- The print is cached and only regenerated when the seed or canvas dimensions change. Reflections can move over the fixed image.
- Sound starts only after a user gesture. Motion respects reduced-motion preferences.
- Seeds are stored in the URL. No accounts, external APIs, analytics or runtime dependencies.

## Run locally

Node.js 20+ and Python 3:

```sh
npm test
npm run dev
```

Open http://127.0.0.1:8080.

`src/world.js` defines the seeded world and engraving marks. `src/main.js` renders the print and controls audio and motion. The seven unit tests cover deterministic world state, engraving marks, coordinates and seed normalization. Pixel output can differ between browsers.

MIT license.
