import { expect, test } from "@playwright/test";

test.describe("Gatekeeper Control Plane Studio & Trace Auditor", () => {
  test("Gatekeeper studio renders all 5 interactive modules without errors", async ({
    page,
  }) => {
    await page.goto("/gatekeeper");
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Deterministic Control Plane for Production AI/i,
      }),
    ).toBeVisible();

    await page.getByRole("button", { name: /Prompt-Injected Refund/i }).click();
    await expect(page.getByText("BLOCK_POLICY")).toBeVisible();

    await page.getByRole("tab", { name: /Flight Recorder/i }).click();
    await expect(page.getByText("VERIFIED INTACT")).toBeVisible();

    await page
      .getByRole("button", { name: /Simulate Post-Hoc Tampering/i })
      .click();
    await expect(page.getByText("TAMPER DETECTED")).toBeVisible();

    await page.getByRole("tab", { name: /Model Arbitrage/i }).click();
    await expect(page.getByText(/Annual Savings Unlocked/i)).toBeVisible();

    await page.getByRole("tab", { name: /B2B Clearinghouse/i }).click();
    await expect(page.getByText("SETTLEMENT_APPROVED")).toBeVisible();

    await page.getByRole("tab", { name: /Warranted Assurance/i }).click();
    await expect(
      page.getByText(/Warranted AI Assurance Scorecard/i),
    ).toBeVisible();
  });

  test("Tools hub renders local Trace Risk Auditor and scans presets", async ({
    page,
  }) => {
    await page.goto("/tools");
    await expect(
      page.getByRole("heading", {
        name: /Bring-Your-Own-Payload Trace Risk Auditor/i,
      }),
    ).toBeVisible();

    await page.getByRole("button", { name: /AIAS Governed Envelope/i }).click();
    await expect(page.getByText("HARDENED")).toBeVisible();
  });
});
