import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';
import { CALIBER_RETIRED_RE, hasUnsafeSvg } from '../scripts/verify_brand_manifest.mjs';

const require = createRequire(import.meta.url);
const sax = require('sax');

const ROOT = path.resolve(import.meta.dirname, '..');
const MDX_PATH = path.join(ROOT, 'docs-chaos/agents/omnivoice-persona-and-smartfit-dubbing.mdx');
const SVGS = [
  path.join(ROOT, 'static/img/chaos/omnivoice-persona-smartfit-architecture-dark.svg'),
  path.join(ROOT, 'static/img/chaos/omnivoice-persona-smartfit-architecture-light.svg'),
];

const WAVE_IDS = [
  '[OVS-CE-E1]',
  '[OVS-CUT-E1]',
  '[OVS-OMG-E1]',
  '[OVS-ATB-E1]',
  '[OVS-CTL-E1]',
  '[OVS-SHF-E1]',
  '[OVS-CT-E1]',
  '[OVS-HUB-E1]',
  '[OVS-DOC-E1]',
];

const CANONICAL_NAMES = [
  'Chaos Engine',
  'Chaos Cut',
  'Chaos Control',
  'Chaos Terminal',
  'Chaos Hub',
  'SHAFT Engine',
  'Automatest',
  'One More Game',
];
const BANNED_CAMEL = ['ChaosEngine', 'ChaosCut', 'ChaosControl', 'ChaosTerminal', 'ChaosHub', 'ShaftEngine', 'OneMoreGame'];

test('OVS dual-theme SVGs honor Caliber v2.0 budget, zero-CLS, XML/safety, and text width bounds', () => {
  const pxPerChar = { h1: 8.8, hi: 8.0, tx: 6.0, lbl: 6.5, pt: 6.8 };
  for (const svgPath of SVGS) {
    const buf = fs.readFileSync(svgPath);
    const raw = buf.toString('utf8');
    assert.ok(buf.byteLength <= 3584, `${path.basename(svgPath)} exceeds 3584 B: ${buf.byteLength}`);
    assert.match(raw, /data-geometry="caliber-v1"/);
    assert.match(raw, /width="820"\s+height="280"\s+viewBox="0 0 820 280"/);
    assert.match(raw, /prefers-reduced-motion:\s*reduce/);
    assert.match(raw, /Caliber Display/);
    assert.match(raw, /Caliber Text/);
    assert.equal(hasUnsafeSvg(raw), false, `Unsafe SVG construct in ${path.basename(svgPath)}`);
    assert.doesNotMatch(raw, CALIBER_RETIRED_RE, `Retired hex found in ${path.basename(svgPath)}`);
    assert.ok(!raw.toUpperCase().includes('#005596'), `Sapphire #005596 forbidden in ${path.basename(svgPath)}`);
    assert.ok(!raw.toUpperCase().includes('#00335C'), `Deep navy #00335C forbidden in ${path.basename(svgPath)}`);
    for (const name of BANNED_CAMEL) {
      assert.ok(!raw.includes(name), `Found camelCase product name ${name} in ${path.basename(svgPath)}`);
    }

    const parser = sax.parser(true);
    let xmlError = null;
    const textNodes = [];
    const pillRects = [];
    let current = null;
    parser.onerror = (err) => { xmlError = err; };
    parser.onopentag = (node) => {
      if (node.name === 'rect' && String(node.attributes.class || '') === 'pl') {
        pillRects.push({
          x: Number(node.attributes.x || 0),
          y: Number(node.attributes.y || 0),
          w: Number(node.attributes.width || 0),
          h: Number(node.attributes.height || 0),
        });
      }
      if (node.name === 'text') {
        current = {
          cls: String(node.attributes.class || ''),
          x: Number(node.attributes.x || 0),
          y: Number(node.attributes.y || 0),
          text: '',
        };
      }
    };
    parser.ontext = (t) => { if (current) current.text += t; };
    parser.onclosetag = (name) => {
      if (name === 'text' && current) {
        textNodes.push({ ...current, text: current.text.trim() });
        current = null;
      }
    };
    parser.write(raw).close();
    assert.equal(xmlError, null, `Malformed SVG XML in ${path.basename(svgPath)}: ${xmlError?.message}`);
    assert.ok(textNodes.length > 0, `Expected <text> nodes in ${path.basename(svgPath)}`);
    assert.ok(!/font:700/.test(raw), `${path.basename(svgPath)} must match shipped Caliber Duo weights (<=600 Display, <=500 Text)`);
    assert.ok(!raw.includes('MAU'), `${path.basename(svgPath)} must use AAU (annual active users), not MAU`);
    assert.ok(!raw.includes('d="M28 216H792"'), `${path.basename(svgPath)} gate path must stop inside rx=8 corners`);
    for (const node of textNodes) {
      const rate = pxPerChar[node.cls];
      assert.ok(rate, `Unexpected <text> class "${node.cls}" in ${path.basename(svgPath)}`);
      if (node.cls === 'pt') {
        const pill = pillRects.find((r) => node.x >= r.x && node.x <= r.x + r.w && node.y >= r.y && node.y <= r.y + r.h + 4);
        assert.ok(pill, `No enclosing <rect class="pl"> found for pill text "${node.text}"`);
        assert.ok(node.text.length * rate <= pill.w - 8, `Pill overflow (${pill.w}px): "${node.text}"`);
        continue;
      }
      const rightBound =
        node.y >= 216 ? 786 :
        node.cls === 'h1' || node.y <= 55 ? 628 :
        node.x < 280 ? 250 :
        node.x < 550 ? 518 : 786;
      const estWidth = node.text.length * rate;
      assert.ok(
        node.x + estWidth <= rightBound,
        `SVG overflow (${path.basename(svgPath)}, ${node.cls}, est ${estWidth.toFixed(1)}px from x=${node.x} > ${rightBound}): "${node.text}"`,
      );
    }
  }
});

