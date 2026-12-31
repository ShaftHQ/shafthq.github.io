const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const repoRoot = path.join(__dirname, '..');
const runner = fs.readFileSync(path.join(repoRoot, 'scripts', 'run-shaft-tests.mjs'), 'utf8');
const homepage = fs.readFileSync(path.join(repoRoot, 'tests', 'e2e', 'homepage.spec.js'), 'utf8');
const prBuild = fs.readFileSync(path.join(repoRoot, '.github', 'workflows', 'pr-build.yml'), 'utf8');

assert.match(
  runner,
  /from 'cross-spawn'/,
  'SHAFT test commands must use cross-spawn so Windows .cmd launchers receive literal argument arrays.',
);
assert.doesNotMatch(
  runner,
  /node:child_process|cmd\.exe/,
  'SHAFT test commands must not forward environment-derived arguments through a command shell.',
);
assert.strictEqual(
  (runner.match(/shell: false/g) ?? []).length,
  2,
  'Both the server and Maven command must explicitly disable shell interpretation.',
);
assert.match(
  runner,
  /'-Dallure\.automaticallyOpen=false'/,
  'Headless Maven verification must explicitly prevent Allure from opening a GUI.',
);
assert.ok(
  homepage.includes('/^https:\\/\\/join\\.slack\\.com\\/t\\/shaft-engine\\/.+$/'),
  'The Slack CTA assertion must anchor both ends of the trusted invite URL.',
);
assert.match(
  prBuild,
  /^permissions:\r?\n {2}contents: read$/m,
  'The PR build workflow must explicitly grant only read access to repository contents.',
);
assert.match(
  prBuild,
  /^\s+run: yarn test:security$/m,
  'The PR build must run the security regression before building the site.',
);
assert.match(
  prBuild,
  /^ {6}- name: Homepage contract\r?\n {8}run: yarn test:homepage$/m,
  'The PR build must run the homepage contract unconditionally before building the site.',
);

function compareSemver(left, right) {
  const a = left.split('.').map((part) => Number(part));
  const b = right.split('.').map((part) => Number(part));
  const width = Math.max(a.length, b.length);
  for (let index = 0; index < width; index += 1) {
    const delta = (a[index] || 0) - (b[index] || 0);
    if (delta !== 0) {
      return delta;
    }
  }
  return 0;
}

function lockedPackages(lockText, name) {
  const entries = [];
  const blocks = lockText.split(/\n(?=\S)/);
  for (const block of blocks) {
    const header = block.slice(0, block.indexOf('\n') === -1 ? block.length : block.indexOf('\n'));
    const requests = header.split(',').map((part) => part.trim().replace(/^"|"$/g, ''));
    if (!requests.some((request) => request === name || request.startsWith(`${name}@`))) {
      continue;
    }
    const version = block.match(/\n  version "([^"]+)"/);
    assert.ok(version, `yarn.lock entry for ${name} must record an installed version`);
    entries.push({ requests, version: version[1] });
  }
  assert.ok(entries.length > 0, `yarn.lock must install ${name}`);
  return entries;
}

