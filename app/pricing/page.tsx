import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";

import { generateMetadata as generateSEOMetadata } from "@/lib/seo/metadata";
import {
  PageHero,
  PageSection,
  SurfaceCard,
} from "@/components/ui/section-primitives";
import { Button } from "@/components/ui/button";
import { BuyerLensPanel } from "@/components/pricing/buyer-lens-panel";
import { PricingEngineSuite } from "@/components/pricing/pricing-engine-suite";

export const metadata: Metadata = generateSEOMetadata({
  title:
    "AI Automation Consulting Pricing — Transparent Engagement Models | AIAS",
  description:
    "Clear monetization structure for AIAS: Audit, Implementation, and Ongoing Governance with range-based pricing philosophy and ROI framing.",
  canonical: "/pricing",
});

type OfferTier = {
  title: string;
  outcome: string;
  scope: string[];
  pricingRange: string;
  ctaLabel: string;
  ctaHref: string;
};

const tiers: OfferTier[] = [
  {
    title: "10-Day AI Rescue & Hardening Audit",
    outcome:
      "Diagnose flaky or risky AI workflows already in production—before a silent failure or compliance gap hits the P&L.",
    scope: [
      "Deterministic control-plane & PII/liability risk map",
      "Failure-mode red-team report on live prompts & tool calls",
      "Prioritized build, stabilize, or kill plan with clear ownership",
    ],
    pricingRange:
      "Typical range: $7,500–$15,000 fixed scope (10 business days).",
    ctaLabel: "Book Rescue Audit",
    ctaHref: "/book",
  },
  {
    title: "Deterministic Pilot Sprint",
    outcome:
      "Turn one high-friction workflow into a governed, production-ready automation with measurable operational ROI.",
    scope: [
      "Zod schema contracts, retry budgets & idempotency gates",
      "Human-in-the-loop approval queues & exception routing",
      "Baseline-to-production telemetry & operator runbooks",
    ],
    pricingRange:
      "Typical range: $15,000–$35,000 depending on stack integration depth.",
    ctaLabel: "Scope a Pilot Sprint",
    ctaHref: "/contact",
  },
  {
    title: "Control-Plane Implementation",
    outcome:
      "Deploy multi-workflow orchestration and private connectors with full source ownership and zero vendor lock-in.",
    scope: [
      "Custom orchestration fabric & ERP/CRM/Helpdesk connectors",
      "Operator console, replayable audit logs & CI/CD eval suites",
      "Full team handoff, security posture review & launch gates",
    ],
    pricingRange:
      "Typical range: $35,000–$120,000 across phased enterprise rollouts.",
    ctaLabel: "Request Architecture Review",
    ctaHref: "/contact",
  },
  {
    title: "Continuous AI Assurance",
    outcome:
      "Sustain reliability, cost efficiency, and audit readiness as underlying foundation models and policies evolve.",
    scope: [
      "Monthly drift & regression evaluation across active workflows",
      "Model-arbitrage optimization (small/private vs. frontier models)",
      "Board-ready governance attestation & quarterly roadmap reviews",
    ],
    pricingRange:
      "Typical range: $6,000–$25,000 monthly by operating footprint & SLA.",
    ctaLabel: "Explore Assurance Posture",
    ctaHref: "/readiness-checklist",
  },
];

export default function PricingPage() {
  return (
    <>
      <PageHero
        eyebrow="Engagement Models"
        title="Transparent Engagement Tiers & Investment Ranges"
        description="Four progressive reliability tiers—from a 10-Day AI Rescue Audit to Continuous AI Assurance. Scoped by operational risk surface, integration depth, and compliance criticality."
      />

      <PageSection>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {tiers.map((tier) => (
            <SurfaceCard key={tier.title} className="p-7">
              <h2 className="text-2xl font-bold">{tier.title}</h2>
              <p className="mt-3 text-muted-foreground">{tier.outcome}</p>
              <ul className="mt-5 space-y-2 text-sm text-muted-foreground">
                {tier.scope.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-primary">
                {tier.pricingRange}
              </p>
              <Button asChild className="mt-6" size="lg">
                <Link href={tier.ctaHref}>
                  {tier.ctaLabel}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </SurfaceCard>
          ))}
        </div>

        <BuyerLensPanel />

        <PricingEngineSuite />

        <div className="mt-10 border border-border bg-surface/60 p-5 text-sm text-muted-foreground flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p>
            Looking for standalone reference blueprints, open-core guardrail
            kits, or modular accelerators for an internal engineering team?
          </p>
          <Link
            href="/catalog"
            className="inline-flex shrink-0 items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-primary hover:underline"
          >
            Browse Modules &amp; Blueprints
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </PageSection>

      <PageSection background="muted" width="narrow">
        <SurfaceCard>
          <h2 className="text-2xl font-bold">
            ROI framing used in every scope
          </h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-muted-foreground">
            <li>
              <strong>Reliability ROI:</strong> reduce failed runs, escalations,
              and rollback incidents.
            </li>
            <li>
              <strong>Cost ROI:</strong> lower wasted inference spend, duplicate
              tooling, and manual rework hours.
            </li>
            <li>
              <strong>Evaluation ROI:</strong> improve benchmark confidence so
              releases move faster with fewer regressions.
            </li>
          </ul>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/book">Book Diagnostic</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/contact">Request Architecture Review</Link>
            </Button>
          </div>
        </SurfaceCard>
      </PageSection>
    </>
  );
}
