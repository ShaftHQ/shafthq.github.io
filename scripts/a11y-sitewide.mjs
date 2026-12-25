#!/usr/bin/env node
// Full-site accessibility scan: axe-core (WCAG 2.2 A/AA tags) on every page in
// build/sitemap.xml, in the light and dark themes, plus a 320px page-level
// horizontal-overflow sweep (WCAG 1.4.10).
//
// Usage: node scripts/a11y-sitewide.mjs --base http://127.0.0.1:3000 [--build build]
//          [--out a11y-report.json] [--markdown a11y-report.md] [--max-pages N]
//          [--check-index-links]
// Exit code: 0 when clean, 1 when any violation, overflow, or broken index link is found, 2 on setup error.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const DEFAULT_THEME_STORAGE_KEY = 'theme';

// Accept Infima default body colors as well as Caliber v2.0 (ChaosEngine and SHAFT) token colors from src/css/tokens.css.
export const SETTLED_THEME_COLORS = Object.freeze({
  light: Object.freeze(['rgb(28, 30, 33)', 'rgb(15, 23, 42)']),
  dark: Object.freeze(['rgb(227, 227, 227)', 'rgb(255, 255, 255)']),
});

export const OPPOSITE_THEME_COLORS = Object.freeze({
  light: Object.freeze([
    'rgb(227, 227, 227)',
    'rgb(255, 255, 255)',
    'rgb(242, 247, 255)',
    'rgb(245, 253, 255)',
    'rgb(185, 220, 229)',
    'rgb(203, 213, 225)',
  ]),
  dark: Object.freeze([
    'rgb(28, 30, 33)',
    'rgb(15, 23, 42)',
    'rgb(16, 42, 49)',
    'rgb(44, 76, 85)',
    'rgb(58, 69, 86)',
    'rgb(82, 99, 120)',
    'rgb(51, 65, 85)',
  ]),
});

