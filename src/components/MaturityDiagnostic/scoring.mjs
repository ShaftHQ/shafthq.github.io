/**
 * Pure client-side QA Maturity ("Human-to-Leviathan") scoring and ROI model.
 * Zero network calls, zero PII persistence, deterministic monotonic thresholds.
 */

export const MATURITY_DIMENSIONS = Object.freeze([
  Object.freeze({
    id: 'architecture',
    label: 'Test Architecture & Flake Resilience',
    shortLabel: 'Architecture',
    summary: 'From manual checks and fragile UI locators to hybrid API+UI+DB suites with deterministic self-healing.',
    levels: Object.freeze([
      '1 — Manual regressions or brittle selector scripts with frequent reruns',
      '2 — Automated smoke checks on UI only; manual flake triage on failures',
      '3 — Hybrid API + UI suite with structured Allure evidence and explicit waits',
      '4 — Cached AI self-healing (ActCache / ARIA snapshots) and deterministic retries',
      '5 — Contract-tested API+UI+DB+OculiX pipeline with near-zero unattributed flakes',
    ]),
    recommendedDoc: '/shaft/guides/cached-ai-self-healing-and-aria-snapshots',
    recommendedLabel: 'Cached AI self-healing & ARIA snapshots (SHAFT)',
    recommendedProduct: 'SHAFT Engine',
  }),
  Object.freeze({
    id: 'coverage',
    label: 'Surface Coverage',
    shortLabel: 'Coverage',
    summary: 'From single-browser scripts to unified Web, Mobile, Desktop, API, Database, and CLI verification.',
    levels: Object.freeze([
      '1 — Single desktop browser only; mobile and API verified manually',
      '2 — Separate disconnected tools for web and API tests',
      '3 — Unified web + API automation with partial mobile or CLI checks',
      '4 — Shared engine covering Web, Mobile, API, Database, and CLI in one codebase',
      '5 — Full cross-surface parity (Web, Mobile, Desktop, API, DB, CLI) with live-attach evidence',
    ]),
    recommendedDoc: '/shaft/start/quick-start',
    recommendedLabel: 'Multi-surface quick start (SHAFT)',
    recommendedProduct: 'SHAFT Engine',
  }),
  Object.freeze({
    id: 'velocity',
    label: 'Execution Velocity & CI Economics',
    shortLabel: 'Velocity',
    summary: 'From multi-hour serial runs to parallel containerized execution and live-attach debugging.',
    levels: Object.freeze([
      '1 — Serial local or nightly runs taking hours with manual reruns',
      '2 — Basic CI triggers on main branch; long feedback loops on PRs',
      '3 — Parallel PR sharding in containers with automated artifact uploads',
      '4 — Fast PR smoke + nightly deep matrix with automated failure bucketing',
      '5 — Parallel Grid + zero-reset live-attach sessions keeping PR turnaround under minutes',
    ]),
    recommendedDoc: '/shaft/journeys/ci',
    recommendedLabel: 'CI execution and sharding journey (SHAFT)',
    recommendedProduct: 'SHAFT Engine',
  }),
  Object.freeze({
    id: 'autonomy',
    label: 'Agentic Autonomy',
    shortLabel: 'Autonomy',
    summary: 'From ad-hoc copy-paste prompts to a host-portable SDLC harness with durable memory and closed-loop RCA.',
    levels: Object.freeze([
      '1 — Ad-hoc prompt copy-paste with no shared instructions or verification hooks',
      '2 — Static prompt files per IDE; engineers manually verify every agent edit',
      '3 — Hook-enforced workflows with repeatable project skills and structured diffs',
      '4 — ChaosEngine harness + ChaosBrain memory + automated reflection receipts on retries',
      '5 — Closed-loop autonomous authoring, execution, and root-cause triage across 10 AI hosts',
    ]),
    recommendedDoc: '/chaos/install/quickstart',
    recommendedLabel: 'ChaosEngine 10-host harness quickstart',
    recommendedProduct: 'ChaosEngine',
  }),
  Object.freeze({
    id: 'governance',
    label: 'Zero-Trust Governance & FinOps',
    shortLabel: 'Governance',
    summary: 'From untracked tokens and manual sign-offs to MAX_APPROVALS = 1 upfront leases and ChaosHub FinOps.',
    levels: Object.freeze([
      '1 — Shared or untracked API keys, ad-hoc approvals, and no cost visibility',
      '2 — Basic secret scanning in CI; manual security review before releases',
      '3 — Scoped CI credentials and explicit command allowlists per repository',
      '4 — Kernel-sandboxed execution, upfront approval budgets, and audit logs',
      '5 — MAX_APPROVALS = 1 upfront boundary, mobile hardware leases (ChaosControl), and ChaosHub SCIM/Gatekeeper/FinOps',
    ]),
    recommendedDoc: '/chaos/guides/agentic-harness-security-architecture',
    recommendedLabel: 'Agentic harness security architecture & ChaosHub',
    recommendedProduct: 'ChaosControl & ChaosHub',
  }),
]);

