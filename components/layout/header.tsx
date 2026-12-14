"use client";

import { ChevronDown } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";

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
const ThemeToggle = dynamic(
  () =>
    import("@/components/theme-toggle").then((module) => module.ThemeToggle),
  { ssr: false },
);

const RESOURCE_GROUPS = [
  {
    category: "Platform & Diagnostics",
    items: [
      { label: "Gatekeeper Studio", href: "/gatekeeper" },
      { label: "Trace Risk Auditor", href: "/tools#trace-risk-auditor" },
      { label: "AI Clarity Diagnostic", href: "/diagnostic" },
      { label: "ROI Calculator", href: "/roi-calculator" },
      { label: "Policy Studio", href: "/tools/policy-studio" },
      { label: "Readiness Scorecard", href: "/readiness-checklist" },
    ],
  },
  {
    category: "Engage & Architecture",
    items: [
      { label: "Hire AIAS to Build", href: "/hire" },
      { label: "Contact / Intake", href: "/contact" },
      { label: "Systems Framework", href: "/framework" },
      { label: "Modules Catalog", href: "/catalog" },
      { label: "Blueprints Library", href: "/blueprints" },
      { label: "Engineering Blog", href: "/blog" },
    ],
  },
  {
    category: "Company & Governance",
    items: [
      { label: "About AIAS", href: "/about" },
      { label: "Public Build Log", href: "/build-log" },
      { label: "Certification Path", href: "/certification" },
      { label: "FAQ", href: "/faq" },
    ],
  },
];

export function Header() {
  const pathname = usePathname();

  return (
    <header
      className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-xl"
      data-testid="header-nav-cluster"
      role="banner"
    >
      <div className="container flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div>
          <Link
            aria-label="AI Automated Systems - Home"
            className="group flex items-center gap-2.5 text-lg font-black uppercase tracking-[0.16em] text-foreground hover:text-primary md:text-xl"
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
          className="hidden items-center gap-5 lg:flex xl:gap-6"
          data-testid="header-primary-nav"
        >
          {siteContent.navigation.primary.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/" && pathname?.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                aria-current={isActive ? "page" : undefined}
                aria-label={`Navigate to ${item.label}`}
                className={`whitespace-nowrap border-b-2 py-1 font-mono text-xs font-bold uppercase tracking-wider transition-colors ${
                  isActive
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted-foreground hover:text-primary"
                }`}
                href={item.href}
              >
                {item.label}
              </Link>
            );
          })}

          {/* More / Resources Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="group flex items-center gap-1 whitespace-nowrap font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground transition-colors hover:text-primary focus:outline-none cursor-pointer"
              >
                MORE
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
                  <DropdownMenuLabel className="px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-primary">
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
                          className="block w-full px-2.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:text-primary-foreground"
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

          <div className="ml-2 flex items-center gap-2 border-l border-border pl-4">
            <CommandPalette />
            <ThemeToggle />
            <Button
              asChild
              className="rounded-none border-2 border-primary bg-primary px-4 font-mono text-xs font-bold uppercase tracking-wider text-primary-foreground shadow-card transition-all hover:-translate-y-0.5"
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
        </nav>

        <div className="flex items-center gap-2 lg:hidden">
          <CommandPalette />
          <ThemeToggle />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
