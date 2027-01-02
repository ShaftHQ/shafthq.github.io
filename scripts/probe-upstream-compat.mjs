#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// Scheduled upstream dependency compatibility probe for ShaftHQ/shafthq.github.io (#1535).
// Checks whether upstream @docusaurus/plugin-content-blog, @easyops-cn/docusaurus-search-local,
// cheerio, cheerio-select, domutils, @docusaurus/bundler, html-webpack-plugin, and
// html-minifier-terser have released compatible fixes for #1514.

import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const DEFAULT_REGISTRY_BASE = 'https://registry.npmjs.org';
export const TRACKED_PACKAGES = Object.freeze([
  '@docusaurus/plugin-content-blog',
  '@easyops-cn/docusaurus-search-local',
  '@docusaurus/bundler',
  'html-webpack-plugin',
  'cheerio',
  'cheerio-select',
  'domutils',
  'html-minifier-terser',
]);

const KNOWN_AFFECTED_DOMUTILS_V3_MAX = '3.2.2';
const KNOWN_AFFECTED_HTML_MINIFIER_MAX = '8.0.0';
const STABLE_SEMVER_RE = /^(\d+)\.(\d+)\.(\d+)$/;

export function isStableSemver(version) {
  return STABLE_SEMVER_RE.test(String(version || '').trim().split('+')[0]);
}

export function parseSemver(value) {
  const withoutBuild = String(value || '').trim().split('+')[0];
  const m = withoutBuild.match(/^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/);
  if (!m) return null;
  return {
    major: Number(m[1]),
    minor: Number(m[2]),
    patch: Number(m[3]),
    prerelease: m[4] ? m[4].split('.') : null,
  };
}

export function compareSemver(left, right) {
  const a = parseSemver(left);
  const b = parseSemver(right);
  if (!a || !b) {
    throw new Error(`Invalid semver comparison: "${left}" vs "${right}"`);
  }
  if (a.major !== b.major) return a.major - b.major;
  if (a.minor !== b.minor) return a.minor - b.minor;
  if (a.patch !== b.patch) return a.patch - b.patch;
  if (!a.prerelease && !b.prerelease) return 0;
  if (!a.prerelease) return 1;
  if (!b.prerelease) return -1;
  const len = Math.max(a.prerelease.length, b.prerelease.length);
  for (let i = 0; i < len; i += 1) {
    if (i >= a.prerelease.length) return -1;
    if (i >= b.prerelease.length) return 1;
    const pa = a.prerelease[i];
    const pb = b.prerelease[i];
    const na = /^\d+$/.test(pa);
    const nb = /^\d+$/.test(pb);
    if (na && nb) {
      const d = Number(pa) - Number(pb);
      if (d !== 0) return d;
    } else if (na !== nb) {
      return na ? -1 : 1;
    } else if (pa !== pb) {
      return pa < pb ? -1 : 1;
    }
  }
  return 0;
}

function normalizePartialVersion(raw) {
  const cleaned = String(raw || '').trim().split('+')[0];
  const m = cleaned.match(/^(\d+)(?:\.(\d+))?(?:\.(\d+))?(?:-([0-9A-Za-z.-]+))?$/);
  if (!m) return null;
  return {
    major: Number(m[1]),
    minor: m[2] !== undefined ? Number(m[2]) : 0,
    patch: m[3] !== undefined ? Number(m[3]) : 0,
    hasMinor: m[2] !== undefined,
    hasPatch: m[3] !== undefined,
    prerelease: m[4] ? m[4].split('.') : null,
    full: `${Number(m[1])}.${m[2] !== undefined ? Number(m[2]) : 0}.${m[3] !== undefined ? Number(m[3]) : 0}${m[4] ? `-${m[4]}` : ''}`,
  };
}

