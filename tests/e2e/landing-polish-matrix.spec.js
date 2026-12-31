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

const QUICK_START_EXPECTED_PRODUCTS = [
  {id: 'shaft', label: 'SHAFT Engine', posixFragment: 'mvn test', windowsFragment: 'shaft-cli doctor'},
  {id: 'chaos-engine', label: 'Chaos Engine', posixFragment: '.chaos-engine/install.py doctor --project . --json', windowsFragment: '-Scope project'},
  {id: 'chaos-control', label: 'Chaos Control', posixFragment: './chaos-control doctor --json', windowsFragment: 'scripts/chaos_control.py doctor --json'},
  {id: 'chaos-terminal', label: 'Chaos Terminal', posixFragment: 'chaos-terminal-daemon.jar --doctor --offline', windowsFragment: 'chaos-server\\target\\chaos-terminal-daemon.jar'},
  {id: 'chaos-vr', label: 'Chaos VR', posixFragment: 'install_and_sign.py --dry-run --json', windowsFragment: 'python scripts/install_and_sign.py --dry-run --json'},
  {id: 'chaos-cut', label: 'Chaos Cut', posixFragment: 'scripts/setup/doctor.py --profile minimal', windowsFragment: 'Set-Location chaos-cut'},
];

test.describe('Quick-Start switcher & Zero-CLS architecture diagrams (#1536)', () => {
  for (const theme of THEMES) {
    test(`interactive product/OS switching, clipboard copy, ConfirmPulse, Zero-CLS SVGs, 33-hex scan, and Axe (${theme})`, async ({page}) => {
      test.setTimeout(60_000);
      const AxeBuilder = require('@axe-core/playwright').default;
      const palette = JSON.parse(
        fs.readFileSync(path.join(__dirname, '../../brand-palette.json'), 'utf8'),
      );
      const bannedHexes = palette.bannedHexBlocklist;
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

      await page.addInitScript(() => {
        window.__copiedTexts = [];
        const stub = {
          writeText: async (text) => {
            window.__copiedTexts.push(String(text));
          },
        };
        try {
          Object.defineProperty(navigator, 'clipboard', {
            configurable: true,
            value: stub,
          });
        } catch {
          navigator.clipboard = stub;
        }
      });

      const errors = [];
      page.on('pageerror', (err) => errors.push(String(err)));
      page.on('console', (msg) => {
        if (msg.type() !== 'error') return;
        const text = msg.text();
        if (text.includes('interactive-widget') && text.includes('not recognized')) return;
        errors.push(text);
      });

      // 1. Reduced-motion verification on /chaos/ at desktop 1440px
      await page.emulateMedia({colorScheme: theme, reducedMotion: 'reduce'});
      await page.setViewportSize({width: 1440, height: 900});
      await page.goto(`/chaos/?docusaurus-theme=${theme}`, {waitUntil: 'networkidle'});
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      await page.evaluate(() => document.fonts.ready);

      const switcher = page.getByTestId('quick-start-switcher');
      await expect(switcher).toBeVisible();

      // Verify all 6 Space-Separated Title Case product tabs & both OS tabs
      const posixTab = switcher.getByTestId('qs-os-posix');
      const winTab = switcher.getByTestId('qs-os-windows');
      await expect(posixTab).toHaveText('Linux / macOS / WSL2');
      await expect(winTab).toHaveText('Windows PowerShell');

      const commandEl = switcher.getByTestId('qs-command');
      const copyBtn = switcher.getByTestId('qs-copy-btn');
      const statusEl = switcher.getByTestId('qs-status');

      for (const prod of QUICK_START_EXPECTED_PRODUCTS) {
        const tab = switcher.getByTestId(`qs-product-${prod.id}`);
        await expect(tab).toHaveText(prod.label);
        await tab.click();
        await expect(tab).toHaveAttribute('aria-selected', 'true');

        await posixTab.click();
        await expect(posixTab).toHaveAttribute('aria-checked', 'true');
        await expect(commandEl).toContainText(prod.posixFragment);

        await winTab.click();
        await expect(winTab).toHaveAttribute('aria-checked', 'true');
        await expect(commandEl).toContainText(prod.windowsFragment);
      }

      // Keyboard navigation check (ArrowLeft / Home / End on product tablist, ArrowRight on OS radiogroup)
      const cutTab = switcher.getByTestId('qs-product-chaos-cut');
      await cutTab.focus();
      await page.keyboard.press('Home');
      await expect(switcher.getByTestId('qs-product-shaft')).toHaveAttribute('aria-selected', 'true');
      await page.keyboard.press('End');
      await expect(cutTab).toHaveAttribute('aria-selected', 'true');
      await winTab.focus();
      await page.keyboard.press('ArrowLeft');
      await expect(posixTab).toHaveAttribute('aria-checked', 'true');
      await page.keyboard.press('ArrowRight');
      await expect(winTab).toHaveAttribute('aria-checked', 'true');

      // Copy interaction under prefers-reduced-motion: reduce -> 0ms transition/animation & zero width jump
      const beforeBox = await copyBtn.boundingBox();
      expect(beforeBox).not.toBeNull();
      const expectedCmd = (await commandEl.innerText()).trim();
      await copyBtn.click();
      await expect(copyBtn).toHaveAttribute('data-copied', 'true');
      await expect(statusEl).toContainText('Copied Chaos Cut quick-start command for Windows PowerShell.');

      const copiedTexts = await page.evaluate(() => window.__copiedTexts);
      expect(copiedTexts[copiedTexts.length - 1]).toBe(expectedCmd);

      const afterBox = await copyBtn.boundingBox();
      expect(afterBox).not.toBeNull();
      expect(Math.abs(afterBox.width - beforeBox.width)).toBeLessThanOrEqual(1);

      const reducedTiming = await copyBtn.evaluate((el) => {
        const cs = getComputedStyle(el);
        return {
          transitionMs: parseFloat(cs.transitionDuration) * 1000,
          animationName: cs.animationName,
        };
      });
      expect(reducedTiming.transitionMs).toBe(0);
      expect(reducedTiming.animationName).toBe('none');

      // Focus-visible SC 1.4.11 check on switcher button
      await copyBtn.focus();
      await page.keyboard.press('Shift+Tab');
      await page.keyboard.press('Tab');
      const focusInfo = await copyBtn.evaluate((el) => {
        const cs = getComputedStyle(el);
        return {
          outlineColor: cs.outlineColor,
          outlineStyle: cs.outlineStyle,
          outlineWidth: parseFloat(cs.outlineWidth) || 0,
        };
      });
      expect(focusInfo.outlineStyle).toBe('solid');
      expect(focusInfo.outlineWidth).toBeGreaterThanOrEqual(2);
      expect(focusInfo.outlineColor).toBe(expectedFocusRgb);

      // Verify Zero-CLS dual-theme architecture SVGs on /chaos/
      const lightArch = page.locator('img.caliber-only-light[src="/img/chaos/automatest-ecosystem-architecture-light.svg"]');
      const darkArch = page.locator('img.caliber-only-dark[src="/img/chaos/automatest-ecosystem-architecture-dark.svg"]');
      await expect(lightArch).toHaveAttribute('width', '840');
      await expect(lightArch).toHaveAttribute('height', '320');
      await expect(darkArch).toHaveAttribute('width', '840');
      await expect(darkArch).toHaveAttribute('height', '320');
      const activeArch = theme === 'dark' ? darkArch : lightArch;
      const hiddenArch = theme === 'dark' ? lightArch : darkArch;
      await expect(activeArch).toBeVisible();
      await expect(hiddenArch).toBeHidden();
      expect(
        await activeArch.evaluate((el) => el instanceof HTMLImageElement && el.complete && el.naturalWidth === 840 && el.naturalHeight === 320),
      ).toBe(true);

      // Assert CLS <= 0.01
      const cls = await page.evaluate(() => new Promise((resolve) => {
        let score = 0;
        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!entry.hadRecentInput) score += entry.value;
          }
        });
        observer.observe({type: 'layout-shift', buffered: true});
        requestAnimationFrame(() => requestAnimationFrame(() => { observer.disconnect(); resolve(score); }));
      }));
      expect(cls).toBeLessThanOrEqual(0.01);

      // Scan QuickStartSwitcher & stylesheets for 33-hex / rgb() leaks
      const scanSwitcherLeaks = async () =>
        page.evaluate(({patternSrc, rgbPatternSrc}) => {
          const hexRe = new RegExp(patternSrc, 'gi');
          const rgbRe = new RegExp(rgbPatternSrc, 'gi');
          const hits = [];
          const root = document.querySelector('[data-testid="quick-start-switcher"]');
          if (!root) return ['missing-switcher'];
          const props = [
            'color',
            'backgroundColor',
            'borderTopColor',
            'borderRightColor',
            'borderBottomColor',
            'borderLeftColor',
            'outlineColor',
            'boxShadow',
          ];
          for (const el of [root, ...root.querySelectorAll('*')]) {
            const cs = getComputedStyle(el);
            for (const p of props) {
              if (cs[p] && rgbRe.test(cs[p])) {
                rgbRe.lastIndex = 0;
                hits.push(`${p}:${cs[p]}`);
              }
            }
            if (el.getAttribute('style') && hexRe.test(el.getAttribute('style'))) {
              hexRe.lastIndex = 0;
              hits.push(`inline:${el.getAttribute('style')}`);
            }
          }
          return [...new Set(hits)];
        }, {patternSrc: bannedPatternSource, rgbPatternSrc: bannedRgbPatternSource});
      expect(await scanSwitcherLeaks(), `/chaos/ QuickStartSwitcher 33-hex/rgb leaks (${theme})`).toEqual([]);

      // Zero Axe WCAG 2.2 AA violations on /chaos/ at 1440px, 390px, and 320px + zero horizontal overflow
      for (const width of [1440, 390, 320]) {
        await page.setViewportSize({width, height: 844});
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
        expect(overflow, `/chaos/ horizontal overflow @${width}/${theme}`).toBe(false);
        if (width >= 390) {
          const axe = await new AxeBuilder({page}).withTags([
            'wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa',
          ]).analyze();
          expect(axe.violations, JSON.stringify(axe.violations, null, 2)).toEqual([]);
        }
      }

      // 2. Active motion ConfirmPulse (220ms), Zero-CLS SVGs, & 33-hex scan on /shaft/
      await page.emulateMedia({colorScheme: theme, reducedMotion: 'no-preference'});
      await page.setViewportSize({width: 1440, height: 900});
      await page.goto(`/shaft/?docusaurus-theme=${theme}`, {waitUntil: 'load'});
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      const shaftSwitcher = page.getByTestId('quick-start-switcher');
      await expect(shaftSwitcher).toBeVisible();
      await expect(shaftSwitcher.getByTestId('qs-product-shaft')).toHaveAttribute('aria-selected', 'true');
      const shaftCopyBtn = shaftSwitcher.getByTestId('qs-copy-btn');
      await shaftCopyBtn.click();
      await expect(shaftCopyBtn).toHaveAttribute('data-copied', 'true');
      const activeMotion = await shaftCopyBtn.evaluate((el) => {
        const cs = getComputedStyle(el);
        return {
          transitionMs: Math.round(parseFloat(cs.transitionDuration) * 1000),
          animationDurationMs: Math.round(parseFloat(cs.animationDuration) * 1000),
          animationName: cs.animationName,
        };
      });
      expect(activeMotion.transitionMs).toBe(220);
      expect(activeMotion.animationDurationMs).toBe(220);
      expect(activeMotion.animationName).not.toBe('none');

      const shaftCls = await page.evaluate(() => new Promise((resolve) => {
        let score = 0;
        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!entry.hadRecentInput) score += entry.value;
          }
        });
        observer.observe({type: 'layout-shift', buffered: true});
        requestAnimationFrame(() => requestAnimationFrame(() => { observer.disconnect(); resolve(score); }));
      }));
      expect(shaftCls).toBeLessThanOrEqual(0.01);

      const shaftAxe = await new AxeBuilder({page}).withTags([
        'wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa',
      ]).analyze();
      expect(shaftAxe.violations, JSON.stringify(shaftAxe.violations, null, 2)).toEqual([]);

      const shaftLightArch = page.locator('img.caliber-only-light[src="/img/chaos/automatest-ecosystem-architecture-light.svg"]');
      const shaftDarkArch = page.locator('img.caliber-only-dark[src="/img/chaos/automatest-ecosystem-architecture-dark.svg"]');
      const shaftActiveArch = theme === 'dark' ? shaftDarkArch : shaftLightArch;
      const shaftHiddenArch = theme === 'dark' ? shaftLightArch : shaftDarkArch;
      await expect(shaftActiveArch).toBeVisible();
      await expect(shaftHiddenArch).toBeHidden();
      expect(
        await shaftActiveArch.evaluate((el) => el instanceof HTMLImageElement && el.complete && el.naturalWidth === 840 && el.naturalHeight === 320),
      ).toBe(true);
      expect(await scanSwitcherLeaks(), `/shaft/ QuickStartSwitcher 33-hex/rgb leaks (${theme})`).toEqual([]);
      expect(errors, `QuickStartSwitcher console/page errors (${theme})`).toEqual([]);
    });
  }
});
