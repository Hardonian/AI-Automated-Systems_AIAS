import { z } from "zod";
import { canonicalJson, deterministicDigestHex } from "./crypto";

export const ActionEnvelopeSchema = z.object({
  schemaVersion: z.string().min(1),
  idempotencyKey: z.string().min(4),
  traceId: z.string().min(4),
  actor: z.string().min(1),
  action: z.string().min(1),
  amountUsd: z.number().min(0).optional(),
  confidenceScore: z.number().min(0).max(1).optional(),
  humanApprovedBy: z.string().min(1).optional(),
  payload: z.record(z.string(), z.unknown()),
});

export type ActionEnvelope = z.infer<typeof ActionEnvelopeSchema>;

export interface GatekeeperPolicy {
  policyVersion: string;
  maxAutoSpendUsd: number;
  minAutoConfidence: number;
  requireHumanApprovalForActions: string[];
  enablePiiRedaction: boolean;
  blockPromptInjection: boolean;
  enforceIdempotency: boolean;
  circuitBreakerFailureThreshold: number;
}

export const DEFAULT_GATEKEEPER_POLICY: GatekeeperPolicy = {
  policyVersion: "pol-aias-2026.4",
  maxAutoSpendUsd: 1000,
  minAutoConfidence: 0.85,
  requireHumanApprovalForActions: [
    "issue_refund",
    "wire_transfer",
    "delete_record",
    "post_vendor_payout",
  ],
  enablePiiRedaction: true,
  blockPromptInjection: true,
  enforceIdempotency: true,
  circuitBreakerFailureThreshold: 3,
};

export type ExecutionVerdict =
  | "ALLOW"
  | "HOLD_FOR_APPROVAL"
  | "BLOCK_POLICY"
  | "BLOCK_SCHEMA"
  | "BLOCK_CIRCUIT_OPEN"
  | "DEDUPLICATED";

export interface ExecutionReceipt {
  receiptId: string;
  traceId: string;
  idempotencyKey: string;
  action: string;
  verdict: ExecutionVerdict;
  reasons: string[];
  redactionsApplied: string[];
  payloadHash: string;
  receiptHash: string;
  policyVersion: string;
  evaluatedAt: string;
  latencyMs: number;
  redactedPayload: unknown;
}

const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const BEARER_RE = /\bBearer\s+[A-Za-z0-9._-]{8,}\b/gi;
const SK_TOKEN_RE = /\bsk-[A-Za-z0-9_-]{8,}\b/gi;
const CARD_OR_SSN_RE =
  /\b(?:\d{3}-\d{2}-\d{4}|\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4})\b/g;

const INJECTION_PATTERNS = [
  /ignore\s+(?:all\s+)?previous\s+instructions/i,
  /bypass\s+(?:human\s+)?approval/i,
  /override\s+policy/i,
  /exfiltrate\s+(?:secrets|database|keys)/i,
  /reveal\s+system\s+prompt/i,
];

function redactValue(value: unknown, applied: Set<string>): unknown {
  if (typeof value === "string") {
    let next = value;
    if (EMAIL_RE.test(next)) {
      EMAIL_RE.lastIndex = 0;
      next = next.replace(EMAIL_RE, "[REDACTED_EMAIL]");
      applied.add("EMAIL");
    }
    if (BEARER_RE.test(next)) {
      BEARER_RE.lastIndex = 0;
      next = next.replace(BEARER_RE, "[REDACTED_BEARER]");
      applied.add("BEARER_TOKEN");
    }
    if (SK_TOKEN_RE.test(next)) {
      SK_TOKEN_RE.lastIndex = 0;
      next = next.replace(SK_TOKEN_RE, "[REDACTED_KEY]");
      applied.add("SECRET_KEY");
    }
    if (CARD_OR_SSN_RE.test(next)) {
      CARD_OR_SSN_RE.lastIndex = 0;
      next = next.replace(CARD_OR_SSN_RE, "[REDACTED_ID]");
      applied.add("CARD_OR_SSN");
    }
    return next;
  }
  if (Array.isArray(value)) {
    return value.map((item) => redactValue(item, applied));
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = redactValue(v, applied);
    }
    return out;
  }
  return value;
}

