import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {planReleaseSync} from '../scripts/sync-shaft-release.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const currentReleases = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/releases.json'), 'utf8'));
const currentSignals = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/project-signals.json'), 'utf8'));
const currentGeneratorCore = fs.readFileSync(path.join(ROOT, 'shared/project-generator-core.mjs'), 'utf8');
const currentChaosCore = fs.readFileSync(path.join(ROOT, 'shared/chaos-core.mjs'), 'utf8');

function mockUpstreamFetch({engineVersion, javaVersion, stars, chaosVersion, terminalVersion, seleniumVersion, playwrightVersion, appiumVersion, javaTag = 'jdk.version', extraProps = ''}) {
  return async (url) => {
    const u = String(url);
    if (u.includes('maven-metadata.xml')) {
      return new Response(`<metadata><versioning><release>${engineVersion}</release></versioning></metadata>`, {status: 200});
    }
    if (u.includes('raw.githubusercontent.com/AutomatestHQ/shaft/main/pom.xml')) {
      return new Response(
        `<project><properties>${extraProps}<${javaTag}>${javaVersion}</${javaTag}><selenium.version>${seleniumVersion}</selenium.version><playwright.version>${playwrightVersion}</playwright.version><appium.version>${appiumVersion}</appium.version></properties></project>`,
        {status: 200},
      );
    }
    if (u.endsWith('/repos/AutomatestHQ/shaft')) {
      return new Response(JSON.stringify({stargazers_count: stars}), {status: 200});
    }
    if (u.includes('/repos/AutomatestHQ/chaos-engine/releases/latest')) {
      return new Response(JSON.stringify({tag_name: `v${chaosVersion}`}), {status: 200});
    }
    if (u.includes('/repos/AutomatestHQ/chaos-terminal/releases/latest')) {
      return new Response(JSON.stringify({tag_name: `v${terminalVersion}`}), {status: 200});
    }
    throw new Error(`Unexpected URL: ${u}`);
  };
}

// 1. Idempotent when upstream matches committed metadata.
{
  const plan = await planReleaseSync({
    currentReleases,
    currentSignals,
    currentGeneratorCore,
    currentChaosCore,
    fetchImpl: mockUpstreamFetch(currentSignals),
    log: () => {},
  });
  assert.equal(plan.changed, false, 'planReleaseSync must report zero diff when metadata is already current');
  assert.deepEqual(plan.changedFiles, []);
}

