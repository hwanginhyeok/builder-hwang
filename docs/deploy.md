# Deploy

The site is published to GitHub Pages by `.github/workflows/pages.yml` on every
push to `main` and by manual `workflow_dispatch`.

- URL: https://hwanginhyeok.github.io/builder-hwang/
- Base path: `/builder-hwang` (set through `BASE_PATH` in the workflow). Local
  builds without `BASE_PATH` use `/`.
- Repo variable: `PUBLIC_INTAKE_API_BASE` holds the public origin of the lesson
  intake API. Set it under Settings > Secrets and variables > Actions >
  Variables; its value is never written in the repo. The build fails before
  deploying when it is empty, so the questionnaire is never published broken.
- Node: 24 (matches the local build; `package.json` has no `engines` field).

The workflow uses `actions/checkout@v7`, `actions/setup-node@v7`,
`actions/upload-pages-artifact@v5` and `actions/deploy-pages@v5`, with
permissions `contents: read`, `pages: write`, `id-token: write` and the `pages`
concurrency group (`cancel-in-progress: false`).

## Rerun

- Push a commit to `main`, or
- Actions > Deploy to GitHub Pages > Run workflow (`workflow_dispatch`), or
- After changing the `PUBLIC_INTAKE_API_BASE` variable, run the workflow again.

## Check

1. Open https://hwanginhyeok.github.io/builder-hwang/ and follow the header
   links; every page should load under `/builder-hwang/`.
2. Open the Actions run and confirm both `build` and `deploy` jobs passed.
3. Open `/questionnaire/?t=demo-token` only with a real token from the intake
   API; an unset API shows "문진표 서버가 설정되지 않았습니다."

## Local check

```sh
BASE_PATH=/builder-hwang PUBLIC_INTAKE_API_BASE=https://example.invalid npm run build
```

Then check that every root-relative `href` and `src` in `dist/**/*.html`
starts with `/builder-hwang/`.

## Public-terms gate

The workflow runs `node tools/check_public_terms.mjs dist` after the build and
before uploading the Pages artifact, so a hit fails the deploy. The gate scans
text files in `dist/` (`.html`, `.xml`, `.txt`, `.json`, `.js`, `.mjs`, `.css`,
`.svg`) case-insensitively against `tools/forbidden-terms.txt`: internal repo
names and paths (`project-manager:`, `sns-studio:`, `plans/`, `records/`,
`app/public`, `01_content`, `02_screens`, `06_design`, `01_system`), internal
task ids (`t768`, `t474`), tool names (`launchctl`, `lt_ops_monitor`), pasted
plan-card markers (`## Goal`, `Accept gates`, `Must not appear`,
`plan_approved_note`, `운영자 요청 원문`), local paths (`/Users/`,
`~/Workspace`), internal hosts (`tailnet`, `.ts.net`) and company names
(`companyhih2`, `GINT`).

Run it locally after a build:

```sh
node tools/check_public_terms.mjs dist
```

Exit `0` means clean, `1` prints each hit with its file and 40-character
context, and `2` means `dist/` has no built HTML yet. Add a new line to
`tools/forbidden-terms.txt` (one case-insensitive regex, `#` comments allowed)
when a new internal term must be blocked. When `PUBLIC_INTAKE_API_BASE` is set,
the gate exempts exact occurrences of that origin (the questionnaire reads it at
runtime) and prints the allowed occurrence count without the value; any other
`.ts.net` or `tailnet` hit still fails.
