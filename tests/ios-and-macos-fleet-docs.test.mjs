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

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function relLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA, hexB) {
  const lA = relLuminance(hexA);
  const lB = relLuminance(hexB);
  const [hi, lo] = lA >= lB ? [lA, lB] : [lB, lA];
  return (hi + 0.05) / (lo + 0.05);
}

function parseCssVars(cssBlock) {
  const vars = new Map();
  for (const m of cssBlock.matchAll(/(--[a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{3,6})/g)) {
    vars.set(m[1], m[2].toUpperCase());
  }
  return vars;
}

function assertPaletteContrast(vars, label) {
  for (const key of ['--bg', '--c', '--cs', '--i', '--m', '--e', '--acc']) {
    assert.ok(vars.has(key), `${label}: missing CSS token ${key}`);
  }
  const textPairs = [
    ['title on bg', vars.get('--i'), vars.get('--bg')],
    ['heading on card', vars.get('--i'), vars.get('--c')],
    ['body on card', vars.get('--m'), vars.get('--c')],
  ];
  for (const [name, fg, bg] of textPairs) {
    const ratio = contrastRatio(fg, bg);
    assert.ok(ratio >= 4.5, `${label} ${name} (${fg} on ${bg}) = ${ratio.toFixed(2)}:1 < 4.5:1`);
  }
  const uiPairs = [
    ['card stroke on bg', vars.get('--cs'), vars.get('--bg')],
    ['card stroke on card', vars.get('--cs'), vars.get('--c')],
    ['edge on bg', vars.get('--e'), vars.get('--bg')],
    ['accent on bg', vars.get('--acc'), vars.get('--bg')],
  ];
  for (const [name, fg, bg] of uiPairs) {
    const ratio = contrastRatio(fg, bg);
    assert.ok(ratio >= 3.0, `${label} ${name} (${fg} on ${bg}) = ${ratio.toFixed(2)}:1 < 3.0:1`);
  }
}

function assertPathBounds(d, label) {
  let x = 0;
  let y = 0;
  let cmd = '';
  const tokens = d.match(/[A-Za-z]|[-+]?(?:\d+\.?\d*|\.\d+)/g) ?? [];
  for (let i = 0; i < tokens.length; ) {
    if (/^[A-Za-z]$/.test(tokens[i])) {
      cmd = tokens[i++];
      continue;
    }
    const rel = cmd === cmd.toLowerCase();
    const op = cmd.toUpperCase();
    if (op === 'H') {
      x = rel ? x + Number(tokens[i++]) : Number(tokens[i++]);
    } else if (op === 'V') {
      y = rel ? y + Number(tokens[i++]) : Number(tokens[i++]);
    } else if (op === 'M' || op === 'L') {
      x = rel ? x + Number(tokens[i++]) : Number(tokens[i++]);
      y = rel ? y + Number(tokens[i++]) : Number(tokens[i++]);
    } else {
      assert.fail(`Unexpected path command "${cmd}" in ${label}`);
    }
    assert.ok(x >= 0 && x <= 840 && y >= 0 && y <= 310, `Path OOB (${x},${y}) in ${label}`);
  }
}

function parseAndValidateSvg(svgText, label) {
  const parser = sax.parser(true, { trim: false, normalize: false });
  const errors = [];
  const rects = [];
  const texts = [];
  const paths = [];
  const tags = [];
  const ids = new Map();
  let labelledBy = '';
  let styleText = '';
  let inStyle = false;
  let inDefs = false;
  let curText = null;
  let curMeta = null;
  const gStack = [{ cls: '', dx: 0, dy: 0 }];

  parser.onerror = (err) => errors.push(err.message);
  parser.onopentag = (node) => {
    tags.push(`${node.name}:${String(node.attributes.class || '')}`);
    if (node.name === 'svg') labelledBy = String(node.attributes['aria-labelledby'] || '');
    if (node.name === 'style') inStyle = true;
    if (node.name === 'defs') inDefs = true;
    if (node.name === 'g') {
      const parent = gStack[gStack.length - 1];
      const tm = String(node.attributes.transform || '').match(/translate\(\s*([-\d.]+)(?:[\s,]+([-\d.]+))?\s*\)/);
      const dx = parent.dx + (tm ? Number(tm[1]) : 0);
      const dy = parent.dy + (tm && tm[2] !== undefined ? Number(tm[2]) : 0);
      gStack.push({ cls: String(node.attributes.class || parent.cls), dx, dy });
    }
    if (node.name === 'rect') {
      const top = gStack[gStack.length - 1];
      rects.push({
        cls: String(node.attributes.class || ''),
        x: Number(node.attributes.x || 0) + top.dx,
        y: Number(node.attributes.y || 0) + top.dy,
        w: Number(node.attributes.width),
        h: Number(node.attributes.height),
      });
    }
    if (node.name === 'path' && !inDefs) {
      paths.push({ cls: String(node.attributes.class || ''), d: String(node.attributes.d || '') });
    }
    if (node.name === 'text') {
      const top = gStack[gStack.length - 1];
      const cls = String(node.attributes.class || top.cls);
      curText = {
        cls,
        x: Number(node.attributes.x || 0) + top.dx,
        y: Number(node.attributes.y || 0) + top.dy,
        text: '',
      };
    }
    if (node.name === 'title' || node.name === 'desc') {
      curMeta = { id: String(node.attributes.id || ''), text: '' };
    }
  };
  parser.ontext = (t) => {
    if (inStyle) styleText += t;
    if (curText) curText.text += t;
    if (curMeta) curMeta.text += t;
  };
  parser.onclosetag = (name) => {
    if (name === 'style') inStyle = false;
    if (name === 'defs') inDefs = false;
    if (name === 'g' && gStack.length > 1) gStack.pop();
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

  assert.equal(errors.length, 0, `${label} XML invalid: ${errors.join('; ')}`);
  const refIds = labelledBy.split(/\s+/).filter(Boolean);
  assert.ok(refIds.length >= 2, `${label} must reference title and desc via aria-labelledby`);
  for (const id of refIds) {
    assert.ok((ids.get(id) ?? '').length > 0, `${label} missing or empty aria-labelledby target #${id}`);
  }
  return { rects, texts, paths, tags, styleText };
}

function extractSection(md, heading) {
  const idx = md.indexOf(`\n${heading}\n`);
  if (idx === -1) return '';
  const rest = md.slice(idx + heading.length + 2);
  const next = rest.search(/\n## /);
  return next === -1 ? rest : rest.slice(0, next);
}

test('Caliber v2.0 Apple fleet SVGs satisfy size, XML, WCAG contrast, bounds, and theme polarity invariants', () => {
  const svgSpecs = [
    { rel: 'static/img/chaos/apple-ios-macos-fleet-architecture.svg', mode: 'dual' },
    { rel: 'static/img/chaos/apple-ios-macos-fleet-architecture-light.svg', mode: 'light' },
    { rel: 'static/img/chaos/apple-ios-macos-fleet-architecture-dark.svg', mode: 'dark' },
  ];
  const parsedDocs = [];

  for (const { rel, mode } of svgSpecs) {
    const svgPath = path.join(root, rel);
    assert.equal(fs.existsSync(svgPath), true, `Missing SVG: ${rel}`);
    const buf = fs.readFileSync(svgPath);
    const svg = buf.toString('utf8');

    assert.ok(buf.byteLength <= 3584, `${rel} exceeds 3584 bytes: ${buf.byteLength}`);
    assert.equal(svg.includes('data-geometry="caliber-v1"'), true, `${rel} missing data-geometry="caliber-v1"`);
    assert.equal(svg.includes('viewBox="0 0 840 310" width="840" height="310"'), true, `${rel} wrong viewBox/dimensions`);
    assert.equal(svg.includes('prefers-reduced-motion:reduce'), true, `${rel} missing reduced-motion rule`);
    assert.equal(svg.toUpperCase().includes('#' + '005596'), false, `${rel} contains banned sapphire hex`);
    assert.doesNotMatch(svg.toUpperCase(), /#E11D48/, `${rel} contains banned #E11D48`);
    assert.doesNotMatch(svg, CALIBER_RETIRED_RE, `${rel} contains retired Caliber hex/token`);
    assert.equal(hasUnsafeSvg(svg), false, `${rel} contains unsafe SVG constructs`);
    assert.equal(svg.includes('\u2014'), false, `${rel} must not contain U+2014 em-dash`);

    const doc = parseAndValidateSvg(svg, rel);
    const rootMatch = doc.styleText.match(/:root\s*\{([^}]+)\}/);
    assert.ok(rootMatch, `${rel} missing :root token block`);
    const rootVars = parseCssVars(rootMatch[1]);
    assertPaletteContrast(rootVars, `${rel} (:root)`);

    const darkMediaMatch = doc.styleText.match(/@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([^}]+)\}\s*\}/);
    if (mode === 'dual') {
      assert.equal(rootVars.get('--bg'), '#F2F7FC', `${rel} dual-theme light bg mismatch`);
      assert.equal(rootVars.get('--acc'), '#C4162A', `${rel} dual-theme light accent mismatch`);
      assert.ok(darkMediaMatch, `${rel} missing dark media override`);
      const darkVars = parseCssVars(darkMediaMatch[1]);
      assert.equal(darkVars.get('--bg'), '#0F172A', `${rel} dual-theme dark bg mismatch`);
      assert.equal(darkVars.get('--acc'), '#64748B', `${rel} dual-theme dark accent mismatch`);
      assertPaletteContrast(darkVars, `${rel} (dark media)`);
    } else if (mode === 'light') {
      assert.equal(rootVars.get('--bg'), '#F2F7FC', `${rel} light bg mismatch`);
      assert.equal(rootVars.get('--acc'), '#C4162A', `${rel} light accent mismatch`);
      assert.equal(darkMediaMatch, null, `${rel} light SVG must not include prefers-color-scheme:dark`);
    } else {
      assert.equal(rootVars.get('--bg'), '#0F172A', `${rel} dark bg mismatch`);
      assert.equal(rootVars.get('--acc'), '#64748B', `${rel} dark accent mismatch`);
      assert.equal(darkMediaMatch, null, `${rel} dark SVG must not include prefers-color-scheme:dark`);
    }
    assert.equal(doc.styleText.includes("[data-theme='dark']"), false, `${rel} must not ship dead [data-theme='dark'] inside standalone SVG`);

    for (const r of doc.rects) {
      assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.w <= 840 && r.y + r.h <= 310, `${rel} rect OOB: ${JSON.stringify(r)}`);
    }
    assert.equal(doc.paths.length, 2, `${rel} expected 2 connector paths`);
    for (const p of doc.paths) assertPathBounds(p.d, rel);

    const cards = doc.rects.filter((r) => r.cls === 'c');
    assert.equal(cards.length, 3, `${rel} expected 3 equal architecture column cards`);
    const fontSizeByClass = { t: 16, h: 12, m: 10.5 };
    for (const t of doc.texts) {
      const size = fontSizeByClass[t.cls];
      assert.ok(size, `${rel} unexpected text class "${t.cls}"`);
      const estW = t.text.length * (size * 0.56);
      if (t.cls === 't') {
        assert.ok(t.x >= 0 && t.x + estW <= 840 - 24, `${rel} title overflow: "${t.text}"`);
      } else {
        const card = cards.find((c) => t.x >= c.x && t.x <= c.x + c.w && t.y >= c.y && t.y <= c.y + c.h);
        assert.ok(card, `${rel} card text outside bounds: "${t.text}"`);
        assert.ok(t.x + estW <= card.x + card.w - 4, `${rel} card text overflow: "${t.text}"`);
      }
    }
    parsedDocs.push(doc);
  }

  for (let i = 1; i < parsedDocs.length; i += 1) {
    assert.deepEqual(parsedDocs[0].tags, parsedDocs[i].tags, 'SVG DOM tags drifted across theme variants');
    assert.deepEqual(parsedDocs[0].rects, parsedDocs[i].rects, 'SVG rect geometry drifted across theme variants');
    assert.deepEqual(parsedDocs[0].paths, parsedDocs[i].paths, 'SVG path geometry drifted across theme variants');
    assert.deepEqual(parsedDocs[0].texts, parsedDocs[i].texts, 'SVG text coords/content drifted across theme variants');
  }
});

