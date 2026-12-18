// Site configuration read at build time.
//
// PUBLIC_INTAKE_API_BASE is the public origin of the lesson intake API
// (for example the HTTPS Funnel host, no path). It is set in the build
// environment, never committed. In local `astro dev` the mock server on
// 127.0.0.1:8011 is used when the variable is unset.
const rawBase = import.meta.env.PUBLIC_INTAKE_API_BASE;

export const intakeApiBase = (
  rawBase ?? (import.meta.env.DEV ? 'http://127.0.0.1:8011' : '')
).replace(/\/+$/, '');

export const intakeApiPaths = {
  form: (token: string) => `/lesson-q/api/form/${encodeURIComponent(token)}`,
  submit: (token: string) => `/lesson-q/api/submit/${encodeURIComponent(token)}`,
};
