// SPDX-License-Identifier: MIT
// @ts-check
import fs from 'node:fs';
import path from 'node:path';
import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'];
const REPO_ROOT = path.resolve(__dirname, '..', '..');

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

// #1534: Full Caliber v2.1 WCAG 2.2 SC 1.4.11 contrast, reduced-motion 0ms,
// 33-hex blocklist (including #E11D48), font metric contract (size-adjust: 110.5%),
// and 0 axe-core violations across Desktop (1440x900) and Mobile (390x844) in Light & Dark modes.
const CALIBER_V21_GATE_ROUTES = ['/', '/shaft/', '/chaos/', '/chaos/vr/'];
const CALIBER_V21_VIEWPORTS = [
  {name: 'desktop', width: 1440, height: 900},
  {name: 'mobile', width: 390, height: 844},
];

test.describe('CAL-V21-GATE (#1534): SC 1.4.11 >=3:1 borders/focus, >=4.5:1 text, 0ms reduced-motion, 33-hex scan, and 0 axe violations', () => {
  for (const theme of ['light', 'dark'] as const) {
    for (const viewport of CALIBER_V21_VIEWPORTS) {
      test(`${theme} ${viewport.name} (${viewport.width}x${viewport.height}) across /, /shaft/, /chaos/, /chaos/vr/`, async ({page}) => {
        test.setTimeout(90_000);
        const palette = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'brand-palette.json'), 'utf8'));
        const bannedHexes: string[] = palette.bannedHexBlocklist;
        expect(bannedHexes.length, 'brand-palette.json must list all 33 banned Caliber v2.1 hexes').toBe(33);
        expect(bannedHexes, '33-hex blocklist must include #E11D48').toContain('#E11D48');
        const bannedPatternSource = `#(?:${bannedHexes.map((h) => h.slice(1)).join('|')})(?:[0-9a-f]{2})?(?![0-9a-f])`;
        const bannedRgbPatternSource = `rgba?\\(\\s*(?:${bannedHexes
          .map((h) => {
            const r = parseInt(h.slice(1, 3), 16);
            const g = parseInt(h.slice(3, 5), 16);
            const b = parseInt(h.slice(5, 7), 16);
            return `${r}(?:\\s*,\\s*|\\s+)${g}(?:\\s*,\\s*|\\s+)${b}`;
          })
          .join('|')})(?=\\s*[,/)])`;

        const expectedFocusRgb = theme === 'dark' ? 'rgb(100, 116, 139)' : 'rgb(82, 99, 120)';
        const expectedFocusHex = theme === 'dark' ? '#64748B' : '#526378';
        const canvasRgb = theme === 'dark' ? {r: 15, g: 23, b: 42} : {r: 255, g: 255, b: 255};
        const pageErrors: string[] = [];
        page.on('pageerror', (err) => pageErrors.push(err.message));

        await page.emulateMedia({colorScheme: theme, reducedMotion: 'reduce'});
        await page.setViewportSize({width: viewport.width, height: viewport.height});

        for (const route of CALIBER_V21_GATE_ROUTES) {
          const resp = await page.goto(`${route}?docusaurus-theme=${theme}`, {waitUntil: 'networkidle'});
          expect(resp?.status(), `${route} HTTP 200`).toBe(200);
          await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
          await page.evaluate(() => document.fonts.ready);

          // 1. Verify 33-hex & rgb()/rgba() blocklist has 0 occurrences across stylesheets, [style], SVGs, and computed styles
          const hexViolations = await page.evaluate(
            ({patternSrc, rgbPatternSrc}) => {
              const hexRe = new RegExp(patternSrc, 'gi');
              const rgbRe = new RegExp(rgbPatternSrc, 'gi');
              const hits: string[] = [];
              const scan = (text: string, prefix: string) => {
                for (const m of text.match(hexRe) || []) hits.push(`${prefix}:${m.toUpperCase()}`);
                for (const m of text.match(rgbRe) || []) hits.push(`${prefix}-rgb:${m})`);
              };
              for (const sheet of [...document.styleSheets]) {
                let rules: CSSRuleList | null = null;
                try {
                  rules = sheet.cssRules;
                } catch {
                  continue;
                }
                if (!rules) continue;
                for (const rule of [...rules]) {
                  scan(rule.cssText, 'css');
                }
              }
              for (const el of document.querySelectorAll('[style]')) {
                scan(el.getAttribute('style') || '', 'inline-style');
              }
              for (const svg of document.querySelectorAll('svg')) {
                scan(svg.outerHTML, 'svg');
              }
              const computedProps = [
                'color',
                'backgroundColor',
                'borderTopColor',
                'borderRightColor',
                'borderBottomColor',
                'borderLeftColor',
                'outlineColor',
                'fill',
                'stroke',
              ] as const;
              for (const el of document.querySelectorAll('a, button, input, select, main h1, main h2, main p, article, .navbar, svg *')) {
                const cs = getComputedStyle(el);
                for (const prop of computedProps) {
                  const val = cs[prop];
                  if (val && rgbRe.test(val)) {
                    rgbRe.lastIndex = 0;
                    hits.push(`computed-${prop}:${val}`);
                  }
                }
              }
              return [...new Set(hits)];
            },
            {patternSrc: bannedPatternSource, rgbPatternSrc: bannedRgbPatternSource},
          );
          expect(hexViolations, `${route} (${theme} ${viewport.name}) banned 33-hex/rgb leaks`).toEqual([]);

          // 2. Verify Caliber Duo fallback font metric contract (size-adjust: 110.5%) & Caliber v2.1 focus/border tokens
          const tokenCheck = await page.evaluate(() => {
            const rootStyle = getComputedStyle(document.documentElement);
            let hasSizeAdjust = false;
            for (const sheet of [...document.styleSheets]) {
              let rules: CSSRuleList | null = null;
              try {
                rules = sheet.cssRules;
              } catch {
                continue;
              }
              if (!rules) continue;
              for (const rule of [...rules]) {
                if (
                  rule.type === CSSRule.FONT_FACE_RULE &&
                  /Caliber Text Fallback/i.test(rule.cssText) &&
                  /size-adjust\s*:\s*110\.5%/i.test(rule.cssText)
                ) {
                  hasSizeAdjust = true;
                }
              }
            }
            return {
              hasSizeAdjust,
              calBorder: rootStyle.getPropertyValue('--cal-v21-border').trim().toUpperCase(),
              calFocus: rootStyle.getPropertyValue('--cal-v21-focus').trim().toUpperCase(),
            };
          });
          expect(tokenCheck.hasSizeAdjust, `${route} must declare Caliber Text Fallback size-adjust: 110.5%`).toBe(true);
          expect(tokenCheck.calBorder, `${route} (${theme}) --cal-v21-border`).toBe(expectedFocusHex);
          expect(tokenCheck.calFocus, `${route} (${theme}) --cal-v21-focus`).toBe(expectedFocusHex);

          // 3. Keyboard Tab focus-visible SC 1.4.11 contrast >= 3.0:1 (#64748B dark / #526378 light)
          // Audit BOTH a visible navbar control AND a visible <main> interactive control.
          const inspectActiveFocus = async () =>
            page.evaluate((baseCanvas) => {
              const parseRgba = (raw: string) => {
                const m = raw.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
                if (!m) return null;
                return {r: +m[1], g: +m[2], b: +m[3], a: m[4] !== undefined ? +m[4] : 1};
              };
              const composite = (fg: {r: number; g: number; b: number; a: number}, bg: {r: number; g: number; b: number}) => ({
                r: fg.r * fg.a + bg.r * (1 - fg.a),
                g: fg.g * fg.a + bg.g * (1 - fg.a),
                b: fg.b * fg.a + bg.b * (1 - fg.a),
              });
              const relLum = (c: {r: number; g: number; b: number}) => {
                const ch = (v: number) => {
                  const s = v / 255;
                  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
                };
                return 0.2126 * ch(c.r) + 0.7152 * ch(c.g) + 0.0722 * ch(c.b);
              };
              const contrast = (a: {r: number; g: number; b: number}, b: {r: number; g: number; b: number}) => {
                const la = relLum(a);
                const lb = relLum(b);
                return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
              };
              const resolveBg = (el: Element | null) => {
                const stack: Array<{r: number; g: number; b: number; a: number}> = [];
                let cur: Element | null = el;
                while (cur) {
                  const bg = parseRgba(getComputedStyle(cur).backgroundColor);
                  if (bg && bg.a > 0) {
                    stack.push(bg);
                    if (bg.a >= 0.99) break;
                  }
                  cur = cur.parentElement;
                }
                let acc = {...baseCanvas};
                for (let i = stack.length - 1; i >= 0; i -= 1) {
                  acc = composite(stack[i], acc);
                }
                return acc;
              };
              const el = document.activeElement;
              if (!el || el === document.body) return null;
              if (el.getAttribute('href')?.includes('skipToContent')) return null;
              const rect = el.getBoundingClientRect();
              if (rect.width === 0 || rect.height === 0) return null;
              const cs = getComputedStyle(el);
              if (cs.visibility === 'hidden' || cs.display === 'none') return null;
              const ring = parseRgba(cs.outlineColor);
              if (!ring || ring.a === 0) return null;
              const bg = resolveBg(el.parentElement);
              const compositedRing = ring.a < 1 ? composite(ring, bg) : ring;
              return {
                tag: el.tagName,
                inMain: Boolean(el.closest('main')),
                outlineColor: cs.outlineColor,
                outlineWidth: parseFloat(cs.outlineWidth) || 0,
                outlineStyle: cs.outlineStyle,
                ratio: contrast(compositedRing, bg),
              };
            }, canvasRgb);

          let navFocusResult: Awaited<ReturnType<typeof inspectActiveFocus>> = null;
          for (let step = 0; step < 10; step += 1) {
            await page.keyboard.press('Tab');
            const candidate = await inspectActiveFocus();
            if (candidate && !candidate.inMain) {
              navFocusResult = candidate;
              break;
            }
          }
          expect(navFocusResult, `${route} (${theme} ${viewport.name}) must expose visible navbar focus ring`).not.toBeNull();
          expect(navFocusResult!.outlineStyle).toBe('solid');
          expect(navFocusResult!.outlineWidth).toBeGreaterThanOrEqual(2);
          expect(navFocusResult!.outlineColor, `${route} (${theme}) navbar focus ring color`).toBe(expectedFocusRgb);
          expect(
            navFocusResult!.ratio,
            `${route} (${theme} ${viewport.name}) navbar focus ring contrast ${navFocusResult!.ratio.toFixed(2)}:1 < 3.0:1`,
          ).toBeGreaterThanOrEqual(3.0);

          // Also keyboard-focus a real visible interactive control inside <main>
          const mainInteractive = page.locator('main a[href]:visible, main button:visible').first();
          await expect(mainInteractive).toBeVisible();
          await mainInteractive.focus();
          await page.keyboard.press('Tab');
          let mainFocusResult = await inspectActiveFocus();
          if (!mainFocusResult || !mainFocusResult.inMain) {
            await mainInteractive.focus();
            await page.keyboard.press('Shift+Tab');
            await page.keyboard.press('Tab');
            mainFocusResult = await inspectActiveFocus();
          }
          expect(mainFocusResult, `${route} (${theme} ${viewport.name}) must expose visible <main> focus ring`).not.toBeNull();
          expect(mainFocusResult!.inMain, `${route} (${theme} ${viewport.name}) focused element must be inside <main>`).toBe(true);
          expect(mainFocusResult!.outlineStyle).toBe('solid');
          expect(mainFocusResult!.outlineWidth).toBeGreaterThanOrEqual(2);
          expect(mainFocusResult!.outlineColor, `${route} (${theme}) <main> focus ring color`).toBe(expectedFocusRgb);
          expect(
            mainFocusResult!.ratio,
            `${route} (${theme} ${viewport.name}) <main> focus ring contrast ${mainFocusResult!.ratio.toFixed(2)}:1 < 3.0:1`,
          ).toBeGreaterThanOrEqual(3.0);

          // 4. Computed text contrast (>= 4.5:1 normal text, >= 3.0:1 large text) AND SC 1.4.11 border contrast (>= 3.0:1)
          const contrastReport = await page.evaluate((baseCanvas) => {
            const parseRgba = (raw: string) => {
              const m = raw.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
              if (!m) return null;
              return {r: +m[1], g: +m[2], b: +m[3], a: m[4] !== undefined ? +m[4] : 1};
            };
            const composite = (fg: {r: number; g: number; b: number; a: number}, bg: {r: number; g: number; b: number}) => ({
              r: fg.r * fg.a + bg.r * (1 - fg.a),
              g: fg.g * fg.a + bg.g * (1 - fg.a),
              b: fg.b * fg.a + bg.b * (1 - fg.a),
            });
            const relLum = (c: {r: number; g: number; b: number}) => {
              const ch = (v: number) => {
                const s = v / 255;
                return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
              };
              return 0.2126 * ch(c.r) + 0.7152 * ch(c.g) + 0.0722 * ch(c.b);
            };
            const contrast = (a: {r: number; g: number; b: number}, b: {r: number; g: number; b: number}) => {
              const la = relLum(a);
              const lb = relLum(b);
              return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
            };
            const resolveBg = (el: Element | null) => {
              const stack: Array<{r: number; g: number; b: number; a: number}> = [];
              let cur: Element | null = el;
              while (cur) {
                const bg = parseRgba(getComputedStyle(cur).backgroundColor);
                if (bg && bg.a > 0) {
                  stack.push(bg);
                  if (bg.a >= 0.99) break;
                }
                cur = cur.parentElement;
              }
              let acc = {...baseCanvas};
              for (let i = stack.length - 1; i >= 0; i -= 1) {
                acc = composite(stack[i], acc);
              }
              return acc;
            };

            const textIssues: string[] = [];
            const borderIssues: string[] = [];
            let borderedControlsChecked = 0;

            const textNodes = [
              ...document.querySelectorAll('main h1, main h2, main p, article h1, article p, .navbar__link, .theme-last-updated'),
            ];
            for (const el of textNodes) {
              const rect = el.getBoundingClientRect();
              const cs = getComputedStyle(el);
              if (rect.width === 0 || rect.height === 0 || cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) {
                continue;
              }
              if (!(el.textContent || '').trim()) continue;
              const fgRaw = parseRgba(cs.color);
              if (!fgRaw) continue;
              const bg = resolveBg(el);
              const fg = fgRaw.a < 1 ? composite(fgRaw, bg) : fgRaw;
              const fontSize = parseFloat(cs.fontSize);
              const fontWeight = parseFloat(cs.fontWeight);
              const isLarge = fontSize >= 24 || (fontWeight >= 700 && fontSize >= 18.66);
              const minReq = isLarge ? 3.0 : 4.5;
              const ratio = contrast(fg, bg);
              if (ratio < minReq) {
                textIssues.push(
                  `text ${el.tagName.toLowerCase()} "${(el.textContent || '').trim().slice(0, 32)}": ${ratio.toFixed(2)}:1 < ${minReq}:1`,
                );
              }
            }

            const borderControls = [
              ...document.querySelectorAll(
                '.navbar__search-input, .doc-card, .cal-v21-kit, [class*="quickBtn"], [class*="secondaryCta"], [class*="productCard"]',
              ),
            ];
            for (const el of borderControls) {
              const rect = el.getBoundingClientRect();
              const cs = getComputedStyle(el);
              if (rect.width === 0 || rect.height === 0 || cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) {
                continue;
              }
              const bw = parseFloat(cs.borderTopWidth) || 0;
              if (bw < 1 || cs.borderTopStyle === 'none') continue;
              const bcRaw = parseRgba(cs.borderTopColor);
              if (!bcRaw || bcRaw.a === 0) continue;
              const adjBg = resolveBg(el.parentElement);
              const compositedBorder = bcRaw.a < 1 ? composite(bcRaw, adjBg) : bcRaw;
              const ratio = contrast(compositedBorder, adjBg);
              borderedControlsChecked += 1;
              if (ratio < 3.0) {
                borderIssues.push(
                  `border ${el.tagName.toLowerCase()}.${String(el.className || '').slice(0, 28)} ${cs.borderTopColor}: ${ratio.toFixed(2)}:1 < 3.0:1`,
                );
              }
            }
            return {textIssues, borderIssues, borderedControlsChecked};
          }, canvasRgb);
          expect(contrastReport.textIssues, `${route} (${theme} ${viewport.name}) text contrast failures`).toEqual([]);
          expect(
            contrastReport.borderedControlsChecked,
            `${route} (${theme} ${viewport.name}) must audit >= 1 visible bordered UI control`,
          ).toBeGreaterThanOrEqual(1);
          expect(contrastReport.borderIssues, `${route} (${theme} ${viewport.name}) SC 1.4.11 border contrast failures`).toEqual([]);

          // 5. prefers-reduced-motion: reduce collapses CSS transition/animation durations to 0ms on interactive components & pseudo-elements
          const motionFailures = await page.evaluate(() => {
            const parseMaxMs = (raw: string) =>
              Math.max(
                ...raw
                  .split(',')
                  .map((tok) => {
                    const t = tok.trim();
                    if (!t) return 0;
                    if (t.endsWith('ms')) return parseFloat(t) || 0;
                    if (t.endsWith('s')) return (parseFloat(t) || 0) * 1000;
                    return parseFloat(t) || 0;
                  }),
              );
            const offenders: string[] = [];
            const selector =
              'a, button, input, select, textarea, summary, [role="button"], [role="tab"], [data-caliber-kit], .cal-v21-confirm-pulse, .cal-v21-icon-swap, .cal-v21-reveal, .cal-v21-scrim, .doc-card';
            for (const el of document.querySelectorAll(selector)) {
              const rect = el.getBoundingClientRect();
              const cs = getComputedStyle(el);
              if (rect.width === 0 || rect.height === 0 || cs.display === 'none' || cs.visibility === 'hidden') continue;
              const tMs = parseMaxMs(cs.transitionDuration);
              const aMs = parseMaxMs(cs.animationDuration);
              if (tMs > 0 || aMs > 0) {
                offenders.push(`${el.tagName.toLowerCase()}.${String(el.className || '').slice(0, 30)} t=${tMs}ms a=${aMs}ms`);
              }
              for (const pseudo of ['::before', '::after'] as const) {
                const pcs = getComputedStyle(el, pseudo);
                if (pcs.content === 'none' || pcs.content === '') continue;
                const ptMs = parseMaxMs(pcs.transitionDuration);
                const paMs = parseMaxMs(pcs.animationDuration);
                if (ptMs > 0 || paMs > 0) {
                  offenders.push(`${el.tagName.toLowerCase()}${pseudo} t=${ptMs}ms a=${paMs}ms`);
                }
              }
            }
            return offenders.slice(0, 10);
          });
          expect(motionFailures, `${route} (${theme} ${viewport.name}) interactive controls/pseudos must collapse to 0ms under reduced-motion`).toEqual([]);

          // 6. On Mobile viewport, verify mobile drawer close button respects 48px touch/close target
          if (viewport.width <= 996 && route === '/') {
            const navToggle = page.locator('.navbar__toggle');
            await expect(navToggle).toBeVisible();
            await navToggle.click();
            const closeBtn = page.locator('.navbar-sidebar__close');
            await expect(closeBtn).toBeVisible();
            const closeBox = await closeBtn.boundingBox();
            expect(closeBox).not.toBeNull();
            expect(closeBox!.width, 'Mobile drawer close button width >= 48px').toBeGreaterThanOrEqual(48);
            expect(closeBox!.height, 'Mobile drawer close button height >= 48px').toBeGreaterThanOrEqual(48);
            await closeBtn.click();
          }

          // 7. Zero horizontal overflow & 0 axe-core WCAG 2.2 AA violations
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          );
          expect(overflow, `${route} (${theme} ${viewport.name}) horizontal overflow`).toBeLessThanOrEqual(1);

          const {violations} = await new AxeBuilder({page})
            .withTags(WCAG_TAGS)
            .exclude('.docusaurus-mermaid-container')
            .analyze();
          expect(violations, `${route} (${theme} ${viewport.name}) axe violations:\n${JSON.stringify(violations, null, 2)}`).toEqual([]);
        }

        expect(pageErrors, `${theme} ${viewport.name} page errors`).toEqual([]);
      });
    }
  }
});

