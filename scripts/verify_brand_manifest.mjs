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
  'omg',
];
const CALIBER_DUO_LOCKUPS = Object.freeze({
  automatest: { label: 'Automatest', product: 'automatest' },
  shaft: { label: 'SHAFT Engine', product: 'shaft' },
  'chaos-engine': { label: 'Chaos Engine', product: 'chaos' },
  'chaos-terminal': { label: 'Chaos Terminal', product: 'chaos' },
  'chaos-control': { label: 'Chaos Control', product: 'chaos' },
  'chaos-cut': { label: 'Chaos Cut', product: 'chaos' },
  'chaos-hub': { label: 'Chaos Hub', product: 'chaos' },
  omg: { label: 'One More Game', product: 'omg' },
});
const WOFF2_SIG = Buffer.from('wOF2', 'ascii');
const SAFE_BASENAME_RE = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
const CANONICAL_CALIBER_WOFF2 = Object.freeze([
  'CaliberDisplay-Bold.woff2',
  'CaliberDisplay-SemiBold.woff2',
  'CaliberText-Medium.woff2',
  'CaliberText-Regular.woff2',
]);
const CANONICAL_CALIBER_TTF = Object.freeze([
  'CaliberDisplay-Bold.ttf',
  'CaliberDisplay-SemiBold.ttf',
  'CaliberText-Medium.ttf',
  'CaliberText-Regular.ttf',
]);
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
export const CALIBER_BANNED_HEX_LIST = Object.freeze([
  '#06080D', '#10141C', '#161C28', '#F2F7FF', '#FF3B4D', '#2F7DFF', '#61D4FF',
  '#1B5FD6', '#0A6FBF', '#0060A8', '#006EC0', '#0162AB', '#00E5FF', '#474747',
  '#484848', '#083344', '#06B6D4', '#0B1220', '#07111F', '#102A31', '#00263F',
  '#AF0505', '#FFB547', '#FFC46B', '#7FD8C4', '#4CC2FF', '#8CC8FF', '#7CC4FA',
  '#F5FDFF', '#DFF5F4', '#0EA5E9', '#14B8A6', '#E11D48',
]);
export const CALIBER_BANNED_HEX_SOURCE = `#(?:${CALIBER_BANNED_HEX_LIST.map((h) => h.slice(1)).join('|')})(?:[0-9a-f]{2})?(?![0-9a-f])`;
const CALIBER_BANNED_RGB_RE = new RegExp(
  `rgba?\\(\\s*(?:${CALIBER_BANNED_HEX_LIST.map((h) => {
    const r = parseInt(h.slice(1, 3), 16);
    const g = parseInt(h.slice(3, 5), 16);
    const b = parseInt(h.slice(5, 7), 16);
    return `${r}(?:\\s*,\\s*|\\s+)${g}(?:\\s*,\\s*|\\s+)${b}`;
  }).join('|')})(?=\\s*[,/)])`,
  'gi',
);
const CALIBER_BANNED_HEX_RE = new RegExp(CALIBER_BANNED_HEX_SOURCE, 'gi');
export const CALIBER_RETIRED_RE = new RegExp(
  `${CALIBER_BANNED_HEX_SOURCE}|quantum-mandate|quantum\\s+mandate|shaft-monochrome`,
  'i',
);
const SVG_ENTITY_DECODE_RE = /&#x([0-9a-f]+);?|&#([0-9]+);?|&(quot|apos|colon|tab|newline|sol);/gi;
const SVG_NAMED_ENTITIES = {
  quot: '"',
  apos: "'",
  colon: ':',
  tab: ' ',
  newline: ' ',
  sol: '/',
};
function decodeSvgEntities(text) {
  return String(text || '').replace(SVG_ENTITY_DECODE_RE, (_, hex, dec, named) => {
    if (named) return SVG_NAMED_ENTITIES[named.toLowerCase()] || '';
    const code = parseInt(hex || dec, hex ? 16 : 10);
    return Number.isFinite(code) && code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff)
      ? String.fromCodePoint(code)
      : '';
  });
}

function normalizeSvgForSafety(text) {
  return stripCssComments(decodeSvgEntities(text)).replace(/[\x00-\x20]+/g, ' ');
}
const SVG_DANGEROUS_CONSTRUCT_SOURCE =
  '<(?:[a-z_][a-z0-9_.-]*:)?(?:script|foreignObject|iframe|embed|object)\\b' +
  '|[\\s"\'/]on[a-z]+\\s*=' +
  '|j\\s*a\\s*v\\s*a\\s*s\\s*c\\s*r\\s*i\\s*p\\s*t\\s*:' +
  '|&#(?:x0*(?:6a|4a)|0*(?:106|74));' +
  '|data\\s*:\\s*(?:text\\/html|image\\/svg\\+xml|application\\/xhtml\\+xml)';
export const SVG_UNSAFE_RE = new RegExp(
  `${SVG_DANGEROUS_CONSTRUCT_SOURCE}` +
  '|https?:\\/\\/(?!www\\.w3\\.org\\/(?:2000\\/svg|1999\\/xlink)(?:["\'\\s>]|\\/(?=>)|$))' +
  '|(?<![a-z0-9_-])(?:href|xlink:href|src)\\s*=\\s*["\']?\\s*\\/\\/' +
  '|(?<![a-z0-9_-])url\\(\\s*["\']?\\s*\\/\\/',
  'i',
);
const DARK_SVG_NAME_RE = /(?:^|[-_/])(?:dark|DARK)(?:[-_.]|$)|[a-z0-9]Dark(?:[-_.]|$|(?=[A-Z]))|(?:^|[-_/])darkMode(?:[-_.]|$)/;
const NAVY_RGB = [0, 51, 92];
const NON_RENDERED_SVG_CONTAINERS = new Set(['defs', 'clippath', 'mask', 'pattern', 'symbol', 'title', 'desc', 'lineargradient', 'radialgradient']);
const DISTINCT_SOCIAL_PAIRS = [
  ['chaos-og-1200x630.png', 'chaosterminal-og-1200x630.png'],
  ['portal-og-1200x630.png', 'entity-og-1200x630.png'],
  ['shaft-og-1200x630.png', 'entity-og-1200x630.png'],
];
const MAX_SVG_VISITS = 20000;
const PATH_NUM_RE = /[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/y;

function splitBalancedTopLevel(text, delimiterChar) {
  const parts = [];
  let start = 0;
  let parenDepth = 0;
  let bracketDepth = 0;
  let quote = '';
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quote) {
      if (ch === '\\') i += 1;
      else if (ch === quote) quote = '';
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '(') parenDepth += 1;
    else if (ch === ')' && parenDepth > 0) parenDepth -= 1;
    else if (ch === '[') bracketDepth += 1;
    else if (ch === ']' && bracketDepth > 0) bracketDepth -= 1;
    else if (parenDepth === 0 && bracketDepth === 0) {
      const isMatch = delimiterChar === 'ws' ? /\s/.test(ch) : ch === delimiterChar;
      if (isMatch) {
        const piece = text.slice(start, i).trim();
        if (piece) parts.push(piece);
        start = i + 1;
      }
    }
  }
  const tail = text.slice(start).trim();
  if (tail) parts.push(tail);
  return parts;
}

function parseVarCall(text) {
  if (!/^var\s*\(/i.test(text) || !text.endsWith(')')) return null;
  const open = text.indexOf('(');
  const inner = text.slice(open + 1, -1);
  const parts = splitBalancedTopLevel(inner, ',');
  if (parts.length === 0 || !/^--[A-Za-z0-9_-]+$/.test(parts[0])) return null;
  return { name: parts[0], fallback: parts.slice(1).join(', ').trim() };
}

function stripNs(name) {
  const s = String(name || '');
  const idx = s.indexOf(':');
  return idx === -1 ? s : s.slice(idx + 1);
}

export function decodeCssEscapes(text) {
  return String(text || '').replace(
    /\\(?:\r\n|[\n\r\f]|([0-9a-fA-F]{1,6})(?:\r\n|[ \t\n\r\f])?|([^\n\r\f])|$)/g,
    (match, hex, ch) => {
      if (hex) {
        const code = parseInt(hex, 16);
        return Number.isFinite(code) && code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff)
          ? String.fromCodePoint(code)
          : '\uFFFD';
      }
      if (ch !== undefined) return ch;
      return match === '\\' ? '\uFFFD' : '';
    },
  );
}

function stripCssComments(text, { preserveStrings = false } = {}) {
  const s = String(text || '');
  let out = '';
  let i = 0;
  let quote = null;
  let inUnquotedUrl = false;
  while (i < s.length) {
    const ch = s[i];
    if (preserveStrings) {
      if (quote) {
        if (ch === '\n' || ch === '\r' || ch === '\f') {
          quote = null;
          out += ch;
          i += 1;
          continue;
        }
        out += ch;
        if (ch === '\\' && i + 1 < s.length) {
          if (s[i + 1] === '\r' && s[i + 2] === '\n') {
            out += '\r\n';
            i += 3;
          } else {
            out += s[i + 1];
            i += 2;
          }
          continue;
        }
        if (ch === quote) {
          quote = null;
        }
        i += 1;
        continue;
      }
      if (ch === '"' || ch === "'") {
        quote = ch;
        out += ch;
        i += 1;
        continue;
      }
    }
    if (ch === '/' && s[i + 1] === '*') {
      const end = s.indexOf('*/', i + 2);
      if (preserveStrings && inUnquotedUrl) {
        if (end === -1) {
          out += s.slice(i);
          break;
        }
        out += s.slice(i, end + 2);
        i = end + 2;
        continue;
      }
      if (end === -1) {
        out += ' ';
        break;
      }
      out += ' ';
      i = end + 2;
      continue;
    }
    if (preserveStrings) {
      if (ch === '(' && /(?:^|[^a-zA-Z0-9_-])url$/i.test(out)) {
        let j = i + 1;
        while (j < s.length && (s[j] === ' ' || s[j] === '\t' || s[j] === '\n' || s[j] === '\r' || s[j] === '\f')) {
          j += 1;
        }
        inUnquotedUrl = s[j] !== '"' && s[j] !== "'";
      } else if (ch === ')' && inUnquotedUrl) {
        inUnquotedUrl = false;
      }
    }
    out += ch;
    i += 1;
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

function isDeepNavyColor(value, vars = new Map(), currentColor = null, paintServers = new Map()) {
  if (!value) return false;
  let v = stripCssComments(value).trim().replace(/\s*!\s*important\s*$/i, '');
  if (!v || /^(?:none|transparent|inherit|unset|initial)$/i.test(v)) return false;
  const seenVars = new Set();
  for (let depth = 0; depth < 8; depth += 1) {
    const parsedVar = parseVarCall(v);
    if (!parsedVar) break;
    if (seenVars.has(parsedVar.name)) return false;
    seenVars.add(parsedVar.name);
    v = (vars.has(parsedVar.name) ? vars.get(parsedVar.name) : parsedVar.fallback).trim();
    if (!v) return false;
  }
  if (/^currentcolor$/i.test(v)) {
    return currentColor ? isDeepNavyColor(currentColor, vars, null, paintServers) : false;
  }
  const urlPrefixMatch = v.match(/^url\(\s*['"]?#([^'"\s)]+)['"]?\s*\)(.*)$/i);
  if (urlPrefixMatch) {
    if (paintServers.get(urlPrefixMatch[1]) === true) return true;
    const fallback = urlPrefixMatch[2].trim();
    return fallback ? isDeepNavyColor(fallback, vars, currentColor, paintServers) : false;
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
    const important = /\s*!\s*important\s*$/i.test(val);
    val = val.replace(/\s*!\s*important\s*$/i, '').trim();
    if (!val) continue;
    const prev = decls.get(propKey);
    if (!prev || important || !prev.important) {
      decls.set(propKey, { value: val, important });
    }
  }
  return decls;
}

function selectorSpecificity(selector) {
  let ids = 0;
  let classes = 0;
  let tags = 0;
  for (const part of splitCompoundChain(selector)) {
    const s = part.seg;
    const withoutNot = s.replace(/:not\(([^)]*)\)/gi, (_, inner) => {
      const sp = selectorSpecificity(inner);
      ids += sp[0];
      classes += sp[1];
      tags += sp[2];
      return '';
    });
    const noPseudo = withoutNot.replace(/:{1,2}[A-Za-z0-9_-]+(?:\([^)]*\))?/g, '');
    const noAttrs = noPseudo.replace(/\[[^\]]*\]/g, () => {
      classes += 1;
      return '';
    });
    for (const _ of noAttrs.matchAll(/#[A-Za-z0-9_-]+/g)) ids += 1;
    for (const _ of noAttrs.matchAll(/\.[A-Za-z0-9_-]+/g)) classes += 1;
    const tm = noAttrs.match(/^([A-Za-z][A-Za-z0-9_:-]*)/);
    if (tm && tm[1] !== '*') tags += 1;
  }
  return [ids, classes, tags];
}

function compareSpecificity(a, b) {
  return a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
}

function parseCssRules(cssText, out = []) {
  const cleaned = stripCssComments(cssText);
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
    if (!selectorText) continue;
    if (selectorText.startsWith('@')) {
      if (/^@(?:media|supports|layer)\b/i.test(selectorText)) {
        parseCssRules(body, out);
      }
      continue;
    }
    const decls = parseStyleDeclarations(body);
    if (decls.size === 0) continue;
    for (const rawSel of splitBalancedTopLevel(selectorText, ',')) {
      const sel = rawSel.trim();
      if (sel) out.push({ selector: sel, decls, specificity: selectorSpecificity(sel), order: out.length });
    }
  }
  return out;
}

