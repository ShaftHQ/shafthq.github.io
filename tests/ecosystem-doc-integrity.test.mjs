// SPDX-License-Identifier: MIT
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  findConcatenatedBrandNamesInProse,
  validateEcosystemDocIntegrity,
} from '../scripts/check-ecosystem-doc-integrity.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('findConcatenatedBrandNamesInProse catches concatenated prose names while preserving code and URLs', () => {
  const sample = [
    '---',
    'title: ChaosEngine Overview',
    '---',
    '',
    'Install `ChaosEngine` and ``ChaosControl`` from https://github.com/AutomatestHQ/chaos-engine.',
    '```bash',
    'echo ChaosHub ChaosControl ChaosTerminal ChaosCut',
    '```',
    'Run Chaos Engine with Chaos Control, Chaos Terminal, Chaos Cut, Chaos Hub, and Chaos VR.',
    'Bad prose: ChaosHub and ChaosControl should be spaced.',
  ].join('\n');

  const hits = findConcatenatedBrandNamesInProse(sample);
  assert.deepEqual(hits, [
    { line: 10, match: 'ChaosHub' },
    { line: 10, match: 'ChaosControl' },
  ]);
});

test('validateEcosystemDocIntegrity fails closed on broken sidebar, missing image, missing width/height, and concatenated prose', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'eco-doc-integrity-'));
  try {
    fs.mkdirSync(path.join(tmp, 'docs-chaos'), { recursive: true });
    fs.mkdirSync(path.join(tmp, 'docs-shaft'), { recursive: true });
    fs.mkdirSync(path.join(tmp, 'src/data'), { recursive: true });
    fs.mkdirSync(path.join(tmp, 'static/img/brand'), { recursive: true });

    fs.writeFileSync(path.join(tmp, 'sidebarsChaos.js'), "module.exports = { main: ['ok', 'missing-doc'] };\n");
    fs.writeFileSync(path.join(tmp, 'sidebarsShaft.js'), "module.exports = { main: ['index'] };\n");
    fs.writeFileSync(
      path.join(tmp, 'docs-chaos/ok.mdx'),
      '---\ntitle: OK\n---\n\nChaosHub prose leak and <img src="/img/missing.svg" alt="x" />\n',
    );
    fs.writeFileSync(path.join(tmp, 'docs-shaft/index.mdx'), '---\ntitle: SHAFT\n---\n\nClean.\n');
    fs.writeFileSync(path.join(tmp, 'src/data/snippets.json'), JSON.stringify({ chaosEngineInstall: {}, firstRunCommand: {} }));
    fs.writeFileSync(path.join(tmp, 'src/data/project-signals.json'), JSON.stringify({ engineVersion: '10.0', javaVersion: '25' }));
    fs.writeFileSync(path.join(tmp, 'src/data/releases.json'), JSON.stringify({ engineVersion: '10.0', javaVersion: '25', mavenVersion: '3.9' }));
    fs.writeFileSync(path.join(tmp, 'static/img/brand/chaosvr-lockup-light.svg'), '<svg><rect fill="#005596"/></svg>');
    fs.writeFileSync(path.join(tmp, 'static/img/brand/chaosvr-lockup-dark.svg'), '<svg><unclosed></svg>');

    const res = validateEcosystemDocIntegrity(tmp);
    assert.ok(res.errors.some((e) => e.includes('missing-doc')), `Expected missing sidebar error, got: ${res.errors}`);
    assert.ok(res.errors.some((e) => e.includes('missing explicit positive width/height')), `Expected Zero-CLS img error, got: ${res.errors}`);
    assert.ok(res.errors.some((e) => e.includes('/img/missing.svg')), `Expected missing image error, got: ${res.errors}`);
    assert.ok(res.errors.some((e) => e.includes('ChaosHub')), `Expected concatenated brand error, got: ${res.errors}`);
    assert.ok(res.errors.some((e) => e.includes('chaosvr-symbol-primary.svg')), `Expected Green Lantern asset error, got: ${res.errors}`);
    assert.ok(res.errors.some((e) => e.includes('#005596')), `Expected #005596 rejection error, got: ${res.errors}`);
    assert.ok(res.errors.some((e) => e.includes('invalid XML')), `Expected invalid XML rejection error, got: ${res.errors}`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('live repository passes full ecosystem documentation integrity check with 0 errors', () => {
  const res = validateEcosystemDocIntegrity(ROOT);
  assert.ok(res.checkedDocs >= 250, `Expected >= 250 docs checked, got ${res.checkedDocs}`);
  assert.ok(res.checkedSidebarIds >= 150, `Expected >= 150 sidebar items checked, got ${res.checkedSidebarIds}`);
  assert.deepEqual(res.errors, [], `Integrity errors:\n${res.errors.join('\n')}`);
});
