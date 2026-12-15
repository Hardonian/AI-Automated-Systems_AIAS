import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2 } from "lucide-react";

import { DualFluencyHero } from "@/components/home/dual-fluency-hero";
import { ExecutiveExperience } from "@/components/home/executive-experience";
import { PrincipalTrustBand } from "@/components/home/principal-trust-band";
import { QuickTeardownCta } from "@/components/home/quick-teardown-cta";
import {
  FAQSchema,
  OrganizationSchema,
  ServiceListSchema,
  WebSiteSchema,
} from "@/components/seo/structured-data";
import { Button } from "@/components/ui/button";
import { generateMetadata as generateSEOMetadata } from "@/lib/seo/metadata";
import {
  getPrimaryCtaHref,
  homeExperience,
  siteContent,
} from "@/src/content/site";

const Testimonials = dynamic(() =>
  import("@/components/home/testimonials").then(
    (module) => module.Testimonials,
  ),
);

export const metadata = {
  ...generateSEOMetadata({
    title: "AI Automated Systems | AI Systems That Ship — And Stay Running",
    description:
      "AIAS designs and operationalizes deterministic, static-first automation systems that blend controlled AI assistance with measurable business outcomes.",
    canonical: "/",
  }),
};

export default function HomePage() {
  return (
    <>
      <WebSiteSchema hasSiteSearch={true} />
      <OrganizationSchema />
      <FAQSchema faqs={siteContent.faq} />
      <ServiceListSchema
        services={siteContent.services.map((service) => ({
          name: service.title,
          description: service.description,
          serviceType: "AI automation consultancy",
        }))}
      />

      <div className="relative bg-background text-foreground">
        {/* 01 // DUAL-FLUENCY HERO (Desire + Calm Safety, 1-Click Technical Spec Mode) */}
        <DualFluencyHero
          heading={
            <h1
              id="hero-title"
              className="mt-6 text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl lg:leading-[1.08]"
            >
              {siteContent.brand.tagline}
            </h1>
          }
          primaryCtaLabel={siteContent.positioning.primaryCTA.label}
          primaryCtaHref={getPrimaryCtaHref()}
        />

        {/* 02 // VISUAL EXECUTIVE PROOF (Without vs With AIAS, 3-Gear Dial, Cost Iceberg, Day-10 Desk) */}
        <ExecutiveExperience />

        {/* 03 // PRINCIPAL-LED HUMAN ACCOUNTABILITY (Scott Hardie, SH Monogram, Direct Links) */}
        <PrincipalTrustBand />

        {/* 04 // FRICTIONLESS 1-SENTENCE FREE WORKFLOW TEARDOWN */}
        <QuickTeardownCta />

        {/* 05 // HOW IT FITS TOGETHER (Architecture Schema + Principles) */}
        <section
          className="border-b border-border bg-background py-16 md:py-20"
          id="start"
          aria-labelledby="approach-title"
        >
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-primary">
                  {homeExperience.approachEyebrow}
                </p>
                <h2
                  id="approach-title"
                  className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
                >
                  {homeExperience.approachTitle}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
                  {homeExperience.approachDescription}
                </p>

                <div className="mt-8 space-y-4">
                  {homeExperience.principles.map((principle, index) => (
                    <div
                      key={principle.title}
                      className="flex items-start gap-4 border border-border bg-card p-5"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-primary/40 bg-primary/10 font-mono text-xs font-bold text-primary">
                        0{index + 1}
                      </span>
                      <div>
                        <h3 className="text-base font-bold text-foreground">
                          {principle.title}
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                          {principle.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-6">
                  <Link
                    href="/gatekeeper"
                    className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-primary hover:underline"
                  >
                    Explore the live Gatekeeper Studio
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/tools"
                    className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground hover:underline"
                  >
                    Browse Self-Serve Blueprint &amp; Audit Tools
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="border-2 border-border bg-card p-4 shadow-card">
                  <div className="relative aspect-[4/3] w-full overflow-hidden border border-border bg-muted">
                    <Image
                      src="/images/workflow_schema.avif"
                      alt="An illustration of a connected deterministic workflow with human oversight"
                      fill
                      sizes="(min-width: 1024px) 45vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="mt-3 flex items-center justify-between font-mono text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                    <span>ARCHITECTURE SCHEMA</span>
                    <span className="flex items-center gap-1 text-primary">
                      <CheckCircle2
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                      END-TO-END GOVERNANCE
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 06 // VERIFIED ENGAGEMENTS */}
        <Testimonials />

        {/* 07 // CALM FINAL CONVERSION CTA */}
        <section className="bg-surface/60 py-16 md:py-20">
          <div className="container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="border-2 border-border bg-card p-8 shadow-card md:p-12">
              <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
                <div className="max-w-2xl">
                  <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-primary">
                    {homeExperience.finalEyebrow}
                  </p>
                  <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                    {homeExperience.finalTitle}
                  </h2>
                  <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                    {homeExperience.finalDescription}
                  </p>
                </div>

                <div className="flex shrink-0 flex-col gap-3 sm:flex-row md:flex-col">
                  <Button
                    asChild
                    size="lg"
                    className="rounded-none border-2 border-primary bg-primary px-7 py-6 font-mono text-xs font-bold uppercase tracking-[0.14em] text-primary-foreground shadow-card transition-all hover:-translate-y-0.5"
                  >
                    <Link href={getPrimaryCtaHref()}>
                      {siteContent.positioning.primaryCTA.label}
                      <ArrowUpRight
                        className="ml-2 h-4 w-4"
                        aria-hidden="true"
                      />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="rounded-none border-2 border-border px-7 py-6 font-mono text-xs font-bold uppercase tracking-[0.14em] hover:border-primary hover:text-primary"
                  >
                    <Link href="/pricing">
                      See 10-Day Audit Pricing
                      <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
