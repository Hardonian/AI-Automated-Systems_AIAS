import Link from "next/link";
import {
  ArrowUpRight,
  Calendar,
  Github,
  Linkedin,
  Mail,
  MapPin,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { siteContent } from "@/src/content/site";

export function PrincipalTrustBand() {
  const { principal } = siteContent;

  return (
    <section
      aria-labelledby="principal-heading"
      className="border-b border-border bg-background py-16 md:py-20"
      id="principal"
    >
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="border-2 border-border bg-card p-6 shadow-card md:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            {/* Clean Architectural Monogram (No Headshot / Strictly Professional) */}
            <div className="flex flex-col items-start gap-4 lg:col-span-4">
              <div className="flex items-center gap-4">
                <div
                  aria-hidden="true"
                  className="flex h-16 w-16 shrink-0 items-center justify-center border-2 border-primary bg-primary/10 font-mono text-2xl font-black tracking-tight text-primary"
                >
                  {principal.initials}
                </div>
                <div>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
                    Principal-Led Practice
                  </p>
                  <h2
                    id="principal-heading"
                    className="mt-0.5 text-2xl font-extrabold tracking-tight text-foreground"
                  >
                    {principal.name}
                  </h2>
                  <p className="text-sm font-medium text-muted-foreground">
                    {principal.role}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 border border-border bg-background px-2.5 py-1 font-mono">
                  <MapPin
                    className="h-3.5 w-3.5 text-primary"
                    aria-hidden="true"
                  />
                  {principal.location}
                </span>
                <span className="inline-flex items-center gap-1.5 border border-border bg-background px-2.5 py-1 font-mono">
                  <ShieldCheck
                    className="h-3.5 w-3.5 text-success"
                    aria-hidden="true"
                  />
                  Direct Principal Delivery
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <a
                  href={principal.linkedinHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 border border-border bg-background px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  <Linkedin className="h-3.5 w-3.5" aria-hidden="true" />
                  LinkedIn
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </a>
                <a
                  href={principal.githubHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 border border-border bg-background px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  <Github className="h-3.5 w-3.5" aria-hidden="true" />
                  GitHub
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Accountability Commitment & Direct Contact */}
            <div className="space-y-5 border-t border-border pt-6 lg:col-span-8 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              <p className="text-base leading-relaxed text-foreground sm:text-lg">
                {principal.summary}
              </p>

              <div className="grid gap-3 sm:grid-cols-3">
                {principal.commitments.map((item) => (
                  <div
                    key={item.label}
                    className="border border-border bg-background p-3.5"
                  >
                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-primary">
                      {item.label}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  asChild
                  size="lg"
                  className="rounded-none border-2 border-primary bg-primary px-6 font-mono text-xs font-bold uppercase tracking-wider text-primary-foreground shadow-card hover:-translate-y-0.5"
                >
                  <a
                    href={principal.bookingHref}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Calendar className="mr-2 h-4 w-4" aria-hidden="true" />
                    Book 20-Min Session With Scott
                  </a>
                </Button>

                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="rounded-none border-2 border-border px-5 font-mono text-xs font-bold uppercase tracking-wider hover:border-primary hover:text-primary"
                >
                  <a
                    href={`mailto:${principal.directEmail}?cc=${siteContent.contact.email}&subject=${encodeURIComponent("AIAS Workflow Inquiry")}`}
                  >
                    <Mail className="mr-2 h-4 w-4" aria-hidden="true" />
                    {principal.directEmail}
                  </a>
                </Button>

                <Link
                  href="/about"
                  className="ml-auto font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-primary hover:underline"
                >
                  About AIAS →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
