import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';
import { CALIBER_RETIRED_RE, hasUnsafeSvg } from '../scripts/verify_brand_manifest.mjs';
import { buildArtifacts } from '../scripts/build-dual-llms-txt.mjs';

const require = createRequire(import.meta.url);
const sax = require('sax');

const ROOT = path.resolve(import.meta.dirname, '..');
const MDX_PATH = path.join(ROOT, 'docs-chaos/guides/clean-room-agentic-diagramming-and-drift.mdx');
const SVGS = [
  path.join(ROOT, 'static/img/chaos/arc-cleanroom-diagram-drift-pipeline-dark.svg'),
  path.join(ROOT, 'static/img/chaos/arc-cleanroom-diagram-drift-pipeline-light.svg'),
];

const WAVE_IDS = [
  '[ARC-CE-E1]', '[ARC-CUT-E1]', '[ARC-OMG-E1]', '[ARC-ATB-E1]',
  '[ARC-CTL-E1]', '[ARC-SHF-E1]', '[ARC-CT-E1]', '[ARC-HUB-E1]', '[ARC-DOC-E1]',
];
const CANONICAL_NAMES = ['Chaos Engine', 'Chaos Cut', 'Chaos Control', 'Chaos Terminal', 'Chaos Hub', 'SHAFT Engine', 'Automatest', 'One More Game'];
const BANNED_CAMEL = ['ChaosEngine', 'ChaosCut', 'ChaosControl', 'ChaosTerminal', 'ChaosHub', 'ShaftEngine', 'OneMoreGame'];

