import { loadData } from "@/lib/data-loader";
import { classDirOfTrack, parseContentPath } from "@/lib/content/paths";
import type { LanguageStudy } from "@/lib/content/schema/language-study";
import { pickCanonicalNoteEntry } from "@/lib/note-topic-match";

type CorpusManifestEntry = {
  path: string;
  data: {
    topicSlug?: string;
    notes?: string[];
    languageStudy?: LanguageStudy;
  };
};

export async function loadTopicLanguageStudy(
  classSlug: string,
  subjectSlug: string,
  unitSlug: string,
  topicSlug: string,
): Promise<LanguageStudy | null> {
  const manifest = await loadData<CorpusManifestEntry[]>("content/manifest.json");
  if (!Array.isArray(manifest)) return null;

  const classDir = classDirOfTrack(classSlug);
  const candidates = manifest.flatMap((entry) => {
    const parsed = parseContentPath(entry.path);
    if (
      parsed?.kind !== "concepts" ||
      parsed.classDir !== classDir ||
      parsed.subjectSlug !== subjectSlug ||
      parsed.unitSlug !== unitSlug
    ) {
      return [];
    }
    return [{
      entry,
      topicSlug: entry.data.topicSlug,
      filename: entry.path.split("/").at(-1),
      noteChars: entry.data.notes?.reduce((total, note) => total + note.length, 0) ?? 0,
    }];
  });

  const canonical = pickCanonicalNoteEntry(candidates, topicSlug);
  return canonical?.entry.data.languageStudy ?? null;
}
