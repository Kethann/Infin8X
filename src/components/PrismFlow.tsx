import { useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { isConstrained, isLowEnd, prefersReducedMotion } from '../lib/env';
import type { LightFieldHandle as PrismFlowHandle } from '../three/lightField';

/**
 * Fixed light field behind all content (see three/lightField.ts). Loads after the intro on home, at once on
 * inner pages; driven by page scroll progress + velocity, tinted by the active section's accent.
 */
export function PrismFlow({ home }: { home: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  // phones drop graphics contexts in background tabs: the light is rebuilt on a fresh canvas once the page is seen again
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const canvas = ref.current!;
    if (isLowEnd()) { canvas.classList.add('prismflow--fallback'); return; }
    let handle: PrismFlowHandle | null = null, disposed = false;
    const cleanups: (() => void)[] = [];
    const again = () => {
      let timer = 0;
      const seen = () => { window.clearTimeout(timer); if (!document.hidden) timer = window.setTimeout(() => setAttempt((n) => n + 1), 400); };
      seen(); document.addEventListener('visibilitychange', seen);
      cleanups.push(() => { window.clearTimeout(timer); document.removeEventListener('visibilitychange', seen); });
    };
    const start = () => import('../three/lightField').then(({ startLightField }) => {
      if (disposed) return;
      try {
        // phones, tablets and modest machines: the compressed budget (fewer particles and logos, lower resolution, 30 fps)
        handle = startLightField(canvas, { quality: isConstrained() ? 'low' : 'high', reduced: prefersReducedMotion(),
          // a lost GPU context shows the still CSS version instead of a frozen or blank canvas
          onLost: () => { canvas.style.opacity = ''; canvas.classList.add('prismflow--fallback'); if (attempt < 2) again(); } });
      } catch (err) { console.warn('[background] falling back to the still version', err); canvas.classList.add('prismflow--fallback'); return; }
      // the background has no clock of its own: it moves only by the distance scrolled (and sleeps otherwise)
      const st = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => handle?.setProgress(s.progress, s.scroll()),
        onRefresh: (s) => handle?.setProgress(s.progress, s.scroll()) });
      cleanups.push(() => st.kill());
      // the hero is opaque and sits above this fixed layer, so it can be lit as soon as it exists:
      // it shows behind every section after the intro and never behind the intro itself
      handle.setVisible(1);
      const accents = () => document.querySelectorAll<HTMLElement>('[data-chapter]').forEach((sec) => {
        const t = ScrollTrigger.create({ trigger: sec, start: 'top 55%', end: 'bottom 55%', onToggle: (s) => { if (s.isActive) handle?.setAccent(getComputedStyle(sec).getPropertyValue('--section-accent')); } });
        cleanups.push(() => t.kill());
      });
      // the Process section draws its own prism diagram: let the 3D layer recede there
      const dims = () => document.querySelectorAll<HTMLElement>('[data-prism-dim]').forEach((sec) => {
        const t = ScrollTrigger.create({ trigger: sec, start: 'top 60%', end: 'bottom 40%', onToggle: (s) => handle?.setDim(s.isActive ? 0.25 : 1) });
        cleanups.push(() => t.kill());
      });
      dims(); window.addEventListener('infin8x:sections-ready', dims);
      cleanups.push(() => window.removeEventListener('infin8x:sections-ready', dims));
      accents(); window.addEventListener('infin8x:sections-ready', accents);
      cleanups.push(() => window.removeEventListener('infin8x:sections-ready', accents));
    });
    // home: load after the intro so it never competes with the hero; inner pages: right away
    if (home && !attempt) {
      // fetch and parse the background module while the intro plays (network/CPU idle time), so it starts instantly after
      const warm = () => { import('../three/lightField').catch(() => {}); };
      const idle = (window as unknown as { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
      const warmT = idle ? idle(warm, { timeout: 3000 }) : window.setTimeout(warm, 1500);
      cleanups.push(() => { if (!idle) clearTimeout(warmT); });
      let started = false;
      const go = () => { if (!started) { started = true; start(); } };
      const t = setTimeout(go, 9000); // fallback if the intro never reports done
      window.addEventListener('infin8x:intro-done', go, { once: true });
      cleanups.push(() => { clearTimeout(t); window.removeEventListener('infin8x:intro-done', go); });
    } else start();
    return () => { disposed = true; cleanups.forEach((f) => f()); handle?.dispose(); };
  }, [home, attempt]);
  // the canvas, then a dark-tinted frosted glass layer between it and the content
  return <><canvas key={attempt} ref={ref} className="prismflow" aria-hidden="true" /><div className="prismflow-veil" aria-hidden="true" /></>;
}
