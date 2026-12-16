import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { verifyBrandManifest } from '../scripts/verify_brand_manifest.mjs';

const REPO_ROOT = path.resolve(import.meta.dirname, '..');

test('brand-manifest.json passes verification on repository', () => {
  const res = verifyBrandManifest(REPO_ROOT);
  assert.equal(res.ok, true, res.errors.join('\n'));
  assert.ok(res.verifiedCount >= 28);
});

test('verifyBrandManifest rejects SHA-256 tamper and external Simple Icons URL', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'brand-manifest-test-'));
  try {
    fs.cpSync(path.join(REPO_ROOT, 'static', 'img', 'brand'), path.join(tmp, 'static', 'img', 'brand'), { recursive: true });
    fs.cpSync(path.join(REPO_ROOT, 'static', 'img', 'mcp-clients'), path.join(tmp, 'static', 'img', 'mcp-clients'), { recursive: true });

    const opencode = path.join(tmp, 'static', 'img', 'mcp-clients', 'opencode.svg');
    fs.writeFileSync(opencode, fs.readFileSync(opencode, 'utf8') + '<!-- tampered -->');
    const tampered = verifyBrandManifest(tmp);
    assert.equal(tampered.ok, false);
    assert.ok(tampered.errors.some((e) => e.includes('sha256 mismatch')));

    fs.mkdirSync(path.join(tmp, 'src'), { recursive: true });
    fs.writeFileSync(path.join(tmp, 'src', 'bad.tsx'), '<img src="https://cdn.simpleicons.org/openai" />');
    const cdn = verifyBrandManifest(tmp);
    assert.equal(cdn.ok, false);
    assert.ok(cdn.errors.some((e) => e.includes('External Simple Icons URL')));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
