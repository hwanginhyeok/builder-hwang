export type DemoState = 'done' | 'partial' | 'notdone' | 'unknown';

export interface Artifact {
  // An image under /public, or a short excerpt of a real file.
  image?: string;
  imageAlt?: string;
  code?: string;
  codeLang?: string;
  caption: string;
  // Where the artifact comes from in the source project.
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
  problem: string;
  systemCaption: string;
  flow: FlowStep[];
  demoChecked: string;
  demo: DemoItem[];
  reusable: { title: string; body: string }[];
  links: { label: string; href: string }[];
}

export interface ProjectCard {
  slug?: string;
  name: string;
  tagline: string;
  state?: DemoState;
}
