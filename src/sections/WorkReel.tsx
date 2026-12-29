import { useEffect, useLayoutEffect, useRef, type CSSProperties, type MouseEvent, type PointerEvent } from 'react';
import type { Project } from '../content/projects';
import { accentVar } from '../content/sections';
import { Icon } from '../components/Icon';
import { TransitionLink } from '../components/PageTransition';

const PAD = 8, GAP = 6;
/** How much larger the open project's column and row are than the others. */
const OPEN_COL = 2.6, OPEN_ROW = 2.3;
/**
 * The phone collage: two columns of unequal stacks (first, fourth… on the left, the rest on the right), so the seams never line up.
 * The open tile widens its column and takes most of its height; every other tile, in both columns, resizes to fit around it.
 */
const COLLAGE_COL = 2, COLLAGE_TILE = [2.5, 3.1];
/** resting heights differ a little, so it reads as a collage and not as a table */
const RESTING = [1.2, 1.15, 1.1, .9, 1.05];
/** The one screenshot each project keeps in the collage: which capture, the part that stays in view across and down, how much closer. Default: tablet, centred. */
const KEEP: Record<string, { shot?: 'tab' | 'mob'; fx?: number; fy?: number; zoom?: number }> = { 'kaaya-cafe': { shot: 'mob', fy: 0 }, unicre8: { fx: 0 }, ka: { zoom: 1.15 }, shothut: { fy: .14 } };
/**
 * Spring speeds: the automatic turn swings slowly, a visitor's own choice answers sooner. Critically damped, so never bouncy.
 * The springs follow an eased target, not the target itself, so a swing also starts softly, even when it changes course midway.
 */
const AUTO = 6, MANUAL = 9.5;
/** Screenshots must cover their tile. A soft maximum of the two scales, so the zoom never changes speed suddenly. */
const cover = (a: number, b: number) => Math.pow(a ** 10 + b ** 10, .1);
/** The pointer has to rest on a tile this long before it opens, so crossing the screen doesn't set everything moving. */
const INTENT_MS = 90;
/** Size and vertical focus of each capture: the part that stays in view when a tile crops it. */
const SHOTS = { desk: [1600, 1000], tab: [900, 1200], mob: [600, 1298] } as const;
const FOCUS: Record<string, number> = { 'kaaya-cafe': .3, 'dolly-design-studio': .5, unicre8: .42, ka: .5, shothut: .42 };

/**
 * The split screen. Column and row weights are springs stepped once per frame, and every tile is placed from them on whole
 * device pixels, so the seams stay exactly even. A late frame slows the swing for a moment; it never jumps ahead.
 * Screenshots always cover their tile and only move by transform, between pixels too, so they glide while the edges stay sharp.
 * In the collage a tile keeps the same screenshot at every size; the grid's much wider range of shapes needs several.
 */
