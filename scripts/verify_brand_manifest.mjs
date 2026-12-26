import crypto from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const sax = require('sax');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_ROOT = path.resolve(__dirname, '..');

const REQUIRED_BRANDS = [
  'shaft-engine',
  'chaosengine',
  'chaoscontrol',
  'chaosterminal',
  'chaoscut',
  'chaoshub',
  'automatest',
];
const REQUIRED_CLIENTS = [
  'claude-code',
  'codex',
  'grok',
  'copilot-cli',
  'opencode',
  'antigravity',
  'cursor',
  'gemini-cli',
  'github',
  'osi-mit',
];
const PNG_SIG = Buffer.from('89504e470d0a1a0a', 'hex');
const SIMPLE_ICONS_CDN_RE = /(?:cdn\.)?simpleicons\.org|(?:raw\.githubusercontent\.com|cdn\.jsdelivr\.net\/npm|unpkg\.com)\/simple-icons/i;
export const CALIBER_BANNED_HEX_SOURCE = '#(?:06080D|10141C|161C28|F2F7FF|FF3B4D|2F7DFF|61D4FF|1B5FD6|0A6FBF|0060A8|006EC0|0162AB|00E5FF|474747|484848|083344|06B6D4|0B1220|07111F|102A31|00263F|AF0505|FFB547|FFC46B|7FD8C4|4CC2FF|8CC8FF|7CC4FA|F5FDFF|DFF5F4|0EA5E9|14B8A6)(?:[0-9a-f]{2})?(?![0-9a-f])';
const CALIBER_BANNED_HEX_RE = new RegExp(CALIBER_BANNED_HEX_SOURCE, 'gi');
export const CALIBER_RETIRED_RE = new RegExp(
  `${CALIBER_BANNED_HEX_SOURCE}|quantum-mandate|quantum\\s+mandate|shaft-monochrome`,
  'i',
);
const DARK_SVG_NAME_RE = /(?:^|[-_/])dark(?:[-_.]|$)/i;
const NAVY_HEX_RE = /^#00335c([0-9a-f]{2})?$/i;
const NON_RENDERED_SVG_CONTAINERS = new Set(['defs', 'clipPath', 'mask', 'pattern', 'symbol', 'title', 'desc']);
const DISTINCT_SOCIAL_PAIRS = [
  ['chaos-og-1200x630.png', 'chaosterminal-og-1200x630.png'],
  ['portal-og-1200x630.png', 'entity-og-1200x630.png'],
];

function isDeepNavyFill(value) {
  if (!value) return false;
  const v = String(value).trim().replace(/\s*!important\s*$/i, '');
  const m = v.match(NAVY_HEX_RE);
  if (!m) return false;
  return !m[1] || parseInt(m[1], 16) > 0;
}

function parseStyleFill(styleText) {
  if (!styleText) return null;
  let fill = null;
  for (const decl of String(styleText).split(';')) {
    const idx = decl.indexOf(':');
    if (idx === -1) continue;
    const prop = decl.slice(0, idx).trim().toLowerCase();
    if (prop === 'fill') fill = decl.slice(idx + 1).trim();
  }
  return fill;
}

