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
  BYTE_CAP_BYTES,
  HUB_H1,
  SITE_URL,
  TOKEN_BUDGETS,
  assertNonEmptyCorpora,
  buildArtifacts,
  collectCorpusDocs,
  estimateTokenCount,
  extractHeadings,
  generateDocsMapMd,
  generateHubLlmsTxt,
  classifyCompanionDocs,
  loadSnippetsExpansionMap,
  scanForSecretsAndLocalPaths,
  stripMdxImportsForMirror,
  validateBudget,
  validateHubSchema,
  validateUrlsAndAnchors,
  verifyStaticArtifacts,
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

test('classifies ChaosControl, ChaosTerminal, and ChaosCut pages out of the ChaosEngine hub bucket', () => {
  const classified = classifyCompanionDocs([
    {route: '/chaos/install/quickstart', title: 'Quickstart'},
    {route: '/chaos/guides/live-desktop-runbooks', title: 'Live desktop and voice setup runbooks'},
    {route: '/chaos/guides/chaosterminal', title: 'ChaosTerminal operator guide'},
    {route: '/chaos/guides/chaoscut', title: 'ChaosCut operator guide'},
  ]);
  assert.equal(classified.chaosEngine.length, 1);
  assert.equal(classified.control[0].route, '/chaos/guides/live-desktop-runbooks');
  assert.equal(classified.terminal[0].route, '/chaos/guides/chaosterminal');
  assert.equal(classified.cut[0].route, '/chaos/guides/chaoscut');
});

test('llms.txt v2 hub schema, product sections, byte cap, and token budgets', () => {
  const mkDoc = (route, title) => ({
    route,
    title,
    description: `${title} description`,
    htmlUrl: `${SITE_URL}${route}`,
    mdUrl: `${SITE_URL}/md${route}.md`,
    headings: [],
  });
  const hub = generateHubLlmsTxt({
    shaftDocs: [mkDoc('/shaft/sample', 'Sample SHAFT')],
    chaosDocs: [mkDoc('/chaos/sample', 'Sample Chaos')],
    controlDocs: [mkDoc('/control/sample', 'Sample Control')],
    terminalDocs: [mkDoc('/terminal/sample', 'Sample Terminal')],
    cutDocs: [mkDoc('/cut/sample', 'Sample Cut')],
    maintainerDocs: [mkDoc('/docs/maintainers/ci', 'CI Guide')],
  });
  assert.doesNotThrow(() => validateHubSchema(hub));
  for (const h2 of ['## SHAFT', '## ChaosEngine', '## ChaosControl', '## ChaosTerminal', '## ChaosCut', '## Shared Guides, CI & Releases']) {
    assert.ok(hub.includes(h2), `Missing section ${h2}`);
  }

  // Missing / wrong H1, duplicate H1, missing blockquote, >6 bullets, non-canonical / duplicate URLs.
  assert.throws(() => validateHubSchema('# Wrong Title\n\n> Summary.\n\n- [x](https://docs.automatest.org/chaos/llms.txt)\n'), /Invalid hub H1/);
  assert.throws(() => validateHubSchema(`${hub}\n# Extra H1\n`), /exactly 1 H1/);
  assert.throws(() => validateHubSchema(`${HUB_H1}\n\nNo blockquote here.\n`), /blockquote/);
  const sevenBullets = [
    HUB_H1,
    '',
    '> Summary.',
    '',
    '- b1',
    '- b2',
    '- b3',
    '- b4',
    '- b5',
    '- b6',
    '- b7',
    '',
  ].join('\n');
  assert.throws(() => validateHubSchema(sevenBullets), /1\.\.6 bullets/);
  assert.throws(() => validateHubSchema(hub.replace('/docs_map.md', '/docs_map_missing.md')), /missing required canonical link/);
  assert.throws(() => validateHubSchema(`${hub}\n- [dup](${SITE_URL}/docs_map.md/)\n`), /Duplicate URL/);
  assert.throws(() => validateHubSchema(`${hub}\n- [bad](http://docs.automatest.org/x)\n`), /Non-canonical URL/);
  assert.throws(() => validateHubSchema(`${hub}\n- [bad](https://localhost:3000/x)\n`), /Non-canonical URL/);
  assert.throws(() => validateHubSchema(`${hub}\n- [bad](./relative.md)\n`), /Non-canonical URL/);

  // Token estimator and byte-cap / token-budget overflow gates.
  assert.equal(estimateTokenCount('a'.repeat(7)), 2);
  assert.equal(estimateTokenCount('a'.repeat(8)), 3);
  assert.throws(() => validateBudget('root', 'x'.repeat(BYTE_CAP_BYTES + 1), 100000, 1), /byte cap/);
  assert.throws(() => validateBudget('root', 'x'.repeat(TOKEN_BUDGETS.root * 4), TOKEN_BUDGETS.root, 1), /Token budget exceeded/);
  assert.throws(() => validateBudget('chaos', 'x'.repeat(TOKEN_BUDGETS.chaos * 4), TOKEN_BUDGETS.chaos, 1), /Token budget exceeded/);
  assert.throws(() => validateBudget('shaft', 'x'.repeat(TOKEN_BUDGETS.shaft * 4), TOKEN_BUDGETS.shaft, 1), /Token budget exceeded/);
  const ok = validateBudget('root', 'hello', TOKEN_BUDGETS.root, 1);
  assert.equal(ok.bytes, 5);
  assert.equal(ok.estTokens, 2);
  assert.equal(ok.pages, 1);
});