function comparatorSatisfies(token, version) {
  const ver = parseSemver(version);
  if (!ver) return false;
  const t = token.trim();
  if (!t || t === '*' || t.toLowerCase() === 'x') return !ver.prerelease;
  const m = t.match(/^(>=|<=|!=|>|<|=|\^|~)?(.+)$/);
  if (!m) return false;
  const op = m[1] || '=';
  const parsed = normalizePartialVersion(m[2]);
  if (!parsed) return false;
  const cmp = compareSemver(version, parsed.full);
  if (op === '=') return cmp === 0;
  if (op === '!=') return cmp !== 0;
  if (op === '>=') return cmp >= 0;
  if (op === '>') return cmp > 0;
  if (op === '<=') return cmp <= 0;
  if (op === '<') return cmp < 0;
  if (op === '^') {
    if (cmp < 0) return false;
    let upper;
    if (parsed.major > 0) upper = `${parsed.major + 1}.0.0`;
    else if (parsed.minor > 0) upper = `0.${parsed.minor + 1}.0`;
    else upper = `0.0.${parsed.patch + 1}`;
    return compareSemver(version, upper) < 0 && (!ver.prerelease || (ver.major === parsed.major && ver.minor === parsed.minor && ver.patch === parsed.patch));
  }
  if (op === '~') {
    if (cmp < 0) return false;
    const upper = parsed.hasMinor
      ? `${parsed.major}.${parsed.minor + 1}.0`
      : `${parsed.major + 1}.0.0`;
    return compareSemver(version, upper) < 0 && (!ver.prerelease || (ver.major === parsed.major && ver.minor === parsed.minor && ver.patch === parsed.patch));
  }
  return false;
}

export function rangeSatisfiesVersion(range, version) {
  const ver = parseSemver(version);
  if (!range || typeof range !== 'string' || !ver) return false;
  const branches = range.split('||').map(s => s.trim()).filter(Boolean);
  if (branches.length === 0) return false;
  return branches.some(branch => {
    const tokens = branch.split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return false;
    if (ver.prerelease) {
      const hasMatchingPrereleaseTuple = tokens.some(tok => {
        const m = tok.trim().match(/^(?:>=|<=|!=|>|<|=|\^|~)?(.+)$/);
        if (!m) return false;
        const parsed = normalizePartialVersion(m[1]);
        return Boolean(
          parsed &&
            parsed.prerelease &&
            parsed.major === ver.major &&
            parsed.minor === ver.minor &&
            parsed.patch === ver.patch,
        );
      });
      if (!hasMatchingPrereleaseTuple) return false;
    }
    return tokens.every(tok => comparatorSatisfies(tok, version));
  });
}

export function rangeAllowsMajorAtLeast(range, minMajor) {
  if (!range || typeof range !== 'string' || !Number.isInteger(minMajor) || minMajor < 0) return false;
  const branches = range.split('||').map(s => s.trim()).filter(Boolean);
  if (branches.length === 0) return false;
  const floorVer = `${minMajor}.0.0`;
  return branches.every(branch => {
    const tokens = branch.split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return false;
    let hasLowerAtLeastFloor = false;
    for (const tok of tokens) {
      const m = tok.match(/^(>=|<=|!=|>|<|=|\^|~)?(.+)$/);
      if (!m) return false;
      const op = m[1] || '=';
      const parsed = normalizePartialVersion(m[2]);
      if (!parsed) return false;
      if (op === '<' || op === '<=') {
        if (compareSemver(parsed.full, floorVer) <= 0) return false;
        continue;
      }
      if (op === '!=') {
        continue;
      }
      if (op === '>' && compareSemver(parsed.full, floorVer) >= 0) {
        hasLowerAtLeastFloor = true;
      } else if ((op === '>=' || op === '^' || op === '~' || op === '=') && compareSemver(parsed.full, floorVer) >= 0) {
        hasLowerAtLeastFloor = true;
      } else {
        return false;
      }
    }
    return hasLowerAtLeastFloor;
  });
}

export function escapeMarkdownCell(value) {
  return String(value ?? '')
    .replaceAll('\\', '\\\\')
    .replaceAll('`', "'")
    .replaceAll('|', '\\|')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replace(/[\r\n]+/g, ' ');
}

export function escapeGhaData(value) {
  return String(value).replaceAll('%', '%25').replaceAll('\r', '%0D').replaceAll('\n', '%0A');
}

