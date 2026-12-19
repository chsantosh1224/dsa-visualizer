# DSA Visualizer

Learn data-structure and algorithm patterns by watching them run, one step at a time.

Every step explains *why* it happened, ruled-out parts of the input are greyed out, the matching
line of Python is highlighted, and Predict mode stops at key moments to ask what happens next.
You can also run each pattern on your own input.

**Patterns and problems**

| Pattern | Problems |
| --- | --- |
| Hashing | Two Sum · Longest Consecutive Sequence |
| Two Pointers | Two Sum II · Container With Most Water · Remove Duplicates (slow/fast) |
| Sliding Window | Max Sum of Size k · Longest Substring Without Repeating Characters · Minimum Size Subarray Sum |
| Binary Search | Binary Search · Search Insert Position · Find Minimum in Rotated Sorted Array |
| Stack | Valid Parentheses · Daily Temperatures (monotonic stack) |
| Linked List (fast/slow) | Middle of the Linked List · Linked List Cycle (Floyd) |
| Heap | Kth Largest Element · Last Stone Weight |
| BFS | Binary Tree Level Order Traversal · Shortest Path in a Grid |
| DFS | Maximum Depth of Binary Tree · Number of Islands |
| Backtracking | Subsets · Permutations · N-Queens II |
| Dynamic Programming | Climbing Stairs · Coin Change · Longest Common Subsequence |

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
current code line, a plain-English note, variable values, and the structures to draw: arrays with
pointers and highlighted ranges, maps, lists (queues, stacks, paths), grids and binary trees. Renderers only read frames, so stepping backward is free.
The contract lives in [`src/engine/types.ts`](src/engine/types.ts).

Tracers are TypeScript functions that mirror the Python shown on screen line by line, which keeps
custom input instant without loading a Python runtime.

```
src/
  engine/      Frame types and the usePlayer playback hook
  renderers/   ArrayView, MapView, ListView, GridView, TreeView, StructureView
  components/  Player, CodePanel, NotePanel, VarsPanel, PredictPrompt, InputForm
  patterns/    <pattern>/index.ts (the Pattern) and one folder per problem:
               problem.ts, code.py.ts, tracer.ts, tracer.test.ts
               shared/ holds tree and grid helpers
  pages/       Home and Lesson
  lib/         input parsing and localStorage progress
```

### Adding a problem

1. Create `src/patterns/<pattern>/<problem>/` with `code.py.ts` (the Python shown to users),
   `tracer.ts`, `tracer.test.ts` and `problem.ts` (exports a `Problem`).
2. Make every frame's `line` point at the matching line of `code`, keep pointer names, structure ids
   and tree node ids stable across frames (they drive the animations), and stay under 500 frames.
   Put each `predict` on the frame *before* the step it asks about, and make sure that frame's note
   and visuals don't give the answer away.
3. In the test, compare the final `result` with an independent reference solution on random inputs
   and call `expectValidFrames` from `src/patterns/testUtils.ts`.
4. Add it to `problems` in `src/patterns/<pattern>/index.ts`. `src/patterns/registry.test.ts`
   checks every problem's default input automatically.

### Adding a pattern

Create `src/patterns/<pattern>/index.ts` exporting a `Pattern` with at least one problem, and add it
to the list in `src/patterns/index.ts`. A new kind of structure (a graph, a linked list) needs a new
`Structure` kind in `engine/types.ts` and a renderer in `StructureView`.

## Keyboard

`Space` play/pause · `←` / `→` previous / next step
