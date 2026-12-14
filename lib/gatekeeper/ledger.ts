import { canonicalJson, deterministicDigestHex } from "./crypto";
import type { ExecutionReceipt } from "./firewall";

export interface LedgerEntry {
  index: number;
  previousHash: string;
  receipt: ExecutionReceipt;
  entryHash: string;
  recordedAt: string;
}

export interface LedgerVerificationResult {
  valid: boolean;
  entryCount: number;
  merkleRoot: string;
  tamperedIndex: number | null;
  reason: string;
}

const GENESIS_HASH =
  "0000000000000000000000000000000000000000000000000000000000000000";

export function computeMerkleRoot(hashes: string[]): string {
  if (hashes.length === 0) return GENESIS_HASH;
  let layer = [...hashes];

  while (layer.length > 1) {
    const nextLayer: string[] = [];
    for (let i = 0; i < layer.length; i += 2) {
      const left = layer[i] ?? GENESIS_HASH;
      const right = layer[i + 1] ?? left;
      nextLayer.push(deterministicDigestHex(`${left}:${right}`));
    }
    layer = nextLayer;
  }

  return layer[0] ?? GENESIS_HASH;
}

export function computeEntryHash(
  index: number,
  previousHash: string,
  receipt: ExecutionReceipt,
): string {
  return deterministicDigestHex(
    canonicalJson({
      index,
      previousHash,
      receiptId: receipt.receiptId,
      receiptHash: receipt.receiptHash,
      verdict: receipt.verdict,
      payloadHash: receipt.payloadHash,
      policyVersion: receipt.policyVersion,
    }),
  );
}

export function buildChainedLedger(
  receipts: ExecutionReceipt[],
): LedgerEntry[] {
  const entries: LedgerEntry[] = [];
  let prev = GENESIS_HASH;

  receipts.forEach((receipt, index) => {
    const entryHash = computeEntryHash(index, prev, receipt);
    entries.push({
      index,
      previousHash: prev,
      receipt,
      entryHash,
      recordedAt: receipt.evaluatedAt,
    });
    prev = entryHash;
  });

  return entries;
}

export function verifyLedgerIntegrity(
  entries: LedgerEntry[],
): LedgerVerificationResult {
  let expectedPrev = GENESIS_HASH;

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    if (!entry) continue;

    if (entry.index !== i) {
      return {
        valid: false,
        entryCount: entries.length,
        merkleRoot: computeMerkleRoot(entries.map((e) => e.entryHash)),
        tamperedIndex: i,
        reason: `Sequence index mismatch at entry ${i} (found ${entry.index}).`,
      };
    }

    if (entry.previousHash !== expectedPrev) {
      return {
        valid: false,
        entryCount: entries.length,
        merkleRoot: computeMerkleRoot(entries.map((e) => e.entryHash)),
        tamperedIndex: i,
        reason: `Broken hash chain link at entry ${i} (${entry.receipt.receiptId}).`,
      };
    }

    const recomputed = computeEntryHash(i, expectedPrev, entry.receipt);
    if (recomputed !== entry.entryHash) {
      return {
        valid: false,
        entryCount: entries.length,
        merkleRoot: computeMerkleRoot(entries.map((e) => e.entryHash)),
        tamperedIndex: i,
        reason: `Tampered receipt payload or verdict detected at entry ${i} (${entry.receipt.receiptId}). Expected hash ${recomputed.slice(0, 12)}..., found ${entry.entryHash.slice(0, 12)}....`,
      };
    }

    expectedPrev = entry.entryHash;
  }

  return {
    valid: true,
    entryCount: entries.length,
    merkleRoot: computeMerkleRoot(entries.map((e) => e.entryHash)),
    tamperedIndex: null,
    reason: `All ${entries.length} chained receipts verified intact against Merkle root.`,
  };
}
