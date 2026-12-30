import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const MDX_PATH = path.join(ROOT, 'docs-chaos', 'agents', 'local-voice-dubbing-and-provenance.mdx');
const SVG_PATH = path.join(ROOT, 'static', 'img', 'chaos', 'voicestudio-cleanroom-pipeline.svg');
const ALLOWED_CALIBER_HEXES = new Set(['#FFFFFF', '#00335C', '#C4162A', '#526378', '#0F172A']);

test('MDX frontmatter and 6-repository architecture table exist', () => {
  const mdx = fs.readFileSync(MDX_PATH, 'utf8');
  assert.match(mdx, /^---\nid: local-voice-dubbing-and-provenance\n/);
  for (const needle of [
    '/img/chaos/voicestudio-cleanroom-pipeline.svg',
    'voicestudio_runtime_governor.py',
    'voicestudio_dub_and_narration.py',
    'voice_worker_and_mcp_guard.py',
    'voice_media_contract_oracle.py',
    'voice_dictation_and_dub_mesh_probe.py',
    'Chaos Hub control plane',
  ]) {
    assert.ok(mdx.includes(needle), `missing ${needle}`);
  }
  assert.ok(!mdx.includes('src/chaos_hub/voice_studio_governance.py'), 'stale pre-merge path');
  assert.ok(!mdx.includes('chaoshub/services/'), 'Private chaoshub/services/ path must not appear');
  assert.ok(!mdx.includes('voice_studio_governance.py'), 'Private ChaosHub module filename must not appear');
  assert.ok(!/MohabMohie\/chaos-hub/i.test(mdx), 'Private repo slug must not appear');
});

test('SVG obeys Caliber v2.0 strict Chaos palette, <=3584B cap, zero-CLS & reduced-motion', () => {
  const raw = fs.readFileSync(SVG_PATH);
  assert.ok(raw.byteLength <= 3584, `SVG byte size ${raw.byteLength} exceeds 3584 B cap`);
  const svg = raw.toString('utf8');
  assert.match(svg, /width="780"\s+height="272"\s+viewBox="0 0 780 272"/);
  assert.ok(svg.includes('color-scheme: light dark'));
  assert.ok(svg.includes('light-dark('));
  assert.ok(svg.includes('prefers-reduced-motion: reduce'));
  assert.ok(!svg.toLowerCase().includes('#005596'), 'Chaos docs SVG must contain 0% SHAFT Sapphire #005596');
  assert.ok(!/<script|<foreignObject|\son[a-z]+=/i.test(svg), 'XSS-free SVG invariant');
  for (const hex of [...svg.matchAll(/#[0-9a-fA-F]{3,8}\b/g)].map((m) => m[0].toUpperCase())) {
    assert.ok(ALLOWED_CALIBER_HEXES.has(hex), `Unexpected non-Caliber hex ${hex}`);
  }
});

test('sidebarsChaos and build-dual-llms-txt register local-voice-dubbing-and-provenance cleanly', () => {
  const sb = fs.readFileSync(path.join(ROOT, 'sidebarsChaos.js'), 'utf8');
  const llms = fs.readFileSync(path.join(ROOT, 'scripts/build-dual-llms-txt.mjs'), 'utf8');
  assert.ok(sb.includes("'agents/local-voice-dubbing-and-provenance'"));
  assert.ok(llms.includes("'/chaos/agents/local-voice-dubbing-and-provenance'"));
});
