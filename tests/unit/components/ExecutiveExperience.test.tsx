import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { DualFluencyHero } from "../../../components/home/dual-fluency-hero";
import { ExecutiveExperience } from "../../../components/home/executive-experience";

describe("DualFluencyHero", () => {
  it("defaults to plain-English Executive View and toggles cleanly to Technical View", async () => {
    const user = userEvent.setup();
    render(
      <DualFluencyHero
        tagline="AI Systems That Ship — And Stay Running"
        primaryCtaLabel="Book a Diagnostic"
        primaryCtaHref="/book"
      />,
    );

    expect(
      screen.getByText(/AI That Saves Payroll Without Risking Your Business/i),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("tab", { name: /Technical View/i }),
    );
    expect(
      screen.getByText(/Deterministic AI Systems Consultancy/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Ingress Zod schema check/i),
    ).toBeInTheDocument();
  });
});

describe("ExecutiveExperience", () => {
  it("switches Without-vs-With AIAS crisis scenarios and 3-Gear Trust Dial interactively", async () => {
    const user = userEvent.setup();
    render(<ExecutiveExperience />);

    expect(screen.getByText("-$14,500 LOST")).toBeInTheDocument();
    expect(screen.getByText("$14,500 SAVED")).toBeInTheDocument();

    await user.click(
      screen.getByRole("tab", { name: /Duplicate \$8,200 Invoice/i }),
    );
    expect(screen.getByText("-$9,150 OVERPAID")).toBeInTheDocument();
    expect(screen.getByText("$9,150 PROTECTED")).toBeInTheDocument();

    await user.click(
      screen.getByRole("tab", { name: /Protected Autopilot/i }),
    );
    expect(screen.getByText(/Automated Busywork \(85%\)/i)).toBeInTheDocument();
  });
});
