#!/usr/bin/env node
/**
 * Self-test for the governance ledger's approval gate.
 * Exits non-zero if any rule is broken. Run from the repo root:
 *   node orchestration/tests/governance-gate.test.mjs
 */
import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const LEDGER = join(ROOT, "orchestration/audit/ledger.jsonl");
const LEDGER_CLI = join(ROOT, "orchestration/governance/ledger.mjs");

let failures = 0;
function check(name, fn) {
  try {
    fn();
    console.log(`PASS ${name}`);
  } catch (e) {
    failures++;
    console.log(`FAIL ${name}: ${e.message}`);
  }
}

function run(args, expectFail = false) {
  try {
    execFileSync(process.execPath, [LEDGER_CLI, ...args], { stdio: "pipe" });
    if (expectFail) throw new Error("expected failure, got success");
  } catch (e) {
    if (!expectFail) throw new Error(e.stderr?.toString().split("\n")[0] || e.message);
  }
}

rmSync(LEDGER, { force: true });

check("worker cannot approve its own submission", () => {
  run(["transition", "s1", "GENERATED", "subq-worker"]);
  run(["transition", "s1", "APPROVED", "subq-worker"], true);
});

check("non-supervisor cannot approve at all", () => {
  run(["transition", "s2", "GENERATED", "subq-worker"]);
  run(["transition", "s2", "APPROVED", "nvidia-free"], true);
  run(["transition", "s2", "APPROVED", "glm-free"], true);
});

check("supervisor approval of worker work requires attestation", () => {
  run(["transition", "s3", "GENERATED", "subq-worker"]);
  run(["transition", "s3", "APPROVED", "subq-supervisor"], true);
  run(["transition", "s3", "APPROVED", "subq-supervisor", "attested-by: reviewer"]);
});

check("rejected submission cannot advance without reset", () => {
  run(["transition", "s4", "GENERATED", "subq-worker"]);
  run(["transition", "s4", "REJECTED", "subq-supervisor", "attested-by: reviewer"]);
  run(["transition", "s4", "APPROVED", "subq-supervisor", "attested-by: reviewer"], true);
  run(["reset", "s4", "subq-supervisor"]);
});

check("invalid state rejected", () => {
  run(["transition", "s5", "SHIPPED", "subq-worker"], true);
});

rmSync(LEDGER, { force: true });
if (failures) {
  console.error(`\n${failures} gate check(s) FAILED`);
  process.exit(1);
}
console.log("\nall governance gate checks passed");