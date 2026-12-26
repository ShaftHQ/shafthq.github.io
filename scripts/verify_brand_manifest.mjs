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
const DARK_SVG_NAME_RE = /(?:^|[-_/])dark(?:[-_.]|$)|[a-z0-9]Dark(?:[-_.]|$)/;
const NAVY_RGB = [0, 51, 92];
const NON_RENDERED_SVG_CONTAINERS = new Set(['defs', 'clippath', 'mask', 'pattern', 'symbol', 'title', 'desc', 'lineargradient', 'radialgradient']);
const DISTINCT_SOCIAL_PAIRS = [
  ['chaos-og-1200x630.png', 'chaosterminal-og-1200x630.png'],
  ['portal-og-1200x630.png', 'entity-og-1200x630.png'],
];

function stripNs(name) {
  const s = String(name || '');
  const idx = s.indexOf(':');
  return idx === -1 ? s : s.slice(idx + 1);
}

function stripCssComments(text) {
  const s = String(text || '');
  let out = '';
  let i = 0;
  while (i < s.length) {
    if (s[i] === '/' && s[i + 1] === '*') {
      const end = s.indexOf('*/', i + 2);
      if (end === -1) break;
      i = end + 2;
      continue;
    }
    out += s[i++];
  }
  return out;
}

function hslToRgb(hDeg, sPct, lPct) {
  const h = ((hDeg % 360) + 360) % 360;
  const s = Math.max(0, Math.min(1, sPct));
  const l = Math.max(0, Math.min(1, lPct));
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r1 = 0;
  let g1 = 0;
  let b1 = 0;
  if (h < 60) [r1, g1, b1] = [c, x, 0];
  else if (h < 120) [r1, g1, b1] = [x, c, 0];
  else if (h < 180) [r1, g1, b1] = [0, c, x];
  else if (h < 240) [r1, g1, b1] = [0, x, c];
  else if (h < 300) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];
  return [Math.round((r1 + m) * 255), Math.round((g1 + m) * 255), Math.round((b1 + m) * 255)];
}

function parseColorChannel(raw, maxVal = 255) {
  const t = raw.trim();
  if (t.endsWith('%')) {
    const p = parseFloat(t.slice(0, -1));
    return Number.isFinite(p) ? Math.round((p / 100) * maxVal) : NaN;
  }
  const n = parseFloat(t);
  return Number.isFinite(n) ? Math.round(n) : NaN;
}

function parseAlpha(raw) {
  if (raw === undefined || raw === null || raw === '') return 1;
  const t = String(raw).trim();
  if (t.endsWith('%')) {
    const p = parseFloat(t.slice(0, -1));
    return Number.isFinite(p) ? p / 100 : NaN;
  }
  const n = parseFloat(t);
  return Number.isFinite(n) ? n : NaN;
}

