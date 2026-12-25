import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ALLOWED_CALIBER_HEXES = new Set(['#FFFFFF', '#00335C', '#005596', '#C4162A', '#526378', '#0F172A']);
const BANNED_RE = /#06080d|#f2f7ff|#ff3b4d|#ff1744|#e63946|#1e90ff|#474747|quantum-mandate-v4|shaft-monochrome-v1|Brand v1\.1/i;
const UNSAFE_SVG_RE = /<script\b|<foreignObject\b|\bon[a-z]+\s*=|javascript\s*:|data\s*:\s*text\/html/i;

function extractInlineSvg(mdx) {
  const match = mdx.match(/<svg\b[\s\S]*?<\/svg>/);
  assert.ok(match, 'MDX must embed an inline <svg> diagram');
  return match[0];
}

test('local-inference-compositor MDX has valid frontmatter, zero-CLS inline SVG, and firewall coverage', () => {
  const mdx = fs.readFileSync(path.join(ROOT, 'docs-chaos/agents/local-inference-compositor.mdx'), 'utf8');
  assert.match(mdx, /^---\nid: local-inference-compositor\n/);
  assert.doesNotMatch(mdx, /\*\/\}/);
  assert.doesNotMatch(mdx, BANNED_RE);
  assert.doesNotMatch(mdx, /\/img\/chaos\/local-inference-compositor\.svg/);
  assert.match(mdx, /EXIT_YIELD_NATIVE/);
  assert.match(mdx, /18092/);
  assert.match(mdx, /XKV1/);
  assert.match(mdx, /OECP-1/);
});

test('local-inference-compositor inline SVG enforces Caliber v2.0 6-token palette, zero-CLS 780x272, and reduced-motion', () => {
  const mdx = fs.readFileSync(path.join(ROOT, 'docs-chaos/agents/local-inference-compositor.mdx'), 'utf8');
  const svg = extractInlineSvg(mdx);
  assert.match(svg, /viewBox="0 0 780 272"/);
  assert.match(svg, /width="780"/);
  assert.match(svg, /height="272"/);
  assert.match(svg, /light-dark\(/);
  assert.match(svg, /prefers-reduced-motion:\s*reduce/);
  assert.doesNotMatch(svg, UNSAFE_SVG_RE);
  const hexes = [...svg.matchAll(/#[0-9a-fA-F]{3,8}\b/g)].map((m) => m[0].toUpperCase());
  assert.ok(hexes.length > 0, 'Inline SVG must declare Caliber v2.0 hex tokens');
  for (const hex of hexes) {
    assert.ok(ALLOWED_CALIBER_HEXES.has(hex), `Unexpected non-Caliber hex ${hex}`);
    assert.notEqual(hex, '#005596', 'Chaos* inline SVG must not use SHAFT Krypton Sapphire (#005596)');
  }
});

test('sidebarsChaos and build-dual-llms-txt register local-inference-compositor cleanly', () => {
  const sb = fs.readFileSync(path.join(ROOT, 'sidebarsChaos.js'), 'utf8');
  const llms = fs.readFileSync(path.join(ROOT, 'scripts/build-dual-llms-txt.mjs'), 'utf8');
  assert.ok(sb.includes("'agents/local-inference-compositor'"));
  assert.ok(llms.includes("'/chaos/agents/local-inference-compositor'"));
  assert.equal(fs.existsSync(path.join(ROOT, 'static/img/chaos/local-inference-compositor.svg')), false);
});
