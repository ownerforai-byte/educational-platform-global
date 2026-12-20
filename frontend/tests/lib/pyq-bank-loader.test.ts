import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/data-loader", () => ({
  loadData: async (path: string) => {
    if (path === "content/manifest.json") return [
      {
        path: "practice/questions/class-11/physics/kinematics/01-neb-2079.json",
        data: {
          year: 2079,
          questions: [{ question: "Duplicate manifest question" }],
        },
      },
      {
        path: "practice/questions/class-11/physics/dynamics/02-neb-2078.json",
        data: {
          year: 2078,
          unitSlug: "dynamics",
          questions: [{ question: "Manifest fallback question", marks: 3 }],
        },
      },
      // class-12: absent from the (retired) index — drills and practicals must
      // ride the manifest fallback, exactly like production after 7bb51358.
      {
        path: "drills/class-12/physics/kinematics/01-drills.json",
        data: {
          unitSlug: "kinematics",
          questions: [{ id: "manifest-drill", question: "Manifest drill question", solution: "because", marks: 1 }],
        },
      },
      {
        path: "practicals/class-12/physics/kinematics/01-practicals.json",
        data: {
          questions: [{ question: "Manifest practical question", unitSlug: "kinematics" }],
        },
      },
    ];
    if (path === "r-export/manifest.json") return [];
    if (path !== "content/_index.json") throw new Error(`Unexpected source: ${path}`);
    return {
      "practice/questions/class-11/physics/kinematics/01-neb-2079.json": {
        year: 2079,
        unitSlug: "kinematics",
        questions: [{ question: "Index question", marks: 2 }],
      },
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
      "practice/questions/class-11/physics/kinematics/03-neb-2025.json": {
        title: "Authored practice",
        year: null,
        unitSlug: "kinematics",
        questions: [{ question: "Yearless practice question" }],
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

  it("keeps an explicit year:null bank out of year cards", async () => {
    const bank = await getSubjectPyqBank("class-11-notes", "physics");

    // The filename says 2025, but year:null means authored practice: it must
    // never be presented as a 2025 exam paper.
    expect(bank.pyqs.map((year) => year.year)).not.toContain(2025);
    expect(bank.practice).toEqual([
      {
        id: "practice/questions/class-11/physics/kinematics/03-neb-2025.json",
        title: "Authored practice",
        unit: "kinematics",
        examSource: undefined,
        questions: [{ question: "Yearless practice question" }],
      },
    ]);
  });

  it("uses manifest question fallbacks without duplicating indexed banks", async () => {
    const bank = await getSubjectPyqBank("class-11-notes", "physics");

    expect(bank.pyqs.map((year) => year.year)).toEqual([2079, 2078]);
    expect(bank.pyqs[0].questions).toEqual([
      { question: "Index question", marks: 2 },
    ]);
    expect(bank.pyqs[1].units).toEqual(["dynamics"]);
    expect(bank.pyqs[1].questions).toEqual([
      { question: "Manifest fallback question", marks: 3 },
    ]);
  });

  it("reads drills and practicals from the manifest when the index has none", async () => {
    // content/_index.json was retired from public/data; the manifest entries
    // indexed by build-supplemental-index.mjs are the only shipped source.
    const bank = await getSubjectPyqBank("class-12-notes", "physics");

    expect(bank.drills).toEqual([
      {
        id: "manifest-drill",
        question: "Manifest drill question",
        solution: "because",
        unit: "kinematics",
        marks: 1,
        kind: "concept",
      },
      {
        id: "practicals/class-12/physics/kinematics/01-practicals.json#0",
        question: "Manifest practical question",
        unit: "kinematics",
        kind: "practical",
      },
    ]);
  });
});
