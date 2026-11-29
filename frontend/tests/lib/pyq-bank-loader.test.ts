import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/data-loader", () => ({
  loadData: async (path: string) => {
    if (path === "content/manifest.json") return [];
    if (path === "r-export/manifest.json") return [];
    if (path !== "content/_index.json") throw new Error(`Unexpected source: ${path}`);
    return {
      "drills/class-11/physics/kinematics/01-concepts.json": {
        unitSlug: "kinematics",
        questions: [
          {
            id: "displacement-drill",
            question: "Can displacement be zero after motion?",
            solution: "Yes, for a round trip.",
            concept: "Displacement versus distance",
            marks: 1,
          },
        ],
      },
      "practice/practicals/class-11/physics/measurement/01-lab.json": {
        unitSlug: "measurement",
        questions: [
          {
            question: "How is uncertainty reduced?",
            solution: "Repeat and average measurements.",
          },
        ],
      },
    };
  },
}));

import { getSubjectPyqBank } from "@/features/pyqs/pyq-bank";

describe("subject bank loader", () => {
  it("loads drills and practicals from root-level content sections", async () => {
    const bank = await getSubjectPyqBank("class-11-notes", "physics");

    expect(bank.drills).toEqual([
      {
        id: "displacement-drill",
        question: "Can displacement be zero after motion?",
        solution: "Yes, for a round trip.",
        concept: "Displacement versus distance",
        unit: "kinematics",
        marks: 1,
        kind: "concept",
      },
      {
        id: "practice/practicals/class-11/physics/measurement/01-lab.json#0",
        question: "How is uncertainty reduced?",
        solution: "Repeat and average measurements.",
        unit: "measurement",
        kind: "practical",
      },
    ]);
  });
});
