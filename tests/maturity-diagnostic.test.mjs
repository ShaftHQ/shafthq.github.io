import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_ROI_INPUTS,
  DEFAULT_SCORES,
  MATURITY_DIMENSIONS,
  MATURITY_STAGES,
  ROI_BOUNDS,
  buildExecutiveActionPlanMarkdown,
  evaluateMaturity,
  formatUsd,
  resolveMaturityStage,
  sanitizeRoiInputs,
  sanitizeScores,
} from '../src/components/MaturityDiagnostic/scoring.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('maturity stages are contiguous, cover 5..25, and increase monotonically from 1. Human to 5. Leviathan', () => {
  assert.equal(MATURITY_DIMENSIONS.length, 5);
  assert.equal(MATURITY_STAGES.length, 5);
  assert.deepEqual(
    MATURITY_STAGES.map((s) => `${s.stage}. ${s.name}`),
    ['1. Human', '2. Assisted', '3. Orchestrated', '4. Autonomous', '5. Leviathan'],
  );

  let prevStage = 1;
  for (let total = 5; total <= 25; total += 1) {
    const resolved = resolveMaturityStage(total);
    assert.ok(resolved.stage >= prevStage, `Stage regressed at score ${total}: ${resolved.stage} < ${prevStage}`);
    assert.ok(resolved.stage - prevStage <= 1, `Stage skipped at score ${total}`);
    prevStage = resolved.stage;
  }
  assert.equal(resolveMaturityStage(5).name, 'Human');
  assert.equal(resolveMaturityStage(8).name, 'Human');
  assert.equal(resolveMaturityStage(9).name, 'Assisted');
  assert.equal(resolveMaturityStage(12).name, 'Assisted');
  assert.equal(resolveMaturityStage(13).name, 'Orchestrated');
  assert.equal(resolveMaturityStage(16).name, 'Orchestrated');
  assert.equal(resolveMaturityStage(17).name, 'Autonomous');
  assert.equal(resolveMaturityStage(21).name, 'Autonomous');
  assert.equal(resolveMaturityStage(22).name, 'Leviathan');
  assert.equal(resolveMaturityStage(25).name, 'Leviathan');
});

test('raising any dimension score never decreases total score or stage', () => {
  const base = evaluateMaturity(DEFAULT_SCORES, DEFAULT_ROI_INPUTS);
  for (const dim of MATURITY_DIMENSIONS) {
    const bumped = evaluateMaturity({ ...DEFAULT_SCORES, [dim.id]: DEFAULT_SCORES[dim.id] + 1 }, DEFAULT_ROI_INPUTS);
    assert.equal(bumped.totalScore, base.totalScore + 1);
    assert.ok(bumped.stage.stage >= base.stage.stage);
    assert.ok(bumped.roi.headroomFactor <= base.roi.headroomFactor);
  }
});

test('boundary inputs, NaN, Infinity, and negatives sanitize cleanly with zero NaN or malformed USD strings', () => {
  const badScores = sanitizeScores({
    architecture: -10,
    coverage: 99,
    velocity: Number.NaN,
    autonomy: Number.POSITIVE_INFINITY,
    governance: undefined,
  });
  assert.deepEqual(badScores, {
    architecture: 1,
    coverage: 5,
    velocity: DEFAULT_SCORES.velocity,
    autonomy: DEFAULT_SCORES.autonomy,
    governance: DEFAULT_SCORES.governance,
  });

  const minRoi = sanitizeRoiInputs({ engineers: -5, runsPerWeek: 0, minutesPerRun: -1, hourlyRateUsd: 0 });
  assert.deepEqual(minRoi, {
    engineers: ROI_BOUNDS.engineers.min,
    runsPerWeek: ROI_BOUNDS.runsPerWeek.min,
    minutesPerRun: ROI_BOUNDS.minutesPerRun.min,
    hourlyRateUsd: ROI_BOUNDS.hourlyRateUsd.min,
  });

  const maxRoi = sanitizeRoiInputs({ engineers: 99999, runsPerWeek: 99999, minutesPerRun: 99999, hourlyRateUsd: 99999 });
  assert.deepEqual(maxRoi, {
    engineers: ROI_BOUNDS.engineers.max,
    runsPerWeek: ROI_BOUNDS.runsPerWeek.max,
    minutesPerRun: ROI_BOUNDS.minutesPerRun.max,
    hourlyRateUsd: ROI_BOUNDS.hourlyRateUsd.max,
  });

  for (const candidate of [
    evaluateMaturity({ architecture: 1, coverage: 1, velocity: 1, autonomy: 1, governance: 1 }, minRoi),
    evaluateMaturity({ architecture: 5, coverage: 5, velocity: 5, autonomy: 5, governance: 5 }, maxRoi),
    evaluateMaturity(undefined, { engineers: Number.NaN, runsPerWeek: Number.POSITIVE_INFINITY }),
  ]) {
    assert.ok(Number.isFinite(candidate.totalScore));
    assert.ok(Number.isFinite(candidate.averageScore));
    assert.ok(Number.isFinite(candidate.roi.reclaimedHoursPerYear));
    assert.ok(Number.isFinite(candidate.roi.estimatedAnnualValueUsd));
    assert.match(candidate.roi.formattedAnnualValueUsd, /^\$[\d,]+$/);
    assert.equal(candidate.roi.formattedAnnualValueUsd.includes('NaN'), false);
  }

  assert.equal(formatUsd(Number.NaN), '$0');
  assert.equal(formatUsd(-500), '$0');
  assert.equal(formatUsd(-0), '$0');
  assert.equal(formatUsd(-0.1), '$0');
  assert.equal(formatUsd(123456), '$123,456');

  // Empty, null, and boolean inputs must fall back to defaults instead of coercing to 0/1.
  assert.deepEqual(
    sanitizeScores({
      architecture: null,
      coverage: '',
      velocity: false,
      autonomy: true,
      governance: undefined,
    }),
    DEFAULT_SCORES,
  );
  assert.deepEqual(
    sanitizeRoiInputs({
      engineers: null,
      runsPerWeek: '',
      minutesPerRun: false,
      hourlyRateUsd: true,
    }),
    DEFAULT_ROI_INPUTS,
  );
});

