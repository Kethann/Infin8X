import { useRef, type CSSProperties } from 'react';
import { services, accentVar } from '../content/sections';
import { Chapter } from '../components/Chapter';
import { Icon } from '../components/Icon';
import { ServiceScene } from './ServiceScene';
import { TransitionLink } from '../components/PageTransition';
import { usePauseAway } from '../lib/usePauseAway';
import { workCopy } from '../content/workDetails';
import '../styles/work-pages.css';

export function Services() {
  const links = useRef<HTMLDivElement>(null);
  usePauseAway(links);
  return <section id="services" className="section services-sec" data-chapter="services" data-chapter-label="Services" style={{ '--section-accent': accentVar(services.accent) } as CSSProperties} aria-labelledby="services-h"><div className="page">
    <Chapter id="services" titleId="services-h" title={services.title} lead={services.lead} script="title" />
    <div ref={links} className="service-links">{services.items.map(s => <TransitionLink key={s.slug} to={`/services/${s.slug}`} className="svc service-link" style={{ '--c': accentVar(s.accent) } as CSSProperties}>
      <div className="svc__top"><span className="svc__icon" aria-hidden="true"><Icon name={s.icon} size={18} /></span><h3>{s.name}</h3></div>
      <p className="svc__outcome">{s.outcome}</p><ServiceScene kind={s.icon} /><ul className="svc__points">{s.points.map(point => <li key={point}>{point}</li>)}</ul><span className="svc__link">{workCopy.explore} <Icon name="arrow" size={18} /></span>
    </TransitionLink>)}</div>
  </div></section>;
}
