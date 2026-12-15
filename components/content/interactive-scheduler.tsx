import { ArrowUpRight, Calendar, Mail } from "lucide-react";

import { SurfaceCard } from "@/components/ui/section-primitives";
import { siteContent } from "@/src/content/site";

export function InteractiveScheduler() {
  const { principal, contact } = siteContent;
  const teardownSubject = encodeURIComponent(
    "Free 3-Min Workflow Teardown / Strategy Request",
  );

  return (
    <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-2">
      <SurfaceCard className="flex flex-col justify-between border-2 border-primary bg-card p-8">
        <div>
          <span className="inline-flex items-center gap-2 border border-primary/40 bg-primary/10 px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-primary">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            Live Calendar • Calendly
          </span>
          <h2 className="mt-4 text-2xl font-extrabold text-foreground">
            Book a 20-Minute Working Session
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Meet directly with {principal.name} ({principal.role}) to walk
            through one operational bottleneck, check automation ROI, and map a
            safe next step. Real availability is managed directly on Calendly.
          </p>
        </div>

        <a
          className="mt-6 inline-flex min-h-11 items-center justify-center border-2 border-primary bg-primary px-5 py-3 font-mono text-xs font-bold uppercase tracking-widest text-primary-foreground shadow-card transition-transform hover:-translate-y-0.5"
          href={principal.bookingHref}
          rel="noopener noreferrer"
          target="_blank"
        >
          Open Calendly Availability
          <ArrowUpRight className="ml-2 h-4 w-4" aria-hidden="true" />
        </a>
      </SurfaceCard>

      <SurfaceCard className="flex flex-col justify-between border-2 border-border bg-card p-8">
        <div>
          <span className="inline-flex items-center gap-2 border border-border bg-surface-muted px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-foreground">
            <Mail className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            Async Option • 1 Business Day
          </span>
          <h2 className="mt-4 text-2xl font-extrabold text-foreground">
            Prefer Email? Request a Free Workflow Teardown
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Send 2–3 sentences describing the workflow slowing your team down
            (no sensitive or confidential records). You’ll receive a candid
            written breakdown and suggested scope within 1 business day.
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <a
            className="inline-flex min-h-11 flex-1 items-center justify-center border-2 border-border bg-background px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider text-foreground transition-colors hover:border-primary hover:text-primary"
            href={`mailto:${principal.directEmail}?cc=${contact.email}&subject=${teardownSubject}`}
          >
            Email Scott Directly
          </a>
          <a
            className="inline-flex min-h-11 flex-1 items-center justify-center border border-border bg-surface-muted px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
            href={`mailto:${contact.email}`}
          >
            Email Inquiries
          </a>
        </div>
      </SurfaceCard>
    </div>
  );
}