export function WorkReel({ list, collage, columns, expanded, manual, reduced, onPick, onSwipe }: {
  list: Project[]; /** the phone layout; otherwise a grid of `columns` */ collage: boolean; columns: number; expanded: string | null; manual: boolean; reduced: boolean;
  onPick: (slug: string) => void; /** a sideways swipe on a touch screen: 1 next, -1 previous */ onSwipe: (by: number) => void;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const rows = Math.max(1, Math.ceil(list.length / columns));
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
    // the collage's two stacks, as tile indexes; its springs are the two column widths, then every tile's height in stack order
    const stacks = [list.map((_, i) => i).filter((i) => i % 3 === 0), list.map((_, i) => i).filter((i) => i % 3 !== 0)];
    const place = stacks.flat();
    const n = collage ? 2 + list.length : columns + rows;
    const value = new Float64Array(n).fill(1), speed = new Float64Array(n), goal = new Float64Array(n).fill(1), lead = new Float64Array(n).fill(1);
    let raf = 0, last = 0, pace = 1 / 60, omega = AUTO, width = 0, height = 0, first = true;

    const edges = (weights: ArrayLike<number>, from: number, count: number, size: number, exact: boolean) => {
      const dpr = window.devicePixelRatio || 1, snap = (v: number) => exact ? v : Math.round(v * dpr) / dpr;
      const room = size - PAD * 2 - GAP * (count - 1);
      let sum = 0; for (let i = 0; i < count; i++) sum += weights[from + i];
      const out: [number, number][] = []; let at = PAD;
      for (let i = 0; i < count; i++) { const s = room * weights[from + i] / sum; out.push([snap(at), snap(at + s)]); at += s + GAP; }
      return out;
    };
    const rect = (weights: ArrayLike<number>, i: number, exact = false) => {
      if (collage) {
        const s = stacks[0].includes(i) ? 0 : 1, c = edges(weights, 0, 2, width, exact)[s];
        const r = edges(weights, 2 + (s ? stacks[0].length : 0), stacks[s].length, height, exact)[stacks[s].indexOf(i)];
        return { x: c[0], y: r[0], w: c[1] - c[0], h: r[1] - r[0] };
      }
      const c = edges(weights, 0, columns, width, exact), r = edges(weights, columns, rows, height, exact);
      const col = i % columns, row = Math.floor(i / columns), end = i === list.length - 1 ? columns - 1 : col;
      return { x: c[col][0], y: r[row][0], w: c[end][1] - c[col][0], h: r[row][1] - r[row][0] };
    };
    const draw = () => {
      tiles.forEach(({ tile, shots }, i) => {
        const { x, y, w, h } = rect(value, i), t = rect(value, i, true);
        tile.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        tile.style.width = `${w}px`; tile.style.height = `${h}px`;
        for (const img of shots) {
          const [iw, ih] = SHOTS[img.dataset.shot as keyof typeof SHOTS];
          const base = Number(img.dataset.base) || 1;
          // from the exact place, not the rounded one; a pixel larger, so rounding never uncovers an edge
          const keep = collage ? KEEP[list[i].slug] : undefined;
          const scale = cover((t.w + 1.5) / iw, (t.h + 1.5) / ih) * (keep?.zoom ?? 1);
          const fy = keep?.fy ?? (img.dataset.shot === 'desk' ? FOCUS[list[i].slug] ?? .4 : .5);
          img.style.transform = `translate3d(${t.x - x - .75 + (t.w + 1.5 - iw * scale) * (keep?.fx ?? .5)}px, ${t.y - y - .75 + (t.h + 1.5 - ih * scale) * fy}px, 0) scale(${scale / base})`;
        }
      });
    };
    /** Which capture suits the shape a tile is heading for: chosen once per turn, so screenshots never flicker on the way. */
    const choose = () => tiles.forEach(({ tile }, i) => {
      const { w, h } = rect(goal, i), a = w / h;
      tile.dataset.fit = a < .72 ? 'mob' : a < 1.1 ? 'tab' : 'desk';
    });
    const step = (now: number) => {
      // time runs at the screen's usual pace: one late frame changes it only a little, so the tiles never lurch to catch up
      pace += (Math.min(Math.max(now - last, 0), 50) / 1000 - pace) * .15; last = now;
      const dt = pace;
      let moving = false;
      for (let i = 0; i < n; i++) {
        lead[i] = goal[i] + (lead[i] - goal[i]) * Math.exp(-omega * dt);
        // exact critically damped step: stable at any frame rate
        const d = value[i] - lead[i], k = speed[i] + omega * d, e = Math.exp(-omega * dt);
        value[i] = lead[i] + (d + k * dt) * e;
        speed[i] = (speed[i] - omega * k * dt) * e;
        if (Math.abs(value[i] - goal[i]) > .0008 || Math.abs(speed[i]) > .004) moving = true;
        else { value[i] = lead[i] = goal[i]; speed[i] = 0; }
      }
      draw();
      raf = moving ? requestAnimationFrame(step) : 0;
    };
    const measure = () => {
      width = el.clientWidth; height = el.clientHeight;
      if (!width || !height) return;
      // each screenshot is laid out at the largest size it is shown at, then only ever scaled down
      const wide = (width - PAD * 2) * (collage ? .68 : .82), tall = (height - PAD * 2) * .74;
      tiles.forEach(({ shots }) => shots.forEach((img) => {
        const [iw, ih] = SHOTS[img.dataset.shot as keyof typeof SHOTS];
        const base = collage || img.dataset.shot === 'desk' ? cover(wide / iw, tall / ih) : tall / ih * 1.15;
        img.dataset.base = String(base); img.style.width = `${iw * base}px`; img.style.height = `${ih * base}px`;
      }));
      choose(); draw();
    };
    motion.current = {
      aim(index, w, snap) {
        if (collage) {
          for (let s = 0; s < 2; s++) goal[s] = stacks[s].includes(index) ? COLLAGE_COL : 1;
          place.forEach((i, at) => { goal[2 + at] = i === index ? COLLAGE_TILE[stacks[0].includes(i) ? 0 : 1] : RESTING[i % RESTING.length]; });
        } else for (let c = 0; c < columns; c++) goal[c] = index >= 0 && c === index % columns ? OPEN_COL : 1;
        if (!collage) for (let r = 0; r < rows; r++) goal[columns + r] = index >= 0 && r === Math.floor(index / columns) ? OPEN_ROW : 1;
        omega = w;
        if (width) choose();
        if (snap || first) { first = false; cancelAnimationFrame(raf); raf = 0; value.set(goal); lead.set(goal); speed.fill(0); if (width) draw(); return; }
        if (!raf) { last = performance.now() - pace * 1000; raf = requestAnimationFrame(step); }
      },
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    // decoded ahead of time: the first turns would otherwise wait for the pictures
    tiles.forEach(({ shots }) => shots.forEach((img) => { img.decode?.().catch(() => {}); }));
    return () => { cancelAnimationFrame(raf); observer.disconnect(); motion.current = null; };
  }, [list, collage, columns, rows]);

  useLayoutEffect(() => {
    motion.current?.aim(list.findIndex((p) => p.slug === expanded), manual ? MANUAL : AUTO, reduced);
  }, [list, collage, columns, rows, expanded, manual, reduced]);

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
    <div ref={frame} className={`reel__split${collage ? ' is-collage' : ''}${expanded ? ' has-focus' : ''}`} onPointerLeave={onLeave} onPointerDown={onDown} onPointerUp={onUp}>
      {list.map((p) => {
        // the collage shows one capture per project, the grid picks among all three
        const kept = collage ? (KEEP[p.slug]?.shot === 'mob' ? p.coverMobile : p.coverTablet) && (KEEP[p.slug]?.shot ?? 'tab') : null;
        return <TransitionLink key={p.slug} to={`/work/${p.slug}`} aria-label={`${p.title}: view project`} draggable={false}
          className={`reel__slice${p.slug === expanded ? ' is-open' : ''}`} style={{ '--c': accentVar(p.accent) } as CSSProperties}
          onPointerMove={(e: PointerEvent) => onMove(e, p.slug)} onClickCapture={(e: MouseEvent) => onTap(e, p.slug)}
          onFocus={(e: { currentTarget: HTMLElement }) => { if (e.currentTarget.matches(':focus-visible')) onPick(p.slug); }}>
          <span className="reel__slice-view">
            {!kept && <img data-shot="desk" loading="lazy" src={p.cover} alt="" decoding="async" draggable={false} />}
            {p.coverTablet && (!kept || kept === 'tab') && <img data-shot="tab" loading="lazy" src={p.coverTablet} alt="" decoding="async" draggable={false} />}
            {p.coverMobile && (!kept || kept === 'mob') && <img data-shot="mob" loading="lazy" src={p.coverMobile} alt="" decoding="async" draggable={false} />}
          </span>
          <span className="reel__slice-tag">{p.name}</span>
          <span className="reel__slice-go" aria-hidden="true"><Icon name="arrow" size={17} /></span>
        </TransitionLink>;
      })}
    </div>
  );
}
