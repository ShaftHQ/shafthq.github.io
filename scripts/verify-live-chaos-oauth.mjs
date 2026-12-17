#!/usr/bin/env node
// Headless Playwright verifier for ChaosDock Google Identity Services (GIS) OAuth 2.0 (#1247).
//
// Usage:
//   yarn verify:live-oauth
//   node scripts/verify-live-chaos-oauth.mjs [--base https://docs.automatest.org/] [--mock-gis]
import {chromium} from '@playwright/test';
import {pathToFileURL} from 'node:url';
import {allowlistedDocsBase} from './run-shaft-tests.mjs';

export const DEFAULT_LIVE_OAUTH_TARGETS = [
  'https://docs.automatest.org/',
  'https://shafthq.github.io/',
];

const GIS_CLIENT_URL = 'https://accounts.google.com/gsi/client';
const EXPECTED_PROVIDERS = ['Gemini', 'OpenAI', 'Claude', 'Grok'];

export function parseVerifyLiveOAuthArgs(argv = [], env = process.env) {
  const bases = [];
  let mockGis = false;
  let executablePath = (env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || '').trim() || undefined;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--base') {
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) throw new Error('--base requires a URL value');
      bases.push(allowlistedDocsBase(next));
      i += 1;
    } else if (arg.startsWith('--base=')) {
      bases.push(allowlistedDocsBase(arg.slice('--base='.length)));
    } else if (arg === '--mock-gis') {
      mockGis = true;
    } else if (arg === '--executable-path') {
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) throw new Error('--executable-path requires a file path');
      executablePath = next;
      i += 1;
    } else {
      throw new Error(`Unknown flag: ${arg}`);
    }
  }

  if (bases.length === 0) {
    if (env.SHAFT_DOCS_BASE_URL) {
      bases.push(allowlistedDocsBase(env.SHAFT_DOCS_BASE_URL));
    } else {
      for (const target of DEFAULT_LIVE_OAUTH_TARGETS) {
        bases.push(allowlistedDocsBase(target));
      }
    }
  }

  return {targets: [...new Set(bases)], mockGis, executablePath};
}

