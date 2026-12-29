import type { Accent } from './sections';

export interface Project {
  slug: string;
  title: string;
  category: 'Web' | 'App' | 'AI & Robotics';
  accent: Accent;
  outcome: string;
  /** one line that says what makes it worth opening */
  hook: string;
  summary: string;
  tags: string[];
  cover: string;            // image path or '' for generated spectrum cover
  /** the same site captured at phone (390×844) and tablet (834×1112) sizes: the Work split screen shows the one that fits */
  coverMobile?: string;
  coverTablet?: string;
  /** for a site that opens on its logo: the logo alone with plenty of its own background, so the Work screen can always show all of it */
  mark?: string;
  status: '[CONFIRM public / permission]';
  idea: string;
  delivered: string;
  timeline: { label: string; text: string }[];
  url?: string;
  /** short display name + discipline for the work index */
  name: string;
  discipline: string;
  /** the small symbol beside the discipline (Icon.tsx, `kind-…`) */
  kind: 'cafe' | 'agency' | 'marketing' | 'creative' | 'photo';
}

const tl = (idea: string, build: string, live: string) => [
  { label: 'Idea', text: idea }, { label: 'Understanding', text: '[PLACEHOLDER: what we learned]' },
  { label: 'Build', text: build }, { label: 'Delivered', text: live },
];

export const projects: Project[] = [
  { hook: 'A little of the café, before you arrive.', summary: 'The doors swing open and the menu is waiting. Guests browse dishes, make them their own and order, straight from the QR code on their table.', slug: 'kaaya-cafe', name: 'Kaaya', discipline: 'Café & restaurant', kind: 'cafe', title: 'Kaaya — Café & restaurant website', category: 'Web', accent: 'orange',
    outcome: '[PLACEHOLDER: outcome]',
    tags: ['Hospitality', 'Web design', 'Mobile-first'], cover: '/work/kaaya.webp', coverMobile: '/work/kaaya-mobile.webp', coverTablet: '/work/kaaya-tablet.webp', status: '[CONFIRM public / permission]',
    idea: 'Give the café and restaurant a welcoming home online.',
    delivered: '[PLACEHOLDER: delivered result]',
    timeline: tl('Bring the café’s character online.', 'A website for a café and restaurant.', '[PLACEHOLDER: launch details]'), url: 'https://kaayacafe.pages.dev/' },
  { hook: 'A portfolio that opens like a film.', summary: 'Gold marquee lettering, deep maroon and drifting stars. Dolly Design Studio’s work sits inside a site styled like the cover of a book called Cinema.', slug: 'dolly-design-studio', name: 'Dolly', discipline: 'Agency portfolio', kind: 'agency', title: 'Dolly Design Studio — Agency portfolio website', category: 'Web', accent: 'red',
    outcome: '[PLACEHOLDER: outcome]', tags: ['Web design', 'Portfolio', 'SEO'], cover: '/work/dolly.webp', coverMobile: '/work/dolly-mobile.webp', coverTablet: '/work/dolly-tablet.webp', mark: '/work/dolly-mark.webp', status: '[CONFIRM public / permission]',
    idea: 'Give the agency’s creative work a distinctive portfolio.', delivered: '[PLACEHOLDER: delivered result]',
    timeline: tl('[PLACEHOLDER]', '[PLACEHOLDER]', '[PLACEHOLDER]'), url: 'https://dollydstudio.pages.dev/' },
  { hook: 'Make the brand stop the scroll.', summary: 'UniCre8 shoots, edits, designs and builds. Its website brings all of that under one roof, with a client list you can filter to find what matters to you.', slug: 'unicre8', name: 'UC8', discipline: 'Digital marketing agency', kind: 'marketing', title: 'UC8 — Digital marketing agency website', category: 'Web', accent: 'orange',
    outcome: '[PLACEHOLDER: outcome]', tags: ['Digital marketing', 'Web design', 'Development'], cover: '/work/uc8.webp', coverMobile: '/work/uc8-mobile.webp', coverTablet: '/work/uc8-tablet.webp', status: '[CONFIRM public / permission]',
    idea: 'Create one home for the digital marketing agency’s services and work.', delivered: '[PLACEHOLDER: delivered result]',
    timeline: tl('[PLACEHOLDER]', '[PLACEHOLDER]', '[PLACEHOLDER]'), url: 'https://uc8.vercel.app/' },
  { hook: 'Art on one side, engineering on the other.', summary: 'Graphic design, apps, robotics and film publicity in one portfolio. It opens on a KA mark lit like crystal, and a panda assistant is there to chat.', slug: 'ka', name: 'KA', discipline: 'Creative portfolio', kind: 'creative', title: 'KA — Creative portfolio website', category: 'Web', accent: 'red',
    outcome: '[PLACEHOLDER: outcome]', tags: ['Portfolio', 'Motion', 'Development'], cover: '/work/ka-desktop.webp', coverMobile: '/work/ka-mobile.webp', coverTablet: '/work/ka-tablet.webp', mark: '/work/ka-mark.webp', status: '[CONFIRM public / permission]',
    idea: 'One home for graphic design, UI/UX, full-stack and robotics work.', delivered: '[PLACEHOLDER: delivered result]',
    timeline: tl('[PLACEHOLDER]', '[PLACEHOLDER]', '[PLACEHOLDER]'), url: 'https://kethan.pages.dev/' },
  { hook: 'Made of moments, meant to be shared.', summary: 'Guests scan a code, take a selfie and find their own photos. Printed albums play video, and everything carries the studio’s own name.', slug: 'shothut', name: 'ShotHut', discipline: 'Photo studio platform', kind: 'photo', title: 'ShotHut — Photo studio platform', category: 'Web', accent: 'violet',
    outcome: '[PLACEHOLDER: outcome]', tags: ['Photo galleries', 'Web app', 'AR albums'], cover: '/work/shothut.webp', coverMobile: '/work/shothut-mobile.webp', coverTablet: '/work/shothut-tablet.webp', status: '[CONFIRM public / permission]',
    idea: 'Give photo studios one place to share an event’s photos under their own name.', delivered: '[PLACEHOLDER: delivered result]',
    timeline: tl('[PLACEHOLDER]', '[PLACEHOLDER]', '[PLACEHOLDER]'), url: 'https://shothut.pages.dev/' },
];

export const categories = ['All', 'Web', 'App'] as const;
