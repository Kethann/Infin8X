/** Brand-level copy. Edit text here, not in components. `[PLACEHOLDER]` / `[CONFIRM]` = needs the owner's input. */
export const brand = {
  name: 'Infin8X',
  reading: 'Infinite Experience',
  coreLine: 'Turning ideas into digital reality',
  secondaryLine: 'Every pixel matters.',
  servicesLine: 'Websites, apps, AI and motion.',
  projectCta: 'Start a project',
  workCta: 'View our work',
  contactName: 'Kethan Artzz',
  email: 'infin8experience@gmail.com',
  siteUrl: 'https://infin8x.pages.dev',
  links: {
    instagram: '', // Add the studio Instagram profile when ready.
    linkedin: 'https://www.linkedin.com/in/kethan-voleti-56a670226',
  },
} as const;

/** Shown in tabs that were open when a new version went live (UpdateNotice.tsx). */
export const update = { title: 'Site updated', text: 'Refresh to see what’s new.', action: 'Refresh', going: 'Refreshing…', later: 'Not now' } as const;

import { chapters } from './sections';

/** Primary navigation = every chapter except Contact, which has its own call-to-action button. */
/** Skills is its own page (`/skills`); every other entry is a section on home. */
export const chapterHref = (id: string) => (id === 'home' ? '/' : id === 'skills' ? '/skills' : id === 'projects' ? '/work' : `#${id}`);
export const nav = [{ href: '/', label: 'Home', id: 'home' }, ...chapters.filter((c) => c.id !== 'contact').map((c) => ({ href: chapterHref(c.id), label: c.label, id: c.id }))];
export const navCta = brand.projectCta;
