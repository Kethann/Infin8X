import { useCallback, useEffect, useRef } from 'react';
import { Icon } from './Icon';
import { workCopy } from '../content/workDetails';

export type Shot = { src: string; label: string; caption: string; mobile?: boolean };

/** Full-size screenshots over the page: arrows, arrow keys or a sideways swipe to turn, Esc / back / a tap outside to close. */
export function Lightbox({ shots, at, onTurn, onClose }: { shots: Shot[]; at: number; onTurn: (index: number) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const shot = shots[at], many = shots.length > 1;
  const turn = useCallback((by: number) => onTurn((at + by + shots.length) % shots.length), [at, shots.length, onTurn]);
  useEffect(() => {
    const node = dialog.current!, trigger = document.activeElement as HTMLElement | null, overflow = document.body.style.overflow;
    node.showModal(); document.body.style.overflow = 'hidden';
    return () => { node.close(); document.body.style.overflow = overflow; trigger?.focus({ preventScroll: true }); };
  }, []);
  // the neighbours are fetched ahead, so turning never shows an empty frame
  useEffect(() => { if (many) for (const by of [1, -1]) new Image().src = shots[(at + by + shots.length) % shots.length].src; }, [at, many, shots]);
  return <dialog ref={dialog} className="lightbox" aria-label={shot.label} data-lenis-prevent onCancel={(e) => { e.preventDefault(); onClose(); }}
    onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget || (e.target as Element).classList.contains('lightbox__stage')) onClose(); }}
    onKeyDown={(e) => { if (many && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); turn(e.key === 'ArrowRight' ? 1 : -1); } }}>
    <div className="lightbox__stage" onTouchStart={(e) => { start.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }}
      onTouchEnd={(e) => {
        const from = start.current, to = e.changedTouches[0]; start.current = null;
        // pinched in to look closer: a sideways move pans the picture instead of turning it
        if (!from || !many || (window.visualViewport?.scale ?? 1) > 1.05) return;
        const dx = to.clientX - from.x, dy = to.clientY - from.y;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) turn(dx < 0 ? 1 : -1);
      }}>
      <img key={shot.src} src={shot.src} alt={shot.label} className={shot.mobile ? 'is-phone' : undefined} draggable={false} />
    </div>
    <div className="lightbox__bar">
      <div className="lightbox__text" aria-live="polite"><strong>{shot.label}</strong>{many && <span>{at + 1} / {shots.length}</span>}</div>
      {many && <><button type="button" className="lightbox__turn" aria-label={workCopy.previousShot} onClick={() => turn(-1)}><Icon name="down" size={18} /></button>
        <button type="button" className="lightbox__turn lightbox__turn--next" aria-label={workCopy.nextShot} onClick={() => turn(1)}><Icon name="down" size={18} /></button></>}
      <button type="button" className="lightbox__close" autoFocus aria-label={workCopy.closeShot} onClick={onClose}><Icon name="close" size={18} /></button>
    </div>
  </dialog>;
}
