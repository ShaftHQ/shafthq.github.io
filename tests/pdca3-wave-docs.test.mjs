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
const SIDEBAR_CHAOS = fs.readFileSync(path.join(ROOT, 'sidebarsChaos.js'), 'utf8');

const PDCA3_WAVE_SPECS = [
  {
    issue: 1519,
    docId: 'agents/byte-capped-video-shrink-and-evidence-pipeline',
    svgBase: 'byte-capped-video-shrink-pipeline',
    width: 840,
    height: 310,
  },
  {
    issue: 1521,
    docId: 'agents/chaos-vr-realtime-cinema-media-core',
    svgBase: 'chaos-vr-cinema-media-core',
    width: 840,
    height: 320,
  },
  {
    issue: 1522,
    docId: 'agents/chaos-vr-navigation-diagnostics-and-test-pyramid',
    svgBase: 'chaos-vr-nav-diagnostics-pyramid',
    width: 840,
    height: 320,
  },
  {
    issue: 1525,
    docId: 'agents/strata-hybrid-moe-tiering-and-rog-acceleration',
    svgBase: 'strata-hybrid-moe-tiering',
    width: 840,
    height: 320,
  },
  {
    issue: 1526,
    docId: 'agents/specialized-agent-trace-eval-and-adapter-lifecycle',
    svgBase: 'agent-trace-eval-adapter-lifecycle',
    width: 840,
    height: 320,
  },
  {
    issue: 1527,
    docId: 'agents/self-improving-agent-trajectories-and-evals',
    svgBase: 'future-agi-cleanroom-eval-loop',
    width: 840,
    height: 340,
  },
  {
    issue: 1528,
    docId: 'agents/mechanical-done-gate-and-test-integrity',
    svgBase: 'mechanical-done-gate-pipeline',
    width: 840,
    height: 320,
  },
];

function assertStrictXml(xml, label) {
  const parser = sax.parser(true);
  parser.onerror = (err) => {
    throw new Error(`${label} invalid XML: ${err.message}`);
  };
  parser.write(xml).close();
}

test('all 7 PDCA-3 wave docs (#1519..#1528) satisfy MDX, sidebar, Zero-CLS dual-theme, and IP-firewall contracts', () => {
  for (const spec of PDCA3_WAVE_SPECS) {
    const mdxRel = `docs-chaos/${spec.docId}.mdx`;
    const mdx = fs.readFileSync(path.join(ROOT, mdxRel), 'utf8');

    assert.ok(SIDEBAR_CHAOS.includes(`'${spec.docId}'`), `${mdxRel} must be registered in sidebarsChaos.js`);
    assert.match(mdx, /^description:\s*\S+/m, `${mdxRel} must declare non-empty frontmatter description`);
    assert.match(mdx, /^## Related\b/m, `${mdxRel} must include a dedicated ## Related section`);
    assert.match(mdx, /^```[a-z]*\n/m, `${mdxRel} must include a fenced usage/contract example`);
    assert.doesNotMatch(mdx, /\u2014/, `${mdxRel} must contain zero em-dashes`);
    assert.doesNotMatch(mdx, /@theme\/ThemedImage|<picture\b/i, `${mdxRel} must use CSS class dual-theme pairing`);
    assert.doesNotMatch(mdx, /\b(?:onlyLight|onlyDark|caliberDualDiagram)\b/, `${mdxRel} must not use undefined CSS classes`);
    assert.match(mdx, /className="caliber-only-light"/, `${mdxRel} must pair caliber-only-light`);
    assert.match(mdx, /className="caliber-only-dark"/, `${mdxRel} must pair caliber-only-dark`);
    assert.ok(mdx.includes(`/img/chaos/${spec.svgBase}-light.svg`), `${mdxRel} missing light SVG reference`);
    assert.ok(mdx.includes(`/img/chaos/${spec.svgBase}-dark.svg`), `${mdxRel} missing dark SVG reference`);
    assert.match(mdx, new RegExp(`width=["'{]?${spec.width}`), `${mdxRel} missing explicit width=${spec.width}`);
    assert.match(mdx, new RegExp(`height=["'{]?${spec.height}`), `${mdxRel} missing explicit height=${spec.height}`);
    assert.deepEqual(scanContent(mdx, mdxRel), [], `${mdxRel} must have 0 private IP leaks`);
  }
});

test('all 14 PDCA-3 dual-theme wave SVGs pass strict XML, Caliber v2.1 tokens, SC 1.4.11 dark borders, and 0 leaks', () => {
  for (const spec of PDCA3_WAVE_SPECS) {
    for (const theme of ['light', 'dark']) {
      const svgRel = `static/img/chaos/${spec.svgBase}-${theme}.svg`;
      const svg = fs.readFileSync(path.join(ROOT, svgRel), 'utf8');

      assertStrictXml(svg, svgRel);
      assert.equal(SVG_UNSAFE_RE.test(svg), false, `${svgRel} contains unsafe SVG construct`);
      assert.equal(CALIBER_RETIRED_RE.test(svg), false, `${svgRel} contains retired Caliber hex`);
      assert.match(svg, /data-geometry="caliber-v1"/, `${svgRel} missing data-geometry="caliber-v1"`);
      assert.match(svg, /role="img"/, `${svgRel} missing role="img"`);
      assert.match(svg, /aria-label(?:ledby)?="/, `${svgRel} missing aria-label or aria-labelledby`);
      assert.match(svg, new RegExp(`width="${spec.width}"`), `${svgRel} missing width="${spec.width}"`);
      assert.match(svg, new RegExp(`height="${spec.height}"`), `${svgRel} missing height="${spec.height}"`);
      assert.match(svg, new RegExp(`viewBox="0 0 ${spec.width} ${spec.height}"`), `${svgRel} missing viewBox`);
      assert.doesNotMatch(svg, /#(?:005596|61D4FF|F2F7FC|C8192E|E11D48)\b/i, `${svgRel} contains banned/legacy hex`);
      assert.doesNotMatch(svg, /\u2014/, `${svgRel} must contain zero em-dashes`);
      assert.deepEqual(scanContent(svg, svgRel), [], `${svgRel} must have 0 private IP leaks`);
      if (theme === 'dark') {
        assert.doesNotMatch(svg, /#00335C\b/i, `${svgRel} dark SVG must avoid #00335C`);
        assert.doesNotMatch(svg, /stroke\s*[:=]\s*["']?#(?:334155|475569|C4162A)\b/i, `${svgRel} dark SVG stroke must meet SC 1.4.11 (>= 3.0:1)`);
      }
    }
  }
});
