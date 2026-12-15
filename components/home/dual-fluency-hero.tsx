"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Check,
  Code2,
  Share2,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";

export type FluencyMode = "executive" | "technical";

interface DualFluencyHeroProps {
  tagline?: string;
  heading?: ReactNode;
  primaryCtaLabel: string;
  primaryCtaHref: string;
}

const HERO_COPY: Record<
  FluencyMode,
  {
    eyebrow: string;
    intro: string;
    secondaryCtaLabel: string;
    secondaryCtaHref: string;
    proofStrip: Array<{ label: string; value: string }>;
    cardHeader: string;
    cardSubheader: string;
    cardBadgeTitle: string;
    cardBadgeSubtitle: string;
    steps: string[];
    cardFootLeft: string;
    cardFootLinkLabel: string;
    cardFootLinkHref: string;
  }
> = {
  executive: {
    eyebrow: "Principal-Led AI Automation • Toronto, Canada",
    intro:
      "Reclaim 20+ hours a week from manual invoicing, email triage, and support busywork—with hard spending limits, manager sign-off, and full ownership built in from day one.",
    secondaryCtaLabel: "Get a Free 3-Min Teardown",
    secondaryCtaHref: "#teardown-request",
    proofStrip: [
      { label: "Time Reclaimed", value: "Cut 4-day bottlenecks to minutes" },
      { label: "Dollar Limits", value: "Hard caps on every AI action" },
      { label: "Manager Sign-Off", value: "Big decisions pause for you" },
      { label: "Zero Lock-In", value: "You own 100% of what we build" },
    ],
    cardHeader: "HOW EVERY AI DECISION STAYS SAFE",
    cardSubheader: "4-STEP SAFETY NET",
    cardBadgeTitle: "Your Team Stays in Charge",
    cardBadgeSubtitle:
      "AI handles the 90% busywork; humans own high-stakes calls",
    steps: [
      "Map the real daily bottleneck & dollar risk",
      "Lock in strict spending & privacy guardrails",
      "Pause unusual or high-value actions for manager review",
      "File a permanent, board-ready audit receipt",
    ],
    cardFootLeft: "Built for CEOs, COOs & Finance leaders",
    cardFootLinkLabel: "See live examples",
    cardFootLinkHref: "#executive-proof",
  },
  technical: {
    eyebrow: "Deterministic AI Systems Consultancy // @aias/gatekeeper",
    intro:
      "We separate deterministic control planes from constrained LLM reasoning—enforcing Zod schema contracts, idempotency deduplication, PII redaction, circuit breakers, and Merkle-chained receipts.",
    secondaryCtaLabel: "Launch Gatekeeper Studio",
    secondaryCtaHref: "/gatekeeper",
    proofStrip: [
      { label: "Control Layer", value: "Zod contracts & state machines" },
      { label: "Side-Effect Guard", value: "Idempotency & circuit breakers" },
      { label: "Auditability", value: "Merkle-chained SHA receipts" },
      { label: "CI / Replay", value: "Time-travel trace regression" },
    ],
    cardHeader: "AIAS / DETERMINISTIC CONTROL LOOP",
    cardSubheader: "01 — 04",
    cardBadgeTitle: "Governed Execution Plane",
    cardBadgeSubtitle: "Schema gate + Policy firewall + Replayable ledger",
    steps: [
      "Ingress Zod schema check & PII/token redaction",
      "Idempotency cache + prompt-injection payload shield",
      "Spend-cap, confidence floor & human checkpoint routing",
      "Signed canonical receipt appended to Merkle flight ledger",
    ],
    cardFootLeft: "Run locally: pnpm gatekeeper:audit",
    cardFootLinkLabel: "Open 5-Module Studio",
    cardFootLinkHref: "/gatekeeper",
  },
};

