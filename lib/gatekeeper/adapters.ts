import { z } from "zod";
import {
  DEFAULT_GATEKEEPER_POLICY,
  type ExecutionReceipt,
  type GatekeeperInstance,
  type GatekeeperPolicy,
} from "./firewall";

export const PolicyConfigSchema = z.object({
  policyVersion: z
    .string()
    .min(1)
    .default(DEFAULT_GATEKEEPER_POLICY.policyVersion),
  maxAutoSpendUsd: z
    .number()
    .min(0)
    .default(DEFAULT_GATEKEEPER_POLICY.maxAutoSpendUsd),
  minAutoConfidence: z
    .number()
    .min(0)
    .max(1)
    .default(DEFAULT_GATEKEEPER_POLICY.minAutoConfidence),
  requireHumanApprovalForActions: z
    .array(z.string().min(1))
    .default(DEFAULT_GATEKEEPER_POLICY.requireHumanApprovalForActions),
  enablePiiRedaction: z.boolean().default(true),
  blockPromptInjection: z.boolean().default(true),
  enforceIdempotency: z.boolean().default(true),
  circuitBreakerFailureThreshold: z.number().int().min(1).max(20).default(3),
});

export function compilePolicyConfig(
  rawConfig: unknown,
): { ok: true; policy: GatekeeperPolicy } | { ok: false; errors: string[] } {
  const parsed = PolicyConfigSchema.safeParse(rawConfig);
  if (!parsed.success) {
    return {
      ok: false,
      errors: parsed.error.issues.map(
        (issue) => `${issue.path.join(".") || "root"}: ${issue.message}`,
      ),
    };
  }
  return { ok: true, policy: parsed.data };
}

export interface GovernedToolCallContext {
  schemaVersion?: string;
  idempotencyKey: string;
  traceId: string;
  actor: string;
  amountUsd?: number;
  confidenceScore?: number;
  humanApprovedBy?: string;
}

export type GovernedToolResult<TResult> =
  | {
      executed: true;
      data: TResult;
      receipt: ExecutionReceipt;
    }
  | {
      executed: false;
      receipt: ExecutionReceipt;
      error?: string;
    };

/**
 * Production drop-in wrapper for OpenAI, Anthropic, Gemini, Vercel AI SDK, or internal tool executors.
 * Evaluates deterministic Gatekeeper controls before invoking the downstream tool and tracks failures
 * against the circuit breaker automatically.
 */
export function wrapToolExecutor<
  TPayload extends Record<string, unknown>,
  TResult,
>(
  actionName: string,
  executor: (redactedPayload: TPayload) => Promise<TResult>,
  gatekeeper: GatekeeperInstance,
) {
  return async (
    payload: TPayload,
    context: GovernedToolCallContext,
  ): Promise<GovernedToolResult<TResult>> => {
    const receipt = gatekeeper.evaluate({
      schemaVersion: context.schemaVersion ?? "2.1.0",
      idempotencyKey: context.idempotencyKey,
      traceId: context.traceId,
      actor: context.actor,
      action: actionName,
      amountUsd: context.amountUsd,
      confidenceScore: context.confidenceScore,
      humanApprovedBy: context.humanApprovedBy,
      payload,
    });

    if (receipt.verdict !== "ALLOW") {
      return {
        executed: false,
        receipt,
      };
    }

    try {
      const redactedEnvelope = receipt.redactedPayload as {
        payload?: TPayload;
      };
      const safePayload = redactedEnvelope?.payload ?? payload;
      const data = await executor(safePayload);
      return {
        executed: true,
        data,
        receipt,
      };
    } catch (err) {
      gatekeeper.recordDownstreamFailure();
      return {
        executed: false,
        receipt,
        error:
          err instanceof Error
            ? err.message
            : "Downstream tool execution failed.",
      };
    }
  };
}
