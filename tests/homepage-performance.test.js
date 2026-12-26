// assert-justified: Wave 1 (#1225) and Wave 4 (#1229) replace the SHAFT-only landing page and AutoBot with the ChaosEngine-led dual-product portal and ChaosDock.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.join(__dirname, '..');
const packageJson = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const index = fs.readFileSync(path.join(root, 'src', 'pages', 'index.tsx'), 'utf8');
const styles = fs.readFileSync(path.join(root, 'src', 'pages', 'index.module.css'), 'utf8');
const tokens = fs.readFileSync(path.join(root, 'src', 'css', 'tokens.css'), 'utf8');
const chaosDock = fs.readFileSync(path.join(root, 'src', 'components', 'Chaos', 'ChaosDock.tsx'), 'utf8');
const mdxComponents = fs.readFileSync(path.join(root, 'src', 'theme', 'MDXComponents.js'), 'utf8');
const config = fs.readFileSync(path.join(root, 'docusaurus.config.js'), 'utf8');
const projectSignals = JSON.parse(fs.readFileSync(path.join(root, 'src', 'data', 'project-signals.json'), 'utf8'));

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

// #1225: Dual-brand tokens budget & baseUrlIssueBanner suppression
assert(Buffer.byteLength(tokens, 'utf8') < 3072, 'src/css/tokens.css must remain strictly under 3,072 bytes.');
assert(config.includes('baseUrlIssueBanner: false'), 'docusaurus.config.js must suppress baseUrlIssueBanner (F-01).');
assert(config.includes('respectPrefersColorScheme: true'), 'The site must follow the visitor colour scheme.');

// #1225: ChaosEngine-led dual-product landing page
assert(index.includes('<main data-testid="landing-main">'), 'Homepage must retain one semantic main landmark.');
assert(index.includes('data-product="chaos"') && index.includes('data-product="shaft"'), 'Homepage hero must present both ChaosEngine and SHAFT Engine cards.');
assert(index.includes('ChaosEngine') && index.includes('SHAFT Engine'), 'Homepage must feature both ChaosEngine and SHAFT Engine.');
assert(index.includes('projectSignals.engineVersion') && index.includes('projectSignals.stars'), 'Homepage SHAFT card must read build-time project signals.');
assert(fs.existsSync(path.join(root, 'scripts', 'fetch-project-signals.mjs')) && packageJson.scripts.build.includes('fetch-project-signals.mjs'), 'Build must refresh project signals before docusaurus build.');
assert(index.includes('buildPortalJsonLd') && index.includes('application/ld+json'), 'Homepage must emit dual-product SoftwareApplication + FAQPage JSON-LD.');
assert(index.includes('preload="none"') && index.includes('<track') && index.includes('kind="captions"'), 'Overview video must lazy-load and provide English WebVTT captions (F-05).');
assert(index.includes('@theme/ThemedImage'), 'Homepage must use @theme/ThemedImage for theme-adaptive brand and evidence SVGs (F-06).');
assert(index.includes('codeRow'), 'Homepage snippets must use 2-column .codeRow Copy clearance (F-04).');
assert(!index.includes('<footer'), 'Landing page must not add a second footer landmark.');

