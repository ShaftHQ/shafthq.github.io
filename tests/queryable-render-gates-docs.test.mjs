import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MDX = path.join(ROOT, 'docs-chaos/agents/queryable-render-gates-and-review-loop.mdx');
const DARK = path.join(ROOT, 'static/img/chaos/queryable-render-review-loop-dark.svg');
const LIGHT = path.join(ROOT, 'static/img/chaos/queryable-render-review-loop-light.svg');

test('RAE dual-theme Caliber v2.0 SVGs satisfy 3584 B budget, zero-CLS 840x310, and 0% #005596', () => {
  for (const [p, bg] of [[DARK, '#0F172A'], [LIGHT, '#FFFFFF']]) {
    const buf = fs.readFileSync(p);
    const raw = buf.toString('utf8');
    assert.ok(buf.byteLength <= 3584, `${path.basename(p)} too large: ${buf.byteLength}`);
    assert.match(raw, /data-geometry="caliber-v1"/);
    assert.match(raw, /viewBox="0 0 840 310"\s+width="840"\s+height="310"/);
    assert.match(raw, /prefers-reduced-motion:\s*reduce/);
    assert.match(raw, new RegExp(`\\.bg\\{[^}]*fill:${bg}\\b`, 'i'));
    for (const banned of ['#005596', '#0B1220', '#111827']) {
      assert.ok(!raw.toUpperCase().includes(banned), `Banned token ${banned}`);
    }
  }
});

test('RAE MDX guide pairs zero-CLS figures, lists all 9 Wave RAE IDs, and embeds valid JSON', () => {
  const mdx = fs.readFileSync(MDX, 'utf8');
  for (const code of ['[RAE-CE-E1]', '[RAE-CUT-E1]', '[RAE-CTL-E1]', '[RAE-SHF-E1]', '[RAE-CT-E1]', '[RAE-ATB-E1]', '[RAE-OMG-E1]', '[RAE-HUB-E1]', '[RAE-DOC-E1]']) {
    assert.ok(mdx.includes(code), `Missing ${code}`);
  }
  const imgs = mdx.match(/<img\b[^>]*>/g) ?? [];
  assert.equal(imgs.length, 2);
  JSON.parse(mdx.match(/```json\n([\s\S]*?)\n```/)?.[1] ?? '');
});
