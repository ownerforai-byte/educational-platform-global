#!/usr/bin/env node
/**
 * Governance ledger — appends every state transition for every submission
 * to orchestration/audit/ledger.jsonl and enforces the approval rules:
 *   1. Only subq-supervisor may record APPROVED or INTEGRATED.
 *   2. No agent may approve a submission it generated.
 *   3. A REJECTED submission cannot advance without an explicit reset.
 *
 * Usage:
 *   node orchestration/governance/ledger.mjs transition <submissionId> <state> <actor> [note]
 *   node orchestration/governance/ledger.mjs reset <submissionId> <actor>
 *   node orchestration/governance/ledger.mjs list [state]
 */
import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const LEDGER_DIR = join(ROOT, "orchestration/audit");
const LEDGER = join(LEDGER_DIR, "ledger.jsonl");

const STATES = [
  "PENDING", "ASSIGNED", "GENERATING", "GENERATED", "VALIDATING",
  "REVISION_REQUIRED", "APPROVED", "REJECTED", "INTEGRATED", "VERIFIED", "BLOCKED",
];
const APPROVERS = new Set(["subq-supervisor"]);

function currentStates() {
  const map = new Map();
  if (!existsSync(LEDGER)) return map;
  for (const line of readFileSync(LEDGER, "utf8").split("\n")) {
    if (!line.trim()) continue;
    const rec = JSON.parse(line);
    map.set(rec.submissionId, rec);
  }
  return map;
}

function record(submissionId, nextState, actor, note) {
  mkdirSync(LEDGER_DIR, { recursive: true });
  const entry = { submissionId, state: nextState, actor, note, at: new Date().toISOString() };
  appendFileSync(LEDGER, JSON.stringify(entry) + "\n");
  return entry;
}

function transition(submissionId, nextState, actor, note = "") {
  if (!STATES.includes(nextState)) throw new Error(`invalid state: ${nextState}`);
  const states = currentStates();
  const prior = states.get(submissionId);
  const priorState = prior ? prior.state : "PENDING";
  const priorActor = prior ? prior.actor : null;

  if (APPROVERS.has(nextState) || nextState === "INTEGRATED") {
    if (!APPROVERS.has(actor)) {
      throw new Error(`only subq-supervisor may record ${nextState} (actor=${actor})`);
    }
    if (priorActor === actor && priorState !== nextState) {
      throw new Error(`agent cannot approve its own submission (${actor} generated ${submissionId})`);
    }
    if (priorActor && priorActor !== actor && !note.includes("attested-by:")) {
      throw new Error(`supervisor approval of ${priorActor}'s work requires note "attested-by: <reviewer>"`);
    }
    if (priorState === "REJECTED") {
      throw new Error(`${submissionId} was REJECTED; use 'reset' to reopen it`);
    }
  }

  const entry = record(submissionId, nextState, actor, note);
  console.log(`${submissionId}: ${priorState} -> ${nextState} (${actor})`);
  return entry;
}

function reset(submissionId, actor) {
  if (!APPROVERS.has(actor)) throw new Error(`only subq-supervisor may reset (actor=${actor})`);
  const entry = record(submissionId, "PENDING", actor, "reset-by: " + actor);
  console.log(`${submissionId} reset to PENDING by ${actor}`);
  return entry;
}

function list(state) {
  if (!existsSync(LEDGER)) {
    console.log("(empty ledger)");
    return;
  }
  for (const line of readFileSync(LEDGER, "utf8").split("\n")) {
    if (!line.trim()) continue;
    const rec = JSON.parse(line);
    if (!state || rec.state === state) {
      console.log(`${rec.at} ${rec.submissionId} ${rec.state} ${rec.actor}${rec.note ? " — " + rec.note : ""}`);
    }
  }
}

const [cmd, ...args] = process.argv.slice(2);
if (cmd === "transition") transition(args[0], args[1], args[2], args.slice(3).join(" "));
else if (cmd === "reset") reset(args[0], args[1]);
else if (cmd === "list") list(args[0]);
else {
  console.error("usage: ledger.mjs transition <id> <state> <actor> [note] | reset <id> <actor> | list [state]");
  process.exit(2);
}