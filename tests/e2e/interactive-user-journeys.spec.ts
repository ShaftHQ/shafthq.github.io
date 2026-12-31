// SPDX-License-Identifier: MIT
// Real Playwright End-to-End User Journeys (#1533):
//   1. Docs search query -> result navigation -> hash scroll sync
//   2. Light/Dark theme switch persistence across /shaft/ <-> /chaos/ transitions
//   3. Project Generator form -> downloaded ZIP extraction -> pom.xml sanity check
//   4. llms.txt link resolution to valid markdown HTTP 200 routes
// Plus: zero uncaught page errors, zero 404 network requests, Caliber v2.1 controls
// (#0F172A/#162033, #64748B focus rings, 48px touch targets, 0ms reduced-motion),
// and primary JS gzip budget compliance against the built production bundle.
import fs from 'node:fs';
import path from 'node:path';
import {expect, test} from '@playwright/test';
import JSZip from 'jszip';
import sax from 'sax';

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const SITE_HOST = 'docs.automatest.org';
const MD_LINK_RE = /\[[^\]]*\]\(((?:https?:\/\/|\/)[^)\s]+)\)/g;
const FENCE_RE = /^ {0,3}(`{3,}|~{3,})(.*)$/;

function extractLocalPathsFromMarkdown(markdown: string): string[] {
  const paths = new Set<string>();
  let fence: {ch: string; len: number} | null = null;
  for (const line of markdown.split(/\r?\n/)) {
    const m = FENCE_RE.exec(line);
    if (m) {
      const ch = m[1][0];
      const len = m[1].length;
      const rest = m[2];
      if (!fence) {
        if (!(ch === '`' && rest.includes('`'))) fence = {ch, len};
        continue;
      }
      if (ch === fence.ch && len >= fence.len && !rest.trim()) fence = null;
      continue;
    }
    if (fence) continue;
    for (const match of line.matchAll(MD_LINK_RE)) {
      const raw = match[1].split('#', 1)[0];
      if (raw.startsWith('/')) {
        paths.add(raw);
        continue;
      }
      try {
        const u = new URL(raw);
        if (u.hostname === SITE_HOST) {
          paths.add(`${u.pathname}${u.search}`);
        }
      } catch {
        // Ignore malformed external URLs
      }
    }
  }
  return [...paths];
}

function attachNetworkAndErrorGuards(page: import('@playwright/test').Page) {
  const pageErrors: string[] = [];
  const failedRequests: string[] = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('response', (resp) => {
    const status = resp.status();
    const url = resp.url();
    if (status >= 400 && url.startsWith('http://127.0.0.1:')) {
      failedRequests.push(`${status} ${url}`);
    }
  });
  page.on('requestfailed', (req) => {
    const url = req.url();
    const errText = req.failure()?.errorText || 'unknown';
    if (url.startsWith('http://127.0.0.1:') && !errText.includes('ERR_ABORTED')) {
      failedRequests.push(`FAILED(${errText}) ${url}`);
    }
  });
  return {pageErrors, failedRequests};
}

function assertValidXml(xml: string, label: string): void {
  const parser = sax.parser(true);
  let parseError: Error | null = null;
  parser.onerror = (err) => {
    if (!parseError) parseError = err;
  };
  parser.write(xml).close();
  expect(parseError, `${label} must be valid XML`).toBeNull();
}

test('Journey 1 (#1533): Docs search query -> result navigation -> hash scroll sync with 0 errors and 0 404s', async ({page}) => {
  test.setTimeout(60_000);
  const {pageErrors, failedRequests} = attachNetworkAndErrorGuards(page);

  await page.emulateMedia({colorScheme: 'dark', reducedMotion: 'reduce'});
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto('/shaft/?docusaurus-theme=dark', {waitUntil: 'networkidle'});
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  // Verify CaliberSearchCommandBar respects 48px touch height and 0ms transition under reduced motion
  const searchInput = page.locator('[data-caliber-kit="CaliberSearchCommandBar"] .navbar__search-input').first();
  await expect(searchInput).toBeVisible();
  const searchBox = await searchInput.boundingBox();
  expect(searchBox).not.toBeNull();
  expect(searchBox!.height, 'Search input height >= 48px').toBeGreaterThanOrEqual(48);

  // Trigger keyboard search via Ctrl+K and verify Caliber v2.1 #64748B focus ring
  await page.keyboard.press('Control+k');
  await expect(searchInput).toBeFocused({timeout: 5_000});
  const searchMetrics = await searchInput.evaluate((el) => {
    const parseMaxMs = (raw: string) =>
      Math.max(
        ...raw.split(',').map((tok) => {
          const t = tok.trim();
          if (!t) return 0;
          if (t.endsWith('ms')) return parseFloat(t) || 0;
          if (t.endsWith('s')) return (parseFloat(t) || 0) * 1000;
          return parseFloat(t) || 0;
        }),
      );
    const cs = getComputedStyle(el);
    return {
      transitionMs: parseMaxMs(cs.transitionDuration),
      animationMs: parseMaxMs(cs.animationDuration),
      outlineColor: cs.outlineColor,
      outlineStyle: cs.outlineStyle,
      outlineWidth: parseFloat(cs.outlineWidth) || 0,
    };
  });
  expect(searchMetrics.transitionMs, 'Search input reduced-motion transitionDuration === 0ms').toBe(0);
  expect(searchMetrics.animationMs, 'Search input reduced-motion animationDuration === 0ms').toBe(0);
  expect(searchMetrics.outlineStyle, 'Dark search focus ring solid').toBe('solid');
  expect(searchMetrics.outlineWidth, 'Dark search focus ring >= 2px').toBeGreaterThanOrEqual(2);
  expect(searchMetrics.outlineColor, 'Dark search focus ring === #64748B').toBe('rgb(100, 116, 139)');

  // Execute real docs search query -> verify dropdown border (#64748B) -> navigate directly to matching Quick Start result
  await searchInput.fill('Existing project upgrade');
  const listbox = page.locator('[role="listbox"]').first();
  const quickStartOption = listbox.locator('[role="option"]', {hasText: /Quick Start|Existing project/i}).first();
  await expect(quickStartOption).toBeVisible({timeout: 10_000});
  const dropdownBorder = await listbox.evaluate((el) => getComputedStyle(el).borderTopColor);
  expect(dropdownBorder, 'Dark search dropdown border === #64748B').toBe('rgb(100, 116, 139)');

  await quickStartOption.click();
  await expect(page).toHaveURL(/\/shaft\/start\/quick-start/, {timeout: 10_000});
  await expect(page.locator('article h1').first()).toContainText(/Quick Start/i);

  // Trigger in-page hash scroll sync directly on the search-navigated page via a real TOC anchor link
  const tocHashLink = page.locator('.table-of-contents a[href^="#"]').last();
  await expect(tocHashLink).toBeVisible({timeout: 5_000});
  const targetHref = (await tocHashLink.getAttribute('href')) || '';
  expect(targetHref).toMatch(/^#.+/);
  const targetId = decodeURIComponent(targetHref.slice(1));
  await tocHashLink.click();
  await expect(page).toHaveURL(new RegExp(`#${targetId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`));

  await expect
    .poll(
      async () =>
        page.evaluate((id) => {
          const target = document.getElementById(id);
          const navbar = document.querySelector('.navbar');
          if (!target || !navbar) return -999;
          return Math.round(target.getBoundingClientRect().top - navbar.getBoundingClientRect().bottom);
        }, targetId),
      {timeout: 8_000, message: `Hash target #${targetId} must align below sticky navbar`},
    )
    .toBeGreaterThanOrEqual(8);

  const gap = await page.evaluate((id) => {
    const target = document.getElementById(id)!;
    const navbar = document.querySelector('.navbar')!;
    return Math.round(target.getBoundingClientRect().top - navbar.getBoundingClientRect().bottom);
  }, targetId);
  expect(gap, `hash scroll sync gap (${gap}px) must stay within [8, 180]`).toBeLessThanOrEqual(180);

  expect(pageErrors, 'Zero uncaught page errors').toEqual([]);
  expect(failedRequests, 'Zero 404/error local network responses').toEqual([]);
});

