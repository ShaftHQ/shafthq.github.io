import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { scanContent, scanDocsRoots } from '../scripts/check-private-ip-leaks.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'scripts/check-private-ip-leaks.mjs');

test('scanContent catches every private ChaosHub IP leak class', () => {
  const positiveFixtures = [
    ['See MohabMohie/chaos-hub#111 for internal details.', 'private-repo-slug'],
    ['Implemented in chaoshub/api/foo.py.', 'chaoshub-internal-path'],
    ['Backed by src/chaos_hub/auth/session.py.', 'chaoshub-internal-path'],
    ['Module chaoshub/services/batch_a_governance.py enforces caps.', 'chaoshub-internal-path'],
    ['Module chaoshub.services.batch_b_w6 runs diffs.', 'chaoshub-dotted-module'],
    ['Apply 0001_init.sql before startup.', 'private-migration-file'],
    ['Run migrations/018_durable_workflows_locks_and_lineage.sql on PG16.', 'private-migration-file'],
    ['Stem 004_initial_schema introduced tenants.', 'private-migration-file'],
    ['Tracked in migration `014` and migration 019.', 'private-migration-number'],
    ['See migration #015 and migration: 018.', 'private-migration-number'],
    ['Calls /internal/v1/lease-rotate directly.', 'internal-v1-path'],
    ['Read docs/apps/WEB-GOVERNANCE-CONSOLE-GUIDE.md for sealing.', 'private-guide-doc'],
    ['Read MOBILE-COMPANION-AND-SEALED-PAIRING-GUIDE.md for steps.', 'private-guide-doc'],
    ['Video https://youtu.be/Jv2bl1OWyLs embedded early.', 'unredacted-walkthrough-video-id'],
    ['Protected by forbid_loop_breaker_alerts_mutation trigger.', 'private-sql-or-module-name'],
    ['Writes denials to cswsh_gate_events table.', 'private-sql-or-module-name'],
    ['Persists rows in episodic_inferences and dicl_examples.', 'private-sql-or-module-name'],
    ['Replays agui_run_events and agui_pending_interrupts.', 'private-sql-or-module-name'],
    ['Scoped via app.org_id session setting.', 'private-sql-or-module-name'],
    ['Configured with CHAOSHUB_DB_POOL_MAX=12.', 'private-sql-or-module-name'],
    ['Backed by temporal_hybrid_memories and resource_fifo_leases.', 'private-sql-or-module-name'],
    ['Checks sub_recipes_depth via _scan_recipe_manifest and _MAX_RECIPE_WALK_DEPTH.', 'private-sql-or-module-name'],
    ['Runs scripts/ci/check_zero_pickle.py with binder_chunk_bytes.', 'private-sql-or-module-name'],
    ['WORM porc_policy_decisions guarded by trg_porc_policy_decisions_worm and sop_tag_artifacts.', 'private-sql-or-module-name'],
  ];

  for (const [sample, expectedRule] of positiveFixtures) {
    const findings = scanContent(sample, 'fixture.mdx');
    assert.ok(findings.length > 0, `Expected leak finding for: ${sample}`);
    assert.ok(
      findings.some((f) => f.rule === expectedRule),
      `Expected rule "${expectedRule}" for "${sample}", got: ${JSON.stringify(findings)}`,
    );
  }
});

test('scanContent allows clean public ChaosHub prose, SHAFT SQL examples, and chaoshub://pair', () => {
  const cleanFixtures = [
    'Chaos Hub is a self-hosted enterprise control plane using PostgreSQL 16 with tenant row-level security.',
    'Scan chaoshub://pair?v=1&host=https%3A%2F%2Fhub.corp.internal%3A8443&spki=AAAA&org=acme&alg=ES256&exp=1700000000',
    'db.executeDDLStatement("CREATE TABLE users (id INT PRIMARY KEY, name VARCHAR(64))");',
    'Terminal command: psql -U testuser -d testdb -f src/test/resources/seed.sql',
    'Maximum token budget is 1_020_000 bytes with zero pickle serialization.',
    'Privacy-enhanced embeds use https://www.youtube-nocookie.com/embed/ only after redaction.',
  ];

  for (const sample of cleanFixtures) {
    const findings = scanContent(sample, 'clean.mdx');
    assert.deepEqual(findings, [], `Unexpected finding on clean text "${sample}": ${JSON.stringify(findings)}`);
  }
});

