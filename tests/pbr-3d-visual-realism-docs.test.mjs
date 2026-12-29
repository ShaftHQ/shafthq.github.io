// SPDX-License-Identifier: MIT
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { CALIBER_RETIRED_RE, SVG_UNSAFE_RE } from '../scripts/verify_brand_manifest.mjs';

const require = createRequire(import.meta.url);
const sax = require('sax');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mdxPath = path.join(root, 'docs-chaos/agents/physically-based-3d-visual-realism-and-shader-oracles.mdx');
const darkSvgPath = path.join(root, 'static/img/chaos/pbr-3d-visual-realism-dark.svg');
const lightSvgPath = path.join(root, 'static/img/chaos/pbr-3d-visual-realism-light.svg');
const sidebarPath = path.join(root, 'sidebarsChaos.js');
const PRIVATE_REF_RE = /AutomatestHQ|MohabMohie\//i;

function assertValidXml(raw, label) {
  const parser = sax.parser(true);
  parser.onerror = (err) => { throw new Error(`${label} invalid XML: ${err.message}`); };
  parser.write(raw).close();
}

test('MDX frontmatter, 4 layers, 12 primitives, Filament FP16 math, Godot fallback, AgX, and Related links are valid', () => {
  const mdx = fs.readFileSync(mdxPath, 'utf8');
  const sb = fs.readFileSync(sidebarPath, 'utf8');
  assert.match(mdx, /^---\nid: physically-based-3d-visual-realism-and-shader-oracles/);
  assert.doesNotMatch(mdx, /@theme\/ThemedImage|<ThemedImage|<picture>/);
  assert.doesNotMatch(mdx, PRIVATE_REF_RE);
  assert.doesNotMatch(mdx, /#(?:005596|00335C|004478|F2F7FC|FFB547)\b/i);
  assert.equal(CALIBER_RETIRED_RE.test(mdx), false, 'MDX contains retired Caliber token');
  assert.match(sb, /'agents\/physically-based-3d-visual-realism-and-shader-oracles'/);
  for (let i = 1; i <= 12; i += 1) {
    const num = String(i).padStart(2, '0');
    assert.match(mdx, new RegExp(`^\\|\\s*${num}\\s*\\|`, 'm'), `Missing primitive ${num}`);
  }
  for (const term of ['0.045', '0.002025', 'is_volumetric_supported()', 'AgX', 'ACESFilmic', 'PbrVisualRealismAndColorSpaceOracle']) {
    assert.ok(mdx.includes(term), `Missing required term: ${term}`);
  }
  const envelope = JSON.parse(mdx.match(/```json\r?\n([\s\S]*?)\r?\n```/)?.[1] ?? '');
  assert.equal(envelope.wave, 'PBR');
  assert.equal(envelope.oracle, 'PbrVisualRealismAndColorSpaceOracle');
  assert.equal(envelope.primitives, 12);
  assert.equal(envelope.minMobileFp16Roughness, 0.045);
  assert.equal(envelope.minAlpha, 0.002025);
  assert.deepEqual(envelope.normalLengthRange, [0.98, 1.02]);
  assert.deepEqual(envelope.fresnelF0Range, [0.02, 1.0]);
  assert.equal(envelope.maxMobilePlanarReflections, 1);
  assert.equal(envelope.maxWcagFlashHz, 3.0);
  assert.equal(envelope.acesHighlightChromaSkewThreshold, 0.72);
  const relSection = mdx.split(/^##\s+Related\b/m)[1] ?? '';
  const links = [...relSection.matchAll(/\]\((\/chaos\/[^)#]+)\)/g)].map((m) => m[1]);
  assert.ok(links.length >= 2);
  for (const href of links) {
    const rel = href.replace(/^\/chaos\//, '');
    const target = path.join(root, 'docs-chaos', `${rel}.mdx`);
    assert.ok(fs.existsSync(target), `Broken Related link: ${href}`);
    assert.equal(fs.readFileSync(target, 'utf8').match(/^id:\s*(\S+)/m)?.[1], path.basename(rel));
  }
});

test('Paired dark/light SVGs satisfy Caliber v2.0, <= 3584 B, strict XML, and 0% #005596/#00335C/#F2F7FC', () => {
  for (const [label, p, reqHex] of [
    ['dark', darkSvgPath, ['#0F172A', '#162033', '#64748B', '#C4162A']],
    ['light', lightSvgPath, ['#FFFFFF', '#F8FAFC', '#181D27', '#526378', '#C4162A']],
  ]) {
    const buf = fs.readFileSync(p);
    const svg = buf.toString('utf8');
    assert.ok(buf.byteLength <= 3584, `${label} SVG exceeds 3584 B: ${buf.byteLength}`);
    assertValidXml(svg, `${label} SVG`);
    assert.equal(SVG_UNSAFE_RE.test(svg), false, `${label} SVG contains unsafe construct`);
    assert.equal(CALIBER_RETIRED_RE.test(svg), false, `${label} SVG contains retired Caliber token`);
    assert.doesNotMatch(svg, PRIVATE_REF_RE);
    assert.doesNotMatch(svg.toUpperCase(), /#E11D48/, `${label} SVG must not contain banned #E11D48`);
    assert.doesNotMatch(svg, /#(?:005596|00335C|004478|F2F7FC|FFB547)\b/i);
    assert.match(svg, /data-geometry="caliber-v1"/);
    assert.match(svg, /viewBox="0 0 960 420"\s+width="960"\s+height="420"/);
    assert.match(svg, /role="img"/);
    assert.match(svg, /'Caliber Display'/);
    assert.match(svg, /'Caliber Text'/);
    const ariaIds = (svg.match(/aria-labelledby="([^"]+)"/)?.[1] ?? '').split(/\s+/).filter(Boolean);
    assert.equal(ariaIds.length, 2);
    assert.ok(svg.includes(`<title id="${ariaIds[0]}">`));
    assert.ok(svg.includes(`<desc id="${ariaIds[1]}">`));
    assert.match(svg, /prefers-reduced-motion:\s*reduce/);
    for (const hex of reqHex) {
      assert.ok(svg.includes(hex), `${label} SVG missing ${hex}`);
    }
  }
});

test('MDX embeds paired zero-CLS caliber-lockup-frame SVGs with explicit 960x420 dimensions', () => {
  const mdx = fs.readFileSync(mdxPath, 'utf8');
  assert.match(mdx, /<figure className="caliber-lockup-frame">/);
  assert.match(mdx, /className="caliber-only-light"[\s\S]*?src="\/img\/chaos\/pbr-3d-visual-realism-light\.svg"/);
  assert.match(mdx, /className="caliber-only-dark"[\s\S]*?src="\/img\/chaos\/pbr-3d-visual-realism-dark\.svg"/);
  const imgTags = mdx.match(/<img\b[\s\S]*?\/>/g) ?? [];
  assert.equal(imgTags.length, 2);
  for (const tag of imgTags) {
    assert.match(tag, /width="960"/);
    assert.match(tag, /height="420"/);
    assert.match(tag, /loading="eager"/);
  }
});
