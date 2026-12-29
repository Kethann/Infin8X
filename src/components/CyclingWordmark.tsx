import { useEffect, useRef } from 'react';
import { brand } from '../content/site';
import { BrandWordmark } from './BrandWordmark';
import { useReducedMotion } from '../lib/useReducedMotion';
import { aperture, clamp, columns, COLUMNS, distances, easeInOut, fromBelow, vary } from '../lib/wordmarkColumns';

/** Seconds from one change to the next, and how long a change takes. */
const CADENCE = 4.8, CHANGE = 1.35;
const glows = columns.filter((index) => index % 4 === 0);

/**
 * "Infin8X" and "Infinite Experience" take turns in one fixed footprint. What is shown is worked out from the elapsed time
 * alone, every frame, so a pause, a slow frame or a hidden tab can never leave the name stuck half-way between the two.
 */
export function CyclingWordmark() {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const root = ref.current!;
    const faces = [...root.querySelectorAll<HTMLElement>('[data-cycle-face]')];
    const beams = [...root.querySelectorAll<HTMLElement>('[data-cycle-glow]')];
    const open = new Float64Array(COLUMNS);
    let ready = !!root.closest('.hero.is-settled'), visible = false, frame = 0, last = 0, elapsed = 0, resting = -1, moving = false;
    let far: number[] = [];
    const rest = (shown: number) => {
      if (resting === shown) return;
      resting = shown; moving = false;
      faces.forEach((face, index) => {
        face.style.clipPath = ''; face.style.opacity = index === shown ? '1' : '0'; face.style.pointerEvents = index === shown ? 'auto' : 'none';
      });
      beams.forEach((beam) => { beam.style.opacity = '0'; });
      root.dataset.wordmarkState = shown === 0 ? 'brand' : 'experience';
    };
    const show = () => {
      const turn = Math.floor(elapsed / CADENCE), t = elapsed - turn * CADENCE, to = turn % 2, from = 1 - to;
      if (turn === 0 || t >= CHANGE) { rest(to); return; }
      if (!moving) {
        moving = true; resting = -1; far = distances(faces[0]);
        root.dataset.wordmarkState = 'transition';
        faces.forEach((face) => { face.style.pointerEvents = 'none'; face.style.opacity = '1'; });
        // Clear a hover gracefully before hiding its face.
        faces[from].querySelector('.brand-wordmark')?.dispatchEvent(new Event('pointerleave'));
      }
      const at = columns.map((index) => far[index] * .24 + vary[index] * .025);
      columns.forEach((index) => { open[index] = 1 - easeInOut((t - at[index] * .65) / .55); });
      aperture(faces[from], open, true);
      columns.forEach((index) => { open[index] = easeInOut((t - .14 - at[index]) / .74); });
      aperture(faces[to], open);
      // Subdued filaments, each on its own strip, follow the longer overlapping reveal.
      beams.forEach((beam, i) => {
        const index = glows[i], rise = clamp((t - .1 - at[index]) / .22), fall = easeInOut((t - .32 - at[index]) / .6);
        beam.style.opacity = (rise * (1 - fall) * (.18 + vary[index] * .1)).toFixed(3);
        beam.style.transform = `translateY(${((1 - rise) * (fromBelow(index) ? 18 : -18)).toFixed(1)}%) scaleY(${(1.05 - .2 * rise - .6 * fall).toFixed(3)})`;
      });
    };
    rest(0);
    if (reduced) return;
    const tick = (now: number) => {
      // a frame's timestamp can be a moment older than the start: never count backwards
      elapsed += Math.min(Math.max(now - last, 0) / 1000, .05); last = now;
      show();
      frame = requestAnimationFrame(tick);
    };
    const playback = () => {
      const active = ready && visible && !document.hidden;
      if (active && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
      else if (!active && frame) { cancelAnimationFrame(frame); frame = 0; }
    };
    const revealed = () => { ready = true; playback(); };
    // the newest entry counts: a busy page delivers several at once, and the oldest may say "not visible"
    const observer = new IntersectionObserver((entries) => { visible = entries[entries.length - 1].isIntersecting; playback(); }, { threshold: .1 });
    observer.observe(root);
    window.addEventListener('infin8x:intro-done', revealed);
    document.addEventListener('visibilitychange', playback);
    return () => {
      cancelAnimationFrame(frame); observer.disconnect();
      window.removeEventListener('infin8x:intro-done', revealed);
      document.removeEventListener('visibilitychange', playback);
      resting = -1; rest(0);
    };
  }, [reduced]);

  return <span ref={ref} className="wordmark-cycle" role="img" aria-label={`${brand.name} — ${brand.reading}`} data-wordmark-state="brand">
    <span className="wordmark-cycle__brand" data-cycle-face="0" aria-hidden="true"><BrandWordmark/></span>
    <span className="wordmark-cycle__experience" data-cycle-face="1" aria-hidden="true">{brand.reading}</span>
    <span className="wordmark-cycle__glows" aria-hidden="true">
      {glows.map(index=><span key={index} data-cycle-glow style={{left:`${(index+.5)/COLUMNS*100}%`,
        color:index%5===0?'#edb8eb':index%3===0?'#b6a4ff':'#9acbff',width:'1.25px'}}/>)}
    </span>
  </span>;
}