// 2. Detects upstream release, <jdk.version>, driver, and Chaos prompt bumps cleanly.
{
  const plan = await planReleaseSync({
    currentReleases,
    currentSignals,
    currentGeneratorCore,
    currentChaosCore,
    fetchImpl: mockUpstreamFetch({
      ...currentSignals,
      engineVersion: '10.4.20261224',
      javaVersion: '26',
      chaosVersion: '9.20261231.1',
      seleniumVersion: '4.56.0',
      playwrightVersion: '1.67.0',
      appiumVersion: '11.2.0',
      javaTag: 'jdk.version',
      extraProps: '<java.version>24</java.version><allure.cli.version>3.35.0</allure.cli.version>',
    }),
    log: () => {},
  });
  assert.equal(plan.changed, true);
  assert.equal(plan.nextReleases.engineVersion, '10.4.20261224');
  assert.equal(plan.nextReleases.javaVersion, '26');
  assert.equal(plan.nextSignals.javaVersion, '26');
  assert.equal(plan.nextSignals.seleniumVersion, '4.56.0');
  assert.equal(plan.nextSignals.playwrightVersion, '1.67.0');
  assert.equal(plan.nextSignals.appiumVersion, '11.2.0');
  assert.equal(plan.nextSignals.allureCliVersion, '3.35.0');
  assert.equal(plan.nextSignals.chaosVersion, currentSignals.chaosVersion, 'planReleaseSync nextSignals must match preserved chaosVersion');
  const signalsFile = plan.changedFiles.find((f) => f.path === 'src/data/project-signals.json');
  assert.equal(JSON.parse(signalsFile.content).chaosVersion, currentSignals.chaosVersion, 'sync-shaft-release must preserve chaosVersion until snapshot sync runs');
  assert.deepEqual(
    plan.changedFiles.map((f) => f.path),
    ['src/data/releases.json', 'src/data/project-signals.json', 'shared/project-generator-core.mjs', 'shared/chaos-core.mjs'],
  );
  const coreFile = plan.changedFiles.find((f) => f.path === 'shared/project-generator-core.mjs');
  assert.ok(coreFile.content.includes("export const DEFAULT_SHAFT_VERSION = '10.4.20261224';"));
  assert.ok(coreFile.content.includes("export const DEFAULT_JAVA_VERSION = '26';"));
  assert.ok(coreFile.content.includes("export const SUPPORTED_JAVA_VERSIONS = ['26', '25', '21'];"));
  assert.ok(coreFile.content.includes('image: selenium/hub:4.56.0'));
  assert.ok(coreFile.content.includes('image: selenium/node-chrome:4.56.0'));
  const currentShaftTailMatch = currentGeneratorCore.match(
    /export const SUPPORTED_SHAFT_VERSIONS = \[DEFAULT_SHAFT_VERSION(?:, ([^\]]*))?\];/,
  );
  assert.ok(currentShaftTailMatch, 'shared/project-generator-core.mjs must declare SUPPORTED_SHAFT_VERSIONS');
  const currentShaftTail = [...(currentShaftTailMatch[1] ?? '').matchAll(/'([^']+)'/g)].map((m) => m[1]);
  const expectedPriorShaft = [currentSignals.engineVersion, ...currentShaftTail]
    .filter((v, i, arr) => v && v !== '10.4.20261224' && arr.indexOf(v) === i);
  const expectedShaftList = expectedPriorShaft.length
    ? `[DEFAULT_SHAFT_VERSION, ${expectedPriorShaft.map((v) => `'${v}'`).join(', ')}]`
    : '[DEFAULT_SHAFT_VERSION]';
  assert.ok(
    coreFile.content.includes(`export const SUPPORTED_SHAFT_VERSIONS = ${expectedShaftList};`),
    'SUPPORTED_SHAFT_VERSIONS must prepend the previous default without dropping prior entries',
  );
  const chaosFile = plan.changedFiles.find((f) => f.path === 'shared/chaos-core.mjs');
  assert.ok(chaosFile.content.includes('shaft-bom:10.4.20261224'));
  assert.ok(chaosFile.content.includes('Unified Java 26 & agentic E2E'));
  assert.ok(chaosFile.content.includes('Selenium 4.56.0 BiDi'));
  assert.ok(chaosFile.content.includes('Playwright 1.67.0)'));
  assert.ok(chaosFile.content.includes('Appium 11.2.0 /'));
  assert.ok(chaosFile.content.includes('Allure 3.35.0.'));
}

// 3. Non-numeric <jdk.version> falls through to <java.version>, and <maven.compiler.release> works as fallback.
{
  const planViaJava = await planReleaseSync({
    currentReleases,
    currentSignals,
    currentGeneratorCore,
    currentChaosCore,
    fetchImpl: mockUpstreamFetch({
      ...currentSignals,
      javaVersion: '26',
      javaTag: 'java.version',
      extraProps: '<jdk.version>${revision.jdk}</jdk.version>',
    }),
    log: () => {},
  });
  assert.equal(planViaJava.nextReleases.javaVersion, '26');

  const planViaRelease = await planReleaseSync({
    currentReleases,
    currentSignals,
    currentGeneratorCore,
    currentChaosCore,
    fetchImpl: mockUpstreamFetch({
      ...currentSignals,
      javaVersion: '26',
      javaTag: 'maven.compiler.release',
      extraProps: '<jdk.version>${revision.jdk}</jdk.version>',
    }),
    log: () => {},
  });
  assert.equal(planViaRelease.nextReleases.javaVersion, '26');
}

