import React, { useMemo, useState } from 'react';
import Heading from '@theme/Heading';
import Link from '@docusaurus/Link';
import {
  DEFAULT_ROI_INPUTS,
  DEFAULT_SCORES,
  MATURITY_DIMENSIONS,
  MATURITY_STAGES,
  ROI_BOUNDS,
  buildExecutiveActionPlanMarkdown,
  evaluateMaturity,
  formatUsd,
  type DimensionScores,
  type MaturityDimension,
  type RoiInputs,
} from './scoring';
import styles from './MaturityDiagnostic.module.css';

function DimensionBarChart({ scores }: { scores: DimensionScores }): React.JSX.Element {
  const rowHeight = 32;
  const labelWidth = 104;
  const maxBarWidth = 264;
  return (
    <div className={styles.chartFrame}>
      <svg
        className={styles.chartSvg}
        viewBox="0 0 420 185"
        width={420}
        height={185}
        role="img"
        aria-labelledby="maturity-chart-title maturity-chart-desc"
      >
        <title id="maturity-chart-title">QA Maturity Dimension Profile</title>
        <desc id="maturity-chart-desc">
          Horizontal bar chart showing scores from 1 to 5 across Architecture, Coverage, Velocity, Autonomy, and
          Governance.
        </desc>
        {MATURITY_DIMENSIONS.map((dim, idx) => {
          const score = scores[dim.id];
          const y = 12 + idx * rowHeight;
          const barWidth = Math.round((score / 5) * maxBarWidth);
          return (
            <g key={dim.id}>
              <text x={0} y={y + 15} fill="currentColor" fontSize={12} fontWeight={600}>
                {dim.shortLabel}
              </text>
              <rect
                x={labelWidth}
                y={y + 3}
                width={maxBarWidth}
                height={16}
                rx={4}
                fill="currentColor"
                fillOpacity={0.14}
              />
              <rect x={labelWidth} y={y + 3} width={barWidth} height={16} rx={4} fill="var(--b-accent)" />
              <text x={labelWidth + maxBarWidth + 10} y={y + 15} fill="currentColor" fontSize={12} fontWeight={700}>
                {score}/5
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function MaturityDiagnostic(): React.JSX.Element {
  const [scores, setScores] = useState<DimensionScores>({ ...DEFAULT_SCORES });
  const [roiInputs, setRoiInputs] = useState<RoiInputs>({ ...DEFAULT_ROI_INPUTS });
  const [statusMessage, setStatusMessage] = useState<string>('');

  const evaluation = useMemo(() => evaluateMaturity(scores, roiInputs), [scores, roiInputs]);

  const handleScoreChange = (dimId: MaturityDimension['id'], level: number) => {
    setScores((prev) => ({ ...prev, [dimId]: level }));
    setStatusMessage(`Updated ${dimId} to level ${level} of 5.`);
  };

  const handleRoiChange = (field: keyof RoiInputs, rawValue: string) => {
    const parsed = Number.parseInt(rawValue, 10);
    if (!Number.isFinite(parsed)) return;
    setRoiInputs((prev) => ({ ...prev, [field]: parsed }));
  };

  const handleReset = () => {
    setScores({ ...DEFAULT_SCORES });
    setRoiInputs({ ...DEFAULT_ROI_INPUTS });
    setStatusMessage('Reset maturity scores and ROI inputs to defaults.');
  };

  const handleDownloadMarkdown = () => {
    try {
      const markdown = buildExecutiveActionPlanMarkdown(evaluation);
      const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `automatest-qa-maturity-stage-${evaluation.stage.stage}.md`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatusMessage('Downloaded executive action plan as Markdown (.md).');
    } catch {
      setStatusMessage('Browser blocked automatic download; use Print / Save PDF instead.');
    }
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
      setStatusMessage('Opened browser print dialog for PDF export.');
    }
  };

  return (
    <main
      className={styles.shell}
      style={{maxWidth: '1120px', width: '100%', boxSizing: 'border-box', margin: '0 auto', padding: '2rem 1rem 3.5rem'}}
      data-testid="maturity-assessment-main"
      data-product="chaos"
    >
      <section className={styles.hero}>
        <div className={styles.eyebrowRow}>
          <span className={styles.brandPlate}>
            <img
              src="/img/brand/automatest-a-primary.svg"
              alt="Automatest"
              width={28}
              height={28}
            />
          </span>
          <span className={styles.eyebrow}>Automatest Engineering Diagnostic</span>
        </div>
        <Heading as="h1">Human-to-Leviathan QA Maturity &amp; ROI Diagnostic</Heading>
        <p className={styles.lead}>
          Score your engineering organization across five test automation and agentic governance dimensions to identify
          your current maturity stage, model illustrative triage capacity recovery, and export a concrete action plan.
        </p>
        <p className={styles.privacyNote}>
          Runs 100% locally in your browser. Zero server-side PII storage, zero third-party tracking scripts.
        </p>
      </section>

      <div className={styles.layoutGrid}>
        <div>
          <section className={styles.card} aria-labelledby="dimensions-heading">
            <Heading as="h2" id="dimensions-heading" className={styles.cardTitle}>
              1. Rate 5 Engineering Dimensions (1–5)
            </Heading>
            <p className={styles.cardSub}>
              Select the level that matches how your delivery pipeline operates today.
            </p>
            {MATURITY_DIMENSIONS.map((dim) => {
              const current = scores[dim.id];
              return (
                <fieldset key={dim.id} className={styles.dimensionGroup}>
                  <legend className={styles.dimensionLegend}>{dim.label}</legend>
                  <p className={styles.dimensionSummary}>{dim.summary}</p>
                  <div className={styles.levelRow} role="group" aria-label={`${dim.label} maturity level`}>
                    {[1, 2, 3, 4, 5].map((level) => {
                      const active = current === level;
                      return (
                        <button
                          key={level}
                          type="button"
                          className={`${styles.levelBtn} ${active ? styles.levelBtnActive : ''}`}
                          aria-pressed={active}
                          aria-label={`${dim.shortLabel} level ${level} of 5`}
                          onClick={() => handleScoreChange(dim.id, level)}
                        >
                          {level}
                        </button>
                      );
                    })}
                  </div>
                  <p className={styles.levelDesc}>{dim.levels[current - 1]}</p>
                </fieldset>
              );
            })}
          </section>

          <section className={styles.card} aria-labelledby="roi-inputs-heading">
            <Heading as="h2" id="roi-inputs-heading" className={styles.cardTitle}>
              2. Tune Team &amp; CI Economics
            </Heading>
            <p className={styles.cardSub}>
              Adjust sliders to compute an illustrative maintenance-triage recovery model using transparent arithmetic.
            </p>
            <div className={styles.sliderGrid}>
              <div className={styles.sliderField}>
                <div className={styles.sliderLabelRow}>
                  <label htmlFor="roi-engineers">QA / SDET Engineers</label>
                  <span className={styles.sliderValue}>{roiInputs.engineers}</span>
                </div>
                <input
                  id="roi-engineers"
                  type="range"
                  className={styles.rangeInput}
                  min={ROI_BOUNDS.engineers.min}
                  max={ROI_BOUNDS.engineers.max}
                  value={roiInputs.engineers}
                  onChange={(e) => handleRoiChange('engineers', e.target.value)}
                />
              </div>

              <div className={styles.sliderField}>
                <div className={styles.sliderLabelRow}>
                  <label htmlFor="roi-runs">CI Suite Runs / Week</label>
                  <span className={styles.sliderValue}>{roiInputs.runsPerWeek}</span>
                </div>
                <input
                  id="roi-runs"
                  type="range"
                  className={styles.rangeInput}
                  min={ROI_BOUNDS.runsPerWeek.min}
                  max={ROI_BOUNDS.runsPerWeek.max}
                  value={roiInputs.runsPerWeek}
                  onChange={(e) => handleRoiChange('runsPerWeek', e.target.value)}
                />
              </div>

              <div className={styles.sliderField}>
                <div className={styles.sliderLabelRow}>
                  <label htmlFor="roi-minutes">Triage Minutes / Run</label>
                  <span className={styles.sliderValue}>{roiInputs.minutesPerRun} min</span>
                </div>
                <input
                  id="roi-minutes"
                  type="range"
                  className={styles.rangeInput}
                  min={ROI_BOUNDS.minutesPerRun.min}
                  max={ROI_BOUNDS.minutesPerRun.max}
                  value={roiInputs.minutesPerRun}
                  onChange={(e) => handleRoiChange('minutesPerRun', e.target.value)}
                />
              </div>

              <div className={styles.sliderField}>
                <div className={styles.sliderLabelRow}>
                  <label htmlFor="roi-rate">Loaded Hourly Rate (USD)</label>
                  <span className={styles.sliderValue}>{formatUsd(roiInputs.hourlyRateUsd)}/hr</span>
                </div>
                <input
                  id="roi-rate"
                  type="range"
                  className={styles.rangeInput}
                  min={ROI_BOUNDS.hourlyRateUsd.min}
                  max={ROI_BOUNDS.hourlyRateUsd.max}
                  step={5}
                  value={roiInputs.hourlyRateUsd}
                  onChange={(e) => handleRoiChange('hourlyRateUsd', e.target.value)}
                />
              </div>
            </div>
          </section>
        </div>

        <div>
          <section className={styles.card} aria-labelledby="results-heading">
            <Heading as="h2" id="results-heading" className={styles.cardTitle}>
              Diagnostic Result
            </Heading>
            <div className={styles.stageHeader}>
              <span className={styles.stageTag} data-testid="maturity-stage-label">
                Stage {evaluation.stage.stage}: {evaluation.stage.name}
              </span>
              <span className={styles.scoreMetric}>
                {evaluation.totalScore}/{evaluation.maxScore} ({evaluation.averageScore.toFixed(1)}/5.0)
              </span>
            </div>

            <ol className={styles.stageTrack} aria-label="Maturity stages from Human to Leviathan">
              {MATURITY_STAGES.map((st) => (
                <li
                  key={st.stage}
                  className={`${styles.stagePill} ${
                    st.stage === evaluation.stage.stage ? styles.stagePillActive : ''
                  }`}
                  aria-current={st.stage === evaluation.stage.stage ? 'step' : undefined}
                >
                  {st.stage}. {st.name}
                </li>
              ))}
            </ol>

            <p>{evaluation.stage.summary}</p>
            <p className={styles.cardSub}>
              <strong>Next milestone:</strong> {evaluation.stage.nextMilestone}
            </p>

            <DimensionBarChart scores={evaluation.scores} />

            <Heading as="h3" className={styles.cardTitle}>
              Illustrative Annual Capacity Model
            </Heading>
            <div className={styles.kpiGrid}>
              <div className={styles.kpiBox}>
                <span className={styles.kpiLabel}>Annual Triage Load</span>
                <span className={styles.kpiValue}>
                  {evaluation.roi.annualMaintenanceHours.toLocaleString('en-US')} hrs/yr
                </span>
              </div>
              <div className={styles.kpiBox}>
                <span className={styles.kpiLabel}>Modeled Headroom</span>
                <span className={styles.kpiValue}>{evaluation.roi.headroomPct}%</span>
              </div>
              <div className={styles.kpiBox}>
                <span className={styles.kpiLabel}>Estimated Reclaimed Time</span>
                <span className={styles.kpiValue}>
                  {evaluation.roi.reclaimedHoursPerYear.toLocaleString('en-US')} hrs/yr
                </span>
              </div>
              <div className={styles.kpiBox}>
                <span className={styles.kpiLabel}>Illustrative Value</span>
                <span className={styles.kpiValue} data-testid="maturity-roi-value">
                  {evaluation.roi.formattedAnnualValueUsd}/yr
                </span>
              </div>
            </div>

            <Heading as="h3" className={styles.cardTitle}>
              Top 3 Recommended Actions
            </Heading>
            <ol className={styles.priorityList}>
              {evaluation.priorities.slice(0, 3).map((item) => (
                <li key={item.id}>
                  <strong>
                    {item.label} ({item.score}/5):
                  </strong>{' '}
                  <Link to={item.recommendedDoc}>{item.recommendedLabel}</Link>
                </li>
              ))}
            </ol>

            <div className={styles.actionBar}>
              <button type="button" className={styles.primaryBtn} onClick={handleDownloadMarkdown}>
                Download Action Plan (.md)
              </button>
              <button type="button" className={styles.secondaryBtn} onClick={handlePrint}>
                Print / Save PDF
              </button>
              <button type="button" className={styles.secondaryBtn} onClick={handleReset}>
                Reset Defaults
              </button>
            </div>
            <p className={styles.liveStatus} role="status" aria-live="polite">
              {statusMessage}
            </p>
          </section>

          <section className={styles.ctaCard} aria-labelledby="pilot-cta-heading">
            <Heading as="h2" id="pilot-cta-heading" className={styles.cardTitle}>
              Optional Enterprise Pilot &amp; Advisory Handoff
            </Heading>
            <p className={styles.cardSub}>
              Need an architectural review for SHAFT Engine migration, ChaosEngine 10-host rollout, or an enterprise
              ChaosHub governance pilot? Continue with direct Automatest channels or run the 3-minute local sandbox.
            </p>
            <div className={styles.ctaLinks}>
              <Link className={styles.primaryBtn} to="/try">
                Open 3-Min Sandbox
              </Link>
              <Link className={styles.ctaLink} to="/benchmarks">
                AutomatestBench Explorer
              </Link>
              <a
                className={styles.ctaLink}
                href="https://www.automatest.org/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Automatest Advisory
              </a>
              <a
                className={styles.ctaLink}
                href="https://github.com/AutomatestHQ"
                target="_blank"
                rel="noopener noreferrer"
              >
                AutomatestHQ on GitHub
              </a>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
