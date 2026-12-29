import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { CALIBER_RETIRED_RE, hasUnsafeSvg } from '../scripts/verify_brand_manifest.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const mdxPath = path.join(root, 'docs-chaos/agents/kid-safe-game-synthesis-and-shaft-oracles.mdx');
const svgPath = path.join(root, 'static/img/chaos/kid-safe-game-studio-architecture.svg');
const sidebarPath = path.join(root, 'sidebarsChaos.js');

test('MDX has required frontmatter, sidebar entry, and Caliber Duo Title Case names', () => {
  const mdx = fs.readFileSync(mdxPath, 'utf8');
  assert.match(mdx, /^---\nid: kid-safe-game-synthesis-and-shaft-oracles\ntitle:/);
  assert.match(mdx, /sidebar_label: Kid-Safe Game Synthesis/);
  for (const name of ['Chaos Engine', 'Chaos Cut', 'Chaos Control', 'Chaos Terminal', 'Chaos Hub', 'SHAFT Engine', 'One More Game', 'Automatest']) {
    assert.ok(mdx.includes(name), `Missing Caliber name: ${name}`);
  }
  assert.equal(mdx.includes('\u2014'), false, 'MDX must not contain U+2014 em-dash');
  assert.equal(mdx.toLowerCase().includes('#005596'), false, 'MDX must not contain forbidden Sapphire hex');
  assert.doesNotMatch(mdx, CALIBER_RETIRED_RE, 'MDX must not contain retired Caliber hexes');
  assert.match(mdx, /## Related/);

  const sidebar = fs.readFileSync(sidebarPath, 'utf8');
  assert.ok(sidebar.includes("'agents/kid-safe-game-synthesis-and-shaft-oracles'"), 'Missing sidebar link in sidebarsChaos.js');
});

test('MDX reconciles all 10 technology families and 11 upstream clean-room repositories', () => {
  const mdx = fs.readFileSync(mdxPath, 'utf8');
  assert.match(mdx, /10 technology families across 11 repositories/);
  const repos = [
    'WickedEngine',
    'Effekseer',
    'JoltPhysics',
    'JoltPhysics.js',
    'Terrain3D',
    'godot_voxel',
    'material-maker',
    'recastnavigation',
    'ozz-animation',
    'meshoptimizer',
    'FastNoiseLite',
  ];
  for (const repo of repos) {
    assert.ok(mdx.includes(repo), `Missing upstream repo: ${repo}`);
  }
});

test('SVG satisfies Caliber v2.0 Obsidian-First palette, geometry, size cap, and safety rules', () => {
  const buf = fs.readFileSync(svgPath);
  const svg = buf.toString('utf8');
  assert.ok(buf.byteLength <= 3584, `SVG exceeds 3584 bytes: ${buf.byteLength}`);
  assert.match(svg, /viewBox="0 0 840 310"/);
  assert.match(svg, /width="840"/);
  assert.match(svg, /height="310"/);
  assert.match(svg, /data-geometry="caliber-v1"/);
  assert.match(svg, /#0F172A/i, 'SVG dark canvas must use Stealth Obsidian #0F172A');
  assert.match(svg, /prefers-color-scheme:\s*light/);
  assert.match(svg, /\[data-theme='light'\]/);
  assert.equal(svg.toLowerCase().includes('#005596'), false, 'SVG must not contain forbidden Sapphire hex');
  assert.doesNotMatch(svg, CALIBER_RETIRED_RE, 'SVG must not contain retired Caliber hexes (e.g. #0B1220)');
  assert.equal(hasUnsafeSvg(svg), false, 'SVG must not contain unsafe constructs');
  assert.equal(svg.includes('\u2014'), false, 'SVG must not contain U+2014 em-dash');
  assert.equal((svg.match(/<path class="e"/g) || []).length, 6, 'Each directed edge must be its own <path> so marker-end renders on all 6 arrows');
  assert.equal((svg.match(/<path class="er"/g) || []).length, 1, 'Expected 1 crimson governance edge path');
  assert.match(svg, /\.ca\{fill:#162033;stroke:#64748B;stroke-width:2\}/, 'Dark accent card stroke must use >= 3.0:1 #64748B on #0F172A');
  assert.match(svg, /\.er\{stroke:#64748B;stroke-width:1\.8;fill:none;marker-end:url\(#r\)\}/, 'Dark edge stroke must use >= 3.0:1 #64748B on #0F172A');
  assert.match(svg, /\.mr\{fill:#64748B\}/, 'Dark marker must match .er stroke contrast >= 3.0:1');
  assert.doesNotMatch(svg.toUpperCase(), /#E11D48/, 'SVG must not contain banned #E11D48');
});