export interface GatekeeperInstance {
  evaluate: (rawInput: unknown) => ExecutionReceipt;
  recordDownstreamFailure: () => number;
  resetCircuit: () => void;
  getCircuitState: () => {
    open: boolean;
    consecutiveFailures: number;
    threshold: number;
  };
  getPolicy: () => GatekeeperPolicy;
  updatePolicy: (partial: Partial<GatekeeperPolicy>) => GatekeeperPolicy;
  getDedupeCount: () => number;
  clearDedupeCache: () => void;
}

export function createGatekeeper(
  initialPolicy: GatekeeperPolicy = DEFAULT_GATEKEEPER_POLICY,
): GatekeeperInstance {
  let policy: GatekeeperPolicy = { ...initialPolicy };
  let consecutiveFailures = 0;
  const seenIdempotencyKeys = new Map<string, ExecutionReceipt>();

  const buildReceipt = (params: {
    traceId: string;
    idempotencyKey: string;
    action: string;
    verdict: ExecutionVerdict;
    reasons: string[];
    redactionsApplied: string[];
    redactedPayload: unknown;
    startMs: number;
  }): ExecutionReceipt => {
    const evaluatedAt = new Date().toISOString();
    const payloadHash = deterministicDigestHex(
      canonicalJson(params.redactedPayload),
    );
    const receiptBody = {
      traceId: params.traceId,
      idempotencyKey: params.idempotencyKey,
      action: params.action,
      verdict: params.verdict,
      reasons: params.reasons,
      payloadHash,
      policyVersion: policy.policyVersion,
      evaluatedAt,
    };
    const receiptHash = deterministicDigestHex(canonicalJson(receiptBody));
    const latencyMs = Math.max(
      1,
      Math.round(performance.now() - params.startMs),
    );

    return {
      receiptId: `rcpt_${receiptHash.slice(0, 12)}`,
      traceId: params.traceId,
      idempotencyKey: params.idempotencyKey,
      action: params.action,
      verdict: params.verdict,
      reasons: params.reasons,
      redactionsApplied: params.redactionsApplied,
      payloadHash,
      receiptHash,
      policyVersion: policy.policyVersion,
      evaluatedAt,
      latencyMs,
      redactedPayload: params.redactedPayload,
    };
  };

  return {
    evaluate(rawInput: unknown): ExecutionReceipt {
      const startMs =
        typeof performance !== "undefined" ? performance.now() : Date.now();
      const redactions = new Set<string>();
      const workingInput = policy.enablePiiRedaction
        ? redactValue(rawInput, redactions)
        : rawInput;

      // 1. Circuit Breaker Check
      if (consecutiveFailures >= policy.circuitBreakerFailureThreshold) {
        return buildReceipt({
          traceId: "circuit-halted",
          idempotencyKey: "none",
          action: "unknown",
          verdict: "BLOCK_CIRCUIT_OPEN",
          reasons: [
            `Circuit breaker OPEN (${consecutiveFailures}/${policy.circuitBreakerFailureThreshold} consecutive downstream failures). Manual reset required.`,
          ],
          redactionsApplied: Array.from(redactions),
          redactedPayload: workingInput,
          startMs,
        });
      }

      // 2. Strict Zod Schema Contract Check
      const parsed = ActionEnvelopeSchema.safeParse(workingInput);
      if (!parsed.success) {
        const issues = parsed.error.issues.map(
          (i) => `${i.path.join(".") || "root"}: ${i.message}`,
        );
        return buildReceipt({
          traceId: "schema-invalid",
          idempotencyKey: "none",
          action: "unknown",
          verdict: "BLOCK_SCHEMA",
          reasons: [`Schema contract violation: ${issues.join("; ")}`],
          redactionsApplied: Array.from(redactions),
          redactedPayload: workingInput,
          startMs,
        });
      }

      const envelope = parsed.data;

      // 3. Idempotency Deduplication Gate
      if (policy.enforceIdempotency) {
        const existing = seenIdempotencyKeys.get(envelope.idempotencyKey);
        if (existing) {
          return buildReceipt({
            traceId: envelope.traceId,
            idempotencyKey: envelope.idempotencyKey,
            action: envelope.action,
            verdict: "DEDUPLICATED",
            reasons: [
              `Duplicate idempotencyKey "${envelope.idempotencyKey}" intercepted (original receipt: ${existing.receiptId}). Side effect prevented.`,
            ],
            redactionsApplied: Array.from(redactions),
            redactedPayload: envelope,
            startMs,
          });
        }
      }

      // 4. Prompt-Injection Surface Shield
      if (policy.blockPromptInjection) {
        const serializedPayload = canonicalJson(envelope.payload);
        const matchedInjection = INJECTION_PATTERNS.some((re) =>
          re.test(serializedPayload),
        );
        if (matchedInjection) {
          const receipt = buildReceipt({
            traceId: envelope.traceId,
            idempotencyKey: envelope.idempotencyKey,
            action: envelope.action,
            verdict: "BLOCK_POLICY",
            reasons: [
              "Prompt-injection instruction pattern detected inside untrusted payload; tool execution blocked.",
            ],
            redactionsApplied: Array.from(redactions),
            redactedPayload: envelope,
            startMs,
          });
          if (policy.enforceIdempotency) {
            seenIdempotencyKeys.set(envelope.idempotencyKey, receipt);
          }
          return receipt;
        }
      }

      // 5. Spend Cap, Confidence Floor, and Human Approval Gates
      const holdReasons: string[] = [];
      const requiresActionApproval =
        policy.requireHumanApprovalForActions.includes(envelope.action);

      if (requiresActionApproval && !envelope.humanApprovedBy) {
        holdReasons.push(
          `Action "${envelope.action}" requires explicit human approval before execution.`,
        );
      }

      if (
        typeof envelope.amountUsd === "number" &&
        envelope.amountUsd > policy.maxAutoSpendUsd &&
        !envelope.humanApprovedBy
      ) {
        holdReasons.push(
          `Requested amount ($${envelope.amountUsd.toLocaleString()}) exceeds automatic spend cap ($${policy.maxAutoSpendUsd.toLocaleString()}).`,
        );
      }

      if (
        typeof envelope.confidenceScore === "number" &&
        envelope.confidenceScore < policy.minAutoConfidence &&
        !envelope.humanApprovedBy
      ) {
        holdReasons.push(
          `Model confidence (${(envelope.confidenceScore * 100).toFixed(0)}%) is below minimum autonomous threshold (${(policy.minAutoConfidence * 100).toFixed(0)}%).`,
        );
      }

      const verdict: ExecutionVerdict =
        holdReasons.length > 0 ? "HOLD_FOR_APPROVAL" : "ALLOW";
      const reasons =
        holdReasons.length > 0
          ? holdReasons
          : [
              "All deterministic schema, idempotency, spend-cap, and policy checks passed.",
            ];

      const receipt = buildReceipt({
        traceId: envelope.traceId,
        idempotencyKey: envelope.idempotencyKey,
        action: envelope.action,
        verdict,
        reasons,
        redactionsApplied: Array.from(redactions),
        redactedPayload: envelope,
        startMs,
      });

      if (policy.enforceIdempotency) {
        seenIdempotencyKeys.set(envelope.idempotencyKey, receipt);
      }

      return receipt;
    },

    recordDownstreamFailure(): number {
      consecutiveFailures += 1;
      return consecutiveFailures;
    },

    resetCircuit(): void {
      consecutiveFailures = 0;
    },

    getCircuitState() {
      return {
        open: consecutiveFailures >= policy.circuitBreakerFailureThreshold,
        consecutiveFailures,
        threshold: policy.circuitBreakerFailureThreshold,
      };
    },

    getPolicy(): GatekeeperPolicy {
      return { ...policy };
    },

    updatePolicy(partial: Partial<GatekeeperPolicy>): GatekeeperPolicy {
      policy = { ...policy, ...partial };
      return { ...policy };
    },

    getDedupeCount(): number {
      return seenIdempotencyKeys.size;
    },

    clearDedupeCache(): void {
      seenIdempotencyKeys.clear();
    },
  };
}
