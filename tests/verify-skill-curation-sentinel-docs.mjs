import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { CALIBER_RETIRED_RE, hasUnsafeSvg } from '../scripts/verify_brand_manifest.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SVG_PATH = path.join(ROOT, 'static/img/chaos/skill-curator-sentinel-verifier-architecture.svg');
const MDX_PATH = path.join(ROOT, 'docs-chaos/agents/skill-curation-sentinel-and-conversational-capsules.mdx');
const SIDEBAR_PATH = path.join(ROOT, 'sidebarsChaos.js');

test('SVG complies with caliber-v1 size, geometry, dual-theme, safety, and banned-hex rules', () => {
  const buf = fs.readFileSync(SVG_PATH);
  assert.ok(buf.byteLength <= 3584, `SVG exceeds 3584 bytes: ${buf.byteLength}`);
  const svg = buf.toString('utf8');
  assert.ok(svg.includes('data-geometry="caliber-v1"'));
  assert.ok(svg.includes('width="840" height="310" viewBox="0 0 840 310"'));
  assert.ok(svg.includes('@media (prefers-color-scheme: light)'));
  assert.ok(svg.includes("[data-theme='light']"));
  assert.ok(svg.includes("'Caliber Display'"));
  assert.ok(svg.includes('#0F172A') && svg.includes('#162033') && svg.includes('#C4162A'));
  assert.ok(svg.includes('#F2F7FC') && svg.includes('#FFFFFF') && svg.includes('#181D27'));
  assert.equal(svg.toLowerCase().includes('#005596'), false, 'Forbidden Sapphire hex #005596 found');
  assert.doesNotMatch(svg, CALIBER_RETIRED_RE, 'Retired Caliber hex or token found');
  assert.equal(hasUnsafeSvg(svg), false, 'SVG contains unsafe constructs');
  assert.equal(svg.includes('\u2014'), false, 'SVG must not contain U+2014 em-dash');
});

test('MDX includes required architecture guide sections, sidebar entry, SVG link, and accurate status', () => {
  const mdx = fs.readFileSync(MDX_PATH, 'utf8');
  assert.match(mdx, /^---\nid: skill-curation-sentinel-and-conversational-capsules\ntitle:/);
  assert.ok(mdx.includes('skill-curator-sentinel-verifier-architecture.svg'));
  for (const token of [
    'UNDETERMINED_ORIGIN_IMPORT_BLOCKED',
    'AFFILIATE_REFERRAL_FUNNEL_BLOCKED',
    'AUTO_APPROVE_BYPASS_FORBIDDEN',
    'AWAITING_OWNER_APPROVAL',
    'AMBIGUOUS_TARGET_REFERENCE',
    'author_id != verifier_id',
    '## Related',
  ]) {
    assert.ok(mdx.includes(token), `Missing token in MDX: ${token}`);
  }
  assert.match(mdx, /#8717.*Open in review \(PR `#8721`\)/);
  assert.equal(mdx.toLowerCase().includes('#005596'), false, 'Forbidden Sapphire hex #005596 found');
  assert.doesNotMatch(mdx, CALIBER_RETIRED_RE, 'Retired Caliber hex or token found');
  assert.equal(mdx.includes('\u2014'), false, 'MDX must not contain U+2014 em-dash');

  const sidebar = fs.readFileSync(SIDEBAR_PATH, 'utf8');
  assert.ok(sidebar.includes("'agents/skill-curation-sentinel-and-conversational-capsules'"));
});
