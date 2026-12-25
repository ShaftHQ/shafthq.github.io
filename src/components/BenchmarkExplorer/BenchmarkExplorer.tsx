import React, { useMemo, useState } from 'react';
import Heading from '@theme/Heading';
import Link from '@docusaurus/Link';
import benchmarkData from '@site/src/data/benchmark-results-v1.json';
import styles from './BenchmarkExplorer.module.css';

type ProfileFilter = 'ALL' | 'D1' | 'D2' | 'D3' | 'D4' | 'D5' | 'D6';

const PROFILE_FILTERS: ReadonlyArray<ProfileFilter> = ['ALL', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6'];

function ContenderMatrixChart({
  selectedContenderId,
  selectedProfile,
}: {
  selectedContenderId: string;
  selectedProfile: ProfileFilter;
}): React.JSX.Element {
  const profiles = benchmarkData.profiles;
  const contenders = benchmarkData.contenders;
  const leftOffset = 156;
  const cellWidth = 86;
  const cellHeight = 38;
  const topOffset = 46;

  return (
    <div className={styles.chartFrame}>
      <svg
        className={styles.chartSvg}
        viewBox="0 0 720 260"
        width={720}
        height={260}
        role="img"
        aria-labelledby="bench-matrix-title bench-matrix-desc"
      >
        <title id="bench-matrix-title">AutomatestBench Contender and Mutation Profile Matrix</title>
        <desc id="bench-matrix-desc">
          Four contenders (SHAFT, Playwright MCP, Browser-Use, raw VLM) across six deterministic Demo Shop mutation
          profiles D1 through D6. All cells are marked schema-ready pending measured SH-W5 runs.
        </desc>

        {profiles.map((prof, colIdx) => {
          const x = leftOffset + colIdx * cellWidth;
          const highlighted = selectedProfile === 'ALL' || selectedProfile === prof.id;
          return (
            <text
              key={prof.id}
              x={x + cellWidth / 2}
              y={26}
              textAnchor="middle"
              fill="currentColor"
              fillOpacity={highlighted ? 1 : 0.45}
              fontSize={13}
              fontWeight={700}
            >
              {prof.id}
            </text>
          );
        })}

        {contenders.map((contender, rowIdx) => {
          const y = topOffset + rowIdx * (cellHeight + 10);
          const isRowActive = selectedContenderId === 'all' || selectedContenderId === contender.id;
          const barAccent = contender.id === 'shaft' ? '#005596' : '#526378';
          return (
            <g key={contender.id} opacity={isRowActive ? 1 : 0.4}>
              <text x={8} y={y + 24} fill="currentColor" fontSize={13} fontWeight={700}>
                {contender.name}
              </text>
              {profiles.map((prof, colIdx) => {
                const x = leftOffset + colIdx * cellWidth;
                const isColActive = selectedProfile === 'ALL' || selectedProfile === prof.id;
                return (
                  <g key={`${contender.id}-${prof.id}`}>
                    <rect
                      x={x + 4}
                      y={y}
                      width={cellWidth - 8}
                      height={cellHeight}
                      rx={6}
                      fill={barAccent}
                      fillOpacity={isColActive ? 0.24 : 0.08}
                      stroke={barAccent}
                      strokeWidth={isColActive ? 1.5 : 1}
                    />
                    <text
                      x={x + cellWidth / 2}
                      y={y + 23}
                      textAnchor="middle"
                      fill="currentColor"
                      fontSize={11}
                      fontWeight={600}
                    >
                      Pending
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function BenchmarkExplorer(): React.JSX.Element {
  const [selectedContenderId, setSelectedContenderId] = useState<string>('all');
  const [selectedProfile, setSelectedProfile] = useState<ProfileFilter>('ALL');

  const visibleContenders = useMemo(
    () =>
      selectedContenderId === 'all'
        ? benchmarkData.contenders
        : benchmarkData.contenders.filter((c) => c.id === selectedContenderId),
    [selectedContenderId],
  );

  const visibleProfiles = useMemo(
    () =>
      selectedProfile === 'ALL'
        ? benchmarkData.profiles
        : benchmarkData.profiles.filter((p) => p.id === selectedProfile),
    [selectedProfile],
  );

  return (
    <main className={styles.shell} data-testid="benchmarks-main" data-product="shaft">
      <section className={styles.hero}>
        <div className={styles.eyebrowRow}>
          <span className={styles.brandPlate}>
            <img src="/img/brand/automatest-a-primary.svg" alt="Automatest" width={28} height={28} />
          </span>
          <span className={styles.eyebrow}>AutomatestBench Explorer ({benchmarkData.schema})</span>
        </div>
        <Heading as="h1">AutomatestBench Results &amp; Schema Explorer</Heading>
        <p className={styles.lead}>
          Inspect the counterbalanced ABC-CBA benchmark contract, deterministic <code>D1</code>–<code>D6</code> mutation
          profiles, and fail-closed <code>INCONCLUSIVE</code> gate grounded in{' '}
          <code>benchmarks/automatest-bench/schema/benchmark-results-v1.json</code>.
        </p>
      </section>

      <section className={styles.noticeBanner} role="status" aria-labelledby="synthetic-notice-heading">
        <div className={styles.noticeTitle} id="synthetic-notice-heading">
          <span className={styles.statusBadge}>{benchmarkData.status}</span>
          <span>Synthetic Schema Preview — Live Measured Runs Pending (SH-W5 #8511)</span>
        </div>
        <p className={styles.panelSub}>
          {benchmarkData.notice}{' '}
          <a href={benchmarkData.trackingIssue} target="_blank" rel="noopener noreferrer">
            Track live SH-W5 benchmark publication on GitHub (AutomatestHQ/shaft#8511)
          </a>
          .
        </p>
      </section>

      <section className={styles.panel} aria-labelledby="matrix-heading">
        <Heading as="h2" id="matrix-heading" className={styles.panelTitle}>
          Contender &amp; Mutation Profile Matrix
        </Heading>
        <p className={styles.panelSub}>
          Filter by contender or mutation profile to inspect trial coverage before live signed runs populate numeric
          metrics.
        </p>

        <div className={styles.filterRow} role="group" aria-label="Filter contenders">
          <button
            type="button"
            className={`${styles.filterBtn} ${selectedContenderId === 'all' ? styles.filterBtnActive : ''}`}
            aria-pressed={selectedContenderId === 'all'}
            onClick={() => setSelectedContenderId('all')}
          >
            All Contenders ({benchmarkData.contenders.length})
          </button>
          {benchmarkData.contenders.map((contender) => (
            <button
              key={contender.id}
              type="button"
              className={`${styles.filterBtn} ${selectedContenderId === contender.id ? styles.filterBtnActive : ''}`}
              aria-pressed={selectedContenderId === contender.id}
              onClick={() => setSelectedContenderId(contender.id)}
            >
              {contender.name}
            </button>
          ))}
        </div>

        <div className={styles.filterRow} role="group" aria-label="Filter mutation profile">
          {PROFILE_FILTERS.map((prof) => (
            <button
              key={prof}
              type="button"
              className={`${styles.filterBtn} ${selectedProfile === prof ? styles.filterBtnActive : ''}`}
              aria-pressed={selectedProfile === prof}
              onClick={() => setSelectedProfile(prof)}
            >
              {prof === 'ALL' ? 'All Profiles (D1–D6)' : prof}
            </button>
          ))}
        </div>

        <ContenderMatrixChart selectedContenderId={selectedContenderId} selectedProfile={selectedProfile} />

        <div className="table-scroll" tabIndex={0} role="region" aria-label="Contender status table">
          <table>
            <thead>
              <tr>
                <th>Contender</th>
                <th>Category</th>
                <th>Run Status</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {visibleContenders.map((contender) => (
                <tr key={contender.id}>
                  <td>
                    <strong>{contender.name}</strong>
                  </td>
                  <td>{contender.category}</td>
                  <td>
                    <code>{contender.measuredStatus}</code>
                  </td>
                  <td>{contender.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className={styles.panel} aria-labelledby="profiles-heading">
        <Heading as="h2" id="profiles-heading" className={styles.panelTitle}>
          Deterministic SUT Mutation Profiles (automatest-shop-demo v1.1.0+)
        </Heading>
        <div className="table-scroll" tabIndex={0} role="region" aria-label="Mutation profiles table">
          <table>
            <thead>
              <tr>
                <th>Profile</th>
                <th>Identifier</th>
                <th>Deterministic Effect</th>
              </tr>
            </thead>
            <tbody>
              {visibleProfiles.map((prof) => (
                <tr key={prof.id}>
                  <td>
                    <strong>{prof.id}</strong>
                  </td>
                  <td>
                    <code>{prof.name}</code>
                  </td>
                  <td>{prof.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className={styles.panel} aria-labelledby="methodology-heading">
        <Heading as="h2" id="methodology-heading" className={styles.panelTitle}>
          Benchmark Methodology &amp; Guardrails
        </Heading>
        <div className={styles.methodGrid}>
          <div className={styles.methodCard}>
            <span className={styles.methodLabel}>Trial Scheduler</span>
            <p className={styles.panelSub}>{benchmarkData.methodology.scheduler}</p>
          </div>
          <div className={styles.methodCard}>
            <span className={styles.methodLabel}>Overlap Inconclusive Gate</span>
            <p className={styles.panelSub}>{benchmarkData.methodology.inconclusiveRule}</p>
          </div>
          <div className={styles.methodCard}>
            <span className={styles.methodLabel}>Allocation Profiler Gate</span>
            <p className={styles.panelSub}>{benchmarkData.methodology.profilerGate}</p>
          </div>
          <div className={styles.methodCard}>
            <span className={styles.methodLabel}>System Under Test</span>
            <p className={styles.panelSub}>{benchmarkData.methodology.sut}</p>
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
