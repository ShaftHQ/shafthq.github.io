// SPDX-License-Identifier: MIT
// Real E2E user-journey verification for Caliber v2.1 (#1515) & IP Boundary Firewall (#1516)
// across 1440px, 375px, and 320px viewports in Light and Dark themes.
const {expect, test} = require('@playwright/test');

const VIEWPORTS = [
  {width: 1440, height: 900},
  {width: 375, height: 812},
  {width: 320, height: 700},
];

const CORE_ROUTES = [
  '/',
  '/shaft/',
  '/shaft/reference/reporting',
  '/chaos/',
  '/chaos/guides/caliber-v2-1-motion-and-components',
  '/chaos/guides/chaoshub-web-and-mobile-companion',
];

let cachedScanContent = null;
async function getScanContent() {
  if (!cachedScanContent) {
    const mod = await import('../../scripts/check-private-ip-leaks.mjs');
    cachedScanContent = mod.scanContent;
  }
  return cachedScanContent;
}

async function gotoWithTheme(page, route, theme) {
  await page.emulateMedia({colorScheme: theme});
  const sep = route.includes('?') ? '&' : '?';
  await page.goto(`${route}${sep}docusaurus-theme=${theme}`, {waitUntil: 'networkidle'});
  for (let click = 0; click < 3 && (await page.locator('html').getAttribute('data-theme')) !== theme; click += 1) {
    const toggle = page.getByRole('button', {name: /Switch between dark and light mode/});
    if ((await toggle.count()) > 0 && (await toggle.first().isVisible())) {
      await toggle.first().click();
    } else {
      break;
    }
  }
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
}

async function measureCls(page) {
  await page.evaluate(() => document.fonts.ready);
  return page.evaluate(
    () =>
      new Promise((resolve) => {
        let cls = 0;
        const obs = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!entry.hadRecentInput) cls += entry.value;
          }
        });
        obs.observe({type: 'layout-shift', buffered: true});
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            for (const entry of obs.takeRecords()) {
              if (!entry.hadRecentInput) cls += entry.value;
            }
            obs.disconnect();
            resolve(cls);
          }),
        );
      }),
  );
}

async function assertResponsiveAndImages(page, route, label) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow, `${route} (${label}) document horizontal overflow`).toBeLessThanOrEqual(1);

  // Guard against overflow-x: clip masking overflowing children: verify real bounding boxes
  // of visible elements outside intentional horizontal scroll containers (overflow-x: auto|scroll).
  const clippedOverflow = await page.evaluate(() => {
    const vw = window.innerWidth;
    const isInsideHorizontalScroller = (el) => {
      let cur = el.parentElement;
      while (cur && cur !== document.documentElement && cur !== document.body) {
        const ox = window.getComputedStyle(cur).overflowX;
        if (ox === 'auto' || ox === 'scroll') return true;
        cur = cur.parentElement;
      }
      return false;
    };
    const offenders = [];
    const selector = 'header a, header button, main h1, main h2, main p, main button, main img, main section, main article, footer a';
    for (const el of document.querySelectorAll(selector)) {
      if (isInsideHorizontalScroller(el)) continue;
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') continue;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      if (rect.right > vw + 2) {
        offenders.push({
          tag: el.tagName,
          cls: String(el.className || '').slice(0, 48),
          right: Math.round(rect.right),
          vw,
        });
      }
    }
    return offenders.slice(0, 5);
  });
  expect(clippedOverflow, `${route} (${label}) descendants overflowing viewport past clip`).toEqual([]);

  // Scroll visible lazy images into view and wait for load so every visible image is genuinely verified.
  const brokenImages = await page.evaluate(async () => {
    const imgs = [...document.querySelectorAll('main img, article img')].filter((img) => {
      const style = window.getComputedStyle(img);
      return style.display !== 'none' && style.visibility !== 'hidden';
    });
    for (const img of imgs) {
      if (!img.complete || img.naturalWidth === 0) {
        img.scrollIntoView({behavior: 'instant', block: 'center'});
        await new Promise((resolve) => {
          if (img.complete && img.naturalWidth > 0) return resolve();
          const done = () => resolve();
          img.addEventListener('load', done, {once: true});
          img.addEventListener('error', done, {once: true});
          setTimeout(done, 4000);
        });
      }
    }
    window.scrollTo(0, 0);
    return imgs
      .filter((img) => !img.complete || img.naturalWidth === 0)
      .map((img) => img.getAttribute('src') || '<no-src>');
  });
  expect(brokenImages, `${route} (${label}) broken visible images`).toEqual([]);
}

async function assertKeyboardFocusVisible(page, route, label) {
  let focusInfo = null;
  for (let step = 0; step < 6; step += 1) {
    await page.keyboard.press('Tab');
    const info = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return null;
      const style = window.getComputedStyle(el);
      if (style.visibility === 'hidden' || style.display === 'none') return null;
      return {
        tag: el.tagName,
        outlineStyle: style.outlineStyle,
        outlineWidth: parseFloat(style.outlineWidth) || 0,
        outlineColor: style.outlineColor,
      };
    });
    if (info) {
      focusInfo = info;
      break;
    }
  }
  expect(focusInfo, `${route} (${label}) Tab must reach a visible focusable control`).not.toBeNull();
  expect(focusInfo.outlineStyle, `${route} (${label}) outlineStyle`).not.toBe('none');
  expect(focusInfo.outlineWidth, `${route} (${label}) outlineWidth >= 2px`).toBeGreaterThanOrEqual(2);
  expect(focusInfo.outlineColor, `${route} (${label}) outlineColor not transparent`).not.toBe('rgba(0, 0, 0, 0)');
}

