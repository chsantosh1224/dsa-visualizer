# DSA Visualizer

Learn data-structure and algorithm patterns by watching them run, one step at a time.

Every step explains *why* it happened, ruled-out parts of the input are greyed out, the matching
line of Python is highlighted, and Predict mode stops at key moments to ask what happens next.
You can also run each pattern on your own input.

**v1 patterns:** Two Pointers (Two Sum II), Sliding Window (Longest Substring Without Repeating
Characters), Binary Search.

## Setup

Requires Node.js 20 or newer.

```bash
npm install
npm run dev          # http://localhost:5173
```

## Scripts

| Command             | What it does                                        |
| ------------------- | --------------------------------------------------- |
| `npm run dev`       | Start the dev server                                |
| `npm run test`      | Unit tests (Vitest): tracers, input parsing, progress |
| `npm run test:e2e`  | Playwright smoke test (builds and serves the app)   |
| `npm run build`     | Type-check and build to `dist/`                     |
| `npm run preview`   | Serve the built app locally                         |

Before the first `npm run test:e2e`, install the browser once: `npx playwright install chromium`.

## Deploying

The app is fully static; progress is stored in `localStorage`. On Vercel, import the repo and keep the
detected Vite settings (build `npm run build`, output `dist`). `vercel.json` rewrites every path to
`index.html` so deep links like `/pattern/binary-search` work.

## How it works

A **tracer** takes an input and returns a list of **frames**. Each frame is a full snapshot: the
current code line, a plain-English note, variable values, and the structures to draw (arrays with
pointers and highlighted ranges, or maps). Renderers only read frames, so stepping backward is free.
The contract lives in [`src/engine/types.ts`](src/engine/types.ts).

Tracers are TypeScript functions that mirror the Python shown on screen line by line, which keeps
custom input instant without loading a Python runtime.

```
src/
  engine/      Frame types and the usePlayer playback hook
  renderers/   ArrayView, MapView, StructureView
  components/  Player, CodePanel, NotePanel, VarsPanel, PredictPrompt, InputForm
  patterns/    one folder per pattern: meta.ts, code.py.ts, tracer.ts, tracer.test.ts
  pages/       Home and Lesson
  lib/         input parsing and localStorage progress
```

### Adding a pattern

1. Create `src/patterns/<id>/` with `code.py.ts` (the Python shown to users), `tracer.ts`,
   `tracer.test.ts` and `meta.ts` (exports a `Pattern`).
2. Make every frame's `line` point at the matching line of `code`, keep pointer names and
   structure ids stable across frames (they drive the animations), and stay under 500 frames.
3. In the test, compare the final `result` with a brute-force solution on random inputs and call
   `expectValidFrames` from `src/patterns/testUtils.ts`.
4. Add it to the list in `src/patterns/index.ts`.

New kinds of structure (trees, graphs) need a new `Structure` kind in `types.ts` and a renderer in
`StructureView`.

## Keyboard

`Space` play/pause · `←` / `→` previous / next step