function collectNavyCssSelectors(cssText) {
  const cleaned = String(cssText || '').replace(/\/\*[\s\S]*?\*\//g, '');
  const tags = new Set();
  const classes = new Set();
  const ids = new Set();
  for (const block of cleaned.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
    const fill = parseStyleFill(block[2]);
    if (!isDeepNavyFill(fill)) continue;
    for (const rawSel of block[1].split(',')) {
      const sel = rawSel.trim();
      if (!sel) continue;
      const simple = sel.split(/[\s>+~]+/).pop() || '';
      for (const m of simple.matchAll(/\.([A-Za-z0-9_-]+)/g)) classes.add(m[1]);
      for (const m of simple.matchAll(/#([A-Za-z0-9_-]+)/g)) ids.add(m[1]);
      const tagMatch = simple.match(/^([A-Za-z][A-Za-z0-9_-]*)$/);
      if (tagMatch) tags.add(tagMatch[1].toLowerCase());
    }
  }
  return { tags, classes, ids };
}

function parseLength(raw, ref) {
  if (raw === undefined || raw === null || raw === '') return 0;
  const s = String(raw).trim();
  if (s.endsWith('%')) {
    const pct = parseFloat(s.slice(0, -1));
    return Number.isFinite(pct) ? (pct / 100) * ref : 0;
  }
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : 0;
}

function parseScaleFromTransform(transform) {
  let sx = 1;
  let sy = 1;
  if (!transform) return { sx, sy };
  for (const m of String(transform).matchAll(/(scale|matrix)\s*\(([^)]+)\)/gi)) {
    const fn = m[1].toLowerCase();
    const nums = m[2].split(/[\s,]+/).map(Number).filter(Number.isFinite);
    if (fn === 'scale' && nums.length >= 1) {
      sx *= Math.abs(nums[0]);
      sy *= Math.abs(nums.length >= 2 ? nums[1] : nums[0]);
    } else if (fn === 'matrix' && nums.length >= 6) {
      sx *= Math.hypot(nums[0], nums[1]);
      sy *= Math.hypot(nums[2], nums[3]);
    }
  }
  return { sx, sy };
}

function pointsBbox(pointsAttr) {
  const nums = String(pointsAttr || '').match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi);
  if (!nums || nums.length < 4) return null;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i + 1 < nums.length; i += 2) {
    const x = Number(nums[i]);
    const y = Number(nums[i + 1]);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  return Number.isFinite(minX) ? { w: maxX - minX, h: maxY - minY } : null;
}

function pathBbox(dAttr) {
  const tokens = String(dAttr || '').match(/[MmLlHhVvCcSsQqTtAaZz]|[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g);
  if (!tokens) return null;
  let i = 0;
  let cmd = '';
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  const record = (x, y) => {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  };
  const nextNum = () => (i < tokens.length && !/^[A-Za-z]$/.test(tokens[i]) ? Number(tokens[i++]) : NaN);
  while (i < tokens.length) {
    if (/^[A-Za-z]$/.test(tokens[i])) cmd = tokens[i++];
    if (!cmd) break;
    const rel = cmd === cmd.toLowerCase();
    const op = cmd.toUpperCase();
    if (op === 'Z') {
      cx = sx;
      cy = sy;
      cmd = '';
      continue;
    }
    if (op === 'H') {
      const x = nextNum();
      if (!Number.isFinite(x)) break;
      cx = rel ? cx + x : x;
      record(cx, cy);
    } else if (op === 'V') {
      const y = nextNum();
      if (!Number.isFinite(y)) break;
      cy = rel ? cy + y : y;
      record(cx, cy);
    } else if (op === 'M' || op === 'L' || op === 'T') {
      const x = nextNum();
      const y = nextNum();
      if (!Number.isFinite(x) || !Number.isFinite(y)) break;
      cx = rel ? cx + x : x;
      cy = rel ? cy + y : y;
      if (op === 'M') {
        sx = cx;
        sy = cy;
        cmd = rel ? 'l' : 'L';
      }
      record(cx, cy);
    } else if (op === 'C') {
      const x1 = nextNum();
      const y1 = nextNum();
      const x2 = nextNum();
      const y2 = nextNum();
      const x = nextNum();
      const y = nextNum();
      if (![x1, y1, x2, y2, x, y].every(Number.isFinite)) break;
      record(rel ? cx + x1 : x1, rel ? cy + y1 : y1);
      record(rel ? cx + x2 : x2, rel ? cy + y2 : y2);
      cx = rel ? cx + x : x;
      cy = rel ? cy + y : y;
      record(cx, cy);
    } else if (op === 'S' || op === 'Q') {
      const x1 = nextNum();
      const y1 = nextNum();
      const x = nextNum();
      const y = nextNum();
      if (![x1, y1, x, y].every(Number.isFinite)) break;
      record(rel ? cx + x1 : x1, rel ? cy + y1 : y1);
      cx = rel ? cx + x : x;
      cy = rel ? cy + y : y;
      record(cx, cy);
    } else if (op === 'A') {
      const rx = nextNum();
      const ry = nextNum();
      const rot = nextNum();
      const laf = nextNum();
      const sf = nextNum();
      const x = nextNum();
      const y = nextNum();
      if (![rx, ry, rot, laf, sf, x, y].every(Number.isFinite)) break;
      cx = rel ? cx + x : x;
      cy = rel ? cy + y : y;
      record(cx, cy);
    } else {
      break;
    }
  }
  return Number.isFinite(minX) ? { w: maxX - minX, h: maxY - minY } : null;
}

function elementBbox(name, attrs, vbW, vbH) {
  switch (name) {
    case 'rect':
      return {
        w: Math.abs(parseLength(attrs.width, vbW)),
        h: Math.abs(parseLength(attrs.height, vbH)),
      };
    case 'circle': {
      const r = Math.abs(parseLength(attrs.r, Math.min(vbW, vbH)));
      return { w: r * 2, h: r * 2 };
    }
    case 'ellipse':
      return {
        w: Math.abs(parseLength(attrs.rx, vbW)) * 2,
        h: Math.abs(parseLength(attrs.ry, vbH)) * 2,
      };
    case 'polygon':
    case 'polyline':
      return pointsBbox(attrs.points);
    case 'path':
      return pathBbox(attrs.d);
    default:
      return null;
  }
}

function checkDarkSvgNoNavySlab(rel, text, errors) {
  const nameLooksDark = DARK_SVG_NAME_RE.test(rel);
  const parseErrors = [];
  const styleChunks = [];
  const nodes = [];
  let inStyle = false;
  let rootTheme = '';
  let vbW = 0;
  let vbH = 0;
  const stack = [];

  const parser = sax.parser(true, { lowercase: false });
  parser.onerror = (err) => {
    parseErrors.push(err.message.split('\n')[0]);
    parser.resume();
  };
  parser.ontext = (chunk) => {
    if (inStyle) styleChunks.push(chunk);
  };
  parser.oncdata = (chunk) => {
    if (inStyle) styleChunks.push(chunk);
  };
  parser.onopentag = (node) => {
    const attrs = node.attributes || {};
    const tag = node.name;
    const tagLower = tag.toLowerCase();
    if (tagLower === 'svg' && stack.length === 0) {
      rootTheme = String(attrs['data-theme'] || '').toLowerCase();
      const vb = String(attrs.viewBox || '').trim().split(/[\s,]+/).map(Number);
      if (vb.length === 4 && vb[2] > 0 && vb[3] > 0) {
        vbW = vb[2];
        vbH = vb[3];
      } else {
        vbW = parseFloat(attrs.width) || 0;
        vbH = parseFloat(attrs.height) || 0;
      }
    }
    if (tagLower === 'style') inStyle = true;
    const parent = stack[stack.length - 1];
    const hidden = (parent?.hidden || false) || NON_RENDERED_SVG_CONTAINERS.has(tag);
    const localScale = parseScaleFromTransform(attrs.transform);
    const sx = (parent?.sx ?? 1) * localScale.sx;
    const sy = (parent?.sy ?? 1) * localScale.sy;
    const inlineStyleFill = parseStyleFill(attrs.style);
    const explicitFill = inlineStyleFill ?? (attrs.fill !== undefined ? String(attrs.fill) : null);
    const effectiveFill = explicitFill ?? parent?.fill ?? null;
    const frame = { tag: tagLower, attrs, sx, sy, hidden, fill: effectiveFill, explicitFill };
    stack.push(frame);
    if (!hidden && ['rect', 'polygon', 'polyline', 'path', 'circle', 'ellipse'].includes(tagLower)) {
      nodes.push(frame);
    }
  };
  parser.onclosetag = (tag) => {
    if (tag.toLowerCase() === 'style') inStyle = false;
    stack.pop();
  };
  parser.write(text).close();

  const isDark = nameLooksDark || rootTheme === 'dark';
  if (!isDark) return;
  if (parseErrors.length > 0) {
    errors.push(`Caliber v2.0 dark-slab check failed to parse XML in ${rel}: ${parseErrors[0]}`);
    return;
  }
  if (vbW <= 0 || vbH <= 0) return;

  const cssNavy = collectNavyCssSelectors(styleChunks.join('\n'));
  const vbArea = vbW * vbH;
  for (const frame of nodes) {
    let fillIsNavy = false;
    if (frame.explicitFill !== null) {
      fillIsNavy = isDeepNavyFill(frame.explicitFill);
    } else {
      const clsList = String(frame.attrs.class || '').trim().split(/\s+/).filter(Boolean);
      const id = String(frame.attrs.id || '').trim();
      if (cssNavy.tags.has(frame.tag) || (id && cssNavy.ids.has(id)) || clsList.some((c) => cssNavy.classes.has(c))) {
        fillIsNavy = true;
      } else {
        fillIsNavy = isDeepNavyFill(frame.fill);
      }
    }
    if (!fillIsNavy) continue;
    const bbox = elementBbox(frame.tag, frame.attrs, vbW, vbH);
    if (!bbox) continue;
    const scaledW = bbox.w * frame.sx;
    const scaledH = bbox.h * frame.sy;
    const areaRatio = (scaledW * scaledH) / vbArea;
    if (areaRatio >= 0.45 || (scaledW >= 0.75 * vbW && scaledH >= 0.75 * vbH)) {
      errors.push(
        `Caliber v2.0 dark-slab violation: #00335C <${frame.tag}> covers ${(areaRatio * 100).toFixed(1)}% of dark SVG ${rel} (use #0F172A Stealth Obsidian)`,
      );
      return;
    }
  }
}
const THIRD_PARTY_IMG_DIRS = new Set(['community', 'supporters', 'mcp-clients']);
const SHAFT_ONLY_SVG_RE = /^static\/img\/(?:brand|animations|walkthroughs|shaft)\/shaft-.*\.svg$/;
// psm-shaft-* is a documented cross-product ChaosEngine+SHAFT diagram (tests/wave-doc-w2-contracts.test.mjs).
// static/img/diagrams/chaos-ecosystem-* are likewise cross-product Automatest+SHAFT+Chaos diagrams and sit outside CHAOS_ONLY_SVG_RE intentionally.
const CHAOS_ONLY_SVG_RE = /^static\/img\/(?:chaos\/(?!psm-shaft-)|brand\/chaos|animations\/chaos|walkthroughs\/chaos).*\.svg$/;
const SVG_XSS_RE = /<(?:script|foreignObject|iframe|embed|object)\b|\bon[a-z]+\s*=|javascript\s*:|&#(?:x6a|106|x4a|74);|data\s*:\s*(?:text\/html|image\/svg\+xml)|(?:href|xlink:href)\s*=\s*["']\s*https?:\/\//i;
const PINNED_SOCIAL_CARDS = [
  ['static/img/shaft-social-card.png', '3be045ce4c0f99f7a867148c7c232328b87cdb04cc159782c30483c4c3b27248'],
  ['static/img/social-card.png', 'a15b84cbfa9987282da116ce02a89fa61d6e3e7da15c75df83829f96be9c58af'],
];

function scanCaliberColors(rootDir, errors) {
  const dirs = [
    path.join(rootDir, 'src', 'css'),
    path.join(rootDir, 'src', 'components'),
    path.join(rootDir, 'src', 'pages'),
    path.join(rootDir, 'src', 'theme'),
    path.join(rootDir, 'static', 'img'),
  ];
  const realRoot = fs.realpathSync(rootDir);
  for (const file of dirs.flatMap((dir) => walkFiles(dir, [], rootDir, errors))) {
    const rel = path.relative(realRoot, file).split(path.sep).join('/');
    const parts = rel.split('/');
    if (parts[0] === 'static' && parts[1] === 'img' && THIRD_PARTY_IMG_DIRS.has(parts[2])) continue;
    if (!/\.(?:css|js|jsx|ts|tsx|svg)$/i.test(file)) continue;
    const content = fs.readFileSync(file, 'utf8');
    const hits = [...new Set((content.match(CALIBER_BANNED_HEX_RE) || []).map((h) => h.toUpperCase()))];
    if (hits.length > 0) {
      errors.push(`Caliber v2.0 banned legacy hex(es) in ${rel}: ${hits.join(', ')}`);
    }
    if (/\.svg$/i.test(file) && SVG_XSS_RE.test(content)) {
      errors.push(`Unsafe SVG construct in ${rel}`);
    }
    if (/\.svg$/i.test(file)) {
      checkDarkSvgNoNavySlab(rel, content, errors);
    }
    if (CHAOS_ONLY_SVG_RE.test(rel) && /#005596(?:[0-9a-f]{2})?(?![0-9a-f])/i.test(content)) {
      errors.push(`Caliber v2.0 product-partition violation: #005596 in Chaos* SVG ${rel}`);
    }
    if (SHAFT_ONLY_SVG_RE.test(rel) && /#(?:C4162A|526378)(?:[0-9a-f]{2})?(?![0-9a-f])/i.test(content)) {
      errors.push(`Caliber v2.0 product-partition violation: Chaos* token in SHAFT SVG ${rel}`);
    }
  }
  for (const rel of ['src/data/properties-catalog.json']) {
    const candidate = path.join(rootDir, rel);
    if (!fs.existsSync(candidate)) {
      let broken = false;
      try {
        fs.lstatSync(candidate);
        broken = true;
      } catch (err) {
        if (err?.code !== 'ENOENT') {
          errors.push(`Unresolvable file ${rel}: ${err.message}`);
        }
      }
      if (broken) errors.push(`Broken symlink ${rel}`);
      continue;
    }
    let realFile;
    let stat;
    try {
      realFile = fs.realpathSync(candidate);
      if (!realFile.startsWith(realRoot + path.sep)) {
        errors.push(`Symlink escapes repository root: ${rel}`);
        continue;
      }
      stat = fs.statSync(realFile);
    } catch (err) {
      errors.push(`Unresolvable file ${rel}: ${err.message}`);
      continue;
    }
    if (!stat.isFile()) {
      errors.push(`Expected regular file for Caliber scan: ${rel}`);
      continue;
    }
    const content = fs.readFileSync(realFile, 'utf8');
    const hits = [...new Set((content.match(CALIBER_BANNED_HEX_RE) || []).map((h) => h.toUpperCase()))];
    if (hits.length > 0) {
      errors.push(`Caliber v2.0 banned legacy hex(es) in ${rel}: ${hits.join(', ')}`);
    }
  }
}

function walkFiles(dir, out = [], rootDir = dir, errors = null, visited = new Set()) {
  if (!fs.existsSync(dir)) return out;
  const realRoot = fs.realpathSync(rootDir);
  let realDir;
  try {
    realDir = fs.realpathSync(dir);
  } catch (err) {
    if (errors) errors.push(`Unresolvable directory ${path.relative(rootDir, dir)}: ${err.message}`);
    return out;
  }
  if (visited.has(realDir)) return out;
  visited.add(realDir);
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isSymbolicLink()) {
      let target;
      let stat;
      try {
        target = fs.realpathSync(full);
        if (!target.startsWith(realRoot + path.sep)) {
          if (errors) errors.push(`Symlink escapes repository root: ${path.relative(rootDir, full)}`);
          continue;
        }
        stat = fs.statSync(target);
      } catch (err) {
        if (errors) errors.push(`Broken symlink ${path.relative(rootDir, full)}: ${err.message}`);
        continue;
      }
      if (stat.isDirectory()) walkFiles(target, out, rootDir, errors, visited);
      else if (stat.isFile()) out.push(target);
      continue;
    }
    if (entry.isDirectory()) {
      walkFiles(full, out, rootDir, errors, visited);
    } else if (entry.isFile()) {
      out.push(full);
    }
  }
  return out;
}

