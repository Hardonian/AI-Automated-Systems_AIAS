"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Cpu,
  ShieldCheck,
  XCircle,
} from "lucide-react";

type LensId = "cto" | "cfo" | "ciso";

interface BuyerLens {
  id: LensId;
  role: string;
  headline: string;
  burningPain: string;
  whatYouGet: string[];
  recommendedEntry: string;
  ctaHref: string;
  ctaLabel: string;
  icon: typeof Cpu;
}

const BUYER_LENSES: BuyerLens[] = [
  {
    id: "cto",
    role: "CTO / VP Engineering",
    headline: "Eliminate brittle prompt glue and silent agent failures",
    burningPain:
      "Internal AI pilots pass demos but fail in production on malformed webhooks, duplicate retries, silent model drift, and un-reproducible bugs.",
    whatYouGet: [
      "Deterministic TypeScript/Zod control planes with explicit state transitions",
      "Tamper-evident Merkle flight recorder & CI trace replay suites",
      "Full source-code ownership with zero proprietary SaaS lock-in",
    ],
    recommendedEntry:
      "10-Day AI Rescue & Hardening Audit → Control-Plane Build",
    ctaHref: "/gatekeeper",
    ctaLabel: "Inspect Live Gatekeeper Runtime",
    icon: Cpu,
  },
  {
    id: "cfo",
    role: "CFO / COO / VP Operations",
    headline: "Defend operating margins and prove unit-economics payback",
    burningPain:
      "Frontier AI API bills and manual exception-handling rework are eroding margins while operational teams still double-check agent outputs by hand.",
    whatYouGet: [
      "Baseline-first cost-per-1,000-clean-runs financial tracking",
      "Sovereign model arbitrage shifting routine volume to 10x cheaper private models",
      "Explicit build-vs-kill decision criteria before committing full build budget",
    ],
    recommendedEntry: "10-Day AI Rescue Audit → Deterministic Pilot Sprint",
    ctaHref: "/gatekeeper#control-plane-studio",
    ctaLabel: "Run Sovereign Arbitrage Modeler",
    icon: Building2,
  },
  {
    id: "ciso",
    role: "CISO / General Counsel / Compliance",
    headline: "Enforce provable policy boundaries before an incident hits",
    burningPain:
      "Shadow AI agents are touching customer emails, financial payouts, and ERP tables without PII redaction, spend caps, or replayable audit logs.",
    whatYouGet: [
      "Ingress PII & token scrubbing aligned to PIPEDA and Quebec Law 25",
      "Cryptographic execution receipts mapped to SOC 2-aligned & ISO 42001 controls",
      "Mandatory human approval gates and sub-second kill switches on financial actions",
    ],
    recommendedEntry: "10-Day Rescue Audit → Continuous AI Assurance",
    ctaHref: "/tools#trace-risk-auditor",
    ctaLabel: "Run Local Trace Risk Auditor",
    icon: ShieldCheck,
  },
];

const RESCUE_SCHEDULE = [
  {
    days: "Days 1–2",
    title: "Baseline & Surface Mapping",
    detail:
      "Map live workflows, data boundaries, authoritative systems of record, and failure blast radius.",
  },
  {
    days: "Days 3–5",
    title: "Red-Team & Trace Autopsy",
    detail:
      "Replay historical production traces against deterministic schema, PII, idempotency, and prompt-injection tests.",
  },
  {
    days: "Days 6–8",
    title: "Control-Plane Blueprint & Unit Economics",
    detail:
      "Design Zod contract envelopes, human approval checkpoints, circuit breakers, and frontier-vs-sovereign cost math.",
  },
  {
    days: "Days 9–10",
    title: "Executive Readout & Build/Stabilize/Kill Decision",
    detail:
      "Deliver board-ready Governance Dossier, prioritized remediation roadmap, and fixed-scope implementation plan.",
  },
];

