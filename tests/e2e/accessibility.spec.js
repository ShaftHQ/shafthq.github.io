const {expect, test} = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

const wcagTags = [
  'wcag2a',
  'wcag2aa',
  'wcag21a',
  'wcag21aa',
  'wcag22a',
  'wcag22aa',
];

const scan = (page) => new AxeBuilder({page}).withTags(wcagTags).analyze();

test.beforeEach(async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
});

test('built homepage has no automatically detectable WCAG A or AA violations', async ({page}) => {
  await page.goto('/');
  await expect(page.getByTestId('landing-main')).toBeVisible();

  const {violations} = await scan(page);

  expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
});

test('built homepage dark theme has no automatically detectable WCAG A or AA violations', async ({page}) => {
  await page.emulateMedia({colorScheme: 'dark', reducedMotion: 'reduce'});
  await page.goto('/?docusaurus-theme=dark');
  for (let click = 0; click < 3 && (await page.locator('html').getAttribute('data-theme')) !== 'dark'; click += 1) await page.getByRole('button', {name: /Switch between dark and light mode/}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect.poll(async () => page.evaluate(() => {
    const color = getComputedStyle(document.body).color;
    return color === 'rgb(227, 227, 227)' || color === 'rgb(242, 247, 255)';
  })).toBe(true);

  const {violations} = await scan(page);

  expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
});

test('project generator has no automatically detectable WCAG A or AA violations', async ({page}) => {
  await page.goto('/project-generator');
  await expect(page.getByRole('heading', {name: 'SHAFT Project Generator'})).toBeVisible();

  const {violations} = await scan(page);

  expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
});

test('audit detects an injected unnamed button', async ({page}) => {
  await page.goto('/');
  await expect(page.getByTestId('landing-main')).toBeVisible();
  await page.evaluate(() => {
    const button = document.createElement('button');
    button.id = 'injected-accessibility-violation';
    document.body.append(button);
  });

  const {violations} = await scan(page);
  const buttonNameViolation = violations.find(({id}) => id === 'button-name');

  expect(buttonNameViolation, JSON.stringify(violations, null, 2)).toBeDefined();
  expect(
    buttonNameViolation.nodes.some(({target}) =>
      target.some((selector) => selector.includes('injected-accessibility-violation')),
    ),
  ).toBe(true);
});

// Docs-site UX regressions (user-guide UX polish): the audit above only covered
// the homepage, so these checks extend it to the getting-started docs path,
// the navigation chrome, and the 320px-3840px viewport range.
const docsPages = ['/chaos/', '/shaft/', '/shaft/walkthroughs/first-test-to-allure-report'];

const expectedBodyColors = {
  light: ['rgb(28, 30, 33)', 'rgb(16, 20, 28)', 'rgb(16, 42, 49)'],
  dark: ['rgb(227, 227, 227)', 'rgb(242, 247, 255)', 'rgb(245, 253, 255)'],
};

const oppositeBodyAndMutedColors = {
  light: ['rgb(227, 227, 227)', 'rgb(242, 247, 255)', 'rgb(245, 253, 255)', 'rgb(185, 220, 229)', 'rgb(184, 199, 220)'],
  dark: ['rgb(28, 30, 33)', 'rgb(16, 20, 28)', 'rgb(16, 42, 49)', 'rgb(44, 76, 85)', 'rgb(58, 69, 86)'],
};

for (const theme of ['light', 'dark']) {
  for (const path of docsPages) {
    test(`${path} ${theme} theme has no automatically detectable WCAG A or AA violations`, async ({page}) => {
      await page.emulateMedia({colorScheme: theme, reducedMotion: 'reduce'});
      await page.goto(`${path}?docusaurus-theme=${theme}`);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      await expect(page.locator('article h1')).toBeVisible();
      await page.evaluate(async () => {
        if (document.fonts && document.fonts.ready) await document.fonts.ready;
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      });
      await expect.poll(async () => page.evaluate(({expected, allowedColors, oppositeColors}) =>
        document.documentElement.dataset.theme === expected
        && document.body !== null
        && allowedColors.includes(getComputedStyle(document.body).color)
        && Array.from(document.querySelectorAll('article h1, article code, article dd, article p, .theme-last-updated')).every(
          (node) => !oppositeColors.includes(getComputedStyle(node).color),
        ),
      {expected: theme, allowedColors: expectedBodyColors[theme], oppositeColors: oppositeBodyAndMutedColors[theme]})).toBe(true);

      const {violations} = await new AxeBuilder({page})
        .withTags(wcagTags)
        // Mermaid SVG output is third-party layout; its labels are audited by design review.
        .exclude('.docusaurus-mermaid-container')
        .analyze();

      expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
    });
  }
}

// Entity fact pages are custom React, not .markdown, so the docs prose
// underline does not cover their inline links (#1169).
for (const path of ['/entity', '/entity/chaos-engine']) {
  test(`${path} dark theme has no link-in-text-block violations`, async ({page}) => {
    // Nightly scan viewport. At the default 1280px width the stargazers link is not reported.
    await page.setViewportSize({width: 1440, height: 900});
    await page.emulateMedia({colorScheme: 'dark', reducedMotion: 'reduce'});
    await page.goto(`${path}?docusaurus-theme=dark`);
    for (let click = 0; click < 3 && (await page.locator('html').getAttribute('data-theme')) !== 'dark'; click += 1) {
      await page.getByRole('button', {name: /Switch between dark and light mode/}).click();
    }
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('main')).toBeVisible();

    const {violations, passes} = await new AxeBuilder({page})
      .include('main')
      .withRules(['link-in-text-block'])
      .analyze();

    expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
    expect(passes.some(({id}) => id === 'link-in-text-block')).toBe(true);
  });
}

