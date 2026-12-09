// assert-justified: AutoBot and communityLogos were retired in #1225/#1229 and replaced by the dual-product header Ask Chaos launcher and ChaosDock dialog; updated tests verify both closed launcher and open ChaosDock viewport clearance across desktop/mobile and light/dark themes.
const {expect, test, devices} = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');

const WIDTHS = [320, 360, 390, 768, 1280, 1920];
const THEMES = ['light', 'dark'];
const ROUTES = ['/', '/shaft/walkthroughs/first-test-to-allure-report'];
const outDir = path.join(__dirname, '../../test-results/fab-clearance');
fs.mkdirSync(outDir, {recursive: true});

async function measureClosedLauncherClearance(page) {
  return page.evaluate(() => {
    const launcher = document.querySelector('button[title*="Ask Chaos"]');
    if (!launcher) return {launcherFound: false, hits: []};
    const fr = launcher.getBoundingClientRect();
    const hits = [];
    for (const el of document.querySelectorAll('main a, main button, main summary, footer a, footer button, .footer__copyright')) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const ox = Math.max(0, Math.min(fr.right, r.right) - Math.max(fr.left, r.left));
      const oy = Math.max(0, Math.min(fr.bottom, r.bottom) - Math.max(fr.top, r.top));
      if (ox > 0 && oy > 0) {
        hits.push({
          text: (el.textContent || '').trim().slice(0, 40),
          ox: +ox.toFixed(1),
          oy: +oy.toFixed(1),
        });
      }
    }
    return {
      launcherFound: true,
      hits,
      launcher: {w: +fr.width.toFixed(1), h: +fr.height.toFixed(1), top: +fr.top.toFixed(1), left: +fr.left.toFixed(1)},
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });
}

test.describe('ChaosDock launcher & dialog clearance (#1229)', () => {
  for (const route of ROUTES) {
    for (const width of WIDTHS) {
      for (const theme of THEMES) {
        test(`${route} closed launcher & open ChaosDock fit cleanly at ${width}px ${theme}`, async ({page}) => {
          await page.setViewportSize({width, height: 900});
          await page.emulateMedia({colorScheme: theme, reducedMotion: 'reduce'});
          await page.goto(`${route}?docusaurus-theme=${theme}`);
          await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

          const launcher = page.getByRole('button', {name: /Ask Chaos/});
          await expect(launcher).toBeVisible({timeout: 15_000});

          await page.evaluate(() => {
            window.scrollTo(0, document.body.scrollHeight);
            return new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          });
          const closed = await measureClosedLauncherClearance(page);
          if (route === '/') {
            fs.writeFileSync(
              path.join(outDir, `clearance-${width}-${theme}.json`),
              JSON.stringify(closed, null, 2),
            );
          }
          expect(closed.launcherFound, 'Ask Chaos launcher present').toBe(true);
          expect(closed.launcher.w, 'launcher has non-zero width').toBeGreaterThan(40);
          expect(closed.overflow, 'no horizontal overflow when closed').toBeLessThanOrEqual(0);
          expect(closed.hits, JSON.stringify(closed.hits)).toEqual([]);

          await launcher.click();
          const dialog = page.getByRole('dialog', {name: /Chaos/});
          await expect(dialog).toBeVisible();
          const dialogBox = await dialog.boundingBox();
          expect(dialogBox).not.toBeNull();
          expect(dialogBox.x).toBeGreaterThanOrEqual(0);
          expect(dialogBox.y).toBeGreaterThanOrEqual(0);
          expect(dialogBox.x + dialogBox.width).toBeLessThanOrEqual(width + 1);
          expect(dialogBox.y + dialogBox.height).toBeLessThanOrEqual(901);
          expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);

          await page.getByRole('button', {name: 'Close Chaos'}).click();
          await expect(dialog).toBeHidden();
        });
      }
    }
  }

  for (const theme of THEMES) {
    test(`Pixel 5 (${theme}): launcher & open ChaosDock stay inside viewport on landing and walkthrough docs`, async ({browser}) => {
      const context = await browser.newContext({
        ...devices['Pixel 5'],
        colorScheme: theme,
      });
      const page = await context.newPage();
      for (const route of ['/', '/shaft/walkthroughs/first-test-to-allure-report']) {
        await page.goto(`${route}?docusaurus-theme=${theme}`);
        const launcher = page.getByRole('button', {name: /Ask Chaos/});
        await expect(launcher).toBeVisible({timeout: 15_000});
        await launcher.click();
        const dialog = page.getByRole('dialog', {name: /Chaos/});
        await expect(dialog).toBeVisible();
        const box = await dialog.boundingBox();
        const vw = await page.evaluate(() => window.innerWidth);
        const vh = await page.evaluate(() => window.innerHeight);
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.y).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(vw + 1);
        expect(box.y + box.height).toBeLessThanOrEqual(vh + 1);
        await page.getByRole('button', {name: 'Close Chaos'}).click();
      }
      await context.close();
    });
  }
});
