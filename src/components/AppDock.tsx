import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { apps, type AppProject } from '../content/apps';
import './appDock.css';

export function AppDock() {
  const [selected, setSelected] = useState<AppProject | null>(null);
  const [density, setDensity] = useState('roomy');
  const dock = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dock.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => {
      const space = (entry.contentRect.width - 24) / Math.max(apps.length, 1);
      setDensity(space < 125 ? 'icons' : space < 210 ? 'compact' : 'roomy');
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!selected || !dialog.current) return;
    const node = dialog.current;
    const trigger = document.activeElement as HTMLElement | null;
    const previous = document.body.style.overflow;
    node.showModal();
    document.body.style.overflow = 'hidden';
    return () => { node.close(); document.body.style.overflow = previous; trigger?.focus({ preventScroll: true }); };
  }, [selected]);

  return <>
    <div className="app-dock" ref={dock} data-density={density}>
      <div className="app-dock__heading"><h3 className="app-dock__label">Apps we’ve made<span className="app-dock__period">.</span></h3><p>Small icons. Plenty to explore. <span aria-hidden="true">↗</span></p></div>
      <ul className="app-dock__bar" aria-label="Our apps">
        {apps.map(app => <li key={app.id}>
          <button type="button" className="app-dock__item" aria-label={`Explore ${app.name}`} aria-haspopup="dialog" onClick={() => setSelected(app)}>
            <img src={app.logo} alt="" width={72} height={72} />
            <span className="app-dock__name">{app.name}</span>
            <span className="app-dock__tooltip" aria-hidden="true">{app.name}</span>
          </button>
        </li>)}
      </ul>
    </div>
    {selected && createPortal(
      <dialog className="app-popup" ref={dialog} aria-labelledby="app-popup-title" data-lenis-prevent
        onCancel={() => setSelected(null)} onClose={() => setSelected(null)}
        onClick={event => { if (event.target === event.currentTarget) { const r = event.currentTarget.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) setSelected(null); } }}>
        <div className="app-popup__content">
          <button type="button" className="app-popup__close" onClick={() => setSelected(null)} aria-label="Close app details" autoFocus>×</button>
          <header className="app-popup__header">
            <img src={selected.logo} alt="" width={88} height={88} />
            <div><p className="app-popup__eyebrow">Our apps</p><h2 id="app-popup-title">{selected.name}</h2></div>
          </header>
          <p className="app-popup__description">{selected.description || 'More about this app is coming soon.'}</p>
          {selected.details.length > 0 && <dl className="app-popup__details">{selected.details.map(detail => <div key={detail.label}><dt>{detail.label}</dt><dd>{detail.text}</dd></div>)}</dl>}
          <h3 className="app-popup__section-title">Inside the app</h3>
          {selected.screenshots.length > 0 ? <div className="app-popup__screenshots">{selected.screenshots.map(shot => <figure key={shot.src}><img src={shot.src} alt={shot.alt} loading="lazy" /><figcaption>{shot.alt}</figcaption></figure>)}</div>
            : <div className="app-popup__empty">Screenshots coming soon</div>}
        </div>
      </dialog>, document.body)}
  </>;
}
