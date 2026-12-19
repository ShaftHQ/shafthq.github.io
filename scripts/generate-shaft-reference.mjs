#!/usr/bin/env node
/**
 * Generates zero-drift Markdown reference pages for all 20 SHAFT.* top-level Java facades
 * across 22 public packages, linking 1-to-1 to https://automatesthq.github.io/shaft/shaft-engine/ JavaDocs.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SIGNALS_PATH = path.join(REPO_ROOT, 'src/data/project-signals.json');
const PROJECT_SIGNALS = JSON.parse(fs.readFileSync(SIGNALS_PATH, 'utf8'));
const PLAYWRIGHT_VERSION = PROJECT_SIGNALS.playwrightVersion || '1.66.0';
const APPIUM_VERSION = PROJECT_SIGNALS.appiumVersion || '11.1.0';
const JAVA_VERSION = PROJECT_SIGNALS.javaVersion || '25';

export const SHAFT_FACADES = [
  { slug: 'web-driver', surfaceKey: 'SHAFT.GUI.WebDriver', facade: 'SHAFT.GUI.WebDriver', pkg: 'com/shaft/driver/SHAFT.GUI.WebDriver.html', surface: 'Web & Mobile', summary: 'Primary W3C WebDriver & BiDi session facade exposing browser(), element(), alert(), touch(), network(), and assertThat()/verifyThat().' },
  { slug: 'playwright', surfaceKey: 'SHAFT.GUI.Playwright', facade: 'SHAFT.GUI.Playwright', pkg: 'com/shaft/driver/SHAFT.GUI.Playwright.html', surface: 'Web (Playwright)', summary: `Playwright ${PLAYWRIGHT_VERSION} backend sharing SHAFT fluent navigation, locator, and Allure 3 reporting contracts.` },
  { slug: 'locator', surfaceKey: 'SHAFT.GUI.Locator', facade: 'SHAFT.GUI.Locator', pkg: 'com/shaft/gui/internal/locator/LocatorBuilder.html', surface: 'Locators', summary: '3-tier ARIA role, accessible name, semantic ID, shadow-DOM, and relative structural locator builder.' },
  { slug: 'browser-actions', surfaceKey: 'SHAFT.GUI.Browser', facade: 'BrowserActions', pkg: 'com/shaft/gui/browser/BrowserActions.html', surface: 'Web', summary: 'Navigation, tabs/windows, cookies, storage, viewport, BiDi network/console capture, and browser assertions.' },
  { slug: 'element-actions', surfaceKey: 'SHAFT.GUI.Element', facade: 'ElementActions', pkg: 'com/shaft/gui/element/ElementActions.html', surface: 'Web & Mobile', summary: 'Auto-synchronized click, type, select, hover, dragAndDrop, clipboard, shadow-DOM, and iframe actions.' },
  { slug: 'touch-actions', surfaceKey: 'SHAFT.GUI.Touch', facade: 'TouchActions', pkg: 'com/shaft/gui/element/TouchActions.html', surface: 'Mobile & Flutter', summary: `Appium ${APPIUM_VERSION} tap, doubleTap, longPress, swipeElementIntoView, pinch, and zoom gestures.` },
  { slug: 'alert-actions', surfaceKey: 'SHAFT.GUI.Alert', facade: 'AlertActions', pkg: 'com/shaft/gui/element/AlertActions.html', surface: 'Web', summary: 'Native JavaScript alert, confirm, and prompt inspection and dismissal.' },
  { slug: 'async-element-actions', surfaceKey: 'SHAFT.GUI.AsyncElement', facade: 'AsyncElementActions', pkg: 'com/shaft/gui/element/AsyncElementActions.html', surface: 'Web', summary: 'Non-blocking parallel DOM actions and event-driven synchronization.' },
  { slug: 'network-actions', surfaceKey: 'SHAFT.GUI.Network', facade: 'NetworkActions', pkg: 'com/shaft/gui/browser/NetworkActions.html', surface: 'Web BiDi', summary: 'BiDi request/response mocking, header injection, HAR capture, and NetworkTransaction assertions.' },
  { slug: 'api', surfaceKey: 'SHAFT.API', facade: 'SHAFT.API', pkg: 'com/shaft/driver/SHAFT.API.html', surface: 'API', summary: 'Fluent REST, GraphQL (GraphQlRequestBuilder), SSE (SseEvent), multipart, OAuth2, and JSON Schema contract assertions.' },
  { slug: 'request-builder', surfaceKey: 'SHAFT.API.RequestBuilder', facade: 'RequestBuilder', pkg: 'com/shaft/api/RequestBuilder.html', surface: 'API', summary: 'Chainable HTTP request configurator with RetryPolicy, headers, query/form params, and cURL evidence.' },
  { slug: 'db', surfaceKey: 'SHAFT.DB', facade: 'SHAFT.DB', pkg: 'com/shaft/db/DatabaseActions.html', surface: 'Database', summary: 'Parameterized JDBC select/insert/update/delete, transactions, snapshots, and ResultSet assertions across Postgres, MySQL, Oracle, SQL Server, Db2, and H2.' },
  { slug: 'cli', surfaceKey: 'SHAFT.CLI', facade: 'SHAFT.CLI', pkg: 'com/shaft/driver/SHAFT.CLI.html', surface: 'CLI & Files', summary: 'Local process and remote SSH command execution plus FileActions for PDF, Excel, CSV, ZIP, and JSON verification.' },
  { slug: 'terminal-actions', surfaceKey: 'SHAFT.CLI.Terminal', facade: 'TerminalActions', pkg: 'com/shaft/cli/TerminalActions.html', surface: 'CLI & SSH', summary: 'Local shell and authenticated SSH session runner with exit-code and stream evidence.' },
  { slug: 'file-actions', surfaceKey: 'SHAFT.CLI.File', facade: 'FileActions', pkg: 'com/shaft/cli/FileActions.html', surface: 'Files', summary: 'Cross-OS file IO, SHA-256 hashing, archive extraction, PDF text extraction, and directory diffs.' },
  { slug: 'validations', surfaceKey: 'SHAFT.Validations', facade: 'SHAFT.Validations', pkg: 'com/shaft/driver/SHAFT.Validations.html', surface: 'Assertions', summary: 'Hard fluent assertions (assertThat) for objects, numbers, strings, collections, files, responses, browsers, and elements with automatic screenshots.' },
  { slug: 'verifications', surfaceKey: 'SHAFT.Verifications', facade: 'SHAFT.Verifications', pkg: 'com/shaft/driver/SHAFT.Validations.html#verifyThat()', surface: 'Soft Assertions', summary: 'Soft fluent verifications (verifyThat) aggregating failures cleanly at test teardown.' },
  { slug: 'test-data', surfaceKey: 'SHAFT.TestData', facade: 'SHAFT.TestData', pkg: 'com/shaft/driver/SHAFT.TestData.html', surface: 'Test Data', summary: 'Typed readers for JSON (JSONPath), YAML, Excel (.xlsx), CSV, and Properties fixtures.' },
  { slug: 'properties', surfaceKey: 'SHAFT.Properties', facade: 'SHAFT.Properties', pkg: 'com/shaft/properties/internal/Properties.html', surface: 'Configuration', summary: 'Strongly typed runtime access and fluent overrides for Platform, Web, Mobile, API, Reporting, Timeouts, Visuals, and Healenium/Heal.' },
  { slug: 'report', surfaceKey: 'SHAFT.Report', facade: 'SHAFT.Report', pkg: 'com/shaft/driver/SHAFT.Report.html', surface: 'Reporting', summary: 'Custom Allure 3.34.1 step logging, attachments, ExecutionSummaryReport v2 annotations, and masked diagnostics.' },
];

export function renderJavaApiIndexMarkdown() {
  const rows = SHAFT_FACADES.map(
    (f) => `| [\`${f.facade}\`](/shaft/reference/java-api/${f.slug}) | ${f.surface} | ${f.summary} | [JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/${f.pkg}) |`,
  ).join('\n');
  return `---
id: index
title: SHAFT Engine — Complete 20-Facade Fluent Java ${JAVA_VERSION} API Guide
description: Complete 20-facade Java ${JAVA_VERSION} API reference for SHAFT Engine linked 1-to-1 to official JavaDocs.
keywords: [SHAFT.GUI.WebDriver, SHAFT.GUI.Playwright, SHAFT.GUI.Locator, SHAFT.API, SHAFT.DB, SHAFT.CLI, SHAFT.Validations]
---

# Complete SHAFT Fluent Java ${JAVA_VERSION} API Reference

| Facade / Entry Point | Surface | Capabilities | Aggregated JavaDoc |
| :--- | :--- | :--- | :--- |
${rows}

## Quick usage example

\`\`\`java
var driver = new SHAFT.GUI.WebDriver();
driver.browser().navigateToURL("https://docs.automatest.org/");
driver.verifyThat().browser().title().contains("Automatest");
driver.quit();
\`\`\`

## Related

- [Properties reference and generator](/shaft/reference/properties/)
- [MCP tools reference](/shaft/reference/mcp-tools)
- [SHAFT CLI reference](/shaft/reference/cli-commands)
`;
}

export function renderFacadeSubpageMarkdown(facadeSpec, surfaceMap = {}) {
  const methods = Array.isArray(surfaceMap[facadeSpec.surfaceKey]) ? surfaceMap[facadeSpec.surfaceKey] : [];
  const methodsSection =
    methods.length > 0
      ? `## Public methods\n\n${methods.map((m) => `- \`${m}()\``).join('\n')}\n\n`
      : '';
  return `---
id: ${facadeSpec.slug}
title: ${facadeSpec.facade} — Java ${JAVA_VERSION} API Reference
description: ${facadeSpec.summary}
keywords: [${facadeSpec.facade}, ${facadeSpec.surface}, Java ${JAVA_VERSION}, SHAFT Engine]
---

# ${facadeSpec.facade}

${facadeSpec.summary}

- **Surface:** ${facadeSpec.surface}
- **JavaDoc:** [${facadeSpec.facade} JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/${facadeSpec.pkg})

${methodsSection}## Usage example

\`\`\`java
// Refer to the official JavaDoc for full fluent signatures on ${facadeSpec.facade}
// https://automatesthq.github.io/shaft/shaft-engine/${facadeSpec.pkg}
\`\`\`

## Related

- [All 20 SHAFT Java facades](/shaft/reference/java-api/)
- [Properties reference](/shaft/reference/properties/)
- [Troubleshooting](/shaft/troubleshooting/)
`;
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isCli) {
  const args = process.argv.slice(2);
  let outDir = path.join(REPO_ROOT, 'docs-shaft/reference/java-api');
  if (args.length > 0) {
    if (args.length !== 2 || args[0] !== '--out' || !args[1] || args[1].startsWith('--')) {
      throw new Error('Usage: node scripts/generate-shaft-reference.mjs [--out <dir>]');
    }
    outDir = path.resolve(args[1]);
  }
  const surfacePath = path.join(REPO_ROOT, 'src/data/user-guide-surface.json');
  if (!fs.existsSync(surfacePath)) {
    throw new Error(`Missing required surface map: ${surfacePath}`);
  }
  const surfaceMap = JSON.parse(fs.readFileSync(surfacePath, 'utf8'));
  if (!surfaceMap || typeof surfaceMap !== 'object' || Array.isArray(surfaceMap) || Object.keys(surfaceMap).length === 0) {
    throw new Error(`Invalid or empty surface map: ${surfacePath}`);
  }
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.md'), renderJavaApiIndexMarkdown(), 'utf8');
  for (const spec of SHAFT_FACADES) {
    fs.writeFileSync(path.join(outDir, `${spec.slug}.md`), renderFacadeSubpageMarkdown(spec, surfaceMap), 'utf8');
  }
  console.log(`Generated ${SHAFT_FACADES.length + 1} Java API reference pages in docs-shaft/reference/java-api/.`);
}
