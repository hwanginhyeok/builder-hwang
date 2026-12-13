# t780 step 5 signature check — ai-work-system (worker t780-sig-ai-work-system)

Date: 2026-12-13. Built site served with `npm run preview` (port 4325, via
`hih dev start aws-preview`), checked with headless Chromium through
Playwright 1.63.0 (`uv run --no-project --with playwright==1.63.0`).

## Build

- `npm run build` => exit 0: "4 page(s) built in 205ms", Complete!
- `npx astro check` => 0 errors, 0 warnings, 0 hints (26 files).

## Playwright accept checks (1440x900 and 390x844)

16/16 passed on the final build:

```
PASS header pulse states captured
PASS h1 settled text intact — 'AI 작업 시스템'
PASS hover highlight counts — 4 highlighted lines (op-pm out, pm-op in)
PASS no horizontal overflow 1440 — delta 0px
PASS no broken images 1440
PASS five h2 in order — 문제 / 시스템 / 흐름 / 시연 상태 / 다시 쓸 수 있는 것
PASS no console errors 1440
PASS no blocks chunk requested
PASS no horizontal overflow 390 — delta 0px
PASS no broken images 390
PASS no console errors 390
PASS reduced motion: 0 running animations — 0 running
PASS reduced: edges fully drawn — dashoffset 0px
PASS reduced: pulses hidden — display none
PASS no-JS: h1 readable — 'AI 작업 시스템'
PASS other pages captured
```

- Reduced-motion detail: SMIL clocks are paused by `graphFx.ts`; pulse and
  glow rects are `display: none`; edges show `stroke-dashoffset: 0px` (fully
  drawn); the caret is steady (`animation: none`); the scramble is skipped.
- Scramble detail (sampled while running, page clock stubbed for capture):
  0 ms `AI 작업 시스템` → 90 ms `AI 뎝쫆 졢멉텁` (aria-label =
  `AI 작업 시스템`) → 270 ms `AI 작재 덣밣될` → 540 ms `AI 작업 시스곑`
  → 630 ms settled `AI 작업 시스템`, aria-label removed. Hangul-only
  scrambling, width stable, Latin `AI` fixed.
- Caret detail: blink animation lives on `.artifact-code pre::after`
  (`aws-caret-blink`, 7.1 x 13.6 px accent block); paused at 100 ms the block
  shows, at 700 ms opacity is 0. Screenshot pair `caret-on/off-1440.png`.
- Diagram comparison: the generated desktop and mobile SVGs match the
  pre-signature build pixel-for-pixel in structure (same boxes, labels,
  arrows, numbers; baseline shots taken before the refactor at
  `tmp-t780-check/out-baseline`, reviewed side by side; differences found and
  fixed during review: missing `fill: none` on elbow paths, dasharray leak on
  header edges, pulse opacity ramping before its window).

## Forbidden-string grep over dist/

`rg -il "tailec5aa6|hwang-inhyeok|황인혁|10\.0\.|192\.168\.|100\....|secret|token|password|api[_-]?key" dist/`
matched only `dist/projects/ai-work-system/index.html`, and both matches
(`Secrets`, `tokens`) are the pre-existing t768 instruction excerpt that is
itself page copy ("Must not appear on any page or in the repo..."). No real
secret material, hostnames or account names in the build.

## Screenshots

`records/t780-screens/signature-ai-work-system/` (30 files): header pulse
start/mid/end at 1440 and 390, diagram draw-in start/mid/end, diagram pulse
start/mid/end at 1440 and 390, hover highlight, scramble start/mid/end,
caret on/off, reduced-motion header/diagram/full page, no-JS full page, full
pages at both widths, and the home, luck-turtle and sns-studio pages
unchanged (one shot each).
