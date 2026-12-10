// assert-justified: Updated routes from legacy /docs/* to canonical /shaft/* and updated landing hero assertion to dual-product [data-product] primary guide CTAs (#1225/#1237).
const {expect, test} = require('@playwright/test');

const pins = [
  {
    path: '/shaft/start/upgrade/reference',
    ids: ['methods-that-require-shaft-visual', 'functionality-that-remains-in-shaft-engine'],
    width: 390,
  },
  {
    path: '/shaft/start/upgrade/run',
    ids: ['missing-provider-troubleshooting'],
    width: 390,
  },
  {
    path: '/shaft/reference/reporting',
    ids: ['all-reporting-properties'],
    width: 390,
  },
  {
    path: '/shaft/reference/reporting',
    ids: ['all-reporting-properties'],
    width: 1440,
  },
];

async function pageOverflow(page) {
  return page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
}

for (const pin of pins) {
  test(`${pin.path} at ${pin.width}px: restructured lists do not overflow the page`, async ({page}) => {
    await page.setViewportSize({width: pin.width, height: 800});
    await page.goto(pin.path);
    await expect(page.locator('article .fact-list').first()).toBeVisible();
    for (const id of pin.ids) {
      const heading = page.locator(`#${id}`);
      await expect(heading, id).toHaveCount(1);
      const lists = heading.locator('xpath=following-sibling::dl[contains(@class,"fact-list")]');
      await expect(lists.first()).toBeVisible();
      const listOverflow = await lists.first().evaluate((el) => el.scrollWidth - el.clientWidth);
      expect(listOverflow, `${id} list overflows`).toBeLessThanOrEqual(1);
    }
    expect(await pageOverflow(page), 'page horizontal overflow').toBeLessThanOrEqual(1);
  });
}

test('landing page exposes primary docs actions for both products and zero page overflow', async ({page}, testInfo) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({width, height: 900});
    await page.goto('/');
    const main = page.getByTestId('landing-main');
    await expect(main.locator('article[data-product="chaos"] a[href="/chaos/"]')).toHaveCount(1);
    await expect(main.locator('article[data-product="shaft"] a[href="/shaft/"]')).toHaveCount(1);
    expect(await pageOverflow(page), `landing overflow at ${width}`).toBeLessThanOrEqual(1);
    await page.screenshot({path: testInfo.outputPath(`landing-${width}.png`), fullPage: false});
  }
});