for (const theme of ['light', 'dark']) {
  for (const viewport of VIEWPORTS) {
    const label = `${theme}-${viewport.width}px`;

    test(`Caliber v2.1 CLS <= 0.05, zero overflow, SVGs loaded, focus-visible, and 0 IP leaks (${label})`, async ({
      page,
    }) => {
      test.setTimeout(60_000);
      const scanContent = await getScanContent();
      const errors = [];
      page.on('pageerror', (err) => errors.push(err.message));
      page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push(msg.text());
      });

      await page.setViewportSize(viewport);

      for (const route of CORE_ROUTES) {
        await gotoWithTheme(page, route, theme);
        await assertResponsiveAndImages(page, route, label);

        const cls = await measureCls(page);
        expect(cls, `${route} (${label}) CLS ${cls.toFixed(4)} exceeded 0.05`).toBeLessThanOrEqual(0.05);

        const mainText = await page.locator('main').innerText();
        expect(scanContent(mainText, route), `${route} (${label}) leaked private IP`).toEqual([]);
      }

      // Keyboard :focus-visible verification on ChaosHub companion showcase route
      await assertKeyboardFocusVisible(page, '/chaos/guides/chaoshub-web-and-mobile-companion', label);

      // Verify dark-mode Caliber v2.1 token invariants directly in live computed CSS
      if (theme === 'dark') {
        const tokens = await page.evaluate(() => {
          const style = window.getComputedStyle(document.documentElement);
          const norm = (v) => {
            const up = v.trim().toUpperCase();
            return /^#[0-9A-F]{3}$/.test(up) ? `#${up[1]}${up[1]}${up[2]}${up[2]}${up[3]}${up[3]}` : up;
          };
          return {
            l0: norm(style.getPropertyValue('--cal-v21-l0')),
            border: norm(style.getPropertyValue('--cal-v21-border')),
            cta: norm(style.getPropertyValue('--cal-v21-cta')),
            ctaInk: norm(style.getPropertyValue('--cal-v21-cta-ink')),
          };
        });
        expect(tokens).toEqual({
          l0: '#0F172A',
          border: '#64748B',
          cta: '#C4162A',
          ctaInk: '#FFFFFF',
        });
      }

      expect(errors, `runtime/console errors (${label})`).toEqual([]);
    });
  }
}

for (const theme of ['light', 'dark']) {
  for (const viewport of VIEWPORTS) {
    const label = `${theme}-${viewport.width}px`;

    test(`Interactive /try ChaosHub Eval profile and /benchmarks Caliber v2.1 parity (${label})`, async ({
      page,
    }) => {
      const scanContent = await getScanContent();
      const errors = [];
      page.on('pageerror', (err) => errors.push(err.message));
      page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push(msg.text());
      });

      await page.setViewportSize(viewport);

      // 1. /try interactive ChaosHub Eval profile across POSIX & Windows PowerShell
      await gotoWithTheme(page, '/try', theme);
      await page.getByRole('button', {name: 'ChaosHub Eval (Loopback)'}).click();
      for (const osLabel of ['Linux / macOS', 'Windows PowerShell']) {
        await page.getByRole('button', {name: osLabel}).click();
        const cmdText = await page.getByTestId('try-command-output').innerText();
        expect(cmdText).toContain('docker-compose.eval.yml');
        expect(scanContent(cmdText, `/try (${osLabel})`)).toEqual([]);
      }
      await assertResponsiveAndImages(page, '/try', label);
      const tryCls = await measureCls(page);
      expect(tryCls, `/try (${label}) CLS ${tryCls.toFixed(4)}`).toBeLessThanOrEqual(0.05);

      // 2. /benchmarks Caliber v2.1 borders & dark-mode fill-only #C4162A badge
      await gotoWithTheme(page, '/benchmarks', theme);
      await assertResponsiveAndImages(page, '/benchmarks', label);
      const benchCls = await measureCls(page);
      expect(benchCls, `/benchmarks (${label}) CLS ${benchCls.toFixed(4)}`).toBeLessThanOrEqual(0.05);

      const benchStyles = await page.evaluate(() => {
        const banner = document.querySelector('[class*="noticeBanner"]');
        const badge = document.querySelector('[class*="statusBadge"]');
        const inactiveBtn = document.querySelector('[class*="filterBtn"]:not([class*="filterBtnActive"])');
        return {
          bannerBorder: banner ? window.getComputedStyle(banner).borderTopColor : null,
          badgeBg: badge ? window.getComputedStyle(badge).backgroundColor : null,
          badgeColor: badge ? window.getComputedStyle(badge).color : null,
          btnBorder: inactiveBtn ? window.getComputedStyle(inactiveBtn).borderTopColor : null,
        };
      });
      expect(benchStyles.badgeBg).toBe('rgb(196, 22, 42)'); // #C4162A fill-only
      expect(benchStyles.badgeColor).toBe('rgb(255, 255, 255)'); // #FFFFFF text (6.01:1)
      if (theme === 'dark') {
        expect(benchStyles.bannerBorder).toBe('rgb(100, 116, 139)'); // #64748B >= 3.0:1 on #1E293B
        expect(benchStyles.btnBorder).toBe('rgb(100, 116, 139)'); // #64748B interactive border
      } else {
        expect(benchStyles.bannerBorder).toBe('rgb(196, 22, 42)');
      }

      expect(errors, `runtime/console errors on /try and /benchmarks (${label})`).toEqual([]);
    });
  }
}
