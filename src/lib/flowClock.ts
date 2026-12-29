/** One clock for every moving ∞: the 3D logo, the 8 in the name and the 8 in the nav show the same moment of the same current. */
export const flowClock = { value: 0 };
let last = -1;
/** Whoever draws first in a frame moves the clock on; the others just read it. It stands still while nothing is drawn. */
export function advanceFlow(now: number) {
  if (now <= last) return;
  const gap = (now - last) / 1000;
  if (last >= 0) flowClock.value += gap < 1 ? gap : 0.05;
  last = now;
}
