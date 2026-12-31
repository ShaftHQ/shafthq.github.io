// SPDX-License-Identifier: MIT
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function read(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function evalConfigWithEnv(envOverrides) {
  const script = `
    (async () => {
      const factory = require(${JSON.stringify(path.join(ROOT, 'docusaurus.config.js'))});
      const cfg = await factory();
      const blog = cfg.presets[0][1].blog.editUrl;
      const chaos = cfg.plugins.find((p) => Array.isArray(p) && p[1]?.id === 'chaos')[1].editUrl;
      const shaft = cfg.plugins.find((p) => Array.isArray(p) && p[1]?.id === 'shaft')[1].editUrl;
      console.log(JSON.stringify({
        organizationName: cfg.organizationName,
        projectName: cfg.projectName,
        blog,
        chaos,
        shaft,
      }));
    })().catch((err) => { console.error(err); process.exit(1); });
  `;
  const cleanEnv = { ...process.env };
  delete cleanEnv.DOCS_REPO_SLUG;
  delete cleanEnv.DOCS_EDIT_BRANCH;
  delete cleanEnv.GITHUB_REPOSITORY;
  delete cleanEnv.GITHUB_BASE_REF;
  delete cleanEnv.GITHUB_REF_NAME;
  const out = execFileSync(process.execPath, ['-e', script], {
    cwd: ROOT,
    env: { ...cleanEnv, ...envOverrides },
    encoding: 'utf8',
  });
  return JSON.parse(out.trim());
}

test('P6 / #1539 / #1551 workflows target main only with default_sha and zero hardcoded master triggers', () => {
  const deploy = read('.github/workflows/deploy.yml');
  assert.match(deploy, /push:\r?\n\s+branches:\r?\n\s+- main\r?\n/);
  assert.doesNotMatch(deploy, /branches:\r?\n\s+- master\b/);
  assert.doesNotMatch(deploy, /head_branch == 'master'/);
  assert.match(deploy, /head_branch == 'main'/);
  assert.doesNotMatch(deploy, /\bmaster_sha\b/);
  assert.match(deploy, /\bdefault_sha\b/);
  assert.match(deploy, /ref:\s*\$\{\{\s*github\.event_name == 'workflow_run' && github\.event\.workflow_run\.head_branch \|\| github\.sha\s*\}\}/);
  assert.doesNotMatch(deploy, /github\.event_name == 'workflow_run' && 'master'/);

  const sitemap = read('.github/workflows/update-sitemap.yml');
  assert.match(sitemap, /push:\r?\n\s+branches:\r?\n\s+- main\r?\n/);
  assert.doesNotMatch(sitemap, /branches:\r?\n\s+- master\b/);

  const dependabotAutoMerge = read('.github/workflows/dependabot-auto-merge.yml');
  assert.doesNotMatch(dependabotAutoMerge, /--base\s+master\b/);
  assert.doesNotMatch(dependabotAutoMerge, /\bmaster\b/);
  assert.match(dependabotAutoMerge, /DEFAULT_BRANCH:\s*\$\{\{\s*github\.event\.repository\.default_branch\s*\}\}/);
  assert.match(dependabotAutoMerge, /--base\s+"\$default_branch"/);

  const releaseSync = read('.github/workflows/release-sync.yml');
  assert.doesNotMatch(releaseSync, /--base\s+master\b/);
  assert.match(releaseSync, /DEFAULT_BRANCH:\s*\$\{\{\s*github\.event\.repository\.default_branch\s*\}\}/);
  assert.match(releaseSync, /--base\s+"\$default_branch"/);
});

test('docusaurus.config.js sets AutomatestHQ/docs and resolves editUrl safely pre- and post-transfer (#1539)', () => {
  const preTransfer = evalConfigWithEnv({
    GITHUB_REPOSITORY: 'ShaftHQ/shafthq.github.io',
    GITHUB_REF_NAME: 'master',
  });
  assert.equal(preTransfer.organizationName, 'AutomatestHQ');
  assert.equal(preTransfer.projectName, 'docs');
  assert.equal(preTransfer.blog, 'https://github.com/ShaftHQ/shafthq.github.io/blob/main');
  assert.equal(preTransfer.chaos, 'https://github.com/ShaftHQ/shafthq.github.io/blob/main');
  assert.equal(preTransfer.shaft, 'https://github.com/ShaftHQ/shafthq.github.io/blob/main');

  const postTransfer = evalConfigWithEnv({
    GITHUB_REPOSITORY: 'AutomatestHQ/docs',
    GITHUB_REF_NAME: 'main',
  });
  assert.equal(postTransfer.blog, 'https://github.com/AutomatestHQ/docs/blob/main');
  assert.equal(postTransfer.chaos, 'https://github.com/AutomatestHQ/docs/blob/main');
  assert.equal(postTransfer.shaft, 'https://github.com/AutomatestHQ/docs/blob/main');

  const prPreTransfer = evalConfigWithEnv({
    GITHUB_REPOSITORY: 'ShaftHQ/shafthq.github.io',
    GITHUB_BASE_REF: 'master',
    GITHUB_REF_NAME: '1556/merge',
  });
  assert.equal(prPreTransfer.blog, 'https://github.com/ShaftHQ/shafthq.github.io/blob/main');

  const prPostTransfer = evalConfigWithEnv({
    GITHUB_REPOSITORY: 'AutomatestHQ/docs',
    GITHUB_BASE_REF: 'main',
    GITHUB_REF_NAME: '1600/merge',
  });
  assert.equal(prPostTransfer.blog, 'https://github.com/AutomatestHQ/docs/blob/main');

  const explicitOverride = evalConfigWithEnv({
    DOCS_REPO_SLUG: 'ShaftHQ/shafthq.github.io',
    DOCS_EDIT_BRANCH: 'master',
    GITHUB_REPOSITORY: 'AutomatestHQ/docs',
    GITHUB_REF_NAME: 'main',
  });
  assert.equal(explicitOverride.blog, 'https://github.com/ShaftHQ/shafthq.github.io/blob/master');

  const whitespaceFallback = evalConfigWithEnv({
    DOCS_REPO_SLUG: '   ',
    DOCS_EDIT_BRANCH: '  ',
    GITHUB_REPOSITORY: 'AutomatestHQ/docs',
    GITHUB_REF_NAME: 'main',
  });
  assert.equal(whitespaceFallback.blog, 'https://github.com/AutomatestHQ/docs/blob/main');

  const localDefault = evalConfigWithEnv({});
  assert.equal(localDefault.organizationName, 'AutomatestHQ');
  assert.equal(localDefault.projectName, 'docs');
  assert.equal(localDefault.blog, 'https://github.com/AutomatestHQ/docs/blob/main');
});

test('CaliberDocsHeroMedia and docs kit CSS provide #0F172A Obsidian docs-matte Hero GIF support (#1539)', () => {
  const css = read('src/css/caliber-v21-docs-kit.css');
  assert.match(css, /--cal-v21-docs-matte:\s*#FFFFFF;/);
  assert.match(css, /--cal-v21-docs-matte:\s*#0F172A;/);
  assert.match(css, /\.cal-v21-docs-hero-frame\s*\{[^}]*line-height:\s*0;/s);
  assert.match(css, /\.cal-v21-docs-hero-frame img\s*\{[^}]*vertical-align:\s*bottom;/s);
  assert.doesNotMatch(css, /#0D1117/i, 'Docs matte CSS must use #0F172A Obsidian, never #0D1117 GitHub dark matte');

  const comp = read('src/components/CaliberDocsHeroMedia.tsx');
  assert.match(comp, /CALIBER_DOCS_DARK_MATTE_HEX\s*=\s*'#0F172A'/);
  assert.match(comp, /<picture className="caliber-only-light">/);
  assert.match(comp, /<picture className="caliber-only-dark">/);
  assert.match(comp, /<source media="\(prefers-reduced-motion: reduce\)" srcSet=\{reducedMotionLightSrc\}/);
  assert.match(comp, /<source media="\(prefers-reduced-motion: reduce\)" srcSet=\{reducedMotionDarkSrc\}/);
  assert.match(comp, /data-reduced-motion="media"/);
  assert.doesNotMatch(comp, /useState\(|useEffect\(/, 'SSR reduced-motion fallback must not rely on client hydration');
  assert.match(comp, /width=\{width\}/);
  assert.match(comp, /height=\{height\}/);

  const customCss = read('src/css/custom.css');
  assert.match(customCss, /@layer\s+caliber-base,\s*caliber-theme-swap;/);
  assert.match(customCss, /@layer\s+caliber-theme-swap\s*\{[\s\S]*\.caliber-only-dark/);
  assert.match(customCss, /\.cal-v21-docs-hero-frame\s+\.caliber-only-dark[\s\S]*display:\s*block;/);
});

test('compiled CSS preserves @layer caliber-base strictly before @layer caliber-theme-swap and SSR emits <picture> fallback (#1561)', (t) => {
  const requireBuild = process.env.REQUIRE_BUILD === '1';
  const cssDir = path.join(ROOT, 'build', 'assets', 'css');
  const indexHtmlPath = path.join(ROOT, 'build', 'index.html');
  const hasBuild = fs.existsSync(cssDir) && fs.existsSync(indexHtmlPath);

  if (!hasBuild) {
    if (requireBuild) {
      assert.fail('REQUIRE_BUILD=1 set, but build/assets/css or build/index.html is missing');
    }
    t.skip('No build/ output present yet; run REQUIRE_BUILD=1 node --test tests/docs-transfer-and-matte-preflight.test.mjs after yarn build');
    return;
  }

  const cssFiles = fs.readdirSync(cssDir).filter((name) => name.endsWith('.css'));
  assert.ok(cssFiles.length > 0, 'Expected compiled CSS files in build/assets/css');

  let matchedBundle = null;
  for (const name of cssFiles) {
    const content = fs.readFileSync(path.join(cssDir, name), 'utf8');
    const baseOffset = content.indexOf('@layer caliber-base{');
    const swapOffset = content.indexOf('@layer caliber-theme-swap{');
    if (baseOffset !== -1 || swapOffset !== -1) {
      matchedBundle = { name, content, baseOffset, swapOffset };
      break;
    }
  }

  assert.ok(matchedBundle, 'Expected compiled CSS bundle containing Caliber @layer blocks');
  assert.ok(matchedBundle.baseOffset >= 0, `${matchedBundle.name} missing @layer caliber-base{`);
  assert.ok(matchedBundle.swapOffset >= 0, `${matchedBundle.name} missing @layer caliber-theme-swap{`);
  assert.ok(
    matchedBundle.swapOffset > matchedBundle.baseOffset,
    `${matchedBundle.name}: @layer caliber-theme-swap (${matchedBundle.swapOffset}) must appear strictly after @layer caliber-base (${matchedBundle.baseOffset})`,
  );

  // Confirm swap rules live inside the @layer caliber-theme-swap block after base offset.
  const swapSlice = matchedBundle.content.slice(matchedBundle.swapOffset);
  assert.match(swapSlice, /\.caliber-only-dark/);
  assert.match(swapSlice, /\.cal-v21-docs-hero-frame\s+\.caliber-only-dark/);

  // Confirm SSR homepage emits native <picture><source media="(prefers-reduced-motion: reduce)"> without false data-reduced-motion=false
  // (HTML minifier strips quotes around single-token attributes in production build).
  const html = fs.readFileSync(indexHtmlPath, 'utf8');
  assert.match(html, /data-caliber-hero-matte=["']?obsidian-0F172A["']?(?=[\s>])/);
  assert.match(html, /data-reduced-motion=["']?media["']?(?=[\s>])/);
  assert.doesNotMatch(html, /data-caliber-hero-matte=["']?obsidian-0F172A["']?[^>]*data-reduced-motion=["']?false["']?(?=[\s>])/);
  assert.match(
    html,
    /<picture class=["']?caliber-only-light["']?><source media=["']\(prefers-reduced-motion:\s*reduce\)["'] srcset=["']?[^"'\s>]*hero-light-poster\.png["']?/i,
  );
  assert.match(
    html,
    /<picture class=["']?caliber-only-dark["']?><source media=["']\(prefers-reduced-motion:\s*reduce\)["'] srcset=["']?[^"'\s>]*hero-dark-poster\.png["']?/i,
  );
});