test('Journey 2 (#1533): Light/Dark theme switch persists across /shaft/ <-> /chaos/ transitions and reload', async ({page}) => {
  test.setTimeout(60_000);
  const {pageErrors, failedRequests} = attachNetworkAndErrorGuards(page);

  await page.emulateMedia({colorScheme: 'light', reducedMotion: 'reduce'});
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto('/shaft/', {waitUntil: 'networkidle'});

  const themeToggle = page.getByRole('button', {name: /Switch between dark and light mode/}).first();
  await expect(themeToggle).toBeVisible();

  // Verify 48px Caliber v2.1 touch target on theme switcher
  const toggleBox = await themeToggle.boundingBox();
  expect(toggleBox).not.toBeNull();
  expect(toggleBox!.width, 'Theme toggle width >= 48px').toBeGreaterThanOrEqual(48);
  expect(toggleBox!.height, 'Theme toggle height >= 48px').toBeGreaterThanOrEqual(48);

  // Switch to Dark via real theme toggle click
  for (let i = 0; i < 3 && (await page.locator('html').getAttribute('data-theme')) !== 'dark'; i += 1) {
    await themeToggle.click();
  }
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  // Verify Caliber v2.1 Obsidian-First dark surfaces (#0F172A canvas, #162033 navbar)
  await expect
    .poll(() => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor), {
      timeout: 3_000,
      message: 'Dark root canvas === #0F172A',
    })
    .toBe('rgb(15, 23, 42)');
  const navbarBg = await page.evaluate(() => getComputedStyle(document.querySelector('.navbar')!).backgroundColor);
  expect(navbarBg, 'Dark navbar surface === #162033').toBe('rgb(22, 32, 51)');

  // Transition /shaft/ -> /chaos/ via real navbar link and assert dark mode + Caliber v2.1 surfaces persist
  await Promise.all([
    page.waitForURL('**/chaos/**'),
    page.locator('.navbar a[href="/chaos/"]').first().click(),
  ]);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('article h1').first()).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor), {timeout: 3_000})
    .toBe('rgb(15, 23, 42)');
  expect(
    await page.evaluate(() => getComputedStyle(document.querySelector('.navbar')!).backgroundColor),
    '/chaos/ dark navbar surface === #162033',
  ).toBe('rgb(22, 32, 51)');

  // Transition /chaos/ -> /shaft/ via real navbar link and assert dark mode persists + survives reload
  await Promise.all([
    page.waitForURL('**/shaft/**'),
    page.locator('.navbar a[href="/shaft/"]').first().click(),
  ]);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload({waitUntil: 'networkidle'});
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  // Switch back to Light via real theme toggle click and assert persistence + #FFFFFF canvas across /shaft/ <-> /chaos/ + reload
  for (let i = 0; i < 3 && (await page.locator('html').getAttribute('data-theme')) !== 'light'; i += 1) {
    await themeToggle.click();
  }
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect
    .poll(() => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor), {timeout: 3_000})
    .toBe('rgb(255, 255, 255)');
  await Promise.all([
    page.waitForURL('**/chaos/**'),
    page.locator('.navbar a[href="/chaos/"]').first().click(),
  ]);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await Promise.all([
    page.waitForURL('**/shaft/**'),
    page.locator('.navbar a[href="/shaft/"]').first().click(),
  ]);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload({waitUntil: 'networkidle'});
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

  expect(pageErrors, 'Zero uncaught page errors').toEqual([]);
  expect(failedRequests, 'Zero 404/error local network responses').toEqual([]);
});

