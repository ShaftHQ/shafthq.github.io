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
const MDX_PATH = path.join(ROOT, 'docs-chaos/agents/motion-director-choreography-and-a11y-gates.mdx');
const DARK_SVG = path.join(ROOT, 'static/img/chaos/motion-director-choreography-architecture-dark.svg');
const LIGHT_SVG = path.join(ROOT, 'static/img/chaos/motion-director-choreography-architecture-light.svg');
const WAVE_IDS = ['[LMD-CE-E1]', '[LMD-CUT-E1]', '[LMD-ATB-E1]', '[LMD-OMG-E1]', '[LMD-CTL-E1]', '[LMD-SHF-E1]', '[LMD-CT-E1]', '[LMD-HUB-E1]', '[LMD-DOC-E1]'];
const CANONICAL_NAMES = ['Chaos Engine', 'Chaos Cut', 'Chaos Control', 'Chaos Terminal', 'Chaos Hub', 'SHAFT Engine', 'Automatest', 'One More Game'];
const BANNED_CAMEL = ['ChaosEngine', 'ChaosCut', 'ChaosControl', 'ChaosTerminal', 'ChaosHub', 'ShaftEngine', 'OneMoreGame'];

function parseSvg(raw, label) {
  const parser = sax.parser(true);
  let xmlError = null;
  const rects = [];
  const texts = [];
  const tags = [];
  let cur = null;
  parser.onerror = (err) => { xmlError = err; };
  parser.onopentag = (node) => {
    tags.push(`${node.name}:${String(node.attributes.class || '')}`);
    if (node.name === 'rect') rects.push({ cls: String(node.attributes.class || ''), x: +node.attributes.x, y: +node.attributes.y, w: +node.attributes.width, h: +node.attributes.height });
    if (node.name === 'text') cur = { cls: String(node.attributes.class || ''), x: +node.attributes.x, y: +node.attributes.y, anchor: String(node.attributes['text-anchor'] || ''), text: '' };
  };
  parser.ontext = (t) => { if (cur) cur.text += t; };
  parser.onclosetag = (name) => {
    if (name === 'text' && cur) { texts.push({ ...cur, text: cur.text.trim() }); cur = null; }
  };
  parser.write(raw).close();
  assert.equal(xmlError, null, `Malformed XML in ${label}: ${xmlError?.message}`);
  return { rects, texts, tags };
}

test('LMD dual-theme SVGs honor Caliber v2.0 budget, parity, polarity, and dynamic geometry bounds', () => {
  const pxPerChar = { h1: 8.8, h2: 7.4, tx: 6.4, at: 6.4, pt: 6.9 };
  const parsed = [];
  for (const [svgPath, expectedBg] of [[DARK_SVG, '#0F172A'], [LIGHT_SVG, '#FFFFFF']]) {
    const buf = fs.readFileSync(svgPath);
    const raw = buf.toString('utf8');
    const name = path.basename(svgPath);
    assert.ok(buf.byteLength <= 3584, `${name} exceeds 3584 B: ${buf.byteLength}`);
    assert.match(raw, /data-geometry="caliber-v1"/);
    assert.match(raw, /viewBox="0 0 820 280"\s+width="820"\s+height="280"/);
    assert.match(raw, /prefers-reduced-motion:\s*reduce/);
    assert.match(raw, new RegExp(`\\.bg\\{[^}]*fill:${expectedBg}\\b`, 'i'), `${name} wrong .bg polarity`);
    assert.match(raw, /Caliber Display/);
    assert.match(raw, /Caliber Text/);
    assert.doesNotMatch(raw, /\bfont(?:-weight)?\s*[:=][^;}]*\b(?:[7-9]\d{2}|bold(?:er)?)\b/i);
    assert.equal(hasUnsafeSvg(raw), false);
    assert.doesNotMatch(raw, CALIBER_RETIRED_RE);
    for (const banned of ['#005596', '#00335C', '#111827', '#0B1220']) assert.ok(!raw.toUpperCase().includes(banned), `Banned ${banned} in ${name}`);
    for (const camel of BANNED_CAMEL) assert.ok(!raw.includes(camel), `CamelCase ${camel} in ${name}`);
    const doc = parseSvg(raw, name);
    for (const r of doc.rects) assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.w <= 820 && r.y + r.h <= 280, `Rect OOB in ${name}`);
    const pills = doc.rects.filter((r) => r.cls === 'pl' && r.w >= 40);
    const cards = doc.rects.filter((r) => r.cls === 'cd' || r.cls === 'ca');
    for (const t of doc.texts) {
      const rate = pxPerChar[t.cls];
      assert.ok(rate, `Unexpected class ${t.cls}`);
      if (t.cls === 'pt') {
        const pill = pills.find((r) => t.x >= r.x && t.x <= r.x + r.w && t.y >= r.y && t.y <= r.y + r.h);
        assert.ok(t.anchor === 'middle' && pill && Math.abs(t.x - (pill.x + pill.w / 2)) <= 1, `Pill off-center: "${t.text}"`);
        const halfW = (t.text.length * rate) / 2;
        assert.ok(t.x - halfW >= pill.x + 4 && t.x + halfW <= pill.x + pill.w - 4, `Pill overflow: "${t.text}"`);
      } else if (t.cls === 'h1') {
        assert.ok(t.x + t.text.length * rate <= 622, `Title overflow: "${t.text}"`);
      } else {
        const card = cards.find((r) => t.x >= r.x && t.x <= r.x + r.w && t.y >= r.y && t.y <= r.y + r.h);
        assert.ok(card && t.x + t.text.length * rate <= card.x + card.w - 4, `Card overflow (${t.cls}): "${t.text}"`);
      }
    }
    parsed.push(doc);
  }
  assert.deepEqual(parsed[0].tags, parsed[1].tags, 'Dark/light SVG DOM tags drifted');
  assert.deepEqual(parsed[0].texts.map((t) => t.text), parsed[1].texts.map((t) => t.text), 'Dark/light SVG text drifted');
});

