import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';
import { update } from '../content/site';

const EVERY_MS = 3 * 60_000, AT_MOST_MS = 30_000;
/** The build this tab is running (vite.config.ts writes it into the page and into /version.json). */
const mine = () => document.querySelector<HTMLMetaElement>('meta[name="build"]')?.content;

/** A tab left open across a release is told so, and one tap loads the new version. It never reloads by itself: someone may be writing. */
export function UpdateNotice() {
  const [fresh, setFresh] = useState<string | null>(null);
  const [going, setGoing] = useState(false);
  const later = useRef<string | null>(null);
  useEffect(() => {
    const build = mine();
    if (!build) return;
    let asked = performance.now(), alive = true;
    const ask = async () => {
      if (document.hidden || !navigator.onLine || performance.now() - asked < AT_MOST_MS) return;
      asked = performance.now();
      try {
        const response = await fetch(`/version.json?${Date.now()}`, { cache: 'no-store' });
        if (!response.ok) return;
        const { build: live } = await response.json() as { build?: string };
        if (alive && live) setFresh(live !== build && live !== later.current ? live : null);
      } catch { /* offline or mid-release: the next look will tell */ }
    };
    // a page restored from the back/forward cache can be hours old
    const back = (event: PageTransitionEvent) => { if (event.persisted) { asked = -AT_MOST_MS; ask(); } };
    const timer = window.setInterval(ask, EVERY_MS);
    document.addEventListener('visibilitychange', ask); window.addEventListener('focus', ask);
    window.addEventListener('online', ask); window.addEventListener('pageshow', back);
    return () => {
      alive = false; window.clearInterval(timer);
      document.removeEventListener('visibilitychange', ask); window.removeEventListener('focus', ask);
      window.removeEventListener('online', ask); window.removeEventListener('pageshow', back);
    };
  }, []);
  return <div className="update" role="status" aria-live="polite">
    {fresh && <div className="update__card">
      <p><strong>{update.title}</strong><span>{update.text}</span></p>
      <button type="button" className="pill" disabled={going} onClick={() => { setGoing(true); location.reload(); }}>{going ? update.going : update.action}</button>
      <button type="button" className="update__later" aria-label={update.later} onClick={() => { later.current = fresh; setFresh(null); }}><Icon name="close" size={18} /></button>
    </div>}
  </div>;
}
