# parth.fit()

Portfolio of **Parth Pawar**, an AI/ML engineer, builder and founder, designed as a live ML console where
every diagram is actually running.

**Live: https://portfolio-chi-inky-84.vercel.app**

![parth.fit() hero: halftone portrait and name on the dark console](docs/hero.png)

| Section | What runs |
|---|---|
| fig. 1–2 · hero | Halftone pixel portrait (same technique as the previous portfolio) → live average-linkage dendrogram (cut at k = 3) → exploded view of the three clusters (ENGINEER / BUILDER / FOUNDER) |
| fig. 3 · training run | Loss curve streaming 2020 → now with checkpoint markers, synced to a console printing each milestone |
| fig. 4 · experiments | Twelve projects, newest first, each with a live diagram of its real mechanism: Crypto Red List calibration on unseen years, VoiceLens voice-note → glasses → reply flow, WardPulse early warning vs a naive threshold monitor, QuantumVault WOTS verification and op cost, featherweight-locks column-lock pipeline, Bag Move β-decomposition, FeeReflex fee formula, CyberSentinel posture index, EEG windowed clustering, LibraIQ classification, CampusFix MoSCoW + tree test, AdvanceMask capture rate |
| fig. 5 · in production | Traction as unit visualisation, live FundNexus matching graph, Campus D2C delivery simulation, experience as a live `ps` table |
| fig. 6 · feature importance | Bars computed live: start at zero, re-rank, converge exactly on the final values |
| fig. 7 · inference | Contact as a `model.predict()` terminal (a `mailto:` link; nothing is submitted) |

Simulated inputs are labelled as such in each diagram; the numbers in metric tiles are real and come from
each project's own repo.

## Projects

| Project | What it is | Demo | Source |
|---|---|---|---|
| The Crypto Red List | IUCN-style extinction risk for the top 500 coins; AUC 0.748 on unseen years | [live](https://crypto-red-list.vercel.app) | [repo](https://github.com/parthpawar1117/crypto-red-list) |
| VoiceLens | Telegram voice notes as text on Even G2 glasses, spoken replies in the sender's format | [site](https://landing-six-rho-51.vercel.app) | [repo](https://github.com/parthpawar1117/voicelens) |
| WardPulse | Offline-first ward console for low-cost patient monitors; warns 18.5 min before a threshold alarm in its validation lab | [live](https://wardpulse-cyan.vercel.app) | [repo](https://github.com/parthpawar1117/wardpulse/tree/post-hackathon/complete) |
| QuantumVault | Post-quantum Bitcoin Cash vault: Winternitz signatures verified on-chain | [live](https://parthpawar1117.github.io/quantumvault/) | [repo](https://github.com/parthpawar1117/quantumvault) |
| Featherweight Locks | 16 small local-model stages that clean a messy CSV; +32.6 pts over stock on 5 held-out seeds | — | [repo](https://github.com/parthpawar1117/otari-fight-night-featherweight) |
| Why Did My Bag Move? | Explains a crypto portfolio's 24h move with every number cited to an API call | [live](https://why-did-my-bag-move.vercel.app) | [repo](https://github.com/parthpawar1117/why-did-my-bag-move) |
| FeeReflex | Uniswap v4 hook that raises the fee while the pool's price is stale | [contract](https://sepolia.uniscan.xyz/address/0x5323057F37Af59216D7de5CA7c3e965c57f8A080) | [repo](https://github.com/parthpawar1117/feereflex) |
| CyberSentinel | Passive website security auditor with a weighted posture index | [test bench](https://cybersentinel-orcin-nine.vercel.app) | [repo](https://github.com/parthpawar1117/AuditorforWebsiteSecurity) |
| EEG clustering | From-scratch agglomerative clustering on BEED, 100% agreement with scikit-learn | [notebook](https://eeg-agglomerative-clustering.vercel.app) | [repo](https://github.com/parthpawar1117/eeg-agglomerative-clustering) |
| LibraIQ | Library book demand classifier with a Streamlit dashboard | — | [repo](https://github.com/parthpawar1117/library-book-demand-prediction) |
| CampusFix | Hostel complaint system UX research and IA | [live](https://parthpawar1117.github.io/CampusFix/) | [repo](https://github.com/parthpawar1117/CampusFix) |
| AdvanceMask | Active-airflow protective mask; represented India at Jigyasa 2022 | — | — |

## Stack

Next.js 16 (App Router, statically prerendered) · TypeScript · CSS Modules · Canvas 2D · Vitest. No UI kit,
animation library or 3D library: one small engine (`components/live/LiveCanvas.tsx`) runs every diagram and
pauses them off-screen.

## Portrait

The hero is made exactly like the previous portfolio's portrait: `public/img/hero-portrait.png` (a duotone
halftone print) is sampled in the browser at 5 px cells with a 3×3 centre average and gradient dropout
(`lib/halftone.ts`), recoloured from its navy/orange/paper ink weights for the dark page, and pushed softly by
the cursor. `lib/cluster.ts` then clusters 140 representative cells for the dendrogram and exploded view.

## Deploy

Hosted on the Vercel project `portfolio`, so the URL above stays the same. `vercel.json` pins the Next.js
build because that project was created with a Vite preset.

## Old links

This site replaced an earlier portfolio on the same Vercel project, and links to it are still out there
(LinkedIn, resume, internship forms). None of them break:

- `/work/<slug>` → `/#<slug>` (308), landing on that project's run; `/work` → `/#experiments`.
- `/work/totp-authenticator`, a project not on this site, → `/#experiments`.
- The old section anchors `#about`, `#work`, `#stack` and `#contact` still exist on the page.
- `parth-fit.vercel.app` 308-redirects every path here.
- `/llms.txt` describes the site for AI crawlers; `/ParthPawar-Resume.pdf` keeps its old path.

`tests/legacy-links.test.ts` checks the redirects and anchors.

## Develop

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # vitest
npm run typecheck
npm run lint
npm run build
```
