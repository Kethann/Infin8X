import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/unbounded/latin-500.css';
import '@fontsource/space-grotesk/latin-500.css';
import '@fontsource/inter/latin-400.css';
import '@fontsource-variable/manrope/wght.css';
import '@fontsource-variable/bricolage-grotesque/opsz.css';
import './styles/globals.css';
import { App } from './App';
import { canPlayIntro } from './lib/env';
import { loadIntroAssets } from './hero/introAssets';

// Always open at the top of the intro: the browser must not restore an old scroll offset (it left the hero half
// scrolled away on reload). A link with a #section keeps its own jump (handled in App).
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
// A refresh always starts the page from its top with the intro: a #section left in the address bar by an earlier visit
// is dropped (it would skip the intro and jump to that section, leaving the hero half scrolled away). A fresh visit to a
// shared link such as /#contact still jumps there.
const navType = (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type;
if (location.hash && navType === 'reload') history.replaceState(null, '', location.pathname + location.search);
if (!location.hash) window.scrollTo(0, 0);
// a reload or return visit starts at the top even if the browser would remember the offset
addEventListener('pagehide', () => { if (!location.hash) window.scrollTo(0, 0); });

// The intro's files and code start downloading now, side by side, not one after another once the page has rendered.
if (location.pathname === '/' && canPlayIntro()) { loadIntroAssets().catch(() => {}); import('./hero/artworkBackdrop').catch(() => {}); }
// A tab left open across an update asks for code that no longer exists: load the current version once instead.
addEventListener('vite:preloadError', () => {
  try { if (Date.now() - Number(sessionStorage.getItem('infin8x:refreshed') ?? 0) < 60000) return; sessionStorage.setItem('infin8x:refreshed', String(Date.now())); } catch { return; }
  location.reload();
});

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
