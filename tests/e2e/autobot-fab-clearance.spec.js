// assert-justified: AutoBot and communityLogos were retired in #1225/#1229 and replaced by the ChaosDock floating AI chat launcher, mobile circular icon FAB, and user-authenticated Google OAuth / multi-provider volatile BYOK picker.
const {expect, test, devices} = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const fs = require('node:fs');
const path = require('node:path');

const WIDTHS = [320, 360, 384, 390, 768, 1280, 1920];
const THEMES = ['light', 'dark'];
const ROUTES = ['/', '/shaft/walkthroughs/first-test-to-allure-report'];
const outDir = path.join(__dirname, '../../test-results/fab-clearance');
fs.mkdirSync(outDir, {recursive: true});

async function measureClosedLauncherClearance(page) {
  return page.evaluate(() => {
    const launcher = document.querySelector('button[title*="Ask Chaos"]');
    if (!launcher) return {launcherFound: false, hits: []};
    const fr = launcher.getBoundingClientRect();
    const hits = [];
    for (const el of document.querySelectorAll('main a, main button, main summary, footer a, footer button, .footer__copyright')) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const ox = Math.max(0, Math.min(fr.right, r.right) - Math.max(fr.left, r.left));
      const oy = Math.max(0, Math.min(fr.bottom, r.bottom) - Math.max(fr.top, r.top));
      if (ox > 0 && oy > 0) {
        hits.push({
          text: (el.textContent || '').trim().slice(0, 40),
          ox: +ox.toFixed(1),
          oy: +oy.toFixed(1),
        });
      }
    }
    return {
      launcherFound: true,
      hits,
      launcher: {
        w: +fr.width.toFixed(1),
        h: +fr.height.toFixed(1),
        top: +fr.top.toFixed(1),
        left: +fr.left.toFixed(1),
        right: +fr.right.toFixed(1),
        bottom: +fr.bottom.toFixed(1),
      },
      innerWidth: window.innerWidth,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });
}

