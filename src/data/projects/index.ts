import type { ProjectCard } from '../types';
import { luckTurtle } from './luck-turtle';

export const projectCards: ProjectCard[] = [
  {
    slug: luckTurtle.slug,
    name: luckTurtle.name,
    tagline: luckTurtle.kicker,
  },
  { name: 'AI 작업 시스템', tagline: '' },
  { name: 'SNS 스튜디오', tagline: '' },
  { name: 'AI로 같이 만들기', tagline: '' },
  { name: '잘자요', tagline: '' },
];

export const projects = { 'luck-turtle': luckTurtle };
