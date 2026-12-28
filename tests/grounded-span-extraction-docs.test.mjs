// SPDX-License-Identifier: MIT
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('Grounded span extraction MDX and zero-CLS Caliber v2.0 SVG pair meet visual and security contracts', () => {
  const mdx = fs.readFileSync(
    path.join(ROOT, 'docs-chaos/agents/grounded-structured-extraction-and-span-provenance.mdx'),
    'utf8',
  );
  const darkSvg = fs.readFileSync(
    path.join(ROOT, 'static/img/chaos/grounded-span-extraction-dark.svg'),
    'utf8',
  );
  const lightSvg = fs.readFileSync(
    path.join(ROOT, 'static/img/chaos/grounded-span-extraction-light.svg'),
    'utf8',
  );

  assert.doesNotMatch(mdx, /@theme\/ThemedImage/, 'Must use pure-CSS zero-CLS paired img tags');
  assert.match(mdx, /className="caliber-only-light"/);
  assert.match(mdx, /className="caliber-only-dark"/);

  for (const [label, svg] of [['dark', darkSvg], ['light', lightSvg]]) {
    assert.match(svg, /viewBox="0 0 840 310"/, `${label} SVG must lock 840x310 viewBox`);
    assert.match(svg, /data-geometry="caliber-v1"/, `${label} SVG must declare caliber-v1`);
    assert.doesNotMatch(svg.toLowerCase(), /#005596/, `${label} SVG on docs-chaos must contain 0% legacy Sapphire`);
    assert.match(svg, /#C4162A/, `${label} SVG must include Caliber Cyber Garnet`);
    assert.match(svg, /#00335C/, `${label} SVG must include Caliber Deep Navy`);
  }
});
