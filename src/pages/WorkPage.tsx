import { useEffect } from 'react';
import { TransitionLink } from '../components/PageTransition';
import { serviceCopy, workCopy, workDetails, workTheme } from '../content/workDetails';
import '../styles/work-pages.css';

export function WorkPage({ service }: { service?: string }) {
  const copy = service ? serviceCopy[service] : undefined;
  const list = service ? workDetails.filter(p => p.services.includes(service)) : workDetails;
  useEffect(() => { document.title = `${copy?.title ?? 'Work'} | Infin8X`; }, [copy]);
  if (service && !copy) return <section className="page work-page"><h1>{workCopy.notFoundService}</h1><TransitionLink to="/work">{workCopy.back}</TransitionLink></section>;
  return <section className="page work-page" data-chapter="projects" data-chapter-label={copy?.title ?? workCopy.all} style={workTheme(service)} aria-labelledby="work-title">
    <div className="work-page__crumb"><TransitionLink to="/">Home</TransitionLink><span>/</span><span>{copy?.title ?? 'Selected work'}</span></div>
    <header className="work-page__header"><div><p className="work-page__eyebrow">INFIN8X / SELECTED WORK</p><h1 id="work-title">{copy?.title ?? <>Ideas made<br /><em>real.</em></>}</h1></div><div className="work-page__intro"><p>{copy?.intro ?? 'Websites you can explore. Software built around real tasks. Identities that move. Take a closer look at what we made, and how it works.'}</p><span className="work-page__count">{String(list.length).padStart(2, '0')} projects / {service ? 'Selected service' : 'Five disciplines'}</span></div></header>
    <nav className="work-filters" aria-label="Work by service"><TransitionLink to="/work" aria-current={!service ? 'page' : undefined}>All work <span>{workDetails.length}</span></TransitionLink>{Object.entries(serviceCopy).map(([slug,s]) => <TransitionLink key={slug} to={`/services/${slug}`} aria-current={service === slug ? 'page' : undefined}>{s.title}<span>{workDetails.filter(p => p.services.includes(slug)).length}</span></TransitionLink>)}</nav>
    <div className="work-cards">{list.map((p,i) => <TransitionLink key={p.slug} to={`/work/${p.slug}`} className="work-card" aria-label={`Explore ${p.name}`}>
      <div className={`work-card__image ${p.cover?.endsWith('.svg') ? 'work-card__image--logo' : ''}`}>{p.cover ? <img src={p.cover} alt={`${p.name} — ${p.cover.endsWith('.svg') ? 'app identity' : 'original project screenshot'}`} loading={i > 1 ? 'lazy' : 'eager'} width={1280} height={800} /> : <div className="work-card__type"><span>{p.slug === 'panda-assistant' ? 'KA / PANDA' : 'KAAYA / STAFF'}</span><span>{p.type}</span></div>}<span className="work-card__badge">{p.sample ? 'Interactive sample dashboard' : p.recording ? '↗ Watch the experience' : p.media ? 'View the real screens' : 'Project breakdown'}</span><span className="work-card__arrow" aria-hidden="true">↗</span></div>
      <div className="work-card__copy"><div className="work-card__meta"><p className="work-page__eyebrow">{p.type}</p><span>{String(i+1).padStart(2,'0')}</span></div><h2>{p.name}</h2><p>{p.summary}</p><span className="work-card__cta">Explore project <span aria-hidden="true">↗</span></span></div>
    </TransitionLink>)}</div>
    <div className="work-page__contact"><div><p className="work-page__eyebrow">YOUR NEXT CHAPTER</p><h2>Something in mind?</h2></div><TransitionLink className="btn btn--ghost" to="/#contact">Let’s make it happen ↗</TransitionLink></div>
  </section>;
}