// 4. SUPPORTED_SHAFT_VERSIONS and SUPPORTED_JAVA_VERSIONS deduplicate cleanly (including target already in tail).
{
  const dupCore = currentGeneratorCore.replace(
    /export const SUPPORTED_SHAFT_VERSIONS = \[[^\]]+\];/,
    `export const SUPPORTED_SHAFT_VERSIONS = [DEFAULT_SHAFT_VERSION, '${currentSignals.engineVersion}', '10.4.20261224', '10.4.20261209'];`,
  );
  const plan = await planReleaseSync({
    currentReleases,
    currentSignals,
    currentGeneratorCore: dupCore,
    fetchImpl: mockUpstreamFetch({...currentSignals, engineVersion: '10.4.20261224', javaVersion: '21'}),
    log: () => {},
  });
  const coreFile = plan.changedFiles.find((f) => f.path === 'shared/project-generator-core.mjs');
  assert.ok(
    coreFile.content.includes(`export const SUPPORTED_SHAFT_VERSIONS = [DEFAULT_SHAFT_VERSION, '${currentSignals.engineVersion}', '10.4.20261209'];`),
    'SUPPORTED_SHAFT_VERSIONS must deduplicate both prevDefault and new default from tail',
  );
  assert.ok(
    coreFile.content.includes("export const SUPPORTED_JAVA_VERSIONS = ['21', '25'];"),
    'SUPPORTED_JAVA_VERSIONS must move an existing non-first JDK version to front without duplication',
  );
}

// 5. Single-fetch POM reuse and XML comment stripping prevent torn reads and commented-tag false matches.
{
  let pomFetchCount = 0;
  const baseFetch = mockUpstreamFetch({
    ...currentSignals,
    javaVersion: '26',
    javaTag: 'jdk.version',
    extraProps: '<!-- <jdk.version>17</jdk.version> <selenium.version>4.0.0</selenium.version> -->',
  });
  const countingFetch = async (url, init) => {
    if (String(url).includes('raw.githubusercontent.com/AutomatestHQ/shaft/main/pom.xml')) {
      pomFetchCount += 1;
    }
    return baseFetch(url, init);
  };
  const plan = await planReleaseSync({
    currentReleases,
    currentSignals,
    currentGeneratorCore,
    currentChaosCore,
    fetchImpl: countingFetch,
    log: () => {},
  });
  assert.equal(pomFetchCount, 1, 'planReleaseSync must fetch SHAFT pom.xml only once per run');
  assert.equal(plan.nextReleases.javaVersion, '26', 'commented-out <jdk.version> must be ignored');
  assert.equal(plan.nextSignals.seleniumVersion, currentSignals.seleniumVersion, 'commented-out <selenium.version> must be ignored');
}

// 6. Multiple uncommented <jdk.version> tags scan past invalid values, and failed POM fetch never re-fetches (no torn read).
{
  const planMultiJdk = await planReleaseSync({
    currentReleases,
    currentSignals,
    currentGeneratorCore,
    currentChaosCore,
    fetchImpl: mockUpstreamFetch({
      ...currentSignals,
      javaVersion: '26',
      javaTag: 'jdk.version',
      extraProps: '<jdk.version>${env.JDK_VERSION}</jdk.version>',
    }),
    log: () => {},
  });
  assert.equal(planMultiJdk.nextReleases.javaVersion, '26', 'must scan past earlier non-numeric <jdk.version> match');

  let failPomCalls = 0;
  const baseSuccess = mockUpstreamFetch({...currentSignals, javaVersion: '26', seleniumVersion: '4.99.0'});
  const recoveredPom = [
    '<!-- <selenium.version>1.2.3</selenium.version> -->',
    '<project>',
    '  <properties>',
    '    <jdk.version>26</jdk.version>',
    '    <selenium.version>4.99.0</selenium.version>',
    '  </properties>',
    '</project>',
  ].join('\n');
  const failThenRecoverFetch = async (url, init) => {
    if (String(url).includes('raw.githubusercontent.com/AutomatestHQ/shaft/main/pom.xml')) {
      failPomCalls += 1;
      if (failPomCalls === 1) return new Response('unavailable', {status: 503});
      return new Response(recoveredPom, {status: 200});
    }
    return baseSuccess(url, init);
  };
  const planFailedPom = await planReleaseSync({
    currentReleases,
    currentSignals,
    currentGeneratorCore,
    currentChaosCore,
    fetchImpl: failThenRecoverFetch,
    log: () => {},
  });
  assert.equal(failPomCalls, 1, 'failed SHAFT pom.xml fetch must not trigger a second fetch inside resolveSignals');
  assert.equal(planFailedPom.nextReleases.javaVersion, currentReleases.javaVersion);
  assert.equal(planFailedPom.nextSignals.seleniumVersion, currentSignals.seleniumVersion);
}

