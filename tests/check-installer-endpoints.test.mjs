import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { CALIBER_RETIRED_RE, hasUnsafeSvg } from '../scripts/verify_brand_manifest.mjs';

const require = createRequire(import.meta.url);
const sax = require('sax');

const ROOT = path.resolve(import.meta.dirname, '..');

function relLum(hex) {
  const n = parseInt(hex.slice(1), 16);
  const chan = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * chan[0] + 0.7152 * chan[1] + 0.0722 * chan[2];
}

function contrastRatio(hexA, hexB) {
  const [l1, l2] = [relLum(hexA), relLum(hexB)].sort((a, b) => b - a);
  return (l1 + 0.05) / (l2 + 0.05);
}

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
  return raw;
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

test('static/{install,install.sh,install.ps1} are hardened zero-drift trampolines with behavioral guards', () => {
  for (const rel of ['static/install', 'static/install.sh']) {
    const full = path.join(ROOT, rel);
    const txt = fs.readFileSync(full, 'utf8');
    execFileSync('sh', ['-n', full]);
    assert.match(txt, /LC_ALL=C/);
    assert.match(txt, /AutomatestHQ\/chaos-engine/);
    assert.match(txt, /raw\.githubusercontent\.com\/\$\{ce_repo\}\/\$\{ce_ref\}\/install/);
    assert.match(txt, /--proto =https --tlsv1\.2/);
    assert.match(txt, /--https-only/);
    assert.match(txt, /--tries=2/);
    assert.match(txt, /--max-filesize 2097152/);
    assert.match(txt, /-le 2097152/);
    assert.match(txt, /HTML instead of installer script/);
    assert.doesNotMatch(txt, /--source\b/, `${rel} must not pass removed --source flag`);
    assert.doesNotMatch(txt, /--scope user/, `${rel} must not hardcode --scope user`);
    assert.doesNotMatch(txt, /CHAOS_ENGINE_REPOSITORY="\$ce_repo"\s+CHAOS_ENGINE_BRANCH="\$ce_ref"/, `${rel} must not clobber upstream env guards`);

    for (const [extraEnv, expectedNeedle] of [
      [{ CHAOS_ENGINE_REPO: 'bad' }, 'invalid CHAOS_ENGINE_REPO'],
      [{ CHAOS_ENGINE_REPO: 'foo./bar' }, 'invalid CHAOS_ENGINE_REPO'],
      [{ CHAOS_ENGINE_REF: 'foo./bar' }, 'invalid CHAOS_ENGINE_REF'],
      [{ CHAOS_ENGINE_REF: 'foo/-bar' }, 'invalid CHAOS_ENGINE_REF'],
      [{ CHAOS_ENGINE_REF: 'main.lock' }, 'invalid CHAOS_ENGINE_REF'],
      [
        { CHAOS_ENGINE_OFFLINE: ' 1 ', HOME: '/nonexistent-ce', XDG_DATA_HOME: '/nonexistent-ce' },
        'offline mode requires local chaos binary',
      ],
    ]) {
      const r = spawnSync('sh', [full], {
        env: { ...process.env, ...extraEnv },
        encoding: 'utf8',
        timeout: 5000,
      });
      assert.equal(r.status, 2, `${rel} expected exit 2 for ${JSON.stringify(extraEnv)}, got ${r.status}`);
      assert.ok(r.stderr.includes(expectedNeedle), `${rel} stderr missing ${expectedNeedle}: ${r.stderr}`);
    }
  }

  // Test POSIX HTML-vs-comment detection snippet extracted from static/install
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ce-html-check-'));
  try {
    const htmlCases = [
      ['\n<!DOCTYPE html><html>', true],
      ['\uFEFF<?xml version="1.0"?>', true],
      ['   <head><title>err</title></head>', true],
      ['  <script>alert(1)</script>', true],
      ['#!/bin/sh\n# see <html> docs\n', false],
    ];
    for (const [idx, [body, shouldReject]] of htmlCases.entries()) {
      const f = path.join(tmpDir, `case-${idx}.txt`);
      fs.writeFileSync(f, body, 'utf8');
      const r = spawnSync(
        'sh',
        [
          '-c',
          'ce_first="$(LC_ALL=C awk \'NR==1{sub(/^\\357\\273\\277/,"")} {sub(/^[[:space:]]+/,""); if (length($0)>0){print tolower(substr($0,1,32)); exit}}\' "$1")"; case "$ce_first" in \'<!doctype\'*|\'<html\'*|\'<?xml\'*|\'<head\'*|\'<body\'*|\'<script\'*) exit 1;; esac',
          'sh',
          f,
        ],
        { encoding: 'utf8' },
      );
      assert.equal(r.status === 1, shouldReject, `HTML check mismatch for case ${idx}: ${JSON.stringify(body)}`);
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  const polyglot = fs.readFileSync(path.join(ROOT, 'static/install'), 'utf8');
  assert.match(polyglot, /___CE_PS_END___/);
  assert.match(polyglot, /Tls12/);
  assert.match(polyglot, /Invoke-WebRequest/);
  assert.match(polyglot, /MaximumRedirection\s+0/);
  assert.match(polyglot, /StatusCode\s+-ne\s+200/);
  assert.match(polyglot, /2097152/);

  const ps1 = fs.readFileSync(path.join(ROOT, 'static/install.ps1'), 'utf8');
  assert.match(ps1, /AutomatestHQ\/chaos-engine/);
  assert.match(ps1, /Tls12/);
  assert.match(ps1, /ProgressPreference/);
  assert.match(ps1, /Invoke-WebRequest/);
  assert.match(ps1, /MaximumRedirection\s+0/);
  assert.match(ps1, /StatusCode\s+-ne\s+200/);
  assert.match(ps1, /2097152/);
  assert.match(ps1, /2027-01-23/);

  const sh = fs.readFileSync(path.join(ROOT, 'static/install.sh'), 'utf8');
  assert.match(sh, /2027-01-23/);

  // Optional pwsh runtime checks (runs locally where pwsh is installed and in CI if present)
  const pwshCheck = spawnSync('pwsh', ['-NoProfile', '-NonInteractive', '-Command', '$PSVersionTable.PSVersion.Major'], { encoding: 'utf8' });
  if (pwshCheck.status === 0) {
    const psQuote = (s) => s.replaceAll("'", "''");
    const installPathPs = psQuote(path.join(ROOT, 'static/install'));
    const ps1PathPs = psQuote(path.join(ROOT, 'static/install.ps1'));
    const r = spawnSync(
      'pwsh',
      [
        '-NoProfile',
        '-NonInteractive',
        '-Command',
        `
        $errs = $null; $toks = $null
        foreach ($p in @('${installPathPs}', '${ps1PathPs}')) {
          [void][System.Management.Automation.Language.Parser]::ParseFile($p, [ref]$toks, [ref]$errs)
          if ($errs.Count -gt 0) { throw "Parse error in $p" }
        }
        $env:CHAOS_ENGINE_REPO = 'foo./bar'
        $code = Get-Content -Raw '${ps1PathPs}'
        $repoThrew = $false
        try { & ([scriptblock]::Create($code)) -Quiet } catch {
          if ($_.Exception.Message -notlike '*invalid CHAOS_ENGINE_REPO*') { throw $_ }
          $repoThrew = $true
        }
        if (-not $repoThrew) { throw 'Trailing-dot owner in CHAOS_ENGINE_REPO bypassed gate' }
        $env:CHAOS_ENGINE_REPO = ''
        $env:CHAOS_ENGINE_OFFLINE = ' 1 '
        $env:LOCALAPPDATA = '/nonexistent-ce'
        $env:HOME = '/nonexistent-ce'
        $threw = $false
        try { & ([scriptblock]::Create($code)) -Json } catch {
          if ($_.Exception.Message -notlike '*offline mode requires local chaos binary*') { throw $_ }
          $threw = $true
        }
        if (-not $threw) { throw 'Whitespace CHAOS_ENGINE_OFFLINE bypassed gate' }
        `,
      ],
      { encoding: 'utf8', timeout: 10000 },
    );
    assert.equal(r.status, 0, `pwsh behavioral check failed: ${r.stderr}\n${r.stdout}`);
    assert.equal(r.stdout.trim(), '', `static/install.ps1 -Json emitted stdout noise: ${r.stdout}`);
    assert.equal(r.stderr.includes('sunsets 2027-01-23'), false, 'static/install.ps1 -Json emitted sunset banner');
  }
});

test('ChaosInstallerGrid uses Title Case, Caliber Duo font variables, LTR command box, and Lucide outline icons', () => {
  const tsx = fs.readFileSync(path.join(ROOT, 'src/components/ChaosInstallerGrid/index.tsx'), 'utf8');
  const css = fs.readFileSync(path.join(ROOT, 'src/components/ChaosInstallerGrid/styles.module.css'), 'utf8');
  assert.match(tsx, /aria-label="Chaos Engine 10-host installer"/);
  assert.doesNotMatch(tsx, /aria-label="ChaosEngine/);
  assert.match(tsx, /className=\{styles\.code\}\s+dir="ltr"/);
  assert.match(tsx, /M20 6 9 17l-5-5/, 'Expected Lucide Check icon path');
  assert.match(tsx, /M4 16c-1\.1 0-2-\.9-2-2V4/, 'Expected Lucide Copy icon path');
  assert.match(tsx, /points="4 17 10 11 4 5"/, 'Expected Lucide Terminal icon path');
  assert.match(css, /--caliber-font-display/);
  assert.match(css, /--caliber-font-text/);
  assert.match(css, /--caliber-font-mono/);
  assert.match(css, /Caliber Text Fallback/);
  assert.match(css, /unicode-bidi:\s*isolate/);
  assert.doesNotMatch(css, /#005596/i);
});

test('IGN, FRG, and CVE dual-theme SVGs and MDX guides satisfy Caliber v2.0, WCAG contrast, and live contract invariants', () => {
  assertValidCaliberSvg('static/img/chaos/caliber-installer-pipeline-dark.svg', ['#0F172A', '#162033', '#526378', '#C4162A']);
  assertValidCaliberSvg('static/img/chaos/caliber-installer-pipeline-light.svg', ['#FFFFFF', '#F2F7FC', '#526378', '#00335C', '#C4162A']);
  assertValidCaliberSvg('static/img/chaos/frg-undo-swarm-headless-dark.svg', ['#0F172A', '#162033', '#526378', '#C4162A']);
  assertValidCaliberSvg('static/img/chaos/frg-undo-swarm-headless-light.svg', ['#FFFFFF', '#F2F7FC', '#526378', '#00335C', '#C4162A']);
  const cveDark = assertValidCaliberSvg('static/img/chaos/cve-watchtower-architecture-dark.svg', ['#0F172A', '#162033', '#526378', '#C4162A']);
  assertValidCaliberSvg('static/img/chaos/cve-watchtower-architecture-light.svg', ['#FFFFFF', '#F2F7FC', '#526378', '#00335C', '#C4162A']);

  // Verify WCAG AA contrast (>= 4.5:1) for eyebrow text inside CVE dark SVG
  for (const label of ['CONTROL PLANE', 'TIER 1 MASTER']) {
    const m = cveDark.match(new RegExp(`<text[^>]*fill="(#[0-9A-Fa-f]{6})"[^>]*>${label}</text>`));
    assert.ok(m, `Missing ${label} text in CVE dark SVG`);
    assert.ok(contrastRatio(m[1], '#0F172A') >= 4.5, `${label} fill ${m[1]} fails WCAG AA on #0F172A`);
  }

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
    'must_launch_from_primary_worktree',
    'cancel_requested = True',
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
    'ShaftHQ/shafthq.github.io',
    '[CVE-DOC-E1]',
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