const DIRECT_LOCAL_STORAGE_THEME_KEY_REGEX =
  /(?:(?:\b(?:window|globalThis|self)\s*(?:(?:\?\.|\.)\s*localStorage\b|(?:\?\.\s*)?\[\s*(['"])localStorage\1\s*\]))|(?<![.\w$])localStorage\b)\s*(?:(?:\?\.|\.)\s*(?:getItem|setItem)\b|(?:\?\.\s*)?\[\s*(['"])(?:getItem|setItem)\2\s*\])\s*\(\s*(['"])(theme(?:-[A-Za-z0-9_.:-]+)?)\3(?=\s*[,)])/g;

const ALIASED_LOCAL_STORAGE_BINDING_REGEX =
  /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:\b(?:window|globalThis|self)\s*(?:(?:\?\.|\.)\s*localStorage\b|(?:\?\.\s*)?\[\s*(['"])localStorage\2\s*\])|(?<![.\w$])localStorage\b)/g;

const blockedPropertyNames = new Set(['__proto__', 'constructor', 'prototype']);

/** Sitemap and axe keys may be stored only when they cannot become an object prototype write. */
export function safeReportKey(key) {
  if (typeof key !== 'string' || key.length === 0 || key.length > 300) throw new Error('rejected report key');
  if (blockedPropertyNames.has(key) || key.split(/[:\s/]/).some((part) => blockedPropertyNames.has(part))) {
    throw new Error('rejected report key');
  }
  if (!/^(?:\/[A-Za-z0-9._~/-]*|[A-Za-z0-9][A-Za-z0-9_.: /~-]*)$/.test(key) || key.includes('..')) {
    throw new Error('rejected report key');
  }
  return key;
}

function publicRecord(map) {
  const out = Object.create(null);
  for (const [key, value] of map) {
    const safe = safeReportKey(key);
    out[safe] = value instanceof Map ? publicRecord(value) : value;
  }
  return out;
}

/** Extract Docusaurus localStorage theme keys from HTML or JS source (supports dot, bracket, optional chaining, and aliased receivers). */
export function extractThemeStorageKeys(source, options = {}) {
  const { includeDefaultFallback = false } = options;
  if (typeof source !== 'string' || source.length === 0) {
    return includeDefaultFallback ? [DEFAULT_THEME_STORAGE_KEY] : [];
  }
  const discovered = new Set();
  for (const match of source.matchAll(DIRECT_LOCAL_STORAGE_THEME_KEY_REGEX)) {
    if (match[4]) discovered.add(match[4]);
  }
  const aliasIdentifiers = new Set();
  for (const bindingMatch of source.matchAll(ALIASED_LOCAL_STORAGE_BINDING_REGEX)) {
    if (bindingMatch[1]) aliasIdentifiers.add(bindingMatch[1]);
  }
  for (const alias of aliasIdentifiers) {
    const escapedAlias = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const aliasCallRegex = new RegExp(
      `(?<![.\\w$])${escapedAlias}\\s*(?:(?:\\?\\.|\\.)\\s*(?:getItem|setItem)\\b|(?:\\?\\.\\s*)?\\[\\s*(['"])(?:getItem|setItem)\\1\\s*\\])\\s*\\(\\s*(['"])(theme(?:-[A-Za-z0-9_.:-]+)?)\\2(?=\\s*[,)])`,
      'g',
    );
    for (const aliasMatch of source.matchAll(aliasCallRegex)) {
      if (aliasMatch[3]) discovered.add(aliasMatch[3]);
    }
  }
  if (includeDefaultFallback && discovered.size === 0) {
    discovered.add(DEFAULT_THEME_STORAGE_KEY);
  }
  return Array.from(discovered);
}

/** Discover all theme localStorage keys from the served root HTML and referenced entry JS bundles. */
export async function discoverSiteThemeStorageKeys(baseUrl) {
  const normalizedBase = baseUrl.replace(/\/+$/, '');
  const keys = new Set([DEFAULT_THEME_STORAGE_KEY]);
  const response = await fetch(`${normalizedBase}/`);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${normalizedBase}/ (HTTP ${response.status})`);
  }
  const html = await response.text();
  for (const key of extractThemeStorageKeys(html)) keys.add(key);

  if (keys.size === 1) {
    const scriptSrcMatches = Array.from(
      html.matchAll(/<script\b[^>]*\bsrc=(['"])([^'"]+\.js(?:\?[^'"]*)?)\1/gi),
      (m) => m[2],
    );
    for (const rawSrc of scriptSrcMatches) {
      if (/^https?:\/\//i.test(rawSrc) && !rawSrc.startsWith(normalizedBase)) continue;
      const scriptUrl = new URL(rawSrc, `${normalizedBase}/`).href;
      const scriptRes = await fetch(scriptUrl);
      if (!scriptRes.ok) continue;
      const scriptBody = await scriptRes.text();
      for (const key of extractThemeStorageKeys(scriptBody)) keys.add(key);
    }
  }
  return Array.from(keys);
}

/** Parse sitemap.xml <loc> URLs onto baseUrl while excluding static /SHAFT_ENGINE/ JavaDocs. */
export function parseSitemapUrls(sitemapXml, baseUrl) {
  const targetOrigin = new URL(baseUrl);
  const urls = new Set();
  for (const match of sitemapXml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)) {
    const parsed = new URL(match[1]);
    if (parsed.pathname === '/SHAFT_ENGINE' || parsed.pathname.startsWith('/SHAFT_ENGINE/')) continue;
    const rewritten = new URL(parsed.pathname + parsed.search, targetOrigin);
    urls.add(rewritten.href);
  }
  return Array.from(urls).sort();
}

const GENERATED_INDEX_FILES = ['llms.txt', 'chaos/llms.txt', 'shaft/llms.txt', 'docs_map.md'];
const DEFAULT_SITE_ORIGIN = 'https://docs.automatest.org';

function stripMarkdownFences(text) {
  const out = [];
  let inFence = false;
  for (const line of String(text || '').split(/\r?\n/)) {
    if (/^\s*(`{3,}|~{3,})/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (!inFence) out.push(line);
  }
  return out.join('\n');
}

function isExistingFile(filePath) {
  try {
    return fs.statSync(filePath).isFile();
  } catch {
    return false;
  }
}

function resolvesInsideBuild(resolvedBuildDir, rawPathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(rawPathname);
  } catch {
    return false;
  }
  if (decoded.includes('\0')) return false;
  const relPath = decoded.replace(/^\/+/, '');
  const trimmed = relPath.replace(/\/+$/, '');
  const candidates = trimmed === ''
    ? [path.join(resolvedBuildDir, 'index.html')]
    : [
        path.join(resolvedBuildDir, relPath),
        path.join(resolvedBuildDir, trimmed, 'index.html'),
        ...(trimmed.endsWith('.html') ? [] : [path.join(resolvedBuildDir, `${trimmed}.html`)]),
      ];
  return candidates.some((candidate) => {
    const resolved = path.resolve(candidate);
    if (resolved !== resolvedBuildDir && !resolved.startsWith(`${resolvedBuildDir}${path.sep}`)) return false;
    return isExistingFile(resolved);
  });
}

/** Validate internal docs.automatest.org and root-relative links in generated llms.txt / docs_map.md files. */
export function validateGeneratedIndexLinks(buildDir = 'build', options = {}) {
  const siteOrigin = new URL(options.siteOrigin ?? DEFAULT_SITE_ORIGIN).origin;
  const escapedOrigin = siteOrigin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const bareSiteUrlRegex = new RegExp(`${escapedOrigin}(?:\\/[^\\s)>\\]"'\`]*)?`, 'g');
  const markdownLinkRegex = /\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  const resolvedBuildDir = path.resolve(buildDir);

  const checkedFiles = [];
  const brokenLinks = [];
  let checkedLinks = 0;

  for (const relFile of GENERATED_INDEX_FILES) {
    const fullPath = path.join(resolvedBuildDir, relFile);
    if (!isExistingFile(fullPath)) continue;
    checkedFiles.push(relFile);
    const body = stripMarkdownFences(fs.readFileSync(fullPath, 'utf8'));
    const seen = new Set();
    const recordTarget = (rawTarget) => {
      const cleaned = rawTarget.replace(/[.,;:!?]+$/, '');
      if (!cleaned) return;
      const isRootRelative = cleaned.startsWith('/') && !cleaned.startsWith('//');
      const isSiteUrl = cleaned === siteOrigin || cleaned.startsWith(`${siteOrigin}/`);
      if (!isRootRelative && !isSiteUrl) return;
      let parsed;
      try {
        parsed = new URL(cleaned, siteOrigin);
      } catch {
        return;
      }
      if (parsed.origin !== siteOrigin) return;
      if (seen.has(parsed.pathname)) return;
      seen.add(parsed.pathname);
      checkedLinks += 1;
      if (!resolvesInsideBuild(resolvedBuildDir, parsed.pathname)) {
        brokenLinks.push({ file: relFile, target: cleaned, pathname: parsed.pathname });
      }
    };

    for (const match of body.matchAll(markdownLinkRegex)) recordTarget(match[1]);
    for (const match of body.matchAll(bareSiteUrlRegex)) recordTarget(match[0]);
  }

  return {
    checkedFiles,
    checkedLinks,
    brokenLinks,
    ok: brokenLinks.length === 0,
  };
}

function formatIndexLinkErrors(result) {
  return result.brokenLinks.map(
    ({ file, target, pathname }) => `Broken generated index link: ${file} -> ${target} (resolved pathname: ${pathname})`,
  );
}

const isDirectRun = process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isDirectRun) {
  const args = Object.fromEntries(
    process.argv.slice(2).reduce((pairs, value, index, all) => {
      if (value.startsWith('--')) pairs.push([value.slice(2), all[index + 1]]);
      return pairs;
    }, []),
  );
  const checkIndexLinksOnly = process.argv.includes('--check-index-links');
  const base = (args.base ?? 'http://127.0.0.1:3000').replace(/\/$/, '');
  const buildDir = args.build ?? 'build';
  const outFile = args.out ?? 'a11y-report.json';
  const markdownFile = args.markdown;
  const maxPages = args['max-pages'] ? Number.parseInt(args['max-pages'], 10) : Infinity;

  if (checkIndexLinksOnly) {
    const indexLinkResult = validateGeneratedIndexLinks(buildDir);
    if (!indexLinkResult.ok) {
      for (const line of formatIndexLinkErrors(indexLinkResult)) console.error(line);
      process.exit(1);
    }
    console.log(
      `Checked ${indexLinkResult.checkedLinks} internal link(s) across ${indexLinkResult.checkedFiles.length} generated index file(s).`,
    );
    process.exit(0);
  }

  const indexLinkResult = fs.existsSync(buildDir)
    ? validateGeneratedIndexLinks(buildDir)
    : { checkedFiles: [], checkedLinks: 0, brokenLinks: [], ok: true };

  const wcagTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'];
  // Mermaid renders SVG diagrams (and temporary Mermaid 12 offscreen render nodes) whose internal markup the site does not control.
  const excluded = ['.docusaurus-mermaid-container', 'svg[id^="mermaid-svg-"]', 'div[id^="dmermaid-svg-"]'];
  const skipPath = (p) =>
    p.startsWith('/docs/archive') ||
    p.startsWith('/shaft/archive') ||
    p.startsWith('/chaos/archive') ||
    p.startsWith('/blog/tags') ||
    p.startsWith('/blog/page') ||
    p.startsWith('/search') ||
    p.includes('/blog/archive') ||
    p.includes('/blog/authors');

  const { chromium } = await import('@playwright/test');
  const AxeBuilderModule = await import('@axe-core/playwright');
  const AxeBuilder = AxeBuilderModule.default ?? AxeBuilderModule;

  const sitemap = path.join(buildDir, 'sitemap.xml');
  if (!fs.existsSync(sitemap)) {
    console.error(`Missing ${sitemap}; run yarn build first.`);
    process.exit(2);
  }

  let paths = parseSitemapUrls(fs.readFileSync(sitemap, 'utf8'), base)
    .map((u) => new URL(u).pathname || '/')
    .filter((p) => !skipPath(p));
  if (Number.isFinite(maxPages) && maxPages > 0) {
    paths = paths.slice(0, maxPages);
  }

  let themeStorageKeys;
  try {
    themeStorageKeys = await discoverSiteThemeStorageKeys(base);
  } catch {
    const indexHtmlPath = path.join(buildDir, 'index.html');
    const found = fs.existsSync(indexHtmlPath)
      ? extractThemeStorageKeys(fs.readFileSync(indexHtmlPath, 'utf8'))
      : [];
    themeStorageKeys = Array.from(new Set([DEFAULT_THEME_STORAGE_KEY, ...found]));
  }

  const browser = await chromium.launch();
  const violations = new Map();
  const errors = new Map();
  const overflow = new Map();

  const record = (theme, page, result) => {
    const pageKey = safeReportKey(page);
    for (const violation of result.violations) {
      const groupKey = safeReportKey(`${theme}:${violation.id}`);
      const entry = violations.get(groupKey) ?? {
        rule: violation.id,
        theme,
        impact: violation.impact,
        help: violation.helpUrl,
        nodes: 0,
        pages: new Map(),
        samples: [],
        details: [],
      };
      violations.set(groupKey, entry);
      entry.nodes += violation.nodes.length;
      entry.pages.set(pageKey, violation.nodes.length);
      for (const node of violation.nodes.slice(0, 2)) {
        if (entry.samples.length < 8) {
          entry.samples.push(`${page} ${node.target.join(' ')}`);
          if (node.failureSummary) {
            entry.details.push(
              `${page} ${node.target.join(' ')}: ${String(node.failureSummary).replace(/\s+/g, ' ').trim().slice(0, 300)}`,
            );
          }
        }
      }
    }
  };

  const safeErrorKey = (raw) => {
    try {
      return safeReportKey(raw);
    } catch {
      const sanitized = String(raw || 'error')
        .replace(/[^A-Za-z0-9_.: /~-]/g, '_')
        .replace(/\.\.+/g, '_')
        .replace(/\b(?:__proto__|constructor|prototype)\b/g, '_')
        .slice(0, 290);
      return sanitized || 'error';
    }
  };

  const waitForThemeSettled = (page, theme, timeout) =>
    page.waitForFunction(
      ({ expected, expectedColors, oppositeColors }) =>
        document.documentElement.dataset.theme === expected &&
        document.documentElement.dataset.themeChoice === expected &&
        document.body !== null &&
        expectedColors.includes(getComputedStyle(document.body).color) &&
        Array.from(document.querySelectorAll('article code, article dd, article p, .theme-last-updated')).every(
          (node) => !oppositeColors.includes(getComputedStyle(node).color),
        ),
      {
        expected: theme,
        expectedColors: SETTLED_THEME_COLORS[theme],
        oppositeColors: OPPOSITE_THEME_COLORS[theme],
      },
      { timeout },
    );

  const axeWorker = async (theme, list) => {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
      colorScheme: theme,
    });
    try {
      await context.addInitScript(
        ({ keys, expected }) => {
          try {
            for (const key of keys) window.localStorage.setItem(key, expected);
          } catch {
            // Ignore storage restrictions on non-HTTP origins.
          }
        },
        { keys: themeStorageKeys, expected: theme },
      );
      const page = await context.newPage();
      for (const p of list) {
        try {
          await page.goto(`${base}${p}?docusaurus-theme=${theme}`, { waitUntil: 'load', timeout: 30_000 });
          await waitForThemeSettled(page, theme, 10_000);
          await page.evaluate(async () => {
            const wait = (async () => {
              if (document.fonts && document.fonts.ready) await document.fonts.ready;
              const animations = document.getAnimations().filter((a) => {
                if (a.playState !== 'running') return false;
                const timing =
                  a.effect && typeof a.effect.getComputedTiming === 'function' ? a.effect.getComputedTiming() : null;
                return Boolean(timing && timing.iterations !== Infinity);
              });
              await Promise.allSettled(animations.map((a) => a.finished));
              await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
            })();
            await Promise.race([wait, new Promise((resolve) => setTimeout(resolve, 5000))]);
          });
          await waitForThemeSettled(page, theme, 5_000);
          let builder = new AxeBuilder({ page }).withTags(wcagTags);
          for (const selector of excluded) builder = builder.exclude(selector);
          record(theme, p, await builder.analyze());
        } catch (error) {
          errors.set(safeErrorKey(`${theme} ${p}`), String(error).slice(0, 200));
        }
      }
    } finally {
      await context.close();
    }
  };

  const overflowWorker = async (list) => {
    const context = await browser.newContext({ viewport: { width: 320, height: 700 }, reducedMotion: 'reduce' });
    try {
      const page = await context.newPage();
      for (const p of list) {
        try {
          await page.goto(`${base}${p}`, { waitUntil: 'load', timeout: 30_000 });
          const extra = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          );
          if (extra > 0) overflow.set(safeReportKey(p), extra);
        } catch (error) {
          errors.set(safeErrorKey(`320 ${p}`), String(error).slice(0, 200));
        }
      }
    } finally {
      await context.close();
    }
  };

  const split = (list, n) => Array.from({ length: n }, (_, i) => list.filter((_, j) => j % n === i));
  try {
    await Promise.all([
      ...split(paths, 2).map((list) => axeWorker('light', list)),
      ...split(paths, 2).map((list) => axeWorker('dark', list)),
      ...split(paths, 1).map((list) => overflowWorker(list)),
    ]);
  } finally {
    await browser.close();
  }

  const totalNodes = [...violations.values()].reduce((sum, entry) => sum + entry.nodes, 0);
  const violationReport = Object.create(null);
  for (const [key, entry] of violations) {
    violationReport[safeReportKey(key)] = {
      rule: entry.rule,
      theme: entry.theme,
      impact: entry.impact,
      help: entry.help,
      nodes: entry.nodes,
      pages: publicRecord(entry.pages),
      samples: entry.samples,
      details: entry.details,
    };
  }
  const report = {
    base,
    pageCount: paths.length,
    themeKeys: themeStorageKeys,
    themes: ['light', 'dark'],
    totalNodes,
    violations: violationReport,
    overflow320: publicRecord(overflow),
    errors: publicRecord(errors),
    indexLinks: indexLinkResult,
  };
  fs.writeFileSync(outFile, `${JSON.stringify(report, null, 2)}\n`);

  const lines = [
    `# Full-site accessibility scan`,
    '',
    `Scanned ${paths.length} pages (theme keys: ${themeStorageKeys.join(', ')}) in light and dark themes (axe-core, WCAG 2.2 A/AA tags) plus a 320px overflow sweep.`,
    '',
    `- Violation nodes: **${totalNodes}**`,
    `- Pages with page-level horizontal scroll at 320px: **${overflow.size}**`,
    `- Pages that failed to load: **${errors.size}**`,
    `- Broken generated index links (${indexLinkResult.checkedFiles.length} file(s), ${indexLinkResult.checkedLinks} link(s)): **${indexLinkResult.brokenLinks.length}**`,
    '',
  ];
  if (totalNodes) {
    lines.push('| Theme | Rule | Impact | Nodes | Pages | Example |', '| --- | --- | --- | --- | --- | --- |');
    for (const entry of violations.values()) {
      lines.push(
        `| ${entry.theme} | [${entry.rule}](${entry.help}) | ${entry.impact} | ${entry.nodes} | ${entry.pages.size} | \`${entry.samples[0] ?? ''}\` |`,
      );
    }
    lines.push('');
  }
  for (const [p, extra] of overflow) lines.push(`- 320px overflow: \`${p}\` (+${extra}px)`);
  for (const [p, error] of errors) lines.push(`- Load error: \`${p}\`: ${error}`);
  for (const line of formatIndexLinkErrors(indexLinkResult)) lines.push(`- ${line}`);
  const markdown = `${lines.join('\n')}\n`;
  if (markdownFile) fs.writeFileSync(markdownFile, markdown);
  console.log(markdown);
  process.exit(totalNodes || overflow.size || errors.size || !indexLinkResult.ok ? 1 : 0);
}
