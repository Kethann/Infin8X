export interface AppProject {
  id: string;
  name: string;
  logo: string;
  description: string;
  details: { label: string; text: string }[];
  screenshots: { src: string; alt: string }[];
}

// Replace the temporary logos and add app copy and screenshot paths here.
// Put screenshot files in public/apps and reference them as /apps/filename.webp.
export const apps: AppProject[] = [
  { id: 'on-site', name: 'On site', logo: '/apps/on-site.svg', description: '', details: [], screenshots: [] },
  { id: 'infinitree', name: 'infinitree', logo: '/apps/infinitree.svg', description: '', details: [], screenshots: [] },
  { id: 'ar', name: 'AR', logo: '/apps/ar.svg', description: '', details: [], screenshots: [] },
];
