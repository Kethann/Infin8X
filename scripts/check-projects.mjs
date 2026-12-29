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
    await page.locator('.reel__turn').last().click(); await page.waitForTimeout(900);
    const at = await open();
    await page.locator('.reel__turn').first().click(); await page.waitForTimeout(900);
    assert.equal(await open(), (at + 4) % 5, `${width}: previous goes back one`);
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
    console.log(`Passed ${width}px: moves by itself, previous/next, tile opens its project.`);
    await context.close();
  }));
} finally { await browser.close(); }
