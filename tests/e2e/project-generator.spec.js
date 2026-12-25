// assert-justified: update SHAFT logo path expectation to Caliber v2.0 /img/brand/shaft-mark-adaptive.svg (#1404).
const {expect, test} = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

test('studio loads 100% offline, restores URL params, updates live preview, and generates ZIP with zero external calls', async ({page}) => {
  const externalRequests = [];
  page.on('request', (req) => {
    const url = req.url();
    if (/api\.github\.com|raw\.githubusercontent\.com|cdnjs\.cloudflare\.com/i.test(url)) {
      externalRequests.push(url);
    }
  });

  await page.goto('/project-generator?runner=junit&build=gradle&surfaces=web,api&modules=shaft-heal,shaft-mcp');

  await expect(page.getByRole('heading', {name: /SHAFT Project Generator Studio/})).toBeVisible();
  const shaftLogo = page.getByRole('img', {name: 'SHAFT logo'});
  await expect(shaftLogo).toHaveAttribute('src', /\/img\/brand\/shaft-mark-adaptive\.svg$/);
  expect(await shaftLogo.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
  const docsLinks = page.locator('a', {hasText: /^Docs$/});
  const docsCount = await docsLinks.count();
  expect(docsCount).toBeGreaterThan(0);
  for (let i = 0; i < docsCount; i += 1) {
    await expect(docsLinks.nth(i)).toHaveAttribute('href', /^\/shaft\//);
    expect(await docsLinks.nth(i).getAttribute('target')).toBeNull();
  }
  await expect(page.getByRole('radio', {name: 'JUnit 6'})).toBeChecked();
  await expect(page.getByRole('radio', {name: /Gradle/})).toBeChecked();

  const fileTree = page.getByRole('navigation', {name: 'Generated project files'});
  await expect(fileTree.getByRole('button', {name: 'build.gradle.kts'})).toBeVisible();
  await expect(fileTree.getByRole('button', {name: 'mcp.json'})).toBeVisible();

  await page.getByRole('button', {name: /Agentic AI Self-Healing/}).click();
  await expect(fileTree.getByRole('button', {name: 'pom.xml'})).toBeVisible();
  await expect(fileTree.getByRole('button', {name: '.env.example'})).toBeVisible();

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', {name: 'Download ZIP'}).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('shaft-web-testng.zip');

  const generatedFiles = await page.evaluate(() => window.__generatedFiles || {});
  expect(generatedFiles['shaft-web-testng/pom.xml']).toContain('<artifactId>shaft-mcp</artifactId>');
  expect(generatedFiles['shaft-web-testng/src/main/resources/properties/custom.properties']).toContain('targetBrowserName=chrome');

  expect(externalRequests).toEqual([]);
});

test('studio reflows cleanly at 320px, stays within CLS <= 0.1, and passes axe WCAG 2.2 AA', async ({page, browserName}) => {
  if (browserName === 'chromium') {
    await page.addInitScript(() => {
      const score = {current: 0, max: 0, startedAt: 0, lastAt: 0};
      window.__layoutShiftScore = score;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.hadRecentInput) continue;
          if (!score.startedAt || entry.startTime - score.lastAt > 1000 || entry.startTime - score.startedAt > 5000) {
            score.current = 0;
            score.startedAt = entry.startTime;
          }
          score.current += entry.value;
          score.max = Math.max(score.max, score.current);
          score.lastAt = entry.startTime;
        }
      }).observe({type: 'layout-shift', buffered: true});
    });
  }

  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.setViewportSize({width: 320, height: 800});
  await page.goto('/project-generator');

  await expect(page.getByRole('heading', {name: /SHAFT Project Generator Studio/})).toBeVisible();
  const shaftLogo = page.getByRole('img', {name: 'SHAFT logo'});
  await expect(shaftLogo).toHaveAttribute('src', /\/img\/brand\/shaft-mark-adaptive\.svg$/);
  expect(await shaftLogo.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
  const docsLinks = page.locator('a', {hasText: /^Docs$/});
  const docsCount = await docsLinks.count();
  expect(docsCount).toBeGreaterThan(0);
  for (let i = 0; i < docsCount; i += 1) {
    await expect(docsLinks.nth(i)).toHaveAttribute('href', /^\/shaft\//);
    expect(await docsLinks.nth(i).getAttribute('target')).toBeNull();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);

  if (browserName === 'chromium') {
    expect(await page.evaluate(() => window.__layoutShiftScore.max)).toBeLessThanOrEqual(0.1);
  }

  const fileTree = page.getByRole('navigation', {name: 'Generated project files'});
  const firstTreeItem = fileTree.getByRole('button').first();
  await firstTreeItem.click();
  await expect(firstTreeItem).toHaveClass(/fileTreeActive/);
  await page.evaluate(() => window.scrollTo({top: 0, behavior: 'instant'}));

  const {violations} = await new AxeBuilder({page})
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'])
    .analyze();
  expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
});

test('studio passes axe WCAG 2.2 AA in dark mode with selected controls and active file tree item', async ({page}) => {
  await page.emulateMedia({colorScheme: 'dark', reducedMotion: 'reduce'});
  await page.goto('/project-generator?runner=junit&build=gradle&surfaces=web,api&modules=shaft-heal,shaft-mcp&docusaurus-theme=dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('heading', {name: /SHAFT Project Generator Studio/})).toBeVisible();
  const shaftLogo = page.getByRole('img', {name: 'SHAFT logo'});
  await expect(shaftLogo).toHaveAttribute('src', /\/img\/brand\/shaft-mark-adaptive\.svg$/);
  expect(await shaftLogo.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
  const docsLinks = page.locator('a', {hasText: /^Docs$/});
  const docsCount = await docsLinks.count();
  expect(docsCount).toBeGreaterThan(0);
  for (let i = 0; i < docsCount; i += 1) {
    await expect(docsLinks.nth(i)).toHaveAttribute('href', /^\/shaft\//);
    expect(await docsLinks.nth(i).getAttribute('target')).toBeNull();
  }

  const fileTree = page.getByRole('navigation', {name: 'Generated project files'});
  const mcpButton = fileTree.getByRole('button', {name: 'mcp.json'});
  await mcpButton.click();
  await expect(mcpButton).toHaveClass(/fileTreeActive/);
  await expect(page.locator('[class*="selected"]').first()).toBeVisible();

  const {violations} = await new AxeBuilder({page})
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'])
    .analyze();
  expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
});

test('generation failure renders an inline alert with retry action', async ({page}) => {
  await page.goto('/project-generator');
  await page.evaluate(() => {
    window.JSZip = class {
      file() {
        throw new Error('Synthetic ZIP packaging error');
      }
    };
  });
  await page.getByRole('button', {name: 'Download ZIP'}).click();

  const alert = page.getByRole('alert');
  await expect(alert).toContainText('We could not generate your project');
  await expect(alert).toBeFocused();
  await expect(alert.getByRole('button', {name: 'Retry'})).toBeVisible();
});
