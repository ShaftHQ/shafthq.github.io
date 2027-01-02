import assert from 'node:assert/strict';
import test from 'node:test';
import {
  compareSemver,
  escapeGhaData,
  escapeMarkdownCell,
  evaluateUpstreamCompat,
  formatMarkdownReport,
  probeUpstreamCompat,
  rangeAllowsMajorAtLeast,
  rangeSatisfiesVersion,
} from '../scripts/probe-upstream-compat.mjs';

function makeManifest(latest, dependencies = {}, extraVersions = {}, peerDependencies = {}) {
  return {
    'dist-tags': {latest},
    versions: {
      ...extraVersions,
      [latest]: {version: latest, dependencies, peerDependencies},
    },
  };
}

function makeBlockedManifests() {
  return {
    '@docusaurus/plugin-content-blog': makeManifest('3.10.2', {cheerio: '1.0.0-rc.12'}),
    '@easyops-cn/docusaurus-search-local': makeManifest(
      '0.55.3',
      {cheerio: '^1.0.0'},
      {},
      {'@docusaurus/theme-common': '^2 || ^3', '@docusaurus/core': '^2 || ^3'},
    ),
    '@docusaurus/bundler': makeManifest('3.10.2', {'html-minifier-terser': '^7.2.0'}),
    'html-webpack-plugin': makeManifest('5.6.8', {'html-minifier-terser': '^6.0.2'}),
    cheerio: makeManifest('1.2.0', {domutils: '^3.2.2', 'cheerio-select': '^2.1.0'}),
    'cheerio-select': makeManifest('2.1.0', {domutils: '^3.0.1'}),
    domutils: makeManifest('4.1.2', {}, {'3.2.2': {version: '3.2.2', dependencies: {}}}),
    'html-minifier-terser': makeManifest('8.0.0', {}),
  };
}

test('compareSemver handles prereleases and +build metadata accurately', () => {
  assert.equal(compareSemver('8.0.1+build.1', '8.0.1'), 0);
  assert.ok(compareSemver('8.0.1+build.1', '8.0.0') > 0);
  assert.ok(compareSemver('8.0.1-alpha.1', '8.0.1') < 0);
  assert.ok(compareSemver('8.0.1-beta.1', '8.0.1-alpha.2') > 0);
});

test('rangeAllowsMajorAtLeast rejects upper-bound, negated, and mixed-v3 ranges', () => {
  assert.equal(rangeAllowsMajorAtLeast('^4.1.0', 4), true);
  assert.equal(rangeAllowsMajorAtLeast('>=4.0.0 <5.0.0', 4), true);
  assert.equal(rangeAllowsMajorAtLeast('<4.0.0', 4), false);
  assert.equal(rangeAllowsMajorAtLeast('<=4.0.0', 4), false);
  assert.equal(rangeAllowsMajorAtLeast('!=4.0.0', 4), false);
  assert.equal(rangeAllowsMajorAtLeast('^3.2.2', 4), false);
  assert.equal(rangeAllowsMajorAtLeast('^3.2.2 || ^4.1.0', 4), false);
  assert.equal(rangeAllowsMajorAtLeast('1.0.0-rc.12', 2), false);
  assert.equal(rangeAllowsMajorAtLeast(null, 4), false);
});

test('rangeSatisfiesVersion enforces npm prerelease tuple rule and exact pins', () => {
  assert.equal(rangeSatisfiesVersion('1.0.0-rc.12', '1.0.0-rc.12'), true);
  assert.equal(rangeSatisfiesVersion('1.0.0-rc.12', '1.3.0'), false);
  assert.equal(rangeSatisfiesVersion('>=3.0.0 <4.0.0', '3.1.0-alpha.1'), false);
  assert.equal(rangeSatisfiesVersion('>=3.1.0-alpha.0 <4.0.0', '3.1.0-alpha.1'), true);
  assert.equal(rangeSatisfiesVersion('^2.1.0', '3.0.0'), false);
  assert.equal(rangeSatisfiesVersion('^2.1.0', '2.5.0'), true);
  assert.equal(rangeSatisfiesVersion('^8.0.0', '8.0.1'), true);
  assert.equal(rangeSatisfiesVersion('^7.2.0', '8.0.1'), false);
});

