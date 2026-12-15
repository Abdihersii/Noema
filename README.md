# NOEMA

**A world of your own.** A browser-based ambient landscape generator. The same seed creates the same palette, terrain, stars and audio tones.

This is the first working release of the original NOEMA concept: a small local-first generative system for stillness and creative exploration. It is not a game, medical tool or productivity tracker.

![NOEMA running in Chrome](docs/preview.png)

## What it does

- Deterministic seeded worlds with layered mountain ridges, stars, moonlight and reflections.
- Smooth, time-based Canvas 2D animation with pause and reduced-motion support.
- Optional Web Audio synthesis, enabled only by a user gesture.
- Shareable seeds via the URL, with no server, account, API key, analytics or runtime dependencies.

## Run locally

Requires a modern browser, Python 3 for the development server and Node.js 20+ for tests.

```bash
npm test
npm run dev
```

Open http://127.0.0.1:8080. Sound is off by default.

## Architecture

```mermaid
flowchart LR
  A[Seed] --> B[Pure seeded generator]
  B --> C[World state]
  C --> D[Canvas 2D renderer]
  C --> E[Opt-in Web Audio synth]
  F[Motion controls] --> D
```

| File | Responsibility |
| --- | --- |
| `src/world.js` | Pure seed normalization, seeded PRNG, palette and world state, ridge sampling |
| `src/main.js` | Canvas rendering, animation lifecycle, audio lifecycle and controls |
| `tests/world.test.js` | Determinism, bounds, seed handling and phase tests |
| `index.html`, `styles.css` | Responsive, accessible interface |

## Scope

This implementation intentionally uses Canvas 2D and native Web Audio rather than the earlier proposed WebGL/Three.js stack. Pixel output can vary between browser engines and displays; the generated world state itself is deterministic. The audio is an ambient three-tone synth, not a medical or sleep treatment.

## License

MIT.
