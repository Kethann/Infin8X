import { TransitionLink } from '../components/PageTransition';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { canPlayIntro } from '../lib/env';
import { useReducedMotion } from '../lib/useReducedMotion';
import { brand } from '../content/site';
import { REVEAL, WordmarkReveal, createWordmarkReveal } from '../components/WordmarkReveal';
import { Icon } from '../components/Icon';

gsap.registerPlugin(ScrollTrigger);

/** The intro plays at twice its authored pace (all timings above stay relative to each other). */
const INTRO_SPEED = 2.5;

export function HeroIntro({ onIntroDone }: { onIntroDone?: () => void }) {
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);
  const glRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const skipRef = useRef(false);
  // a lost graphics context (phones drop them in background tabs) is rebuilt on a fresh canvas instead of leaving the flat logo
  const [attempt, setAttempt] = useState(0);
  const settledRef = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [rotationReady, setRotationReady] = useState(false);
  // the mode is known before the first paint, so the flat artwork never flashes before the 3D canvas takes over
  const [firstMode] = useState(() => (canPlayIntro() ? 'hero--artwork' : 'hero--lite'));

  useEffect(() => {
    const root = rootRef.current!, stage = stageRef.current!;
    const lite = !canPlayIntro();
    let disposed = false, visible = true, contextLost = false, raf = 0, last = performance.now();
    let backdrop: Awaited<ReturnType<typeof import('./artworkBackdrop').createArtworkBackdrop>> | undefined;
    const resume = attempt>0 && settledRef.current;   // the intro had already played: come back in its finished pose
    let heroScroll=0, frames=0, slowFrames=0, stuckFrames=0;
    let drag: {id:number;x:number;y:number} | null = null;
    setRotationReady(false);
    const copy = root.querySelectorAll('[data-reveal]');
    const wordmark=root.querySelector('.hero__brand')!;
    const drawWordmark=createWordmarkReveal(wordmark);
    const finish = () => {
      if (disposed) return;
      drawWordmark(REVEAL);
      gsap.set(wordmark,{clearProps:'opacity,transform'});
      settledRef.current = true; setPlaying(false); root.classList.add('is-settled'); onIntroDone?.();
      window.dispatchEvent(new CustomEvent('infin8x:intro-done'));
    };
    root.classList.remove('hero--lite', 'hero--artwork', 'hero--sculpture', 'hero--atmosphere');
    root.classList.add(lite || resume ? 'hero--lite' : 'hero--artwork');
    const applyExit = (progress:number, velocity:number) => {
      heroScroll=progress;
      backdrop?.scroll(heroScroll,velocity);
      root.style.setProperty('--hero-exit', progress.toFixed(4));
      const fade=Math.min(1,progress/0.85);
      root.style.setProperty('--hero-atmosphere-opacity', (1-fade*fade*(3-2*fade)).toFixed(4));
      window.dispatchEvent(new CustomEvent('infin8x:hero-progress', {detail:progress}));
    };
    // A refresh (resize, e.g. a phone's address bar returning as the page reaches the top) recomputes the progress
    // without calling onUpdate: apply it there too, or the hero stays lifted as if still scrolled.
    const exit = ScrollTrigger.create({ trigger: root, start: 'top top', end: 'bottom top', scrub: true,
      onUpdate: self => applyExit(self.progress, self.getVelocity()),
      onRefresh: self => applyExit(self.progress, 0),
    });
    const ctx = gsap.context(() => {}, root);
    skipRef.current = resume;
    root.classList.remove('hero--sculpture');
    if (!resume) { settledRef.current = false; root.classList.remove('is-settled'); }
    setPlaying(!reduced && !lite && !resume);
    const tick = (now: number) => {
      raf = 0;
      if (disposed || contextLost || !visible || document.hidden) return;
      const raw = Math.max(now-last, 0)/1000, dt = Math.min(raw, 0.05); last = now;
      // a device that cannot keep up gets fewer pixels, a step at a time; only one that still crawls after that gets the
      // flat logo (a few slow frames used to end the intro for good)
      if (!reduced && ++frames > 3 && frames < 600 && !root.classList.contains('is-settled')) {
        slowFrames = raw > 0.045 ? slowFrames + 1 : Math.max(0, slowFrames - 0.25);
        if (slowFrames >= 5) { slowFrames = 0; if (!backdrop?.lighten()) stuckFrames++; }
        if (stuckFrames >= 4 && raw > 0.15) { showFlat(); return; }
      }
      backdrop?.render(reduced ? 0 : now, dt);
      if (!reduced) raf = requestAnimationFrame(tick);
    };
    const updatePlayback = () => {
      cancelAnimationFrame(raf); raf = 0;
      if (disposed || contextLost) return;
      const active = visible && !document.hidden;
      tlRef.current?.paused(!active);
      if (!active || !backdrop) return;
      last = performance.now();
      if (reduced) backdrop.render(0, 0);
      else raf = requestAnimationFrame(tick);
    };
    // Safety nets so the page can never hang on the intro. They only count time the page is actually on screen: a link
    // opened in a background tab used to run out of time before anyone had looked at it.
    const guard = (limit: number, act: () => void) => {
      let seen = 0, before = performance.now();
      const timer = setInterval(() => {
        const now = performance.now();
        if (!document.hidden) seen += Math.min(now - before, 500);
        before = now;
        if (seen >= limit) { clearInterval(timer); act(); }
      }, 250);
      return timer;
    };
    let bootFailed = false;
    const bootFallback = () => {
      if (disposed || backdrop || contextLost) return;
      bootFailed = true; root.classList.remove('hero--artwork', 'hero--atmosphere', 'hero--sculpture'); root.classList.add('hero--lite');
      gsap.set(copy, {clearProps:'opacity,transform'}); finish();
    };
    // the files get 12 s (a light traces the ∞ meanwhile), then the graphics card gets 10 s to prepare
    let bootGuard = guard(12000, bootFallback);
    const loaded = () => { if (!bootFailed && !disposed) { clearInterval(bootGuard); bootGuard = guard(10000, bootFallback); } };
    const playGuard = () => guard(9000, () => { if (!disposed && !root.classList.contains('is-settled')) tlRef.current?.progress(1); });
    let playTimer: ReturnType<typeof setInterval> | undefined;
    if (lite) finish();
    else import('./artworkBackdrop').then(async ({createArtworkBackdrop}) => {
      if (disposed) return;
      const scene = await createArtworkBackdrop(glRef.current!, reduced, stage, loaded);
      if (disposed || contextLost || bootFailed) { scene.dispose(); return; }
      clearInterval(bootGuard);
      backdrop = scene;
      scene.scroll(heroScroll,0);
      setRotationReady(true);
      // Present the dark opening state before making the canvas the visible artwork.
      scene.render(reduced ? 0 : performance.now(), 0);
      root.classList.remove('hero--lite');
      root.classList.add('hero--artwork', 'hero--atmosphere', 'hero--sculpture');
      if (reduced || skipRef.current) {
        Object.assign(scene.state, {reveal:1, turn:1, sweep:1, aurora:1, trace:1, calm:1, rush:0, flash:0}); finish();
      } else ctx.add(() => {
        const tl = gsap.timeline({paused:true, onComplete:finish});
        // Incoming energy builds the white ribbon, then the colour ribbon as it is absorbed. The shared tween keeps
        // absorption and formation locked together, including seeking and repeat visits.
        const S = 1, st = scene.state;   // the full intro every visit (no shortened repeat)
        const formationDuration=4.8*S;
        // Give repeat visits a readable opening too. Zero starting velocity lets
        // the outer fibres emerge gently before their inward movement gathers pace.
        const openingDuration=1.35;
        tl.to(st, {aurora:1, duration:openingDuration, ease:'sine.inOut'}, 0)
          .to(st, {rush:1, duration:openingDuration*0.8, ease:'sine.inOut'}, openingDuration*0.2)
          .addLabel('absorb', openingDuration)
          .addLabel('formed', openingDuration+formationDuration)
          .to(st, {flash:0.45, duration:0.22*S, ease:'sine.out'}, 'absorb')
          .to(st, {flash:0, duration:0.9*S, ease:'sine.inOut'}, `absorb+=${0.22*S}`)
          .to(st, {reveal:1, duration:0.2*S, ease:'sine.out'}, 'absorb')
          .to(st, {trace:1, calm:1, duration:formationDuration, ease:'none'}, 'absorb')
          .to(st, {turn:1, duration:2.6*S, ease:'power2.out'}, 'absorb')
          .to(st, {sweep:1, duration:formationDuration, ease:'sine.inOut'}, 'absorb')
          .to(st, {rush:0, duration:1.1*S, ease:'sine.inOut'}, `formed-=${1.1*S}`);
        // The name opens while the last of the ∞ settles, from the 8 right under its crossing outwards. One tween draws the
        // letters, the 8 and the light together (WordmarkReveal.tsx), on the same timeline as the 3D logo.
        const W=1.8, wordmarkStart=tl.labels.formed-0.9*S, name={t:0};
        tl.addLabel('wordmark',wordmarkStart)
          .addLabel('wordmarkReady',wordmarkStart+REVEAL*W)
          .set(wordmark,{opacity:0},0)
          .set(wordmark,{opacity:1},'wordmark')
          .fromTo(name,{t:0},{t:REVEAL,duration:REVEAL*W,ease:'none',onUpdate:()=>drawWordmark(name.t)},'wordmark');
        tl.fromTo(copy,{opacity:0,y:14},{opacity:1,y:0,duration:0.7*S,stagger:0.1*S,ease:'power3.out'},wordmarkStart+0.8*W);
        tlRef.current=tl;
        tl.timeScale(INTRO_SPEED).play(0);
        playTimer = playGuard();
      });
      if (import.meta.env.DEV) (window as unknown as {__sculpture: unknown}).__sculpture = {scene, timeline:tlRef.current};
      updatePlayback();
    }).catch((error) => { if (!disposed) { console.warn('[hero] Using source artwork fallback', error); root.classList.add('hero--lite'); finish(); } });
    const resize = () => { if (contextLost) return; backdrop?.resize(); if (reduced) backdrop?.render(0, 0); };
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : undefined;
    ro?.observe(root); window.addEventListener('resize', resize);
    const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver((entries) => { visible = entries[entries.length - 1].isIntersecting; updatePlayback(); }) : undefined;
    io?.observe(root);
    const renderInteraction = () => { if (reduced && !contextLost) backdrop?.render(0,0); };
    const canRotate = () => !!backdrop && !contextLost && root.classList.contains('is-settled');
    const down = (event:PointerEvent) => {
      // drag-to-rotate is a mouse/pen nicety; on touch it would fight page scrolling, so phones skip it
      if (event.pointerType==='touch' || !canRotate() || drag || !event.isPrimary || event.button!==0 || (event.target as Element).closest('button')) return;
      if (event.pointerType === 'mouse') event.preventDefault();
      stage.focus({preventScroll:true});
      stage.setPointerCapture(event.pointerId);
      backdrop?.beginRotation();
      drag={id:event.pointerId,x:event.clientX,y:event.clientY};
      stage.classList.add('is-dragging');
    };
    const dragMove = (event:PointerEvent) => {
      if (!drag || event.pointerId!==drag.id) return;
      const radians=Math.PI*2/Math.max(stage.clientWidth,1);
      backdrop?.rotate((event.clientX-drag.x)*radians,(event.clientY-drag.y)*radians);
      drag.x=event.clientX; drag.y=event.clientY;
      renderInteraction();
    };
    const endDrag = (event:PointerEvent) => {
      if (!drag || event.pointerId!==drag.id) return;
      drag=null; stage.classList.remove('is-dragging');
      if (stage.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId);
      backdrop?.resetRotation();
      renderInteraction();
    };
    const reset = () => { if (canRotate()) { backdrop?.resetRotation(); renderInteraction(); } };
    const cancelInteraction = () => {
      if (drag) {
        const id=drag.id;drag=null;stage.classList.remove('is-dragging');
        if (stage.hasPointerCapture(id)) stage.releasePointerCapture(id);
      }
      reset();
    };
    const skipIntro = () => { skipRef.current = true; tlRef.current?.progress(1); };
    window.addEventListener('infin8x:skip-intro', skipIntro);
    const visibilityChange = () => { if (document.hidden) cancelInteraction(); updatePlayback(); };
    const canvas = glRef.current!;
    /** The flat logo, for good or until a lost context has been rebuilt. */
    const showFlat = () => {
      contextLost = true; clearInterval(bootGuard); clearInterval(playTimer); cancelAnimationFrame(raf); raf = 0;
      tlRef.current?.kill(); cancelInteraction();
      setRotationReady(false);
      root.classList.remove('hero--sculpture', 'hero--atmosphere');
      root.classList.add('hero--lite');
      gsap.set(copy, {clearProps:'opacity,transform'});
      finish();
    };
    const rebuild = () => { if (document.hidden) return; document.removeEventListener('visibilitychange', rebuild); if (!disposed) setAttempt((n) => n + 1); };
    const lostContext = () => {
      if (contextLost || disposed) return;
      const played = settledRef.current;
      if (attempt < 2 && !played) { contextLost = true; cancelAnimationFrame(raf); raf = 0; clearInterval(bootGuard); clearInterval(playTimer); tlRef.current?.kill(); }
      else showFlat();
      if (attempt < 2) { document.addEventListener('visibilitychange', rebuild); rebuild(); }
    };
    canvas.addEventListener('webglcontextlost', lostContext);
    const key = (event:KeyboardEvent) => {
      if (!canRotate() || event.target!==stage) return;
      const step=Math.PI/12*(event.shiftKey?3:1);
      const delta:Record<string,[number,number]>={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]};
      if (event.key==='Home') { event.preventDefault(); reset(); }
      else if (delta[event.key]) { event.preventDefault(); backdrop?.rotate(...delta[event.key]); renderInteraction(); }
    };
    const keyRelease = (event:KeyboardEvent) => {
      if (event.target===stage && ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) reset();
    };
    stage.addEventListener('pointerdown',down);
    stage.addEventListener('pointermove',dragMove);
    stage.addEventListener('pointerup',endDrag);
    stage.addEventListener('pointercancel',endDrag);
    stage.addEventListener('lostpointercapture',endDrag);
    stage.addEventListener('keydown',key);
    stage.addEventListener('keyup',keyRelease);
    stage.addEventListener('blur',cancelInteraction);
    window.addEventListener('blur',cancelInteraction);
    document.addEventListener('visibilitychange',visibilityChange);
    return () => {
      disposed = true; window.removeEventListener('infin8x:skip-intro', skipIntro); document.removeEventListener('visibilitychange', rebuild); clearInterval(bootGuard); clearInterval(playTimer); canvas.removeEventListener('webglcontextlost', lostContext); cancelAnimationFrame(raf); ctx.revert(); tlRef.current = null;
      gsap.killTweensOf(stage); backdrop?.dispose(); ro?.disconnect(); io?.disconnect(); window.removeEventListener('resize', resize); exit.kill();
      stage.removeEventListener('pointerdown',down); stage.removeEventListener('pointermove',dragMove);
      stage.removeEventListener('pointerup',endDrag); stage.removeEventListener('pointercancel',endDrag);
      stage.removeEventListener('lostpointercapture',endDrag); stage.removeEventListener('keydown',key);
      stage.removeEventListener('keyup',keyRelease);stage.removeEventListener('blur',cancelInteraction);
      window.removeEventListener('blur',cancelInteraction);document.removeEventListener('visibilitychange',visibilityChange);
      if (drag && stage.hasPointerCapture(drag.id)) stage.releasePointerCapture(drag.id);
      stage.classList.remove('is-dragging');
    };
  }, [onIntroDone, reduced, attempt]);

  return (
    <section ref={rootRef} id="top" className={`hero hero--exact ${firstMode}`} aria-label="Infin8X introduction">
      <canvas key={attempt} ref={glRef} className="hero__gl" aria-hidden="true" />
      {/* while the 3D logo is on its way: a light running along a thin ∞ (only appears if that takes a moment) */}
      <svg className="hero__loading" viewBox="0 0 200 80" fill="none" aria-hidden="true"><path pathLength="1" d="M100 40C122 14 138 8 156 8a32 32 0 010 64c-18 0-34-6-56-32S62 8 44 8a32 32 0 000 64c18 0 34-6 56-32z" /><path pathLength="1" d="M100 40C122 14 138 8 156 8a32 32 0 010 64c-18 0-34-6-56-32S62 8 44 8a32 32 0 000 64c18 0 34-6 56-32z" /></svg>
      <h1 className="sr-only">{brand.name}: {brand.coreLine}</h1>
      <div ref={stageRef} className="hero__artwork-stage" role="group" aria-label="Interactive 3D infinity logo" aria-describedby="logo-rotation-help" tabIndex={rotationReady && !playing ? 0 : -1}>
        <img className="hero__original" src="/brand/intro-v2/infinity-flat.webp" width="2787" height="936" alt="Infin8X infinity symbol" draggable={false} onError={event => {
          if (!event.currentTarget.src.endsWith('.png')) event.currentTarget.src = '/brand/infinity-extracted.png';
        }} />
        <span id="logo-rotation-help" className="sr-only">Drag to rotate through 360 degrees. On touch screens, drag horizontally to rotate or swipe vertically to scroll. Release to return to the original pose. Hold the arrow keys to turn, Shift for larger steps, and Home to return to the original pose.</span>
      </div>
      <div className="hero__details">
        <div className="hero__brand"><WordmarkReveal /></div>
        <p className="hero__tagline" data-reveal>{brand.coreLine}</p>
        <p className="hero__summary script-copy" data-reveal>{brand.servicesLine}</p>
        <div className="hero__ctas" data-reveal>
          <a className="btn btn--primary" href="#contact">{brand.projectCta}<span className="btn__chip" aria-hidden="true"><Icon name="arrow" size={15} /></span></a>
          <TransitionLink className="btn btn--ghost" to="/work">{brand.workCta}<span className="btn__chip" aria-hidden="true"><Icon name="down" size={15} /></span></TransitionLink>
        </div>
      </div>
    </section>
  );
}