test('LMD MDX enforces figure theme pairing, WCAG/dotLottie guards, valid JSON/links, and chaos/llms-only routing', () => {
  const mdx = fs.readFileSync(MDX_PATH, 'utf8');
  const sidebar = fs.readFileSync(path.join(ROOT, 'sidebarsChaos.js'), 'utf8');
  const llms = fs.readFileSync(path.join(ROOT, 'scripts/build-dual-llms-txt.mjs'), 'utf8');
  assert.match(mdx.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '', /^id:\s*motion-director-choreography-and-a11y-gates$/m);
  assert.match(mdx, /\*\*tracked\*\*/i);
  const fig = mdx.match(/<figure\s+className=["']caliber-lockup-frame["'][^>]*>([\s\S]*?)<\/figure>/)?.[1] ?? '';
  const imgs = fig.match(/<img\b[^>]*>/g) ?? [];
  assert.equal(imgs.length, 2);
  const pairs = imgs.map((tag) => {
    assert.doesNotMatch(tag, /display\s*:/i);
    assert.match(tag, /width=["']820["']/);
    assert.match(tag, /height=["']280["']/);
    const cls = tag.match(/className=["']([^"']+)["']/)?.[1] ?? '';
    const src = tag.match(/src=["']([^"']+)["']/)?.[1] ?? '';
    return `${cls}:${src}`;
  }).sort();
  assert.deepEqual(pairs, [
    'caliber-only-dark:/img/chaos/motion-director-choreography-architecture-dark.svg',
    'caliber-only-light:/img/chaos/motion-director-choreography-architecture-light.svg',
  ]);
  for (const name of CANONICAL_NAMES) assert.ok(mdx.includes(name), `Missing ${name}`);
  for (const name of BANNED_CAMEL) assert.ok(!mdx.includes(name), `CamelCase ${name}`);
  for (const id of WAVE_IDS) assert.ok(mdx.includes(id), `Missing ${id}`);
  for (const token of ['LocalVectorMotionExportLease', 'ANIMATOR_DURATION_SCALE', 'runExpressions: false', 'transform: none', 'MAX_APPROVALS = 1', 'PD-textlogo']) {
    assert.ok(mdx.includes(token), `Missing ${token}`);
  }
  JSON.parse(mdx.match(/```json\n([\s\S]*?)\n```/)?.[1] ?? '');
  const relLinks = [...(mdx.split(/^##\s+Related\b/m)[1] ?? '').matchAll(/\]\((\/chaos\/[^)]+)\)/g)].map((m) => m[1]);
  assert.ok(relLinks.length >= 1);
  for (const l of relLinks) {
    const base = path.join(ROOT, l.replace(/^\/chaos\//, 'docs-chaos/'));
    assert.ok(fs.existsSync(`${base}.mdx`) || fs.existsSync(`${base}.md`), `Broken Related link: ${l}`);
  }
  assert.ok(sidebar.includes("'agents/motion-director-choreography-and-a11y-gates'"));
  const { artifacts } = buildArtifacts(ROOT);
  const route = '/chaos/agents/motion-director-choreography-and-a11y-gates';
  assert.ok(!llms.includes(`'${route}'`));
  assert.ok(!artifacts['llms.txt'].includes(route));
  assert.ok(artifacts['chaos/llms.txt'].includes(route));
});
