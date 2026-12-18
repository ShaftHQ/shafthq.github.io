// assert-justified: Wave 1 (#1225) and Wave 2/3 (#1227, #1228) update SEO JSON-LD and built route paths for the dual-product ChaosEngine (/chaos) and SHAFT Engine (/shaft) portal.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

const robots = fs.readFileSync(path.join(root, 'static', 'robots.txt'), 'utf8');
const config = fs.readFileSync(path.join(root, 'docusaurus.config.js'), 'utf8');
const productJsonLd = fs.readFileSync(path.join(root, 'src', 'theme', 'ProductJsonLd.tsx'), 'utf8');
const shaftJsonLd = fs.readFileSync(path.join(root, 'src', 'data', 'shaft-jsonld.ts'), 'utf8');
const rootTheme = fs.readFileSync(path.join(root, 'src', 'theme', 'Root.tsx'), 'utf8');
const index = fs.readFileSync(path.join(root, 'src', 'pages', 'index.tsx'), 'utf8');
const faqs = fs.readFileSync(path.join(root, 'src', 'data', 'homepage-faqs.ts'), 'utf8');
const searchPage = fs.readFileSync(path.join(root, 'src', 'theme', 'SearchPage', 'index.tsx'), 'utf8');
const notFound = fs.readFileSync(path.join(root, 'src', 'theme', 'NotFound', 'Content', 'index.tsx'), 'utf8');
const docMeta = fs.readFileSync(path.join(root, 'src', 'theme', 'DocItem', 'Metadata', 'index.tsx'), 'utf8');
const siteOps = fs.readFileSync(path.join(root, 'docs', 'maintainers', 'site-operations.md'), 'utf8');
const packageJson = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

const requiredBots = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'Google-Extended',
  'PerplexityBot',
  'ClaudeBot',
  'Claude-SearchBot',
  'Applebot-Extended',
  'bingbot',
];

