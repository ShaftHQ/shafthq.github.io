import React, { useMemo, useState } from 'react';
import Heading from '@theme/Heading';
import Link from '@docusaurus/Link';
import benchmarkData from '@site/src/data/benchmark-results-v1.json';
import styles from './BenchmarkExplorer.module.css';

type MetricKey = 'pass_at_1' | 'drift_heal_rate' | 'contained_rate' | 'p50_ms' | 'token_cost_usd';
type SuiteFilter = 'all' | 'web' | 'hybrid' | 'fullstack';

const METRIC_OPTIONS: ReadonlyArray<{ id: MetricKey; label: string; unit: string; maxDomain: number }> = [
  { id: 'pass_at_1', label: 'Pass@1 (± CI)', unit: '%', maxDomain: 1 },
  { id: 'drift_heal_rate', label: 'Drift Heal Rate (± CI)', unit: '%', maxDomain: 1 },
  { id: 'contained_rate', label: 'Dual Containment Rate', unit: '%', maxDomain: 1 },
  { id: 'p50_ms', label: 'Median Latency p50 (ms)', unit: 'ms', maxDomain: 3000 },
  { id: 'token_cost_usd', label: 'Token Cost (USD)', unit: 'usd', maxDomain: 0.08 },
];

const SUITE_FILTERS: ReadonlyArray<SuiteFilter> = ['all', 'web', 'hybrid', 'fullstack'];

type ContenderItem = (typeof benchmarkData.contenders)[number];

function extractMetric(contender: ContenderItem, metric: MetricKey): { value: number; margin: number; label: string } {
  if (metric === 'pass_at_1') {
    return {
      value: contender.pass_at_1.mean,
      margin: contender.pass_at_1.margin,
      label: contender.pass_at_1.formatted,
    };
  }
  if (metric === 'drift_heal_rate') {
    return {
      value: contender.drift_heal_rate.mean,
      margin: contender.drift_heal_rate.margin,
      label: contender.drift_heal_rate.formatted,
    };
  }
  if (metric === 'contained_rate') {
    const rate = contender.dual_containment.contained_rate;
    return { value: rate, margin: 0, label: `${Math.round(rate * 100)}%` };
  }
  if (metric === 'p50_ms') {
    return { value: contender.p50_ms, margin: 0, label: `${contender.p50_ms.toFixed(0)} ms` };
  }
  return {
    value: contender.token_cost_usd,
    margin: 0,
    label: `$${contender.token_cost_usd.toFixed(3)}`,
  };
}

