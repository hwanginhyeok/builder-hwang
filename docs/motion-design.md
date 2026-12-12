# Home motion and 3D design

Phase 1 of the t780 redesign: the home page only. The three project pages keep
the paper theme and their five-section form; the shared header, the motion
helpers and the view router are the only pieces they also receive.

## One idea in motion

Scattered problem -> assembled system -> system that repeats. The slogan is the
scroll story, so effects carry meaning instead of decorating.

| Area | Experience | Source (kit) |
| --- | --- | --- |
| Header | Fixed glass bar that condenses after 40 px | `glassmorphism` |
| Hero | Dark stage, 3-line headline revealed line by line, small graphite block field on the right | `mask-wipe` / line reveal |
| 일하는 방식 | 300vh pinned scene on the right: scattered cloud -> perfect cube lattice -> 3x3 grid of smaller lattices, with hold/move/hold timing; step text cross-fades on the left; thin progress line | `sticky-story` + 3D scroll progress |
| Projects | Bento grid: image-left feature card, then two image-top cards, then two 준비 중 cards; pointer tilt (max 4°) and highlight, scroll reveal | `tilt-card`, `cursor-follower`, `scroll-reveal` |
| CTA | Magnetic "프로젝트 보기" button | `magnetic-button` |
| Card -> page | Card title morphs into the project page title | Astro `<ClientRouter />` view transitions |

## Files

- `src/styles/global.css` — `[data-theme="paper" | "home-dark"]` tokens, glass
  header, hero, pinned scene, bento grid, reveal and reduced-motion overrides.
- `src/layouts/BaseLayout.astro` — `theme` prop (default `paper`),
  `data-theme` on `<html>`, `<ClientRouter />`, the one lifecycle script that
  mounts/disposes the scene and re-inits helpers on `astro:page-load`.
- `src/lib/motion.ts` — `prefersReducedMotion()`, `onVisible()` equivalent
  (`initReveal`), `scrollProgress()`, `initTilt()`, `initMagnetic()`,
  `initHeader()`, `initPageMotion()`.
- `src/lib/scene/blocks.ts` — the three.js scene: 1,331 small
  `RoundedBoxGeometry` instances in two `InstancedMesh` draw calls (graphite
  base plus ~4% emissive accent), room environment IBL, cool key + orange rim
  light, depth fog, pointer parallax, three precomputed axis-aligned layouts.
- `src/components/home/HeroScene.astro` — fixed stage + CSS gradient fallback.
- `src/pages/index.astro` — dark hero, pinned step scene, bento cards.
- `src/data/types.ts`, `src/data/projects/index.ts` — `ProjectCard.cardMedia`
  points at an image already in `public/media/<slug>/`.
- `src/components/ProjectPage.astro` — project title carries the shared
  `transition:name` so the card morphs into the page.

## Guards (verified 2026-12-12)

- `prefers-reduced-motion: reduce`: no CSS animations (`document.getAnimations()`
  is empty), no rAF loop; the scene renders one static lattice frame; the pinned
  section becomes three stacked blocks; the CSS glow drift stops.
- JavaScript off: `[data-reveal]` is only hidden under `html.bh-js` (set by an
  inline head script), so with JS off the h1, all three steps and all five cards
  are visible. Reveal fires at 10% visibility, reveals in-view elements at load,
  and has a 2.5 s safety pass.
- Width below 768 px: no canvas, no three.js request, CSS-only backdrop (two or
  three blurred drifting glows plus a masked hairline grid); the pinned section
  is stacked blocks. The same backdrop shows with no WebGL.
- No WebGL: same as narrow — no canvas, no three.js request, gradient backdrop.
- WebGL context lost: the canvas is removed and the gradient backdrop remains.
- Canvas: DPR capped at 2, sized on resize only, `pointer-events: none`,
  `aria-hidden="true"`; it is `position: fixed` behind content so it causes no
  layout shift.
- No CDN, external font, analytics or network call. Paths go through `url()`.

## Bundle

- `three` is a pinned npm dependency (`0.187.0`), loaded by dynamic `import()`
  only after first paint and only on eligible screens, in its own chunk.
- three.js chunk: 543 KB minified (`dist/_astro/blocks.*.js`). Home lifecycle
  script: 7.9 KB; shared ClientRouter script: 17 KB; CSS: 17 KB.

## Checks that produced the numbers

Run against `npm run preview` with headless Chromium (swiftshader) on
2026-12-12 at 1440x900, 1024x768 and 390x844, plus a JavaScript-disabled pass
and a reduced-motion pass. Screenshots live in `records/t780-screens/`
(`home-top-*`, `home-pin-*-1440`, `home-pin-*-1024`, `home-reduced-1440`,
`home-390`).
