const {expect, test} = require('@playwright/test');

// Regression guard for #837 and #851. Several elements render text over a
// composited/blended background (a multi-layer CSS gradient, a translucent
// rgba() fill stacked on one, or an element's own opaque fill sitting on a
// gradient ancestor) that tests/design-contrast.test.js structurally cannot
// audit -- that test only checks solid (fg token, bg token) pairs parsed
// straight out of src/css/custom.css, with no way to represent "the actual
// blended pixel color behind this element" once gradients/opacity/an element's
// own fill are involved. Guards here cover the elements #851's full-page audit
// found most at risk of a silent regression:
//
//   - `.heroBrand` (src/pages/index.module.css .heroBrand) -- the "SHAFT"
//     wordmark on `.hero`'s composited gradient/glow background. (#837)
//   - `.statusChip` (src/pages/index.module.css .statusChip) -- the "Pass" /
//     "evidence attached" pill, whose own rgba(primary, 0.1) fill sits on
//     `.codePanel`/`.handledPanel`'s deep-alt background. (#837)
//   - `.audienceLane h3` (src/pages/index.module.css .audienceLane) -- lane
//     titles on a translucent rgba(deep-alt, 0.5) fill over `.audienceSection`'s
//     deep-to-deep-alt gradient. Demoted from h2 to h3 in #898 finding 23, once
//     AudienceSection gained its own section-level h2.
//   - `.eyebrow` (src/pages/index.module.css .eyebrow) -- section kicker labels
//     ("Testing surfaces", "Architecture proof", etc.) on the normal flipping
//     Infima page background layered with a subtle primary-tinted gradient.
//     Found genuinely failing in light theme (~1.3-1.5:1) during #851's audit --
//     `--site-color-muted` is designed for the fixed-dark deep/deep-alt family,
//     not this flipping background. Repointed to `--ifm-color-emphasis-800`.
//     Guard a flipping-page instance (not `.audienceSection .eyebrow`, which
//     correctly keeps muted on the fixed-dark family -- #898 finding 23 / #996).
//   - `.heroMeta` span (src/pages/index.module.css .heroMeta) -- the
//     "io.github.shafthq : shaft-engine" coordinates line (trimmed to just the
//     coordinate in #898 finding 29, since Java 25/MIT/Allure native already
//     live in .footerBadges with more detail), a
//     translucent rgba(muted, 0.82) fill on `.hero`'s composited background.
//   - `.finalKicker` (src/pages/index.module.css .finalKicker) -- the
//     "run complete · evidence attached · exit 0" line on `.finalCta`'s
//     composited gradient/glow background (the same "always-dark" family as
//     `.hero`, with its own radial-gradient glow layer).
//   - hero `button--primary` CTA ("Start a new project") -- an element with
//     its OWN opaque solid fill (Infima's button background, unrelated to the
//     `--site-color-*` palette) sitting on `.hero`'s composited background;
//     included because that "own opaque fill on a gradient ancestor" shape
//     caused a real sampling bug during #851's audit (sampling just outside
//     the button's box reads the hero backdrop, not the button's actual fill)
//     and is worth guarding against the same mistake recurring.
//
// This closes that gap by rendering the real homepage and pixel-sampling the
// actual composited output via Playwright screenshot + canvas getImageData --
// the same technique used to originally discover the `.heroBrand` failure
// (issue #837) and to run the full-page audit (#851).

function relativeLuminance({r, g, b}) {
  const channel = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const [rl, gl, bl] = [r, g, b].map(channel);
  return 0.2126 * rl + 0.7152 * gl + 0.0722 * bl;
}

function contrastRatio(a, b) {
  const lA = relativeLuminance(a);
  const lB = relativeLuminance(b);
  const [lighter, darker] = lA >= lB ? [lA, lB] : [lB, lA];
  return (lighter + 0.05) / (darker + 0.05);
}