function isDeepNavyColor(value, vars = new Map(), currentColor = null, gradients = new Map()) {
  if (!value) return false;
  let v = stripCssComments(value).trim().replace(/\s*!important\s*$/i, '');
  if (!v || /^none$/i.test(v) || /^transparent$/i.test(v)) return false;
  const seenVars = new Set();
  for (let depth = 0; depth < 6; depth += 1) {
    const vm = v.match(/^var\(\s*(--[A-Za-z0-9_-]+)(?:\s*,\s*([^)]+))?\s*\)$/i);
    if (!vm) break;
    const key = vm[1];
    if (seenVars.has(key)) return false;
    seenVars.add(key);
    v = (vars.has(key) ? vars.get(key) : vm[2] || '').trim();
    if (!v) return false;
  }
  if (/^currentcolor$/i.test(v)) {
    return currentColor ? isDeepNavyColor(currentColor, vars, null, gradients) : false;
  }
  const urlMatch = v.match(/^url\(\s*['"]?#([^'"\s)]+)['"]?\s*\)$/i);
  if (urlMatch) {
    return gradients.get(urlMatch[1]) === true;
  }
  const hexMatch = v.match(/^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
  if (hexMatch) {
    const hex = hexMatch[1];
    let r;
    let g;
    let b;
    let a = 255;
    if (hex.length === 3 || hex.length === 4) {
      r = parseInt(hex[0] + hex[0], 16);
      g = parseInt(hex[1] + hex[1], 16);
      b = parseInt(hex[2] + hex[2], 16);
      if (hex.length === 4) a = parseInt(hex[3] + hex[3], 16);
    } else {
      r = parseInt(hex.slice(0, 2), 16);
      g = parseInt(hex.slice(2, 4), 16);
      b = parseInt(hex.slice(4, 6), 16);
      if (hex.length === 8) a = parseInt(hex.slice(6, 8), 16);
    }
    return a > 0 && r === NAVY_RGB[0] && g === NAVY_RGB[1] && b === NAVY_RGB[2];
  }
  const rgbMatch = v.match(/^rgba?\(\s*([^)]+)\s*\)$/i);
  if (rgbMatch) {
    const body = rgbMatch[1].trim();
    let ch;
    let alpha = 1;
    if (body.includes('/')) {
      const [lhs, rhs] = body.split('/');
      ch = lhs.trim().split(/[\s,]+/).filter(Boolean);
      alpha = parseAlpha(rhs);
    } else {
      ch = body.split(/[\s,]+/).filter(Boolean);
      if (ch.length === 4) alpha = parseAlpha(ch[3]);
    }
    if (ch.length < 3 || !(alpha > 0)) return false;
    const r = parseColorChannel(ch[0]);
    const g = parseColorChannel(ch[1]);
    const b = parseColorChannel(ch[2]);
    return r === NAVY_RGB[0] && g === NAVY_RGB[1] && b === NAVY_RGB[2];
  }
  const hslMatch = v.match(/^hsla?\(\s*([^)]+)\s*\)$/i);
  if (hslMatch) {
    const body = hslMatch[1].trim();
    let ch;
    let alpha = 1;
    if (body.includes('/')) {
      const [lhs, rhs] = body.split('/');
      ch = lhs.trim().split(/[\s,]+/).filter(Boolean);
      alpha = parseAlpha(rhs);
    } else {
      ch = body.split(/[\s,]+/).filter(Boolean);
      if (ch.length === 4) alpha = parseAlpha(ch[3]);
    }
    if (ch.length < 3 || !(alpha > 0)) return false;
    const hRaw = ch[0].trim().toLowerCase();
    let h = parseFloat(hRaw);
    if (hRaw.endsWith('turn')) h *= 360;
    else if (hRaw.endsWith('rad')) h *= 180 / Math.PI;
    else if (hRaw.endsWith('grad')) h *= 0.9;
    const s = parseFloat(ch[1]) / 100;
    const l = parseFloat(ch[2]) / 100;
    if (![h, s, l].every(Number.isFinite)) return false;
    const [r, g, b] = hslToRgb(h, s, l);
    return (
      Math.abs(r - NAVY_RGB[0]) <= 1 &&
      Math.abs(g - NAVY_RGB[1]) <= 1 &&
      Math.abs(b - NAVY_RGB[2]) <= 1
    );
  }
  return false;
}

function parseStyleDeclarations(styleText) {
  const cleaned = stripCssComments(styleText);
  const decls = new Map();
  for (const rawDecl of cleaned.split(';')) {
    const idx = rawDecl.indexOf(':');
    if (idx === -1) continue;
    const prop = rawDecl.slice(0, idx).trim();
    const propKey = prop.startsWith('--') ? prop : prop.toLowerCase();
    let val = rawDecl.slice(idx + 1).trim();
    if (!val) continue;
    const important = /\s*!important\s*$/i.test(val);
    val = val.replace(/\s*!important\s*$/i, '').trim();
    if (!val) continue;
    const prev = decls.get(propKey);
    if (!prev || important || !prev.important) {
      decls.set(propKey, { value: val, important });
    }
  }
  return decls;
}

