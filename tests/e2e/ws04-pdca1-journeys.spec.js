const {expect, test} = require('@playwright/test');

const PRIVATE_LEAK_RE =
  /MohabMohie\/chaos-hub|chaoshub\/(?:api|services|schemas)\/|\b0(?:1[3-9]|2[0-4])_[a-z0-9_]+\.sql\b|WEB-GOVERNANCE-CONSOLE-GUIDE|MOBILE-COMPANION-AND-SEALED-PAIRING-GUIDE|Jv2bl1OWyLs|forbid_loop_breaker_alerts_mutation|cswsh_gate_events/i;

const SVG_AND_CSS_ROUTES = [
  '/chaos/guides/caliber-v2-1-motion-and-components',
  '/chaos/guides/ios-and-macos-fleet-and-zeromac-ci',
  '/chaos/agents/physically-based-3d-visual-realism-and-shader-oracles',
  '/chaos/agents/skill-curation-sentinel-and-conversational-capsules',
];

const SCRUBBED_CHAOSHUB_ROUTES = [
  '/chaos/guides/postgres-durable-agent-workflows',
  '/chaos/guides/llm-gateway-episodic-dicl-and-eval-ci',
];

async function setTheme(page, theme) {
  await page.emulateMedia({colorScheme: theme});
  await page.addInitScript((t) => {
    window.localStorage.setItem('theme', t);
  }, theme);
}

async function assertZeroOverflowAndLoadedImages(page, route, label) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow, `${route} (${label}) horizontal overflow`).toBeLessThanOrEqual(1);

  const brokenImages = await page.evaluate(() => {
    const broken = [];
    for (const img of document.querySelectorAll('article img')) {
      const style = window.getComputedStyle(img);
      if (style.display === 'none' || style.visibility === 'hidden') continue;
      if (!img.complete || img.naturalWidth === 0) {
        broken.push(img.getAttribute('src') || '<no-src>');
      }
    }
    return broken;
  });
  expect(brokenImages, `${route} (${label}) broken visible images`).toEqual([]);
}

for (const theme of ['light', 'dark']) {
  for (const viewport of [
    {width: 1440, height: 900},
    {width: 375, height: 812},
  ]) {
    const label = `${theme}-${viewport.width}px`;

    test(`ChaosHub companion showcase renders Zero-CLS 16:9, interactive chapters, and 0 leaks (${label})`, async ({
      page,
    }) => {
      const errors = [];
      page.on('pageerror', (err) => errors.push(err.message));
      page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push(msg.text());
      });

      await setTheme(page, theme);
      await page.setViewportSize(viewport);
      await page.goto('/chaos/guides/chaoshub-web-and-mobile-companion', {
        waitUntil: 'networkidle',
      });

      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      const showcase = page.getByTestId('chaoshub-walkthrough-showcase');
      await expect(showcase).toBeVisible();
      await expect(showcase).toHaveAttribute('data-redaction-status', 'pending-owner-signoff');

      const stage = page.getByTestId('chaoshub-walkthrough-stage');
      const box = await stage.boundingBox();
      expect(box, 'walkthrough stage must have non-zero bounding box').not.toBeNull();
      expect(box.width).toBeGreaterThan(250);
      expect(box.height).toBeGreaterThan(140);
      const ratio = box.width / box.height;
      // 16:9 stage on desktop; taller vertical text wrap allowed on 375px while preserving zero overflow.
      if (viewport.width >= 1024) {
        expect(ratio).toBeGreaterThan(1.6);
        expect(ratio).toBeLessThan(1.95);
      }

      // Live unredacted YouTube embed must remain gated prior to owner sign-off.
      await expect(page.locator('iframe[src*="youtube"]')).toHaveCount(0);

      // Expandable redacted chapters disclosure works interactively.
      const summary = showcase.locator('details > summary');
      await summary.click();
      await expect(showcase.locator('details')).toHaveAttribute('open', '');
      await expect(showcase.locator('details li')).toHaveCount(7);

      const ctaToken = await page.evaluate(() =>
        window.getComputedStyle(document.documentElement).getPropertyValue('--cal-v21-cta').trim(),
      );
      expect(ctaToken.toUpperCase()).toBe('#C4162A');

      const bodyText = await page.locator('article').innerText();
      expect(bodyText).not.toMatch(PRIVATE_LEAK_RE);

      await assertZeroOverflowAndLoadedImages(page, '/chaos/guides/chaoshub-web-and-mobile-companion', label);
      expect(errors, `runtime/console errors (${label})`).toEqual([]);
    });

    test(`Migrated Caliber v2.1 SVG pages & scrubbed ChaosHub guides render cleanly (${label})`, async ({
      page,
    }) => {
      const errors = [];
      page.on('pageerror', (err) => errors.push(err.message));
      page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push(msg.text());
      });

      await setTheme(page, theme);
      await page.setViewportSize(viewport);

      for (const route of [...SVG_AND_CSS_ROUTES, ...SCRUBBED_CHAOSHUB_ROUTES]) {
        await page.goto(route, {waitUntil: 'domcontentloaded'});
        await expect(page.locator('article h1').first()).toBeVisible();
        await assertZeroOverflowAndLoadedImages(page, route, label);
        const text = await page.locator('article').innerText();
        expect(text, `${route} leaked private identifier`).not.toMatch(PRIVATE_LEAK_RE);
      }

      expect(errors, `runtime/console errors (${label})`).toEqual([]);
    });
  }
}
