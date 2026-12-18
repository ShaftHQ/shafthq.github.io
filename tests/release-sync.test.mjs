import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {planReleaseSync} from '../scripts/sync-shaft-release.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const currentReleases = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/releases.json'), 'utf8'));
const currentSignals = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/project-signals.json'), 'utf8'));
const currentGeneratorCore = fs.readFileSync(path.join(ROOT, 'shared/project-generator-core.mjs'), 'utf8');

function mockUpstreamFetch({engineVersion, javaVersion, stars, chaosVersion, terminalVersion, seleniumVersion, playwrightVersion, appiumVersion}) {
  return async (url) => {
    const u = String(url);
    if (u.includes('maven-metadata.xml')) {
      return new Response(`<metadata><versioning><release>${engineVersion}</release></versioning></metadata>`, {status: 200});
    }
    if (u.includes('raw.githubusercontent.com/AutomatestHQ/shaft/main/pom.xml')) {
      return new Response(
        `<project><properties><java.version>${javaVersion}</java.version><selenium.version>${seleniumVersion}</selenium.version><playwright.version>${playwrightVersion}</playwright.version><appium.version>${appiumVersion}</appium.version></properties></project>`,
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
    fetchImpl: mockUpstreamFetch(currentSignals),
    log: () => {},
  });
  assert.equal(plan.changed, false, 'planReleaseSync must report zero diff when metadata is already current');
  assert.deepEqual(plan.changedFiles, []);
}

// 2. Detects upstream release bump cleanly.
{
  const plan = await planReleaseSync({
    currentReleases,
    currentSignals,
    currentGeneratorCore,
    fetchImpl: mockUpstreamFetch({
      ...currentSignals,
      engineVersion: '10.4.20261224',
      seleniumVersion: '4.56.0',
    }),
    log: () => {},
  });
  assert.equal(plan.changed, true);
  assert.equal(plan.nextReleases.engineVersion, '10.4.20261224');
  assert.equal(plan.nextSignals.seleniumVersion, '4.56.0');
  assert.deepEqual(
    plan.changedFiles.map((f) => f.path),
    ['src/data/releases.json', 'src/data/project-signals.json', 'shared/project-generator-core.mjs'],
  );
  const coreFile = plan.changedFiles.find((f) => f.path === 'shared/project-generator-core.mjs');
  assert.ok(coreFile.content.includes("export const DEFAULT_SHAFT_VERSION = '10.4.20261224';"));
}

console.log('Release sync contract tests passed.');
