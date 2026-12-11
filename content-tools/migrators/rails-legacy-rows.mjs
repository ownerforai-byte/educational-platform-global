/**
 * Give a LEGACY rail card its `rows` array.
 *
 * Why: rail cards written before the `home-rail/v1` row contract carry the
 * 2026-08 field set instead of `rows` — `summary`, `keyPoints`,
 * `importantStatements`, `importantNotes`, `examples`, `practiceQuestions`,
 * `universalFacts`, `confusion`, … Such a file fails `checkRailShape`
 * ("rows" must be an array), so `home-rails --check` reports it BROKEN and the
 * card can never stream.
 *
 * The fix ADDS the missing rows and touches nothing else: every row is built
 * from sentences the file already contains (joined with " · ", the separator
 * the authored cards use), so no new academic claim is invented. Canonical row
 * → source field:
 *
 *   Concept        summary[0]                       what the topic is
 *   Formula        importantStatements[2] / [0]     the rule the topic runs on
 *   Conditions     universalFacts[1] + confusion[2] when the rule applies
 *   Special cases  examples[0] + importantNotes[0]  the named cases
 *   Solved         examples[2] + examples[3]        worked illustrations
 *   Limitation     confusion[*] + importantNotes[?] where it stops working
 *   Derivation     importantNotes[1] + importantStatements[6]  the evidence
 *   Shortcut       keyPoints[*]                     the classification ladder
 *   Board question practiceQuestions[*]             what gets asked
 *
 *   node content-tools/migrators/rails-legacy-rows.mjs            # dry run
 *   node content-tools/migrators/rails-legacy-rows.mjs --write    # apply
 */
import fs from "node:fs";
import path from "node:path";

const WRITE = process.argv.includes("--write");
const RAILS = path.join(process.cwd(), "content/visuals/rails");

/** Join the sentences a card already carries; "" when none of them exist. */
const say = (list, indexes = null) => {
  const items = Array.isArray(list) ? list : [];
  const picked = indexes === null ? items : indexes.map((i) => items[i]);
  return picked
    .filter((item) => typeof item === "string" && item.trim().length > 0)
    .map((item) => item.trim())
    .join(" · ");
};

/** Build the nine canonical STEM rows out of a legacy card's own fields. */
function rowsFromLegacy(card) {
  return [
    { label: "Concept", text: say(card.summary, [0]) },
    { label: "Formula", text: say(card.importantStatements, [2, 0]) },
    { label: "Conditions", text: say(card.universalFacts, [1]) || say(card.confusion, [2]) },
    { label: "Special cases", text: say(card.examples, [0]) || say(card.importantNotes, [0]) },
    { label: "Solved", text: say(card.examples, [2, 3]) || say(card.examples, [0, 1]) },
    { label: "Limitation", text: say(card.confusion) || say(card.importantNotes) },
    {
      label: "Derivation",
      text: say(card.importantNotes, [1]) || say(card.importantStatements, [6]),
    },
    { label: "Shortcut", text: say(card.keyPoints) },
    { label: "Board question", text: say(card.practiceQuestions) || say(card.practice) },
  ].filter((row) => row.text.length > 0);
}

const report = { files: 0, rows: 0, skipped: 0 };

for (const classDir of fs.readdirSync(RAILS)) {
  const classPath = path.join(RAILS, classDir);
  if (!fs.statSync(classPath).isDirectory()) continue;
  for (const subject of fs.readdirSync(classPath)) {
    const subjectPath = path.join(classPath, subject);
    if (!fs.statSync(subjectPath).isDirectory()) continue;
    for (const unit of fs.readdirSync(subjectPath)) {
      const unitPath = path.join(subjectPath, unit);
      if (!fs.statSync(unitPath).isDirectory()) continue;
      for (const file of fs.readdirSync(unitPath).filter((f) => f.endsWith(".rail.json"))) {
        const abs = path.join(unitPath, file);
        let record;
        try {
          record = JSON.parse(fs.readFileSync(abs, "utf8"));
        } catch {
          report.skipped += 1;
          continue;
        }
        // Only legacy cards: a real array (even an empty one) is left alone.
        if (Array.isArray(record.rows)) continue;

        const rows = rowsFromLegacy(record);
        if (rows.length < 5) {
          report.skipped += 1;
          continue;
        }
        // Keep every legacy field; add the rows the contract expects.
        record.rows = rows;
        report.files += 1;
        report.rows += rows.length;
        if (WRITE) fs.writeFileSync(abs, `${JSON.stringify(record, null, 2)}\n`);
        console.log(`${WRITE ? "fixed" : "would fix"} ${path.relative(process.cwd(), abs)} (${rows.length} rows)`);
      }
    }
  }
}

console.log(
  `${WRITE ? "Added" : "Would add"} rows to ${report.files} legacy card(s) ` +
    `(${report.rows} rows; ${report.skipped} skipped).`,
);
if (!WRITE) console.log("Dry run — pass --write to apply.");
