import { tmpdir } from "node:os";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "vitest";
import { parseContentPath, UNIT_DIR_ALIASES } from "@/lib/content/paths";
import { getSyllabusByClass, getUnitTopicEntries } from "@/lib/core/syllabus";

const ROOT = path.join(process.cwd(), "..", "content");

describe("dead topic pins", () => {
  it("analyses", () => {
    const output = path.join(tmpdir(), "neb");
    fs.mkdirSync(output, { recursive: true });
    const units = new Map<string, Array<{ slug: string; title: string }>>();
    for (const track of ["class-11-notes", "class-12-notes"]) {
      const syl = getSyllabusByClass(track);
      if (!syl) continue;
      for (const s of syl.subjects) {
        for (const u of s.units) {
          units.set(
            `${track.replace(/-notes$/, "")}/${s.slug}/${u.id}`,
            getUnitTopicEntries(u).map((t) => ({ slug: t.slug, title: t.title })),
          );
        }
      }
    }
    const norm = (s: string) => s.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
    const rows: Array<{ file: string; unit: string; slug: string; title: string; reason: string }> = [];
    (function walk(dir: string) {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) continue;
        if (!e.name.endsWith(".json")) continue;
        void p;
      }
    })(ROOT);
    const allFiles: string[] = [];
    (function walk2(dir: string) {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) {
          if (e.name === "archive") continue;
          walk2(p);
        } else if (e.name.endsWith(".json")) allFiles.push(p);
      }
    })(ROOT);
    for (const abs of allFiles) {
      const rel = path.relative(ROOT, abs).split(path.sep).join("/");
      const parsed = parseContentPath(rel);
      if (!parsed?.classDir || !parsed.unitSlug) continue;
      let data: Record<string, unknown>;
      try {
        data = JSON.parse(fs.readFileSync(abs, "utf8"));
      } catch {
        continue;
      }
      const declaredUnit =
        (typeof data.unitSlug === "string" && data.unitSlug) || parsed.unitSlug;
      const unit = UNIT_DIR_ALIASES[declaredUnit] ?? declaredUnit;
      const topics = units.get(`${parsed.classDir}/${parsed.subjectSlug}/${unit}`);
      if (!topics) continue;
      const slug = typeof data.topicSlug === "string" ? data.topicSlug : "";
      const title = typeof data.topicTitle === "string" ? data.topicTitle : "";
      if (!slug && !title) continue;
      const ok = topics.some((t) => t.slug === slug || t.title === title);
      if (ok) continue;
      const byNormTitle = topics.find((t) => title && norm(t.title) === norm(title));
      const byNormSlug = topics.find((t) => slug && t.slug === norm(slug).replace(/ /g, "-"));
      let reason = "clear";
      if (byNormTitle || byNormSlug) reason = "normalize";
      rows.push({ file: rel, unit, slug, title, reason });
    }
    const counts = { total: rows.length, normalize: rows.filter((r) => r.reason === "normalize").length, clear: rows.filter((r) => r.reason === "clear").length };
    fs.writeFileSync(
      path.join(output, "topic-pins.json"),
      JSON.stringify({ counts, rows }, null, 1),
    );
    fs.writeFileSync(path.join(output, "topic-pins-sample.txt"),
      rows.slice(0, 80).map((r) => `${r.reason.padEnd(9)} ${r.file} :: slug="${r.slug}" title="${r.title.slice(0, 70)}"`).join("\n"));
  }, 180_000);
});
