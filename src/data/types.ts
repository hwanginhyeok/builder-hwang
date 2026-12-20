export type DemoState = 'done' | 'partial' | 'notdone' | 'unknown';

export interface Artifact {
  // An image under /public, a short excerpt of a real file, or plain list groups.
  image?: string;
  imageAlt?: string;
  // Intrinsic pixel size of `image`, so the layout reserves space before load.
  imageWidth?: number;
  imageHeight?: number;
  code?: string;
  codeLang?: string;
  groups?: { heading: string; items: string[] }[];
  caption: string;
  // Neutral Korean source label (no internal path, repo name or task id).
  source: string;
}

export interface FlowStep {
  title: string;
  body: string;
  artifact: Artifact;
}

export interface DemoItem {
  item: string;
  state: DemoState;
  checked: string;
  note?: string;
}

export interface Project {
  slug: string;
  name: string;
  kicker: string;
  summary: string;
  // Page tone: `warm` (tactile product page), `tech-dark` (linear/vercel-like),
  // `editorial` (stripe-like gradient). Passed to BaseLayout as data-theme.
  theme: PageTheme;
  problem: string;
  systemCaption: string;
  flow: FlowStep[];
  demoChecked: string;
  demo: DemoItem[];
  reusable: { title: string; body: string }[];
  links: { label: string; href: string }[];
}

export type PageTheme = 'warm' | 'tech-dark' | 'editorial';

export interface ProjectCard {
  slug?: string;
  name: string;
  tagline: string;
  state?: DemoState;
  // A real image under /public/media/<slug>/ shown on the home card.
  cardMedia?: string;
  // Internal target for a non-project card (for example the lesson page).
  href?: string;
}