test.describe('ChaosDock mobile icon FAB, Google OAuth & user-quota model discovery (#1229, #1241, #1242)', () => {
  for (const route of ROUTES) {
    for (const width of WIDTHS) {
      for (const theme of THEMES) {
        test(`${route} closed launcher & open ChaosDock fit cleanly at ${width}px ${theme}`, async ({page}) => {
          await page.setViewportSize({width, height: 900});
          await page.emulateMedia({colorScheme: theme, reducedMotion: 'reduce'});
          await page.goto(`${route}?docusaurus-theme=${theme}`);
          await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

          const launcher = page.getByRole('button', {name: /Ask Chaos/});
          await expect(launcher).toBeVisible({timeout: 15_000});

          await page.evaluate(() => {
            window.scrollTo(0, document.body.scrollHeight);
            return new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          });
          const closed = await measureClosedLauncherClearance(page);
          if (route === '/') {
            fs.writeFileSync(
              path.join(outDir, `clearance-${width}-${theme}.json`),
              JSON.stringify(closed, null, 2),
            );
          }
          expect(closed.launcherFound, 'Ask Chaos launcher present').toBe(true);
          expect(closed.launcher.w, 'launcher meets >= 44px WCAG touch target').toBeGreaterThanOrEqual(44);
          expect(closed.launcher.h, 'launcher meets >= 44px WCAG touch target').toBeGreaterThanOrEqual(44);
          expect(closed.launcher.left, 'launcher stays inside left viewport edge').toBeGreaterThanOrEqual(0);
          expect(closed.launcher.right, 'launcher never clips off right viewport edge').toBeLessThanOrEqual(width);
          if (width <= 768) {
            expect(closed.launcher.w, 'mobile launcher compacts to circular icon FAB').toBeLessThanOrEqual(64);
          }
          expect(closed.overflow, 'no horizontal overflow when closed').toBeLessThanOrEqual(0);
          expect(closed.hits, JSON.stringify(closed.hits)).toEqual([]);

          await launcher.click();
          const dialog = page.getByRole('dialog', {name: /Chaos/});
          await expect(dialog).toBeVisible();
          const googleBtn = dialog.getByRole('button', {name: /Sign in with Google/});
          await expect(googleBtn).toBeVisible();
          if (await googleBtn.isDisabled()) {
            await expect(dialog.getByText(/Site Google OAuth Client ID is not configured yet\./)).toBeVisible();
            await expect(dialog.getByPlaceholder('AIza...')).toBeVisible();
          } else {
            await expect(dialog.getByText(/Site Google OAuth Client ID is not configured yet\./)).toBeHidden();
          }
          const dialogBox = await dialog.boundingBox();
          expect(dialogBox).not.toBeNull();
          expect(dialogBox.x).toBeGreaterThanOrEqual(0);
          expect(dialogBox.y).toBeGreaterThanOrEqual(0);
          expect(dialogBox.x + dialogBox.width).toBeLessThanOrEqual(width + 1);
          expect(dialogBox.y + dialogBox.height).toBeLessThanOrEqual(901);
          expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);

          await page.getByRole('button', {name: 'Close Chaos'}).click();
          await expect(dialog).toBeHidden();
          await expect(launcher).toBeFocused();
        });
      }
    }
  }

  for (const theme of THEMES) {
    for (const width of [390, 1280]) {
      test(`open ChaosDock passes WCAG 2.2 AA axe audit at ${width}px ${theme}`, async ({page}) => {
        await page.setViewportSize({width, height: 900});
        await page.emulateMedia({colorScheme: theme, reducedMotion: 'reduce'});
        await page.goto(`/?docusaurus-theme=${theme}`);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        await page.getByRole('button', {name: /Ask Chaos/}).click();
        const dialog = page.getByRole('dialog', {name: /Chaos/});
        await expect(dialog).toBeVisible();
        const {violations} = await new AxeBuilder({page})
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'])
          .analyze();
        expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
      });
    }
  }

  test('mobile 125% OS font-scale stress test keeps floating AI icon fully inside 360px & 384px viewports', async ({browser}) => {
    for (const width of [360, 384]) {
      const context = await browser.newContext({
        viewport: {width, height: 832},
        isMobile: true,
        hasTouch: true,
      });
      const page = await context.newPage();
      await page.goto('/');
      await page.evaluate(() => {
        document.documentElement.style.fontSize = '125%';
      });
      const launcher = page.getByRole('button', {name: /Ask Chaos/});
      await expect(launcher).toBeVisible({timeout: 15_000});
      const box = await launcher.boundingBox();
      expect(box).not.toBeNull();
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width - 4);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
      await context.close();
    }
  });

  test('Google OAuth sign-in uses identity-only scopes and streams via shared /api/gemini-proxy', async ({context, page}) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const capturedHeaders = [];
    const capturedUrls = [];

    await page.addInitScript(() => {
      window.localStorage.setItem(
        'shafthq.chaos.google_client_id_v1',
        '1234567890-mockclient.apps.googleusercontent.com',
      );
      window.google = {
        accounts: {
          oauth2: {
            initTokenClient(cfg) {
              window.__capturedOAuthScope = cfg.scope;
              return {
                requestAccessToken() {
                  cfg.callback({access_token: 'ya29.mock_user_oauth_token', expires_in: 3600});
                },
              };
            },
            revoke(_tok, done) {
              if (done) done();
            },
          },
        },
      };
    });

    await page.route('https://openidconnect.googleapis.com/v1/userinfo', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({sub: 'user-42', email: 'engineer@example.com'}),
      });
    });

    await page.route('**/api/gemini-proxy', async (route) => {
      capturedUrls.push(route.request().url());
      capturedHeaders.push(route.request().headers());
      const sse = [
        'event: sources',
        'data: ' + JSON.stringify({
          model: 'gemini-2.5-flash',
          sources: [{
            ref: 'S1',
            product: 'chaosengine',
            title: 'Quickstart',
            heading: 'Install',
            url: '/chaos/install/quickstart',
            mdUrl: '/md/chaos/install/quickstart.md',
            excerpt: 'Install ChaosEngine with install.sh.',
          }],
        }),
        '',
        'event: status',
        'data: {"phase":"reasoning"}',
        '',
        'event: delta',
        'data: ' + JSON.stringify({text: 'Install ChaosEngine with `install.sh` [S1]. <script>window.__xss=1</script>'}),
        '',
        'event: done',
        'data: {"model":"gemini-2.5-flash","citedRefs":["S1"],"grounded":true}',
        '',
      ].join('\n');
      await route.fulfill({
        status: 200,
        contentType: 'text/event-stream; charset=utf-8',
        body: sse,
      });
    });

    await page.setViewportSize({width: 390, height: 844});
    await page.goto('/');
    await page.getByRole('button', {name: /Ask Chaos/}).click();

    const dialog = page.getByRole('dialog', {name: /Chaos/});
    await expect(dialog.getByPlaceholder(/Sign in with Google above/)).toBeDisabled();

    await dialog.getByRole('button', {name: 'Sign in with Google'}).click();
    const settingsBtn = dialog.getByRole('button', {name: 'Chaos settings'});
    await expect(settingsBtn).toBeVisible();
    await expect(settingsBtn).toHaveAttribute('aria-expanded', 'false');
    await expect(settingsBtn).toHaveAttribute('aria-controls', 'chaos-settings-panel');
    await expect(dialog.locator('#chaos-settings-panel')).toBeHidden();
    await expect(dialog.getByText('shared-gemini')).toHaveCount(0);

    await settingsBtn.click();
    await expect(settingsBtn).toHaveAttribute('aria-expanded', 'true');
    const settingsPanel = dialog.locator('#chaos-settings-panel');
    await expect(settingsPanel).toBeVisible();
    await expect(settingsPanel.getByText(/engineer@example\.com/)).toBeVisible();
    await expect(settingsPanel.getByText(/Shared free tier/)).toBeVisible();

    expect(await page.evaluate(() => window.__capturedOAuthScope)).toBe('openid email profile');

    const modelSelect = settingsPanel.getByLabel('Available Gemini models', {exact: true});
    await expect(modelSelect).toHaveValue('shared-gemini');
    await expect(modelSelect.locator('option[value="shared-gemini"]')).toHaveText('Chaos Shared (Free Tier)');

    await page.keyboard.press('Escape');
    await expect(settingsPanel).toBeHidden();
    await expect(settingsBtn).toBeFocused();

    await dialog.getByPlaceholder('Ask Chaos anything...').fill('How do I install ChaosEngine?');
    await dialog.getByRole('button', {name: 'Send'}).click();

    await expect(dialog.locator('code', {hasText: 'install.sh'})).toBeVisible();
    await expect(dialog.getByRole('link', {name: '[S1]', exact: true})).toBeVisible();
    await expect(dialog.getByText('Chaos · Chaos Shared (Free Tier)')).toBeVisible();
    expect(await page.evaluate(() => window.__xss)).toBeUndefined();
    expect(await dialog.locator('script').count()).toBe(0);

    await dialog.getByRole('button', {name: 'Copy as Agent Prompt'}).click();
    await expect(dialog.getByRole('button', {name: 'Copied'})).toBeVisible();
    const liveStatus = dialog.getByRole('status').filter({hasText: 'Copied agent prompt to clipboard.'});
    await expect(liveStatus).toHaveAttribute('aria-live', 'polite');

    expect(capturedUrls[0]).toContain('/api/gemini-proxy');
    for (const h of capturedHeaders) {
      expect(h.authorization).toBe('Bearer ya29.mock_user_oauth_token');
      expect(h['x-goog-user-project']).toBeUndefined();
    }

    const {violations} = await new AxeBuilder({page})
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'])
      .analyze();
    expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);

    await dialog.getByRole('button', {name: 'Clear conversation'}).click();
    await expect(dialog.locator('code', {hasText: 'install.sh'})).toBeHidden();

    await settingsBtn.click();
    await settingsPanel.getByRole('button', {name: 'Sign out'}).click();
    await expect(dialog.getByRole('button', {name: 'Sign in with Google'})).toBeVisible();
  });

  test('mobile bottom sheet traps Shift+Tab/Tab focus, locks document overflow, and connects via AI Studio key', async ({page}) => {
    const testKey = 'synthetic-studio-token-fixture';
    await page.route('**/v1beta/models?pageSize=100', async (route) => {
      expect(route.request().headers()['x-goog-api-key']).toBe(testKey);
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          models: [
            {
              name: 'models/gemini-2.5-flash',
              displayName: 'Gemini 2.5 Flash',
              supportedGenerationMethods: ['generateContent'],
              outputTokenLimit: 65536,
              thinking: true,
            },
          ],
        }),
      });
    });

    await page.setViewportSize({width: 390, height: 844});
    await page.goto('/');
    const launcher = page.getByRole('button', {name: /Ask Chaos/});
    await launcher.click();
    const dialog = page.getByRole('dialog', {name: /Chaos/});
    await expect(dialog).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('hidden');

    await page.keyboard.press('Shift+Tab');
    expect(await page.evaluate(() => Boolean(document.querySelector('[role="dialog"]')?.contains(document.activeElement)))).toBe(true);

    const apiKeyInput = dialog.getByLabel(/Personal Google AI Studio Key/);
    if (!(await apiKeyInput.isVisible())) {
      await dialog.locator('summary', {hasText: /Use Google AI Studio key/}).click();
    }
    await apiKeyInput.fill(testKey);
    await dialog.getByRole('button', {name: 'Connect'}).click();
    const settingsBtn = dialog.getByRole('button', {name: 'Chaos settings'});
    await expect(settingsBtn).toBeVisible();
    await expect(dialog.locator('#chaos-settings-panel')).toBeHidden();
    await expect(dialog.getByPlaceholder('Ask Chaos anything...')).toBeVisible();

    // Collapsed authenticated mobile focus trap: Shift+Tab from first focusable wraps to last, Tab from last wraps to first
    await settingsBtn.focus();
    await page.keyboard.press('Shift+Tab');
    expect(await page.evaluate(() => Boolean(document.querySelector('[role="dialog"]')?.contains(document.activeElement)))).toBe(true);
    await expect(dialog.locator('textarea')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(settingsBtn).toBeFocused();

    await settingsBtn.click();
    const settingsPanel = dialog.locator('#chaos-settings-panel');
    await expect(settingsPanel).toBeVisible();
    await expect(settingsPanel.getByText(/Google AI Studio \(Personal Quota\)/)).toBeVisible();

    // Expanded authenticated mobile focus trap: Tab moves from panel summary into dialog content, and wraps cleanly at boundaries
    const summaryEl = settingsPanel.locator('summary');
    await summaryEl.focus();
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => Boolean(document.querySelector('[role="dialog"]')?.contains(document.activeElement)))).toBe(true);
    await dialog.locator('textarea').focus();
    await page.keyboard.press('Tab');
    await expect(settingsBtn).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(dialog.locator('textarea')).toBeFocused();

    const storedLeak = await page.evaluate((k) => {
      const localDump = JSON.stringify(Object.entries(window.localStorage));
      const sessionDump = JSON.stringify(Object.entries(window.sessionStorage));
      return localDump.includes(k) || sessionDump.includes(k);
    }, testKey);
    expect(storedLeak).toBe(false);

    await page.keyboard.press('Escape');
    await expect(settingsPanel).toBeHidden();
    await expect(dialog).toBeVisible();
    await expect(settingsBtn).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(launcher).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('');
  });

  test('multi-provider selector connects OpenAI, Claude, and Grok via stateless /api/llm-proxy with volatile memory-only keys', async ({page}) => {
    const volatileGrokKey = 'xai-volatile-memory-only-secret-777';
    const proxyCalls = [];

    await page.route('**/api/llm-proxy', async (route) => {
      const req = route.request();
      const body = JSON.parse(req.postData() || '{}');
      proxyCalls.push({
        auth: req.headers().authorization,
        body,
      });
      if (body.action === 'models') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            provider: body.provider,
            models: [
              {id: 'grok-4', displayName: 'Grok 4', outputTokenLimit: 8192, thinking: true, family: 'grok'},
              {id: 'grok-3', displayName: 'Grok 3', outputTokenLimit: 8192, thinking: false, family: 'grok'},
            ],
          }),
        });
        return;
      }
      const sse = [
        'event: sources',
        'data: ' + JSON.stringify({
          provider: 'grok',
          model: body.modelId,
          sources: [{
            ref: 'S1',
            product: 'chaosengine',
            title: 'Doctor',
            heading: 'CLI',
            url: '/chaos/reference/installer-cli',
            mdUrl: '/md/chaos/reference/installer-cli.md',
            excerpt: 'Run python3 .chaos-engine/install.py doctor.',
          }],
        }),
        '',
        'event: status',
        'data: {"phase":"reasoning"}',
        '',
        'event: delta',
        'data: ' + JSON.stringify({text: 'Run `python3 .chaos-engine/install.py doctor` [S1].'}),
        '',
        'event: done',
        'data: ' + JSON.stringify({provider: 'grok', model: body.modelId, citedRefs: ['S1'], grounded: true}),
        '',
      ].join('\n');
      await route.fulfill({
        status: 200,
        contentType: 'text/event-stream; charset=utf-8',
        body: sse,
      });
    });

    await page.setViewportSize({width: 390, height: 844});
    await page.goto('/');
    await page.getByRole('button', {name: /Ask Chaos/}).click();
    const dialog = page.getByRole('dialog', {name: /Chaos/});

    const providerGroup = dialog.getByRole('group', {name: 'AI provider'});
    await providerGroup.getByRole('button', {name: 'OpenAI'}).click();
    await expect(dialog.getByPlaceholder('sk-proj-...')).toBeVisible();

    await providerGroup.getByRole('button', {name: 'Claude'}).click();
    await expect(dialog.getByPlaceholder('sk-ant-...')).toBeVisible();

    await providerGroup.getByRole('button', {name: 'Grok'}).click();
    const grokInput = dialog.getByPlaceholder('xai-...');
    await expect(grokInput).toBeVisible();
    await grokInput.fill(volatileGrokKey);
    await dialog.getByRole('button', {name: 'Connect'}).click();

    const settingsBtn = dialog.getByRole('button', {name: 'Chaos settings'});
    await expect(settingsBtn).toBeVisible();
    const settingsPanel = dialog.locator('#chaos-settings-panel');
    await expect(settingsPanel).toBeHidden();

    await settingsBtn.click();
    await expect(settingsPanel).toBeVisible();
    await expect(settingsPanel.getByText(/xAI Grok \(Volatile Session Key\)/)).toBeVisible();
    const modelSelect = settingsPanel.getByLabel('Available Grok models', {exact: true});
    await expect(modelSelect).toHaveValue('grok-4');

    const {violations} = await new AxeBuilder({page})
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'])
      .analyze();
    expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);

    await page.keyboard.press('Escape');
    await expect(settingsPanel).toBeHidden();
    await expect(settingsBtn).toBeFocused();

    await dialog.getByPlaceholder('Ask Chaos anything...').fill('How do I run doctor?');
    await dialog.getByRole('button', {name: 'Send'}).click();

    await expect(dialog.locator('code', {hasText: 'python3 .chaos-engine/install.py doctor'})).toBeVisible();
    await expect(dialog.getByRole('link', {name: '[S1]', exact: true})).toBeVisible();

    expect(proxyCalls.length).toBe(2);
    expect(proxyCalls[0].auth).toBe(`Bearer ${volatileGrokKey}`);
    expect(proxyCalls[0].body).toEqual({provider: 'grok', action: 'models'});
    expect(proxyCalls[1].auth).toBe(`Bearer ${volatileGrokKey}`);
    expect(proxyCalls[1].body.provider).toBe('grok');
    expect(proxyCalls[1].body.modelId).toBe('grok-4');

    const storageLeak = await page.evaluate((secret) => {
      const localDump = JSON.stringify(Object.entries(window.localStorage));
      const sessionDump = JSON.stringify(Object.entries(window.sessionStorage));
      return localDump.includes(secret) || sessionDump.includes(secret);
    }, volatileGrokKey);
    expect(storageLeak).toBe(false);

    await settingsBtn.click();
    await settingsPanel.getByRole('button', {name: 'Sign out'}).click();
    await expect(dialog.getByPlaceholder('xai-...')).toBeVisible();
  });

  test('ensureGisScript() surfaces graceful fallback when accounts.google.com/gsi/client is blocked and recovers on retry (#1247)', async ({page}) => {
    const pageErrors = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.addInitScript(() => {
      window.localStorage.setItem(
        'shafthq.chaos.google_client_id_v1',
        '1234567890-mockclient.apps.googleusercontent.com',
      );
    });

    let gisMode = 'abort';
    await page.route('https://accounts.google.com/gsi/client', async (route) => {
      if (gisMode === 'abort') {
        await route.abort('blockedbyclient');
        return;
      }
      if (gisMode === 'empty') {
        await route.fulfill({
          status: 200,
          contentType: 'application/javascript',
          body: '/* content-blocker empty stub */',
        });
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/javascript',
        body: `window.google = { accounts: { oauth2: { initTokenClient(cfg) { return { requestAccessToken() { cfg.callback({ access_token: 'ya29.recovered_token', expires_in: 3600 }); } }; } } } };`,
      });
    });

    await page.route('https://openidconnect.googleapis.com/v1/userinfo', async (route) => {
      await route.fulfill({status: 200, contentType: 'application/json', body: JSON.stringify({email: 'recovered@example.com'})});
    });
    await page.route('https://cloudresourcemanager.googleapis.com/v1/projects**', async (route) => {
      await route.fulfill({status: 200, contentType: 'application/json', body: JSON.stringify({projects: [{projectId: 'gen-lang-client-100', name: 'AI Studio', lifecycleState: 'ACTIVE'}]})});
    });
    await page.route('https://generativelanguage.googleapis.com/v1beta/models?pageSize=100', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({models: [{name: 'models/gemini-2.5-flash', displayName: 'Gemini 2.5 Flash', supportedGenerationMethods: ['generateContent'], outputTokenLimit: 65536}]}),
      });
    });

    await page.goto('/');
    await page.getByRole('button', {name: /Ask Chaos/}).click();
    const dialog = page.getByRole('dialog', {name: /Chaos/});
    const signInBtn = dialog.getByRole('button', {name: 'Sign in with Google'});
    await expect(signInBtn).toBeEnabled();

    await signInBtn.click();
    await expect(dialog.getByRole('alert')).toContainText('Unable to load Google Identity Services (check network or content blocker).');
    await expect(signInBtn).toBeEnabled();

    gisMode = 'empty';
    await signInBtn.click();
    await expect(dialog.getByRole('alert')).toContainText('Unable to load Google Identity Services (check network or content blocker).');
    await expect(signInBtn).toBeEnabled();

    gisMode = 'ok';
    await signInBtn.click();
    const settingsBtn = dialog.getByRole('button', {name: 'Chaos settings'});
    await expect(settingsBtn).toBeVisible();
    await settingsBtn.click();
    await expect(dialog.locator('#chaos-settings-panel').getByText(/recovered@example\.com/)).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test('ChaosDock keeps OAuth tokens strictly in sessionStorage, emits zero CSP/console errors, and never calls /api/gemini-proxy (#1247)', async ({page}) => {
    const proxyRequests = [];
    const consoleErrors = [];
    const pageErrors = [];
    const secretToken = 'ya29.strictly_session_scoped_token';

    page.on('request', (req) => {
      const url = req.url();
      if (url.includes('/api/gemini-proxy') || url.includes('/api/chaos-chat')) {
        proxyRequests.push(url);
      }
    });
    page.on('console', (msg) => {
      const text = msg.text();
      if (text.includes(secretToken) || msg.type() === 'error' || /Content Security Policy|CSP/i.test(text)) {
        consoleErrors.push(`[${msg.type()}] ${text}`);
      }
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.addInitScript((tok) => {
      window.localStorage.setItem(
        'shafthq.chaos.google_client_id_v1',
        '1234567890-mockclient.apps.googleusercontent.com',
      );
      window.__mockOAuthToken = tok;
    }, secretToken);

    await page.route('https://accounts.google.com/gsi/client', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/javascript',
        body: `window.google = { accounts: { oauth2: { initTokenClient(cfg) { return { requestAccessToken() { cfg.callback({ access_token: window.__mockOAuthToken, expires_in: 3600 }); } }; }, revoke(_t, cb) { if (cb) cb(); } } } };`,
      });
    });
    await page.route('https://openidconnect.googleapis.com/v1/userinfo', async (route) => {
      await route.fulfill({status: 200, contentType: 'application/json', body: JSON.stringify({email: 'csp@example.com'})});
    });
    await page.route('https://cloudresourcemanager.googleapis.com/v1/projects**', async (route) => {
      await route.fulfill({status: 200, contentType: 'application/json', body: JSON.stringify({projects: [{projectId: 'gen-lang-client-777', name: 'CSP Test', lifecycleState: 'ACTIVE'}]})});
    });
    await page.route('https://generativelanguage.googleapis.com/v1beta/models?pageSize=100', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({models: [{name: 'models/gemini-2.5-flash', displayName: 'Gemini 2.5 Flash', supportedGenerationMethods: ['generateContent'], outputTokenLimit: 65536}]}),
      });
    });

    await page.goto('/');
    await page.getByRole('button', {name: /Ask Chaos/}).click();
    const dialog = page.getByRole('dialog', {name: /Chaos/});
    await dialog.getByRole('button', {name: 'Sign in with Google'}).click();
    const settingsBtn = dialog.getByRole('button', {name: 'Chaos settings'});
    await expect(settingsBtn).toBeVisible();
    await settingsBtn.click();
    await expect(dialog.locator('#chaos-settings-panel').getByText(/csp@example\.com/)).toBeVisible();

    const storageAudit = await page.evaluate((tok) => {
      const localEntries = Object.entries(window.localStorage);
      const localHasToken = localEntries.some(([k, v]) => k.includes('google_oauth') || k.includes('google_apikey') || String(v).includes(tok));
      const sessionOAuth = window.sessionStorage.getItem('shafthq.chaos.google_oauth_v1') || '';
      return {localHasToken, sessionHasToken: sessionOAuth.includes(tok)};
    }, secretToken);

    expect(storageAudit.localHasToken).toBe(false);
    expect(storageAudit.sessionHasToken).toBe(true);
    expect(proxyRequests).toEqual([]);
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);

    await dialog.locator('#chaos-settings-panel').getByRole('button', {name: 'Sign out'}).click();
    const afterSignOut = await page.evaluate(() => window.sessionStorage.getItem('shafthq.chaos.google_oauth_v1'));
    expect(afterSignOut).toBeNull();
  });

  test('verifyChaosOAuthTarget validates configured ChaosDock Google OAuth, provider pills, and GIS script load (#1247)', async ({browser, baseURL}) => {
    const {pathToFileURL} = require('node:url');
    const verifierUrl = pathToFileURL(path.join(__dirname, '../../scripts/verify-live-chaos-oauth.mjs')).href;
    const {verifyChaosOAuthTarget} = await import(verifierUrl);

    const receipt = await verifyChaosOAuthTarget(browser, baseURL, {
      mockGis: true,
      seedClientId: '1234567890-abc.apps.googleusercontent.com',
    });
    expect(receipt.ok).toBe(true);
    expect(receipt.signInVisible).toBe(true);
    expect(receipt.signInEnabled).toBe(true);
    expect(receipt.unconfiguredAlertCount).toBe(0);
    expect(receipt.gsiLoaded).toBe(true);
    expect(receipt.gsiStatuses).toContain(200);
    expect(receipt.providersVerified).toEqual(['Gemini', 'OpenAI', 'Claude', 'Grok']);
    expect(receipt.cspViolations).toEqual([]);
    expect(receipt.consoleErrors).toEqual([]);
    expect(receipt.pageErrors).toEqual([]);
  });

  for (const theme of THEMES) {
    test(`Pixel 5 (${theme}): launcher & open ChaosDock stay inside viewport on landing and walkthrough docs`, async ({browser}) => {
      const context = await browser.newContext({
        ...devices['Pixel 5'],
        colorScheme: theme,
      });
      const page = await context.newPage();
      for (const route of ['/', '/shaft/walkthroughs/first-test-to-allure-report']) {
        await page.goto(`${route}?docusaurus-theme=${theme}`);
        const launcher = page.getByRole('button', {name: /Ask Chaos/});
        await expect(launcher).toBeVisible({timeout: 15_000});
        const lbox = await launcher.boundingBox();
        const vw = await page.evaluate(() => window.innerWidth);
        const vh = await page.evaluate(() => window.innerHeight);
        expect(lbox.x).toBeGreaterThanOrEqual(0);
        expect(lbox.x + lbox.width).toBeLessThanOrEqual(vw);
        await launcher.click();
        const dialog = page.getByRole('dialog', {name: /Chaos/});
        await expect(dialog).toBeVisible();
        const box = await dialog.boundingBox();
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.y).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(vw + 1);
        expect(box.y + box.height).toBeLessThanOrEqual(vh + 1);
        await page.getByRole('button', {name: 'Close Chaos'}).click();
      }
      await context.close();
    });
  }

  for (const vp of [
    {label: 'mobile', width: 390, height: 844},
    {label: 'desktop', width: 1280, height: 800},
  ]) {
    for (const theme of THEMES) {
      test(`restored authenticated session collapses settings (>= 70% message area), toggles gear, and passes WCAG 2.2 AA (${vp.label}, ${theme}) (#1280)`, async ({page}) => {
        await page.addInitScript(() => {
          window.sessionStorage.setItem(
            'shafthq.chaos.google_oauth_v1',
            JSON.stringify({
              accessToken: 'ya29.restored_session_token',
              expiresAt: Date.now() + 3600_000,
              email: 'restored@example.com',
              quotaMode: 'user-project',
            }),
          );
        });

        await page.setViewportSize({width: vp.width, height: vp.height});
        await page.emulateMedia({colorScheme: theme, reducedMotion: 'reduce'});
        await page.goto(`/?docusaurus-theme=${theme}`);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

        await page.getByRole('button', {name: /Ask Chaos/}).click();
        const dialog = page.getByRole('dialog', {name: /Chaos/});
        await expect(dialog).toBeVisible();

        const settingsBtn = dialog.getByRole('button', {name: 'Chaos settings'});
        await expect(settingsBtn).toBeVisible();
        await expect(settingsBtn).toHaveAttribute('aria-expanded', 'false');
        await expect(settingsBtn).toHaveAttribute('aria-controls', 'chaos-settings-panel');
        await expect(dialog.locator('#chaos-settings-panel')).toBeHidden();
        await expect(dialog.getByRole('group', {name: 'AI provider'})).toHaveCount(0);
        await expect(dialog.getByPlaceholder('Ask Chaos anything...')).toBeVisible();
        await expect(dialog.getByText('shared-gemini')).toHaveCount(0);

        const gearBox = await settingsBtn.boundingBox();
        expect(gearBox).not.toBeNull();
        expect(gearBox.width).toBeGreaterThanOrEqual(44);
        expect(gearBox.height).toBeGreaterThanOrEqual(44);

        const ratio = await page.evaluate(() => {
          const aside = document.querySelector('aside[role="dialog"][data-product="chaos"]');
          const msgs = aside?.querySelector('[class*="messages"]');
          if (!aside || !msgs) return 0;
          return msgs.getBoundingClientRect().height / aside.getBoundingClientRect().height;
        });
        expect(ratio, `expected >= 70% vertical message area on ${vp.label}, got ${(ratio * 100).toFixed(1)}%`).toBeGreaterThanOrEqual(0.7);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);

        const collapsedAxe = await new AxeBuilder({page})
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'])
          .analyze();
        expect(collapsedAxe.violations, JSON.stringify(collapsedAxe.violations, null, 2)).toEqual([]);

        await settingsBtn.click();
        await expect(settingsBtn).toHaveAttribute('aria-expanded', 'true');
        const panel = dialog.locator('#chaos-settings-panel');
        await expect(panel).toBeVisible();
        await expect(panel.getByText(/restored@example\.com/)).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);

        const expandedAxe = await new AxeBuilder({page})
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'])
          .analyze();
        expect(expandedAxe.violations, JSON.stringify(expandedAxe.violations, null, 2)).toEqual([]);

        // Click outside popover closes settings panel while keeping dock open (hit-tested, no force)
        await dialog.locator('textarea').click();
        await expect(panel).toBeHidden();
        await expect(dialog).toBeVisible();
      });
    }
  }

  test('320px compact viewport keeps header Settings gear inside bounds and supports provider switch + all 4 placeholder states (#1280)', async ({page}) => {
    let releaseStream;
    const streamGate = new Promise((resolve) => {
      releaseStream = resolve;
    });

    await page.addInitScript(() => {
      window.localStorage.setItem(
        'shafthq.chaos.google_client_id_v1',
        '1234567890-mockclient.apps.googleusercontent.com',
      );
      window.google = {
        accounts: {
          oauth2: {
            initTokenClient(cfg) {
              return {
                requestAccessToken() {
                  cfg.callback({access_token: 'ya29.placeholder_test_token', expires_in: 3600});
                },
              };
            },
          },
        },
      };
    });
    await page.route('https://openidconnect.googleapis.com/v1/userinfo', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({email: 'switch@example.com'}),
      });
    });
    await page.route('**/api/gemini-proxy', async (route) => {
      await streamGate;
      await route.fulfill({
        status: 200,
        contentType: 'text/event-stream; charset=utf-8',
        body: 'event: status\ndata: {"phase":"reasoning"}\n\nevent: delta\ndata: {"text":"Done."}\n\nevent: done\ndata: {"model":"shared-gemini"}\n\n',
      });
    });

    await page.setViewportSize({width: 320, height: 640});
    await page.goto('/');
    await page.getByRole('button', {name: /Ask Chaos/}).click();
    const dialog = page.getByRole('dialog', {name: /Chaos/});

    // State 3: Signed-out Gemini
    const textarea = dialog.locator('textarea');
    await expect(textarea).toHaveAttribute('placeholder', 'Sign in with Google above to start chatting...');

    // State 4: Signed-out other provider
    await dialog.getByRole('group', {name: 'AI provider'}).getByRole('button', {name: 'OpenAI'}).click();
    await expect(textarea).toHaveAttribute('placeholder', 'Connect your OpenAI key to start chatting...');

    await dialog.getByRole('group', {name: 'AI provider'}).getByRole('button', {name: 'Gemini'}).click();
    await dialog.getByRole('button', {name: 'Sign in with Google'}).click();

    // State 2: Authenticated canChat
    await expect(textarea).toHaveAttribute('placeholder', 'Ask Chaos anything...');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);

    const settingsBtn = dialog.getByRole('button', {name: 'Chaos settings'});
    const gearBox = await settingsBtn.boundingBox();
    expect(gearBox).not.toBeNull();
    expect(gearBox.width).toBeGreaterThanOrEqual(44);
    expect(gearBox.height).toBeGreaterThanOrEqual(44);
    expect(gearBox.x + gearBox.width).toBeLessThanOrEqual(320);

    // Switching to an unauthenticated provider inside settings keeps key onboarding reachable without trapping
    await settingsBtn.click();
    const panel = dialog.locator('#chaos-settings-panel');
    await expect(panel).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    await panel.getByRole('button', {name: 'OpenAI'}).click();
    await expect(panel).toBeHidden();
    await expect(dialog.getByPlaceholder('sk-proj-...')).toBeVisible();
    await expect(textarea).toHaveAttribute('placeholder', 'Connect your OpenAI key to start chatting...');
    await expect.poll(() => page.evaluate(() => Boolean(document.querySelector('[role="dialog"]')?.contains(document.activeElement)))).toBe(true);

    // Switch back to authenticated Gemini
    await dialog.getByRole('group', {name: 'AI provider'}).getByRole('button', {name: 'Gemini'}).click();
    await expect(settingsBtn).toBeVisible();
    await expect(textarea).toHaveAttribute('placeholder', 'Ask Chaos anything...');

    // State 1: Sending / streaming
    await textarea.fill('How do I install ChaosEngine?');
    await dialog.getByRole('button', {name: 'Send'}).click();
    await expect(textarea).toHaveAttribute('placeholder', 'Chaos is replying...');
    await expect(dialog.getByText('shared-gemini')).toHaveCount(0);
    releaseStream();
    await expect(textarea).toHaveAttribute('placeholder', 'Ask Chaos anything...');
    await expect(dialog.getByText('Done.')).toBeVisible();
    await expect(dialog.getByText('Chaos · Chaos Shared (Free Tier)')).toBeVisible();
    await expect(dialog.getByText('shared-gemini')).toHaveCount(0);

    // Header actions remain within 320px even with Clear + Chaos settings + Close Chaos all rendered
    const clearBtn = dialog.getByRole('button', {name: 'Clear conversation'});
    await expect(clearBtn).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    for (const btn of [clearBtn, settingsBtn, dialog.getByRole('button', {name: 'Close Chaos'})]) {
      const box = await btn.boundingBox();
      expect(box).not.toBeNull();
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(320);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
  });

  test('BYOK Gemini 429 quota error displays friendly modelLabel and settings guidance (#1284)', async ({page}) => {
    const testKey = 'synthetic-studio-token-429';
    await page.route('**/v1beta/models?pageSize=100', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          models: [
            {
              name: 'models/gemini-2.5-flash',
              displayName: 'Gemini 2.5 Flash',
              supportedGenerationMethods: ['generateContent'],
              outputTokenLimit: 65536,
              thinking: true,
            },
          ],
        }),
      });
    });
    await page.route('**/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse', async (route) => {
      await route.fulfill({
        status: 429,
        contentType: 'application/json',
        body: JSON.stringify({error: {message: 'Resource has been exhausted (e.g. check quota).'}}),
      });
    });

    await page.setViewportSize({width: 1280, height: 800});
    await page.goto('/');
    await page.getByRole('button', {name: /Ask Chaos/}).click();
    const dialog = page.getByRole('dialog', {name: /Chaos/});

    const apiKeyInput = dialog.getByLabel(/Personal Google AI Studio Key/);
    if (!(await apiKeyInput.isVisible())) {
      await dialog.locator('summary', {hasText: /Use Google AI Studio key/}).click();
    }
    await apiKeyInput.fill(testKey);
    await dialog.getByRole('button', {name: 'Connect'}).click();

    const textarea = dialog.getByPlaceholder('Ask Chaos anything...');
    await expect(textarea).toBeEnabled();
    await textarea.fill('How does ChaosEngine handle budgets?');
    await dialog.getByRole('button', {name: 'Send'}).click();

    const expectedCopy = 'Quota limit reached on Gemini 2.5 Flash (Resource has been exhausted (e.g. check quota).). Open Chaos settings (gear icon) to switch models or connect your own key.';
    await expect(dialog.getByText(expectedCopy)).toBeVisible();
    await expect(dialog.getByText(/Pick another model above\./)).toHaveCount(0);
    await expect(dialog.getByText(/gemini-2\.5-flash/)).toHaveCount(0);
  });

  for (const vp of [
    {label: 'mobile', width: 390, height: 844},
    {label: 'desktop', width: 1280, height: 800},
  ]) {
    test(`#chaos-settings-panel precedes Close Chaos in tab order when open and returns focus on Escape (${vp.label}) (#1285)`, async ({page}) => {
      await page.addInitScript(() => {
        window.sessionStorage.setItem(
          'shafthq.chaos.google_oauth_v1',
          JSON.stringify({
            accessToken: 'ya29.tab_order_token',
            expiresAt: Date.now() + 3600_000,
            email: 'a11y@example.com',
            quotaMode: 'user-project',
          }),
        );
      });

      await page.setViewportSize({width: vp.width, height: vp.height});
      await page.goto('/');
      await page.getByRole('button', {name: /Ask Chaos/}).click();
      const dialog = page.getByRole('dialog', {name: /Chaos/});
      const settingsBtn = dialog.getByRole('button', {name: 'Chaos settings'});
      await settingsBtn.click();

      const panel = dialog.locator('#chaos-settings-panel');
      await expect(panel).toBeVisible();

      const panelPrecedesClose = await page.evaluate(() => {
        const p = document.getElementById('chaos-settings-panel');
        const c = document.querySelector('aside[role="dialog"][data-product="chaos"] button[aria-label="Close Chaos"]');
        return Boolean(p && c && (p.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING));
      });
      expect(panelPrecedesClose).toBe(true);

      await settingsBtn.focus();
      await page.keyboard.press('Tab');
      const firstControl = panel.getByRole('group', {name: 'AI provider'}).getByRole('button', {name: 'Gemini'});
      await expect(firstControl).toBeFocused();

      const {violations} = await new AxeBuilder({page})
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'])
        .analyze();
      expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);

      await page.keyboard.press('Escape');
      await expect(panel).toBeHidden();
      await expect(settingsBtn).toBeFocused();
    });
  }

  for (const vp of [
    {width: 390, height: 844, shrunkHeight: 420},
    {width: 360, height: 780, shrunkHeight: 380},
  ]) {
    test(`mobile visualViewport shrink updates --kb-offset, constrains scrollable settingsPanel, and resets on restore (${vp.width}x${vp.height}) (#1286)`, async ({page}) => {
      await page.addInitScript(({initWidth, initHeight}) => {
        window.sessionStorage.setItem(
          'shafthq.chaos.google_oauth_v1',
          JSON.stringify({
            accessToken: 'ya29.vv_test_token',
            expiresAt: Date.now() + 3600_000,
            email: 'mobile-kb@example.com',
            quotaMode: 'user-project',
          }),
        );
        const listeners = new Map();
        const mockVv = {
          width: initWidth,
          height: initHeight,
          offsetTop: 0,
          offsetLeft: 0,
          scale: 1,
          addEventListener(type, fn) {
            if (!listeners.has(type)) listeners.set(type, new Set());
            listeners.get(type).add(fn);
          },
          removeEventListener(type, fn) {
            listeners.get(type)?.delete(fn);
          },
          dispatchEvent(ev) {
            for (const fn of listeners.get(ev.type) || []) fn.call(mockVv, ev);
            return true;
          },
        };
        Object.defineProperty(window, 'visualViewport', {
          configurable: true,
          get: () => mockVv,
        });
        window.__setMockVisualViewportHeight = (nextHeight) => {
          mockVv.height = nextHeight;
          mockVv.dispatchEvent(new Event('resize'));
        };
      }, {initWidth: vp.width, initHeight: vp.height});

      await page.setViewportSize({width: vp.width, height: vp.height});
      await page.goto('/');
      await page.getByRole('button', {name: /Ask Chaos/}).click();
      const dialog = page.getByRole('dialog', {name: /Chaos/});
      await dialog.getByRole('button', {name: 'Chaos settings'}).click();
      const panel = dialog.locator('#chaos-settings-panel');
      await expect(panel).toBeVisible();

      const initialKb = await dialog.evaluate((el) => el.style.getPropertyValue('--kb-offset'));
      expect(initialKb).toBe('');

      const expectedKb = vp.height - vp.shrunkHeight;
      await page.evaluate((h) => window.__setMockVisualViewportHeight(h), vp.shrunkHeight);

      await expect.poll(async () => dialog.evaluate((el) => el.style.getPropertyValue('--kb-offset'))).toBe(`${expectedKb}px`);

      const metrics = await page.evaluate((shrunkH) => {
        const aside = document.querySelector('aside[role="dialog"][data-product="chaos"]');
        const settingsEl = document.getElementById('chaos-settings-panel');
        const asideStyle = window.getComputedStyle(aside);
        const panelStyle = window.getComputedStyle(settingsEl);
        const panelRect = settingsEl.getBoundingClientRect();
        const asideRect = aside.getBoundingClientRect();
        return {
          asidePaddingBottom: parseFloat(asideStyle.paddingBottom),
          panelOverflowY: panelStyle.overflowY,
          panelTop: panelRect.top,
          panelBottom: panelRect.bottom,
          asideBottom: asideRect.bottom,
          panelHeight: panelRect.height,
          panelScrollHeight: settingsEl.scrollHeight,
          panelClientHeight: settingsEl.clientHeight,
          docOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          shrunkH,
        };
      }, vp.shrunkHeight);

      expect(metrics.asidePaddingBottom).toBeGreaterThanOrEqual(expectedKb);
      expect(metrics.panelOverflowY).toBe('auto');
      expect(metrics.panelTop).toBeGreaterThanOrEqual(0);
      expect(metrics.panelBottom).toBeLessThanOrEqual(vp.shrunkHeight + 1);
      expect(metrics.panelScrollHeight).toBeGreaterThan(metrics.panelClientHeight);
      expect(metrics.docOverflow).toBeLessThanOrEqual(0);

      await page.evaluate((h) => window.__setMockVisualViewportHeight(h), vp.height);
      await expect.poll(async () => dialog.evaluate((el) => el.style.getPropertyValue('--kb-offset'))).toBe('');
    });
  }

  test('ChaosDock suppresses hollow pre-token card and references, offers Stop button, and aborts stalled streams at 40s (#1291, #1311)', async ({page}) => {
    let releaseInflightStream;
    const inflightGate = new Promise((resolve) => {
      releaseInflightStream = resolve;
    });
    let proxyMode = 'inflight';

    await page.addInitScript(() => {
      window.sessionStorage.setItem(
        'shafthq.chaos.google_oauth_v1',
        JSON.stringify({
          accessToken: 'ya29.stream_gate_token',
          expiresAt: Date.now() + 3600_000,
          email: 'stream@example.com',
          quotaMode: 'user-project',
        }),
      );
    });

    await page.route('**/chaos-index.json', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          {
            id: 'ce-q1',
            product: 'chaosengine',
            surface: 'cli',
            status: 'current',
            title: 'Quickstart',
            heading: 'Unix Install',
            route: '/chaos/install/quickstart',
            anchor: 'unix',
            mdUrl: '/md/chaos/install/quickstart.md',
            keywords: ['install', 'chaosengine'],
            text: 'Run install.sh on Unix.',
          },
        ]),
      });
    });

    await page.route('**/api/gemini-proxy', async (route) => {
      if (proxyMode === 'inflight') {
        await inflightGate;
        await route.fulfill({
          status: 200,
          contentType: 'text/event-stream; charset=utf-8',
          body: [
            'event: sources',
            'data: ' + JSON.stringify({
              model: 'gemini-4-hydrogen',
              sources: [{
                ref: 'S1',
                product: 'chaosengine',
                title: 'Quickstart',
                heading: 'Unix Install',
                url: '/chaos/install/quickstart#unix',
                mdUrl: '/md/chaos/install/quickstart.md',
                excerpt: 'Run install.sh on Unix.',
              }],
            }),
            '',
            'event: delta',
            'data: {"text":"Install via [S1]."}',
            '',
            'event: done',
            'data: {"model":"gemini-4-hydrogen"}',
            '',
          ].join('\n'),
        });
        return;
      }
      if (proxyMode === 'inflight-stop') {
        await new Promise(() => {});
      }
      if (proxyMode === '429') {
        await route.fulfill({
          status: 429,
          contentType: 'application/json',
          body: JSON.stringify({
            error:
              'All shared free-tier Gemini models are temporarily busy or rate-limited. Wait 60 seconds and retry, or open Chaos settings (gear icon) to connect your own free Google AI Studio key.',
          }),
        });
        return;
      }
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({error: 'Internal upstream error'}),
      });
    });

    await page.setViewportSize({width: 390, height: 844});
    await page.goto('/');
    await page.getByRole('button', {name: /Ask Chaos/}).click();
    const dialog = page.getByRole('dialog', {name: /Chaos/});
    const textarea = dialog.getByPlaceholder('Ask Chaos anything...');

    // 1. In-flight pre-token state: zero hollow card, zero References/Copy, accessible Stop button replaces Send
    await textarea.fill('How do I install ChaosEngine?');
    await dialog.getByRole('button', {name: 'Send'}).click();
    await expect(dialog.getByText(/Synthesizing with Chaos Shared/)).toBeVisible();
    await expect(dialog.getByText(/Chaos · Chaos Shared/)).toHaveCount(0);
    await expect(dialog.getByRole('button', {name: 'Stop generating'})).toBeVisible();
    await expect(dialog.getByRole('button', {name: 'Send'})).toHaveCount(0);
    await expect(dialog.locator('summary', {hasText: /References/})).toHaveCount(0);
    await expect(dialog.getByRole('button', {name: 'Copy as Agent Prompt'})).toHaveCount(0);
    releaseInflightStream();
    await expect(dialog.locator('summary', {hasText: 'References (1)'})).toBeVisible();
    await expect(dialog.getByText(/Chaos · Chaos Shared/)).toHaveCount(1);

    // 2. Clicking Stop mid-flight cancels cleanly, drops empty placeholder, preserves prior turns, restores composer
    proxyMode = 'inflight-stop';
    await textarea.fill('Second question to stop');
    await dialog.getByRole('button', {name: 'Send'}).click();
    await expect(dialog.getByText(/Synthesizing with Chaos Shared/)).toBeVisible();
    await expect(dialog.getByText(/Chaos · Chaos Shared/)).toHaveCount(1);
    await dialog.getByRole('button', {name: 'Stop generating'}).click();
    await expect(dialog.getByText('Stopped.')).toBeVisible();
    await expect(dialog.getByText('Install via')).toBeVisible();
    await expect(dialog.getByText('Second question to stop')).toBeVisible();
    await expect(dialog.getByText(/Chaos · Chaos Shared/)).toHaveCount(1);
    await expect(textarea).toBeEnabled();
    await expect(dialog.getByRole('button', {name: 'Send'})).toBeVisible();

    // 3. HTTP 429 error turn must show zero references
    proxyMode = '429';
    await textarea.fill('How do I install ChaosEngine?');
    await dialog.getByRole('button', {name: 'Send'}).click();
    await expect(dialog.getByText(/All shared free-tier Gemini models are temporarily busy/)).toBeVisible();
    await expect(dialog.locator('summary', {hasText: /References/})).toHaveCount(1);

    // 4. HTTP 500 error turn must show zero references
    proxyMode = '500';
    await textarea.fill('How do I install ChaosEngine?');
    await dialog.getByRole('button', {name: 'Send'}).click();
    await expect(dialog.getByText(/Gemini request failed: Internal upstream error/)).toBeVisible();
    await expect(dialog.locator('summary', {hasText: /References/})).toHaveCount(1);

    // 5. Client 40_000 ms pre-token watchdog surfaces clear timeout error with zero references
    await page.clock.install();
    await page.unroute('**/api/gemini-proxy');
    await page.route('**/api/gemini-proxy', async () => {
      // Intentionally leave request pending indefinitely to trigger 40s watchdog
    });
    await textarea.fill('How do I install ChaosEngine?');
    await dialog.getByRole('button', {name: 'Send'}).click();
    await expect(dialog.getByText(/Synthesizing with Chaos Shared/)).toBeVisible();
    await page.clock.runFor(40_100);
    await expect(dialog.getByText(/Request timed out waiting for model stream\. Please retry\./)).toBeVisible();
    await expect(dialog.locator('summary', {hasText: /References/})).toHaveCount(1);
  });

  async function installWatchdogSseMocks(page) {
    await page.route('**/chaos-index.json', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          {
            id: 'ce-q1',
            product: 'chaosengine',
            surface: 'cli',
            status: 'current',
            title: 'Quickstart',
            heading: 'Unix Install',
            route: '/chaos/install/quickstart',
            anchor: 'unix',
            mdUrl: '/md/chaos/install/quickstart.md',
            keywords: ['install', 'chaosengine'],
            text: 'Run install.sh on Unix.',
          },
        ]),
      });
    });

    await page.addInitScript(() => {
      window.sessionStorage.setItem(
        'shafthq.chaos.google_oauth_v1',
        JSON.stringify({
          accessToken: 'ya29.watchdog_proxy_token',
          expiresAt: Date.now() + 3600_000,
          email: 'watchdog@example.com',
          quotaMode: 'user-project',
        }),
      );
      const nativeFetch = window.fetch.bind(window);
      const enc = new TextEncoder();
      window.__pushSseChunk = () => {};
      window.fetch = async (input, init) => {
        const url = typeof input === 'string' ? input : input?.url || '';
        if (url.includes('/api/gemini-proxy') || url.includes('streamGenerateContent')) {
          let controllerRef = null;
          const stream = new ReadableStream({
            start(controller) {
              controllerRef = controller;
              window.__pushSseChunk = (text) => controller.enqueue(enc.encode(text));
            },
          });
          if (init?.signal) {
            init.signal.addEventListener('abort', () => {
              try {
                controllerRef?.error(new DOMException('Aborted', 'AbortError'));
              } catch {
                /* already closed */
              }
            });
          }
          return new Response(stream, {
            status: 200,
            headers: {'Content-Type': 'text/event-stream; charset=utf-8'},
          });
        }
        if (url.includes('/v1beta/models?')) {
          return new Response(
            JSON.stringify({
              models: [
                {
                  name: 'models/gemini-2.5-flash',
                  displayName: 'Gemini 2.5 Flash',
                  supportedGenerationMethods: ['generateContent'],
                  outputTokenLimit: 8192,
                },
              ],
            }),
            {status: 200, headers: {'Content-Type': 'application/json'}},
          );
        }
        return nativeFetch(input, init);
      };
    });
  }

  test('proxy mode skips /chaos-index.json and bounded 40s pre-token watchdog caps reasoning on proxy and BYOK paths (#1311)', async ({page}) => {
    await installWatchdogSseMocks(page);
    await page.addInitScript(() => {
      window.__chaosIndexFetchCount = 0;
      const origFetch = window.fetch.bind(window);
      window.fetch = async (input, init) => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
        if (url.includes('/chaos-index.json')) {
          window.__chaosIndexFetchCount += 1;
        }
        return origFetch(input, init);
      };
    });
    await page.setViewportSize({width: 390, height: 844});
    await page.clock.install();
    await page.goto('/');
    await page.getByRole('button', {name: /Ask Chaos/}).click();
    const dialog = page.getByRole('dialog', {name: /Chaos/});
    const textarea = dialog.getByPlaceholder('Ask Chaos anything...');

    // Proxy path: skips /chaos-index.json; sources & status: reasoning keep status live up to total 40s pre-token cap
    await textarea.fill('Proxy watchdog check');
    await dialog.getByRole('button', {name: 'Send'}).click();
    await expect(dialog.getByText(/Synthesizing with Chaos Shared/)).toBeVisible();
    expect(await page.evaluate(() => window.__chaosIndexFetchCount)).toBe(0);
    await page.clock.runFor(15_000);
    await page.evaluate(() => {
      window.__pushSseChunk('event: sources\ndata: {"sources":[{"ref":"S1","product":"chaosengine","title":"Q","heading":"H","url":"/chaos","mdUrl":"/md/chaos.md"}]}\n\n');
      window.__pushSseChunk('event: status\ndata: {"phase":"reasoning"}\n\n');
    });
    await expect(dialog.getByText(/Reasoning \(Chaos Shared/)).toBeVisible();
    await page.clock.runFor(15_000);
    await page.evaluate(() => {
      window.__pushSseChunk(': keepalive\n\nevent: delta\ndata: {"text":"   "}\n\n');
    });
    await expect(dialog.getByText(/Request timed out waiting for model stream\. Please retry\./)).toHaveCount(0);
    await page.clock.runFor(10_500);
    await expect(dialog.getByText(/Request timed out waiting for model stream\. Please retry\./)).toHaveCount(1);

    // Direct Gemini BYOK path: thought-only and whitespace-only deltas are capped at total 40s pre-token timeout
    await dialog.getByRole('button', {name: 'Chaos settings'}).click();
    await dialog.locator('summary', {hasText: 'Use personal AI Studio key'}).click();
    await dialog.getByPlaceholder('AIza...').fill('AIzaTestByokKey12345');
    await dialog.getByRole('button', {name: 'Connect'}).click();
    await expect(textarea).toBeEnabled();

    await textarea.fill('BYOK watchdog check');
    await dialog.getByRole('button', {name: 'Send'}).click();
    await expect(dialog.getByText(/Synthesizing with Gemini 2\.5 Flash/)).toBeVisible();
    await page.clock.runFor(15_000);
    await page.evaluate(() => {
      window.__pushSseChunk('data: {"candidates":[{"content":{"parts":[{"thought":true,"text":"thinking..."}]}}]}\n\n');
    });
    await expect(dialog.getByText(/Reasoning \(Gemini 2\.5 Flash/)).toBeVisible();
    await page.clock.runFor(15_000);
    await page.evaluate(() => {
      window.__pushSseChunk(': keepalive\n\ndata: {"candidates":[{"content":{"parts":[{"text":"   "}]}}]}\n\n');
    });
    await expect(dialog.getByText(/Request timed out waiting for model stream\. Please retry\./)).toHaveCount(1);
    await page.clock.runFor(10_500);
    await expect(dialog.getByText(/Request timed out waiting for model stream\. Please retry\./)).toHaveCount(2);
  });

  for (const vp of [
    {label: 'mobile', width: 390, height: 844},
    {label: 'desktop', width: 1280, height: 800},
  ]) {
    test(`completed ChaosDock turn renders collapsed deduplicated References (N) dropdown, keyboard-expands, keeps inline [S1] links, and passes WCAG 2.2 AA (${vp.label}) (#1291)`, async ({page}) => {
      await page.addInitScript(() => {
        window.sessionStorage.setItem(
          'shafthq.chaos.google_oauth_v1',
          JSON.stringify({
            accessToken: 'ya29.compact_refs_token',
            expiresAt: Date.now() + 3600_000,
            email: 'refs@example.com',
            quotaMode: 'user-project',
          }),
        );
      });

      await page.route('**/chaos-index.json', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([
            {
              id: 'ce-q1',
              product: 'chaosengine',
              surface: 'cli',
              status: 'current',
              title: 'Quickstart',
              heading: 'Unix Install',
              route: '/chaos/install/quickstart',
              anchor: 'unix',
              mdUrl: '/md/chaos/install/quickstart.md',
              keywords: ['install', 'chaosengine', 'doctor'],
              text: 'Install on Unix via install.sh.',
            },
            {
              id: 'ce-q2',
              product: 'chaosengine',
              surface: 'cli',
              status: 'current',
              title: 'Quickstart',
              heading: 'Windows Install',
              route: '/chaos/install/quickstart',
              anchor: 'windows',
              mdUrl: '/md/chaos/install/quickstart.md',
              keywords: ['install', 'chaosengine', 'doctor'],
              text: 'Install on Windows via install.ps1.',
            },
            {
              id: 'sh-d1',
              product: 'shaft_engine',
              surface: 'cli',
              status: 'current',
              title: 'SHAFT Doctor',
              heading: 'CLI Check',
              route: '/shaft/guides/doctor',
              anchor: 'cli',
              mdUrl: '/md/shaft/guides/doctor.md',
              keywords: ['install', 'chaosengine', 'doctor'],
              text: 'Verify SHAFT environment with shaft-cli doctor.',
            },
          ]),
        });
      });

      await page.route('**/api/gemini-proxy', async (route) => {
        const sse = [
          'event: sources',
          'data: ' +
            JSON.stringify({
              model: 'gemini-4-hydrogen',
              sources: [
                {
                  ref: 'S1',
                  product: 'chaosengine',
                  title: 'Quickstart',
                  heading: 'Unix Install',
                  url: '/chaos/install/quickstart#unix',
                  mdUrl: '/md/chaos/install/quickstart.md',
                },
                {
                  ref: 'S2',
                  product: 'chaosengine',
                  title: 'Quickstart',
                  heading: 'Windows Install',
                  url: '/chaos/install/quickstart#windows',
                  mdUrl: '/md/chaos/install/quickstart.md',
                },
                {
                  ref: 'S3',
                  product: 'shaft_engine',
                  title: 'SHAFT Doctor',
                  heading: 'CLI Check',
                  url: '/shaft/guides/doctor#cli',
                  mdUrl: '/md/shaft/guides/doctor.md',
                },
              ],
            }),
          '',
          'event: delta',
          'data: ' + JSON.stringify({text: 'Install on Unix [S1] or Windows [S2], then check SHAFT [S3].'}),
          '',
          'event: done',
          'data: {"model":"gemini-4-hydrogen","citedRefs":["S1","S2","S3"],"grounded":true}',
          '',
        ].join('\n');
        await route.fulfill({
          status: 200,
          contentType: 'text/event-stream; charset=utf-8',
          body: sse,
        });
      });

      await page.setViewportSize({width: vp.width, height: vp.height});
      await page.goto('/');
      await page.getByRole('button', {name: /Ask Chaos/}).click();
      const dialog = page.getByRole('dialog', {name: /Chaos/});

      await dialog.getByPlaceholder('Ask Chaos anything...').fill('How do I install ChaosEngine and run doctor?');
      await dialog.getByRole('button', {name: 'Send'}).click();

      // Inline [S1] markdown citation remains clickable
      const inlineLink = dialog.getByRole('link', {name: '[S1]', exact: true});
      await expect(inlineLink).toBeVisible();
      await expect(inlineLink).toHaveAttribute('href', '/chaos/install/quickstart#unix');

      // S1 and S2 share /chaos/install/quickstart, so deduplicated count is 2
      const summary = dialog.locator('summary', {hasText: 'References (2)'});
      await expect(summary).toBeVisible();
      const details = summary.locator('..');
      await expect(details).not.toHaveAttribute('open', '');
      await expect(details.locator('ul')).toBeHidden();
      await expect(dialog.getByRole('button', {name: 'Copy as Agent Prompt'})).toBeVisible();

      const collapsedAxe = await new AxeBuilder({page})
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'])
        .analyze();
      expect(collapsedAxe.violations, JSON.stringify(collapsedAxe.violations, null, 2)).toEqual([]);

      // Keyboard Enter expands dropdown and exposes clickable deduplicated links
      await summary.focus();
      await page.keyboard.press('Enter');
      await expect(details).toHaveAttribute('open', '');
      const refLinks = details.locator('ul a');
      await expect(refLinks).toHaveCount(2);
      await expect(refLinks.nth(0)).toHaveText('[S1] ChaosEngine · Quickstart');
      await expect(refLinks.nth(0)).toHaveAttribute('href', '/chaos/install/quickstart#unix');
      await expect(refLinks.nth(1)).toHaveText('[S3] SHAFT · SHAFT Doctor');
      await expect(refLinks.nth(1)).toHaveAttribute('href', '/shaft/guides/doctor#cli');

      const expandedAxe = await new AxeBuilder({page})
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'])
        .analyze();
      expect(expandedAxe.violations, JSON.stringify(expandedAxe.violations, null, 2)).toEqual([]);
    });
  }
});

