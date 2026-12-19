import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { EXPLICIT_LEGACY_REDIRECTS, createLegacyRedirects } from '../scripts/legacy-redirects.mjs';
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

  const prevCwd = process.cwd();
  try {
    process.chdir(os.tmpdir());
    assert.ok(loadSnippetsExpansionMap().has('ChaosInstallCommands'));
  } finally {
    process.chdir(prevCwd);
  }

  for (const rel of ['build-chaos-index.mjs', 'build-dual-llms-txt.mjs', 'generate-shaft-reference.mjs']) {
    const scriptPath = fileURLToPath(new URL(`../scripts/${rel}`, import.meta.url));
    const out = execFileSync(process.execPath, [scriptPath], { cwd: os.tmpdir(), encoding: 'utf8' });
    assert.doesNotMatch(out, /\b0 chunks\b|\b0 chaos\b|\b0 shaft\b|\b0 maintainer\b/);
  }
});
