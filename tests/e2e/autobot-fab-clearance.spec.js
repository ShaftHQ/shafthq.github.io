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

  test('Google OAuth sign-in discovers user quota project, lists available Gemini models, and streams from user quota', async ({context, page}) => {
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
        body: JSON.stringify({email: 'engineer@example.com'}),
      });
    });

    await page.route('https://cloudresourcemanager.googleapis.com/v1/projects**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          projects: [
            {projectId: 'gen-lang-client-424242', name: 'Generative Language Client', lifecycleState: 'ACTIVE'},
          ],
        }),
      });
    });

    await page.route('https://generativelanguage.googleapis.com/v1beta/models?pageSize=100', async (route) => {
      capturedHeaders.push(route.request().headers());
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          models: [
            {
              name: 'models/gemini-3-flash',
              displayName: 'Gemini 3 Flash',
              supportedGenerationMethods: ['generateContent'],
              outputTokenLimit: 65536,
              thinking: true,
            },
            {
              name: 'models/gemini-2.5-pro',
              displayName: 'Gemini 2.5 Pro',
              supportedGenerationMethods: ['generateContent'],
              outputTokenLimit: 65536,
              thinking: true,
            },
            {
              name: 'models/gemini-embedding-001',
              displayName: 'Gemini Embedding',
              supportedGenerationMethods: ['embedContent'],
            },
          ],
        }),
      });
    });

    await page.route('https://generativelanguage.googleapis.com/v1beta/models/*:streamGenerateContent**', async (route) => {
      capturedUrls.push(route.request().url());
      capturedHeaders.push(route.request().headers());
      const sse = [
        'data: ' + JSON.stringify({candidates: [{content: {parts: [{thought: true, text: 'hidden thought'}]}}]}),
        '',
        'data: ' + JSON.stringify({candidates: [{content: {parts: [{text: 'Install ChaosEngine with `install.sh` [S1]. <script>window.__xss=1</script>'}]}}]}),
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
    await expect(dialog.getByText(/engineer@example\.com/)).toBeVisible();

    const modelSelect = dialog.getByLabel('Available Gemini models', {exact: true});
    await expect(modelSelect).toHaveValue('gemini-3-flash');
    const optionValues = await modelSelect.locator('option').evaluateAll((opts) => opts.map((o) => o.value));
    expect(optionValues).toEqual(['gemini-3-flash', 'gemini-2.5-pro']);

    await modelSelect.selectOption('gemini-2.5-pro');
    await dialog.getByPlaceholder(/Ask gemini-2\.5-pro/).fill('How do I install ChaosEngine?');
    await dialog.getByRole('button', {name: 'Send'}).click();

    await expect(dialog.locator('code', {hasText: 'install.sh'})).toBeVisible();
    await expect(dialog.getByRole('link', {name: '[S1]', exact: true})).toBeVisible();
    expect(await page.evaluate(() => window.__xss)).toBeUndefined();
    expect(await dialog.locator('script').count()).toBe(0);

    await dialog.getByRole('button', {name: 'Copy as Agent Prompt'}).click();
    await expect(dialog.getByRole('button', {name: 'Copied'})).toBeVisible();
    await expect(dialog.getByText('Copied agent prompt to clipboard.')).toBeAttached();

    expect(capturedUrls[0]).toContain('/models/gemini-2.5-pro:streamGenerateContent');
    for (const h of capturedHeaders) {
      expect(h.authorization).toBe('Bearer ya29.mock_user_oauth_token');
      expect(h['x-goog-user-project']).toBe('gen-lang-client-424242');
    }

    const {violations} = await new AxeBuilder({page})
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'])
      .analyze();
    expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);

    await dialog.getByRole('button', {name: 'Change project'}).click();
    const projectInput = dialog.getByPlaceholder('gen-lang-client-0123456789');
    await expect(projectInput).toBeVisible();
    await projectInput.fill('');
    await dialog.getByRole('button', {name: 'Cancel project'}).click();
    await expect(projectInput).toBeHidden();
    await expect(dialog.getByText(/gen-lang-client-424242/)).toBeVisible();
    await expect(dialog.getByPlaceholder(/Ask gemini-2\.5-pro/)).toBeEnabled();

    await dialog.getByRole('button', {name: 'Clear conversation'}).click();
    await expect(dialog.locator('code', {hasText: 'install.sh'})).toBeHidden();

    await dialog.getByRole('button', {name: 'Sign out'}).click();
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
    await expect(dialog.getByText(/Google AI Studio \(Personal Quota\)/)).toBeVisible();

    const storedLeak = await page.evaluate((k) => {
      const localDump = JSON.stringify(Object.entries(window.localStorage));
      const sessionDump = JSON.stringify(Object.entries(window.sessionStorage));
      return localDump.includes(k) || sessionDump.includes(k);
    }, testKey);
    expect(storedLeak).toBe(false);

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

    await expect(dialog.getByText(/xAI Grok \(Volatile Session Key\)/)).toBeVisible();
    const modelSelect = dialog.getByLabel('Available Grok models', {exact: true});
    await expect(modelSelect).toHaveValue('grok-4');

    const {violations} = await new AxeBuilder({page})
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'])
      .analyze();
    expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);

    await dialog.getByPlaceholder(/Ask grok-4/).fill('How do I run doctor?');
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

    await dialog.getByRole('button', {name: 'Sign out'}).click();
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
    await expect(dialog.getByText(/recovered@example\.com/)).toBeVisible();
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
    await expect(dialog.getByText(/csp@example\.com/)).toBeVisible();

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

    await dialog.getByRole('button', {name: 'Sign out'}).click();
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
});
