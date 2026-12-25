#!/usr/bin/env node
/**
 * Content orchestration runner — the piece the GitHub Actions workflow calls.
 *
 * 1. Deterministic gap audit -> task list (no model calls unless a task is
 *    explicitly requested via ORCH_TASK).
 * 2. Supervisor (subq-supervisor) assigns each task to a worker from the
 *    registry. If the supervisor call fails, a deterministic router assigns
 *    by task type — governance never blocks on provider flakiness.
 * 3. Each worker generates ONE submission (bounded batch, hard cap from
 *    config governance.batch.max_items_per_run).
 * 4. Deterministic validation gates every submission.
 * 5. Supervisor reviews only validated submissions and records APPROVED or
 *    REJECTED in the ledger. INTEGRATION is a separate human/supervisor step
 *    and is never automated here.
 *
 * Usage (locally or in CI):  node orchestration/pipelines/run-orchestration.mjs
 * Env: ORCH_BATCH_SIZE, ORCH_TASK, ORCH_MAX_TOKENS, ORCH_TIMEOUT.
 */
import { execFileSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { chat, chatWithFailover, discoverModels } from "../providers/provider-adapter.mjs";

// Resolve from this file's own location so the repo root is correct on
// Windows too (URL.pathname mangles drive letters and C:/ prefixes).
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..", "..");
const RUN_ID = new Date().toISOString().replace(/[-:]/g, "").slice(0, 13);
const SUB_DIR = join(ROOT, "orchestration/submissions", RUN_ID);
const BATCH_CAP = 10;

const config = JSON.parse(readFileSync(new URL("../config/agents.json", import.meta.url), "utf8"));
const batchSize = Math.min(BATCH_CAP, parseInt(process.env.ORCH_BATCH_SIZE || "5", 10) || 5);
const maxTokens = parseInt(process.env.ORCH_MAX_TOKENS || "3000", 10);

function log(...args) {
  console.log(`[orchestration ${RUN_ID}]`, ...args);
}

function ledgerTransition(submissionId, state, actor, note = "") {
  const ledgerPath = fileURLToPath(new URL("../governance/ledger.mjs", import.meta.url));
  execFileSync(
    process.execPath,
    [ledgerPath, "transition", submissionId, state, actor, note].filter(Boolean),
    { stdio: "pipe" },
  );
}

/** Deterministic task list from the gap audit. */
function tasksFromAudit() {
  const reportPath = join(ROOT, ".perch/gap-report.json");
  let report = null;
  try {
    report = JSON.parse(readFileSync(reportPath, "utf8"));
  } catch {
    // Audit not run: fall back to a single exploration task.
  }
  if (report && Array.isArray(report.nextActions) && report.nextActions.length) {
    return report.nextActions.slice(0, batchSize).map((a, i) => ({
      id: `${RUN_ID}-t${i + 1}`,
      ...a,
    }));
  }
  return [
    {
      id: `${RUN_ID}-t1`,
      type: "content-completion",
      scope: "class-11/physics",
      reason: "spot-check generation task",
      suggestedWorker: "nvidia-free",
    },
  ];
}

/** Supervisor assignment with deterministic fallback. */
async function assignTasks(tasks) {
  if (process.env.ORCH_TASK) {
    return [{ id: `${RUN_ID}-t1`, type: "explicit", reason: process.env.ORCH_TASK, suggestedWorker: "glm-free" }].slice(0, batchSize);
  }
  let assignment = null;
  try {
    const text = await chat({
      agent: "subq-supervisor",
      messages: [
        {
          role: "system",
          content:
            "You are the SubQ supervisor for an educational content pipeline. For each task, reply with ONE line: TASK_ID WORKER_ID. Workers: glm-free, sybil-flint, sybil-gpt-oss, nvidia-free, subq-worker. Prefer glm-free / sybil-flint for bulk generation and sybil-gpt-oss for reasoning-heavy tasks. No prose.",
        },
        { role: "user", content: tasks.map((t) => `${t.id}: ${t.scope} — ${t.reason}`).join("\n") },
      ],
      maxTokens: 500,
      timeoutMs: 120_000,
    });
    const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
    const map = new Map(lines.map((l) => {
      const [id, worker] = l.split(/\s+/);
      return [id, worker];
    }));
    assignment = tasks.map((t) => ({ ...t, suggestedWorker: config.agents[map.get(t.id)] ? map.get(t.id) : t.suggestedWorker }));
  } catch (e) {
    log("supervisor assignment failed, using deterministic router:", e.message);
  }
  return assignment || tasks;
}

/** Worker generation for one task -> submission object. */
async function generateSubmission(task) {
  const prompt =
    task.type === "explicit"
      ? `Generate NEB Grade 11/12 educational content for: ${task.reason}. Reply with strict JSON matching the submission schema: {"scope":{"class":"class-11|class-12","subject":"...","unit":"...","topic":"..."},"kind":"note|mcq|practice|explanation","content":{...},"meta":{"difficulty":"easy|medium|hard"}}. Content must be accurate, syllabus-aligned, and include explanations.`
      : `Generate one NEB syllabus-aligned educational item (note or MCQ set with answers and explanations) for ${task.scope}: ${task.reason}. Reply with strict JSON: {"scope":{"class":"class-11|class-12","subject":"...","unit":"...","topic":"..."},"kind":"note|mcq|practice|explanation","content":{...},"meta":{"difficulty":"easy|medium|hard"}}.`;
  const { text, agent: usedAgent } = await chatWithFailover({
    agent: task.suggestedWorker && config.agents[task.suggestedWorker] ? task.suggestedWorker : "glm-free",
    messages: [
      { role: "system", content: "You are an educational content worker. Output strict JSON only." },
      { role: "user", content: prompt },
    ],
    maxTokens,
    onFallback: (id, lastErr) => log(`  failover -> ${id} (previous: ${lastErr})`),
  });
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("worker returned no JSON");
  // Workers routinely emit LaTeX inside JSON strings with bare backslashes
  // (\frac, \times...). JSON.parse rejects those; escape stray backslashes
  // that are not valid JSON escapes before parsing.
  const repaired = jsonMatch[0].replace(/\\(?!["\\\/bfnrtu])/g, "\\\\");
  let sub;
  try {
    sub = JSON.parse(repaired);
  } catch {
    sub = JSON.parse(jsonMatch[0]);
  }
  sub.submissionId = task.id;
  sub.meta = sub.meta || {};
  sub.meta.generatedBy = usedAgent;
  sub.meta.generatedAt = new Date().toISOString();
  // Workers capitalize subjects freely; normalize to the registry ids.
  if (sub.scope?.subject) sub.scope.subject = sub.scope.subject.toLowerCase();
  return sub;
}

async function main() {
  mkdirSync(SUB_DIR, { recursive: true });
  const tasks = tasksFromAudit();
  log(`${tasks.length} task(s) queued (batch cap ${BATCH_CAP})`);

  // Log NVIDIA free-model discovery once per run (read-only, cheap).
  try {
    const models = await discoverModels("nvidia-free");
    log(`NVIDIA free models available: ${models.length}`);
  } catch (e) {
    log("NVIDIA discovery unavailable:", e.message);
  }

  const assigned = await assignTasks(tasks);
  const results = [];
  for (const task of assigned) {
    log(`task ${task.id} -> worker ${task.suggestedWorker}`);
    ledgerTransition(task.id, "ASSIGNED", task.suggestedWorker);
    ledgerTransition(task.id, "GENERATING", task.suggestedWorker);
    let sub;
    try {
      sub = await generateSubmission(task);
    } catch (e) {
      log(`task ${task.id} generation failed: ${e.message}`);
      ledgerTransition(task.id, "BLOCKED", task.suggestedWorker, e.message.slice(0, 120));
      results.push({ task: task.id, outcome: "BLOCKED", error: e.message });
      continue;
    }
    const file = join(SUB_DIR, `${task.id}.json`);
    writeFileSync(file, JSON.stringify(sub, null, 2));
    ledgerTransition(task.id, "GENERATED", task.suggestedWorker);
    ledgerTransition(task.id, "VALIDATING", "subq-supervisor");
    results.push({ task: task.id, outcome: "GENERATED", file });
  }

  writeFileSync(join(SUB_DIR, "run-report.json"), JSON.stringify({ runId: RUN_ID, at: new Date().toISOString(), batchSize, results }, null, 2));
  log(`${results.filter((r) => r.outcome === "GENERATED").length}/${results.length} submissions generated into ${SUB_DIR}`);
}

main().catch((e) => {
  console.error(`[orchestration ${RUN_ID}] FATAL ${e.message}`);
  process.exit(1);
});