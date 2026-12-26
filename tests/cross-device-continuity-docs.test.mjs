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
const MDX_PATH = path.join(ROOT, 'docs-chaos/agents/cross-device-continuity-and-studio-ingest.mdx');
const DARK_SVG = path.join(ROOT, 'static/img/chaos/cross-device-continuity-architecture-dark.svg');
const LIGHT_SVG = path.join(ROOT, 'static/img/chaos/cross-device-continuity-architecture-light.svg');
const WAVE_IDS = ['[NKL-CE-E1]', '[NKL-CUT-E1]', '[NKL-CTL-E1]', '[NKL-SHF-E1]', '[NKL-CT-E1]', '[NKL-ATB-E1]', '[NKL-OMG-E1]', '[NKL-HUB-E1]', '[NKL-DOC-E1]'];
const CANONICAL_NAMES = ['Chaos Engine', 'Chaos Cut', 'Chaos Control', 'Chaos Terminal', 'Chaos Hub', 'SHAFT Engine', 'Automatest', 'One More Game'];
const BANNED_CAMEL_RE = /\b(?:ChaosEngine|ChaosCut|ChaosControl|ChaosTerminal|ChaosHub|ShaftEngine|OneMoreGame|PixelMohab)\b/i;

function assertPathBounds(d, label) {
  let x = 0; let y = 0; let cmd = '';
  const tokens = d.match(/[A-Za-z]|[-+]?(?:\d+\.?\d*|\.\d+)/g) ?? [];
  for (let i = 0; i < tokens.length; ) {
    if (/^[A-Za-z]$/.test(tokens[i])) { cmd = tokens[i++]; continue; }
    const rel = cmd === cmd.toLowerCase(); const op = cmd.toUpperCase();
    if (op === 'H') { x = rel ? x + +tokens[i++] : +tokens[i++]; }
    else if (op === 'V') { y = rel ? y + +tokens[i++] : +tokens[i++]; }
    else if (op === 'M' || op === 'L') { x = rel ? x + +tokens[i++] : +tokens[i++]; y = rel ? y + +tokens[i++] : +tokens[i++]; }
    else { assert.fail(`Unexpected path op ${cmd} in ${label}`); }
    assert.ok(x >= 0 && x <= 840 && y >= 0 && y <= 310, `Path OOB (${x},${y}) in ${label}`);
  }
}

function parseSvg(raw, label) {
  const parser = sax.parser(true);
  let xmlError = null;
  const rects = []; const texts = []; const paths = []; const tags = []; const ids = new Map();
  let labelledBy = ''; let cur = null; let curId = null;
  parser.onerror = (err) => { xmlError = err; };
  parser.onopentag = (node) => {
    tags.push(`${node.name}:${String(node.attributes.class || '')}`);
    if (node.name === 'svg') labelledBy = String(node.attributes['aria-labelledby'] || '');
    if (node.name === 'rect') rects.push({ cls: String(node.attributes.class || ''), x: +node.attributes.x, y: +node.attributes.y, w: +node.attributes.width, h: +node.attributes.height });
    if (node.name === 'path') paths.push({ cls: String(node.attributes.class || ''), d: String(node.attributes.d || '') });
    if (node.name === 'text') cur = { cls: String(node.attributes.class || ''), x: +node.attributes.x, y: +node.attributes.y, anchor: String(node.attributes['text-anchor'] || ''), text: '' };
    if (node.name === 'title' || node.name === 'desc') curId = { id: String(node.attributes.id || ''), text: '' };
  };
  parser.ontext = (t) => { if (cur) cur.text += t; if (curId) curId.text += t; };
  parser.onclosetag = (name) => {
    if (name === 'text' && cur) { texts.push({ ...cur, text: cur.text.trim() }); cur = null; }
    if ((name === 'title' || name === 'desc') && curId) { ids.set(curId.id, curId.text.trim()); curId = null; }
  };
  parser.write(raw).close();
  assert.equal(xmlError, null, `Malformed XML in ${label}: ${xmlError?.message}`);
  const refIds = labelledBy.split(/\s+/).filter(Boolean);
  assert.ok(refIds.length >= 2, `Missing aria-labelledby ids in ${label}`);
  for (const id of refIds) assert.ok((ids.get(id) ?? '').length > 0, `Unresolved or empty aria-labelledby #${id} in ${label}`);
  return { rects, texts, paths, tags };
}

