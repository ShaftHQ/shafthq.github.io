// assert-justified: Landing Page v2 (LP-01..LP-10) unifies Automatest identity, symmetric dual-product hero, ChaosTerminal companion card, 6-item dual-product FAQPage, telemetry/supporters, WAI-ARIA 1.2 tab linkage, and chaosdock:open prompt chips.
const {expect, test} = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

test('dual-product hero displays Automatest ecosystem, ChaosEngine & SHAFT Engine cards, ChaosTerminal companion, and unified JSON-LD', async ({page}) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', {level: 1, name: 'Autonomous SDLC Governance Meets Evidence-Backed Test Automation.'}),
  ).toBeVisible();

  const main = page.getByTestId('landing-main');
  await expect(main).toContainText('Automatest Open-Source Engineering Ecosystem');
  const chaosCard = main.locator('article[data-product="chaos"]');
  const shaftCard = main.locator('article[data-product="shaft"]');
  await expect(chaosCard).toBeVisible();
  await expect(shaftCard).toBeVisible();

  await expect(chaosCard.getByRole('link', {name: /Explore ChaosEngine Docs/})).toHaveAttribute('href', '/chaos/');
  await expect(chaosCard.getByRole('link', {name: /For AI Agents/})).toHaveAttribute('href', '/chaos/agents/');
  await expect(shaftCard.getByRole('link', {name: /Explore SHAFT Docs/})).toHaveAttribute('href', '/shaft/');
  await expect(shaftCard.getByRole('link', {name: /Java API & MCP/})).toHaveAttribute('href', '/shaft/reference/java-api/');
  await expect(main.locator('a[href="/project-generator"]').first()).toBeVisible();

  const companion = main.getByTestId('chaosterminal-companion');
  await expect(companion).toBeVisible();
  await expect(companion).toContainText('mTLS 1.3');

  const jsonLd = await page.locator('head script[type="application/ld+json"]').first().textContent();
  const parsed = JSON.parse(jsonLd);
  const rawGraph = JSON.stringify(parsed);
  expect(rawGraph).toContain('ChaosEngine');
  expect(rawGraph).toContain('SHAFT Engine');
  expect(rawGraph).toContain('ChaosTerminal');
  expect(rawGraph).toContain('VideoObject');
  expect(rawGraph).toContain('FAQPage');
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
      for (const product of ['chaos', 'shaft']) {
        const figBox = await page.getByTestId('landing-main').locator(`article[data-product="${product}"] figure`).boundingBox();
        expect(figBox, `${product} hero figure in ${theme}`).not.toBeNull();
        expect(figBox.height).toBeGreaterThan(120);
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
  const controlsId = await firstTab.getAttribute('aria-controls');
  expect(controlsId).toBeTruthy();
  await expect(page.locator(`#${controlsId}`)).toHaveAttribute('role', 'tabpanel');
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

test('quickstart, SDLC role, and testing surface tabs support WAI-ARIA 1.2 linkage and keyboard behavior (#1225, LP-10)', async ({page}) => {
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

test('walkthrough cards, telemetry/supporters, FAQ accordion, and starter ChaosDock prompt chips work cleanly', async ({page}) => {
  await page.goto('/');
  const main = page.getByTestId('landing-main');
  await expect(main.locator('a[href="/chaos/walkthroughs/first-5-minutes"]')).toBeVisible();
  await expect(main.locator('a[href="/shaft/walkthroughs/first-test-to-allure-report"]')).toBeVisible();
  await expect(main.getByRole('region', {name: 'Ecosystem usage metrics'}).or(main.locator('[aria-label="Ecosystem usage metrics"]'))).toContainText('4.89M+');
  await expect(main.locator('[aria-label="Official open-source supporters"] img')).toHaveCount(4);

  const faqs = main.locator('details');
  await expect(faqs).toHaveCount(6);
  const firstSummary = faqs.first().locator('summary');
  await firstSummary.click();
  await expect(faqs.first()).toHaveAttribute('open', '');

  const starterChip = main.getByRole('button', {name: /Prompt AI: Configure ChaosEngine/});
  await starterChip.click();
  const dialog = page.getByRole('dialog', {name: /Chaos/});
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('textarea')).toHaveValue(/install ChaosEngine in user scope/);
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

test('Home -> /chaos/vr/ navigation works cleanly in Light and Dark themes with Zero-CLS SVGs and 0 console errors (#1532)', async ({page}) => {
  test.setTimeout(60_000);
  const consoleErrors = [];
  const pageErrors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
  });

  const measureCls = () =>
    page.evaluate(
      () =>
        new Promise((resolve) => {
          let total = 0;
          const obs = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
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

  for (const theme of ['light', 'dark']) {
    const opposite = theme === 'light' ? 'dark' : 'light';
    await page.emulateMedia({colorScheme: theme, reducedMotion: 'reduce'});
    await page.setViewportSize({width: 1280, height: 900});
    await page.goto(`/?docusaurus-theme=${theme}`);
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

    const vrCard = page.getByTestId('chaosvr-companion');
    await expect(vrCard).toBeVisible();
    await vrCard.getByRole('link', {name: /Explore Chaos VR Docs/}).click();
    await expect(page).toHaveURL(/\/chaos\/vr\/?$/);
    await page.evaluate(() => document.fonts.ready);

    const expectedLockup = page.locator(
      `img.caliber-only-${theme}[src="/img/brand/chaosvr-lockup-${theme}.svg"]`,
    );
    const hiddenLockup = page.locator(
      `img.caliber-only-${opposite}[src="/img/brand/chaosvr-lockup-${opposite}.svg"]`,
    );
    await expect(expectedLockup).toBeVisible();
    await expect(hiddenLockup).toBeHidden();
    await expect(expectedLockup).toHaveAttribute('width', '858');
    await expect(expectedLockup).toHaveAttribute('height', '240');
    expect(
      await expectedLockup.evaluate((el) => el instanceof HTMLImageElement && el.complete && el.naturalWidth === 858 && el.naturalHeight === 240),
    ).toBe(true);
    expect(await measureCls()).toBeLessThanOrEqual(0.01);
    expect(
      (await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations,
    ).toEqual([]);

    for (const width of [375, 320]) {
      await page.setViewportSize({width, height: 812});
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    }
    await page.setViewportSize({width: 1280, height: 900});

    // Click through Diataxis guides directly from /chaos/vr/
    for (const [linkName, expectedUrl] of [
      [/Quick Start and Signing/, /\/chaos\/vr\/quickstart\/?$/],
      [/Architecture/, /\/chaos\/vr\/architecture\/?$/],
      [/COPPA Kid Safety and Dad Co-Pilot/, /\/chaos\/vr\/kid-safety-and-copilot\/?$/],
    ]) {
      await page.goto(`/chaos/vr/?docusaurus-theme=${theme}`);
      await page.locator('article').getByRole('link', {name: linkName}).first().click();
      await expect(page).toHaveURL(expectedUrl);
      await expect(page.locator('article h1')).toBeVisible();
      expect(await measureCls()).toBeLessThanOrEqual(0.01);
    }

    await page.goto(`/chaos/vr/architecture?docusaurus-theme=${theme}`);
    const archSvg = page.locator(
      `img.caliber-only-${theme}[src="/img/chaos/chaos-vr-architecture-${theme}.svg"]`,
    );
    const hiddenArchSvg = page.locator(
      `img.caliber-only-${opposite}[src="/img/chaos/chaos-vr-architecture-${opposite}.svg"]`,
    );
    await expect(archSvg).toBeVisible();
    await expect(hiddenArchSvg).toBeHidden();
    await expect(archSvg).toHaveAttribute('width', '840');
    await expect(archSvg).toHaveAttribute('height', '320');
    expect(
      await archSvg.evaluate((el) => el instanceof HTMLImageElement && el.complete && el.naturalWidth === 840 && el.naturalHeight === 320),
    ).toBe(true);
    for (const width of [375, 320]) {
      await page.setViewportSize({width, height: 812});
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    }
    await page.setViewportSize({width: 1280, height: 900});
    expect(
      (await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations,
    ).toEqual([]);
  }

  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
});
