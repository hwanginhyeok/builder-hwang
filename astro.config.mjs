import { defineConfig } from 'astro/config';

// BASE_PATH lets the same build serve a root domain ("/") or a project page
// such as GitHub Pages ("/builder-hwang"). Deployment is not configured here.
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  base,
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
});
