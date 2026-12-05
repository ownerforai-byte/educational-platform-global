import type { Doc, Subject } from "@/lib/streams/docs-catalog";

export interface LanguageUnitSolutionEntry {
  key: string;
  classSlug: "class-11-notes" | "class-12-notes";
  subject: Extract<Subject, "English" | "Nepali">;
  unitId: string;
  title: string;
  topic: string;
  description: string;
  href: string;
}

export const LANGUAGE_UNIT_SOLUTIONS: readonly LanguageUnitSolutionEntry[] = [
  // Class 11 English — all 6 official NEB units
  {
    key: "lang-sol-eng11-language-development",
    classSlug: "class-11-notes",
    subject: "English",
    unitId: "language-development",
    title: "English XI Unit 1 — Language Development (Units 1–17) Solutions",
    topic: "Section I · Exercise Solutions",
    description:
      "Complete NEB exam solutions, comprehension Q&A, vocabulary banks, grammar boxes and writing models for all 17 thematic units.",
    href: "/resources/english-xi/unit-01-language-development-solutions.html",
  },
  {
    key: "lang-sol-eng11-language-and-grammar",
    classSlug: "class-11-notes",
    subject: "English",
    unitId: "language-and-grammar",
    title: "English XI Unit 2 — Grammar & Vocabulary Solutions",
    topic: "Grammar & Vocabulary · Solutions",
    description:
      "Structured grammar rules, vocabulary building strategies, communication usage drills and model exam exercises.",
    href: "/resources/english-xi/unit-02-language-and-grammar-solutions.html",
  },
  {
    key: "lang-sol-eng11-reading-and-comprehension",
    classSlug: "class-11-notes",
    subject: "English",
    unitId: "reading-and-comprehension",
    title: "English XI Unit 3 — Short Stories & Poems Solutions",
    topic: "Section II · Stories & Poems Solutions",
    description:
      "Full summaries, themes, character sketches and solved NEB comprehension & critical thinking questions for all 7 stories and 5 poems.",
    href: "/resources/english-xi/unit-03-reading-and-comprehension-solutions.html",
  },
  {
    key: "lang-sol-eng11-literature-essays-plays",
    classSlug: "class-11-notes",
    subject: "English",
    unitId: "literature-essays-plays",
    title: "English XI Unit 4 — Essays & One-Act Plays Solutions",
    topic: "Section II · Essays & Plays Solutions",
    description:
      "Complete textual answers, character analysis, dialogue context and long-answer models for all 5 essays and 3 one-act plays.",
    href: "/resources/english-xi/unit-04-literature-essays-plays-solutions.html",
  },
  {
    key: "lang-sol-eng11-writing-and-composition",
    classSlug: "class-11-notes",
    subject: "English",
    unitId: "writing-and-composition",
    title: "English XI Unit 5 — Writing & Composition Solutions",
    topic: "Writing & Composition · Solutions",
    description:
      "NEB formats, solved essays, formal & informal letters, emails, reports, articles, reviews and unseen passage practice.",
    href: "/resources/english-xi/unit-05-writing-and-composition-solutions.html",
  },
  {
    key: "lang-sol-eng11-critical-thinking",
    classSlug: "class-11-notes",
    subject: "English",
    unitId: "critical-thinking",
    title: "English XI Unit 6 — Critical Thinking & Literary Interpretation",
    topic: "Critical Thinking · Solutions",
    description:
      "Claim-evidence reasoning, close reading techniques, literary interpretation models and NEB long-answer practice.",
    href: "/resources/english-xi/unit-06-critical-thinking-solutions.html",
  },

  // Class 12 English — Units 13-20 supplement + 4 remaining official NEB units
  {
    key: "lang-sol-eng12-language-development-13-20",
    classSlug: "class-12-notes",
    subject: "English",
    unitId: "language-development",
    title: "English XII Unit 1 — Language Development (Units 13–20) Solutions",
    topic: "Section I · Units 13–20 Solutions",
    description:
      "Complete study notes, comprehension solutions, key points and writing models for History, Human Rights, Leisure, Fantasy, War & Peace, Music, Migration and Power & Politics.",
    href: "/resources/english-xii/unit-01-language-development-units-13-20-solutions.html",
  },
  {
    key: "lang-sol-eng12-literary-analysis",
    classSlug: "class-12-notes",
    subject: "English",
    unitId: "literary-analysis",
    title: "English XII Unit 2 — Literature (Stories, Poems, Essays & Plays) Solutions",
    topic: "Section II · Complete Literature Solutions",
    description:
      "Complete NEB solutions, summaries, themes and character analysis across all 7 short stories, 5 poems, 5 essays and 3 one-act plays.",
    href: "/resources/english-xii/unit-02-literary-analysis-solutions.html",
  },
  {
    key: "lang-sol-eng12-writing-skills",
    classSlug: "class-12-notes",
    subject: "English",
    unitId: "writing-skills",
    title: "English XII Unit 3 — Writing Skills Solutions",
    topic: "Writing Skills · Solutions",
    description:
      "Solved model essays, formal/informal letters, emails, reports, articles, note-making, reviews and comprehension exercises.",
    href: "/resources/english-xii/unit-03-writing-skills-solutions.html",
  },
  {
    key: "lang-sol-eng12-oral-communication",
    classSlug: "class-12-notes",
    subject: "English",
    unitId: "oral-communication",
    title: "English XII Unit 4 — Oral Communication Solutions",
    topic: "Oral Communication · Solutions",
    description:
      "Solved dialogue and role-play scripts, presentation outlines, debate arguments and listening comprehension exercises.",
    href: "/resources/english-xii/unit-04-oral-communication-solutions.html",
  },
  {
    key: "lang-sol-eng12-grammar",
    classSlug: "class-12-notes",
    subject: "English",
    unitId: "grammar",
    title: "English XII Unit 5 — Grammar & Mechanics Solutions",
    topic: "Grammar · Solutions",
    description:
      "Comprehensive solved exercises covering tenses, clauses, active/passive voice, narration, modals, conditionals and punctuation.",
    href: "/resources/english-xii/unit-05-grammar-solutions.html",
  },

  // Class 11 Nepali — remaining 3 units alongside existing sahitya-adhyayan ch01..ch12 docs
  {
    key: "lang-sol-nep11-bhasha-ra-vyakarana",
    classSlug: "class-11-notes",
    subject: "Nepali",
    unitId: "bhasha-ra-vyakarana",
    title: "नेपाली ११ एकाइ १ — भाषा र व्याकरण अभ्यास समाधान",
    topic: "भाषा र व्याकरण · समाधान",
    description:
      "पदप्रकरण, क्रिया-काल-वाच्य, समास, शब्द-निर्माण, वर्णविन्यास र व्याकरण अभ्यासको पूर्ण NEB-शैली समाधान।",
    href: "/resources/nepali-xi/unit-01-bhasha-ra-vyakarana-solutions.html",
  },
  {
    key: "lang-sol-nep11-lekhan-ra-rachana",
    classSlug: "class-11-notes",
    subject: "Nepali",
    unitId: "lekhan-ra-rachana",
    title: "नेपाली ११ एकाइ ३ — लेखन र रचना अभ्यास समाधान",
    topic: "लेखन र रचना · समाधान",
    description:
      "निबन्ध लेखन, औपचारिक/अनौपचारिक चिठी, संवाद, दैनिकी र वक्तृता-रचनाका सम्पूर्ण मोडेल उत्तर र अभ्यास।",
    href: "/resources/nepali-xi/unit-03-lekhan-ra-rachana-solutions.html",
  },
  {
    key: "lang-sol-nep11-katha-natak-ra-sanskriti",
    classSlug: "class-11-notes",
    subject: "Nepali",
    unitId: "katha-natak-ra-sanskriti",
    title: "नेपाली ११ एकाइ ४ — साहित्यिक विधा र संस्कृति अभ्यास समाधान",
    topic: "साहित्यिक विधा र संस्कृति · समाधान",
    description:
      "कथा, कविता, नाटक, व्यङ्ग्य र नेपाली सांस्कृतिक विविधतामा आधारित प्रश्नोत्तर र समीक्षात्मक समाधान।",
    href: "/resources/nepali-xi/unit-04-katha-natak-ra-sanskriti-solutions.html",
  },

  // Class 12 Nepali — all 4 official NEB units
  {
    key: "lang-sol-nep12-bhasha-tatha-vyakaran",
    classSlug: "class-12-notes",
    subject: "Nepali",
    unitId: "bhasha-tatha-vyakaran",
    title: "नेपाली १२ एकाइ १ — भाषा र व्याकरण अभ्यास समाधान",
    topic: "भाषा र व्याकरण · समाधान",
    description:
      "शब्दवर्ग, पदबन्ध, कारक-विभक्ति, समास, वाक्य रचना, शुद्धीकरण र मुहावरा-लोकोक्ति अभ्यासको सम्पूर्ण समाधान।",
    href: "/resources/nepali-xii/unit-01-bhasha-tatha-vyakaran-solutions.html",
  },
  {
    key: "lang-sol-nep12-sahitya-adhyayan",
    classSlug: "class-12-notes",
    subject: "Nepali",
    unitId: "sahitya-adhyayan",
    title: "नेपाली १२ एकाइ २ — निर्धारित पाठ (पाठ १–१२) अभ्यास समाधान",
    topic: "निर्धारित पाठ १–१२ · सम्पूर्ण समाधान",
    description:
      "आमाको सपना, विरहिणी दमयन्ती, घनघस्याको उकालो, एक चिहान, मातृत्व, गोर्खे, नेपाली पहिचान, सहकारी र जीवन मार्गसहित सबै १२ पाठको समाधान।",
    href: "/resources/nepali-xii/unit-02-sahitya-adhyayan-solutions.html",
  },
  {
    key: "lang-sol-nep12-lekhan-koushal",
    classSlug: "class-12-notes",
    subject: "Nepali",
    unitId: "lekhan-koushal",
    title: "नेपाली १२ एकाइ ३ — लेखन कौशल अभ्यास समाधान",
    topic: "लेखन कौशल · समाधान",
    description:
      "आवधिक निबन्ध, व्यावसायिक पत्र, प्रतिवेदन, सम्पादन, समीक्षा, सारांश र सृजनात्मक लेखनका सम्पूर्ण नमुना समाधान।",
    href: "/resources/nepali-xii/unit-03-lekhan-koushal-solutions.html",
  },
  {
    key: "lang-sol-nep12-sanskriti-tatha-samaj",
    classSlug: "class-12-notes",
    subject: "Nepali",
    unitId: "sanskriti-tatha-samaj",
    title: "नेपाली १२ एकाइ ४ — संस्कृति र समाज अभ्यास समाधान",
    topic: "संस्कृति र समाज · समाधान",
    description:
      "नेपाली संस्कृति, रीतिरिवाज, सामाजिक संरचना र साहित्यमा सामाजिक पहिचानसम्बन्धी गहन अभ्यास समाधान।",
    href: "/resources/nepali-xii/unit-04-sanskriti-tatha-samaj-solutions.html",
  },
];

export function languageUnitSolutionDocs(): Doc[] {
  return LANGUAGE_UNIT_SOLUTIONS.map((entry) => ({
    key: entry.key,
    title: entry.title,
    subject: entry.subject,
    topic: entry.topic,
    description: entry.description,
    href: entry.href,
    kind: "html",
    classSlug: entry.classSlug,
  }));
}
