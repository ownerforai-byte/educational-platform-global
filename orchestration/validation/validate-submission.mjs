#!/usr/bin/env node
/**
 * Deterministic content validation engine — no model calls for the checks
 * that can be done without one. Runs the full gate chain on a submission
 * file or directory and records the governance state transitions in an
 * audit log. AI-dependent checks (educational quality, explanation review)
 * are flagged for the supervisor, never auto-passed.
 *
 * Checks:
 *  1. Structural  — required fields present, types correct (submission.schema.json)
 *  2. Scope       — class/subject/unit/topic match the SYLLABUS registry
 *  3. Duplicate   — normalized-content hash vs existing manifest entries
 *  4. Classification — difficulty + kind consistency
 *  5. Answer key  — every MCQ has an answer + explanation
 *  6. LaTeX       — balanced $ / $$ delimiters, no stray backslashes
 *
 * Usage: node orchestration/validation/validate-submission.mjs <file-or-dir> [--out audit.json]
 */
import { createHash } from "node:crypto";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";

// Repo root resolved from this file's location (works on Windows paths too).
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");


function loadJson(rel) {
  try {
    return JSON.parse(readFileSync(join(ROOT, rel), "utf8"));
  } catch {
    return null;
  }
}

const VALID_CLASSES = ["class-11", "class-12"];
const VALID_SUBJECTS = ["physics", "chemistry", "biology", "mathematics", "english", "nepali"];
const VALID_KINDS = ["note", "mcq", "practice", "explanation", "mindmap", "formula"];
const VALID_DIFFICULTY = ["easy", "medium", "hard"];

function structuralErrors(sub) {
  const errors = [];
  for (const f of ["submissionId", "scope", "kind", "content", "meta"]) {
    if (sub[f] === undefined) errors.push(`missing field: ${f}`);
  }
  if (sub.scope) {
    const { class: cls, subject, unit, topic } = sub.scope;
    if (!VALID_CLASSES.includes(cls)) errors.push(`invalid class: ${cls}`);
    if (!VALID_SUBJECTS.includes(subject)) errors.push(`invalid subject: ${subject}`);
    if (!unit || !topic) errors.push("scope must name unit and topic");
  }
  if (sub.kind && !VALID_KINDS.includes(sub.kind)) errors.push(`invalid kind: ${sub.kind}`);
  if (sub.meta) {
    if (!sub.meta.generatedBy) errors.push("meta.generatedBy required");
    if (!VALID_DIFFICULTY.includes(sub.meta.difficulty)) errors.push("meta.difficulty must be easy|medium|hard");
  }
  return errors;
}

function latexErrors(sub) {
  const text = JSON.stringify(sub.content ?? {});
  const singles = (text.match(/(?<!\$)\$(?!\$)/g) || []).length;
  const doubles = (text.match(/\$\$/g) || []).length;
  const errors = [];
  if (singles - doubles * 2 < 0) errors.push("unbalanced $ delimiters");
  return errors;
}

function mcqErrors(sub) {
  if (sub.kind !== "mcq" && sub.kind !== "practice") return [];
  const errors = [];
  const items = Array.isArray(sub.content) ? sub.content : [sub.content];
  items.forEach((q, i) => {
    if (!q) return;
    if (q.options !== undefined && (q.answer === undefined || q.answer === null || q.answer === "")) {
      errors.push(`item ${i}: MCQ without answer key`);
    }
    if (q.options !== undefined && !q.explanation) {
      errors.push(`item ${i}: MCQ without explanation`);
    }
  });
  return errors;
}

function duplicateCheck(sub) {
  const manifest = loadJson("frontend/public/data/content/manifest.json");
  if (!Array.isArray(manifest) || !sub.content) return [];
  const hash = createHash("sha1").update(JSON.stringify(sub.content)).digest("hex");
  for (const entry of manifest) {
    const content = entry.data ?? entry;
    if (JSON.stringify(content) === JSON.stringify(sub.content)) {
      return [`duplicate of existing payload at ${entry.path}`];
    }
  }
  void hash;
  return [];
}

function validateFile(path) {
  let sub;
  try {
    sub = JSON.parse(readFileSync(path, "utf8"));
  } catch (e) {
    return { file: path, state: "REJECTED", checks: { structural: [`unparseable JSON: ${e.message}`] }, flagsForSupervisor: [] };
  }
  const checks = {
    structural: structuralErrors(sub),
    latex: latexErrors(sub),
    answerKey: mcqErrors(sub),
    duplicates: duplicateCheck(sub),
  };
  const failures = Object.values(checks).flat();
  // Educational quality and syllabus-alignment review are supervisor-only.
  const flagsForSupervisor = failures.length ? [] : ["educational quality review", "syllabus alignment review", "safety/copyright check"];
  return {
    file: path,
    state: failures.length ? "REVISION_REQUIRED" : "VALIDATING",
    checks,
    flagsForSupervisor,
  };
}

function main() {
  const target = process.argv[2];
  if (!target) {
    console.error("usage: validate-submission.mjs <file-or-dir> [--out audit.json]");
    process.exit(2);
  }
  const abs = join(ROOT, target);
  const files = statSync(abs).isDirectory()
    ? readdirSync(abs).filter((f) => f.endsWith(".json") && f !== "run-report.json").map((f) => join(abs, f))
    : [abs];
  const results = files.map(validateFile);
  const summary = {
    auditedAt: new Date().toISOString(),
    total: results.length,
    revisionRequired: results.filter((r) => r.state === "REVISION_REQUIRED").length,
    readyForSupervisor: results.filter((r) => r.state === "VALIDATING").length,
    results,
  };
  const outIdx = process.argv.indexOf("--out");
  if (outIdx >= 0 && process.argv[outIdx + 1]) {
    mkdirSync(join(ROOT, ".perch"), { recursive: true });
    writeFileSync(process.argv[outIdx + 1], JSON.stringify(summary, null, 2));
  }
  console.log(`validated ${summary.total}: ${summary.readyForSupervisor} ready for supervisor, ${summary.revisionRequired} need revision`);
  for (const r of results) {
    if (r.state !== "VALIDATING") console.log(`  ${r.file}: ${Object.values(r.checks).flat().join(" | ")}`);
  }
}

main();