// WCAG 2.x SC 1.4.3: 3:1 for text >=24px, or >=18.66px (14pt) at bold (>=700) weight;
// 4.5:1 otherwise. Computed dynamically from the real measured font metrics (not
// hardcoded) so a future font-size/weight change that crosses the large-text
// exemption boundary is also caught, in either direction.
function requiredRatio(fontSizePx, fontWeight) {
  const isBold = fontWeight >= 700;
  const isLarge = fontSizePx >= 24 || (isBold && fontSizePx >= 18.66);
  return isLarge ? 3 : 4.5;
}

// Measures the real rendered contrast of `selector`'s text against the actual
// composited pixels behind it. `samplePoints(rect)` returns CSS-px viewport
// coordinates -- picked per element to land on background and clear of glyph
// ink/rounded corners (see each call site). Each point is averaged over a
// small block (not a single pixel) to damp getImageData's 8-bit quantization
// noise, which otherwise swings near-threshold ratios by several hundredths.
async function measureContrast(page, selector, samplePoints) {
  const locator = page.locator(selector).first();
  await locator.scrollIntoViewIfNeeded();

  // Sections below the hero use a scroll-triggered reveal (`[data-reveal]` /
  // `.reveal`): once `html[data-reveal-ready]` flips, unseen roots transition
  // opacity 1 -> 0, then IntersectionObserver adds `.revealVisible` and they
  // transition 0 -> 1. Polling opacity alone can false-pass during the initial
  // hide (still near 1); a later `animations: 'disabled'` screenshot then
  // fast-forwards that hide to 0 and samples white through the transparent
  // section (#996). Require the visible class, then opacity 1.
  await expect.poll(() =>
    locator.evaluate((el) => {
      const revealRoot = el.closest('[data-reveal]');
      if (!revealRoot) return true;
      const visible = [...revealRoot.classList].some((c) => c.includes('revealVisible'));
      return visible && getComputedStyle(revealRoot).opacity === '1';
    }),
  ).toBe(true);

  const info = await locator.evaluate((el) => {
    const rect = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    const colorMatch = style.color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    return {
      rect: {x: rect.x, y: rect.y, width: rect.width, height: rect.height},
      fg: {r: +colorMatch[1], g: +colorMatch[2], b: +colorMatch[3]},
      fontSizePx: parseFloat(style.fontSize),
      fontWeight: parseFloat(style.fontWeight),
    };
  });

  const screenshot = (await page.screenshot({
    animations: 'disabled',
    scale: 'css',
  })).toString('base64');
  const points = samplePoints(info.rect);

  const bgSamples = await page.evaluate(async ({screenshot, points}) => {
    const img = new Image();
    img.src = `data:image/png;base64,${screenshot}`;
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
    });
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);

    const blockSize = 6;
    return points.map(({x, y}) => {
      const d = ctx.getImageData(
        Math.round(x - blockSize / 2),
        Math.round(y - blockSize / 2),
        blockSize,
        blockSize,
      ).data;
      let r = 0, g = 0, b = 0;
      const n = d.length / 4;
      for (let i = 0; i < d.length; i += 4) {
        r += d[i]; g += d[i + 1]; b += d[i + 2];
      }
      return {r: r / n, g: g / n, b: b / n};
    });
  }, {screenshot, points});

  const bg = {
    r: bgSamples.reduce((s, p) => s + p.r, 0) / bgSamples.length,
    g: bgSamples.reduce((s, p) => s + p.g, 0) / bgSamples.length,
    b: bgSamples.reduce((s, p) => s + p.b, 0) / bgSamples.length,
  };

  return {
    ratio: contrastRatio(info.fg, bg),
    required: requiredRatio(info.fontSizePx, info.fontWeight),
    fg: info.fg,
    bg,
  };
}

