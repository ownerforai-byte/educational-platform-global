#!/usr/bin/env node
/**
 * Deterministic content gap audit — the first task of every orchestrated run.
 *
 * No model calls: reads the syllabus registry and the built content manifest
 * and reports where educational content is missing or thin, per
 * class/subject/chapter/topic. Output is machine-readable JSON that the
 * supervisor agent uses to assign worker tasks.
 *
 * Usage: node orchestration/pipelines/content-gap-audit.mjs [--json out.json]
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");

function loadJson(rel) {
  try {
    return JSON.parse(readFileSync(join(ROOT, rel), "utf8"));
  } catch {
    return null;
  }
}

/** Syllabus unit/topic census from the built manifest (frontend copy). */
function syllabusCensus() {
  const manifest = loadJson("frontend/public/data/content/manifest.json");
  const census = new Map(); // `${class}/${subject}` -> { topics: n, withNotes: n, withMindmaps: n, questions: n }
  if (!Array.isArray(manifest)) return census;
  for (const entry of manifest) {
    const path = String(entry.path || "").replace(/\\/g, "/");
    const parts = path.split("/");
    const classIdx = parts.indexOf("class-11") >= 0 ? parts.indexOf("class-11") : parts.indexOf("class-12");
    if (classIdx < 0) continue;
    const cls = parts[classIdx];
    const subject = parts[classIdx + 1];
    if (!subject) continue;
    const key = `${cls}/${subject}`;
    const row = census.get(key) || { topics: 0, withNotes: 0, withMindmaps: 0, withQuestions: 0, entries: 0 };
    row.entries += 1;
    // Notes are concept payloads under notes/concepts/.../ with a topicSlug;
    // the manifest carries no `type` for them (verified against the real file).
    if (path.startsWith("notes/concepts/") && entry.data?.topicSlug) {
      row.withNotes += 1;
      row.topics += 1;
    }
    if (path.includes("visuals/mindmaps/")) row.withMindmaps += 1;
    if (/\bmcqs?\b|questions|quiz|practice/i.test(path) || (Array.isArray(entry.data?.mcqs) && entry.data.mcqs.length > 0)) {
      row.withQuestions += 1;
    }
    census.set(key, row);
  }
  return census;
}

/** Question-bank density from the backend mobile catalog (deterministic). */
function questionCensus() {
  const catalog = loadJson("backend/src/api/mobile/data/questions-catalog.json") || loadJson("backend/src/api/mobile/data/formulas-catalog.json");
  if (!catalog) return null;
  return { units: Array.isArray(catalog) ? catalog.length : Object.keys(catalog).length };
}

function main() {
  const census = syllabusCensus();
  const gaps = [];
  for (const [key, row] of [...census.entries()].sort()) {
    const reasons = [];
    if (row.withNotes === 0) reasons.push("no syllabus notes");
    if (row.withMindmaps < 5) reasons.push(`only ${row.withMindmaps} mindmaps`);
    if (row.withQuestions === 0) reasons.push("no question bank entries");
    if (reasons.length) gaps.push({ scope: key, ...row, gaps: reasons });
  }

  const report = {
    generatedAt: new Date().toISOString(),
    manifestEntries: census.size ? [...census.values()].reduce((s, r) => s + r.entries, 0) : 0,
    scopesChecked: census.size,
    gaps,
    questionCensus: questionCensus(),
    nextActions: gaps.slice(0, 10).map((g) => ({
      type: "content-completion",
      scope: g.scope,
      reason: g.gaps.join("; "),
      suggestedWorker: g.scope.includes("english") || g.scope.includes("nepali") ? "glm-free" : "nvidia-free",
    })),
  };

  const jsonArg = process.argv.indexOf("--json");
  if (jsonArg >= 0 && process.argv[jsonArg + 1]) {
    mkdirSync(join(ROOT, ".perch"), { recursive: true });
    writeFileSync(process.argv[jsonArg + 1], JSON.stringify(report, null, 2));
    console.log(`wrote ${process.argv[jsonArg + 1]}`);
  }
  console.log(`scopes: ${report.scopesChecked} · gaps: ${gaps.length}`);
  for (const g of gaps.slice(0, 15)) console.log(`  ${g.scope}: ${g.gaps.join("; ")}`);
}

main();