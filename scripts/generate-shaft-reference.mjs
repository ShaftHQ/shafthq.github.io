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
const PLAYWRIGHT_VERSION = PROJECT_SIGNALS.playwrightVersion || '1.66.1';
const APPIUM_VERSION = PROJECT_SIGNALS.appiumVersion || '11.1.0';
const JAVA_VERSION = PROJECT_SIGNALS.javaVersion || '25';
const ALLURE_CLI_VERSION = PROJECT_SIGNALS.allureCliVersion || '3.34.1';

export const SHAFT_FACADES = [
  { slug: 'web-driver', surfaceKey: null, facade: 'SHAFT.GUI.WebDriver', pkg: 'com/shaft/driver/SHAFT.GUI.WebDriver.html', surface: 'Web & Mobile', summary: 'Primary W3C WebDriver & BiDi session facade exposing browser() (incl. browser().network()), element(), alert(), touch(), mobile(), async(), and assertThat()/verifyThat().' },
  { slug: 'playwright', surfaceKey: null, facade: 'SHAFT.GUI.Playwright', pkg: 'com/shaft/driver/SHAFT.GUI.Playwright.html', surface: 'Web (Playwright)', summary: `Playwright ${PLAYWRIGHT_VERSION} backend sharing SHAFT fluent navigation, locator, and Allure 3 reporting contracts.` },
  { slug: 'locator', surfaceKey: 'Locator', facade: 'SHAFT.GUI.Locator', pkg: 'com/shaft/gui/driver/ShaftLocator.html', surface: 'Locators', summary: '3-tier ARIA role, accessible name, semantic ID, shadow-DOM, and relative structural locator builder returning ShaftLocator.' },
  { slug: 'browser-actions', surfaceKey: 'WebDriver.browser', facade: 'BrowserActions', pkg: 'com/shaft/gui/browser/BrowserActions.html', surface: 'Web', summary: 'Navigation, tabs/windows, cookies, storage, viewport, BiDi network/console capture, and browser assertions.' },
  { slug: 'element-actions', surfaceKey: 'WebDriver.element', facade: 'ElementActions', pkg: 'com/shaft/gui/element/ElementActions.html', surface: 'Web & Mobile', summary: 'Auto-synchronized click, type, select, hover, dragAndDrop, clipboard, shadow-DOM, and iframe actions.' },
  { slug: 'touch-actions', surfaceKey: 'WebDriver.touch', facade: 'TouchActions', pkg: 'com/shaft/gui/element/TouchActions.html', surface: 'Mobile & Flutter', summary: `Appium ${APPIUM_VERSION} tap, doubleTap, longTap, performLongPress, swipeElementIntoView, and pinchToZoom gestures.` },
  { slug: 'alert-actions', surfaceKey: 'WebDriver.alert', facade: 'AlertActions', pkg: 'com/shaft/gui/element/AlertActions.html', surface: 'Web', summary: 'Native JavaScript alert, confirm, and prompt inspection and dismissal.' },
  { slug: 'async-element-actions', surfaceKey: 'WebDriver.async', facade: 'AsyncElementActions', pkg: 'com/shaft/gui/element/AsyncElementActions.html', surface: 'Web', summary: 'Non-blocking parallel DOM actions and event-driven synchronization.' },
  { slug: 'network-actions', surfaceKey: 'WebDriver.browser.network', facade: 'NetworkActions', pkg: 'com/shaft/gui/browser/NetworkActions.html', surface: 'Web BiDi', summary: 'BiDi request/response mocking, throttling, blocking, HAR capture, and NetworkTransaction assertions.' },
  { slug: 'api', surfaceKey: 'SHAFT.API', facade: 'SHAFT.API', pkg: 'com/shaft/driver/SHAFT.API.html', surface: 'API', summary: 'Fluent REST, GraphQL (GraphQlRequestBuilder), SSE (SseEvent), multipart, OAuth2, and JSON Schema contract assertions.' },
  { slug: 'request-builder', surfaceKey: 'RequestBuilder', facade: 'RequestBuilder', pkg: 'com/shaft/api/RequestBuilder.html', surface: 'API', summary: 'Chainable HTTP request configurator with RetryPolicy, headers, query/form params, and cURL evidence.' },
  { slug: 'db', surfaceKey: 'SHAFT.DB', facade: 'SHAFT.DB', pkg: 'com/shaft/db/DatabaseActions.html', surface: 'Database', summary: 'Parameterized JDBC select/insert/update/delete queries and ResultSet assertions across Postgres, MySQL, Oracle, SQL Server, Db2, and H2.' },
  { slug: 'cli', surfaceKey: null, facade: 'SHAFT.CLI', pkg: 'com/shaft/driver/SHAFT.CLI.html', surface: 'CLI & Files', summary: 'Local process and remote SSH command execution plus FileActions for PDF, Excel, CSV, ZIP, and JSON verification.' },
  { slug: 'terminal-actions', surfaceKey: 'SHAFT.CLI.Terminal', facade: 'TerminalActions', pkg: 'com/shaft/cli/TerminalActions.html', surface: 'CLI & SSH', summary: 'Local shell and authenticated SSH session runner with exit-code and stream evidence.' },
  { slug: 'file-actions', surfaceKey: 'SHAFT.CLI.File', facade: 'FileActions', pkg: 'com/shaft/cli/FileActions.html', surface: 'Files', summary: 'Cross-OS file IO, SHA-256 hashing, archive extraction, PDF text extraction, and directory diffs.' },
  { slug: 'validations', surfaceKey: 'SHAFT.Validations.assertThat', facade: 'SHAFT.Validations', pkg: 'com/shaft/driver/SHAFT.Validations.html', surface: 'Assertions', summary: 'Hard fluent assertions (assertThat) for objects, numbers, strings, collections, files, responses, browsers, and elements with automatic screenshots.' },
  { slug: 'verifications', surfaceKey: 'SHAFT.Validations.verifyThat', facade: 'SHAFT.Verifications', pkg: 'com/shaft/driver/SHAFT.Validations.html#verifyThat()', surface: 'Soft Assertions', summary: 'Soft fluent verifications (verifyThat) aggregating failures cleanly at test teardown.' },
  { slug: 'test-data', surfaceKey: ['SHAFT.TestData.JSON', 'SHAFT.TestData.YAML', 'SHAFT.TestData.EXCEL', 'SHAFT.TestData.CSV'], facade: 'SHAFT.TestData', pkg: 'com/shaft/driver/SHAFT.TestData.html', surface: 'Test Data', summary: 'Typed readers for JSON (JSONPath), YAML, Excel (.xlsx), CSV, and Properties fixtures.' },
  { slug: 'properties', surfaceKey: null, facade: 'SHAFT.Properties', pkg: 'com/shaft/properties/internal/Properties.html', surface: 'Configuration', summary: 'Strongly typed runtime access and fluent overrides for Platform, Web, Mobile, API, Reporting, Timeouts, Visuals, and Healenium/Heal.' },
  { slug: 'report', surfaceKey: null, facade: 'SHAFT.Report', pkg: 'com/shaft/driver/SHAFT.Report.html', surface: 'Reporting', summary: `Custom Allure ${ALLURE_CLI_VERSION} step logging, attachments, ExecutionSummaryReport v2 annotations, and masked diagnostics.` },
];

