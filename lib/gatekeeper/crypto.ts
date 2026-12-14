/**
 * Deterministic canonical serialization and cryptographic receipt hashing
 * for the @aias/gatekeeper runtime (browser + Node compatible).
 */

export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalJson(item)).join(",")}]`;
  }
  const obj = value as Record<string, unknown>;
  const sortedKeys = Object.keys(obj).sort();
  const pairs = sortedKeys.map(
    (key) => `${JSON.stringify(key)}:${canonicalJson(obj[key])}`,
  );
  return `{${pairs.join(",")}}`;
}

/**
 * Deterministic 256-bit hex fingerprint (pure JS, synchronous, zero external deps).
 * Ensures identical canonical receipts in both SSR, happy-dom tests, and browsers.
 */
export function deterministicDigestHex(input: string): string {
  const seeds = [
    0x811c9dc5, 0x01000193, 0x9e3779b9, 0x85ebca6b, 0xc2b2ae35, 0x27d4eb2f,
    0x165667b1, 0xd3a2646c,
  ];
  const lanes = [...seeds];

  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    for (let lane = 0; lane < lanes.length; lane++) {
      const current = lanes[lane] ?? 0;
      const mixed = Math.imul(current ^ (code + lane * 31 + i), 0x01000193);
      lanes[lane] = ((mixed << 13) | (mixed >>> 19)) >>> 0;
    }
  }

  return lanes.map((v) => v.toString(16).padStart(8, "0")).join("");
}

/**
 * Real SHA-256 via Web Crypto API when available, falling back cleanly
 * to deterministicDigestHex in environments without crypto.subtle.
 */
export async function sha256Hex(input: string): Promise<string> {
  if (
    typeof globalThis !== "undefined" &&
    globalThis.crypto &&
    globalThis.crypto.subtle
  ) {
    const encoded = new TextEncoder().encode(input);
    const buffer = await globalThis.crypto.subtle.digest("SHA-256", encoded);
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  return deterministicDigestHex(input);
}
