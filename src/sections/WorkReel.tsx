import { useEffect, useLayoutEffect, useRef, type CSSProperties, type MouseEvent, type PointerEvent } from 'react';
import type { Project } from '../content/projects';
import { accentVar } from '../content/sections';
import { Icon } from '../components/Icon';
import { TransitionLink } from '../components/PageTransition';

const PAD = 8, GAP = 6;
/** How much larger the open project's column and row are than the others. */
const OPEN_COL = 2.6, OPEN_ROW = 2.3;
/** One column (phones): the open project is a full picture, all the others are equal slim bands. */
const OPEN_BAND = 3.6;
/** Spring speeds: the automatic turn swings slowly, a visitor's own choice answers sooner. Critically damped, so never bouncy. */
const AUTO = 5.6, MANUAL = 8.5;
/** The pointer has to rest on a tile this long before it opens, so crossing the screen doesn't set everything moving. */
const INTENT_MS = 90;
/** Size and vertical focus of each capture: the part that stays in view when a tile crops it. */
const SHOTS = { desk: [1600, 1000], tab: [900, 1200], mob: [600, 1298] } as const;
const FOCUS: Record<string, number> = { 'kaaya-cafe': .3, 'dolly-design-studio': .5, unicre8: .42, ka: .5, shothut: .42 };

/**
 * The split screen. Column and row weights are springs stepped once per frame, and every tile is placed from them on whole
 * device pixels, so the seams stay exactly even. A late frame slows the swing for a moment; it never jumps ahead.
 * Screenshots always cover their tile and only move by transform.
 */
