// SPDX-License-Identifier: MIT
// Real Playwright E2E user-journey verification for PDCA-3:
// - #1517: [P01]..[P04] font preload, CaliberSearchCommandBar (Ctrl/Cmd+K <= 400ms,
//          0ms FrequencyZeroGate, Escape dismiss, WCAG AA result contrast, real navigation)
// - #1518 + #1519/#1521/#1522/#1525-#1528: Cross-repo SHAFT + Chaos + Chaos VR + 7 Wave
//          sidebar journeys asserting HTTP 200, Zero-CLS <= 0.05, zero broken anchors/SVGs,
//          zero horizontal overflow at 1440px and 375px, and 0 IP leaks (including Chaos Gauge).
const { expect, test } = require('@playwright/test');

const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 375, height: 812 },
];

const ECOSYSTEM_JOURNEY_ROUTES = [
  '/shaft/',
  '/shaft/guides/web-testing',
  '/chaos/',
  '/chaos/guides/caliber-v2-1-motion-and-components',
  '/chaos/agents/byte-capped-video-shrink-and-evidence-pipeline',
  '/chaos/agents/chaos-vr-realtime-cinema-media-core',
  '/chaos/agents/chaos-vr-navigation-diagnostics-and-test-pyramid',
  '/chaos/agents/strata-hybrid-moe-tiering-and-rog-acceleration',
  '/chaos/agents/specialized-agent-trace-eval-and-adapter-lifecycle',
  '/chaos/agents/self-improving-agent-trajectories-and-evals',
  '/chaos/agents/mechanical-done-gate-and-test-integrity',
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
  await page.emulateMedia({ colorScheme: theme });
  const sep = route.includes('?') ? '&' : '?';
  const resp = await page.goto(`${route}${sep}docusaurus-theme=${theme}`, { waitUntil: 'networkidle' });
  expect(resp?.status(), `HTTP 200 on ${route}`).toBe(200);
  for (let click = 0; click < 3 && (await page.locator('html').getAttribute('data-theme')) !== theme; click += 1) {
    const toggle = page.getByRole('button', { name: /Switch between dark and light mode/ });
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
        obs.observe({ type: 'layout-shift', buffered: true });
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

function parseRgb(str) {
  const m = String(str || '').match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!m) return null;
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

function relLuminance([r, g, b]) {
  const toLin = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
}

function contrastRatio(fgStr, bgStr) {
  const fg = parseRgb(fgStr);
  const bg = parseRgb(bgStr);
  if (!fg || !bg) return 0;
  const l1 = relLuminance(fg);
  const l2 = relLuminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

for (const theme of ['light', 'dark']) {
  for (const viewport of VIEWPORTS) {
    const label = `${theme}-${viewport.width}px`;

    test(`#1517 CaliberSearchCommandBar Ctrl+K <= 400ms, Escape dismiss, AA contrast, and search navigation (${label})`, async ({
      page,
    }) => {
      test.setTimeout(60_000);
      const errors = [];
      page.on('pageerror', (err) => errors.push(err.message));
      page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push(msg.text());
      });

      await page.setViewportSize(viewport);
      await gotoWithTheme(page, '/', theme);

      // [P01]..[P04] Verify all 4 Caliber Duo .woff2 font preloads exist in <head>
      const preloadedFonts = await page.evaluate(() =>
        [...document.querySelectorAll('link[rel="preload"][as="font"]')].map((el) => el.getAttribute('href')),
      );
      expect(preloadedFonts).toEqual(
        expect.arrayContaining([
          '/fonts/caliber-duo/CaliberDisplay-Bold.woff2',
          '/fonts/caliber-duo/CaliberDisplay-SemiBold.woff2',
          '/fonts/caliber-duo/CaliberText-Medium.woff2',
          '/fonts/caliber-duo/CaliberText-Regular.woff2',
        ]),
      );

      // Verify FrequencyZeroGate (0ms transition) on CaliberSearchCommandBar (no arbitrary sleep)
      const cmdBar = page.locator('[data-caliber-kit="CaliberSearchCommandBar"]').first();
      await expect(cmdBar).toBeAttached();
      const transitionDuration = await page
        .locator('[data-caliber-kit="CaliberSearchCommandBar"] .navbar__search-input')
        .first()
        .evaluate((el) => window.getComputedStyle(el).transitionDuration);
      expect(transitionDuration).toBe('0s');

      // Focus a visible navbar link before Ctrl+K so Escape focus restoration is genuinely verified
      const priorControl = page.locator('.navbar__brand').first();
      await priorControl.focus();
      await expect(priorControl).toBeFocused();

      // Measure true in-page Ctrl+K -> search input focus latency (<= 400ms Doherty budget)
      // without Playwright IPC polling jitter.
      await page.evaluate(() => {
        window.__caliberSearchTiming = { t0: 0, latencyMs: -1 };
        const onKey = (e) => {
          if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
            window.__caliberSearchTiming.t0 = performance.now();
            document.removeEventListener('keydown', onKey, true);
          }
        };
        const onFocus = (e) => {
          if (e.target instanceof HTMLInputElement && e.target.classList.contains('navbar__search-input')) {
            if (window.__caliberSearchTiming.t0 > 0) {
              window.__caliberSearchTiming.latencyMs = performance.now() - window.__caliberSearchTiming.t0;
              document.removeEventListener('focusin', onFocus, true);
            }
          }
        };
        document.addEventListener('keydown', onKey, true);
        document.addEventListener('focusin', onFocus, true);
      });
      await page.keyboard.press('Control+k');
      const searchInput = page.locator('.navbar__search-input').first();
      await expect(searchInput).toBeFocused({ timeout: 2000 });
      const openLatencyMs = await page.evaluate(() => window.__caliberSearchTiming.latencyMs);
      expect(openLatencyMs, `in-page Ctrl+K focus open latency (${label})`).toBeGreaterThanOrEqual(0);
      expect(openLatencyMs, `in-page Ctrl+K focus open latency (${label})`).toBeLessThanOrEqual(400);

      // Type query and wait for search index results dropdown
      await searchInput.fill('Mechanical Done-Gate');
      const selectedOption = page.locator('[role="listbox"] [role="option"][aria-selected="true"]').first();
      await expect(selectedOption).toBeVisible({ timeout: 10_000 });

      // Assert open search dropdown fits cleanly inside viewport (especially at 375px mobile)
      const listboxRight = await page.locator('[role="listbox"]').first().evaluate((el) => {
        const rect = el.getBoundingClientRect();
        return { right: Math.round(rect.right), vw: window.innerWidth };
      });
      expect(listboxRight.right, `open listbox right edge (${label})`).toBeLessThanOrEqual(listboxRight.vw + 2);

      // Verify WCAG AA contrast (>= 4.5:1) on active suggestion row, nested <mark>, and .hitPath
      const activeColors = await selectedOption.evaluate((el) => {
        const style = window.getComputedStyle(el);
        const mark = el.querySelector('mark');
        const hitPath = el.querySelector('[class*="hitPath"]');
        const markBg = mark ? window.getComputedStyle(mark).backgroundColor : 'rgba(0, 0, 0, 0)';
        const useMarkBg = markBg && markBg !== 'rgba(0, 0, 0, 0)' && markBg !== 'transparent';
        return {
          bg: style.backgroundColor,
          fg: style.color,
          markFg: mark ? window.getComputedStyle(mark).color : style.color,
          markBg: useMarkBg ? markBg : style.backgroundColor,
          pathFg: hitPath ? window.getComputedStyle(hitPath).color : style.color,
        };
      });
      for (const [part, fg, bg] of [
        ['row', activeColors.fg, activeColors.bg],
        ['mark', activeColors.markFg, activeColors.markBg],
        ['hitPath', activeColors.pathFg, activeColors.bg],
      ]) {
        const ratio = contrastRatio(fg, bg);
        expect(ratio, `active suggestion ${part} contrast ${ratio.toFixed(2)}:1 (${label})`).toBeGreaterThanOrEqual(4.5);
      }

      // Escape dismisses search focus, collapses listbox, and restores focus to priorControl
      await page.keyboard.press('Escape');
      await expect(searchInput).not.toBeFocused();
      await expect(selectedOption).toBeHidden({ timeout: 3000 });
      await expect(priorControl).toBeFocused({ timeout: 2000 });

      // Reopen via Ctrl+K, confirm results dropdown opens, press Enter to navigate, and verify CLS <= 0.05
      await page.keyboard.press('Control+k');
      await expect(searchInput).toBeFocused({ timeout: 2000 });
      await expect(selectedOption).toBeVisible({ timeout: 10_000 });
      await page.keyboard.press('Enter');

      await expect(page).toHaveURL(/\/chaos\/agents\/mechanical-done-gate-and-test-integrity/, { timeout: 10_000 });
      await expect(page.locator('main h1')).toContainText(/Mechanical Done-Gate/i);
      const cls = await measureCls(page);
      expect(cls, `post-search navigation CLS (${label})`).toBeLessThanOrEqual(0.05);
      expect(errors, `console/page errors (${label})`).toEqual([]);
    });

    test(`#1518 & Wave Docs (#1519..#1528) sidebar journeys: HTTP 200, Zero-CLS, SVGs, anchors, and 0 IP leaks (${label})`, async ({
      page,
    }) => {
      test.setTimeout(90_000);
      const scanContent = await getScanContent();
      const errors = [];
      page.on('pageerror', (err) => errors.push(err.message));
      page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push(msg.text());
      });

      await page.setViewportSize(viewport);

      for (const route of ECOSYSTEM_JOURNEY_ROUTES) {
        await gotoWithTheme(page, route, theme);
        await expect(page.locator('main h1').first()).toBeVisible();

        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, `${route} (${label}) horizontal overflow`).toBeLessThanOrEqual(1);

        // Guard against overflow-x: clip masking overflowing children outside intentional horizontal scrollers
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
              offenders.push({ tag: el.tagName, right: Math.round(rect.right), vw });
            }
          }
          return offenders.slice(0, 5);
        });
        expect(clippedOverflow, `${route} (${label}) clipped descendant overflow`).toEqual([]);

        // Verify every dual-theme diagram figure renders EXACTLY 1 visible SVG (never both themes stacked)
        const dualFrameIssues = await page.evaluate((activeTheme) => {
          const issues = [];
          for (const fig of document.querySelectorAll('figure.caliber-lockup-frame')) {
            const visibleImgs = [...fig.querySelectorAll('img')].filter((img) => {
              const st = window.getComputedStyle(img);
              return st.display !== 'none' && st.visibility !== 'hidden';
            });
            if (visibleImgs.length !== 1) {
              issues.push(`expected 1 visible dual-theme img, got ${visibleImgs.length}`);
            } else {
              const src = visibleImgs[0].getAttribute('src') || '';
              if (src.includes('-light.svg') && activeTheme !== 'light') {
                issues.push(`light SVG visible in ${activeTheme} mode: ${src}`);
              }
              if (src.includes('-dark.svg') && activeTheme !== 'dark') {
                issues.push(`dark SVG visible in ${activeTheme} mode: ${src}`);
              }
            }
          }
          return issues;
        }, theme);
        expect(dualFrameIssues, `${route} (${label}) dual-theme SVG visibility`).toEqual([]);

        const brokenImages = await page.evaluate(async () => {
          const imgs = [...document.querySelectorAll('main img, article img')].filter((img) => {
            const st = window.getComputedStyle(img);
            return st.display !== 'none' && st.visibility !== 'hidden';
          });
          for (const img of imgs) {
            if (!img.complete || img.naturalWidth === 0) {
              img.scrollIntoView({ behavior: 'instant', block: 'center' });
              await new Promise((resolve) => {
                if (img.complete && img.naturalWidth > 0) return resolve();
                img.addEventListener('load', resolve, { once: true });
                img.addEventListener('error', resolve, { once: true });
                setTimeout(resolve, 4000);
              });
            }
          }
          window.scrollTo(0, 0);
          return imgs
            .filter((img) => !img.complete || img.naturalWidth === 0)
            .map((img) => img.getAttribute('src') || '<no-src>');
        });
        expect(brokenImages, `${route} (${label}) broken visible images/SVGs`).toEqual([]);

        // Verify all in-page TOC/hash anchors target real DOM ids
        const brokenAnchors = await page.evaluate(() => {
          const bad = [];
          for (const a of document.querySelectorAll('main a[href^="#"], nav a[href^="#"]')) {
            const href = a.getAttribute('href');
            if (!href || href === '#') continue;
            let id = '';
            try {
              id = decodeURIComponent(href.slice(1));
            } catch {
              bad.push(href);
              continue;
            }
            if (id && !document.getElementById(id)) {
              bad.push(href);
            }
          }
          return bad;
        });
        expect(brokenAnchors, `${route} (${label}) broken in-page anchors`).toEqual([]);

        const cls = await measureCls(page);
        expect(cls, `${route} (${label}) CLS ${cls.toFixed(4)}`).toBeLessThanOrEqual(0.05);

        const mainText = await page.locator('main').innerText();
        expect(scanContent(mainText, route), `${route} (${label}) IP leak findings`).toEqual([]);
      }

      // Real sidebar click-through journey on desktop viewport
      if (viewport.width >= 1024) {
        await gotoWithTheme(page, '/chaos/', theme);
        const sidebarLink = page.locator('.theme-doc-sidebar-menu a[href="/chaos/walkthroughs/first-5-minutes"]').first();
        await expect(sidebarLink).toBeVisible();
        await sidebarLink.click();
        await expect(page).toHaveURL(/\/chaos\/walkthroughs\/first-5-minutes/);
        await expect(page.locator('main h1').first()).toBeVisible();
      }

      expect(errors, `runtime/console errors (${label})`).toEqual([]);
    });
  }
}
