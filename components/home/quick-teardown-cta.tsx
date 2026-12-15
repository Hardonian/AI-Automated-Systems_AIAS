"use client";

import { useState } from "react";
import { ArrowUpRight, Mail, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { writeWorkspaceNotes } from "@/lib/utils/client-engines";
import { siteContent } from "@/src/content/site";

export function QuickTeardownCta() {
  const [bottleneck, setBottleneck] = useState("");
  const { principal, contact } = siteContent;

  const trimmed = bottleneck.trim();
  const mailtoSubject = encodeURIComponent(
    "Free 3-Min Workflow Teardown Request",
  );
  const mailtoBody = encodeURIComponent(
    [
      "Hi Scott,",
      "",
      "Here is the main operational workflow slowing our team down:",
      trimmed || "[Describe your bottleneck in 1-2 sentences here]",
      "",
      "Please send back a brief plain-English breakdown of whether it is worth automating and what guardrails it would need.",
      "(No sensitive or confidential records attached.)",
    ].join("\n"),
  );

  const mailtoHref = `mailto:${principal.directEmail}?cc=${contact.email}&subject=${mailtoSubject}&body=${mailtoBody}`;

  const handlePrepare = () => {
    if (trimmed) {
      writeWorkspaceNotes(
        `Objective: Free 24h workflow teardown request.\nBottleneck: ${trimmed}`,
      );
    }
  };

  return (
    <section
      aria-labelledby="teardown-heading"
      className="border-b border-border bg-surface/60 py-16 md:py-20"
      id="teardown-request"
    >
      <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="border-2 border-primary/60 bg-card p-6 shadow-card md:p-10">
          <div className="inline-flex items-center gap-2 border border-primary/40 bg-primary/10 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Zero-Friction First Step • No 12-Field Form</span>
          </div>

          <h2
            id="teardown-heading"
            className="mt-4 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl"
          >
            Tell Me the #1 Manual Workflow Driving Your Team Crazy
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Describe the bottleneck in one sentence—no confidential data needed.
            Scott will reply within 1 business day with a plain-English
            teardown: whether it’s worth automating, what safety caps it needs,
            and rough payback math. Free, zero obligation.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <label htmlFor="quick-bottleneck-input" className="sr-only">
              Describe your workflow bottleneck in one sentence
            </label>
            <input
              id="quick-bottleneck-input"
              type="text"
              value={bottleneck}
              onChange={(e) => setBottleneck(e.target.value)}
              placeholder="e.g., Ops spends 15 hrs/week matching supplier PDFs to NetSuite POs..."
              className="flex-1 border-2 border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
            <Button
              asChild
              size="lg"
              onClick={handlePrepare}
              className="rounded-none border-2 border-primary bg-primary px-6 font-mono text-xs font-bold uppercase tracking-wider text-primary-foreground shadow-card hover:-translate-y-0.5"
            >
              <a href={mailtoHref}>
                <Mail className="mr-2 h-4 w-4" aria-hidden="true" />
                Send for Free Teardown
                <ArrowUpRight className="ml-1.5 h-4 w-4" aria-hidden="true" />
              </a>
            </Button>
          </div>

          <p className="mt-3 text-xs text-muted-foreground">
            Opens your email client addressed directly to{" "}
            <span className="font-mono text-foreground">
              {principal.directEmail}
            </span>{" "}
            (or{" "}
            <a
              href={principal.bookingHref}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary underline underline-offset-4"
            >
              book a live 20-minute slot on Calendly
            </a>
            ).
          </p>
        </div>
      </div>
    </section>
  );
}
