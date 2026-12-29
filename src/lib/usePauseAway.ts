import { useEffect, type RefObject } from 'react';

/** Marks an element `data-away` while it is well out of view, so CSS can hold its endless animations (see chrome.css). */
export function usePauseAway(ref: RefObject<HTMLElement>) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver((entries) => el.toggleAttribute('data-away', !entries[entries.length - 1].isIntersecting), { rootMargin: '120px 0px' });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
}