test('Journey 3 (#1533): Project Generator form -> real downloaded ZIP extraction -> pom.xml sanity check & Caliber v2.1 controls', async ({page}) => {
  test.setTimeout(60_000);
  const {pageErrors, failedRequests} = attachNetworkAndErrorGuards(page);

  await page.emulateMedia({colorScheme: 'dark', reducedMotion: 'reduce'});
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto('/project-generator?docusaurus-theme=dark', {waitUntil: 'networkidle'});
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('heading', {name: /SHAFT Project Generator Studio/})).toBeVisible();

  // Verify Caliber v2.1 dark surfaces (#0F172A canvas, #162033 cards), #64748B borders, 48px targets, 0ms reduced motion
  const pgStyles = await page.evaluate(() => {
    const parseMaxMs = (raw: string) =>
      Math.max(
        ...raw.split(',').map((tok) => {
          const t = tok.trim();
          if (!t) return 0;
          if (t.endsWith('ms')) return parseFloat(t) || 0;
          if (t.endsWith('s')) return (parseFloat(t) || 0) * 1000;
          return parseFloat(t) || 0;
        }),
      );
    const pageEl = document.querySelector('main[class*="page"], main [class*="page"]') ?? document.querySelector('main');
    const headerEl = document.querySelector('main header');
    const downloadBtn = [...document.querySelectorAll('main button')].find((b) => b.textContent?.includes('Download ZIP'));
    const artifactInput = document.querySelector('main input:not([type="radio"]):not([type="checkbox"])');
    return {
      pageBg: pageEl ? getComputedStyle(pageEl).backgroundColor : '',
      headerBg: headerEl ? getComputedStyle(headerEl).backgroundColor : '',
      inputBorder: artifactInput ? getComputedStyle(artifactInput).borderTopColor : '',
      inputHeight: artifactInput ? artifactInput.getBoundingClientRect().height : 0,
      btnHeight: downloadBtn ? downloadBtn.getBoundingClientRect().height : 0,
      btnTransitionMs: downloadBtn ? parseMaxMs(getComputedStyle(downloadBtn).transitionDuration) : -1,
      btnAnimationMs: downloadBtn ? parseMaxMs(getComputedStyle(downloadBtn).animationDuration) : -1,
    };
  });
  expect(pgStyles.pageBg, 'Project Generator dark canvas === #0F172A').toBe('rgb(15, 23, 42)');
  expect(pgStyles.headerBg, 'Project Generator dark card === #162033').toBe('rgb(22, 32, 51)');
  expect(pgStyles.inputBorder, 'Project Generator dark input border === #64748B').toBe('rgb(100, 116, 139)');
  expect(pgStyles.inputHeight, 'Project Generator input height >= 48px').toBeGreaterThanOrEqual(48);
  expect(pgStyles.btnHeight, 'Download ZIP button height >= 48px').toBeGreaterThanOrEqual(48);
  expect(pgStyles.btnTransitionMs, 'Reduced-motion button transitionDuration === 0ms').toBe(0);
  expect(pgStyles.btnAnimationMs, 'Reduced-motion button animationDuration === 0ms').toBe(0);

  // Verify keyboard focus ring on Project Generator form input is solid >= 2px #64748B
  const groupInput = page.getByLabel('Group ID');
  await groupInput.focus();
  await page.keyboard.press('Tab');
  const focusedOutline = await page.evaluate(() => {
    const el = document.activeElement;
    if (!el) return null;
    const cs = getComputedStyle(el);
    return {
      color: cs.outlineColor,
      style: cs.outlineStyle,
      width: parseFloat(cs.outlineWidth) || 0,
    };
  });
  expect(focusedOutline).not.toBeNull();
  expect(focusedOutline!.style, 'Dark Project Generator focus ring solid').toBe('solid');
  expect(focusedOutline!.width, 'Dark Project Generator focus ring >= 2px').toBeGreaterThanOrEqual(2);
  expect(focusedOutline!.color, 'Dark Project Generator focus ring === #64748B').toBe('rgb(100, 116, 139)');

  // Fill real Project Generator form: Maven + JUnit 6 + Java 25 + Web + API + Mobile (Android) + shaft-mcp
  await page.getByRole('radio', {name: 'Maven'}).check();
  await page.getByRole('radio', {name: 'JUnit 6'}).check();
  await page.getByLabel('Java Toolchain').selectOption('25');
  await groupInput.fill('org.automatest.e2e');
  await page.getByLabel('Artifact ID').fill('shaft-e2e-journey');
  await page.getByRole('checkbox', {name: /^Web\s+Selenium/}).check();
  await page.getByRole('checkbox', {name: /^API\s+REST/}).check();
  await page.getByRole('checkbox', {name: /^Mobile \(Android\)/}).check();
  await page.getByRole('checkbox', {name: 'SHAFT MCP'}).check();

  // Trigger real browser download and inspect actual ZIP bytes from disk
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', {name: 'Download ZIP'}).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('shaft-e2e-journey.zip');

  const downloadedPath = await download.path();
  expect(downloadedPath, 'Playwright must persist downloaded ZIP to disk').not.toBeNull();
  const zipBytes = fs.readFileSync(downloadedPath!);
  expect(zipBytes.byteLength, 'Downloaded ZIP must be non-empty').toBeGreaterThan(500);

  const archive = await JSZip.loadAsync(zipBytes);
  const entryNames = Object.keys(archive.files);
  expect(entryNames).toContain('shaft-e2e-journey/pom.xml');
  expect(entryNames).toContain('shaft-e2e-journey/mvnw');
  expect(entryNames).toContain('shaft-e2e-journey/src/test/resources/junit-platform.properties');
  expect(entryNames.some((name) => name.startsWith('shaft-e2e-journey/src/test/java/') && name.endsWith('.java'))).toBe(true);
  expect(entryNames.some((name) => /Web.*Test\.java$/i.test(name)), 'ZIP must include Web test skeleton').toBe(true);
  expect(entryNames.some((name) => /Api.*Test\.java$/i.test(name)), 'ZIP must include API test skeleton').toBe(true);
  expect(entryNames.some((name) => /(Android|Mobile).*Test\.java$/i.test(name)), 'ZIP must include Mobile test skeleton').toBe(true);

  // Sanity-check extracted pom.xml XML validity & configured coordinates/dependencies/Java 25
  const pomXml = await archive.file('shaft-e2e-journey/pom.xml')!.async('string');
  assertValidXml(pomXml, 'extracted shaft-e2e-journey/pom.xml');
  expect(pomXml).toContain('<groupId>org.automatest.e2e</groupId>');
  expect(pomXml).toContain('<artifactId>shaft-e2e-journey</artifactId>');
  expect(pomXml).toContain('<groupId>io.github.shafthq</groupId>');
  expect(pomXml).toContain('<artifactId>shaft-bom</artifactId>');
  expect(pomXml).toContain('<artifactId>shaft-engine</artifactId>');
  expect(pomXml).toContain('<artifactId>shaft-mcp</artifactId>');
  expect(pomXml).toMatch(/<(?:maven\.compiler\.(?:source|target|release)|java\.version)>25<\//);

  // Verify JUnit autodetection properties & executable UNIX permission bit on mvnw
  const junitProps = await archive.file('shaft-e2e-journey/src/test/resources/junit-platform.properties')!.async('string');
  expect(junitProps).toContain('junit.jupiter.extensions.autodetection.enabled=true');
  const mvnwMode = ((archive.files['shaft-e2e-journey/mvnw'].unixPermissions ?? 0) & 0o7777);
  expect(mvnwMode, 'mvnw must retain 0755 UNIX exec permission in ZIP').toBe(0o755);

  expect(pageErrors, 'Zero uncaught page errors').toEqual([]);
  expect(failedRequests, 'Zero 404/error local network responses').toEqual([]);
});

