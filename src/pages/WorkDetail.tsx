import { useEffect, useState } from 'react';
import { TransitionLink } from '../components/PageTransition';
import { Icon } from '../components/Icon';
import { Lightbox } from '../components/Lightbox';
import { serviceCopy, workCopy, workDetails, workTheme } from '../content/workDetails';
import '../styles/work-pages.css';

const Chip = ({ icon = 'arrow' }: { icon?: string }) => <span className="pill__chip" aria-hidden="true"><Icon name={icon} size={16} /></span>;

export function WorkDetail({ slug }: { slug: string }) {
  const p = workDetails.find(p => p.slug === slug);
  const [shown, setShown] = useState<number | null>(null);
  useEffect(() => { document.title = `${p?.name ?? workCopy.unavailable} | Infin8X`; }, [p]);
  if (!p) return <section className="page work-page"><h1>{workCopy.unavailable}</h1><p className="work-page__lost">{workCopy.unavailableText}</p><TransitionLink to="/work" className="pill">{workCopy.browse}<Chip /></TransitionLink></section>;
  const media = p.media ?? [], phoneCover = media[0]?.mobile;
  const at = workDetails.indexOf(p), count = workDetails.length;
  const previous = workDetails[(at + count - 1) % count], next = workDetails[(at + 1) % count];
  const related = workDetails.filter(other => other !== p && other !== previous && other !== next && other.services.some(s => p.services.includes(s))).slice(0, 3);
  // the large picture under the title is the first screenshot: the gallery carries on from the second
  const coverIsFirst = !p.recording && media[0]?.src === p.cover;
  const rest = media.map((m, index) => ({ m, index })).slice(coverIsFirst ? 1 : 0);
  const host = p.url && new URL(p.url).host + new URL(p.url).pathname.replace(/\/$/, '');
  return <article className="page work-page work-detail" data-chapter="projects" data-chapter-label={p.name} style={workTheme(p.services[0])}>
    <nav className="work-page__crumb" aria-label="Breadcrumb"><TransitionLink to="/work">{workCopy.back}</TransitionLink><span aria-hidden="true">/</span><span aria-current="page">{p.name}</span></nav>
    <header className="work-page__header"><div><p className="work-page__eyebrow">{p.type}</p><h1>{p.name}</h1></div>
      <div className="work-page__intro"><p className="work-detail__hook">{p.hook}</p><p>{p.summary}</p>
        <div className="work-detail__cta">
          {p.demoUrl && <a className="pill" href={p.demoUrl}>{workCopy.demo}<Chip /></a>}
          {p.url && <a href={p.url} className={`pill ${p.demoUrl ? 'pill--quiet' : ''}`} target="_blank" rel="noopener noreferrer" aria-label={`${workCopy.original}: ${p.name} (opens in a new tab)`}>{p.demoUrl && <Icon name="globe" size={17} />}{workCopy.original}{!p.demoUrl && <Chip />}</a>}
          {rest.length > 0 && <a className={`pill ${p.demoUrl || p.url ? 'pill--quiet' : ''}`} href="#screens">{(p.demoUrl || p.url) && <Icon name="eye" size={17} />}{workCopy.screens}{!(p.demoUrl || p.url) && <Chip icon="down" />}</a>}
        </div></div></header>
    <dl className="work-facts">
      <div><dt>{workCopy.what}</dt><dd>{p.type}</dd></div>
      <div><dt>{workCopy.did}</dt><dd>{p.services.map(s => <TransitionLink key={s} to={`/services/${s}`}>{serviceCopy[s].title}</TransitionLink>)}</dd></div>
      <div><dt>{workCopy.where}</dt><dd>{p.url ? <a href={p.url} target="_blank" rel="noopener noreferrer" aria-label={`${host} (opens in a new tab)`}>{host}</a> : workCopy.onPhone}</dd></div>
    </dl>
    {p.recording ? <figure className="work-detail__figure"><video controls playsInline preload="none" poster={p.cover} src={p.recording} aria-label={`${p.name}: recording of the original project`} /><figcaption>{p.sample ? 'Press play for a walk through the real staff screens, filled with made-up orders.' : 'Press play to see it in use.'}</figcaption></figure>
      : p.cover && <figure className={`work-detail__figure ${phoneCover ? 'work-detail__figure--phone' : ''}`}>
        <button type="button" className="work-shot" onClick={() => setShown(0)} aria-label={`${workCopy.enlarge}: ${media[0]?.label ?? p.name}`}><img src={p.cover} alt={`${p.name}, screenshot of the original project`} width={phoneCover ? 390 : 1280} height={phoneCover ? 844 : 800} /><span className="work-shot__zoom" aria-hidden="true"><Icon name="eye" size={16} />{workCopy.enlarge}</span></button>
        <figcaption>{phoneCover ? 'The real Android app, showing its built-in demo data' : media[0]?.label}</figcaption></figure>}
    <section className="work-detail__body" aria-labelledby="inside-title"><div><h2 id="inside-title">{workCopy.inside}</h2></div><ol>{p.sections.map((s, i) => <li key={s.title}><span className="work-detail__number" aria-hidden="true">{i + 1}</span><div><h3>{s.title}</h3><p>{s.text}</p></div></li>)}</ol></section>
    {rest.length > 0 && <section className="work-detail__gallery" id="screens" aria-labelledby="screens-title"><div className="work-detail__gallery-head"><h2 id="screens-title">{workCopy.closer}</h2><p>{p.sample ? workCopy.closerSample : workCopy.closerText}</p></div>{rest.map(({ m, index }) => <figure key={m.src} className={`work-screen ${m.mobile ? 'work-screen--mobile' : ''}`}><button type="button" className="work-shot work-screen__image" onClick={() => setShown(index)} aria-label={`${workCopy.enlarge}: ${m.label}`}><img src={m.src} alt={`${p.name}: ${m.label}`} loading="lazy" width={m.mobile ? 390 : 1280} height={m.mobile ? 844 : 800} /><span className="work-shot__zoom" aria-hidden="true"><Icon name="eye" size={16} />{workCopy.enlarge}</span></button><figcaption><h3>{m.label}</h3><p>{m.caption}</p></figcaption></figure>)}</section>}
    <section className="work-detail__end"><h2>{workCopy.ask}</h2><p>{workCopy.askText}</p><div className="work-detail__cta"><TransitionLink className="pill" to="/#contact">{workCopy.contact}<Chip /></TransitionLink><TransitionLink className="pill pill--quiet" to="/work">{workCopy.browse}</TransitionLink></div></section>
    <nav className="work-detail__pager" aria-label="More projects">
      {[{ to: previous, label: workCopy.previousProject }, { to: next, label: workCopy.nextProject }].map(({ to, label }) => <TransitionLink key={label} to={`/work/${to.slug}`}>
        {to.cover && <img src={to.cover} alt="" loading="lazy" width={320} height={200} />}<span className="work-detail__pager-text"><span>{label}</span><strong>{to.name}</strong></span></TransitionLink>)}
    </nav>
    {related.length > 0 && <section className="work-detail__related"><h2>{workCopy.related}</h2>{related.map(item => <TransitionLink key={item.slug} to={`/work/${item.slug}`}><span>{item.name}<small>{item.type}</small></span><Icon name="arrow" size={18} /></TransitionLink>)}</section>}
    {shown !== null && media.length > 0 && <Lightbox shots={media} at={shown} onTurn={setShown} onClose={() => setShown(null)} />}
  </article>;
}
