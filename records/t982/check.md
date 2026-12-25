# t982 check: builder-hwang AI 폐지줍기 page + Kmong case draft

Date: 2026-12-25 (KST). Worker: t982-scrap-page. Branch: hih/t982-scrap-page.

## Build and gates (builder-hwang)

- `npm run build` => exit 0: `9 page(s) built`, includes `/projects/scrap-collector/index.html`.
- `node tools/check_public_terms.mjs dist` => exit 0: `public-terms gate: 0 hit(s)`.
- `npx astro check` => exit 0: `Result (44 files): 0 errors, 0 warnings, 0 hints`.
- Dist check for internal paths/ids on the new page (`t982`, `records/`, `plans/`,
  `01_content`, `/Users/`, `~/Workspace`, curator handles) => no hits.

## Screenshots (local preview, stopped afterwards)

- Server: `hih dev start t982-preview --cwd <worktree> -- npx astro preview --host 127.0.0.1 --port 4321`
  then `hih dev stop t982-preview`.
- Playwright (Chromium headless, 2026-12-25):
  - `records/t982/scrap-collector-1280.png` (1280x900 viewport, full page):
    title `AI 폐지줍기 · 빌더황`, h1 `AI 폐지줍기`, scrollWidth 1280 = innerWidth 1280,
    4 images loaded, 0 broken, 0 console errors.
  - `records/t982/scrap-collector-390.png` (390x844 viewport, full page):
    scrollWidth 390 = innerWidth 390, 4 images loaded, 0 broken, 0 console errors.
  - Home `/`: project grid has `AI 폐지줍기` linking `/projects/scrap-collector/` with
    `/media/scrap-collector/review-table.png`.
- Raw metrics: `records/t982/screens-check.json`.

## Source images checked for personal data (2026-12-25)

- `review-table.png`, `review-calendar.png` opened: public event titles and organiser names only;
  no personal name, phone, email or account field.

## Kmong case draft (outside this repo, per task)

- `~/Workspace/project-manager/records/t982/kmong-draft/case-scrap.md`
- `~/Workspace/project-manager/records/t982/kmong-draft/preview.html`
- `~/Workspace/project-manager/records/t982/kmong-draft/images/scrap-collector-system.png` (1304x978)
- `~/Workspace/project-manager/records/t982/kmong-draft/images/scrap-collector-result.png` (1304x978)
- `preview.html` loaded from file:// in Playwright: 2 embedded images 1304x978 loaded,
  0 external requests, 0 console errors.
- `case-scrap.md` checked for external links (`https?://`, `www.`) => none.
