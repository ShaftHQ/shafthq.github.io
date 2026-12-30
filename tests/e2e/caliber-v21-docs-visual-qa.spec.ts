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

test('CAL-ASYNC-DOC-E1 (#1540): 4-Phase Refresh Demo deduplicates rapid triple-click, transitions success/error+Retry, enforces reduced-motion 0ms, Light/Dark/RTL/mobile containment, CLS=0, and WCAG 2.2 AA', async ({page}) => {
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

  const assertAsyncMobileContainment = async (viewportWidth: number) => {
    await page.setViewportSize({width: viewportWidth, height: 812});
    const metrics = await page.evaluate(() => {
      const shellEl = document.querySelector('[data-caliber-kit="CaliberMotionPhysicsPreview"]');
      const stageEl = document.querySelector('[data-testid="dmp-async-stage"]');
      if (!shellEl || !stageEl) return null;
      const shellRect = shellEl.getBoundingClientRect();
      const stageRect = stageEl.getBoundingClientRect();
      const controlIds = ['async-refresh-btn', 'async-outcome-success', 'async-outcome-error', 'async-retry-btn'];
      const controls = controlIds
        .map((id) => document.querySelector(`[data-testid="${id}"]`))
        .filter((el): el is Element => el !== null)
        .map((el) => {
          const r = el.getBoundingClientRect();
          return {id: el.getAttribute('data-testid'), left: r.left, right: r.right};
        });
      return {
        viewport: window.innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        shellRight: shellRect.right,
        stageLeft: stageRect.left,
        stageRight: stageRect.right,
        controls,
      };
    });
    expect(metrics).not.toBeNull();
    expect(metrics!.scrollWidth).toBeLessThanOrEqual(metrics!.viewport + 1);
    expect(metrics!.shellRight).toBeLessThanOrEqual(metrics!.viewport + 1);
    expect(metrics!.controls.length).toBeGreaterThanOrEqual(3);
    for (const ctrl of metrics!.controls) {
      expect(ctrl.left, `${ctrl.id} left`).toBeGreaterThanOrEqual(metrics!.stageLeft - 1);
      expect(ctrl.right, `${ctrl.id} right`).toBeLessThanOrEqual(metrics!.stageRight + 1);
    }
  };

  // 1. Light theme + reducedMotion: 'reduce' (0ms motion parity)
  await page.emulateMedia({colorScheme: 'light', reducedMotion: 'reduce'});
  await page.setViewportSize({width: 1280, height: 900});
  await page.goto('/chaos/agents/disney-12-motion-principles-and-ui-physics');
  await page.evaluate(() => document.fonts.ready);

  await page.getByRole('button', {name: '4-Phase Refresh'}).click();
  const asyncStage = page.getByTestId('dmp-async-stage');
  const refreshBtn = page.getByTestId('async-refresh-btn');
  const refreshIcon = page.getByTestId('async-refresh-icon');
  const telemetry = page.getByTestId('dmp-motion-telemetry');
  const staleness = page.getByTestId('async-staleness');

  await expect(asyncStage).toBeVisible();
  await expect(asyncStage).toHaveAttribute('data-phase', 'idle');
  await expect(asyncStage).toHaveAttribute('data-reduced-motion', 'true');
  await expect(telemetry).toContainText('motion=0ms (reduced)');

  // Verify tabular-nums slashed-zero on staleness timestamp
  const stalenessFvn = await staleness.evaluate((el) => getComputedStyle(el).fontVariantNumeric);
  expect(stalenessFvn).toContain('tabular-nums');

  // Verify 0ms CSS transition duration on async controls under prefers-reduced-motion: reduce
  for (const tid of ['async-refresh-btn', 'async-outcome-success', 'async-outcome-error']) {
    const durMs = await page.getByTestId(tid).evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration) * 1000);
    expect(durMs, `${tid} reduced-motion transitionDuration`).toBe(0);
  }

  const idleBox = await refreshBtn.boundingBox();
  expect(idleBox).not.toBeNull();

  // Rapid triple-click must deduplicate to 1 in-flight operation (deduped=2)
  await refreshBtn.evaluate((el: HTMLButtonElement) => {
    el.click();
    el.click();
    el.click();
  });
  await expect(asyncStage).toHaveAttribute('data-phase', 'loading');
  await expect(refreshBtn).toHaveAttribute('aria-busy', 'true');

  // Non-tautological reduced-motion assertion: spinner animation on .asyncIcon while data-phase="loading" MUST be disabled
  const reducedIcon = await refreshIcon.evaluate((el) => {
    const cs = getComputedStyle(el);
    return {
      transitionMs: parseFloat(cs.transitionDuration) * 1000,
      animationName: cs.animationName,
    };
  });
  expect(reducedIcon.transitionMs).toBe(0);
  expect(reducedIcon.animationName).toBe('none');

  const loadingBox = await refreshBtn.boundingBox();
  expect(loadingBox).not.toBeNull();
  expect(Math.abs(loadingBox!.width - idleBox!.width)).toBeLessThanOrEqual(1);
  await expect(telemetry).toContainText('executed=1');
  await expect(telemetry).toContainText('deduped=2');

  // Settles into single "✓ Updated" (success), then lifecycle-safe auto-reset back to idle after 1.2s
  await expect(asyncStage).toHaveAttribute('data-phase', 'success', {timeout: 3000});
  await expect(refreshBtn).toHaveText('✓ Updated');
  await expect(staleness).toHaveText('Updated 0s ago');
  await expect(staleness).toHaveAttribute('data-stale', 'false');
  const successBox = await refreshBtn.boundingBox();
  expect(Math.abs(successBox!.width - idleBox!.width)).toBeLessThanOrEqual(1);

  await expect(asyncStage).toHaveAttribute('data-phase', 'idle', {timeout: 4000});
  await expect(refreshBtn).toContainText('Refresh');
  await expect(telemetry).toContainText('executed=1');
  expect(await measureCls()).toBe(0);

  // Error + Retry lifecycle with redacted error code and Android Doze recovery hint
  await page.getByTestId('async-outcome-error').click();
  await refreshBtn.click();
  await expect(asyncStage).toHaveAttribute('data-phase', 'loading');
  await expect(asyncStage).toHaveAttribute('data-phase', 'error', {timeout: 3000});
  await expect(telemetry).toHaveAttribute('aria-live', 'off');
  await expect(telemetry).toContainText('haptic=REJECT');
  await expect(staleness).toHaveAttribute('data-stale', 'true');
  await expect(page.getByTestId('async-alert-region')).toHaveAttribute('role', 'alert');
  await expect(page.getByTestId('async-alert-region')).toHaveAttribute('aria-live', 'assertive');
  await expect(page.getByTestId('async-error-text')).toContainText('[HTTP 503]');
  await expect(page.getByTestId('async-error-text')).toContainText('Doze');
  const retryBtn = page.getByTestId('async-retry-btn');
  await expect(retryBtn).toBeVisible();
  expect(await retryBtn.evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration) * 1000)).toBe(0);

  await retryBtn.click();
  await expect(asyncStage).toHaveAttribute('data-phase', 'loading');
  await expect(asyncStage).toHaveAttribute('data-phase', 'success', {timeout: 3000});
  await expect(refreshBtn).toHaveText('✓ Updated');
  await expect(staleness).toHaveText('Updated 0s ago');
  await expect(staleness).toHaveAttribute('data-stale', 'false');
  await expect(page.getByTestId('async-error-text')).toHaveCount(0);
  await expect(asyncStage).toHaveAttribute('data-phase', 'idle', {timeout: 4000});

  // Light mobile 375px + 320px containment & WCAG 2.2 AA
  for (const width of [375, 320]) {
    await assertAsyncMobileContainment(width);
  }
  await page.setViewportSize({width: 1280, height: 900});
  expect(await measureCls()).toBe(0);
  expect((await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze()).violations).toEqual([]);

  // 2. Dark theme + no-preference motion (verify real spin animation + transitionDuration > 0) + RTL + mobile 375px/320px + WCAG 2.2 AA
  await page.emulateMedia({colorScheme: 'dark', reducedMotion: 'no-preference'});
  await page.goto('/chaos/agents/disney-12-motion-principles-and-ui-physics?docusaurus-theme=dark');
  for (let click = 0; click < 3 && (await page.locator('html').getAttribute('data-theme')) !== 'dark'; click += 1) {
    await page.getByRole('button', {name: /Switch between dark and light mode/}).click();
  }
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  await page.getByRole('button', {name: '4-Phase Refresh'}).click();
  await expect(asyncStage).toHaveAttribute('data-reduced-motion', 'false');
  await expect(telemetry).toContainText('motion=180ms/220ms');

  await page.getByTestId('async-outcome-error').click();
  await refreshBtn.click();
  await expect(asyncStage).toHaveAttribute('data-phase', 'loading');
  const activeMotion = await refreshIcon.evaluate((el) => {
    const cs = getComputedStyle(el);
    return {
      animationName: cs.animationName,
      transitionMs: parseFloat(cs.transitionDuration) * 1000,
    };
  });
  expect(activeMotion.animationName).not.toBe('none');
  expect(activeMotion.transitionMs).toBeGreaterThan(0);

  await expect(asyncStage).toHaveAttribute('data-phase', 'error', {timeout: 3000});
  await expect(page.getByTestId('async-retry-btn')).toBeVisible();
  expect((await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze()).violations).toEqual([]);
  expect(await measureCls()).toBe(0);

  // Dark mobile 375px + 320px containment in LTR and RTL (including visible Retry button)
  for (const width of [375, 320]) {
    await assertAsyncMobileContainment(width);
  }
  await page.evaluate(() => {
    document.documentElement.setAttribute('dir', 'rtl');
  });
  for (const width of [375, 320]) {
    await assertAsyncMobileContainment(width);
  }
  await page.evaluate(() => {
    document.documentElement.setAttribute('dir', 'ltr');
  });
  await page.setViewportSize({width: 1280, height: 900});

  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
});
