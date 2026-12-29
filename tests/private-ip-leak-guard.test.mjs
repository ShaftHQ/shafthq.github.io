import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { scanContent, scanDocsRoots } from '../scripts/check-private-ip-leaks.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'scripts', 'check-private-ip-leaks.mjs');

test('scanContent catches every private ChaosHub IP leak class', () => {
  const positiveFixtures = [
    ['chaoshub/api/foo.py', 'chaoshub-internal-path'],
    ['chaoshub/services/bar.py', 'chaoshub-internal-path'],
    ['chaoshub.services.agui_codec.validate_event', 'chaoshub-dotted-module'],
    ['0001_init.sql', 'private-migration-file'],
    ['migrations/018_durable_workflows_locks_and_lineage.sql', 'private-migration-file'],
    ['alembic/020_bitemporal_knowledge_edges.sql', 'private-migration-file'],
    ['See migration `015` for details.', 'private-migration-number'],
    ['MohabMohie/chaos-hub#111', 'private-repo-slug'],
    ['POST /internal/v1/lease', 'internal-v1-path'],
    ['WEB-GOVERNANCE-CONSOLE-GUIDE.md', 'private-guide-doc'],
    ['MOBILE-COMPANION-AND-SEALED-PAIRING-GUIDE.md', 'private-guide-doc'],
    ['forbid_loop_breaker_alerts_mutation', 'private-sql-or-module-name'],
    ['cswsh_gate_events', 'private-sql-or-module-name'],
    ['media_render_receipts', 'private-sql-or-module-name'],
    ['session_shares', 'private-sql-or-module-name'],
    ['cedar_policy_decisions', 'private-sql-or-module-name'],
    ['durable_workflow_status', 'private-sql-or-module-name'],
    ['durable_operation_outputs', 'private-sql-or-module-name'],
    ['durable_queues', 'private-sql-or-module-name'],
    ['team_act_cache', 'private-sql-or-module-name'],
    ['edit_format_yield_metrics', 'private-sql-or-module-name'],
    ['mobile_bridge_compat_entries', 'private-sql-or-module-name'],
    ['seg_swarm_and_sarif_governance.py', 'private-sql-or-module-name'],
    ['app.org_id', 'private-sql-or-module-name'],
  ];

  for (const [sample, expectedRule] of positiveFixtures) {
    const findings = scanContent(sample, 'fixture.mdx');
    assert.ok(findings.length > 0, `Expected finding for leak fixture: ${sample}`);
    assert.ok(
      findings.some((f) => f.rule === expectedRule),
      `Expected rule ${expectedRule} for "${sample}", got: ${JSON.stringify(findings)}`,
    );
  }
});

test('scanContent allows clean public ChaosHub prose, SHAFT SQL examples, and chaoshub://pair', () => {
  const negativeFixtures = [
    'The self-hosted ChaosHub control plane stores workflows in a PostgreSQL 16 durable workflow store with tenant row-level security.',
    'CREATE TABLE users (id INT PRIMARY KEY, name VARCHAR(100));',
    'chaoshub://pair?v=1&host=https%3A%2F%2Fhub.corp.internal%3A8443&spki=AAAA&org=acme&alg=ES256&exp=1700000000',
    'chaoshub.agui.enabled=true',
    'https://chaoshub.example.internal/api/v1/agui/runs',
    'The budget limit is 1_020_000 tokens.',
  ];

  for (const sample of negativeFixtures) {
    const findings = scanContent(sample, 'clean.mdx');
    assert.equal(findings.length, 0, `Unexpected finding for clean fixture "${sample}": ${JSON.stringify(findings)}`);
  }
});

test('CLI fails closed with non-zero exit code on synthetic leak fixture', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ip-leak-guard-'));
  try {
    const docsDir = path.join(tmp, 'docs-chaos');
    fs.mkdirSync(docsDir, { recursive: true });
    fs.writeFileSync(path.join(docsDir, 'bad.mdx'), 'Leaky ref: MohabMohie/chaos-hub#111\n', 'utf8');
    const res = spawnSync(process.execPath, [SCRIPT, '--root', tmp], { encoding: 'utf8' });
    assert.equal(res.status, 1);
    assert.match(res.stderr, /bad\.mdx:1 \[private-repo-slug\] MohabMohie\/chaos-hub/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('live docs-chaos/ and docs-shaft/ pass with 0 private IP leaks', () => {
  const { fileCount, findings } = scanDocsRoots(ROOT);
  assert.ok(fileCount > 0, 'Expected doc files to be scanned');
  assert.deepEqual(findings, [], `Unexpected private IP leaks:\n${JSON.stringify(findings, null, 2)}`);
  const out = execFileSync(process.execPath, [SCRIPT], { cwd: ROOT, encoding: 'utf8' });
  assert.match(out, /0 findings across \d+ doc file\(s\)\./);
});
