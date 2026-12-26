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
  const manifest = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, 'static', 'img', 'brand', 'brand-manifest.json'), 'utf8'),
  );
  assert.equal(manifest.brands.chaosengine.assets.favicon_dark.recommended_plate, '#FFFFFF');
  assert.equal(manifest.brands.chaosengine.assets.favicon_16_dark.recommended_plate, '#0F172A');
});

test('verifyBrandManifest rejects identical chaos and chaosterminal OG cards', () => {
  withFixture((tmp) => {
    const chaosOg = path.join(tmp, 'static', 'img', 'social', 'chaos-og-1200x630.png');
    const chaosTermOg = path.join(tmp, 'static', 'img', 'social', 'chaosterminal-og-1200x630.png');
    fs.copyFileSync(chaosOg, chaosTermOg);
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('must be distinct from chaos-og-1200x630.png')));
  });
});

function copyFixture(tmp) {
  fs.cpSync(path.join(REPO_ROOT, 'static', 'img', 'brand'), path.join(tmp, 'static', 'img', 'brand'), { recursive: true });
  fs.cpSync(path.join(REPO_ROOT, 'static', 'img', 'mcp-clients'), path.join(tmp, 'static', 'img', 'mcp-clients'), { recursive: true });
  fs.cpSync(path.join(REPO_ROOT, 'static', 'img', 'social'), path.join(tmp, 'static', 'img', 'social'), { recursive: true });
  for (const name of ['favicon.svg', 'apple-touch-icon.png', 'shaft-social-card.png', 'social-card.png']) {
    fs.copyFileSync(path.join(REPO_ROOT, 'static', 'img', name), path.join(tmp, 'static', 'img', name));
  }
}