export async function verifyChaosOAuthTarget(browser, rawBaseUrl, options = {}) {
  const baseUrl = allowlistedDocsBase(rawBaseUrl);
  const {mockGis = false, seedClientId = '', clearStoredClientId = false} = options;
  const context = await browser.newContext({reducedMotion: 'reduce'});
  const page = await context.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  const gsiStatuses = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('response', (res) => {
    if (res.url().startsWith(GIS_CLIENT_URL)) gsiStatuses.push(res.status());
  });

  await page.addInitScript(
    ({seededId, shouldClear}) => {
      window.__chaosCspViolations = [];
      document.addEventListener('securitypolicyviolation', (event) => {
        window.__chaosCspViolations.push(`${event.violatedDirective}:${event.blockedURI}`);
      });
      // Prevent detached Google popup windows in headless verification while allowing GIS initTokenClient to execute.
      window.open = () => null;
      if (shouldClear) {
        window.localStorage.removeItem('shafthq.chaos.google_client_id_v1');
      } else if (seededId) {
        window.localStorage.setItem('shafthq.chaos.google_client_id_v1', seededId);
      }
    },
    {seededId: seedClientId, shouldClear: clearStoredClientId},
  );

  if (mockGis) {
    await page.route(GIS_CLIENT_URL, async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/javascript',
        body: `window.google = { accounts: { oauth2: { initTokenClient(cfg) { return { requestAccessToken() { if (cfg.error_callback) cfg.error_callback({ type: 'popup_closed' }); } }; } } } };`,
      });
    });
  }

  try {
    const response = await page.goto(baseUrl, {waitUntil: 'load', timeout: 30_000});
    const httpStatus = response ? response.status() : 0;
    if (httpStatus < 200 || httpStatus >= 400) {
      throw new Error(`Expected HTTP 2xx/3xx from ${baseUrl}, received ${httpStatus}`);
    }

    const launcher = page.getByRole('button', {name: /Ask Chaos/i});
    await launcher.waitFor({state: 'visible', timeout: 15_000});
    await launcher.click();

    const dialog = page.getByRole('dialog', {name: /Chaos/i});
    await dialog.waitFor({state: 'visible', timeout: 10_000});

    const providerGroup = dialog.getByRole('group', {name: 'AI provider'});
    for (const label of EXPECTED_PROVIDERS) {
      const pill = providerGroup.getByRole('button', {name: label, exact: true});
      if (!(await pill.isVisible())) {
        throw new Error(`Missing ChaosDock provider pill "${label}" on ${baseUrl}`);
      }
    }
    const geminiPressed = await providerGroup
      .getByRole('button', {name: 'Gemini', exact: true})
      .getAttribute('aria-pressed');
    if (geminiPressed !== 'true') {
      throw new Error(`Expected Gemini provider tab to be selected by default on ${baseUrl}`);
    }

    const unconfiguredAlertCount = await dialog
      .getByText('Site Google OAuth Client ID is not configured yet.')
      .count();
    if (unconfiguredAlertCount !== 0) {
      throw new Error(`Site Google OAuth Client ID is not configured on ${baseUrl}`);
    }

    const signInBtn = dialog.getByRole('button', {name: 'Sign in with Google'});
    const signInVisible = await signInBtn.isVisible();
    const signInEnabled = signInVisible ? await signInBtn.isEnabled() : false;
    if (!signInVisible || !signInEnabled) {
      throw new Error(`Sign in with Google button is missing or disabled on ${baseUrl}`);
    }

    await signInBtn.click();
    await page.waitForFunction(
      (gisSrc) =>
        Boolean(
          document.querySelector(`script[src="${gisSrc}"][data-loaded="1"]`) &&
            typeof window.google?.accounts?.oauth2?.initTokenClient === 'function',
        ),
      GIS_CLIENT_URL,
      {timeout: 15_000},
    );

    const blockerAlertCount = await dialog
      .getByText(/Unable to load Google Identity Services/i)
      .count();
    if (blockerAlertCount !== 0) {
      throw new Error(`Google Identity Services blocker fallback alert fired on ${baseUrl}`);
    }
    if (!gsiStatuses.includes(200)) {
      throw new Error(`Expected HTTP 200 from ${GIS_CLIENT_URL}, observed [${gsiStatuses.join(', ')}]`);
    }

    const cspViolations = await page.evaluate(() => window.__chaosCspViolations || []);
    if (cspViolations.length > 0) {
      throw new Error(`CSP violations on ${baseUrl}: ${cspViolations.join('; ')}`);
    }
    if (pageErrors.length > 0) {
      throw new Error(`Uncaught page errors on ${baseUrl}: ${pageErrors.join('; ')}`);
    }
    if (consoleErrors.length > 0) {
      throw new Error(`Console errors on ${baseUrl}: ${consoleErrors.join('; ')}`);
    }

    return {
      ok: true,
      target: baseUrl,
      finalUrl: page.url(),
      httpStatus,
      providersVerified: EXPECTED_PROVIDERS,
      signInVisible,
      signInEnabled,
      unconfiguredAlertCount,
      gsiLoaded: true,
      gsiStatuses,
      cspViolations,
      consoleErrors,
      pageErrors,
    };
  } finally {
    await context.close();
  }
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun) {
  const {targets, mockGis, executablePath} = parseVerifyLiveOAuthArgs(process.argv.slice(2));
  const launchOptions = executablePath
    ? {executablePath, args: ['--no-sandbox', '--disable-dev-shm-usage']}
    : {};
  const browser = await chromium.launch(launchOptions);
  try {
    const results = [];
    for (const target of targets) {
      results.push(await verifyChaosOAuthTarget(browser, target, {mockGis}));
    }
    process.stdout.write(`${JSON.stringify({ok: true, verifiedAt: new Date().toISOString(), results}, null, 2)}\n`);
  } catch (error) {
    process.stderr.write(`verify-live-chaos-oauth failed: ${error?.message || error}\n`);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
}