test('evaluateUpstreamCompat stays STILL_BLOCKED_UPSTREAM on direct blog domutils@3, pinned-out v3 backport, prerelease dist-tags, or pin mismatch', () => {
  const baseline = evaluateUpstreamCompat(makeBlockedManifests());
  assert.equal(baseline.domutils.status, 'STILL_BLOCKED_UPSTREAM');
  assert.equal(baseline.htmlMinifierTerser.status, 'STILL_BLOCKED_UPSTREAM');
  assert.equal(baseline.unblocked, false);

  // Direct domutils@3 dependency on blog must keep domutilsChainUnblocked=false even if cheerio migrates
  const directBlogDomutils3 = makeBlockedManifests();
  directBlogDomutils3['@docusaurus/plugin-content-blog'] = makeManifest('3.11.0', {cheerio: '^2.0.0', domutils: '^3.2.2'});
  directBlogDomutils3.cheerio = makeManifest('2.0.0', {domutils: '^4.1.2', 'cheerio-select': '^3.0.0'});
  directBlogDomutils3['cheerio-select'] = makeManifest('3.0.0', {domutils: '^4.1.2'});
  assert.equal(evaluateUpstreamCompat(directBlogDomutils3).domutils.unblocked, false);

  // domutils v3 backport must be accepted by consumer ranges (exact pin 3.2.2 stays blocked)
  const pinnedOutBackport = makeBlockedManifests();
  pinnedOutBackport.domutils = makeManifest('4.1.2', {}, {
    '3.2.2': {version: '3.2.2', dependencies: {}},
    '3.2.3': {version: '3.2.3', dependencies: {}},
  });
  pinnedOutBackport.cheerio = makeManifest('1.2.0', {domutils: '3.2.2', 'cheerio-select': '^2.1.0'});
  assert.equal(evaluateUpstreamCompat(pinnedOutBackport).domutils.unblocked, false);

  // Compatible consumer range (^3.2.2) accepts 3.2.3 backport
  const acceptedBackport = makeBlockedManifests();
  acceptedBackport.domutils = makeManifest('4.1.2', {}, {
    '3.2.2': {version: '3.2.2', dependencies: {}},
    '3.2.3': {version: '3.2.3', dependencies: {}},
  });
  assert.equal(evaluateUpstreamCompat(acceptedBackport).domutils.unblocked, true);

  // Prerelease cheerio dist-tag must not unblock domutils chain
  const prereleaseCheerio = makeBlockedManifests();
  prereleaseCheerio['@docusaurus/plugin-content-blog'] = makeManifest('3.11.0', {cheerio: '>=2.0.0-alpha.0 <3.0.0'});
  prereleaseCheerio.cheerio = makeManifest('2.0.0-alpha.1', {domutils: '^4.1.2', 'cheerio-select': '^3.0.0'});
  prereleaseCheerio['cheerio-select'] = makeManifest('3.0.0', {domutils: '^4.1.2'});
  assert.equal(evaluateUpstreamCompat(prereleaseCheerio).domutils.unblocked, false);

  // Exact cheerio pin '1.0.0-rc.12' must NOT match cheerio@1.3.0
  const exactPinMismatch = makeBlockedManifests();
  exactPinMismatch.cheerio = makeManifest('1.3.0', {domutils: '^4.1.2', 'cheerio-select': '^3.0.0'});
  exactPinMismatch['cheerio-select'] = makeManifest('3.0.0', {domutils: '^4.1.2'});
  assert.equal(evaluateUpstreamCompat(exactPinMismatch).domutils.unblocked, false);

  // Stale cheerio-select range '^2.1.0' on cheerio must NOT match cheerio-select@3.0.0
  const staleSelectRange = makeBlockedManifests();
  staleSelectRange['@docusaurus/plugin-content-blog'] = makeManifest('3.11.0', {cheerio: '^2.0.0'});
  staleSelectRange.cheerio = makeManifest('2.0.0', {'cheerio-select': '^2.1.0'});
  staleSelectRange['cheerio-select'] = makeManifest('3.0.0', {domutils: '^4.1.2'});
  assert.equal(evaluateUpstreamCompat(staleSelectRange).domutils.unblocked, false);

  // Prerelease html-minifier-terser@8.0.1-alpha.1 must NOT report patched
  const prereleaseMinifier = makeBlockedManifests();
  prereleaseMinifier['@docusaurus/bundler'] = makeManifest('3.11.0', {'html-minifier-terser': '^8.0.0'});
  prereleaseMinifier['html-minifier-terser'] = makeManifest('8.0.1-alpha.1', {});
  assert.equal(evaluateUpstreamCompat(prereleaseMinifier).htmlMinifierTerser.unblocked, false);

  // Patched 8.0.1 while bundler pins ^7.2.0 must stay STILL_BLOCKED_UPSTREAM with diagnostic flag
  const incompatibleBundler = makeBlockedManifests();
  incompatibleBundler['html-minifier-terser'] = makeManifest('8.0.1', {});
  const resIncompat = evaluateUpstreamCompat(incompatibleBundler);
  assert.equal(resIncompat.htmlMinifierTerser.unblocked, false);
  assert.equal(resIncompat.htmlMinifierTerser.htmlMinifierPatchedRequiresBundlerUpgrade, true);
});

