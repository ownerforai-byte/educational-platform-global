import { beforeEach, describe, expect, it, vi } from "vitest";
import { loadData } from "@/lib/data-loader";
import { loadTopicLanguageStudy } from "@/lib/content/language-study-loader";
import type { LanguageStudy } from "@/lib/content/schema/language-study";

vi.mock("@/lib/data-loader", () => ({ loadData: vi.fn() }));

const study: LanguageStudy = {
  kind: "literature",
  forms: ["short story"],
  overview: "A short story develops a conflict in a compact narrative.",
  dictionary: [],
  analysis: [],
  workedExamples: [],
  exercises: {},
};

describe("loadTopicLanguageStudy", () => {
  beforeEach(() => vi.mocked(loadData).mockReset());

  it("loads the canonical exact-topic note from the full corpus manifest", async () => {
    vi.mocked(loadData).mockResolvedValue([
      {
        path: "notes/concepts/class-11/english/reading-and-comprehension/01-other-story.json",
        data: { topicSlug: "other-story", notes: ["A much longer unrelated note."] },
      },
      {
        path: "notes/concepts/class-11/english/reading-and-comprehension/02-the-selfish-giant.json",
        data: { topicSlug: "the-selfish-giant", notes: ["Short."], languageStudy: study },
      },
      {
        path: "notes/concepts/class-12/english/literary-analysis/03-the-selfish-giant.json",
        data: { topicSlug: "the-selfish-giant", notes: ["Wrong class."], languageStudy: { ...study, overview: "Wrong class." } },
      },
    ]);

    await expect(
      loadTopicLanguageStudy("class-11-notes", "english", "reading-and-comprehension", "the-selfish-giant"),
    ).resolves.toBe(study);
    expect(loadData).toHaveBeenCalledWith("content/manifest.json");
  });

  it("returns null when the topic has no structured study", async () => {
    vi.mocked(loadData).mockResolvedValue([
      {
        path: "notes/concepts/class-11/english/reading-and-comprehension/01-story.json",
        data: { topicSlug: "story", notes: ["A legacy note."] },
      },
    ]);

    await expect(
      loadTopicLanguageStudy("class-11-notes", "english", "reading-and-comprehension", "story"),
    ).resolves.toBeNull();
  });
});
