// SPDX-License-Identifier: MIT
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const mdxPath = path.join(root, 'docs-chaos/agents/chaos-vr-omni-experiences-and-minecraft-survival-vr.mdx');
const svgPath = path.join(root, 'static/img/chaos/chaos-vr-omni-minecraft-architecture.svg');

test('MDX frontmatter, 15 modalities, Top-10 showcase, and Mojang disclaimer exist', () => {
  const mdx = fs.readFileSync(mdxPath, 'utf8');
  assert.match(mdx, /^---\nid: chaos-vr-omni-experiences-and-minecraft-survival-vr/);
  assert.ok(mdx.includes('NOT AN OFFICIAL MINECRAFT PRODUCT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.'));
  assert.ok(mdx.includes('prefer_gpusched=False'));
  assert.ok(mdx.includes('15. **Dad Co-Pilot') || mdx.includes('| 15 | **Dad Co-Pilot Spectator Mirror**'));
});

test('SVG uses Caliber v2.0 + Voxel Emerald palette with zero banned sapphire hexes', () => {
  const svg = fs.readFileSync(svgPath, 'utf8');
  const banned = '#' + '005596';
  assert.equal(svg.toUpperCase().includes(banned), false);
  assert.ok(svg.includes('#3C8527') && svg.includes('#4ADE32') && svg.includes('#0F172A'));
  assert.ok(svg.includes('prefers-reduced-motion: reduce'));
});

test('MDX contains zero banned legacy sapphire hexes', () => {
  const mdx = fs.readFileSync(mdxPath, 'utf8');
  const banned = '#' + '005596';
  assert.equal(mdx.toUpperCase().includes(banned), false);
});

test('MDX embeds the Caliber v2.0 architecture SVG cleanly', () => {
  const mdx = fs.readFileSync(mdxPath, 'utf8');
  assert.ok(mdx.includes('/img/chaos/chaos-vr-omni-minecraft-architecture.svg'));
});
