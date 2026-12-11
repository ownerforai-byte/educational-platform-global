import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { PERIODIC_FILTERS } from "../frontend/features/periodic-table/index";

const out = resolve(process.cwd(), "android-native/app/src/main/assets/info/periodic-filters.json");

const categories = Object.values(PERIODIC_FILTERS).map((c) => ({
  id: c.id,
  name: c.name,
  badge: c.shortBadge,
  kind: c.classificationType,
  summary: c.oneLineSummary,
  config: c.generalElectronicConfig,
  characteristics: (c.keyCharacteristics ?? []).map((k) => ({ title: k.title, detail: k.detail })),
  traps: c.examTrapsAndExceptions ?? [],
  trends: c.periodicTrendFacts ?? [],
  ceeFacts: c.ceeFrequentFacts ?? [],
  symbolCount: (c.elementSymbols ?? []).length,
}));

if (categories.length === 0) throw new Error("No PERIODIC_FILTERS extracted");

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ categories }, null, 1));
console.log(categories.length, "categories →", out);
for (const c of categories) {
  console.log(" ", c.id, "| chars:", c.characteristics.length, "| traps:", c.traps.length, "| trends:", c.trends.length, "| cee:", c.ceeFacts.length);
}
