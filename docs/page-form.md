# Page form: how to add the next project

Every project page uses one form and one set of components. The text and the
flow steps live in a single content file per project, so adding a page is mostly
writing that file and copying real artifacts into the repo.

## Section order (fixed)

1. **문제 (Problem)**: one sentence, in plain Korean. What had to be true that
   was not true before.
2. **시스템 (System)**: one structure diagram (`<slot name="diagram">`) and a
   short caption telling how the parts are split and how they connect.
3. **흐름 (Flow)**: input -> intermediate artifacts -> output. Each step shows a
   real artifact (an image or an excerpt of a real file) and a one-line plain
   explanation. The source is a neutral Korean label such as
   `내부 작업 기록(발췌)`, `실제 운영 로그(발췌)`, `발행 기록(발췌)` or
   `수업용 예시 화면`; never an internal repo name, file path, task id or pasted
   plan-card text (`## Goal`, `Accept gates`, `Must not appear`,
   `plan_approved_note`, `운영자 요청 원문`). Keep real artifact images and
   honest demo states, and keep failure details plain without tool names.
4. **시연 상태 (Demo state)**: one row per item. The state is one of
   `오늘 됨 / 일부 됨 / 아직 안 됨 / 확인 못 함`, with the date checked and how
   it was checked. Write `오늘 됨` only for something observed that day.
5. **다시 쓸 수 있는 것 (Reusable)**: the parts another system can reuse.

Do not reorder these sections. The reusable layout already renders them in this
order from the content file.

## Files

```
src/data/types.ts                 shared types (Project, FlowStep, DemoItem, PageTheme, ...)
src/data/projects/<slug>.ts       one content file per project
src/data/projects/index.ts        home cards + project registry
src/components/ProjectPage.astro  the reusable layout (all five sections + shared motion layer)
src/components/<X>Diagram.astro   optional hand-authored inline SVG per project (theme-token colors)
src/pages/projects/<slug>.astro   thin route: data + layout + diagram
src/lib/motion.ts                 shared motion helpers (reveal, rail, count-up, artifact depth)
src/styles/global.css             theme tokens ([data-theme]) + all component styles
public/media/<slug>/...           copied artifacts (images)
```

## Theme

Each project picks one page tone via `theme` in its data file; the route passes
it to `BaseLayout`, which sets `data-theme` on `<html>`:

- `warm` — warm cream `#faf6ee`, ink `#2a2420`, terracotta accent `#c26a3f`,
  soft shadows, large radius. Tactile product-page feel (luck-turtle).
- `tech-dark` — `#08090c` background, `#eceef2` text, hairlines
  `rgba(255,255,255,.1)`, electric blue-violet accent `#7c8cff`. Code
  artifacts render in a glass terminal frame with a three-dots bar
  (ai-work-system).
- `editorial` — off-white `#fcfbff`, ink `#16131f`, magenta-to-violet gradient
  accent (`#e0457b` -> `#6b4bff`) on the kicker, links, step numbers and the
  header backdrop (sns-studio).

Every component reads colors from tokens (`--paper`, `--surface`, `--accent`,
`--accent-ink`, `--done`, ...), so adding a theme means adding one
`[data-theme="..."]` token block in `global.css`. Small accent text uses
`--accent-ink` (the >= 4.5:1-readable variant); the bright accent stays for
decorative uses. Diagram SVGs must use the `dg-*` classes
(`.dg-box`, `.dg-title`, `.dg-flow`, ...) that map to `--dg-*` tokens — no
fixed light colors, so the same SVG works on every theme.

## Header and the `header-visual` slot

The page header is a product-page header: kicker, name at
`clamp(44px, 7vw, 92px)`, summary, the demo summary link and buttons, plus a
`<slot name="header-visual" />` beside (desktop) or below (phone) the text.
The slot hosts the per-page signature effect (next step); it sits in
`.bh-header-visual`, a framed panel whose themed backdrop (warm soft radial
light, tech-dark grid + glow, editorial animated gradient mesh + grain) is
already visible when the slot is empty. The h1 keeps
`transition:name={`bh-title-${slug}`}` so the home card title morphs into it.

## Motion a new page gets for free

`ProjectPage` and `src/lib/motion.ts` provide the shared layer; a new project
page inherits all of it by following the form:

- Section reveal: every section head and body reveals on scroll
  (`data-reveal`, translate 24 px + fade, 90 ms stagger for children).