function splitCompoundChain(selector) {
  const out = [];
  let i = 0;
  let pendingComb = '';
  let cur = '';
  let parenDepth = 0;
  let bracketDepth = 0;
  let quote = '';
  const flush = () => {
    const seg = cur.trim();
    if (seg) out.push({ comb: pendingComb, seg });
    cur = '';
  };
  while (i < selector.length) {
    const ch = selector[i];
    if (quote) {
      cur += ch;
      if (ch === '\\' && i + 1 < selector.length) cur += selector[++i];
      else if (ch === quote) quote = '';
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      cur += ch;
    } else if (ch === '(') {
      parenDepth += 1;
      cur += ch;
    } else if (ch === ')' && parenDepth > 0) {
      parenDepth -= 1;
      cur += ch;
    } else if (ch === '[') {
      bracketDepth += 1;
      cur += ch;
    } else if (ch === ']' && bracketDepth > 0) {
      bracketDepth -= 1;
      cur += ch;
    } else if (parenDepth === 0 && bracketDepth === 0 && (ch === '>' || ch === '+' || ch === '~')) {
      flush();
      pendingComb = ch;
    } else if (parenDepth === 0 && bracketDepth === 0 && /\s/.test(ch)) {
      if (cur.trim()) {
        flush();
        pendingComb = ' ';
      }
    } else {
      cur += ch;
    }
    i += 1;
  }
  flush();
  return out;
}

function matchesSimpleSelector(rawSimple, node) {
  let rest = rawSimple.trim();
  if (!rest || rest === '*') return true;
  const notExprs = [];
  rest = rest.replace(/:not\(([^)]*)\)/gi, (_, inner) => {
    notExprs.push(inner.trim());
    return '';
  });
  for (const neg of notExprs) {
    if (splitBalancedTopLevel(neg, ',').some((sub) => matchesSimpleSelector(sub, node))) return false;
  }
  rest = rest.replace(/:root\b/gi, () => (node.tag === 'svg' ? '' : '.__never__'));
  rest = rest.replace(/:{1,2}[A-Za-z0-9_-]+(?:\([^)]*\))?/g, '').trim();
  if (!rest || rest === '*') return true;
  for (const am of rest.matchAll(/\[\s*([A-Za-z0-9_:-]+)(?:\s*=\s*['"]?([^'"\]]*)['"]?)?\s*\]/g)) {
    const attrName = am[1];
    const expected = am[2];
    const hasAttr = Object.hasOwn(node.attrs, attrName) || Object.hasOwn(node.attrs, stripNs(attrName));
    if (!hasAttr) return false;
    const actual = Object.hasOwn(node.attrs, attrName) ? node.attrs[attrName] : node.attrs[stripNs(attrName)];
    if (expected !== undefined && String(actual) !== expected) return false;
  }
  rest = rest.replace(/\[[^\]]*\]/g, '');
  const idMatch = rest.match(/#([A-Za-z0-9_-]+)/);
  if (idMatch && String(node.attrs.id || '').trim() !== idMatch[1]) return false;
  const clsList = new Set(String(node.attrs.class || '').trim().split(/\s+/).filter(Boolean));
  for (const cm of rest.matchAll(/\.([A-Za-z0-9_-]+)/g)) {
    if (!clsList.has(cm[1])) return false;
  }
  const tagMatch = rest.match(/^([A-Za-z][A-Za-z0-9_:-]*)/);
  if (tagMatch && stripNs(tagMatch[1]).toLowerCase() !== node.tag) return false;
  return true;
}

function matchesChain(chain, idx, node, ancestors, prevSiblings) {
  if (!matchesSimpleSelector(chain[idx].seg, node)) return false;
  if (idx === 0) return true;
  const comb = chain[idx].comb;
  if (comb === '>') {
    if (ancestors.length === 0) return false;
    const parent = ancestors[ancestors.length - 1];
    return matchesChain(chain, idx - 1, parent.node, ancestors.slice(0, -1), parent.prevSiblings);
  }
  if (comb === '+') {
    if (prevSiblings.length === 0) return false;
    return matchesChain(chain, idx - 1, prevSiblings[prevSiblings.length - 1], ancestors, prevSiblings.slice(0, -1));
  }
  if (comb === '~') {
    for (let s = prevSiblings.length - 1; s >= 0; s -= 1) {
      if (matchesChain(chain, idx - 1, prevSiblings[s], ancestors, prevSiblings.slice(0, s))) return true;
    }
    return false;
  }
  for (let a = ancestors.length - 1; a >= 0; a -= 1) {
    const anc = ancestors[a];
    if (matchesChain(chain, idx - 1, anc.node, ancestors.slice(0, a), anc.prevSiblings)) return true;
  }
  return false;
}

