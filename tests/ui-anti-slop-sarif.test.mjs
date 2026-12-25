import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DEFAULT_ROOT, RULES, runAntiSlopAudit, toSarif } from '../scripts/ci/ui-anti-slop-sarif.mjs';

test('exports exactly 63 unique rules with defaultConfiguration and produces valid SARIF 2.1.0 on repository', () => {
  assert.equal(RULES.length, 63);
  const ids = new Set(RULES.map((r) => r.id));
  assert.equal(ids.size, 63);

  const report = runAntiSlopAudit(DEFAULT_ROOT);
  assert.equal(
    report.ok,
    true,
    `Expected 0 error findings on repo, got:\n${report.findings.filter((f) => f.level === 'error').map((f) => `${f.ruleId} ${f.file}:${f.line} ${f.message}`).join('\n')}`,
  );
  const sarif = toSarif(report);
  assert.equal(sarif.version, '2.1.0');
  assert.equal(sarif.runs[0].tool.driver.rules.length, 63);
  assert.ok(sarif.runs[0].tool.driver.rules.every((r) => r.defaultConfiguration && typeof r.defaultConfiguration.level === 'string'));
});

test('fails closed on missing global files and detects multi-hit retired tokens, CDN/GSAP, Lottie, SVG, CSS, and fence bugs', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'anti-slop-test-'));
  try {
    fs.mkdirSync(path.join(tmp, 'src', 'css'), { recursive: true });
    fs.mkdirSync(path.join(tmp, 'static', 'img', 'brand'), { recursive: true });
    fs.mkdirSync(path.join(tmp, 'docs-chaos', 'guides'), { recursive: true });

    fs.writeFileSync(
      path.join(tmp, 'package.json'),
      JSON.stringify({ dependencies: { gsap: '^3.12.0' } }),
    );
    fs.writeFileSync(
      path.join(tmp, 'src', 'css', 'tokens.css'),
      ':root { --b-void: #06080D; --b-void-2: #06080D; --b-surf: #10141C; --b-accent: #Ff3b4D; }\n.badge { text-overflow: ellipsis; }\n',
    );
    fs.writeFileSync(
      path.join(tmp, 'src', 'lottie-bad.tsx'),
      [
        'export const cfg = { runExpressions: true };',
        'const okPinned = "https://unpkg.com/pkg@1.2.3/dist/index.js";',
        'const badUnpinned = "https://unpkg.com/pkg/dist/index.js";',
        'const dyn = () => import("gsap");',
        'import "gsap";',
        'export const Dot = () => <span className="status-dot" />;',
      ].join('\n'),
    );
    fs.writeFileSync(
      path.join(tmp, 'static', 'img', 'bad.svg'),
      '<svg fill="#06080D"><script>alert(1)</script></svg>',
    );
    fs.writeFileSync(
      path.join(tmp, 'docs-chaos', 'guides', 'bad.mdx'),
      [
        '---',
        'id: bad',
        'title: Bad',
        '---',
        '',
        '# Bad',
        '',
        '### Skipped',
        '',
        'Check [here](/chaos/) for seamless mohabmohie/chaos-cut setup with quantum-mandate.',
        '',
        '```md',
        ':::caution inside code fence must not trigger AS-044',
        '```',
        '',
        '~~~bash',
        'echo unclosed tilde fence',
      ].join('\n'),
    );

    const report = runAntiSlopAudit(tmp);
    const hitIds = new Set(report.findings.map((f) => f.ruleId));
    assert.equal(report.ok, false);
    for (const expected of [
      'AS-001', 'AS-002', 'AS-003', 'AS-004', 'AS-010', 'AS-011', 'AS-012',
      'AS-013', 'AS-015', 'AS-019', 'AS-025', 'AS-029', 'AS-037', 'AS-038',
      'AS-039', 'AS-043', 'AS-046', 'AS-049', 'AS-051', 'AS-058', 'AS-060', 'AS-062',
    ]) {
      assert.ok(hitIds.has(expected), `Expected rule ${expected} to trigger, got: ${[...hitIds].join(', ')}`);
    }
    // Verify multi-hit reporting (AS-001 hit twice in tokens.css + once in bad.svg = 3; AS-011 hit 3x: package.json + dynamic + bare side-effect import)
    const as001Hits = report.findings.filter((f) => f.ruleId === 'AS-001');
    assert.equal(as001Hits.length, 3, `Expected 3 AS-001 hits across tokens.css and bad.svg, got ${as001Hits.length}`);
    const as011Hits = report.findings.filter((f) => f.ruleId === 'AS-011');
    assert.equal(as011Hits.length, 3, `Expected 3 AS-011 hits (package.json + dynamic + bare side-effect import), got ${as011Hits.length}`);
    // Verify pinned semver CDN URL was NOT flagged by AS-010 (only the unpinned one)
    const as010Hits = report.findings.filter((f) => f.ruleId === 'AS-010');
    assert.equal(as010Hits.length, 1);
    assert.match(as010Hits[0].message, /pkg\/dist\/index\.js/);
    // Verify :::caution inside fenced code block did NOT trigger AS-044
    assert.equal(hitIds.has('AS-044'), false);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
