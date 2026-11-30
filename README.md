# parth.fit()

Portfolio of **Parth Pawar**, an AI/ML engineer, builder and founder, designed as a live ML console where
every diagram is actually running.

| Section | What runs |
|---|---|
| fig. 1–2 · hero | Halftone pixel portrait (same technique as the previous portfolio) → live average-linkage dendrogram (cut at k = 3) → exploded view of the three clusters (ENGINEER / BUILDER / FOUNDER) |
| fig. 3 · training run | Loss curve streaming 2020 → now with checkpoint markers, synced to a console printing each milestone |
| fig. 4 · experiments | Seven projects, each with a live simulation of its real mechanism (FeeReflex fee formula, CyberSentinel posture index, Bag Move β-decomposition, EEG windowed clustering, LibraIQ classification, CampusFix MoSCoW + tree test, AdvanceMask capture rate) |
| fig. 5 · in production | Traction as unit visualisation, live FundNexus matching graph, Campus D2C delivery simulation, experience as a live `ps` table |
| fig. 6 · feature importance | Bars computed live: start at zero, re-rank, converge exactly on the final values |
| fig. 7 · inference | Contact as a `model.predict()` terminal (a `mailto:` link; nothing is submitted) |

Simulated inputs are labelled as such in each diagram; the numbers in metric tiles are real.

## Stack

Next.js 16 (App Router, statically prerendered) · TypeScript · CSS Modules · Canvas 2D · Vitest. No UI kit,
animation library or 3D library: one small engine (`components/live/LiveCanvas.tsx`) runs every diagram and
pauses them off-screen.

## Portrait

The hero is made exactly like the previous portfolio's portrait: `public/img/hero-portrait.png` (a duotone
halftone print) is sampled in the browser at 5 px cells with a 3×3 centre average and gradient dropout
(`lib/halftone.ts`), recoloured from its navy/orange/paper ink weights for the dark page, and pushed softly by
the cursor. `lib/cluster.ts` then clusters 140 representative cells for the dendrogram and exploded view.

## Develop

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # vitest
npm run typecheck
npm run lint
npm run build
```
