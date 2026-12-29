import { CyclingWordmark } from './CyclingWordmark';
import { aperture, clamp, columns, COLUMNS, distances, easeInOut, fromBelow, vary } from '../lib/wordmarkColumns';

/** How long the reveal takes on the intro's timeline. */
export const REVEAL = 1.15;

/** Draws the reveal at any moment `t` (0…REVEAL): a pure function of time, so skipping or a late frame can never leave it half open. */
export function createWordmarkReveal(root: Element) {
  const face = root.querySelector<HTMLElement>('.wordmark-reveal__face')!;
  const beams = [...root.querySelectorAll<HTMLElement>('[data-wordmark-beam]')];
  const open = new Float64Array(COLUMNS);
  let far: number[] | undefined;
  return (t: number) => {
    if (t >= REVEAL) { face.style.clipPath = ''; beams.forEach((beam) => { beam.style.opacity = '0'; }); return; }
    far ??= distances(face);
    columns.forEach((index) => {
      const at = Math.pow(far![index], .85) * .5 + (vary[index] - .5) * .1 * far![index];
      open[index] = easeInOut((t - at - .05) / (.42 + vary[index] * .08));
      const beam = beams[index], rise = clamp((t - at) / .16), fall = easeInOut((t - at - .16) / (.34 + vary[index] * .06));
      beam.style.opacity = (rise * (1 - fall) * (.42 + vary[index] * .18)).toFixed(3);
      beam.style.transform = `translateY(${((1 - rise) * (fromBelow(index) ? 35 : -35)).toFixed(1)}%) scaleY(${(1.4 - .4 * rise - .75 * fall).toFixed(3)})`;
    });
    aperture(face, open);
  };
}

/** One live wordmark behind upright strips, never duplicate text. */
export function WordmarkReveal() {
  return <span className="wordmark-reveal">
    <span className="wordmark-reveal__face"><CyclingWordmark /></span>
    <span className="wordmark-reveal__beams" aria-hidden="true">
      {columns.map(index=>{
        const colour=index<28 ? (index%4===0?'#91bfff':'#e4efff') : (index%3===0?'#eaa0e8':'#aaa5ff');
        return <span key={index} data-wordmark-beam style={{left:`${(index+0.3)/COLUMNS*100}%`,
          width:`${(index%4===0?0.5:0.24)/COLUMNS*100}%`,
          background:`linear-gradient(to bottom, transparent, ${colour} 35%, #fff 50%, ${colour} 65%, transparent)`}} />;
      })}
    </span>
  </span>;
}
