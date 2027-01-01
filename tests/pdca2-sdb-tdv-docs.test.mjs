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

function read(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function assertValidXml(raw, label) {
  const parser = sax.parser(true);
  parser.onerror = (err) => {
    throw new Error(`${label} invalid XML: ${err.message}`);
  };
  parser.write(raw).close();
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA, hexB) {
  const [l1, l2] = [luminance(hexA), luminance(hexB)].sort((a, b) => b - a);
  return (l1 + 0.05) / (l2 + 0.05);
}

test('SDB-DOC-E1 (#1555): SHAFT Live Dashboard guide and dual-theme SVGs satisfy Caliber v2.1, WCAG AA, and zero-CLS contracts', () => {
  const mdx = read('docs-shaft/reporting/shaft-live-dashboard-and-observability.mdx');
  const sidebar = read('sidebarsShaft.js');

  assert.ok(sidebar.includes("'reporting/shaft-live-dashboard-and-observability'"), 'sidebarsShaft.js must include reporting/shaft-live-dashboard-and-observability');
  assert.doesNotMatch(mdx, /@theme\/ThemedImage|<ThemedImage|<picture\b/i, 'SDB MDX must use pure-CSS dual-theme <img> pairs');
  assert.ok(mdx.includes('className="caliber-lockup-frame"'), 'SDB MDX must wrap SVGs in caliber-lockup-frame');
  assert.doesNotMatch(mdx, /display:\s*['"]block['"]/, 'SDB dual-theme <img> tags must not set inline display:block (overrides theme hiding)');
  assert.doesNotMatch(mdx, /\u2014/, 'SDB MDX must contain zero U+2014 em-dashes');
  assert.doesNotMatch(mdx, /#005596/i, 'SDB MDX must contain 0% legacy #005596');
  assert.doesNotMatch(mdx, /(?:^|[^a-z0-9])rog(?:$|[^a-z0-9])/i, 'SDB MDX must stay hardware-neutral (no personal host alias)');

  for (const token of [
    'SHAFT.Properties.dashboard()',
    'dashboard.enabled',
    'dashboard.port',
    'dashboard.bind',
    'dashboard.retentionRuns',
    'ZeroDepLiveCockpitServer',
    'events.ndjson',
    'quality-gate.json',
    'errorFp',
    'Beta(1, 19)',
    'INFRA_BURST_SUSPECTED',
    'SELF_HEAL_RECEIPT',
    'TOOL-001',
    'cas://sha256/<64hex>',
    '## Related',
  ]) {
    assert.ok(mdx.includes(token), `SDB MDX missing required token: ${token}`);
  }

  for (const [theme, expectedBg, expectedPanel, expectedAccent, expectedHeading, expectedBody] of [
    ['dark', '#0F172A', '#162033', '#38BDF8', '#F8FAFC', '#CBD5E1'],
    ['light', '#F8FAFC', '#FFFFFF', '#0369A1', '#0F172A', '#475569'],
  ]) {
    const svgPath = `static/img/shaft/shaft-live-dashboard-architecture-${theme}.svg`;
    const svg = read(svgPath);
    assertValidXml(svg, svgPath);
    assert.equal(SVG_UNSAFE_RE.test(svg), false, `${svgPath} unsafe SVG construct`);
    assert.equal(CALIBER_RETIRED_RE.test(svg), false, `${svgPath} retired Caliber hex`);
    assert.doesNotMatch(svg, /#005596/i, `${svgPath} must contain 0% #005596`);
    assert.doesNotMatch(svg, /#(?:C4162A|526378)/i, `${svgPath} must honor SHAFT Caliber product-partition (0% #C4162A/#526378)`);
    assert.doesNotMatch(svg, /\u2014/, `${svgPath} must contain zero U+2014 em-dashes`);
    assert.doesNotMatch(svg, /(?:^|[^a-z0-9])rog(?:$|[^a-z0-9])/i, `${svgPath} must stay hardware-neutral`);
    assert.match(svg, /data-geometry="caliber-v1"/);
    assert.match(svg, /viewBox="0 0 860 360"/);
    assert.match(svg, /width="860"/);
    assert.match(svg, /height="360"/);
    assert.match(svg, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);

    assert.ok(svg.includes(expectedBg), `${svgPath} missing canvas ${expectedBg}`);
    assert.ok(svg.includes(expectedPanel), `${svgPath} missing panel ${expectedPanel}`);
    assert.ok(svg.includes(expectedAccent), `${svgPath} missing accent ${expectedAccent}`);
    assert.ok(contrastRatio(expectedHeading, expectedBg) >= 4.5, `${svgPath} heading contrast on canvas < 4.5`);
    assert.ok(contrastRatio(expectedHeading, expectedPanel) >= 4.5, `${svgPath} heading contrast on panel < 4.5`);
    assert.ok(contrastRatio(expectedBody, expectedPanel) >= 4.5, `${svgPath} body contrast on panel < 4.5`);
    assert.ok(contrastRatio(expectedAccent, expectedPanel) >= 4.5, `${svgPath} mono accent contrast on panel < 4.5`);
  }
});

test('TDV-DOC-E1 (#1566): Canonical 5-Layer ChaosBrain, 4-Pillar Wiki, 12-Host Parity, AutomatestHQ/docs Rebrand, Zero-CLS SVGs & #005596 Purge', () => {
  // TDV-DOC-01: Post-transfer AutomatestHQ/docs:main rebrand
  for (const rel of ['AGENTS.md', 'CONTRIBUTING.md', 'docs-chaos/index.mdx']) {
    const content = read(rel);
    assert.doesNotMatch(content, /ShaftHQ\/shafthq\.github\.io/, `${rel} still references legacy ShaftHQ/shafthq.github.io`);
    assert.ok(content.includes('AutomatestHQ/docs'), `${rel} must reference AutomatestHQ/docs`);
  }
  assert.doesNotMatch(read('CONTRIBUTING.md'), /git switch master|origin master|upstream\/master|:master\b/);

  // TDV-DOC-02: 5-Layer ChaosBrain & 4-Pillar Wiki mapping
  const chaosIndex = read('docs-chaos/index.mdx');
  for (const token of [
    '5-Layer `ChaosBrain` & Mechanical Hook Architecture',
    '1. Graphify',
    '2. MemPalace',
    '3. Native Memory',
    '4. 4-Pillar Domain Wiki',
    '5. Skill Tree',
    'business/',
    'product/',
    'technology/',
    'decisions/',
    'Retrieve-Before-Read',
    '9,500 B',
    '7,083 B',
    'exit 2',
  ]) {
    assert.ok(chaosIndex.includes(token), `docs-chaos/index.mdx missing ${token}`);
  }
  const mcpfs = read('docs-chaos/agents/mcpfs-living-wiki-projection.mdx');
  for (const token of ['01_business-domain/` -> `business/', '02_product/` -> `product/', '03_technical/` -> `technology/', '04_decisions/` -> `decisions/', 'domain-operations']) {
    assert.ok(mcpfs.includes(token), `mcpfs-living-wiki-projection.mdx missing ${token}`);
  }

  // TDV-DOC-03: 12-Host Parity across all 3 surfaces
  assert.ok(read('docs-chaos/agents/host-configs.mdx').includes('8 core hooked CLIs + 4 hookless/hybrid adapters = 12 supported hosts'));
  assert.ok(read('docs-chaos/walkthroughs/ide-and-host-tour.mdx').includes('12 supported hosts (8 core hooked CLIs + 4 hookless/hybrid adapters)'));
  const hookSvg = read('static/img/walkthroughs/chaos-5-layer-hook-pipeline-animated.svg');
  assertValidXml(hookSvg, 'chaos-5-layer-hook-pipeline-animated.svg');
  assert.ok(hookSvg.includes('12 HOSTS: 8 HOOKED + 4 ADAPTERS'));
  assert.ok(hookSvg.includes('12-Host Config'));

  // TDV-DOC-04: #005596 Chaos* SVG purge + AutomatestHQ/docs metadata
  const axoLight = read('static/img/diagrams/chaos-ecosystem-axonometric-light.svg');
  assertValidXml(axoLight, 'chaos-ecosystem-axonometric-light.svg');
  const axoWithoutAutomatestCrown = axoLight.replace(/<g[^>]*data-brand="automatest"[\s\S]*?<\/g>/, '');
  assert.doesNotMatch(axoWithoutAutomatestCrown, /#005596/i, 'chaos-ecosystem-axonometric-light.svg must have 0% #005596 outside parent Automatest badge');

  for (const theme of ['dark', 'light']) {
    const cveSvg = read(`static/img/chaos/cve-watchtower-architecture-${theme}.svg`);
    assertValidXml(cveSvg, `cve-watchtower-architecture-${theme}.svg`);
    assert.ok(cveSvg.includes('docs.automatest.org'));
    assert.doesNotMatch(cveSvg, /shafthq\.github\.io/);
  }
  const brandManifest = JSON.parse(read('static/img/brand/brand-manifest.json'));
  assert.ok(brandManifest.sources.includes('AutomatestHQ/docs'));
  assert.equal(brandManifest.sources.includes('ShaftHQ/shafthq.github.io'), false);
  assert.ok(read('scripts/build-dual-llms-txt.mjs').includes("'Automatest Dual-Product Documentation'"));

  // TDV-DOC-05: 0 ThemedImage in docs-chaos/, tokens.css < 3072 B, SSG thread cap in deploy + update-sitemap
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.mdx')) {
        const txt = fs.readFileSync(full, 'utf8');
        assert.doesNotMatch(txt, /ThemedImage/, `${path.relative(ROOT, full)} must not use ThemedImage`);
      }
    }
  };
  walk(path.join(ROOT, 'docs-chaos'));

  assert.ok(fs.statSync(path.join(ROOT, 'src/css/tokens.css')).size < 3072, 'src/css/tokens.css must stay < 3072 bytes');
  assert.match(read('.github/workflows/deploy.yml'), /DOCUSAURUS_SSG_WORKER_THREAD_COUNT:\s*'2'/);
  assert.match(read('.github/workflows/update-sitemap.yml'), /DOCUSAURUS_SSG_WORKER_THREAD_COUNT:\s*'2'/);
});