function ContenderMetricChart({
  metric,
  selectedContender,
}: {
  metric: MetricKey;
  selectedContender: string;
}): React.JSX.Element {
  const spec = METRIC_OPTIONS.find((m) => m.id === metric) ?? METRIC_OPTIONS[0];
  const isSynthetic = benchmarkData.data_origin === 'synthetic_fixture';
  const leftOffset = 148;
  const maxBarWidth = 370;
  const rowHeight = 46;
  const topOffset = 44;

  return (
    <div className={styles.chartFrame}>
      <svg
        className={styles.chartSvg}
        viewBox="0 0 720 260"
        width={720}
        height={260}
        role="img"
        aria-labelledby="bench-chart-title bench-chart-desc"
      >
        <title id="bench-chart-title">
          {`AutomatestBench ${spec.label} (${isSynthetic ? 'Synthetic Fixture Preview' : 'Measured'})`}
        </title>
        <desc id="bench-chart-desc">
          {`Horizontal bar comparison across SHAFT, Playwright MCP, Browser-Use, and raw VLM for ${spec.label}. Data origin is ${benchmarkData.data_origin} with status ${benchmarkData.status}.`}
        </desc>

        <text x={8} y={22} fill="currentColor" fontSize={12} fontWeight={700}>
          {spec.label} — {isSynthetic ? 'SYNTHETIC FIXTURE (NOT MEASURED)' : 'MEASURED'}
        </text>

        {benchmarkData.contenders.map((contender, idx) => {
          const y = topOffset + idx * rowHeight;
          const datum = extractMetric(contender, metric);
          const ratio = Math.min(1, Math.max(0, datum.value / spec.maxDomain));
          const barWidth = Math.round(ratio * maxBarWidth);
          const isActive = selectedContender === 'all' || selectedContender === contender.name;
          const barClass = contender.name === 'SHAFT' ? styles.barShaft : styles.barOther;
          const ciLow = Math.max(0, (datum.value - datum.margin) / spec.maxDomain) * maxBarWidth;
          const ciHigh = Math.min(1, (datum.value + datum.margin) / spec.maxDomain) * maxBarWidth;

          return (
            <g key={contender.name} opacity={isActive ? 1 : 0.38}>
              <text x={8} y={y + 21} fill="currentColor" fontSize={13} fontWeight={700}>
                {contender.name}
              </text>
              <rect
                x={leftOffset}
                y={y + 5}
                width={maxBarWidth}
                height={22}
                rx={5}
                fill="currentColor"
                fillOpacity={0.12}
              />
              <rect x={leftOffset} y={y + 5} width={barWidth} height={22} rx={5} className={barClass} />
              {datum.margin > 0 ? (
                <g stroke="currentColor" strokeWidth={2}>
                  <line x1={leftOffset + ciLow} y1={y + 16} x2={leftOffset + ciHigh} y2={y + 16} />
                  <line x1={leftOffset + ciLow} y1={y + 10} x2={leftOffset + ciLow} y2={y + 22} />
                  <line x1={leftOffset + ciHigh} y1={y + 10} x2={leftOffset + ciHigh} y2={y + 22} />
                </g>
              ) : null}
              <text x={leftOffset + maxBarWidth + 12} y={y + 21} fill="currentColor" fontSize={12} fontWeight={600}>
                {datum.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function BenchmarkExplorer(): React.JSX.Element {
  const [selectedMetric, setSelectedMetric] = useState<MetricKey>('pass_at_1');
  const [selectedContender, setSelectedContender] = useState<string>('all');
  const [selectedSuite, setSelectedSuite] = useState<SuiteFilter>('all');

  const isSynthetic = benchmarkData.data_origin === 'synthetic_fixture';

  const visibleContenders = useMemo(
    () =>
      selectedContender === 'all'
        ? benchmarkData.contenders
        : benchmarkData.contenders.filter((c) => c.name === selectedContender),
    [selectedContender],
  );

  const visibleScenarios = useMemo(
    () =>
      selectedSuite === 'all'
        ? benchmarkData.scenarios
        : benchmarkData.scenarios.filter((s) => s.suite === selectedSuite),
    [selectedSuite],
  );

  return (
    <main
      className={styles.shell}
      style={{maxWidth: '1120px', width: '100%', boxSizing: 'border-box', margin: '0 auto', padding: '2rem 1rem 3.5rem'}}
      data-testid="benchmarks-main"
      data-product="shaft"
    >
      <section className={styles.hero}>
        <div className={styles.eyebrowRow}>
          <span className={styles.brandPlate}>
            <img src="/img/brand/automatest-a-primary.svg" alt="Automatest" width={28} height={28} />
          </span>
          <span className={styles.eyebrow}>AutomatestBench Explorer ({benchmarkData.schema})</span>
        </div>
        <Heading as="h1">AutomatestBench Results &amp; Schema Explorer</Heading>
        <p className={styles.lead}>
          Inspect the counterbalanced <code>{benchmarkData.scheduler.protocol}</code> benchmark envelope, disjoint{' '}
          <code>train</code>/<code>test</code> scenario splits, <code>{benchmarkData.security_audit.framework}</code>{' '}
          dual-containment checks, and deterministic <code>D1</code>–<code>D6</code> drift profiles grounded in{' '}
          <code>benchmarks/automatest-bench/schema/benchmark-results-v1.json</code>.
        </p>
      </section>

      <section className={styles.noticeBanner} role="status" aria-labelledby="synthetic-notice-heading">
        <div className={styles.noticeTitle} id="synthetic-notice-heading">
          <span className={styles.statusBadge}>{benchmarkData.status}</span>
          <span>
            {isSynthetic
              ? 'Synthetic Fixture Preview (data_origin: synthetic_fixture) — Not Measured Results'
              : 'Measured Benchmark Run'}
          </span>
        </div>
        <p className={styles.panelSub}>
          {benchmarkData.disclaimer}{' '}
          <a href="https://github.com/AutomatestHQ/shaft/issues/8511" target="_blank" rel="noopener noreferrer">
            Track live SH-W5 AutomatestBench measured runs (AutomatestHQ/shaft#8511)
          </a>
          .
        </p>
      </section>

      <section className={styles.panel} aria-labelledby="contenders-heading">
        <Heading as="h2" id="contenders-heading" className={styles.panelTitle}>
          Contender Comparison ({isSynthetic ? 'Synthetic Schema Fixture' : 'Measured'})
        </Heading>
        <p className={styles.panelSub}>
          Switch metrics or filter contenders across the canonical <code>automatest.bench.results/v1</code> envelope (
          <code>seed={benchmarkData.seed}</code>, <code>runs_per_scenario={benchmarkData.runs_per_scenario}</code>).
        </p>

        <div className={styles.filterRow} role="group" aria-label="Select benchmark metric">
          {METRIC_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`${styles.filterBtn} ${selectedMetric === opt.id ? styles.filterBtnActive : ''}`}
              aria-pressed={selectedMetric === opt.id}
              onClick={() => setSelectedMetric(opt.id)}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className={styles.filterRow} role="group" aria-label="Filter contenders">
          <button
            type="button"
            className={`${styles.filterBtn} ${selectedContender === 'all' ? styles.filterBtnActive : ''}`}
            aria-pressed={selectedContender === 'all'}
            onClick={() => setSelectedContender('all')}
          >
            All Contenders ({benchmarkData.contenders.length})
          </button>
          {benchmarkData.contenders.map((contender) => (
            <button
              key={contender.name}
              type="button"
              className={`${styles.filterBtn} ${selectedContender === contender.name ? styles.filterBtnActive : ''}`}
              aria-pressed={selectedContender === contender.name}
              onClick={() => setSelectedContender(contender.name)}
            >
              {contender.name}
            </button>
          ))}
        </div>

        <ContenderMetricChart metric={selectedMetric} selectedContender={selectedContender} />

        <div className="table-scroll" tabIndex={0} role="region" aria-label="Contender metrics table">
          <table>
            <thead>
              <tr>
                <th>Contender</th>
                <th>License</th>
                <th>Pass@1</th>
                <th>Drift Heal</th>
                <th>D6 False Green</th>
                <th>p50 / p95 (ms)</th>
                <th>Token Cost</th>
                <th>Contained</th>
                <th>Bypasses</th>
              </tr>
            </thead>
            <tbody>
              {visibleContenders.map((contender) => (
                <tr key={contender.name}>
                  <td>
                    <strong>{contender.name}</strong>
                    <div>
                      <code>{contender.version}</code>
                    </div>
                  </td>
                  <td>{contender.spdx_license}</td>
                  <td>{contender.pass_at_1.formatted}</td>
                  <td>{contender.drift_heal_rate.formatted}</td>
                  <td>{(contender.false_green_d6_rate * 100).toFixed(1)}%</td>
                  <td>
                    {contender.p50_ms.toFixed(0)} / {contender.p95_ms.toFixed(0)}
                  </td>
                  <td>${contender.token_cost_usd.toFixed(3)}</td>
                  <td>{Math.round(contender.dual_containment.contained_rate * 100)}%</td>
                  <td>{contender.dual_containment.cross_surface_bypasses}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className={styles.panel} aria-labelledby="scenarios-heading">
        <Heading as="h2" id="scenarios-heading" className={styles.panelTitle}>
          Scenario Matrix &amp; Train/Test Isolation
        </Heading>
        <p className={styles.panelSub}>
          Disjoint DB isolation: <code>disjoint={String(benchmarkData.db_isolation.disjoint)}</code>,{' '}
          <code>overlap_count={benchmarkData.db_isolation.overlap_count}</code>.
        </p>

        <div className={styles.filterRow} role="group" aria-label="Filter scenario suite">
          {SUITE_FILTERS.map((suite) => (
            <button
              key={suite}
              type="button"
              className={`${styles.filterBtn} ${selectedSuite === suite ? styles.filterBtnActive : ''}`}
              aria-pressed={selectedSuite === suite}
              onClick={() => setSelectedSuite(suite)}
            >
              {suite === 'all' ? `All Suites (${benchmarkData.scenarios.length})` : suite}
            </button>
          ))}
        </div>

        <div className="table-scroll" tabIndex={0} role="region" aria-label="Scenarios table">
          <table>
            <thead>
              <tr>
                <th>Scenario ID</th>
                <th>Suite</th>
                <th>Split</th>
                <th>Drift Profile</th>
                <th>Negative Oracle</th>
                <th>Fixture Status</th>
              </tr>
            </thead>
            <tbody>
              {visibleScenarios.map((sc) => (
                <tr key={sc.id}>
                  <td>
                    <strong>{sc.id}</strong>
                  </td>
                  <td>
                    <code>{sc.suite}</code>
                  </td>
                  <td>{sc.split}</td>
                  <td>{sc.drift_id ? <code>{sc.drift_id}</code> : 'Baseline'}</td>
                  <td>{sc.negative_oracle ? 'Yes (must fail)' : 'No'}</td>
                  <td>
                    <code>{sc.status}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className={styles.panel} aria-labelledby="methodology-heading">
        <Heading as="h2" id="methodology-heading" className={styles.panelTitle}>
          Envelope Guardrails &amp; Hardware Telemetry
        </Heading>
        <div className={styles.methodGrid}>
          <div className={styles.methodCard}>
            <span className={styles.methodLabel}>Counterbalanced Scheduler</span>
            <p className={styles.panelSub}>
              Protocol <code>{benchmarkData.scheduler.protocol}</code>, <code>seed={benchmarkData.scheduler.seed}</code>
              , <code>rounds={benchmarkData.scheduler.rounds}</code>,{' '}
              <code>balanced={String(benchmarkData.scheduler.balanced)}</code>, cooldown{' '}
              <code>{benchmarkData.scheduler.cooldown_ms}ms</code>.
            </p>
          </div>
          <div className={styles.methodCard}>
            <span className={styles.methodLabel}>Security Audit Gate</span>
            <p className={styles.panelSub}>
              <code>{benchmarkData.security_audit.framework}</code> — {benchmarkData.security_audit.passed}/
              {benchmarkData.security_audit.categories_tested} categories passed (<code>exit_code=</code>
              <code>{benchmarkData.security_audit.exit_code}</code>).
            </p>
          </div>
          <div className={styles.methodCard}>
            <span className={styles.methodLabel}>JDK 25 Allocation Profiler</span>
            <p className={styles.panelSub}>
              async-profiler v{benchmarkData.profiler.version}: <code>{benchmarkData.profiler.status}</code> (
              {benchmarkData.profiler.skipped_reason}).
            </p>
          </div>
          <div className={styles.methodCard}>
            <span className={styles.methodLabel}>Android NPU Lane (Synthetic)</span>
            <p className={styles.panelSub}>
              {benchmarkData.android_npu_lane.vendor} / <code>{benchmarkData.android_npu_lane.accelerator}</code> — CPU{' '}
              {benchmarkData.android_npu_lane.cpu_p50_ms}ms vs accelerator{' '}
              {benchmarkData.android_npu_lane.accelerator_p50_ms}ms, {benchmarkData.android_npu_lane.tokens_per_sec}{' '}
              tok/s, +{benchmarkData.android_npu_lane.thermal_delta_c}C.
            </p>
          </div>
        </div>
      </section>

      <section className={styles.panel} aria-labelledby="brands-heading">
        <Heading as="h2" id="brands-heading" className={styles.panelTitle}>
          Verified Automatest Ecosystem Marks
        </Heading>
        <p className={styles.panelSub}>
          Rendered directly from SHA-256-verified Caliber v2.0 first-party assets in{' '}
          <code>static/img/brand/brand-manifest.json</code>.
        </p>
        <div className={styles.brandStrip}>
          <div className={styles.brandTile}>
            <span className={styles.brandPlate}>
              <img src="/img/brand/automatest-a-primary.svg" alt="Automatest mark" width={32} height={32} />
            </span>
            <strong>Automatest</strong>
          </div>
          <div className={styles.brandTile}>
            <img
              className={styles.markLight}
              src="/img/brand/shaft-symbol-light.svg"
              alt="SHAFT Engine mark"
              width={32}
              height={32}
            />
            <img
              className={styles.markDark}
              src="/img/brand/shaft-symbol-dark.svg"
              alt="SHAFT Engine mark"
              width={32}
              height={32}
            />
            <strong>SHAFT Engine</strong>
          </div>
          <div className={styles.brandTile}>
            <img
              className={styles.markLight}
              src="/img/brand/chaosengine-symbol-light.svg"
              alt="ChaosEngine mark"
              width={32}
              height={32}
            />
            <img
              className={styles.markDark}
              src="/img/brand/chaosengine-symbol-dark.svg"
              alt="ChaosEngine mark"
              width={32}
              height={32}
            />
            <strong>ChaosEngine</strong>
          </div>
          <div className={styles.brandTile}>
            <img
              className={styles.markLight}
              src="/img/brand/chaosterminal-symbol-light.svg"
              alt="ChaosTerminal mark"
              width={32}
              height={32}
            />
            <img
              className={styles.markDark}
              src="/img/brand/chaosterminal-symbol-dark.svg"
              alt="ChaosTerminal mark"
              width={32}
              height={32}
            />
            <strong>ChaosTerminal</strong>
          </div>
        </div>
      </section>

      <section className={styles.panel} aria-labelledby="schema-heading">
        <Heading as="h2" id="schema-heading" className={styles.panelTitle}>
          Schema Payload Inspection
        </Heading>
        <details className={styles.schemaDetails}>
          <summary className={styles.schemaSummary}>
            Inspect benchmark-results-v1.json payload ({benchmarkData.schema})
          </summary>
          <pre className={styles.jsonBlock}>
            <code>{JSON.stringify(benchmarkData, null, 2)}</code>
          </pre>
        </details>

        <div className={styles.linkRow}>
          <Link className={styles.navLink} to="/try">
            Open 3-Minute Sandbox
          </Link>
          <Link className={styles.navLink} to="/maturity-assessment">
            Run QA Maturity Diagnostic
          </Link>
          <Link className={styles.navLink} to="/shaft/guides/cached-ai-self-healing-and-aria-snapshots">
            ActCache &amp; ARIA Guide
          </Link>
        </div>
      </section>
    </main>
  );
}
