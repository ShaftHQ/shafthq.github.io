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

const DOC2_SPECS = [
  {
    issue: 1584,
    code: 'LKV-DOC-E1',
    docId: 'agents/lastkv-shared-donor-kv-and-lse-governance',
    svgBase: 'lastkv-shared-donor-kv-architecture',
    width: 960,
    height: 320,
    maxSvgBytes: 3584,
    requiredTokens: [
      'ADR-LKV-DOC-001',
      'DualSubspaceAdapter',
      '9.54x',
      '4,740 MiB',
      'LastKV-H3',
      'MAX_APPROVALS = 1',
      ':::info Status',
      '## Related',
    ],
  },
  {
    issue: 1586,
    code: 'KTX-DOC-E1',
    docId: 'agents/kinetic-text-effects-and-typography-governance',
    svgBase: 'kinetic-text-36-governance',
    width: 860,
    height: 360,
    maxSvgBytes: 3584,
    requiredTokens: [
      'ADR-KTX-DOC-001',
      'TX01..TX36',
      'alreq-gap',
      '.sr-only',
      'KINETIC_TEXT_FORBIDDEN_ON_APPROVAL_SURFACE',
      'MAX_APPROVALS = 1',
      ':::info Status',
      '## Related',
    ],
  },
  {
    issue: 1587,
    code: 'WSA-DOC-E1',
    docId: 'agents/window-seat-auth-unslop-and-shared-element-architecture',
    svgBase: 'window-seat-auth-unslop-architecture',
    width: 860,
    height: 360,
    maxSvgBytes: 3584,
    requiredTokens: [
      'WS01',
      'WS07',
      'R_inner = max(0, R_outer - d)',
      'no_new_numbers',
      'CC-BY-4.0',
      'MAX_APPROVALS = 1',
      ':::info Status',
      '## Related',
    ],
  },
  {
    issue: 1589,
    code: 'CSK-DOC-E1',
    docId: 'agents/console-skill-recomp-and-vr-playstation-architecture',
    svgBase: 'console-skill-vr-playstation-architecture',
    width: 860,
    height: 360,
    maxSvgBytes: 3584,
    requiredTokens: [
      'CSK01',
      'CSK12',
      'crc32_std',
      'crc_pnach',
      'async_atw_frame_hold',
      'PS2X_INPUT_SCRIPT',
      'MAX_APPROVALS = 1',
      ':::info Status',
      '## Related',
    ],
  },
  {
    issue: 1590,
    code: 'CVS-DOC-E1',
    docId: 'agents/chimera-articulatory-phonology-and-digital-twin-physics',
    svgBase: 'chimera-articulatory-twin-architecture',
    width: 960,
    height: 320,
    maxSvgBytes: 3584,
    requiredTokens: [
      'ADR-CVS-DOC-011',
      'Borda-Carnot',
      'CHTL',
      'ChimeraArticulatoryPrior',
      'vst3-sys',
      'MAX_APPROVALS = 1',
      ':::info Status',
      '## Related',
    ],
  },
  {
    issue: 1591,
    code: 'FBM-DOC-E1',
    docId: 'agents/felix-bravo-motion-registry-chart-governance',
    svgBase: 'fbm-motion-chart-governance',
    width: 860,
    height: 320,
    maxSvgBytes: 3584,
    requiredTokens: [
      'ADR-FBM-DOC-001',
      'FB01',
      'FB08',
      'LICENSE-STUDIO.md',
      'CE-EPOCH-FBM-2027',
      'MAX_APPROVALS = 1',
      ':::info Status',
      '## Related',
    ],
  },
  {
    issue: 1592,
    code: 'VSC-DOC-E1',
    docId: 'agents/shotcraft-recipe-workbench-and-segment-pipeline',
    svgBase: 'vsc-shotcraft-segment-pipeline',
    width: 860,
    height: 320,
    maxSvgBytes: 3584,
    requiredTokens: [
      'ADR-VSC-DOC-011',
      'shot_overrides.json',
      'PolyForm-Noncommercial-1.0.0',
      'UNKNOWN_NO_RETRY',
      'MAX_APPROVALS = 1',
      ':::info Status',
      '## Related',
    ],
  },
  {
    issue: 1593,
    code: 'OPF-DOC-E1',
    docId: 'agents/webshot-video-agent-and-nondestructive-overrides',
    svgBase: 'webshot-video-agent-architecture',
    width: 960,
    height: 320,
    maxSvgBytes: 3584,
    requiredTokens: [
      'WebShot',
      'round(t * fps)',
      'hmac.compare_digest',
      'sidechaincompress',
      'MAX_APPROVALS = 1',
      ':::info Status',
      '## Related',
    ],
  },
];

test('PDCA-3 DOC-2 (#1584, #1586, #1587, #1589, #1590, #1591, #1592, #1593): all 8 MDX guides satisfy Zero-CLS, sidebar, status, links, JSON, firewall, and neutrality contracts', () => {
  assert.ok(fs.statSync(path.join(ROOT, 'src/css/tokens.css')).size < 3072, 'src/css/tokens.css must stay < 3072 B');

  for (const spec of DOC2_SPECS) {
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

test('PDCA-3 DOC-2 (#1584..#1593): all 16 Caliber v2.1 SVGs pass parsed-DOM WCAG 2.2 AA, SC 1.4.11, <path d> parity, firewall, and partition rules', () => {
  for (const spec of DOC2_SPECS) {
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

test('PDCA-3 DOC-2 SVG auditor fails closed on low-contrast text, low-contrast borders, and <path d> drift', () => {
  const lightSvg = read('static/img/chaos/webshot-video-agent-architecture-light.svg');
  const darkSvg = read('static/img/chaos/webshot-video-agent-architecture-dark.svg');
  const badText = lightSvg.replace('fill:#334155', 'fill:#94A3B8');
  assert.throws(() => auditSvgDomAndContrast(badText, 'mutated-text.svg', 'light'), /WCAG 2\.2 AA/);

  const badBorder = lightSvg.replace('stroke:#0369A1', 'stroke:#CBD5E1');
  assert.throws(() => auditSvgDomAndContrast(badBorder, 'mutated-border.svg', 'light'), /SC 1\.4\.11/);

  const lightParsed = auditSvgDomAndContrast(lightSvg, 'light.svg', 'light');
  assert.ok(lightParsed.pathDs.length >= 1, 'Expected >= 1 connector path');
  const origD = lightParsed.pathDs[0];
  const mutatedDark = darkSvg.replace(origD, `${origD}L0 0`);
  const driftedDark = auditSvgDomAndContrast(mutatedDark, 'drifted.svg', 'dark');
  assert.notDeepEqual(lightParsed.pathDs, driftedDark.pathDs);
});
