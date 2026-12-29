/**
 * The name opens and closes through 48 upright strips. The strips are one clip-path polygon on the whole face, so the letters
 * and the 8 (a live canvas) always move together, and every browser draws it: an SVG mask over a canvas did not everywhere.
 */
export const COLUMNS = 48;
export const columns = Array.from({ length: COLUMNS }, (_, index) => index);
/** stable variation, so neighbouring strips differ without flicker */
export const vary = columns.map((index) => { const hash = Math.sin((index + 1) * 127.1) * 43758.5453; return hash - Math.floor(hash); });
export const fromBelow = (index: number) => index % 3 === 0;
export const clamp = (value: number) => Math.min(1, Math.max(0, value));
export const easeInOut = (value: number) => { const t = clamp(value); return t * t * (3 - 2 * t); };

/** `open` = how much of each strip shows (0–1); `closing` strips leave through the side they did not come from. */
export function aperture(face: HTMLElement, open: ArrayLike<number>, closing = false) {
  let least = 1, most = 0;
  for (let i = 0; i < COLUMNS; i++) { least = Math.min(least, open[i]); most = Math.max(most, open[i]); }
  let shape = 'none';
  if (most <= 0) shape = 'inset(0 0 100% 0)';
  else if (least < 1) {
    const top: string[] = [], bottom: string[] = [];
    for (let i = 0; i < COLUMNS; i++) {
      const up = fromBelow(i) !== closing, a = up ? 100 - open[i] * 100 : 0, b = up ? 100 : open[i] * 100;
      const left = (i / COLUMNS * 100).toFixed(2), right = ((i + 1) / COLUMNS * 100).toFixed(2);
      top.push(`${left}% ${a.toFixed(1)}%`, `${right}% ${a.toFixed(1)}%`);
      bottom.push(`${left}% ${b.toFixed(1)}%`, `${right}% ${b.toFixed(1)}%`);
    }
    shape = `polygon(${top.concat(bottom.reverse()).join(',')})`;
  }
  face.style.clipPath = shape;
}

/** Each strip's distance (0–1) from the 8: the light always starts there, right under the crossing of the big ∞. */
export function distances(face: HTMLElement) {
  const box = face.getBoundingClientRect(), eight = face.querySelector('.brand-wordmark__eight')?.getBoundingClientRect();
  const origin = eight && box.width ? clamp((eight.left + eight.width / 2 - box.left) / box.width) * COLUMNS - 0.5 : (COLUMNS - 1) / 2;
  const reach = Math.max(origin, COLUMNS - 1 - origin);
  return columns.map((index) => Math.abs(index - origin) / reach);
}
