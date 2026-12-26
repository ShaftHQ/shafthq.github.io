import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';
import { CALIBER_RETIRED_RE, hasUnsafeSvg } from '../scripts/verify_brand_manifest.mjs';

const require = createRequire(import.meta.url);
const sax = require('sax');

const ROOT = path.resolve(import.meta.dirname, '..');
const MDX_PATH = path.join(ROOT, 'docs-chaos/agents/motion-design-studio-and-creator-stack.mdx');
const VIDEO_MATRIX_PATH = path.join(ROOT, 'docs-chaos/guides/programmatic-video-and-keyframe-engines.mdx');
const SVG_PATH = path.join(ROOT, 'static/img/chaos/motion-studio-cleanroom-architecture.svg');

test('MDS SVG honors zero-CLS, XML/safety, prefers-color-scheme: light, and heading/line width bounds', () => {
  const raw = fs.readFileSync(SVG_PATH, 'utf8');
  const parser = sax.parser(true);
  let xmlError = null;
  const textNodes = [];
  let current = null;

  parser.onerror = (err) => {
    xmlError = err;
  };
  parser.onopentag = (node) => {
    if (node.name === 'text') {
      current = {
        cls: String(node.attributes.class || ''),
        x: Number(node.attributes.x || 0),
        text: '',
      };
    }
  };
  parser.ontext = (t) => {
    if (current) current.text += t;
  };
  parser.onclosetag = (name) => {
    if (name === 'text' && current) {
      textNodes.push({ ...current, text: current.text.trim() });
      current = null;
    }
  };
  parser.write(raw).close();

  assert.equal(xmlError, null, `Malformed SVG XML: ${xmlError?.message}`);
  assert.match(raw, /data-geometry="caliber-v1"/);
  assert.match(raw, /viewBox="0 0 840 310"/);
  assert.match(raw, /width="840"\s+height="310"/);
  assert.match(raw, /@media\s*\(\s*prefers-color-scheme:\s*light\s*\)/);
  assert.match(raw, /prefers-reduced-motion:\s*reduce/);
  assert.equal(hasUnsafeSvg(raw), false, 'Unsafe SVG construct detected');
  assert.doesNotMatch(raw, CALIBER_RETIRED_RE, 'Retired legacy hex found in Chaos SVG');
  for (const banned of ['#005596', '#06080D', '#10141C', '#FF3B4D']) {
    assert.ok(!raw.toUpperCase().includes(banned), `Banned token ${banned} found in Chaos SVG`);
  }

  // Conservative px/char budgets calibrated against DejaVu Sans metrics for viewBox 840x310 cards.
  const pxPerChar = { h1: 10.2, h2: 7.6, hg: 7.6, bd: 5.5 };
  assert.ok(textNodes.length > 0, 'Expected SVG <text> nodes');
  for (const node of textNodes) {
    const rate = pxPerChar[node.cls];
    assert.ok(rate, `Unexpected <text> class "${node.cls}" for "${node.text}"`);
    const rightBound =
      node.cls === 'h1' ? 838 : node.x < 280 ? 272 : node.x < 550 ? 542 : 812;
    const estWidth = node.text.length * rate;
    assert.ok(
      node.x + estWidth <= rightBound,
      `SVG text overflow risk (${node.cls}, ${node.text.length} chars, est ${estWidth.toFixed(1)}px from x=${node.x} > ${rightBound}): "${node.text}"`,
    );
  }
});

test('MDS MDX reconciles Remotion 4.0.550 hold with audited v4.0.551 @ 987c54d and registers routes', () => {
  const mdx = fs.readFileSync(MDX_PATH, 'utf8');
  const videoMatrix = fs.readFileSync(VIDEO_MATRIX_PATH, 'utf8');
  const sidebar = fs.readFileSync(path.join(ROOT, 'sidebarsChaos.js'), 'utf8');
  const llms = fs.readFileSync(path.join(ROOT, 'scripts/build-dual-llms-txt.mjs'), 'utf8');

  assert.ok(mdx.includes('/img/chaos/motion-studio-cleanroom-architecture.svg'));
  assert.match(mdx, /width="840"/);
  assert.match(mdx, /height="310"/);
  assert.ok(videoMatrix.includes('Remotion 4.0.550'));

  const remotionLine = mdx
    .split('\n')
    .find((line) => line.includes('`remotion-dev/remotion`'));
  assert.ok(remotionLine, 'Missing remotion-dev/remotion matrix row');
  for (const token of ['4.0.550', '< 5.0.0', 'v4.0.551 @ 987c54d', 'HOLD_REMOTION_5_LICENSE_REVIEW']) {
    assert.ok(remotionLine.includes(token), `Expected Remotion row to include "${token}"`);
  }

  assert.ok(sidebar.includes("'agents/motion-design-studio-and-creator-stack'"));
  assert.ok(llms.includes("'/chaos/agents/motion-design-studio-and-creator-stack'"));
});