test('collectCorpusDocs excludes draft, unlisted, archive, superpowers, and underscore paths', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'llms-filter-test-'));
  try {
    const base = path.join(tmpDir, 'docs-sample');
    fs.mkdirSync(path.join(base, 'archive'), { recursive: true });
    fs.mkdirSync(path.join(base, 'superpowers'), { recursive: true });
    fs.mkdirSync(path.join(base, '_internal'), { recursive: true });
    fs.writeFileSync(path.join(base, 'published.md'), '---\ntitle: Published\n---\n\n## Hello\n', 'utf8');
    fs.writeFileSync(path.join(base, 'draft.md'), '---\ntitle: Draft\ndraft: true\n---\n\n## Nope\n', 'utf8');
    fs.writeFileSync(path.join(base, 'unlisted.md'), '---\ntitle: Unlisted\nunlisted: true\n---\n\n## Nope\n', 'utf8');
    fs.writeFileSync(path.join(base, '_partial.md'), '---\ntitle: Partial\n---\n', 'utf8');
    fs.writeFileSync(path.join(base, 'archive', 'old.md'), '---\ntitle: Old\n---\n', 'utf8');
    fs.writeFileSync(path.join(base, 'superpowers', 'plan.md'), '---\ntitle: Plan\n---\n', 'utf8');
    fs.writeFileSync(path.join(base, '_internal', 'note.md'), '---\ntitle: Note\n---\n', 'utf8');
    const docs = collectCorpusDocs(tmpDir, 'docs-sample', '/sample');
    assert.deepEqual(docs.map((d) => d.route), ['/sample/published']);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('extractHeadings skips # comments inside backtick and tilde fences and validates anchors', () => {
  const md = [
    '---',
    'title: Fence Test',
    '---',
    '',
    '## Real Heading',
    '',
    '```bash',
    '## not a heading in backticks',
    '~~~',
    '### still inside backtick fence',
    '```',
    '',
    '~~~yaml',
    '## not a heading in tildes',
    '```',
    '### still inside tilde fence',
    '~~~',
    '',
    '````markdown',
    '```',
    '## still inside 4-backtick fence',
    '```',
    '````',
    '',
    '### Custom Anchor {/* #custom-id */}',
    '### Duplicate',
    '### Duplicate',
    '### Markdown `{#not-id}` `code` **Bold**',
    '### Alt Anchor {#alt-id}',
    '',
  ].join('\n');
  const headings = extractHeadings(md);
  assert.deepEqual(
    headings.map((h) => [h.level, h.slug]),
    [
      [2, 'real-heading'],
      [3, 'custom-id'],
      [3, 'duplicate'],
      [3, 'duplicate-1'],
      [3, 'markdown-not-id-code-bold'],
      [3, 'alt-id'],
    ],
  );

  const doc = {
    title: 'Fence Test',
    htmlUrl: `${SITE_URL}/chaos/fence`,
    mdUrl: `${SITE_URL}/md/chaos/fence.md`,
    headings,
  };
  const mapMd = generateDocsMapMd([doc]);
  assert.ok(mapMd.includes(`${SITE_URL}/chaos/fence#real-heading`));
  assert.ok(mapMd.includes(`${SITE_URL}/chaos/fence#custom-id`));
  assert.ok(!mapMd.includes('not-a-heading'));
  assert.doesNotThrow(() => validateUrlsAndAnchors({ 'docs_map.md': mapMd }, [doc]));
  assert.throws(
    () => validateUrlsAndAnchors({ 'docs_map.md': `- [dead](${SITE_URL}/chaos/fence#does-not-exist)\n` }, [doc]),
    /Dead anchor/,
  );
  assert.throws(
    () => validateUrlsAndAnchors({ 'llms.txt': `- [dead](${SITE_URL}/chaos/missing)\n` }, [doc]),
    /Dead route URL/,
  );
});

test('hygiene gate rejects secrets, non-allowlisted emails, and local paths while permitting doc placeholders', () => {
  assert.doesNotThrow(() =>
    scanForSecretsAndLocalPaths('alice@example.com test@shaft.io /home/runner/work/data/file.txt', 'clean.md'),
  );
  assert.throws(() => scanForSecretsAndLocalPaths(`ghp_${'a'.repeat(24)}`, 'leak.md'), /github-token/);
  assert.throws(() => scanForSecretsAndLocalPaths(`github_pat_${'A1_'.repeat(10)}`, 'leak.md'), /github-pat/);
  assert.throws(() => scanForSecretsAndLocalPaths(`sk-${'b'.repeat(24)}`, 'leak.md'), /api-sk-key/);
  assert.throws(() => scanForSecretsAndLocalPaths('AKIA1234567890ABCDEF', 'leak.md'), /aws-access-key/);
  assert.throws(() => scanForSecretsAndLocalPaths('-----BEGIN RSA PRIVATE KEY-----', 'leak.md'), /private-key/);
  assert.throws(() => scanForSecretsAndLocalPaths('person@real-company.io', 'pii.md'), /non-allowlisted email/);
  assert.throws(() => scanForSecretsAndLocalPaths('/Users/mohab/secret.txt', 'path.md'), /local path/);
  assert.throws(() => scanForSecretsAndLocalPaths('/home/mohab/.ssh/id_rsa', 'path.md'), /local path/);
  assert.throws(() => scanForSecretsAndLocalPaths('C:\\Users\\mohab\\notes.txt', 'path.md'), /local path/);
});

test('--check mode enforces LF-only byte-for-byte determinism and fails on drift or missing artifact', () => {
  const { artifacts } = buildArtifacts();
  for (const [name, content] of Object.entries(artifacts)) {
    assert.ok(!content.includes('\r'), `${name} must be LF-only`);
  }
  const tmpStatic = fs.mkdtempSync(path.join(os.tmpdir(), 'llms-check-test-'));
  try {
    assert.throws(() => verifyStaticArtifacts(tmpStatic, artifacts), /missing:/);
    for (const [rel, content] of Object.entries(artifacts)) {
      const target = path.join(tmpStatic, rel);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, content, 'utf8');
    }
    assert.doesNotThrow(() => verifyStaticArtifacts(tmpStatic, artifacts));

    fs.writeFileSync(path.join(tmpStatic, 'llms.txt'), artifacts['llms.txt'].replace(/\n/g, '\r\n'), 'utf8');
    assert.throws(() => verifyStaticArtifacts(tmpStatic, artifacts), /crlf: llms\.txt/);

    fs.writeFileSync(path.join(tmpStatic, 'docs_map.md'), `${artifacts['docs_map.md']}\nextra\n`, 'utf8');
    fs.writeFileSync(path.join(tmpStatic, 'llms.txt'), artifacts['llms.txt'], 'utf8');
    assert.throws(() => verifyStaticArtifacts(tmpStatic, artifacts), /drift: docs_map\.md/);
  } finally {
    fs.rmSync(tmpStatic, { recursive: true, force: true });
  }

  const checkOut = execFileSync(process.execPath, [fileURLToPath(new URL('../scripts/build-dual-llms-txt.mjs', import.meta.url)), '--check'], {
    cwd: os.tmpdir(),
    encoding: 'utf8',
  });
  assert.match(checkOut, /llms-budget: root bytes=\d+ estTokens=\d+/);
  assert.match(checkOut, /llms\.txt check passed/);
});
