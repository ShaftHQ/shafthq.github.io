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

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LIGHT_SVG = path.join(ROOT, 'static/img/chaos/meshic-caliber-ascii-architecture-light.svg');
const DARK_SVG = path.join(ROOT, 'static/img/chaos/meshic-caliber-ascii-architecture-dark.svg');
const MDX = path.join(ROOT, 'docs-chaos/agents/meshic-procedural-patterns-and-caliber-ascii-banners.mdx');
const SIDEBAR = path.join(ROOT, 'sidebarsChaos.js');
const PRIVATE_REF_RE = /AutomatestHQ|MohabMohie\//i;
const EXPECTED_EFFECTS = [
  'LEGO Mosaic', 'Masked Grid Shimmer', 'Halftone Dots', 'ASCII Grid',
  'Scanlines', 'Ordered Dither', 'Node Graph', 'Starburst', 'Flannel',
];
const EXPECTED_TIERS = ['plain', 'ansi16', 'ansi256', 'truecolor', 'kitty_sixel'];

function assertValidXml(raw, label) {
  const parser = sax.parser(true);
  parser.onerror = (err) => { throw new Error(`${label} invalid XML: ${err.message}`); };
  parser.write(raw).close();
}

function srgbLum(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA, hexB) {
  const [hi, lo] = [srgbLum(hexA), srgbLum(hexB)].sort((a, b) => b - a);
  return (hi + 0.05) / (lo + 0.05);
}

for (const [label, filePath] of [['light', LIGHT_SVG], ['dark', DARK_SVG]]) {
  test(`SVG ${label} satisfies Caliber v2.1 bounds, 0% #005596/#00335C, XML safety, and reduced motion`, () => {
    const buf = fs.readFileSync(filePath);
    const content = buf.toString('utf8');
    assert.ok(buf.byteLength <= 3584, `${label} SVG exceeds 3584 B: ${buf.byteLength}`);
    assertValidXml(content, `${label} SVG`);
    assert.equal(SVG_UNSAFE_RE.test(content), false, `${label} SVG contains unsafe construct`);
    assert.equal(CALIBER_RETIRED_RE.test(content), false, `${label} SVG contains retired Caliber token`);
    assert.doesNotMatch(content, PRIVATE_REF_RE, `${label} SVG must not leak private refs`);
    assert.match(content, /^<svg\b/);
    assert.match(content, /<\/svg>\s*$/);
    assert.match(content, /viewBox="0 0 840 320"/);
    assert.match(content, /width="840"\s+height="320"/);
    assert.match(content, /data-geometry="caliber-v1"/);
    assert.match(content, /role="img"/);
    assert.match(content, /'Caliber Display'/);
    assert.match(content, /'Caliber Text'/);
    assert.match(content, /#C4162A/i);
    const ariaIds = (content.match(/aria-labelledby="([^"]+)"/)?.[1] ?? '').split(/\s+/).filter(Boolean);
    assert.equal(ariaIds.length, 2, `${label} expected title and desc aria-labelledby IDs`);
    assert.ok(content.includes(`<title id="${ariaIds[0]}">`), `${label} missing <title id>`);
    assert.ok(content.includes(`<desc id="${ariaIds[1]}">`), `${label} missing <desc id>`);
    assert.match(content, /@media\s*\(prefers-reduced-motion:\s*no-preference\)/);
    assert.match(content, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
    assert.doesNotMatch(content, /#(?:005596|00335C|004478|F2F7FC|FFB547)\b/i);
  });
}

test('MDX satisfies zero-CLS paired <img> contract, sidebar wiring, and Related frontmatter IDs', () => {
  const mdx = fs.readFileSync(MDX, 'utf8');
  const sb = fs.readFileSync(SIDEBAR, 'utf8');
  assert.doesNotMatch(mdx, /@theme\/ThemedImage|<ThemedImage|<picture>/);
  assert.doesNotMatch(mdx, PRIVATE_REF_RE);
  assert.match(mdx, /<figure className="caliber-lockup-frame">/);
  assert.match(mdx, /className="caliber-only-light"[\s\S]*?meshic-caliber-ascii-architecture-light\.svg/);
  assert.match(mdx, /className="caliber-only-dark"[\s\S]*?meshic-caliber-ascii-architecture-dark\.svg/);
  assert.match(sb, /'agents\/meshic-procedural-patterns-and-caliber-ascii-banners'/);
  const imgMatches = mdx.match(/<img\b[\s\S]*?\/>/g) || [];
  assert.equal(imgMatches.length, 2);
  for (const tag of imgMatches) {
    assert.match(tag, /width="840"/);
    assert.match(tag, /height="320"/);
    assert.match(tag, /loading="eager"/);
  }
  const relSection = mdx.split(/^##\s+Related\b/m)[1] ?? '';
  const links = [...relSection.matchAll(/\]\((\/chaos\/[^)#]+)\)/g)].map((m) => m[1]);
  assert.ok(links.length >= 2);
  for (const href of links) {
    const rel = href.replace(/^\/chaos\//, '');
    const mdxPath = path.join(ROOT, 'docs-chaos', `${rel}.mdx`);
    const mdPath = path.join(ROOT, 'docs-chaos', `${rel}.md`);
    const target = fs.existsSync(mdxPath) ? mdxPath : mdPath;
    assert.ok(fs.existsSync(target), `Broken Related link: ${href}`);
    const body = fs.readFileSync(target, 'utf8');
    const idMatch = body.match(/^id:\s*(\S+)/m);
    assert.equal(idMatch?.[1], path.basename(rel), `Frontmatter id mismatch for ${href}`);
  }
});

test('MDX documents 5-tier table, 9 effects, firewalls, accurate oracle scope, and verified WCAG ratios', () => {
  const mdx = fs.readFileSync(MDX, 'utf8');
  for (const tier of EXPECTED_TIERS) {
    assert.ok(mdx.includes(`\`${tier}\``), `Missing tier ${tier}`);
  }
  for (const term of ['meshic.app', 'chafa', '.flf', '.tlf', 'ShaftAsciiAndMeshicPatternOracle', 'monochrome SHAFT oracle palette', 'color_type == 6']) {
    assert.ok(mdx.includes(term), `Missing required term: ${term}`);
  }
  for (const [fg, bg, expected] of [
    ['#005596', '#FFFFFF', '7.66:1'],
    ['#38BDF8', '#090D16', '9.07:1'],
    ['#FACC15', '#090D16', '12.69:1'],
    ['#3C8527', '#090D16', '4.23:1'],
    ['#4ADE32', '#090D16', '10.90:1'],
  ]) {
    assert.equal(`${contrastRatio(fg, bg).toFixed(2)}:1`, expected, `Contrast drift for ${fg}/${bg}`);
    assert.ok(mdx.includes(expected), `Missing verified contrast ratio ${expected}`);
  }
  const envelope = JSON.parse(mdx.match(/```json\r?\n([\s\S]*?)\r?\n```/)?.[1] ?? '');
  assert.equal(envelope.wave, 'MSH');
  assert.deepEqual(envelope.effects, EXPECTED_EFFECTS);
  assert.deepEqual(envelope.bannerTiers, EXPECTED_TIERS);
  assert.equal(envelope.mobileBannerMaxCols, 54);
  assert.equal(envelope.clsMax, 0.0);
  assert.equal(envelope.copyleftDeps, 0);
});