test('priorities rank lowest-scoring dimensions first and markdown export is structured and clean', () => {
  const result = evaluateMaturity(
    { architecture: 4, coverage: 5, velocity: 2, autonomy: 1, governance: 3 },
    DEFAULT_ROI_INPUTS,
  );
  assert.deepEqual(
    result.priorities.map((p) => p.id),
    ['autonomy', 'velocity', 'governance', 'architecture', 'coverage'],
  );

  const md = buildExecutiveActionPlanMarkdown(result);
  assert.match(md, /^# Automatest QA Maturity & ROI Action Plan/);
  assert.match(md, /Stage:\*\* 3\. Orchestrated \(15\/25/);
  assert.match(md, /https:\/\/docs\.automatest\.org\/try/);
  assert.match(md, /https:\/\/docs\.automatest\.org\/benchmarks/);
  assert.equal(md.includes('NaN'), false);
  assert.equal(md.includes('calendly.com'), false);
});

test('DOC-W3 route-split pages, AutomatestBench fixture, llms registration, and a11y registration contracts hold', () => {
  const routePages = [
    'src/pages/maturity-assessment.tsx',
    'src/pages/try.tsx',
    'src/pages/benchmarks.tsx',
  ];
  for (const rel of routePages) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing route page ${rel}`);
  }

  // Ensure route-split isolation: none of the new components are imported into eager Root/index/custom.css.
  for (const eagerFile of ['src/theme/Root.tsx', 'src/pages/index.tsx', 'src/css/custom.css']) {
    const content = fs.readFileSync(path.join(ROOT, eagerFile), 'utf8');
    assert.doesNotMatch(
      content,
      /MaturityDiagnostic|TrySandbox|BenchmarkExplorer|benchmark-results-v1/,
      `${eagerFile} must not eagerly import DOC-W3 route-split modules`,
    );
  }

  // Validate benchmark-results-v1.json against canonical automatest.bench.results/v1 schema contract (SH-BENCH #8634).
  const benchFixture = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/benchmark-results-v1.json'), 'utf8'));
  assert.equal(benchFixture.schema, 'automatest.bench.results/v1');
  assert.equal(benchFixture.data_origin, 'synthetic_fixture');
  assert.equal(benchFixture.status, 'INCONCLUSIVE');
  assert.equal(benchFixture.scheduler.protocol, 'ABC-CBA');
  assert.equal(benchFixture.scheduler.balanced, true);
  assert.equal(benchFixture.db_isolation.disjoint, true);
  assert.equal(benchFixture.db_isolation.overlap_count, 0);
  assert.equal(benchFixture.security_audit.framework, 'OWASP-ASI01-ASI10');
  assert.ok(benchFixture.security_audit.categories_tested >= 10);
  assert.deepEqual(
    benchFixture.contenders.map((c) => c.name),
    ['SHAFT', 'Playwright MCP', 'Browser-Use', 'raw VLM'],
  );
  for (const contender of benchFixture.contenders) {
    assert.ok(contender.pass_at_1 && typeof contender.pass_at_1.formatted === 'string');
    assert.ok(contender.drift_heal_rate && typeof contender.drift_heal_rate.formatted === 'string');
    assert.ok(contender.dual_containment && typeof contender.dual_containment.contained_rate === 'number');
    assert.ok(contender.flywheel && typeof contender.flywheel.multi_turn_task_success === 'number');
  }
  assert.deepEqual(
    benchFixture.scenarios.map((s) => s.drift_id).filter(Boolean),
    ['D1', 'D2', 'D3', 'D4', 'D5', 'D6'],
  );

  // Verify zero third-party trackers, zero Calendly embeds, and zero banned legacy tokens across new source files.
  const newSources = [
    'src/components/MaturityDiagnostic/scoring.mjs',
    'src/components/MaturityDiagnostic/scoring.ts',
    'src/components/MaturityDiagnostic/MaturityDiagnostic.tsx',
    'src/components/MaturityDiagnostic/MaturityDiagnostic.module.css',
    'src/components/TrySandbox/TrySandbox.tsx',
    'src/components/TrySandbox/TrySandbox.module.css',
    'src/components/BenchmarkExplorer/BenchmarkExplorer.tsx',
    'src/components/BenchmarkExplorer/BenchmarkExplorer.module.css',
    'src/pages/maturity-assessment.tsx',
    'src/pages/try.tsx',
    'src/pages/benchmarks.tsx',
    'src/data/benchmark-results-v1.json',
  ];
  const bannedTokens = [
    ['#060', '80D'],
    ['#F2F', '7FF'],
    ['#FF3', 'B4D'],
    ['#FF1', '744'],
    ['#E63', '946'],
    ['#1E9', '0FF'],
    ['#474', '747'],
    ['quantum-', 'mandate-v4'],
    ['shaft-', 'monochrome-v1'],
    ['Brand ', 'v1.1'],
  ].map(([a, b]) => `${a}${b}`.toLowerCase());
  const forbiddenTrackerRe = /calendly\.com|googletagmanager|google-analytics/i;
  for (const rel of newSources) {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.doesNotMatch(content, forbiddenTrackerRe, `Forbidden tracker or embed in ${rel}`);
    const lower = content.toLowerCase();
    for (const token of bannedTokens) {
      assert.equal(lower.includes(token), false, `Forbidden legacy token in ${rel}`);
    }
  }

  // Verify TrySandbox quickstart commands stay aligned with live repos (DOC-1416-R1) and never leak private repo slugs (#1516).
  const trySrc = fs.readFileSync(path.join(ROOT, 'src/components/TrySandbox/TrySandbox.tsx'), 'utf8');
  assert.equal(/MohabMohie\/chaos-hub/i.test(trySrc), false, 'TrySandbox must never leak private MohabMohie/chaos-hub clone URLs');
  assert.equal(trySrc.includes('v1.0.0'), false, 'TrySandbox must use automatest-shop-demo v1.1.0 (D1-D6)');
  assert.equal(trySrc.includes('127.0.0.1:18080/health'), false, 'TrySandbox must use --healthcheck, not 403ing /health');
  assert.ok(trySrc.includes('v1.1.0/automatest-shop-demo.jar'));
  assert.ok(trySrc.includes('Dockerfile.app'));
  assert.ok(trySrc.includes('/app/chaoshub-server --healthcheck'));
  assert.ok(trySrc.includes('--retry 10 --retry-delay 1 --retry-connrefused'));
  assert.ok(trySrc.includes('~/.local/share/chaos-engine/current/install.py'));
  assert.ok(trySrc.includes('LOCALAPPDATA\\\\chaos-engine\\\\current\\\\install.py'));

  // Verify llms.txt generator and accessibility matrix wire all 3 routes.
  const llmsSrc = fs.readFileSync(path.join(ROOT, 'scripts/build-dual-llms-txt.mjs'), 'utf8');
  const a11ySrc = fs.readFileSync(path.join(ROOT, 'tests/e2e/accessibility.spec.js'), 'utf8');
  for (const route of ['/maturity-assessment', '/try', '/benchmarks']) {
    assert.ok(llmsSrc.includes(`'${route}'`), `build-dual-llms-txt.mjs missing ${route}`);
    assert.ok(a11ySrc.includes(`'${route}'`), `accessibility.spec.js missing ${route}`);
  }
});
