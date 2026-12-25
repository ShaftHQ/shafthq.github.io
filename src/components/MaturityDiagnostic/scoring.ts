export interface MaturityDimension {
  readonly id: 'architecture' | 'coverage' | 'velocity' | 'autonomy' | 'governance';
  readonly label: string;
  readonly shortLabel: string;
  readonly summary: string;
  readonly levels: readonly string[];
  readonly recommendedDoc: string;
  readonly recommendedLabel: string;
  readonly recommendedProduct: string;
}

export interface MaturityStage {
  readonly stage: number;
  readonly name: string;
  readonly minScore: number;
  readonly maxScore: number;
  readonly summary: string;
  readonly nextMilestone: string;
}

export type DimensionScores = Record<MaturityDimension['id'], number>;

export interface RoiInputs {
  engineers: number;
  runsPerWeek: number;
  minutesPerRun: number;
  hourlyRateUsd: number;
}

export interface PriorityAction {
  id: MaturityDimension['id'];
  label: string;
  score: number;
  gap: number;
  recommendedDoc: string;
  recommendedLabel: string;
  recommendedProduct: string;
}

export interface MaturityEvaluation {
  scores: DimensionScores;
  totalScore: number;
  maxScore: number;
  averageScore: number;
  stage: MaturityStage;
  roi: {
    inputs: RoiInputs;
    annualMaintenanceHours: number;
    headroomFactor: number;
    headroomPct: number;
    reclaimedHoursPerYear: number;
    reclaimedHoursPerEngineerWeek: number;
    estimatedAnnualValueUsd: number;
    formattedAnnualValueUsd: string;
  };
  priorities: PriorityAction[];
}

import * as rawScoring from './scoring.mjs';

export const MATURITY_DIMENSIONS = rawScoring.MATURITY_DIMENSIONS as readonly MaturityDimension[];
export const MATURITY_STAGES = rawScoring.MATURITY_STAGES as readonly MaturityStage[];
export const DEFAULT_SCORES = rawScoring.DEFAULT_SCORES as Readonly<DimensionScores>;
export const DEFAULT_ROI_INPUTS = rawScoring.DEFAULT_ROI_INPUTS as Readonly<RoiInputs>;
export const ROI_BOUNDS = rawScoring.ROI_BOUNDS as {
  readonly [K in keyof RoiInputs]: { readonly min: number; readonly max: number };
};

export const sanitizeScores = rawScoring.sanitizeScores as (
  rawScores?: Partial<DimensionScores>,
) => DimensionScores;
export const sanitizeRoiInputs = rawScoring.sanitizeRoiInputs as (
  rawInputs?: Partial<RoiInputs>,
) => RoiInputs;
export const resolveMaturityStage = rawScoring.resolveMaturityStage as (totalScore: number) => MaturityStage;
export const formatUsd = rawScoring.formatUsd as (amount: number) => string;
export const evaluateMaturity = rawScoring.evaluateMaturity as (
  rawScores?: Partial<DimensionScores>,
  rawRoiInputs?: Partial<RoiInputs>,
) => MaturityEvaluation;
export const buildExecutiveActionPlanMarkdown = rawScoring.buildExecutiveActionPlanMarkdown as (
  evaluation?: MaturityEvaluation,
) => string;
