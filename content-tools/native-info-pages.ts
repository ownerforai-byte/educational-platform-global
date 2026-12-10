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
import { guides, helpItems } from "../frontend/lib/platform-content";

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

/*
 * `/periodic-table` — the full 118-element dataset already lives in
 * `frontend/features/lab/components/chemistry-lab.tsx`. Reading it from there
 * means the app shows the same numbers as the website instead of a hand-typed
 * subset. Parsed from source text because that file is a React component.
 */
const labSrc = readFileSync(
  resolve(root, "frontend/features/lab/components/chemistry-lab.tsx"),
  "utf8",
).replace(/\r\n/g, "\n");

const ELEMENT_RE =
  /number:\s*(\d+),\s*symbol:\s*"([^"]+)",\s*name:\s*"([^"]+)",\s*mass:\s*([\d.]+),\s*category:\s*"([^"]+)",\s*electronConfig:\s*"([^"]*)",\s*phase:\s*"([^"]+)",\s*summary:\s*"([^"]*)",\s*row:\s*(\d+),\s*col:\s*(\d+)/g;

const elements = [...labSrc.matchAll(ELEMENT_RE)].map((m) => ({
  number: Number(m[1]),
  symbol: m[2],
  name: m[3],
  mass: Number(m[4]),
  category: m[5],
  electronConfig: m[6],
  phase: m[7],
  summary: m[8],
  row: Number(m[9]),
  col: Number(m[10]),
}));

if (elements.length < 110) {
  throw new Error("Parsed only " + elements.length + " elements — the periodic table asset would be incomplete.");
}

const elementsOut = resolve(root, "android-native/app/src/main/assets/info/elements.json");
writeFileSync(elementsOut, JSON.stringify({ elements }, null, 1));
console.log(elements.length + " elements →", elementsOut);

/*
 * `/plans` — the tier cards (name, audience, feature bullets, CTA label) come
 * from `frontend/components/plans/tier-cards.tsx`. No prices are involved: the
 * page describes access levels only.
 */
const tierSrc = readFileSync(resolve(root, "frontend/components/plans/tier-cards.tsx"), "utf8")
  .replace(/\r\n/g, "\n");
const tierStart = tierSrc.indexOf("export const TIER_CARDS");
if (tierStart < 0) throw new Error("TIER_CARDS not found");

const tierCards = [];
for (const block of tierSrc.slice(tierStart).split(/\n  \{\n/).slice(1)) {
  const id = /id:\s*"([^"]+)"/.exec(block)?.[1];
  const name = /name:\s*"([^"]+)"/.exec(block)?.[1];
  const who = /who:\s*"([^"]*)"/.exec(block)?.[1];
  const featuresBlock = /features:\s*\[([\s\S]*?)\]/.exec(block)?.[1] ?? "";
  const features = [...featuresBlock.matchAll(/"([^"]*)"/g)].map((m) => m[1]);
  const ctaLabel = /cta:\s*\{[^}]*label:\s*"([^"]*)"/.exec(block)?.[1] ?? null;
  const ctaHref = /cta:\s*\{[^}]*href:\s*"([^"]*)"/.exec(block)?.[1] ?? null;
  if (!id || !name) continue;
  tierCards.push({ id, name, who: who ?? "", features, ctaLabel, ctaHref });
}
if (tierCards.length === 0) throw new Error("No tier cards parsed — aborting.");

const plansOut = resolve(root, "android-native/app/src/main/assets/info/plans.json");
writeFileSync(plansOut, JSON.stringify({ cards: tierCards }, null, 1));
console.log(tierCards.length + " plan cards →", plansOut);

/*
 * `/blog` — the study journal. `guides` is the same array the website renders,
 * so titles, summaries and full section bodies stay identical. The app shows the
 * list and the article natively; there is no per-article fetch.
 */
interface GuideSectionRow {
  title: string;
  paragraphs: string[];
}

interface GuideRow {
  slug: string;
  category: string;
  title: string;
  summary: string;
  description: string;
  updated: string;
  sections: GuideSectionRow[];
}

const guideRows: GuideRow[] = guides.map((g) => ({
  slug: g.slug,
  category: g.category,
  title: g.title,
  summary: g.summary,
  description: g.description,
  updated: g.updated,
  sections: (g.sections ?? []).map((s) => ({
    title: s.title,
    paragraphs: s.paragraphs ?? [],
  })),
}));

if (guideRows.length === 0 || guideRows.some((g) => !g.slug || !g.title)) {
  throw new Error("guides parsed incorrectly — refusing to write an empty journal asset.");
}

const guidesOut = resolve(root, "android-native/app/src/main/assets/info/guides.json");
writeFileSync(guidesOut, JSON.stringify({ guides: guideRows }, null, 1));
console.log(guideRows.length + " journal guides →", guidesOut);
