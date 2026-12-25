#!/usr/bin/env node
/**
 * Lightweight Automated Content QA Pipeline (Phase 4 — CI Gate).
 *
 * Scans question & curriculum JSON files under `content/` (or custom paths via CLI)
 * for structural and LaTeX defects without loading payloads into LLM context:
 * - Unbalanced KaTeX/LaTeX delimiters (`$$`, `\(`/`\)`, `\[`/`\]`) or braces inside math
 * - Duplicate question prompts within the same file
 * - Empty question text / empty options array
 * - Missing or out-of-range answer keys
 * - Missing explanations (warning)
 * - Empty / malformed content or question IDs
 *
 * Usage:
 *   node scripts/audit/content-qa.mjs [--root content] [--sample 20] [--max-errors 0] [--report-only] [--include-archive]
 */

import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const rootIdx = args.indexOf("--root");
const rootDir = path.resolve(rootIdx >= 0 && args[rootIdx + 1] ? args[rootIdx + 1] : "content");
const sampleIdx = args.indexOf("--sample");
const maxSamples = sampleIdx >= 0 && args[sampleIdx + 1] ? Number(args[sampleIdx + 1]) : 20;
const reportOnly = args.includes("--report-only");
const includeArchive = args.includes("--include-archive");
const maxErrIdx = args.indexOf("--max-errors");
const maxErrors = maxErrIdx >= 0 && args[maxErrIdx + 1] ? Math.max(0, Number(args[maxErrIdx + 1])) : 0;

const errors = [];
const warnings = [];
let filesScanned = 0;
let questionsScanned = 0;
let invalidJsonFiles = 0;

function walkJsonFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === ".git") continue;
      if (!includeArchive && entry.name === "archive") continue;
      walkJsonFiles(full, out);
    } else if (entry.isFile() && entry.name.endsWith(".json")) {
      if (!includeArchive && entry.name === "_index.json") continue;
      out.push(full);
    }
  }
  return out;
}

function checkLatex(text) {
  if (typeof text !== "string" || !text.includes("$") && !text.includes("\\(") && !text.includes("\\[")) {
    return null;
  }
  // Ignore escaped dollar signs (\$).
  const stripped = text.replace(/\\\$/g, "");
  const doubleCount = (stripped.match(/\$\$/g) || []).length;
  if (doubleCount % 2 !== 0) return "unbalanced $$ display-math delimiter";

  const openParen = (stripped.match(/\\\(/g) || []).length;
  const closeParen = (stripped.match(/\\\)/g) || []).length;
  if (openParen !== closeParen) return `unbalanced \\( \\) delimiters (${openParen} vs ${closeParen})`;

  const openBracket = (stripped.match(/\\\[/g) || []).length;
  const closeBracket = (stripped.match(/\\\]/g) || []).length;
  if (openBracket !== closeBracket) return `unbalanced \\[ \\] delimiters (${openBracket} vs ${closeBracket})`;

  // Check balanced braces inside $$...$$ blocks.
  const blocks = stripped.match(/\$\$[\s\S]*?\$\$/g) || [];
  for (const block of blocks) {
    let depth = 0;
    for (let i = 0; i < block.length; i++) {
      if (block[i] === "\\" && (block[i + 1] === "{" || block[i + 1] === "}")) {
        i++;
        continue;
      }
      if (block[i] === "{") depth++;
      else if (block[i] === "}") {
        depth--;
        if (depth < 0) return "unexpected closing '}' inside $$ math block";
      }
    }
    if (depth !== 0) return `unbalanced braces inside $$ math block (delta=${depth})`;
  }
  return null;
}

function isQuestionObject(obj) {
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return false;
  const hasStem =
    typeof obj.question === "string" ||
    typeof obj.stem === "string" ||
    typeof obj.prompt === "string";
  const hasMcqShape = Array.isArray(obj.options) || "answerIndex" in obj || "correctIndex" in obj;
  return hasStem && hasMcqShape;
}

function normalizePrompt(text) {
  return String(text || "").trim().toLowerCase().replace(/\s+/g, " ");
}

function addIssue(bucket, file, ref, code, message) {
  bucket.push({ file, ref, code, message });
}

