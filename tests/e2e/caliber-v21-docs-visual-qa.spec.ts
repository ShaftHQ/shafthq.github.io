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

test('DMP-DOC-E1: Disney 12 UI Motion Physics guide renders zero-CLS dual-theme SVGs, interactive preview, reduced-motion, and WCAG AA', async ({page}) => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
  });

  const measureCls = () =>
    page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          let total = 0;
          const obs = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              // @ts-ignore
              if (!entry.hadRecentInput) total += entry.value;
            }
          });
          obs.observe({type: 'layout-shift', buffered: true});
          requestAnimationFrame(() =>
            requestAnimationFrame(() => {
              obs.disconnect();
              resolve(total);
            }),
          );
        }),
    );

  // 1. Light theme + prefers-reduced-motion: reduce
  await page.emulateMedia({colorScheme: 'light', reducedMotion: 'reduce'});
  await page.setViewportSize({width: 1280, height: 900});
  await page.goto('/chaos/agents/disney-12-motion-principles-and-ui-physics');
  await page.evaluate(() => document.fonts.ready);

  const lightSvg = page.locator('img.caliber-only-light[src="/img/chaos/disney-12-motion-principles-pipeline-light.svg"]');
  const darkSvg = page.locator('img.caliber-only-dark[src="/img/chaos/disney-12-motion-principles-pipeline-dark.svg"]');
  await expect(lightSvg).toHaveAttribute('width', '840');
  await expect(lightSvg).toHaveAttribute('height', '340');
  await expect(darkSvg).toHaveAttribute('width', '840');
  await expect(darkSvg).toHaveAttribute('height', '340');
  await expect(lightSvg).toBeVisible();
  await expect(darkSvg).toBeHidden();
  expect(
    await lightSvg.evaluate((el) => el instanceof HTMLImageElement && el.complete && el.naturalWidth === 840 && el.naturalHeight === 340),
  ).toBe(true);

  expect(await measureCls()).toBeLessThanOrEqual(0.01);

  // Verify interactive motion preview toggle and preset switch in Light + reduced-motion
  const toggleBtn = page.getByTestId('dmp-motion-toggle');
  const stage = page.getByTestId('dmp-motion-stage');
  const puck = page.getByTestId('dmp-motion-puck');
  const telemetry = page.getByTestId('dmp-motion-telemetry');

  await expect(toggleBtn).toHaveAttribute('aria-pressed', 'false');
  await expect(stage).toHaveAttribute('data-state', 'rest');
  await toggleBtn.click();
  await expect(toggleBtn).toHaveAttribute('aria-pressed', 'true');
  await expect(stage).toHaveAttribute('data-state', 'active');
  await expect(puck).toHaveAttribute('data-active', 'true');

  // Under prefers-reduced-motion: reduce, spatial translation must collapse to identity matrix (no X travel)
  const reducedTransform = await puck.evaluate((el) => getComputedStyle(el).transform);
  expect(reducedTransform === 'none' || reducedTransform === 'matrix(1, 0, 0, 1, 0, 0)').toBe(true);

  await page.getByRole('button', {name: 'Squash & Stretch'}).click();
  await expect(puck).toHaveAttribute('data-mode', 'squash');
  await expect(telemetry).toContainText('mode=squash');
  await expect(telemetry).toContainText('scaleX(1.06)');

  expect(await measureCls()).toBeLessThanOrEqual(0.01);

  // Mobile overflow guards
  for (const width of [375, 320]) {
    await page.setViewportSize({width, height: 812});
    const fits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
    expect(fits).toBe(true);
  }
  await page.setViewportSize({width: 1280, height: 900});

  expect((await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze()).violations).toEqual([]);

  // 2. Dark theme + no-preference motion
  await page.emulateMedia({colorScheme: 'dark', reducedMotion: 'no-preference'});
  await page.goto('/chaos/agents/disney-12-motion-principles-and-ui-physics?docusaurus-theme=dark');
  for (let click = 0; click < 3 && (await page.locator('html').getAttribute('data-theme')) !== 'dark'; click += 1) {
    await page.getByRole('button', {name: /Switch between dark and light mode/}).click();
  }
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(lightSvg).toBeHidden();
  await expect(darkSvg).toBeVisible();
  expect(
    await darkSvg.evaluate((el) => el instanceof HTMLImageElement && el.complete && el.naturalWidth === 840 && el.naturalHeight === 340),
  ).toBe(true);

  // Interactive preview toggle under normal motion in Dark mode
  await toggleBtn.click();
  await expect(stage).toHaveAttribute('data-state', 'active');
  await expect(puck).toHaveAttribute('data-active', 'true');
  expect(await measureCls()).toBeLessThanOrEqual(0.01);

  expect((await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze()).violations).toEqual([]);
  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
});