const viewportWidths = [320, 390, 768, 1440, 2560, 3840];
const overflowPages = ['/', '/chaos/', '/shaft/', '/shaft/features/whats-new/evidence'];

test('pages never scroll horizontally from 320px to 3840px wide', async ({page}) => {
  const overflows = [];
  for (const width of viewportWidths) {
    await page.setViewportSize({width, height: 900});
    for (const path of overflowPages) {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (overflow > 0) overflows.push(`${path} @${width}px overflows by ${overflow}px`);
    }
  }
  expect(overflows).toEqual([]);
});

test('large monitors scale the type and content width instead of leaving a narrow column', async ({page}) => {
  const measure = async () => page.evaluate(() => ({
    rootFont: parseFloat(getComputedStyle(document.documentElement).fontSize),
    article: document.querySelector('article').getBoundingClientRect().width,
  }));
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto('/shaft/start/overview');
  const laptop = await measure();
  await page.setViewportSize({width: 2560, height: 1440});
  await page.goto('/shaft/start/overview');
  const desktop = await measure();
  await page.setViewportSize({width: 3840, height: 2160});
  await page.goto('/shaft/start/overview');
  const uhd = await measure();

  expect(laptop.rootFont).toBe(16);
  expect(desktop.rootFont).toBeGreaterThanOrEqual(18);
  expect(uhd.rootFont).toBeGreaterThan(desktop.rootFont);
  expect(desktop.article).toBeGreaterThan(laptop.article * 1.2);
  expect(uhd.article).toBeGreaterThan(desktop.article);
});

test('mobile navigation targets are at least 44px and search stays a visible box', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('/chaos/');
  const search = page.locator('.navbar__search-input');
  const searchBox = await search.boundingBox();
  expect(searchBox.width, 'unfocused search must read as a search box, not an icon').toBeGreaterThanOrEqual(120);
  expect(searchBox.height).toBeGreaterThanOrEqual(44);

  const toggle = await page.locator('.navbar__toggle').boundingBox();
  expect(toggle.height).toBeGreaterThanOrEqual(44);
  expect(toggle.width).toBeGreaterThanOrEqual(44);

  await page.locator('.navbar__toggle').click();
  const drawerLinks = page.locator('.navbar-sidebar .menu__link');
  await expect(drawerLinks.first()).toBeVisible();
  const heights = await drawerLinks.evaluateAll((links) => links.filter((link) => link.offsetParent).map((link) => link.getBoundingClientRect().height));
  expect(heights.length).toBeGreaterThan(5);
  expect(Math.min(...heights)).toBeGreaterThanOrEqual(44);
});

test('sidebar and navbar expose a clear active state and a visible keyboard focus ring', async ({page}) => {
  await page.goto('/shaft/walkthroughs/first-test-to-allure-report');
  const active = page.locator('.theme-doc-sidebar-menu .menu__link--active:not(.menu__link--sublist)');
  await expect(active).toHaveText('First test to Allure report');
  const activeStyle = await active.evaluate((element) => {
    const style = getComputedStyle(element);
    return {weight: Number(style.fontWeight), indicator: style.boxShadow};
  });
  expect(activeStyle.weight).toBeGreaterThanOrEqual(700);
  expect(activeStyle.indicator).not.toBe('none');

  const navActive = page.locator('.navbar__link--active').first();
  await expect(navActive).toHaveText('SHAFT Engine');
  expect(await navActive.evaluate((element) => getComputedStyle(element).boxShadow)).not.toBe('none');

  await page.locator('.theme-doc-sidebar-menu .menu__link').first().focus();
  await page.keyboard.press('Tab');
  const ring = await page.evaluate(() => {
    const style = getComputedStyle(document.activeElement);
    return {style: style.outlineStyle, width: parseFloat(style.outlineWidth)};
  });
  expect(ring.style).toBe('solid');
  expect(ring.width).toBeGreaterThanOrEqual(2);
});

