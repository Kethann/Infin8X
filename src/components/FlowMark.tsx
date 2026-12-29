import { useEffect, useRef, useState } from 'react';
import palette from '../brand/flowPalette.json';
import { useReducedMotion } from '../lib/useReducedMotion';
import { advanceFlow, flowClock } from '../lib/flowClock';
import { isConstrained } from '../lib/env';

const smooth = (a: number, b: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const linear = (value: number) => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4;
// Colour conversions come from tables: a power per channel, per pixel, 24 times a second cost several milliseconds a frame.
const LINEAR = Float32Array.from({ length: 256 }, (_, i) => linear(i / 255));
const SRGB = Uint8ClampedArray.from({ length: 8193 }, (_, i) => { const value = i / 8192; return Math.round(255 * Math.min(1, value <= .0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - .055)); });
// Same linear-light palette as the 3D ribbon, sampled once instead of per pixel/frame.
const spectrum = new Float32Array(2048 * 3);
for (let index = 0; index < 2048; index++) {
  const phase = index / 2048;
  const stop = palette.findIndex((_, i) => phase < (palette[i + 1]?.position ?? 1));
  const a = palette[stop], b = palette[(stop + 1) % palette.length];
  const mix = smooth(a.position, palette[stop + 1]?.position ?? 1, phase);
  for (let channel = 0; channel < 3; channel++) spectrum[index * 3 + channel] = a.rgb[channel] ** 2.2 * (1 - mix) + b.rgb[channel] ** 2.2 * mix;
}
const spectrumIndex = (phase: number) => Math.floor((phase - Math.floor(phase)) * 2048) * 3;

const SOURCE = '/brand/wordmark-flow-source.png';
/** The flow coordinates (164 KB) are shared by the 8s in the hero, the nav and the footer; a failed download is tried again. */
let coordinates: Promise<Float32Array> | null = null;
const loadCoordinates = () => coordinates ??= (async () => {
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch('/brand/wordmark-flow.bin');
      if (!response.ok) throw new Error('Flow coordinates unavailable');
      return new Float32Array(await response.arrayBuffer());
    } catch (error) { if (attempt >= 2) { coordinates = null; throw error; } await new Promise((next) => setTimeout(next, 500 * (attempt + 1))); }
  }
})();

// The strands useWordmarkLight.ts sends through the letters: [column offset, width px, length, warm?]. Same numbers as globals.css.
const HOVER: [number, number, number, boolean][] = [[-.041667, 1.5, .72, false], [-.020833, 2, 1.05, true], [0, 2.5, 1.3, false], [.020833, 1.75, .9, true], [.041667, 1.5, .8, false]];

