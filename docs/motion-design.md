# Home motion and 3D design

Phase 1 of the t780 redesign: the home page only. The three project pages
share the motion helpers and the view router, and since t780 step 4 carry
their own themes and a shared motion layer (below); the per-page signature
effects plug into the `header-visual` slot.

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

## Project pages: shared motion layer and themes (t780 step 4)

The five-section page form (문제, 시스템, 흐름, 시연 상태, 다시 쓸 수 있는 것)
is unchanged; what changed is that the flat document became a guided product
page. All of the following is shared (`ProjectPage.astro` +
`src/lib/motion.ts` + `global.css`), so every project page gets it for free.

### Three themes

`Project.theme` (`warm` | `tech-dark` | `editorial`) goes to `BaseLayout` and
lands as `data-theme` on `<html>`. All colors are tokens in `global.css`, so
every component (header, cards, badges, diagrams, buttons) follows the theme.

| Theme | Page | Palette | Accent use |
| --- | --- | --- | --- |
| `warm` | 행운의 거북이 | cream `#faf6ee`, ink `#2a2420`, terracotta `#c26a3f` | soft radial light backdrop, terracotta links, soft shadows, large radius |
| `tech-dark` | AI 작업 시스템 | `#08090c` bg, `#eceef2` text, hairlines `rgba(255,255,255,.1)`, `#7c8cff` accent | faint grid + glow backdrop, glass terminal frame for code artifacts |
| `editorial` | SNS 스튜디오 | off-white `#fcfbff`, ink `#16131f`, gradient `#e0457b -> #6b4bff` | animated gradient mesh + grain backdrop; gradient on kicker, links, step numbers |

Contrast: small accent text uses `--accent-ink` (deep variant); badges
(`--done/--partial/--notdone/--unknown`) are >= 4.5:1 on every theme
(computed 2026-12-13, e.g. warm partial `#8a5e1a` 5.27:1, tech-dark accent
6.24:1, editorial deep magenta `#c22d64` 5.29:1). Diagrams use `dg-*`
classes mapped to `--dg-*` tokens, so the same hand-authored SVG works on
light and dark themes.

### Shared effects

| Area | Experience | Source (kit) |
| --- | --- | --- |
| Header | Product-page header: name at `clamp(44px, 7vw, 92px)`, `header-visual` slot panel with themed backdrop | `gradient-mesh`, `grain` (editorial), CSS grid + glow (tech-dark), radial light (warm) |
| Section rail | Fixed rail of the five sections, current one highlighted; phone: 2 px bar under the header | scroll listener, one rAF-throttled update |
| Section reveal | Head and body reveal with translate 24 px + fade, 90 ms stagger | `scroll-reveal` (existing `initReveal`) |
| Flow | Two-column rows: sticky text left, artifact card right (soft shadow, caption bar); connector line fills with reading position; artifact enters with depth (scale .96 -> 1, translateY 32 -> 0) | `scroll-timeline` (`animation-timeline: view()`) with IntersectionObserver fallback |
| Demo state | Four count-up tiles computed from `project.demo` (오늘 됨 / 일부 됨 / 아직 안 됨 / 확인 못 함), rows reveal one by one | `count-up` |
| Reusable | Cards with hover lift in the theme accent | CSS transition |

### Files

- `src/styles/global.css` — `[data-theme="warm" | "tech-dark" | "editorial"]`
  token blocks, header visual backdrops, rail, flow layout, demo tiles,
  artifact depth, `dg-*` diagram classes.
- `src/components/ProjectPage.astro` — header grid + `header-visual` slot,
  rail markup, section ids (`#problem #system #flow #demo #reuse`),
  two-column flow rows, demo tiles.
- `src/lib/motion.ts` — `initScrollFx()` (rail highlight, phone bar, flow
  line fill; one passive scroll handler, rAF-throttled), `initCountUp()`,
  `initArtifactDepth()` (fallback only; no-op where scroll timelines exist).
