import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { projects } from '../content/projects';
import { work, accentVar } from '../content/sections';
import { TransitionLink } from '../components/PageTransition';
import { Chapter } from '../components/Chapter';
import { Icon } from '../components/Icon';
import { WorkReel } from './WorkReel';
import { AppDock } from '../components/AppDock';
import { isTouch } from '../lib/env';
import { useReducedMotion } from '../lib/useReducedMotion';

/** Three columns of tiles from here up, a two-column collage on phones; the details move beside the screen at SIDE. */
const WIDE = '(min-width: 600px)', SIDE = '(min-width: 960px)';
/** How long each project stays open before another one takes over (the swing itself lives in WorkReel.tsx). */
const TURN_MS = 2600;
/** On touch screens nothing "leaves" a chosen project: the slideshow picks up again after this long. */
const TOUCH_HOLD_MS = 7000;

function useMedia(query: string) {
  const [on, setOn] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query), update = () => setOn(m.matches);
    update(); m.addEventListener('change', update); return () => m.removeEventListener('change', update);
  }, [query]);
  return on;
}

export function Projects() {
  const list = projects;
  const [activeSlug, setActive] = useState<string | undefined>(list[0]?.slug);
  const reduced = useReducedMotion();
  const wide = useMedia(WIDE), side = useMedia(SIDE);
  const [inView, setInView] = useState(false);
  const splitRef = useRef<HTMLDivElement>(null);
  // Projects still to be shown this round: random order, but everyone gets a turn before anyone repeats.
  const bag = useRef<string[]>([]);
  // Manual inspection holds the chosen project until the pointer/focus leaves.
  const [hovered, setHovered] = useState<string | null>(null);
  const release = useRef(0);
  const focusOn = useCallback((slug: string) => {
    setActive(slug); setHovered(slug);
    window.clearTimeout(release.current);
    if (isTouch()) release.current = window.setTimeout(() => setHovered(null), TOUCH_HOLD_MS);
  }, []);
  useEffect(() => () => window.clearTimeout(release.current), []);
  useEffect(() => {
    const el = splitRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(entries => setInView(entries[entries.length - 1].isIntersecting), { threshold: 0.2 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [side]);
  const running = inView && !reduced && !hovered && list.length > 1;
  useEffect(() => {
    if (!running) return;
    let timer = 0;
    const next = () => {
      // phones: in order, the same way a swipe goes
      if (!wide) { setActive(slug => list[(list.findIndex(p => p.slug === slug) + 1) % list.length].slug); return; }
      let left = bag.current.filter(slug => slug !== activeSlug);
      if (!left.length) left = list.map(p => p.slug).filter(slug => slug !== activeSlug);
      const pick = left[Math.floor(Math.random() * left.length)];
      bag.current = left.filter(slug => slug !== pick);
      setActive(pick);
    };
    const schedule = () => {
      window.clearTimeout(timer);
      if (!document.hidden) timer = window.setTimeout(next, TURN_MS);
    };
    schedule();
    document.addEventListener('visibilitychange', schedule);
    return () => { window.clearTimeout(timer); document.removeEventListener('visibilitychange', schedule); };
  }, [running, list, activeSlug, wide]);
  const active = list.find((p) => p.slug === activeSlug) ?? list[0];
  const turn = (by: number) => { const i = list.findIndex((p) => p.slug === active?.slug); focusOn(list[(i + by + list.length) % list.length].slug); };
  // one project is always the big one, also when the visitor's device asks for no motion (it then changes without the swing)
  const expanded = hovered ?? active?.slug ?? null;

  /* every project's details share one place and dissolve into each other; only the current one can be reached */
  const infos = active && <div key="infos" className="reel__infos" onPointerEnter={(e) => { if (e.pointerType !== 'touch') focusOn(active.slug); }}
    onFocus={(e) => { if (e.target.matches(':focus-visible')) focusOn(active.slug); }}>
    {/* phones go without the lines and arrows (on request): a tap or a sideways swipe turns to another project */}
    {wide && list.length > 1 && <div className="reel__nav">
      {/* one line per project; the current one fills while it is open */}
      <div className="reel__steps" data-run={running || undefined} style={{ '--turn': `${TURN_MS}ms` } as CSSProperties}>
        {list.map((p) => <button key={p.slug} type="button" aria-label={`${work.show} ${p.name}`} aria-current={p.slug === active.slug || undefined}
          style={{ '--c': accentVar(p.accent) } as CSSProperties} onClick={() => focusOn(p.slug)}><i /></button>)}
      </div>
      <button type="button" className="reel__turn" aria-label={work.previous} onClick={() => turn(-1)}><Icon name="down" size={18} /></button>
      <button type="button" className="reel__turn" aria-label={work.next} onClick={() => turn(1)}><Icon name="down" size={18} /></button>
    </div>}
    {list.map((p) => (
      <div key={p.slug} className={`reel__info${p.slug === active.slug ? ' is-current' : ''}`} aria-hidden={p.slug !== active.slug}
        style={{ '--c': accentVar(p.accent) } as CSSProperties}>
        <div className="reel__head">
          <p className="reel__cat"><i aria-hidden="true" />{p.discipline}</p>
          <h3 className="reel__title">{p.name}</h3>
        </div>
        <div className="reel__body">
          <p className="reel__hook">{p.hook}</p>
          <p className="reel__summary">{p.summary}</p>
          <div className="reel__ctas">
            <TransitionLink to={`/work/${p.slug}`} className="pill" aria-label={`${work.projectLink}: ${p.name}`}>{work.projectLink}<span className="pill__chip" aria-hidden="true"><Icon name="arrow" size={16} /></span></TransitionLink>
            {p.url && <a href={p.url} className="pill pill--quiet" target="_blank" rel="noopener noreferrer" aria-label={`${work.liveLink}: ${p.name} (opens in a new tab)`}><Icon name="globe" size={17} />{work.liveLink}</a>}
          </div>
        </div>
      </div>
    ))}
  </div>;
  const stage = active && (
    <div key="stage" className="reel__stage" ref={splitRef}>
      <WorkReel list={list} collage={!wide} columns={3} expanded={expanded} manual={hovered !== null} reduced={reduced} onPick={focusOn} onSwipe={turn} />
    </div>
  );

  return (
    <section id="projects" className="section work" data-chapter="projects" data-chapter-label="Work"
      style={{ '--section-accent': accentVar(work.accent) } as CSSProperties} aria-labelledby="projects-h">
      <div className="page">
        <div className="work__head">
          <Chapter id="projects" titleId="projects-h" title={work.title} lead={work.lead} script="lead" hideTitle />

        </div>

        {list.length === 0 ? (
          <div className="work__empty"><h3>{work.empty}</h3></div>
        ) : (
          <div className="reel" data-reveal onPointerLeave={e => { if (e.pointerType !== 'touch' && !e.currentTarget.querySelector(':focus-visible')) setHovered(null); }}
            onBlur={(e) => { if (!isTouch() && !e.currentTarget.contains(e.relatedTarget as Node | null) && !e.currentTarget.matches(':hover')) setHovered(null); }}>
            {side ? <>{infos}{stage}</> : <>{stage}{infos}</>}
          </div>
        )}
        <div className="work__all"><TransitionLink to="/work" className="btn btn--ghost">{work.allLink} <Icon name="arrow" size={15} /></TransitionLink></div>
        <AppDock />
      </div>
    </section>
  );
}
