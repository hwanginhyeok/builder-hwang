import type { ProjectCard } from '../types';
import { luckTurtle } from './luck-turtle';
import { aiWorkSystem } from './ai-work-system';
import { snsStudio } from './sns-studio';

export const projectCards: ProjectCard[] = [
  {
    slug: luckTurtle.slug,
    name: luckTurtle.name,
    tagline: luckTurtle.kicker,
    cardMedia: '/media/luck-turtle/storefront.jpg',
  },
  {
    slug: aiWorkSystem.slug,
    name: aiWorkSystem.name,
    tagline: aiWorkSystem.kicker,
    cardMedia: '/media/ai-work-system/result-pages.png',
  },
  {
    slug: snsStudio.slug,
    name: snsStudio.name,
    tagline: snsStudio.kicker,
    cardMedia: '/media/sns-studio/video-thumbnail.png',
  },
  {
    name: 'AI로 같이 만들기',
    tagline: '3시간 1:1 대면 레슨 · 199,000원',
    href: '/class/',
  },
];

export const projects = { 'luck-turtle': luckTurtle, 'ai-work-system': aiWorkSystem, 'sns-studio': snsStudio };
