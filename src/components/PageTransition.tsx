import { useLocation } from 'wouter';
import gsap from 'gsap';
import { useEffect, type ReactNode, type MouseEvent } from 'react';
import { useReducedMotion } from '../lib/useReducedMotion';
import { prefersReducedMotion } from '../lib/env';

/** A section a link asked for on another route (e.g. "All projects" → `/#projects`): home jumps there once it exists. */
let pendingSection: string | null = null;
export const takePendingSection = () => { const s = pendingSection; pendingSection = null; return s; };
let activeTransition: gsap.core.Timeline | undefined;
function cancelTransition() {
  activeTransition?.kill(); activeTransition = undefined;
  const veil = document.querySelector<HTMLElement>('.veil');
  if (veil) gsap.set(veil, { '--v': 0, visibility: 'hidden' });
  pendingSection = null;
}
/**
 * Soft light dissolve between routes (no hard edge): a veil of blurred amber/steel light and frosted glass
 * fades up, the route swaps underneath, and the veil breathes out.
 */
export function runTransition(swap: () => void) {
  const el = document.querySelector<HTMLElement>('.veil');
  activeTransition?.kill();
  if (!el || prefersReducedMotion()) { swap(); return; }
  // A new choice replaces the pending destination, including during the dissolve.
  activeTransition = gsap.timeline({ onComplete: () => { activeTransition = undefined; } })
    .set(el, { visibility: 'visible' })
    .to(el, { '--v': 1, duration: 0.2, ease: 'sine.inOut' })
    .add(swap)
    .to(el, { '--v': 0, duration: 0.42, ease: 'sine.inOut' })
    .set(el, { visibility: 'hidden' });
}

export function TransitionLink({ to, children, className, ...rest }: { to: string; children: ReactNode; className?: string; [k: string]: unknown }) {
  const [loc, navigate] = useLocation();
  const click = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.button !== 0) return;
    const [destination, fragment] = to.split('#');
    // Let the shared anchor handler scroll same-page sections, including Contact.
    if (fragment && (destination || '/') === loc) { cancelTransition(); return; }
    e.preventDefault();
    if (to === loc) { cancelTransition(); window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' }); return; }
    const [path, hash] = to.split('#');
    runTransition(() => {
      pendingSection = hash ? `#${hash}` : null;
      navigate(hash ? path || '/' : to);
    });
  };
  return <a href={to} onClick={click} className={className} {...rest}>{children}</a>;
}

export function Wipe() {
  const reduced = useReducedMotion();
  useEffect(() => { if (reduced) activeTransition?.progress(1, false); }, [reduced]);
  return <div className="veil" aria-hidden="true"><i /><b /></div>;
}
