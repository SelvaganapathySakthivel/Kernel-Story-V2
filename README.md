# KERNEL — Layered Scroll-Driven Seed Science Experience

A React 18 + Vite brand experience for **KERNEL**, structured as a pinned stack of 7 scroll-driven canvas scenes (`S0`–`S7`) controlled by a single scrubbed GSAP master timeline, followed by scroll sections powered by ScrollTrigger and Lenis.

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Extract per-scene JPEG frame sequences (desktop `1600px` in `public/frames/s1..s7` and mobile `800px` in `public/frames-sm/s1..s7`) using `ffmpeg`:

```bash
bash scripts/extract-frames.sh
```

> Note: Until frames are extracted into `public/frames/s1..s7`, `useScenePreloader` automatically falls back to drawing each scene's poster image from `public/images/`.

3. Start the dev server:

```bash
npm run dev
```

4. Build for production:

```bash
npm run build
npm run preview
```

## Architecture Overview

- `src/data/scenes.js` — Segment timeline ranges, frame counts, posters, and enter modes (`fade`, `crossfade`, `diagonal`) for `s1`–`s7`.
- `src/hooks/useScenePreloader.js` — Loads `s1` immediately (blocking `<Loader />` until ready), preloads all posters, and streams `s2`–`s7` in the background.
- `src/components/SceneStack.jsx` — Pins the stage (`900vh` desktop / `600vh` mobile) with one master GSAP timeline (`scrub: 1`) and named scene labels.
- `src/components/Scene.jsx` & `SceneCanvas.jsx` — Imperative `rAF` canvas rendering (`object-fit: cover` + `devicePixelRatio`), S1 scroll-driven character scramble, line-mask reveals, S3 parallax constellation canvas, and diagonal `clip-path` wipes.
- `src/components/Hud.jsx` — Persistent rolling counter (`01/07`–`07/07`), rotating right-edge badge, and scroll hint.
