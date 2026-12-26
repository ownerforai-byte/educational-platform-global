/**
 * Builds the offline "real context" example index for the native dictionary.
 *
 *   node content-tools/native-dictionary-examples.mjs          (generate)
 *   node content-tools/native-dictionary-examples.mjs --check  (drift gate)
 *
 * Source of truth: the bundled note shards the app already ships
 * (`android-native/app/src/main/assets/notes/<class>/<subject>.json`).
 * Every sentence is copied verbatim from a learner-facing note — nothing is
 * invented — so a word looked up in the dictionary can show a genuine academic
 * usage sentence with its real source, even with no internet connection.
 *
 * Output: `android-native/app/src/main/assets/dictionary/notes-examples.json`
 * A sentence pool + source pool keeps the file compact (~2 MB raw).
 */
import { readFileSync, readdirSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const root = process.cwd();
const notesRoot = resolve(root, "android-native/app/src/main/assets/notes");
const outPath = resolve(root, "android-native/app/src/main/assets/dictionary/notes-examples.json");
const check = process.argv.includes("--check");

const MAX_WORDS = 12000;
const MAX_EXAMPLES_PER_WORD = 2;
const MIN_SENTENCE = 55;
const MAX_SENTENCE = 220;

const STOPWORDS = new Set(`
about above after again against all also although always am among an and another any
are around as at back be because been before being below between both but by came come
could did do does doing done down during each either else enough especially etc even
every few first for from further get give go had has have having he her here hers herself
him himself his how however i if in into is it its itself just keep kind know last later
least less let like made make many may me might more most much must my myself need never
new next no nor not now of off often on once one only or other others our ours ourselves
out over own part per perhaps put rather really same say see seem she should since so some
such than that the their theirs them themselves then there these they this those though
through to too under until up us very was way we well were what when where which while who
whom whose why will with within without would write year years your yours yourself
class note notes unit topic topics chapter subject subjects mark marks question questions
answer answers example examples define definition explain discuss state list describe
`.trim().split(/\s+/));

const META = /\b(NEB|CDC|202[0-9]|201[0-9]|\d+\s*[- ]?\s*mark|marks?\b|question|Q\d+|Topic\s*\d+|page\s*\d+|exam|PYQ|solve|solved|hint|answer\s*:|diagram|figure|fig\.|table|see\s+above|given\s+below|canonical|short-form|one\s+page|doorway)\b/i;
const PROMPT_START = /^(List|Describe|Explain|State|Calculate|Compare|Define|Write|Find|Derive|Discuss|Give|Identify|Sketch|Distinguish|How|What|Why|Which|Name|Enumerate|Show|Prove|Compute|Evaluate|Apply|Use|Covers|This\s+chapter|This\s+unit)\b/;
const BOILERPLATE = /\b(fundamental concept in|essential principles, formulas|complete study guide|in one place|brought to you|all rights reserved)\b/i;
const SYMBOLS = /[=≈→⇒↓↑<>²³⁴½¼∞∑∫ΔλμΩ±×÷√]/;
const HTML_ENTITY = /&[a-z]+;|&#\d+;/i;

/** Strip markdown / formatting noise without changing the actual prose. */
function cleanLine(line) {
  return line
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/\$[^\$]*\$/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/^\s*[#>*|`]+\s*/, "")
    .replace(/^\s*(?:[-•*]|\d+[.)])\s+/, "")
    .replace(/\*\*|__|`|^\s*\|/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function isGoodSentence(s) {
  if (s.length < MIN_SENTENCE || s.length > MAX_SENTENCE) return false;
  if (!/^[A-Z][a-z]/.test(s) || !/[.!?]$/.test(s)) return false;
  if (META.test(s) || SYMBOLS.test(s) || HTML_ENTITY.test(s) || PROMPT_START.test(s) || BOILERPLATE.test(s)) return false;
  if (/\s[,.;:!?]|\s{2,}|,\s*,/.test(s)) return false; // stripped formula gaps
  if (/https?:\/\/|www\.|@/.test(s)) return false;
  if ((s.match(/[:;—–()]/g) || []).length > 3) return false;
  if ((s.match(/\d/g) || []).length > 6) return false;
  const words = s.split(/\s+/);
  if (words.length < 9 || words.length > 36) return false;
  // Require natural connected prose (function words), not a list of labels.
  const functionWords = words.filter((w) =>
    /^(the|a|an|is|are|was|were|be|been|of|to|in|on|for|with|by|from|that|which|as|at|and|or|it|its|this|these|those|into|can|may|when|where|because|so|than|then|while)$/i.test(w),
  ).length;
  if (functionWords < 3) return false;
  // Prefer letters, ordinary punctuation and apostrophes.
  if (/[^\x20-\x7E\u2018\u2019\u201C\u201D\u2014\u2013]/.test(s)) return false;
  return true;
}

function scoreSentence(s) {
  let score = 0;
  if (s.length >= 70 && s.length <= 175) score += 3;
  if (s.endsWith(".")) score += 2;
  const digits = (s.match(/\d/g) || []).length;
  score -= digits * 2;
  score -= (s.match(/[:;—–()]/g) || []).length;
  score -= (s.match(/[A-Z]/g) || []).length > 6 ? 2 : 0;
  return score;
}

const labelFor = (cls, subject, title) => {
  const clsLabel = `Class ${cls.replace("class-", "")}`;
  const subjLabel = subject
    .replace(/-10$|-11$|-12$/, "")
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
  const shortTitle = title.length > 52 ? title.slice(0, 49).trimEnd() + "…" : title;
  return `${clsLabel} · ${subjLabel} · ${shortTitle}`;
};

function build() {
  const sentencePool = [];
  const sourcePool = [];
  const seenSentences = new Map();
  const perWord = new Map(); // word -> Map<sentenceIdx, { idx, sourceIdx, score }>
  const wordCount = new Map();

  const classDirs = readdirSync(notesRoot, { withFileTypes: true })
    .filter((e) => e.isDirectory() && /^class-\d+$/.test(e.name))
    .map((e) => e.name)
    .sort();

  for (const cls of classDirs) {
    const dir = join(notesRoot, cls);
    for (const file of readdirSync(dir).filter((f) => f.endsWith(".json")).sort()) {
      const shard = JSON.parse(readFileSync(join(dir, file), "utf8"));
      const subject = shard.subject || file.replace(/\.json$/, "");
      const notes = [...(shard.notes || []), ...(shard.unitGuides || [])];
      for (const note of notes) {
        const source = labelFor(cls, subject, note.title || "");
        const sourceIdx = sourcePool.length;
        sourcePool.push(source);
        const texts = [note.summary || ""];
        for (const sec of note.sections || []) {
          for (const item of sec.items || []) texts.push(item);
        }
        for (const text of texts) {
          for (const rawLine of String(text).split("\n")) {
            const line = cleanLine(rawLine);
            if (line.length < MIN_SENTENCE) continue;
            for (const rawSentence of line.split(/(?<=[.!?])\s+/)) {
              const s = rawSentence.trim();
              if (!isGoodSentence(s)) continue;
              const key = s.toLowerCase();
              const existing = seenSentences.get(key);
              let sIdx;
              if (existing !== undefined) {
                sIdx = existing;
              } else {
                sIdx = sentencePool.length;
                sentencePool.push(s);
                seenSentences.set(key, sIdx);
              }
              const score = scoreSentence(s);
              const words = new Set(
                (s.toLowerCase().match(/[a-z]{4,}/g) || []).filter((w) => !STOPWORDS.has(w)),
              );
              for (const w of words) {
                wordCount.set(w, (wordCount.get(w) || 0) + 1);
                if (!perWord.has(w)) perWord.set(w, new Map());
                const candidates = perWord.get(w);
                const prev = candidates.get(sIdx);
                if (!prev || score > prev.score) {
                  candidates.set(sIdx, { idx: sIdx, sourceIdx, score });
                }
              }
            }
          }
        }
      }
    }
  }

  const rankedWords = [...wordCount.entries()]
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, MAX_WORDS)
    .map(([w]) => w);

  const words = {};
  for (const w of rankedWords) {
    const candidates = [...perWord.get(w).values()].sort((a, b) => b.score - a.score);
    const picked = [];
    const usedSources = new Set();
    for (const c of candidates) {
      if (picked.length >= MAX_EXAMPLES_PER_WORD) break;
      if (usedSources.has(c.sourceIdx)) continue;
      picked.push([c.idx, c.sourceIdx]);
      usedSources.add(c.sourceIdx);
    }
    // Backfill from a second sentence in the same note if nothing else exists.
    for (const c of candidates) {
      if (picked.length >= MAX_EXAMPLES_PER_WORD) break;
      if (picked.some(([idx]) => idx === c.idx)) continue;
      picked.push([c.idx, c.sourceIdx]);
    }
    if (picked.length) words[w] = picked;
  }

  return {
    version: 1,
    sentences: sentencePool,
    sources: sourcePool,
    words,
  };
}

const data = build();
const json = JSON.stringify(data);
if (check) {
  if (!existsSync(outPath)) {
    console.error("Missing notes-examples.json — run node content-tools/native-dictionary-examples.mjs");
    process.exit(1);
  }
  const existing = readFileSync(outPath, "utf8");
  if (existing !== json) {
    console.error("Dictionary examples are stale — run node content-tools/native-dictionary-examples.mjs");
    process.exit(1);
  }
  console.log(`Dictionary examples up to date: ${Object.keys(data.words).length} words, ${data.sentences.length} sentences, ${(json.length / 1024 / 1024).toFixed(2)} MB`);
} else {
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, json, "utf8");
  console.log(`Wrote ${outPath}: ${Object.keys(data.words).length} words, ${data.sentences.length} sentences, ${(json.length / 1024 / 1024).toFixed(2)} MB`);
}