export const MATURITY_STAGES = Object.freeze([
  Object.freeze({
    stage: 1,
    name: 'Human',
    minScore: 5,
    maxScore: 8,
    summary: 'Verification depends on manual execution and brittle one-off scripts.',
    nextMilestone: 'Standardize a unified SHAFT Engine suite on one critical user journey and run it in CI.',
  }),
  Object.freeze({
    stage: 2,
    name: 'Assisted',
    minScore: 9,
    maxScore: 12,
    summary: 'Automated checks and AI prompts exist, but flake triage and host configuration stay manual.',
    nextMilestone: 'Consolidate Web + API tests under one engine and adopt deterministic waiting and reporting.',
  }),
  Object.freeze({
    stage: 3,
    name: 'Orchestrated',
    minScore: 13,
    maxScore: 16,
    summary: 'CI pipelines execute multi-surface suites reliably with structured evidence and hook discipline.',
    nextMilestone: 'Enable ActCache self-healing, ChaosEngine lifecycle hooks, and parallel CI sharding.',
  }),
  Object.freeze({
    stage: 4,
    name: 'Autonomous',
    minScore: 17,
    maxScore: 21,
    summary: 'Agents author, heal, and triage across surfaces inside policy-bounded sandboxes.',
    nextMilestone: 'Enforce MAX_APPROVALS = 1 upfront contracts, mobile lease approvals, and FinOps guardrails.',
  }),
  Object.freeze({
    stage: 5,
    name: 'Leviathan',
    minScore: 22,
    maxScore: 25,
    summary: 'Multi-surface autonomous QA operates with closed-loop healing, zero-trust leases, and FinOps telemetry.',
    nextMilestone: 'Continuously benchmark regressions with AutomatestBench and audit ChaosHub policy drift.',
  }),
]);

export const DEFAULT_SCORES = Object.freeze({
  architecture: 2,
  coverage: 2,
  velocity: 2,
  autonomy: 2,
  governance: 2,
});

export const DEFAULT_ROI_INPUTS = Object.freeze({
  engineers: 6,
  runsPerWeek: 40,
  minutesPerRun: 25,
  hourlyRateUsd: 95,
});

export const ROI_BOUNDS = Object.freeze({
  engineers: Object.freeze({ min: 1, max: 200 }),
  runsPerWeek: Object.freeze({ min: 1, max: 500 }),
  minutesPerRun: Object.freeze({ min: 1, max: 240 }),
  hourlyRateUsd: Object.freeze({ min: 20, max: 300 }),
});

