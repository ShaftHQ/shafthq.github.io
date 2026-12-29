// SPDX-License-Identifier: MIT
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
const MDX = path.join(ROOT, 'docs-chaos/agents/aaa-game-subsystems-and-dcc-mcp-firewall.mdx');
const DARK = path.join(ROOT, 'static/img/chaos/aaa-subsystems-dcc-firewall-dark.svg');
const LIGHT = path.join(ROOT, 'static/img/chaos/aaa-subsystems-dcc-firewall-light.svg');
const SIDEBAR = path.join(ROOT, 'sidebarsChaos.js');

const PRIVATE_REF_RE = /AutomatestHQ|MohabMohie\//i;
const INFLATED_VOCAB_RE = /\b(seamlessly?|robust|comprehensive|leverage|essential)\b/i;

function assertValidXml(raw, label) {
  const parser = sax.parser(true);
  parser.onerror = (err) => { throw new Error(`${label} invalid XML: ${err.message}`); };
  parser.write(raw).close();
}

test('AGS docs MDX, paired Caliber v2.0 SVGs, and sidebar entry satisfy visual, neutrality, and security contracts', () => {
  const mdx = fs.readFileSync(MDX, 'utf8');
  const darkBuf = fs.readFileSync(DARK);
  const lightBuf = fs.readFileSync(LIGHT);
  const darkSvg = darkBuf.toString('utf8');
  const lightSvg = lightBuf.toString('utf8');
  const sb = fs.readFileSync(SIDEBAR, 'utf8');

  assert.doesNotMatch(mdx, /@theme\/ThemedImage/, 'Must use pure-CSS zero-CLS paired img tags');
  assert.doesNotMatch(mdx, /<picture>/, 'Must use Docusaurus theme-toggle-aware caliber-lockup-frame');
  assert.doesNotMatch(mdx, PRIVATE_REF_RE, 'MDX must not leak private org/repo refs');
  assert.doesNotMatch(mdx, INFLATED_VOCAB_RE, 'MDX must avoid inflated vocabulary');
  assert.match(mdx, /<figure className="caliber-lockup-frame">/);
  assert.match(mdx, /className="caliber-only-light"[\s\S]*?src="\/img\/chaos\/aaa-subsystems-dcc-firewall-light\.svg"/);
  assert.match(mdx, /className="caliber-only-dark"[\s\S]*?src="\/img\/chaos\/aaa-subsystems-dcc-firewall-dark\.svg"/);

  const imgTags = mdx.match(/<img\b[\s\S]*?\/>/g) ?? [];
  assert.equal(imgTags.length, 2, 'Expected exactly 2 paired <img> elements');
  for (const tag of imgTags) {
    assert.match(tag, /width="840"/, 'Each paired <img> must declare width="840"');
    assert.match(tag, /height="310"/, 'Each paired <img> must declare height="310"');
    assert.match(tag, /loading="eager"/, 'Each paired <img> must declare loading="eager"');
    assert.match(tag, /alt="[^"]{10,}"/, 'Each paired <img> must declare descriptive alt text');
  }

  for (const term of [
    'EXT_meshopt_compression',
    'version == 0',
    '127.0.0.1:9876',
    'AGS-CVR-E1',
    '01_noise_displacement',
    '10_aces_filmic_grade',
    'mobile_cardoo_60hz',
    'workstation_pcvr_90hz',
    'stereo_disparity_deg <= 1.5',
    'horizon_roll_deg == 0.0',
    '<= 3.0 Hz',
    'aaa-sla-hud/v1',
    'contract target',
    'MAX_APPROVALS = 1',
    '7z -y',
    '1080x1920',
  ]) {
    assert.ok(mdx.includes(term), `Missing contract term: ${term}`);
  }

  const jsonMatch = mdx.match(/```json\r?\n([\s\S]*?)\r?\n```/);
  assert.ok(jsonMatch, 'Expected fenced JSON contract block');
  const envelope = JSON.parse(jsonMatch[1]);
  assert.equal(envelope.wave, 'AGS');
  assert.equal(envelope.meshopt.version, 0);
  assert.equal(envelope.physics.p99MsMax, 4.0);
  assert.equal(envelope.dccFirewall.maxApprovals, 1);
  assert.equal(envelope.vrCinema.stereoDisparityDegMax, 1.5);
  assert.equal(envelope.vrCinema.horizonRollDeg, 0.0);
  assert.equal(envelope.vrCinema.maxFlashHz, 3.0);
  assert.equal(envelope.mobileHud.schema, 'aaa-sla-hud/v1');
  assert.equal(envelope.mobileHud.status, 'contract-target');
  assert.equal(envelope.mobileHud.maxBytes, 4096);

  assert.match(sb, /'agents\/aaa-game-subsystems-and-dcc-mcp-firewall'/);

  const relSection = mdx.split(/^##\s+Related\b/m)[1] ?? '';
  const links = [...relSection.matchAll(/\]\((\/chaos\/[^)#]+)\)/g)].map((m) => m[1]);
  assert.ok(links.length >= 2, 'Expected at least two /chaos/ links in ## Related');
  for (const href of links) {
    const rel = href.replace(/^\/chaos\//, '');
    assert.ok(
      fs.existsSync(path.join(ROOT, 'docs-chaos', `${rel}.mdx`)) || fs.existsSync(path.join(ROOT, 'docs-chaos', `${rel}.md`)),
      `Broken Related link: ${href}`,
    );
  }

  for (const [label, buf, svg] of [['dark', darkBuf, darkSvg], ['light', lightBuf, lightSvg]]) {
    assert.ok(buf.byteLength <= 3584, `${label} SVG exceeds 3584 B: ${buf.byteLength}`);
    assertValidXml(svg, `${label} SVG`);
    assert.equal(SVG_UNSAFE_RE.test(svg), false, `${label} SVG contains unsafe construct`);
    assert.equal(CALIBER_RETIRED_RE.test(svg), false, `${label} SVG contains retired Caliber token`);
    assert.doesNotMatch(svg, PRIVATE_REF_RE, `${label} SVG must not leak private org/repo refs`);
    assert.match(svg, /role="img"/, `${label} SVG must declare role="img"`);
    const ariaId = svg.match(/aria-labelledby="([^"]+)"/)?.[1];
    assert.ok(ariaId && svg.includes(`<title id="${ariaId}">`), `${label} SVG aria-labelledby must match <title id>`);
    assert.match(svg, /'Caliber Display'/, `${label} SVG must use Caliber Display`);
    assert.match(svg, /'Caliber Text'/, `${label} SVG must use Caliber Text`);
    assert.match(svg, /viewBox="0 0 840 310"\s+width="840"\s+height="310"/, `${label} SVG must lock 840x310`);
    assert.match(svg, /data-geometry="caliber-v1"/, `${label} SVG must declare caliber-v1`);
    assert.match(svg, /prefers-reduced-motion:\s*reduce/, `${label} SVG must honor prefers-reduced-motion`);
    assert.doesNotMatch(svg.toLowerCase(), /#005596/, `${label} SVG must contain 0% legacy Sapphire`);
    assert.doesNotMatch(svg.toLowerCase(), /#004478/, `${label} SVG must contain 0% #004478`);
    assert.match(svg, /#C4162A/, `${label} SVG must include Caliber Cyber Garnet`);
  }

  assert.doesNotMatch(darkSvg.toUpperCase(), /#00335C/, 'dark SVG must avoid #00335C steel slab fills (obsidian-first)');
  assert.match(darkSvg.toUpperCase(), /\.AR\{FILL:NONE;STROKE:#64748B;/, 'dark SVG arrows must use >= 3.0:1 #64748B stroke on #0F172A');
  assert.doesNotMatch(darkSvg.toUpperCase(), /#E11D48/, 'dark SVG must not contain banned #E11D48');
  assert.match(lightSvg.toUpperCase(), /#00335C/, 'light SVG must include Caliber Deep Navy');
});