- `src/data/types.ts` — `PageTheme`, `Project.theme`, `Artifact.imageWidth`
  /`imageHeight`.

### Guards (project pages, verified 2026-12-13 — see records/t780-screens/pages)

- `prefers-reduced-motion: reduce`: no running animations
  (`document.getAnimations()` running count 0), everything visible at once,
  count-up shows final numbers, backdrop drift and mesh stop.
- JavaScript off: everything visible and readable (reveal/depth hiding is
  gated on `html.bh-js`); the rail is static; count-up tiles show final
  numbers from the build.
- No three.js and no canvas on project pages: the home `blocks.*.js` chunk is
  never requested there (the scene mounts only for `[data-bh-stage]`).
- No CDN, external font, analytics or network call; all paths through
  `url()`.
- No horizontal overflow at 1440 / 1024 / 390; images carry explicit
  `width`/`height`, so nothing jumps.
- Text of the three pages identical to the pre-redesign build: the shared
  layer adds structure and labels (rail, tiles) but drops nothing.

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

## SNS 스튜디오 signature effects (t780 step 5)

Appended for the `sns-studio` page only (theme `editorial`, prefix `sns-`).
Files: `src/components/sns-studio/SnsStudioHeaderCards.astro` and
`SnsStudioConveyor.astro` (new), `src/components/SnsStudioDiagram.astro`, and
the `header-visual` slot in `src/pages/projects/sns-studio.astro`. Adapts kit
`parallax`, `tilt-card`, `marquee`, `motion-path`, `svg-draw` and
`gradient-mesh`; ids and classes carry the `sns-` prefix.

### Header visual

Two real artifacts already on the page (`video-thumbnail.png`,
`article-published-top.png`) form a small fanned stack over the editorial
gradient mesh + grain: slight rotation, soft shadow, a slow float (CSS
keyframes), and pointer parallax between the two layers (a CSS transition, so
no extra rAF loop). Only those two files exist in `public/media/sns-studio/`,
so the stack is two cards; no media is invented.

### Pipeline conveyor (시스템 section)

Sits inside the diagram frame, under the SVG and above the section caption. Its
seven labels are copied verbatim from the diagram (수집, 정리·판단, 카드·영상,
대기열, 승인 (사람), 게시, 기록·측정) and are never renamed. Three icon-only
chips (a card, a play, an image — no text) travel the rail in a loop, hold at
승인 (사람) for 1.5 s while a check tick appears, then continue to 게시; the
nearest stage is highlighted. Anchors are measured from the DOM, so one code
path lays out the desktop row and the phone column. It illustrates order only:
no counts and no fake titles. One rAF loop, paused off-screen and when the tab
is hidden, disposed on `astro:before-swap`, re-initialised on `astro:page-load`.

### Diagram

Flow lines draw in when the SVG enters the view (`stroke-dasharray` /
`stroke-dashoffset`, kit `svg-draw`; every line carries `pathLength="100"` so
one stagger works for all lengths). The 승인 (사람) box keeps a soft accent ring
that pulses slowly, so the human gate stands out on both SVG layouts.

### Guards

- Reduced motion: float, header-border gradient shift and gate pulse stop; the
  conveyor parks its chips with the tick on and starts no loop; diagram lines
  are shown fully drawn. Running animations: 0.
- JavaScript off: chips take their CSS fallback positions, the tick and gate
  ring stay visible, and lines are only pre-hidden under `html.bh-js`, so
  everything stays readable.
- Phone (390): the track becomes a vertical column inside the diagram box; no
  page overflow (`scrollWidth == innerWidth`).
- One rAF loop only (the conveyor); no canvas, no three.js, no CDN and no
  network call on the page.

Checks (2026-12-13, Playwright 1.63.0 headless Chromium against
`npm run preview`): build and `astro check` clean; no console error; no
`blocks` chunk request; five `h2` in order; no broken image; reduced-motion
running animations 0; screenshots under
`records/t780-screens/signature-sns-studio/`.
