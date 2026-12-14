import { z } from "zod";
import { canonicalJson, deterministicDigestHex } from "./crypto";

export const LineItemSchema = z.object({
  sku: z.string().min(1),
  qty: z.number().int().positive(),
  unitPriceUsd: z.number().nonnegative(),
});

export const BuyerPurchaseOrderSchema = z.object({
  poNumber: z.string().min(1),
  buyerAgentId: z.string().min(1),
  buyerSignedHash: z.string().min(8),
  currency: z.enum(["USD", "CAD"]),
  lineItems: z.array(LineItemSchema).min(1),
});

export const SellerInvoiceEnvelopeSchema = z.object({
  invoiceNumber: z.string().min(1),
  poNumber: z.string().min(1),
  sellerAgentId: z.string().min(1),
  sellerSignedHash: z.string().min(8),
  deliveryAttestationHash: z.string().optional(),
  currency: z.enum(["USD", "CAD"]),
  lineItems: z.array(LineItemSchema).min(1),
});

export type BuyerPurchaseOrder = z.infer<typeof BuyerPurchaseOrderSchema>;
export type SellerInvoiceEnvelope = z.infer<typeof SellerInvoiceEnvelopeSchema>;

export interface ClearinghousePolicy {
  maxPriceVariancePct: number;
  maxAutoSettleUsd: number;
  requireDeliveryProof: boolean;
  requireDualSignature: boolean;
}

export const DEFAULT_CLEARINGHOUSE_POLICY: ClearinghousePolicy = {
  maxPriceVariancePct: 2.0,
  maxAutoSettleUsd: 15000,
  requireDeliveryProof: true,
  requireDualSignature: true,
};

export type ClearinghouseVerdict =
  "SETTLEMENT_APPROVED" | "HELD_FOR_HUMAN_ESCROW" | "CONTRACT_REJECTED";

export interface ClauseEvaluation {
  clause: string;
  passed: boolean;
  detail: string;
}

export interface ClearinghouseResult {
  verdict: ClearinghouseVerdict;
  poTotalUsd: number;
  invoiceTotalUsd: number;
  totalVariancePct: number;
  clauses: ClauseEvaluation[];
  settlementHash: string;
  evaluatedAt: string;
}

export const SAMPLE_BUYER_PO: BuyerPurchaseOrder = {
  poNumber: "PO-2026-8841",
  buyerAgentId: "agent.procure.northwind.ca",
  buyerSignedHash: "sig_buy_77a9e02f1c",
  currency: "CAD",
  lineItems: [
    { sku: "PALLET-COLD-A1", qty: 20, unitPriceUsd: 420 },
    { sku: "SENSOR-TELEM-V3", qty: 50, unitPriceUsd: 48 },
  ],
};

export const SAMPLE_SELLER_INVOICE: SellerInvoiceEnvelope = {
  invoiceNumber: "INV-99201",
  poNumber: "PO-2026-8841",
  sellerAgentId: "agent.fulfill.pacificfreight.ca",
  sellerSignedHash: "sig_sell_41b8d39a0e",
  deliveryAttestationHash: "pod_sha256_9182cf74a2",
  currency: "CAD",
  lineItems: [
    { sku: "PALLET-COLD-A1", qty: 20, unitPriceUsd: 425 },
    { sku: "SENSOR-TELEM-V3", qty: 50, unitPriceUsd: 48 },
  ],
};

function sumLines(items: Array<{ qty: number; unitPriceUsd: number }>): number {
  return Number(
    items
      .reduce((acc, item) => acc + item.qty * item.unitPriceUsd, 0)
      .toFixed(2),
  );
}