test('iOS/macOS fleet guide enforces paired theme figure, contract terms, valid JSON/links, sidebar, and llms budget', () => {
  const mdxPath = path.join(root, 'docs-chaos/guides/ios-and-macos-fleet-and-zeromac-ci.mdx');
  const sidebarPath = path.join(root, 'sidebarsChaos.js');
  assert.equal(fs.existsSync(mdxPath), true, 'MDX guide must exist');

  const mdx = fs.readFileSync(mdxPath, 'utf8');
  const fm = mdx.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
  assert.match(fm, /^id:\s*ios-and-macos-fleet-and-zeromac-ci$/m);
  assert.match(fm, /^title:\s*.+/m);
  assert.match(fm, /^sidebar_label:\s*.+/m);
  assert.match(fm, /^description:\s*.+/m);

  const fig = mdx.match(/<figure\s+className=["']caliber-lockup-frame["'][^>]*>([\s\S]*?)<\/figure>/)?.[1] ?? '';
  const imgs = fig.match(/<img\b[^>]*>/g) ?? [];
  assert.equal(imgs.length, 2, 'MDX figure must pair dark and light SVG images');
  const pairs = imgs
    .map((tag) => {
      assert.match(tag, /width=["']840["']/);
      assert.match(tag, /height=["']310["']/);
      const cls = tag.match(/className=["']([^"']+)["']/)?.[1] ?? '';
      const src = tag.match(/src=["']([^"']+)["']/)?.[1] ?? '';
      return `${cls}:${src}`;
    })
    .sort();
  assert.deepEqual(pairs, [
    'caliber-only-dark:/img/chaos/apple-ios-macos-fleet-architecture-dark.svg',
    'caliber-only-light:/img/chaos/apple-ios-macos-fleet-architecture-light.svg',
  ]);

  for (const required of [
    'WKContentWorld.defaultClient',
    'ReplayKit',
    'SwiftTerm',
    'ScreenCaptureKit',
    'go-ios',
    'ITMS-90186',
    'macos-15',
    '.xcresult',
    'width="840"',
    'height="310"',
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
    'b9a79711f3',
    'fb0c63bcac',
    'b9a79711f33819d700441bd03419f02a7c10dc07',
    'fb0c63bcaca559020f94c84e49b7face04b5b961',
    'AutomatestHQ/shaft/pull/8733',
    'AutomatestHQ/chaos-engine/pull/1381',
  ]) {
    assert.equal(mdx.includes(required), true, `Missing required architecture contract term: ${required}`);
  }
  assert.match(mdx, /\|\s*`07\/09`\s*\|.*\[PR `#8733`\]\(https:\/\/github\.com\/AutomatestHQ\/shaft\/pull\/8733\),\s*`b9a79711f3`\)/);
  assert.match(mdx, /\|\s*`08\/09`\s*\|.*\[PR `#1381`\]\(https:\/\/github\.com\/AutomatestHQ\/chaos-engine\/pull\/1381\),\s*`fb0c63bcac`\)/);
  assert.equal(mdx.toLowerCase().includes('open in review'), false, 'MDX must not retain stale open in review text');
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
  assert.equal(contract.zeroMacRunner, 'macos-15');

  const relatedSection = extractSection(mdx, '## Related');
  assert.ok(relatedSection.length > 0, 'MDX must include ## Related');
  const relatedLinks = [...relatedSection.matchAll(/\]\((\/chaos\/[^)#]+)\)/g)].map((m) => m[1]);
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