async function assertClearsContrast(page, label, selector, samplePoints) {
  const light = await measureContrast(page, selector, samplePoints);
  expect(
    light.ratio,
    `[light] ${label}: fg rgb(${light.fg.r},${light.fg.g},${light.fg.b}) on measured bg ` +
      `rgb(${light.bg.r.toFixed(1)},${light.bg.g.toFixed(1)},${light.bg.b.toFixed(1)}) = ` +
      `${light.ratio.toFixed(2)}:1, needs >= ${light.required}:1`,
  ).toBeGreaterThanOrEqual(light.required);

  for (let click = 0; click < 3 && (await page.locator('html').getAttribute('data-theme')) !== 'dark'; click += 1) await page.getByRole('button', {name: /Switch between dark and light mode/}).click(); // #1128: the toggle cycles system, light, dark.
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.waitForTimeout(200);

  const dark = await measureContrast(page, selector, samplePoints);
  expect(
    dark.ratio,
    `[dark] ${label}: fg rgb(${dark.fg.r},${dark.fg.g},${dark.fg.b}) on measured bg ` +
      `rgb(${dark.bg.r.toFixed(1)},${dark.bg.g.toFixed(1)},${dark.bg.b.toFixed(1)}) = ` +
      `${dark.ratio.toFixed(2)}:1, needs >= ${dark.required}:1`,
  ).toBeGreaterThanOrEqual(dark.required);
}

// Default sampler for plain text with no background of its own: a thin sliver
// just above and below the element's box, at horizontal center. Safe whenever
// the element isn't its own filled/padded box (the common case: text painted
// directly on an ancestor section's background).
function adjacentSampler(rect) {
  const cx = rect.x + rect.width / 2;
  return [{x: cx, y: rect.y - 4}, {x: cx, y: rect.y + rect.height + 4}];
}

// Sampler for elements with their OWN filled box (button chrome, pill plates):
// sampling just outside the box would read the ancestor's (different)
// background instead of the element's real fill. Samples the left/right
// padding gutters at vertical mid-height, inset far enough to clear icons/text.
function interiorSampler(inset) {
  return (rect) => {
    const midY = rect.y + rect.height / 2;
    return [{x: rect.x + inset, y: midY}, {x: rect.x + rect.width - inset, y: midY}];
  };
}

// Composites `fg` (with alpha) over `bg` using the standard "over" formula.
function compositeOver(fg, bg) {
  return {
    r: fg.r * fg.a + bg.r * (1 - fg.a),
    g: fg.g * fg.a + bg.g * (1 - fg.a),
    b: fg.b * fg.a + bg.b * (1 - fg.a),
  };
}

// Regression guard for #898 finding 14. Measures the hero/final secondary
// button's border -- a UI component boundary under WCAG 1.4.11 (>=3:1
// against the adjacent surrounding color) -- without needing sub-pixel
// screenshot sampling of the 1px stroke itself (the existing 6x6-block
// averaging used elsewhere in this file would blur a 1px line into the
// fill/background either side of it). Instead: read the border's own rgba
// color (a flat, non-gradient value) via getComputedStyle, sample the real
// composited backdrop just outside the button's box, then composite the
// border color over that background analytically and measure contrast
// against the same background -- i.e. the boundary color vs. its adjacent
// color, which is exactly what 1.4.11 asks for.
async function measureBorderContrast(page, selector) {
  const locator = page.locator(selector).first();
  await locator.scrollIntoViewIfNeeded();

  const info = await locator.evaluate((el) => {
    const rect = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    const borderMatch = style.borderTopColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    return {
      rect: {x: rect.x, y: rect.y, width: rect.width, height: rect.height},
      border: {
        r: +borderMatch[1],
        g: +borderMatch[2],
        b: +borderMatch[3],
        a: borderMatch[4] !== undefined ? +borderMatch[4] : 1,
      },
    };
  });

  // Sample the hero backdrop just above the button: clear of the button's
  // own fill/border/box-shadow and of any neighbouring button.
  const bgPoint = {x: info.rect.x + info.rect.width / 2, y: info.rect.y - 10};

  const screenshot = (await page.screenshot({
    animations: 'disabled',
    scale: 'css',
  })).toString('base64');
  const bg = await page.evaluate(async ({screenshot, point}) => {
    const img = new Image();
    img.src = `data:image/png;base64,${screenshot}`;
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
    });
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const blockSize = 6;
    const d = ctx.getImageData(
      Math.round(point.x - blockSize / 2),
      Math.round(point.y - blockSize / 2),
      blockSize,
      blockSize,
    ).data;
    let r = 0, g = 0, b = 0;
    const n = d.length / 4;
    for (let i = 0; i < d.length; i += 4) {
      r += d[i]; g += d[i + 1]; b += d[i + 2];
    }
    return {r: r / n, g: g / n, b: b / n};
  }, {screenshot, point: bgPoint});

  const compositedBorder = compositeOver(info.border, bg);
  return {ratio: contrastRatio(compositedBorder, bg), border: info.border, bg};
}