test('OUI-DOC-E1 (#1541): Open-UI guide renders zero-CLS dual-theme SVGs with layered display:block swap and WCAG AA', async ({page}) => {
  await page.emulateMedia({colorScheme: 'light', reducedMotion: 'reduce'});
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto('/chaos/agents/open-ui-interaction-contracts-and-anchor-oracles');
  await page.evaluate(() => document.fonts.ready);

  const lightSvg = page.locator('img.caliber-only-light[src="/img/chaos/open-ui-trigger-anchor-settle-pipeline-light.svg"]');
  const darkSvg = page.locator('img.caliber-only-dark[src="/img/chaos/open-ui-trigger-anchor-settle-pipeline-dark.svg"]');
  await expect(lightSvg).toHaveAttribute('width', '840');
  await expect(lightSvg).toHaveAttribute('height', '340');
  await expect(darkSvg).toHaveAttribute('width', '840');
  await expect(darkSvg).toHaveAttribute('height', '340');
  expect(await lightSvg.evaluate((el) => getComputedStyle(el).display)).toBe('block');
  expect(await darkSvg.evaluate((el) => getComputedStyle(el).display)).toBe('none');
  expect(await lightSvg.evaluate((el) => el instanceof HTMLImageElement && el.complete && el.naturalWidth === 840 && el.naturalHeight === 340)).toBe(true);
  expect((await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze()).violations).toEqual([]);

  // Verify @layer caliber-base, caliber-theme-swap dark-mode swap keeps display: block (zero inline-block gap)
  await page.emulateMedia({colorScheme: 'dark', reducedMotion: 'reduce'});
  await page.goto('/chaos/agents/open-ui-interaction-contracts-and-anchor-oracles?docusaurus-theme=dark');
  for (let click = 0; click < 3 && (await page.locator('html').getAttribute('data-theme')) !== 'dark'; click += 1) {
    await page.getByRole('button', {name: /Switch between dark and light mode/}).click();
  }
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(await lightSvg.evaluate((el) => getComputedStyle(el).display)).toBe('none');
  expect(await darkSvg.evaluate((el) => getComputedStyle(el).display)).toBe('block');
  expect(await darkSvg.evaluate((el) => el instanceof HTMLImageElement && el.complete && el.naturalWidth === 840 && el.naturalHeight === 340)).toBe(true);
  expect((await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze()).violations).toEqual([]);
});

