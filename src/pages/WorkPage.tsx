import { useEffect } from 'react';
import { Icon } from '../components/Icon';
import { TransitionLink } from '../components/PageTransition';
import { serviceCopy, workCopy, workDetails, workTheme } from '../content/workDetails';
import '../styles/work-pages.css';

export function WorkPage({ service }: { service?: string }) {
  const copy = service ? serviceCopy[service] : undefined;
  const list = service ? workDetails.filter(p => p.services.includes(service)) : workDetails;
  useEffect(() => { document.title = `${copy?.title ?? 'Work'} | Infin8X`; }, [copy]);
  if (service && !copy) return <section className="page work-page"><h1>{workCopy.notFoundService}</h1><p className="work-page__lost">{workCopy.unavailableText}</p><TransitionLink to="/work" className="pill">{workCopy.browse}<span className="pill__chip" aria-hidden="true"><Icon name="arrow" size={16} /></span></TransitionLink></section>;
  return <section className="page work-page" data-chapter="projects" data-chapter-label={copy?.title ?? workCopy.all} style={workTheme(service)} aria-labelledby="work-title">
    <div className="work-page__crumb"><TransitionLink to="/">Home</TransitionLink><span>/</span><span>{copy?.title ?? 'Selected work'}</span></div>
    <header className="work-page__header"><div><p className="work-page__eyebrow">{service ? 'What we do' : 'Our work'}</p><h1 id="work-title">{copy?.title ?? <>Ideas made<br /><em>real.</em></>}</h1></div><div className="work-page__intro"><p>{copy?.intro ?? 'Websites to wander through, apps that earn their keep and logos that make an entrance. Pick one and look inside.'}</p><span className="work-page__count">{list.length} {list.length === 1 ? 'project' : 'projects'} to explore</span></div></header>
    <nav className="work-filters" aria-label="Work by service"><TransitionLink to="/work" aria-current={!service ? 'page' : undefined}>All work <span>{workDetails.length}</span></TransitionLink>{Object.entries(serviceCopy).map(([slug,s]) => <TransitionLink key={slug} to={`/services/${slug}`} aria-current={service === slug ? 'page' : undefined}>{s.title}<span>{workDetails.filter(p => p.services.includes(slug)).length}</span></TransitionLink>)}</nav>
    <div className="work-cards">{list.map((p,i) => <TransitionLink key={p.slug} to={`/work/${p.slug}`} className="work-card" aria-label={`Look inside: ${p.name}`}>
      <div className={`work-card__image ${p.cover?.endsWith('.svg') ? 'work-card__image--logo' : ''}`}>{p.cover ? <img src={p.cover} alt={`${p.name} — ${p.cover.endsWith('.svg') ? 'app identity' : 'original project screenshot'}`} loading={i > 1 ? 'lazy' : 'eager'} width={1280} height={800} /> : <div className="work-card__type"><span>{p.slug === 'panda-assistant' ? 'KA / PANDA' : 'KAAYA / STAFF'}</span><span>{p.type}</span></div>}<span className="work-card__badge">{p.sample ? 'Try it yourself' : p.recording ? 'Watch it in use' : p.services.includes('motion-branding') ? 'Logo & opening' : p.media?.[0]?.mobile ? 'Android app' : 'Live website'}</span></div>
      <div className="work-card__copy"><div className="work-card__meta"><p className="work-page__eyebrow">{p.type}</p></div><h2>{p.name}</h2><p className="work-card__hook">{p.hook}</p><p>{p.summary}</p><span className="work-card__cta">Look inside <span className="pill__chip" aria-hidden="true"><Icon name="arrow" size={16} /></span></span></div>
    </TransitionLink>)}</div>
    <div className="work-page__contact"><div><h2>{workCopy.ask}</h2><p>{workCopy.askText}</p></div><TransitionLink className="pill" to="/#contact">{workCopy.contact}<span className="pill__chip" aria-hidden="true"><Icon name="arrow" size={16} /></span></TransitionLink></div>
  </section>;
}