const QUALIFICATION_MATRIX = {
  goodFit: [
    "Existing AI pilot or workflow that fails silently, hallucinates, or drains manual QA time",
    "High-consequence workflows touching finance, ERP, CRM, support refunds, or regulated customer data",
    "Engineering or ops leaders who want source-code ownership and auditability—not black-box vendor lock-in",
  ],
  notFit: [
    "Teams seeking a one-click generic chatbot widget or cosmetic AI demo without workflow integration",
    "Organizations unwilling to assign a named internal process owner for human approval checkpoints",
    "Purely experimental R&D with no measurable baseline cost, cycle time, or risk surface",
  ],
};

export function BuyerLensPanel() {
  const [activeLens, setActiveLens] = useState<LensId>("cto");
  const lens =
    BUYER_LENSES.find((item) => item.id === activeLens) ?? BUYER_LENSES[0]!;
  const LensIcon = lens.icon;

  return (
    <div className="mt-14 space-y-12">
      {/* Executive Role Lens Switcher */}
      <div className="border-2 border-border bg-card p-6 shadow-card md:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-primary">
              Stakeholder Lens // Align Technical, Financial &amp; Risk Buyers
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              View AIAS Value Through Your Seat at the Table
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Stakeholder buyer lenses"
            className="flex flex-wrap gap-2"
          >
            {BUYER_LENSES.map((item) => {
              const active = item.id === activeLens;
              return (
                <button
                  key={item.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setActiveLens(item.id)}
                  className={`border-2 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground hover:border-foreground hover:text-foreground"
                  }`}
                >
                  {item.role}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center border border-primary/40 bg-primary/10 text-primary">
                <LensIcon className="h-5 w-5" aria-hidden="true" />
              </div>
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-primary">
                {lens.role}
              </span>
            </div>
            <h3 className="mt-4 text-xl font-bold text-foreground sm:text-2xl">
              {lens.headline}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {lens.burningPain}
            </p>
            <div className="mt-5 border-l-2 border-primary bg-primary/5 p-4">
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-primary">
                Recommended Path
              </p>
              <p className="mt-1 text-sm font-semibold text-foreground">
                {lens.recommendedEntry}
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between border border-border bg-background p-6 lg:col-span-6">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-foreground">
                Concrete Deliverables &amp; Proof
              </p>
              <ul className="mt-4 space-y-3">
                {lens.whatYouGet.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-foreground/90"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 border-t border-border pt-4">
              <Link
                href={lens.ctaHref}
                className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-primary hover:underline"
              >
                {lens.ctaLabel}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 10-Day AI Rescue Audit Day-by-Day Schedule */}
      <div className="border-2 border-border bg-card p-6 shadow-card md:p-8">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-primary">
          Flagship Wedge // Fixed-Scope Schedule
        </p>
        <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Inside the 10-Day AI Rescue &amp; Hardening Audit
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {RESCUE_SCHEDULE.map((step) => (
            <div
              key={step.days}
              className="border border-border bg-background p-5"
            >
              <span className="inline-block border border-primary/40 bg-primary/10 px-2.5 py-0.5 font-mono text-xs font-bold uppercase text-primary">
                {step.days}
              </span>
              <h3 className="mt-3 text-base font-bold text-foreground">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {step.detail}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Honest Fit vs. Non-Fit Qualification */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="border-2 border-border bg-card p-6 shadow-card">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-success">
            Strong Fit — Hire AIAS When
          </p>
          <ul className="mt-4 space-y-3">
            {QUALIFICATION_MATRIX.goodFit.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-sm leading-relaxed text-foreground/90"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-success"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="border-2 border-border bg-card p-6 shadow-card">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-destructive">
            Non-Fit — Save Your Budget When
          </p>
          <ul className="mt-4 space-y-3">
            {QUALIFICATION_MATRIX.notFit.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-sm leading-relaxed text-muted-foreground"
              >
                <XCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-destructive"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