test('static/_headers Content-Security-Policy loads homepage and opens ChaosDock with zero CSP violations', async ({page}) => {
  const headersRaw = fs.readFileSync(path.join(__dirname, '../../static/_headers'), 'utf8');
  const cspLine = headersRaw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .find((l) => l.toLowerCase().startsWith('content-security-policy:'));
  expect(cspLine, 'static/_headers must declare Content-Security-Policy').toBeTruthy();
  const cspValue = cspLine.slice(cspLine.indexOf(':') + 1).trim();

  const cspViolations = [];
  const {CHAOS_GIS_ENDPOINTS, deriveGeminiProxyUrl} = await import('../../shared/chaos-core.mjs');
  const docusaurusConfigText = fs.readFileSync(path.join(__dirname, '../../docusaurus.config.js'), 'utf8');
  const llmProxyUrl = docusaurusConfigText.match(/https:\/\/[a-z0-9.-]+\.workers\.dev\/api\/llm-proxy/i)?.[0];
  expect(llmProxyUrl, 'docusaurus.config.js must configure Chaos LLM proxy URL').toBeTruthy();
  const geminiProxyUrl = deriveGeminiProxyUrl(llmProxyUrl, '');
  const geminiApiBase = CHAOS_GIS_ENDPOINTS.connect.find((u) => u.endsWith('/v1beta'));
  expect(geminiApiBase, 'CHAOS_GIS_ENDPOINTS.connect must include /v1beta base').toBeTruthy();
  const cspConnectTargets = [
    ...CHAOS_GIS_ENDPOINTS.connect.map((u) =>
      u === geminiApiBase ? `${u}/models?pageSize=100` : u,
    ),
    `${geminiApiBase}/models/gemini-2.5-flash:streamGenerateContent?alt=sse`,
    geminiProxyUrl,
    llmProxyUrl,
  ];
  const allowedHosts = new Set(cspConnectTargets.map((u) => new URL(u).hostname));

  await page.route('**/*', async (route) => {
    const reqUrl = route.request().url();
    if (!reqUrl.startsWith('http://127.0.0.1:') && !reqUrl.startsWith('http://localhost:')) {
      if (allowedHosts.has(new URL(reqUrl).hostname)) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: {'access-control-allow-origin': '*'},
          body: '{}',
        });
        return;
      }
      await route.continue();
      return;
    }
    const response = await route.fetch();
    const contentType = response.headers()['content-type'] || '';
    if (contentType.includes('text/html')) {
      await route.fulfill({
        response,
        headers: {
          ...response.headers(),
          'content-security-policy': cspValue,
        },
      });
      return;
    }
    await route.fulfill({response});
  });

  await page.addInitScript(() => {
    window.__cspViolations = [];
    document.addEventListener('securitypolicyviolation', (ev) => {
      window.__cspViolations.push(`${ev.violatedDirective}:${ev.blockedURI}`);
    });
  });
  page.on('console', (msg) => {
    if (msg.type() === 'error' && /content security policy/i.test(msg.text())) {
      cspViolations.push(msg.text());
    }
  });

  await page.goto('/', {waitUntil: 'domcontentloaded'});
  await expect(page.locator('h1').first()).toBeVisible();
  const launcher = page.locator('button[title*="Ask Chaos"]');
  await expect(launcher).toBeVisible();
  await launcher.click();
  await expect(page.getByRole('dialog')).toBeVisible();

  const fetchResults = await page.evaluate(async (targets) => {
    const out = [];
    for (const url of targets) {
      try {
        const res = await fetch(url);
        out.push(`${url}:${res.status}`);
      } catch (err) {
        out.push(`${url}:BLOCKED:${err.message}`);
      }
    }
    return out;
  }, cspConnectTargets);
  for (const line of fetchResults) {
    expect(line).toMatch(/:200$/);
  }

  const domViolations = await page.evaluate(() => window.__cspViolations || []);
  expect([...domViolations, ...cspViolations]).toEqual([]);
});
