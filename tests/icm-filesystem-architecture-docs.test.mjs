import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ALLOWED_CALIBER_HEXES = new Set(['#FFFFFF', '#00335C', '#C4162A', '#526378', '#0F172A']);
const UNSAFE_SVG_RE = /<script\b|<foreignObject\b|\bon[a-z]+\s*=|javascript\s*:|data\s*:\s*text\/html/i;

test('icm-filesystem-architecture MDX has valid frontmatter and cross-repo coverage', () => {
  const mdx = fs.readFileSync(path.join(ROOT, 'docs-chaos/agents/icm-filesystem-architecture.mdx'), 'utf8');
  assert.match(mdx, /^---\nid: icm-filesystem-architecture\n/);
  assert.match(mdx, /\/img\/chaos\/icm-five-layer-pipeline\.svg/);
  assert.match(mdx, /arXiv:2603\.16021v2/);
  assert.match(mdx, /GREEN_PIPELINE_PASS/);
  assert.match(mdx, /AG-UI 1\.0/);
  assert.match(mdx, /check\.md/);
  assert.match(mdx, /icm_workspace_engine\.py/);
  assert.match(mdx, /IcmWorkspaceContractValidator\.java/);
  assert.match(mdx, /icm_stage_gate_guard\.py/);
  assert.match(mdx, /icm_pipeline_probe\.py/);
  assert.match(mdx, /icm_episode_bundle_gate\.py/);
  assert.match(mdx, /ChaosHub control plane/);
  assert.ok(!mdx.includes('chaoshub/services/'), 'Private chaoshub/services/ path must not appear');
  assert.ok(!mdx.includes('icm_telemetry.py'), 'Private ChaosHub module filename must not appear');
});

test('icm-five-layer-pipeline SVG is < 2.9 KB, zero-CLS 780x272, dual-theme Caliber v2.0, reduced-motion', () => {
  const svgPath = path.join(ROOT, 'static/img/chaos/icm-five-layer-pipeline.svg');
  const raw = fs.readFileSync(svgPath);
  assert.ok(raw.byteLength < 2900, `SVG exceeds 2900 bytes: ${raw.byteLength}`);
  const svg = raw.toString('utf8');
  assert.match(svg, /viewBox="0 0 780 272"/);
  assert.match(svg, /width="780"/);
  assert.match(svg, /height="272"/);
  assert.match(svg, /color-scheme:\s*light dark/);
  assert.match(svg, /light-dark\(/);
  assert.match(svg, /prefers-reduced-motion:\s*reduce/);
  assert.doesNotMatch(svg, UNSAFE_SVG_RE);
  const hexes = [...svg.matchAll(/#[0-9a-fA-F]{3,8}\b/g)].map((m) => m[0].toUpperCase());
  assert.ok(hexes.length > 0);
  for (const hex of hexes) {
    assert.ok(ALLOWED_CALIBER_HEXES.has(hex), `Unexpected non-Caliber hex ${hex}`);
  }
});

test('sidebarsChaos and build-dual-llms-txt register agents/icm-filesystem-architecture cleanly', () => {
  const sb = fs.readFileSync(path.join(ROOT, 'sidebarsChaos.js'), 'utf8');
  const llms = fs.readFileSync(path.join(ROOT, 'scripts/build-dual-llms-txt.mjs'), 'utf8');
  assert.ok(sb.includes("'agents/icm-filesystem-architecture'"));
  assert.ok(llms.includes("'/chaos/agents/icm-filesystem-architecture'"));
});