function visitNode(node, relFile, seenByScope, keyPath = "$", scopePath = "$") {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (let i = 0; i < node.length; i++) {
      visitNode(node[i], relFile, seenByScope, `${keyPath}[${i}]`, keyPath);
    }
    return;
  }

  if (isQuestionObject(node)) {
    questionsScanned++;
    const seenPrompts = seenByScope.get(scopePath) || new Map();
    if (!seenByScope.has(scopePath)) seenByScope.set(scopePath, seenPrompts);
    const ref =
      typeof node.id === "string" && node.id.trim()
        ? node.id.trim()
        : keyPath;

    if ("id" in node && (typeof node.id !== "string" || !node.id.trim())) {
      addIssue(errors, relFile, ref, "empty-id", "Question has empty or non-string id");
    }

    const stemRaw = node.question ?? node.stem ?? node.prompt ?? "";
    const stem = String(stemRaw).trim();
    if (!stem) {
      addIssue(errors, relFile, ref, "empty-question", "Question text is empty");
    } else {
      const norm = normalizePrompt(stem);
      if (seenPrompts.has(norm)) {
        addIssue(errors, relFile, ref, "duplicate-question", `Duplicate question (first seen at ${seenPrompts.get(norm)})`);
      } else {
        seenPrompts.set(norm, ref);
      }
      const latexErr = checkLatex(stem);
      if (latexErr) {
        addIssue(errors, relFile, ref, "invalid-latex", `Question LaTeX: ${latexErr}`);
      }
    }

    if (Array.isArray(node.options)) {
      if (node.options.length < 2) {
        addIssue(errors, relFile, ref, "invalid-options", `Expected >= 2 options, got ${node.options.length}`);
      }
      node.options.forEach((opt, idx) => {
        const text = typeof opt === "string" ? opt : opt?.text;
        if (typeof text !== "string" || !text.trim()) {
          addIssue(errors, relFile, ref, "empty-option", `Option [${idx}] is empty`);
        } else {
          const latexErr = checkLatex(text);
          if (latexErr) {
            addIssue(errors, relFile, ref, "invalid-latex", `Option [${idx}] LaTeX: ${latexErr}`);
          }
        }
      });

      const idxKey =
        "answerIndex" in node
          ? node.answerIndex
          : "correctIndex" in node
            ? node.correctIndex
            : undefined;
      const ansVal = node.answer ?? node.correct;

      if (idxKey !== undefined) {
        if (!Number.isInteger(idxKey) || idxKey < 0 || idxKey >= node.options.length) {
          addIssue(
            errors,
            relFile,
            ref,
            "invalid-answer-ref",
            `Answer index ${String(idxKey)} out of range for ${node.options.length} options`,
          );
        }
      } else if (ansVal === undefined || ansVal === null || String(ansVal).trim() === "") {
        addIssue(errors, relFile, ref, "missing-answer", "Question is missing answer key");
      }
    }

    const explanation = node.explanation ?? node.solution;
    if (typeof explanation !== "string" || !explanation.trim()) {
      addIssue(warnings, relFile, ref, "missing-explanation", "Missing explanation/solution");
    } else {
      const latexErr = checkLatex(explanation);
      if (latexErr) {
        addIssue(warnings, relFile, ref, "invalid-latex-explanation", `Explanation LaTeX: ${latexErr}`);
      }
    }
    return;
  }

  for (const [k, v] of Object.entries(node)) {
    if (typeof v === "string" && (k === "formula" || k === "latex" || k === "content" || k === "markdown")) {
      const latexErr = checkLatex(v);
      if (latexErr) {
        addIssue(warnings, relFile, `${keyPath}.${k}`, "invalid-latex-field", `Field LaTeX: ${latexErr}`);
      }
    } else if (v && typeof v === "object") {
      visitNode(v, relFile, seenByScope, `${keyPath}.${k}`, `${keyPath}.${k}`);
    }
  }
}

const files = walkJsonFiles(rootDir);
for (const file of files) {
  filesScanned++;
  const relFile = path.relative(process.cwd(), file).replace(/\\/g, "/");
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (err) {
    invalidJsonFiles++;
    addIssue(errors, relFile, "$", "invalid-json", err instanceof Error ? err.message : "JSON parse failed");
    continue;
  }
  const seenByScope = new Map();
  visitNode(parsed, relFile, seenByScope);
}

const countByCode = (list) => {
  const map = {};
  for (const item of list) map[item.code] = (map[item.code] || 0) + 1;
  return map;
};

console.log(`Content QA Summary (${path.relative(process.cwd(), rootDir) || rootDir}):`);
console.log(`  Files scanned:     ${filesScanned}`);
console.log(`  Invalid JSON:      ${invalidJsonFiles}`);
console.log(`  Questions scanned: ${questionsScanned}`);
console.log(`  Errors:            ${errors.length}`, countByCode(errors));
console.log(`  Warnings:          ${warnings.length}`, countByCode(warnings));

if (errors.length > 0) {
  console.log(`\nSample errors (up to ${maxSamples}):`);
  for (const e of errors.slice(0, maxSamples)) {
    console.log(`  [ERROR] ${e.file}:${e.ref} (${e.code}) — ${e.message}`);
  }
}

if (warnings.length > 0 && maxSamples > 0) {
  const sampleWarn = Math.min(10, maxSamples);
  console.log(`\nSample warnings (up to ${sampleWarn}):`);
  for (const w of warnings.slice(0, sampleWarn)) {
    console.log(`  [WARN] ${w.file}:${w.ref} (${w.code}) — ${w.message}`);
  }
}

if (reportOnly) {
  console.log(`\nReport-only mode: exiting 0 (${errors.length} error(s)).`);
} else if (errors.length > maxErrors) {
  console.error(`\nContent QA FAILED: ${errors.length} error(s) exceeds ratchet limit ${maxErrors}.`);
  process.exit(1);
} else if (errors.length > 0) {
  console.log(`\nContent QA PASSED within baseline ratchet (${errors.length}/${maxErrors} pre-existing error(s), 0 new regressions).`);
} else {
  console.log(`\nContent QA PASSED with 0 errors.`);
}
