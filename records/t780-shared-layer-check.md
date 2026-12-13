# t780 step 4: shared motion layer + per-page themes — check record

Date: 2026-12-13 (times KST). Worker: t780-shared-layer. Branch: `hih/t780-shared-layer`.

## Build and types

- `npm run build` => exit 0: "4 page(s) built" (13:31 and 13:43, after the hover fix).
- `npx astro check` => 0 errors, 0 warnings, 0 hints (21 files).
- three.js chunk present only for the home: `dist/_astro/blocks.D1wgV0jU.js`
  = 543,106 bytes; `grep -l "blocks\." dist/projects/*/index.html` => empty
  (no project page references or requests it).

## Accept matrix (Playwright 1.63.0, headless Chromium, against `npm run preview`)

Script: `.hih/tmp-checks/pages_check.py` (throwaway, deleted after the run;
result JSON in the same dir). Server: `hih dev start t780-pages -- npm run
preview`, stopped after the checks.

Per page (luck-turtle / ai-work-system / sns-studio) at 1440x900, 1024x768,
390x844, after a stepped scroll-through:

- console errors: none on all 9 combinations.
- `scrollWidth <= innerWidth`: true on all 9 (no horizontal overflow).
- broken images: none (all `complete` with `naturalWidth > 0` after scroll).
- requests to the `blocks` chunk: none on all 9.
- `h2` order: `문제, 시스템, 흐름, 시연 상태, 다시 쓸 수 있는 것` on all 9.
- Rail: at page top no section highlighted (header in view); after
  `#demo.scrollIntoView()` the current link is `#demo` on all 9.

Reduced motion (emulated, 1440x900): `document.getAnimations()` running count
= 0, hidden `[data-reveal]` elements = 0, count-up tiles show final numbers
(luck-turtle 6/1/1/3, ai-work-system 6/0/0/1, sns-studio 7/0/0/0) on all
three pages.

JavaScript disabled (1440x900): all five sections have content, h2 order
intact, artifacts render, tiles show build-time final numbers.

## Text diff vs main

`git archive main` built in a temp dir (`.hih/tmp-main`, deleted after); text
lines inside `<main>` compared (`node .hih/tmp-checks/text_diff.cjs`):

- luck-turtle: old=149 new=162 missing=0
- ai-work-system: old=158 new=171 missing=0
- sns-studio: old=179 new=192 missing=0

(+13 lines per page: five rail labels, four demo tile labels, four tile
numbers.)

## Home unchanged

Screenshots `records/t780-screens/pages/home-check-top-1440.png` and
`home-check-pin-0.5-1440.png` compared with `records/t780-screens/home-top-1440.png`
and `home-pin-0.5-1440.png`: same layout, colors, step text (02 시스템을
만든다), progress bar and lattice state; canvas ready (`is-ready` true). Only
the live cube field differs at animation instant.

## dist hygiene

- External URLs in dist HTML: only `http://www.w3.org/2000/svg` (namespace)
  and the named public link `https://luck-turtle.vercel.app`.
- Forbidden-string grep (ts.net, tailnet, macmini, dlsgur, hwang-inhyeok,
  192.168., 127.0.0.1, localhost:port, api_key, Bearer): empty.

## Contrast (computed 2026-12-13)

All badge/small-accent pairs >= 4.5:1: warm done 5.74 / partial #8a5e1a 5.27 /
notdone 6.07 / unknown 5.03 / accent-ink #9c4d26 5.56; tech-dark done 9.95 /
partial 9.78 / notdone 7.60 / unknown 6.44 / accent 6.24; editorial done 6.18 /
partial 4.71 / notdone 6.55 / unknown 5.43 / deep magenta #c22d64 5.29 / deep
violet #5a3fe0 6.33. Buttons: warm #9c4d26+white 5.99, tech-dark #7c8cff+#0a0b12
6.59, editorial #6b4bff+white 5.15.

## Screenshots

`records/t780-screens/pages/`: `<slug>-1440.png`, `<slug>-390.png`
(full-page after scroll-through), `<slug>-reduced-1440.png`,
`<slug>-nojs-1440.png`, plus the two home comparison shots. All reviewed
by the worker: diagram readable on each theme, badges/tiles readable, header
backdrops render, nothing overlaps.

## Fix during checks

- Reuse-card hover lift was pinned by the reveal rule
  (`.bh-js .proj [data-reveal].is-visible` transform specificity); fixed with
  `.bh-js .proj .reuse.is-visible` transition override + `.is-visible:hover`
  transform. Verified: hover transform `matrix(1,0,0,1,0,-3)`.
