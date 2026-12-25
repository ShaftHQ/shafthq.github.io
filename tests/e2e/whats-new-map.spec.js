// assert-justified: Updated routes from legacy /docs/* to canonical /shaft/* and added settled-theme .theme-last-updated barrier (#1237, #1238).
const {expect, test} = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const {features} = require('../../src/data/whats-new-catalog.json');

const settledColors = {
  light: ['rgb(28, 30, 33)', 'rgb(15, 23, 42)', 'rgb(16, 42, 49)', 'rgb(44, 76, 85)', 'rgb(58, 69, 86)', 'rgb(82, 99, 120)', 'rgb(51, 65, 85)'],
  dark: ['rgb(227, 227, 227)', 'rgb(255, 255, 255)', 'rgb(242, 247, 255)', 'rgb(245, 253, 255)', 'rgb(185, 220, 229)', 'rgb(203, 213, 225)', 'rgb(223, 245, 244)'],
};

async function waitForSettledTheme(page, theme) {
  const opposite = theme === 'dark' ? settledColors.light : settledColors.dark;
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
  await page.evaluate(async () => {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  await expect.poll(() =>
    page.evaluate(({expected, opp}) =>
      document.documentElement.dataset.theme === expected
      && document.body !== null
      && !opp.includes(getComputedStyle(document.body).color)
      && Array.from(
        document.querySelectorAll('article h1, article p, article code, article dd, .theme-last-updated'),
      ).every((node) => !opp.includes(getComputedStyle(node).color)),
    {expected: theme, opp: opposite}),
  ).toBe(true);
}

test('capability atlas searches, filters, resets, and opens direct feature links', async ({page}) => {
  await page.goto('/shaft/features/whats-new');
  const atlas = page.getByRole('region', {name: 'Find the feature for your goal'});
  const expectedFeatureCount = `${features.length} features`;
  await expect(atlas.getByText(expectedFeatureCount)).toBeVisible();

  await atlas.getByLabel('Search capabilities').fill('GraphQL');
  await expect(atlas.getByRole('link', {name: /GraphQL API actions/})).toBeVisible();
  await expect(atlas.getByText('1 feature')).toBeVisible();
  await atlas.getByRole('link', {name: /GraphQL API actions/}).click();
  await expect(page).toHaveURL(/\/shaft\/features\/whats-new\/testing#graphql$/);
  await expect(page.locator('#graphql')).toBeVisible();

  await page.goto('/shaft/features/whats-new');
  await atlas.getByRole('button', {name: 'Test mobile'}).click();
  await expect(atlas.getByRole('button', {name: 'Test mobile'})).toHaveAttribute('aria-pressed', 'true');
  await expect(atlas.getByRole('link', {name: /Flutter mobile API/})).toBeVisible();
  await atlas.getByLabel('Search capabilities').fill('not-a-feature');
  await expect(atlas.getByText('No matching capabilities')).toBeVisible();
  await atlas.getByRole('button', {name: 'Reset filters'}).click();
  await expect(atlas.getByText(expectedFeatureCount)).toBeVisible();
});

test('atlas and trace rail remain usable on mobile, dark mode, and reduced motion', async ({page}) => {
  await page.emulateMedia({colorScheme: 'dark', reducedMotion: 'reduce'});
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('/shaft/features/whats-new?docusaurus-theme=dark');
  await waitForSettledTheme(page, 'dark');
  const search = page.getByLabel('Search capabilities');
  await expect(search).toBeVisible();
  await search.focus();
  await expect(search).toBeFocused();
  await page.goto('/shaft/features/whats-new/capture?docusaurus-theme=dark#recorder-workbench');
  await waitForSettledTheme(page, 'dark');
  await expect(page.locator('#recorder-workbench')).toBeVisible();
  await expect(page.getByRole('navigation', {name: "What's new groups"})).toBeVisible();
  const {violations} = await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
});

test('whats-new cover has one atlas and no duplicated group-card grid or BOM snippet', async ({page}) => {
  await page.goto('/shaft/features/whats-new');
  await expect(page.locator('#capability-atlas-title')).toHaveCount(1);
  await expect(page.locator('.doc-card-grid')).toHaveCount(0);
  await expect(page.getByText('shaft-bom', {exact: true})).toHaveCount(0);
});

test('atlas and trace rail have no detectable WCAG A or AA violations', async ({page}) => {
  for (const theme of ['light', 'dark']) {
    await page.emulateMedia({colorScheme: theme, reducedMotion: 'reduce'});
    for (const route of ['/shaft/features/whats-new', '/shaft/features/whats-new/capture', '/shaft/features/whats-new/agentic']) {
      await page.goto(`${route}?docusaurus-theme=${theme}`);
      await waitForSettledTheme(page, theme);
      const {violations} = await new AxeBuilder({page}).withTags([
        'wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa',
      ]).analyze();
      expect(violations, `${theme} ${route}\n${JSON.stringify(violations, null, 2)}`).toEqual([]);
    }
  }
});
