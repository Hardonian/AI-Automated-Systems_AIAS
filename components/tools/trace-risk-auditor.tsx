"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  Lock,
  Send,
  ShieldAlert,
  ShieldCheck,
  Terminal,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  useBroadcastChannel,
  writeWorkspaceNotes,
} from "@/lib/utils/client-engines";
import {
  auditTracePayload,
  TRACE_PRESETS,
  type FindingSeverity,
} from "@/lib/utils/trace-auditor";

const SEVERITY_STYLES: Record<FindingSeverity, string> = {
  CRITICAL: "border-destructive bg-destructive/10 text-destructive",
  HIGH: "border-warning bg-warning/10 text-warning",
  MEDIUM: "border-primary bg-primary/10 text-primary",
  PASS: "border-success bg-success/10 text-success",
};

const TIER_STYLES = {
  CRITICAL: "border-destructive text-destructive bg-destructive/10",
  ELEVATED: "border-warning text-warning bg-warning/10",
  HARDENED: "border-success text-success bg-success/10",
} as const;

export function TraceRiskAuditor() {
  const router = useRouter();
  const initialPreset = TRACE_PRESETS[0];
  const [activePresetId, setActivePresetId] = useState<string>(
    initialPreset?.id ?? "risky-refund",
  );
  const [payloadText, setPayloadText] = useState<string>(
    initialPreset?.payload ?? "{}",
  );
  const [copiedCode, setCopiedCode] = useState(false);
  const [syncedToIntake, setSyncedToIntake] = useState(false);

  const { postMessage: postWorkspaceMessage } = useBroadcastChannel<{
    notes: string;
  }>("aias-workspace");

  const audit = useMemo(() => auditTracePayload(payloadText), [payloadText]);

  const selectPreset = (presetId: string) => {
    const found = TRACE_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setActivePresetId(found.id);
    setPayloadText(found.payload);
  };

  const handleCopyGatekeeper = async () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(audit.gatekeeperSnippet);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const handleDownloadDossier = () => {
    if (!audit.markdownReport) return;
    const blob = new Blob([audit.markdownReport], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `aias-trace-risk-audit-${audit.score}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSendToRescueIntake = () => {
    const failed = audit.findings.filter((f) => f.severity !== "PASS");
    const summary = [
      `Objective: Harden production AI workflow (Local Trace Risk Audit Score: ${audit.score}/100 — ${audit.tier}).`,
      `Detected Risk Gaps (${failed.length}): ${failed.map((f) => `[${f.severity}] ${f.control}`).join("; ") || "Baseline checks passed"}.`,
      `Analyzed Payload Keys: ${audit.detectedKeys.slice(0, 10).join(", ") || "Custom"}.`,
      `Next Decision: Scope 10-Day AI Rescue & Hardening Audit to remediate critical control gaps.`,
    ].join("\n");

    const nextNotes = writeWorkspaceNotes(summary);
    postWorkspaceMessage({ notes: nextNotes });
    setSyncedToIntake(true);
    setTimeout(() => setSyncedToIntake(false), 2000);
    router.push("/contact");
  };

  const failedCount = audit.findings.filter(
    (f) => f.severity !== "PASS",
  ).length;

  return (
    <section
      aria-labelledby="trace-auditor-heading"
      className="border-2 border-border bg-card p-6 shadow-card md:p-8"
      id="trace-risk-auditor"
    >
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 lg:flex-row lg:items-end">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 border border-primary/40 bg-primary/10 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>100% In-Browser • Zero Bytes Sent to Any Server</span>
          </div>
          <h2
            id="trace-auditor-heading"
            className="mt-3 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl"
          >
            Bring-Your-Own-Payload Trace Risk Auditor &amp; Gatekeeper Generator
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Paste any anonymized JSON webhook, LLM tool-call trace, or workflow
            payload below. AIAS statically audits it for PII leakage, missing
            approval gates, idempotency gaps, and prompt-injection surfaces—then
            generates a copy-paste{" "}
            <code className="border border-border bg-surface-muted px-1.5 py-0.5 text-xs text-primary">
              @aias/gatekeeper
            </code>{" "}
            Zod wrapper.
          </p>
        </div>

        {/* Live Score Readout */}
        <div className="flex shrink-0 items-center gap-4 border-2 border-border bg-background px-5 py-3.5">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Reliability Score
            </p>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className="font-mono text-3xl font-black text-foreground">
                {audit.score}
              </span>
              <span className="font-mono text-xs text-muted-foreground">
                / 100
              </span>
            </div>
          </div>
          <span
            className={`border px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider ${TIER_STYLES[audit.tier]}`}
          >
            {audit.tier}
          </span>
        </div>
      </div>

      {/* Presets Bar */}
      <div className="mt-6 flex flex-wrap items-center gap-2.5">
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Load Sample Trace:
        </span>
        {TRACE_PRESETS.map((preset) => {
          const isActive = activePresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => selectPreset(preset.id)}
              aria-pressed={isActive}
              className={`inline-flex items-center gap-2 border-2 px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                isActive
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-background text-muted-foreground hover:border-foreground hover:text-foreground"
              }`}
            >
              <span>{preset.label}</span>
              <span className="border border-current px-1.5 py-0.5 text-[9px]">
                {preset.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Split: JSON Input vs Findings + Generated Code */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Left: Raw JSON Input */}
        <div className="flex flex-col lg:col-span-5">
          <div className="flex items-center justify-between border border-b-0 border-border bg-surface-muted px-3.5 py-2">
            <label
              htmlFor="trace-json-input"
              className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-foreground"
            >
              <Terminal
                className="h-3.5 w-3.5 text-primary"
                aria-hidden="true"
              />
              JSON Payload / Tool Trace
            </label>
            <span className="font-mono text-[10px] text-muted-foreground">
              {audit.detectedKeys.length} keys parsed
            </span>
          </div>
          <textarea
            id="trace-json-input"
            value={payloadText}
            onChange={(e) => {
              setActivePresetId("custom");
              setPayloadText(e.target.value);
            }}
            spellCheck={false}
            rows={17}
            className="w-full flex-1 border border-border bg-background p-4 font-mono text-xs leading-relaxed text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-describedby="trace-parse-status"
          />
          <div
            id="trace-parse-status"
            className="mt-2 flex items-center justify-between font-mono text-xs"
          >
            {audit.validJson ? (
              <span className="flex items-center gap-1.5 text-success">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Valid JSON analyzed locally
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-destructive">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                {audit.parseError}
              </span>
            )}
            <span className="text-muted-foreground">
              {failedCount} gap{failedCount === 1 ? "" : "s"} flagged
            </span>
          </div>
        </div>

        {/* Right: Findings + Auto-Generated @aias/gatekeeper Code */}
        <div className="space-y-6 lg:col-span-7">
          {/* Risk Findings */}
          <div>
            <p className="mb-3 flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-foreground">
              {failedCount > 0 ? (
                <ShieldAlert
                  className="h-4 w-4 text-destructive"
                  aria-hidden="true"
                />
              ) : (
                <ShieldCheck
                  className="h-4 w-4 text-success"
                  aria-hidden="true"
                />
              )}
              Deterministic Control Audit ({audit.findings.length} checks)
            </p>
            <div className="space-y-2.5">
              {audit.findings.map((finding) => (
                <div
                  key={finding.id}
                  className="border border-border bg-background p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-bold text-foreground">
                      {finding.control}
                    </span>
                    <span
                      className={`border px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${SEVERITY_STYLES[finding.severity]}`}
                    >
                      {finding.severity}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-foreground/90">
                    {finding.summary}
                  </p>
                  {finding.severity !== "PASS" && (
                    <div className="mt-2 grid gap-2 border-t border-border/60 pt-2 text-xs sm:grid-cols-2">
                      <p className="text-muted-foreground">
                        <strong className="text-foreground">Liability:</strong>{" "}
                        {finding.liability}
                      </p>
                      <p className="text-muted-foreground">
                        <strong className="text-primary">Fix:</strong>{" "}
                        {finding.remediation}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Generated @aias/gatekeeper Reference Spec */}
          <div className="border border-border bg-background">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-muted px-4 py-2.5">
              <span className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-foreground">
                <Code2 className="h-4 w-4 text-primary" aria-hidden="true" />
                Auto-Generated @aias/gatekeeper Guardrail
              </span>
              <button
                type="button"
                onClick={handleCopyGatekeeper}
                className="inline-flex items-center gap-1.5 border border-border bg-background px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-foreground hover:border-primary hover:text-primary cursor-pointer"
              >
                {copiedCode ? (
                  <>
                    <Check
                      className="h-3 w-3 text-success"
                      aria-hidden="true"
                    />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    Copy TS/Zod
                  </>
                )}
              </button>
            </div>
            <pre className="max-h-64 overflow-auto p-4 font-mono text-[11px] leading-relaxed text-foreground/90">
              <code>{audit.gatekeeperSnippet}</code>
            </pre>
          </div>
        </div>
      </div>

      {/* Bottom Conversion Bar */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
        <p className="max-w-xl text-xs leading-relaxed text-muted-foreground">
          Need help hardening this workflow in production? Send the audit
          summary (never your raw sensitive data) directly into our 10-Day AI
          Rescue &amp; Hardening Audit intake.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            size="lg"
            onClick={handleSendToRescueIntake}
            className="rounded-none border-2 border-primary bg-primary px-6 font-mono text-xs font-bold uppercase tracking-[0.12em] text-primary-foreground shadow-card hover:-translate-y-0.5 cursor-pointer"
          >
            <Send className="mr-2 h-4 w-4" aria-hidden="true" />
            {syncedToIntake
              ? "Loaded into Rescue Intake..."
              : "Send Audit to 10-Day Rescue Intake"}
          </Button>
          <Button
            type="button"
            size="lg"
            variant="outline"
            onClick={handleDownloadDossier}
            disabled={!audit.validJson}
            className="rounded-none border-2 border-border px-5 font-mono text-xs font-bold uppercase tracking-[0.12em] hover:border-primary hover:text-primary cursor-pointer"
          >
            <Download className="mr-2 h-4 w-4" aria-hidden="true" />
            Export Audit (.MD)
          </Button>
        </div>
      </div>
    </section>
  );
}
