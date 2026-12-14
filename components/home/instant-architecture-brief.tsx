"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Cpu,
  Download,
  FileCode2,
  Lock,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  useBroadcastChannel,
  writeWorkspaceNotes,
} from "@/lib/utils/client-engines";

type BottleneckId =
  "triage" | "reconciliation" | "qualification" | "compliance";
type GovernanceId = "strict-hitl" | "confidence-gate" | "shadow-audit";

interface BottleneckSpec {
  id: BottleneckId;
  label: string;
  eyebrow: string;
  summary: string;
  stages: [string, string, string, string];
  guardrails: string[];
  failureModePrevented: string;
  targetOutcome: string;
}

interface GovernanceSpec {
  id: GovernanceId;
  label: string;
  badge: string;
  rule: string;
}

const BOTTLENECKS: BottleneckSpec[] = [
  {
    id: "triage",
    label: "Support & Ticket Triage",
    eyebrow: "INGEST -> CLASSIFY -> ROUTE",
    summary:
      "Eliminate manual queue sorting and misrouted escalations with schema-validated classification and SLA-aware escalation gates.",
    stages: [
      "Webhook Ingest + Zod Schema Check",
      "PII Scrubbing + Intent Classification",
      "Confidence & Severity Policy Gate",
      "CRM/Helpdesk Update + Audit Event",
    ],
    guardrails: [
      "Idempotency key prevents duplicate ticket actions",
      "Low-confidence (<0.85) tickets route to human queue",
      "Sensitive customer fields masked before model call",
    ],
    failureModePrevented:
      "Silent misrouting of urgent enterprise escalations or leaked PII in prompt logs.",
    targetOutcome:
      "Faster first-response routing with 100% traceable escalation decisions.",
  },
  {
    id: "reconciliation",
    label: "Invoice & Ops Reconciliation",
    eyebrow: "EXTRACT -> MATCH -> VERIFY",
    summary:
      "Reconcile purchase orders, invoices, and ERP line items deterministically—flagging variance exceptions for human sign-off before posting.",
    stages: [
      "Document Parse + Strict Line-Item Schema",
      "Deterministic ERP Cross-Reference",
      "Variance & Threshold Approval Gate",
      "Ledger Draft + Signed Audit Trail",
    ],
    guardrails: [
      "Exact numeric arithmetic runs in deterministic code, never LLM",
      "Any variance >2% or missing PO halts for finance approval",
      "Immutable event hash logged per reconciled batch",
    ],
    failureModePrevented:
      "Hallucinated totals, duplicate ledger entries, or unapproved vendor payouts.",
    targetOutcome:
      "Audit-ready reconciliation packets with zero unverified ledger writes.",
  },
  {
    id: "qualification",
    label: "Inbound Lead Qualification",
    eyebrow: "ENRICH -> SCORE -> ASSIGN",
    summary:
      "Enrich inbound inquiries, score fit against explicit ICP criteria, and draft tailored discovery briefs without brittle CRM automations.",
    stages: [
      "Lead Payload Validation + Deduplication",
      "Account Enrichment + Fit Scoring",
      "Territory & Rep Routing Policy Gate",
      "CRM Sync + Discovery Brief Generation",
    ],
    guardrails: [
      "Strict CRM field schema prevents dirty overwrites",
      "Circuit breaker falls back to round-robin if enrichment times out",
      "Outbound drafts held for rep review on enterprise accounts",
    ],
    failureModePrevented:
      "Dropped high-intent leads, corrupted CRM records, or off-brand automated replies.",
    targetOutcome:
      "Consistent sub-minute lead enrichment with clean CRM attribution.",
  },
  {
    id: "compliance",
    label: "Compliance & Policy Auditing",
    eyebrow: "SCAN -> EVALUATE -> ATTEST",
    summary:
      "Continuously evaluate operational records, vendor artifacts, or AI outputs against versioned policy rules with signed exception reports.",
    stages: [
      "Artifact Ingest + Source Provenance Hash",
      "Versioned Policy Rule Evaluation",
      "Exception Severity Triage Gate",
      "Compliance Dossier + Sign-Off Log",
    ],
    guardrails: [
      "Policy rules versioned in Git with explicit diff history",
      "Every pass/fail decision links to exact rule clause",
      "Zero silent overrides; exceptions require named reviewer",
    ],
    failureModePrevented:
      "Unlogged policy drift, unattributed approvals, and audit-prep scrambles.",
    targetOutcome:
      "Continuous audit readiness with exportable evidence per run.",
  },
];