test('code block copy buttons are discoverable without hovering', async ({page}) => {
  await page.goto('/shaft/walkthroughs/first-test-to-allure-report');
  const copy = page.locator('.theme-code-block button[aria-label="Copy code to clipboard"]').first();
  await expect(copy).toBeAttached();
  expect(Number(await copy.evaluate((element) => getComputedStyle(element).opacity))).toBeGreaterThanOrEqual(0.6);
});

test('homepage hero states both ChaosEngine and SHAFT Engine and links their docs', async ({page}) => {
  await page.goto('/');
  const main = page.getByTestId('landing-main');
  await expect(main.getByRole('link', {name: /Explore ChaosEngine Docs/})).toHaveAttribute('href', '/chaos/');
  await expect(main.getByRole('link', {name: /Explore SHAFT Docs/})).toHaveAttribute('href', '/shaft/');
});

for (const theme of ['light', 'dark']) {
  test(`open ChaosDock bottom sheet, settings panel, and expanded references pass WCAG 2.2 AA and 44px touch targets (${theme}, 390x844)`, async ({page}) => {
    await page.addInitScript(() => {
      window.sessionStorage.setItem(
        'shafthq.chaos.google_oauth_v1',
        JSON.stringify({
          accessToken: 'ya29.a11y_smoke_token',
          expiresAt: Date.now() + 3600_000,
          email: 'a11y@example.com',
          quotaMode: 'user-project',
        }),
      );
    });
    await page.route('**/api/gemini-proxy', async (route) => {
      const sse = [
        'event: sources',
        `data: ${JSON.stringify({
          model: 'gemini-4-hydrogen',
          sources: [{
            ref: 'S1',
            product: 'chaosengine',
            title: 'Quickstart',
            heading: 'Install',
            url: '/chaos/install/quickstart',
            mdUrl: '/md/chaos/install/quickstart.md',
            excerpt: 'Install ChaosEngine.',
          }],
        })}`,
        '',
        'event: delta',
        `data: ${JSON.stringify({text: 'Run the installer [S1].'})}`,
        '',
        'event: done',
        'data: {"model":"gemini-4-hydrogen","citedRefs":["S1"],"grounded":true}',
        '',
      ].join('\n');
      await route.fulfill({status: 200, contentType: 'text/event-stream; charset=utf-8', body: sse});
    });

    await page.setViewportSize({width: 390, height: 844});
    await page.emulateMedia({colorScheme: theme, reducedMotion: 'reduce'});
    await page.goto(`/?docusaurus-theme=${theme}`);
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    await page.getByRole('button', {name: /Ask Chaos/}).click();
    const dialog = page.getByRole('dialog', {name: /Chaos/});
    await expect(dialog).toBeVisible();
    await page.evaluate(async () => {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    await expect.poll(async () => page.evaluate(({expected, allowedColors}) => {
      const el = document.querySelector('[role="dialog"]');
      return document.documentElement.dataset.theme === expected && Boolean(el) && allowedColors.includes(getComputedStyle(el).color);
    }, {expected: theme, allowedColors: expectedBodyColors[theme]})).toBe(true);

    await dialog.getByPlaceholder('Ask Chaos anything...').fill('How do I install?');
    await dialog.getByRole('button', {name: 'Send'}).click();
    const refsSummary = dialog.locator('summary', {hasText: 'References (1)'});
    await expect(refsSummary).toBeVisible();
    await refsSummary.click();

    const refsLink = dialog.locator('a', {hasText: '[S1] ChaosEngine'}).first();
    const handoffBtn = dialog.getByRole('button', {name: 'Copy as Agent Prompt'});
    await expect(refsLink).toBeVisible();
    await expect(handoffBtn).toBeVisible();
    for (const loc of [refsSummary, refsLink, handoffBtn]) {
      const box = await loc.boundingBox();
      expect(box).not.toBeNull();
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.width).toBeGreaterThanOrEqual(44);
    }

    const dialogScan = await scan(page);
    expect(dialogScan.violations, JSON.stringify(dialogScan.violations, null, 2)).toEqual([]);

    await dialog.getByRole('button', {name: 'Chaos settings'}).click();
    const settingsPanel = dialog.locator('#chaos-settings-panel');
    await expect(settingsPanel).toBeVisible();
    const authSummary = settingsPanel.locator('summary').first();
    await expect(authSummary).toBeVisible();
    await authSummary.click();
    await expect(settingsPanel.locator('input[type="password"]')).toBeVisible();
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const settingsScan = await scan(page);
    expect(settingsScan.violations, JSON.stringify(settingsScan.violations, null, 2)).toEqual([]);
  });
}