test('ARC dual-theme SVGs honor Caliber v2.0 budget, zero-CLS, XML/safety, and text width bounds', () => {
  const pxPerChar = { h1: 8.8, h2: 7.2, tx: 5.9, pt: 6.8 };
  for (const svgPath of SVGS) {
    const buf = fs.readFileSync(svgPath);
    const raw = buf.toString('utf8');
    assert.ok(buf.byteLength <= 3584, `${path.basename(svgPath)} exceeds 3584 B: ${buf.byteLength}`);
    assert.match(raw, /data-geometry="caliber-v1"/);
    assert.match(raw, /width="820"\s+height="280"\s+viewBox="0 0 820 280"/);
    assert.match(raw, /prefers-reduced-motion:\s*reduce/);
    assert.match(raw, /Caliber Display/);
    assert.match(raw, /Caliber Text/);
    assert.doesNotMatch(raw, /font(?:-weight)?\s*[:=]\s*["']?(?:[7-9]\d{2}|bold\b)/i, `${path.basename(svgPath)} must use shipped Caliber Duo weights (<=600/<=500)`);
    assert.equal(hasUnsafeSvg(raw), false, `Unsafe SVG construct in ${path.basename(svgPath)}`);
    assert.doesNotMatch(raw, CALIBER_RETIRED_RE, `Retired hex found in ${path.basename(svgPath)}`);
    assert.ok(!raw.toUpperCase().includes('#005596'), `Sapphire #005596 forbidden in ${path.basename(svgPath)}`);
    assert.ok(!raw.toUpperCase().includes('#00335C'), `Deep navy #00335C forbidden in ${path.basename(svgPath)}`);
    for (const name of BANNED_CAMEL) assert.ok(!raw.includes(name), `CamelCase ${name} in ${path.basename(svgPath)}`);

    const parser = sax.parser(true);
    let xmlError = null;
    const textNodes = [];
    const pillRects = [];
    let current = null;
    parser.onerror = (err) => { xmlError = err; };
    parser.onopentag = (node) => {
      if (node.name === 'rect' && String(node.attributes.class || '') === 'pl' && Number(node.attributes.width) >= 40) {
        pillRects.push({ x: Number(node.attributes.x), y: Number(node.attributes.y), w: Number(node.attributes.width), h: Number(node.attributes.height) });
      }
      if (node.name === 'text') {
        current = { cls: String(node.attributes.class || ''), x: Number(node.attributes.x), y: Number(node.attributes.y), anchor: String(node.attributes['text-anchor'] || ''), text: '' };
      }
    };
    parser.ontext = (t) => { if (current) current.text += t; };
    parser.onclosetag = (name) => {
      if (name === 'text' && current) { textNodes.push({ ...current, text: current.text.trim() }); current = null; }
    };
    parser.write(raw).close();
    assert.equal(xmlError, null, `Malformed XML in ${path.basename(svgPath)}: ${xmlError?.message}`);
    for (const node of textNodes) {
      const rate = pxPerChar[node.cls];
      assert.ok(rate, `Unexpected text class "${node.cls}"`);
      if (node.cls === 'pt') {
        const centered = node.anchor === 'middle' || /\.pt\{[^}]*text-anchor\s*:\s*middle/.test(raw);
        assert.ok(centered, `Pill text must be centered: "${node.text}"`);
        const halfW = (node.text.length * rate) / 2;
        const pill = pillRects.find((r) => node.x >= r.x && node.x <= r.x + r.w && node.y >= r.y && node.y <= r.y + r.h + 4);
        assert.ok(pill && node.x - halfW >= pill.x + 4 && node.x + halfW <= pill.x + pill.w - 4, `Pill overflow/off-center: "${node.text}"`);
        continue;
      }
      const bound = node.y >= 196 ? 786 : node.cls === 'h1' ? 628 : node.x < 210 ? 196 : node.x < 410 ? 398 : node.x < 610 ? 600 : 790;
      assert.ok(node.x + node.text.length * rate <= bound, `Overflow (${node.cls}, x=${node.x} > ${bound}): "${node.text}"`);
    }
  }
});

test('ARC MDX enforces dual-theme imgs, Wave ARC ledger, 9 gates, and chaos/llms-only routing', () => {
  const mdx = fs.readFileSync(MDX_PATH, 'utf8');
  const sidebar = fs.readFileSync(path.join(ROOT, 'sidebarsChaos.js'), 'utf8');
  const llms = fs.readFileSync(path.join(ROOT, 'scripts/build-dual-llms-txt.mjs'), 'utf8');
  const fm = mdx.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
  assert.match(fm, /^id:\s*clean-room-agentic-diagramming-and-drift$/m);
  assert.match(mdx, /\*\*tracked\*\*/i);
  const imgTags = mdx.match(/<img\b[^>]*>/g) ?? [];
  assert.equal(imgTags.length, 2);
  const imgClasses = imgTags.map((tag) => {
    assert.doesNotMatch(tag, /display\s*:/i, `Inline display override found in ${tag}`);
    return tag.match(/className="(caliber-only-(?:dark|light))"/)?.[1] ?? '';
  }).sort();
  assert.deepEqual(imgClasses, ['caliber-only-dark', 'caliber-only-light']);
  assert.ok(mdx.includes('/img/chaos/arc-cleanroom-diagram-drift-pipeline-dark.svg'));
  assert.ok(mdx.includes('/img/chaos/arc-cleanroom-diagram-drift-pipeline-light.svg'));
  assert.match(mdx, /width="820"/);
  assert.match(mdx, /height="280"/);
  for (const name of CANONICAL_NAMES) assert.ok(mdx.includes(name), `Missing ${name}`);
  for (const name of BANNED_CAMEL) assert.ok(!mdx.includes(name), `CamelCase ${name} in MDX`);
  for (const id of WAVE_IDS) assert.ok(mdx.includes(id), `Missing ${id}`);
  for (const token of ['single_svg', 'legend_clearance', 'findings.baseline.json', 'MAX_APPROVALS = 1', 'CC-BY-NC-SA-4.0']) assert.ok(mdx.includes(token), `Missing ${token}`);
  assert.ok(sidebar.includes("'guides/clean-room-agentic-diagramming-and-drift'"));
  const { artifacts } = buildArtifacts(ROOT);
  const route = '/chaos/guides/clean-room-agentic-diagramming-and-drift';
  assert.ok(!llms.includes(`'${route}'`), 'Must NOT promote into root llms.txt CURATED_CHAOS_ROUTES');
  assert.ok(!artifacts['llms.txt'].includes(route), 'Route must NOT leak into root llms.txt via classifyCompanionDocs');
  assert.ok(artifacts['chaos/llms.txt'].includes(route), 'Route must appear in chaos/llms.txt');
});
