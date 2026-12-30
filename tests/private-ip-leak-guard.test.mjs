import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { scanBuildDir, scanContent, scanDocsRoots } from '../scripts/check-private-ip-leaks.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'scripts/check-private-ip-leaks.mjs');

test('scanContent catches every private ChaosHub IP leak class', () => {
  const positiveFixtures = [
    ['See MohabMohie/chaos-hub#111 for internal details.', 'private-repo-slug'],
    ['Private repo MohabMohie/hrsd-automation-tests must never appear.', 'private-repo-slug'],
    ['Implemented in chaoshub/api/foo.py.', 'chaoshub-internal-path'],
    ['Standalone chaos_hub/services/batch_a_governance.py leaked.', 'chaoshub-internal-path'],
    ['JSON-escaped MohabMohie\\/chaos-hub or URL-encoded MohabMohie%2Fchaos-hub leaked.', 'private-repo-slug'],
    ['Percent-letter MohabMohie/%63haos-hub and double-encoded MohabMohie%252Fchaos-hub leaked.', 'private-repo-slug'],
    ['JS-escaped MohabMohie\\u002fchaos-hub and hex chaoshub\\x2fapi\\x2ffoo.py leaked.', 'private-repo-slug'],
    ['HTML-entity MohabMohie&#x2f;chaos-hub and MohabMohie&sol;chaos-hub leaked.', 'private-repo-slug'],
    ['URL-encoded chaoshub%2Fapi%2Froutes.py leaked.', 'chaoshub-internal-path'],
    ['Backed by src/chaos_hub/auth/session.py.', 'chaoshub-internal-path'],
    ['Module chaoshub/services/batch_a_governance.py enforces caps.', 'chaoshub-internal-path'],
    ['Module chaoshub.services.batch_b_w6 runs diffs.', 'chaoshub-dotted-module'],
    ['Module chaoshub.migrations.m018 runs schema.', 'chaoshub-dotted-module'],
    ['Apply 0001_init.sql before startup.', 'private-migration-file'],
    ['Run migrations/018_durable_workflows_locks_and_lineage.sql on PG16.', 'private-migration-file'],
    ['Python migration alembic/0024_add_leases.py leaked.', 'private-migration-file'],
    ['Stem 004_initial_schema introduced tenants.', 'private-migration-file'],
    ['4-digit stem 0001_init_schema leaked.', 'private-migration-file'],
    ['Tracked in migration `014` and migration 019.', 'private-migration-number'],
    ['See migration #015, migration **#016**, and migration: `018`.', 'private-migration-number'],
    ['Calls /internal/v1/lease-rotate directly.', 'internal-v1-path'],
    ['Hits /api/internal/tenants or /internal/admin/flags directly.', 'internal-v1-path'],
    ['Read docs/apps/WEB-GOVERNANCE-CONSOLE-GUIDE.md for sealing.', 'private-guide-doc'],
    ['Read MOBILE-COMPANION-AND-SEALED-PAIRING-GUIDE.md for steps.', 'private-guide-doc'],
    ['Video https://youtu.be/Jv2bl1OWyLs embedded early.', 'unredacted-walkthrough-video-id'],
    ['Tunnel at https://demo-hub-prod.trycloudflare.com/health', 'operational-tunnel-domain'],
    ['Origin 8f9c2a1b-4d5e-6f70-8a9b-0c1d2e3f4a5b.cfargotunnel.com exposed.', 'operational-tunnel-domain'],
    ['Run cloudflared --cloudflared-token eyJhbGciOiJIUzI1NiJ9abc123456', 'cloudflared-tunnel-token'],
    ['Run cloudflared --cloudflared-token="abcDEF1234567890+/=="', 'cloudflared-tunnel-token'],
    ['Token eyJhIjoiMTIzNDU2Nzg5MDEyMzQ1Njc4OTAxMjM0NTY3ODkwIn0=', 'cloudflared-tunnel-token'],
    ['chaoshub://pair?v=1&host=https%3A%2F%2Fhub.corp.internal&spki=47DEQpj8HBSa-_TImW-5JCeuQeRkm5NMpJWZG3hSuFU&org=acme', 'operational-spki-pin'],
    ['Public-Key-Pins: pin-sha256="47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU="', 'operational-spki-pin'],
    ["Public-Key-Pins: pin-sha256='47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU='", 'operational-spki-pin'],
    ['{"spki": "47DEQpj8HBSa-_TImW-5JCeuQeRkm5NMpJWZG3hSuFU"}', 'operational-spki-pin'],
    ['{\n  "spki":\n    "47DEQpj8HBSa-_TImW-5JCeuQeRkm5NMpJWZG3hSuFU"\n}', 'operational-spki-pin'],
    ['spki: 47DEQpj8HBSa-_TImW-5JCeuQeRkm5NMpJWZG3hSuFU', 'operational-spki-pin'],
    ['cli --spki 47DEQpj8HBSa-_TImW-5JCeuQeRkm5NMpJWZG3hSuFU', 'operational-spki-pin'],
    ['chaoshub://pair?v=1&host=https%3A%2F%2Fhub.corp.internal&token=secret123', 'pairing-uri-embedded-secret'],
    ['chaoshub://pair?token=secret123', 'pairing-uri-embedded-secret'],
    ['chaoshub://pair/?api_key=abc123', 'pairing-uri-embedded-secret'],
    ['chaoshub://pair?v=1&amp;token=secret123', 'pairing-uri-embedded-secret'],
    ['chaoshub://pair/?v=1&access_token=secret123', 'pairing-uri-embedded-secret'],
    ['chaoshub://pair?v=1&api-key=secret123', 'pairing-uri-embedded-secret'],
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
    ['Private holdout mirror ShaftHQ/ChaosGauge-private must never be linked publicly.', 'chaosgauge-private-repo'],
    ['Bare repo ChaosGauge-private and Windows path ShaftHQ\\ChaosGauge-private leaked.', 'chaosgauge-private-repo'],
    ['Encoded ShaftHQ%2FChaosGauge-private, triple ShaftHQ%25252FChaosGauge-private, and ES6 ShaftHQ\\u{2f}ChaosGauge-private leaked.', 'chaosgauge-private-repo'],
    ['Zero-width split ShaftHQ/\u200BChaosGauge-private and fullwidth ShaftHQ／ChaosGauge-private leaked.', 'chaosgauge-private-repo'],
    ['Cross-line split MohabMohie/\nchaos-hub leaked.', 'private-repo-slug'],
    ['Fixture path benchmarks/gauge-holdouts/task-001.yaml and bare gauge-holdouts leaked.', 'chaosgauge-holdout-dir'],
    ['Encoded path gauge-holdouts%2Fsecret.json, octal gauge-holdouts\\057x, and backslash gauge-holdouts\\suite leaked.', 'chaosgauge-holdout-dir'],
    ['Holdout task chaosgauge-java-private-001, short chaosgauge-private-01, and 4-digit chaosgauge-agent_eval-private-0042 leaked.', 'chaosgauge-private-task-id'],
    ['Private grader receipt opaque_receipt.json, opaque-receipt.jsonl, HTML opaque&lowbar;receipt&period;json, and cross-line opaque_\nreceipt.json leaked.', 'chaosgauge-opaque-receipt'],
    ['Octal 1xx escapes opaque\\137receipt.json and ShaftHQ/ChaosGauge-\\160rivate leaked.', 'chaosgauge-opaque-receipt'],
    ['Octal letter escape ShaftHQ/ChaosGauge-\\160rivate leaked.', 'chaosgauge-private-repo'],
    ['Word-joiner opaque_\u2060receipt.json and semicolon-less HTML ShaftHQ&#x2fChaosGauge-private leaked.', 'chaosgauge-opaque-receipt'],
    ['Underscore ChaosGauge_private, gauge_holdout, and 1-digit chaosgauge-private-1 leaked.', 'chaosgauge-private-task-id'],
    ['Prefixed standard Base64 server_spki=47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU= and spkiPin="sha256/47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU=" leaked.', 'operational-spki-pin'],
    ['Pairing URI fragment secret chaoshub://pair#token=abc123 leaked.', 'pairing-uri-embedded-secret'],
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
    'Scan chaoshub://pair?v=1&host=https%3A%2F%2Fhub.corp.internal%3A8443&spki=<43-char-b64url-sha256>&org=<org_slug>&alg=ES256&exp=<unix_ts>',
    'Synthetic uniform placeholder spki=AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA is safe.',
    'Pass --cloudflared-token-file <0600-path> instead of raw CLI flags.',
    'db.executeDDLStatement("CREATE TABLE users (id INT PRIMARY KEY, name VARCHAR(64))");',
    'Terminal command: psql -U testuser -d testdb -f src/test/resources/seed.sql',
    'Maximum token budget is 1_020_000 bytes with zero pickle serialization.',
    'Privacy-enhanced embeds use https://www.youtube-nocookie.com/embed/ only after redaction.',
    'Public benchmark harness ShaftHQ/ChaosGauge evaluates open tasks like chaosgauge-java-public-001.',
    'Clean public verification artifacts use public_receipt.json under gauge-public/ fixtures.',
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
    fs.rmSync(path.join(svgDir, 'diagram.svg'));

    // 5. Synthetic component, worker, and static asset leaks fail closed
    for (const [relFile, body, expectedErr] of [
      ['src/components/Leaky.tsx', 'export const url = "https://github.com/MohabMohie/chaos-hub.git";\n', /MohabMohie\/chaos-hub/],
      ['docs-chaos/guides/gauge-leak.mdx', 'See ShaftHQ/ChaosGauge-private and gauge-holdouts/001 and chaosgauge-core-private-007 with opaque_receipt.json.\n', /chaosgauge-private-repo/],
      ['worker/index.js', 'const tunnel = "https://prod-ops.trycloudflare.com/api";\n', /trycloudflare\.com/],
      ['static/manifest.json', '{"spki":"chaoshub://pair?v=1&spki=47DEQpj8HBSa-_TImW-5JCeuQeRkm5NMpJWZG3hSuFU"}\n', /operational-spki-pin/],
    ]) {
      const full = path.join(tmp, relFile);
      fs.mkdirSync(path.dirname(full), { recursive: true });
      fs.writeFileSync(full, body, 'utf8');
      const surfRes = spawnSync(process.execPath, [SCRIPT, '--root', tmp], { encoding: 'utf8' });
      assert.notEqual(surfRes.status, 0, `CLI must fail closed on leaked ${relFile}`);
      assert.match(surfRes.stderr, expectedErr);
      fs.rmSync(full);
    }

    // 6. --build-dir fails closed on empty/missing dir and leaked built bundles, passes on clean build
    const emptyBuildRes = spawnSync(process.execPath, [SCRIPT, '--build-dir', tmp], { encoding: 'utf8' });
    assert.notEqual(emptyBuildRes.status, 0, 'CLI must fail closed when 0 build files are scanned');
    assert.match(emptyBuildRes.stderr, /0 scannable files/);

    const missingBuildArgRes = spawnSync(process.execPath, [SCRIPT, '--build-dir'], { encoding: 'utf8' });
    assert.notEqual(missingBuildArgRes.status, 0, 'CLI must fail closed when --build-dir lacks a value');
    assert.match(missingBuildArgRes.stderr, /--build-dir requires/);

    const missingBuildDirRes = spawnSync(process.execPath, [SCRIPT, '--build-dir', path.join(tmp, 'no-build')], { encoding: 'utf8' });
    assert.notEqual(missingBuildDirRes.status, 0, 'CLI must fail closed on nonexistent build directory');
    assert.match(missingBuildDirRes.stderr, /does not exist/);

    const buildDir = path.join(tmp, 'build');
    fs.mkdirSync(path.join(buildDir, 'assets', 'js'), { recursive: true });
    fs.writeFileSync(path.join(buildDir, 'index.html'), '<html><body>Clean public docs</body></html>\n', 'utf8');
    fs.writeFileSync(
      path.join(buildDir, 'assets', 'js', 'main.abc123.js'),
      'const leaked = "chaoshub/api/routes.py"; const mig = "0001_init.sql";\n',
      'utf8',
    );
    const buildLeakRes = spawnSync(process.execPath, [SCRIPT, '--build-dir', buildDir], { encoding: 'utf8' });
    assert.notEqual(buildLeakRes.status, 0, 'CLI must fail closed on leaked built bundle');
    assert.match(buildLeakRes.stderr, /chaoshub\/api\/routes\.py/);
    assert.match(buildLeakRes.stderr, /0001_init\.sql/);

    fs.writeFileSync(path.join(buildDir, 'assets', 'js', 'main.abc123.js'), 'const ok = "public docs";\n', 'utf8');
    const cleanBuild = scanBuildDir(buildDir);
    assert.equal(cleanBuild.fileCount, 2);
    assert.deepEqual(cleanBuild.findings, []);
    const buildPassRes = spawnSync(process.execPath, [SCRIPT, '--build-dir', buildDir], { encoding: 'utf8' });
    assert.equal(buildPassRes.status, 0, buildPassRes.stderr);

    // 7. --build-dir catches leaked .sh/.ps1 scripts and escaping/broken/in-repo symlinks fail closed
    fs.writeFileSync(
      path.join(buildDir, 'install.sh'),
      '#!/usr/bin/env bash\necho "https://prod-ops.trycloudflare.com"\n',
      'utf8',
    );
    const buildShLeakRes = spawnSync(process.execPath, [SCRIPT, '--build-dir', buildDir], { encoding: 'utf8' });
    assert.notEqual(buildShLeakRes.status, 0, 'CLI must fail closed on leaked built .sh script');
    assert.match(buildShLeakRes.stderr, /trycloudflare\.com/);
    fs.rmSync(path.join(buildDir, 'install.sh'));

    const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'ip-leak-outside-'));
    try {
      const outsideFile = path.join(outside, 'secret.txt');
      fs.writeFileSync(outsideFile, 'clean\n', 'utf8');
      const escapeLink = path.join(buildDir, 'escape.txt');
      fs.symlinkSync(outsideFile, escapeLink);
      const escapeRes = spawnSync(process.execPath, [SCRIPT, '--build-dir', buildDir], { encoding: 'utf8' });
      assert.notEqual(escapeRes.status, 0, 'CLI must fail closed on symlinks escaping root');
      assert.match(escapeRes.stderr, /symlink-escape/);
      fs.rmSync(escapeLink);

      // In-repo symlink pointing to a leaked file must be scanned (not silently skipped)
      const hiddenLeak = path.join(buildDir, 'hidden.bin');
      fs.writeFileSync(hiddenLeak, 'MohabMohie/chaos-hub\n', 'utf8');
      const inRepoLink = path.join(buildDir, 'alias.txt');
      fs.symlinkSync(hiddenLeak, inRepoLink);
      const aliasRes = spawnSync(process.execPath, [SCRIPT, '--build-dir', buildDir], { encoding: 'utf8' });
      assert.notEqual(aliasRes.status, 0, 'CLI must scan in-repo symlinks matching scannable extensions');
      assert.match(aliasRes.stderr, /MohabMohie\/chaos-hub/);
      fs.rmSync(inRepoLink);
      fs.rmSync(hiddenLeak);

      // 8. Broken top-level scan root symlink must fail closed even when another root has clean files
      const rootWithBroken = path.join(tmp, 'broken-root');
      fs.mkdirSync(path.join(rootWithBroken, 'docs-shaft'), { recursive: true });
      fs.writeFileSync(path.join(rootWithBroken, 'docs-shaft', 'ok.md'), 'Clean doc\n', 'utf8');
      fs.symlinkSync(path.join(rootWithBroken, 'does-not-exist-target'), path.join(rootWithBroken, 'docs-chaos'));
      const brokenRootRes = spawnSync(process.execPath, [SCRIPT, '--root', rootWithBroken], { encoding: 'utf8' });
      assert.notEqual(brokenRootRes.status, 0, 'CLI must fail closed on broken top-level scan root symlink');
      assert.match(brokenRootRes.stderr, /broken-symlink/);
    } finally {
      fs.rmSync(outside, { recursive: true, force: true });
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('live docs, SVGs, components, worker, functions, and static assets pass with 0 private IP leaks', () => {
  const { fileCount, findings, rootCounts } = scanDocsRoots(ROOT);
  assert.ok(fileCount >= 650, `Expected >= 650 scanned public files across all 9 roots, got ${fileCount}`);
  for (const [dir, count] of Object.entries(rootCounts)) {
    assert.ok(count >= 1, `Expected >= 1 scanned file in root "${dir}", got ${count}`);
  }
  assert.deepEqual(findings, [], `Private IP leaks found: ${JSON.stringify(findings, null, 2)}`);
});