test('DOCS-HERO-MATTE (#1539, #1561): homepage mounts #0F172A Obsidian docs-matte Hero GIF with layered <picture> display:block swap and zero GIF fetch on reduced-motion', async ({page, browser, baseURL}) => {
  // 1. Light + no-preference -> animated hero-light.gif visible as block
  await page.emulateMedia({colorScheme: 'light', reducedMotion: 'no-preference'});
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto('/', {waitUntil: 'networkidle'});
  const frame = page.locator('[data-caliber-hero-matte="obsidian-0F172A"]');
  await frame.scrollIntoViewIfNeeded();
  await expect(frame).toHaveAttribute('data-caliber-dark-matte', '#0F172A');
  await expect(frame).toHaveAttribute('data-reduced-motion', 'media');
  const lightPic = frame.locator('picture.caliber-only-light');
  const darkPic = frame.locator('picture.caliber-only-dark');
  const lightImg = lightPic.locator('img');
  const darkImg = darkPic.locator('img');
  await expect(lightPic.locator('source[media="(prefers-reduced-motion: reduce)"]')).toHaveAttribute('srcset', /\/img\/hero\/hero-light-poster\.png$/);
  await expect(darkPic.locator('source[media="(prefers-reduced-motion: reduce)"]')).toHaveAttribute('srcset', /\/img\/hero\/hero-dark-poster\.png$/);
  await expect(lightImg).toHaveAttribute('src', /\/img\/hero\/hero-light\.gif$/);
  await expect(darkImg).toHaveAttribute('src', /\/img\/hero\/hero-dark\.gif$/);
  expect(await lightPic.evaluate((el) => getComputedStyle(el).display)).toBe('block');
  expect(await darkPic.evaluate((el) => getComputedStyle(el).display)).toBe('none');
  await expect.poll(() => lightImg.evaluate((el) => el instanceof HTMLImageElement && el.complete && el.naturalWidth === 960 && el.naturalHeight === 540 && /\/img\/hero\/hero-light\.gif$/.test(el.currentSrc))).toBe(true);

  // 2. Dark + no-preference -> animated hero-dark.gif visible as block with #0F172A backing
  await page.emulateMedia({colorScheme: 'dark', reducedMotion: 'no-preference'});
  await page.goto('/?docusaurus-theme=dark', {waitUntil: 'networkidle'});
  for (let click = 0; click < 3 && (await page.locator('html').getAttribute('data-theme')) !== 'dark'; click += 1) {
    await page.getByRole('button', {name: /Switch between dark and light mode/}).first().click();
  }
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await frame.scrollIntoViewIfNeeded();
  expect(await frame.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(15, 23, 42)');
  expect(await lightPic.evaluate((el) => getComputedStyle(el).display)).toBe('none');
  expect(await darkPic.evaluate((el) => getComputedStyle(el).display)).toBe('block');
  await expect.poll(() => darkImg.evaluate((el) => el instanceof HTMLImageElement && el.complete && el.naturalWidth === 960 && el.naturalHeight === 540 && /\/img\/hero\/hero-dark\.gif$/.test(el.currentSrc))).toBe(true);

  // 3. Fresh cold load in Dark + reduced-motion -> native <picture> selects static PNG poster with zero GIF requests
  const reducedCtx = await browser.newContext({colorScheme: 'dark', reducedMotion: 'reduce', viewport: {width: 1440, height: 900}});
  try {
    const reducedPage = await reducedCtx.newPage();
    const gifRequests: string[] = [];
    reducedPage.on('request', (req) => {
      if (/\/img\/hero\/hero-(?:light|dark)\.gif(?:\?|$)/.test(req.url())) gifRequests.push(req.url());
    });
    await reducedPage.goto(`${baseURL ?? ''}/?docusaurus-theme=dark`, {waitUntil: 'networkidle'});
    const reducedFrame = reducedPage.locator('[data-caliber-hero-matte="obsidian-0F172A"]');
    await reducedFrame.scrollIntoViewIfNeeded();
    await expect(reducedFrame).toHaveAttribute('data-reduced-motion', 'media');
    const reducedDarkImg = reducedFrame.locator('picture.caliber-only-dark img');
    await expect.poll(() => reducedDarkImg.evaluate((el) => el instanceof HTMLImageElement && el.complete && el.naturalWidth === 960 && el.naturalHeight === 540 && /\/img\/hero\/hero-dark-poster\.png$/.test(el.currentSrc))).toBe(true);
    expect(gifRequests, 'cold reduced-motion load must not fetch animated hero GIFs').toEqual([]);
  } finally {
    await reducedCtx.close();
  }
});

test('SDB-DOC-E1 & TDV-DOC-E1 (#1555, #1566): Live Dashboard guide and migrated ChaosBrain pages render zero-CLS dual-theme SVGs and WCAG 2.2 AA', async ({page}) => {
  test.setTimeout(90_000);
  const routes = [
    {
      url: '/shaft/reporting/shaft-live-dashboard-and-observability',
      lightSrc: '/img/shaft/shaft-live-dashboard-architecture-light.svg',
      darkSrc: '/img/shaft/shaft-live-dashboard-architecture-dark.svg',
      w: 860,
      h: 360,
    },
    {
      url: '/chaos/agents/skill-curation-sentinel-and-conversational-capsules',
      lightSrc: '/img/chaos/skill-curator-sentinel-verifier-architecture-light.svg',
      darkSrc: '/img/chaos/skill-curator-sentinel-verifier-architecture-dark.svg',
      w: 840,
      h: 310,
    },
    {
      url: '/chaos/reference/desktop-architecture-and-safety',
      lightSrc: '/img/diagrams/chaos-5-role-routing-light.svg',
      darkSrc: '/img/diagrams/chaos-5-role-routing-dark.svg',
      w: 960,
      h: 420,
    },
    {
      url: '/chaos/reference/multi-agent-gateway-security-and-mobile-leases',
      lightSrc: '/img/diagrams/chaos-gateway-dpop-mobile-lease-light.svg',
      darkSrc: '/img/diagrams/chaos-gateway-dpop-mobile-lease-dark.svg',
      w: 1120,
      h: 520,
    },
  ];

  for (const r of routes) {
    await page.emulateMedia({colorScheme: 'light', reducedMotion: 'reduce'});
    await page.setViewportSize({width: 375, height: 812});
    await page.goto(`${r.url}?docusaurus-theme=light`);
    await page.evaluate(() => {
      try {
        localStorage.removeItem('theme');
      } catch {}
    });
    for (let click = 0; click < 3 && (await page.locator('html').getAttribute('data-theme')) !== 'light'; click += 1) {
      await page.getByRole('button', {name: /Switch between dark and light mode/}).first().click();
    }
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.evaluate(() => document.fonts.ready);

    const lightImg = page.locator(`img.caliber-only-light[src="${r.lightSrc}"]`);
    const darkImg = page.locator(`img.caliber-only-dark[src="${r.darkSrc}"]`);
    await expect(lightImg).toHaveAttribute('width', String(r.w));
    await expect(lightImg).toHaveAttribute('height', String(r.h));
    await expect(darkImg).toHaveAttribute('width', String(r.w));
    await expect(darkImg).toHaveAttribute('height', String(r.h));
    expect(await lightImg.evaluate((el) => getComputedStyle(el).display)).toBe('block');
    expect(await darkImg.evaluate((el) => getComputedStyle(el).display)).toBe('none');
    expect(await lightImg.evaluate((el, dims) => el instanceof HTMLImageElement && el.complete && el.naturalWidth === dims.w && el.naturalHeight === dims.h, {w: r.w, h: r.h})).toBe(true);

    const cls = await page.evaluate(() => new Promise<number>((resolve) => {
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
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    }
    expect((await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze()).violations).toEqual([]);

    await page.emulateMedia({colorScheme: 'dark', reducedMotion: 'reduce'});
    await page.goto(`${r.url}?docusaurus-theme=dark`);
    for (let click = 0; click < 3 && (await page.locator('html').getAttribute('data-theme')) !== 'dark'; click += 1) {
      await page.getByRole('button', {name: /Switch between dark and light mode/}).first().click();
    }
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(await lightImg.evaluate((el) => getComputedStyle(el).display)).toBe('none');
    expect(await darkImg.evaluate((el) => getComputedStyle(el).display)).toBe('block');
    expect(await darkImg.evaluate((el, dims) => el instanceof HTMLImageElement && el.complete && el.naturalWidth === dims.w && el.naturalHeight === dims.h, {w: r.w, h: r.h})).toBe(true);
    expect((await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze()).violations).toEqual([]);
  }
});

test('PDCA-3 Wave 1 (#1564, #1563, #1562, #1559): DMD, AMX, CCB & SKE architecture guides render zero-CLS dual-theme SVGs and WCAG 2.2 AA', async ({page}) => {
  test.setTimeout(120_000);
  const routes = [
    {
      url: '/chaos/agents/stitch-design-md-and-dtcg-compiler',
      lightSrc: '/img/chaos/stitch-design-md-architecture-light.svg',
      darkSrc: '/img/chaos/stitch-design-md-architecture-dark.svg',
      w: 960,
      h: 320,
    },
    {
      url: '/chaos/agents/agentic-mcp-2026-governance-and-stateless-architecture',
      lightSrc: '/img/chaos/agentic-mcp-2026-cleanroom-pipeline-light.svg',
      darkSrc: '/img/chaos/agentic-mcp-2026-cleanroom-pipeline-dark.svg',
      w: 860,
      h: 360,
    },
    {
      url: '/chaos/guides/chaos-control-fleet-mesh-and-shared-remote-ui',
      lightSrc: '/img/chaos/cc-dual-path-cloud-queue-bridge-light.svg',
      darkSrc: '/img/chaos/cc-dual-path-cloud-queue-bridge-dark.svg',
      w: 840,
      h: 340,
    },
    {
      url: '/chaos/agents/skill-evaluator-cleanroom-and-harness-check',
      lightSrc: '/img/chaos/ske-three-tier-eval-light.svg',
      darkSrc: '/img/chaos/ske-three-tier-eval-dark.svg',
      w: 860,
      h: 360,
    },
  ];

  for (const r of routes) {
    await page.emulateMedia({colorScheme: 'light', reducedMotion: 'reduce'});
    await page.setViewportSize({width: 375, height: 812});
    await page.goto(`${r.url}?docusaurus-theme=light`);
    await page.evaluate(() => {
      try {
        localStorage.removeItem('theme');
      } catch {}
    });
    for (let click = 0; click < 3 && (await page.locator('html').getAttribute('data-theme')) !== 'light'; click += 1) {
      await page.getByRole('button', {name: /Switch between dark and light mode/}).first().click();
    }
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.evaluate(() => document.fonts.ready);

    const lightImg = page.locator(`img.caliber-only-light[src="${r.lightSrc}"]`);
    const darkImg = page.locator(`img.caliber-only-dark[src="${r.darkSrc}"]`);
    await expect(lightImg).toHaveAttribute('width', String(r.w));
    await expect(lightImg).toHaveAttribute('height', String(r.h));
    await expect(darkImg).toHaveAttribute('width', String(r.w));
    await expect(darkImg).toHaveAttribute('height', String(r.h));
    expect(await lightImg.evaluate((el) => getComputedStyle(el).display)).toBe('block');
    expect(await darkImg.evaluate((el) => getComputedStyle(el).display)).toBe('none');
    expect(await lightImg.evaluate((el, dims) => el instanceof HTMLImageElement && el.complete && el.naturalWidth === dims.w && el.naturalHeight === dims.h, {w: r.w, h: r.h})).toBe(true);

    const cls = await page.evaluate(() => new Promise<number>((resolve) => {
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
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    }
    expect((await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze()).violations).toEqual([]);

    await page.emulateMedia({colorScheme: 'dark', reducedMotion: 'reduce'});
    await page.goto(`${r.url}?docusaurus-theme=dark`);
    for (let click = 0; click < 3 && (await page.locator('html').getAttribute('data-theme')) !== 'dark'; click += 1) {
      await page.getByRole('button', {name: /Switch between dark and light mode/}).first().click();
    }
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(await lightImg.evaluate((el) => getComputedStyle(el).display)).toBe('none');
    expect(await darkImg.evaluate((el) => getComputedStyle(el).display)).toBe('block');
    expect(await darkImg.evaluate((el, dims) => el instanceof HTMLImageElement && el.complete && el.naturalWidth === dims.w && el.naturalHeight === dims.h, {w: r.w, h: r.h})).toBe(true);
    expect((await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze()).violations).toEqual([]);
  }
});

test('PDCA-3 Wave 2 (#1553, #1554, #1557, #1567, #1568): QA4, RGA, CMG, UXD & LLV architecture guides render zero-CLS dual-theme SVGs and WCAG 2.2 AA', async ({page}) => {
  test.setTimeout(150_000);
  const routes = [
    {
      url: '/chaos/agents/full-duplex-voice-visual-asr-and-disentangled-tts',
      lightSrc: '/img/chaos/qwen-audio-4-cleanroom-pipeline-light.svg',
      darkSrc: '/img/chaos/qwen-audio-4-cleanroom-pipeline-dark.svg',
      w: 860,
      h: 360,
    },
    {
      url: '/chaos/agents/progressive-8-rag-architectures',
      lightSrc: '/img/chaos/progressive-rag-ladder-light.svg',
      darkSrc: '/img/chaos/progressive-rag-ladder-dark.svg',
      w: 920,
      h: 420,
    },
    {
      url: '/chaos/agents/chaos-microgen-l2-cpu-codegen',
      lightSrc: '/img/chaos/chaos-microgen-architecture-light.svg',
      darkSrc: '/img/chaos/chaos-microgen-architecture-dark.svg',
      w: 960,
      h: 320,
    },
    {
      url: '/chaos/guides/ui-ux-101-prompting-dictionary-and-semantic-bento',
      lightSrc: '/img/chaos/uiux101-semantic-bento-architecture-light.svg',
      darkSrc: '/img/chaos/uiux101-semantic-bento-architecture-dark.svg',
      w: 960,
      h: 340,
    },
    {
      url: '/chaos/agents/longlive-2-nvfp4-and-horizon-architecture',
      lightSrc: '/img/chaos/longlive-2-horizon-architecture-light.svg',
      darkSrc: '/img/chaos/longlive-2-horizon-architecture-dark.svg',
      w: 960,
      h: 320,
    },
  ];

  for (const r of routes) {
    await page.emulateMedia({colorScheme: 'light', reducedMotion: 'reduce'});
    await page.setViewportSize({width: 375, height: 812});
    await page.goto(`${r.url}?docusaurus-theme=light`);
    await page.evaluate(() => {
      try {
        localStorage.removeItem('theme');
      } catch {}
    });
    for (let click = 0; click < 3 && (await page.locator('html').getAttribute('data-theme')) !== 'light'; click += 1) {
      await page.getByRole('button', {name: /Switch between dark and light mode/}).first().click();
    }
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.evaluate(() => document.fonts.ready);

    const lightImg = page.locator(`img.caliber-only-light[src="${r.lightSrc}"]`);
    const darkImg = page.locator(`img.caliber-only-dark[src="${r.darkSrc}"]`);
    await expect(lightImg).toHaveAttribute('width', String(r.w));
    await expect(lightImg).toHaveAttribute('height', String(r.h));
    await expect(darkImg).toHaveAttribute('width', String(r.w));
    await expect(darkImg).toHaveAttribute('height', String(r.h));
    expect(await lightImg.evaluate((el) => getComputedStyle(el).display)).toBe('block');
    expect(await darkImg.evaluate((el) => getComputedStyle(el).display)).toBe('none');
    expect(await lightImg.evaluate((el, dims) => el instanceof HTMLImageElement && el.complete && el.naturalWidth === dims.w && el.naturalHeight === dims.h, {w: r.w, h: r.h})).toBe(true);

    const cls = await page.evaluate(() => new Promise<number>((resolve) => {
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
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    }
    expect((await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze()).violations).toEqual([]);

    await page.emulateMedia({colorScheme: 'dark', reducedMotion: 'reduce'});
    await page.goto(`${r.url}?docusaurus-theme=dark`);
    for (let click = 0; click < 3 && (await page.locator('html').getAttribute('data-theme')) !== 'dark'; click += 1) {
      await page.getByRole('button', {name: /Switch between dark and light mode/}).first().click();
    }
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(await lightImg.evaluate((el) => getComputedStyle(el).display)).toBe('none');
    expect(await darkImg.evaluate((el) => getComputedStyle(el).display)).toBe('block');
    expect(await darkImg.evaluate((el, dims) => el instanceof HTMLImageElement && el.complete && el.naturalWidth === dims.w && el.naturalHeight === dims.h, {w: r.w, h: r.h})).toBe(true);
    expect((await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze()).violations).toEqual([]);
  }
});

test('PDCA-3 Wave 3 Batch A (#1569, #1571, #1572, #1573): DRY, CDT, ATH & USP architecture guides render zero-CLS dual-theme SVGs and WCAG 2.2 AA', async ({page}) => {
  test.setTimeout(150_000);
  const routes = [
    {
      url: '/chaos/agents/dory2-elastic-looped-intelligence',
      lightSrc: '/img/chaos/dory2-elastic-loop-architecture-light.svg',
      darkSrc: '/img/chaos/dory2-elastic-loop-architecture-dark.svg',
      w: 960,
      h: 320,
    },
    {
      url: '/chaos/guides/twenty-design-terms-and-sub30s-explainers',
      lightSrc: '/img/chaos/twenty-design-terms-architecture-light.svg',
      darkSrc: '/img/chaos/twenty-design-terms-architecture-dark.svg',
      w: 960,
      h: 340,
    },
    {
      url: '/chaos/agents/tri-viewport-visual-lessons-and-microinteractions',
      lightSrc: '/img/chaos/tri-viewport-microinteraction-architecture-light.svg',
      darkSrc: '/img/chaos/tri-viewport-microinteraction-architecture-dark.svg',
      w: 860,
      h: 360,
    },
    {
      url: '/chaos/agents/website-unslop-10tips-and-9pass-craft-pipeline',
      lightSrc: '/img/chaos/website-unslop-pass-dag-architecture-light.svg',
      darkSrc: '/img/chaos/website-unslop-pass-dag-architecture-dark.svg',
      w: 860,
      h: 360,
    },
  ];

  for (const r of routes) {
    await page.emulateMedia({colorScheme: 'light', reducedMotion: 'reduce'});
    await page.setViewportSize({width: 375, height: 812});
    await page.goto(`${r.url}?docusaurus-theme=light`);
    await page.evaluate(() => {
      try {
        localStorage.removeItem('theme');
      } catch {}
    });
    for (let click = 0; click < 3 && (await page.locator('html').getAttribute('data-theme')) !== 'light'; click += 1) {
      await page.getByRole('button', {name: /Switch between dark and light mode/}).first().click();
    }
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.evaluate(() => document.fonts.ready);

    const lightImg = page.locator(`img.caliber-only-light[src="${r.lightSrc}"]`);
    const darkImg = page.locator(`img.caliber-only-dark[src="${r.darkSrc}"]`);
    await expect(lightImg).toHaveAttribute('width', String(r.w));
    await expect(lightImg).toHaveAttribute('height', String(r.h));
    await expect(darkImg).toHaveAttribute('width', String(r.w));
    await expect(darkImg).toHaveAttribute('height', String(r.h));
    expect(await lightImg.evaluate((el) => getComputedStyle(el).display)).toBe('block');
    expect(await darkImg.evaluate((el) => getComputedStyle(el).display)).toBe('none');
    expect(await lightImg.evaluate((el, dims) => el instanceof HTMLImageElement && el.complete && el.naturalWidth === dims.w && el.naturalHeight === dims.h, {w: r.w, h: r.h})).toBe(true);

    const cls = await page.evaluate(() => new Promise<number>((resolve) => {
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
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    }
    expect((await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze()).violations).toEqual([]);

    await page.emulateMedia({colorScheme: 'dark', reducedMotion: 'reduce'});
    await page.goto(`${r.url}?docusaurus-theme=dark`);
    for (let click = 0; click < 3 && (await page.locator('html').getAttribute('data-theme')) !== 'dark'; click += 1) {
      await page.getByRole('button', {name: /Switch between dark and light mode/}).first().click();
    }
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(await lightImg.evaluate((el) => getComputedStyle(el).display)).toBe('none');
    expect(await darkImg.evaluate((el) => getComputedStyle(el).display)).toBe('block');
    expect(await darkImg.evaluate((el, dims) => el instanceof HTMLImageElement && el.complete && el.naturalWidth === dims.w && el.naturalHeight === dims.h, {w: r.w, h: r.h})).toBe(true);
    expect((await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze()).violations).toEqual([]);
  }
});

test('PDCA-3 Wave 3 Batch B (#1574, #1575, #1576, #1577): UNS, AIB, UXE & LLV-E2 architecture guides render zero-CLS dual-theme SVGs and WCAG 2.2 AA', async ({page}) => {
  test.setTimeout(150_000);
  const routes = [
    {
      url: '/chaos/agents/anti-slop-design-md-wireframe-and-trait-tournament',
      lightSrc: '/img/chaos/unslop-wireframe-tournament-architecture-light.svg',
      darkSrc: '/img/chaos/unslop-wireframe-tournament-architecture-dark.svg',
      w: 920,
      h: 380,
    },
    {
      url: '/chaos/agents/ai-interface-beam-primitives',
      lightSrc: '/img/chaos/aib-primitives-light.svg',
      darkSrc: '/img/chaos/aib-primitives-dark.svg',
      w: 960,
      h: 520,
    },
    {
      url: '/chaos/agents/ux-engine-borderless-hierarchy-and-slop-governance',
      lightSrc: '/img/chaos/ux-engine-borderless-hierarchy-pipeline-light.svg',
      darkSrc: '/img/chaos/ux-engine-borderless-hierarchy-pipeline-dark.svg',
      w: 860,
      h: 360,
    },
    {
      url: '/chaos/agents/chaoscontrol-wave-preflight-and-scrubber-boundaries',
      lightSrc: '/img/chaos/chaoscontrol-wave-preflight-light.svg',
      darkSrc: '/img/chaos/chaoscontrol-wave-preflight-dark.svg',
      w: 960,
      h: 320,
    },
  ];

  for (const r of routes) {
    await page.emulateMedia({colorScheme: 'light', reducedMotion: 'reduce'});
    await page.setViewportSize({width: 375, height: 812});
    await page.goto(`${r.url}?docusaurus-theme=light`);
    await page.evaluate(() => {
      try {
        localStorage.removeItem('theme');
      } catch {}
    });
    for (let click = 0; click < 3 && (await page.locator('html').getAttribute('data-theme')) !== 'light'; click += 1) {
      await page.getByRole('button', {name: /Switch between dark and light mode/}).first().click();
    }
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.evaluate(() => document.fonts.ready);

    const lightImg = page.locator(`img.caliber-only-light[src="${r.lightSrc}"]`);
    const darkImg = page.locator(`img.caliber-only-dark[src="${r.darkSrc}"]`);
    await expect(lightImg).toHaveAttribute('width', String(r.w));
    await expect(lightImg).toHaveAttribute('height', String(r.h));
    await expect(darkImg).toHaveAttribute('width', String(r.w));
    await expect(darkImg).toHaveAttribute('height', String(r.h));
    expect(await lightImg.evaluate((el) => getComputedStyle(el).display)).toBe('block');
    expect(await darkImg.evaluate((el) => getComputedStyle(el).display)).toBe('none');
    expect(await lightImg.evaluate((el, dims) => el instanceof HTMLImageElement && el.complete && el.naturalWidth === dims.w && el.naturalHeight === dims.h, {w: r.w, h: r.h})).toBe(true);

    const cls = await page.evaluate(() => new Promise<number>((resolve) => {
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
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    }
    expect((await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze()).violations).toEqual([]);

    await page.emulateMedia({colorScheme: 'dark', reducedMotion: 'reduce'});
    await page.goto(`${r.url}?docusaurus-theme=dark`);
    for (let click = 0; click < 3 && (await page.locator('html').getAttribute('data-theme')) !== 'dark'; click += 1) {
      await page.getByRole('button', {name: /Switch between dark and light mode/}).first().click();
    }
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(await lightImg.evaluate((el) => getComputedStyle(el).display)).toBe('none');
    expect(await darkImg.evaluate((el) => getComputedStyle(el).display)).toBe('block');
    expect(await darkImg.evaluate((el, dims) => el instanceof HTMLImageElement && el.complete && el.naturalWidth === dims.w && el.naturalHeight === dims.h, {w: r.w, h: r.h})).toBe(true);
    expect((await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze()).violations).toEqual([]);
  }
});

test('PDCA-3 DOC-1 (#1594, #1595, #1596, #1598): VSR, BLA, CFC & BLS architecture guides render zero-CLS dual-theme SVGs and WCAG 2.2 AA', async ({page}) => {
  test.setTimeout(150_000);
  const routes = [
    {
      url: '/chaos/agents/egyptian-voice-refinement-and-dialect-studio',
      lightSrc: '/img/chaos/egyptian-voice-refinement-pipeline-light.svg',
      darkSrc: '/img/chaos/egyptian-voice-refinement-pipeline-dark.svg',
      w: 960,
      h: 320,
    },
    {
      url: '/chaos/agents/release-exposure-and-analyzer-resilience',
      lightSrc: '/img/chaos/release-shield-architecture-light.svg',
      darkSrc: '/img/chaos/release-shield-architecture-dark.svg',
      w: 960,
      h: 320,
    },
    {
      url: '/chaos/agents/six-course-agentic-eval-memory-and-sandbox-architecture',
      lightSrc: '/img/chaos/cfc-six-course-agentic-architecture-light.svg',
      darkSrc: '/img/chaos/cfc-six-course-agentic-architecture-dark.svg',
      w: 920,
      h: 400,
    },
    {
      url: '/chaos/agents/bloodshot-codefirst-studio-and-3d-twin',
      lightSrc: '/img/chaos/bls-codefirst-3d-twin-light.svg',
      darkSrc: '/img/chaos/bls-codefirst-3d-twin-dark.svg',
      w: 880,
      h: 300,
    },
  ];

  for (const r of routes) {
    await page.emulateMedia({colorScheme: 'light', reducedMotion: 'reduce'});
    await page.setViewportSize({width: 375, height: 812});
    await page.goto(`${r.url}?docusaurus-theme=light`);
    await page.evaluate(() => {
      try {
        localStorage.removeItem('theme');
      } catch {}
    });
    for (let click = 0; click < 3 && (await page.locator('html').getAttribute('data-theme')) !== 'light'; click += 1) {
      await page.getByRole('button', {name: /Switch between dark and light mode/}).first().click();
    }
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.evaluate(() => document.fonts.ready);

    const lightImg = page.locator(`img.caliber-only-light[src="${r.lightSrc}"]`);
    const darkImg = page.locator(`img.caliber-only-dark[src="${r.darkSrc}"]`);
    await expect(lightImg).toHaveAttribute('width', String(r.w));
    await expect(lightImg).toHaveAttribute('height', String(r.h));
    await expect(darkImg).toHaveAttribute('width', String(r.w));
    await expect(darkImg).toHaveAttribute('height', String(r.h));
    expect(await lightImg.evaluate((el) => getComputedStyle(el).display)).toBe('block');
    expect(await darkImg.evaluate((el) => getComputedStyle(el).display)).toBe('none');
    expect(await lightImg.evaluate((el, dims) => el instanceof HTMLImageElement && el.complete && el.naturalWidth === dims.w && el.naturalHeight === dims.h, {w: r.w, h: r.h})).toBe(true);

    const cls = await page.evaluate(() => new Promise<number>((resolve) => {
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
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    }
    expect((await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze()).violations).toEqual([]);

    await page.emulateMedia({colorScheme: 'dark', reducedMotion: 'reduce'});
    await page.goto(`${r.url}?docusaurus-theme=dark`);
    for (let click = 0; click < 3 && (await page.locator('html').getAttribute('data-theme')) !== 'dark'; click += 1) {
      await page.getByRole('button', {name: /Switch between dark and light mode/}).first().click();
    }
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(await lightImg.evaluate((el) => getComputedStyle(el).display)).toBe('none');
    expect(await darkImg.evaluate((el) => getComputedStyle(el).display)).toBe('block');
    expect(await darkImg.evaluate((el, dims) => el instanceof HTMLImageElement && el.complete && el.naturalWidth === dims.w && el.naturalHeight === dims.h, {w: r.w, h: r.h})).toBe(true);
    expect((await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze()).violations).toEqual([]);
  }
});

test('PDCA-3 DOC-2 (#1584, #1586, #1587, #1589, #1590, #1591, #1592, #1593): LKV, KTX, WSA, CSK, CVS, FBM, VSC & OPF guides render zero-CLS dual-theme SVGs and WCAG 2.2 AA', async ({page}) => {
  test.setTimeout(240_000);
  const routes = [
    {
      url: '/chaos/agents/lastkv-shared-donor-kv-and-lse-governance',
      lightSrc: '/img/chaos/lastkv-shared-donor-kv-architecture-light.svg',
      darkSrc: '/img/chaos/lastkv-shared-donor-kv-architecture-dark.svg',
      w: 960,
      h: 320,
    },
    {
      url: '/chaos/agents/kinetic-text-effects-and-typography-governance',
      lightSrc: '/img/chaos/kinetic-text-36-governance-light.svg',
      darkSrc: '/img/chaos/kinetic-text-36-governance-dark.svg',
      w: 860,
      h: 360,
    },
    {
      url: '/chaos/agents/window-seat-auth-unslop-and-shared-element-architecture',
      lightSrc: '/img/chaos/window-seat-auth-unslop-architecture-light.svg',
      darkSrc: '/img/chaos/window-seat-auth-unslop-architecture-dark.svg',
      w: 860,
      h: 360,
    },
    {
      url: '/chaos/agents/console-skill-recomp-and-vr-playstation-architecture',
      lightSrc: '/img/chaos/console-skill-vr-playstation-architecture-light.svg',
      darkSrc: '/img/chaos/console-skill-vr-playstation-architecture-dark.svg',
      w: 860,
      h: 360,
    },
    {
      url: '/chaos/agents/chimera-articulatory-phonology-and-digital-twin-physics',
      lightSrc: '/img/chaos/chimera-articulatory-twin-architecture-light.svg',
      darkSrc: '/img/chaos/chimera-articulatory-twin-architecture-dark.svg',
      w: 960,
      h: 320,
    },
    {
      url: '/chaos/agents/felix-bravo-motion-registry-chart-governance',
      lightSrc: '/img/chaos/fbm-motion-chart-governance-light.svg',
      darkSrc: '/img/chaos/fbm-motion-chart-governance-dark.svg',
      w: 860,
      h: 320,
    },
    {
      url: '/chaos/agents/shotcraft-recipe-workbench-and-segment-pipeline',
      lightSrc: '/img/chaos/vsc-shotcraft-segment-pipeline-light.svg',
      darkSrc: '/img/chaos/vsc-shotcraft-segment-pipeline-dark.svg',
      w: 860,
      h: 320,
    },
    {
      url: '/chaos/agents/webshot-video-agent-and-nondestructive-overrides',
      lightSrc: '/img/chaos/webshot-video-agent-architecture-light.svg',
      darkSrc: '/img/chaos/webshot-video-agent-architecture-dark.svg',
      w: 960,
      h: 320,
    },
  ];

  for (const r of routes) {
    await page.emulateMedia({colorScheme: 'light', reducedMotion: 'reduce'});
    await page.setViewportSize({width: 375, height: 812});
    await page.goto(`${r.url}?docusaurus-theme=light`);
    await page.evaluate(() => {
      try {
        localStorage.removeItem('theme');
      } catch {}
    });
    for (let click = 0; click < 3 && (await page.locator('html').getAttribute('data-theme')) !== 'light'; click += 1) {
      await page.getByRole('button', {name: /Switch between dark and light mode/}).first().click();
    }
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.evaluate(() => document.fonts.ready);

    const lightImg = page.locator(`img.caliber-only-light[src="${r.lightSrc}"]`);
    const darkImg = page.locator(`img.caliber-only-dark[src="${r.darkSrc}"]`);
    await expect(lightImg).toHaveAttribute('width', String(r.w));
    await expect(lightImg).toHaveAttribute('height', String(r.h));
    await expect(darkImg).toHaveAttribute('width', String(r.w));
    await expect(darkImg).toHaveAttribute('height', String(r.h));
    expect(await lightImg.evaluate((el) => getComputedStyle(el).display)).toBe('block');
    expect(await darkImg.evaluate((el) => getComputedStyle(el).display)).toBe('none');
    expect(await lightImg.evaluate((el, dims) => el instanceof HTMLImageElement && el.complete && el.naturalWidth === dims.w && el.naturalHeight === dims.h, {w: r.w, h: r.h})).toBe(true);

    const cls = await page.evaluate(() => new Promise<number>((resolve) => {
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
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    }
    expect((await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze()).violations).toEqual([]);

    await page.emulateMedia({colorScheme: 'dark', reducedMotion: 'reduce'});
    await page.goto(`${r.url}?docusaurus-theme=dark`);
    for (let click = 0; click < 3 && (await page.locator('html').getAttribute('data-theme')) !== 'dark'; click += 1) {
      await page.getByRole('button', {name: /Switch between dark and light mode/}).first().click();
    }
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(await lightImg.evaluate((el) => getComputedStyle(el).display)).toBe('none');
    expect(await darkImg.evaluate((el) => getComputedStyle(el).display)).toBe('block');
    expect(await darkImg.evaluate((el, dims) => el instanceof HTMLImageElement && el.complete && el.naturalWidth === dims.w && el.naturalHeight === dims.h, {w: r.w, h: r.h})).toBe(true);
    expect((await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze()).violations).toEqual([]);
  }
});

test('PDCA-3 DOC-3 (#1604, #1603, #1601): SKH, UDB & FGS guides render zero-CLS dual-theme SVGs and WCAG 2.2 AA', async ({page}) => {
  test.setTimeout(180_000);
  const routes = [
    {
      url: '/chaos/agents/skills-and-hooks-ecosystem-optimization',
      lightSrc: '/img/chaos/skh-skills-hooks-architecture-light.svg',
      darkSrc: '/img/chaos/skh-skills-hooks-architecture-dark.svg',
      w: 860,
      h: 360,
    },
    {
      url: '/chaos/agents/dashboard-triad-3d-brand-and-deploy-governance',
      lightSrc: '/img/chaos/udb-dashboard-triad-architecture-light.svg',
      darkSrc: '/img/chaos/udb-dashboard-triad-architecture-dark.svg',
      w: 960,
      h: 320,
    },
    {
      url: '/chaos/agents/flame-gsplat-a2f-3d-character-avatar',
      lightSrc: '/img/chaos/fgs-3dgs-a2f-vor-pipeline-light.svg',
      darkSrc: '/img/chaos/fgs-3dgs-a2f-vor-pipeline-dark.svg',
      w: 960,
      h: 320,
    },
  ];

  for (const r of routes) {
    await page.emulateMedia({colorScheme: 'light', reducedMotion: 'reduce'});
    await page.setViewportSize({width: 375, height: 812});
    await page.goto(`${r.url}?docusaurus-theme=light`);
    await page.evaluate(() => {
      try {
        localStorage.removeItem('theme');
      } catch {}
    });
    for (let click = 0; click < 3 && (await page.locator('html').getAttribute('data-theme')) !== 'light'; click += 1) {
      await page.getByRole('button', {name: /Switch between dark and light mode/}).first().click();
    }
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.evaluate(() => document.fonts.ready);

    const lightImg = page.locator(`img.caliber-only-light[src="${r.lightSrc}"]`);
    const darkImg = page.locator(`img.caliber-only-dark[src="${r.darkSrc}"]`);
    await expect(lightImg).toHaveAttribute('width', String(r.w));
    await expect(lightImg).toHaveAttribute('height', String(r.h));
    await expect(darkImg).toHaveAttribute('width', String(r.w));
    await expect(darkImg).toHaveAttribute('height', String(r.h));
    expect(await lightImg.evaluate((el) => getComputedStyle(el).display)).toBe('block');
    expect(await darkImg.evaluate((el) => getComputedStyle(el).display)).toBe('none');
    expect(await lightImg.evaluate((el, dims) => el instanceof HTMLImageElement && el.complete && el.naturalWidth === dims.w && el.naturalHeight === dims.h, {w: r.w, h: r.h})).toBe(true);

    const cls = await page.evaluate(() => new Promise<number>((resolve) => {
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
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    }
    expect((await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze()).violations).toEqual([]);

    await page.emulateMedia({colorScheme: 'dark', reducedMotion: 'reduce'});
    await page.goto(`${r.url}?docusaurus-theme=dark`);
    for (let click = 0; click < 3 && (await page.locator('html').getAttribute('data-theme')) !== 'dark'; click += 1) {
      await page.getByRole('button', {name: /Switch between dark and light mode/}).first().click();
    }
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(await lightImg.evaluate((el) => getComputedStyle(el).display)).toBe('none');
    expect(await darkImg.evaluate((el) => getComputedStyle(el).display)).toBe('block');
    expect(await darkImg.evaluate((el, dims) => el instanceof HTMLImageElement && el.complete && el.naturalWidth === dims.w && el.naturalHeight === dims.h, {w: r.w, h: r.h})).toBe(true);
    expect((await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze()).violations).toEqual([]);
  }
});