export async function fetchPackageManifest(
  pkgName,
  {fetchImpl = globalThis.fetch, registryBase = DEFAULT_REGISTRY_BASE, timeoutMs = 15_000} = {},
) {
  if (typeof fetchImpl !== 'function') {
    throw new Error('Global fetch is unavailable; Node.js >= 22 is required.');
  }
  const encoded = encodeURIComponent(pkgName).replaceAll('%40', '@');
  const url = `${registryBase.replace(/\/+$/, '')}/${encoded}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(url, {
      headers: {
        accept: 'application/vnd.npm.install-v1+json, application/json',
        'user-agent': 'shafthq-upstream-compat-probe/1.0',
      },
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`Registry HTTP ${response.status} for ${pkgName}`);
    }
    const payload = await response.json();
    if (!payload || typeof payload !== 'object' || !payload['dist-tags'] || !payload.versions) {
      throw new Error(`Malformed npm packument for ${pkgName}`);
    }
    return payload;
  } finally {
    clearTimeout(timer);
  }
}

function getLatestEntry(manifest, pkgName) {
  const latestVersion = manifest?.['dist-tags']?.latest;
  if (!latestVersion || !manifest.versions?.[latestVersion]) {
    throw new Error(`Missing dist-tags.latest entry for ${pkgName}`);
  }
  return {
    version: latestVersion,
    dependencies: manifest.versions[latestVersion].dependencies || {},
    peerDependencies: manifest.versions[latestVersion].peerDependencies || {},
  };
}

export function evaluateUpstreamCompat(manifests) {
  for (const pkg of TRACKED_PACKAGES) {
    if (!manifests || !manifests[pkg]) {
      throw new Error(`Missing manifest for required package: ${pkg}`);
    }
  }

  const blog = getLatestEntry(manifests['@docusaurus/plugin-content-blog'], '@docusaurus/plugin-content-blog');
  const searchLocal = getLatestEntry(
    manifests['@easyops-cn/docusaurus-search-local'],
    '@easyops-cn/docusaurus-search-local',
  );
  const bundler = getLatestEntry(manifests['@docusaurus/bundler'], '@docusaurus/bundler');
  const htmlWebpackPlugin = getLatestEntry(manifests['html-webpack-plugin'], 'html-webpack-plugin');
  const cheerio = getLatestEntry(manifests.cheerio, 'cheerio');
  const cheerioSelect = getLatestEntry(manifests['cheerio-select'], 'cheerio-select');
  const domutils = getLatestEntry(manifests.domutils, 'domutils');
  const htmlMinifier = getLatestEntry(manifests['html-minifier-terser'], 'html-minifier-terser');

  const stableVersions = Object.keys(manifests.domutils.versions || {}).filter(v => /^\d+\.\d+\.\d+$/.test(v));
  const domutilsV3Versions = stableVersions.filter(v => v.startsWith('3.')).sort(compareSemver);
  const latestDomutilsV3 = domutilsV3Versions.length > 0 ? domutilsV3Versions[domutilsV3Versions.length - 1] : null;

  const blogCheerioRange = blog.dependencies.cheerio || null;
  const blogDomutilsRange = blog.dependencies.domutils || null;
  const searchLocalCheerioRange = searchLocal.dependencies.cheerio || null;
  const searchLocalDomutilsRange = searchLocal.dependencies.domutils || null;
  const cheerioDomutilsRange = cheerio.dependencies.domutils || null;
  const cheerioSelectRange = cheerio.dependencies['cheerio-select'] || null;
  const cheerioSelectDomutilsRange = cheerioSelect.dependencies.domutils || null;

  const searchLocalDocusaurusConstraints = [];
  const searchLocalDocusaurusByPkg = new Map();
  for (const [source, table] of [
    ['peer', searchLocal.peerDependencies],
    ['dep', searchLocal.dependencies],
  ]) {
    for (const [k, v] of Object.entries(table || {})) {
      if (k.startsWith('@docusaurus/') && typeof v === 'string') {
        searchLocalDocusaurusConstraints.push({pkg: k, source, range: v});
        const list = searchLocalDocusaurusByPkg.get(k) || [];
        list.push({source, range: v});
        searchLocalDocusaurusByPkg.set(k, list);
      }
    }
  }
  const searchLocalDocusaurusRanges = {};
  for (const [pkg, items] of searchLocalDocusaurusByPkg.entries()) {
    const uniqueRanges = [...new Set(items.map(item => item.range))];
    searchLocalDocusaurusRanges[pkg] =
      uniqueRanges.length === 1
        ? uniqueRanges[0]
        : items.map(item => `${item.source}:${item.range}`).join(' & ');
  }
  const searchLocalSupportsDocusaurusV4 = searchLocalDocusaurusConstraints.every(({range}) =>
    rangeSatisfiesVersion(range, '4.0.0'),
  );

  const domutilsV3BackportAvailable = Boolean(
    latestDomutilsV3 !== null &&
      compareSemver(latestDomutilsV3, KNOWN_AFFECTED_DOMUTILS_V3_MAX) > 0 &&
      (!blogDomutilsRange || rangeSatisfiesVersion(blogDomutilsRange, latestDomutilsV3)) &&
      (!searchLocalDomutilsRange || rangeSatisfiesVersion(searchLocalDomutilsRange, latestDomutilsV3)) &&
      (!cheerioDomutilsRange || rangeSatisfiesVersion(cheerioDomutilsRange, latestDomutilsV3)) &&
      (!cheerioSelectDomutilsRange || rangeSatisfiesVersion(cheerioSelectDomutilsRange, latestDomutilsV3)),
  );

  const blogDroppedCheerio = !blogCheerioRange && !blogDomutilsRange;
  const searchLocalDroppedCheerio = !searchLocalCheerioRange && !searchLocalDomutilsRange;
  const blogAllowsDomutils4 = !blogDomutilsRange || rangeAllowsMajorAtLeast(blogDomutilsRange, 4);
  const searchLocalAllowsDomutils4 =
    !searchLocalDomutilsRange || rangeAllowsMajorAtLeast(searchLocalDomutilsRange, 4);
  const cheerioAllowsDomutils4 = !cheerioDomutilsRange || rangeAllowsMajorAtLeast(cheerioDomutilsRange, 4);
  const cheerioSelectAllowsDomutils4 =
    !cheerioSelectDomutilsRange || rangeAllowsMajorAtLeast(cheerioSelectDomutilsRange, 4);
  const cheerioAllowsCheerioSelectLatest =
    !cheerioSelectRange ||
    (isStableSemver(cheerioSelect.version) && rangeSatisfiesVersion(cheerioSelectRange, cheerioSelect.version));
  const blogAllowsCheerioLatest =
    blogDroppedCheerio ||
    (typeof blogCheerioRange === 'string' &&
      isStableSemver(cheerio.version) &&
      rangeSatisfiesVersion(blogCheerioRange, cheerio.version));
  const searchLocalAllowsCheerioLatest =
    !searchLocalCheerioRange ||
    (isStableSemver(cheerio.version) && rangeSatisfiesVersion(searchLocalCheerioRange, cheerio.version));

  const blogDomutilsUnblocked = Boolean(
    blogDroppedCheerio ||
      (blogAllowsDomutils4 &&
        (!blogCheerioRange ||
          (cheerioAllowsDomutils4 &&
            cheerioSelectAllowsDomutils4 &&
            cheerioAllowsCheerioSelectLatest &&
            blogAllowsCheerioLatest))),
  );
  const searchLocalDomutilsUnblocked = Boolean(
    searchLocalDroppedCheerio ||
      (searchLocalAllowsDomutils4 &&
        (!searchLocalCheerioRange ||
          (cheerioAllowsDomutils4 &&
            cheerioSelectAllowsDomutils4 &&
            cheerioAllowsCheerioSelectLatest &&
            searchLocalAllowsCheerioLatest))),
  );

  const domutilsChainUnblocked = Boolean(
    domutilsV3BackportAvailable || (blogDomutilsUnblocked && searchLocalDomutilsUnblocked),
  );

  const bundlerHtmlMinifierRange = bundler.dependencies['html-minifier-terser'] || null;
  const bundlerDroppedHtmlMinifier = !bundlerHtmlMinifierRange;
  const htmlWebpackPluginHtmlMinifierRange = htmlWebpackPlugin.dependencies['html-minifier-terser'] || null;
  const htmlWebpackPluginDroppedHtmlMinifier = !htmlWebpackPluginHtmlMinifierRange;
  const htmlMinifierPatched =
    isStableSemver(htmlMinifier.version) &&
    compareSemver(htmlMinifier.version, KNOWN_AFFECTED_HTML_MINIFIER_MAX) > 0;
  const bundlerAllowsHtmlMinifierLatest =
    bundlerDroppedHtmlMinifier ||
    (typeof bundlerHtmlMinifierRange === 'string' &&
      rangeSatisfiesVersion(bundlerHtmlMinifierRange, htmlMinifier.version));
  const htmlWebpackPluginAllowsHtmlMinifierLatest =
    htmlWebpackPluginDroppedHtmlMinifier ||
    (typeof htmlWebpackPluginHtmlMinifierRange === 'string' &&
      rangeSatisfiesVersion(htmlWebpackPluginHtmlMinifierRange, htmlMinifier.version));
  const bundlerUnblocked = Boolean(
    bundlerDroppedHtmlMinifier || (htmlMinifierPatched && bundlerAllowsHtmlMinifierLatest),
  );
  const htmlWebpackPluginUnblocked = Boolean(
    htmlWebpackPluginDroppedHtmlMinifier || (htmlMinifierPatched && htmlWebpackPluginAllowsHtmlMinifierLatest),
  );
  const htmlMinifierUnblocked = Boolean(bundlerUnblocked && htmlWebpackPluginUnblocked);
  const htmlMinifierPatchedRequiresBundlerUpgrade = Boolean(
    htmlMinifierPatched && !bundlerAllowsHtmlMinifierLatest,
  );
  const htmlMinifierPatchedRequiresConsumerUpgrade = Boolean(
    htmlMinifierPatched && (!bundlerAllowsHtmlMinifierLatest || !htmlWebpackPluginAllowsHtmlMinifierLatest),
  );

  return {
    checkedAt: new Date().toISOString(),
    domutils: {
      status: domutilsChainUnblocked ? 'READY_TO_UNBLOCK' : 'STILL_BLOCKED_UPSTREAM',
      unblocked: domutilsChainUnblocked,
      blogVersion: blog.version,
      blogCheerioRange,
      searchLocalVersion: searchLocal.version,
      searchLocalCheerioRange,
      searchLocalDomutilsRange,
      searchLocalDroppedCheerio,
      searchLocalAllowsDomutils4,
      searchLocalAllowsCheerioLatest,
      searchLocalDocusaurusRanges,
      searchLocalSupportsDocusaurusV4,
      blogDomutilsUnblocked,
      searchLocalDomutilsUnblocked,
      cheerioVersion: cheerio.version,
      cheerioDomutilsRange,
      cheerioSelectVersion: cheerioSelect.version,
      cheerioSelectRange,
      cheerioSelectDomutilsRange,
      domutilsLatest: domutils.version,
      latestDomutilsV3,
      domutilsV3BackportAvailable,
      blogDroppedCheerio,
    },
    htmlMinifierTerser: {
      status: htmlMinifierUnblocked ? 'READY_TO_UNBLOCK' : 'STILL_BLOCKED_UPSTREAM',
      unblocked: htmlMinifierUnblocked,
      bundlerVersion: bundler.version,
      bundlerHtmlMinifierRange,
      bundlerDroppedHtmlMinifier,
      htmlWebpackPluginVersion: htmlWebpackPlugin.version,
      htmlWebpackPluginHtmlMinifierRange,
      htmlWebpackPluginDroppedHtmlMinifier,
      htmlWebpackPluginAllowsHtmlMinifierLatest,
      htmlMinifierLatest: htmlMinifier.version,
      htmlMinifierPatched,
      bundlerAllowsHtmlMinifierLatest,
      htmlMinifierPatchedRequiresBundlerUpgrade,
      htmlMinifierPatchedRequiresConsumerUpgrade,
    },
    unblocked: domutilsChainUnblocked || htmlMinifierUnblocked,
    fullyUnblocked: domutilsChainUnblocked && htmlMinifierUnblocked,
  };
}

export async function probeUpstreamCompat(options = {}) {
  const entries = await Promise.all(
    TRACKED_PACKAGES.map(async pkg => [pkg, await fetchPackageManifest(pkg, options)]),
  );
  return evaluateUpstreamCompat(Object.fromEntries(entries));
}

export function formatMarkdownReport(report) {
  const d = report.domutils;
  const h = report.htmlMinifierTerser;
  const c = escapeMarkdownCell;
  const searchLocalDocusaurusText =
    Object.entries(d.searchLocalDocusaurusRanges || {})
      .map(([pkg, range]) => `${c(pkg)}=${c(range)}`)
      .join(', ') || 'none';
  const lines = [
    '## Upstream Dependency Compatibility Probe (Tracking #1514)',
    '',
    `Checked at: \`${c(report.checkedAt)}\``,
    '',
    '| Chain | Status | Upstream Signals |',
    '| :--- | :--- | :--- |',
    `| \`domutils\` (\`@docusaurus/plugin-content-blog\` / \`@easyops-cn/docusaurus-search-local\` / \`cheerio\`) | **${c(d.status)}** | blog=\`${c(d.blogVersion)}\` (cheerio=\`${c(d.blogCheerioRange ?? 'removed')}\`), search-local=\`${c(d.searchLocalVersion)}\` (cheerio=\`${c(d.searchLocalCheerioRange ?? 'removed')}\`, domutils=\`${c(d.searchLocalDomutilsRange ?? 'removed')}\`, docusaurus-v4=\`${c(d.searchLocalSupportsDocusaurusV4 ? 'yes' : 'no')}\`, docusaurus=\`${searchLocalDocusaurusText}\`), cheerio=\`${c(d.cheerioVersion)}\` (domutils=\`${c(d.cheerioDomutilsRange ?? 'removed')}\`, cheerio-select=\`${c(d.cheerioSelectRange ?? 'removed')}\`), cheerio-select=\`${c(d.cheerioSelectVersion)}\` (domutils=\`${c(d.cheerioSelectDomutilsRange ?? 'removed')}\`), domutils latest=\`${c(d.domutilsLatest)}\` (v3=\`${c(d.latestDomutilsV3 ?? 'none')}\`) |`,
    `| \`html-minifier-terser\` (\`@docusaurus/bundler\` / \`html-webpack-plugin\`) | **${c(h.status)}** | bundler=\`${c(h.bundlerVersion)}\` (html-minifier-terser=\`${c(h.bundlerHtmlMinifierRange ?? 'removed')}\`), html-webpack-plugin=\`${c(h.htmlWebpackPluginVersion)}\` (html-minifier-terser=\`${c(h.htmlWebpackPluginHtmlMinifierRange ?? 'removed')}\`), html-minifier-terser latest=\`${c(h.htmlMinifierLatest)}\` |`,
    '',
    report.fullyUnblocked
      ? 'Action: Both upstream chains are unblocked; upgrade dependencies and verify Dependabot alert clearance for #1514.'
      : report.unblocked
        ? 'Action: One upstream chain is unblocked; review partial remediation opportunity for #1514.'
        : h.htmlMinifierPatchedRequiresConsumerUpgrade
          ? 'Status: html-minifier-terser has a patched release, but @docusaurus/bundler and/or html-webpack-plugin still pin an older major; awaiting compatible consumer release for #1514.'
          : 'Status: Both chains remain upstream-blocked; no unsafe override should be forced.',
  ];
  return `${lines.join('\n')}\n`;
}

