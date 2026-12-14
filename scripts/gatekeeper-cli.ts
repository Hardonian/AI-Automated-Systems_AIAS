#!/usr/bin/env tsx
/**
 * @aias/gatekeeper CLI — Local-First Trace Risk Auditor & Policy Firewall Gate
 *
 * Usage:
 *   pnpm gatekeeper:audit <path-to-trace.json> [--fail-on=CRITICAL|HIGH]
 *   pnpm gatekeeper:audit --sample
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { auditTracePayload, TRACE_PRESETS } from "../lib/utils/trace-auditor";

const args = process.argv.slice(2);
const useSample = args.includes("--sample") || args.length === 0;
const failOnArg =
  args.find((a) => a.startsWith("--fail-on="))?.split("=")[1] ?? "CRITICAL";
const targetFile = args.find((a) => !a.startsWith("--"));

let rawPayload = "";
let sourceLabel = "";

if (useSample) {
  const sample = TRACE_PRESETS[0];
  rawPayload = sample?.payload ?? "{}";
  sourceLabel = `sample:${sample?.id ?? "risky-refund"}`;
} else if (targetFile) {
  const fullPath = resolve(process.cwd(), targetFile);
  rawPayload = readFileSync(fullPath, "utf8");
  sourceLabel = targetFile;
}

const result = auditTracePayload(rawPayload);

console.log(`\n@aias/gatekeeper audit — source: ${sourceLabel}`);
console.log(
  `Reliability Score: ${result.score}/100 [${result.tier}] | Keys parsed: ${result.detectedKeys.length}\n`,
);

if (!result.validJson) {
  console.error(`ERROR: ${result.parseError}`);
  process.exit(1);
}

for (const finding of result.findings) {
  console.log(`[${finding.severity}] ${finding.control}`);
  console.log(`  Summary: ${finding.summary}`);
  if (finding.severity !== "PASS") {
    console.log(`  Fix:     ${finding.remediation}`);
  }
}

const hasCritical = result.findings.some((f) => f.severity === "CRITICAL");
const hasHigh = result.findings.some((f) => f.severity === "HIGH");

if (
  !useSample &&
  ((failOnArg === "CRITICAL" && hasCritical) ||
    (failOnArg === "HIGH" && (hasCritical || hasHigh)))
) {
  console.error(
    `\nGatekeeper CI check FAILED (--fail-on=${failOnArg} threshold breached).`,
  );
  process.exit(1);
}

console.log("\nGatekeeper audit complete.");