const GOVERNANCE_MODES: GovernanceSpec[] = [
  {
    id: "strict-hitl",
    label: "Strict Human Approval",
    badge: "CHECKPOINT",
    rule: "Every state-mutating action pauses at an explicit human approval gate before execution.",
  },
  {
    id: "confidence-gate",
    label: "Confidence-Threshold Routing",
    badge: "HYBRID",
    rule: "High-confidence deterministic matches execute automatically; edge cases route to human review.",
  },
  {
    id: "shadow-audit",
    label: "Audit-Only Shadow Mode",
    badge: "ZERO-RISK",
    rule: "System runs in parallel, logging proposed decisions and accuracy deltas without touching production state.",
  },
];

const STACK_OPTIONS = [
  "CRM (HubSpot / Salesforce)",
  "Helpdesk (Zendesk / Intercom)",
  "ERP / Finance (NetSuite / QuickBooks)",
  "Slack / Microsoft Teams",
  "Warehouse (Postgres / Snowflake)",
  "Custom REST / Webhooks",
];

export function InstantArchitectureBrief() {
  const router = useRouter();
  const [bottleneckId, setBottleneckId] = useState<BottleneckId>("triage");
  const [governanceId, setGovernanceId] =
    useState<GovernanceId>("confidence-gate");
  const [selectedStack, setSelectedStack] = useState<string[]>([
    "CRM (HubSpot / Salesforce)",
    "Slack / Microsoft Teams",
  ]);
  const [copiedOrSynced, setCopiedOrSynced] = useState(false);

  const { postMessage: postWorkspaceMessage } = useBroadcastChannel<{
    notes: string;
  }>("aias-workspace");

  const bottleneck: BottleneckSpec = BOTTLENECKS.find(
    (b) => b.id === bottleneckId,
  ) ?? {
    id: "triage",
    label: "Support & Ticket Triage",
    eyebrow: "INGEST -> CLASSIFY -> ROUTE",
    summary:
      "Eliminate manual queue sorting and misrouted escalations with schema-validated classification and SLA-aware escalation gates.",
    stages: [
      "Webhook Ingest + Zod Schema Check",
      "PII Scrubbing + Intent Classification",
      "Confidence & Severity Policy Gate",
      "CRM/Helpdesk Update + Audit Event",
    ],
    guardrails: [
      "Idempotency key prevents duplicate ticket actions",
      "Low-confidence (<0.85) tickets route to human queue",
      "Sensitive customer fields masked before model call",
    ],
    failureModePrevented:
      "Silent misrouting of urgent enterprise escalations or leaked PII in prompt logs.",
    targetOutcome:
      "Faster first-response routing with 100% traceable escalation decisions.",
  };
  const governance: GovernanceSpec = GOVERNANCE_MODES.find(
    (g) => g.id === governanceId,
  ) ?? {
    id: "confidence-gate",
    label: "Confidence-Threshold Routing",
    badge: "HYBRID",
    rule: "High-confidence deterministic matches execute automatically; edge cases route to human review.",
  };

  const toggleStack = (item: string) => {
    setSelectedStack((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item],
    );
  };

  const markdownBrief = useMemo(() => {
    const stackList =
      selectedStack.length > 0 ? selectedStack.join(", ") : "To be scoped";
    return [
      `# AIAS Architecture Brief: ${bottleneck.label}`,
      `Governance Posture: ${governance.label} (${governance.badge})`,
      `Connected Systems: ${stackList}`,
      "",
      "## 4-Stage Deterministic State Machine",
      ...bottleneck.stages.map((s, i) => `0${i + 1}. ${s}`),
      "",
      "## Built-In Guardrails",
      ...bottleneck.guardrails.map((g) => `- ${g}`),
      `- Policy Rule: ${governance.rule}`,
      "",
      `## Risk Eliminated`,
      bottleneck.failureModePrevented,
      "",
      `## Target Operational Outcome`,
      bottleneck.targetOutcome,
    ].join("\n");
  }, [bottleneck, governance, selectedStack]);

  const workspaceSummary = useMemo(() => {
    const stackList =
      selectedStack.length > 0 ? selectedStack.join(", ") : "TBD";
    return [
      `Objective: Implement governed "${bottleneck.label}" workflow (${governance.label}).`,
      `Target Stack: ${stackList}.`,
      `Control Stages: ${bottleneck.stages.join(" -> ")}.`,
      `Failure Mode Guarded: ${bottleneck.failureModePrevented}`,
      `Next Decision: Scope 5-day Architecture Audit & baseline metrics.`,
    ].join("\n");
  }, [bottleneck, governance, selectedStack]);

  const handleDownloadBrief = () => {
    const blob = new Blob([markdownBrief], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `aias-blueprint-${bottleneck.id}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSendToIntake = (targetPath: "/contact" | "/book") => {
    const nextNotes = writeWorkspaceNotes(workspaceSummary);
    postWorkspaceMessage({ notes: nextNotes });
    setCopiedOrSynced(true);
    setTimeout(() => setCopiedOrSynced(false), 2000);
    router.push(targetPath);
  };

  return (
    <section
      aria-labelledby="blueprint-generator-heading"
      className="border-b border-border bg-background py-20 md:py-24"
      id="blueprint-generator"
    >
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 border border-primary/40 bg-primary/10 px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-[0.16em] text-primary">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Interactive Blueprint Generator // 30-Second Scope</span>
          </div>
          <h2
            id="blueprint-generator-heading"
            className="mt-4 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl"
          >
            Build Your Governed Workflow Blueprint Live
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Select your operational bottleneck, governance posture, and stack
            below. AIAS generates a deterministic 4-stage architecture brief you
            can download or send straight into your consultation.
          </p>
        </div>

        {/* Interactive Configurator + Live Blueprint Output */}
        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Left: Controls */}
          <div className="space-y-8 lg:col-span-5">
            {/* Step 1: Bottleneck */}
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-primary">
                01 / Select Operational Bottleneck
              </p>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
                {BOTTLENECKS.map((item) => {
                  const active = item.id === bottleneckId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setBottleneckId(item.id)}
                      aria-pressed={active}
                      className={`flex items-center justify-between border-2 p-4 text-left transition-all cursor-pointer ${
                        active
                          ? "border-primary bg-primary/10 text-foreground shadow-card"
                          : "border-border bg-card text-muted-foreground hover:border-foreground/50 hover:text-foreground"
                      }`}
                    >
                      <div>
                        <span className="block font-mono text-[10px] font-bold uppercase tracking-widest text-primary">
                          {item.eyebrow}
                        </span>
                        <span className="mt-0.5 block text-sm font-bold text-foreground">
                          {item.label}
                        </span>
                      </div>
                      {active && (
                        <CheckCircle2
                          className="h-5 w-5 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Governance Posture */}
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-primary">
                02 / Choose Governance Posture
              </p>
              <div className="mt-3 space-y-2.5">
                {GOVERNANCE_MODES.map((mode) => {
                  const active = mode.id === governanceId;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setGovernanceId(mode.id)}
                      aria-pressed={active}
                      className={`w-full border-2 p-3.5 text-left transition-all cursor-pointer ${
                        active
                          ? "border-primary bg-primary/10 shadow-card"
                          : "border-border bg-card hover:border-foreground/50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-foreground">
                          {mode.label}
                        </span>
                        <span className="border border-primary/40 bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-primary">
                          {mode.badge}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                        {mode.rule}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Stack */}
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-primary">
                03 / Connected Systems (Optional)
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {STACK_OPTIONS.map((sys) => {
                  const active = selectedStack.includes(sys);
                  return (
                    <button
                      key={sys}
                      type="button"
                      onClick={() => toggleStack(sys)}
                      aria-pressed={active}
                      className={`inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card text-muted-foreground hover:border-foreground hover:text-foreground"
                      }`}
                    >
                      {active && (
                        <Check className="h-3 w-3" aria-hidden="true" />
                      )}
                      {sys}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Live Generated Architecture Blueprint */}
          <div className="lg:col-span-7">
            <div className="flex h-full flex-col justify-between border-2 border-border bg-card p-6 shadow-card sm:p-8">
              <div>
                {/* Blueprint Top Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center border border-primary/40 bg-primary/10 text-primary">
                      <FileCode2 className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-primary">
                        Live Architecture Specification
                      </p>
                      <h3 className="text-lg font-bold text-foreground">
                        {bottleneck.label}
                      </h3>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 border border-primary/40 bg-primary/10 px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-primary">
                    <Lock className="h-3 w-3" aria-hidden="true" />
                    {governance.badge}
                  </span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                  {bottleneck.summary}
                </p>

                {/* 4-Stage State Machine */}
                <div className="mt-6">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-foreground">
                    Deterministic State Machine Flow
                  </p>
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    {bottleneck.stages.map((stage, idx) => (
                      <div
                        key={stage}
                        className="flex items-start gap-3 border border-border bg-surface/60 p-3.5"
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center border border-primary/40 bg-primary/10 font-mono text-xs font-bold text-primary">
                          0{idx + 1}
                        </span>
                        <span className="text-sm font-medium leading-snug text-foreground">
                          {stage}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Guardrails + Risk Eliminated */}
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="border border-border bg-background/60 p-4">
                    <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-primary">
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      Active Guardrails
                    </p>
                    <ul className="mt-2.5 space-y-2">
                      {bottleneck.guardrails.map((g) => (
                        <li
                          key={g}
                          className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground"
                        >
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-primary" />
                          <span>{g}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="border border-border bg-background/60 p-4 space-y-3">
                    <div>
                      <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-destructive">
                        <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
                        Failure Mode Prevented
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                        {bottleneck.failureModePrevented}
                      </p>
                    </div>
                    <div className="border-t border-border/80 pt-3">
                      <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-foreground">
                        Expected Operational Shift
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-foreground/90">
                        {bottleneck.targetOutcome}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Conversion Actions */}
              <div className="mt-8 border-t border-border pt-6">
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    type="button"
                    size="lg"
                    onClick={() => handleSendToIntake("/contact")}
                    className="rounded-none border-2 border-primary bg-primary px-6 font-mono text-xs font-bold uppercase tracking-[0.12em] text-primary-foreground shadow-card transition-transform hover:-translate-y-0.5 cursor-pointer"
                  >
                    <Send className="mr-2 h-4 w-4" aria-hidden="true" />
                    {copiedOrSynced
                      ? "Blueprint Loaded — Opening Intake..."
                      : "Send Blueprint to Architecture Review"}
                  </Button>

                  <Button
                    type="button"
                    size="lg"
                    variant="outline"
                    onClick={() => handleSendToIntake("/book")}
                    className="rounded-none border-2 border-border px-5 font-mono text-xs font-bold uppercase tracking-[0.12em] hover:border-primary hover:text-primary cursor-pointer"
                  >
                    Book Diagnostic With Brief
                    <ArrowUpRight
                      className="ml-1.5 h-4 w-4"
                      aria-hidden="true"
                    />
                  </Button>

                  <Button
                    type="button"
                    size="lg"
                    variant="ghost"
                    onClick={handleDownloadBrief}
                    className="rounded-none font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    <Download className="mr-1.5 h-4 w-4" aria-hidden="true" />
                    Export .MD
                  </Button>
                </div>
                <p className="mt-3 text-xs text-muted-foreground">
                  Zero-backend local-first handoff: your blueprint is saved to
                  your browser workspace and pre-fills the review intake form.{" "}
                  <span className="inline-flex items-center gap-1 text-foreground font-medium">
                    No account required <ArrowRight className="h-3 w-3" />
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
