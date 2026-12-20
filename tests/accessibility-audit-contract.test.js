const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const repoRoot = path.join(__dirname, '..');
const packageJson = require(path.join(repoRoot, 'package.json'));
const agents = fs.readFileSync(path.join(repoRoot, 'AGENTS.md'), 'utf8');
const contributing = fs.readFileSync(path.join(repoRoot, 'CONTRIBUTING.md'), 'utf8');
const siteOperations = fs.readFileSync(
  path.join(repoRoot, 'docs', 'maintainers', 'site-operations.md'),
  'utf8',
);
const prBuild = fs.readFileSync(
  path.join(repoRoot, '.github', 'workflows', 'pr-build.yml'),
  'utf8',
);
const accessibilityAudit = fs.readFileSync(
  path.join(repoRoot, 'tests', 'e2e', 'accessibility.spec.js'),
  'utf8',
);

assert.strictEqual(
  packageJson.devDependencies['@playwright/test'],
  '1.66.0',
  'Playwright Test must be exact so its managed Chromium revision is reproducible.',
);
assert.strictEqual(
  packageJson.devDependencies['@axe-core/playwright'],
  '4.14.1',
  'The Playwright axe adapter must be exact so local and CI audits use the same rules.',
);
assert.strictEqual(
  packageJson.scripts['test:a11y'],
  'playwright test tests/e2e/accessibility.spec.js --project=chromium',
  'The repository must expose one focused accessibility-audit command.',
);
assert.ok(
  !fs.existsSync(path.join(repoRoot, '.mcp.json')),
  'The unsupported a11ymcp browser lifecycle must not remain configured.',
);

for (const [name, contents] of [
  ['AGENTS.md', agents],
  ['CONTRIBUTING.md', contributing],
  ['docs/maintainers/site-operations.md', siteOperations],
]) {
  assert.match(contents, /yarn test:a11y/, `${name} must document the canonical audit command.`);
  assert.doesNotMatch(contents, /a11ymcp|a11y-mcp-server/, `${name} must not direct contributors to the retired MCP path.`);
}

for (const [name, contents] of [
  ['CONTRIBUTING.md', contributing],
  ['docs/maintainers/site-operations.md', siteOperations],
]) {
  assert.match(contents, /Yarn 1\.22\.22/, `${name} must state the repository's supported Yarn version.`);
  assert.match(
    contents,
    /yarn install[\s\S]*yarn playwright install chromium/,
    `${name} must include the one-time Chromium install after dependency installation.`,
  );
}

assert.match(prBuild, /browsers="chromium firefox webkit"/, 'The PR gate must retain cross-browser Chromium, Firefox, and WebKit coverage.');
assert.match(prBuild, /browsers="chromium"/, 'The PR gate must keep Chromium coverage for non-generator PRs.');
assert.match(
  prBuild,
  /if \[ "\$CACHE_HIT" = "true" \]; then\s+yarn playwright install-deps \$browsers\s+else\s+yarn playwright install --with-deps \$browsers\s+fi/,
  'The PR gate must run install-deps on cache hit and install --with-deps on cache miss.',
);
assert.match(
  prBuild,
  /if:\s*steps\.scope\.outputs\.cross_browser == 'true'\s+run:\s*yarn test:project-generator:cross-browser/,
  'The PR gate must gate the cross-browser suite on cross_browser scope.',
);
assert.match(
  prBuild,
  /key:\s*\$\{\{\s*runner\.os\s*\}\}-\$\{\{\s*runner\.arch\s*\}\}-playwright-\$\{\{\s*steps\.scope\.outputs\.cross_browser\s*\}\}-\$\{\{\s*hashFiles\('yarn\.lock'\)\s*\}\}/,
  'The Playwright cache key must scope to OS, arch, cross_browser flag, and yarn.lock.',
);
assert.doesNotMatch(prBuild, /restore-keys:/, 'The Playwright cache must not accumulate stale revisions via restore-keys.');
assert.match(prBuild, /^\s+run:.*tests\/e2e\/accessibility\.spec\.js/m, 'The PR gate must run the canonical accessibility audit.');
assert.match(
  accessibilityAudit,
  /test\.beforeEach[\s\S]*page\.emulateMedia\(\{reducedMotion: 'reduce'\}\)/,
  'The audit must disable reveal animations so axe scans a stable rendered state.',
);

console.log('Accessibility audit contract checks passed.');

(async () => {
  const { pathToFileURL } = require('node:url');
  const { extractThemeStorageKeys } = await import(
    pathToFileURL(path.join(repoRoot, 'scripts', 'a11y-sitewide.mjs')).href,
  );
  const snippet = '<script>window.localStorage.getItem("theme-d4e")</script>';
  assert.deepStrictEqual(extractThemeStorageKeys(snippet), ['theme-d4e']);
  assert.deepStrictEqual(
    extractThemeStorageKeys("var t = window['localStorage'].getItem('theme-shafthq');"),
    ['theme-shafthq'],
  );
  assert.deepStrictEqual(extractThemeStorageKeys("no theme key here"), []);
  assert.deepStrictEqual(extractThemeStorageKeys("no theme key here", {includeDefaultFallback: true}), ['theme']);
  assert.deepStrictEqual(extractThemeStorageKeys(null, {includeDefaultFallback: true}), ['theme']);
  assert.deepStrictEqual(extractThemeStorageKeys(42), []);
  assert.deepStrictEqual(extractThemeStorageKeys(undefined), []);
  assert.deepStrictEqual(extractThemeStorageKeys('', {includeDefaultFallback: true}), ['theme']);
  assert.deepStrictEqual(
    extractThemeStorageKeys("localStorage.getItem('theme-abc')"),
    ['theme-abc'],
  );
  assert.deepStrictEqual(
    extractThemeStorageKeys('localStorage.getItem("theme")'),
    ['theme'],
  );
  assert.deepStrictEqual(
    extractThemeStorageKeys('localStorage.getItem("nottheme")'),
    [],
  );
  console.log('extractThemeStorageKeys checks passed.');
})();
