import test from 'node:test';
import assert from 'node:assert/strict';
import { EXPLICIT_LEGACY_REDIRECTS, createLegacyRedirects } from '../scripts/legacy-redirects.mjs';
import { stripMdxImportsForMirror, generateHubLlmsTxt } from '../scripts/build-dual-llms-txt.mjs';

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
