import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';
import { CALIBER_RETIRED_RE, hasUnsafeSvg } from '../scripts/verify_brand_manifest.mjs';

const require = createRequire(import.meta.url);
const sax = require('sax');

const ROOT = path.resolve(import.meta.dirname, '..');
const SVG_PATH = path.join(ROOT, 'static/img/chaos/seg-cleanroom-architecture.svg');
const MDX_PATH = path.join(ROOT, 'docs-chaos/agents/stateless-review-poc-security-and-reach.mdx');

test('Wave SEG SVG honors <= 2850 B budget, zero-CLS dimensions, XML/safety, and Caliber v2.0 palette', () => {
  const raw = fs.readFileSync(SVG_PATH, 'utf8');
  const byteLen = Buffer.byteLength(raw, 'utf8');
  assert.ok(byteLen <= 2850, `Expected SVG <= 2850 B, got ${byteLen} B`);
  const parser = sax.parser(true);
  let xmlError = null;
  parser.onerror = (err) => {
    xmlError = err;
  };
  parser.write(raw).close();
  assert.equal(xmlError, null, `Malformed SVG XML: ${xmlError?.message}`);
  assert.match(raw, /data-geometry="caliber-v1"/);
  assert.match(raw, /viewBox="0 0 780 272"/);
  assert.match(raw, /width="780"\s+height="272"/);
  assert.match(raw, /color-scheme:\s*light dark/);
  assert.match(raw, /light-dark\(/);
  assert.match(raw, /fill:#[0-9A-Fa-f]{6};fill:light-dark\(/);
  assert.match(raw, /stroke:#[0-9A-Fa-f]{6};stroke:light-dark\(/);
  assert.match(raw, /prefers-reduced-motion:\s*reduce/);
  assert.equal(hasUnsafeSvg(raw), false, 'Unsafe SVG construct detected');
  assert.doesNotMatch(raw, CALIBER_RETIRED_RE, 'Retired legacy hex found in Chaos SVG');
  for (const banned of ['#005596', '#06080D', '#10141C', '#FF3B4D']) {
    assert.ok(!raw.toUpperCase().includes(banned), `Banned token ${banned} found in Chaos SVG`);
  }
  for (const required of ['#FFFFFF', '#0F172A', '#181D27', '#00335C', '#526378', '#C4162A']) {
    assert.ok(raw.toUpperCase().includes(required), `Missing Caliber v2.0 token ${required}`);
  }
});

test('Wave SEG MDX documents 4 pillars, 6 spoke modules, permissive licenses, firewalls, sidebar, and llms', () => {
  const mdx = fs.readFileSync(MDX_PATH, 'utf8');
  const sidebar = fs.readFileSync(path.join(ROOT, 'sidebarsChaos.js'), 'utf8');
  const llms = fs.readFileSync(path.join(ROOT, 'scripts/build-dual-llms-txt.mjs'), 'utf8');
  assert.ok(mdx.includes('/img/chaos/seg-cleanroom-architecture.svg'));
  assert.match(mdx, /width="780"/);
  assert.match(mdx, /height="272"/);
  assert.ok(sidebar.includes("'agents/stateless-review-poc-security-and-reach'"));
  assert.ok(llms.includes("'/chaos/agents/stateless-review-poc-security-and-reach'"));
  for (const needle of [
    'usestrix/strix',
    'plugins/claude-code-setup/',
    'Panniantong/Agent-Reach',
    'google/elephant-goldfish-model',
    'plugins/claude-security',
    'agentreach.cfd',
    'MAX_APPROVALS = 1',
    'Stage 6 (`Comprehension Test`)',
    'seg_harness_governor.py',
    'SegSecurityAndSpecDriftGate.java',
    'seg_runtime_channel_and_dast_guard.py',
    'seg_review_and_security_hud_probe.py',
    'seg_studio_comprehension_and_reach_gate.py',
    'Chaos Hub control plane',
  ]) {
    assert.ok(mdx.includes(needle), `Expected MDX to include ${needle}`);
  }
  assert.ok(!mdx.includes('seg_swarm_and_sarif_governance.py'), 'Private ChaosHub module filename must not appear');
  assert.ok(!/MohabMohie\/chaos-hub/i.test(mdx), 'Private repo slug must not appear');
});