// assert-justified: Updated landing contrast selectors for dual-product ChaosEngine + SHAFT Engine portal (#1225/#1237).
test.beforeEach(async ({page}) => {
  await page.setViewportSize({width: 1280, height: 900});
  await page.goto('/');
});

test('hero headline clears WCAG AA contrast against its real composited background', async ({page}) => {
  // assert-justified: assertClearsContrast asserts WCAG AA contrast ratio via expect().
  await assertClearsContrast(page, 'hero headline', '[data-testid="landing-main"] h1', adjacentSampler);
});

test('ChaosEngine and SHAFT Engine hero card summaries clear WCAG AA contrast', async ({page}) => {
  // assert-justified: assertClearsContrast asserts WCAG AA contrast ratio via expect().
  await assertClearsContrast(page, 'ChaosEngine card summary', 'article[data-product="chaos"] p', adjacentSampler);
  await assertClearsContrast(page, 'SHAFT Engine card summary', 'article[data-product="shaft"] p', adjacentSampler);
});

test('selected tabs clear WCAG AA contrast in light and dark themes', async ({page}) => {
  // assert-justified: assertClearsContrast asserts light and dark WCAG AA contrast ratios via expect().
  await assertClearsContrast(
    page,
    'ChaosEngine selected tab',
    'article[data-product="chaos"] [role="tab"][aria-selected="true"]',
    interiorSampler(10),
  );
  await page.goto('/');
  await assertClearsContrast(
    page,
    'SHAFT selected tab',
    'article[data-product="shaft"] [role="tab"][aria-selected="true"]',
    interiorSampler(10),
  );
});

test('ChaosEngine and SHAFT primary CTAs clear WCAG AA contrast against their own button fill', async ({page}) => {
  // assert-justified: assertClearsContrast asserts WCAG AA contrast ratio via expect().
  await assertClearsContrast(
    page,
    'ChaosEngine primary CTA',
    'article[data-product="chaos"] a[href="/chaos/"]',
    interiorSampler(10),
  );
  await assertClearsContrast(
    page,
    'SHAFT primary CTA',
    'article[data-product="shaft"] a[href="/shaft/"]',
    interiorSampler(10),
  );
});

test('secondary CTA borders clear WCAG 1.4.11 non-text contrast', async ({page}) => {
  for (const selector of [
    'article[data-product="chaos"] a[href="/chaos/agents/"]',
    'article[data-product="shaft"] a[href="/shaft/reference/java-api/"]',
  ]) {
    const {ratio, border, bg} = await measureBorderContrast(page, selector);
    expect(
      ratio,
      `${selector} border rgba(${border.r},${border.g},${border.b},${border.a}) composited over measured bg ` +
        `rgb(${bg.r.toFixed(1)},${bg.g.toFixed(1)},${bg.b.toFixed(1)}) = ${ratio.toFixed(2)}:1, needs >= 3:1`,
    ).toBeGreaterThanOrEqual(3);
  }
});

