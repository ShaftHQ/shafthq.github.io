import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';
import { CALIBER_RETIRED_RE, hasUnsafeSvg } from '../scripts/verify_brand_manifest.mjs';

const require = createRequire(import.meta.url);
const sax = require('sax');

const ROOT = path.resolve(import.meta.dirname, '..');

function assertValidCaliberSvg(relPath, requiredTokens) {
  const fullPath = path.join(ROOT, relPath);
  const raw = fs.readFileSync(fullPath, 'utf8');
  const parser = sax.parser(true);
  let xmlError = null;
  parser.onerror = (err) => {
    xmlError = err;
  };
  parser.write(raw).close();
  assert.equal(xmlError, null, `Malformed SVG XML in ${relPath}: ${xmlError?.message}`);
  assert.match(raw, /data-geometry="caliber-v1"/, `Missing caliber-v1 marker in ${relPath}`);
  assert.match(raw, /viewBox="0 0 840 310"/, `Unexpected viewBox in ${relPath}`);
  assert.match(raw, /width="840"\s+height="310"/, `Missing 840x310 dimensions in ${relPath}`);
  assert.match(raw, /prefers-reduced-motion:\s*reduce/, `Missing reduced-motion CSS in ${relPath}`);
  assert.equal(hasUnsafeSvg(raw), false, `Unsafe SVG construct in ${relPath}`);
  assert.doesNotMatch(raw, CALIBER_RETIRED_RE, `Retired legacy hex in ${relPath}`);
  assert.doesNotMatch(raw, /#005596/i, `Legacy Sapphire #005596 found in ${relPath}`);
  for (const token of requiredTokens) {
    assert.ok(raw.toUpperCase().includes(token), `Missing token ${token} in ${relPath}`);
  }
}

function assertDualThemeMdx(relMdx, darkSrc, lightSrc) {
  const mdx = fs.readFileSync(path.join(ROOT, relMdx), 'utf8');
  assert.match(mdx, /className="caliber-lockup-frame"/, `Missing caliber-lockup-frame in ${relMdx}`);
  const imgTags = [...mdx.matchAll(/<img\b[\s\S]*?\/>/g)].map((m) => m[0]);
  const darkImg = imgTags.find((tag) => tag.includes('caliber-only-dark'));
  const lightImg = imgTags.find((tag) => tag.includes('caliber-only-light'));
  assert.ok(darkImg && darkImg.includes(darkSrc), `Missing dark SVG ${darkSrc} in ${relMdx}`);
  assert.ok(lightImg && lightImg.includes(lightSrc), `Missing light SVG ${lightSrc} in ${relMdx}`);
  for (const [label, tag] of [['dark', darkImg], ['light', lightImg]]) {
    assert.match(tag, /width="840"/, `Missing width="840" on ${label} img in ${relMdx}`);
    assert.match(tag, /height="310"/, `Missing height="310" on ${label} img in ${relMdx}`);
    assert.doesNotMatch(tag, /display\s*:/i, `Inline display override on ${label} img in ${relMdx}`);
  }
  return mdx;
}

test('static/{install,install.sh,install.ps1} are hardened zero-drift trampolines', () => {
  for (const rel of ['static/install', 'static/install.sh']) {
    const full = path.join(ROOT, rel);
    const txt = fs.readFileSync(full, 'utf8');
    execFileSync('sh', ['-n', full]);
    assert.match(txt, /AutomatestHQ\/chaos-engine/);
    assert.match(txt, /raw\.githubusercontent\.com\/\$\{ce_repo\}\/\$\{ce_ref\}\/install/);
    assert.match(txt, /--proto =https --tlsv1\.2/);
    assert.match(txt, /--https-only/);
    assert.match(txt, /--max-filesize 2097152/);
    assert.match(txt, /HTML instead of installer script/);
    assert.doesNotMatch(txt, /--source\b/, `${rel} must not pass removed --source flag`);
    assert.doesNotMatch(txt, /--scope user/, `${rel} must not hardcode --scope user`);
  }

  const polyglot = fs.readFileSync(path.join(ROOT, 'static/install'), 'utf8');
  assert.match(polyglot, /___CE_PS_END___/);
  assert.match(polyglot, /Tls12/);
  assert.match(polyglot, /\$ProgressPreference='SilentlyContinue'/);

  const ps1 = fs.readFileSync(path.join(ROOT, 'static/install.ps1'), 'utf8');
  assert.match(ps1, /AutomatestHQ\/chaos-engine/);
  assert.match(ps1, /Tls12/);
  assert.match(ps1, /\$ProgressPreference\s*=\s*'SilentlyContinue'/);
  assert.match(ps1, /HTML instead of installer script/);
  assert.match(ps1, /2027-01-23/);

  const sh = fs.readFileSync(path.join(ROOT, 'static/install.sh'), 'utf8');
  assert.match(sh, /2027-01-23/);
});

test('ChaosInstallerGrid uses Title Case, Caliber Duo font variables, and Lucide outline icons', () => {
  const tsx = fs.readFileSync(path.join(ROOT, 'src/components/ChaosInstallerGrid/index.tsx'), 'utf8');
  const css = fs.readFileSync(path.join(ROOT, 'src/components/ChaosInstallerGrid/styles.module.css'), 'utf8');
  assert.match(tsx, /aria-label="Chaos Engine 10-host installer"/);
  assert.doesNotMatch(tsx, /aria-label="ChaosEngine/);
  assert.match(tsx, /M20 6 9 17l-5-5/, 'Expected Lucide Check icon path');
  assert.match(tsx, /M4 16c-1\.1 0-2-\.9-2-2V4/, 'Expected Lucide Copy icon path');
  assert.match(tsx, /points="4 17 10 11 4 5"/, 'Expected Lucide Terminal icon path');
  assert.match(css, /--caliber-font-display/);
  assert.match(css, /--caliber-font-text/);
  assert.match(css, /--caliber-font-mono/);
  assert.doesNotMatch(css, /#005596/i);
});

test('IGN, FRG, and CVE dual-theme SVGs and MDX guides satisfy Caliber v2.0 and live contract invariants', () => {
  assertValidCaliberSvg('static/img/chaos/caliber-installer-pipeline-dark.svg', ['#0F172A', '#162033', '#526378', '#C4162A']);
  assertValidCaliberSvg('static/img/chaos/caliber-installer-pipeline-light.svg', ['#FFFFFF', '#F2F7FC', '#526378', '#00335C', '#C4162A']);
  assertValidCaliberSvg('static/img/chaos/frg-undo-swarm-headless-dark.svg', ['#0F172A', '#162033', '#526378', '#C4162A']);
  assertValidCaliberSvg('static/img/chaos/frg-undo-swarm-headless-light.svg', ['#FFFFFF', '#F2F7FC', '#526378', '#00335C', '#C4162A']);
  assertValidCaliberSvg('static/img/chaos/cve-watchtower-architecture-dark.svg', ['#0F172A', '#162033', '#526378', '#C4162A']);
  assertValidCaliberSvg('static/img/chaos/cve-watchtower-architecture-light.svg', ['#FFFFFF', '#F2F7FC', '#526378', '#00335C', '#C4162A']);

  const quickstartMdx = assertDualThemeMdx(
    'docs-chaos/install/quickstart.mdx',
    '/img/chaos/caliber-installer-pipeline-dark.svg',
    '/img/chaos/caliber-installer-pipeline-light.svg',
  );
  assert.match(quickstartMdx, /CHAOS_ENGINE_STAGE_DIR/);
  assert.match(quickstartMdx, /CHAOS_ENGINE_FORCE_TTY/);

  const frgMdx = assertDualThemeMdx(
    'docs-chaos/agents/forge-cli-undo-swarm-and-headless-governance.mdx',
    '/img/chaos/frg-undo-swarm-headless-dark.svg',
    '/img/chaos/frg-undo-swarm-headless-light.svg',
  );
  for (const needle of [
    'forge_undo_swarm_and_plan_guard.py',
    'BashAwareShadowUndo',
    'PlanAndHeadlessGuard',
    'SwarmWorktreeGuard',
    'AtomicSessionCheckpointer',
    'MAX_APPROVALS = 1',
    '75a519eda807d1be667f69fc0ca8b9561c1bdcf3',
  ]) {
    assert.ok(frgMdx.includes(needle), `FRG MDX missing ${needle}`);
  }

  const cveMdx = assertDualThemeMdx(
    'docs-chaos/agents/cve-threat-intel-and-estate-watchtower.mdx',
    '/img/chaos/cve-watchtower-architecture-dark.svg',
    '/img/chaos/cve-watchtower-architecture-light.svg',
  );
  for (const needle of [
    'cve_triage_and_ssvc_governor.py',
    'SSVC v2.1',
    'chaos-cve-risk-v1.0',
    'MAX_EAGER_TOOLS = 4',
    'MAX_EAGER_SCHEMA_TOKENS = 1800',
    'HIBP_FULL_SECRET_EGRESS_FORBIDDEN',
    'assert_safe_xml_payload',
    'manifest://tool-hash',
  ]) {
    assert.ok(cveMdx.includes(needle), `CVE MDX missing ${needle}`);
  }

  const sidebar = fs.readFileSync(path.join(ROOT, 'sidebarsChaos.js'), 'utf8');
  const llms = fs.readFileSync(path.join(ROOT, 'scripts/build-dual-llms-txt.mjs'), 'utf8');
  for (const slug of [
    'agents/cve-threat-intel-and-estate-watchtower',
    'agents/forge-cli-undo-swarm-and-headless-governance',
  ]) {
    assert.ok(sidebar.includes(`'${slug}'`), `sidebarsChaos.js missing ${slug}`);
    assert.ok(llms.includes(`'/chaos/${slug}'`), `build-dual-llms-txt.mjs missing /chaos/${slug}`);
  }

  const agentTooling = fs.readFileSync(path.join(ROOT, 'docs/maintainers/agent-tooling.md'), 'utf8');
  assert.doesNotMatch(agentTooling, /AutomatestHQ\/shaft\/main\/chaos-engine\/install\.(sh|ps1)/);
});
