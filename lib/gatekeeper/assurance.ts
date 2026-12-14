import type { GatekeeperPolicy } from "./firewall";
import type { ReplayReport } from "./flight-recorder";

export type AssuranceTier =
  | "UNINSURABLE"
  | "CONDITIONAL_REVIEW"
  | "ASSURANCE_STANDARD"
  | "ASSURANCE_ENTERPRISE";

export interface FrameworkControlRow {
  framework: string;
  controlArea: string;
  status: "MET" | "PARTIAL" | "GAP";
  evidence: string;
}

export interface AssuranceProfile {
  score: number;
  tier: AssuranceTier;
  tierLabel: string;
  estimatedBlastRadiusReductionPct: number;
  warrantyEligibilitySummary: string;
  controls: FrameworkControlRow[];
  boardDossierMarkdown: string;
}

export function computeAssuranceProfile(
  policy: GatekeeperPolicy,
  replay: ReplayReport,
): AssuranceProfile {
  let score = 0;

  if (policy.enablePiiRedaction) score += 20;
  if (policy.blockPromptInjection) score += 20;
  if (policy.enforceIdempotency) score += 15;
  if (policy.requireHumanApprovalForActions.length >= 2) score += 15;
  if (policy.maxAutoSpendUsd <= 2500) score += 10;
  if (policy.circuitBreakerFailureThreshold <= 5) score += 5;

  // Replay verification contributes up to 15 points
  score += Math.round((replay.regressionPassRatePct / 100) * 15);
  const clampedScore = Math.max(0, Math.min(100, score));

  let tier: AssuranceTier = "UNINSURABLE";
  let tierLabel = "Uninsurable — High Exposure";
  let warrantyEligibilitySummary =
    "Critical deterministic safeguards are missing. Remediate PII, approval, and injection controls before production exposure.";

  if (clampedScore >= 90 && replay.regressionPassRatePct >= 95) {
    tier = "ASSURANCE_ENTERPRISE";
    tierLabel = "Enterprise Assurance Ready";
    warrantyEligibilitySummary =
      "Eligible for AIAS Continuous Assurance SLA, cryptographic audit attestation, and enterprise cyber-insurer risk review.";
  } else if (clampedScore >= 75) {
    tier = "ASSURANCE_STANDARD";
    tierLabel = "Standard Assurance Ready";
    warrantyEligibilitySummary =
      "Core deterministic control boundaries active. Tighten spend caps or replay coverage to reach Enterprise Assurance tier.";
  } else if (clampedScore >= 55) {
    tier = "CONDITIONAL_REVIEW";
    tierLabel = "Conditional — Needs Hardening";
    warrantyEligibilitySummary =
      "Partial controls detected. Recommended path: 10-Day AI Rescue & Hardening Audit to close high-severity gaps.";
  }

  const estimatedBlastRadiusReductionPct = Math.min(
    94,
    Math.round(clampedScore * 0.92),
  );

  const controls: FrameworkControlRow[] = [
    {
      framework: "PIPEDA / Quebec Law 25",
      controlArea: "Ingress PII Redaction & Consent Boundaries",
      status: policy.enablePiiRedaction ? "MET" : "GAP",
      evidence: policy.enablePiiRedaction
        ? "Deterministic regex/token scrubbing active prior to model invocation; zero raw personal identifiers persisted."
        : "Raw personal data passes unmasked into downstream payloads.",
    },
    {
      framework: "ISO/IEC 42001 (AI Management System)",
      controlArea: "Versioned Policy Contracts & Circuit Breakers",
      status:
        policy.circuitBreakerFailureThreshold <= 5 && policy.enforceIdempotency
          ? "MET"
          : "PARTIAL",
      evidence: `Policy version ${policy.policyVersion}; circuit breaker trips after ${policy.circuitBreakerFailureThreshold} consecutive failures.`,
    },
    {
      framework: "SOC 2-Aligned Change & Access",
      controlArea: "Human Approval & Spend Boundaries",
      status:
        policy.requireHumanApprovalForActions.length >= 2 &&
        policy.maxAutoSpendUsd <= 2500
          ? "MET"
          : policy.requireHumanApprovalForActions.length > 0
            ? "PARTIAL"
            : "GAP",
      evidence: `${policy.requireHumanApprovalForActions.length} gated action(s); auto spend cap $${policy.maxAutoSpendUsd.toLocaleString()}.`,
    },
    {
      framework: "EU AI Act High-Risk Oversight",
      controlArea: "Replayable Merkle Receipts & Human Override",
      status:
        policy.enforceIdempotency && replay.regressionPassRatePct >= 80
          ? "MET"
          : "PARTIAL",
      evidence: `Idempotency ${policy.enforceIdempotency ? "enforced" : "disabled"}; historical replay pass rate ${replay.regressionPassRatePct}%.`,
    },
    {
      framework: "OWASP LLM Top 10",
      controlArea: "Prompt-Injection Tool Isolation",
      status: policy.blockPromptInjection ? "MET" : "GAP",
      evidence: policy.blockPromptInjection
        ? "Active untrusted-payload injection shield enforced before execution."
        : "Untrusted text not isolated from tool invocation.",
    },
  ];

  const boardDossierMarkdown = [
    "# AIAS Board-Ready AI Governance & Assurance Dossier",
    `Policy Version: \`${policy.policyVersion}\``,
    `Assurance Score: **${clampedScore}/100** (${tierLabel})`,
    `Estimated Blast-Radius Reduction: **${estimatedBlastRadiusReductionPct}%**`,
    `Historical Replay Verification: **${replay.regressionPassRatePct}% pass rate** across ${replay.totalFrames} frames ($${replay.preventedExposureUsd.toLocaleString()} simulated exposure intercepted)`,
    "",
    "## Executive Eligibility Summary",
    warrantyEligibilitySummary,
    "",
    "## Control Framework Mapping",
    ...controls.map(
      (c) =>
        `- **${c.framework} — ${c.controlArea}** [${c.status}]: ${c.evidence}`,
    ),
    "",
    "## Active Policy Boundaries",
    `- Automatic Spend Cap: $${policy.maxAutoSpendUsd.toLocaleString()}`,
    `- Minimum Confidence Floor: ${(policy.minAutoConfidence * 100).toFixed(0)}%`,
    `- Human-Approved Actions: ${policy.requireHumanApprovalForActions.join(", ") || "None"}`,
    `- Circuit Breaker Threshold: ${policy.circuitBreakerFailureThreshold} consecutive failures`,
  ].join("\n");

  return {
    score: clampedScore,
    tier,
    tierLabel,
    estimatedBlastRadiusReductionPct,
    warrantyEligibilitySummary,
    controls,
    boardDossierMarkdown,
  };
}
