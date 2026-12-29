// SPDX-License-Identifier: MIT
// @ts-check
import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

test('CAL-UX-DOC-E1: Caliber v2.1 guide renders zero-CLS Chaos VR lockups, dark mode, WCAG AA, and 320px/375px zero overflow', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.setViewportSize({width: 375, height: 812});
  await page.goto('/chaos/guides/caliber-v2-1-motion-and-components');
  await page.evaluate(() => document.fonts.ready);

  const lightImg = page.locator('img.caliber-only-light[src="/img/brand/chaosvr-lockup-light.svg"]');
  const darkImg = page.locator('img.caliber-only-dark[src="/img/brand/chaosvr-lockup-dark.svg"]');
  await expect(lightImg).toHaveAttribute('width', '858');
  await expect(lightImg).toHaveAttribute('height', '240');
  await expect(darkImg).toHaveAttribute('width', '858');
  await expect(darkImg).toHaveAttribute('height', '240');
  await expect(lightImg).toBeVisible();
  await expect(darkImg).toBeHidden();
  expect(await lightImg.evaluate((el) => el instanceof HTMLImageElement && el.complete && el.naturalWidth === 858)).toBe(true);

  const cls = await page.evaluate(() => new Promise((resolve) => {
    let total = 0;
    const obs = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        // @ts-ignore
        if (!entry.hadRecentInput) total += entry.value;
      }
    });
    obs.observe({type: 'layout-shift', buffered: true});
    requestAnimationFrame(() => requestAnimationFrame(() => { obs.disconnect(); resolve(total); }));
  }));
  expect(cls).toBe(0);

  for (const width of [375, 320]) {
    await page.setViewportSize({width, height: 812});
    const ok = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
    expect(ok).toBe(true);
  }

  expect((await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze()).violations).toEqual([]);

  await page.emulateMedia({colorScheme: 'dark', reducedMotion: 'reduce'});
  await page.goto('/chaos/guides/caliber-v2-1-motion-and-components?docusaurus-theme=dark');
  for (let click = 0; click < 3 && (await page.locator('html').getAttribute('data-theme')) !== 'dark'; click += 1) {
    await page.getByRole('button', {name: /Switch between dark and light mode/}).click();
  }
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(lightImg).toBeHidden();
  await expect(darkImg).toBeVisible();
  expect(await darkImg.evaluate((el) => el instanceof HTMLImageElement && el.complete && el.naturalWidth === 858)).toBe(true);
  expect((await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze()).violations).toEqual([]);
});