function matchesSelector(selector, node, ancestors = [], prevSiblings = []) {
  const chain = splitCompoundChain(selector);
  if (chain.length === 0) return false;
  return matchesChain(chain, chain.length - 1, node, ancestors, prevSiblings);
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

function parseAngleDeg(raw) {
  const m = String(raw || '').trim().match(/^([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)\s*(deg|rad|grad|turn)?$/i);
  if (!m) return NaN;
  const n = Number(m[1]);
  const unit = (m[2] || 'deg').toLowerCase();
  if (unit === 'rad') return (n * 180) / Math.PI;
  if (unit === 'grad') return n * 0.9;
  if (unit === 'turn') return n * 360;
  return n;
}

function parseAffineTransform(transform) {
  let mat = [1, 0, 0, 1, 0, 0];
  if (!transform) return mat;
  for (const m of String(transform).matchAll(/(translateX|translateY|translate|scaleX|scaleY|scale|rotate|skewX|skewY|matrix)\s*\(([^)]*)\)/gi)) {
    const fn = m[1].toLowerCase();
    const parts = m[2].trim().split(/[\s,]+/).filter(Boolean);
    if (parts.length === 0) continue;
    let next = null;
    if (fn === 'translate') {
      const tx = parseLength(parts[0], 0);
      const ty = parts.length >= 2 ? parseLength(parts[1], 0) : 0;
      next = [1, 0, 0, 1, tx, ty];
    } else if (fn === 'translatex') {
      next = [1, 0, 0, 1, parseLength(parts[0], 0), 0];
    } else if (fn === 'translatey') {
      next = [1, 0, 0, 1, 0, parseLength(parts[0], 0)];
    } else if (fn === 'scale') {
      const sx = Number(parts[0]);
      const sy = parts.length >= 2 ? Number(parts[1]) : sx;
      if (Number.isFinite(sx) && Number.isFinite(sy)) next = [sx, 0, 0, sy, 0, 0];
    } else if (fn === 'scalex') {
      const sx = Number(parts[0]);
      if (Number.isFinite(sx)) next = [sx, 0, 0, 1, 0, 0];
    } else if (fn === 'scaley') {
      const sy = Number(parts[0]);
      if (Number.isFinite(sy)) next = [1, 0, 0, sy, 0, 0];
    } else if (fn === 'rotate') {
      const deg = parseAngleDeg(parts[0]);
      if (Number.isFinite(deg)) {
        const rad = (deg * Math.PI) / 180;
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);
        if (parts.length >= 3) {
          const cx = parseLength(parts[1], 0);
          const cy = parseLength(parts[2], 0);
          next = mulAffine(mulAffine([1, 0, 0, 1, cx, cy], [cos, sin, -sin, cos, 0, 0]), [1, 0, 0, 1, -cx, -cy]);
        } else {
          next = [cos, sin, -sin, cos, 0, 0];
        }
      }
    } else if (fn === 'skewx') {
      const deg = parseAngleDeg(parts[0]);
      if (Number.isFinite(deg)) next = [1, 0, Math.tan((deg * Math.PI) / 180), 1, 0, 0];
    } else if (fn === 'skewy') {
      const deg = parseAngleDeg(parts[0]);
      if (Number.isFinite(deg)) next = [1, Math.tan((deg * Math.PI) / 180), 0, 1, 0, 0];
    } else if (fn === 'matrix' && parts.length >= 6) {
      const nums = parts.slice(0, 6).map(Number);
      if (nums.every(Number.isFinite)) next = nums;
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
    PATH_NUM_RE.lastIndex = i;
    const m = PATH_NUM_RE.exec(s);
    if (!m) return NaN;
    i = PATH_NUM_RE.lastIndex;
    return Number(m[0]);
  };
  let lastCcx = 0;
  let lastCcy = 0;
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
      const ax2 = rel ? cx + x2 : x2;
      const ay2 = rel ? cy + y2 : y2;
      record(rel ? cx + x1 : x1, rel ? cy + y1 : y1);
      record(ax2, ay2);
      lastCcx = ax2;
      lastCcy = ay2;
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
      const rx1 = prevCmd === 'C' || prevCmd === 'S' ? 2 * cx - lastCcx : cx;
      const ry1 = prevCmd === 'C' || prevCmd === 'S' ? 2 * cy - lastCcy : cy;
      const ax2 = rel ? cx + x2 : x2;
      const ay2 = rel ? cy + y2 : y2;
      record(rx1, ry1);
      record(ax2, ay2);
      lastCcx = ax2;
      lastCcy = ay2;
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

function resolveProp(propName, node, inlineDecls, cssRules, inherited, ancestors = [], prevSiblings = []) {
  const inline = inlineDecls.get(propName);
  let winner = null;
  if (inline?.important) {
    winner = inline.value;
  } else {
    let bestImp = null;
    let bestNorm = null;
    for (const rule of cssRules) {
      const d = rule.decls.get(propName);
      if (!d) continue;
      if (!matchesSelector(rule.selector, node, ancestors, prevSiblings)) continue;
      const cand = { value: d.value, specificity: rule.specificity, order: rule.order };
      if (d.important) {
        if (!bestImp || compareSpecificity(cand.specificity, bestImp.specificity) > 0 || (compareSpecificity(cand.specificity, bestImp.specificity) === 0 && cand.order >= bestImp.order)) {
          bestImp = cand;
        }
      } else if (!bestNorm || compareSpecificity(cand.specificity, bestNorm.specificity) > 0 || (compareSpecificity(cand.specificity, bestNorm.specificity) === 0 && cand.order >= bestNorm.order)) {
        bestNorm = cand;
      }
    }
    if (bestImp) winner = bestImp.value;
    else if (inline !== undefined) winner = inline.value;
    else if (bestNorm) winner = bestNorm.value;
    else {
      const attrVal = node.attrs[propName];
      if (attrVal !== undefined && String(attrVal).trim() !== '') winner = String(attrVal).trim();
      else return inherited;
    }
  }
  if (/^(?:inherit|unset)$/i.test(winner)) return inherited;
  return winner;
}

function getGeomValue(node, inlineDecls, cssRules, name, ref, ancestors, prevSiblings) {
  const raw = resolveProp(name, node, inlineDecls, cssRules, undefined, ancestors, prevSiblings);
  return parseLength(raw, ref);
}

function elementBbox(node, inlineDecls, cssRules, vbW, vbH, ancestors, prevSiblings) {
  switch (node.tag) {
    case 'rect': {
      const x = getGeomValue(node, inlineDecls, cssRules, 'x', vbW, ancestors, prevSiblings);
      const y = getGeomValue(node, inlineDecls, cssRules, 'y', vbH, ancestors, prevSiblings);
      const w = Math.abs(getGeomValue(node, inlineDecls, cssRules, 'width', vbW, ancestors, prevSiblings));
      const h = Math.abs(getGeomValue(node, inlineDecls, cssRules, 'height', vbH, ancestors, prevSiblings));
      return { minX: x, minY: y, maxX: x + w, maxY: y + h };
    }
    case 'circle': {
      const cx = getGeomValue(node, inlineDecls, cssRules, 'cx', vbW, ancestors, prevSiblings);
      const cy = getGeomValue(node, inlineDecls, cssRules, 'cy', vbH, ancestors, prevSiblings);
      const r = Math.abs(getGeomValue(node, inlineDecls, cssRules, 'r', Math.hypot(vbW, vbH) / Math.SQRT2, ancestors, prevSiblings));
      return { minX: cx - r, minY: cy - r, maxX: cx + r, maxY: cy + r };
    }
    case 'ellipse': {
      const cx = getGeomValue(node, inlineDecls, cssRules, 'cx', vbW, ancestors, prevSiblings);
      const cy = getGeomValue(node, inlineDecls, cssRules, 'cy', vbH, ancestors, prevSiblings);
      const rx = Math.abs(getGeomValue(node, inlineDecls, cssRules, 'rx', vbW, ancestors, prevSiblings));
      const ry = Math.abs(getGeomValue(node, inlineDecls, cssRules, 'ry', vbH, ancestors, prevSiblings));
      return { minX: cx - rx, minY: cy - ry, maxX: cx + rx, maxY: cy + ry };
    }
    case 'polygon':
    case 'polyline':
      return pointsBbox(node.attrs.points);
    case 'path': {
      const cssD = resolveProp('d', node, inlineDecls, cssRules, null, ancestors, prevSiblings);
      const pathMatch = cssD && String(cssD).match(/^path\(\s*['"]([^'"]*)['"]\s*\)$/i);
      return pathBbox(pathMatch ? pathMatch[1] : node.attrs.d);
    }
    default:
      return null;
  }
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
    if (attrs.id) {
      const id = String(attrs.id).trim();
      if (id && !byId.has(id)) byId.set(id, node);
    }
    stack.push(node);
  };
  parser.onclosetag = (rawName) => {
    if (stripNs(rawName).toLowerCase() === 'style' && styleDepth > 0) styleDepth -= 1;
    stack.pop();
  };
  parser.write(text).close();

  const rootTheme = String(rootNode?.attrs['data-theme'] || '').trim().toLowerCase();
  if (!nameLooksDark && rootTheme !== 'dark') return false;
  if (parseErrors.length > 0) {
    errors.push(`Caliber v2.0 dark-slab check failed to parse XML in ${rel}: ${parseErrors[0]}`);
    return true;
  }
  if (!rootNode || rootNode.tag !== 'svg') return true;

  let vbMinX = 0;
  let vbMinY = 0;
  let vbW = 0;
  let vbH = 0;
  const vb = String(rootNode.attrs.viewBox || '').trim().split(/[\s,]+/).filter(Boolean).map(Number);
  if (vb.length === 4 && vb.every(Number.isFinite) && vb[2] > 0 && vb[3] > 0) {
    [vbMinX, vbMinY, vbW, vbH] = vb;
  } else {
    const rw = String(rootNode.attrs.width || '').trim();
    const rh = String(rootNode.attrs.height || '').trim();
    if (rw.endsWith('%') || rh.endsWith('%')) {
      vbW = 100;
      vbH = 100;
      const hasAbsShapes = rootNode.children.some((c) => {
        if (!['rect', 'circle', 'ellipse', 'polygon', 'path'].includes(c.tag)) return false;
        const w = String(c.attrs.width || '');
        const h = String(c.attrs.height || '');
        return w.endsWith('%') || h.endsWith('%');
      });
      if (!hasAbsShapes) return true;
    } else {
      vbW = parseLength(rw, 0);
      vbH = parseLength(rh, 0);
    }
  }
  if (vbW <= 0 || vbH <= 0) return true;

  const cssRules = parseCssRules(styleChunks.join('\n'));
  const collectNodeVars = (node, inlineDecls, parentVars, ancestors, prevSiblings) => {
    const next = new Map(parentVars);
    const matched = cssRules
      .filter((r) => matchesSelector(r.selector, node, ancestors, prevSiblings))
      .sort((a, b) => compareSpecificity(a.specificity, b.specificity) || a.order - b.order);
    for (const rule of matched) {
      for (const [k, v] of rule.decls.entries()) {
        if (k.startsWith('--') && !v.important) next.set(k, v.value);
      }
    }
    for (const [k, v] of inlineDecls.entries()) {
      if (k.startsWith('--') && !v.important) next.set(k, v.value);
    }
    for (const rule of matched) {
      for (const [k, v] of rule.decls.entries()) {
        if (k.startsWith('--') && v.important) next.set(k, v.value);
      }
    }
    for (const [k, v] of inlineDecls.entries()) {
      if (k.startsWith('--') && v.important) next.set(k, v.value);
    }
    return next;
  };

  const rootDecls = parseStyleDeclarations(rootNode.attrs.style || '');
  const rootVars = collectNodeVars(rootNode, rootDecls, new Map(), [], []);
  const rootColor = resolveProp('color', rootNode, rootDecls, cssRules, null, [], []);

  const paintServers = new Map();
  const resolveGradientNavy = (id, seen = new Set()) => {
    if (seen.has(id) || !byId.has(id)) return false;
    if (paintServers.has(id)) return paintServers.get(id);
    seen.add(id);
    const gNode = byId.get(id);
    if (gNode.tag === 'lineargradient' || gNode.tag === 'radialgradient') {
      const ownNavy = gNode.children.some((c) => {
        if (c.tag !== 'stop') return false;
        const stopDecls = parseStyleDeclarations(c.attrs.style || '');
        const sColor = resolveProp('stop-color', c, stopDecls, cssRules, rootColor, [], []);
        return isDeepNavyColor(sColor, rootVars, rootColor, paintServers);
      });
      if (ownNavy) return true;
      const href = String(gNode.attrs.href || gNode.attrs['xlink:href'] || '').trim();
      if (href.startsWith('#')) return resolveGradientNavy(href.slice(1), seen);
      return false;
    }
    if (gNode.tag === 'pattern') {
      return gNode.children.some((c) => {
        const cDecls = parseStyleDeclarations(c.attrs.style || '');
        const cFill = resolveProp('fill', c, cDecls, cssRules, null, [], []);
        return isDeepNavyColor(cFill, rootVars, rootColor, paintServers);
      });
    }
    return false;
  };
  for (const [id, gNode] of byId.entries()) {
    if (['lineargradient', 'radialgradient', 'pattern'].includes(gNode.tag)) {
      if (resolveGradientNavy(id)) paintServers.set(id, true);
    }
  }

  const rootBg =
    resolveProp('background-color', rootNode, rootDecls, cssRules, null, [], []) ??
    resolveProp('background', rootNode, rootDecls, cssRules, null, [], []);
  const rootBgImg = resolveProp('background-image', rootNode, rootDecls, cssRules, null, [], []);
  const bgValues = [rootBg, rootBgImg].filter(Boolean);
  for (const bgVal of bgValues) {
    const tokens = splitBalancedTopLevel(bgVal, 'ws');
    const hit = tokens.some((tok) => {
      if (isDeepNavyColor(tok, rootVars, rootColor, paintServers)) return true;
      if (/^(?:linear|radial|conic)-gradient\(/i.test(tok)) {
        const inner = tok.slice(tok.indexOf('(') + 1, -1);
        return splitBalancedTopLevel(inner, ',').some((arg) =>
          splitBalancedTopLevel(arg, 'ws').some((stopTok) => isDeepNavyColor(stopTok, rootVars, rootColor, paintServers)),
        );
      }
      return false;
    });
    if (hit) {
      errors.push(`Caliber v2.0 dark-slab violation: #00335C root <svg> background in dark SVG ${rel} (use #0F172A Stealth Obsidian)`);
      return true;
    }
  }

  const GRID = 20;
  const grid = new Uint8Array(GRID * GRID);
  let visitCount = 0;
  let slabFlagged = false;
  let visitLimitHit = false;
  const visit = (node, parentMat, parentFill, parentColor, parentVars, vp, ancestors, prevSiblings, useStack) => {
    if (slabFlagged || visitLimitHit) return;
    visitCount += 1;
    if (visitCount > MAX_SVG_VISITS) {
      visitLimitHit = true;
      errors.push(`Caliber v2.0 dark-slab check exceeded ${MAX_SVG_VISITS} node visits in ${rel} (<use> expansion limit)`);
      return;
    }
    if (NON_RENDERED_SVG_CONTAINERS.has(node.tag) && useStack.length === 0) return;
    if (node.tag === 'clippath' || node.tag === 'mask' || node.tag === 'pattern' || node.tag === 'title' || node.tag === 'desc') return;
    const inlineDecls = parseStyleDeclarations(node.attrs.style || '');
    const nodeVars = collectNodeVars(node, inlineDecls, parentVars, ancestors, prevSiblings);
    const hasCssTransform = resolveProp('transform', node, inlineDecls, cssRules, null, ancestors, prevSiblings);
    const localMat =
      hasCssTransform !== null && hasCssTransform !== 'none'
        ? parseAffineTransform(hasCssTransform)
        : hasCssTransform === 'none'
          ? [1, 0, 0, 1, 0, 0]
          : parseAffineTransform(node.attrs.transform || '');
    const mat = mulAffine(parentMat, localMat);
    const localColor = resolveProp('color', node, inlineDecls, cssRules, parentColor, ancestors, prevSiblings);
    const localFill = resolveProp('fill', node, inlineDecls, cssRules, parentFill, ancestors, prevSiblings);

    let nextVp = vp;
    let nextMat = mat;
    if (node.tag === 'svg' && ancestors.length > 0) {
      const nvb = String(node.attrs.viewBox || '').trim().split(/[\s,]+/).filter(Boolean).map(Number);
      const nx = getGeomValue(node, inlineDecls, cssRules, 'x', vp.w, ancestors, prevSiblings);
      const ny = getGeomValue(node, inlineDecls, cssRules, 'y', vp.h, ancestors, prevSiblings);
      const nw = getGeomValue(node, inlineDecls, cssRules, 'width', vp.w, ancestors, prevSiblings) || vp.w;
      const nh = getGeomValue(node, inlineDecls, cssRules, 'height', vp.h, ancestors, prevSiblings) || vp.h;
      nextMat = mulAffine(nextMat, [1, 0, 0, 1, nx, ny]);
      if (nvb.length === 4 && nvb.every(Number.isFinite) && nvb[2] > 0 && nvb[3] > 0) {
        nextMat = mulAffine(nextMat, [nw / nvb[2], 0, 0, nh / nvb[3], -nvb[0] * (nw / nvb[2]), -nvb[1] * (nh / nvb[3])]);
        nextVp = { minX: nvb[0], minY: nvb[1], w: nvb[2], h: nvb[3] };
      } else {
        nextVp = { minX: 0, minY: 0, w: nw, h: nh };
      }
    }

    if (node.tag === 'use') {
      const href = String(node.attrs.href || node.attrs['xlink:href'] || '').trim();
      if (href.startsWith('#')) {
        const refId = href.slice(1);
        if (!useStack.includes(refId) && useStack.length < 8 && byId.has(refId)) {
          const tx = getGeomValue(node, inlineDecls, cssRules, 'x', vp.w, ancestors, prevSiblings);
          const ty = getGeomValue(node, inlineDecls, cssRules, 'y', vp.h, ancestors, prevSiblings);
          let useMat = tx || ty ? mulAffine(mat, [1, 0, 0, 1, tx, ty]) : mat;
          const target = byId.get(refId);
          if (target.tag === 'symbol') {
            const svb = String(target.attrs.viewBox || '').trim().split(/[\s,]+/).filter(Boolean).map(Number);
            const uw = getGeomValue(node, inlineDecls, cssRules, 'width', vp.w, ancestors, prevSiblings);
            const uh = getGeomValue(node, inlineDecls, cssRules, 'height', vp.h, ancestors, prevSiblings);
            if (svb.length === 4 && svb.every(Number.isFinite) && svb[2] > 0 && svb[3] > 0 && uw > 0 && uh > 0) {
              useMat = mulAffine(useMat, [uw / svb[2], 0, 0, uh / svb[3], -svb[0] * (uw / svb[2]), -svb[1] * (uh / svb[3])]);
            }
          }
          visit(target, useMat, localFill, localColor, nodeVars, vp, ancestors, prevSiblings, [...useStack, refId]);
        }
      }
      return;
    }

    if (['rect', 'polygon', 'polyline', 'path', 'circle', 'ellipse'].includes(node.tag)) {
      if (isDeepNavyColor(localFill, nodeVars, localColor, paintServers)) {
        const rawBbox = elementBbox(node, inlineDecls, cssRules, nextVp.w, nextVp.h, ancestors, prevSiblings);
        if (rawBbox) {
          const bbox = transformBbox(rawBbox, nextMat);
          const cw = Math.max(0, Math.min(vbMinX + vbW, bbox.maxX) - Math.max(vbMinX, bbox.minX));
          const ch = Math.max(0, Math.min(vbMinY + vbH, bbox.maxY) - Math.max(vbMinY, bbox.minY));
          const areaRatio = (cw * ch) / (vbW * vbH);
          if (areaRatio >= 0.45) {
            slabFlagged = true;
            errors.push(
              `Caliber v2.0 dark-slab violation: #00335C <${node.tag}> covers ${(areaRatio * 100).toFixed(1)}% of dark SVG ${rel} (use #0F172A Stealth Obsidian)`,
            );
            return;
          }
          markCoverageGrid(grid, GRID, bbox, vbMinX, vbMinY, vbW, vbH);
        }
      }
    }

    const nextAncestors = [...ancestors, { node, prevSiblings }];
    const childSiblings = [];
    for (const child of node.children) {
      visit(child, nextMat, localFill, localColor, nodeVars, nextVp, nextAncestors, childSiblings, useStack);
      childSiblings.push(child);
    }
  };

  visit(rootNode, [1, 0, 0, 1, 0, 0], null, null, rootVars, { minX: vbMinX, minY: vbMinY, w: vbW, h: vbH }, [], [], []);
  if (!slabFlagged && !visitLimitHit) {
    let covered = 0;
    for (let k = 0; k < grid.length; k += 1) covered += grid[k];
    const ratio = covered / grid.length;
    if (ratio >= 0.45) {
      errors.push(
        `Caliber v2.0 dark-slab violation: #00335C fills cover ${(ratio * 100).toFixed(1)}% of dark SVG ${rel} (use #0F172A Stealth Obsidian)`,
      );
    }
  }
  return true;
}
const THIRD_PARTY_IMG_DIRS = new Set(['community', 'supporters', 'mcp-clients']);
// Gitignored generated root artifacts under static/ built from docs content (see .gitignore).
const STATIC_GENERATED_ROOT_FILES = new Set([
  'autobot-index.json',
  'chaos-index.json',
  'search-index-docs-default-current.json',
  'llms.txt',
  'llms-full.txt',
  'docs_map.md',
]);
const BINARY_STATIC_EXT_RE = /\.(?:png|jpe?g|gif|webp|avif|ico|woff2?|ttf|otf|eot|mp4|webm|mov|mp3|wav|ogg|pdf|zip|tar|gz|tgz|br|wasm|bin|exe|dmg|apk|so|dylib|dll)$/i;
const SHAFT_ONLY_SVG_RE = /^static\/img\/(?:brand|animations|walkthroughs|shaft)\/shaft-.*\.svg$/i;
// psm-shaft-* is a documented cross-product ChaosEngine+SHAFT diagram (tests/wave-doc-w2-contracts.test.mjs).
// static/img/diagrams/chaos-ecosystem-* are likewise cross-product Automatest+SHAFT+Chaos diagrams and sit outside CHAOS_ONLY_SVG_RE intentionally.
const CHAOS_ONLY_SVG_RE = /^static\/img\/(?:chaos\/(?!psm-shaft-)|brand\/chaos|animations\/chaos|walkthroughs\/chaos).*\.svg$/i;
const SVG_XSS_RE = new RegExp(
  `${SVG_DANGEROUS_CONSTRUCT_SOURCE}` +
  '|(?<![a-z0-9_-])(?:href|xlink:href|src)\\s*=\\s*["\']?\\s*(?:https?:|\\/\\/)' +
  '|(?<![a-z0-9_-])url\\(\\s*["\']?\\s*(?:https?:|\\/\\/)',
  'i',
);
const SMIL_URL_ATTR_RE = /(?<![a-z0-9_-])(?:to|from|values)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi;
function hasUnsafeCssOrSmil(text) {
  for (const stmt of text.split(';')) {
    if (/@import\b/i.test(stmt) && /(?:https?:|\/\/)/i.test(stmt)) return true;
  }
  SMIL_URL_ATTR_RE.lastIndex = 0;
  let m;
  while ((m = SMIL_URL_ATTR_RE.exec(text)) !== null) {
    const val = m[1] ?? m[2] ?? m[3] ?? '';
    if (/(?:https?:|\/\/)/i.test(val)) return true;
  }
  return false;
}
export function hasUnsafeSvg(text) {
  const s = String(text || '');
  if (SVG_XSS_RE.test(s) || hasUnsafeCssOrSmil(s)) return true;
  const norm = normalizeSvgForSafety(s);
  return SVG_XSS_RE.test(norm) || hasUnsafeCssOrSmil(norm);
}
const PINNED_SOCIAL_CARDS = [
  ['static/img/shaft-social-card.png', '3be045ce4c0f99f7a867148c7c232328b87cdb04cc159782c30483c4c3b27248'],
  ['static/img/social-card.png', 'a15b84cbfa9987282da116ce02a89fa61d6e3e7da15c75df83829f96be9c58af'],
];

function readSvgText(realFile, rel, errors) {
  const raw = fs.readFileSync(realFile);
  if (raw.includes(0)) {
    if (raw.length >= 2 && raw[0] === 0xff && raw[1] === 0xfe) {
      return raw.subarray(2).toString('utf16le');
    }
    if (raw.length >= 2 && raw[0] === 0xfe && raw[1] === 0xff) {
      const body = raw.subarray(2);
      const swapped = Buffer.from(body.subarray(0, body.length - (body.length % 2)));
      swapped.swap16();
      return swapped.toString('utf16le');
    }
    errors.push(`Invalid NUL byte in SVG ${rel}`);
    return null;
  }
  return raw.toString('utf8');
}

function hasSvgTextElement(text) {
  let found = false;
  const parser = sax.parser(true, { lowercase: false });
  parser.onerror = () => {
    parser.resume();
  };
  parser.onopentag = (node) => {
    if (stripNs(node.name).toLowerCase() === 'text') found = true;
  };
  parser.write(String(text || '')).close();
  return found;
}

function extractCssUrlArgs(body) {
  const s = String(body || '');
  const urls = [];
  let i = 0;
  let quote = null;
  while (i < s.length) {
    const ch = s[i];
    if (quote) {
      if (ch === '\n' || ch === '\r' || ch === '\f') quote = null;
      else if (ch === '\\') {
        i += s[i + 1] === '\r' && s[i + 2] === '\n' ? 3 : 2;
        continue;
      } else if (ch === quote) quote = null;
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      i += 1;
      continue;
    }
    if (
      (ch === 'u' || ch === 'U')
      && s.slice(i, i + 4).toLowerCase() === 'url('
      && (i === 0 || !/[A-Za-z0-9_-]/.test(s[i - 1]))
    ) {
      let j = i + 4;
      while (j < s.length && /\s/.test(s[j])) j += 1;
      if (s[j] === '"' || s[j] === "'") {
        const uq = s[j];
        const qStart = j;
        j += 1;
        while (j < s.length) {
          const uc = s[j];
          if (uc === '\n' || uc === '\r' || uc === '\f') break;
          if (uc === '\\') {
            j += s[j + 1] === '\r' && s[j + 2] === '\n' ? 3 : 2;
            continue;
          }
          if (uc === uq) {
            j += 1;
            break;
          }
          j += 1;
        }
        while (j < s.length && s[j] !== ')') j += 1;
        urls.push(s.slice(qStart, j));
      } else {
        const uStart = i + 4;
        while (j < s.length) {
          const uc = s[j];
          if (uc === '\\' && j + 1 < s.length) {
            j += s[j + 1] === '\r' && s[j + 2] === '\n' ? 3 : 2;
            continue;
          }
          if (uc === '/' && s[j + 1] === '*') {
            const end = s.indexOf('*/', j + 2);
            if (end === -1) {
              j = s.length;
              break;
            }
            j = end + 2;
            continue;
          }
          if (uc === ')') break;
          j += 1;
        }
        urls.push(s.slice(uStart, j));
      }
      i = j + 1;
      continue;
    }
    i += 1;
  }
  return urls;
}

function scanCaliberColors(rootDir, errors, checkedDarkSvgs = new Set(), checkedSvgColors = new Set()) {
  const dirs = [
    path.join(rootDir, 'src', 'css'),
    path.join(rootDir, 'src', 'components'),
    path.join(rootDir, 'src', 'pages'),
    path.join(rootDir, 'src', 'theme'),
    path.join(rootDir, 'static', 'img'),
  ];
  const realRoot = fs.realpathSync(rootDir);
  const logicalPairs = [];
  for (const dir of dirs) walkFiles(dir, [], rootDir, errors, new Set(), logicalPairs);
  for (const { real: file, logical } of logicalPairs) {
    const logicalRel = path.relative(realRoot, logical).split(path.sep).join('/');
    const realRel = path.relative(realRoot, file).split(path.sep).join('/');
    const lParts = logicalRel.split('/');
    const rParts = realRel.split('/');
    if (
      (lParts[0] === 'static' && lParts[1] === 'img' && THIRD_PARTY_IMG_DIRS.has(lParts[2]))
      && (rParts[0] === 'static' && rParts[1] === 'img' && THIRD_PARTY_IMG_DIRS.has(rParts[2]))
    ) {
      continue;
    }
    const relExt = path.extname(logical).toLowerCase();
    const realExt = path.extname(file).toLowerCase();
    const isSymlink = logical !== file;
    if (isSymlink && relExt !== realExt && (relExt === '.svg' || realExt === '.svg')) {
      errors.push(`Extension mismatch for symlink ${logicalRel} -> ${realRel}`);
    }
    const isSvg = relExt === '.svg' || realExt === '.svg';
    if (!isSvg && !/\.(?:css|js|jsx|ts|tsx)$/i.test(file)) continue;
    if (isSvg) {
      const content = readSvgText(file, logicalRel, errors);
      if (content === null) continue;
      const isChaos = CHAOS_ONLY_SVG_RE.test(logicalRel) || CHAOS_ONLY_SVG_RE.test(realRel);
      const isShaft = SHAFT_ONLY_SVG_RE.test(logicalRel) || SHAFT_ONLY_SVG_RE.test(realRel);
      const bucketKey = isChaos ? 'c' : isShaft ? 's' : 'n';
      const colorKey = `${file}|${bucketKey}`;
      if (!checkedSvgColors.has(colorKey)) {
        const partitionRules = isChaos
          ? LOCKUP_FORBIDDEN_RGB.chaos
          : isShaft
            ? LOCKUP_FORBIDDEN_RGB.shaft
            : [];
        const bucket = isChaos ? 'Chaos* SVG' : 'SHAFT SVG';
        checkSvgCaliberColors(content, partitionRules, 'Caliber scan', logicalRel, bucket, errors);
        checkedSvgColors.add(colorKey);
      }
      if (hasUnsafeSvg(content)) {
        errors.push(`Unsafe SVG construct in ${logicalRel}`);
      }
      if (!checkedDarkSvgs.has(file) && checkDarkSvgNoNavySlab(logicalRel, content, errors)) {
        checkedDarkSvgs.add(file);
      }
    } else {
      const content = fs.readFileSync(file, 'utf8');
      const scanText = /\.css$/i.test(file)
        ? `${content}\n${stripCssComments(decodeCssEscapes(content))}`
        : content;
      const hits = [...new Set((scanText.match(CALIBER_BANNED_HEX_RE) || []).map((h) => h.toUpperCase()))];
      const rgbHits = [...new Set((scanText.match(CALIBER_BANNED_RGB_RE) || []).map((m) => `${m})`))];
      if (hits.length > 0) {
        errors.push(`Caliber v2.0 banned legacy hex(es) in ${realRel}: ${hits.join(', ')}`);
      }
      if (rgbHits.length > 0) {
        errors.push(`Caliber v2.1 banned legacy rgb() color(s) in ${realRel}: ${rgbHits.join(', ')}`);
      }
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
  const staticDir = path.join(rootDir, 'static');
  let staticStat = null;
  try {
    staticStat = fs.lstatSync(staticDir);
  } catch (err) {
    if (err?.code !== 'ENOENT') {
      errors.push(`Unresolvable directory static: ${err.message}`);
    }
  }
  if (staticStat) {
    let realStatic = null;
    try {
      const candidateReal = fs.realpathSync(staticDir);
      if (!candidateReal.startsWith(realRoot + path.sep)) {
        errors.push('Symlink escapes repository root: static');
      } else if (!fs.statSync(candidateReal).isDirectory()) {
        errors.push('Expected directory: static');
      } else {
        realStatic = candidateReal;
      }
    } catch (err) {
      errors.push(staticStat.isSymbolicLink() ? `Broken symlink static: ${err.message}` : `Unresolvable directory static: ${err.message}`);
    }
    if (realStatic) {
      const entries = fs.readdirSync(realStatic, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
      for (const entry of entries) {
        if (entry.isDirectory()) continue;
        const full = path.join(realStatic, entry.name);
        const rel = path.relative(realRoot, full).split(path.sep).join('/');
        if (STATIC_GENERATED_ROOT_FILES.has(entry.name) && !entry.isSymbolicLink()) continue;
        let realFile = full;
        if (entry.isSymbolicLink()) {
          try {
            realFile = fs.realpathSync(full);
            if (!realFile.startsWith(realStatic + path.sep)) {
              errors.push(`Symlink escapes static/: ${rel}`);
              continue;
            }
            const stat = fs.statSync(realFile);
            if (!stat.isFile()) continue;
          } catch (err) {
            errors.push(`Broken symlink ${rel}: ${err.message}`);
            continue;
          }
          const relExt = path.extname(entry.name).toLowerCase();
          const realExt = path.extname(realFile).toLowerCase();
          if (relExt !== realExt) {
            errors.push(`Extension mismatch for symlink ${rel} -> ${path.relative(realRoot, realFile).split(path.sep).join('/')}`);
          }
        } else if (!entry.isFile()) {
          continue;
        }
        if (BINARY_STATIC_EXT_RE.test(entry.name) && BINARY_STATIC_EXT_RE.test(realFile)) continue;
        const isSvg = /\.svg$/i.test(entry.name) || /\.svg$/i.test(realFile);
        let content;
        if (isSvg) {
          content = readSvgText(realFile, rel, errors);
          if (content === null) continue;
        } else {
          const raw = fs.readFileSync(realFile);
          if (raw.includes(0)) continue;
          content = raw.toString('utf8');
        }
        if (SIMPLE_ICONS_CDN_RE.test(content)) {
          errors.push(`External Simple Icons URL found in ${rel}`);
        }
        if (isSvg) {
          const realRel = path.relative(realRoot, realFile).split(path.sep).join('/');
          const isChaos = CHAOS_ONLY_SVG_RE.test(rel) || CHAOS_ONLY_SVG_RE.test(realRel);
          const isShaft = SHAFT_ONLY_SVG_RE.test(rel) || SHAFT_ONLY_SVG_RE.test(realRel);
          const bucketKey = isChaos ? 'c' : isShaft ? 's' : 'n';
          const colorKey = `${realFile}|${bucketKey}`;
          if (!checkedSvgColors.has(colorKey)) {
            const partitionRules = isChaos
              ? LOCKUP_FORBIDDEN_RGB.chaos
              : isShaft
                ? LOCKUP_FORBIDDEN_RGB.shaft
                : [];
            const bucket = isChaos ? 'Chaos* SVG' : 'SHAFT SVG';
            checkSvgCaliberColors(content, partitionRules, 'Caliber scan', rel, bucket, errors);
            checkedSvgColors.add(colorKey);
          }
          if (hasUnsafeSvg(content)) {
            errors.push(`Unsafe SVG construct in ${rel}`);
          }
          if (!checkedDarkSvgs.has(realFile)) {
            if (checkDarkSvgNoNavySlab(rel, content, errors)) {
              checkedDarkSvgs.add(realFile);
            }
          }
        } else {
          const hits = [...new Set((content.match(CALIBER_BANNED_HEX_RE) || []).map((h) => h.toUpperCase()))];
          if (hits.length > 0) {
            errors.push(`Caliber v2.0 banned legacy hex(es) in ${rel}: ${hits.join(', ')}`);
          }
        }
      }
    }
  }
}

function walkFiles(dir, out = [], rootDir = dir, errors = null, visited = new Set(), logicalPairs = null, logicalDir = dir, activeStack = new Set()) {
  if (!fs.existsSync(dir)) return out;
  const realRoot = fs.realpathSync(rootDir);
  let realDir;
  try {
    realDir = fs.realpathSync(dir);
  } catch (err) {
    if (errors) errors.push(`Unresolvable directory ${path.relative(rootDir, dir)}: ${err.message}`);
    return out;
  }
  if (realDir !== realRoot && !realDir.startsWith(realRoot + path.sep)) {
    if (errors) errors.push(`Symlink escapes repository root: ${path.relative(rootDir, dir)}`);
    return out;
  }
  if (activeStack.has(realDir)) return out;
  let dirKey = realDir;
  if (logicalPairs) {
    const lRel = `${path.relative(realRoot, logicalDir).split(path.sep).join('/')}/`;
    const bucket = /^static\/img\/chaos\//i.test(lRel)
      ? 'c'
      : /^static\/img\/shaft\//i.test(lRel)
        ? 's'
        : /^static\/img\/(?:brand|animations|walkthroughs)\//i.test(lRel)
          ? 'b'
          : /^static\/img\/(?:community|supporters|mcp-clients)\//i.test(lRel)
            ? '3p'
            : 'n';
    dirKey = `${bucket}|${realDir}`;
  }
  if (visited.has(dirKey)) return out;
  visited.add(dirKey);
  activeStack.add(realDir);
  try {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      const logicalFull = path.join(logicalDir, entry.name);
      if (entry.isSymbolicLink()) {
        let target;
        let stat;
        try {
          target = fs.realpathSync(full);
          if (!target.startsWith(realRoot + path.sep)) {
            if (errors) errors.push(`Symlink escapes repository root: ${path.relative(rootDir, logicalFull)}`);
            continue;
          }
          stat = fs.statSync(target);
        } catch (err) {
          if (errors) errors.push(`Broken symlink ${path.relative(rootDir, logicalFull)}: ${err.message}`);
          continue;
        }
        if (stat.isDirectory()) walkFiles(target, out, rootDir, errors, visited, logicalPairs, logicalFull, activeStack);
        else if (stat.isFile()) {
          out.push(target);
          if (logicalPairs) logicalPairs.push({ real: target, logical: logicalFull });
        }
        continue;
      }
      if (entry.isDirectory()) {
        walkFiles(full, out, rootDir, errors, visited, logicalPairs, logicalFull, activeStack);
      } else if (entry.isFile()) {
        out.push(full);
        if (logicalPairs) logicalPairs.push({ real: full, logical: logicalFull });
      }
    }
  } finally {
    activeStack.delete(realDir);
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
  if (entry.aria_label) {
    const alMatch = rootMatch[1].match(/(?:^|\s)aria-label=["']([^"']+)["']/i);
    if (!alMatch || alMatch[1] !== entry.aria_label) {
      errors.push(`${label}: missing aria-label="${entry.aria_label}" on root <svg> in ${entry.relative_path}`);
    }
  }
  if (SIMPLE_ICONS_CDN_RE.test(text)) {
    errors.push(`${label}: external Simple Icons CDN reference inside ${entry.relative_path}`);
  }
  if (hasUnsafeSvg(text)) {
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

function extractCssColorsAsRgb(text) {
  const colors = [];
  for (const m of text.matchAll(/#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})(?![0-9a-f])/gi)) {
    const h = m[1];
    let r;
    let g;
    let b;
    let a = 255;
    if (h.length === 3 || h.length === 4) {
      r = parseInt(h[0] + h[0], 16);
      g = parseInt(h[1] + h[1], 16);
      b = parseInt(h[2] + h[2], 16);
      if (h.length === 4) a = parseInt(h[3] + h[3], 16);
    } else {
      r = parseInt(h.slice(0, 2), 16);
      g = parseInt(h.slice(2, 4), 16);
      b = parseInt(h.slice(4, 6), 16);
      if (h.length === 8) a = parseInt(h.slice(6, 8), 16);
    }
    if (a > 0) colors.push([r, g, b, m[0].toUpperCase()]);
  }
  for (const m of text.matchAll(/\brgba?\(\s*([^)]+)\s*\)/gi)) {
    const body = m[1].trim();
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
    if (ch.length >= 3 && alpha > 0) {
      const r = parseColorChannel(ch[0]);
      const g = parseColorChannel(ch[1]);
      const b = parseColorChannel(ch[2]);
      if ([r, g, b].every(Number.isFinite)) colors.push([r, g, b, m[0]]);
    }
  }
  for (const m of text.matchAll(/\bhsla?\(\s*([^)]+)\s*\)/gi)) {
    const body = m[1].trim();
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
    if (ch.length >= 3 && alpha > 0) {
      const hRaw = ch[0].trim().toLowerCase();
      let h = parseFloat(hRaw);
      if (hRaw.endsWith('turn')) h *= 360;
      else if (hRaw.endsWith('rad')) h *= 180 / Math.PI;
      else if (hRaw.endsWith('grad')) h *= 0.9;
      const s = parseFloat(ch[1]) / 100;
      const l = parseFloat(ch[2]) / 100;
      if ([h, s, l].every(Number.isFinite)) {
        const [r, g, b] = hslToRgb(h, s, l);
        colors.push([r, g, b, m[0]]);
      }
    }
  }
  return colors;
}

const LOCKUP_FORBIDDEN_RGB = Object.freeze({
  chaos: [{ name: '#005596 Sapphire', rgb: [0, 85, 150], tol: 1, hexRe: /#005596(?:[0-9a-f]{2})?(?![0-9a-f])/gi }],
  shaft: [
    { name: '#C4162A Garnet', rgb: [196, 22, 42], tol: 1, hexRe: /#C4162A(?:[0-9a-f]{2})?(?![0-9a-f])/gi },
    { name: '#526378 Titanium', rgb: [82, 99, 120], tol: 1, hexRe: /#526378(?:[0-9a-f]{2})?(?![0-9a-f])/gi },
  ],
  automatest: [{ name: '#526378 Titanium', rgb: [82, 99, 120], tol: 1, hexRe: /#526378(?:[0-9a-f]{2})?(?![0-9a-f])/gi }],
  omg: [
    { name: '#005596 Sapphire', rgb: [0, 85, 150], tol: 1, hexRe: /#005596(?:[0-9a-f]{2})?(?![0-9a-f])/gi },
    { name: '#00335C Navy', rgb: [0, 51, 92], tol: 1, hexRe: /#00335C(?:[0-9a-f]{2})?(?![0-9a-f])/gi },
    { name: '#C4162A Garnet', rgb: [196, 22, 42], tol: 1, hexRe: /#C4162A(?:[0-9a-f]{2})?(?![0-9a-f])/gi },
    { name: '#526378 Titanium', rgb: [82, 99, 120], tol: 1, hexRe: /#526378(?:[0-9a-f]{2})?(?![0-9a-f])/gi },
  ],
});

const SVG_COLOR_ATTRS = new Set([
  'style',
  'fill',
  'stroke',
  'stop-color',
  'flood-color',
  'lighting-color',
  'color',
  'solid-color',
  'background',
  'background-color',
]);

function extractSvgCssChunks(text) {
  const chunks = [];
  const parser = sax.parser(true, { lowercase: false });
  let styleDepth = 0;
  let styleBuf = '';
  parser.onerror = () => {
    parser.resume();
  };
  parser.onopentag = (node) => {
    if (stripNs(node.name).toLowerCase() === 'style') {
      if (styleDepth === 0) styleBuf = '';
      styleDepth += 1;
    }
    for (const [rawKey, rawVal] of Object.entries(node.attributes || {})) {
      if (SVG_COLOR_ATTRS.has(stripNs(rawKey).toLowerCase()) && typeof rawVal === 'string') {
        chunks.push(decodeCssEscapes(stripCssComments(rawVal, { preserveStrings: true })));
      }
    }
  };
  parser.ontext = (t) => {
    if (styleDepth > 0) styleBuf += t;
  };
  parser.oncdata = (t) => {
    if (styleDepth > 0) styleBuf += t;
  };
  parser.onclosetag = (name) => {
    if (stripNs(name).toLowerCase() === 'style' && styleDepth > 0) {
      styleDepth -= 1;
      if (styleDepth === 0 && styleBuf) {
        chunks.push(decodeCssEscapes(stripCssComments(styleBuf, { preserveStrings: true })));
        styleBuf = '';
      }
    }
  };
  parser.write(String(text || '')).close();
  if (styleBuf) {
    chunks.push(decodeCssEscapes(stripCssComments(styleBuf, { preserveStrings: true })));
  }
  return chunks;
}

function checkSvgCaliberColors(text, partitionRules, label, rel, bucket, errors) {
  const candidates = [
    decodeCssEscapes(decodeSvgEntities(text)),
    ...extractSvgCssChunks(text),
  ];
  const hexHits = new Set();
  const bleedHits = new Set();
  for (const sample of candidates) {
    for (const h of sample.match(CALIBER_BANNED_HEX_RE) || []) {
      hexHits.add(h.toUpperCase());
    }
    if (partitionRules.length > 0) {
      for (const rule of partitionRules) {
        if (rule.hexRe) {
          for (const h of sample.match(rule.hexRe) || []) {
            bleedHits.add(`${rule.name} (${h.toUpperCase()})`);
          }
        }
      }
      for (const [r, g, b, rawTok] of extractCssColorsAsRgb(sample)) {
        for (const rule of partitionRules) {
          if (Math.abs(r - rule.rgb[0]) <= rule.tol && Math.abs(g - rule.rgb[1]) <= rule.tol && Math.abs(b - rule.rgb[2]) <= rule.tol) {
            bleedHits.add(`${rule.name} (${rawTok})`);
          }
        }
      }
    }
  }
  if (hexHits.size > 0) {
    errors.push(`${label}: Caliber v2.0 banned legacy hex(es) in ${rel}: ${[...hexHits].join(', ')}`);
  }
  if (bleedHits.size > 0) {
    errors.push(`${label}: Caliber v2.0 product-partition violation in ${bucket} ${rel}: ${[...bleedHits].join(', ')}`);
  }
}

export function extractFontFaceBlocks(cssText) {
  const s = stripCssComments(String(cssText || ''), { preserveStrings: true });
  const bodies = [];
  const ranges = [];
  let unclosed = 0;
  let i = 0;
  let quote = null;
  while (i < s.length) {
    const ch = s[i];
    if (quote) {
      if (ch === '\n' || ch === '\r' || ch === '\f') quote = null;
      else if (ch === '\\') {
        i += s[i + 1] === '\r' && s[i + 2] === '\n' ? 3 : 2;
        continue;
      } else if (ch === quote) quote = null;
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      i += 1;
      continue;
    }
    if (ch === '@' && s.slice(i, i + 10).toLowerCase() === '@font-face' && /[\s{]/.test(s[i + 10] || '')) {
      let j = i + 10;
      while (j < s.length && /\s/.test(s[j])) j += 1;
      if (s[j] === '{') {
        const bodyStart = j + 1;
        let depth = 1;
        let k = bodyStart;
        let bQuote = null;
        while (k < s.length && depth > 0) {
          const bc = s[k];
          if (bQuote) {
            if (bc === '\n' || bc === '\r' || bc === '\f') bQuote = null;
            else if (bc === '\\') {
              k += s[k + 1] === '\r' && s[k + 2] === '\n' ? 3 : 2;
              continue;
            } else if (bc === bQuote) bQuote = null;
            k += 1;
            continue;
          }
          if (bc === '"' || bc === "'") bQuote = bc;
          else if (bc === '{') depth += 1;
          else if (bc === '}') depth -= 1;
          k += 1;
        }
        const closed = depth === 0;
        if (!closed) unclosed += 1;
        bodies.push(s.slice(bodyStart, closed ? k - 1 : k));
        ranges.push([i, k]);
        i = k;
        continue;
      }
    }
    i += 1;
  }
  let stripped = '';
  let cursor = 0;
  for (const [start, end] of ranges) {
    stripped += s.slice(cursor, start);
    cursor = end;
  }
  stripped += s.slice(cursor);
  return { bodies, stripped, unclosed };
}

function isValidJetBrainsMonoValue(val) {
  const parts = [];
  let start = 0;
  let quote = null;
  let parenDepth = 0;
  for (let i = 0; i < val.length; i += 1) {
    const ch = val[i];
    if (quote) {
      if (ch === '\n' || ch === '\r' || ch === '\f') return false;
      if (ch === '\\') {
        i += val[i + 1] === '\r' && val[i + 2] === '\n' ? 2 : 1;
      } else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '(') parenDepth += 1;
    else if (ch === ')' && parenDepth > 0) parenDepth -= 1;
    else if (ch === ',' && parenDepth === 0) {
      parts.push(val.slice(start, i).trim());
      start = i + 1;
    }
  }
  if (quote !== null) return false;
  parts.push(val.slice(start).trim());
  if (!/^(?:'JetBrains Mono'|"JetBrains Mono")$/.test(parts[0] || '')) return false;
  return parts.slice(1).every((p) => /^(?:'[^']+'|"[^"]+"|[A-Za-z0-9_-]+(?:\s+[A-Za-z0-9_-]+)*)$/.test(p));
}

export function hasJetBrainsMonoToken(cssText) {
  const s = stripCssComments(String(cssText || ''), { preserveStrings: true });
  const frames = [];
  let quote = null;
  let inUnquotedUrl = false;
  let parenDepth = 0;
  let segStart = 0;
  let winning = null;
  const otherDecls = [];
  const checkDecl = (raw) => {
    const top = frames[frames.length - 1];
    if (!top) return;
    let dq = null;
    let pd = 0;
    let colon = -1;
    for (let idx = 0; idx < raw.length; idx += 1) {
      const c = raw[idx];
      if (dq) {
        if (c === '\n' || c === '\r' || c === '\f') dq = null;
        else if (c === '\\') {
          idx += raw[idx + 1] === '\r' && raw[idx + 2] === '\n' ? 2 : 1;
        } else if (c === dq) dq = null;
        continue;
      }
      if (c === '"' || c === "'") dq = c;
      else if (c === '(') pd += 1;
      else if (c === ')' && pd > 0) pd -= 1;
      else if (c === ':' && pd === 0) {
        colon = idx;
        break;
      }
    }
    if (colon === -1) return;
    const prop = raw.slice(0, colon).trim();
    if (prop !== '--caliber-font-mono') return;
    let val = raw.slice(colon + 1).trim();
    const important = /\s*!\s*important\s*$/i.test(val);
    val = val.replace(/\s*!\s*important\s*$/i, '').trim();
    if (top.isExactTopLevelRoot) {
      if (!winning || important || !winning.important) {
        winning = { value: val, important };
      }
    } else {
      otherDecls.push({ value: val, important });
    }
  };
  for (let i = 0; i < s.length; i += 1) {
    const ch = s[i];
    if (inUnquotedUrl) {
      if (ch === '\\' && i + 1 < s.length) {
        i += s[i + 1] === '\r' && s[i + 2] === '\n' ? 2 : 1;
      } else if (ch === '/' && s[i + 1] === '*') {
        const end = s.indexOf('*/', i + 2);
        if (end === -1) break;
        i = end + 1;
      } else if (ch === ')') {
        inUnquotedUrl = false;
        if (parenDepth > 0) parenDepth -= 1;
      }
      continue;
    }
    if (quote) {
      if (ch === '\n' || ch === '\r' || ch === '\f') quote = null;
      else if (ch === '\\') {
        i += s[i + 1] === '\r' && s[i + 2] === '\n' ? 2 : 1;
      } else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    else if (
      ch === '('
      && i >= 3
      && s.slice(i - 3, i).toLowerCase() === 'url'
      && (i === 3 || !/[A-Za-z0-9_-]/.test(s[i - 4]))
    ) {
      let j = i + 1;
      while (j < s.length && /\s/.test(s[j])) j += 1;
      inUnquotedUrl = s[j] !== '"' && s[j] !== "'";
      parenDepth += 1;
    } else if (ch === '(') parenDepth += 1;
    else if (ch === ')' && parenDepth > 0) parenDepth -= 1;
    else if (ch === '{') {
      const sel = s.slice(segStart, i).trim();
      const parent = frames[frames.length - 1];
      const isExactTopLevelRoot = !parent
        && !sel.startsWith('@')
        && splitBalancedTopLevel(sel, ',').some((p) => p.trim().toLowerCase() === ':root');
      frames.push({ isExactTopLevelRoot });
      parenDepth = 0;
      segStart = i + 1;
    } else if (ch === '}') {
      checkDecl(s.slice(segStart, i));
      frames.pop();
      parenDepth = 0;
      segStart = i + 1;
    } else if (ch === ';') {
      checkDecl(s.slice(segStart, i));
      parenDepth = 0;
      segStart = i + 1;
    }
  }
  if (quote !== null) return false;
  if (frames.length > 0 && segStart < s.length) {
    checkDecl(s.slice(segStart));
  }
  if (!winning || !isValidJetBrainsMonoValue(winning.value)) return false;
  for (const decl of otherDecls) {
    if (!isValidJetBrainsMonoValue(decl.value) && (decl.important || !winning.important)) {
      return false;
    }
  }
  return true;
}

function verifyCaliberDuoFonts(rootDir, errors) {
  const staticDir = path.join(rootDir, 'static');
  const fontDir = path.join(staticDir, 'fonts', 'caliber-duo');
  let verified = 0;

  if (!fs.existsSync(fontDir)) {
    errors.push('Missing static/fonts/caliber-duo directory');
    return 0;
  }
  const fontsParent = path.join(staticDir, 'fonts');
  let realStatic;
  let realFontDir;
  try {
    if (fs.lstatSync(fontsParent).isSymbolicLink() || fs.lstatSync(fontDir).isSymbolicLink()) {
      errors.push('Symlink directory forbidden: static/fonts/caliber-duo');
      return 0;
    }
    realStatic = fs.realpathSync(staticDir);
    realFontDir = fs.realpathSync(fontDir);
  } catch (err) {
    errors.push(`Unresolvable static/fonts/caliber-duo: ${err.message}`);
    return 0;
  }
  if (!realFontDir.startsWith(realStatic + path.sep)) {
    errors.push('Symlink escapes static/: static/fonts/caliber-duo');
    return 0;
  }

  const readFontFile = (name, label) => {
    if (typeof name !== 'string' || !SAFE_BASENAME_RE.test(name) || name === '.' || name === '..') {
      errors.push(`${label}: unsafe filename "${name}"`);
      return null;
    }
    const candidate = path.join(fontDir, name);
    let lstat;
    try {
      lstat = fs.lstatSync(candidate);
    } catch (err) {
      errors.push(`${label}: missing or unresolvable static/fonts/caliber-duo/${name}: ${err.message}`);
      return null;
    }
    if (lstat.isSymbolicLink()) {
      let realLinkTarget = '';
      try {
        realLinkTarget = fs.realpathSync(candidate);
      } catch {
        realLinkTarget = '';
      }
      if (!realLinkTarget || !realLinkTarget.startsWith(realFontDir + path.sep)) {
        errors.push(`${label}: symlink escapes static/fonts/caliber-duo/: ${name}`);
      } else {
        errors.push(`${label}: symlink forbidden static/fonts/caliber-duo/${name}`);
      }
      return null;
    }
    let realFile;
    let stat;
    try {
      realFile = fs.realpathSync(candidate);
      if (!realFile.startsWith(realFontDir + path.sep)) {
        errors.push(`${label}: symlink escapes static/fonts/caliber-duo/: ${name}`);
        return null;
      }
      stat = fs.statSync(realFile);
    } catch (err) {
      errors.push(`${label}: missing or unresolvable static/fonts/caliber-duo/${name}: ${err.message}`);
      return null;
    }
    if (!stat.isFile()) {
      errors.push(`${label}: expected regular file static/fonts/caliber-duo/${name}`);
      return null;
    }
    return fs.readFileSync(realFile);
  };

  const manifestRaw = readFontFile('caliber-duo-font-manifest.json', 'caliber-duo.manifest');
  if (!manifestRaw) return 0;
  let fontManifest;
  try {
    fontManifest = JSON.parse(manifestRaw.toString('utf8'));
  } catch (err) {
    errors.push(`caliber-duo.manifest: invalid JSON (${err.message})`);
    return 0;
  }
  if (fontManifest?.schema !== 'caliber-font-manifest/v1' || fontManifest?.fontSuiteId !== 'caliber-duo-v1') {
    errors.push('caliber-duo.manifest: expected schema="caliber-font-manifest/v1" and fontSuiteId="caliber-duo-v1"');
  }
  const fonts = Array.isArray(fontManifest?.fonts) ? fontManifest.fonts : [];
  if (fonts.length !== 4) {
    errors.push(`caliber-duo.manifest: expected 4 font entries, got ${fonts.length}`);
  }
  const manifestFontNames = new Set(
    fonts.map((f) => f?.woff2?.file).filter((name) => typeof name === 'string'),
  );
  const manifestFontNamesLower = new Map(
    [...manifestFontNames].map((name) => [name.toLowerCase(), name]),
  );
  const manifestTtfNames = new Set(
    fonts.map((f) => f?.ttf?.file).filter((name) => typeof name === 'string'),
  );
  const manifestTtfNamesLower = new Map(
    [...manifestTtfNames].map((name) => [name.toLowerCase(), name]),
  );
  const pendingPresent = Object.prototype.hasOwnProperty.call(fontManifest || {}, 'pendingUpstream');
  const pendingCorrupt = new Set();
  const pendingCorruptLower = new Set();
  const pendingMissingTtf = new Set();
  const pendingMissingTtfLower = new Set();
  if (pendingPresent) {
    const pObj = fontManifest.pendingUpstream;
    if (!pObj || typeof pObj !== 'object' || Array.isArray(pObj)) {
      errors.push('caliber-duo.manifest: pendingUpstream must be a plain object');
    } else {
      for (const k of Object.keys(pObj)) {
        if (k !== 'sourceFolderId' && k !== 'corruptWoff2' && k !== 'missingTtfMasters') {
          errors.push(`caliber-duo.manifest: pendingUpstream unknown key "${k}"`);
        }
      }
      if (Object.prototype.hasOwnProperty.call(pObj, 'sourceFolderId') && (typeof pObj.sourceFolderId !== 'string' || !pObj.sourceFolderId.trim())) {
        errors.push('caliber-duo.manifest: pendingUpstream.sourceFolderId must be a non-empty string');
      }
      if (Object.prototype.hasOwnProperty.call(pObj, 'corruptWoff2')) {
        if (!Array.isArray(pObj.corruptWoff2)) {
          errors.push('caliber-duo.manifest: pendingUpstream.corruptWoff2 must be an array');
        } else {
          for (const item of pObj.corruptWoff2) {
            if (!item || typeof item !== 'object' || typeof item.file !== 'string' || !SAFE_BASENAME_RE.test(item.file) || !item.file.endsWith('.woff2')) {
              errors.push(`caliber-duo.manifest: invalid pendingUpstream.corruptWoff2 entry ${JSON.stringify(item)}`);
            } else {
              pendingCorrupt.add(item.file);
              pendingCorruptLower.add(item.file.toLowerCase());
            }
          }
        }
      }
      if (Object.prototype.hasOwnProperty.call(pObj, 'missingTtfMasters')) {
        if (!Array.isArray(pObj.missingTtfMasters)) {
          errors.push('caliber-duo.manifest: pendingUpstream.missingTtfMasters must be an array');
        } else {
          for (const item of pObj.missingTtfMasters) {
            if (typeof item !== 'string' || !SAFE_BASENAME_RE.test(item) || !item.endsWith('.ttf')) {
              errors.push(`caliber-duo.manifest: invalid pendingUpstream.missingTtfMasters entry ${JSON.stringify(item)}`);
            } else {
              pendingMissingTtf.add(item);
              pendingMissingTtfLower.add(item.toLowerCase());
            }
          }
        }
      }
      if (pendingCorrupt.size === 0 && pendingMissingTtf.size === 0) {
        errors.push('caliber-duo.manifest: pendingUpstream must not be empty');
      }
    }
  }
  for (const name of pendingCorrupt) {
    const lower = name.toLowerCase();
    if (!manifestFontNamesLower.has(lower)) {
      errors.push(`caliber-duo.manifest: pendingUpstream.corruptWoff2 references unknown font "${name}"`);
    } else if (!manifestFontNames.has(name)) {
      errors.push(`caliber-duo.manifest: pendingUpstream.corruptWoff2 case mismatch for "${name}" (manifest has "${manifestFontNamesLower.get(lower)}")`);
    }
  }
  for (const name of pendingMissingTtf) {
    const lower = name.toLowerCase();
    if (!manifestTtfNamesLower.has(lower)) {
      errors.push(`caliber-duo.manifest: pendingUpstream.missingTtfMasters references unknown ttf "${name}"`);
    } else if (!manifestTtfNames.has(name)) {
      errors.push(`caliber-duo.manifest: pendingUpstream.missingTtfMasters case mismatch for "${name}" (manifest has "${manifestTtfNamesLower.get(lower)}")`);
    }
  }
  const activeFonts = fonts.filter((f) => typeof f?.woff2?.file === 'string' && !pendingCorruptLower.has(f.woff2.file.toLowerCase()));
  if (activeFonts.length === 0) {
    errors.push('caliber-duo.manifest: pendingUpstream.corruptWoff2 cannot omit all fonts');
  }

  const cssRaw = readFontFile('caliber-duo.css', 'caliber-duo.css');
  let cssStripped = '';
  const fontFaceUrls = [];
  if (cssRaw) {
    cssStripped = stripCssComments(cssRaw.toString('utf8'), { preserveStrings: true });
    if (/\\/.test(cssStripped)) {
      errors.push('caliber-duo.css: CSS escape sequences are forbidden');
    }
    if (/(?:https?:)?\/\/|\bdata\s*:/i.test(cssStripped)) {
      errors.push('caliber-duo.css: external and data: URLs are forbidden');
    }
    for (const token of ['--caliber-font-display', '--caliber-font-text', '--caliber-font-mono']) {
      if (!cssStripped.includes(token)) {
        errors.push(`caliber-duo.css: missing required token ${token}`);
      }
    }
    const { bodies: ffBodies, stripped: cssNoFf, unclosed: ffUnclosed } = extractFontFaceBlocks(cssStripped);
    if (ffUnclosed > 0) {
      errors.push(`caliber-duo.css: unclosed @font-face block (${ffUnclosed})`);
    }
    if (!hasJetBrainsMonoToken(cssNoFf)) {
      errors.push("caliber-duo.css: --caliber-font-mono must preserve 'JetBrains Mono'");
    }
    for (const body of ffBodies) {
      for (const rawArg of extractCssUrlArgs(body)) {
        const inner = rawArg.trim();
        const quoted = inner.match(/^(?:"([^"]*)"|'([^']*)')$/);
        const rawUrl = quoted ? (quoted[1] ?? quoted[2] ?? '') : inner;
        if (/[?#]/.test(rawUrl) || !/^\.\/[A-Za-z0-9._-]+\.woff2$/.test(rawUrl)) {
          errors.push(`caliber-duo.css: disallowed @font-face url("${rawUrl}")`);
        }
        fontFaceUrls.push(rawUrl);
      }
    }
  }
  const fontFaceUrlSet = new Set(fontFaceUrls);
  const expectedActiveFiles = new Set();
  const expectedActiveFilesLower = new Set();
  const expectedTtfFiles = new Set();
  const expectedTtfFilesLower = new Set();
  const seenFontFiles = new Set();
  const seenTtfFiles = new Set();

  for (const entry of fonts) {
    const wf = entry?.woff2;
    const file = wf?.file;
    const label = `caliber-duo.fonts.${file || 'unknown'}`;
    if (typeof file !== 'string' || !SAFE_BASENAME_RE.test(file) || file === '.' || file === '..') {
      errors.push(`${label}: invalid woff2.file "${file}"`);
      continue;
    }
    const fileLower = file.toLowerCase();
    if (seenFontFiles.has(fileLower)) {
      errors.push(`${label}: duplicate woff2.file entry "${file}" in caliber-duo-font-manifest.json`);
      continue;
    }
    seenFontFiles.add(fileLower);
    if (pendingCorruptLower.has(fileLower)) {
      let pendingExists = false;
      try {
        fs.lstatSync(path.join(fontDir, file));
        pendingExists = true;
      } catch (err) {
        if (err?.code !== 'ENOENT') {
          errors.push(`${label}: unresolvable pending path static/fonts/caliber-duo/${file}: ${err.message}`);
        }
      }
      if (pendingExists) {
        errors.push(`${label}: corrupt pendingUpstream WOFF2 must be omitted until clean upload (${file})`);
      }
      if (fontFaceUrls.some((u) => {
        const ul = u.toLowerCase();
        return ul === `./${fileLower}` || ul.endsWith(`/${fileLower}`) || ul === fileLower || ul.includes(fileLower);
      })) {
        errors.push(`${label}: caliber-duo.css must omit @font-face for corrupt pendingUpstream font ${file}`);
      }
    } else {
      expectedActiveFiles.add(file);
      expectedActiveFilesLower.add(fileLower);
      const raw = readFontFile(file, label);
      if (raw) {
        if (raw.length < 48 || !raw.subarray(0, 4).equals(WOFF2_SIG)) {
          errors.push(`${label}: invalid WOFF2 header/signature in static/fonts/caliber-duo/${file}`);
        } else if (raw.readUInt32BE(8) !== raw.length) {
          errors.push(`${label}: WOFF2 header length mismatch in static/fonts/caliber-duo/${file} (header=${raw.readUInt32BE(8)}, actual=${raw.length})`);
        }
        if (raw.length !== wf.bytes) {
          errors.push(`${label}: byte size mismatch (expected ${wf.bytes}, got ${raw.length})`);
        }
        const actualSha = crypto.createHash('sha256').update(raw).digest('hex');
        if (actualSha !== wf.sha256) {
          errors.push(`${label}: sha256 mismatch (expected ${wf.sha256}, got ${actualSha})`);
        }
        if (cssRaw && !fontFaceUrlSet.has(`./${file}`)) {
          errors.push(`${label}: missing @font-face url('./${file}') in caliber-duo.css`);
        }
        verified += 1;
      }
    }

    const tf = entry?.ttf;
    if (!tf || typeof tf !== 'object' || Array.isArray(tf)) {
      if (!pendingPresent) {
        errors.push(`${label}: missing ttf object in caliber-duo-font-manifest.json`);
      }
    } else {
      const tfile = tf.file;
      const tlabel = `caliber-duo.ttf.${tfile || 'unknown'}`;
      if (typeof tfile !== 'string' || !SAFE_BASENAME_RE.test(tfile) || tfile === '.' || tfile === '..' || !tfile.endsWith('.ttf')) {
        errors.push(`${tlabel}: invalid ttf.file "${tfile}"`);
      } else if (seenTtfFiles.has(tfile.toLowerCase())) {
        errors.push(`${tlabel}: duplicate ttf.file entry "${tfile}" in caliber-duo-font-manifest.json`);
      } else {
        const tfileLower = tfile.toLowerCase();
        seenTtfFiles.add(tfileLower);
        if (!pendingMissingTtfLower.has(tfileLower)) {
          expectedTtfFiles.add(tfile);
          expectedTtfFilesLower.add(tfileLower);
          const traw = readFontFile(tfile, tlabel);
          if (traw) {
            if (traw.length < 12 || traw.readUInt32BE(0) !== 0x00010000) {
              errors.push(`${tlabel}: invalid TrueType magic in static/fonts/caliber-duo/${tfile}`);
            }
            if (traw.length !== tf.bytes) {
              errors.push(`${tlabel}: byte size mismatch (expected ${tf.bytes}, got ${traw.length})`);
            }
            const tsha = crypto.createHash('sha256').update(traw).digest('hex');
            if (tsha !== tf.sha256) {
              errors.push(`${tlabel}: sha256 mismatch (expected ${tf.sha256}, got ${tsha})`);
            }
          }
        }
      }
    }
  }
  const allWoff2 = [...new Set([...expectedActiveFiles, ...pendingCorrupt])].sort();
  if (JSON.stringify(allWoff2) !== JSON.stringify([...CANONICAL_CALIBER_WOFF2].sort())) {
    errors.push(`caliber-duo.manifest: WOFF2 set ${JSON.stringify(allWoff2)} != ${JSON.stringify([...CANONICAL_CALIBER_WOFF2].sort())}`);
  }
  const allTtf = [...new Set([...expectedTtfFiles, ...pendingMissingTtf])].sort();
  if (JSON.stringify(allTtf) !== JSON.stringify([...CANONICAL_CALIBER_TTF].sort())) {
    errors.push(`caliber-duo.manifest: TTF set ${JSON.stringify(allTtf)} != ${JSON.stringify([...CANONICAL_CALIBER_TTF].sort())}`);
  }

  for (const rawUrl of fontFaceUrlSet) {
    if (/^\.\/[A-Za-z0-9._-]+\.woff2$/.test(rawUrl)) {
      const base = rawUrl.slice(2);
      const baseLower = base.toLowerCase();
      if (!pendingCorruptLower.has(baseLower) && !expectedActiveFiles.has(base)) {
        const canonical = expectedActiveFilesLower.has(baseLower) ? ' (case mismatch)' : '';
        errors.push(`caliber-duo.css: dangling @font-face url("${rawUrl}")${canonical} not backed by an active font in static/fonts/caliber-duo/`);
      }
    }
  }

  const scanFontDir = (dir) => {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch (err) {
      const relDir = path.relative(realFontDir, dir).split(path.sep).join('/');
      errors.push(`caliber-duo.fonts: unreadable directory static/fonts/caliber-duo/${relDir || '.'}: ${err.message}`);
      return;
    }
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      const relPosix = path.relative(realFontDir, full).split(path.sep).join('/');
      const nameLower = entry.name.toLowerCase();
      if (entry.isSymbolicLink()) {
        try {
          const target = fs.realpathSync(full);
          if (!target.startsWith(realFontDir + path.sep)) {
            errors.push(`caliber-duo.fonts: symlink escapes static/fonts/caliber-duo/: ${relPosix}`);
            continue;
          }
          if (
            fs.statSync(target).isFile()
            && (/\.woff2$/i.test(entry.name) || /\.woff2$/i.test(target))
            && (relPosix.includes('/') || !expectedActiveFiles.has(entry.name))
          ) {
            errors.push(`caliber-duo.fonts: unregistered extra WOFF2 file static/fonts/caliber-duo/${relPosix}`);
          } else {
            errors.push(`caliber-duo.fonts: symlink forbidden static/fonts/caliber-duo/${relPosix}`);
          }
        } catch (err) {
          errors.push(`caliber-duo.fonts: unresolvable symlink static/fonts/caliber-duo/${relPosix}: ${err.message}`);
        }
        continue;
      }
      if (entry.isDirectory()) {
        scanFontDir(full);
      } else if (/\.woff2$/i.test(entry.name) && (relPosix.includes('/') || !expectedActiveFiles.has(entry.name))) {
        const suffix = expectedActiveFilesLower.has(nameLower) && !expectedActiveFiles.has(entry.name) ? ' (case mismatch)' : '';
        errors.push(`caliber-duo.fonts: unregistered extra WOFF2 file static/fonts/caliber-duo/${relPosix}${suffix}`);
      } else if (/\.ttf$/i.test(entry.name) && (relPosix.includes('/') || !expectedTtfFiles.has(entry.name))) {
        const suffix = expectedTtfFilesLower.has(nameLower) && !expectedTtfFiles.has(entry.name) ? ' (case mismatch)' : '';
        errors.push(`caliber-duo.ttf: unregistered extra TTF file static/fonts/caliber-duo/${relPosix}${suffix}`);
      }
    }
  };
  scanFontDir(realFontDir);
  return verified;
}

function verifyCaliberDuoLockups(rootDir, errors, checkedDarkSvgs) {
  const staticDir = path.join(rootDir, 'static');
  const brandDir = path.join(staticDir, 'img', 'brand');
  let verified = 0;
  let realStatic;
  let realBrandDir;
  try {
    realStatic = fs.realpathSync(staticDir);
    realBrandDir = fs.realpathSync(brandDir);
    if (!realBrandDir.startsWith(realStatic + path.sep)) {
      errors.push('Symlink escapes static/: static/img/brand');
      return 0;
    }
  } catch {
    return 0;
  }
  for (const [slug, spec] of Object.entries(CALIBER_DUO_LOCKUPS)) {
    for (const theme of ['light', 'dark']) {
      const name = `${slug}-lockup-${theme}.svg`;
      const rel = `static/img/brand/${name}`;
      const label = `caliber-duo.lockups.${name}`;
      const candidate = path.join(brandDir, name);
      let realFile;
      let stat;
      try {
        realFile = fs.realpathSync(candidate);
        if (!realFile.startsWith(realBrandDir + path.sep)) {
          errors.push(`${label}: symlink escapes static/img/brand/: ${rel}`);
          continue;
        }
        stat = fs.statSync(realFile);
      } catch (err) {
        errors.push(`${label}: missing or unresolvable ${rel}: ${err.message}`);
        continue;
      }
      if (!stat.isFile()) {
        errors.push(`${label}: expected regular file ${rel}`);
        continue;
      }
      const text = readSvgText(realFile, rel, errors);
      if (text === null) continue;
      const trimmed = text
        .replace(/^(?:\s*(?:<\?xml[^>]*\?>|<!--[\s\S]*?-->))*/i, '')
        .replace(/(?:\s*<!--[\s\S]*?-->)*\s*$/i, '')
        .trim();
      const rootMatch = trimmed.match(/^<svg\b([^>]*)>/i);
      if (!rootMatch || !/<\/svg>\s*$/i.test(trimmed)) {
        errors.push(`${label}: invalid SVG root/closing tag in ${rel}`);
        continue;
      }
      const vbMatch = rootMatch[1].match(/(?:^|\s)viewBox=["']([^"']+)["']/i);
      const vbParts = vbMatch ? vbMatch[1].trim().split(/[\s,]+/) : [];
      const vbW = Number(vbParts[2]);
      if (vbParts.length !== 4 || vbParts[0] !== '0' || vbParts[1] !== '0' || vbParts[3] !== '240' || !Number.isFinite(vbW) || !(vbW > 0)) {
        errors.push(`${label}: invalid wide-header viewBox in ${rel} (got "${vbMatch?.[1] || ''}")`);
      }
      const wMatch = rootMatch[1].match(/(?:^|\s)width=["']([^"']+)["']/i);
      const hMatch = rootMatch[1].match(/(?:^|\s)height=["']([^"']+)["']/i);
      const attrW = wMatch ? Number(wMatch[1]) : NaN;
      const attrH = hMatch ? Number(hMatch[1]) : NaN;
      if (!wMatch || !hMatch || !Number.isFinite(attrW) || !Number.isFinite(attrH) || attrW !== vbW || attrH !== 240) {
        errors.push(`${label}: width/height must match viewBox in ${rel}`);
      }
      const dgMatch = rootMatch[1].match(/(?:^|\s)data-geometry=["']([^"']+)["']/i);
      if (!dgMatch || dgMatch[1] !== 'caliber-v1') {
        errors.push(`${label}: missing data-geometry="caliber-v1" in ${rel}`);
      }
      const alMatch = rootMatch[1].match(/(?:^|\s)aria-label=["']([^"']+)["']/i);
      if (!alMatch || alMatch[1] !== spec.label) {
        errors.push(`${label}: aria-label mismatch in ${rel} (expected "${spec.label}", got "${alMatch?.[1] || ''}")`);
      }
      if (hasSvgTextElement(text)) {
        errors.push(`${label}: un-outlined <text> element forbidden in ${rel}`);
      }
      if (hasUnsafeSvg(text)) {
        errors.push(`${label}: unsafe SVG construct in ${rel}`);
      }
      checkSvgCaliberColors(text, LOCKUP_FORBIDDEN_RGB[spec.product] || [], label, rel, `${spec.product} lockup`, errors);
      if (!checkedDarkSvgs.has(realFile) && checkDarkSvgNoNavySlab(rel, text, errors)) {
        checkedDarkSvgs.add(realFile);
      }
      verified += 1;
    }
  }
  return verified;
}

function deepEqualJson(a, b) {
  if (a === b) return true;
  if (typeof a !== typeof b || a === null || b === null) return false;
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    return a.every((v, idx) => deepEqualJson(v, b[idx]));
  }
  if (typeof a === 'object') {
    const keysA = Object.keys(a);
    const keysB = Object.keys(b);
    if (keysA.length !== keysB.length) return false;
    return keysA.every((k) => Object.hasOwn(b, k) && deepEqualJson(a[k], b[k]));
  }
  return false;
}

function verifyBrandPaletteSync(rootDir, errors) {
  const realRoot = fs.realpathSync(rootDir);
  const rootPalettePath = path.join(rootDir, 'brand-palette.json');
  let rootReal;
  let rootStat;
  try {
    rootReal = fs.realpathSync(rootPalettePath);
    if (!rootReal.startsWith(realRoot + path.sep)) {
      errors.push('Symlink escapes repository root: brand-palette.json');
      return;
    }
    rootStat = fs.statSync(rootReal);
  } catch (err) {
    errors.push(`Missing or unresolvable brand-palette.json: ${err.message}`);
    return;
  }
  if (!rootStat.isFile()) {
    errors.push('Expected regular file: brand-palette.json');
    return;
  }

  let palette;
  try {
    palette = JSON.parse(fs.readFileSync(rootReal, 'utf8'));
  } catch (err) {
    errors.push(`Invalid JSON in brand-palette.json: ${err.message}`);
    return;
  }

  if (palette?.schemaVersion !== '2026.12-caliber-v2.1') {
    errors.push(`brand-palette.json schemaVersion must be "2026.12-caliber-v2.1", got "${palette?.schemaVersion}"`);
  }
  if (palette?.designSystem !== 'Caliber Design System v2.1') {
    errors.push(`brand-palette.json designSystem must be "Caliber Design System v2.1", got "${palette?.designSystem}"`);
  }

  const requiredTokens = {
    obsidianCanvasL0: '#0F172A',
    obsidianSurfaceL1: '#162033',
    obsidianSurfaceL2: '#1E293B',
    darkInteractiveBorder: '#64748B',
    lightInteractiveBorder: '#526378',
    voxelEmerald: '#3C8527',
    voxelEmeraldLuminous: '#4ADE32',
  };
  for (const [k, expected] of Object.entries(requiredTokens)) {
    const actual = String(palette?.tokens?.[k] || '').toUpperCase();
    if (actual !== expected) {
      errors.push(`brand-palette.json tokens.${k} must be ${expected}, got "${actual}"`);
    }
  }
  if (palette?.accessibility?.sc1411MinContrast !== 3.0) {
    errors.push('brand-palette.json accessibility.sc1411MinContrast must be 3.0');
  }
  if (palette?.accessibility?.aaTextMinContrast !== 4.5) {
    errors.push('brand-palette.json accessibility.aaTextMinContrast must be 4.5');
  }
  if (palette?.accessibility?.reducedMotionMs !== 0) {
    errors.push('brand-palette.json accessibility.reducedMotionMs must be 0');
  }
  if (palette?.accessibility?.fontFallbackSizeAdjust !== '110.5%') {
    errors.push('brand-palette.json accessibility.fontFallbackSizeAdjust must be "110.5%"');
  }

  const tokenAndBrandText = JSON.stringify({ tokens: palette?.tokens, brands: palette?.brands });
  const tokenBannedHits = [...new Set((tokenAndBrandText.match(CALIBER_BANNED_HEX_RE) || []).map((h) => h.toUpperCase()))];
  const tokenBannedRgbHits = [...new Set((tokenAndBrandText.match(CALIBER_BANNED_RGB_RE) || []).map((m) => `${m})`))];
  if (tokenBannedHits.length > 0) {
    errors.push(`brand-palette.json tokens/brands contain banned Caliber v2.1 hex(es): ${tokenBannedHits.join(', ')}`);
  }
  if (tokenBannedRgbHits.length > 0) {
    errors.push(`brand-palette.json tokens/brands contain banned Caliber v2.1 rgb() color(s): ${tokenBannedRgbHits.join(', ')}`);
  }

  const blocklist = palette?.bannedHexBlocklist;
  if (!Array.isArray(blocklist)) {
    errors.push('brand-palette.json missing bannedHexBlocklist array (33 Caliber v2.1 hexes)');
  } else {
    const normalized = blocklist.map((h) => String(h || '').trim().toUpperCase());
    const expectedSet = new Set(CALIBER_BANNED_HEX_LIST);
    const actualSet = new Set(normalized);
    if (normalized.length !== CALIBER_BANNED_HEX_LIST.length || actualSet.size !== CALIBER_BANNED_HEX_LIST.length) {
      errors.push(`brand-palette.json bannedHexBlocklist must contain exactly ${CALIBER_BANNED_HEX_LIST.length} unique hexes (got ${normalized.length})`);
    }
    const missing = CALIBER_BANNED_HEX_LIST.filter((h) => !actualSet.has(h));
    const extra = [...actualSet].filter((h) => !expectedSet.has(h));
    if (missing.length > 0) {
      errors.push(`brand-palette.json bannedHexBlocklist missing Caliber v2.1 hex(es): ${missing.join(', ')}`);
    }
    if (extra.length > 0) {
      errors.push(`brand-palette.json bannedHexBlocklist has unexpected hex(es): ${extra.join(', ')}`);
    }
  }

  const staticDirReal = fs.realpathSync(path.join(rootDir, 'static'));
  const staticPalettePath = path.join(rootDir, 'static', 'brand-palette.json');
  let staticLstat;
  try {
    staticLstat = fs.lstatSync(staticPalettePath);
  } catch (err) {
    errors.push(`Missing or unresolvable static/brand-palette.json: ${err.message}`);
    return;
  }
  let staticReal;
  let staticStat;
  try {
    staticReal = fs.realpathSync(staticPalettePath);
    if (!staticReal.startsWith(staticDirReal + path.sep)) {
      errors.push('Symlink escapes static/: static/brand-palette.json');
      return;
    }
    staticStat = fs.statSync(staticReal);
  } catch (err) {
    errors.push(
      staticLstat.isSymbolicLink()
        ? `Broken symlink static/brand-palette.json: ${err.message}`
        : `Unresolvable static/brand-palette.json: ${err.message}`,
    );
    return;
  }
  if (!staticStat.isFile()) {
    errors.push('Expected regular file: static/brand-palette.json');
    return;
  }
  try {
    const staticPalette = JSON.parse(fs.readFileSync(staticReal, 'utf8'));
    for (const field of ['schemaVersion', 'designSystem', 'geometry', 'portal']) {
      if (staticPalette?.[field] !== palette?.[field]) {
        errors.push(`static/brand-palette.json ${field} mismatch (${staticPalette?.[field]} vs ${palette?.[field]})`);
      }
    }
    if (staticPalette?.bannedHexCount !== CALIBER_BANNED_HEX_LIST.length) {
      errors.push(`static/brand-palette.json bannedHexCount must be ${CALIBER_BANNED_HEX_LIST.length}`);
    }
    if (!deepEqualJson(staticPalette?.accessibility, palette?.accessibility)) {
      errors.push('static/brand-palette.json accessibility drifted from root brand-palette.json');
    }
    if (!deepEqualJson(staticPalette?.tokens, palette?.tokens)) {
      errors.push('static/brand-palette.json tokens drifted from root brand-palette.json');
    }
    if (!deepEqualJson(staticPalette?.brands, palette?.brands)) {
      errors.push('static/brand-palette.json brands drifted from root brand-palette.json');
    }
  } catch (err) {
    errors.push(`Invalid static/brand-palette.json: ${err.message}`);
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

  const checkedDarkSvgs = new Set();
  const checkedSvgColors = new Set();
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
          const text = readSvgText(realFile, rel, errors);
          if (text === null) {
            verifiedCount += 1;
            continue;
          }
          const trimmed = text.replace(/^\s*<\?xml[^>]*\?>\s*/i, '').trim();
          const rootMatch = trimmed.match(/^<svg\b([^>]*)>/i);
          if (!rootMatch || !/<\/svg>\s*$/i.test(trimmed)) {
            errors.push(`${label}: invalid SVG root/closing tag in ${rel}`);
          }
          if (entry.aria_label && rootMatch) {
            const alMatch = rootMatch[1].match(/(?:^|\s)aria-label=["']([^"']+)["']/i);
            if (!alMatch || alMatch[1] !== entry.aria_label) {
              errors.push(`${label}: missing aria-label="${entry.aria_label}" on root <svg> in ${rel}`);
            }
          }
          if (SIMPLE_ICONS_CDN_RE.test(text)) {
            errors.push(`${label}: external Simple Icons CDN reference inside ${rel}`);
          }
          if (hasUnsafeSvg(text)) {
            errors.push(`${label}: unsafe SVG construct inside ${rel}`);
          }
          const normRel = rel.split(/[\\/]/).join('/');
          const isChaos = CHAOS_ONLY_SVG_RE.test(normRel);
          const isShaft = SHAFT_ONLY_SVG_RE.test(normRel);
          const partitionRules = isChaos
            ? LOCKUP_FORBIDDEN_RGB.chaos
            : isShaft
              ? LOCKUP_FORBIDDEN_RGB.shaft
              : [];
          const bucket = isChaos ? 'Chaos* SVG' : 'SHAFT SVG';
          checkSvgCaliberColors(text, partitionRules, label, rel, bucket, errors);
          checkedSvgColors.add(`${realFile}|${isChaos ? 'c' : isShaft ? 's' : 'n'}`);
          if (!checkedDarkSvgs.has(realFile)) {
            if (checkDarkSvgNoNavySlab(normRel, text, errors)) {
              checkedDarkSvgs.add(realFile);
            }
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

  scanCaliberColors(rootDir, errors, checkedDarkSvgs, checkedSvgColors);
  verifyBrandPaletteSync(rootDir, errors);
  verifiedCount += verifyCaliberDuoFonts(rootDir, errors);
  verifiedCount += verifyCaliberDuoLockups(rootDir, errors, checkedDarkSvgs);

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