function parseCssRules(cssText) {
  const cleaned = stripCssComments(cssText);
  const rules = [];
  let i = 0;
  while (i < cleaned.length) {
    const open = cleaned.indexOf('{', i);
    if (open === -1) break;
    const selectorText = cleaned.slice(i, open).trim();
    let depth = 1;
    let j = open + 1;
    while (j < cleaned.length && depth > 0) {
      if (cleaned[j] === '{') depth += 1;
      else if (cleaned[j] === '}') depth -= 1;
      j += 1;
    }
    const body = cleaned.slice(open + 1, Math.max(open + 1, j - 1));
    i = j;
    if (!selectorText || selectorText.startsWith('@')) continue;
    const decls = parseStyleDeclarations(body);
    if (decls.size === 0) continue;
    for (const rawSel of selectorText.split(',')) {
      const sel = rawSel.trim();
      if (sel) rules.push({ selector: sel, decls });
    }
  }
  return rules;
}

function matchesSimpleSelector(rawSimple, node) {
  const simple = rawSimple.replace(/:{1,2}[A-Za-z0-9_-]+(?:\([^)]*\))?/g, '').trim();
  if (!simple || simple === '*') return true;
  let rest = simple;
  for (const am of rest.matchAll(/\[\s*([A-Za-z0-9_:-]+)(?:\s*=\s*['"]?([^'"\]]*)['"]?)?\s*\]/g)) {
    const attrName = am[1];
    const expected = am[2];
    const actual = node.attrs[attrName] ?? node.attrs[stripNs(attrName)];
    if (actual === undefined) return false;
    if (expected !== undefined && String(actual) !== expected) return false;
  }
  rest = rest.replace(/\[[^\]]*\]/g, '');
  const idMatch = rest.match(/#([A-Za-z0-9_-]+)/);
  if (idMatch && String(node.attrs.id || '').trim() !== idMatch[1]) return false;
  const clsList = new Set(String(node.attrs.class || '').trim().split(/\s+/).filter(Boolean));
  for (const cm of rest.matchAll(/\.([A-Za-z0-9_-]+)/g)) {
    if (!clsList.has(cm[1])) return false;
  }
  const tagMatch = rest.match(/^([A-Za-z][A-Za-z0-9_-]*)/);
  if (tagMatch && stripNs(tagMatch[1]).toLowerCase() !== node.tag) return false;
  return true;
}

function matchesSelector(selector, node) {
  const last = selector.split(/[\s>+~]+/).filter(Boolean).pop() || '';
  return last ? matchesSimpleSelector(last, node) : false;
}

function convertCssLength(num, unit, ref) {
  switch (unit) {
    case '%':
      return (num / 100) * ref;
    case 'in':
      return num * 96;
    case 'cm':
      return (num * 96) / 2.54;
    case 'mm':
      return (num * 96) / 25.4;
    case 'pt':
      return (num * 96) / 72;
    case 'pc':
      return num * 16;
    default:
      return num;
  }
}