test('CLI fails closed on doc leak, SVG leak, missing --root arg, and empty root', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ip-leak-guard-'));
  try {
    // 1. Empty directory fails closed (0 files scanned)
    const emptyRes = spawnSync(process.execPath, [SCRIPT, '--root', tmp], { encoding: 'utf8' });
    assert.notEqual(emptyRes.status, 0, 'CLI must fail closed when 0 files are scanned');
    assert.match(emptyRes.stderr, /0 scannable files/);

    // 2. Missing --root value, unknown flag, nonexistent dir, and trailing extra args fail closed
    const missingArgRes = spawnSync(process.execPath, [SCRIPT, '--root'], { encoding: 'utf8' });
    assert.notEqual(missingArgRes.status, 0, 'CLI must fail closed when --root lacks a value');
    assert.match(missingArgRes.stderr, /--root requires/);

    const unknownFlagRes = spawnSync(process.execPath, [SCRIPT, '--bogus'], { encoding: 'utf8' });
    assert.notEqual(unknownFlagRes.status, 0, 'CLI must fail closed on unknown flags');
    assert.match(unknownFlagRes.stderr, /unknown flag/);

    const missingDirRes = spawnSync(process.execPath, [SCRIPT, '--root', path.join(tmp, 'does-not-exist')], { encoding: 'utf8' });
    assert.notEqual(missingDirRes.status, 0, 'CLI must fail closed on nonexistent root directory');
    assert.match(missingDirRes.stderr, /does not exist/);

    const extraFlagArgsRes = spawnSync(process.execPath, [SCRIPT, '--root', tmp, '--extra'], { encoding: 'utf8' });
    assert.notEqual(extraFlagArgsRes.status, 0, 'CLI must fail closed on extra args after --root <dir>');

    const extraPosArgsRes = spawnSync(process.execPath, [SCRIPT, tmp, 'extra'], { encoding: 'utf8' });
    assert.notEqual(extraPosArgsRes.status, 0, 'CLI must fail closed on extra positional arguments');

    // 3. Synthetic doc leak fails closed
    const docsDir = path.join(tmp, 'docs-chaos', 'guides');
    fs.mkdirSync(docsDir, { recursive: true });
    fs.writeFileSync(
      path.join(docsDir, 'leak.mdx'),
      'Internal file chaoshub/api/foo.py and migration 0001_init.sql\n',
      'utf8',
    );
    const leakRes = spawnSync(process.execPath, [SCRIPT, '--root', tmp], { encoding: 'utf8' });
    assert.notEqual(leakRes.status, 0, 'CLI must exit non-zero on leaked doc fixture');
    assert.match(leakRes.stderr, /chaoshub\/api\/foo\.py/);
    assert.match(leakRes.stderr, /0001_init\.sql/);

    // 4. Synthetic SVG leak fails closed
    fs.rmSync(path.join(docsDir, 'leak.mdx'));
    const svgDir = path.join(tmp, 'static', 'img', 'chaos');
    fs.mkdirSync(svgDir, { recursive: true });
    fs.writeFileSync(
      path.join(svgDir, 'diagram.svg'),
      '<svg xmlns="http://www.w3.org/2000/svg"><text>Migration 015 RLS</text></svg>\n',
      'utf8',
    );
    const svgRes = spawnSync(process.execPath, [SCRIPT, '--root', tmp], { encoding: 'utf8' });
    assert.notEqual(svgRes.status, 0, 'CLI must exit non-zero on leaked SVG fixture');
    assert.match(svgRes.stderr, /Migration 015/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('live docs-chaos/, docs-shaft/, and static/img/chaos/ pass with 0 private IP leaks', () => {
  const { fileCount, findings } = scanDocsRoots(ROOT);
  assert.ok(fileCount >= 300, `Expected >= 300 scanned doc/SVG files, got ${fileCount}`);
  assert.deepEqual(findings, [], `Private IP leaks found: ${JSON.stringify(findings, null, 2)}`);
});