export function WorkReel({ list, columns, expanded, manual, reduced, onPick, onSwipe }: {
  list: Project[]; columns: number; expanded: string | null; manual: boolean; reduced: boolean;
  onPick: (slug: string) => void; /** a sideways swipe on a touch screen: 1 next, -1 previous */ onSwipe: (by: number) => void;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const rows = Math.max(1, Math.ceil(list.length / columns));
  const openRow = columns === 1 ? OPEN_BAND : OPEN_ROW;
  const motion = useRef<{ aim: (index: number, speed: number, snap: boolean) => void } | null>(null);
  const intent = useRef(0);
  const pointer = useRef({ x: -1, y: -1, slug: '' });
  const touch = useRef({ id: -1, x: 0, y: 0, active: false, swiped: false });

  useLayoutEffect(() => {
    const el = frame.current;
    if (!el) return;
    const tiles = [...el.querySelectorAll<HTMLElement>('.reel__slice')].map((tile) => ({
      tile, shots: [...tile.querySelectorAll<HTMLImageElement>('img[data-shot]')],
    }));
    const n = columns + rows;
    const value = new Float64Array(n).fill(1), speed = new Float64Array(n), goal = new Float64Array(n).fill(1);
    let raf = 0, last = 0, omega = AUTO, width = 0, height = 0, first = true;

    const edges = (weights: ArrayLike<number>, from: number, count: number, size: number) => {
      const dpr = window.devicePixelRatio || 1, snap = (v: number) => Math.round(v * dpr) / dpr;
      const room = size - PAD * 2 - GAP * (count - 1);
      let sum = 0; for (let i = 0; i < count; i++) sum += weights[from + i];
      const out: [number, number][] = []; let at = PAD;
      for (let i = 0; i < count; i++) { const s = room * weights[from + i] / sum; out.push([snap(at), snap(at + s)]); at += s + GAP; }
      return out;
    };
    const rect = (weights: ArrayLike<number>, i: number) => {
      const c = edges(weights, 0, columns, width), r = edges(weights, columns, rows, height);
      const col = i % columns, row = Math.floor(i / columns), end = i === list.length - 1 ? columns - 1 : col;
      return { x: c[col][0], y: r[row][0], w: c[end][1] - c[col][0], h: r[row][1] - r[row][0] };
    };
    const draw = () => {
      tiles.forEach(({ tile, shots }, i) => {
        const { x, y, w, h } = rect(value, i);
        tile.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        tile.style.width = `${w}px`; tile.style.height = `${h}px`;
        for (const img of shots) {
          const [iw, ih] = SHOTS[img.dataset.shot as keyof typeof SHOTS];
          const base = Number(img.dataset.base) || 1, cover = Math.max(w / iw, h / ih);
          const fy = img.dataset.shot === 'desk' ? FOCUS[list[i].slug] ?? .4 : .5;
          img.style.transform = `translate3d(${(w - iw * cover) / 2}px, ${(h - ih * cover) * fy}px, 0) scale(${cover / base})`;
        }
      });
    };
    /** Which capture suits the shape a tile is heading for: chosen once per turn, so screenshots never flicker on the way. */
    const choose = () => tiles.forEach(({ tile }, i) => {
      const { w, h } = rect(goal, i), a = w / h;
      tile.dataset.fit = a < .72 ? 'mob' : a < 1.1 ? 'tab' : 'desk';
    });
    const step = (now: number) => {
      const dt = Math.min(Math.max(now - last, 0), 34) / 1000; last = now;
      let moving = false;
      for (let i = 0; i < n; i++) {
        // exact critically damped step: stable at any frame rate
        const d = value[i] - goal[i], k = speed[i] + omega * d, e = Math.exp(-omega * dt);
        value[i] = goal[i] + (d + k * dt) * e;
        speed[i] = (speed[i] - omega * k * dt) * e;
        if (Math.abs(value[i] - goal[i]) > .0008 || Math.abs(speed[i]) > .004) moving = true;
        else { value[i] = goal[i]; speed[i] = 0; }
      }
      draw();
      raf = moving ? requestAnimationFrame(step) : 0;
    };
    const measure = () => {
      width = el.clientWidth; height = el.clientHeight;
      if (!width || !height) return;
      // each screenshot is laid out at the largest size it is shown at, then only ever scaled down
      const wide = (width - PAD * 2) * (columns === 1 ? 1 : .82), tall = (height - PAD * 2) * (columns === 1 ? openRow / (openRow + rows - 1) : .74);
      tiles.forEach(({ shots }) => shots.forEach((img) => {
        const [iw, ih] = SHOTS[img.dataset.shot as keyof typeof SHOTS];
        const base = img.dataset.shot === 'desk' ? Math.max(wide / iw, tall / ih) : tall / ih * 1.15;
        img.dataset.base = String(base); img.style.width = `${iw * base}px`; img.style.height = `${ih * base}px`;
      }));
      choose(); draw();
    };
    motion.current = {
      aim(index, w, snap) {
        for (let c = 0; c < columns; c++) goal[c] = index >= 0 && c === index % columns ? OPEN_COL : 1;
        for (let r = 0; r < rows; r++) goal[columns + r] = index >= 0 && r === Math.floor(index / columns) ? openRow : 1;
        omega = w;
        if (width) choose();
        if (snap || first) { first = false; cancelAnimationFrame(raf); raf = 0; value.set(goal); speed.fill(0); if (width) draw(); return; }
        if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
      },
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    // decoded ahead of time: the first turns would otherwise wait for the pictures
    tiles.forEach(({ shots }) => shots.forEach((img) => { img.decode?.().catch(() => {}); }));
    return () => { cancelAnimationFrame(raf); observer.disconnect(); motion.current = null; };
  }, [list, columns, rows, openRow]);

  useLayoutEffect(() => {
    motion.current?.aim(list.findIndex((p) => p.slug === expanded), manual ? MANUAL : AUTO, reduced);
  }, [list, columns, rows, expanded, manual, reduced]);

  useEffect(() => () => window.clearTimeout(intent.current), []);
  // Tiles also move under a resting pointer. Only a pointer that really moved counts as a choice.
  const onMove = (e: PointerEvent, slug: string) => {
    if (e.pointerType === 'touch') return;
    const p = pointer.current;
    if (p.x === e.clientX && p.y === e.clientY) return;
    p.x = e.clientX; p.y = e.clientY;
    if (p.slug === slug) return;
    p.slug = slug;
    window.clearTimeout(intent.current);
    intent.current = window.setTimeout(() => onPick(slug), INTENT_MS);
  };
  // Touch: the first tap opens a tile, a tap on the open one enters the project, a sideways swipe turns to the next.
  const onDown = (e: PointerEvent) => { touch.current = { id: e.pointerId, x: e.clientX, y: e.clientY, active: e.pointerType === 'touch', swiped: false }; };
  const onUp = (e: PointerEvent) => {
    const t = touch.current;
    if (!t.active || t.id !== e.pointerId) return;
    const dx = e.clientX - t.x, dy = e.clientY - t.y;
    if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.3) { t.swiped = true; onSwipe(dx < 0 ? 1 : -1); }
  };
  const onTap = (e: MouseEvent, slug: string) => {
    const t = touch.current;
    if (!t.active || (!t.swiped && slug === expanded)) return;
    e.preventDefault(); e.stopPropagation();
    if (!t.swiped) onPick(slug);
  };
  const onLeave = () => { window.clearTimeout(intent.current); pointer.current.slug = ''; };

  return (
    <div ref={frame} data-columns={columns} className={`reel__split${expanded ? ' has-focus' : ''}`} onPointerLeave={onLeave} onPointerDown={onDown} onPointerUp={onUp}>
      {list.map((p) => (
        <TransitionLink key={p.slug} to={`/work/${p.slug}`} aria-label={`${p.title}: view project`} draggable={false}
          className={`reel__slice${p.slug === expanded ? ' is-open' : ''}`} style={{ '--c': accentVar(p.accent) } as CSSProperties}
          onPointerMove={(e: PointerEvent) => onMove(e, p.slug)} onClickCapture={(e: MouseEvent) => onTap(e, p.slug)}
          onFocus={(e: { currentTarget: HTMLElement }) => { if (e.currentTarget.matches(':focus-visible')) onPick(p.slug); }}>
          <span className="reel__slice-view">
            <img data-shot="desk" loading="lazy" src={p.cover} alt="" decoding="async" draggable={false} />
            {p.coverTablet && <img data-shot="tab" loading="lazy" src={p.coverTablet} alt="" decoding="async" draggable={false} />}
            {p.coverMobile && <img data-shot="mob" loading="lazy" src={p.coverMobile} alt="" decoding="async" draggable={false} />}
          </span>
          <span className="reel__slice-tag">{p.name}</span>
          <span className="reel__slice-go" aria-hidden="true"><Icon name="arrow" size={17} /></span>
        </TransitionLink>
      ))}
    </div>
  );
}
