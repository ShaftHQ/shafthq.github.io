import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DEFAULT_ROOT, RULES, runAntiSlopAudit, toSarif } from '../scripts/ci/ui-anti-slop-sarif.mjs';

test('exports exactly 63 unique rules and produces valid SARIF 2.1.0 on repository', () => {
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
});

test('detects retired tokens, Lottie runExpressions, unsafe SVG, and doc anti-slop regressions', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'anti-slop-test-'));
  try {
    fs.mkdirSync(path.join(tmp, 'src', 'css'), { recursive: true });
    fs.mkdirSync(path.join(tmp, 'static', 'img', 'brand'), { recursive: true });
    fs.mkdirSync(path.join(tmp, 'docs-chaos', 'guides'), { recursive: true });

    fs.writeFileSync(
      path.join(tmp, 'src', 'css', 'tokens.css'),
      ':root { --b-void: #06080D; --b-surf: #10141C; --b-accent: #FF3B4D; }',
    );
    fs.writeFileSync(
      path.join(tmp, 'src', 'lottie-bad.tsx'),
      'export const cfg = { runExpressions: true }; import gsap from "gsap";',
    );
    fs.writeFileSync(
      path.join(tmp, 'static', 'img', 'bad.svg'),
      '<svg><script>alert(1)</script></svg>',
    );
    fs.writeFileSync(
      path.join(tmp, 'docs-chaos', 'guides', 'bad.mdx'),
      '---\nid: bad\ntitle: Bad\n---\n\n# Bad\n\n### Skipped\n\nCheck [here](/chaos/) for seamless mohabmohie/chaos-cut setup.\n',
    );

    const report = runAntiSlopAudit(tmp);
    const hitIds = new Set(report.findings.map((f) => f.ruleId));
    assert.equal(report.ok, false);
    for (const expected of ['AS-001', 'AS-002', 'AS-003', 'AS-011', 'AS-012', 'AS-013', 'AS-015', 'AS-019', 'AS-029', 'AS-039', 'AS-043', 'AS-049', 'AS-051']) {
      assert.ok(hitIds.has(expected), `Expected rule ${expected} to trigger, got: ${[...hitIds].join(', ')}`);
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
