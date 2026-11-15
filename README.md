# Parth Pawar — Portfolio

A scroll-driven portfolio in a locked three-colour risograph print system. The
hero is a pixelated portrait whose grains repel from the cursor and, on scroll,
burst apart into photo-coloured particles that settle into the page's
background dot-field. Every project has its own case-study layout.

**Stack:** Next.js 16 (App Router) · React 19 · Tailwind v4 · Motion ·
Canvas 2D (portrait + burst) · `three` + `postprocessing` (background field) ·
`cobe` (dotted globe) · Geist + Bricolage Grotesque.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run start    # serve the production build
```

## Deploy

Deployed on Vercel (framework: Next.js). To pin a custom domain for
OG/canonical URLs, set `NEXT_PUBLIC_SITE_URL`.

## Editing content

Everything textual lives in **`lib/content.ts`**: site info and socials,
about + experience, the three-step approach, projects with full case studies
(pages generate at `/work/<slug>`), "also built", and the layered skill stack.

Each project's case-study page layout is keyed by slug in
`components/case/layouts.tsx`; the animated topic marks live in
`components/sections/ProjectMotif.tsx` and `lib/motifAssets.ts`.

## Hero portrait

`public/hero-portrait.png` is a risograph-style render (cream paper, navy and
flame halftone) of the original photo in `assets/images/`. The cream
background is keyed out automatically, so only the subject becomes grains.

## Palette

| token | hex       | role                         |
| ----- | --------- | ---------------------------- |
| paper | `#F7E7C8` | warm cream base / background |
| flame | `#E8451C` | orange-red accent            |
| ink   | `#16305E` | deep navy — text & solid UI  |

Design system adapted from [Folio-Dunes-Oasis](https://folio-dunes-oasis.vercel.app/).
