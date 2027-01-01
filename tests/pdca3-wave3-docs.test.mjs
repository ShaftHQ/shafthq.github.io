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

const TRADEMARK_AND_FIREWALL_RE =
  /\.mfxl\b|MoodRecognition\.json|\bcuelume\b|David\s+Feldman|quantum[- ]mandate|MohabMohie\/(?:chaos-hub|automatest-website)\b/i;

function read(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function normalizeHex(val) {
  if (!val) return null;
  const m = String(val).trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return null;
  const h = m[1];
  return h.length === 3
    ? `#${h[0]}${h[0]}${h[1]}${h[1]}${h[2]}${h[2]}`.toUpperCase()
    : `#${h}`.toUpperCase();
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

function parseSimpleCss(cssText) {
  let stripped = '';
  let i = 0;
  while (i < cssText.length) {
    if (cssText[i] === '@') {
      const open = cssText.indexOf('{', i);
      if (open === -1) break;
      let depth = 1;
      let j = open + 1;
      while (j < cssText.length && depth > 0) {
        if (cssText[j] === '{') depth += 1;
        else if (cssText[j] === '}') depth -= 1;
        j += 1;
      }
      i = j;
      continue;
    }
    stripped += cssText[i];
    i += 1;
  }

  const rules = new Map();
  for (const match of stripped.matchAll(/([^{}]+)\{([^{}]+)\}/g)) {
    const selectors = match[1].split(',').map((s) => s.trim()).filter(Boolean);
    const props = {};
    for (const decl of match[2].split(';')) {
      const idx = decl.indexOf(':');
      if (idx === -1) continue;
      const key = decl.slice(0, idx).trim().toLowerCase();
      const val = decl.slice(idx + 1).trim();
      if (key && val) props[key] = val;
    }
    for (const sel of selectors) {
      rules.set(sel, { ...(rules.get(sel) || {}), ...props });
    }
  }
  return rules;
}

function resolveColor(tag, attrs, cssRules, prop) {
  const attrVal = attrs[prop];
  if (attrVal) return attrVal.trim();
  let resolved = cssRules.get(tag)?.[prop] || null;
  for (const cls of String(attrs.class || '').trim().split(/\s+/).filter(Boolean)) {
    const clsVal = cssRules.get(`.${cls}`)?.[prop];
    if (clsVal) resolved = clsVal;
  }
  return resolved;
}

function firstPathPoint(d) {
  const m = String(d || '').match(/[Mm]\s*([-+]?(?:\d+\.?\d*|\.\d+))[\s,]+([-+]?(?:\d+\.?\d*|\.\d+))/);
  return m ? { x: Number(m[1]), y: Number(m[2]) } : null;
}

function auditSvgDomAndContrast(raw, label, theme) {
  const parser = sax.parser(true);
  let xmlError = null;
  let styleText = '';
  let inStyle = false;
  let labelledBy = '';
  const ids = new Map();
  let curMeta = null;
  let curText = null;
  const elements = [];

  parser.onerror = (err) => {
    xmlError = err;
  };
  parser.onopentag = (node) => {
    if (node.name === 'svg') {
      labelledBy = String(node.attributes['aria-labelledby'] || '');
    } else if (node.name === 'style') {
      inStyle = true;
    } else if (node.name === 'title' || node.name === 'desc') {
      curMeta = { id: String(node.attributes.id || ''), text: '' };
    } else if (node.name === 'rect') {
      elements.push({
        tag: 'rect',
        attrs: { ...node.attributes },
        x: Number(node.attributes.x || 0),
        y: Number(node.attributes.y || 0),
        w: Number(node.attributes.width || 0),
        h: Number(node.attributes.height || 0),
      });
    } else if (node.name === 'path') {
      elements.push({
        tag: 'path',
        attrs: { ...node.attributes },
        d: String(node.attributes.d || '').trim(),
        pt: firstPathPoint(node.attributes.d),
      });
    } else if (node.name === 'text') {
      curText = {
        tag: 'text',
        attrs: { ...node.attributes },
        x: Number(node.attributes.x || 0),
        y: Number(node.attributes.y || 0),
        text: '',
      };
    }
  };
  parser.ontext = (t) => {
    if (inStyle) styleText += t;
    if (curMeta) curMeta.text += t;
    if (curText) curText.text += t;
  };
  parser.onclosetag = (name) => {
    if (name === 'style') inStyle = false;
    if ((name === 'title' || name === 'desc') && curMeta) {
      ids.set(curMeta.id, curMeta.text.trim());
      curMeta = null;
    }
    if (name === 'text' && curText) {
      elements.push({ ...curText, text: curText.text.trim() });
      curText = null;
    }
  };
  parser.write(raw).close();
  assert.equal(xmlError, null, `${label} invalid XML: ${xmlError?.message}`);

  const refIds = labelledBy.split(/\s+/).filter(Boolean);
  assert.ok(refIds.length >= 2, `${label} aria-labelledby must reference >= 2 non-empty ids (title + desc)`);
  for (const id of refIds) {
    assert.ok((ids.get(id) || '').length > 0, `${label} aria-labelledby #${id} unresolved or empty`);
  }

  const cssRules = parseSimpleCss(styleText);
  const pageBg = theme === 'dark' ? '#0F172A' : '#FFFFFF';
  const paintedRects = [];
  let textChecked = 0;
  let strokeChecked = 0;

  const enclosingFillAt = (x, y) => {
    for (let i = paintedRects.length - 1; i >= 0; i -= 1) {
      const r = paintedRects[i];
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h && r.fillHex) {
        return r.fillHex;
      }
    }
    return pageBg;
  };

  for (const el of elements) {
    const fillHex = normalizeHex(resolveColor(el.tag, el.attrs, cssRules, 'fill'));
    const strokeHex = normalizeHex(resolveColor(el.tag, el.attrs, cssRules, 'stroke'));

    if (el.tag === 'rect') {
      if (strokeHex) {
        const adjBg = enclosingFillAt(el.x + el.w / 2, el.y + el.h / 2);
        const ratio = contrastRatio(strokeHex, adjBg);
        strokeChecked += 1;
        assert.ok(
          ratio >= 3.0,
          `${label} rect stroke ${strokeHex} on ${adjBg} contrast ${ratio.toFixed(2)}:1 < 3.0:1 (SC 1.4.11)`,
        );
      }
      if (fillHex) {
        paintedRects.push({ x: el.x, y: el.y, w: el.w, h: el.h, fillHex });
      }
    } else if (el.tag === 'path') {
      const paintHex = strokeHex || fillHex;
      if (paintHex && el.pt) {
        const bgHex = enclosingFillAt(el.pt.x, el.pt.y);
        const ratio = contrastRatio(paintHex, bgHex);
        strokeChecked += 1;
        assert.ok(
          ratio >= 3.0,
          `${label} path ${paintHex} on ${bgHex} contrast ${ratio.toFixed(2)}:1 < 3.0:1 (SC 1.4.11)`,
        );
      }
    } else if (el.tag === 'text') {
      assert.ok(fillHex, `${label} text "${el.text}" missing resolvable hex fill`);
      const bgHex = enclosingFillAt(el.x, el.y - 4);
      const ratio = contrastRatio(fillHex, bgHex);
      textChecked += 1;
      assert.ok(
        ratio >= 4.5,
        `${label} text "${el.text}" fill ${fillHex} on ${bgHex} contrast ${ratio.toFixed(2)}:1 < 4.5:1 (WCAG 2.2 AA)`,
      );
    }
  }

  const pathDs = elements.filter((e) => e.tag === 'path').map((e) => e.d);
  assert.ok(textChecked >= 5, `${label} expected >= 5 audited <text> nodes, got ${textChecked}`);
  assert.ok(strokeChecked >= 2, `${label} expected >= 2 audited stroked elements, got ${strokeChecked}`);
  assert.ok(pathDs.length >= 1, `${label} expected >= 1 <path d> connector for parity auditing`);
  return {
    tags: elements.map((e) => e.tag),
    rectCoords: elements.filter((e) => e.tag === 'rect').map((e) => [e.x, e.y, e.w, e.h]),
    pathDs,
    textCoords: elements.filter((e) => e.tag === 'text').map((e) => [e.x, e.y, e.text]),
  };
}

const WAVE3_SPECS = [
  {
    issue: 1569,
    code: 'DRY-DOC-E1',
    docId: 'agents/dory2-elastic-looped-intelligence',
    svgBase: 'dory2-elastic-loop-architecture',
    width: 960,
    height: 320,
    maxSvgBytes: 3584,
    requiredTokens: [
      'Dory2.0-4B',
      'OpenMDW-1.1',
      'last_loop',
      'loop_draft',
      '4,740 MiB',
      'FLA_TILELANG=0',
      'MAX_APPROVALS = 1',
      ':::info Status',
      '## Related',
    ],
  },
  {
    issue: 1571,
    code: 'CDT-DOC-E1',
    docId: 'guides/twenty-design-terms-and-sub30s-explainers',
    svgBase: 'twenty-design-terms-architecture',
    width: 960,
    height: 340,
    maxSvgBytes: 3584,
    requiredTokens: [
      'DT01',
      'DT20',
      'size-adjust',
      'ascent-override',
      'TwentyDesignTermsAuditOracle',
      'cas://sha256/<64hex>',
      'SARIF 2.1.0',
      ':::info Status',
      '## Related',
    ],
  },
  {
    issue: 1572,
    code: 'ATH-DOC-E1',
    docId: 'agents/tri-viewport-visual-lessons-and-microinteractions',
    svgBase: 'tri-viewport-microinteraction-architecture',
    width: 860,
    height: 360,
    maxSvgBytes: 3584,
    requiredTokens: [
      'Tri-Viewport',
      '1080x1920',
      '1080x1080',
      '1920x1080',
      'SC 2.5.1',
      'SC 2.5.7',
      'SC 2.2.1',
      'prefers-reduced-motion: reduce',
      ':::info Status',
      '## Related',
    ],
  },
  {
    issue: 1573,
    code: 'USP-DOC-E1',
    docId: 'agents/website-unslop-10tips-and-9pass-craft-pipeline',
    svgBase: 'website-unslop-pass-dag-architecture',
    width: 860,
    height: 360,
    maxSvgBytes: 3584,
    requiredTokens: [
      'US01',
      'US10',
      'P0_SUBTRACT',
      'P9_MOTION_STAGGER',
      'SARIF 2.1.0',
      '90 Hz',
      ':::info Status',
      '## Related',
    ],
  },
  {
    issue: 1574,
    code: 'UNS-DOC-E1',
    docId: 'agents/anti-slop-design-md-wireframe-and-trait-tournament',
    svgBase: 'unslop-wireframe-tournament-architecture',
    width: 920,
    height: 380,
    maxSvgBytes: 4096,
    requiredTokens: [
      'studio_course',
      'arcade_gaming_hud',
      'vr_spatial',
      'max_oklch_chroma <= 0.008',
      'N=10',
      '169.254.169.254',
      'coppa_egress_bytes == 0',
      ':::info Status',
      '## Related',
    ],
  },
  {
    issue: 1575,
    code: 'AIB-DOC-E1',
    docId: 'agents/ai-interface-beam-primitives',
    svgBase: 'aib-primitives',
    width: 960,
    height: 520,
    maxSvgBytes: 3584,
    requiredTokens: [
      'BorderBeam',
      'VoiceRing',
      'DistortionWaves',
      'GooeyMelt',
      'registry.json',
      '120 Hz',
      '0.8 deg',
      '4,740 MiB',
      ':::info Status',
      '## Related',
    ],
  },
  {
    issue: 1576,
    code: 'UXE-DOC-E1',
    docId: 'agents/ux-engine-borderless-hierarchy-and-slop-governance',
    svgBase: 'ux-engine-borderless-hierarchy-pipeline',
    width: 860,
    height: 360,
    maxSvgBytes: 3584,
    requiredTokens: [
      'inter_group_gap / intra_group_gap >= 2.5',
      'inset-inline-start',
      'SC 1.4.11',
      'R_inner = max(R_outer - B - P, 0.5 * R_outer)',
      'scrollbar-gutter: stable',
      'executionSuccessful: false',
      'uxe-ignore',
      ':::info Status',
      '## Related',
    ],
  },
  {
    issue: 1577,
    code: 'LLV-DOC-E2',
    docId: 'agents/chaoscontrol-wave-preflight-and-scrubber-boundaries',
    svgBase: 'chaoscontrol-wave-preflight',
    width: 960,
    height: 320,
    maxSvgBytes: 3584,
    requiredTokens: [
      'ThreeDLeasePreflightValidator',
      'github.issue_batch',
      'scrub_sensitive_telemetry()',
      '(session_id, campaign_id)',
      '2,097,152 B',
      'batch_timeout_ms <= 300,000',
      'file://',
      'MAX_APPROVALS = 1',
      ':::info Status',
      '## Related',
    ],
  },
];

test('PDCA-3 Wave 3 (#1569, #1571-#1577): all 8 MDX guides satisfy Zero-CLS, sidebar, status, links, JSON, firewall, and neutrality contracts', () => {
  assert.ok(fs.statSync(path.join(ROOT, 'src/css/tokens.css')).size < 3072, 'src/css/tokens.css must stay < 3072 B');

  for (const spec of WAVE3_SPECS) {
    const mdxRel = `docs-chaos/${spec.docId}.mdx`;
    const mdx = read(mdxRel);

    assert.ok(SIDEBAR_CHAOS.includes(`'${spec.docId}'`), `${mdxRel} missing from sidebarsChaos.js`);
    assert.match(mdx, /^description:\s*\S+/m, `${mdxRel} missing non-empty description`);
    assert.doesNotMatch(mdx, /^sidebar_position:/m, `${mdxRel} must omit numeric sidebar_position`);
    assert.doesNotMatch(mdx, /@theme\/ThemedImage|<ThemedImage|<picture\b/i, `${mdxRel} must not use ThemedImage/<picture>`);
    assert.doesNotMatch(mdx, /\b(?:onlyLight|onlyDark)\b/, `${mdxRel} must use caliber-only-light/caliber-only-dark`);

    const figures = [...mdx.matchAll(/<figure\s+className=["']caliber-lockup-frame["'][^>]*>([\s\S]*?)<\/figure>/g)];
    assert.ok(figures.length >= 1, `${mdxRel} must wrap SVGs in <figure className="caliber-lockup-frame">`);
    const targetFig = figures.find((m) => m[1].includes(`/img/chaos/${spec.svgBase}-light.svg`));
    assert.ok(targetFig, `${mdxRel} missing caliber-lockup-frame containing ${spec.svgBase}`);
    const imgs = targetFig[1].match(/<img\b[^>]*>/g) ?? [];
    assert.equal(imgs.length, 2, `${mdxRel} figure for ${spec.svgBase} must contain exactly 2 <img> tags`);
    for (const imgTag of imgs) {
      assert.doesNotMatch(imgTag, /display\s*:/i, `${mdxRel} dual-theme <img> must not set any inline display property`);
      assert.match(imgTag, new RegExp(`width=["'{]?${spec.width}`), `${mdxRel} <img> missing width=${spec.width}`);
      assert.match(imgTag, new RegExp(`height=["'{]?${spec.height}`), `${mdxRel} <img> missing height=${spec.height}`);
    }
    assert.ok(targetFig[1].includes(`/img/chaos/${spec.svgBase}-dark.svg`), `${mdxRel} missing dark SVG in same figure`);

    assert.doesNotMatch(mdx, /\u2014/, `${mdxRel} must contain zero U+2014 em-dashes`);
    assert.doesNotMatch(mdx, /#005596/i, `${mdxRel} must contain 0% legacy #005596`);
    assert.doesNotMatch(mdx, /(?:^|[^a-z0-9])rog(?:$|[^a-z0-9])/i, `${mdxRel} must stay hardware-neutral (no rog alias)`);
    assert.doesNotMatch(mdx, TRADEMARK_AND_FIREWALL_RE, `${mdxRel} contains firewalled trademark, retired phrase, or private repo slug`);
    assert.deepEqual(scanContent(mdx, mdxRel), [], `${mdxRel} must have 0 private IP leaks`);

    for (const token of spec.requiredTokens) {
      assert.ok(mdx.includes(token), `${mdxRel} (${spec.code}) missing required token: ${token}`);
    }

    const relatedBody = mdx.split(/^##\s+Related\b/m)[1] ?? '';
    const relLinks = [...relatedBody.matchAll(/\]\((\/chaos\/[^)#]+)\)/g)].map((m) => m[1]);
    assert.ok(relLinks.length >= 1, `${mdxRel} ## Related must include >= 1 /chaos/ internal link`);
    for (const link of relLinks) {
      const base = path.join(ROOT, link.replace(/^\/chaos\//, 'docs-chaos/'));
      assert.ok(fs.existsSync(`${base}.mdx`) || fs.existsSync(`${base}.md`), `${mdxRel} broken Related link: ${link}`);
    }

    const jsonBlocks = [...mdx.matchAll(/```json\r?\n([\s\S]*?)\r?\n```/g)];
    assert.ok(jsonBlocks.length >= 1, `${mdxRel} must include >= 1 valid JSON contract block`);
    for (const [, rawJson] of jsonBlocks) {
      assert.doesNotThrow(() => JSON.parse(rawJson), `${mdxRel} contains invalid JSON contract block`);
    }
  }
});

test('PDCA-3 Wave 3 (#1569, #1571-#1577): all 16 Caliber v2.1 SVGs pass parsed-DOM WCAG 2.2 AA, SC 1.4.11, <path d> parity, firewall, and partition rules', () => {
  for (const spec of WAVE3_SPECS) {
    const parsedByTheme = {};
    for (const theme of ['light', 'dark']) {
      const svgRel = `static/img/chaos/${spec.svgBase}-${theme}.svg`;
      const buf = fs.readFileSync(path.join(ROOT, svgRel));
      const svg = buf.toString('utf8');

      assert.ok(buf.byteLength <= spec.maxSvgBytes, `${svgRel} exceeds ${spec.maxSvgBytes} B: ${buf.byteLength}`);
      assert.equal(SVG_UNSAFE_RE.test(svg), false, `${svgRel} contains unsafe SVG construct`);
      assert.equal(CALIBER_RETIRED_RE.test(svg), false, `${svgRel} contains retired/banned Caliber hex`);
      assert.match(svg, /data-geometry="caliber-v1"/, `${svgRel} missing data-geometry="caliber-v1"`);
      assert.match(svg, /role="img"/, `${svgRel} missing role="img"`);
      assert.match(svg, new RegExp(`width="${spec.width}"`), `${svgRel} missing width="${spec.width}"`);
      assert.match(svg, new RegExp(`height="${spec.height}"`), `${svgRel} missing height="${spec.height}"`);
      assert.match(svg, new RegExp(`viewBox="0 0 ${spec.width} ${spec.height}"`), `${svgRel} missing viewBox`);
      assert.match(svg, /@media\s*\(prefers-reduced-motion:\s*reduce\)/, `${svgRel} missing reduced-motion rule`);
      assert.doesNotMatch(svg, /#(?:005596|00335C|0284C7|61D4FF|C8192E|E11D48)\b/i, `${svgRel} contains forbidden/low-contrast hex`);
      assert.doesNotMatch(svg, /\u2014/, `${svgRel} must contain zero em-dashes`);
      assert.doesNotMatch(svg, /(?:^|[^a-z0-9])rog(?:$|[^a-z0-9])/i, `${svgRel} must stay hardware-neutral`);
      assert.doesNotMatch(svg, TRADEMARK_AND_FIREWALL_RE, `${svgRel} contains firewalled trademark, retired phrase, or private repo slug`);
      assert.deepEqual(scanContent(svg, svgRel), [], `${svgRel} must have 0 private IP leaks`);

      if (theme === 'dark') {
        assert.doesNotMatch(svg, /stroke\s*[:=]\s*["']?#(?:334155|475569|C4162A)\b/i, `${svgRel} dark stroke must satisfy SC 1.4.11 >= 3.0:1`);
      }
      parsedByTheme[theme] = auditSvgDomAndContrast(svg, svgRel, theme);
    }

    assert.deepEqual(parsedByTheme.light.tags, parsedByTheme.dark.tags, `${spec.svgBase} dark/light SVG tags drifted`);
    assert.deepEqual(parsedByTheme.light.rectCoords, parsedByTheme.dark.rectCoords, `${spec.svgBase} dark/light SVG rect geometry drifted`);
    assert.deepEqual(parsedByTheme.light.pathDs, parsedByTheme.dark.pathDs, `${spec.svgBase} dark/light SVG <path d> geometry drifted`);
    assert.deepEqual(parsedByTheme.light.textCoords, parsedByTheme.dark.textCoords, `${spec.svgBase} dark/light SVG text geometry drifted`);
  }
});

test('PDCA-3 Wave 3 SVG auditor fails closed on low-contrast text, low-contrast borders, and <path d> drift', () => {
  const lightSvg = read('static/img/chaos/chaoscontrol-wave-preflight-light.svg');
  const darkSvg = read('static/img/chaos/chaoscontrol-wave-preflight-dark.svg');
  const badText = lightSvg.replace('fill:#334155', 'fill:#94A3B8');
  assert.throws(() => auditSvgDomAndContrast(badText, 'mutated-text.svg', 'light'), /WCAG 2\.2 AA/);

  const badBorder = lightSvg.replace('stroke:#0369A1', 'stroke:#CBD5E1');
  assert.throws(() => auditSvgDomAndContrast(badBorder, 'mutated-border.svg', 'light'), /SC 1\.4\.11/);

  const lightParsed = auditSvgDomAndContrast(lightSvg, 'light.svg', 'light');
  const driftedDark = auditSvgDomAndContrast(darkSvg.replace('M232 122H272', 'M232 124H272'), 'drifted.svg', 'dark');
  assert.notDeepEqual(lightParsed.pathDs, driftedDark.pathDs);
});