// #1225 F-02: Responsive @media blocks must follow base rules and avoid infinite CSS animations
const lastBaseRuleIdx = styles.indexOf('.faqAnswer');
const firstMediaIdx = styles.indexOf('@media');
assert(firstMediaIdx > lastBaseRuleIdx, 'Responsive @media blocks in index.module.css must appear strictly after base rules (F-02).');
assert(!/infinite/.test(styles), 'index.module.css must not use infinite CSS animations.');
assert(!/library\.add\(\s*fa[sb]/.test(chaosDock + mdxComponents), 'No component may register the whole Font Awesome icon set.');

// #1075 / social card integrity
assert(config.includes("content: siteAsset('/img/social-card.png')"), 'Open Graph metadata must use the Caliber docs social card.');
assert(!fs.existsSync(path.join(root, '.imgbotconfig')), 'ImgBot was removed (#1075); do not reintroduce an image-rewriting bot config.');
const socialCardPath = path.join(root, 'static', 'img', 'shaft-social-card.png');
const socialCard = fs.readFileSync(socialCardPath);
assert(socialCard.subarray(0, 8).toString('hex') === '89504e470d0a1a0a', 'The shipped social card must have the complete PNG signature.');
assert(socialCard.readUInt32BE(16) === 1200 && socialCard.readUInt32BE(20) === 630, 'The shipped social card must be exactly 1200x630.');
const crypto = require('crypto');
const socialCardSha = crypto.createHash('sha256').update(socialCard).digest('hex');
assert(
  socialCardSha === '3be045ce4c0f99f7a867148c7c232328b87cdb04cc159782c30483c4c3b27248',
  `static/img/shaft-social-card.png must match canonical Caliber v2.0 og-shaft-1200x630.png (got ${socialCardSha}).`,
);
const hubCardPath = path.join(root, 'static', 'img', 'social-card.png');
const hubCard = fs.readFileSync(hubCardPath);
assert(hubCard.subarray(0, 8).toString('hex') === '89504e470d0a1a0a', 'static/img/social-card.png must have the complete PNG signature.');
assert(hubCard.readUInt32BE(16) === 1200 && hubCard.readUInt32BE(20) === 630, 'static/img/social-card.png must be exactly 1200x630.');
const hubCardSha = crypto.createHash('sha256').update(hubCard).digest('hex');
assert(
  hubCardSha === 'a15b84cbfa9987282da116ce02a89fa61d6e3e7da15c75df83829f96be9c58af',
  `static/img/social-card.png must match canonical Caliber v2.0 og-docs-hub-1200x630.png (got ${hubCardSha}).`,
);
const socialCardGenerator = fs.readFileSync(path.join(root, 'scripts', 'generate-homepage-social-card.mjs'), 'utf8');
assert(socialCardGenerator.includes('drawScaledContain(reportDashboard'), 'The social card must preserve the report aspect ratio.');
assert(!/chromium|font-family|Arial|Helvetica|Consolas/.test(socialCardGenerator), 'Social-card bytes must not depend on a browser or host-installed font renderer.');
assert(
  !/\[0,\s*51,\s*92,\s*(?:180|255)\]/.test(socialCardGenerator) &&
    socialCardGenerator.includes('drawScaledContain(reportDashboard, 614, 178, 534, 404, [15, 23, 42, 255])'),
  'Social-card generator must emit #0F172A Stealth Obsidian card slabs, not #00335C dark slabs (#1436).',
);

// Workflow checks
const prBuild = fs.readFileSync(path.join(root, '.github', 'workflows', 'pr-build.yml'), 'utf8');
const runs = prBuild.split('\n').filter((line) => /^\s*run:/.test(line));
assert(runs.some((line) => line.includes('tests/e2e/homepage.spec.js') && !line.includes('--grep') && line.includes('--project=chromium')), 'PR gate must run the full homepage spec on Chromium.');
assert(runs.some((line) => line.includes('tests/e2e/reduced-motion-collapse.spec.js')), 'PR gate must run the reduced-motion collapse spec.');
for (const workflow of ['pr-build.yml', 'deploy.yml', 'a11y-nightly.yml', 'update-sitemap.yml']) {
  const text = fs.readFileSync(path.join(root, '.github', 'workflows', workflow), 'utf8');
  const steps = text.split(/\n(?=\s*- (?:name|uses):)/).filter((step) => /run:\s*yarn build\s*$/m.test(step));
  assert(steps.length > 0, `${workflow} must have a yarn build step.`);
  for (const step of steps) {
    assert(/env:\s*\n\s*GITHUB_TOKEN:\s*\$\{\{\s*github\.token\s*\}\}/.test(step), `${workflow} build step must pass GITHUB_TOKEN.`);
    assert(/GOOGLE_OAUTH_CLIENT_ID:\s*\$\{\{\s*vars\.GOOGLE_OAUTH_CLIENT_ID\s*\}\}/.test(step), `${workflow} build step must pass vars.GOOGLE_OAUTH_CLIENT_ID (#1247).`);
    assert(/GOOGLE_OAUTH_QUOTA_MODE:\s*\$\{\{\s*vars\.GOOGLE_OAUTH_QUOTA_MODE\s*\}\}/.test(step), `${workflow} build step must pass vars.GOOGLE_OAUTH_QUOTA_MODE (#1247).`);
  }
}
assert(packageJson.scripts['test:homepage'].includes('tests/project-signals.test.mjs'), 'test:homepage must run the project-signals validation tests.');
assert(packageJson.scripts['test:docs'].includes('tests/faicon-props.test.mjs'), 'test:docs must reject string FAIcon icon props.');
assert(/^\d+$/.test(projectSignals.javaVersion), 'Committed javaVersion must be a number, never undefined.');

console.log('Homepage performance and dual-portal contract checks passed.');