function parseLength(raw, ref) {
  if (raw === undefined || raw === null || raw === '') return 0;
  const m = String(raw).trim().match(/^([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)\s*(%|px|in|cm|mm|pt|pc)?$/i);
  if (!m) return 0;
  const num = Number(m[1]);
  if (!Number.isFinite(num)) return 0;
  return convertCssLength(num, (m[2] || 'px').toLowerCase(), ref);
}

function mulAffine(m1, m2) {
  return [
    m1[0] * m2[0] + m1[2] * m2[1],
    m1[1] * m2[0] + m1[3] * m2[1],
    m1[0] * m2[2] + m1[2] * m2[3],
    m1[1] * m2[2] + m1[3] * m2[3],
    m1[0] * m2[4] + m1[2] * m2[5] + m1[4],
    m1[1] * m2[4] + m1[3] * m2[5] + m1[5],
  ];
}

function parseAffineTransform(transform) {
  let mat = [1, 0, 0, 1, 0, 0];
  if (!transform) return mat;
  for (const m of String(transform).matchAll(/(translate|scaleX|scaleY|scale|rotate|skewX|skewY|matrix)\s*\(([^)]*)\)/gi)) {
    const fn = m[1].toLowerCase();
    const nums = m[2].trim().split(/[\s,]+/).filter(Boolean).map(Number);
    if (nums.some((n) => !Number.isFinite(n)) || nums.length === 0) continue;
    let next = null;
    if (fn === 'translate') {
      next = [1, 0, 0, 1, nums[0], nums[1] ?? 0];
    } else if (fn === 'scale') {
      const sx = nums[0];
      const sy = nums.length >= 2 ? nums[1] : sx;
      next = [sx, 0, 0, sy, 0, 0];
    } else if (fn === 'scalex') {
      next = [nums[0], 0, 0, 1, 0, 0];
    } else if (fn === 'scaley') {
      next = [1, 0, 0, nums[0], 0, 0];
    } else if (fn === 'rotate') {
      const rad = (nums[0] * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      if (nums.length >= 3) {
        const [, cx, cy] = nums;
        next = mulAffine(mulAffine([1, 0, 0, 1, cx, cy], [cos, sin, -sin, cos, 0, 0]), [1, 0, 0, 1, -cx, -cy]);
      } else {
        next = [cos, sin, -sin, cos, 0, 0];
      }
    } else if (fn === 'skewx') {
      next = [1, 0, Math.tan((nums[0] * Math.PI) / 180), 1, 0, 0];
    } else if (fn === 'skewy') {
      next = [1, Math.tan((nums[0] * Math.PI) / 180), 0, 1, 0, 0];
    } else if (fn === 'matrix' && nums.length >= 6) {
      next = nums.slice(0, 6);
    }
    if (next) mat = mulAffine(mat, next);
  }
  return mat;
}

function applyAffine(mat, x, y) {
  return [mat[0] * x + mat[2] * y + mat[4], mat[1] * x + mat[3] * y + mat[5]];
}

function transformBbox(bbox, mat) {
  const corners = [
    applyAffine(mat, bbox.minX, bbox.minY),
    applyAffine(mat, bbox.maxX, bbox.minY),
    applyAffine(mat, bbox.maxX, bbox.maxY),
    applyAffine(mat, bbox.minX, bbox.maxY),
  ];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [x, y] of corners) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  return { minX, minY, maxX, maxY };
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
  return Number.isFinite(minX) ? { minX, minY, maxX, maxY } : null;
}