// #1534: Desktop (1440x900) and Mobile (390x844) Light/Dark composited text & SC 1.4.11
// focus-ring contrast across /, /shaft/, /chaos/, and /chaos/vr/.
const CALIBER_ROUTES = [
  {route: '/', heading: '[data-testid="landing-main"] h1', body: 'article[data-product="chaos"] p'},
  {route: '/shaft/', heading: 'article h1', body: 'article p'},
  {route: '/chaos/', heading: 'article h1', body: 'article p'},
  {route: '/chaos/vr/', heading: 'article h1', body: 'article p'},
];

const MATRIX_VIEWPORTS = [
  {name: 'desktop', width: 1440, height: 900},
  {name: 'mobile', width: 390, height: 844},
];

async function sampleBackgroundAt(page, point) {
  const screenshot = (await page.screenshot({animations: 'disabled', scale: 'css'})).toString('base64');
  return page.evaluate(
    async ({screenshot, point}) => {
      const img = new Image();
      img.src = `data:image/png;base64,${screenshot}`;
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const blockSize = 6;
      const clampedX = Math.max(blockSize, Math.min(img.naturalWidth - blockSize, Math.round(point.x)));
      const clampedY = Math.max(blockSize, Math.min(img.naturalHeight - blockSize, Math.round(point.y)));
      const d = ctx.getImageData(clampedX - blockSize / 2, clampedY - blockSize / 2, blockSize, blockSize).data;
      let r = 0, g = 0, b = 0;
      const n = d.length / 4;
      for (let i = 0; i < d.length; i += 4) {
        r += d[i]; g += d[i + 1]; b += d[i + 2];
      }
      return {r: r / n, g: g / n, b: b / n};
    },
    {screenshot, point},
  );
}