const lockText = fs.readFileSync(path.join(repoRoot, 'yarn.lock'), 'utf8');
const packageJson = JSON.parse(fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf8'));
const qsFloor = '6.16.1';
for (const pin of [packageJson.resolutions.qs, packageJson.overrides.qs]) {
  const floor = String(pin).replace(/^[^\d]*/, '');
  assert.ok(
    compareSemver(floor, qsFloor) >= 0,
    `qs pin ${pin} must be at least ${qsFloor}`,
  );
}
for (const entry of lockedPackages(lockText, 'qs')) {
  assert.ok(
    compareSemver(entry.version, qsFloor) >= 0,
    `installed qs ${entry.version} (${entry.requests.join(', ')}) must be >= ${qsFloor}`,
  );
  console.log(`qs ${entry.version} >= ${qsFloor}`);
}
const serializeFloor = '7.1.3';
for (const pin of [
  packageJson.resolutions['serialize-javascript'],
  packageJson.overrides['serialize-javascript'],
]) {
  const floor = String(pin).replace(/^[^\d]*/, '');
  assert.ok(
    compareSemver(floor, serializeFloor) >= 0,
    `serialize-javascript pin ${pin} must be at least ${serializeFloor}`,
  );
}
for (const entry of lockedPackages(lockText, 'serialize-javascript')) {
  assert.ok(
    compareSemver(entry.version, serializeFloor) >= 0,
    `installed serialize-javascript ${entry.version} (${entry.requests.join(', ')}) must be >= ${serializeFloor}`,
  );
  console.log(`serialize-javascript ${entry.version} >= ${serializeFloor}`);
}
const katexFloor = '0.18.2';
for (const entry of lockedPackages(lockText, 'katex')) {
  assert.ok(
    compareSemver(entry.version, katexFloor) >= 0,
    `installed katex ${entry.version} (${entry.requests.join(', ')}) must be >= ${katexFloor}`,
  );
  console.log(`katex ${entry.version} >= ${katexFloor}`);
}
for (const entry of lockedPackages(lockText, 'postcss-selector-parser')) {
  const major = Number(entry.version.split('.')[0]);
  const floor = major === 6 ? '6.1.3' : major === 7 ? '7.1.3' : null;
  assert.ok(floor, `unexpected postcss-selector-parser major in ${entry.version}`);
  assert.ok(
    compareSemver(entry.version, floor) >= 0,
    `installed postcss-selector-parser ${entry.version} (${entry.requests.join(', ')}) must be >= ${floor}`,
  );
  console.log(`postcss-selector-parser ${entry.version} >= ${floor}`);
}

const websocketDriverFloor = '0.8.3';
for (const pin of [
  packageJson.resolutions['websocket-driver'],
  packageJson.overrides['websocket-driver'],
]) {
  const floor = String(pin).replace(/^[^\d]*/, '');
  assert.ok(
    compareSemver(floor, websocketDriverFloor) >= 0,
    `websocket-driver pin ${pin} must be at least ${websocketDriverFloor}`,
  );
}
for (const entry of lockedPackages(lockText, 'websocket-driver')) {
  assert.ok(
    compareSemver(entry.version, websocketDriverFloor) >= 0,
    `installed websocket-driver ${entry.version} (${entry.requests.join(', ')}) must be >= ${websocketDriverFloor}`,
  );
  console.log(`websocket-driver ${entry.version} >= ${websocketDriverFloor}`);
}

const crossSpawnFloor = '7.1.1';
for (const pin of [
  packageJson.resolutions['**/execa/cross-spawn'],
  packageJson.overrides.execa['cross-spawn'],
]) {
  const floor = String(pin).replace(/^[^\d]*/, '');
  assert.ok(
    compareSemver(floor, crossSpawnFloor) >= 0,
    `cross-spawn pin ${pin} must be at least ${crossSpawnFloor}`,
  );
}
for (const entry of lockedPackages(lockText, 'cross-spawn')) {
  assert.ok(
    compareSemver(entry.version, crossSpawnFloor) >= 0,
    `installed cross-spawn ${entry.version} (${entry.requests.join(', ')}) must be >= ${crossSpawnFloor}`,
  );
  console.log(`cross-spawn ${entry.version} >= ${crossSpawnFloor}`);
}

const cssWhatFloor = '8.1.0';
for (const pin of [packageJson.resolutions['css-what'], packageJson.overrides['css-what']]) {
  const floor = String(pin).replace(/^[^\d]*/, '');
  assert.ok(
    compareSemver(floor, cssWhatFloor) >= 0,
    `css-what pin ${pin} must be at least ${cssWhatFloor}`,
  );
}
for (const entry of lockedPackages(lockText, 'css-what')) {
  assert.ok(
    compareSemver(entry.version, cssWhatFloor) >= 0,
    `installed css-what ${entry.version} (${entry.requests.join(', ')}) must be >= ${cssWhatFloor}`,
  );
  console.log(`css-what ${entry.version} >= ${cssWhatFloor}`);
}

assert.strictEqual(
  fs.existsSync(path.join(repoRoot, 'yarn.lock')) && fs.statSync(path.join(repoRoot, 'yarn.lock')).size > 0,
  true,
  'yarn.lock must exist and be non-empty as the single canonical lockfile (#1535).',
);
for (const forbiddenLockfile of [
  'package-lock.json',
  'npm-shrinkwrap.json',
  'pnpm-lock.yaml',
  'bun.lockb',
  'bun.lock',
]) {
  assert.strictEqual(
    fs.existsSync(path.join(repoRoot, forbiddenLockfile)),
    false,
    `yarn.lock is the single canonical lockfile; ${forbiddenLockfile} must not exist (#825/#1514/#1535).`,
  );
}
for (const [pkg, minFloor] of [
  ['minimatch', '3.1.4'],
  ['node-forge', '1.4.4'],
  ['parse5', '8.1.1'],
  ['es-toolkit', '1.54.0'],
  ['mermaid', '12.3.0'],
]) {
  assert.ok(packageJson.resolutions?.[pkg], `package.json resolutions must pin ${pkg} (#1535)`);
  assert.ok(packageJson.overrides?.[pkg], `package.json overrides must pin ${pkg} (#1535)`);
  for (const pin of [packageJson.resolutions[pkg], packageJson.overrides[pkg]]) {
    const floor = String(pin).replace(/^[^\d]*/, '');
    assert.ok(
      compareSemver(floor, minFloor) >= 0,
      `${pkg} pin ${pin} must be at least ${minFloor}`,
    );
  }
  for (const entry of lockedPackages(lockText, pkg)) {
    assert.ok(
      compareSemver(entry.version, minFloor) >= 0,
      `installed ${pkg} ${entry.version} (${entry.requests.join(', ')}) must be >= ${minFloor}`,
    );
  }
}
assert.match(
  prBuild,
  /run:\s*yarn test:web-budgets --verify-synthetic-fail/,
  'pr-build.yml must run the deterministic primary JS gzip budget gate with synthetic over-budget verification (#1535).',
);
const upstreamProbeWorkflowPath = path.join(repoRoot, '.github', 'workflows', 'upstream-dependency-probe.yml');
assert.strictEqual(
  fs.existsSync(upstreamProbeWorkflowPath),
  true,
  'Scheduled upstream dependency compatibility probe workflow must exist (#1535).',
);
const upstreamProbeWorkflow = fs.readFileSync(upstreamProbeWorkflowPath, 'utf8');
assert.match(
  upstreamProbeWorkflow,
  /^permissions:\r?\n {2}contents: read$/m,
  'upstream-dependency-probe.yml must enforce least-privilege contents: read permissions (#1535).',
);
assert.match(
  upstreamProbeWorkflow,
  /node scripts\/probe-upstream-compat\.mjs/,
  'upstream-dependency-probe.yml must execute scripts/probe-upstream-compat.mjs (#1535).',
);
assert.match(
  fs.readFileSync(path.join(repoRoot, 'docusaurus.config.js'), 'utf8'),
  /future:\s*\{\s*v4:\s*true\s*,\s*faster:\s*true\s*\}/,
  'docusaurus.config.js must keep future.faster enabled so production HTML minification uses @swc/html rather than vulnerable html-minifier-terser (#1514).',
);
// Upstream-blocked domutils alerts (#322-#326, #330 in #1514): cheerio / cheerio-select
// depend on domutils 3.x `.isTag` exports removed in ESM-only domutils@4.x, so forcing
// a domutils@4 override breaks the Docusaurus blog plugin at runtime. Guard that no broken
// resolution/override (top-level or scoped) is forced while domutils < 4 remains in yarn.lock.
function hasNestedOverrideKey(obj, targetKey) {
  if (!obj || typeof obj !== 'object') return false;
  for (const [key, val] of Object.entries(obj)) {
    const segments = key.split(/[/>]/).map((seg) => {
      const trimmed = seg.trim();
      const atIdx = trimmed.indexOf('@', 1);
      return atIdx > 0 ? trimmed.slice(0, atIdx) : trimmed;
    });
    if (key === targetKey || segments.includes(targetKey)) return true;
    if (val && typeof val === 'object' && hasNestedOverrideKey(val, targetKey)) return true;
  }
  return false;
}
assert.strictEqual(
  hasNestedOverrideKey(packageJson.resolutions, 'domutils'),
  false,
  'Do not force an incompatible domutils@4 resolution while Docusaurus/cheerio require domutils 3.x (#1514).',
);
assert.strictEqual(
  hasNestedOverrideKey(packageJson.overrides, 'domutils'),
  false,
  'Do not force an incompatible domutils@4 override while Docusaurus/cheerio require domutils 3.x (#1514).',
);
if (/^"?domutils@/m.test(lockText)) {
  for (const entry of lockedPackages(lockText, 'domutils')) {
    assert.ok(
      Number(entry.version.split('.')[0]) < 4,
      `installed domutils ${entry.version} must stay < 4 while Docusaurus/cheerio require domutils 3.x (#1514).`,
    );
  }
}
assert.match(
  packageJson.scripts['test:security'],
  /scripts\/check-private-ip-leaks\.mjs/,
  'test:security must execute the private IP leak guard before building the site (#1509).',
);
assert.match(
  prBuild,
  /node scripts\/check-private-ip-leaks\.mjs --build-dir build/,
  'pr-build.yml must run the post-build private IP boundary firewall on build/ (#1516).',
);
assert.match(
  fs.readFileSync(path.join(repoRoot, '.github', 'workflows', 'deploy.yml'), 'utf8'),
  /node scripts\/check-private-ip-leaks\.mjs --build-dir build/,
  'deploy.yml must run the post-build private IP boundary firewall before publishing to gh-pages (#1516).',
);

const tinypoolFloor = '2.1.2';
for (const pin of [packageJson.resolutions.tinypool, packageJson.overrides.tinypool]) {
  const floor = String(pin).replace(/^[^\d]*/, '');
  assert.ok(
    compareSemver(floor, tinypoolFloor) >= 0,
    `tinypool pin ${pin} must be at least ${tinypoolFloor}`,
  );
}
for (const entry of lockedPackages(lockText, 'tinypool')) {
  assert.ok(
    compareSemver(entry.version, tinypoolFloor) >= 0,
    `installed tinypool ${entry.version} (${entry.requests.join(', ')}) must be >= ${tinypoolFloor}`,
  );
  console.log(`tinypool ${entry.version} >= ${tinypoolFloor}`);
}

const docusaurusConfigText = fs.readFileSync(path.join(repoRoot, 'docusaurus.config.js'), 'utf8');
const chaosSessionText = fs.readFileSync(
  path.join(repoRoot, 'src', 'components', 'Chaos', 'useChaosGoogleSession.ts'),
  'utf8',
);
const chaosDockText = fs.readFileSync(
  path.join(repoRoot, 'src', 'components', 'Chaos', 'ChaosDock.tsx'),
  'utf8',
);
const liveOauthVerifierText = fs.readFileSync(
  path.join(repoRoot, 'scripts', 'verify-live-chaos-oauth.mjs'),
  'utf8',
);
const deployWorkflowText = fs.readFileSync(
  path.join(repoRoot, '.github', 'workflows', 'deploy.yml'),
  'utf8',
);
const a11yNightlyWorkflowText = fs.readFileSync(
  path.join(repoRoot, '.github', 'workflows', 'a11y-nightly.yml'),
  'utf8',
);
const updateSitemapWorkflowText = fs.readFileSync(
  path.join(repoRoot, '.github', 'workflows', 'update-sitemap.yml'),
  'utf8',
);
const workerText = fs.readFileSync(path.join(repoRoot, 'worker', 'index.js'), 'utf8');

const nonPlaceholderOAuthSources = (
  docusaurusConfigText +
  chaosSessionText +
  chaosDockText +
  liveOauthVerifierText
).replace(/1234567890-abc\.apps\.googleusercontent\.com/g, '');
assert.doesNotMatch(
  nonPlaceholderOAuthSources,
  /\b\d{6,}-[a-z0-9_-]+\.apps\.googleusercontent\.com|GOCSPX-/i,
  'Site config, ChaosDock source, and live verifier must never hardcode Google OAuth client IDs or client secrets (#1247).',
);
for (const [workflowName, workflowText] of [
  ['deploy.yml', deployWorkflowText],
  ['pr-build.yml', prBuild],
  ['a11y-nightly.yml', a11yNightlyWorkflowText],
  ['update-sitemap.yml', updateSitemapWorkflowText],
]) {
  assert.match(
    workflowText,
    /GOOGLE_OAUTH_CLIENT_ID:\s*\$\{\{\s*vars\.GOOGLE_OAUTH_CLIENT_ID\s*\}\}/,
    `${workflowName} must wire GOOGLE_OAUTH_CLIENT_ID via GitHub Actions vars, never secrets (#1247).`,
  );
  assert.match(
    workflowText,
    /GOOGLE_OAUTH_QUOTA_MODE:\s*\$\{\{\s*vars\.GOOGLE_OAUTH_QUOTA_MODE\s*\}\}/,
    `${workflowName} must wire GOOGLE_OAUTH_QUOTA_MODE via GitHub Actions vars (#1247).`,
  );
  assert.doesNotMatch(
    workflowText,
    /secrets\.GOOGLE_OAUTH_CLIENT_ID|GOOGLE_OAUTH_CLIENT_SECRET/,
    `${workflowName} must never wire public GIS client IDs via secrets or expose client_secret (#1247).`,
  );
}
assert.doesNotMatch(
  chaosSessionText + chaosDockText + workerText,
  /\bconsole\.(?:log|info|warn|error|debug)\(/,
  'ChaosDock session and Worker proxy code must never log OAuth tokens or BYOK API keys to console (#1247).',
);
assert.doesNotMatch(
  chaosSessionText,
  /localStorage\s*,\s*STORE_(?:OAUTH|APIKEY)/,
  'ChaosDock OAuth tokens must stay strictly in sessionStorage (#1247).',
);
assert.doesNotMatch(
  chaosSessionText,
  /generative-language\.(?:retriever|peruserquota)|cloudplatformprojects\.readonly/,
  'ChaosDock Sign in with Google must request only non-sensitive identity scopes (openid email profile).',
);
assert.doesNotMatch(
  chaosSessionText.replace(/writeStore\(window\.sessionStorage,\s*STORE_APIKEY,\s*''\)/g, ''),
  /writeStore\([^)]*(?:STORE_APIKEY|volatileKeys)|(?:localStorage|sessionStorage)\.setItem\([^)]*(?:apikey|volatile)/i,
  'Multi-provider BYOK API keys must stay strictly in volatile JavaScript heap memory and never be persisted to Web Storage.',
);

const cspSourcesToCheck = [
  ['docusaurus.config.js', docusaurusConfigText],
  ['src/theme/Root.tsx', fs.readFileSync(path.join(repoRoot, 'src', 'theme', 'Root.tsx'), 'utf8')],
  ['worker/index.js', workerText],
];
const headersFile = path.join(repoRoot, 'static', '_headers');
assert.ok(fs.existsSync(headersFile), 'static/_headers must exist for Cloudflare mirror security headers');
cspSourcesToCheck.push(['static/_headers', fs.readFileSync(headersFile, 'utf8')]);

(async () => {
  const { validateCspAllowsChaosGis } = await import('../shared/chaos-core.mjs');
  for (const [label, source] of cspSourcesToCheck) {
    if (label === 'static/_headers') {
      const headerMatches = [...source.matchAll(/^\s*Content-Security-Policy\s*:\s*([^\r\n]+)/gim)];
      assert.ok(headerMatches.length > 0, 'static/_headers must declare at least one Content-Security-Policy header');
      for (const headerMatch of headerMatches) {
        const policy = headerMatch[1].trim();
        assert.ok(policy.includes('default-src'), 'static/_headers CSP capture must not truncate at quotes');
        const validation = validateCspAllowsChaosGis(policy);
        assert.ok(
          validation.ok,
          `${label} Content-Security-Policy blocks ChaosDock GIS origins: ${JSON.stringify(validation.missing)}`,
        );
      }
      continue;
    }
    const matches = source.matchAll(/Content-Security-Policy\s*:\s*([^\r\n]+)|Content-Security-Policy[^"'`\n]*["'`]([^"'`]+)["'`]/gi);
    for (const match of matches) {
      const policy = (match[1] || match[2] || '').trim();
      const validation = validateCspAllowsChaosGis(policy);
      assert.ok(
        validation.ok,
        `${label} Content-Security-Policy blocks ChaosDock GIS origins: ${JSON.stringify(validation.missing)}`,
      );
    }
  }
  console.log('Security regression checks passed.');
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
