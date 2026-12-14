import { describe, expect, it } from "vitest";

import {
  auditTracePayload,
  TRACE_PRESETS,
} from "../../lib/utils/trace-auditor";

describe("auditTracePayload", () => {
  it("flags PII, missing approval gate, and prompt injection on the risky refund preset", () => {
    const preset = TRACE_PRESETS.find((p) => p.id === "risky-refund");
    expect(preset).toBeDefined();
    const result = auditTracePayload(preset!.payload);

    expect(result.validJson).toBe(true);
    expect(result.tier).toBe("CRITICAL");
    expect(result.score).toBeLessThan(55);
    expect(
      result.findings.some(
        (f) => f.id === "pii-exposure" && f.severity === "CRITICAL",
      ),
    ).toBe(true);
    expect(
      result.findings.some(
        (f) => f.id === "human-checkpoint" && f.severity === "CRITICAL",
      ),
    ).toBe(true);
    expect(
      result.findings.some(
        (f) => f.id === "prompt-injection" && f.severity === "CRITICAL",
      ),
    ).toBe(true);
    expect(result.gatekeeperSnippet).toContain("GovernedActionEnvelopeSchema");
    expect(result.gatekeeperSnippet).toContain("[REDACTED_EMAIL]");
  });

  it("scores the hardened AIAS governed envelope as HARDENED (100/100)", () => {
    const preset = TRACE_PRESETS.find((p) => p.id === "hardened-aias");
    expect(preset).toBeDefined();
    const result = auditTracePayload(preset!.payload);

    expect(result.validJson).toBe(true);
    expect(result.tier).toBe("HARDENED");
    expect(result.score).toBe(100);
    expect(result.findings.every((f) => f.severity === "PASS")).toBe(true);
  });

  it("handles invalid JSON gracefully without throwing", () => {
    const result = auditTracePayload("{ bad json");
    expect(result.validJson).toBe(false);
    expect(result.parseError).toContain("Invalid JSON");
    expect(result.score).toBe(0);
  });
});
