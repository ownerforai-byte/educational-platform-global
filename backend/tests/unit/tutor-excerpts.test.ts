import { expect, it, vi } from "vitest";
import { tutorExcerpts } from "../../src/ai/vector-retrieval";

const sources = [{ id: "primary", classLevel: "class-11", subject: "physics" }];
const match = {
  id: "chunk", source_id: "extra", class_level: "class-11", subject: "physics",
  unit: "1", topic_slug: "units", title: "Units", section_label: "SI",
  similarity: 0.8, content: "The SI unit of length is the metre.",
};

it("bounds tutor excerpts to distinct, relevant records in the same scope", async () => {
  const search = vi.fn(async () => [
    { ...match, source_id: "primary" }, { ...match, class_level: "class-12" },
    { ...match, subject: "chemistry" }, { ...match, similarity: 0.1 }, match, match,
  ]);
  const result = await tutorExcerpts("SI length", sources, search);
  expect(search).toHaveBeenCalledWith("SI length", { classLevel: "class-11", subject: "physics", limit: 6 });
  expect(result.split("\n").slice(1)).toEqual([JSON.stringify({ title: match.title, text: match.content })]);
});

it("keeps lexical answers on missing scope, conflicting grade or failed search", async () => {
  const search = vi.fn(async () => { throw new Error("offline"); });
  expect(await tutorExcerpts("units", [], search)).toBe("");
  expect(await tutorExcerpts("Grade 12 units", sources, search)).toBe("");
  expect(search).not.toHaveBeenCalled();
  expect(await tutorExcerpts("units", sources, search)).toBe("");
  expect(search).toHaveBeenCalledOnce();
});
