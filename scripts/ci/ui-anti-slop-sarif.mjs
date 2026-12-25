#!/usr/bin/env node
/**
 * Zero-LLM 63-rule SARIF v2.1.0 anti-slop UI & documentation static gate (#1386 / RDW9-DOC-E1).
 *
 * Enforces Caliber v2.0 design tokens, zero-CLS vector/Lottie sandboxing,
 * WCAG 2.2 AA contrast/motion/reflow invariants, anti-slop prose rules, and
 * portal security hygiene with zero third-party dependencies.
 *
 * Usage:
 *   node scripts/ci/ui-anti-slop-sarif.mjs --check [--sarif <path>] [--json] [--root <dir>]
 *   node scripts/ci/ui-anti-slop-sarif.mjs --list-rules
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const DEFAULT_ROOT = path.resolve(__dirname, '..', '..');

export const RULES = Object.freeze([
  // 1. Caliber v2.0 Brand & Token Governance (AS-001..AS-012)
  { id: 'AS-001', priority: 'P0', level: 'error', title: 'Retired dark canvas hex #06080D forbidden (use Caliber v2.0 #0F172A)' },
  { id: 'AS-002', priority: 'P0', level: 'error', title: 'Retired surface hex #10141C forbidden (use Caliber v2.0 #1E293B)' },
  { id: 'AS-003', priority: 'P0', level: 'error', title: 'Retired accent hex #FF3B4D forbidden (use Caliber v2.0 #C4162A / #FB7185)' },
  { id: 'AS-004', priority: 'P0', level: 'error', title: 'Retired theme identifier quantum-mandate forbidden in portal code/assets' },
  { id: 'AS-005', priority: 'P0', level: 'error', title: 'Retired identifier shaft-monochrome forbidden in portal code/assets' },
  { id: 'AS-006', priority: 'P1', level: 'error', title: 'src/css/tokens.css must stay strictly under 3,072 bytes' },
  { id: 'AS-007', priority: 'P1', level: 'error', title: 'src/css/tokens.css must declare required Caliber v2.0 --b-* tokens' },
  { id: 'AS-008', priority: 'P0', level: 'error', title: 'static/img/brand/brand-manifest.json must exist with stand_ins_allowed: false' },
  { id: 'AS-009', priority: 'P0', level: 'error', title: 'External Simple Icons CDN references forbidden' },
  { id: 'AS-010', priority: 'P1', level: 'error', title: 'Unpinned external JS/CSS CDN script URLs without @semver forbidden in source' },
  { id: 'AS-011', priority: 'P0', level: 'error', title: 'Non-OSI GSAP animation library bundling forbidden' },
  { id: 'AS-012', priority: 'P1', level: 'error', title: 'DESIGN.md hierarchical Caliber v2.0 token contract must exist' },

  // 2. Vector, Lottie & Zero-CLS Media Hygiene (AS-013..AS-024)
  { id: 'AS-013', priority: 'P0', level: 'error', title: 'Lottie runExpressions: true forbidden (must sandbox with runExpressions: false)' },
  { id: 'AS-014', priority: 'P0', level: 'error', title: 'External unpinned Lottie CDN script URLs forbidden' },
  { id: 'AS-015', priority: 'P0', level: 'error', title: 'SVG <script> elements strictly forbidden' },
  { id: 'AS-016', priority: 'P0', level: 'error', title: 'SVG inline on* event handler attributes strictly forbidden' },
  { id: 'AS-017', priority: 'P0', level: 'error', title: 'SVG <foreignObject> elements strictly forbidden' },
  { id: 'AS-018', priority: 'P0', level: 'error', title: 'SVG javascript: or data:text/html executable URIs forbidden' },
  { id: 'AS-019', priority: 'P1', level: 'error', title: 'Non-manifest static SVG missing explicit viewBox attribute' },
  { id: 'AS-020', priority: 'P1', level: 'error', title: 'Non-manifest static SVG missing explicit width attribute' },
  { id: 'AS-021', priority: 'P1', level: 'error', title: 'Non-manifest static SVG missing explicit height attribute' },
  { id: 'AS-022', priority: 'P1', level: 'error', title: 'Markdown image missing descriptive alt text' },
  { id: 'AS-023', priority: 'P2', level: 'warning', title: 'Markdown image uses generic alt text (image/screenshot/img)' },
  { id: 'AS-024', priority: 'P1', level: 'error', title: 'Homepage video must keep preload="none" and WebVTT captions track' },

  // 3. Accessibility, Contrast, Motion & Reflow (AS-025..AS-038)
  { id: 'AS-025', priority: 'P1', level: 'error', title: 'Global stylesheet must declare prefers-reduced-motion collapse guard' },
  { id: 'AS-026', priority: 'P1', level: 'error', title: 'Homepage stylesheet must not declare infinite CSS animations' },
  { id: 'AS-027', priority: 'P1', level: 'error', title: 'tokens.css must retain 2.75rem (44px) minimum touch-target rule' },
  { id: 'AS-028', priority: 'P1', level: 'error', title: 'tokens.css must bind .theme-last-updated to var(--b-muted)' },
  { id: 'AS-029', priority: 'P1', level: 'error', title: 'Markdown document skips heading levels (e.g. H1 -> H3)' },
  { id: 'AS-030', priority: 'P1', level: 'error', title: 'Markdown document declares multiple H1 headings' },
  { id: 'AS-031', priority: 'P1', level: 'error', title: 'Viewport meta must not disable zoom (user-scalable=no / maximum-scale=1)' },
  { id: 'AS-032', priority: 'P2', level: 'warning', title: 'CSS outline: none without focus-visible replacement degrades keyboard visibility' },
  { id: 'AS-033', priority: 'P1', level: 'error', title: 'Global stylesheet must guard horizontal overflow with overflow-x: clip' },
  { id: 'AS-034', priority: 'P1', level: 'error', title: 'Global stylesheet must preserve scroll-margin-top anchor clearance' },
  { id: 'AS-035', priority: 'P1', level: 'error', title: 'Global stylesheet must cap running prose measure (max-width: 75ch)' },
  { id: 'AS-036', priority: 'P1', level: 'error', title: 'docusaurus.config.js must register rehypeTableRegion for accessible table scroll' },
  { id: 'AS-037', priority: 'P2', level: 'warning', title: 'Color-only status dot without accessible text or aria-label' },
  { id: 'AS-038', priority: 'P2', level: 'warning', title: 'Undisclosable chip/badge/pill/tag truncation without full disclosure mechanism' },

  // 4. Documentation Anti-Slop & Prose Hygiene (AS-039..AS-052)
  { id: 'AS-039', priority: 'P1', level: 'error', title: 'Inflated AI-slop praise word (seamless/robust/comprehensive/leverage/essential)' },
  { id: 'AS-040', priority: 'P2', level: 'warning', title: 'Generic AI hype filler (delve/tapestry/game-changer/revolutionary/unleash/supercharge)' },
  { id: 'AS-041', priority: 'P1', level: 'error', title: 'Unfinished Work In Progress placeholder in public documentation' },
  { id: 'AS-042', priority: 'P1', level: 'error', title: 'Emoji character in public documentation heading' },
  { id: 'AS-043', priority: 'P1', level: 'error', title: 'Non-descriptive bare link text (here/click here/this/link)' },
  { id: 'AS-044', priority: 'P1', level: 'error', title: 'Legacy :::caution admonition must be migrated to :::warning' },
  { id: 'AS-045', priority: 'P1', level: 'error', title: 'Unsupported Docusaurus admonition type (allowed: tip, note, info, warning, danger)' },
  { id: 'AS-046', priority: 'P1', level: 'error', title: 'Unbalanced fenced code block delimiter in documentation' },
  { id: 'AS-047', priority: 'P2', level: 'warning', title: 'Excessive em-dash density (> 40 em dashes per doc outside tables)' },
  { id: 'AS-048', priority: 'P1', level: 'error', title: 'Standalone inline dot-separated navigation line outside ## Related' },
  { id: 'AS-049', priority: 'P1', level: 'error', title: 'Public doc missing non-empty YAML frontmatter description' },
  { id: 'AS-050', priority: 'P0', level: 'error', title: 'Retired SHAFT_ENGINE master branch or archived repo link detected' },
  { id: 'AS-051', priority: 'P0', level: 'error', title: 'Private personal repo leakage (mohabmohie/chaos-cut or mohabmohie/video-producer)' },
  { id: 'AS-052', priority: 'P1', level: 'error', title: 'Unmeasured SEO/AI ranking guarantee claim detected' },

  // 5. Structural, Security & Determinism Guards (AS-053..AS-063)
  { id: 'AS-053', priority: 'P0', level: 'error', title: 'Unsafe eval() or new Function() execution in portal source' },
  { id: 'AS-054', priority: 'P0', level: 'error', title: 'Unsafe document.write() call in portal source' },
  { id: 'AS-055', priority: 'P0', level: 'error', title: 'Hardcoded secret or private key material detected' },
  { id: 'AS-056', priority: 'P0', level: 'error', title: 'Hardcoded local workstation path (/Users/ or /home/<user>) leaked in public docs' },
  { id: 'AS-057', priority: 'P1', level: 'error', title: 'docusaurus.config.js must set baseUrlIssueBanner: false' },
  { id: 'AS-058', priority: 'P1', level: 'error', title: 'docusaurus.config.js must set onBrokenLinks: "throw"' },
  { id: 'AS-059', priority: 'P1', level: 'error', title: 'docusaurus.config.js must set respectPrefersColorScheme: true' },
  { id: 'AS-060', priority: 'P0', level: 'error', title: 'static/_headers must enforce X-Content-Type-Options: nosniff' },
  { id: 'AS-061', priority: 'P0', level: 'error', title: 'static/_headers must enforce frame-ancestors none CSP directive' },
  { id: 'AS-062', priority: 'P1', level: 'error', title: 'static/robots.txt must declare canonical Sitemap: https://docs.automatest.org/sitemap.xml' },
  { id: 'AS-063', priority: 'P2', level: 'warning', title: 'Full Font Awesome icon library registration (library.add(fas/fab)) bloats bundle' },
]);

if (RULES.length !== 63) {
  throw new Error(`Expected exactly 63 anti-slop rules, got ${RULES.length}`);
}

const RULE_MAP = new Map(RULES.map((r) => [r.id, r]));
const EXCLUDED_DIRS = new Set(['node_modules', '.git', 'build', '.docusaurus', 'archive', 'superpowers']);
const MANIFEST_SVG_PREFIXES = ['img/brand/', 'img/mcp-clients/'];
const ALLOWED_LOCAL_PATHS = new Set(['/home/runner/work/data/file.txt']);

const RETIRED_TOKEN_CHECKS = [
  ['AS-001', /#06080[dD]\b/g],
  ['AS-002', /#10141[cC]\b/g],
  ['AS-003', /#ff3b4d\b/gi],
  ['AS-004', /\bquantum-mandate\b/gi],
  ['AS-005', /\bshaft-monochrome\b/gi],
];

function walkFiles(dir, exts, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (EXCLUDED_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, exts, out);
    } else if (entry.isFile() && (!exts || exts.has(path.extname(entry.name).toLowerCase()))) {
      out.push(full);
    }
  }
  return out;
}

function lineOf(text, index) {
  return text.slice(0, Math.max(0, index)).split('\n').length;
}

function stepFenceState(line, fence) {
  const m = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
  if (!m) return { fence, toggled: false };
  const marker = m[1];
  const rest = m[2];
  const ch = marker[0];
  const len = marker.length;
  if (!fence) {
    if (ch === '`' && rest.includes('`')) return { fence: null, toggled: false };
    return { fence: { ch, len }, toggled: true };
  }
  if (ch === fence.ch && len >= fence.len && /^\s*$/.test(rest)) {
    return { fence: null, toggled: true };
  }
  return { fence, toggled: false };
}

function parseFencesAndProse(md) {
  const lines = md.split('\n');
  const proseLines = [];
  let fence = null;
  let openFenceLine = 1;
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const wasOpen = Boolean(fence);
    const step = stepFenceState(line, fence);
    fence = step.fence;
    if (!wasOpen && fence) openFenceLine = i + 1;
    if (step.toggled || fence) {
      proseLines.push('');
    } else {
      proseLines.push(line);
    }
  }
  return {
    prose: proseLines.join('\n'),
    unbalancedFenceLine: fence ? openFenceLine : 0,
  };
}

function blankTables(md) {
  return md
    .split('\n')
    .map((ln) => (/^\s*\|.*\|\s*$/.test(ln) ? ln.replace(/[^\n]/g, ' ') : ln))
    .join('\n');
}

function addFinding(findings, ruleId, file, line, message) {
  const rule = RULE_MAP.get(ruleId);
  if (!rule) throw new Error(`Unknown rule ID: ${ruleId}`);
  findings.push({
    ruleId,
    priority: rule.priority,
    level: rule.level,
    file: file.replace(/\\/g, '/'),
    line: Math.max(1, line || 1),
    message,
  });
}

function scanAllMatches(findings, ruleId, re, text, relPath, formatMsg) {
  const globalRe = re.global ? re : new RegExp(re.source, `${re.flags}g`);
  globalRe.lastIndex = 0;
  let m;
  while ((m = globalRe.exec(text)) !== null) {
    addFinding(
      findings,
      ruleId,
      relPath,
      lineOf(text, m.index),
      formatMsg ? formatMsg(m) : `${RULE_MAP.get(ruleId).title} (${m[0]}).`,
    );
    if (m[0].length === 0) globalRe.lastIndex += 1;
  }
}

function isUnpinnedCdnUrl(url) {
  if (/^https?:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/[^/]+\/(?:latest|[^0-9])/i.test(url)) {
    return true;
  }
  const npmCdn = url.match(/^https?:\/\/(?:unpkg\.com|cdn\.jsdelivr\.net\/npm)\/((?:@[^/\s"'`]+\/)?[^/@\s"'`]+)(?:@([^/\s"'`]+))?/i);
  if (!npmCdn) return false;
  const version = npmCdn[2] || '';
  return !/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(version);
}

export function runAntiSlopAudit(rootDir = DEFAULT_ROOT) {
  const findings = [];
  const rel = (p) => path.relative(rootDir, p).replace(/\\/g, '/');

  // --- Global contract checks (all fail closed when required artifacts are absent) ---
  const tokensPath = path.join(rootDir, 'src', 'css', 'tokens.css');
  if (fs.existsSync(tokensPath)) {
    const tokens = fs.readFileSync(tokensPath, 'utf8');
    const bytes = Buffer.byteLength(tokens, 'utf8');
    if (bytes >= 3072) {
      addFinding(findings, 'AS-006', 'src/css/tokens.css', 1, `tokens.css is ${bytes} bytes (limit < 3,072 bytes).`);
    }
    for (const reqTok of ['--b-void', '--b-surf', '--b-fg', '--b-muted', '--b-accent', '--b-on-accent', '--b-pass', '--b-line']) {
      if (!tokens.includes(reqTok)) {
        addFinding(findings, 'AS-007', 'src/css/tokens.css', 1, `Missing required Caliber v2.0 token ${reqTok}.`);
      }
    }
    if (!tokens.includes('2.75rem')) {
      addFinding(findings, 'AS-027', 'src/css/tokens.css', 1, 'Missing minimum 2.75rem touch-target rule.');
    }
    if (!/\.theme-last-updated\s*\{[^}]*var\(--b-muted\)/.test(tokens)) {
      addFinding(findings, 'AS-028', 'src/css/tokens.css', 1, '.theme-last-updated must use var(--b-muted).');
    }
  } else {
    addFinding(findings, 'AS-007', 'src/css/tokens.css', 1, 'Missing src/css/tokens.css.');
  }

  const manifestPath = path.join(rootDir, 'static', 'img', 'brand', 'brand-manifest.json');
  if (!fs.existsSync(manifestPath)) {
    addFinding(findings, 'AS-008', 'static/img/brand/brand-manifest.json', 1, 'Missing brand-manifest.json.');
  } else {
    try {
      const m = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      if (m.stand_ins_allowed !== false) {
        addFinding(findings, 'AS-008', 'static/img/brand/brand-manifest.json', 1, 'brand-manifest.json must set stand_ins_allowed: false.');
      }
    } catch (err) {
      addFinding(findings, 'AS-008', 'static/img/brand/brand-manifest.json', 1, `Invalid JSON: ${err.message}`);
    }
  }

  const designMdPath = path.join(rootDir, 'DESIGN.md');
  if (!fs.existsSync(designMdPath)) {
    addFinding(findings, 'AS-012', 'DESIGN.md', 1, 'Missing root DESIGN.md hierarchical Caliber v2.0 token contract.');
  } else {
    const designTxt = fs.readFileSync(designMdPath, 'utf8');
    if (!/Caliber v2\.0/i.test(designTxt)) {
      addFinding(findings, 'AS-012', 'DESIGN.md', 1, 'DESIGN.md must anchor to Caliber v2.0.');
    }
  }

  const customCssPath = path.join(rootDir, 'src', 'css', 'custom.css');
  if (!fs.existsSync(customCssPath)) {
    addFinding(findings, 'AS-025', 'src/css/custom.css', 1, 'Missing required global stylesheet src/css/custom.css.');
  } else {
    const customCss = fs.readFileSync(customCssPath, 'utf8');
    if (!/prefers-reduced-motion\s*:\s*reduce/.test(customCss)) {
      addFinding(findings, 'AS-025', 'src/css/custom.css', 1, 'Missing prefers-reduced-motion: reduce rule.');
    }
    if (!/overflow-x\s*:\s*clip/.test(customCss)) {
      addFinding(findings, 'AS-033', 'src/css/custom.css', 1, 'Missing overflow-x: clip horizontal reflow guard.');
    }
    if (!/scroll-margin-top\s*:/.test(customCss)) {
      addFinding(findings, 'AS-034', 'src/css/custom.css', 1, 'Missing scroll-margin-top anchor clearance rule.');
    }
    if (!/max-width\s*:\s*75ch/.test(customCss)) {
      addFinding(findings, 'AS-035', 'src/css/custom.css', 1, 'Missing 75ch prose measure cap.');
    }
  }

  const indexCssPath = path.join(rootDir, 'src', 'pages', 'index.module.css');
  if (fs.existsSync(indexCssPath)) {
    const idxCss = fs.readFileSync(indexCssPath, 'utf8');
    scanAllMatches(findings, 'AS-026', /\binfinite\b/g, idxCss, 'src/pages/index.module.css', () => 'Homepage CSS contains infinite animation.');
  }

  const indexTsxPath = path.join(rootDir, 'src', 'pages', 'index.tsx');
  if (fs.existsSync(indexTsxPath)) {
    const idxTsx = fs.readFileSync(indexTsxPath, 'utf8');
    if (idxTsx.includes('<video') && (!idxTsx.includes('preload="none"') || !idxTsx.includes('kind="captions"'))) {
      addFinding(findings, 'AS-024', 'src/pages/index.tsx', 1, 'Homepage <video> must include preload="none" and kind="captions".');
    }
  }

  const configPath = path.join(rootDir, 'docusaurus.config.js');
  if (!fs.existsSync(configPath)) {
    addFinding(findings, 'AS-058', 'docusaurus.config.js', 1, 'Missing required docusaurus.config.js.');
  } else {
    const cfg = fs.readFileSync(configPath, 'utf8');
    if (!cfg.includes('rehypeTableRegion')) {
      addFinding(findings, 'AS-036', 'docusaurus.config.js', 1, 'Missing rehypeTableRegion plugin.');
    }
    if (!cfg.includes('baseUrlIssueBanner: false')) {
      addFinding(findings, 'AS-057', 'docusaurus.config.js', 1, 'docusaurus.config.js must set baseUrlIssueBanner: false.');
    }
    if (!/onBrokenLinks:\s*['"]throw['"]/.test(cfg)) {
      addFinding(findings, 'AS-058', 'docusaurus.config.js', 1, 'docusaurus.config.js must set onBrokenLinks: "throw".');
    }
    if (!cfg.includes('respectPrefersColorScheme: true')) {
      addFinding(findings, 'AS-059', 'docusaurus.config.js', 1, 'docusaurus.config.js must set respectPrefersColorScheme: true.');
    }
  }

  const headersPath = path.join(rootDir, 'static', '_headers');
  if (!fs.existsSync(headersPath)) {
    addFinding(findings, 'AS-060', 'static/_headers', 1, 'Missing required static/_headers security header policy.');
  } else {
    const hdrs = fs.readFileSync(headersPath, 'utf8');
    if (!/X-Content-Type-Options:\s*nosniff/i.test(hdrs)) {
      addFinding(findings, 'AS-060', 'static/_headers', 1, 'Missing X-Content-Type-Options: nosniff.');
    }
    if (!/frame-ancestors\s+'none'/i.test(hdrs)) {
      addFinding(findings, 'AS-061', 'static/_headers', 1, "Missing frame-ancestors 'none' in CSP.");
    }
  }

  const robotsPath = path.join(rootDir, 'static', 'robots.txt');
  if (!fs.existsSync(robotsPath)) {
    addFinding(findings, 'AS-062', 'static/robots.txt', 1, 'Missing required static/robots.txt.');
  } else {
    const robots = fs.readFileSync(robotsPath, 'utf8');
    if (!robots.includes('Sitemap: https://docs.automatest.org/sitemap.xml')) {
      addFinding(findings, 'AS-062', 'static/robots.txt', 1, 'robots.txt missing canonical Sitemap declaration.');
    }
  }

  // package.json GSAP dependency firewall (AS-011)
  const pkgPath = path.join(rootDir, 'package.json');
  if (fs.existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      for (const sec of ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies']) {
        const deps = pkg?.[sec];
        if (deps && typeof deps === 'object' && Object.keys(deps).some((k) => /^gsap(?:$|\/|-)/i.test(k))) {
          addFinding(findings, 'AS-011', 'package.json', 1, `Non-OSI GSAP dependency declared in ${sec}.`);
        }
      }
    } catch {
      // Malformed package.json fails separately in build/install.
    }
  }

  // --- Scan source code & stylesheets (src/, functions/, worker/, DESIGN.md, docusaurus.config.js) ---
  const codeFiles = [
    ...walkFiles(path.join(rootDir, 'src'), new Set(['.js', '.jsx', '.ts', '.tsx', '.css'])),
    ...walkFiles(path.join(rootDir, 'functions'), new Set(['.js', '.mjs'])),
    ...walkFiles(path.join(rootDir, 'worker'), new Set(['.js', '.mjs'])),
  ];
  if (fs.existsSync(configPath)) codeFiles.push(configPath);
  if (fs.existsSync(designMdPath)) codeFiles.push(designMdPath);

  const simpleIconsRe = /(?:cdn\.)?simpleicons\.org|(?:raw\.githubusercontent\.com|cdn\.jsdelivr\.net\/npm|unpkg\.com)\/simple-icons/gi;
  const cdnUrlRe = /https?:\/\/(?:unpkg\.com|cdn\.jsdelivr\.net\/npm|cdnjs\.cloudflare\.com)\/[^\s"'`<>)]+/gi;
  const gsapRe = /(?:\bimport\s+['"]gsap(?:\/[^'"]*)?['"]|from\s+['"]gsap(?:\/[^'"]*)?['"]|(?:require|import)\s*\(\s*['"]gsap(?:\/[^'"]*)?['"]\s*\)|https?:\/\/[^\s"'`]*\bgsap\b[^\s"'`]*)/gi;
  const lottieExprRe = /\brunExpressions\s*:\s*true\b/g;
  const lottieCdnRe = /https?:\/\/(?:unpkg\.com|cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com)[^\s"'`]*lottie[^\s"'`]*/gi;
  const viewportTrapRe = /(?:user-scalable\s*=\s*(?:no|0)|maximum-scale\s*=\s*1(?:\.0)?(?:[,;\s"']|$))/gi;
  const evalRe = /\b(?:eval\s*\(|new\s+Function\s*\()/g;
  const docWriteRe = /\bdocument\.write\s*\(/g;
  const secretRe = /\b(?:ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9_-]{20,}|AKIA[0-9A-Z]{16})\b|-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/g;
  const statusDotRe = /<span\b[^>]*(?:className\s*=\s*(?:\{[^}]*(?:statusDot|status-dot)[^}]*\}|["'][^"']*(?:statusDot|status-dot)[^"']*["']))[^>]*(?:\/>|>\s*<\/span>)/gi;

  for (const file of codeFiles) {
    const text = fs.readFileSync(file, 'utf8');
    const relPath = rel(file);
    const checks = [
      ...RETIRED_TOKEN_CHECKS,
      ['AS-009', simpleIconsRe],
      ['AS-011', gsapRe],
      ['AS-013', lottieExprRe],
      ['AS-014', lottieCdnRe],
      ['AS-031', viewportTrapRe],
      ['AS-051', /mohabmohie\/(?:chaos-cut|video-producer)/gi],
      ['AS-053', evalRe],
      ['AS-054', docWriteRe],
      ['AS-055', secretRe],
    ];
    for (const [ruleId, re] of checks) {
      scanAllMatches(findings, ruleId, re, text, relPath);
    }

    // AS-010: Unpinned external CDN URLs (allows explicit @x.y.z semver pins)
    cdnUrlRe.lastIndex = 0;
    let cm;
    while ((cm = cdnUrlRe.exec(text)) !== null) {
      if (isUnpinnedCdnUrl(cm[0])) {
        addFinding(findings, 'AS-010', relPath, lineOf(text, cm.index), `Unpinned external CDN URL (${cm[0]}).`);
      }
    }

    if (/\.(?:js|jsx|ts|tsx)$/.test(relPath)) {
      scanAllMatches(findings, 'AS-063', /library\.add\(\s*fa[sb]\b/g, text, relPath, () => 'Whole Font Awesome pack registered.');
      statusDotRe.lastIndex = 0;
      let sm;
      while ((sm = statusDotRe.exec(text)) !== null) {
        if (!/aria-label=|aria-hidden=|srOnly|sr-only/.test(sm[0])) {
          addFinding(findings, 'AS-037', relPath, lineOf(text, sm.index), 'Color-only status dot missing accessible label.');
        }
      }
    }
    if (relPath.endsWith('.css')) {
      for (const m of text.matchAll(/outline\s*:\s*none\s*;/gi)) {
        const snippet = text.slice(Math.max(0, m.index - 120), m.index + 160);
        if (!/:focus-visible|box-shadow|border-color/.test(snippet)) {
          addFinding(findings, 'AS-032', relPath, lineOf(text, m.index), 'outline: none without visible focus replacement.');
        }
      }
      for (const m of text.matchAll(/(?:\.(?:chip|badge|pill|tag)|\[class\*=["'](?:chip|badge|pill|tag)["']\])[^{]*\{[^}]*text-overflow\s*:\s*ellipsis[^}]*\}/gi)) {
        if (!/white-space\s*:\s*normal|overflow\s*:\s*visible/.test(m[0])) {
          addFinding(findings, 'AS-038', relPath, lineOf(text, m.index), 'Truncated chip/badge/pill/tag without disclosure expansion.');
        }
      }
    }
  }

  // --- Scan static SVGs (including retired token scan AS-001..AS-005) ---
  const staticDir = path.join(rootDir, 'static');
  const svgFiles = walkFiles(staticDir, new Set(['.svg']));
  const svgTagRe = /<svg\b([^>]*)>/is;
  for (const svgFile of svgFiles) {
    const text = fs.readFileSync(svgFile, 'utf8');
    const relStatic = path.relative(staticDir, svgFile).replace(/\\/g, '/');
    const relPath = `static/${relStatic}`;

    for (const [ruleId, re] of RETIRED_TOKEN_CHECKS) {
      scanAllMatches(findings, ruleId, re, text, relPath);
    }
    scanAllMatches(findings, 'AS-015', /<script\b/gi, text, relPath, () => 'Inline <script> tag inside SVG.');
    scanAllMatches(findings, 'AS-016', /\bon[a-z]+\s*=/gi, text, relPath, (m) => `Inline event handler (${m[0]}) inside SVG.`);
    scanAllMatches(findings, 'AS-017', /<foreignObject\b/gi, text, relPath, () => '<foreignObject> inside SVG.');
    scanAllMatches(findings, 'AS-018', /javascript\s*:|data\s*:\s*text\/html/gi, text, relPath, () => 'Executable URI inside SVG.');
    scanAllMatches(findings, 'AS-009', simpleIconsRe, text, relPath, () => 'External Simple Icons CDN URL inside SVG.');

    if (!MANIFEST_SVG_PREFIXES.some((p) => relStatic.startsWith(p))) {
      const m = svgTagRe.exec(text);
      const attrs = m ? m[1] : '';
      if (!/(?<![\w:-])viewBox\s*=/.test(attrs)) addFinding(findings, 'AS-019', relPath, 1, 'Non-manifest SVG missing viewBox.');
      if (!/(?<![\w:-])width\s*=/.test(attrs)) addFinding(findings, 'AS-020', relPath, 1, 'Non-manifest SVG missing width.');
      if (!/(?<![\w:-])height\s*=/.test(attrs)) addFinding(findings, 'AS-021', relPath, 1, 'Non-manifest SVG missing height.');
    }
  }

  // --- Scan public docs (docs-chaos/, docs-shaft/) ---
  const publicDocFiles = [
    ...walkFiles(path.join(rootDir, 'docs-chaos'), new Set(['.md', '.mdx'])),
    ...walkFiles(path.join(rootDir, 'docs-shaft'), new Set(['.md', '.mdx'])),
  ];

  const inflatedRe = /\b(seamless(?:ly)?|robust|comprehensive|leverage|essential)\b/gi;
  const hypeRe = /\b(delve|tapestry|game-changer|revolutionary|unleash|supercharge)\b/gi;
  const emojiRe = /\p{Extended_Pictographic}/u;
  const bareLinks = new Set(['here', 'click here', 'this', 'link']);
  const allowedAdmonitions = new Set(['tip', 'note', 'info', 'warning', 'danger']);
  const genericAlts = new Set(['image', 'screenshot', 'img']);
  const standaloneNavRe = /^\s*\[[^\]]+\]\([^)]+\)(?:\s*·\s*\[[^\]]+\]\([^)]+\)){1,}\s*$/;
  const retiredShaftRe = /github\.com\/ShaftHQ\/SHAFT_ENGINE\/(?:blob|tree)\/master\/|\b(?:ShaftHQ\/)?(?:testng-archetype|using_SHAFT_Engine)\b/gi;
  const unmeasuredRankRe = /\b(guaranteed\s+#?1\s+ranking|100%\s+ai\s+citation|instant\s+seo\s+boost)\b/gi;
  const localPathRes = [
    /\/Users\/[^\s`'"),;|<>]*/g,
    /\/home\/[^\s`'"),;|<>]*/g,
    /C:\\Users\\[^\s`'"),;|<>]*/gi,
  ];

  for (const docFile of publicDocFiles) {
    const raw = fs.readFileSync(docFile, 'utf8').replace(/\r\n/g, '\n');
    const relPath = rel(docFile);

    // Frontmatter description
    const fmMatch = raw.match(/^---\n([\s\S]*?)\n---/);
    const fm = fmMatch ? fmMatch[1] : '';
    const descMatch = fm.match(/^description:\s*(.+)$/m);
    if (!descMatch || !descMatch[1].trim().replace(/^['"]|['"]$/g, '')) {
      addFinding(findings, 'AS-049', relPath, 1, 'Missing non-empty YAML frontmatter description.');
    }

    // Whole-file retired token + security/leak checks
    for (const [ruleId, re] of RETIRED_TOKEN_CHECKS) {
      scanAllMatches(findings, ruleId, re, raw, relPath);
    }
    scanAllMatches(findings, 'AS-055', secretRe, raw, relPath, () => 'Secret token detected in documentation.');
    scanAllMatches(findings, 'AS-051', /mohabmohie\/(?:chaos-cut|video-producer)/gi, raw, relPath, (m) => `Private repo reference: ${m[0]}.`);
    scanAllMatches(findings, 'AS-050', retiredShaftRe, raw, relPath, (m) => `Retired SHAFT reference: ${m[0]}.`);
    scanAllMatches(findings, 'AS-041', /Work In Progress/gi, raw, relPath, () => 'Work In Progress placeholder found.');
    scanAllMatches(findings, 'AS-052', unmeasuredRankRe, raw, relPath, (m) => `Unmeasured ranking claim: ${m[0]}.`);
    for (const lpRe of localPathRes) {
      lpRe.lastIndex = 0;
      let lp;
      while ((lp = lpRe.exec(raw)) !== null) {
        if (!ALLOWED_LOCAL_PATHS.has(lp[0])) {
          addFinding(findings, 'AS-056', relPath, lineOf(raw, lp.index), `Hardcoded local path: ${lp[0]}.`);
        }
      }
    }

    // Strip frontmatter (preserving line numbers) and parse backtick + tilde fences
    const body = fmMatch
      ? fmMatch[0].replace(/[^\n]/g, ' ') + raw.slice(fmMatch[0].length)
      : raw;
    const { prose, unbalancedFenceLine } = parseFencesAndProse(body);

    if (unbalancedFenceLine > 0) {
      addFinding(findings, 'AS-046', relPath, unbalancedFenceLine, 'Unbalanced fenced code block.');
    }

    // Admonitions (scanned on prose outside code fences)
    for (const m of prose.matchAll(/^:::([a-zA-Z]+)/gm)) {
      const kind = m[1].toLowerCase();
      if (kind === 'caution') {
        addFinding(findings, 'AS-044', relPath, lineOf(prose, m.index), 'Legacy :::caution admonition detected.');
      } else if (!allowedAdmonitions.has(kind)) {
        addFinding(findings, 'AS-045', relPath, lineOf(prose, m.index), `Unsupported admonition :::${m[1]}.`);
      }
    }

    // Heading hierarchy + multiple H1 + emoji in headings
    let prevLevel = 1;
    let h1Count = 0;
    for (const hm of prose.matchAll(/^(#{1,6})\s+(.+)$/gm)) {
      const level = hm[1].length;
      const lineNo = lineOf(prose, hm.index);
      if (level === 1) {
        h1Count += 1;
        if (h1Count > 1) addFinding(findings, 'AS-030', relPath, lineNo, 'Multiple H1 headings in doc.');
      }
      if (level > prevLevel + 1) {
        addFinding(findings, 'AS-029', relPath, lineNo, `Heading skips from H${prevLevel} to H${level}.`);
      }
      if (emojiRe.test(hm[2])) {
        addFinding(findings, 'AS-042', relPath, lineNo, `Emoji in heading: ${hm[2].trim()}.`);
      }
      prevLevel = level;
    }

    // Markdown images alt text
    for (const im of prose.matchAll(/!\[([^\]]*)\]\([^)]*\)/g)) {
      const alt = im[1].trim().toLowerCase();
      if (!alt) addFinding(findings, 'AS-022', relPath, lineOf(prose, im.index), 'Markdown image has empty alt text.');
      else if (genericAlts.has(alt)) addFinding(findings, 'AS-023', relPath, lineOf(prose, im.index), `Generic image alt text "${im[1]}".`);
    }

    // Bare link text
    for (const lm of prose.matchAll(/\[([^\]]+)\]\([^)]*\)/g)) {
      if (bareLinks.has(lm[1].trim().toLowerCase())) {
        addFinding(findings, 'AS-043', relPath, lineOf(prose, lm.index), `Non-descriptive link text "${lm[1].trim()}".`);
      }
    }

    // Standalone inline nav line + inflated/hype prose words (all occurrences)
    for (const [idx, ln] of prose.split('\n').entries()) {
      if (standaloneNavRe.test(ln)) {
        addFinding(findings, 'AS-048', relPath, idx + 1, 'Standalone dot-separated inline nav line.');
      }
      inflatedRe.lastIndex = 0;
      let inf;
      while ((inf = inflatedRe.exec(ln)) !== null) {
        addFinding(findings, 'AS-039', relPath, idx + 1, `Inflated vocabulary word "${inf[0]}".`);
      }
      hypeRe.lastIndex = 0;
      let hyp;
      while ((hyp = hypeRe.exec(ln)) !== null) {
        addFinding(findings, 'AS-040', relPath, idx + 1, `AI hype filler word "${hyp[0]}".`);
      }
    }

    // Em-dash density outside tables
    const emCount = (blankTables(prose).match(/—/g) || []).length;
    if (emCount > 40) {
      addFinding(findings, 'AS-047', relPath, 1, `Em-dash count ${emCount} exceeds ceiling 40.`);
    }
  }

  const errors = findings.filter((f) => f.level === 'error').length;
  const warnings = findings.filter((f) => f.level === 'warning').length;
  return {
    ok: errors === 0,
    ruleCount: RULES.length,
    errors,
    warnings,
    findings,
  };
}

export function toSarif(report) {
  return {
    $schema: 'https://json.schemastore.org/sarif-2.1.0.json',
    version: '2.1.0',
    runs: [
      {
        tool: {
          driver: {
            name: 'automatest-ui-anti-slop-gate',
            version: '1.0.0',
            rules: RULES.map((r) => ({
              id: r.id,
              shortDescription: { text: r.title },
              defaultConfiguration: { level: r.level },
              properties: { priority: r.priority },
            })),
          },
        },
        results: report.findings.map((f) => ({
          ruleId: f.ruleId,
          level: f.level,
          message: { text: `[${f.priority}] ${f.message}` },
          locations: [
            {
              physicalLocation: {
                artifactLocation: { uri: f.file },
                region: { startLine: f.line },
              },
            },
          ],
        })),
      },
    ],
  };
}

function parseCli(argv) {
  const opts = { check: false, json: false, listRules: false, sarifPath: '', rootDir: DEFAULT_ROOT };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--check') opts.check = true;
    else if (a === '--json') opts.json = true;
    else if (a === '--list-rules') opts.listRules = true;
    else if (a === '--sarif' && argv[i + 1]) {
      opts.sarifPath = path.resolve(argv[++i]);
    } else if (a === '--root' && argv[i + 1]) {
      opts.rootDir = path.resolve(argv[++i]);
    }
  }
  return opts;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const opts = parseCli(process.argv.slice(2));
  if (opts.listRules) {
    for (const r of RULES) {
      console.log(`${r.id} [${r.priority}/${r.level}] ${r.title}`);
    }
    process.exit(0);
  }
  const report = runAntiSlopAudit(opts.rootDir);
  if (opts.sarifPath) {
    fs.mkdirSync(path.dirname(opts.sarifPath), { recursive: true });
    fs.writeFileSync(opts.sarifPath, `${JSON.stringify(toSarif(report), null, 2)}\n`, 'utf8');
  }
  if (opts.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    for (const f of report.findings) {
      const stream = f.level === 'error' ? console.error : console.warn;
      stream(`[${f.priority}/${f.level}] ${f.ruleId} ${f.file}:${f.line}: ${f.message}`);
    }
    console.log(
      `ui-anti-slop-sarif: ${report.ruleCount} rules checked, ${report.errors} error(s), ${report.warnings} warning(s).`,
    );
  }
  if (opts.check && !report.ok) {
    process.exit(1);
  }
}
