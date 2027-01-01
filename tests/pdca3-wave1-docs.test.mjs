// SPDX-License-Identifier: MIT
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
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

function read(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function assertStrictXml(xml, label) {
  const parser = sax.parser(true);
  parser.onerror = (err) => {
    throw new Error(`${label} invalid XML: ${err.message}`);
  };
  parser.write(xml).close();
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
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA, hexB) {
  const [l1, l2] = [luminance(hexA), luminance(hexB)].sort((a, b) => b - a);
  return (l1 + 0.05) / (l2 + 0.05);
}

const WAVE1_SPECS = [
  {
    issue: 1564,
    code: 'DMD-DOC-E1',
    docId: 'agents/stitch-design-md-and-dtcg-compiler',
    svgBase: 'stitch-design-md-architecture',
    width: 960,
    height: 320,
    maxSvgBytes: 3584,
    requiredTokens: [
      'W3C DTCG `2025.10`',
      'stitch_design_md_dtcg_governor.py',
      'StitchDesignMdAndDtcgDriftOracle.java',
      'Caliber Duo',
      '< 1,200',
      ':::info Status',
      '## Related',
    ],
    contrastPairs: {
      dark: [
        ['#F8FAFC', '#0F172A', 4.5],
        ['#CBD5E1', '#0F172A', 4.5],
        ['#FFFFFF', '#2B6A1D', 4.5],
        ['#64748B', '#0F172A', 3.0],
        ['#4ADE32', '#162033', 3.0],
        ['#F87171', '#162033', 3.0],
      ],
      light: [
        ['#0F172A', '#F8FAFC', 4.5],
        ['#334155', '#F8FAFC', 4.5],
        ['#FFFFFF', '#2B6A1D', 4.5],
        ['#526378', '#FFFFFF', 3.0],
        ['#3C8527', '#FFFFFF', 3.0],
        ['#C4162A', '#FFFFFF', 3.0],
      ],
    },
  },
  {
    issue: 1563,
    code: 'AMX-DOC-E1',
    docId: 'agents/agentic-mcp-2026-governance-and-stateless-architecture',
    svgBase: 'agentic-mcp-2026-cleanroom-pipeline',
    width: 860,
    height: 360,
    maxSvgBytes: 3584,
    requiredTokens: [
      '2025-11-25',
      '2026-07-28',
      'server/discover',
      'io.modelcontextprotocol/protocolVersion',
      'propagate_identity=False',
      'cas://sha256/<64hex>',
      ':::info Status',
      '## Related',
    ],
    contrastPairs: {
      dark: [
        ['#F8FAFC', '#0F172A', 4.5],
        ['#38BDF8', '#1E293B', 4.5],
        ['#F87171', '#2A1215', 4.5],
        ['#CBD5E1', '#1E293B', 4.5],
        ['#64748B', '#0F172A', 3.0],
        ['#4ADE32', '#0F172A', 3.0],
      ],
      light: [
        ['#0F172A', '#FFFFFF', 4.5],
        ['#0369A1', '#F8FAFC', 4.5],
        ['#C4162A', '#FEF2F2', 4.5],
        ['#334155', '#F8FAFC', 4.5],
        ['#526378', '#FFFFFF', 3.0],
        ['#3C8527', '#FFFFFF', 3.0],
      ],
    },
  },
  {
    issue: 1562,
    code: 'CCB-DOC-E1',
    docId: 'guides/chaos-control-fleet-mesh-and-shared-remote-ui',
    svgBase: 'cc-dual-path-cloud-queue-bridge',
    width: 840,
    height: 340,
    maxSvgBytes: 5120,
    requiredTokens: [
      'Dual-Path Workstation Relay & Cloud Queue Compatibility Gate',
      '# X-ChaosControl-Managed: v4',
      'CHAOS_EXPECTED_OWNER_HASH',
      'CHAOS_OWNER_PBKDF2_SALT_B64',
      'files["registry.json"]',
      'export-vault-bundle',
      'AT-SPI2',
      ':::info Status',
      '## Related',
    ],
    contrastPairs: {
      dark: [
        ['#F8FAFC', '#0F172A', 4.5],
        ['#CBD5E1', '#0F172A', 4.5],
        ['#38BDF8', '#0F172A', 4.5],
        ['#F87171', '#0F172A', 4.5],
        ['#FFFFFF', '#C4162A', 4.5],
        ['#FFFFFF', '#0369A1', 4.5],
        ['#64748B', '#0F172A', 3.0],
      ],
      light: [
        ['#0F172A', '#FFFFFF', 4.5],
        ['#334155', '#FFFFFF', 4.5],
        ['#0369A1', '#FFFFFF', 4.5],
        ['#C4162A', '#FFFFFF', 4.5],
        ['#FFFFFF', '#C4162A', 4.5],
        ['#FFFFFF', '#0369A1', 4.5],
        ['#526378', '#F8FAFC', 3.0],
      ],
    },
  },
  {
    issue: 1559,
    code: 'SKE-DOC-E1',
    docId: 'agents/skill-evaluator-cleanroom-and-harness-check',
    svgBase: 'ske-three-tier-eval',
    width: 860,
    height: 360,
    maxSvgBytes: 3584,
    requiredTokens: [
      'HarnessCheck',
      'gemini-app-zip',
      'NESTED_SKILL_COLLISION',
      'ADR-SKE-001',
      'ADR-SKE-005',
      'ZERO_UNTRACKED_LOCAL_SKILLS',
      'bwrap --unshare-net',
      ':::info Status',
      '## Related',
    ],
    contrastPairs: {
      dark: [
        ['#F8FAFC', '#0F172A', 4.5],
        ['#F8FAFC', '#1E293B', 4.5],
        ['#CBD5E1', '#1E293B', 4.5],
        ['#4ADE32', '#1E293B', 4.5],
        ['#64748B', '#0F172A', 3.0],
      ],
      light: [
        ['#0F172A', '#FFFFFF', 4.5],
        ['#0F172A', '#F8FAFC', 4.5],
        ['#334155', '#F8FAFC', 4.5],
        ['#2B6A1D', '#F8FAFC', 4.5],
        ['#526378', '#FFFFFF', 3.0],
        ['#3C8527', '#F8FAFC', 3.0],
      ],
    },
  },
];

test('PDCA-3 Wave 1 (#1564, #1563, #1562, #1559): MDX guides satisfy Zero-CLS, sidebar, status, and neutrality contracts', () => {
  assert.ok(fs.statSync(path.join(ROOT, 'src/css/tokens.css')).size < 3072, 'src/css/tokens.css must stay < 3072 B');

  for (const spec of WAVE1_SPECS) {
    const mdxRel = `docs-chaos/${spec.docId}.mdx`;
    const mdx = read(mdxRel);

    assert.ok(SIDEBAR_CHAOS.includes(`'${spec.docId}'`), `${mdxRel} missing from sidebarsChaos.js`);
    assert.match(mdx, /^description:\s*\S+/m, `${mdxRel} missing non-empty description`);
    assert.doesNotMatch(mdx, /^sidebar_position:/m, `${mdxRel} must omit numeric sidebar_position`);
    assert.doesNotMatch(mdx, /@theme\/ThemedImage|<ThemedImage|<picture\b/i, `${mdxRel} must not use ThemedImage/<picture>`);
    assert.doesNotMatch(mdx, /\b(?:onlyLight|onlyDark)\b/, `${mdxRel} must use caliber-only-light/caliber-only-dark`);
    assert.ok(mdx.includes('className="caliber-lockup-frame"'), `${mdxRel} must use caliber-lockup-frame`);
    assert.doesNotMatch(mdx, /display:\s*['"]block['"]/, `${mdxRel} must not set inline display:block on dual-theme imgs`);
    assert.ok(mdx.includes(`/img/chaos/${spec.svgBase}-light.svg`), `${mdxRel} missing light SVG`);
    assert.ok(mdx.includes(`/img/chaos/${spec.svgBase}-dark.svg`), `${mdxRel} missing dark SVG`);
    assert.match(mdx, new RegExp(`width=["'{]?${spec.width}`), `${mdxRel} missing width=${spec.width}`);
    assert.match(mdx, new RegExp(`height=["'{]?${spec.height}`), `${mdxRel} missing height=${spec.height}`);
    assert.doesNotMatch(mdx, /\u2014/, `${mdxRel} must contain zero U+2014 em-dashes`);
    assert.doesNotMatch(mdx.replace(/`0% #005596`/g, ''), /#005596/i, `${mdxRel} must contain 0% legacy #005596`);
    assert.doesNotMatch(mdx, /(?:^|[^a-z0-9])rog(?:$|[^a-z0-9])/i, `${mdxRel} must stay hardware-neutral (no rog alias)`);
    assert.deepEqual(scanContent(mdx, mdxRel), [], `${mdxRel} must have 0 private IP leaks`);

    for (const token of spec.requiredTokens) {
      assert.ok(mdx.includes(token), `${mdxRel} (${spec.code}) missing required token: ${token}`);
    }
  }
});

test('PDCA-3 Wave 1 (#1564, #1563, #1562, #1559): all 8 Caliber v2.1 SVGs pass XML, WCAG 2.2 AA, SC 1.4.11, and partition rules', () => {
  for (const spec of WAVE1_SPECS) {
    for (const theme of ['light', 'dark']) {
      const svgRel = `static/img/chaos/${spec.svgBase}-${theme}.svg`;
      const buf = fs.readFileSync(path.join(ROOT, svgRel));
      const svg = buf.toString('utf8');

      assertStrictXml(svg, svgRel);
      assert.ok(buf.byteLength <= spec.maxSvgBytes, `${svgRel} exceeds ${spec.maxSvgBytes} B: ${buf.byteLength}`);
      assert.equal(SVG_UNSAFE_RE.test(svg), false, `${svgRel} contains unsafe SVG construct`);
      assert.equal(CALIBER_RETIRED_RE.test(svg), false, `${svgRel} contains retired/banned Caliber hex`);
      assert.match(svg, /data-geometry="caliber-v1"/, `${svgRel} missing data-geometry="caliber-v1"`);
      assert.match(svg, /role="img"/, `${svgRel} missing role="img"`);
      assert.match(svg, /aria-labelledby="/, `${svgRel} missing aria-labelledby`);
      assert.match(svg, new RegExp(`width="${spec.width}"`), `${svgRel} missing width="${spec.width}"`);
      assert.match(svg, new RegExp(`height="${spec.height}"`), `${svgRel} missing height="${spec.height}"`);
      assert.match(svg, new RegExp(`viewBox="0 0 ${spec.width} ${spec.height}"`), `${svgRel} missing viewBox`);
      assert.match(svg, /@media\s*\(prefers-reduced-motion:\s*reduce\)/, `${svgRel} missing reduced-motion rule`);
      assert.doesNotMatch(svg, /#(?:005596|00335C|0284C7|61D4FF|C8192E|E11D48)\b/i, `${svgRel} contains forbidden/low-contrast hex`);
      assert.doesNotMatch(svg, /\u2014/, `${svgRel} must contain zero em-dashes`);
      assert.doesNotMatch(svg, /(?:^|[^a-z0-9])rog(?:$|[^a-z0-9])/i, `${svgRel} must stay hardware-neutral`);
      assert.deepEqual(scanContent(svg, svgRel), [], `${svgRel} must have 0 private IP leaks`);

      if (theme === 'dark') {
        assert.doesNotMatch(svg, /stroke\s*[:=]\s*["']?#(?:334155|475569|C4162A)\b/i, `${svgRel} dark stroke must satisfy SC 1.4.11 >= 3.0:1`);
      }
      for (const [fg, bg, minRatio] of spec.contrastPairs[theme]) {
        const ratio = contrastRatio(fg, bg);
        assert.ok(ratio >= minRatio, `${svgRel} contrast(${fg}, ${bg}) = ${ratio.toFixed(2)}:1 < ${minRatio}:1`);
      }
    }
  }
});

test('CCB-DOC-E1 (#1562): .well-known chaos-control SKILL.md and index.json sha256 digest stay in sync', () => {
  const skillPath = path.join(ROOT, 'static/.well-known/agent-skills/chaos-control/SKILL.md');
  const skillRaw = fs.readFileSync(skillPath);
  const skillText = skillRaw.toString('utf8');

  for (const token of [
    'Cloud-VM Drive Queue Bus / Release Compatibility',
    '# X-ChaosControl-Managed: v4',
    'CHAOS_EXPECTED_OWNER_HASH',
    'CHAOS_OWNER_PBKDF2_SALT_B64',
    'files["registry.json"]',
    'AT-SPI2',
  ]) {
    assert.ok(skillText.includes(token), `.well-known chaos-control/SKILL.md missing: ${token}`);
  }

  const expectedDigest = `sha256:${crypto.createHash('sha256').update(skillRaw).digest('hex')}`;
  const index = JSON.parse(read('static/.well-known/agent-skills/index.json'));
  const entry = index.skills.find((s) => s.name === 'chaos-control');
  assert.ok(entry, 'index.json missing chaos-control entry');
  assert.equal(entry.digest, expectedDigest, 'index.json chaos-control sha256 digest is out of sync with SKILL.md');
});
