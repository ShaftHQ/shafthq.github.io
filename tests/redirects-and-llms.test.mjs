import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { EXPLICIT_LEGACY_REDIRECTS, createLegacyRedirects } from '../scripts/legacy-redirects.mjs';
import { assertNonEmptyChaosIndex } from '../scripts/build-chaos-index.mjs';
import {
  assertNonEmptyCorpora,
  generateHubLlmsTxt,
  loadSnippetsExpansionMap,
  stripMdxImportsForMirror,
} from '../scripts/build-dual-llms-txt.mjs';

test('preserves critical legacy SHAFT slugs and never collides with /SHAFT_ENGINE/ JavaDocs', () => {
  const froms = new Set(EXPLICIT_LEGACY_REDIRECTS.map((r) => r.from));
  assert.ok(froms.has('/docs/reference/configuration/basicConfig3'));
  assert.ok(froms.has('/docs/reference/actions/Validations/Elements'));
  assert.ok(froms.has('/docs/reference/actions/GUI/didYouKnow/Self_Healing_Locators'));
  assert.ok(froms.has('/docs/integrations/browserstack'));
  assert.equal(createLegacyRedirects('/SHAFT_ENGINE/index.html'), undefined);
  assert.deepEqual(createLegacyRedirects('/shaft/guides/database-testing'), ['/docs/guides/database-testing']);
});

test('strips multiline MDX imports cleanly (#823) and emits dual-product llms.txt hub router', () => {
  const mdx = `---\ntitle: Quickstart\n---\nimport {\n  InstallOneLiner,\n  BomSnippet\n} from '@site/src/components/DocSnippets';\n\n# Quickstart\n\n\`\`\`java\nimport com.shaft.driver.SHAFT;\n\`\`\`\n`;
  const clean = stripMdxImportsForMirror(mdx);
  assert.ok(!clean.includes('@site/src/components/DocSnippets'));
  assert.ok(clean.includes('import com.shaft.driver.SHAFT;'), 'Preserves Java imports inside code fences');
  const hub = generateHubLlmsTxt();
  assert.ok(hub.includes('/chaos/llms.txt') && hub.includes('/shaft/llms.txt'));
});

test('build generators resolve repo root independent of cwd and fail closed on empty corpora', () => {
  for (const rel of ['build-dual-llms-txt.mjs', 'build-chaos-index.mjs', 'generate-shaft-reference.mjs']) {
    const src = fs.readFileSync(fileURLToPath(new URL(`../scripts/${rel}`, import.meta.url)), 'utf8');
    assert.doesNotMatch(src, /\bprocess\.cwd\s*\(/, `${rel} must resolve root from import.meta.url`);
  }
  assert.throws(() => assertNonEmptyCorpora([], [{}], [{}]), /Refusing to write empty llms\.txt/);
  assert.throws(() => assertNonEmptyCorpora([{}], [], [{}]), /Refusing to write empty llms\.txt/);
  assert.throws(() => assertNonEmptyCorpora([{}], [{}], []), /Refusing to write empty llms\.txt/);
  assert.throws(() => assertNonEmptyChaosIndex([{ product: 'ecosystem_shared' }]), /chaosengine/);
  assert.throws(() => assertNonEmptyChaosIndex([{ product: 'chaosengine' }, { product: 'ecosystem_shared' }]), /shaft_engine/);
  assert.doesNotThrow(() =>
    assertNonEmptyChaosIndex([
      { product: 'chaosengine' },
      { product: 'shaft_engine' },
      { product: 'ecosystem_shared' },
    ]),
  );

  const prevCwd = process.cwd();
  try {
    process.chdir(os.tmpdir());
    assert.ok(loadSnippetsExpansionMap().has('ChaosInstallCommands'));
  } finally {
    process.chdir(prevCwd);
  }

  const chaosOut = execFileSync(process.execPath, [fileURLToPath(new URL('../scripts/build-chaos-index.mjs', import.meta.url))], {
    cwd: os.tmpdir(),
    encoding: 'utf8',
  });
  assert.match(chaosOut, /Wrote [1-9]\d* chunks to static\/chaos-index\.json/);

  const llmsOut = execFileSync(process.execPath, [fileURLToPath(new URL('../scripts/build-dual-llms-txt.mjs', import.meta.url))], {
    cwd: os.tmpdir(),
    encoding: 'utf8',
  });
  assert.match(llmsOut, /Wrote dual llms\.txt suite \([1-9]\d* chaos, [1-9]\d* shaft, [1-9]\d* maintainer pages\)\./);

  const tmpRefDir = fs.mkdtempSync(path.join(os.tmpdir(), 'shaft-ref-test-'));
  try {
    const refOut = execFileSync(
      process.execPath,
      [fileURLToPath(new URL('../scripts/generate-shaft-reference.mjs', import.meta.url)), '--out', tmpRefDir],
      { cwd: os.tmpdir(), encoding: 'utf8' },
    );
    assert.match(refOut, /Generated [1-9]\d* Java API reference pages/);
    assert.ok(fs.existsSync(path.join(tmpRefDir, 'index.md')));
    const signals = JSON.parse(fs.readFileSync(fileURLToPath(new URL('../src/data/project-signals.json', import.meta.url)), 'utf8'));
    assert.ok(
      fs.readFileSync(path.join(tmpRefDir, 'playwright.md'), 'utf8').includes(`Playwright ${signals.playwrightVersion}`),
      'generated playwright.md must reflect project-signals.json playwrightVersion',
    );
  } finally {
    fs.rmSync(tmpRefDir, { recursive: true, force: true });
  }

  const tmpFallbackRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'llms-fallback-test-'));
  try {
    fs.mkdirSync(path.join(tmpFallbackRoot, 'src', 'data'), { recursive: true });
    fs.writeFileSync(path.join(tmpFallbackRoot, 'src', 'data', 'snippets.json'), '{}', 'utf8');
    fs.writeFileSync(
      path.join(tmpFallbackRoot, 'src', 'data', 'project-signals.json'),
      JSON.stringify({ engineVersion: '10.9.20270101', javaVersion: '27' }),
      'utf8',
    );
    const fallbackReleaseFacts = loadSnippetsExpansionMap(tmpFallbackRoot).get('ReleaseFacts') || '';
    assert.ok(fallbackReleaseFacts.includes('10.9.20270101') && fallbackReleaseFacts.includes('27'));

    // When releases.json exists, corrupt project-signals.json must not be parsed.
    fs.writeFileSync(
      path.join(tmpFallbackRoot, 'src', 'data', 'releases.json'),
      JSON.stringify({ engineVersion: '10.8.20261201', javaVersion: '25', mavenVersion: '3.9' }),
      'utf8',
    );
    fs.writeFileSync(path.join(tmpFallbackRoot, 'src', 'data', 'project-signals.json'), '{not-valid-json', 'utf8');
    const primaryReleaseFacts = loadSnippetsExpansionMap(tmpFallbackRoot).get('ReleaseFacts') || '';
    assert.ok(primaryReleaseFacts.includes('10.8.20261201') && primaryReleaseFacts.includes('25'));
  } finally {
    fs.rmSync(tmpFallbackRoot, { recursive: true, force: true });
  }
});
