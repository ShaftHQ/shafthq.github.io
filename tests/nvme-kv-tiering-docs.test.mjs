import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ALLOWED_CALIBER_HEXES = new Set(['#FFFFFF', '#00335C', '#C4162A', '#526378', '#0F172A']);
const UNSAFE_SVG_RE = /<script\b|<foreignObject\b|\bon[a-z]+\s*=|javascript\s*:|data\s*:\s*text\/html/i;

test('nvme-kv-tiering-and-craq MDX has valid frontmatter, zero-CLS img dimensions, and key terms', () => {
  const mdx = fs.readFileSync(path.join(ROOT, 'docs-chaos/agents/nvme-kv-tiering-and-craq.mdx'), 'utf8');
  assert.match(mdx, /^---\nid: nvme-kv-tiering-and-craq\n/);
  assert.match(mdx, /src="\/img\/chaos\/nvme-kv-tiering-3fs\.svg"/);
  assert.match(mdx, /width="800"/);
  assert.match(mdx, /height="272"/);
  for (const needle of [
    '3FSK',
    'CRAQ',
    'USRBIO',
    'llama.cpp',
    'vLLM-LMCache',
    'Ollama',
    'nvme_kv_tiering.py',
    'nvme_kv_slot_oracle.py',
    'nvme_kv_slot_guard.py',
    'nvme_kv_mesh_probe.py',
    'nvme_episode_kv_store.py',
  ]) {
    assert.ok(mdx.includes(needle), `missing ${needle}`);
  }
});

test('nvme-kv-tiering-3fs.svg is < 3584 B, dual-theme, zero-CLS, and reduced-motion safe', () => {
  const svgPath = path.join(ROOT, 'static/img/chaos/nvme-kv-tiering-3fs.svg');
  const buf = fs.readFileSync(svgPath);
  assert.ok(buf.length < 3584, `SVG size ${buf.length} B must be < 3584 B`);
  const svg = buf.toString('utf8');
  assert.match(svg, /viewBox="0 0 800 272"/);
  assert.match(svg, /width="800"/);
  assert.match(svg, /height="272"/);
  assert.match(svg, /color-scheme:\s*light dark/);
  assert.match(svg, /light-dark\(/);
  assert.match(svg, /prefers-reduced-motion:\s*reduce/);
  assert.doesNotMatch(svg, UNSAFE_SVG_RE);
  const hexes = [...svg.matchAll(/#[0-9a-fA-F]{3,8}\b/g)].map((m) => m[0].toUpperCase());
  assert.ok(hexes.length > 0);
  for (const hex of hexes) {
    assert.ok(ALLOWED_CALIBER_HEXES.has(hex), `Unexpected non-Caliber hex ${hex}`);
  }
});

test('sidebarsChaos and build-dual-llms-txt register nvme-kv-tiering-and-craq cleanly', () => {
  const sb = fs.readFileSync(path.join(ROOT, 'sidebarsChaos.js'), 'utf8');
  const llms = fs.readFileSync(path.join(ROOT, 'scripts/build-dual-llms-txt.mjs'), 'utf8');
  assert.ok(sb.includes("'agents/nvme-kv-tiering-and-craq'"));
  assert.ok(llms.includes("'/chaos/agents/nvme-kv-tiering-and-craq'"));
});