for (const theme of ['light', 'dark']) {
  for (const vp of MATRIX_VIEWPORTS) {
    test(`#1534 composited text (>=4.5:1) and SC 1.4.11 border/focus-ring (>=3.0:1) contrast across /, /shaft/, /chaos/, /chaos/vr/ (${theme}, ${vp.width}x${vp.height})`, async ({page}) => {
      test.setTimeout(90_000);
      const expectedRing = theme === 'dark' ? {r: 100, g: 116, b: 139, a: 1} : {r: 82, g: 99, b: 120, a: 1};
      await page.emulateMedia({colorScheme: theme, reducedMotion: 'reduce'});
      await page.setViewportSize({width: vp.width, height: vp.height});

      for (const {route, heading, body} of CALIBER_ROUTES) {
        await page.goto(`${route}?docusaurus-theme=${theme}`, {waitUntil: 'networkidle'});
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        await page.evaluate(() => document.fonts.ready);

        // Composited heading & normal body text contrast
        for (const [label, sel] of [['heading', heading], ['body', body]]) {
          const measured = await measureContrast(page, sel, adjacentSampler);
          expect(
            measured.ratio,
            `[${theme} ${vp.name}] ${route} ${label}: ${measured.ratio.toFixed(2)}:1 < ${measured.required}:1`,
          ).toBeGreaterThanOrEqual(measured.required);
        }

        // Real SC 1.4.11 border contrast against composited navbar backdrop on the visible search input
        await page.evaluate(() => window.scrollTo(0, 0));
        const searchBorder = await measureBorderContrast(page, '.navbar__search-input');
        expect(
          searchBorder.ratio,
          `[${theme} ${vp.name}] ${route} .navbar__search-input border ${searchBorder.ratio.toFixed(2)}:1 < 3.0:1`,
        ).toBeGreaterThanOrEqual(3.0);

        // Real keyboard Tab focus ring SC 1.4.11 contrast against composited backdrop (skipping off-screen skip link)
        let focusBox = null;
        let ringColor = null;
        let navbarRect = null;
        for (let step = 0; step < 10; step += 1) {
          await page.keyboard.press('Tab');
          const probe = await page.evaluate(() => {
            const el = document.activeElement;
            if (!el || el === document.body) return null;
            if (el.getAttribute('href')?.includes('skipToContent')) return null;
            const rect = el.getBoundingClientRect();
            const cs = getComputedStyle(el);
            if (rect.width === 0 || rect.height === 0 || cs.visibility === 'hidden' || cs.display === 'none') return null;
            const m = cs.outlineColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
            if (!m) return null;
            const nav = el.closest('.navbar');
            const nr = nav ? nav.getBoundingClientRect() : null;
            return {
              rect: {x: rect.x, y: rect.y, width: rect.width, height: rect.height},
              navbarRect: nr ? {top: nr.top, bottom: nr.bottom} : null,
              ring: {r: +m[1], g: +m[2], b: +m[3], a: m[4] !== undefined ? +m[4] : 1},
              outlineStyle: cs.outlineStyle,
            };
          });
          if (probe && probe.outlineStyle === 'solid') {
            focusBox = probe.rect;
            ringColor = probe.ring;
            navbarRect = probe.navbarRect;
            break;
          }
        }
        expect(ringColor, `[${theme} ${vp.name}] ${route} must show solid focus ring`).not.toBeNull();
        expect(ringColor).toEqual(expectedRing);

        // Sample clean navbar background beside the focused element (clear of the 3px outline + 2px offset)
        // when focusing a navbar control so we measure #162033 / #FFFFFF navbar surface without ring bleed.
        const samplePoint = navbarRect
          ? {
              x: focusBox.x >= 16 ? focusBox.x - 10 : focusBox.x + focusBox.width + 10,
              y: Math.max(navbarRect.top + 6, Math.min(navbarRect.bottom - 6, focusBox.y + focusBox.height / 2)),
            }
          : {
              x: focusBox.x + focusBox.width / 2,
              y: focusBox.y >= 16 ? focusBox.y - 8 : focusBox.y + focusBox.height + 10,
            };
        const bg = await sampleBackgroundAt(page, samplePoint);
        const compositedRing = compositeOver(ringColor, bg);
        const ringRatio = contrastRatio(compositedRing, bg);
        expect(
          ringRatio,
          `[${theme} ${vp.name}] ${route} navbar focus ring contrast ${ringRatio.toFixed(2)}:1 < 3.0:1`,
        ).toBeGreaterThanOrEqual(3.0);

        // Also keyboard-focus a real visible <main> interactive control and verify its SC 1.4.11 focus ring contrast
        const mainCtrl = page.locator('main a[href]:visible, main button:visible').first();
        await mainCtrl.scrollIntoViewIfNeeded();
        await mainCtrl.focus();
        await page.keyboard.press('Tab');
        const mainProbe = await page.evaluate(() => {
          const el = document.activeElement;
          if (!el || !el.closest('main')) return null;
          const rect = el.getBoundingClientRect();
          const cs = getComputedStyle(el);
          const m = cs.outlineColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
          if (!m || cs.outlineStyle !== 'solid') return null;
          return {
            rect: {x: rect.x, y: rect.y, width: rect.width, height: rect.height},
            ring: {r: +m[1], g: +m[2], b: +m[3], a: m[4] !== undefined ? +m[4] : 1},
          };
        });
        if (mainProbe) {
          expect(mainProbe.ring).toEqual(expectedRing);
          const mainSampleY = mainProbe.rect.y >= 80 ? mainProbe.rect.y - 8 : mainProbe.rect.y + mainProbe.rect.height + 10;
          const mainBg = await sampleBackgroundAt(page, {x: mainProbe.rect.x + mainProbe.rect.width / 2, y: mainSampleY});
          const mainRatio = contrastRatio(compositeOver(mainProbe.ring, mainBg), mainBg);
          expect(
            mainRatio,
            `[${theme} ${vp.name}] ${route} <main> focus ring contrast ${mainRatio.toFixed(2)}:1 < 3.0:1`,
          ).toBeGreaterThanOrEqual(3.0);
        }
      }
    });
  }
}