function validateSvg(label, rawBuf, entry, errors) {
  const text = rawBuf.toString('utf8');
  const trimmed = text.replace(/^\s*<\?xml[^>]*\?>\s*/i, '').trim();
  const rootMatch = trimmed.match(/^<svg\b([^>]*)>/i);
  if (!rootMatch || !/<\/svg>\s*$/i.test(trimmed)) {
    errors.push(`${label}: invalid SVG root/closing tag in ${entry.relative_path}`);
    return;
  }
  const vbMatch = rootMatch[1].match(/(?:^|\s)viewBox=["']([^"']+)["']/i);
  if (!vbMatch || vbMatch[1] !== entry.viewBox) {
    errors.push(`${label}: viewBox mismatch for ${entry.relative_path} (expected "${entry.viewBox}", got "${vbMatch?.[1] || ''}")`);
  }
  if (entry.data_geometry) {
    const dgMatch = rootMatch[1].match(/(?:^|\s)data-geometry=["']([^"']+)["']/i);
    if (!dgMatch || dgMatch[1] !== entry.data_geometry) {
      errors.push(`${label}: missing data-geometry="${entry.data_geometry}" on root <svg> in ${entry.relative_path}`);
    }
  }
  if (SIMPLE_ICONS_CDN_RE.test(text)) {
    errors.push(`${label}: external Simple Icons CDN reference inside ${entry.relative_path}`);
  }
  if (SVG_XSS_RE.test(text)) {
    errors.push(`${label}: unsafe SVG construct inside ${entry.relative_path}`);
  }
}

