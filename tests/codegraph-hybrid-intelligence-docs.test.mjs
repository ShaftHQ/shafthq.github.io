import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const ROOT = path.resolve(import.meta.dirname, '..');
const MDX_PATH = path.join(ROOT, 'docs-chaos', 'agents', 'codegraph-hybrid-intelligence.mdx');
const SVG_PATH = path.join(ROOT, 'static', 'img', 'chaos', 'codegraph-cleanroom-pipeline.svg');
const SIDEBAR_PATH = path.join(ROOT, 'sidebarsChaos.js');

test('MDX frontmatter, sidebar, and all 6 canonical sibling modules are present', () => {
  const mdx = fs.readFileSync(MDX_PATH, 'utf8');
  assert.match(mdx, /^---\n[\s\S]*?id:\s*codegraph-hybrid-intelligence\b[\s\S]*?\n---/m);
  assert.match(mdx, /\/img\/chaos\/codegraph-cleanroom-pipeline\.svg/);
  assert.ok(!mdx.includes('COMPACT_TO_L0_RECEIPT'), 'Stale draft symbol COMPACT_TO_L0_RECEIPT must not appear');
  assert.ok(!mdx.includes('src/chaos_hub/'), 'Stale path src/chaos_hub/ must not appear');
  assert.ok(!mdx.includes('chaoshub/services/'), 'Private chaoshub/services/ path must not appear');
  assert.ok(!mdx.includes('codegraph_telemetry_and_porc_guard.py'), 'Private ChaosHub module filename must not appear');
  assert.ok(!/MohabMohie\/chaos-hub/i.test(mdx), 'Private repo slug must not appear');
  const modules = [
    'codegraph_cleanroom_governor.py',
    'CodeGraphRouteBridgeImpactSlicer.java',
    'codegraph_phase0_guard.py',
    'codegraph_mesh_hud_probe.py',
    'codegraph_remotion_impact_gate.py',
    'Chaos Hub control plane',
  ];
  for (const mod of modules) {
    assert.ok(mdx.includes(mod), `Missing module reference: ${mod}`);
  }
  const sb = fs.readFileSync(SIDEBAR_PATH, 'utf8');
  assert.ok(sb.includes("'agents/codegraph-hybrid-intelligence'"));
});

test('SVG satisfies Caliber v2.0 obsidian-first palette, byte cap, zero-CLS, and XSS rules', () => {
  const buf = fs.readFileSync(SVG_PATH);
  const svg = buf.toString('utf8');
  assert.ok(buf.byteLength <= 2900, `SVG exceeds 2900 B cap: ${buf.byteLength}`);
  assert.match(svg, /width="780"\s+height="272"\s+viewBox="0 0 780 272"/);
  assert.ok(svg.includes('light-dark('));
  assert.ok(svg.includes('#0F172A'));
  assert.ok(svg.includes('prefers-reduced-motion: reduce'));
  assert.ok(!svg.toLowerCase().includes('#005596'), 'Forbidden SHAFT blue #005596 detected');
  assert.ok(!/#(?:06080D|10141C|161C28|F2F7FF|FF3B4D|2F7DFF|61D4FF|102A31|07111F|4CC2FF|FB7185|F5FDFF)(?![0-9a-f])/i.test(svg), 'Legacy hex detected');
  assert.ok(!/<script\b/i.test(svg), 'SVG must not contain <script>');
  assert.ok(!/<foreignObject\b/i.test(svg), 'SVG must not contain <foreignObject>');
  assert.ok(!/\bon[a-z]+\s*=/i.test(svg), 'SVG must not contain inline event handlers');
  assert.ok(!/javascript\s*:|data\s*:\s*text\/html/i.test(svg), 'SVG must not contain dangerous URI schemes');
});
