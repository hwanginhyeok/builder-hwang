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