function parseArgs(argv) {
  let format = 'markdown';
  let githubNotice = false;
  let summaryFile = null;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--json') format = 'json';
    else if (arg === '--markdown') format = 'markdown';
    else if (arg === '--github-notice') githubNotice = true;
    else if (arg === '--summary-file') {
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        throw new Error('--summary-file requires a file path argument.');
      }
      summaryFile = next;
      i += 1;
    } else throw new Error(`Unknown argument: ${arg}`);
  }
  return {format, githubNotice, summaryFile};
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const {format, githubNotice, summaryFile} = parseArgs(process.argv.slice(2));
  probeUpstreamCompat()
    .then(report => {
      const md = formatMarkdownReport(report);
      if (summaryFile) {
        fs.appendFileSync(summaryFile, md, 'utf8');
      }
      if (format === 'json') {
        console.log(JSON.stringify(report, null, 2));
      } else {
        process.stdout.write(md);
      }
      if (githubNotice && report.unblocked) {
        const msg = `Upstream dependency compatibility unblocked for #1514 (domutils=${report.domutils.status}, html-minifier-terser=${report.htmlMinifierTerser.status}).`;
        console.log(`::notice title=Upstream dependency unblocked::${escapeGhaData(msg)}`);
      }
    })
    .catch(err => {
      console.error(`probe-upstream-compat failed: ${err.message}`);
      process.exitCode = 1;
    });
}
