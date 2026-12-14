#!/usr/bin/env node
/**
 * Improver loop coordinator: plan -> prompt -> edit -> verify -> write.
 *
 *   node scripts/improver/coordinate.mjs run  [--full] [--max 3] [--dry] [--local] [--feature <name>]
 *   node scripts/improver/coordinate.mjs plan [--full] [--local] [--feature <name>]
 *
 * --feature scopes one run to a single feature (scripts/improver/features.json):
 * it plans from and edits only that feature's paths, and journals into
 * `mistake improver prompts/journal/feature-<name>/`. Run it per feature to
 * give each feature its own self-improvement loop.
 *
 * --local plans from the LOCAL working tree (uncommitted + untracked files
 * included, not the pushed state), allows edits on files that already have
 * uncommitted changes, and backs each touched file up into the journal folder
 * first so verify failures restore YOUR version, not the last commit's.
 *
 * Stages (each one is journaled with an ISO timestamp under
 * `mistake improver prompts/journal/<date>_<time>/`):
 *
 *   plan   - the pushReview fleet reviews the repo/diff and returns an ordered plan
 *   prompt - the lead agent turns the top plan items into self-contained prompt files
 *            in `mistake improver prompts/`
 *   edit   - for each prompt, an agent proposes a unified diff; it is applied ONLY
 *            when every touched file is tracked and has no uncommitted changes
 *            (the user's in-progress work is never overwritten)
 *   verify - the touched area's check runs; a failed check reverts the applied diff
 *   write  - the journal records what was planned, changed, and verified
 *
 * Env: NVIDIA_API_KEY (or read from backend/.env), PUSH_REVIEW_URL + PUSH_REVIEW_TOKEN
 * for the deployed fleet, GITHUB_REPO. Nothing is committed or pushed.
 */
import { execFileSync, execSync } from "node:child_process";
import { appendFileSync, copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "../..");
const args = process.argv.slice(2);
const cmd = args[0] ?? "run";
const full = args.includes("--full");
const dry = args.includes("--dry");
const local = args.includes("--local");
// --feature <name> scopes the run to one feature's paths (scripts/improver/features.json),
// so every feature improves itself on its own journal and its own files.
const featureArg = args.includes("--feature") ? (args[args.indexOf("--feature") + 1] ?? "") : "";
const featuresFile = join(root, "scripts/improver/features.json");
const featurePaths = featureArg && existsSync(featuresFile)
  ? (JSON.parse(readFileSync(featuresFile, "utf-8"))[featureArg] ?? null)
  : null;
if (featureArg && !featurePaths) {
  console.error(`unknown feature "${featureArg}" - add it to scripts/improver/features.json`);
  process.exit(2);
}
const maxItems = Number(args[args.indexOf("--max") + 1]) > 0 ? Number(args[args.indexOf("--max") + 1]) : 2;

const envFile = join(root, "backend/.env");
const envKey = (name) => {
  if (process.env[name]) return process.env[name];
  if (!existsSync(envFile)) return "";
  const line = readFileSync(envFile, "utf-8").split("\n").find((l) => l.startsWith(`${name}=`));
  return line ? line.slice(name.length + 1).replace(/\r$/, "") : "";
};
const nvidiaKey = envKey("NVIDIA_API_KEY");
const nimBase = process.env.NIM_BASE_URL || "https://integrate.api.nvidia.com/v1";
// Main model: SubQ when configured (SUBQ_BASE_URL/SUBQ_API_KEY), NIM otherwise.
const subqKey = envKey("SUBQ_API_KEY");
const subqBase = envKey("SUBQ_BASE_URL");
const mainModel = process.env.SUBQ_MODEL || envKey("SUBQ_MODEL") || "subq-savant-latest";
const nimModelLocal = process.env.NIM_MODEL || "nvidia/nemotron-3-ultra-550b-a55b";
// NIM helper models (verified chat-capable on this account).
const helperModels = (process.env.NIM_HELPERS || "minimaxai/minimax-m3.1-flash,poolside/laguna-xs-2.1").split(",").map((s) => s.trim()).filter(Boolean);
const leadRounds = Number(process.env.LEAD_ROUNDS) > 0 ? Number(process.env.LEAD_ROUNDS) : 5;
// Self-placement: the main model takes each round in turn, helpers assist every round.
const SELF_PLACEMENTS = ["plan", "prompt", "edit", "verify", "write"];
const repo = process.env.GITHUB_REPO || "ownerforai-byte/educational-platform-global";
const pushReviewUrl = process.env.PUSH_REVIEW_URL || "";
const pushReviewToken = process.env.PUSH_REVIEW_TOKEN || "";