// 7. D20-A (#1578): release-sync.yml owns repository_dispatch [shaft-engine-release],
// runs generate:properties-catalog --sync-mdx, stages all 4 release/properties artifacts,
// arms auto-merge, and deploy.yml no longer runs transient uncommitted repository_dispatch deploys.
{
  const releaseSyncYml = fs.readFileSync(path.join(ROOT, '.github/workflows/release-sync.yml'), 'utf8');
  assert.match(releaseSyncYml, /repository_dispatch:\r?\n\s+types:\s*\[shaft-engine-release\]/, 'release-sync.yml must trigger on repository_dispatch [shaft-engine-release] (#1578)');
  assert.match(releaseSyncYml, /repository:\s*AutomatestHQ\/shaft/, 'release-sync.yml must checkout AutomatestHQ/shaft properties sources');
  assert.match(releaseSyncYml, /yarn generate:properties-catalog --sync-mdx/, 'release-sync.yml must run yarn generate:properties-catalog --sync-mdx');
  assert.ok(releaseSyncYml.includes('src/data/properties-catalog.json'), 'release-sync.yml must stage src/data/properties-catalog.json');
  assert.ok(releaseSyncYml.includes('docs-shaft/reference/properties/PropertiesList.mdx'), 'release-sync.yml must stage docs-shaft/reference/properties/PropertiesList.mdx');
  assert.match(releaseSyncYml, /gh pr merge --auto --merge --match-head-commit/, 'release-sync.yml must arm auto-merge on the sync PR');

  const deployYml = fs.readFileSync(path.join(ROOT, '.github/workflows/deploy.yml'), 'utf8');
  assert.doesNotMatch(deployYml, /repository_dispatch:\r?\n\s+types:\s*\[shaft-engine-release\]/, 'deploy.yml must not handle shaft-engine-release transiently without committing (D20-A / #1578)');
}

// 8. #1579: execution-dashboard.mdx documents 10.1.20270101 declarative schema, LocalMobileLifecycle, and mail.smtp.* fallbacks.
{
  const dashboardMdx = fs.readFileSync(path.join(ROOT, 'docs-shaft/guides/execution-dashboard.mdx'), 'utf8');
  for (const requiredToken of [
    'mobile:',
    'LocalMobileLifecycle',
    'hasPrebuiltWda',
    'cleanupOrphanAppiumSessions',
    'scutil --proxy',
    'services:',
    'HttpSessionRefreshHook',
    'http-session-refresh',
    'presets:',
    'overview:',
    'overview.docs',
    'secrets:',
    'postRunRestorePaths',
    'targets:',
    'ios-local:',
    'DefaultExecutionPlanBuilder',
    'testParameter',
    'testFilter',
    'TransientSuiteXmlBuilder',
    'ReportMailer',
    'mail.smtp.host',
    'mail.smtp.port',
    'mail.smtp.user',
    'mail.smtp.password',
    'mail.from',
    'mail.to',
  ]) {
    assert.ok(dashboardMdx.includes(requiredToken), `execution-dashboard.mdx must document ${requiredToken} (#1579)`);
  }
}

console.log('Release sync contract tests passed.');
