// WS-E / #1436: WCAG AA contrast audit for the `--site-color-*` token palettes in
// src/css/custom.css and the `--b-*` dual-product token palettes in src/css/tokens.css
// governed by DESIGN_LANGUAGE.md / Caliber Design System v2.0. This is a permanent
// regression guard, not a one-off script: it parses the live light and dark palettes
// straight out of CSS (never hardcodes hex values) and audits the foreground/background
// pairs actually rendered across the site (landing hero/cards, doc chrome, search input,
// ImageViewer overlay, WhatsNewMap, and McpApplications) — replacing retired AutoBot
// widget citations removed in #1225/#1229.
//
// Thresholds follow WCAG 2.x SC 1.4.3 (text) / 1.4.11 (non-text, unused here since every
// pair below renders as real text at font sizes below the "large text" cutoff -- see each
// pair's `smallestUse` note): 4.5:1 for normal text, 3:1 for large text (>=24px, or >=18.66px
// bold) / UI components.

import {readFileSync} from 'fs';
import {fileURLToPath} from 'url';

const cssPath = fileURLToPath(new URL('../src/css/custom.css', import.meta.url));
const css = readFileSync(cssPath, 'utf8');
const tokensCssPath = fileURLToPath(new URL('../src/css/tokens.css', import.meta.url));
const tokensCss = readFileSync(tokensCssPath, 'utf8');

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

// --- Token extraction -------------------------------------------------------------------
// Pull the `:root { ... }` (light) and `:root[data-theme='dark'] { ... }` (dark) blocks out
// of custom.css by brace-matching from the selector, then read every `--site-color-<name>:
// #hex;` declaration inside. This intentionally ignores the `-rgb` companion variables
// (comma-separated triplets, not hex) since the hex declarations are the source of truth.
function extractBlock(source, selectorPattern) {
  const selectorMatch = selectorPattern.exec(source);
  assert(selectorMatch, `custom.css is missing a selector matching ${selectorPattern}`);
  const braceStart = source.indexOf('{', selectorMatch.index);
  assert(braceStart !== -1, `custom.css selector ${selectorMatch[0]} has no opening brace`);
  let depth = 0;
  for (let i = braceStart; i < source.length; i++) {
    if (source[i] === '{') depth++;
    else if (source[i] === '}') {
      depth--;
      if (depth === 0) return source.slice(braceStart + 1, i);
    }
  }
  throw new Error(`custom.css selector ${selectorMatch[0]} never closes its brace`);
}

const blockedPaletteNames = new Set(['__proto__', 'constructor', 'prototype']);

