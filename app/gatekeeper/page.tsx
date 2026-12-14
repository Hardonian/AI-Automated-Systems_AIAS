import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";

import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { WebApplicationSchema } from "@/components/seo/structured-data";
import { ControlPlaneStudio } from "@/components/tools/control-plane-studio";
import { Button } from "@/components/ui/button";
import { PageHero, PageSection } from "@/components/ui/section-primitives";
import {
  generateMetadata as generateSEOMetadata,
  SITE_URL,
} from "@/lib/seo/metadata";

export const metadata: Metadata = generateSEOMetadata({
  title: "Gatekeeper Control Plane Studio | AI Automated Systems",
  description:
    "Run the live AIAS Gatekeeper runtime in your browser: execution firewall, cryptographic receipts, time-travel trace replay, sovereign model arbitrage, B2B clearinghouse, and board assurance dossiers.",
  canonical: "/gatekeeper",
});

export default function GatekeeperPage() {
  return (
    <>
      <WebApplicationSchema
        name="AIAS Gatekeeper Control Plane Studio"
        description="Browser-native deterministic control plane for AI workflows: execution firewall, time-travel flight recorder, sovereign model arbitrage, bilateral agent clearinghouse, and warranted assurance scoring."
        url={`${SITE_URL}/gatekeeper`}
        applicationCategory="DeveloperApplication"
      />

      <div className="container pt-4">
        <Breadcrumbs items={[{ label: "Gatekeeper Control Plane" }]} />
      </div>

      <PageHero
        eyebrow="Platform // @aias/gatekeeper Runtime"
        title="The Deterministic Control Plane for Production AI"
        description="Test every layer of the AIAS operating architecture live in your browser—zero backend required. Enforce spend caps and PII redaction, replay historical incident traces, model private-inference arbitrage, verify B2B agent settlements, and export a board-ready assurance dossier."
      >
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button
            asChild
            size="lg"
            className="rounded-none border-2 border-primary bg-primary font-mono text-xs font-bold uppercase tracking-widest text-primary-foreground shadow-card hover:-translate-y-0.5"
          >
            <Link href="/pricing">
              Explore 10-Day Rescue Audit
              <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="rounded-none border-2 border-border font-mono text-xs font-bold uppercase tracking-widest hover:border-primary hover:text-primary"
          >
            <Link href="/tools#trace-risk-auditor">
              <ShieldCheck className="mr-2 h-4 w-4" aria-hidden="true" />
              Audit Your Own JSON Payload
            </Link>
          </Button>
        </div>
      </PageHero>

      <PageSection width="wide">
        <ControlPlaneStudio />
      </PageSection>
    </>
  );
}
