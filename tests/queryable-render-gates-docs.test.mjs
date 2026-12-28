import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { CALIBER_RETIRED_RE, SVG_UNSAFE_RE } from '../scripts/verify_brand_manifest.mjs';

const require = createRequire(import.meta.url);
const sax = require('sax');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MDX = path.join(ROOT, 'docs-chaos/agents/queryable-render-gates-and-review-loop.mdx');
const DARK = path.join(ROOT, 'static/img/chaos/queryable-render-review-loop-dark.svg');
const LIGHT = path.join(ROOT, 'static/img/chaos/queryable-render-review-loop-light.svg');

function assertValidXml(raw, label) {
  const parser = sax.parser(true);
  parser.onerror = (err) => { throw new Error(`${label} invalid XML: ${err.message}`); };
  parser.write(raw).close();
}

function assertRelatedLinksResolve(mdx) {
  const section = mdx.split(/^##\s+Related\b/m)[1] ?? '';
  const links = [...section.matchAll(/\]\((\/chaos\/[^)#]+)\)/g)].map((m) => m[1]);
  assert.ok(links.length >= 1, 'Expected at least one /chaos/ link in ## Related');
  for (const href of links) {
    const rel = href.replace(/^\/chaos\//, '');
    assert.ok(
      fs.existsSync(path.join(ROOT, 'docs-chaos', `${rel}.mdx`)) || fs.existsSync(path.join(ROOT, 'docs-chaos', `${rel}.md`)),
      `Broken Related link: ${href}`,
    );
  }
}

test('RAE dual-theme Caliber v2.0 SVGs satisfy 3584 B budget, XML/safety, zero-CLS 840x310, and 0% #005596', () => {
  for (const [p, bg] of [[DARK, '#0F172A'], [LIGHT, '#FFFFFF']]) {
    const buf = fs.readFileSync(p);
    const raw = buf.toString('utf8');
    const name = path.basename(p);
    assert.ok(buf.byteLength <= 3584, `${name} too large: ${buf.byteLength}`);
    assertValidXml(raw, name);
    assert.equal(SVG_UNSAFE_RE.test(raw), false, `${name} contains unsafe SVG construct`);
    assert.equal(CALIBER_RETIRED_RE.test(raw), false, `${name} contains retired Caliber token`);
    assert.equal(raw.toUpperCase().includes('#005596'), false, `${name} contains banned #005596`);
    assert.match(raw, /data-geometry="caliber-v1"/);
    assert.match(raw, /viewBox="0 0 840 310"\s+width="840"\s+height="310"/);
    assert.match(raw, /prefers-reduced-motion:\s*reduce/);
    assert.match(raw, new RegExp(`\\.bg\\{[^}]*fill:${bg}\\b`, 'i'));
  }
});

test('RAE MDX guide pairs zero-CLS figures, lists all 9 Wave RAE IDs, resolves Related links, and embeds valid JSON', () => {
  const mdx = fs.readFileSync(MDX, 'utf8');
  for (const code of ['[RAE-CE-E1]', '[RAE-CUT-E1]', '[RAE-CTL-E1]', '[RAE-SHF-E1]', '[RAE-CT-E1]', '[RAE-ATB-E1]', '[RAE-OMG-E1]', '[RAE-HUB-E1]', '[RAE-DOC-E1]']) {
    assert.ok(mdx.includes(code), `Missing ${code}`);
  }
  assert.match(mdx, /<figure className="caliber-lockup-frame">/);
  assert.match(mdx, /className="caliber-only-dark"[^>]*src="\/img\/chaos\/queryable-render-review-loop-dark\.svg"/);
  assert.match(mdx, /className="caliber-only-light"[^>]*src="\/img\/chaos\/queryable-render-review-loop-light\.svg"/);
  assert.match(mdx, /width="840" height="310"/);
  assertRelatedLinksResolve(mdx);
  JSON.parse(mdx.match(/```json\n([\s\S]*?)\n```/)?.[1] ?? '');
});
