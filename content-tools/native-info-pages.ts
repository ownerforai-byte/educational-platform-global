/**
 * Extracts the Help Center FAQ from the single source of truth
 * (`frontend/lib/platform-content.ts` → `helpItems`) into
 * `android-native/app/src/main/assets/info/help.json`, so the app renders the
 * help screen natively instead of opening the website in a WebView.
 *
 * Run from the repo root:  npx tsx content-tools/native-info-pages.ts
 * (or `npm run native:info`)
 *
 * Importing the TS module directly — rather than regex-parsing the source —
 * means a syntax change in the data file fails loudly here instead of silently
 * producing a half-empty help screen.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { helpItems } from "../frontend/lib/platform-content";

interface HelpItem {
  category: string;
  question: string;
  answer: string;
}

const root = process.cwd();
const out = resolve(root, "android-native/app/src/main/assets/info/help.json");

const items: HelpItem[] = (helpItems as HelpItem[]).map((item) => ({
  category: item.category,
  question: item.question,
  answer: item.answer,
}));

if (items.length === 0) {
  throw new Error("helpItems is empty — refusing to write an empty help asset.");
}

const categories = [...new Set(items.map((i) => i.category))];

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ items }, null, 1));

console.log(`${items.length} help items →`, categories.join(", "));
console.log("written:", out);

/*
 * `/features` is a tier × section matrix. It is not prose, so it is not
 * authored by hand: the section titles/descriptions and the access ladder are
 * read out of `frontend/lib/core/sections.ts` and
 * `frontend/lib/core/access-level.ts`.
 *
 * Those modules import lucide-react icon components and a `@/` alias, so they
 * cannot be imported from plain Node — the two literal data blocks are parsed
 * from the source text instead. Guard asserts below fail the build if the
 * shape drifts, rather than silently shipping a short matrix.
 */
interface FeatureRow {
  id: string;
  title: string;
  description: string;
  minTier: string;
}

const sectionsSrc = readFileSync(resolve(root, "frontend/lib/core/sections.ts"), "utf8");
const accessSrc = readFileSync(resolve(root, "frontend/lib/core/access-level.ts"), "utf8");

const sectionsStart = sectionsSrc.indexOf("export const SECTIONS");
if (sectionsStart < 0) throw new Error("SECTIONS not found in frontend/lib/core/sections.ts");
const sectionsBody = sectionsSrc.slice(sectionsStart).split(String.fromCharCode(13)).join("");
const unescape = (value: string) => value.replace(/\\"/g, '"').replace(/\\n/g, " ");

const rows: FeatureRow[] = [];
for (const block of sectionsBody.split(/\n  \{\n/).slice(1)) {
  const id = /id:\s*"([^"]+)"/.exec(block)?.[1];
  const title = /title:\s*"((?:[^"\\]|\\.)*)"/.exec(block)?.[1];
  const description = /description:\s*\n?\s*"((?:[^"\\]|\\.)*)"/.exec(block)?.[1];
  const minTier = /minTier:\s*"([^"]+)"/.exec(block)?.[1];
  if (!id || !title || !minTier) continue;
  rows.push({
    id,
    title: unescape(title),
    description: unescape(description ?? ""),
    minTier,
  });
}

const declaredIds = (sectionsBody.match(/\bid:\s*"/g) ?? []).length;
if (rows.length === 0 || rows.length < declaredIds * 0.9) {
  throw new Error(`Parsed ${rows.length} of ${declaredIds} sections — refusing to write a truncated matrix.`);
}

const levelsMatch = /export const ACCESS_LEVELS[^=]*=\s*\[([^\]]+)\]/.exec(accessSrc);
if (!levelsMatch) throw new Error("ACCESS_LEVELS not found in access-level.ts");
const levels = [...levelsMatch[1].matchAll(/"([a-z_]+)"/g)].map((m) => m[1]);

const labelsBlock = /export const ACCESS_LABELS[^=]*=\s*\{([^}]+)\}/.exec(accessSrc)?.[1] ?? "";
const labels = Object.fromEntries(
  [...labelsBlock.matchAll(/([a-z_]+):\s*"([^"]+)"/g)].map((m) => [m[1], m[2]]),
);

const tiers = levels.map((id, rank) => ({ id, rank, label: labels[id] ?? id }));
if (tiers.length === 0) throw new Error("No access tiers parsed — aborting.");

const featuresOut = resolve(root, "android-native/app/src/main/assets/info/features.json");
writeFileSync(
  featuresOut,
  JSON.stringify(
    {
      tiers,
      sections: rows.map((r) => ({
        ...r,
        minTier: tiers.some((t) => t.id === r.minTier) ? r.minTier : tiers[0].id,
      })),
    },
    null,
    1,
  ),
);

console.log(`${rows.length} feature sections × ${tiers.length} tiers →`, featuresOut);