test('evaluateUpstreamCompat reports READY_TO_UNBLOCK when chains genuinely unblock and escapes Markdown/GHA data', () => {
  // Blog dropping cheerio alone must NOT unblock while search-local still pulls cheerio@^1.0.0
  const blogOnlyDropped = makeBlockedManifests();
  blogOnlyDropped['@docusaurus/plugin-content-blog'] = makeManifest('4.0.0', {});
  const resBlogOnly = evaluateUpstreamCompat(blogOnlyDropped);
  assert.equal(resBlogOnly.domutils.status, 'STILL_BLOCKED_UPSTREAM');
  assert.equal(resBlogOnly.domutils.unblocked, false);
  assert.equal(resBlogOnly.domutils.blogDroppedCheerio, true);
  assert.equal(resBlogOnly.domutils.searchLocalDroppedCheerio, false);
  assert.equal(resBlogOnly.domutils.searchLocalSupportsDocusaurusV4, false);
  assert.equal(resBlogOnly.domutils.blogDomutilsUnblocked, true);
  assert.equal(resBlogOnly.domutils.searchLocalDomutilsUnblocked, false);
  assert.equal(resBlogOnly.unblocked, false);

  // Both blog and search-local dropping cheerio unblocks domutils chain
  const bothDroppedCheerio = makeBlockedManifests();
  bothDroppedCheerio['@docusaurus/plugin-content-blog'] = makeManifest('4.0.0', {});
  bothDroppedCheerio['@easyops-cn/docusaurus-search-local'] = makeManifest(
    '0.56.0',
    {},
    {},
    {'@docusaurus/theme-common': '^3 || ^4', '@docusaurus/core': '^3 || ^4'},
  );
  const res1 = evaluateUpstreamCompat(bothDroppedCheerio);
  assert.equal(res1.domutils.status, 'READY_TO_UNBLOCK');
  assert.equal(res1.domutils.blogDroppedCheerio, true);
  assert.equal(res1.domutils.searchLocalDroppedCheerio, true);
  assert.equal(res1.domutils.searchLocalSupportsDocusaurusV4, true);
  assert.equal(res1.unblocked, true);
  assert.equal(res1.fullyUnblocked, false);

  // Bundler dropping/upgrading html-minifier-terser alone must NOT unblock while html-webpack-plugin pins ^6.0.2
  const bundlerOnlyUnblocked = makeBlockedManifests();
  bundlerOnlyUnblocked['@docusaurus/bundler'] = makeManifest('4.0.0', {});
  bundlerOnlyUnblocked['html-minifier-terser'] = makeManifest('8.0.1', {});
  const resBundlerOnly = evaluateUpstreamCompat(bundlerOnlyUnblocked);
  assert.equal(resBundlerOnly.htmlMinifierTerser.status, 'STILL_BLOCKED_UPSTREAM');
  assert.equal(resBundlerOnly.htmlMinifierTerser.unblocked, false);
  assert.equal(resBundlerOnly.htmlMinifierTerser.bundlerDroppedHtmlMinifier, true);
  assert.equal(resBundlerOnly.htmlMinifierTerser.htmlWebpackPluginDroppedHtmlMinifier, false);
  assert.equal(resBundlerOnly.htmlMinifierTerser.htmlMinifierPatchedRequiresBundlerUpgrade, false);
  assert.equal(resBundlerOnly.htmlMinifierTerser.htmlMinifierPatchedRequiresConsumerUpgrade, true);
  assert.match(formatMarkdownReport(resBundlerOnly), /@docusaurus\/bundler and\/or html-webpack-plugin/);

  // Both bundler and html-webpack-plugin accepting patched 8.0.1 unblocks html-minifier-terser chain
  const bothMinifierPatched = makeBlockedManifests();
  bothMinifierPatched['@docusaurus/bundler'] = makeManifest('3.11.0', {'html-minifier-terser': '^8.0.1'});
  bothMinifierPatched['html-webpack-plugin'] = makeManifest('5.7.0', {'html-minifier-terser': '^8.0.1'});
  bothMinifierPatched['html-minifier-terser'] = makeManifest('8.0.1', {});
  assert.equal(evaluateUpstreamCompat(bothMinifierPatched).htmlMinifierTerser.unblocked, true);

  // Full unblock via upgraded cheerio + domutils@4 and upgraded bundler + html-webpack-plugin
  const fullUnblock = makeBlockedManifests();
  fullUnblock['@docusaurus/plugin-content-blog'] = makeManifest('3.11.0', {cheerio: '^2.0.0'});
  fullUnblock['@easyops-cn/docusaurus-search-local'] = makeManifest(
    '0.56.0',
    {cheerio: '^2.0.0'},
    {},
    {'@docusaurus/theme-common': '^3 || ^4'},
  );
  fullUnblock.cheerio = makeManifest('2.0.0', {domutils: '^4.1.2', 'cheerio-select': '^3.0.0'});
  fullUnblock['cheerio-select'] = makeManifest('3.0.0', {domutils: '^4.1.2'});
  fullUnblock['@docusaurus/bundler'] = makeManifest('3.11.0', {});
  fullUnblock['html-webpack-plugin'] = makeManifest('6.0.0', {});
  fullUnblock['html-minifier-terser'] = makeManifest('8.0.1', {});
  const res2 = evaluateUpstreamCompat(fullUnblock);
  assert.equal(res2.fullyUnblocked, true);
  assert.match(formatMarkdownReport(res2), /Both upstream chains are unblocked/);

  // Markdown report includes and escapes search-local and html-webpack-plugin signals
  const injected = makeBlockedManifests();
  injected['@easyops-cn/docusaurus-search-local'] = makeManifest(
    '0.55.3',
    {cheerio: '^1.0.0|bad'},
    {},
    {'@docusaurus/core': '^2 || <script>'},
  );
  injected['html-webpack-plugin'] = makeManifest('5.6.8', {'html-minifier-terser': '^6.0.2`x'});
  const md = formatMarkdownReport(evaluateUpstreamCompat(injected));
  assert.match(md, /@easyops-cn\/docusaurus-search-local/);
  assert.match(md, /html-webpack-plugin/);
  assert.match(md, /\^1\.0\.0\\\|bad/);
  assert.match(md, /&lt;script&gt;/);
  assert.match(md, /\^6\.0\.2'x/);

  assert.equal(escapeMarkdownCell('`^1.0.0` | <script>\nrow'), "'^1.0.0' \\| &lt;script&gt; row");
  assert.equal(escapeGhaData('100%\r\n::error::bad'), '100%25%0D%0A::error::bad');
});

test('domutils v3 backport checks search-local direct domutils range', () => {
  const pinnedOutBySearchLocal = makeBlockedManifests();
  pinnedOutBySearchLocal['@easyops-cn/docusaurus-search-local'] = makeManifest('0.55.3', {
    cheerio: '^1.0.0',
    domutils: '3.2.2',
  });
  pinnedOutBySearchLocal.domutils = makeManifest('4.1.2', {}, {
    '3.2.2': {version: '3.2.2', dependencies: {}},
    '3.2.3': {version: '3.2.3', dependencies: {}},
  });
  assert.equal(evaluateUpstreamCompat(pinnedOutBySearchLocal).domutils.unblocked, false);
});

test('search-local preserves conflicting peerDependencies and dependencies @docusaurus/* ranges without spread masking', () => {
  const conflicting = makeBlockedManifests();
  conflicting['@easyops-cn/docusaurus-search-local'] = makeManifest(
    '0.56.0',
    {'@docusaurus/core': '^3 || ^4', cheerio: '^1.0.0'},
    {},
    {'@docusaurus/core': '^3.0.0'},
  );
  const res = evaluateUpstreamCompat(conflicting);
  assert.equal(res.domutils.searchLocalSupportsDocusaurusV4, false);
  const md = formatMarkdownReport(res);
  assert.match(md, /peer:\^3\.0\.0/);
  assert.match(md, /dep:\^3 \\\|\\\| \^4/);
});

test('probeUpstreamCompat fails closed on registry HTTP error', async () => {
  const fakeFetch = async () => ({ok: false, status: 503, json: async () => ({})});
  await assert.rejects(
    () => probeUpstreamCompat({fetchImpl: fakeFetch}),
    /Registry HTTP 503/,
  );
});
