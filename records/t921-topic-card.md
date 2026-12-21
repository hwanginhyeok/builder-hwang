# t921 topic card check: Naver Blog automation on `/class/topics/`

Date: 2026-12-21 (KST). Branch: `hih/t921-nb-builder-card`.
Scope: add the 12th class topic card (`naver-blog-automation`) to
`/class/topics/` and update the course counts from 11 to 12 elsewhere.

## Source

- Topic README: `~/Workspace/projects/ai-build-together/topics/naver-blog-automation/README.md`
- Image: `topics/naver-blog-automation/sample/steps/02-comment-gate.png` copied
  unchanged (sha256 matches the source) to
  `public/media/class/topics/naver-blog-automation.png`; `sips -g pixelWidth -g
  pixelHeight` => `pixelWidth: 1080`, `pixelHeight: 630`. The card shows synthetic
  demo comment rows (`c-1001`..`c-1003`) and gate verdicts, no real blog ids,
  account names or company names.

## Files

- `public/media/class/topics/naver-blog-automation.png` (new)
- `src/data/lesson-topics.ts` (new topic entry after `scheduled-posting`)
- `src/pages/class/topics/index.astro` (12선/12가지 copy, `topics-11` -> `topics-12`)
- `src/pages/class/index.astro` (12선/12가지 copy)
- `docs/lesson-pages.md` (12 topics + 12th card source note)
- `records/t921-topic-card.md` (this file)

## Checks (run 2026-12-21)

- `npm run build` => exit 0: "8 page(s) built in 784ms", Complete!
- `npx astro check` => 0 errors, 0 warnings, 0 hints (39 files), exit 0.
- `node tools/check_public_terms.mjs dist tools/forbidden-terms.txt` =>
  `public-terms gate: 0 hit(s)`, exit 0.
- `dist/class/topics/index.html`: 12 `topic-num` cards + 1 wide toolbox
  `topic-card` (13 `topic-card` articles), contains the new title, new image
  path, `12선`, `12가지`, `topics-12`; no `11선`, `11가지` or `topics-11`.
  Topic image order: news-shorts, multi-image-judge, blog-draft, interview-clip,
  scheduled-posting, naver-blog-automation, agent-team, trading-journal,
  paper-trading-bot, craft-stall-queue, receipt-review, my-ai-workboard,
  my-toolbox.
- `dist/class/index.html`: contains `수업 주제 12선 보기` and
  `주제 12가지와 9부 도구 상자`.

## Not verified

- Screenshot/visual rendering of the built page in a browser (not run; not
  required by the task gates).
