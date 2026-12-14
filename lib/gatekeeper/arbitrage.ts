/**
 * Sovereign Model-Arbitrage & Unit-Economics Engine.
 * Models frontier brute-force compute vs. deterministic routing + private/small model promotion.
 */

export interface ArbitrageInput {
  monthlyRuns: number;
  frontierCostPer1kRunsUsd: number;
  sovereignCostPer1kRunsUsd: number;
  deterministicRoutablePct: number; // 0-100: % of workload safely routed to deterministic + small/private model
  baselineExceptionRatePct: number; // 0-100: % needing manual intervention today
  governedExceptionRatePct: number; // 0-100: % needing manual review under Gatekeeper
  exceptionHandlingCostUsd: number; // average ops rework cost per escalated exception
  monthlyIncidentLossBaselineUsd: number; // average monthly cost of silent failures / rollbacks
  shadowEvalParityPct: number; // 0-100: measured parity on deterministic test suite
}

export interface ArbitrageResult {
  baselineAnnualComputeUsd: number;
  baselineAnnualReworkUsd: number;
  baselineAnnualIncidentUsd: number;
  baselineAnnualTotalUsd: number;

  governedAnnualComputeUsd: number;
  governedAnnualReworkUsd: number;
  governedAnnualIncidentUsd: number;
  governedAnnualTotalUsd: number;

  annualSavingsUsd: number;
  savingsPct: number;
  baselineCostPer1kSuccessfulUsd: number;
  governedCostPer1kSuccessfulUsd: number;
  promotionReady: boolean;
  promotionStatusLabel: string;
  paybackDays: number;
  recommendedSplit: {
    deterministicAndSovereignPct: number;
    frontierEscalationPct: number;
  };
}

export const DEFAULT_ARBITRAGE_INPUT: ArbitrageInput = {
  monthlyRuns: 150000,
  frontierCostPer1kRunsUsd: 42,
  sovereignCostPer1kRunsUsd: 3.5,
  deterministicRoutablePct: 82,
  baselineExceptionRatePct: 14,
  governedExceptionRatePct: 3.5,
  exceptionHandlingCostUsd: 6.5,
  monthlyIncidentLossBaselineUsd: 4500,
  shadowEvalParityPct: 99.1,
};

const PILOT_IMPLEMENTATION_BASELINE_USD = 25000;

export function evaluateModelArbitrage(input: ArbitrageInput): ArbitrageResult {
  const runsPerYear = Math.max(0, input.monthlyRuns) * 12;
  const routableRatio = Math.min(
    1,
    Math.max(0, input.deterministicRoutablePct / 100),
  );
  const frontierRatio = 1 - routableRatio;

  const baselineAnnualComputeUsd = Math.round(
    (runsPerYear / 1000) * input.frontierCostPer1kRunsUsd,
  );
  const baselineAnnualReworkUsd = Math.round(
    runsPerYear *
      (input.baselineExceptionRatePct / 100) *
      input.exceptionHandlingCostUsd,
  );
  const baselineAnnualIncidentUsd = Math.round(
    input.monthlyIncidentLossBaselineUsd * 12,
  );
  const baselineAnnualTotalUsd =
    baselineAnnualComputeUsd +
    baselineAnnualReworkUsd +
    baselineAnnualIncidentUsd;

  const governedBlendedPer1k =
    routableRatio * input.sovereignCostPer1kRunsUsd +
    frontierRatio * input.frontierCostPer1kRunsUsd;

  const governedAnnualComputeUsd = Math.round(
    (runsPerYear / 1000) * governedBlendedPer1k,
  );
  const governedAnnualReworkUsd = Math.round(
    runsPerYear *
      (input.governedExceptionRatePct / 100) *
      input.exceptionHandlingCostUsd,
  );
  // Deterministic control gates + circuit breakers cut silent incident losses conservatively by 80%
  const governedAnnualIncidentUsd = Math.round(baselineAnnualIncidentUsd * 0.2);
  const governedAnnualTotalUsd =
    governedAnnualComputeUsd +
    governedAnnualReworkUsd +
    governedAnnualIncidentUsd;

  const annualSavingsUsd = Math.max(
    0,
    baselineAnnualTotalUsd - governedAnnualTotalUsd,
  );
  const savingsPct =
    baselineAnnualTotalUsd > 0
      ? Number(((annualSavingsUsd / baselineAnnualTotalUsd) * 100).toFixed(1))
      : 0;

  const baselineSuccessfulRuns = Math.max(
    1,
    runsPerYear * (1 - input.baselineExceptionRatePct / 100),
  );
  const governedSuccessfulRuns = Math.max(
    1,
    runsPerYear * (1 - input.governedExceptionRatePct / 100),
  );

  const baselineCostPer1kSuccessfulUsd = Number(
    ((baselineAnnualTotalUsd / baselineSuccessfulRuns) * 1000).toFixed(2),
  );
  const governedCostPer1kSuccessfulUsd = Number(
    ((governedAnnualTotalUsd / governedSuccessfulRuns) * 1000).toFixed(2),
  );

  const promotionReady = input.shadowEvalParityPct >= 98.5;
  const promotionStatusLabel = promotionReady
    ? "READY FOR AUTO-PROMOTION (PARITY >= 98.5%)"
    : "REMAIN IN SHADOW EVAL (PARITY BELOW 98.5%)";

  const dailySavings = annualSavingsUsd / 365;
  const paybackDays =
    dailySavings > 0
      ? Math.max(
          7,
          Math.round(PILOT_IMPLEMENTATION_BASELINE_USD / dailySavings),
        )
      : 365;

  return {
    baselineAnnualComputeUsd,
    baselineAnnualReworkUsd,
    baselineAnnualIncidentUsd,
    baselineAnnualTotalUsd,
    governedAnnualComputeUsd,
    governedAnnualReworkUsd,
    governedAnnualIncidentUsd,
    governedAnnualTotalUsd,
    annualSavingsUsd,
    savingsPct,
    baselineCostPer1kSuccessfulUsd,
    governedCostPer1kSuccessfulUsd,
    promotionReady,
    promotionStatusLabel,
    paybackDays,
    recommendedSplit: {
      deterministicAndSovereignPct: Math.round(routableRatio * 100),
      frontierEscalationPct: Math.round(frontierRatio * 100),
    },
  };
}
