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
const MDX = path.join(ROOT, 'docs-chaos/agents/grounded-structured-extraction-and-span-provenance.mdx');
const DARK = path.join(ROOT, 'static/img/chaos/grounded-span-extraction-dark.svg');
const LIGHT = path.join(ROOT, 'static/img/chaos/grounded-span-extraction-light.svg');

function assertValidXml(raw, label) {
  const parser = sax.parser(true);
  parser.onerror = (err) => { throw new Error(`${label} invalid XML: ${err.message}`); };
  parser.write(raw).close();
}

test('Grounded span extraction MDX and zero-CLS Caliber v2.0 SVG pair meet visual and security contracts', () => {
  const mdx = fs.readFileSync(MDX, 'utf8');
  const darkBuf = fs.readFileSync(DARK);
  const lightBuf = fs.readFileSync(LIGHT);
  const darkSvg = darkBuf.toString('utf8');
  const lightSvg = lightBuf.toString('utf8');

  assert.doesNotMatch(mdx, /@theme\/ThemedImage/, 'Must use pure-CSS zero-CLS paired img tags');
  assert.match(mdx, /<figure className="caliber-lockup-frame">/);
  assert.match(mdx, /className="caliber-only-light"[\s\S]*?src="\/img\/chaos\/grounded-span-extraction-light\.svg"/);
  assert.match(mdx, /className="caliber-only-dark"[\s\S]*?src="\/img\/chaos\/grounded-span-extraction-dark\.svg"/);
  assert.match(mdx, /width="840"[\s\S]*?height="310"/);
  JSON.parse(mdx.match(/```json\n([\s\S]*?)\n```/)?.[1] ?? '');

  const relSection = mdx.split(/^##\s+Related\b/m)[1] ?? '';
  const links = [...relSection.matchAll(/\]\((\/chaos\/[^)#]+)\)/g)].map((m) => m[1]);
  assert.ok(links.length >= 1, 'Expected at least one /chaos/ link in ## Related');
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
    assert.match(svg, /viewBox="0 0 840 310"\s+width="840"\s+height="310"/, `${label} SVG must lock 840x310`);
    assert.match(svg, /data-geometry="caliber-v1"/, `${label} SVG must declare caliber-v1`);
    assert.match(svg, /prefers-reduced-motion:\s*reduce/, `${label} SVG must honor prefers-reduced-motion`);
    assert.doesNotMatch(svg.toLowerCase(), /#005596/, `${label} SVG on docs-chaos must contain 0% legacy Sapphire`);
    assert.match(svg, /#C4162A/, `${label} SVG must include Caliber Cyber Garnet`);
  }

  assert.doesNotMatch(darkSvg.toUpperCase(), /#00335C/, 'dark SVG must avoid #00335C steel slab fills (obsidian-first)');
  assert.match(lightSvg.toUpperCase(), /#00335C/, 'light SVG must include Caliber Deep Navy');
});
