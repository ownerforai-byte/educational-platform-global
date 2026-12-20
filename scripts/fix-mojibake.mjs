/**
 * One-time repair for double-encoded UTF-8 (mojibake) in content JSON files.
 *
 * Corruption signature: UTF-8 bytes were decoded as CP1252 and re-saved as UTF-8,
 * so e.g. "—" (em dash) became "â€"" (U+00E2 U+20AC U+201D) and "ô" became "Ã´".
 *
 * Repair: map each corrupted char back to its CP1252 byte, then decode the byte
 * stream as UTF-8. Only writes when the result parses as JSON, contains no
 * mojibake signature, and no U+FFFD replacement chars.
 *
 * Usage: node scripts/fix-mojibake.mjs [--apply]
 * Without --apply it is a dry run that reports what would change.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const APPLY = process.argv.includes("--apply");

// CP1252 codepoint -> byte (the 0x80-0x9F range special cases).
const CP1252 = {
  0x20AC: 0x80, 0x201A: 0x82, 0x0192: 0x83, 0x201E: 0x84, 0x2026: 0x85,
  0x2020: 0x86, 0x2021: 0x87, 0x02C6: 0x88, 0x2030: 0x89, 0x0160: 0x8A,
  0x2039: 0x8B, 0x0152: 0x8C, 0x017D: 0x8E, 0x2018: 0x91, 0x2019: 0x92,
  0x201C: 0x93, 0x201D: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97,
  0x02DC: 0x98, 0x2122: 0x99, 0x0161: 0x9A, 0x203A: 0x9B, 0x0153: 0x9C,
  0x017E: 0x9E, 0x0178: 0x9F,
};

// Mojibake detector: a Latin-1 lead byte char (Â/Ã/â) followed by another
// high char, or the classic broken arrows/em-dashes.
const MOJIBAKE_RE =
  /[\u00C2-\u00E2][\u0080-\u00BF\u20AC\u2018-\u201D\u02C6\u02DC\u2020\u2021\u2022\u2013\u2014\u0160\u0161\u0178\u017D\u017E\u0152\u0153\u2030\u2039\u203A\u2122\u0192]/;

const hasMojibake = (s) => MOJIBAKE_RE.test(s);

/**
 * Repairs double-encoded UTF-8 (UTF-8 bytes decoded as CP1252 and re-saved).
 *
 * Strategy: for each run of "suspicious" chars (Latin-1 + CP1252 specials),
 * map them back to bytes and decode that slice as UTF-8. If the slice decodes
 * cleanly, replace it; otherwise leave the run untouched (protects real
 * Devanagari / math Unicode). Real non-Latin1 chars always pass through.
 */
function repair(s) {
  const isSuspicious = (ch) => {
    const cp = ch.codePointAt(0);
    return (cp >= 0x80 && cp <= 0xff) || CP1252[cp] !== undefined;
  };
  let out = "";
  let i = 0;
  while (i < s.length) {
    if (!isSuspicious(s[i])) {
      out += s[i];
      i += 1;
      continue;
    }
    // Collect the full suspicious run.
    let j = i;
    while (j < s.length && isSuspicious(s[j])) j += 1;
    const run = s.slice(i, j);
    // Single suspicious char that is NOT a CP1252 special is a legit Latin-1
    // char (e.g. a real ° or ² saved literally) — keep it as-is.
    if (run.length === 1 && CP1252[run.codePointAt(0)] === undefined) {
      out += run;
      i = j;
      continue;
    }
    const bytes = [];
    for (const ch of run) {
      const cp = ch.codePointAt(0);
      bytes.push(CP1252[cp] !== undefined ? CP1252[cp] : cp);
    }
    const decoded = Buffer.from(bytes).toString("utf8");
    if (decoded.includes("\uFFFD")) {
      out += run; // slice does not decode as UTF-8 — keep original
      i = j;
      continue;
    }
    out += decoded;
    i = j;
  }
  return out;
}

function* walkJson(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (entry.name.startsWith(".")) continue;
      yield* walkJson(path.join(dir, entry.name));
    } else if (entry.name.endsWith(".json")) {
      yield path.join(dir, entry.name);
    }
  }
}

let candidates = 0;
let fixed = 0;
let skipped = 0;

for (const file of walkJson(path.join(ROOT, "content"))) {
  const src = fs.readFileSync(file, "utf8");
  if (!hasMojibake(src)) continue;
  candidates += 1;
  const repaired = repair(src);
  if (repaired === null) {
    console.log(`SKIP unmappable: ${path.relative(ROOT, file)}`);
    skipped += 1;
    continue;
  }
  try {
    JSON.parse(repaired);
  } catch {
    console.log(`SKIP json: ${path.relative(ROOT, file)}`);
    skipped += 1;
    continue;
  }
  if (hasMojibake(repaired)) {
    console.log(`SKIP residual: ${path.relative(ROOT, file)}`);
    skipped += 1;
    continue;
  }
  if (APPLY) {
    fs.writeFileSync(file, repaired, "utf8");
    console.log(`FIXED ${path.relative(ROOT, file)}`);
  } else {
    console.log(`WOULD FIX ${path.relative(ROOT, file)}`);
  }
  fixed += 1;
}

console.log(
  `\n${APPLY ? "Applied" : "Dry run"}: candidates=${candidates} fixable=${fixed} skipped=${skipped}`,
);