test('NKL dual-theme SVGs honor Caliber v2.0 budget, parity, polarity, and dynamic geometry bounds', () => {
  const pxPerChar = { h1: 8.8, h2: 7.4, tx: 6.4, at: 6.4, pt: 6.9 };
  const parsed = [];
  for (const [svgPath, expectedBg] of [[DARK_SVG, '#0F172A'], [LIGHT_SVG, '#FFFFFF']]) {
    const buf = fs.readFileSync(svgPath);
    const raw = buf.toString('utf8');
    const name = path.basename(svgPath);
    assert.ok(buf.byteLength <= 3584, `${name} exceeds 3584 B: ${buf.byteLength}`);
    assert.match(raw, /data-geometry="caliber-v1"/);
    assert.match(raw, /viewBox="0 0 840 310"\s+width="840"\s+height="310"/);
    assert.match(raw, /prefers-reduced-motion:\s*reduce/);
    assert.match(raw, new RegExp(`\\.bg\\{[^}]*fill:${expectedBg}\\b`, 'i'), `${name} wrong .bg polarity`);
    assert.match(raw, /Caliber Display/);
    assert.match(raw, /Caliber Text/);
    const weights = [...raw.matchAll(/(?:font:\s*([0-9a-z]+)\s+\d|font-weight\s*[:=]\s*["']?([0-9a-z]+))/gi)].map((m) => (m[1] || m[2]).toLowerCase());
    assert.ok(weights.length >= 5, `${name} missing font-weight declarations`);
    for (const w of weights) assert.ok(w === '500' || w === '600', `Disallowed font-weight "${w}" in ${name}`);
    assert.equal(hasUnsafeSvg(raw), false);
    assert.doesNotMatch(raw, CALIBER_RETIRED_RE);
    for (const banned of ['#005596', '#00335C', '#111827', '#0B1220']) assert.ok(!raw.toUpperCase().includes(banned), `Banned ${banned} in ${name}`);
    assert.doesNotMatch(raw, BANNED_CAMEL_RE, `CamelCase product name in ${name}`);
    const doc = parseSvg(raw, name);
    for (const r of doc.rects) assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.w <= 840 && r.y + r.h <= 310, `Rect OOB in ${name}`);
    for (const p of doc.paths) assertPathBounds(p.d, name);
    const pills = doc.rects.filter((r) => r.cls === 'pl' && r.w >= 40);
    const cards = doc.rects.filter((r) => r.cls === 'cd' || r.cls === 'ca');
    assert.ok(pills.length >= 1, `Missing pill rect in ${name}`);
    for (const t of doc.texts) {
      const rate = pxPerChar[t.cls];
      assert.ok(rate, `Unexpected class ${t.cls}`);
      if (t.cls === 'pt') {
        const pill = pills.find((r) => t.x >= r.x && t.x <= r.x + r.w && t.y >= r.y && t.y <= r.y + r.h);
        assert.ok(t.anchor === 'middle' && pill && Math.abs(t.x - (pill.x + pill.w / 2)) <= 1, `Pill off-center: "${t.text}"`);
        const halfW = (t.text.length * rate) / 2;
        assert.ok(t.x - halfW >= pill.x + 4 && t.x + halfW <= pill.x + pill.w - 4, `Pill overflow: "${t.text}"`);
      } else if (t.cls === 'h1') {
        assert.ok(t.x + t.text.length * rate <= pills[0].x - 4, `Title overflow: "${t.text}"`);
      } else {
        const card = cards.find((r) => t.x >= r.x && t.x <= r.x + r.w && t.y >= r.y && t.y <= r.y + r.h);
        assert.ok(card && t.x + t.text.length * rate <= card.x + card.w - 4, `Card overflow (${t.cls}): "${t.text}"`);
      }
    }
    parsed.push(doc);
  }
  assert.deepEqual(parsed[0].tags, parsed[1].tags, 'Dark/light SVG DOM tags drifted');
  assert.deepEqual(parsed[0].rects, parsed[1].rects, 'Dark/light SVG rect geometry drifted');
  assert.deepEqual(parsed[0].paths, parsed[1].paths, 'Dark/light SVG path geometry drifted');
  assert.deepEqual(parsed[0].texts, parsed[1].texts, 'Dark/light SVG text or coords drifted');
});

test('NKL MDX enforces figure theme pairing, SPDX/continuity invariants, valid JSON/links, and chaos/llms-only routing', () => {
  const mdx = fs.readFileSync(MDX_PATH, 'utf8');
  const sidebar = fs.readFileSync(path.join(ROOT, 'sidebarsChaos.js'), 'utf8');
  const llms = fs.readFileSync(path.join(ROOT, 'scripts/build-dual-llms-txt.mjs'), 'utf8');
  const fm = mdx.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
  assert.match(fm, /^id:\s*cross-device-continuity-and-studio-ingest$/m);
  assert.match(fm, /^title:\s*.+/m);
  assert.match(fm, /^sidebar_label:\s*.+/m);
  assert.match(fm, /^description:\s*.+/m);
  assert.match(mdx, /^> \*\*Status:\*\*.*?\*\*tracked\*\*/m);
  const fig = mdx.match(/<figure\s+className=["']caliber-lockup-frame["'][^>]*>([\s\S]*?)<\/figure>/)?.[1] ?? '';
  const imgs = fig.match(/<img\b[^>]*>/g) ?? [];
  assert.equal(imgs.length, 2);
  const pairs = imgs.map((tag) => {
    assert.doesNotMatch(tag, /display\s*:/i);
    assert.match(tag, /width=["']840["']/);
    assert.match(tag, /height=["']310["']/);
    const cls = tag.match(/className=["']([^"']+)["']/)?.[1] ?? '';
    const src = tag.match(/src=["']([^"']+)["']/)?.[1] ?? '';
    return `${cls}:${src}`;
  }).sort();
  assert.deepEqual(pairs, [
    'caliber-only-dark:/img/chaos/cross-device-continuity-architecture-dark.svg',
    'caliber-only-light:/img/chaos/cross-device-continuity-architecture-light.svg',
  ]);
  for (const name of CANONICAL_NAMES) assert.ok(mdx.includes(name), `Missing ${name}`);
  assert.doesNotMatch(mdx.replace(/https?:\/\/[^\s)]+|\/chaos\/[^\s)]+/g, ''), BANNED_CAMEL_RE, 'CamelCase product name in MDX');
  for (const id of WAVE_IDS) assert.ok(mdx.includes(id), `Missing ${id}`);
  for (const token of ['MPL-2.0', 'GPL-3.0-or-later', '27 Peer Toggles', 'NectarLink #1675', 'NectarLink #1729', 'DOZE_REST', 'Ed25519', 'ML-DSA-65', 'Standard', 'Assist', 'Elevated', '185 markets', 'libopus 1.6.1', 'CROSS_DEVICE_CONTINUITY_DELTA', 'Pixel Mohab', '18.97:1', '18.57:1']) {
    assert.ok(mdx.includes(token), `Missing ${token}`);
  }
  const spec = JSON.parse(mdx.match(/```json\n([\s\S]*?)\n```/)?.[1] ?? '');
  assert.equal(spec.wave, 'NKL');
  assert.equal(spec.status, 'tracked');
  assert.equal(spec.peer_toggles, 27);
  assert.deepEqual(spec.privilege_tiers, ['Standard', 'Assist', 'Elevated']);
  assert.deepEqual(spec.nectarlink_remediations, ['NectarLink #1675', 'NectarLink #1729']);
  const relLinks = [...(mdx.split(/^##\s+Related\b/m)[1] ?? '').matchAll(/\]\((\/chaos\/[^)]+)\)/g)].map((m) => m[1]);
  assert.ok(relLinks.length >= 1);
  for (const l of relLinks) {
    const base = path.join(ROOT, l.replace(/^\/chaos\//, 'docs-chaos/'));
    assert.ok(fs.existsSync(`${base}.mdx`) || fs.existsSync(`${base}.md`), `Broken Related link: ${l}`);
  }
  assert.ok(sidebar.includes("'agents/cross-device-continuity-and-studio-ingest'"));
  const { artifacts } = buildArtifacts(ROOT);
  const route = '/chaos/agents/cross-device-continuity-and-studio-ingest';
  assert.doesNotMatch(llms, new RegExp(`['"]${route}['"]`));
  assert.ok(!artifacts['llms.txt'].includes(route));
  assert.ok(artifacts['chaos/llms.txt'].includes(route));
});