function includeArcBbox(x0, y0, rxIn, ryIn, xAxisRotDeg, largeArcFlag, sweepFlag, x1, y1, record) {
  if (x0 === x1 && y0 === y1) return;
  let rx = Math.abs(rxIn);
  let ry = Math.abs(ryIn);
  if (rx === 0 || ry === 0) {
    record(x1, y1);
    return;
  }
  const phi = (xAxisRotDeg * Math.PI) / 180;
  const cosP = Math.cos(phi);
  const sinP = Math.sin(phi);
  const dx = (x0 - x1) / 2;
  const dy = (y0 - y1) / 2;
  const x1p = cosP * dx + sinP * dy;
  const y1p = -sinP * dx + cosP * dy;
  const lambda = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
  if (lambda > 1) {
    const s = Math.sqrt(lambda);
    rx *= s;
    ry *= s;
  }
  const num = Math.max(0, rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p);
  const den = rx * rx * y1p * y1p + ry * ry * x1p * x1p;
  const factor = (largeArcFlag === sweepFlag ? -1 : 1) * (den === 0 ? 0 : Math.sqrt(num / den));
  const cxp = (factor * rx * y1p) / ry;
  const cyp = (factor * -ry * x1p) / rx;
  const cx = cosP * cxp - sinP * cyp + (x0 + x1) / 2;
  const cy = sinP * cxp + cosP * cyp + (y0 + y1) / 2;
  const angle = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  const theta1 = angle(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry);
  let dTheta = angle((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry);
  if (!sweepFlag && dTheta > 0) dTheta -= 2 * Math.PI;
  if (sweepFlag && dTheta < 0) dTheta += 2 * Math.PI;
  const inSweep = (t) => {
    const norm = (a) => ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    const delta = sweepFlag ? norm(t - theta1) : norm(theta1 - t);
    return delta <= Math.abs(dTheta) + 1e-9;
  };
  const candidates = [Math.atan2(-ry * sinP, rx * cosP), Math.atan2(ry * cosP, rx * sinP)];
  for (const base of candidates) {
    for (const t of [base, base + Math.PI]) {
      if (inSweep(t)) {
        const px = cx + rx * Math.cos(t) * cosP - ry * Math.sin(t) * sinP;
        const py = cy + rx * Math.cos(t) * sinP + ry * Math.sin(t) * cosP;
        record(px, py);
      }
    }
  }
  record(x1, y1);
}

function pathBbox(dAttr) {
  const s = String(dAttr || '');
  let i = 0;
  let cmd = '';
  let prevCmd = '';
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  let lastQcx = 0;
  let lastQcy = 0;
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
  const skipWs = () => {
    while (i < s.length && /[\s,]/.test(s[i])) i += 1;
  };
  const readNum = () => {
    skipWs();
    const m = s.slice(i).match(/^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/);
    if (!m) return NaN;
    i += m[0].length;
    return Number(m[0]);
  };
  const readFlag = () => {
    skipWs();
    if (s[i] === '0' || s[i] === '1') return Number(s[i++]);
    return NaN;
  };
  while (i < s.length) {
    skipWs();
    if (i >= s.length) break;
    if (/[A-Za-z]/.test(s[i])) {
      cmd = s[i++];
    } else if (!cmd) {
      break;
    }
    const rel = cmd === cmd.toLowerCase();
    const op = cmd.toUpperCase();
    if (op === 'Z') {
      cx = sx;
      cy = sy;
      prevCmd = 'Z';
      cmd = '';
      continue;
    }
    if (op === 'H') {
      const x = readNum();
      if (!Number.isFinite(x)) break;
      cx = rel ? cx + x : x;
      record(cx, cy);
      prevCmd = 'H';
    } else if (op === 'V') {
      const y = readNum();
      if (!Number.isFinite(y)) break;
      cy = rel ? cy + y : y;
      record(cx, cy);
      prevCmd = 'V';
    } else if (op === 'M' || op === 'L') {
      const x = readNum();
      const y = readNum();
      if (!Number.isFinite(x) || !Number.isFinite(y)) break;
      cx = rel ? cx + x : x;
      cy = rel ? cy + y : y;
      if (op === 'M') {
        sx = cx;
        sy = cy;
        cmd = rel ? 'l' : 'L';
      }
      record(cx, cy);
      prevCmd = op;
    } else if (op === 'C') {
      const x1 = readNum();
      const y1 = readNum();
      const x2 = readNum();
      const y2 = readNum();
      const x = readNum();
      const y = readNum();
      if (![x1, y1, x2, y2, x, y].every(Number.isFinite)) break;
      record(rel ? cx + x1 : x1, rel ? cy + y1 : y1);
      record(rel ? cx + x2 : x2, rel ? cy + y2 : y2);
      cx = rel ? cx + x : x;
      cy = rel ? cy + y : y;
      record(cx, cy);
      prevCmd = 'C';
    } else if (op === 'S') {
      const x2 = readNum();
      const y2 = readNum();
      const x = readNum();
      const y = readNum();
      if (![x2, y2, x, y].every(Number.isFinite)) break;
      record(rel ? cx + x2 : x2, rel ? cy + y2 : y2);
      cx = rel ? cx + x : x;
      cy = rel ? cy + y : y;
      record(cx, cy);
      prevCmd = 'S';
    } else if (op === 'Q') {
      const x1 = readNum();
      const y1 = readNum();
      const x = readNum();
      const y = readNum();
      if (![x1, y1, x, y].every(Number.isFinite)) break;
      const ax1 = rel ? cx + x1 : x1;
      const ay1 = rel ? cy + y1 : y1;
      record(ax1, ay1);
      lastQcx = ax1;
      lastQcy = ay1;
      cx = rel ? cx + x : x;
      cy = rel ? cy + y : y;
      record(cx, cy);
      prevCmd = 'Q';
    } else if (op === 'T') {
      const x = readNum();
      const y = readNum();
      if (!Number.isFinite(x) || !Number.isFinite(y)) break;
      const qx = prevCmd === 'Q' || prevCmd === 'T' ? 2 * cx - lastQcx : cx;
      const qy = prevCmd === 'Q' || prevCmd === 'T' ? 2 * cy - lastQcy : cy;
      record(qx, qy);
      lastQcx = qx;
      lastQcy = qy;
      cx = rel ? cx + x : x;
      cy = rel ? cy + y : y;
      record(cx, cy);
      prevCmd = 'T';
    } else if (op === 'A') {
      const rx = readNum();
      const ry = readNum();
      const rot = readNum();
      const laf = readFlag();
      const sf = readFlag();
      const x = readNum();
      const y = readNum();
      if (![rx, ry, rot, laf, sf, x, y].every(Number.isFinite)) break;
      const nx = rel ? cx + x : x;
      const ny = rel ? cy + y : y;
      includeArcBbox(cx, cy, rx, ry, rot, laf, sf, nx, ny, record);
      cx = nx;
      cy = ny;
      prevCmd = 'A';
    } else {
      break;
    }
  }
  return Number.isFinite(minX) ? { minX, minY, maxX, maxY } : null;
}

function getGeomValue(attrs, inlineDecls, name, ref) {
  const fromStyle = inlineDecls.get(name)?.value;
  if (fromStyle !== undefined) return parseLength(fromStyle, ref);
  return parseLength(attrs[name], ref);
}

function elementBbox(tag, attrs, inlineDecls, vbW, vbH) {
  switch (tag) {
    case 'rect': {
      const x = getGeomValue(attrs, inlineDecls, 'x', vbW);
      const y = getGeomValue(attrs, inlineDecls, 'y', vbH);
      const w = Math.abs(getGeomValue(attrs, inlineDecls, 'width', vbW));
      const h = Math.abs(getGeomValue(attrs, inlineDecls, 'height', vbH));
      return { minX: x, minY: y, maxX: x + w, maxY: y + h };
    }
    case 'circle': {
      const cx = getGeomValue(attrs, inlineDecls, 'cx', vbW);
      const cy = getGeomValue(attrs, inlineDecls, 'cy', vbH);
      const r = Math.abs(getGeomValue(attrs, inlineDecls, 'r', Math.min(vbW, vbH)));
      return { minX: cx - r, minY: cy - r, maxX: cx + r, maxY: cy + r };
    }
    case 'ellipse': {
      const cx = getGeomValue(attrs, inlineDecls, 'cx', vbW);
      const cy = getGeomValue(attrs, inlineDecls, 'cy', vbH);
      const rx = Math.abs(getGeomValue(attrs, inlineDecls, 'rx', vbW));
      const ry = Math.abs(getGeomValue(attrs, inlineDecls, 'ry', vbH));
      return { minX: cx - rx, minY: cy - ry, maxX: cx + rx, maxY: cy + ry };
    }
    case 'polygon':
    case 'polyline':
      return pointsBbox(attrs.points);
    case 'path':
      return pathBbox(attrs.d);
    default:
      return null;
  }
}

function resolveProp(propName, node, inlineDecls, cssRules, inherited) {
  const inline = inlineDecls.get(propName);
  if (inline?.important) return inline.value;
  let cssImportant = null;
  let cssNormal = null;
  for (const rule of cssRules) {
    const d = rule.decls.get(propName);
    if (!d) continue;
    if (!matchesSelector(rule.selector, node)) continue;
    if (d.important) cssImportant = d.value;
    else cssNormal = d.value;
  }
  if (cssImportant !== null) return cssImportant;
  if (inline !== undefined) return inline.value;
  if (cssNormal !== null) return cssNormal;
  const attrVal = node.attrs[propName];
  if (attrVal !== undefined && String(attrVal).trim() !== '') return String(attrVal).trim();
  return inherited;
}

function markCoverageGrid(grid, gridSize, bbox, vbMinX, vbMinY, vbW, vbH) {
  const x0 = Math.max(0, Math.min(gridSize, Math.floor(((bbox.minX - vbMinX) / vbW) * gridSize)));
  const x1 = Math.max(0, Math.min(gridSize, Math.ceil(((bbox.maxX - vbMinX) / vbW) * gridSize)));
  const y0 = Math.max(0, Math.min(gridSize, Math.floor(((bbox.minY - vbMinY) / vbH) * gridSize)));
  const y1 = Math.max(0, Math.min(gridSize, Math.ceil(((bbox.maxY - vbMinY) / vbH) * gridSize)));
  for (let y = y0; y < y1; y += 1) {
    for (let x = x0; x < x1; x += 1) {
      grid[y * gridSize + x] = 1;
    }
  }
}

function checkDarkSvgNoNavySlab(rel, text, errors) {
  const nameLooksDark = DARK_SVG_NAME_RE.test(rel);
  const parseErrors = [];
  const styleChunks = [];
  let styleDepth = 0;
  let rootNode = null;
  const stack = [];
  const byId = new Map();

  const parser = sax.parser(true, { lowercase: false });
  parser.onerror = (err) => {
    parseErrors.push(err.message.split('\n')[0]);
    parser.resume();
  };
  parser.ontext = (chunk) => {
    if (styleDepth > 0) styleChunks.push(chunk);
  };
  parser.oncdata = (chunk) => {
    if (styleDepth > 0) styleChunks.push(chunk);
  };
  parser.onopentag = (rawNode) => {
    const attrs = {};
    for (const [k, v] of Object.entries(rawNode.attributes || {})) {
      attrs[k] = String(v);
    }
    const tag = stripNs(rawNode.name).toLowerCase();
    const node = { tag, attrs, children: [] };
    if (tag === 'style') styleDepth += 1;
    if (stack.length === 0) rootNode = node;
    else stack[stack.length - 1].children.push(node);
    if (attrs.id) byId.set(String(attrs.id).trim(), node);
    stack.push(node);
  };
  parser.onclosetag = (rawName) => {
    if (stripNs(rawName).toLowerCase() === 'style' && styleDepth > 0) styleDepth -= 1;
    stack.pop();
  };
  parser.write(text).close();

  const rootTheme = String(rootNode?.attrs['data-theme'] || '').toLowerCase();
  if (!nameLooksDark && rootTheme !== 'dark') return;
  if (parseErrors.length > 0) {
    errors.push(`Caliber v2.0 dark-slab check failed to parse XML in ${rel}: ${parseErrors[0]}`);
    return;
  }
  if (!rootNode || rootNode.tag !== 'svg') return;

  let vbMinX = 0;
  let vbMinY = 0;
  let vbW = 0;
  let vbH = 0;
  const vb = String(rootNode.attrs.viewBox || '').trim().split(/[\s,]+/).filter(Boolean).map(Number);
  if (vb.length === 4 && vb[2] > 0 && vb[3] > 0) {
    [vbMinX, vbMinY, vbW, vbH] = vb;
  } else {
    const rw = String(rootNode.attrs.width || '').trim();
    const rh = String(rootNode.attrs.height || '').trim();
    if (rw.endsWith('%') || rh.endsWith('%')) return;
    vbW = parseLength(rw, 0);
    vbH = parseLength(rh, 0);
  }
  if (vbW <= 0 || vbH <= 0) return;

  const cssRules = parseCssRules(styleChunks.join('\n'));
  const vars = new Map();
  for (const rule of cssRules) {
    if (rule.selector === ':root' || rule.selector === 'svg' || rule.selector === '*') {
      for (const [k, v] of rule.decls.entries()) {
        if (k.startsWith('--')) vars.set(k, v.value);
      }
    }
  }
  for (const [k, v] of parseStyleDeclarations(rootNode.attrs.style || '').entries()) {
    if (k.startsWith('--')) vars.set(k, v.value);
  }

  const gradients = new Map();
  for (const [id, gNode] of byId.entries()) {
    if (gNode.tag !== 'lineargradient' && gNode.tag !== 'radialgradient') continue;
    const hasNavyStop = gNode.children.some((c) => {
      if (c.tag !== 'stop') return false;
      const stopDecls = parseStyleDeclarations(c.attrs.style || '');
      const stopColor = resolveProp('stop-color', c, stopDecls, cssRules, null);
      return isDeepNavyColor(stopColor, vars, null, gradients);
    });
    if (hasNavyStop) gradients.set(id, true);
  }

  const rootDecls = parseStyleDeclarations(rootNode.attrs.style || '');
  const rootBg =
    resolveProp('background-color', rootNode, rootDecls, cssRules, null) ??
    resolveProp('background', rootNode, rootDecls, cssRules, null);
  if (rootBg && rootBg.split(/\s+/).some((tok) => isDeepNavyColor(tok, vars, null, gradients))) {
    errors.push(`Caliber v2.0 dark-slab violation: #00335C root <svg> background in dark SVG ${rel} (use #0F172A Stealth Obsidian)`);
    return;
  }

  const GRID = 20;
  const grid = new Uint8Array(GRID * GRID);
  const vbArea = vbW * vbH;
  const visit = (node, parentMat, parentFill, parentColor, useStack) => {
    if (NON_RENDERED_SVG_CONTAINERS.has(node.tag) && useStack.length === 0) return;
    if (node.tag === 'clippath' || node.tag === 'mask' || node.tag === 'pattern' || node.tag === 'title' || node.tag === 'desc') return;
    const inlineDecls = parseStyleDeclarations(node.attrs.style || '');
    const styleTransform = resolveProp('transform', node, inlineDecls, cssRules, '');
    const attrTransform = node.attrs.transform || '';
    const mat = mulAffine(parentMat, mulAffine(parseAffineTransform(attrTransform), parseAffineTransform(styleTransform)));
    const localColor = resolveProp('color', node, inlineDecls, cssRules, parentColor);
    const localFill = resolveProp('fill', node, inlineDecls, cssRules, parentFill);

    if (node.tag === 'use') {
      const href = String(node.attrs.href || node.attrs['xlink:href'] || '').trim();
      if (href.startsWith('#')) {
        const refId = href.slice(1);
        if (!useStack.includes(refId) && useStack.length < 8 && byId.has(refId)) {
          const tx = getGeomValue(node.attrs, inlineDecls, 'x', vbW);
          const ty = getGeomValue(node.attrs, inlineDecls, 'y', vbH);
          const useMat = tx || ty ? mulAffine(mat, [1, 0, 0, 1, tx, ty]) : mat;
          const target = byId.get(refId);
          visit(target, useMat, localFill, localColor, [...useStack, refId]);
        }
      }
      return;
    }

    if (['rect', 'polygon', 'polyline', 'path', 'circle', 'ellipse'].includes(node.tag)) {
      if (isDeepNavyColor(localFill, vars, localColor, gradients)) {
        const rawBbox = elementBbox(node.tag, node.attrs, inlineDecls, vbW, vbH);
        if (rawBbox) {
          const bbox = transformBbox(rawBbox, mat);
          const cw = Math.max(0, Math.min(vbMinX + vbW, bbox.maxX) - Math.max(vbMinX, bbox.minX));
          const ch = Math.max(0, Math.min(vbMinY + vbH, bbox.maxY) - Math.max(vbMinY, bbox.minY));
          const areaRatio = (cw * ch) / vbArea;
          if (areaRatio >= 0.45) {
            errors.push(
              `Caliber v2.0 dark-slab violation: #00335C <${node.tag}> covers ${(areaRatio * 100).toFixed(1)}% of dark SVG ${rel} (use #0F172A Stealth Obsidian)`,
            );
            return;
          }
          markCoverageGrid(grid, GRID, bbox, vbMinX, vbMinY, vbW, vbH);
        }
      }
    }

    for (const child of node.children) {
      visit(child, mat, localFill, localColor, useStack);
    }
  };

  visit(rootNode, [1, 0, 0, 1, 0, 0], null, null, []);
  if (!errors.some((e) => e.includes(`dark-slab violation`) && e.includes(rel))) {
    let covered = 0;
    for (let k = 0; k < grid.length; k += 1) covered += grid[k];
    const ratio = covered / grid.length;
    if (ratio >= 0.45) {
      errors.push(
        `Caliber v2.0 dark-slab violation: #00335C fills cover ${(ratio * 100).toFixed(1)}% of dark SVG ${rel} (use #0F172A Stealth Obsidian)`,
      );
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
          checkDarkSvgNoNavySlab(normRel, text, errors);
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
