# t846 worker A check: lesson pages + questionnaire (builder-hwang)

Date: 2026-12-18 (KST). Worker: t846-site. Branch: `hih/t846-site`.
Scope: `/class/`, `/class/topics/`, `/questionnaire/`, `/privacy/`, home link,
local mock API, docs. No push, no publish, no GitHub Pages settings change.

## Build and types

- `PUBLIC_INTAKE_API_BASE=http://127.0.0.1:8011 npm run build` => exit 0:
  "8 page(s) built in 292ms", Complete! (used for the mock submit run).
- `npx astro check` => 0 errors, 0 warnings, 0 hints (38 files).
- `npm run build` (no env) => exit 0: "8 page(s) built in 236ms",
  Complete! (plain build has no hardcoded API origin).
- `dist/index.html` contains the class link: `<a class="bh-cta bh-cta--ghost"
  href="/class/" ...>수업 소개 보기</a>` and the header nav link `href="/class/"`.

## Dev servers (hih dev start, stopped after the run)

- `t846-mock`: `node tools/mock-intake-server.mjs --port 8011 --origins
  http://localhost:4321,http://127.0.0.1:4321` — stopped with
  `hih dev stop t846-mock`.
- `t846-preview`: `npx astro preview --host 127.0.0.1 --port 4321` — stopped
  with `hih dev stop t846-preview`.
- `hih dev logs t846-mock` showed the two persisted submissions below.

## Playwright accept checks

`uv run --no-project --with playwright==1.63.0 python .scratch/t846_check.py`
(Playwright 1.63.0, headless Chromium, preview 127.0.0.1:4321, mock
127.0.0.1:8011): `TOTAL 121 checks, 121 passed, 0 failed`.
The script was throwaway and is deleted.

Per page (`/class/`, `/class/topics/`, `/privacy/`,
`/questionnaire/?t=demo-token`) at 390x844 and 1280x900, light and dark device
color scheme (16 combinations):

- body background computed `rgb(255, 255, 255)` in every light and dark scheme.
- `scrollWidth <= innerWidth`: 390 <= 390 and 1280 <= 1280 on every page.
- no broken images, no console errors, no failed requests, no third-party
  requests (questionnaire pages: all script URLs first-party only).

Questionnaire functional checks against the mock:

- unknown token (`?t=unknown-token`): "없는 문진표 링크입니다. 크몽 메시지로 새
  링크를 요청해 주세요." and the form stays hidden.
- expired token (`?t=expired-token`): "기간이 지난 문진표 링크입니다. 크몽
  메시지로 새 링크를 요청해 주세요." and the form stays hidden.
- missing token: "문진표 링크가 올바르지 않습니다. 크몽 메시지로 새 링크를
  요청해 주세요." and the form stays hidden.
- valid token: 10 question textareas, 10 counters (`0/600`), 10 hints, consent
  link `/privacy/`, honeypot off-screen to the left.
- empty submit: "필수 항목(1, 2번)을 입력해 주세요."
- answer with an e-mail: POST 400 observed; server line "전화번호와 이메일
  주소는 적을 수 없습니다. 답변에서 지워 주세요." shown.
- valid submit: POST 200 observed; thank-you screen "문진표를 보내 주셨습니다."
  shown, form hidden; screenshot `questionnaire-thanks-390-light.png`.
- reload after submit: notice "이미 문진표를 보내셨습니다. 판정 전에 다시
  보내면 이전 답변이 새 답변으로 바뀝니다." shown; second submit POST 200.
- judged token (`?t=judged-token`): POST 409; "이미 판정이 끝난 문진표는 수정할
  수 없습니다. 크몽 메시지로 문의해 주세요." shown.

### Mock server submit log (`hih dev logs t846-mock`)

```
{"event":"submit","token":"demo-token","at":"2026-12-18T02:47:44.464Z","answers":{"q1":"휴대폰에서 볼 우리 가게 소개 페이지","q2":"휴대폰에서 접속해 소개 페이지가 보인다","q3":"지금은 수동으로 정리하고 있습니다","q4":"","q5":"","q6":"","q7":"","q8":"","q9":"","q10":""}}
{"event":"submit","token":"demo-token","at":"2026-12-18T02:47:44.856Z","answers":{"q1":"휴대폰에서 볼 우리 가게 소개 페이지 (수정)","q2":"휴대폰에서 접속해 소개 페이지가 보인다","q3":"","q4":"","q5":"","q6":"","q7":"","q8":"","q9":"","q10":""}}
```

## Screenshots

`records/t846-screens/` (17 files): `class`, `topics`, `privacy`,
`questionnaire` at `390` and `1280`, each in `light` and `dark` device mode
(full page), plus `questionnaire-thanks-390-light.png`. All eight dark-mode
shots are white (see computed background check above).

## dist hygiene (plain build, no env)

- External URLs in `dist/`: only `https://kmong.com/gig/906399` on `/class/`
  and `/privacy/`, the existing `luck-turtle` Vercel link, and SVG namespace
  URLs. No API origin is in the plain build.
- Forbidden-string grep
  `rg -in "tailec5aa6|hwang-inhyeok|황인혁|192\.168\.|10\.0\.|100\.[0-9]+|api[_-]?key|password|secret" dist/`
  matched only the pre-existing `dist/projects/ai-work-system/index.html` page
  copy ("Secrets, tokens, internal hostnames..."). No secret, internal hostname
  or account name.

## Throwaway files

- Deleted after the run: `.scratch/t846_check.py`, `.scratch/topic-picks.png`,
  `.scratch/qn-crop.png`.
- Kept dev tool: `tools/mock-intake-server.mjs` (contract mock).

## NOT verified

- Live intake API at `/lesson-q` (another worker's build) and the real Funnel
  host/CORS origin: verified only against the local mock following the contract.
- GitHub Pages deployment/base-path build: only the default `BASE_PATH=/` build
  was checked; internal links use `url()` as the existing pages do.
