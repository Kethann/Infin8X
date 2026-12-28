import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { projects } from '../content/projects';
import { work, accentVar } from '../content/sections';
import { TransitionLink } from '../components/PageTransition';
import { Chapter } from '../components/Chapter';
import { Icon } from '../components/Icon';
import { ProjectCover } from './ProjectCover';
import { WorkReel } from './WorkReel';
import { AppDock } from '../components/AppDock';
import { useReducedMotion } from '../lib/useReducedMotion';

const WIDE = '(min-width: 960px)';
/** How long each project stays open before another one takes over (the swing itself lives in WorkReel.tsx). */
const TURN_MS = 3400;

export function Projects() {
  const list = projects;
  const [activeSlug, setActive] = useState<string | undefined>(list[0]?.slug);
  const reduced = useReducedMotion();
  const [inView, setInView] = useState(false);
  const splitRef = useRef<HTMLDivElement>(null);
  // Projects still to be shown this round: random order, but everyone gets a turn before anyone repeats.
  const bag = useRef<string[]>([]);
  // Manual inspection holds the chosen project until the pointer/focus leaves.
  const [hovered, setHovered] = useState<string | null>(null);
  const focusOn = useCallback((slug: string) => { setActive(slug); setHovered(slug); }, []);
  const [wide, setWide] = useState(() => window.matchMedia(WIDE).matches);
  useEffect(() => {
    const m = window.matchMedia(WIDE);
    const on = () => setWide(m.matches);
    m.addEventListener('change', on); return () => m.removeEventListener('change', on);
  }, []);
  useEffect(() => {
    const el = splitRef.current;
    if (!wide || !el) { setInView(false); return; }
    const observer = new IntersectionObserver(entries => setInView(entries[entries.length - 1].isIntersecting), { threshold: 0.2 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [wide]);
  useEffect(() => {
    if (!wide || !inView || reduced || hovered || list.length < 2) return;
    let timer = 0;
    const next = () => {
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
  }, [wide, inView, reduced, hovered, list, activeSlug]);
  const active = list.find((p) => p.slug === activeSlug) ?? list[0];
  const turn = (by: number) => { const i = list.findIndex((p) => p.slug === active?.slug); focusOn(list[(i + by + list.length) % list.length].slug); };
  const expanded = hovered ?? (reduced ? null : active?.slug);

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
          <div className="reel" data-reveal onMouseLeave={e => { if (!e.currentTarget.querySelector('a:focus-visible')) setHovered(null); }}
            onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null) && !e.currentTarget.matches(':hover')) setHovered(null); }}>
            {!wide && (
              <div className="work-gallery">
                <p className="work-gallery__hint"><span aria-hidden="true" />{work.galleryHint}<Icon name="arrow" size={14} /></p>
                <ol className="work-gallery__grid">
                  {list.map((p, i) => (
                    <li key={p.slug} className="work-gallery__item" style={{ '--c': accentVar(p.accent) } as CSSProperties}>
                      <TransitionLink to={`/work/${p.slug}`} className="work-gallery__link" aria-label={`${p.title}: ${work.projectLink}`}>
                        <div className="work-gallery__frame">
                          <ProjectCover accent={p.accent} label={p.title} slug={p.slug}
                            src={i % 4 === 1 || (i % 4 === 0 && i === list.length - 1) ? p.cover : (p.coverTablet ?? p.cover)} />
                          <span className="work-gallery__open" aria-hidden="true"><Icon name="arrow" size={17} /></span>
                        </div>
                        <div className="work-gallery__caption">
                          <h3 className="work-gallery__name">{p.name}</h3>
                          <p className="work-gallery__discipline">{p.discipline}</p>
                        </div>
                      </TransitionLink>
                    </li>
                  ))}
                </ol>
              </div>
            )}
            {/* every project's details share one place and dissolve into each other; only the current one can be reached */}
            {wide && active && <div className="reel__infos" onMouseEnter={() => focusOn(active.slug)} onFocus={() => focusOn(active.slug)}>
              {list.map((p) => (
                <div key={p.slug} className={`reel__info${p.slug === active.slug ? ' is-current' : ''}`} aria-hidden={p.slug !== active.slug}
                  style={{ '--c': accentVar(p.accent) } as CSSProperties}>
                  <div className="reel__head">
                    <p className="reel__cat"><i aria-hidden="true" />{p.discipline}</p>
                    <h3 className="reel__title">{p.name}</h3>
                  </div>
                  <div className="reel__body">
                    <p className="reel__summary">{p.summary}</p>
                    <ul className="reel__tags">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
                    <div className="reel__ctas">
                      <TransitionLink to={`/work/${p.slug}`} className="reel__cta">{work.projectLink} <Icon name="arrow" size={16} /></TransitionLink>
                      {p.url && <a href={p.url} className="reel__cta reel__cta--quiet" target="_blank" rel="noopener noreferrer" aria-label={`${work.liveLink}: ${p.name} (opens in a new tab)`}>{work.liveLink}</a>}
                    </div>
                  </div>
                </div>
              ))}
              {list.length > 1 && <div className="reel__nav">
                <button type="button" aria-label={work.previous} onClick={() => turn(-1)}><Icon name="down" size={18} /></button>
                <button type="button" aria-label={work.next} onClick={() => turn(1)}><Icon name="down" size={18} /></button>
              </div>}
            </div>}
            {wide && active && (
              <div className="reel__stage" ref={splitRef}>
                <WorkReel list={list} expanded={expanded} manual={hovered !== null} reduced={reduced} onPick={focusOn} />
              </div>
            )}
          </div>
        )}
        <div className="work__all"><TransitionLink to="/work" className="btn btn--ghost">{work.allLink} <Icon name="arrow" size={15} /></TransitionLink></div>
        <AppDock />
      </div>
    </section>
  );
}