function validatePng(label, rawBuf, entry, errors) {
  if (rawBuf.length < 24 || !rawBuf.subarray(0, 8).equals(PNG_SIG)) {
    errors.push(`${label}: invalid PNG signature in ${entry.relative_path}`);
    return;
  }
  if (rawBuf.subarray(12, 16).toString('ascii') !== 'IHDR') {
    errors.push(`${label}: missing PNG IHDR chunk in ${entry.relative_path}`);
    return;
  }
  const width = rawBuf.readUInt32BE(16);
  const height = rawBuf.readUInt32BE(20);
  if (width !== entry.width || height !== entry.height) {
    errors.push(`${label}: PNG dimensions mismatch for ${entry.relative_path} (expected ${entry.width}x${entry.height}, got ${width}x${height})`);
  }
}

function validateEntry(label, entry, staticDir, errors) {
  if (!entry || typeof entry !== 'object') {
    errors.push(`${label}: entry must be an object`);
    return;
  }
  const rel = String(entry.relative_path || '').trim();
  if (!rel || path.isAbsolute(rel) || rel.split(/[\\/]/).includes('..')) {
    errors.push(`${label}: invalid relative_path "${rel}"`);
    return;
  }
  if (entry.stand_ins_allowed !== false) {
    errors.push(`${label}: stand_ins_allowed must be false`);
  }
  if (!entry.recommended_plate || !entry.min_clear_space) {
    errors.push(`${label}: missing recommended_plate or min_clear_space`);
  }
  const resolvedStaticDir = path.resolve(staticDir);
  const filePath = path.resolve(resolvedStaticDir, rel);
  if (!filePath.startsWith(resolvedStaticDir + path.sep)) {
    errors.push(`${label}: relative_path escapes static/: ${rel}`);
    return;
  }
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    errors.push(`${label}: missing asset static/${rel}`);
    return;
  }
  const realStatic = fs.realpathSync(staticDir);
  const realFile = fs.realpathSync(filePath);
  if (!realFile.startsWith(realStatic + path.sep)) {
    errors.push(`${label}: symlink escapes static/: ${rel}`);
    return;
  }
  const raw = fs.readFileSync(filePath);
  const actualSha = crypto.createHash('sha256').update(raw).digest('hex');
  if (actualSha !== entry.sha256) {
    errors.push(`${label}: sha256 mismatch for static/${rel} (expected ${entry.sha256}, got ${actualSha})`);
  }
  if (entry.mime_type === 'image/svg+xml') {
    validateSvg(label, raw, entry, errors);
  } else if (entry.mime_type === 'image/png') {
    validatePng(label, raw, entry, errors);
  } else {
    errors.push(`${label}: unsupported mime_type "${entry.mime_type}"`);
  }
}