function clampNumber(value, min, max, fallback) {
  if (value === null || value === undefined || value === '' || typeof value === 'boolean') return fallback;
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

export function sanitizeScores(rawScores = {}) {
  const out = {};
  for (const dim of MATURITY_DIMENSIONS) {
    const raw = rawScores && typeof rawScores === 'object' ? rawScores[dim.id] : undefined;
    out[dim.id] = Math.round(clampNumber(raw, 1, 5, DEFAULT_SCORES[dim.id]));
  }
  return out;
}

export function sanitizeRoiInputs(rawInputs = {}) {
  const src = rawInputs && typeof rawInputs === 'object' ? rawInputs : {};
  return {
    engineers: Math.round(
      clampNumber(src.engineers, ROI_BOUNDS.engineers.min, ROI_BOUNDS.engineers.max, DEFAULT_ROI_INPUTS.engineers),
    ),
    runsPerWeek: Math.round(
      clampNumber(
        src.runsPerWeek,
        ROI_BOUNDS.runsPerWeek.min,
        ROI_BOUNDS.runsPerWeek.max,
        DEFAULT_ROI_INPUTS.runsPerWeek,
      ),
    ),
    minutesPerRun: Math.round(
      clampNumber(
        src.minutesPerRun,
        ROI_BOUNDS.minutesPerRun.min,
        ROI_BOUNDS.minutesPerRun.max,
        DEFAULT_ROI_INPUTS.minutesPerRun,
      ),
    ),
    hourlyRateUsd: Math.round(
      clampNumber(
        src.hourlyRateUsd,
        ROI_BOUNDS.hourlyRateUsd.min,
        ROI_BOUNDS.hourlyRateUsd.max,
        DEFAULT_ROI_INPUTS.hourlyRateUsd,
      ),
    ),
  };
}

export function resolveMaturityStage(totalScore) {
  const safeTotal = Math.round(clampNumber(totalScore, 5, 25, 5));
  for (const entry of MATURITY_STAGES) {
    if (safeTotal >= entry.minScore && safeTotal <= entry.maxScore) {
      return entry;
    }
  }
  return MATURITY_STAGES[0];
}

export function formatUsd(amount) {
  const safe = Number.isFinite(amount) && amount > 0 ? Math.round(amount) : 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(safe);
}

export function evaluateMaturity(rawScores = DEFAULT_SCORES, rawRoiInputs = DEFAULT_ROI_INPUTS) {
  const scores = sanitizeScores(rawScores);
  const roiInputs = sanitizeRoiInputs(rawRoiInputs);

  const totalScore = MATURITY_DIMENSIONS.reduce((sum, dim) => sum + scores[dim.id], 0);
  const averageScore = Math.round((totalScore / MATURITY_DIMENSIONS.length) * 10) / 10;
  const stage = resolveMaturityStage(totalScore);

  const annualMaintenanceHours = (roiInputs.runsPerWeek * 52 * roiInputs.minutesPerRun) / 60;
  const rawHeadroom = 0.12 + ((25 - totalScore) / 20) * 0.43;
  const headroomFactor = Math.round(Math.min(0.55, Math.max(0.12, rawHeadroom)) * 1000) / 1000;
  const maxReclaimableHours = roiInputs.engineers * 2080 * 0.45;
  const reclaimedHoursPerYear = Math.round(Math.min(annualMaintenanceHours * headroomFactor, maxReclaimableHours));
  const reclaimedHoursPerEngineerWeek =
    Math.round((reclaimedHoursPerYear / (roiInputs.engineers * 52)) * 10) / 10;
  const estimatedAnnualValueUsd = Math.round(reclaimedHoursPerYear * roiInputs.hourlyRateUsd);

  const priorities = [...MATURITY_DIMENSIONS]
    .map((dim) => ({
      id: dim.id,
      label: dim.label,
      score: scores[dim.id],
      gap: 5 - scores[dim.id],
      recommendedDoc: dim.recommendedDoc,
      recommendedLabel: dim.recommendedLabel,
      recommendedProduct: dim.recommendedProduct,
    }))
    .sort((a, b) => a.score - b.score || a.id.localeCompare(b.id));

  return {
    scores,
    totalScore,
    maxScore: 25,
    averageScore,
    stage,
    roi: {
      inputs: roiInputs,
      annualMaintenanceHours: Math.round(annualMaintenanceHours),
      headroomFactor,
      headroomPct: Math.round(headroomFactor * 100),
      reclaimedHoursPerYear,
      reclaimedHoursPerEngineerWeek,
      estimatedAnnualValueUsd,
      formattedAnnualValueUsd: formatUsd(estimatedAnnualValueUsd),
    },
    priorities,
  };
}

export function buildExecutiveActionPlanMarkdown(evaluation) {
  const safeEval =
    evaluation && typeof evaluation === 'object' && evaluation.stage ? evaluation : evaluateMaturity();
  const lines = [
    '# Automatest QA Maturity & ROI Action Plan',
    '',
    `- **Current Stage:** ${safeEval.stage.stage}. ${safeEval.stage.name} (${safeEval.totalScore}/${safeEval.maxScore}, avg ${safeEval.averageScore.toFixed(1)}/5.0)`,
    `- **Assessment Summary:** ${safeEval.stage.summary}`,
    `- **Next Milestone:** ${safeEval.stage.nextMilestone}`,
    '',
    '## Dimension Scores',
    '',
    '| Dimension | Score (1-5) | Priority Focus |',
    '| --- | --- | --- |',
  ];

  for (const item of safeEval.priorities) {
    lines.push(`| ${item.label} | ${item.score}/5 | ${item.recommendedProduct}: ${item.recommendedLabel} |`);
  }

  lines.push(
    '',
    '## Illustrative ROI Estimate (Client-Side Formula)',
    '',
    `> Estimate only, computed locally from team sliders (${safeEval.roi.inputs.engineers} engineers, ${safeEval.roi.inputs.runsPerWeek} CI runs/week, ${safeEval.roi.inputs.minutesPerRun} min triage/run, ${formatUsd(safeEval.roi.inputs.hourlyRateUsd)}/hr).`,
    '',
    `- **Estimated Annual Maintenance & Triage Load:** ${safeEval.roi.annualMaintenanceHours.toLocaleString('en-US')} hours/year`,
    `- **Modeled Reclaimable Headroom:** ${safeEval.roi.headroomPct}%`,
    `- **Estimated Reclaimed Capacity:** ${safeEval.roi.reclaimedHoursPerYear.toLocaleString('en-US')} hours/year (${safeEval.roi.reclaimedHoursPerEngineerWeek.toFixed(1)} hrs/engineer/week)`,
    `- **Estimated Annual Value:** ${safeEval.roi.formattedAnnualValueUsd}/year`,
    '',
    '## Recommended Next 3 Actions',
    '',
  );

  for (const item of safeEval.priorities.slice(0, 3)) {
    lines.push(
      `1. **${item.label} (${item.score}/5):** Start with [${item.recommendedLabel}](https://docs.automatest.org${item.recommendedDoc}).`,
    );
  }

  lines.push(
    '',
    '## Try & Benchmark Links',
    '',
    '- 3-Minute Local Sandbox: https://docs.automatest.org/try',
    '- AutomatestBench Schema Explorer: https://docs.automatest.org/benchmarks',
    '- Automatest Advisory & Enterprise ChaosHub Pilot: https://www.automatest.org/',
    '',
  );

  return lines.join('\n');
}
