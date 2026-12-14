import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";

import { ThreeProngedSection } from "@/components/home/three-pronged-section";
import { OutcomesSection } from "@/components/home/outcomes-section";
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

const InstantRoiSizer = dynamic(() =>
  import("@/components/home/instant-roi-sizer").then(
    (module) => module.InstantRoiSizer,
  ),
);

const InstantArchitectureBrief = dynamic(() =>
  import("@/components/home/instant-architecture-brief").then(
    (module) => module.InstantArchitectureBrief,
  ),
);

const SystemTopologyVisualizer = dynamic(() =>
  import("@/components/visual/SystemTopologyVisualizer").then(
    (module) => module.SystemTopologyVisualizer,
  ),
);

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
        {/* HERO SECTION */}
        <section
          className="relative overflow-hidden border-b border-border research-field"
          aria-labelledby="hero-title"
        >
          <div className="container mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8 lg:py-28">
            <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
              {/* Left: Value Proposition & CTAs */}
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 border border-primary/40 bg-primary/10 px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-[0.16em] text-primary">
                  <span className="h-2 w-2 bg-primary" aria-hidden="true" />
                  {homeExperience.eyebrow}
                </div>

                <h1
                  id="hero-title"
                  className="mt-6 text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl lg:leading-[1.08]"
                >
                  {siteContent.brand.tagline}
                </h1>

                <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
                  {homeExperience.intro}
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
                    className="rounded-none border-2 border-border bg-card px-7 py-6 font-mono text-xs font-bold uppercase tracking-[0.14em] text-foreground transition-all hover:border-primary hover:text-primary"
                  >
                    <Link href={siteContent.positioning.secondaryCTA.href}>
                      {siteContent.positioning.secondaryCTA.label}
                      <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>

                {/* Proof / Trust Strip */}
                <div className="mt-10 grid grid-cols-2 gap-3 border-t border-border/80 pt-6 sm:grid-cols-4">
                  {homeExperience.proofStrip.map((item) => (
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

              {/* Right: Architectural Control Loop Card */}
              <div className="lg:col-span-5">
                <div
                  className="research-panel relative border-2 border-border p-6 sm:p-8"
                  aria-label="A workflow from baseline mapping to human-governed execution"
                >
                  <div className="flex items-center justify-between border-b border-border pb-4 font-mono text-xs font-bold uppercase tracking-widest text-muted-foreground">
                    <span className="flex items-center gap-2 text-foreground">
                      <ShieldCheck
                        className="h-4 w-4 text-primary"
                        aria-hidden="true"
                      />
                      AIAS / CONTROL LOOP
                    </span>
                    <span className="text-primary">01 — 04</span>
                  </div>

                  <div className="my-6 flex items-center justify-between gap-4 border border-border bg-background/70 p-4">
                    <div>
                      <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-primary">
                        {homeExperience.diagramLabel}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-foreground">
                        Deterministic routing + Human oversight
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
                    {homeExperience.diagramSteps.map((step, index) => (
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
                    <span>Audit-ready by default</span>
                    <a
                      href="#start"
                      className="inline-flex items-center gap-1 font-mono font-bold uppercase tracking-wider text-primary hover:underline"
                    >
                      Explore paths
                      <ArrowDownRight
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* STARTING PATHS */}
        <section
          className="border-b border-border bg-surface/50 py-16 md:py-24"
          id="start"
          aria-labelledby="paths-title"
        >
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-primary">
                {homeExperience.pathsEyebrow}
              </p>
              <h2
                id="paths-title"
                className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
              >
                {homeExperience.pathsTitle}
              </h2>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {homeExperience.paths.map((path) => (
                <Link
                  key={path.number}
                  href={path.href}
                  className="group flex flex-col justify-between border-2 border-border bg-card p-7 shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-primary"
                >
                  <div>
                    <div className="flex items-center justify-between font-mono text-xs font-bold text-muted-foreground">
                      <span className="border border-primary/40 bg-primary/10 px-2.5 py-1 text-primary">
                        {path.number}
                      </span>
                      <ArrowUpRight
                        className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="mt-6 text-xl font-bold text-foreground group-hover:text-primary transition-colors">
                      {path.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                      {path.description}
                    </p>
                  </div>

                  <span className="mt-6 inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-primary">
                    {path.link}
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* THE AIAS APPROACH + WORKFLOW VISUAL */}
        <section
          className="border-b border-border bg-background py-16 md:py-24"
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

                <div className="mt-8">
                  <Link
                    href="/how-it-works"
                    className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-primary hover:underline"
                  >
                    See how we work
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

        {/* LIVE INTERACTIVE CONTROL-PLANE TOPOLOGY */}
        <section
          aria-labelledby="topology-heading"
          className="border-b border-border bg-surface/40 py-20 md:py-24"
          id="live-topology"
        >
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-3xl">
                <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-primary">
                  Interactive Proof // Live Control Plane
                </p>
                <h2
                  id="topology-heading"
                  className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
                >
                  Stress-Test Our Deterministic Control Plane Live
                </h2>
                <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
                  Don’t take our word for it—step through the live state-machine
                  topology below or inject a simulated fault to watch schema
                  gates and policy checkpoints intercept risk in real time.
                </p>
              </div>
              <Link
                href="/tools#trace-risk-auditor"
                className="inline-flex shrink-0 items-center gap-2 border-2 border-primary/50 bg-primary/10 px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-primary transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
              >
                Audit Your Own JSON Trace
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <SystemTopologyVisualizer />
          </div>
        </section>

        {/* THREE-PRONGED ENGAGEMENT MODEL */}
        <ThreeProngedSection />

        {/* INSTANT ARCHITECTURE BRIEF GENERATOR */}
        <InstantArchitectureBrief />

        {/* OUTCOMES & DELIVERABLES */}
        <OutcomesSection />

        {/* INTERACTIVE ROI SIZER */}
        <InstantRoiSizer />

        {/* REAL CLIENT ENGAGEMENTS */}
        <Testimonials />

        {/* FINAL CONVERSION CTA */}
        <section className="bg-surface/60 py-16 md:py-24">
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
                    <Link href="/diagnostic">
                      Run Free Diagnostic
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
