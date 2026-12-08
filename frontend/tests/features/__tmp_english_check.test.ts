import { it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { slugifySyllabusTopic } from "@/lib/core/syllabus";
import { noteMatchesTopic } from "@/lib/note-topic-match";
import { parseContentPath } from "@/lib/content/paths";

it("checks english topic matching", () => {
  const topicTitle = "Unit 1 — Education and Humanity";
  const topicSlug = slugifySyllabusTopic(topicTitle);
  console.log("TOPIC SLUG:", topicSlug);

  // Flat subject manifest (what the client loads)
  const manifestPath = join(process.cwd(), "public/data/syllabus-notes/english/_manifest.json");
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as Array<Record<string, unknown>>;
  console.log("MANIFEST ENTRIES:", manifest.length);
  console.log("MANIFEST UNITS:", [...new Set(manifest.map((m) => m.unitSlug))].slice(0, 10));
  const matching = manifest.filter((m) =>
    noteMatchesTopic(m.topicSlug as string | undefined, m.filename as string, topicSlug),
  );
  console.log("MATCHING ENTRIES:", matching.length, matching.slice(0, 3).map((m) => `${m.unitSlug}/${m.filename}`));

  // Supplementary corpus manifest
  const supp = JSON.parse(readFileSync(join(process.cwd(), "public/data/content/manifest.json"), "utf8")) as Array<{ path: string }>;
  const eng = supp.filter((s) => s.path.includes("english"));
  console.log("CORPUS ENGLISH PATHS:", eng.length, eng.slice(0, 3).map((e) => e.path));
  for (const s of eng.slice(0, 20)) {
    const parsed = parseContentPath(s.path);
    if (parsed) console.log("  parsed:", parsed.classDir, parsed.subjectSlug, parsed.unitSlug, "kind", parsed.kind);
  }
});
