import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const ROOT = path.resolve(import.meta.dirname, '..');

test('cross-portal-surfaces.json matches live repository paths and pinned signal keys', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/cross-portal-surfaces.json'), 'utf8'));
  const signalsPath = path.join(ROOT, manifest.signalsSourceOfTruth);
  assert.equal(manifest.signalsSourceOfTruth, 'src/data/project-signals.json');
  assert.equal(fs.existsSync(signalsPath), true, 'signalsSourceOfTruth must exist');

  const signals = JSON.parse(fs.readFileSync(signalsPath, 'utf8'));
  for (const field of manifest.pinnedSignalFields) {
    assert.ok(signals[field] !== undefined && signals[field] !== null && signals[field] !== '', `Missing signal field: ${field}`);
  }
  assert.match(signals.playwrightVersion, /^1\.66\.1$/);

  const hrefs = new Set(manifest.crossPortalLinks.map((item) => item.href));
  assert.ok(hrefs.has('https://www.automatest.org/'));
  assert.ok(hrefs.has('https://www.automatest.org/chaosengine'));
  assert.ok(hrefs.has('https://www.automatest.org/shaft-engine'));
  assert.equal(manifest.dnsHeaderGate.ownerGated, true);
});

test('docusaurus.config.js and entity pages satisfy #1472 survivor invariants', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/cross-portal-surfaces.json'), 'utf8'));
  const config = fs.readFileSync(path.join(ROOT, 'docusaurus.config.js'), 'utf8');
  const shaftEntity = fs.readFileSync(path.join(ROOT, 'src/pages/entity.tsx'), 'utf8');
  const chaosEntity = fs.readFileSync(path.join(ROOT, 'src/pages/entity/chaos-engine.tsx'), 'utf8');
  for (const pat of manifest.forbiddenPatterns) {
    assert.equal(config.includes(pat), false, `docusaurus.config.js contains forbidden pattern: ${JSON.stringify(pat)}`);
    assert.equal(shaftEntity.includes(pat), false, `src/pages/entity.tsx contains forbidden pattern: ${JSON.stringify(pat)}`);
    assert.equal(chaosEntity.includes(pat), false, `src/pages/entity/chaos-engine.tsx contains forbidden pattern: ${JSON.stringify(pat)}`);
  }
  assert.doesNotMatch(config, /alt:\s*['"]Automa-test['"]/i, 'Navbar logo alt must be unhyphenated Automatest');
  assert.match(config, /title:\s*'Automatest: Chaos Engine & SHAFT Engine'/);
  assert.match(config, /property:\s*'og:site_name',\s*content:\s*'Automatest: Chaos Engine & SHAFT Engine'/);
  assert.match(config, /content:\s*'Automatest: Chaos Engine SDLC agentic harness and SHAFT Engine test automation\.'/);
  assert.match(config, /https:\/\/www\.automatest\.org\/chaosengine/);
  assert.match(config, /https:\/\/www\.automatest\.org\/shaft-engine/);
  assert.match(shaftEntity, /https:\/\/www\.automatest\.org\/shaft-engine/);
  assert.match(chaosEntity, /https:\/\/www\.automatest\.org\/chaosengine/);
});

test('static/install* trampolines remain zero-drift without --source', () => {
  for (const rel of ['static/install', 'static/install.sh', 'static/install.ps1']) {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.doesNotMatch(content, /--source\b/, `${rel} must not pass unsupported --source`);
    assert.match(content, /AutomatestHQ\/chaos-engine/);
    assert.match(content, /zero-drift/i);
  }
});
