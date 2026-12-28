// SPDX-License-Identifier: MIT
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CALIBER_RETIRED_RE, SVG_UNSAFE_RE } from '../scripts/verify_brand_manifest.mjs';

const require = createRequire(import.meta.url);
const sax = require('sax');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const mdxPath = path.join(root, 'docs-chaos/agents/chaos-vr-omni-experiences-and-minecraft-survival-vr.mdx');
const darkSvgPath = path.join(root, 'static/img/chaos/chaos-vr-omni-minecraft-architecture.svg');
const lightSvgPath = path.join(root, 'static/img/chaos/chaos-vr-omni-minecraft-architecture-light.svg');

function assertValidXml(raw, label) {
  const parser = sax.parser(true);
  parser.onerror = (err) => { throw new Error(`${label} invalid XML: ${err.message}`); };
  parser.write(raw).close();
}

test('MDX frontmatter, all 15 modalities, Top-10 showcase, and Mojang disclaimer exist', () => {
  const mdx = fs.readFileSync(mdxPath, 'utf8');
  assert.match(mdx, /^---\nid: chaos-vr-omni-experiences-and-minecraft-survival-vr/);
  assert.ok(mdx.includes('NOT AN OFFICIAL MINECRAFT PRODUCT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.'));
  assert.ok(mdx.includes('prefer_gpusched=False'));
  for (let i = 1; i <= 15; i += 1) {
    const num = String(i).padStart(2, '0');
    assert.match(mdx, new RegExp(`^\\|\\s*${num}\\s*\\|`, 'm'), `Missing modality ${num}`);
  }
  for (let i = 1; i <= 10; i += 1) {
    assert.match(mdx, new RegExp(`^${i}\\.\\s+\\*\\*`, 'm'), `Missing Top-10 item ${i}`);
  }
});

test('Paired dark/light SVGs use Caliber v2.0 + Voxel Emerald palette within 3584 B with zero banned hexes', () => {
  const banned = '#' + '005596';
  for (const [label, p, reqHex] of [
    ['dark', darkSvgPath, ['#3C8527', '#4ADE32', '#0F172A']],
    ['light', lightSvgPath, ['#3C8527', '#1E5A14', '#F2F7FC']],
  ]) {
    const buf = fs.readFileSync(p);
    const svg = buf.toString('utf8');
    assert.ok(buf.byteLength <= 3584, `${label} SVG exceeds 3584 B: ${buf.byteLength}`);
    assertValidXml(svg, `${label} SVG`);
    assert.equal(SVG_UNSAFE_RE.test(svg), false, `${label} SVG contains unsafe construct`);
    assert.equal(CALIBER_RETIRED_RE.test(svg), false, `${label} SVG contains retired Caliber token`);
    assert.equal(svg.toUpperCase().includes(banned), false, `${label} SVG contains ${banned}`);
    assert.match(svg, /data-geometry="caliber-v1"/);
    assert.match(svg, /viewBox="0 0 960 420"\s+width="960"\s+height="420"/);
    for (const hex of reqHex) {
      assert.ok(svg.includes(hex), `${label} SVG missing ${hex}`);
    }
    assert.ok(svg.includes('prefers-reduced-motion:reduce') || svg.includes('prefers-reduced-motion: reduce'));
  }
});

test('MDX contains zero banned legacy sapphire hexes and embeds paired zero-CLS SVGs', () => {
  const mdx = fs.readFileSync(mdxPath, 'utf8');
  const banned = '#' + '005596';
  assert.equal(mdx.toUpperCase().includes(banned), false);
  assert.match(mdx, /<figure className="caliber-lockup-frame">/);
  assert.match(mdx, /className="caliber-only-dark"[\s\S]*?src="\/img\/chaos\/chaos-vr-omni-minecraft-architecture\.svg"/);
  assert.match(mdx, /className="caliber-only-light"[\s\S]*?src="\/img\/chaos\/chaos-vr-omni-minecraft-architecture-light\.svg"/);
});
