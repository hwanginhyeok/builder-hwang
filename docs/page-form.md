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
   explanation. Every step names its source file.
4. **시연 상태 (Demo state)**: one row per item. The state is one of
   `오늘 됨 / 일부 됨 / 아직 안 됨 / 확인 못 함`, with the date checked and how
   it was checked. Write `오늘 됨` only for something observed that day.
5. **다시 쓸 수 있는 것 (Reusable)**: the parts another system can reuse.

Do not reorder these sections. The reusable layout already renders them in this
order from the content file.

## Files

```
src/data/types.ts                 shared types (Project, FlowStep, DemoItem, ...)
src/data/projects/<slug>.ts       one content file per project
src/data/projects/index.ts        home cards + project registry
src/components/ProjectPage.astro  the reusable layout (all five sections)
src/components/<X>Diagram.astro   optional hand-authored inline SVG per project
src/pages/projects/<slug>.astro   thin route: data + layout + diagram
public/media/<slug>/...           copied artifacts (images)
```

## Add a project

1. **Write the content file** `src/data/projects/<slug>.ts` exporting a
   `Project`. Fill `problem`, `systemCaption`, `flow[]`, `demo[]`, `reusable[]`,
   and `links[]`. For each `flow[].artifact`, set exactly one of `image` (a path
   under `public/media/`) or `code` (a short excerpt), plus `caption` and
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
   <BaseLayout title="..." description="...">
     <ProjectPage project={myProject}>
       <MyDiagram slot="diagram" />
     </ProjectPage>
   </BaseLayout>
   ```

5. **Draw the diagram** as a hand-authored inline SVG (or a build-time rendered
   diagram). No client-side diagram library and no CDN. Keep it simple enough for
   a non-developer to read: plain boxes, arrows and Korean labels.
6. **Add the home card** in `src/data/projects/index.ts` with a `slug` (so it
   links to the page). Projects that are not ready stay as name-only `준비 중`
   cards with no `slug` and no invented description.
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
  customer data, or company/client material. Run the forbidden-string grep over
  `dist/` before reporting.
