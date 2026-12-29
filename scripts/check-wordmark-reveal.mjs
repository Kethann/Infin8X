// Real-time check of the name's opening and of its turns with "Infinite Experience". Build + preview first:
// CHROME=<path> node scripts/check-wordmark-reveal.mjs http://localhost:4173
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const base = process.argv[2] ?? 'http://localhost:4173';
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = []; page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => {
    window.frames = []; window.turns = [];
    const watch = () => {
      const hero = document.querySelector('.hero'), face = document.querySelector('.wordmark-reveal__face'), cycle = document.querySelector('.wordmark-cycle');
      if (face && hero) {
        const shape = face.style.clipPath, tops = shape.startsWith('polygon') ? shape.slice(8, -1).split(',').map((p) => p.trim().split(' ').map(parseFloat)) : null;
        // how much of each strip is open: the polygon runs along the top edge, then back along the bottom one
        const open = tops ? Array.from({ length: 48 }, (_, i) => (tops[tops.length - 1 - i * 2][1] - tops[i * 2][1]) / 100) : null;
        const settled = hero.classList.contains('is-settled');
        if (!settled && open) window.frames.push(open);
        if (settled) { window.rest ??= shape || 'none'; const s = cycle.dataset.wordmarkState; if (window.turns.at(-1)?.s !== s) window.turns.push({ s, t: performance.now() }); }
      }
      requestAnimationFrame(watch);
    };
    requestAnimationFrame(watch);
  });
  await page.goto(`${base}/?gl=force`);
  await page.locator('.hero.is-settled').waitFor({ timeout: 40000 });
  const { frames, rest } = await page.evaluate(() => ({ frames: window.frames, rest: window.rest }));
  assert.ok(frames.length > 5, `The name opens over several frames (${frames.length})`);
  frames.forEach((open, f) => { if (f) open.forEach((v, i) => assert.ok(v >= frames[f - 1][i] - 0.011, 'Strips only ever open')); });
  const early = frames.find((open) => Math.max(...open) > 0.15);
  const widest = early.indexOf(Math.max(...early)) / 48;
  assert.ok(widest > 0.55 && widest < 0.85, `The light starts at the 8 (${widest.toFixed(2)})`);
  assert.equal(rest, 'none', 'Nothing is clipped once the intro has settled');
  // leave in the middle of a change and come back: it carries on and completes
  await page.waitForFunction(() => document.querySelector('.wordmark-cycle').dataset.wordmarkState === 'transition');
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
  await page.waitForTimeout(1500);
  assert.equal(await page.locator('.wordmark-cycle').getAttribute('data-wordmark-state'), 'transition', 'A hidden tab holds the change');
  await page.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); });
  await page.waitForFunction(() => window.turns.filter((turn) => turn.s === 'brand').length >= 2, null, { timeout: 15000 });
  assert.deepEqual(await page.evaluate(() => window.turns.slice(0, 5).map((turn) => turn.s)), ['brand', 'transition', 'experience', 'transition', 'brand']);
  const end = await page.evaluate(() => [...document.querySelectorAll('[data-cycle-face]')].map((face) => [face.style.opacity, face.style.clipPath || 'none']));
  assert.deepEqual(end, [['1', 'none'], ['0', 'none']]);
  assert.deepEqual(errors, []);
  console.log(`Passed: ${frames.length} opening frames from the 8 outwards, both turns complete, held and resumed in a hidden tab.`);
} finally { await browser.close(); }