const FACADE_EXAMPLES = {
  'web-driver': `var driver = new SHAFT.GUI.WebDriver();
driver.browser().navigateToURL("https://docs.automatest.org/");
driver.assertThat().browser().title().contains("Automatest");
driver.quit();`,
  playwright: `var driver = new SHAFT.GUI.Playwright();
driver.browser().navigateToURL("https://docs.automatest.org/");
driver.assertThat().browser().title().contains("Automatest");
driver.quit();`,
  locator: `var searchBox = SHAFT.GUI.Locator.role("searchbox", "Search");
var driver = new SHAFT.GUI.WebDriver();
driver.browser().navigateToURL("https://docs.automatest.org/");
driver.element().type(searchBox.toBy(), "SHAFT");
driver.quit();`,
  'browser-actions': `var driver = new SHAFT.GUI.WebDriver();
driver.browser().navigateToURL("https://docs.automatest.org/");
driver.browser().captureScreenshot();
driver.quit();`,
  'element-actions': `var driver = new SHAFT.GUI.WebDriver();
driver.browser().navigateToURL("https://docs.automatest.org/");
driver.element().click(By.cssSelector("a"));
driver.quit();`,
  'touch-actions': `// Precondition: requires an active Appium Android or iOS driver session.
var driver = new SHAFT.GUI.WebDriver();
driver.touch().tap(By.id("submit"));
driver.touch().hideNativeKeyboard();
driver.quit();`,
  'alert-actions': `var driver = new SHAFT.GUI.WebDriver();
driver.browser().navigateToURL("data:text/html,<script>alert('SHAFT')</script>");
var message = driver.alert().getAlertText();
driver.alert().acceptAlert();
driver.quit();`,
  'async-element-actions': `var driver = new SHAFT.GUI.WebDriver();
driver.browser().navigateToURL("https://docs.automatest.org/");
driver.async().element().click(By.cssSelector("a")).synchronize();
driver.quit();`,
  'network-actions': `var driver = new SHAFT.GUI.WebDriver();
driver.browser().network().blockUrls("*.analytics.example");
driver.browser().navigateToURL("https://docs.automatest.org/");
driver.quit();`,
  api: `var api = new SHAFT.API("https://httpbin.org");
api.get("/get").addHeader("Accept", "application/json").setTargetStatusCode(200).executeRequest();
api.assertThatResponse().extractedJsonValue("$.url").isEqualTo("https://httpbin.org/get");`,
  'request-builder': `var api = new SHAFT.API("https://httpbin.org");
api.get("/get")
    .addHeader("Accept", "application/json")
    .setTargetStatusCode(200)
    .executeRequest();
api.assertThatResponse().body().contains("httpbin.org");`,
  db: `var db = SHAFT.DB.fromJdbcUrl("jdbc:h2:mem:demo;DB_CLOSE_DELAY=-1", "sa", "");
db.executeDDLStatement("CREATE TABLE users(id INT PRIMARY KEY, name VARCHAR(40))");
db.executeInsertQuery("INSERT INTO users VALUES (1, 'SHAFT')");
var name = db.queryForScalar("SELECT name FROM users WHERE id = 1", String.class);
db.cleanup();`,
  cli: `var output = SHAFT.CLI.terminal().performTerminalCommand("echo shaft-ok");
SHAFT.Validations.assertThat().object(output).contains("shaft-ok");`,
  'terminal-actions': `var result = SHAFT.CLI.terminal().performTerminalCommand("java -version");
SHAFT.Validations.assertThat().object(result).isNotNull();`,
  'file-actions': `var files = SHAFT.CLI.file();
files.createFile("target/", "demo.txt");
var exists = files.doesFileExist("target/demo.txt");
SHAFT.Validations.assertThat().object(exists).isEqualTo(true);`,
  validations: `SHAFT.Validations.assertThat().object("SHAFT Engine").contains("SHAFT");`,
  verifications: `SHAFT.Validations.verifyThat().object("SHAFT Engine").contains("SHAFT");
SHAFT.Validations.verifyThat().number(200).isEqualTo(200);`,
  'test-data': `var json = new SHAFT.TestData.JSON("src/test/resources/testDataFiles/sample.json");
var value = json.getTestData("key");
SHAFT.Validations.assertThat().object(value).isNotNull();`,
  properties: `SHAFT.Properties.web.set().headlessExecution(true);
var target = SHAFT.Properties.web.targetBrowserName();
SHAFT.Validations.assertThat().object(target).isNotNull();`,
  report: `SHAFT.Report.report("Starting verification step");
SHAFT.Report.attach("text/plain", "note", "Generated report artifact");`,
};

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
  const keys = Array.isArray(facadeSpec.surfaceKey)
    ? facadeSpec.surfaceKey
    : facadeSpec.surfaceKey
      ? [facadeSpec.surfaceKey]
      : [];
  const methods = [];
  for (const key of keys) {
    if (Object.keys(surfaceMap).length > 0 && !(key in surfaceMap)) {
      throw new Error(`Unmapped surfaceKey "${key}" for facade ${facadeSpec.facade}`);
    }
    const list = Array.isArray(surfaceMap[key]) ? surfaceMap[key] : [];
    for (const m of list) {
      methods.push(keys.length > 1 ? `${key}.${m}` : m);
    }
  }
  const methodsSection =
    methods.length > 0
      ? `## Public methods\n\n${methods.map((m) => `- \`${m}()\``).join('\n')}\n\n`
      : '';
  const example = FACADE_EXAMPLES[facadeSpec.slug] || `var driver = new SHAFT.GUI.WebDriver();\ndriver.quit();`;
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
${example}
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
  const displayOut = path.relative(REPO_ROOT, outDir) || outDir;
  console.log(`Generated ${SHAFT_FACADES.length + 1} Java API reference pages in ${displayOut}/.`);
}
