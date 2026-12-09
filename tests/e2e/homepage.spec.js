// assert-justified: Homepage was redesigned in #1225/#1229 as the dual ChaosEngine + SHAFT Engine portal with ChaosDock replacing AutoBot and two-column product hero cards replacing the legacy single-product hero.
const {expect, test} = require('@playwright/test');

test('dual-product hero displays ChaosEngine and SHAFT Engine cards with docs links and JSON-LD (#1225)', async ({page}) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', {level: 1, name: 'Autonomous SDLC Governance Meets Evidence-Backed Test Automation.'}),
  ).toBeVisible();

  const main = page.getByTestId('landing-main');
  const chaosCard = main.locator('article[data-product="chaos"]');
  const shaftCard = main.locator('article[data-product="shaft"]');
  await expect(chaosCard).toBeVisible();
  await expect(shaftCard).toBeVisible();

  await expect(chaosCard.getByRole('link', {name: /Explore ChaosEngine Docs/})).toHaveAttribute('href', '/chaos/');
  await expect(chaosCard.getByRole('link', {name: /For AI Agents/})).toHaveAttribute('href', '/chaos/agents/');
  await expect(shaftCard.getByRole('link', {name: /Explore SHAFT Docs/})).toHaveAttribute('href', '/shaft/');
  await expect(shaftCard.getByRole('link', {name: /Java API & MCP/})).toHaveAttribute('href', '/shaft/reference/java-api/');

  const jsonLd = await page.locator('head script[type="application/ld+json"]').first().textContent();
  const parsed = JSON.parse(jsonLd);
  expect(JSON.stringify(parsed)).toContain('ChaosEngine');
  expect(JSON.stringify(parsed)).toContain('SHAFT Engine');
  expect(JSON.stringify(parsed)).toContain('FAQPage');
});

for (const [width, height] of [[1280, 800], [1440, 900], [390, 844]]) {
  for (const theme of ['light', 'dark']) {
    test(`hero product CTAs fit viewport cleanly at ${width}x${height} in ${theme}`, async ({page}) => {
      await page.setViewportSize({width, height});
      await page.emulateMedia({colorScheme: theme, reducedMotion: 'reduce'});
      await page.goto(`/?docusaurus-theme=${theme}`);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      const h1 = page.locator('h1');
      await expect(h1).toBeVisible();
      const h1Lines = await h1.evaluate((h) => Math.round(h.getBoundingClientRect().height / parseFloat(getComputedStyle(h).lineHeight)));
      expect(h1Lines).toBeLessThanOrEqual(width < 600 ? 4 : 3);
      for (const href of ['/chaos/', '/shaft/']) {
        const box = await page.getByTestId('landing-main').locator(`a[href="${href}"]`).first().boundingBox();
        expect(box, href).not.toBeNull();
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width + 1);
      }
    });
  }
}

