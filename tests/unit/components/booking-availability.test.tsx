import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { InteractiveScheduler } from "@/components/content/interactive-scheduler";

describe("booking availability", () => {
  it("routes directly to Calendly and verified email links without fabricating local calendar slots", () => {
    render(<InteractiveScheduler />);
    expect(
      screen.getByRole("link", { name: /open calendly availability/i }),
    ).toHaveAttribute("href", "https://calendly.com/scottrmhardie");
    expect(
      screen.getByRole("link", { name: /email inquiries/i }),
    ).toHaveAttribute("href", "mailto:inquiries@aiautomatedsystems.ca");
    expect(screen.queryByRole("form")).not.toBeInTheDocument();
    expect(
      screen.queryByText(/available strategy slots/i),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /confirm.*session/i }),
    ).not.toBeInTheDocument();
  });
});
