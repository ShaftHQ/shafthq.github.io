import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';
import { CALIBER_RETIRED_RE, hasUnsafeSvg } from '../scripts/verify_brand_manifest.mjs';

const require = createRequire(import.meta.url);
const sax = require('sax');

const ROOT = path.resolve(import.meta.dirname, '..');
const MDX_PATH = path.join(ROOT, 'docs-chaos/agents/mcpfs-living-wiki-projection.mdx');
const DARK_SVG_PATH = path.join(ROOT, 'static/img/chaos/mcpfs-living-wiki-architecture-dark.svg');
const LIGHT_SVG_PATH = path.join(ROOT, 'static/img/chaos/mcpfs-living-wiki-architecture-light.svg');

function assertValidMfsSvg(svgPath, requiredTokens) {
  const raw = fs.readFileSync(svgPath, 'utf8');
  const parser = sax.parser(true);
  let xmlError = null;
  parser.onerror = (err) => {
    xmlError = err;
  };
  parser.write(raw).close();
  assert.equal(xmlError, null, `Malformed SVG XML in ${svgPath}: ${xmlError?.message}`);
  assert.match(raw, /data-geometry="caliber-v1"/);
  assert.match(raw, /viewBox="0 0 840 310"/);
  assert.match(raw, /width="840"\s+height="310"/);
  assert.match(raw, /prefers-reduced-motion:\s*reduce/);
  assert.equal(hasUnsafeSvg(raw), false, `Unsafe SVG construct detected in ${svgPath}`);
  assert.doesNotMatch(raw, CALIBER_RETIRED_RE, `Retired legacy hex found in ${svgPath}`);
  for (const banned of ['#005596', '#06080D', '#10141C', '#FF3B4D']) {
    assert.ok(!raw.toUpperCase().includes(banned), `Banned token ${banned} found in ${svgPath}`);
  }
  for (const required of requiredTokens) {
    assert.ok(raw.toUpperCase().includes(required), `Missing token ${required} in ${svgPath}`);
  }
  return true;
}

test('MFS dual-theme SVGs honor zero-CLS dimensions, XML/safety, and Chaos Caliber palette', () => {
  assert.equal(assertValidMfsSvg(DARK_SVG_PATH, ['#0F172A', '#162033', '#526378', '#C4162A']), true);
  assert.equal(assertValidMfsSvg(LIGHT_SVG_PATH, ['#FFFFFF', '#526378', '#C4162A']), true);
});

test('MFS MDX uses .caliber-only-* without inline display overrides and registers routes', () => {
  const mdx = fs.readFileSync(MDX_PATH, 'utf8');
  const sidebar = fs.readFileSync(path.join(ROOT, 'sidebarsChaos.js'), 'utf8');
  const llms = fs.readFileSync(path.join(ROOT, 'scripts/build-dual-llms-txt.mjs'), 'utf8');

  assert.match(mdx, /className="caliber-lockup-frame"/);
  const imgTags = [...mdx.matchAll(/<img\b[\s\S]*?\/>/g)].map((m) => m[0]);
  assert.equal(imgTags.length, 2, `Expected 2 dual-theme <img> tags, got ${imgTags.length}`);

  const darkImg = imgTags.find((tag) => tag.includes('caliber-only-dark'));
  const lightImg = imgTags.find((tag) => tag.includes('caliber-only-light'));
  assert.ok(darkImg, 'Missing .caliber-only-dark <img>');
  assert.ok(lightImg, 'Missing .caliber-only-light <img>');
  assert.ok(darkImg.includes('/img/chaos/mcpfs-living-wiki-architecture-dark.svg'));
  assert.ok(lightImg.includes('/img/chaos/mcpfs-living-wiki-architecture-light.svg'));

  for (const [label, tag] of [
    ['dark', darkImg],
    ['light', lightImg],
  ]) {
    assert.match(tag, /width="840"/, `Missing width="840" on ${label} <img>`);
    assert.match(tag, /height="310"/, `Missing height="310" on ${label} <img>`);
    assert.doesNotMatch(
      tag,
      /display\s*:/i,
      `Inline display: on .caliber-only-${label} overrides theme toggle CSS`,
    );
  }

  assert.ok(sidebar.includes("'agents/mcpfs-living-wiki-projection'"));
  assert.ok(llms.includes("'/chaos/agents/mcpfs-living-wiki-projection'"));
  for (const needle of [
    '01_business-domain/',
    '02_product/',
    '03_technical/',
    '04_decisions/',
    'O_NOFOLLOW',
    '0444',
    'executable_via_fs: false',
    '262,144',
    '64 MiB',
  ]) {
    assert.ok(mdx.includes(needle), `Expected MDX to include ${needle}`);
  }
});