export function parsePalette(block) {
  const palette = new Map();
  const tokenPattern = /--site-color-([a-z][a-z0-9-]{0,40}):\s*(#[0-9a-fA-F]{3,8})\s*;/g;
  for (const match of block.matchAll(tokenPattern)) {
    const name = match[1];
    if (blockedPaletteNames.has(name)) continue;
    palette.set(name, match[2]);
  }
  return palette;
}

const lightBlock = extractBlock(css, /:root\s*\{/);
const darkBlock = extractBlock(css, /:root\[data-theme=(['"])dark\1\][^{]*\{/);
const lightPalette = parsePalette(lightBlock);
const darkPalette = parsePalette(darkBlock);

const requiredTokens = ['primary', 'deep', 'deep-alt', 'muted', 'on-dark'];
for (const token of requiredTokens) {
  assert(lightPalette.get(token), `light :root palette is missing --site-color-${token}`);
  assert(darkPalette.get(token), `dark :root[data-theme='dark'] palette is missing --site-color-${token}`);
}

// --- WCAG 2.x contrast math --------------------------------------------------------------
function hexToRgb(hex) {
  const normalized = hex.length === 4
    ? `#${[...hex.slice(1)].map((c) => c + c).join('')}`
    : hex;
  const value = parseInt(normalized.slice(1, 7), 16);
  return {r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255};
}

function relativeLuminance({r, g, b}) {
  const channel = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const [rl, gl, bl] = [r, g, b].map(channel);
  return 0.2126 * rl + 0.7152 * gl + 0.0722 * bl;
}

function contrastRatio(hexA, hexB) {
  const lA = relativeLuminance(hexToRgb(hexA));
  const lB = relativeLuminance(hexToRgb(hexB));
  const [lighter, darker] = lA >= lB ? [lA, lB] : [lB, lA];
  return (lighter + 0.05) / (darker + 0.05);
}

// --- Meaningful foreground/background pairs ----------------------------------------------
// Every pair below is a real (fg token, bg token) combination read directly out of the CSS
// that consumes DESIGN_LANGUAGE.md's palette (not an invented combination). `smallestUse`
// records the smallest/heaviest-weight real usage of that pair, which is what determines
// whether the WCAG "large text" 3:1 allowance applies (>=24px normal, or >=18.66px bold) --
// every pair here renders below that cutoff at its smallest use, so all are held to 4.5:1.
// `themes` (optional) restricts a pair to the theme(s) where a selector actually renders it;
// omit it when the same selector/token combination is real in both themes.
const pairs = [
  {
    name: 'on-dark text / deep background',
    fg: 'on-dark',
    bg: 'deep',
    size: 'normal',
    citation: 'src/components/ImageViewer.module.css:1,7-8 (.loading color=on-dark, bg=rgba(deep-rgb, 0.94))',
    smallestUse: 'ImageViewer .loading overlay text at inherited label/body size (<= 16px)',
  },
  {
    name: 'on-dark text / deep-alt background',
    fg: 'on-dark',
    bg: 'deep-alt',
    size: 'normal',
    citation:
      'src/css/custom.css:42,47,122,127 (--site-color-deep-alt / --site-color-on-dark surface pair); ' +
      "src/css/custom.css:489-491 ([data-theme='dark'] input[aria-label='Search'] sets foreground color=on-dark; background is inherited)",
    smallestUse: 'Dark-theme local search input text at --ifm-font-size-base (~14-16px), regular weight',
  },
  {
    name: 'muted text / deep background',
    fg: 'muted',
    bg: 'deep',
    size: 'normal',
    citation:
      'src/css/custom.css:41,45,121,125 (--site-color-muted / --site-color-deep surface pair); ' +
      "src/css/custom.css:493-495 ([data-theme='dark'] input[aria-label='Search']::placeholder sets foreground color=muted; background is inherited)",
    smallestUse: 'Dark-theme search placeholder text (~14px), regular weight',
  },
  {
    name: 'deep-alt text / muted background',
    fg: 'deep-alt',
    bg: 'muted',
    size: 'normal',
    citation:
      "src/components/DocSnippets/McpApplications.module.css:75-77 ([data-theme='dark'] .icon bg=muted, color=deep-alt); " +
      'src/css/custom.css:42,45,122,125 (--site-color-muted / --site-color-deep-alt)',
    smallestUse: 'McpApplications dark-theme .icon glyph/badge at --site-font-body (~16.8px)',
  },
  {
    name: 'on-dark text / primary background',
    fg: 'on-dark',
    bg: 'primary',
    size: 'normal',
    themes: ['light'],
    citation:
      'src/components/WhatsNewMap/styles.module.css:4,6 (.activeFilter and .empty button bg=primary, color=on-dark, light theme; ' +
      'dark theme overrides button text to var(--site-color-deep) on line 7)',
    smallestUse: 'WhatsNewMap filter chip / empty-state button label (~14-16px), medium/bold weight',
  },
];

const thresholds = {normal: 4.5, large: 3};

function auditPalette(themeName, palette) {
  const rows = [];
  for (const pair of pairs) {
    if (pair.themes && !pair.themes.includes(themeName)) continue;
    const fgHex = palette.get(pair.fg);
    const bgHex = palette.get(pair.bg);
    const ratio = contrastRatio(fgHex, bgHex);
    const threshold = thresholds[pair.size];
    rows.push({
      theme: themeName,
      pair: pair.name,
      fgHex,
      bgHex,
      ratio,
      threshold,
      pass: ratio >= threshold,
      smallestUse: pair.smallestUse,
    });
  }
  return rows;
}

const allRows = [...auditPalette('light', lightPalette), ...auditPalette('dark', darkPalette)];

// --- Known, proven-infeasible failures ----------------------------------------------------
// Empty as of #832: the 3 pairs formerly tracked here (light primary/deep-alt, light
// primary/deep, dark on-dark/primary) could not reach WCAG AA by adjusting `--site-color-*`
// VALUES alone -- see PR #831 / issue #832 for the original mathematical proof. The resolution
// was the design decision #832 called for: repoint the affected selectors to a different,
// already-passing token instead of tuning the palette (see the `pairs` citations above for
// exactly which selectors moved and to what). Kept as a `Set` (not deleted) so the staleness
// guard below still runs and a future regression can't silently reintroduce an allowlisted
// failure without this guard catching it.
const knownLimitations = new Set([]);

// --- Report the full audit table (always -- passing or failing) --------------------------
console.log('WCAG contrast audit -- DESIGN_LANGUAGE.md --site-color-* palettes\n');
const header = ['theme', 'pair', 'fg', 'bg', 'ratio', 'threshold', 'result'];
const widths = [6, 34, 9, 9, 7, 9, 6];
console.log(header.map((h, i) => h.padEnd(widths[i])).join(' | '));
console.log(widths.map((w) => '-'.repeat(w)).join('-|-'));
for (const row of allRows) {
  const key = `${row.theme}|${row.pair}`;
  const isKnownLimitation = !row.pass && knownLimitations.has(key);
  const cells = [
    row.theme,
    row.pair,
    row.fgHex,
    row.bgHex,
    `${row.ratio.toFixed(2)}:1`,
    `${row.threshold}:1`,
    row.pass ? 'PASS' : isKnownLimitation ? 'FAIL*' : 'FAIL',
  ];
  console.log(cells.map((c, i) => String(c).padEnd(widths[i])).join(' | '));
}
console.log(
  '\n* FAIL rows marked with an asterisk are tracked, proven-infeasible-via-token-value known\n' +
    '  limitations (see the comment above `knownLimitations`) and do not fail this test; every\n' +
    '  other pair is a hard gate.\n',
);

const unexpectedFailures = allRows.filter((row) => !row.pass && !knownLimitations.has(`${row.theme}|${row.pair}`));
if (unexpectedFailures.length > 0) {
  for (const row of unexpectedFailures) {
    console.error(
      `FAIL [${row.theme}] ${row.pair}: ${row.fgHex} on ${row.bgHex} = ${row.ratio.toFixed(2)}:1, ` +
        `needs >= ${row.threshold}:1 (smallest real use: ${row.smallestUse})`,
    );
  }
}

assert(
  unexpectedFailures.length === 0,
  `${unexpectedFailures.length} of ${allRows.length} --site-color-* contrast pair(s) failed WCAG AA outside the ` +
    'known-limitations allowlist -- see FAIL lines above.',
);

// Guard the allowlist itself: if a "known limitation" pair starts passing (e.g. a future,
// real token fix lands), the allowlist entry is now stale and must be removed, not left as
// dead weight silently masking a would-be-caught regression.
const staleAllowlistEntries = [...knownLimitations].filter(
  (key) => !allRows.some((row) => `${row.theme}|${row.pair}` === key && !row.pass),
);
assert(
  staleAllowlistEntries.length === 0,
  `knownLimitations has stale entries that now pass WCAG AA -- remove them: ${staleAllowlistEntries.join(', ')}`,
);

const passCount = allRows.filter((row) => row.pass).length;
console.log(
  `${passCount} of ${allRows.length} --site-color-* contrast pairs meet WCAG AA; ` +
    `${knownLimitations.size} pair(s) are tracked known limitations (see comment above).`,
);

// --- `--b-*` dual-product token audit (src/css/tokens.css, #1436) -------------------------
export function parseBrandTokens(block) {
  const palette = new Map();
  const tokenPattern = /--b-([a-z][a-z0-9-]{0,40}):\s*(#[0-9a-fA-F]{3,8})\s*;/g;
  for (const match of block.matchAll(tokenPattern)) {
    const name = match[1];
    if (blockedPaletteNames.has(name)) continue;
    palette.set(name, match[2]);
  }
  return palette;
}

const brandScopes = [
  { name: 'light:chaos', selector: /:root,\[data-theme='light'\],html\.plugin-id-chaos:not\(\[data-theme='dark'\]\)/ },
  { name: 'light:shaft', selector: /html\.plugin-id-shaft:not\(\[data-theme='dark'\]\)/ },
  { name: 'dark:chaos', selector: /\n\[data-theme='dark'\],html\.plugin-id-chaos\[data-theme='dark'\]/ },
  { name: 'dark:shaft', selector: /\nhtml\.plugin-id-shaft\[data-theme='dark'\]/ },
];

const brandPairs = [
  { name: '--b-fg / --b-void', fg: 'fg', bg: 'void', size: 'normal' },
  { name: '--b-fg / --b-surf', fg: 'fg', bg: 'surf', size: 'normal' },
  { name: '--b-muted / --b-void', fg: 'muted', bg: 'void', size: 'normal' },
  { name: '--b-muted / --b-surf', fg: 'muted', bg: 'surf', size: 'normal' },
  { name: '--b-accent / --b-void', fg: 'accent', bg: 'void', size: 'normal' },
  { name: '--b-on-accent / --b-accent', fg: 'on-accent', bg: 'accent', size: 'normal' },
  { name: '--b-pass / --b-void', fg: 'pass', bg: 'void', size: 'normal' },
];

const brandRows = [];
for (const scope of brandScopes) {
  const palette = parseBrandTokens(extractBlock(tokensCss, scope.selector));
  for (const token of ['void', 'surf', 'fg', 'muted', 'accent', 'on-accent', 'pass']) {
    assert(palette.get(token), `tokens.css scope ${scope.name} is missing --b-${token}`);
  }
  for (const pair of brandPairs) {
    const fgHex = palette.get(pair.fg);
    const bgHex = palette.get(pair.bg);
    const ratio = contrastRatio(fgHex, bgHex);
    const threshold = thresholds[pair.size];
    brandRows.push({
      scope: scope.name,
      pair: pair.name,
      fgHex,
      bgHex,
      ratio,
      threshold,
      pass: ratio >= threshold,
    });
  }
}

console.log('\nWCAG contrast audit -- tokens.css --b-* palettes\n');
for (const row of brandRows) {
  console.log(
    `${row.scope.padEnd(12)} | ${row.pair.padEnd(26)} | ${row.fgHex.padEnd(8)} | ${row.bgHex.padEnd(8)} | ` +
      `${row.ratio.toFixed(2).padStart(5)}:1 | ${row.pass ? 'PASS' : 'FAIL'}`,
  );
}
const brandFailures = brandRows.filter((row) => !row.pass);
assert(
  brandFailures.length === 0,
  `${brandFailures.length} of ${brandRows.length} --b-* contrast pair(s) failed WCAG AA: ` +
    brandFailures.map((r) => `[${r.scope}] ${r.pair} (${r.fgHex}/${r.bgHex} = ${r.ratio.toFixed(2)}:1)`).join(', '),
);
console.log(`\n${brandRows.length} of ${brandRows.length} --b-* contrast pairs meet WCAG AA.`);

// --- Caliber v2.1 docs kit SC 1.4.11 & AA audit (src/css/caliber-v21-docs-kit.css, #1515) ---
const caliberKitCss = readFileSync(
  fileURLToPath(new URL('../src/css/caliber-v21-docs-kit.css', import.meta.url)),
  'utf8',
);

function parseCaliberTokens(block) {
  const palette = new Map();
  for (const match of block.matchAll(/--cal-v21-([a-z0-9-]+):\s*(#[0-9a-fA-F]{3,8})\s*;/g)) {
    if (blockedPaletteNames.has(match[1])) continue;
    palette.set(match[1], match[2]);
  }
  return palette;
}

const calLight = parseCaliberTokens(extractBlock(caliberKitCss, /:root,\s*\[data-theme='light'\]\s*\{/));
const calDark = parseCaliberTokens(extractBlock(caliberKitCss, /\[data-theme='dark'\]\s*\{/));

assert(calDark.get('l0')?.toUpperCase() === '#0F172A', 'Caliber v2.1 dark canvas must be #0F172A');
assert(calDark.get('border')?.toUpperCase() === '#64748B', 'Caliber v2.1 dark border must be #64748B');
assert(calDark.get('cta')?.toUpperCase() === '#C4162A', 'Caliber v2.1 dark CTA fill must be #C4162A');
assert(calDark.get('cta-ink')?.toUpperCase() === '#FFFFFF', 'Caliber v2.1 dark CTA ink must be #FFFFFF');

const calChecks = [
  ['dark:cal-v21 border/l0 (SC 1.4.11)', calDark.get('border'), calDark.get('l0'), 3.0],
  ['dark:cal-v21 border/l1 (SC 1.4.11)', calDark.get('border'), calDark.get('l1'), 3.0],
  ['dark:cal-v21 border/l2 (SC 1.4.11)', calDark.get('border'), calDark.get('l2'), 3.0],
  ['dark:cal-v21 cta-ink/cta (AA)', calDark.get('cta-ink'), calDark.get('cta'), 4.5],
  ['dark:cal-v21 ink/l0 (AA)', calDark.get('ink'), calDark.get('l0'), 4.5],
  ['dark:cal-v21 ink/l1 (AA)', calDark.get('ink'), calDark.get('l1'), 4.5],
  ['dark:cal-v21 ink/l2 (AA)', calDark.get('ink'), calDark.get('l2'), 4.5],
  ['dark:cal-v21 muted/l0 (AA)', calDark.get('muted'), calDark.get('l0'), 4.5],
  ['dark:cal-v21 muted/l1 (AA)', calDark.get('muted'), calDark.get('l1'), 4.5],
  ['dark:cal-v21 muted/l2 (AA)', calDark.get('muted'), calDark.get('l2'), 4.5],
  ['light:cal-v21 border/l0 (SC 1.4.11)', calLight.get('border'), calLight.get('l0'), 3.0],
  ['light:cal-v21 border/l1 (SC 1.4.11)', calLight.get('border'), calLight.get('l1'), 3.0],
  ['light:cal-v21 cta-ink/cta (AA)', calLight.get('cta-ink'), calLight.get('cta'), 4.5],
  ['light:cal-v21 ink/l0 (AA)', calLight.get('ink'), calLight.get('l0'), 4.5],
  ['light:cal-v21 muted/l0 (AA)', calLight.get('muted'), calLight.get('l0'), 4.5],
];

for (const [label, fgHex, bgHex, threshold] of calChecks) {
  assert(fgHex && bgHex, `Missing Caliber v2.1 token for ${label}`);
  const ratio = contrastRatio(fgHex, bgHex);
  assert(
    ratio >= threshold,
    `Caliber v2.1 contrast failure [${label}]: ${fgHex} on ${bgHex} = ${ratio.toFixed(2)}:1 (needs >= ${threshold}:1)`,
  );
}
console.log(`${calChecks.length} of ${calChecks.length} Caliber v2.1 docs-kit contrast pairs meet WCAG 2.2 AA / SC 1.4.11.`);

// Verify BenchmarkExplorer dark-mode SC 1.4.11 overrides (#64748b >= 3.0:1 on #1E293B, #cbd5e1 SHAFT bars >= 3.0:1)
const benchCss = readFileSync(
  fileURLToPath(new URL('../src/components/BenchmarkExplorer/BenchmarkExplorer.module.css', import.meta.url)),
  'utf8',
);
assert(
  /:global\(\[data-theme='dark'\]\)[^{]*\.noticeBanner[^{]*\{[^}]*border-color:\s*#64748b/i.test(benchCss),
  'BenchmarkExplorer dark-mode .noticeBanner must use #64748b border (>= 3.0:1 SC 1.4.11), keeping #C4162A fill-only',
);
assert(contrastRatio('#64748B', '#1E293B') >= 3.0, '#64748B on #1E293B must pass SC 1.4.11 >= 3.0:1');
assert(contrastRatio('#CBD5E1', '#1E293B') >= 3.0, '#CBD5E1 SHAFT bar on #1E293B must pass SC 1.4.11 >= 3.0:1');
assert(
  /:global\(\[data-theme='dark'\]\)\s*\.barOther\s*\{\s*fill:\s*#94a3b8/i.test(benchCss),
  'BenchmarkExplorer dark-mode .barOther must use #94a3b8 (>= 3.0:1 SC 1.4.11 over composited 12% white track)',
);
// Composited track: #FFFFFF at 12% opacity over #1E293B = #394353 (rgb(57, 67, 83))
assert(
  contrastRatio('#94A3B8', '#394353') >= 3.0,
  '#94A3B8 .barOther over composited dark track #394353 must pass SC 1.4.11 >= 3.0:1',
);
assert(
  contrastRatio('#CBD5E1', '#394353') >= 3.0,
  '#CBD5E1 .barShaft over composited dark track #394353 must pass SC 1.4.11 >= 3.0:1',
);
