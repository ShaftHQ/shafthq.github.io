// assert-justified: Dual-product landing page revamp (#1225/#1237).
const {expect, test} = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');

const WIDTHS = [320, 360, 390, 414, 430, 768, 1024, 1280, 1440, 1920];
const THEMES = ['light', 'dark'];
const HEIGHT = 900;
const outDir = path.join(__dirname, '../../test-results/polish-matrix');
fs.mkdirSync(outDir, {recursive: true});

const settledH1Colors = {
  light: ['rgb(15, 23, 42)', 'rgb(28, 30, 33)'],
  dark: ['rgb(255, 255, 255)', 'rgb(242, 247, 255)', 'rgb(227, 227, 227)'],
};

async function gotoThemed(page, theme, targetPath = '/') {
  await page.emulateMedia({colorScheme: theme, reducedMotion: 'reduce'});
  const sep = targetPath.includes('?') ? '&' : '?';
  const inks = settledH1Colors[theme];
  await page.goto(`${targetPath}${sep}docusaurus-theme=${theme}`);
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
  await expect.poll(async () => page.evaluate(({expected, allowedInks}) => {
    const h1 = document.querySelector('[data-testid="landing-main"] h1');
    return document.documentElement.dataset.theme === expected
      && !!h1
      && allowedInks.includes(getComputedStyle(h1).color);
  }, {expected: theme, allowedInks: inks})).toBe(true);
}

test.describe('landing polish matrix', () => {
  for (const width of WIDTHS) {
    for (const theme of THEMES) {
      test(`geometry ${width} ${theme}`, async ({page}, testInfo) => {
        await page.setViewportSize({width, height: HEIGHT});
        const errors = [];
        page.on('pageerror', (err) => errors.push(String(err)));
        page.on('console', (msg) => {
          if (msg.type() !== 'error') return;
          const text = msg.text();
          // WebKit warns on the standard interactive-widget viewport key; not a page defect.
          if (text.includes('interactive-widget') && text.includes('not recognized')) return;
          errors.push(text);
        });
        await gotoThemed(page, theme);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
        expect(overflow, 'horizontal overflow').toBe(false);

        const main = page.getByTestId('landing-main');
        for (const selector of ['article[data-product="chaos"] a[href="/chaos/"]', 'article[data-product="shaft"] a[href="/shaft/"]']) {
          const box = await main.locator(selector).boundingBox();
          expect(box, selector).not.toBeNull();
          expect(box.x).toBeGreaterThanOrEqual(0);
          expect(box.x + box.width).toBeLessThanOrEqual(width + 1);
        }

        // #1315: Hero snippet <pre> must never collide with its inline Copy button.
        for (const product of ['chaos', 'shaft']) {
          const row = main.locator(`article[data-product="${product}"] [id$="-qs-panel"]`);
          const pre = row.locator('pre');
          const copyBtn = row.getByRole('button', {name: /^(Copy|Copied)$/});
          const preBox = await pre.boundingBox();
          const btnBox = await copyBtn.boundingBox();
          expect(preBox, `${product} snippet <pre>`).not.toBeNull();
          expect(btnBox, `${product} Copy button`).not.toBeNull();
          const isRtl = await row.evaluate((el) => getComputedStyle(el).direction === 'rtl');
          const gap = isRtl ? preBox.x - (btnBox.x + btnBox.width) : btnBox.x - (preBox.x + preBox.width);
          expect(gap, `${product} pre/Copy horizontal gap @${width}/${theme}`).toBeGreaterThanOrEqual(10);
          const dividerWidth = await pre.evaluate((el) => parseFloat(getComputedStyle(el).borderInlineEndWidth));
          expect(dividerWidth, `${product} snippet inline-end divider @${width}/${theme}`).toBeGreaterThanOrEqual(1);
        }

        for (const tablistName of ['ChaosEngine SDLC Roles', 'SHAFT Test Surfaces']) {
          await expect(page.getByRole('tablist', {name: tablistName})).toBeVisible();
        }

        await expect(page.locator('footer.footer, .theme-layout-footer').getByRole('link', {name: 'Slack'})).toHaveCount(1);
        await expect(page.getByRole('heading', {level: 1})).toContainText('Autonomous SDLC Governance Meets Evidence-Backed Test Automation.');

        const cls = await page.evaluate(() => new Promise((resolve) => {
          let score = 0;
          const observer = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (!entry.hadRecentInput) score += entry.value;
            }
          });
          observer.observe({type: 'layout-shift', buffered: true});
          setTimeout(() => { observer.disconnect(); resolve(score); }, 500);
        }));
        expect(cls).toBeLessThanOrEqual(0.01);
        expect(errors, `console/page errors @${width}/${theme}: ${errors.join(' | ')}`).toEqual([]);
        if ([390, 1440].includes(width)) {
          const shot = path.join(outDir, `${testInfo.project.name}-${theme}-${width}-fold.png`);
          await page.screenshot({path: shot, fullPage: false});
        }
      });
    }
  }

  test('axe gated cells', async ({page}) => {
    const AxeBuilder = require('@axe-core/playwright').default;
    for (const width of [390, 1440]) {
      for (const theme of THEMES) {
        await page.setViewportSize({width, height: HEIGHT});
        await gotoThemed(page, theme);
        const results = await new AxeBuilder({page}).withTags([
          'wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa',
        ]).analyze();
        expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
      }
    }
  });
});
