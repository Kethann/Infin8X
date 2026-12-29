import { lazy, Suspense, useEffect, useLayoutEffect } from 'react';
import { Route, Switch, useLocation } from 'wouter';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { Home } from './pages/Home';
import { WorkPage } from './pages/WorkPage';
import { WorkDetail } from './pages/WorkDetail';
import { DebugOverlay } from './pages/DebugOverlay';
const SkillsPage = lazy(() => import('./pages/SkillsPage'));
import { Nav } from './components/Nav';
import { Footer } from './components/Footer';
import { Wipe, takePendingSection } from './components/PageTransition';
import { UpdateNotice } from './components/UpdateNotice';
import { PrismFlow } from './components/PrismFlow';
import { trackChapters } from './lib/chapters';
import { useReducedMotion } from './lib/useReducedMotion';
import { hasDebug, isTouch, isLowEnd } from './lib/env';

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;

function useSmoothScroll(reduced: boolean) {
  useEffect(() => {
    // Wheel smoothing is inexpensive and independent of WebGL support. Touch keeps native momentum.
    const scroll = !reduced && !isTouch() ? new Lenis({
      lerp: 0.085, wheelMultiplier: 0.95, smoothWheel: true, syncTouch: false,
      prevent: (node) => !!node.closest('#mobile-menu, textarea, [data-lenis-prevent]'),
    }) : null;
    lenis = scroll;
    scroll?.on('scroll', ScrollTrigger.update);
    const raf = (t: number) => scroll?.raf(t * 1000);
    if (scroll) gsap.ticker.add(raf);
    // Let an open menu stop an in-flight wheel glide as well as native scrolling.
    const lock = () => { if (document.body.style.overflow === 'hidden') scroll?.stop(); else scroll?.start(); };
    const observer = scroll ? new MutationObserver(lock) : null;
    observer?.observe(document.body, { attributes: true, attributeFilter: ['style'] });
    lock();
    let anchorFrame = 0;
    // Same-page links glide on phones too. Cross-page links keep their existing route transition.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[href]');
      if (!a || a.hasAttribute('download') || (a.target && a.target !== '_self')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
      let id: string;
      try { id = decodeURIComponent(url.hash.slice(1)); } catch { return; }
      e.preventDefault();                                   // never let the browser write #section into the address bar
      cancelAnimationFrame(anchorFrame);
      // the home sections mount one by one: if the target is not there yet, wait for it (up to 8 s) and then glide to it
      const t0 = performance.now();
      const go = () => {
        const target = document.getElementById(id);
        if (!target) { if (performance.now() - t0 < 8000) anchorFrame = requestAnimationFrame(go); return; }
        window.dispatchEvent(new Event('infin8x:skip-intro'));
        anchorFrame = requestAnimationFrame(() => {
        const instant = reduced || id === 'main';
        if (scroll) { scroll.resize(); scroll.scrollTo(target, { offset: -jumpRoom(target), immediate: instant, duration: 1.05 }); }
        else window.scrollTo({ top: target.getBoundingClientRect().top + scrollY - jumpRoom(target), behavior: instant ? 'auto' : 'smooth' });
        // keep the address bar clean: a leftover #section would make the next refresh skip the intro and jump there
        target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true });
        });
      };
      go();
    };
    document.addEventListener('click', onClick);
    return () => {
      cancelAnimationFrame(anchorFrame); observer?.disconnect(); gsap.ticker.remove(raf);
      scroll?.destroy(); lenis = null; document.removeEventListener('click', onClick);
    };
  }, [reduced]);
}

/**
 * Reveals: elements marked `data-reveal` get `.is-in` once they cross the bottom tenth of the viewport; the
 * entrance itself is CSS (blur → sharp, rise, expo-out). `data-reveal="words"` resolves word by word and
 * `data-reveal="draw"` draws its light lines. Never hides content on reduced-motion or low-power devices.
 */
