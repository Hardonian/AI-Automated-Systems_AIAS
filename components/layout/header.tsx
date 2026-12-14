"use client";

import { ChevronDown } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";

import { MobileNav } from "@/components/layout/mobile-nav";
import { Button } from "@/components/ui/button";
import { getPrimaryCtaHref, siteContent } from "@/src/content/site";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const CommandPalette = dynamic(
  () =>
    import("@/components/layout/command-palette").then(
      (module) => module.CommandPalette,
    ),
  { ssr: false },
);
const SoundToggle = dynamic(
  () =>
    import("@/components/layout/sound-toggle").then(
      (module) => module.SoundToggle,
    ),
  { ssr: false },
);
const SprintAvailabilityHUD = dynamic(
  () =>
    import("@/components/layout/sprint-availability-hud").then(
      (module) => module.SprintAvailabilityHUD,
    ),
  { ssr: false },
);
const ThemeToggle = dynamic(
  () =>
    import("@/components/theme-toggle").then((module) => module.ThemeToggle),
  { ssr: false },
);

const RESOURCE_GROUPS = [
  {
    category: "Quick Tools & Simulators",
    items: [
      { label: "Tools Hub", href: "/tools" },
      { label: "AI Clarity Diagnostic", href: "/diagnostic" },
      { label: "Policy Studio", href: "/tools/policy-studio" },
      { label: "ROI Calculator", href: "/roi-calculator" },
      { label: "Readiness Scorecard", href: "/readiness-checklist" },
      { label: "Automation Simulator", href: "/automation-demo" },
      { label: "Workflow Builder", href: "/workflows" },
    ],
  },
  {
    category: "Consultancy & Catalog",
    items: [
      { label: "Hire Us to Build", href: "/hire" },
      { label: "Product Catalog", href: "/catalog" },
      { label: "Blueprints Library", href: "/blueprints" },
      { label: "Systems Framework", href: "/framework" },
      { label: "Build Log", href: "/build-log" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  {
    category: "Live Lab",
    items: [
      { label: "★ Free AI Lab Audit", href: "/audit" },
      {
        label: "GPU Compute API",
        href: "https://compute.aiautomatedsystems.ca",
      },
      {
        label: "Private Inference",
        href: "https://api.aiautomatedsystems.ca/p/private-inference-access",
      },
    ],
  },
];

export function Header() {
  return (
    <header
      className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-xl"
      data-testid="header-nav-cluster"
      role="banner"
    >
      <div className="container flex h-16 items-center justify-between px-4 xl:max-w-none">
        <div>
          <Link
            aria-label="AI Automated Systems - Home"
            className="group flex items-center gap-3 text-lg font-black uppercase tracking-[0.16em] text-foreground hover:text-primary md:text-xl"
            href="/"
          >
            <span className="flex h-8 w-8 items-center justify-center border border-primary/40 bg-primary/10 font-mono text-[10px] font-bold text-primary transition-colors group-hover:border-primary">
              {"AI/"}
            </span>
            <span>AIAS</span>
          </Link>
        </div>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-3 xl:flex 2xl:gap-4"
          data-testid="header-primary-nav"
        >
          {siteContent.navigation.primary.map((item) => (
            <div key={item.href}>
              <Link
                aria-label={`Navigate to ${item.label}`}
                className="group relative flex items-center justify-center whitespace-nowrap font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground transition-colors hover:text-primary 2xl:text-sm 2xl:tracking-widest"
                href={item.href}
              >
                {item.label}
              </Link>
            </div>
          ))}

          {/* Resources & Tools Dropdown */}
          <div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="group flex items-center gap-1 whitespace-nowrap font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground transition-colors hover:text-primary focus:outline-none cursor-pointer 2xl:text-sm 2xl:tracking-widest">
                  RESOURCES
                  <ChevronDown className="h-3.5 w-3.5 transition-transform group-data-[state=open]:rotate-180" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="mt-2 w-80 rounded-none border-2 border-border bg-background p-2 shadow-card"
              >
                {RESOURCE_GROUPS.map((group, gIdx) => (
                  <div key={group.category}>
                    {gIdx > 0 && (
                      <DropdownMenuSeparator className="my-1.5 border-border" />
                    )}
                    <DropdownMenuLabel className="px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      {group.category}
                    </DropdownMenuLabel>
                    <div className="grid grid-cols-2 gap-1">
                      {group.items.map((item) => (
                        <DropdownMenuItem
                          key={item.href}
                          asChild
                          className="rounded-none font-mono focus:bg-primary focus:text-primary-foreground cursor-pointer"
                        >
                          <Link
                            href={item.href}
                            className="block w-full px-2.5 py-1.5 text-xs font-bold uppercase tracking-wider text-foreground transition-colors hover:text-primary-foreground"
                          >
                            {item.label}
                          </Link>
                        </DropdownMenuItem>
                      ))}
                    </div>
                  </div>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Command Palette Search Trigger */}
          <CommandPalette />

          {/* Primary CTA */}
          <div>
            <Button
              asChild
              className="rounded-none border-2 border-primary bg-primary px-5 font-mono text-xs font-bold uppercase tracking-widest text-primary-foreground shadow-card transition-all hover:-translate-y-0.5 hover:shadow-lg"
              size="sm"
            >
              <Link
                aria-label={siteContent.positioning.primaryCTA.label}
                href={getPrimaryCtaHref()}
              >
                {siteContent.positioning.primaryCTA.label}
              </Link>
            </Button>
          </div>

          <SoundToggle />
          <SprintAvailabilityHUD />
          <ThemeToggle />
        </nav>

        <div className="flex items-center gap-2 xl:hidden">
          <CommandPalette />
          <SoundToggle className="px-2" />
          <ThemeToggle />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
