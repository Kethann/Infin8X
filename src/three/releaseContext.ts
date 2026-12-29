import type { WebGLRenderer } from 'three';

/**
 * Hands the graphics context back as soon as its canvas has left the page. Waiting for the garbage collector left one behind
 * per visit; past 8–16 the browser drops the oldest, which may be one still on screen. A canvas that stays on the page (an
 * effect running again) keeps its context: a lost one could not be used again.
 */
export function releaseContext(renderer: WebGLRenderer) {
  renderer.dispose();
  setTimeout(() => { if (!renderer.domElement.isConnected) renderer.forceContextLoss(); }, 0);
}
