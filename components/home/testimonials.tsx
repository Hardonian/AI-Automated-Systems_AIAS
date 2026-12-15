"use client";

import { motion } from "framer-motion";
import { ArrowRight, ExternalLink } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { getContainerClasses, TYPOGRAPHY } from "@/lib/design-tokens";
import { getPrimaryCtaHref, siteContent } from "@/src/content/site";

export function Testimonials() {
  const studies = siteContent.caseStudies;

  if (!studies || studies.length === 0) return null;

  return (
    <section
      className="relative overflow-hidden border-b bg-gradient-to-b from-background via-muted/10 to-background py-20"
      id="engagements"
    >
      <div className={getContainerClasses("wide")}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          whileInView={{ opacity: 1, y: 0 }}
          className="mb-14 text-center"
        >
          <span className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-primary">
            Verified Delivery // Real Clients
          </span>
          <h2 className={`${TYPOGRAPHY.h2} mb-4 mt-3`}>Recent Engagements</h2>
          <p className="mx-auto max-w-2xl text-base leading-relaxed text-muted-foreground">
            Actual projects with named clients. Each one shipped with governance
            artifacts, documented handoff, and measurable outcomes.
          </p>
        </motion.div>

        <div className="grid gap-8 md:grid-cols-2">
          {studies.map((study, index) => (
            <motion.div
              key={study.title}
              initial={{ opacity: 0, y: 24 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              whileInView={{ opacity: 1, y: 0 }}
            >
              <div className="group flex h-full flex-col justify-between border-2 border-border bg-card p-7 shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-primary">
                <div>
                  {/* Client header */}
                  <div className="mb-5 flex items-center justify-between border-b border-border/80 pb-4">
                    <div>
                      <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                        Client
                      </p>
                      <p className="mt-0.5 text-lg font-bold text-foreground">
                        {study.client}
                      </p>
                    </div>
                    {study.projectUrl && (
                      <a
                        href={study.projectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 border border-border bg-surface-muted px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-foreground transition-colors hover:border-primary hover:text-primary"
                      >
                        Live
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>

                  <h3 className="text-xl font-bold text-foreground">
                    {study.title}
                  </h3>

                  {/* Challenge / Solution */}
                  <div className="mt-5 space-y-3">
                    <div className="border-l-2 border-destructive bg-destructive/5 p-4">
                      <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-destructive">
                        Challenge
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-foreground/90">
                        {study.challenge}
                      </p>
                    </div>
                    <div className="border-l-2 border-primary bg-primary/5 p-4">
                      <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-primary">
                        What we built
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-foreground/90">
                        {study.solution}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Results */}
                <div className="mt-6 border-t border-border/80 pt-5">
                  <p className="mb-2.5 font-mono text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Measured Outcomes
                  </p>
                  <ul className="space-y-2">
                    {study.results.map((result) => (
                      <li
                        key={result}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-foreground"
                      >
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-primary" />
                        <span>{result}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5 border-t border-border/60 pt-4">
                    <Link
                      href="#teardown-request"
                      className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-primary hover:underline"
                    >
                      Request a similar workflow teardown
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          viewport={{ once: true }}
          whileInView={{ opacity: 1, y: 0 }}
          className="mt-14 text-center"
        >
          <p className="mb-6 text-muted-foreground">
            Want to see how this maps to your systems and constraints?
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Button asChild size="lg" className="px-8">
              <Link href={getPrimaryCtaHref()}>
                {siteContent.positioning.primaryCTA.label}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/case-studies">
                View all case studies
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
