# Lesson pages: class, topics, questionnaire, privacy

The t846 pages bring the "AI로 같이 만들기" 1:1 lesson flow onto this site:
introduction → topics → questionnaire → privacy notice.

## Pages

| Route | File | Content |
| --- | --- | --- |
| `/class/` | `src/pages/class/index.astro` | Lesson intro, 5 steps (문의 → 문진표 → 확정 → 수업 → 정리), the instructor block (`강사 소개`: 빌더황 · 시스템 구축가 · 문제 해결사, career facts only, links to the three project pages and the portfolio), places, preparation, pricing, FAQ (including 세금계산서 발행 불가 (개인 판매자)). Kmong gig `https://kmong.com/gig/906399` is the only order channel. |
| `/class/topics/` | `src/pages/class/topics/index.astro` | 13 topics and the 9부 toolbox from `src/data/lesson-topics.ts`; each card has one real step picture copied from the topic's `sample/steps/` into `public/media/class/topics/`. |
| `/questionnaire/?t=TOKEN` | `src/pages/questionnaire/index.astro` | Token from the query string → `GET /lesson-q/api/form/<token>` → renders q1..q10 with hints and counters, consent checkbox with a link to `/privacy/`, hidden honeypot, POST `/lesson-q/api/submit/<token>` → thank-you screen. Works without login; no third-party scripts. |
| `/privacy/` | `src/pages/privacy/index.astro` | Collected: platform nickname + answers. Purpose: lesson suitability and preparation. Kept 1 year after the case closes. No phone/e-mail collected. Contact through Kmong messages only. |

Topic cards are generated from `ai-build-together/topics/class-cards.json` and each topic README summary. From that repo, run `python3 tools/export_class_topics.py --manifest topics/manifest.json --builder-root ../builder-hwang`. `src/data/lesson-topics.manifest.json` is the copy of that manifest. Do not hand-edit `src/data/lesson-topics.ts`. `node tools/check_class_topics.mjs` fails in CI when the TypeScript or the images drift.

The pages use `src/layouts/PlainPage.astro` and the `plain` theme token block in
`src/styles/global.css`: white background in light and dark device modes
(`color-scheme: light`), shared site header/footer, no client-side router or
motion scripts. The site header and home hero link to `/class/`; the home grid
has a live lesson card linking to `/class/` ("3시간 1:1 대면 레슨 · 199,000원").
Every page footer (BaseLayout and PlainPage) links to `/class/`, the Kmong gig
`https://kmong.com/gig/906399` and `https://hwanginhyeok.github.io/portfolio/`.
Each project page ends with the CTA "이런 시스템을 3시간에 같이 만듭니다 → 수업
보기" to `/class/`.

## API configuration

The API origin comes from `src/lib/config.ts`:

- `PUBLIC_INTAKE_API_BASE` — public origin of the intake API (for example the
  HTTPS Funnel host, no path), read at build time and never committed.
- In `astro dev` only, an unset value falls back to `http://127.0.0.1:8011`
  (the local mock).
- In a production build an unset value is empty; the questionnaire shows
  "문진표 서버가 설정되지 않았습니다." instead of guessing an origin.

Contract paths are fixed: `/lesson-q/api/form/<token>` and
`/lesson-q/api/submit/<token>`. The API contract lives in
`~/Workspace/project-manager/records/t846/contract.md`.

Build with the real API origin, for example:

```sh
PUBLIC_INTAKE_API_BASE=https://<public-api-origin> npm run build
```

## Local mock server

`tools/mock-intake-server.mjs` is a dependency-free Node mock that follows the
contract: the ten questions, 404 unknown / 410 expired tokens, 8 KB body limit,
600 char answers, required q1/q2, consent, honeypot, phone/e-mail refusal,
10 submits per minute per IP, CORS allowing the configured site origins,
`GET /lesson-q/healthz`, resubmission overwrites until judged, then 409.

```sh
node tools/mock-intake-server.mjs --port 8011 \
  --origins http://localhost:4321,http://127.0.0.1:4321
```

- `demo-token` — valid token; submission state lives in memory.
- `expired-token` — GET and POST return 410.
- `judged-token` — submitted and judged; POST returns 409.
- Any other token returns 404. Restart to reset the in-memory state.
- Origins default to `http://localhost:4321` and `http://127.0.0.1:4321`;
  override with `--origins` or `MOCK_ALLOWED_ORIGINS`.

For a local check, build with
`PUBLIC_INTAKE_API_BASE=http://127.0.0.1:8011` and serve `dist` on port 4321
(`npx astro preview --host 127.0.0.1 --port 4321`).

## Checks

See `records/t846-check.md` for the 2026-12-18 build, Playwright
screenshots/submit run and mock-server log, and `records/t846-artifact-sources.md`
for the topic image sources.
