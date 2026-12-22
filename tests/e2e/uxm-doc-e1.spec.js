// @ts-check
const {test, expect} = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function gotoDark(page, route) {
  await page.emulateMedia({colorScheme: 'dark', reducedMotion: 'reduce'});
  await page.goto(`${route}?docusaurus-theme=dark`);
  for (let click = 0; click < 3 && (await page.locator('html').getAttribute('data-theme')) !== 'dark'; click += 1) {
    await page.getByRole('button', {name: /Switch between dark and light mode/}).click();
  }
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).color !== 'rgb(28, 30, 33)')).toBe(true);
}

test('UXM-DOC-E1: ChaosInstallerGrid 10 hosts, OS toggle, copy swap, axonometric SVG, and zero CLS', async ({page, context}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/chaos/');
  const cls = await page.evaluate(
    () =>
      new Promise((resolve) => {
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
  expect(cls).toBe(0);

  const hostGroup = page.getByRole('group', {name: 'Select AI host'});
  await expect(hostGroup.getByRole('button')).toHaveCount(10);
  await expect(page.locator('pre code', {hasText: '--hosts claude'})).toBeVisible();

  const winBtn = page.getByRole('button', {name: 'Windows PowerShell'});
  await winBtn.click();
  await expect(winBtn).toHaveAttribute('aria-pressed', 'true');

  const geminiBtn = hostGroup.getByRole('button', {name: /Gemini CLI/i});
  await geminiBtn.click();
  await expect(geminiBtn).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('pre code', {hasText: '-Hosts gemini'})).toBeVisible();

  const openbotBtn = hostGroup.getByRole('button', {name: /OpenBot/i});
  await openbotBtn.click();
  await expect(page.locator('pre code', {hasText: '-Hosts openbot'})).toBeVisible();

  const copyBtn = page.getByRole('button', {name: /Copy install command for OpenBot/i});
  await copyBtn.click();
  await expect(page.getByRole('status')).toContainText('Copied install command for OpenBot');

  const lightImg = page.locator('img.ce-diagram-light');
  const darkImg = page.locator('img.ce-diagram-dark');
  await expect(lightImg).toHaveAttribute('width', '960');
  await expect(lightImg).toHaveAttribute('height', '540');
  await expect(darkImg).toHaveAttribute('width', '960');
  await expect(darkImg).toHaveAttribute('height', '540');
  await expect(lightImg).toBeVisible();
  await expect(darkImg).toBeHidden();

  const a11yLight = await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze();
  expect(a11yLight.violations).toEqual([]);

  await gotoDark(page, '/chaos/');
  await expect(lightImg).toBeHidden();
  await expect(darkImg).toBeVisible();
  const a11yDark = await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze();
  expect(a11yDark.violations).toEqual([]);
});

test('UXM-DOC-E1: RTL selectionHop stays inside toggle group and 360px has zero overflow', async ({page}) => {
  await page.setViewportSize({width: 360, height: 800});
  await page.goto('/chaos/');
  await page.evaluate(() => document.documentElement.setAttribute('dir', 'rtl'));
  const winBtn = page.getByRole('button', {name: 'Windows PowerShell'});
  await winBtn.click();
  await expect.poll(
    () =>
      page.evaluate(() => {
        const group = document.querySelector('[aria-label="Operating system"]');
        const pill = group?.querySelector('span[aria-hidden="true"]');
        if (!group || !pill) return false;
        const gr = group.getBoundingClientRect();
        const pr = pill.getBoundingClientRect();
        return pr.left >= gr.left - 1 && pr.right <= gr.right + 1 && pr.width > 20;
      }),
    {timeout: 2_000},
  ).toBe(true);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
  expect(overflow).toBe(true);
});

test('UXM-DOC-E1: troubleshooting plus-to-cross collapses under reduced motion', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.goto('/chaos/troubleshooting');
  const details = page.locator('details.ce-plus-cross').first();
  const summary = details.locator('summary').first();
  await summary.click();
  await expect.poll(() => details.evaluate((el) => el.open)).toBe(true);
  await summary.click();
  await expect.poll(() => details.evaluate((el) => el.open), {timeout: 2_000}).toBe(false);
  expect(await details.evaluate((el) => el.open)).toBe(false);
});

test('UXM-DOC-E1: security crosswalk exposes all 6 compliance frameworks cleanly (light & dark)', async ({page}) => {
  await page.goto('/chaos/reference/security-crosswalk');
  for (const label of ['CWE', 'OWASP', 'MITRE ATT&CK', 'MITRE ATLAS', 'MITRE D3FEND', 'NIST AI RMF']) {
    await expect(page.locator('table th', {hasText: label}).first()).toBeVisible();
  }
  const a11yLight = await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze();
  expect(a11yLight.violations).toEqual([]);
  await gotoDark(page, '/chaos/reference/security-crosswalk');
  const a11yDark = await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze();
  expect(a11yDark.violations).toEqual([]);
});
