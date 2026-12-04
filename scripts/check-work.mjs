// Start npm run dev first. Usage: npm run check:work -- http://127.0.0.1:5173
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const base = process.argv[2] ?? 'http://127.0.0.1:5173';
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const errors = [];
try {
  for (const width of [390, 768, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base + '/work');
    assert.equal(await page.locator('.work-card').count(), 11);
    const firstFilters = page.getByRole('navigation', { name: 'Work by service' });
    await firstFilters.getByRole('link', { name: /Apps & software/ }).dispatchEvent('click');
    await firstFilters.getByRole('link', { name: /All work/ }).dispatchEvent('click');
    await page.waitForTimeout(550);
    assert.equal(new URL(page.url()).pathname, '/work', 'Reselecting the current page cancels a pending choice');
    const filters = page.getByRole('navigation', { name: 'Work by service' });
    await filters.getByRole('link', { name: /Apps & software/ }).dispatchEvent('click');
    await filters.getByRole('link', { name: /Websites & web apps/ }).dispatchEvent('click');
    await page.waitForURL('**/services/websites');
    assert.equal(await page.locator('.work-card').count(), 4, 'Latest click must win during a dissolve');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
    if (width === 390) {
      await page.getByRole('button', { name: 'Open menu' }).click();
      await page.locator('#mobile-menu').getByRole('link', { name: 'Work', exact: true }).click();
      await page.waitForURL('**/work');
      assert.equal(await page.locator('#mobile-menu').isHidden(), true);
    }
    await page.close();
  }
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.on('pageerror', error => errors.push(error.message));
  for (const slug of ['kaaya-cafe', 'dolly-design-studio', 'unicre8', 'ka', 'on-site', 'kaaya-dashboard', 'panda-assistant', 'kaaya-cafe-intro', 'dolly-design-studio-intro', 'unicre8-intro', 'ka-intro']) {
    await page.goto(base + '/work/' + slug);
    const broken = await page.locator('img').evaluateAll(async images => {
      images.forEach(image => image.loading = 'eager');
      await Promise.all(images.map(image => image.decode().catch(() => {})));
      return images.filter(image => !image.naturalWidth).map(image => image.src);
    });
    assert.deepEqual(broken, [], slug + ' images');
    const video = page.locator('video');
    if (await video.count()) {
      await video.evaluate(element => { element.load(); });
      await page.waitForFunction(() => document.querySelector('video')?.readyState >= 1);
      assert.ok(await video.evaluate(element => element.duration > 0), slug + ' video');
      if (slug.endsWith('-intro')) {
        const duration = await video.evaluate(element => element.duration);
        assert.ok(duration >= 6 && duration <= 12, slug + ' concise showcase duration');
        await video.scrollIntoViewIfNeeded();
        const playback = await video.evaluate(async element => {
          element.muted = true;
          let frames = 0;
          let active = true;
          const sample = () => { if (active) { frames++; element.requestVideoFrameCallback(sample); } };
          element.requestVideoFrameCallback(sample);
          await element.play();
          await new Promise(resolve => setTimeout(resolve, 1200));
          active = false;
          const quality = element.getVideoPlaybackQuality();
          return { time: element.currentTime, frames, dropped: quality.droppedVideoFrames, total: quality.totalVideoFrames };
        });
        assert.ok(playback.time > 0.7 && playback.frames > 15, slug + ' decoded moving playback');
        assert.ok(playback.dropped / Math.max(1, playback.total) < 0.15, slug + ' excessive decoder frame drops');
        await video.evaluate(element => element.pause());
        await video.evaluate(element => { element.currentTime = element.duration - 0.5; });
        await page.waitForFunction(() => document.querySelector('video')?.readyState >= 2);
      }
    }
  }
  await page.getByRole('link', { name: 'Discuss a project', exact: true }).click();
  await page.waitForURL(base + '/');
  await page.waitForFunction(() => {
    const target = document.getElementById('contact')?.getBoundingClientRect();
    return target && target.top >= -100 && target.top < 200;
  });
  await page.goto(base + '/work/demo/index.html');
  await page.getByRole('button', { name: 'Confirm payment received' }).click();
  await page.getByRole('button', { name: 'Accept order', exact: true }).waitFor();
  await page.getByRole('button', { name: 'Menu & designs' }).click();
  const availability = page.getByLabel('Availability for Iced Caramel Latte');
  await availability.selectOption('paused');
  await page.getByRole('status').waitFor();
  assert.equal(await availability.inputValue(), 'paused');
  await page.reload();
  await page.getByRole('button', { name: 'Menu & designs' }).click();
  assert.equal(await page.getByLabel('Availability for Iced Caramel Latte').inputValue(), 'available');
  assert.deepEqual(errors, []);
  console.log('Passed: responsive work routes, rapid selection, mobile menu, media, Contact jump and sample dashboard reset.');
} finally {
  await browser.close();
}
