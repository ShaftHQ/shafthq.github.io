// SPDX-License-Identifier: MIT
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { scanContent } from '../scripts/check-private-ip-leaks.mjs';
import { CALIBER_RETIRED_RE, SVG_UNSAFE_RE } from '../scripts/verify_brand_manifest.mjs';

const require = createRequire(import.meta.url);
const sax = require('sax');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MDX_REL = 'docs-chaos/agents/tinyasr-on-device-transducer-and-hybrid-asr.mdx';
const LIGHT_REL = 'static/img/chaos/tinyasr-hybrid-transducer-pipeline-light.svg';
const DARK_REL = 'static/img/chaos/tinyasr-hybrid-transducer-pipeline-dark.svg';
const SIDEBAR_CHAOS = fs.readFileSync(path.join(ROOT, 'sidebarsChaos.js'), 'utf8');

function assertStrictXml(xml, label) {
  const parser = sax.parser(true);
  parser.onerror = (err) => {
    throw new Error(`${label} invalid XML: ${err.message}`);
  };
  parser.write(xml).close();
}

test('TAS-DOC-E1 (#1550) MDX covers 7 forensic remediations, 10-repo matrix, pure-CSS zero-CLS dual-theme imgs, and zero leaks', () => {
  const mdx = fs.readFileSync(path.join(ROOT, MDX_REL), 'utf8');

  assert.ok(SIDEBAR_CHAOS.includes("'agents/tinyasr-on-device-transducer-and-hybrid-asr'"), 'Must be registered in sidebarsChaos.js');
  assert.doesNotMatch(mdx, /\u2014/, 'MDX must contain zero U+2014 em-dashes');
  assert.doesNotMatch(mdx, /@theme\/ThemedImage|<picture\b/i, 'MDX must use pure-CSS dual-theme <img> pairs');
  assert.equal(CALIBER_RETIRED_RE.test(mdx), false, 'MDX must contain zero retired/banned Caliber hexes');
  assert.deepEqual(scanContent(mdx, MDX_REL), [], 'MDX must have 0 private IP leaks');

  assert.match(mdx, /<figure className="caliber-lockup-frame">/);
  assert.match(mdx, /className="caliber-only-light"[\s\S]*?width="840"[\s\S]*?height="340"/);
  assert.match(mdx, /className="caliber-only-dark"[\s\S]*?width="840"[\s\S]*?height="340"/);
  assert.ok(mdx.includes('/img/chaos/tinyasr-hybrid-transducer-pipeline-light.svg'));
  assert.ok(mdx.includes('/img/chaos/tinyasr-hybrid-transducer-pipeline-dark.svg'));
  assert.match(mdx, /aspectRatio:\s*'840 \/ 340'/);

  // All 7 forensic remediations
  for (const remediation of [
    'SHA-40 License Firewall',
    'Dataset & VAD Commercial Attribution Flow-Down',
    'Dual-Pass Bilingual',
    'Context-Bias Clamping & Beam Lock',
    'Trailing-Silence Flush & Open-Turn Ellipsis Stripping',
    'Binary Allowlist for Language ID',
    'Upstream Audio Dereverb Normalization',
  ]) {
    assert.ok(mdx.includes(remediation), `Missing remediation: ${remediation}`);
  }

  // All 10 Wave TAS workstream codes
  for (const code of [
    'TAS-CE-E1',
    'TAS-CUT-E1',
    'TAS-CTL-E1',
    'TAS-SHF-E1',
    'TAS-CT-E1',
    'TAS-ATB-E1',
    'TAS-OMG-E1',
    'TAS-HUB-E1',
    'TAS-CVR-E1',
    'TAS-DOC-E1',
  ]) {
    assert.ok(mdx.includes(code), `Missing Wave TAS matrix entry: ${code}`);
  }

  // Fenced JSON contract block parses cleanly
  const jsonMatch = mdx.match(/```json\r?\n([\s\S]*?)\r?\n```/);
  assert.ok(jsonMatch, 'Expected fenced JSON contract schema block');
  const schema = JSON.parse(jsonMatch[1]);
  assert.equal(schema.contract, 'tinyasr-hybrid-transducer');
  assert.equal(schema.peakRamMiB, 120);
  assert.equal(schema.beamMax, 8);
  assert.equal(schema.trailingSilenceFlushMs, 800);

  // All ## Related internal links resolve on disk
  const relSection = mdx.split(/^##\s+Related\b/m)[1] ?? '';
  const relLinks = [...relSection.matchAll(/\]\((\/chaos\/[^)#]+)\)/g)].map((m) => m[1]);
  assert.ok(relLinks.length >= 2, 'Expected >= 2 internal Related links');
  for (const href of relLinks) {
    const rel = href.replace(/^\/chaos\//, '');
    assert.ok(
      fs.existsSync(path.join(ROOT, 'docs-chaos', `${rel}.mdx`)) ||
        fs.existsSync(path.join(ROOT, 'docs-chaos', `${rel}.md`)),
      `Broken Related link: ${href}`,
    );
  }
});

test('TAS-DOC-E1 (#1550) dual-theme pipeline SVGs pass strict XML, Caliber v2.1 tokens, reduced-motion, and SC 1.4.11', () => {
  for (const [rel, theme] of [[LIGHT_REL, 'light'], [DARK_REL, 'dark']]) {
    const svg = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assertStrictXml(svg, rel);
    assert.equal(SVG_UNSAFE_RE.test(svg), false, `${rel} contains unsafe SVG construct`);
    assert.equal(CALIBER_RETIRED_RE.test(svg), false, `${rel} contains retired/banned Caliber hex`);
    assert.doesNotMatch(svg, /#(?:005596|61D4FF|FF3B4D|F2F7FC|C8192E|E11D48)\b/i, `${rel} contains banned/legacy hex`);
    assert.doesNotMatch(svg, /\u2014/, `${rel} must contain zero U+2014 em-dashes`);
    assert.match(svg, /data-geometry="caliber-v1"/, `${rel} missing data-geometry="caliber-v1"`);
    assert.match(svg, /width="840"/, `${rel} missing width="840"`);
    assert.match(svg, /height="340"/, `${rel} missing height="340"`);
    assert.match(svg, /viewBox="0 0 840 340"/, `${rel} missing viewBox`);
    assert.match(svg, /role="img"/, `${rel} missing role="img"`);
    assert.match(svg, /aria-labelledby="/, `${rel} missing aria-labelledby`);
    assert.match(svg, /@media\s*\(prefers-reduced-motion:\s*reduce\)/, `${rel} missing prefers-reduced-motion`);
    assert.deepEqual(scanContent(svg, rel), [], `${rel} must have 0 private IP leaks`);

    if (theme === 'dark') {
      assert.doesNotMatch(svg, /#00335C\b/i, `${rel} dark SVG must avoid #00335C`);
      assert.doesNotMatch(svg, /#1E3A5F\b/i, `${rel} dark SVG must avoid legacy #1E3A5F`);
      assert.doesNotMatch(svg, /stroke\s*[:=]\s*["']?#(?:334155|475569|C4162A)\b/i, `${rel} dark SVG border stroke must meet SC 1.4.11 (>= 3.0:1)`);
    }
  }
});
