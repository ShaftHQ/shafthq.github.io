import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ALLOWED_CHAOS_HEXES = new Set(['#FFFFFF', '#00335C', '#C4162A', '#526378', '#0F172A']);
const UNSAFE_SVG_RE = /<script\b|<foreignObject\b|\bon[a-z]+\s*=|javascript\s*:|data\s*:\s*text\/html/i;

test('contrastive-creative-qc MDX has valid frontmatter and key architecture contracts', () => {
  const mdx = fs.readFileSync(path.join(ROOT, 'docs-chaos/agents/contrastive-creative-qc.mdx'), 'utf8');
  assert.match(mdx, /^---\nid: contrastive-creative-qc\n/);
  assert.match(mdx, /MAX_APPROVALS = 1/);
  assert.match(mdx, /creative_divergence_qc\.py/);
  assert.match(mdx, /svg_visual_legibility_gate\.py/);
  assert.match(mdx, /exploratory_seed_guard\.py/);
  assert.match(mdx, /creative_move_gate\.py/);
  assert.match(mdx, /contrastive-creative-qc\.svg/);
  assert.doesNotMatch(mdx, /cairosvg.*required/i);
});

test('contrastive-creative-qc SVG enforces Caliber v2.0 Chaos palette, zero-CLS 780x268, and < 3.5 KB', () => {
  const svgPath = path.join(ROOT, 'static/img/chaos/contrastive-creative-qc.svg');
  const raw = fs.readFileSync(svgPath);
  const svg = raw.toString('utf8');
  assert.ok(raw.byteLength < 3584, `SVG exceeds 3.5 KB: ${raw.byteLength} bytes`);
  assert.match(svg, /width="780"/);
  assert.match(svg, /height="268"/);
  assert.match(svg, /viewBox="0 0 780 268"/);
  assert.match(svg, /color-scheme:\s*light dark/);
  assert.match(svg, /light-dark\(/);
  assert.match(svg, /prefers-reduced-motion:\s*reduce/);
  assert.doesNotMatch(svg, UNSAFE_SVG_RE);

  const hexes = [...svg.matchAll(/#[0-9a-fA-F]{3,8}\b/g)].map((m) => m[0].toUpperCase());
  assert.ok(hexes.length > 0);
  for (const hex of hexes) {
    assert.ok(ALLOWED_CHAOS_HEXES.has(hex), `Disallowed hex token ${hex} in Chaos SVG`);
    assert.notEqual(hex, '#005596', 'Chaos SVG must contain 0% SHAFT Sapphire (#005596)');
  }
});

test('contrastive-creative-qc SVG passes edge-clip sanity check', () => {
  const svg = fs.readFileSync(path.join(ROOT, 'static/img/chaos/contrastive-creative-qc.svg'), 'utf8');
  for (const m of svg.matchAll(/<rect\b[^>]*>/g)) {
    const tag = m[0];
    const x = Number((tag.match(/\bx="([\d.-]+)"/) || [])[1] ?? 0);
    const y = Number((tag.match(/\by="([\d.-]+)"/) || [])[1] ?? 0);
    const w = Number((tag.match(/\bwidth="([\d.-]+)"/) || [])[1] ?? 0);
    const h = Number((tag.match(/\bheight="([\d.-]+)"/) || [])[1] ?? 0);
    assert.ok(x >= 0 && y >= 0 && x + w <= 780 && y + h <= 268, `Clipped rect: ${tag}`);
  }
});

test('sidebarsChaos and build-dual-llms-txt register contrastive-creative-qc cleanly', () => {
  const sb = fs.readFileSync(path.join(ROOT, 'sidebarsChaos.js'), 'utf8');
  const llms = fs.readFileSync(path.join(ROOT, 'scripts/build-dual-llms-txt.mjs'), 'utf8');
  assert.ok(sb.includes("'agents/contrastive-creative-qc'"));
  assert.ok(llms.includes("'/chaos/agents/contrastive-creative-qc'"));
});
