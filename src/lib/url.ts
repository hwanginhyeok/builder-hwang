// Prefix internal links and public asset paths with the configured base so the
// same build works at "/" and under "/builder-hwang/".
const base = import.meta.env.BASE_URL;

export function url(path: string): string {
  const root = base.endsWith('/') ? base.slice(0, -1) : base;
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${root}${clean}` || '/';
}