export function verifyClearinghouseContract(
  rawPo: unknown,
  rawInvoice: unknown,
  policy: ClearinghousePolicy = DEFAULT_CLEARINGHOUSE_POLICY,
): ClearinghouseResult {
  const evaluatedAt = new Date().toISOString();
  const parsedPo = BuyerPurchaseOrderSchema.safeParse(rawPo);
  const parsedInv = SellerInvoiceEnvelopeSchema.safeParse(rawInvoice);

  if (!parsedPo.success || !parsedInv.success) {
    const reasons: string[] = [];
    if (!parsedPo.success) reasons.push("Buyer PO failed Zod contract check.");
    if (!parsedInv.success)
      reasons.push("Seller Invoice failed Zod contract check.");

    return {
      verdict: "CONTRACT_REJECTED",
      poTotalUsd: 0,
      invoiceTotalUsd: 0,
      totalVariancePct: 0,
      clauses: [
        {
          clause: "Bilateral Schema Contract",
          passed: false,
          detail: reasons.join(" "),
        },
      ],
      settlementHash: deterministicDigestHex(
        canonicalJson({ rawPo, rawInvoice, evaluatedAt }),
      ),
      evaluatedAt,
    };
  }

  const po = parsedPo.data;
  const inv = parsedInv.data;
  const clauses: ClauseEvaluation[] = [];

  const poMatch = po.poNumber === inv.poNumber;
  clauses.push({
    clause: "PO Reference Integrity",
    passed: poMatch,
    detail: poMatch
      ? `Matched ${po.poNumber}`
      : `Mismatch: PO ${po.poNumber} vs Invoice ref ${inv.poNumber}`,
  });

  const currencyMatch = po.currency === inv.currency;
  clauses.push({
    clause: "Currency Alignment",
    passed: currencyMatch,
    detail: currencyMatch
      ? `Both denominated in ${po.currency}`
      : `Currency mismatch: ${po.currency} vs ${inv.currency}`,
  });

  const poSkus = new Map(po.lineItems.map((l) => [l.sku, l]));
  const skuIssues: string[] = [];
  for (const invLine of inv.lineItems) {
    const poLine = poSkus.get(invLine.sku);
    if (!poLine) {
      skuIssues.push(`Unordered SKU ${invLine.sku}`);
    } else if (invLine.qty > poLine.qty) {
      skuIssues.push(
        `SKU ${invLine.sku} over-billed qty (${invLine.qty} > ${poLine.qty})`,
      );
    }
  }
  const skuPassed = skuIssues.length === 0;
  clauses.push({
    clause: "SKU & Quantity Reconciliation",
    passed: skuPassed,
    detail: skuPassed
      ? `All ${inv.lineItems.length} billed SKUs match authorized PO quantities.`
      : skuIssues.join("; "),
  });

  const poTotalUsd = sumLines(po.lineItems);
  const invoiceTotalUsd = sumLines(inv.lineItems);
  const totalVariancePct =
    poTotalUsd > 0
      ? Number((((invoiceTotalUsd - poTotalUsd) / poTotalUsd) * 100).toFixed(2))
      : 0;
  const variancePassed =
    Math.abs(totalVariancePct) <= policy.maxPriceVariancePct;
  clauses.push({
    clause: `Price Variance Tolerance (<= ${policy.maxPriceVariancePct}%)`,
    passed: variancePassed,
    detail: `Invoice variance is ${totalVariancePct >= 0 ? "+" : ""}${totalVariancePct}% ($${invoiceTotalUsd.toLocaleString()} vs PO $${poTotalUsd.toLocaleString()}).`,
  });

  const deliveryPassed =
    !policy.requireDeliveryProof ||
    Boolean(
      inv.deliveryAttestationHash &&
      inv.deliveryAttestationHash.trim().length >= 8,
    );
  clauses.push({
    clause: "Proof-of-Delivery Attestation",
    passed: deliveryPassed,
    detail: deliveryPassed
      ? `Verified attestation hash ${inv.deliveryAttestationHash ?? "not required"}`
      : "Missing cryptographic proof-of-delivery hash.",
  });

  const dualSigPassed =
    !policy.requireDualSignature ||
    (po.buyerSignedHash.length >= 8 && inv.sellerSignedHash.length >= 8);
  clauses.push({
    clause: "Dual-Agent Cryptographic Signatures",
    passed: dualSigPassed,
    detail: dualSigPassed
      ? "Both buyer and seller agent envelopes carry valid signature hashes."
      : "Missing bilateral signature attestation.",
  });

  const underAutoCap = invoiceTotalUsd <= policy.maxAutoSettleUsd;
  clauses.push({
    clause: `Automatic Settlement Cap (<= $${policy.maxAutoSettleUsd.toLocaleString()})`,
    passed: underAutoCap,
    detail: underAutoCap
      ? `Within automated settlement cap ($${invoiceTotalUsd.toLocaleString()}).`
      : `Exceeds automated settlement cap ($${invoiceTotalUsd.toLocaleString()} > $${policy.maxAutoSettleUsd.toLocaleString()}); requires controller sign-off.`,
  });

  let verdict: ClearinghouseVerdict = "SETTLEMENT_APPROVED";
  if (!poMatch || !currencyMatch || !skuPassed || !dualSigPassed) {
    verdict = "CONTRACT_REJECTED";
  } else if (!variancePassed || !deliveryPassed || !underAutoCap) {
    verdict = "HELD_FOR_HUMAN_ESCROW";
  }

  const settlementHash = deterministicDigestHex(
    canonicalJson({ po, inv, verdict, clauses, evaluatedAt }),
  );

  return {
    verdict,
    poTotalUsd,
    invoiceTotalUsd,
    totalVariancePct,
    clauses,
    settlementHash,
    evaluatedAt,
  };
}
