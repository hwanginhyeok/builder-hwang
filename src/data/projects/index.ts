import type { ProjectCard } from '../types';
import { luckTurtle } from './luck-turtle';
import { aiWorkSystem } from './ai-work-system';
import { snsStudio } from './sns-studio';

export const projectCards: ProjectCard[] = [
  {
    slug: luckTurtle.slug,
    name: luckTurtle.name,
    tagline: luckTurtle.kicker,
  },
  {
    slug: aiWorkSystem.slug,
    name: aiWorkSystem.name,
    tagline: aiWorkSystem.kicker,
  },
  {
    slug: snsStudio.slug,
    name: snsStudio.name,
    tagline: snsStudio.kicker,
  },
  { name: 'AI로 같이 만들기', tagline: '' },
  { name: '잘자요', tagline: '' },
];

export const projects = { 'luck-turtle': luckTurtle, 'ai-work-system': aiWorkSystem, 'sns-studio': snsStudio };