function useReveals(key: string, reduced: boolean) {
  // the class that hides not-yet-revealed elements is set before the first paint and stays across route changes:
  // removing and re-adding it per route let each new page paint fully visible, then snap hidden and animate in
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (reduced || isLowEnd()) { root.classList.remove('motion'); return; }
    root.classList.add('motion');
    return () => root.classList.remove('motion');
  }, [reduced]);
  useEffect(() => {
    if (reduced || isLowEnd()) return;
    const proxy = new WeakMap<Element, HTMLElement>();
    const io = new IntersectionObserver((entries) => {
      let n = 0;
      for (const e of entries) {
        // a section name starts clipped to nothing, and an element clipped to nothing can read as "not visible" and never
        // reveal: its header is watched instead and the name follows it
        const el = (proxy.get(e.target as HTMLElement) ?? e.target) as HTMLElement;
        if (el.classList.contains('is-in')) { io.unobserve(e.target); continue; }
        // already scrolled past (deep link, nav jump, fast fling): show it at once, never leave it hidden
        if (!e.isIntersecting && e.boundingClientRect.bottom > 0) continue;
        el.style.setProperty('--rd', `${Math.min(n++, 6) * 70}ms`);
        el.classList.add('is-in');
        io.unobserve(e.target);
      }
    }, { rootMargin: '0px 0px -9% 0px' });
    const bind = () => document.querySelectorAll<HTMLElement>('.section [data-reveal]:not(.is-in), .footer [data-reveal]:not(.is-in)').forEach((el) => {
      const head = el.classList.contains('chapter__ghost') ? el.parentElement : null;
      if (head) proxy.set(head, el);
      io.observe(head ?? el);
    });
    bind();
    const mo = new MutationObserver(bind);
    mo.observe(document.getElementById('main') ?? document.body, { childList: true, subtree: true });
    window.addEventListener('infin8x:sections-ready', bind);
    return () => {
      io.disconnect(); mo.disconnect(); window.removeEventListener('infin8x:sections-ready', bind);
    };
  }, [key, reduced]);
}

/** One delegated listener gives every `[data-light]` surface a soft light that follows the mouse. */
function usePointerLight(reduced: boolean) {
  useEffect(() => {
    if (reduced || isLowEnd() || isTouch()) return;
    let raf = 0, target: HTMLElement | null = null, x = 0, y = 0;
    const move = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>('[data-light]');
      if (!el) return;
      const r = el.getBoundingClientRect();
      target = el; x = e.clientX - r.left; y = e.clientY - r.top;
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; target?.style.setProperty('--mx', `${x}px`); target?.style.setProperty('--my', `${y}px`); });
    };
    document.addEventListener('pointermove', move, { passive: true });
    return () => { document.removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, [reduced]);
}

function useChapterTracking(key: string) {
  useEffect(() => trackChapters(), [key]);
}

/** Glass catches the light as it moves through the viewport: sets --ly (0 top → 1 bottom) on visible glass. */
function useGlassLight(reduced: boolean) {
  useEffect(() => {
    if (reduced || isLowEnd() || isTouch()) return;
    let raf = 0, dirty = true, y = scrollY;
    let surfaces: { el: HTMLElement; top: number; height: number; fixed: boolean; last: string }[] = [];
    const tick = () => {
      raf = 0;
      if (document.hidden) return;
      const vh = innerHeight;
      // positions are read when the page changes, not while it scrolls: a read on every frame forced the browser to
      // work out the page's styles several times per frame
      if (dirty) {
        dirty = false;
        surfaces = Array.from(document.querySelectorAll<HTMLElement>('.glass, .nav__bar'), el => {
          const r = el.getBoundingClientRect(), fixed = !!el.closest('.nav, dialog');
          return { el, top: fixed ? r.top : r.top + y, height: r.height, fixed, last: '' };
        });
      }
      surfaces.forEach((s) => {
        const top = s.fixed ? s.top : s.top - y;
        if (top + s.height < 0 || top > vh) return;
        const ly = ((top + s.height / 2) / vh).toFixed(2);
        if (ly !== s.last) { s.last = ly; s.el.style.setProperty('--ly', ly); }
      });
    };
    // the scroll offset is read as the event arrives, before anything writes styles in this frame
    const on = () => { y = scrollY; if (!raf) raf = requestAnimationFrame(tick); };
    const measure = () => { dirty = true; on(); };
    const ro = new ResizeObserver(measure); ro.observe(document.body);
    const mo = new MutationObserver(measure); mo.observe(document.getElementById('main') ?? document.body, { childList: true, subtree: true });
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', measure); on();
    return () => { ro.disconnect(); mo.disconnect(); removeEventListener('scroll', on); removeEventListener('resize', measure); cancelAnimationFrame(raf); };
  }, [reduced]);
}

