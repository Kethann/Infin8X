// The moving Work screen on home. Build + preview first: CHROME=<path> node scripts/check-projects.mjs http://localhost:4173
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const base = process.argv[2] ?? 'http://localhost:4173';
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome' });
try {
  await Promise.all([[390, 844, true], [768, 1024, true], [1440, 900, false]].map(async ([width, height, touch]) => {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch });
    const page = await context.newPage(), errors = []; page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(`${base}/#projects`);
    await page.locator('.home__sections.is-ready').waitFor({ state: 'attached' });
    const show = () => page.evaluate(() => { const box = document.querySelector('.reel__split').getBoundingClientRect(); scrollTo({ top: box.top + scrollY - 80, behavior: 'instant' }); });
    const open = () => page.evaluate(() => [...document.querySelectorAll('.reel__slice')].findIndex((tile) => tile.classList.contains('is-open')));
    await show();
    const first = await open();
    await page.waitForFunction((was) => [...document.querySelectorAll('.reel__slice')].findIndex((tile) => tile.classList.contains('is-open')) !== was, first, { timeout: 9000 });
    const phone = width < 600;
    assert.equal(await page.locator('.reel__turn, .reel__steps button').count(), 0, `${width}: no lines or arrows`);
    if (touch) {
      // a sideways swipe, as the browser reports it
      const swipe = (from, to) => page.evaluate(([from, to]) => {
        const tile = document.querySelector('.reel__slice.is-open'), at = (type, x) => tile.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 5, pointerType: 'touch', clientX: x, clientY: 300 }));
        at('pointerdown', from); at('pointerup', to);
      }, [from, to]);
      await swipe(300, 180); await page.waitForTimeout(900);
      const at = await open();
      await swipe(180, 300); await page.waitForTimeout(900);
      assert.equal(await open(), (at + 4) % 5, `${width}: a swipe back goes back one`);
    }
    if (phone) {
      // the name fades in once the tile has opened; it is the only one
      await page.waitForFunction(() => { const shown = [...document.querySelectorAll('.reel__slice-tag')].filter((tag) => getComputedStyle(tag).opacity > .5); return shown.length === 1 && shown[0].closest('.is-open'); }, null, { timeout: 5000 });
    }
    if (!touch) {
      // resting the mouse on a tile opens it and holds it
      const other = ((await open()) + 1) % 5, box = await page.locator('.reel__slice').nth(other).boundingBox();
      await page.mouse.move(box.x + box.width / 2 - 12, box.y + box.height / 2); await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 4 });
      await page.waitForTimeout(3500);
      assert.equal(await open(), other, `${width}: hovering opens a tile and holds it`);
      await page.mouse.move(2, 2);
    }
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, `${width}: no sideways scroll`);
    await show(); await page.waitForTimeout(200);
    const tile = async (index) => { const box = await page.locator('.reel__slice').nth(index).boundingBox(); return [box.x + box.width / 2, box.y + box.height / 2]; };
    if (touch) {
      const other = ((await open()) + 1) % 5;
      await page.touchscreen.tap(...await tile(other)); await page.waitForTimeout(900);
      assert.equal(await open(), other, `${width}: the first tap opens a tile`);
      assert.equal(new URL(page.url()).pathname, '/', `${width}: and stays on the page`);
      await page.touchscreen.tap(...await tile(other));
    } else await page.mouse.click(...await tile(await open()));
    await page.waitForURL('**/work/*');
    assert.deepEqual(errors, []);
    console.log(`Passed ${width}px: moves by itself, ${touch ? 'swipe' : 'hover'}, tile opens its project.`);
    await context.close();
  }));
} finally { await browser.close(); }