/** A small 2D renderer uses the original alpha, the 3D ribbon's flow coordinates and its clock. */
export function FlowMark() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const canvas = canvasRef.current!;
    const context = canvas.getContext('2d');
    if (!context) return;
    const word = canvas.closest<HTMLElement>('.brand-wordmark'), eight = canvas.closest<HTMLElement>('.brand-wordmark__eight');
    const plain = document.createElement('canvas'), plainContext = plain.getContext('2d', { willReadFrequently: true })!;
    const budget = isConstrained();
    let disposed = false, visible = false, frame = 0, previous = 0, beat = 0, lit = false;
    let draw: ((time: number) => void) | undefined;
    setReady(false);
    /** The light passing through the name crosses the 8 as well, instead of going out between N and X. */
    const strands = () => {
      if (!word || !eight) return [];
      const value = (name: string) => parseFloat(word.style.getPropertyValue(name)) || 0;
      const width = value('--wm-flow-width'), height = value('--wm-flow-height'), left = parseFloat(eight.style.getPropertyValue('--wm-flow-offset')) || 0;
      if (!width || !height) return [];
      const found: { x: number; y: number; w: number; h: number; colour: string; strength: number }[] = [];
      const add = (column: number, w: number, length: number, phase: number, colour: string, strength: number) => {
        const x = width * column - left + w / 2;
        if (strength > .01 && x > 0 && x < eight.offsetWidth) found.push({ x: x / eight.offsetWidth, y: phase + length * .46, w: w / eight.offsetWidth, h: length, colour, strength });
      };
      for (const name of ['a', 'b']) add(value(`--wm-${name}-column`), value(`--wm-${name}-width`), value(`--wm-${name}-length`), value(`--wm-${name}-phase`),
        word.style.getPropertyValue(`--wm-${name}-colour`) || '121 181 255', value(`--wm-${name}-strength`));
      const hover = value('--wm-hover-strength');
      if (hover > .01) HOVER.forEach(([offset, w, length, warm], i) => add(value('--wm-hover-column') + offset, w, length, value(`--wm-hover-phase-${i}`), warm ? '225 155 227' : '144 167 255', hover));
      return found;
    };
    const compose = () => {
      const light = strands();
      if (!light.length && !lit) return;
      lit = light.length > 0;
      context.globalCompositeOperation = 'copy'; context.drawImage(plain, 0, 0);
      context.globalCompositeOperation = 'source-atop';
      // the canvas lies on its side (rotated -90deg in the name): across the screen is down the canvas, up the screen is along it
      for (const { x, y, w, h, colour, strength } of light) {
        const at = canvas.width * (1 - y), half = canvas.width * h / 2, rgb = colour.split(' ').join(',');
        const glow = context.createLinearGradient(at - half, 0, at + half, 0);
        for (const [stop, alpha] of [[0, 0], [.3, .35], [.5, 1], [.7, .35], [1, 0]]) glow.addColorStop(stop, stop === .5 ? `rgba(242,245,255,${strength})` : `rgba(${rgb},${alpha * strength})`);
        context.fillStyle = glow; const thick = Math.max(canvas.height * w * 1.4, 4);
        context.fillRect(0, canvas.height * x - thick / 2, canvas.width, thick);
      }
    };
    const tick = (now: number) => {
      frame = 0;
      if (disposed || !visible || document.hidden || reduced || !draw) return;
      advanceFlow(now);
      const due = now - previous >= 1000 / 24;
      // phones: the slow current is worked out 12 times a second and the light crosses the 8 at 24, instead of on every frame
      if (due) { previous = now; if (!budget || beat++ % 2 === 0) { draw(flowClock.value); lit = true; } }
      if (due || !budget) compose();
      frame = requestAnimationFrame(tick);
    };
    const playback = () => {
      cancelAnimationFrame(frame); frame = 0;
      if (!disposed && visible && !document.hidden && !reduced && draw) frame = requestAnimationFrame(tick);
    };
    const observer = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver((entries) => { visible = entries[entries.length - 1].isIntersecting; playback(); }) : undefined;
    if (observer) observer.observe(canvas); else visible = true;
    document.addEventListener('visibilitychange', playback);
    const image = new Image();
    image.src = SOURCE;
    Promise.all([image.decode(), loadCoordinates()]).then(([, fields]) => {
      if (disposed) return;
      canvas.width = plain.width = image.naturalWidth; canvas.height = plain.height = image.naturalHeight;
      plainContext.drawImage(image, 0, 0);
      const source = plainContext.getImageData(0, 0, canvas.width, canvas.height);
      const output = new ImageData(new Uint8ClampedArray(source.data), canvas.width, canvas.height);
      const base = new Float32Array(source.data.length);
      const from = source.data, to = output.data;
      for (let i = 0; i < from.length; i++) base[i] = LINEAR[from[i]];
      draw = time => {
        // Same drift, folded currents, interleaving and white entry as colourFlow.ts.
        for (let i = 0; i < fields.length; i += 5) {
          const pixel = fields[i] * 4, along = fields[i + 1], across = fields[i + 2];
          const mask = fields[i + 3], pigment = fields[i + 4];
          const emergence = smooth(.035, .09, along), white = mask * (1 - emergence);
          const phase = along * 1.10 - time * .035 + .022 * Math.sin(across * .012 + along * 10 - time * .22) + across * .0013;
          const interleave = .10 + .04 * Math.sin(across * .018 - along * 8 + time * .19);
          const a = spectrumIndex(phase), b = spectrumIndex(phase + .065);
          for (let channel = 0; channel < 3; channel++) {
            const colour = (spectrum[a + channel] * (1 - interleave) + spectrum[b + channel] * interleave) * pigment;
            const mixed = base[pixel + channel] * (1 - mask) + colour * mask;
            const value = mixed * (1 - white) + (channel === 2 ? .85 : .835) * white;
            to[pixel + channel] = SRGB[value <= 0 ? 0 : value >= 1 ? 8192 : (value * 8192 + .5) | 0];
          }
        }
        plainContext.putImageData(output, 0, 0);
      };
      draw(flowClock.value); lit = true; compose(); setReady(true); playback();
    }).catch(() => { /* Keep the source logo visible if canvas or assets are unavailable. */ });
    return () => {
      disposed = true; cancelAnimationFrame(frame);
      observer?.disconnect(); document.removeEventListener('visibilitychange', playback);
    };
  }, [reduced]);
  return <span className={`flow-mark ${ready ? 'flow-mark--ready' : ''}`}>
    <img src={SOURCE} width={384} height={129} alt="" /><canvas ref={canvasRef} aria-hidden="true" />
  </span>;
}
