import { permanentRedirect } from "next/navigation";
import { getSubjectSyllabus, getUnitTopicEntries } from "@/lib/core/syllabus";
import { findCorpusRoot } from "@/lib/home-rails-corpus";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

/**
 * The note's topicSlug from its JSON, or from a renamed sibling when the old
 * file name is gone (a note indexed as 04-inductive-effect may now live as
 * 06-inductive-effect-plus-i-and-minus-i-effect). The keyword match wins
 * because a numeric prefix can be shared by several notes; the prefix is the
 * last resort.
 */
function topicSlugForNote(dir: string, noteId: string): string | null {
  const readTopic = (file: string): string | null => {
    try {
      const record = JSON.parse(readFileSync(path.join(dir, file), "utf8")) as { topicSlug?: unknown };
      return typeof record.topicSlug === "string" && record.topicSlug.trim() ? record.topicSlug.trim() : null;
    } catch {
      return null;
    }
  };
  const exact = readTopic(`${noteId}.json`);
  if (exact) return exact;
  const prefix = noteId.split("-")[0];
  const keyword = noteId.split("-").slice(1).join("-");
  let files: string[] = [];
  try {
    files = readdirSync(dir).filter((f) => f.endsWith(".json"));
  } catch {
    return null;
  }
  const keywordMatch = files.find((f) => keyword && f.includes(keyword));
  const samePrefix = files.find((f) => f.startsWith(`${prefix}-`));
  const candidate = keywordMatch ?? samePrefix;
  return candidate ? readTopic(candidate) : null;
}

const CLASS_SLUG = "class-11-notes";

/**
 * Legacy note URL: /class-11-notes/{subject}/{unit}/{NN-topic}.
 *
 * Old deploys linked each classified note file directly
 * (content/notes/concepts/class-11/{subject}/{unit}/{NN-topic}.json), and
 * those URLs are still indexed. The file's own unitSlug/topicSlug fields map
 * it to the canonical topic page, so answer with a permanent redirect
 * instead of a 404. Unknown notes fall back to the unit page.
 */
export default async function LegacyNotePage({
  params,
}: {
  params: Promise<{ subject: string; unit: string; noteId: string }>;
}) {
  const { subject, unit, noteId } = await params;
  const subjectData = getSubjectSyllabus(CLASS_SLUG, subject);
  if (!subjectData?.units.some((u) => u.id === unit)) {
    permanentRedirect(`/${CLASS_SLUG}/${subject}`);
  }

  const dir = path.join(
    findCorpusRoot(),
    "content",
    "notes",
    "concepts",
    "class-11",
    subject,
    unit,
  );
  const topicSlug = topicSlugForNote(dir, noteId);

  const unitData = subjectData.units.find((u) => u.id === unit);
  const topicExists =
    topicSlug !== null &&
    unitData !== undefined &&
    getUnitTopicEntries(unitData).some((t) => t.slug === topicSlug);
  if (topicExists) {
    permanentRedirect(
      `/${CLASS_SLUG}/${subject}/chapters/${unit}/topics/${topicSlug}`,
    );
  }
  permanentRedirect(`/${CLASS_SLUG}/${subject}/chapters/${unit}`);
}
