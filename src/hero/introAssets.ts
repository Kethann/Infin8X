/**
 * The intro's files, requested the moment the page's script runs instead of after React has mounted and the 3D code has
 * arrived. No three.js in here, so it can live in the first bundle.
 * Everything is cached for a year: when a file changes, give the folder a new version (scripts/pack-intro.mjs), or
 * returning visitors keep the old artwork with the new code.
 */
const BASE = '/brand/intro-v2/';
const SIDES = ['front', 'rear'] as const;

export interface IntroAssets {
  ribbons: ArrayBuffer[]; pigments: HTMLImageElement[]; flows: HTMLImageElement[]; phases: HTMLImageElement[]; formations: HTMLImageElement[];
}

/** One dropped request on a phone connection must not cost the whole intro: each file gets three tries. */
async function retry<T>(load: () => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try { return await load(); } catch (error) {
      if (attempt >= 2) throw error;
      await new Promise((next) => setTimeout(next, 300 * (attempt + 1)));
    }
  }
}
const binary = (name: string) => retry(async () => {
  const response = await fetch(BASE + name);
  if (!response.ok) throw new Error(`Cannot load ${name}: ${response.status}`);
  return response.arrayBuffer();
});
const image = (name: string) => retry(() => new Promise<HTMLImageElement>((resolve, reject) => {
  const img = new Image();
  img.onload = () => resolve(img); img.onerror = () => reject(new Error(`Cannot load ${name}`));
  img.src = BASE + name;
}));

let pending: Promise<IntroAssets> | null = null;
/** Starts the downloads, or joins the ones already running. */
export function loadIntroAssets(): Promise<IntroAssets> {
  if (pending) return pending;
  const both = <T,>(load: (side: string) => Promise<T>) => Promise.all(SIDES.map(load));
  const request = Promise.all([both((s) => binary(`ribbon-${s}.bin`)), both((s) => image(`ribbon-pigment-${s}.webp`)),
    both((s) => image(`colour-flow-${s}.webp`)), both((s) => image(`colour-phase-${s}.webp`)), both((s) => image(`formation-field-${s}.webp`))])
    .then(([ribbons, pigments, flows, phases, formations]) => ({ ribbons, pigments, flows, phases, formations }));
  pending = request;
  // a later visit to the page may try again, and nothing stays in memory once the scene has taken it
  request.catch(() => { if (pending === request) pending = null; });
  return request;
}
export const releaseIntroAssets = () => { pending = null; };
