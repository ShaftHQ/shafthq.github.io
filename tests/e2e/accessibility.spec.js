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

const scan = (page, excludeSelectors = []) => {
  let builder = new AxeBuilder({page}).withTags(wcagTags);
  for (const selector of excludeSelectors) builder = builder.exclude(selector);
  return builder.analyze();
};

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
    return color === 'rgb(227, 227, 227)' || color === 'rgb(255, 255, 255)' || color === 'rgb(242, 247, 255)';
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
const docsPages = ['/chaos/', '/chaos/vr/', '/shaft/', '/shaft/walkthroughs/first-test-to-allure-report'];

// assert-justified: sync settled light/dark RGB constants with Caliber v2.0 tokens.css (#1404).
const expectedBodyColors = {
  light: ['rgb(28, 30, 33)', 'rgb(15, 23, 42)'],
  dark: ['rgb(227, 227, 227)', 'rgb(255, 255, 255)'],
};

const oppositeBodyAndMutedColors = {
  light: ['rgb(227, 227, 227)', 'rgb(255, 255, 255)', 'rgb(242, 247, 255)', 'rgb(245, 253, 255)', 'rgb(185, 220, 229)', 'rgb(203, 213, 225)'],
  dark: ['rgb(28, 30, 33)', 'rgb(15, 23, 42)', 'rgb(16, 42, 49)', 'rgb(44, 76, 85)', 'rgb(58, 69, 86)', 'rgb(82, 99, 120)', 'rgb(51, 65, 85)'],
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

// Expanded 390x844 mobile touch-target, horizontal-overflow, and WCAG 2.2 AA matrix.
const MOBILE_TOUCH_AUDIT_ROUTES = [
  '/',
  '/chaos/',
  '/chaos/vr/',
  '/chaos/install/quickstart',
  '/shaft/',
  '/shaft/reference/properties/',
  '/project-generator',
  '/entity',
  '/entity/chaos-engine',
  '/maturity-assessment',
  '/try',
  '/benchmarks',
];

const DESKTOP_CORE_AUDIT_ROUTES = ['/', '/shaft/', '/chaos/', '/chaos/vr/'];

test.describe('desktop 1440x900 WCAG 2.2 AA matrix across /, /shaft/, /chaos/, /chaos/vr/ (#1534)', () => {
  for (const theme of ['light', 'dark']) {
    for (const route of DESKTOP_CORE_AUDIT_ROUTES) {
      test(`${route} (${theme}, 1440x900) has zero overflow and no WCAG 2.2 AA violations`, async ({page}) => {
        await page.setViewportSize({width: 1440, height: 900});
        await page.emulateMedia({colorScheme: theme, reducedMotion: 'reduce'});
        await page.goto(`${route}?docusaurus-theme=${theme}`);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        await expect(page.locator('main, article').first()).toBeVisible();
        await page.evaluate(async () => {
          if (document.fonts && document.fonts.ready) await document.fonts.ready;
          await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, `${route} (${theme}, 1440x900) horizontal overflow`).toBeLessThanOrEqual(1);
        const {violations} = await scan(page, ['.docusaurus-mermaid-container']);
        expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
      });
    }
  }
});

test.describe('mobile 390x844 touch-target, overflow, and WCAG 2.2 AA matrix', () => {
  for (const theme of ['light', 'dark']) {
    for (const route of MOBILE_TOUCH_AUDIT_ROUTES) {
      test(`${route} (${theme}, 390x844) has zero overflow, >=44px controls, and no WCAG 2.2 AA violations`, async ({page}) => {
        await page.setViewportSize({width: 390, height: 844});
        await page.emulateMedia({colorScheme: theme, reducedMotion: 'reduce'});
        await page.goto(`${route}?docusaurus-theme=${theme}`);
        const themeToggle = page.getByRole('button', {name: /Switch between dark and light mode/});
        for (let click = 0; click < 3 && (await page.locator('html').getAttribute('data-theme')) !== theme; click += 1) {
          if (!(await themeToggle.isVisible())) break;
          await themeToggle.click();
        }
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        await expect(page.locator('main, article').first()).toBeVisible();
        await page.evaluate(async () => {
          if (document.fonts && document.fonts.ready) await document.fonts.ready;
          await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        });
        await expect.poll(async () => page.evaluate(({expected, allowedColors}) =>
          document.documentElement.dataset.theme === expected
          && document.body !== null
          && allowedColors.includes(getComputedStyle(document.body).color),
        {expected: theme, allowedColors: expectedBodyColors[theme]})).toBe(true);

        const viewportMetrics = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        }));
        expect(
          viewportMetrics.scrollWidth,
          `${route} (${theme}) overflows horizontally at 390x844: ${viewportMetrics.scrollWidth} > ${viewportMetrics.innerWidth} + 1`,
        ).toBeLessThanOrEqual(viewportMetrics.innerWidth + 1);

        // Exceptions: WCAG 2.5.8 inline-prose links inside p/li/td/dd/figcaption,
        // code-block tokens/copy icons (pre/code/.theme-code-block), and heading .hash-link anchors.
        // Non-icon text controls enforce height >= 44px; icon-only controls enforce both width and height >= 44px.
        // Existing ChaosDock >= 44x44 assertions above remain unchanged.
        const undersizedControls = await page.evaluate(() => {
          const isVisuallyHidden = (style, rect) => {
            if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) return true;
            if (rect.width === 0 || rect.height === 0) return true;
            if (rect.width <= 1 && rect.height <= 1 && style.overflow === 'hidden') return true;
            if (style.clip === 'rect(0px, 0px, 0px, 0px)' || style.clipPath === 'inset(50%)') return true;
            if (rect.bottom <= 0 || rect.right <= 0 || rect.left >= window.innerWidth) return true;
            return false;
          };
          const failures = [];
          for (const el of document.querySelectorAll('button, a[href], input, select, summary')) {
            if (el.disabled || el.getAttribute('aria-disabled') === 'true') continue;
            if (el.tagName === 'INPUT' && el.type === 'hidden') continue;
            if (el.closest('[hidden], [aria-hidden="true"], .docusaurus-mermaid-container')) continue;
            if (el.closest('pre, code, .theme-code-block')) continue;
            if (el.tagName === 'A' && (el.classList.contains('hash-link') || el.closest('p, li, td, dd, figcaption'))) continue;
            if (el.classList.contains('sr-only') || el.classList.contains('visually-hidden')) continue;
            const associatedLabel =
              el.tagName === 'INPUT' && (el.type === 'checkbox' || el.type === 'radio')
                ? (el.labels && el.labels[0]) || el.closest('label')
                : null;
            const hitTarget = associatedLabel || el;
            const style = getComputedStyle(hitTarget);
            const rect = hitTarget.getBoundingClientRect();
            if (hitTarget.getClientRects().length === 0 || isVisuallyHidden(style, rect)) continue;
            const visibleText = (el.textContent || '').replace(/\s+/g, ' ').trim();
            const isIconOnly = el.tagName !== 'INPUT' && el.tagName !== 'SELECT' && visibleText === '' && Boolean(el.querySelector('svg'));
            if (rect.height < 44 || (isIconOnly && rect.width < 44)) {
              const label = (
                el.getAttribute('aria-label') ||
                visibleText ||
                el.getAttribute('name') ||
                el.getAttribute('placeholder') ||
                ''
              ).slice(0, 60);
              failures.push({
                tag: el.tagName.toLowerCase(),
                className: typeof el.className === 'string' ? el.className.slice(0, 60) : '',
                label,
                isIconOnly,
                width: Math.round(rect.width * 10) / 10,
                height: Math.round(rect.height * 10) / 10,
              });
            }
          }
          return failures;
        });
        expect(undersizedControls, JSON.stringify(undersizedControls, null, 2)).toEqual([]);

        // Mermaid SVG output is third-party layout; its labels are audited by design review.
        const {violations} = await scan(page, ['.docusaurus-mermaid-container']);
        expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
      });
    }
  }
});

module.exports = {MOBILE_TOUCH_AUDIT_ROUTES};