test('Journey 4 (#1533): llms.txt indexes resolve all markdown/route links with HTTP 200 and primary JS meets gzip budget', async ({request}) => {
  test.setTimeout(90_000);

  const indexPaths = ['/llms.txt', '/chaos/llms.txt', '/shaft/llms.txt'];
  const discoveredPaths = new Set<string>();

  for (const idxPath of indexPaths) {
    const resp = await request.get(idxPath);
    expect(resp.status(), `${idxPath} must return HTTP 200`).toBe(200);
    const body = await resp.text();
    expect(body.trim().length, `${idxPath} must be non-empty`).toBeGreaterThan(50);
    expect(body, `${idxPath} must contain markdown heading`).toMatch(/^#\s+/m);
    for (const p of extractLocalPathsFromMarkdown(body)) {
      discoveredPaths.add(p);
    }
  }

  expect(discoveredPaths.size, 'llms.txt indexes must link to routes/mirrors').toBeGreaterThan(20);
  const mdRoutes = [...discoveredPaths].filter((p) => p.startsWith('/md/') && p.endsWith('.md'));
  expect(mdRoutes.length, 'llms.txt indexes must link to /md/*.md mirrors').toBeGreaterThan(10);

  // Verify every referenced route resolves with HTTP 200 against the locally served production build
  const allTargets = [...discoveredPaths];
  const failures: string[] = [];
  const batchSize = 16;
  for (let i = 0; i < allTargets.length; i += batchSize) {
    const batch = allTargets.slice(i, i + batchSize);
    const results = await Promise.all(
      batch.map(async (targetPath) => {
        const resp = await request.get(targetPath);
        if (resp.status() !== 200) {
          return `${targetPath} -> HTTP ${resp.status()}`;
        }
        const text = await resp.text();
        if (text.trim().length < 20) {
          return `${targetPath} -> empty body (${text.length} B)`;
        }
        const cleanPath = targetPath.split('?', 1)[0];
        if (cleanPath.endsWith('.md') || cleanPath.endsWith('.txt')) {
          if (/^\s*<!doctype html/i.test(text)) {
            return `${targetPath} -> served HTML fallback instead of markdown/text`;
          }
        }
        return null;
      }),
    );
    for (const err of results) {
      if (err) failures.push(err);
    }
  }
  expect(failures, `llms.txt link resolution failures:\n${failures.join('\n')}`).toEqual([]);

  // Assert primary JS gzip budget compliance against the built production bundle
  const {checkWebBudgets} = await import('../../scripts/check-web-budgets.mjs');
  const buildDir = path.join(REPO_ROOT, 'build');
  const {results} = checkWebBudgets({buildDir, log: () => {}, warn: () => {}, env: {}});
  const primaryJs = results.find((r) => r.label === 'primary JavaScript');
  expect(primaryJs, 'primary JavaScript budget entry must exist').toBeDefined();
  expect(primaryJs!.size, 'primary JS gzip size must stay within budget').toBeLessThanOrEqual(primaryJs!.limit);
});
