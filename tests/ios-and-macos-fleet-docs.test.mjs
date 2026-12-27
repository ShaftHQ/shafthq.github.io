import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CALIBER_RETIRED_RE, hasUnsafeSvg } from '../scripts/verify_brand_manifest.mjs';
import { buildArtifacts, estimateTokenCount } from '../scripts/build-dual-llms-txt.mjs';

const require = createRequire(import.meta.url);
const sax = require('sax');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

function parseAndValidateSvg(svgText) {
  const parser = sax.parser(true, { trim: false, normalize: false });
  const errors = [];
  const rects = [];
  const texts = [];
  const ids = new Map();
  let labelledBy = '';
  let curText = null;
  let curMeta = null;

  let groupCls = '';
  let groupDx = 0;

  parser.onerror = (err) => errors.push(err.message);
  parser.onopentag = (node) => {
    if (node.name === 'svg') labelledBy = String(node.attributes['aria-labelledby'] || '');
    if (node.name === 'g') {
      groupCls = String(node.attributes.class || '');
      const tm = String(node.attributes.transform || '').match(/translate\(\s*([-\d.]+)/);
      groupDx = tm ? Number(tm[1]) : 0;
    }
    if (node.name === 'rect') {
      rects.push({
        cls: String(node.attributes.class || ''),
        x: Number(node.attributes.x || 0),
        y: Number(node.attributes.y || 0),
        w: Number(node.attributes.width),
        h: Number(node.attributes.height),
      });
    }
    if (node.name === 'text') {
      const cls = String(node.attributes.class || groupCls);
      const size = cls === 't' ? 16 : cls === 'h' ? 12 : 10.5;
      curText = {
        cls,
        x: Number(node.attributes.x || 0) + groupDx,
        y: Number(node.attributes.y || 0),
        size,
        text: '',
      };
    }
    if (node.name === 'title' || node.name === 'desc') {
      curMeta = { id: String(node.attributes.id || ''), text: '' };
    }
  };
  parser.ontext = (t) => {
    if (curText) curText.text += t;
    if (curMeta) curMeta.text += t;
  };
  parser.onclosetag = (name) => {
    if (name === 'g') {
      groupCls = '';
      groupDx = 0;
    }
    if (name === 'text' && curText) {
      texts.push({ ...curText, text: curText.text.trim() });
      curText = null;
    }
    if ((name === 'title' || name === 'desc') && curMeta) {
      ids.set(curMeta.id, curMeta.text.trim());
      curMeta = null;
    }
  };
  parser.write(svgText).close();

  assert.equal(errors.length, 0, `SVG XML invalid: ${errors.join('; ')}`);
  const refIds = labelledBy.split(/\s+/).filter(Boolean);
  assert.ok(refIds.length >= 2, 'SVG must reference title and desc via aria-labelledby');
  for (const id of refIds) {
    assert.ok((ids.get(id) ?? '').length > 0, `Missing or empty aria-labelledby target #${id}`);
  }
  return { rects, texts };
}

test('iOS/macOS fleet guide and Caliber v2.0 zero-CLS SVG satisfy brand, geometry, contrast, and clean-room invariants', () => {
  const mdxPath = path.join(root, 'docs-chaos/guides/ios-and-macos-fleet-and-zeromac-ci.mdx');
  const svgPath = path.join(root, 'static/img/chaos/apple-ios-macos-fleet-architecture.svg');
  const sidebarPath = path.join(root, 'sidebarsChaos.js');
  assert.equal(fs.existsSync(mdxPath), true, 'MDX guide must exist');
  assert.equal(fs.existsSync(svgPath), true, 'Architecture SVG must exist');

  const mdx = fs.readFileSync(mdxPath, 'utf8');
  const svgBuf = fs.readFileSync(svgPath);
  const svg = svgBuf.toString('utf8');

  assert.ok(svgBuf.byteLength <= 3584, `SVG exceeds 3584 bytes: ${svgBuf.byteLength}`);
  assert.equal(svg.includes('data-geometry="caliber-v1"'), true);
  assert.equal(svg.includes('viewBox="0 0 840 310" width="840" height="310"'), true);
  assert.equal(svg.includes('@media (prefers-color-scheme:dark)'), true);
  assert.equal(svg.includes("[data-theme='dark']"), true);
  assert.equal(svg.includes('prefers-reduced-motion:reduce'), true);
  assert.equal(svg.toUpperCase().includes('#' + '005596'), false, 'Legacy sapphire hex is banned');
  assert.doesNotMatch(svg, CALIBER_RETIRED_RE, 'Retired Caliber hex or token found in SVG');
  assert.equal(hasUnsafeSvg(svg), false, 'SVG contains unsafe constructs');
  assert.equal(svg.includes('\u2014'), false, 'SVG must not contain U+2014 em-dash');
  assert.equal(
    svg.includes('#0F172A') &&
      svg.includes('#162033') &&
      svg.includes('#64748B') &&
      svg.includes('#C4162A') &&
      svg.includes('#F2F7FC') &&
      svg.includes('#FFFFFF') &&
      svg.includes('#526378') &&
      svg.includes('#181D27') &&
      svg.includes('#00335C'),
    true,
    'SVG must declare Caliber v2.0 dark and light palette tokens',
  );
  assert.doesNotMatch(svg, /stroke\s*[:=]\s*["']?#cbd5e1/i, 'Light-mode card stroke must use #526378 (>=3.0:1), not #CBD5E1');

  const { rects, texts } = parseAndValidateSvg(svg);
  for (const r of rects) {
    assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.w <= 840 && r.y + r.h <= 310, `Rect OOB: ${JSON.stringify(r)}`);
  }
  const cards = rects.filter((r) => r.cls === 'c');
  assert.equal(cards.length, 3, 'Expected 3 equal architecture column cards');
  for (const t of texts) {
    if (t.y >= 64) {
      const card = cards.find((c) => t.x >= c.x && t.x <= c.x + c.w && t.y >= c.y && t.y <= c.y + c.h);
      assert.ok(card, `Card text outside card bounds: "${t.text}"`);
      const estW = t.text.length * (t.size * 0.56);
      assert.ok(t.x + estW <= card.x + card.w - 4, `Card text overflow: "${t.text}"`);
    }
  }

  for (const required of [
    'WKContentWorld.defaultClient',
    'ReplayKit',
    'SwiftTerm',
    'ScreenCaptureKit',
    'go-ios',
    'ITMS-90186',
    'width="840"',
    'height="310"',
    'apple-ios-macos-fleet-architecture.svg',
    '[APPLE-CORE-CT-E1]',
    '[APPLE-MAC-CC-E2]',
    '[APPLE-TERM-UI-E3]',
    '[APPLE-CC-IOS-T1-E4]',
    '[APPLE-CC-IOS-GUIDE-E5]',
    '[APPLE-CC-IOS-T2-E6]',
    '[APPLE-SHF-ORACLE-E7]',
    '[APPLE-CE-ROUTER-E8]',
    '[APPLE-DOCS-E9]',
    'ed119480c1',
    '93c850bee2',
    '328f80c52a',
    '8baf43dad5',
    'AutomatestHQ/shaft/pull/8733',
    'AutomatestHQ/chaos-engine/pull/1381',
  ]) {
    assert.equal(mdx.includes(required), true, `Missing required architecture contract term: ${required}`);
  }
  assert.equal(mdx.toUpperCase().includes('#' + '005596'), false, 'Legacy sapphire hex is banned in MDX');
  assert.doesNotMatch(mdx, CALIBER_RETIRED_RE, 'Retired Caliber hex or token found in MDX');
  assert.equal(mdx.includes('\u2014'), false, 'MDX must not contain U+2014 em-dash');

  const jsonMatch = mdx.match(/```json\n([\s\S]*?)\n```/);
  assert.ok(jsonMatch, 'MDX must include a fenced JSON contract block');
  const contract = JSON.parse(jsonMatch[1]);
  assert.equal(contract.wave, 'APPLE-PARITY');
  assert.equal(contract.slot, '09/09');
  assert.equal(contract.copiedCopyleftLines, 0);
  assert.equal(contract.maxApprovals, 1);

  const relatedIdx = mdx.indexOf('## Related');
  assert.ok(relatedIdx !== -1, 'MDX must include ## Related');
  const relatedLinks = [...mdx.slice(relatedIdx).matchAll(/\]\((\/chaos\/[^)#]+)\)/g)].map((m) => m[1]);
  assert.ok(relatedLinks.length >= 3, 'MDX ## Related must contain internal /chaos/ links');
  for (const href of relatedLinks) {
    const rel = href.replace(/^\/chaos\//, '');
    const mdxFile = path.join(root, 'docs-chaos', `${rel}.mdx`);
    const mdFile = path.join(root, 'docs-chaos', `${rel}.md`);
    assert.ok(fs.existsSync(mdxFile) || fs.existsSync(mdFile), `Broken Related link: ${href}`);
  }

  const sidebar = fs.readFileSync(sidebarPath, 'utf8');
  assert.ok(sidebar.includes("'guides/ios-and-macos-fleet-and-zeromac-ci'"), 'Guide must be registered in sidebarsChaos.js');

  const { artifacts } = buildArtifacts(root);
  const route = '/chaos/guides/ios-and-macos-fleet-and-zeromac-ci';
  assert.ok(artifacts['chaos/llms.txt'].includes(route), 'Guide must appear in chaos/llms.txt');
  assert.ok(estimateTokenCount(artifacts['llms.txt']) < 4096, 'Root llms.txt exceeded 4096 estTokens');
});