test('OVS MDX enforces frontmatter, 9 Wave OVS cross-refs, corrected repo ledger, license table, and route wiring', () => {
  const mdx = fs.readFileSync(MDX_PATH, 'utf8');
  const sidebar = fs.readFileSync(path.join(ROOT, 'sidebarsChaos.js'), 'utf8');
  const llms = fs.readFileSync(path.join(ROOT, 'scripts/build-dual-llms-txt.mjs'), 'utf8');

  const fm = mdx.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
  assert.match(fm, /^id:\s*omnivoice-persona-and-smartfit-dubbing$/m);
  assert.match(fm, /^title:\s*OmniVoice Persona & Smart Fit Dubbing Architecture$/m);
  assert.ok(mdx.includes('/img/chaos/omnivoice-persona-smartfit-architecture-dark.svg'));
  assert.ok(mdx.includes('/img/chaos/omnivoice-persona-smartfit-architecture-light.svg'));
  assert.match(mdx, /className="caliber-only-dark"/);
  assert.match(mdx, /className="caliber-only-light"/);
  assert.match(mdx, /\*\*tracked\*\*/i);
  const imgTags = mdx.match(/<img\b[^>]*>/g) ?? [];
  assert.equal(imgTags.length, 2, 'Expected 2 dual-theme <img> tags');
  for (const tag of imgTags) {
    assert.match(tag, /className="caliber-only-(?:dark|light)"/);
    assert.doesNotMatch(tag, /display\s*:/i, `Inline display override found in ${tag}`);
  }
  assert.match(mdx, /width="820"/);
  assert.match(mdx, /height="280"/);

  for (const id of WAVE_IDS) {
    assert.ok(mdx.includes(id), `Missing wave cross-ref ${id}`);
  }
  assert.ok(mdx.includes('AutomatestHQ/omg-brain'), 'Missing canonical OMG repo name');
  assert.ok(!mdx.includes('omg-shorts'), 'Stale omg-shorts repo name must not appear');
  assert.ok(!mdx.includes('[OVS-CC-E1]'), 'Stale [OVS-CC-E1] ID must be [OVS-CTL-E1]');
  for (const token of ['AGPL-3.0-only', 'CC-BY-NC', '100,000', 'annual active users', 'weight_usage_tag']) {
    assert.ok(mdx.includes(token), `Missing license firewall token ${token}`);
  }
  assert.ok(!mdx.includes('MAU'), 'Stale MAU wording must be annual active users (AAU)');
  assert.ok(!mdx.includes('commercial_weight_tag'), 'Use weight_usage_tag instead of commercial_weight_tag');
  for (const name of CANONICAL_NAMES) {
    assert.ok(mdx.includes(name), `Missing canonical product name ${name}`);
  }
  for (const name of BANNED_CAMEL) {
    assert.ok(!mdx.includes(name), `Found camelCase product name ${name} in MDX`);
  }

  assert.ok(sidebar.includes("'agents/omnivoice-persona-and-smartfit-dubbing'"));
  assert.ok(llms.includes("'/chaos/agents/omnivoice-persona-and-smartfit-dubbing'"));
});