for (const bot of requiredBots) {
  assert(robots.includes(`User-agent: ${bot}`), `robots.txt must name ${bot}`);
  const block = robots.split(`User-agent: ${bot}`)[1].split('User-agent:')[0];
  assert(/Allow:\s*\//.test(block), `${bot} must Allow /`);
  assert(/Disallow:\s*\/assets\//.test(block), `${bot} must Disallow /assets/`);
}
assert(robots.includes('llms.txt'), 'robots.txt must point agents at llms.txt');
assert(robots.includes('Sitemap: https://docs.automatest.org/sitemap.xml'), 'robots.txt must keep the sitemap line');
assert(!/Disallow:\s*\/\s*$/m.test(robots.split('User-agent: GPTBot')[1].split('User-agent:')[0]), 'Do not Disallow / for GPTBot');

assert(!/type:\s*'application\/ld\+json'/.test(config), 'Config headTags must not emit ld+json (moved to ProductJsonLd)');
assert(shaftJsonLd.includes("'SoftwareSourceCode'") || shaftJsonLd.includes('"SoftwareSourceCode"'), 'shaft-jsonld must emit SoftwareSourceCode');
assert(shaftJsonLd.includes('https://central.sonatype.com/artifact/io.github.shafthq/shaft-engine'), 'Organization sameAs must include Maven Central');
assert(shaftJsonLd.includes('https://www.selenium.dev/ecosystem/#frameworks'), 'Organization sameAs must include Selenium ecosystem');
assert(shaftJsonLd.includes("codeRepository: 'https://github.com/AutomatestHQ/shaft'"), 'SoftwareApplication must name the code repository');
assert(productJsonLd.includes('isChaosEngineRoute') && productJsonLd.includes('/chaos'), 'ProductJsonLd must suppress SHAFT Software* on ChaosEngine routes');
assert(rootTheme.includes('ProductJsonLd'), 'Root must mount ProductJsonLd');
assert(config.includes("ignorePatterns: ['/search']") || config.includes('ignorePatterns: ["/search"]'), 'Sitemap must ignore /search');
assert(config.includes("label: 'llms.txt'") && (config.includes("href: 'pathname:///llms.txt'") || config.includes("href: '/llms.txt'")), 'Footer must link llms.txt for humans/agents');
assert(/name:\s*'msvalidate\.01'/.test(config), 'themeConfig.metadata must include Bing msvalidate.01');
const msvalidateMatch = config.match(/name:\s*'msvalidate\.01',\s*content:\s*'([A-F0-9]+)'/i);
assert(msvalidateMatch && msvalidateMatch[1].length >= 16, 'msvalidate.01 content must be a non-empty hex token');

assert(faqs.includes('FAQPage') && faqs.includes('getHomepageFaqs') && faqs.includes('Is SHAFT free to use?'), 'Shared FAQ data must power FAQPage');
assert(!/[\u0600-\u06FF]/.test(faqs), 'Homepage FAQs must not contain Arabic script');
assert(index.includes('PORTAL_FAQS') && index.includes('buildPortalJsonLd') && index.includes('application/ld+json'), 'Homepage must render visible FAQs and dual-product JSON-LD');

assert(searchPage.includes('noindex') && searchPage.includes('@theme-original/SearchPage'), 'Search page must wrap original with noindex');
assert(notFound.includes('noindex') && notFound.includes('@theme-original/NotFound/Content'), '404 Content must wrap original with noindex');
assert(docMeta.includes('BreadcrumbList') && docMeta.includes('useSidebarBreadcrumbs'), 'Docs metadata must emit BreadcrumbList');
const crumbSd = fs.readFileSync(path.join(root, 'src', 'theme', 'DocBreadcrumbs', 'StructuredData', 'index.tsx'), 'utf8');
assert(crumbSd.includes('return null'), 'DocBreadcrumbs StructuredData must be suppressed to avoid duplicate BreadcrumbList');

assert(siteOps.includes('## AI / search visibility') && siteOps.includes('What is SHAFT_ENGINE test automation?'), 'Maintainer ops must include the AI visibility checklist');
assert(packageJson.scripts['test:homepage'].includes('seo-ai-visibility.test.js'), 'Homepage test script must run the SEO contract');

const requireBuild = process.argv.includes('--require-build');
const buildDir = path.join(root, 'build');
const resolveBuiltPage = (...parts) => {
  const asDirIndex = path.join(buildDir, ...parts, 'index.html');
  if (fs.existsSync(asDirIndex)) return asDirIndex;
  const last = parts[parts.length - 1] + '.html';
  const asFile = path.join(buildDir, ...parts.slice(0, -1), last);
  if (fs.existsSync(asFile)) return asFile;
  return null;
};
if (requireBuild) {
  assert(fs.existsSync(buildDir), 'Build directory must exist when --require-build is passed');
}
if (requireBuild || fs.existsSync(buildDir)) {
  const parseJsonLdNodes = (html) =>
    [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].flatMap((m) => {
      const d = JSON.parse(m[1]);
      return Array.isArray(d['@graph']) ? d['@graph'] : [d];
    });
  const assertNoIndexRobots = (html, label) => {
    const tags = [...html.matchAll(/<meta\b[^>]*>/gi)]
      .map((m) => m[0])
      .filter((t) => /\bname=(["']?)robots\1(?=[\s/>])/i.test(t));
    assert(tags.length > 0, `${label} must include a <meta name="robots"> tag`);
    assert(
      tags.some((t) => /\bcontent=(["']?)[^"'>]*\bnoindex\b/i.test(t)),
      `${label} must contain robots noindex`,
    );
    assert(
      !tags.some((t) => /\bcontent=(["']?)[^"'>]*(?<!no)\bindex\b/i.test(t)),
      `${label} must not emit a conflicting affirmative index robots tag`,
    );
  };
  const hasMetaDescription = (html) =>
    [...html.matchAll(/<meta\b[^>]*>/gi)]
      .map((m) => m[0])
      .some((t) => /\bname=(["']?)description\1(?=[\s/>])/i.test(t) && /\bcontent=(?:"[^"]+"|'[^']+'|[^\s/>]+)/i.test(t));

  const builtRobots = fs.readFileSync(path.join(buildDir, 'robots.txt'), 'utf8');
  assert(builtRobots.includes('User-agent: GPTBot'), 'Built robots.txt must keep AI Allow groups');
  assert(fs.existsSync(path.join(buildDir, 'llms.txt')), 'Build must emit llms.txt');
  const sitemap = fs.readFileSync(path.join(buildDir, 'sitemap.xml'), 'utf8');
  assert(!/<loc>[^<]*\/search\/?<\/loc>/.test(sitemap), 'Built sitemap must not list /search');
  const searchHtmlPath = resolveBuiltPage('search');
  assert(searchHtmlPath, 'Built /search page must exist');
  assertNoIndexRobots(fs.readFileSync(searchHtmlPath, 'utf8'), 'Built /search');
  const homeHtml = fs.readFileSync(path.join(buildDir, 'index.html'), 'utf8');
  assert(/<title\b[^>]*>[^<]+<\/title>/i.test(homeHtml), 'Built homepage must include <title>');
  assert(hasMetaDescription(homeHtml), 'Built homepage must include <meta name="description">');
  const homeLdScripts = [...homeHtml.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)];
  assert(homeLdScripts.length === 1, `Built homepage must have exactly 1 ld+json script, got ${homeLdScripts.length}`);
  const homeNodes = parseJsonLdNodes(homeHtml);
  const homeApps = homeNodes.filter((n) => n['@type'] === 'SoftwareApplication').map((n) => n.name);
  assert(homeNodes.some((n) => n['@type'] === 'FAQPage'), 'Built homepage must include FAQPage JSON-LD node');
  assert(homeApps.includes('ChaosEngine') && homeApps.includes('SHAFT Engine'), 'Built homepage must include both ChaosEngine and SHAFT Engine SoftwareApplication nodes');
  const cePath = resolveBuiltPage('chaos');
  if (requireBuild) assert(cePath, 'Built /chaos page must exist');
  if (cePath) {
    const ceNodes = parseJsonLdNodes(fs.readFileSync(cePath, 'utf8'));
    const ceApps = ceNodes.filter((n) => n['@type'] === 'SoftwareApplication').map((n) => n.name);
    assert(!ceApps.includes('SHAFT Engine'), 'Built ChaosEngine doc must not include SHAFT SoftwareApplication');
    assert(ceApps.includes('ChaosEngine'), 'Built ChaosEngine doc must include ChaosEngine SoftwareApplication');
  }
  const overviewHtmlPath = resolveBuiltPage('shaft');
  if (requireBuild) assert(overviewHtmlPath, 'Built /shaft page must exist');
  if (overviewHtmlPath) {
    const overviewNodes = parseJsonLdNodes(fs.readFileSync(overviewHtmlPath, 'utf8'));
    assert(overviewNodes.some((n) => n['@type'] === 'BreadcrumbList'), 'Built SHAFT docs overview must include BreadcrumbList JSON-LD node');
  }
  assertNoIndexRobots(fs.readFileSync(path.join(buildDir, '404.html'), 'utf8'), 'Built 404.html');

  for (const blogParts of [['blog'], ['blog', 'page', '2'], ['blog', 'archive']]) {
    const blogHtmlPath = resolveBuiltPage(...blogParts);
    if (requireBuild) assert(blogHtmlPath, `Built /${blogParts.join('/')} page must exist`);
    if (blogHtmlPath) {
      assert(hasMetaDescription(fs.readFileSync(blogHtmlPath, 'utf8')), `Built /${blogParts.join('/')} must emit <meta name="description">`);
    }
  }

  // Site-wide built HTML invariants: valid JSON-LD, img alt attributes, and single-H1 pages.
  const walkHtml = (dir, out = []) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walkHtml(full, out);
      else if (entry.name.endsWith('.html')) out.push(full);
    }
    return out;
  };
  const multiH1Pages = [];
  const missingAltPages = [];
  for (const htmlFile of walkHtml(buildDir)) {
    const rel = path.relative(buildDir, htmlFile);
    if (/^google[a-z0-9]+\.html$/i.test(rel)) continue;
    const html = fs.readFileSync(htmlFile, 'utf8');
    if (/http-equiv=(["']?)refresh\1/i.test(html)) continue;
    for (const match of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
      try {
        JSON.parse(match[1]);
      } catch (err) {
        throw new Error(`Invalid JSON-LD in built ${rel}: ${err.message}`);
      }
    }
    for (const img of html.matchAll(/<img\b([^>]*)>/gi)) {
      if (!/\balt=/i.test(img[1])) missingAltPages.push(rel);
    }
    const h1Count = (html.match(/<h1[\s>]/gi) || []).length;
    if (h1Count > 1) multiH1Pages.push(`${rel} (${h1Count})`);
  }
  assert(missingAltPages.length === 0, `Built pages with <img> missing alt: ${missingAltPages.slice(0, 5).join(', ')}`);
  assert(multiH1Pages.length === 0, `Built pages with multiple <h1> tags: ${multiH1Pages.slice(0, 5).join(', ')}`);
}

console.log('SEO and AI visibility contract checks passed.');
