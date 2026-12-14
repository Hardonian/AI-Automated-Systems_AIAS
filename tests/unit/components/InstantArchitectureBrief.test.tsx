import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { InstantArchitectureBrief } from "../../../components/home/instant-architecture-brief";
import * as clientEngines from "../../../lib/utils/client-engines";

const mockPush = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

describe("InstantArchitectureBrief", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  it("renders default bottleneck and updates live blueprint when switching bottleneck and governance", async () => {
    const user = userEvent.setup();
    render(<InstantArchitectureBrief />);

    expect(
      screen.getByRole("heading", { name: "Support & Ticket Triage" }),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /Invoice & Ops Reconciliation/i }),
    );
    expect(
      screen.getByRole("heading", { name: "Invoice & Ops Reconciliation" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Deterministic ERP Cross-Reference/i),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /Strict Human Approval/i }),
    );
    expect(screen.getAllByText("CHECKPOINT")).toHaveLength(2);
  });

  it("writes workspace notes and navigates to /contact when sending blueprint", async () => {
    const user = userEvent.setup();
    const writeSpy = vi.spyOn(clientEngines, "writeWorkspaceNotes");

    render(<InstantArchitectureBrief />);

    await user.click(
      screen.getByRole("button", {
        name: /Send Blueprint to Architecture Review/i,
      }),
    );

    expect(writeSpy).toHaveBeenCalledTimes(1);
    expect(writeSpy.mock.calls[0]?.[0]).toContain("Support & Ticket Triage");
    expect(mockPush).toHaveBeenCalledWith("/contact");
  });
});