function withFixture(fn) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'brand-manifest-test-'));
  try {
    copyFixture(tmp);
    const baseline = verifyBrandManifest(tmp);
    assert.equal(baseline.ok, true, `fixture baseline failed: ${baseline.errors.join('\n')}`);
    fn(tmp);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

test('verifyBrandManifest rejects SHA-256 tamper', () => {
  withFixture((tmp) => {
    const opencode = path.join(tmp, 'static', 'img', 'mcp-clients', 'opencode.svg');
    fs.writeFileSync(opencode, fs.readFileSync(opencode, 'utf8') + '<!-- tampered -->');
    const tampered = verifyBrandManifest(tmp);
    assert.equal(tampered.ok, false);
    assert.ok(tampered.errors.some((e) => e.includes('sha256 mismatch')));
  });
});

test('verifyBrandManifest rejects manifest.files drift, symlink escape, and extension mismatch', () => {
  withFixture((tmp) => {
    const lockup = path.join(tmp, 'static', 'img', 'brand', 'chaos-lockup-light.svg');
    fs.writeFileSync(lockup, fs.readFileSync(lockup, 'utf8') + '<!-- lockup tampered -->');
    const lockupTampered = verifyBrandManifest(tmp);
    assert.equal(lockupTampered.ok, false);
    assert.ok(lockupTampered.errors.some((e) => e.includes('files.chaos-lockup-light.svg') && e.includes('sha256 mismatch')));
  });

  withFixture((tmp) => {
    const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'brand-manifest-outside-'));
    try {
      const outsideSvg = path.join(outside, 'evil.svg');
      fs.writeFileSync(outsideSvg, '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
      const manifestPath = path.join(tmp, 'static', 'img', 'brand', 'brand-manifest.json');
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      const escapeLink = path.join(tmp, 'static', 'img', 'brand', 'escape.svg');
      fs.symlinkSync(outsideSvg, escapeLink);
      manifest.files['escape.svg'] = { path: 'static/img/brand/escape.svg', sha256: '0', bytes: 0 };

      const evilSvg = path.join(tmp, 'static', 'evil.svg');
      fs.writeFileSync(evilSvg, '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
      const aliasBin = path.join(tmp, 'static', 'img', 'brand', 'alias.bin');
      fs.symlinkSync(evilSvg, aliasBin);
      manifest.files['alias.bin'] = { path: 'static/img/brand/alias.bin', sha256: '0', bytes: 0 };
      manifest.files['non-string'] = { path: ['static/img/brand/chaos-lockup-light.svg'], sha256: '0', bytes: 0 };
      fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

      const res = verifyBrandManifest(tmp);
      assert.equal(res.ok, false);
      assert.ok(res.errors.some((e) => e.includes('files.escape.svg') && e.includes('symlink escapes static/')));
      assert.ok(res.errors.some((e) => e.includes('files.alias.bin') && e.includes('extension mismatch')));
      assert.ok(res.errors.some((e) => e.includes('files.alias.bin') && e.includes('unsafe SVG construct')));
      assert.ok(res.errors.some((e) => e.includes('files.non-string') && e.includes('path must be a string')));
    } finally {
      fs.rmSync(outside, { recursive: true, force: true });
    }
  });
});

test('verifyBrandManifest rejects external Simple Icons URL', () => {
  withFixture((tmp) => {
    fs.mkdirSync(path.join(tmp, 'src'), { recursive: true });
    fs.writeFileSync(path.join(tmp, 'src', 'bad.tsx'), '<img src="https://cdn.simpleicons.org/openai" />');
    const cdn = verifyBrandManifest(tmp);
    assert.equal(cdn.ok, false);
    assert.ok(cdn.errors.some((e) => e.includes('External Simple Icons URL')));
  });
});

test('verifyBrandManifest rejects legacy hex, symlink escape, broken symlink, and directory in src/data/properties-catalog.json', () => {
  withFixture((tmp) => {
    fs.mkdirSync(path.join(tmp, 'src', 'data'), { recursive: true });
    fs.writeFileSync(path.join(tmp, 'src', 'data', 'properties-catalog.json'), '[{"defaultValue":"#0060a8"}]');
    const legacyHex = verifyBrandManifest(tmp);
    assert.equal(legacyHex.ok, false);
    assert.ok(legacyHex.errors.some((e) => e.includes('src/data/properties-catalog.json') && e.includes('#0060A8')));
  });

  withFixture((tmp) => {
    const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'brand-manifest-outside-'));
    try {
      fs.mkdirSync(path.join(tmp, 'src', 'data'), { recursive: true });
      const catalogPath = path.join(tmp, 'src', 'data', 'properties-catalog.json');
      const outsideFile = path.join(outside, 'secret.json');
      fs.writeFileSync(outsideFile, '[]');
      fs.symlinkSync(outsideFile, catalogPath);
      const escaped = verifyBrandManifest(tmp);
      assert.equal(escaped.ok, false);
      assert.ok(escaped.errors.some((e) => e.includes('Symlink escapes repository root: src/data/properties-catalog.json')));
    } finally {
      fs.rmSync(outside, { recursive: true, force: true });
    }
  });

  withFixture((tmp) => {
    fs.mkdirSync(path.join(tmp, 'src', 'data'), { recursive: true });
    const catalogPath = path.join(tmp, 'src', 'data', 'properties-catalog.json');
    fs.symlinkSync(path.join(tmp, 'src', 'data', 'missing.json'), catalogPath);
    const broken = verifyBrandManifest(tmp);
    assert.equal(broken.ok, false);
    assert.ok(broken.errors.some((e) => e.includes('Broken symlink src/data/properties-catalog.json')));
  });

  withFixture((tmp) => {
    fs.mkdirSync(path.join(tmp, 'src', 'data', 'properties-catalog.json'), { recursive: true });
    const dirRes = verifyBrandManifest(tmp);
    assert.equal(dirRes.ok, false);
    assert.ok(dirRes.errors.some((e) => e.includes('Expected regular file for Caliber scan: src/data/properties-catalog.json')));
  });
});
