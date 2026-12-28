import { useEffect } from 'react';
import { TransitionLink } from '../components/PageTransition';
import { serviceCopy, workCopy, workDetails, workTheme } from '../content/workDetails';
import '../styles/work-pages.css';

export function WorkDetail({ slug }: { slug: string }) {
  const p = workDetails.find(p => p.slug === slug);
  useEffect(() => { document.title = `${p?.name ?? workCopy.unavailable} | Infin8X`; }, [p]);
  if (!p) return <section className="page work-page"><h1>{workCopy.unavailable}</h1><TransitionLink to="/work">{workCopy.back}</TransitionLink></section>;
  const phoneCover = p.media?.[0]?.mobile;
  const related = workDetails.filter(other => other.slug !== slug && other.services.some(s => p.services.includes(s))).slice(0,3);
  const at = workDetails.indexOf(p), count = workDetails.length;
  const previous = workDetails[(at + count - 1) % count], next = workDetails[(at + 1) % count];
  return <article className="page work-page work-detail" data-chapter="projects" data-chapter-label={p.name} style={workTheme(p.services[0])}>
    <div className="work-page__crumb"><TransitionLink to="/work">{workCopy.back}</TransitionLink><span>/</span><span>{p.type}</span></div>
    <header className="work-page__header"><div><p className="work-page__eyebrow">INFIN8X / PROJECT NOTES</p><h1>{p.name}</h1></div><div className="work-page__intro"><p>{p.summary}</p><div className="work-detail__tags">{p.services.map(s => <TransitionLink key={s} to={`/services/${s}`}>{serviceCopy[s].title} ↗</TransitionLink>)}</div>{p.demoUrl && <a className="btn btn--primary work-detail__demo" href={p.demoUrl}>Try the sample dashboard ↗</a>}{p.url && <a href={p.url} className="work-detail__visit" target="_blank" rel="noopener noreferrer">Visit the live project ↗</a>}</div></header>
    {p.recording ? <figure className="work-detail__figure"><video controls playsInline preload="none" poster={p.cover} src={p.recording} aria-label={`${p.name}: recording of the original project`} /><figcaption>{p.sample ? 'Sample dashboard walkthrough · original Kaaya interface with fictional data.' : 'Original project recording · play, pause or scrub to explore the experience.'}</figcaption></figure> : p.cover && <figure className={`work-detail__figure ${p.cover.endsWith('.svg') ? 'work-detail__figure--logo' : phoneCover ? 'work-detail__figure--phone' : ''}`}><img src={p.cover} alt={`${p.name} — ${p.cover.endsWith('.svg') ? 'app identity' : 'screenshot of the original project'}`} width={1280} height={800} /><figcaption>{p.cover.endsWith('.svg') ? 'OnSite · original app identity' : phoneCover ? 'Original Android app · built-in demo with sample data' : 'Original project · desktop view'}</figcaption></figure>}
    <section className="work-detail__body" aria-labelledby="inside-title"><div><p className="work-page__eyebrow">THE THINKING & THE BUILD</p><h2 id="inside-title">Designed around<br />the details.</h2></div><ol>{p.sections.map((s,i) => <li key={s.title}><span className="work-detail__number">{String(i+1).padStart(2,'0')}</span><div><h3>{s.title}</h3><p>{s.text}</p></div></li>)}</ol></section>
    {p.media && <section className="work-detail__gallery" aria-labelledby="screens-title"><div className="work-detail__gallery-head"><p className="work-page__eyebrow">A CLOSER LOOK</p><h2 id="screens-title">The actual experience.</h2><p>{p.sample ? 'The original staff interface, populated with clearly labelled sample data.' : 'Captured from the original project, with the details in view.'}</p></div>{p.media.slice(!p.recording && p.media[0]?.src === p.cover ? 1 : 0).map((m,i) => <figure key={m.src} className={`work-screen ${m.mobile ? 'work-screen--mobile' : ''}`}><div className="work-screen__image"><a href={m.src} target="_blank" rel="noopener noreferrer" aria-label={`Open full screenshot: ${m.label}`}><img src={m.src} alt={`${p.name}: ${m.label}`} loading="lazy" width={m.mobile ? 390 : 1280} height={m.mobile ? 844 : 800} /></a></div><figcaption><span className="work-page__eyebrow">0{i+1} / {p.sample ? 'SAMPLE DATA' : m.mobile ? 'MOBILE' : 'ORIGINAL SCREEN'}</span><h3>{m.label}</h3><p>{m.caption}</p><a href={m.src} target="_blank" rel="noopener noreferrer">Open full screenshot ↗</a></figcaption></figure>)}</section>}
    <div className="work-detail__actions">{p.url && <a href={p.url} className="btn btn--primary" target="_blank" rel="noopener noreferrer">{workCopy.original}</a>}<TransitionLink className="btn btn--ghost" to="/#contact">{workCopy.contact}</TransitionLink></div>
    {related.length > 0 && <section className="work-detail__related"><p className="work-page__eyebrow">KEEP EXPLORING</p><h2>{workCopy.related}</h2>{related.map(item => <TransitionLink key={item.slug} to={`/work/${item.slug}`}><span>{item.name}</span><span aria-hidden="true">↗</span></TransitionLink>)}</section>}
    <nav className="work-detail__pager" aria-label="More projects">
      <TransitionLink to={`/work/${previous.slug}`}><span>← Previous</span><strong>{previous.name}</strong></TransitionLink>
      <TransitionLink to={`/work/${next.slug}`}><span>Next →</span><strong>{next.name}</strong></TransitionLink>
    </nav>
  </article>;
}