- Section progress rail: fixed links to the five sections (desktop: left edge
  with labels; mid widths: dots; phone: a 2 px bar under the header). The
  current section is highlighted while scrolling (`aria-label="페이지 구간"`).
- Flow steps: two-column rows on desktop (text sticky left, artifact right in
  a framed card with a caption bar and a connector line that fills as the
  reader scrolls); the artifact enters with a depth move tied to scroll
  (`animation-timeline: view()` where supported, IntersectionObserver
  fallback).
- Demo state: four count-up tiles (오늘 됨 / 일부 됨 / 아직 안 됨 / 확인 못 함)
  computed from `project.demo` — no new numbers — and rows revealing one by
  one.
- Reusable grid: cards with hover lift in the theme accent.

Safety rules already wired: content is hidden only under `html.bh-js`, so
everything is visible with JavaScript off; `prefers-reduced-motion: reduce`
shows everything at once with no running animations; images carry explicit
`width`/`height` (set `imageWidth`/`imageHeight` in the data file) so nothing
jumps; no canvas, no three.js and no network calls on project pages.

## Add a project

1. **Write the content file** `src/data/projects/<slug>.ts` exporting a
   `Project`. Set `theme` (`warm`, `tech-dark` or `editorial`), and fill
   `problem`, `systemCaption`, `flow[]`, `demo[]`, `reusable[]`, and
   `links[]`. For each `flow[].artifact`, set exactly one of `image` (a path
   under `public/media/`, with `imageWidth`/`imageHeight` in pixels so the
   layout reserves space) or `code` (a short excerpt), plus `caption` and
   `source` (the original path in the source project).
2. **Copy real artifacts** into `public/media/<slug>/`. Open every image and
   check it for personal data before copying. Skip anything unsure and note it.
   No invented output: each image or excerpt must come from a real run, file or
   page.
3. **Write the demo state** by running the check that day, read-only. Record the
   commands and their real output in `records/`. Only mark `오늘 됨` for what you
   saw that day.
4. **Add the route** `src/pages/projects/<slug>.astro`:

   ```astro
   ---
   import BaseLayout from '../../layouts/BaseLayout.astro';
   import ProjectPage from '../../components/ProjectPage.astro';
   import MyDiagram from '../../components/MyDiagram.astro';
   import { myProject } from '../../data/projects/my-project';
   ---
   <BaseLayout theme={myProject.theme} title="..." description="...">
     <ProjectPage project={myProject}>
       <MyDiagram slot="diagram" />
     </ProjectPage>
   </BaseLayout>
   ```

5. **Draw the diagram** as a hand-authored inline SVG (or a build-time rendered
   diagram). No client-side diagram library and no CDN. Keep it simple enough for
   a non-developer to read: plain boxes, arrows and Korean labels. Color it
   only through the `dg-*` classes (`.dg-box`, `.dg-box-soft`, `.dg-title`,
   `.dg-sub`, `.dg-note`, `.dg-flow`, `.dg-dash`, `.dg-arrow-head`,
   `.dg-num`, `.dg-num-text`), which read the `--dg-*` theme tokens — never
   fixed light colors, or the diagram breaks on dark themes.
6. **Add the home card** in `src/data/projects/index.ts` with a `slug` (so it
   links to the page). A non-project link card (such as the live lesson card
   linking to `/class/`) uses `href` and a one-line `tagline`; name-only `준비 중`
   cards with no `slug` stay supported but none is shown now (the old `잘자요`
   card was removed).
7. **Build and check**: `npm run build` and `npx astro check` must pass. Screenshot
   the built page at 1440 and 390 px, confirm no horizontal overflow
   (`scrollWidth <= innerWidth`) and no broken images, and save the shots under
   `records/`.

## Rules

- All UI copy is Korean; code, commits and docs are English.
- The whole site is served from the repo: no analytics, no external fonts, no
  CDN calls. The only outbound link allowed on a page is a named public site
  link.
- Keep internal links and asset paths through `src/lib/url.ts` (`url()`) so the
  same build works at `/` and under `/builder-hwang/`.
- Never publish secrets, internal hostnames, database project ids or URLs,
  customer data, or company/client material. Run `node tools/check_public_terms.mjs
  dist` after the build; the same gate runs in the Pages workflow and fails the
  deploy on a hit (rules and patterns: `docs/deploy.md`).
- Every project page ends with the bottom CTA "이런 시스템을 3시간에 같이
  만듭니다 → 수업 보기" to `/class/`. Every page footer links to `/class/`, the
  Kmong gig and the portfolio site.