export function DualFluencyHero({
  tagline,
  heading,
  primaryCtaLabel,
  primaryCtaHref,
}: DualFluencyHeroProps) {
  const [mode, setMode] = useState<FluencyMode>("executive");
  const [sharedCto, setSharedCto] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const syncFromHash = () => {
      if (window.location.hash === "#mode=technical") {
        setMode("technical");
      } else if (window.location.hash === "#mode=executive") {
        setMode("executive");
      }
    };
    const rafId = window.requestAnimationFrame(syncFromHash);
    window.addEventListener("hashchange", syncFromHash);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("hashchange", syncFromHash);
    };
  }, []);

  const copy = HERO_COPY[mode];

  const handleShareOtherView = async () => {
    if (typeof window === "undefined") return;
    const targetMode = mode === "executive" ? "technical" : "executive";
    const shareUrl = `${window.location.origin}/#mode=${targetMode}`;
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareUrl);
      setSharedCto(true);
      setTimeout(() => setSharedCto(false), 2200);
    }
  };

  return (
    <section
      className="relative overflow-hidden border-b border-border research-field"
      aria-labelledby="hero-title"
    >
      <div className="container mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8 lg:py-24">
        {/* Dual-Fluency Switch Bar */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-5">
          <div
            role="tablist"
            aria-label="Choose reading view: Executive plain English or Technical specifications"
            className="inline-flex border-2 border-border bg-card p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "executive"}
              onClick={() => setMode("executive")}
              className={`inline-flex items-center gap-2 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                mode === "executive"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
              Executive View (Plain English)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "technical"}
              onClick={() => setMode("technical")}
              className={`inline-flex items-center gap-2 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                mode === "technical"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
              Technical View (Specs &amp; Code)
            </button>
          </div>

          <button
            type="button"
            onClick={handleShareOtherView}
            className="inline-flex items-center gap-1.5 border border-border bg-card px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-muted-foreground transition-colors hover:border-primary hover:text-primary cursor-pointer"
          >
            {sharedCto ? (
              <>
                <Check
                  className="h-3.5 w-3.5 text-success"
                  aria-hidden="true"
                />
                {mode === "executive"
                  ? "Technical Link Copied for CTO"
                  : "Executive Link Copied for Leadership"}
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                {mode === "executive"
                  ? "Copy Technical Link for Your CTO"
                  : "Copy Plain-English Link for Leadership"}
              </>
            )}
          </button>
        </div>

        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left: Value Proposition & CTAs */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 border border-primary/40 bg-primary/10 px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-primary">
              <span className="h-2 w-2 bg-primary" aria-hidden="true" />
              {copy.eyebrow}
            </div>

            {heading ?? (
              <h1
                id="hero-title"
                className="mt-6 text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl lg:leading-[1.08]"
              >
                {tagline}
              </h1>
            )}

            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
              {copy.intro}
            </p>

            <div
              className="mt-8 flex flex-wrap items-center gap-4"
              data-testid="hero-cta-group"
            >
              <Button
                asChild
                size="lg"
                className="rounded-none border-2 border-primary bg-primary px-7 py-6 font-mono text-xs font-bold uppercase tracking-[0.14em] text-primary-foreground shadow-card transition-all hover:-translate-y-0.5 hover:bg-primary-hover"
              >
                <Link href={primaryCtaHref}>
                  {primaryCtaLabel}
                  <ArrowUpRight className="ml-2 h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>

              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-none border-2 border-border bg-card px-7 py-6 font-mono text-xs font-bold uppercase tracking-[0.14em] text-foreground transition-all hover:border-primary hover:text-primary"
              >
                <Link href={copy.secondaryCtaHref}>
                  {copy.secondaryCtaLabel}
                  <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>

            {/* Proof / Trust Strip */}
            <div className="mt-10 grid grid-cols-2 gap-4 border-t border-border/80 pt-6 sm:grid-cols-4">
              {copy.proofStrip.map((item) => (
                <div key={item.label} className="space-y-1">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
                    {item.label}
                  </p>
                  <p className="text-xs font-medium leading-snug text-foreground sm:text-sm">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Visual Control Loop Card */}
          <div className="lg:col-span-5">
            <div
              className="research-panel relative border-2 border-border p-6 sm:p-8"
              aria-label="How AIAS keeps automated workflows safe and accountable"
            >
              <div className="flex items-center justify-between border-b border-border pb-4 font-mono text-xs font-bold uppercase tracking-widest text-muted-foreground">
                <span className="flex items-center gap-2 text-foreground">
                  <ShieldCheck
                    className="h-4 w-4 text-primary"
                    aria-hidden="true"
                  />
                  {copy.cardHeader}
                </span>
                <span className="text-primary">{copy.cardSubheader}</span>
              </div>

              <div className="my-6 flex items-center justify-between gap-4 border border-border bg-background/70 p-4">
                <div>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-primary">
                    {copy.cardBadgeTitle}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-foreground">
                    {copy.cardBadgeSubtitle}
                  </p>
                </div>
                <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center border-2 border-primary bg-primary/10 font-mono text-center">
                  <span className="text-sm font-black leading-none text-primary">
                    AI
                  </span>
                  <span className="mt-0.5 text-[9px] font-bold uppercase tracking-wider text-foreground">
                    + HUMAN
                  </span>
                </div>
              </div>

              <ol className="space-y-3">
                {copy.steps.map((step, index) => (
                  <li
                    key={step}
                    className="flex items-center gap-3 border border-border/80 bg-background/60 px-4 py-3 text-sm font-medium text-foreground"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center border border-primary/40 bg-primary/10 font-mono text-xs font-bold text-primary">
                      0{index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>

              <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
                <span>{copy.cardFootLeft}</span>
                <Link
                  href={copy.cardFootLinkHref}
                  className="inline-flex items-center gap-1 font-mono font-bold uppercase tracking-wider text-primary hover:underline"
                >
                  {copy.cardFootLinkLabel}
                  <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
