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
  test.setTimeout(60_000);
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

  const parseMatrix = (transform: string) => {
    if (!transform || transform === 'none') return {a: 1, d: 1, tx: 0, ty: 0};
    const match = transform.match(/^matrix\(([^)]+)\)$/);
    if (!match) return null;
    const parts = match[1].split(',').map((n) => Number(n.trim()));
    return {a: parts[0], d: parts[3], tx: parts[4], ty: parts[5]};
  };

  const assertMobileContainment = async (viewportWidth: number) => {
    await page.setViewportSize({width: viewportWidth, height: 812});
    const metrics = await page.evaluate(() => {
      const stageEl = document.querySelector('[data-testid="dmp-motion-stage"]');
      const puckEl = document.querySelector('[data-testid="dmp-motion-puck"]');
      const shellEl = document.querySelector('[data-caliber-kit="CaliberMotionPhysicsPreview"]');
      if (!stageEl || !puckEl || !shellEl) return null;
      const stageRect = stageEl.getBoundingClientRect();
      const puckRect = puckEl.getBoundingClientRect();
      const shellRect = shellEl.getBoundingClientRect();
      return {
        viewport: window.innerWidth,
        shellRight: shellRect.right,
        stageLeft: stageRect.left,
        stageRight: stageRect.right,
        puckLeft: puckRect.left,
        puckRight: puckRect.right,
        scrollWidth: document.documentElement.scrollWidth,
      };
    });
    expect(metrics).not.toBeNull();
    expect(metrics!.scrollWidth).toBeLessThanOrEqual(metrics!.viewport + 1);
    expect(metrics!.shellRight).toBeLessThanOrEqual(metrics!.viewport + 1);
    expect(metrics!.puckLeft).toBeGreaterThanOrEqual(metrics!.stageLeft - 1);
    expect(metrics!.puckRight).toBeLessThanOrEqual(metrics!.stageRight + 1);
  };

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

  expect(await measureCls()).toBe(0);

  // Verify interactive motion preview toggle and all 3 presets in Light + reduced-motion
  const toggleBtn = page.getByTestId('dmp-motion-toggle');
  const stage = page.getByTestId('dmp-motion-stage');
  const puck = page.getByTestId('dmp-motion-puck');
  const telemetry = page.getByTestId('dmp-motion-telemetry');

  await expect(toggleBtn).toHaveText('Preview Transition');
  await expect(toggleBtn).toHaveAttribute('aria-pressed', 'false');
  await expect(stage).toHaveAttribute('data-state', 'rest');
  await toggleBtn.click();
  await expect(toggleBtn).toHaveText('Preview Transition');
  await expect(toggleBtn).toHaveAttribute('aria-pressed', 'true');
  await expect(stage).toHaveAttribute('data-state', 'active');
  await expect(puck).toHaveAttribute('data-active', 'true');

  // Under prefers-reduced-motion: reduce, spatial translation must stay identity across all presets
  // and opacity dissolve engages (< 1).
  const springReduced = parseMatrix(await puck.evaluate((el) => getComputedStyle(el).transform));
  expect(springReduced).toEqual({a: 1, d: 1, tx: 0, ty: 0});
  await expect
    .poll(async () => Number(await puck.evaluate((el) => getComputedStyle(el).opacity)))
    .toBeLessThan(0.95);

  await page.getByRole('button', {name: 'Squash & Stretch'}).click();
  await expect(puck).toHaveAttribute('data-mode', 'squash');
  await expect(telemetry).toContainText('mode=squash');
  await expect(telemetry).toContainText('scaleX(1.06)');
  const squashReduced = parseMatrix(await puck.evaluate((el) => getComputedStyle(el).transform));
  expect(squashReduced).toEqual({a: 1, d: 1, tx: 0, ty: 0});

  await page.getByRole('button', {name: 'Reduced Motion'}).click();
  await expect(puck).toHaveAttribute('data-mode', 'reduced');
  await expect(telemetry).toContainText('mode=reduced');
  const reducedPreset = parseMatrix(await puck.evaluate((el) => getComputedStyle(el).transform));
  expect(reducedPreset).toEqual({a: 1, d: 1, tx: 0, ty: 0});

  expect(await measureCls()).toBe(0);

  // Mobile bounding-box containment guards in Light mode (with active puck)
  await page.getByRole('button', {name: 'Squash & Stretch'}).click();
  for (const width of [375, 320]) {
    await assertMobileContainment(width);
  }
  await page.setViewportSize({width: 1280, height: 900});

  expect((await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze()).violations).toEqual([]);

  // 2. Dark theme + no-preference motion (verify actual GPU transform, Squash & Stretch scale, and RTL mirror)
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

  await toggleBtn.click();
  await expect(stage).toHaveAttribute('data-state', 'active');
  await expect(puck).toHaveAttribute('data-active', 'true');
  await expect
    .poll(async () => parseMatrix(await puck.evaluate((el) => getComputedStyle(el).transform))?.tx ?? 0)
    .toBeGreaterThan(60);

  // Squash & Stretch conserves area (scaleX > 1, scaleY < 1)
  await page.getByRole('button', {name: 'Squash & Stretch'}).click();
  await expect
    .poll(async () => {
      const m = parseMatrix(await puck.evaluate((el) => getComputedStyle(el).transform));
      return m ? m.a > 1.04 && m.d < 0.96 : false;
    })
    .toBe(true);

  // RTL logical transform mirrors X travel negative
  await page.evaluate(() => {
    document.documentElement.setAttribute('dir', 'rtl');
  });
  await expect
    .poll(async () => parseMatrix(await puck.evaluate((el) => getComputedStyle(el).transform))?.tx ?? 0)
    .toBeLessThan(-50);
  await page.evaluate(() => {
    document.documentElement.setAttribute('dir', 'ltr');
  });

  // Mobile bounding-box containment in Dark mode with active puck (wait for LTR mobile tx to settle)
  for (const width of [375, 320]) {
    await page.setViewportSize({width, height: 812});
    await expect
      .poll(async () => {
        const m = parseMatrix(await puck.evaluate((el) => getComputedStyle(el).transform));
        return m ? m.tx >= 18 && m.tx <= 24 : false;
      })
      .toBe(true);
    await assertMobileContainment(width);
  }
  await page.setViewportSize({width: 1280, height: 900});

  expect(await measureCls()).toBe(0);
  expect((await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze()).violations).toEqual([]);
  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
});