const now = () => new Date().toISOString();
const stamp = () => now().replace(/[:.]/g, "-").slice(0, 19);
const runDir = join(
  root,
  "mistake improver prompts",
  "journal",
  featureArg ? `feature-${featureArg}` : "",
  `${now().slice(0, 10)}_${now().slice(11, 19).replace(/:/g, "-")}`,
);
const journalFile = join(runDir, "journal.md");

function journal(stage, text) {
  if (!existsSync(runDir)) mkdirSync(runDir, { recursive: true });
  appendFileSync(journalFile, `\n## ${now()} - ${stage}\n\n${text}\n`);
  console.log(`[${stage}] ${text.split("\n")[0].slice(0, 120)}`);
}

const MAX_BUFFER = 256 * 1024 * 1024; // git ls-files on this repo exceeds the 1 MB default

function git(...a) {
  return execFileSync("git", a, { cwd: root, encoding: "utf-8", maxBuffer: MAX_BUFFER }).trim();
}

/** Tracked files with uncommitted changes - never touched by the edit stage. */
function dirtyFiles() {
  return new Set(
    git("status", "--porcelain")
      .split("\n")
      .filter(Boolean)
      .map((l) => l.slice(3).trim()),
  );
}

async function complete({ base, key, model }, system, user, maxTokens = 3000) {
  if (!key) throw new Error(`no API key for ${model}`);
  // Reasoning models can spend the whole budget on reasoning and return empty
  // content; one retry with double the budget covers that.
  for (const budget of [maxTokens, maxTokens * 2]) {
    const res = await fetch(`${base.replace(/\/+$/, "")}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      // SubQ rejects any temperature other than 1; NIM accepts a low one for determinism.
      body: JSON.stringify({ model, messages: [{ role: "system", content: system }, { role: "user", content: user }], temperature: base.includes("subq") ? 1 : 0.1, max_tokens: budget }),
    });
    if (!res.ok) throw new Error(`${model} ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const body = await res.json();
    const content = body.choices?.[0]?.message?.content ?? "";
    if (content.trim()) return content;
  }
  throw new Error(`${model}: empty reply even with a larger budget`);
}

/** The main model (SubQ when configured), told which placement it is taking this round. */
async function callModel(system, user, maxTokens = 3000, placement = "") {
  if (subqKey && subqBase) {
    const where = placement ? ` You are taking the "${placement}" placement this round (${SELF_PLACEMENTS.join(" -> ")} cycle); ${helperModels.length} NIM helper models assist you.` : "";
    return complete({ base: subqBase, key: subqKey, model: mainModel }, system + where, user, maxTokens);
  }
  return complete({ base: nimBase, key: nvidiaKey, model: nimModelLocal }, system, user, maxTokens);
}

/** NIM helpers: short second opinions, best-effort - a dead helper never fails the round. */
async function helpers(task, input) {
  const settled = await Promise.allSettled(
    helperModels.map((model) =>
      complete(
        { base: nimBase, key: nvidiaKey, model },
        `You are a helper for the SubQ lead agent. Task: ${task}. Reply briefly (max 15 lines): risks, exact file paths, or a counter-proposal.`,
        input,
        800,
      ),
    ),
  );
  return settled
    .map((s, i) => (s.status === "fulfilled" ? `## helper ${helperModels[i]}\n${s.value}` : ""))
    .filter(Boolean)
    .join("\n\n");
}

/** Runs n lead rounds on the main model, each round seeing the previous one's output. */
async function leadRoundsFor(placement, task, input, maxTokens = 3000, rounds = leadRounds) {
  let draft = "";
  let notes = "";
  for (let r = 1; r <= rounds; r++) {
    notes = await helpers(task, `${input}\n\nLead draft so far:\n${draft.slice(0, 6000)}`);
    try {
      const next = await callModel(
        `You are the lead agent for the "${placement}" placement, round ${r} of ${rounds}. Improve on your previous output; do not repeat it verbatim. ${task}`,
        `${input}\n\n${draft ? `Your previous output:\n${draft}\n\n` : ""}${notes ? `Helper notes:\n${notes}\n\n` : ""}Produce the best final version now.`,
        maxTokens,
        placement,
      );
      draft = next;
    } catch (err) {
      // One failed round must not kill the run: keep the best draft so far.
      journal(placement, `round ${r} failed (${String(err.message).slice(0, 150)}) - keeping previous draft`);
      if (!draft) throw err;
      break;
    }
  }
  journal(placement, `lead ${mainModel} x${rounds} rounds, helpers: ${helperModels.join(", ") || "(none)"}`);
  return draft;
}

function jsonBlock(raw) {
  const s = raw.indexOf("{");
  const e = raw.lastIndexOf("}");
  if (s === -1 || e <= s) throw new Error("no JSON in reply");
  return JSON.parse(raw.slice(s, e + 1));
}

/** Parse a model reply as JSON; if it answered in prose, ask once to reformat it. */
async function asJson(raw, shape, placement) {
  try {
    return jsonBlock(raw);
  } catch {
    const fixed = await callModel(
      `Reformat your previous answer as STRICT JSON ${shape} - nothing else, no prose.`,
      `Previous answer:\n${raw.slice(0, 8000)}`,
      2000,
      placement,
    );
    return jsonBlock(fixed);
  }
}

/* ── plan ── */
async function plan() {
  let plan;
  if (local) {
    // Local view: what is actually on this disk right now, dirty and untracked included.
    const scope = featurePaths ?? ["backend/src", "frontend/app", "frontend/lib", "android-native/app/src/main/java", "firebase/functions/src", "scripts"];
    const tracked = git("ls-files", ...scope);
    const untracked = git("ls-files", "--others", "--exclude-standard", ...scope);
    const dirty = [...dirtyFiles()].filter((f) => /\.(ts|tsx|kt|kts|mjs|js)$/.test(f) && (!featurePaths || featurePaths.some((p) => f.startsWith(p))));
    const raw = await leadRoundsFor(
      "plan",
      "You review a Kotlin/Compose Android + Next.js + Express repo from its LOCAL working tree. " +
        "Return STRICT JSON {\"plan\": string[]}: ordered, concrete engineering steps, each naming exact paths. " +
        "Prefer finishing or fixing work that is already in progress (dirty files) over starting new work.",
      `Dirty (in-progress) files:\n${dirty.join("\n") || "(none)"}\n\nUntracked files:\n${untracked.split("\n").slice(0, 200).join("\n") || "(none)"}\n\nTracked files (first 500):\n${tracked.split("\n").slice(0, 500).join("\n")}`,
    );
    plan = (await asJson(raw, '{"plan": string[]}', "plan")).plan ?? [];
    journal("plan", plan.map((p, i) => `${i + 1}. ${p}`).join("\n") + `\n\n(mode: local tree, ${dirty.length} dirty files considered)`);
    return plan;
  }
  if (pushReviewUrl) {
    const res = await fetch(pushReviewUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-hub-signature-token": pushReviewToken },
      body: JSON.stringify({ ref: "refs/heads/main", after: git("rev-parse", "HEAD"), before: git("rev-parse", "HEAD~1"), full, repository: { full_name: repo }, head_commit: { message: "improver loop plan" } }),
    });
    if (!res.ok) throw new Error(`pushReview ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const { run } = await res.json();
    const rep = await fetch(`${pushReviewUrl}?run_latest=1&sha=${run.split("_").pop()}`, { headers: { "x-hub-signature-token": pushReviewToken } });
    const md = await rep.text();
    const section = md.split("## Plan (in order)")[1]?.split("## ")[0] ?? "";
    plan = section.split("\n").map((l) => l.replace(/^\d+\.\s*/, "").trim()).filter(Boolean);
  } else {
    // No deployed fleet configured: single local call over the file tree.
    const files = execSync("git ls-files backend/src frontend/app frontend/lib android-native/app/src/main/java firebase/functions/src | head -500", { cwd: root, encoding: "utf-8" });
    const raw = await callModel(
      "You review a Kotlin/Compose Android + Next.js + Express repo. Return STRICT JSON {\"plan\": string[]}: ordered, concrete engineering steps, each naming exact paths.",
      `Files:\n${files}`,
    );
    plan = jsonBlock(raw).plan ?? [];
  }
  journal("plan", plan.map((p, i) => `${i + 1}. ${p}`).join("\n"));
  return plan;
}

/* ── prompt ── */
/** Real paths on disk matching words of the plan item - agents must never guess paths. */
function realPaths(item, limit = 12) {
  const all = [
    ...git("ls-files").split("\n"),
    ...git("ls-files", "--others", "--exclude-standard").split("\n"),
  ].filter((p) => p && /\.(ts|tsx|kts|kt|mjs|js|json|md|yml|yaml)$/.test(p));
  const words = item.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3);
  const scored = all
    .map((p) => ({ p, score: words.filter((w) => p.toLowerCase().includes(w)).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((x) => x.p);
}

async function writePrompt(item, n) {
  const paths = realPaths(item);
  const raw = await leadRoundsFor(
    "prompt",
    "You write self-contained engineering prompt files for a repo agent. Markdown only, no fences around the whole file.",
    `Write the prompt for this plan item:\n${item}\n\n` +
      `REAL paths that exist in the repo (use ONLY these, never invent a path):\n${paths.join("\n") || "(none matched - say so instead of guessing)"}\n\n` +
      `Include: context, exact files to inspect, the change wanted, non-goals, and the acceptance check (\`npm run check\`). Keep it under 60 lines.`,
    2000,
  );
  const safe = item.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 50).replace(/-+$/, "");
  const file = join(root, "mistake improver prompts", `${String(n).padStart(3, "0")}-${safe}.md`);
  writeFileSync(file, raw.trim() + "\n");
  journal("prompt", `wrote ${file.slice(root.length + 1)}`);
  return { file, text: raw };
}

/* ── edit ── */
async function editOne(promptText) {
  // Longest extensions first: `kt|kts` would match ".kt" out of "build.gradle.kts".
  const targetsHint = [...promptText.matchAll(/([\w./-]+\.(kts|kt|tsx|ts|mjs|js|json|md|yml|yaml))/g)].map((m) => m[1]);
  const dirty = dirtyFiles();
  // --local: dirty files are the point of the run, so they are allowed - but only
  // with a backup. Default mode still refuses them.
  const usable = [...new Set(targetsHint)]
    .filter((p) => existsSync(join(root, p)) && (local || (git("ls-files", "--error-unmatch", p) && !dirty.has(p))))
    .filter((p) => !featurePaths || featurePaths.some((prefix) => p.startsWith(prefix)))
    .slice(0, 3);
  if (!usable.length) {
    journal("edit", "skipped - no usable target files in the prompt (uncommitted work is never touched without --local)");
    return null;
  }
  const contents = usable.map((p) => `### FILE ${p}\n${readFileSync(join(root, p), "utf-8").slice(0, 12000)}`).join("\n\n");
  const editTask =
    "You edit an existing repository. For every file you change, reply with its COMPLETE new content in exactly this format and nothing else:\n" +
    "### FILE <path>\n```\n<complete new file content>\n```\n" +
    "Keep changes minimal but always output the whole file, so it can be written as-is.";
  const editInput = `Task:\n${promptText}\n\nCurrent files:\n${contents}`;
  let raw = "";
  try {
    raw = await leadRoundsFor("edit", editTask, editInput, 4000);
  } catch {
    journal("edit", "lead produced no diff - falling back to the NIM helpers");
    for (const model of helperModels) {
      try {
        raw = await complete({ base: nimBase, key: nvidiaKey, model }, editTask, editInput, 4000);
        break;
      } catch (err) {
        journal("edit", `helper ${model} failed: ${String(err.message).slice(0, 150)}`);
      }
    }
    if (!raw) {
      journal("edit", "no model produced an edit - nothing applied");
      return null;
    }
  }
  // Parse `### FILE <path>` + fenced block pairs; only paths that are real targets.
  const rewrites = [...raw.matchAll(/### FILE\s+(\S+)\s*\n```[a-z]*\n([\s\S]*?)\n```/g)]
    .map((m) => ({ path: m[1].trim(), content: m[2] + "\n" }))
    .filter((r) => usable.includes(r.path));
  if (!rewrites.length) {
    journal("edit", "agent returned no parsable file rewrite");
    return null;
  }
  if (dry) {
    journal("edit", `[dry] rewrite proposed for ${rewrites.map((r) => r.path).join(", ")}:\n${rewrites[0].content.slice(0, 600)}`);
    return null;
  }
  // Backup every target (dirty ones especially) so a failed verify restores the
  // user's version, not the last commit.
  const backupDir = join(runDir, `backup-${stamp()}`);
  for (const p of rewrites.map((r) => r.path)) {
    mkdirSync(dirname(join(backupDir, p)), { recursive: true });
    writeFileSync(join(backupDir, p), readFileSync(join(root, p)));
  }
  journal("edit", `backed up ${rewrites.length} file(s) to ${backupDir.slice(root.length + 1)}`);
  for (const r of rewrites) writeFileSync(join(root, r.path), r.content);
  journal("edit", `rewrote ${rewrites.map((r) => r.path).join(", ")}`);
  return { files: rewrites.map((r) => r.path), backupDir };
}

/* ── verify ── */
function verify(files, backupDir) {
  try {
    // Explicit paths: a bare `npm run check` would also check the user's dirty files.
    execSync(`node scripts/ci/scoped-check.mjs ${files.map((f) => `"${f}"`).join(" ")}`, {
      cwd: root,
      stdio: "pipe",
      timeout: 10 * 60 * 1000,
    });
    journal("verify", `check passed for ${files.join(", ")}`);
    return true;
  } catch (err) {
    const out = String(err.stdout ?? err.message).slice(-1500);
    journal("verify", `check FAILED - reverting:\n${out}`);
    if (backupDir) {
      for (const p of files) copyFileSync(join(backupDir, p), join(root, p));
      journal("verify", `restored ${files.length} file(s) from ${backupDir.slice(root.length + 1)} (your uncommitted versions)`);
    } else {
      execSync(`git checkout -- ${files.map((f) => `"${f}"`).join(" ")}`, { cwd: root });
    }
    return false;
  }
}

/* ── run ── */
const planItems = await plan();
if (cmd === "run") {
  const take = planItems.slice(0, maxItems);
  for (const [i, item] of take.entries()) {
    const { text } = await writePrompt(item, i + 1);
    const applied = await editOne(text);
    if (applied) verify(applied.files, applied.backupDir);
  }
}
journal("write", `run finished. Journal: ${journalFile.slice(root.length + 1)}${dry ? " (dry run)" : ""}`);