test('site follows the OS colour scheme when no theme is stored (#1128)', async ({page}) => {
  await page.emulateMedia({colorScheme: 'dark'});
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('landing honors reduced motion without running animations inside main (#1128)', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.goto('/');
  const moving = await page.evaluate(() => [...document.querySelectorAll('main *')].filter((element) => {
    const style = getComputedStyle(element);
    return (style.animationName !== 'none' && parseFloat(style.animationDuration) > 0.01) || parseFloat(style.transitionDuration) > 0.01;
  }).length);
  expect(moving).toBe(0);
});

test('install walkthrough video downloads nothing before the visitor starts it (#1128)', async ({page}) => {
  const videoRequests = [];
  page.on('request', (request) => {
    if (request.url().includes('master-1080p.mp4')) videoRequests.push(request.url());
  });
  await page.goto('/');
  const video = page.getByTestId('landing-main').locator('video');
  await video.scrollIntoViewIfNeeded();
  await expect(video).toHaveAttribute('preload', 'none');
  await expect(video).toHaveAttribute('poster', /\/video\/chaosengine-install\/poster\.png$/);
  await expect(video.locator('track[kind="captions"]')).toHaveAttribute('src', /master-1080p\.en\.vtt$/);
  expect(videoRequests).toEqual([]);
});

test('page has a single footer landmark and the mobile drawer leads with ChaosEngine', async ({page}) => {
  await page.goto('/');
  await expect(page.locator('footer')).toHaveCount(1);
  await expect(page.locator('footer.footer, .theme-layout-footer').getByRole('link', {name: 'Slack'})).toHaveAttribute(
    'href',
    /^https:\/\/join\.slack\.com\/t\/shaft-engine\/.+$/,
  );
  await page.setViewportSize({width: 390, height: 844});
  await page.locator('.navbar__toggle').click();
  const first = page.locator('.navbar-sidebar .menu__list .menu__link').first();
  await expect(first).toHaveText('ChaosEngine');
  await expect(first).toHaveAttribute('href', '/chaos/');
});

for (const [width, height] of [[1280, 800], [1440, 900], [390, 844]]) {
  test(`Ask Chaos launcher never covers hero content at ${width}x${height} (#1229)`, async ({page}) => {
    await page.setViewportSize({width, height});
    await page.goto('/');
    await page.mouse.move(5, 5);
    const launcher = page.getByRole('button', {name: /Ask Chaos/});
    await expect(launcher).toBeVisible({timeout: 15_000});
    const bot = await launcher.boundingBox();
    const boxes = await page.getByTestId('landing-main').locator('section').first().locator('a, button, h1, p').evaluateAll((elements) =>
      elements.map((element) => element.getBoundingClientRect().toJSON()).filter((r) => r.width > 0 && r.top < innerHeight),
    );
    for (const r of boxes) {
      const intersects = r.left < bot.x + bot.width && r.right > bot.x && r.top < bot.y + bot.height && r.bottom > bot.y;
      expect.soft(intersects, `launcher ${JSON.stringify(bot)} overlaps ${JSON.stringify(r)}`).toBe(false);
    }
  });
}

async function assertTabs(page, tablistName, first, second, last = second) {
  const tablist = page.getByRole('tablist', {name: tablistName});
  const firstTab = tablist.getByRole('tab', {name: first});
  const secondTab = tablist.getByRole('tab', {name: second});
  const lastTab = tablist.getByRole('tab', {name: last});
  await expect(firstTab).toHaveAttribute('aria-selected', 'true');
  await firstTab.focus();
  await page.keyboard.press('ArrowRight');
  await expect(secondTab).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Home');
  await expect(firstTab).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('End');
  await expect(lastTab).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Enter');
  await expect(lastTab).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press(' ');
  await expect(lastTab).toHaveAttribute('aria-selected', 'true');
}

test('quickstart, SDLC role, and testing surface tabs support shared keyboard behavior (#1225)', async ({page}) => {
  await page.goto('/');
  await assertTabs(page, 'ChaosEngine Quickstart', 'macOS / Linux', 'Windows PowerShell', 'Verify Doctor');
  await assertTabs(page, 'SHAFT Engine Quickstart', '3-Line Java 25', 'Agentic Tools', 'Maven BOM');
  await assertTabs(page, 'ChaosEngine SDLC Roles', 'Developers & Architects', 'Testers & SDETs', 'Scrum Masters & Leads');
  await expect(page.getByRole('tabpanel', {name: 'Scrum Masters & Leads'})).toContainText('plan show portal-revamp');
  await assertTabs(page, 'SHAFT Test Surfaces', 'Web', 'Mobile & Flutter', 'Desktop');
  await expect(page.getByRole('tabpanel', {name: 'Desktop'})).toContainText('targetPlatform("Windows")');
  await page.getByRole('tab', {name: 'CLI & SSH'}).click();
  await expect(page.getByRole('tabpanel', {name: 'CLI & SSH'})).toContainText('performTerminalCommand');
});

test('walkthrough cards and FAQ accordion render and toggle cleanly', async ({page}) => {
  await page.goto('/');
  const main = page.getByTestId('landing-main');
  await expect(main.locator('a[href="/chaos/walkthroughs/first-5-minutes"]')).toBeVisible();
  await expect(main.locator('a[href="/shaft/walkthroughs/first-test-to-allure-report"]')).toBeVisible();

  const faqs = main.locator('details');
  await expect(faqs).toHaveCount(4);
  const firstSummary = faqs.first().locator('summary');
  await firstSummary.click();
  await expect(faqs.first()).toHaveAttribute('open', '');
});

test('landing remains visible, motion-free, and contained at narrow widths', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  for (const viewport of [{width: 320, height: 700}, {width: 390, height: 844}, {width: 800, height: 900}]) {
    await page.setViewportSize(viewport);
    await page.goto('/');
    await expect(page.getByTestId('landing-main')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  }
});