/** Room left above a section when jumping to it, so its large name lands below the fixed nav (and the top fade). */
const jumpRoom = (el: Element) => parseFloat(getComputedStyle(el).scrollMarginTop) || 0;

export function App() {
  const [loc] = useLocation();
  const reduced = useReducedMotion();
  useSmoothScroll(reduced);
  useReveals(loc, reduced);
  useGlassLight(reduced);
  usePointerLight(reduced);
  useChapterTracking(loc);
  useEffect(() => {
    // A route change cancels any remaining wheel momentum from the previous page.
    window.scrollTo(0, 0);
    lenis?.scrollTo(0, { immediate: true, force: true });
    if (isTouch()) document.documentElement.classList.add('touch');
    if (isLowEnd()) document.documentElement.classList.add('lowend');
    if (loc === '/') document.title = 'Infin8X: Turning ideas into digital reality';
    // Arriving at a section (a link from another page, or a shared `/#contact` link): wait only until that section has
    // mounted (home mounts its sections one by one), finish the intro (it would play off screen), then jump to it.
    const hash = loc === '/' ? takePendingSection() ?? (location.hash.length > 1 ? location.hash : null) : null;
    if (hash && /^#[\w-]+$/.test(hash)) {
      let raf = 0; const t0 = performance.now();
      const tryJump = () => {
        const el = document.querySelector<HTMLElement>(hash);
        if (!el || !document.querySelector('.home__sections.is-ready')) { if (performance.now() - t0 < 8000) raf = requestAnimationFrame(tryJump); return; }
        window.dispatchEvent(new Event('infin8x:skip-intro'));
        raf = requestAnimationFrame(() => {
          // The complete Home layout must update Lenis's cached limits before a deep jump.
          lenis?.resize();
          if (lenis) lenis.scrollTo(el, { immediate: true, force: true, offset: -jumpRoom(el) });
          else window.scrollTo(0, el.getBoundingClientRect().top + scrollY - jumpRoom(el));
          el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true });
          history.replaceState(null, '', location.pathname + location.search);
        });
      };
      raf = requestAnimationFrame(tryJump);
      return () => cancelAnimationFrame(raf);
    }
  }, [loc]);
  if (hasDebug()) return <DebugOverlay />;
  const home = loc === '/';
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <PrismFlow key={loc} home={home} />
      <Nav home={home} />
      <main id="main" tabIndex={-1}>
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/skills"><Suspense fallback={<div className="skills-page" />}><SkillsPage /></Suspense></Route>
          <Route path="/work"><WorkPage /></Route>
          <Route path="/services/:service">{(p) => <WorkPage key={p.service} service={p.service} />}</Route>
          <Route path="/work/:slug">{(p) => <WorkDetail key={p.slug} slug={p.slug} />}</Route>
          <Route><section className="section page case"><h1>Page not found</h1><a className="link-arrow" href="/">← Back home</a></section></Route>
        </Switch>
      </main>
      <Footer />
      <Wipe />
      <UpdateNotice />
    </>
  );
}
