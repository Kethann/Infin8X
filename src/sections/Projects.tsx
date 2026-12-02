import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { projects } from '../content/projects';
import { work, accentVar } from '../content/sections';
import { TransitionLink } from '../components/PageTransition';
import { Chapter } from '../components/Chapter';
import { Icon } from '../components/Icon';
import { ProjectCover } from './ProjectCover';
import { AppDock } from '../components/AppDock';
import { useReducedMotion } from '../lib/useReducedMotion';

const WIDE = '(min-width: 960px)';
export function Projects() {
  const list = projects;
  const [activeSlug, setActive] = useState<string | undefined>(list[0]?.slug);
  const reduced = useReducedMotion();
  const [inView, setInView] = useState(false);
  const splitRef = useRef<HTMLDivElement>(null);
  // Manual inspection holds the chosen project until the pointer/focus leaves.
  const [hovered, setHovered] = useState<string | null>(null);
  const focusOn = (slug: string) => { setActive(slug); setHovered(slug); };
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
    const schedule = () => {
      window.clearInterval(timer);
      if (!document.hidden) timer = window.setInterval(() => {
        setActive(current => list[(list.findIndex(p => p.slug === current) + 1) % list.length].slug);
      }, 2000);
    };
    schedule();
    document.addEventListener('visibilitychange', schedule);
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', schedule); };
  }, [wide, inView, reduced, hovered, list]);
  const active = list.find((p) => p.slug === activeSlug) ?? list[0];
  const expanded = hovered ?? (reduced ? null : active?.slug);
  // Every website stays inside the same frame as the collection grows.
  const columns = Math.max(1, Math.ceil(Math.sqrt(list.length)));
  const rows = Math.max(1, Math.ceil(list.length / columns));
  const expandedIndex = list.findIndex(p => p.slug === expanded);
  const tracks = (count: number, selected: number) => Array.from({ length: count }, (_, i) =>
    `minmax(0, ${i === selected ? 3 : 1}fr)`).join(' ');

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
          <div className="reel" data-reveal onMouseLeave={e => { if (!e.currentTarget.querySelector('a:focus')) setHovered(null); }}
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
                            src={i % 4 === 1 ? p.cover : (p.coverTablet ?? p.cover)} />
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
            {wide && active && <div className="reel__info" key={active.slug} style={{ '--c': accentVar(active.accent) } as CSSProperties}>
              <div className="reel__head">
                <p className="reel__cat"><i aria-hidden="true" />{active.discipline}</p>
                <h3 className="reel__title">{active.name}</h3>
              </div>
              <div className="reel__body">
                <p className="reel__summary">{active.summary}</p>
                <ul className="reel__tags">{active.tags.map((t) => <li key={t}>{t}</li>)}</ul>
                <TransitionLink to={`/work/${active.slug}`} className="reel__cta">{work.projectLink} <Icon name="arrow" size={16} /></TransitionLink>
              </div>
            </div>}
            {wide && active && (
              <div className="reel__stage">
                <div ref={splitRef} className={`reel__split${expanded ? ' has-focus' : ''}`} style={{
                  gridTemplateColumns: tracks(columns, expandedIndex < 0 ? -1 : expandedIndex % columns),
                  gridTemplateRows: tracks(rows, expandedIndex < 0 ? -1 : Math.floor(expandedIndex / columns)),
                }}>
                  {list.map((p, index) => (
                    <TransitionLink key={p.slug} to={`/work/${p.slug}`} aria-label={`${p.title}: view project`}
                      onFocus={() => focusOn(p.slug)}
                      className={`reel__slice${p.slug === expanded ? ' is-open' : ''}`} style={{ '--c': accentVar(p.accent), gridColumn: index === list.length - 1 ? `span ${columns * rows - list.length + 1}` : undefined } as CSSProperties}
                      onMouseEnter={() => focusOn(p.slug)}>
                      <span className="reel__slice-view"><ProjectCover accent={p.accent} label={p.title} slug={p.slug} src={p.cover} srcMobile={p.coverMobile} srcTablet={p.coverTablet} eager /></span>
                      <span className="reel__slice-tag">{p.name}</span>
                    </TransitionLink>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
        <AppDock />
      </div>
    </section>
  );
}