export function verifyBrandManifest(rootDir = DEFAULT_ROOT) {
  const staticDir = path.join(rootDir, 'static');
  const manifestPath = path.join(staticDir, 'img', 'brand', 'brand-manifest.json');
  const errors = [];

  if (!fs.existsSync(manifestPath)) {
    return { ok: false, errors: ['Missing static/img/brand/brand-manifest.json'], verifiedCount: 0 };
  }

  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch (err) {
    return { ok: false, errors: [`Invalid JSON in brand-manifest.json: ${err.message}`], verifiedCount: 0 };
  }

  const brands = manifest?.brands || {};
  for (const brandId of REQUIRED_BRANDS) {
    if (!brands[brandId]) errors.push(`Missing required first-party brand "${brandId}"`);
  }
  const auto = brands.automatest;
  if (auto) {
    if (auto.required_plate !== '#FFFFFF' || auto.min_clear_space !== '1h' || auto.raw_on_dark_forbidden !== true) {
      errors.push('automatest brand contract must require #FFFFFF plate, 1h clear space, and raw_on_dark_forbidden: true');
    }
  }

  const clients = manifest?.clients || {};
  for (const clientId of REQUIRED_CLIENTS) {
    if (!clients[clientId]) errors.push(`Missing required client mark "${clientId}"`);
  }

  let verifiedCount = 0;
  for (const [brandId, brand] of Object.entries(brands)) {
    const assets = brand?.assets || {};
    for (const [assetKey, entry] of Object.entries(assets)) {
      validateEntry(`brands.${brandId}.${assetKey}`, entry, staticDir, errors);
      verifiedCount += 1;
    }
  }

  if (manifest?.files !== undefined) {
    if (!manifest.files || typeof manifest.files !== 'object' || Array.isArray(manifest.files)) {
      errors.push('manifest.files must be an object');
    } else {
      const realRoot = fs.realpathSync(rootDir);
      const realStatic = fs.existsSync(staticDir) ? fs.realpathSync(staticDir) : path.join(realRoot, 'static');
      for (const [key, entry] of Object.entries(manifest.files)) {
        const label = `files.${key}`;
        if (!entry || typeof entry !== 'object') {
          errors.push(`${label}: entry must be an object`);
          continue;
        }
        if (typeof entry.path !== 'string') {
          errors.push(`${label}: path must be a string`);
          continue;
        }
        const rel = entry.path.trim();
        if (!rel || path.isAbsolute(rel) || rel.split(/[\\/]/).includes('..')) {
          errors.push(`${label}: invalid path "${rel}"`);
          continue;
        }
        const candidate = path.resolve(rootDir, rel);
        if (!candidate.startsWith(path.resolve(staticDir) + path.sep)) {
          errors.push(`${label}: path escapes static/: ${rel}`);
          continue;
        }
        let realFile;
        let stat;
        try {
          realFile = fs.realpathSync(candidate);
          if (!realFile.startsWith(realStatic + path.sep)) {
            errors.push(`${label}: symlink escapes static/: ${rel}`);
            continue;
          }
          stat = fs.statSync(realFile);
        } catch (err) {
          errors.push(`${label}: missing or unresolvable file ${rel}: ${err.message}`);
          continue;
        }
        if (!stat.isFile()) {
          errors.push(`${label}: expected regular file for ${rel}`);
          continue;
        }
        const raw = fs.readFileSync(realFile);
        const actualSha = crypto.createHash('sha256').update(raw).digest('hex');
        if (actualSha !== entry.sha256) {
          errors.push(`${label}: sha256 mismatch for ${rel} (expected ${entry.sha256}, got ${actualSha})`);
        }
        if (entry.bytes !== undefined && raw.length !== entry.bytes) {
          errors.push(`${label}: byte size mismatch for ${rel} (expected ${entry.bytes}, got ${raw.length})`);
        }
        const relExt = path.extname(rel).toLowerCase();
        const realExt = path.extname(realFile).toLowerCase();
        if (relExt !== realExt) {
          errors.push(`${label}: extension mismatch for ${rel} -> ${path.relative(realRoot, realFile)}`);
        }
        if (relExt === '.svg' || realExt === '.svg') {
          const text = raw.toString('utf8');
          const trimmed = text.replace(/^\s*<\?xml[^>]*\?>\s*/i, '').trim();
          if (!/^<svg\b[^>]*>/i.test(trimmed) || !/<\/svg>\s*$/i.test(trimmed)) {
            errors.push(`${label}: invalid SVG root/closing tag in ${rel}`);
          }
          if (SIMPLE_ICONS_CDN_RE.test(text)) {
            errors.push(`${label}: external Simple Icons CDN reference inside ${rel}`);
          }
          if (SVG_XSS_RE.test(text)) {
            errors.push(`${label}: unsafe SVG construct inside ${rel}`);
          }
          const hexHits = [...new Set((text.match(CALIBER_BANNED_HEX_RE) || []).map((h) => h.toUpperCase()))];
          if (hexHits.length > 0) {
            errors.push(`${label}: Caliber v2.0 banned legacy hex(es) in ${rel}: ${hexHits.join(', ')}`);
          }
          const normRel = rel.split(/[\\/]/).join('/');
          if (CHAOS_ONLY_SVG_RE.test(normRel) && /#005596(?:[0-9a-f]{2})?(?![0-9a-f])/i.test(text)) {
            errors.push(`${label}: Caliber v2.0 product-partition violation: #005596 in Chaos* SVG ${rel}`);
          }
          if (SHAFT_ONLY_SVG_RE.test(normRel) && /#(?:C4162A|526378)(?:[0-9a-f]{2})?(?![0-9a-f])/i.test(text)) {
            errors.push(`${label}: Caliber v2.0 product-partition violation: Chaos* token in SHAFT SVG ${rel}`);
          }
        } else if (relExt === '.png' || realExt === '.png') {
          if (raw.length < 24 || !raw.subarray(0, 8).equals(PNG_SIG) || raw.subarray(12, 16).toString('ascii') !== 'IHDR') {
            errors.push(`${label}: invalid PNG signature/IHDR in ${rel}`);
          }
        }
        verifiedCount += 1;
      }
    }
  }

  for (const [clientId, entry] of Object.entries(clients)) {
    if (entry?.id !== clientId) {
      errors.push(`clients.${clientId}: id "${entry?.id}" must match key "${clientId}"`);
    }
    if (!entry?.display_name) {
      errors.push(`clients.${clientId}: missing display_name`);
    }
    validateEntry(`clients.${clientId}`, entry, staticDir, errors);
    verifiedCount += 1;
  }

  const scanTargets = [
    path.join(rootDir, 'src'),
    path.join(rootDir, 'docs'),
    path.join(rootDir, 'docs-chaos'),
    path.join(rootDir, 'docs-shaft'),
    path.join(rootDir, 'blog'),
    path.join(rootDir, 'shared'),
    path.join(rootDir, 'worker'),
    path.join(rootDir, 'static', 'img', 'brand'),
    path.join(rootDir, 'static', 'img', 'mcp-clients'),
    path.join(rootDir, 'static', 'img', 'chaos'),
    path.join(rootDir, 'static', 'img', 'animations'),
    path.join(rootDir, 'static', 'img', 'walkthroughs'),
  ];
  const realRoot = fs.realpathSync(rootDir);
  const configPath = path.join(rootDir, 'docusaurus.config.js');
  const filesToScan = scanTargets.flatMap((dir) => walkFiles(dir, [], rootDir, errors));
  if (fs.existsSync(configPath)) {
    const realCfg = fs.realpathSync(configPath);
    if (!realCfg.startsWith(realRoot + path.sep)) {
      errors.push('Symlink escapes repository root: docusaurus.config.js');
    } else if (fs.statSync(realCfg).isFile()) {
      filesToScan.push(realCfg);
    }
  }

  for (const file of filesToScan) {
    if (!/\.(?:js|jsx|ts|tsx|md|mdx|json|svg)$/i.test(file)) continue;
    const content = fs.readFileSync(file, 'utf8');
    if (SIMPLE_ICONS_CDN_RE.test(content)) {
      errors.push(`External Simple Icons URL found in ${path.relative(realRoot, file)}`);
    }
  }

  scanCaliberColors(rootDir, errors);

  const realStaticForSocial = fs.existsSync(staticDir) ? fs.realpathSync(staticDir) : path.join(realRoot, 'static');
  const readConfinedFile = (candidate, rel, baseReal) => {
    let realP;
    let stat;
    try {
      realP = fs.realpathSync(candidate);
      if (!realP.startsWith(baseReal + path.sep)) {
        errors.push(`Symlink escapes static/: ${rel}`);
        return null;
      }
      stat = fs.statSync(realP);
    } catch (err) {
      errors.push(`Missing or unresolvable ${rel}: ${err.message}`);
      return null;
    }
    if (!stat.isFile()) {
      errors.push(`Expected regular file: ${rel}`);
      return null;
    }
    return fs.readFileSync(realP);
  };

  for (const [rel, expectedSha] of PINNED_SOCIAL_CARDS) {
    const raw = readConfinedFile(path.join(rootDir, rel), rel, realStaticForSocial);
    if (!raw) continue;
    const sha = crypto.createHash('sha256').update(raw).digest('hex');
    if (sha !== expectedSha) {
      errors.push(`Caliber v2.0 social-card mismatch for ${rel} (got ${sha})`);
    }
  }

  const socialDir = path.join(rootDir, 'static', 'img', 'social');
  let socialDirOk = false;
  try {
    const realSocial = fs.realpathSync(socialDir);
    if (!realSocial.startsWith(realStaticForSocial + path.sep)) {
      errors.push('Symlink escapes static/: static/img/social');
    } else if (!fs.statSync(realSocial).isDirectory()) {
      errors.push('Expected directory: static/img/social');
    } else {
      socialDirOk = true;
    }
  } catch (err) {
    errors.push(`Missing or unresolvable static/img/social: ${err.message}`);
  }
  if (socialDirOk) {
    for (const [baseName, derivedName] of DISTINCT_SOCIAL_PAIRS) {
      const baseBuf = readConfinedFile(path.join(socialDir, baseName), `static/img/social/${baseName}`, realStaticForSocial);
      const derivedBuf = readConfinedFile(path.join(socialDir, derivedName), `static/img/social/${derivedName}`, realStaticForSocial);
      if (baseBuf && derivedBuf) {
        const baseSha = crypto.createHash('sha256').update(baseBuf).digest('hex');
        const derivedSha = crypto.createHash('sha256').update(derivedBuf).digest('hex');
        if (baseSha === derivedSha) {
          errors.push(`static/img/social/${derivedName} must be distinct from ${baseName}`);
        }
      }
    }
  }

  return { ok: errors.length === 0, errors, verifiedCount };
}

if (path.resolve(process.argv[1] || '') === __filename) {
  const result = verifyBrandManifest(DEFAULT_ROOT);
  if (!result.ok) {
    console.error(`verify_brand_manifest.mjs FAILED (${result.errors.length} error(s)):`);
    for (const err of result.errors) console.error(`  - ${err}`);
    process.exit(1);
  }
  console.log(`verify_brand_manifest.mjs: OK (${result.verifiedCount} assets verified, 0 mismatches, 0 external CDN icon references)`);
}
