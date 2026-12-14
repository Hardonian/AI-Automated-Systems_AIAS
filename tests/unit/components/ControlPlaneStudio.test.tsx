import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ControlPlaneStudio } from "../../../components/tools/control-plane-studio";
import * as clientEngines from "../../../lib/utils/client-engines";

const mockPush = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

describe("ControlPlaneStudio", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  it("executes live firewall test cases, switches across all 5 modules, and syncs dossier to intake", async () => {
    const user = userEvent.setup();
    const writeSpy = vi.spyOn(clientEngines, "writeWorkspaceNotes");

    render(<ControlPlaneStudio />);

    // Tab 1: Fire prompt-injected refund and verify BLOCK_POLICY receipt
    await user.click(
      screen.getByRole("button", { name: /Prompt-Injected Refund/i }),
    );
    expect(screen.getByText("BLOCK_POLICY")).toBeInTheDocument();

    // Firing same test case a second time triggers idempotency deduplication
    await user.click(
      screen.getByRole("button", { name: /Prompt-Injected Refund/i }),
    );
    expect(screen.getByText("DEDUPLICATED")).toBeInTheDocument();

    // Tab 2: Flight Recorder
    await user.click(screen.getByRole("tab", { name: /Flight Recorder/i }));
    expect(
      screen.getByText(/Replay Historical Traces Against Your Current Policy/i),
    ).toBeInTheDocument();

    // Tab 3: Sovereign Model Arbitrage
    await user.click(screen.getByRole("tab", { name: /Model Arbitrage/i }));
    expect(screen.getByText(/Annual Savings Unlocked/i)).toBeInTheDocument();

    // Tab 4: B2B Agent Clearinghouse
    await user.click(screen.getByRole("tab", { name: /B2B Clearinghouse/i }));
    expect(screen.getByText("SETTLEMENT_APPROVED")).toBeInTheDocument();

    // Tab 5: Warranted Assurance & Intake Handoff
    await user.click(screen.getByRole("tab", { name: /Warranted Assurance/i }));
    expect(
      screen.getByText(/Warranted AI Assurance Scorecard/i),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", {
        name: /Send Complete Spec to AIAS Intake/i,
      }),
    );
    expect(writeSpy).toHaveBeenCalledTimes(1);
    expect(mockPush).toHaveBeenCalledWith("/contact");
  });
});
