/**
 * THE STUDY-DOCUMENTS CATALOG — the single source of truth for every document
 * the platform ships (PDFs under /pdfs, everything else under /materials).
 *
 * Owner request (2026-10-23): "resources(all docs and added pdfs here)" — the
 * per-topic Resources tab must list ALL documents and added PDFs, so the
 * catalog is shared by the PDF Library page (/pdfs) and the per-topic content
 * tabs (components/content/content-tabs.tsx) instead of living inside one
 * page. New documents and added PDFs are registered HERE.
 */

export type Kind = "pdf" | "html" | "md" | "docx";
export type Subject =
  | "Biology"
  | "Physics"
  | "Chemistry"
  | "Mathematics"
  | "English"
  | "Nepali";

export type Doc = {
  key: string;
  title: string;
  subject: Subject;
  topic: string;
  description: string;
  href: string;
  kind: Kind;
  /** Which class track the document belongs to. Defaults to class 11 —
   *  the historical behaviour — so existing entries need no change. */
  classSlug?: string;
};

import {
  PHYSICS_XI_SOLUTION_UNITS,
  physicsXiSolutionDocKey,
  physicsXiSolutionUrl,
} from "./physics-xi-solutions";
import { languageUnitSolutionDocs } from "./language-unit-solutions";

// Static study materials. PDFs live under /pdfs, everything else under /materials
// (both served from frontend/public, so they need no backend / auth).
export const PDFS_DIR = "/pdfs";
export const MAT_DIR = "/materials";
/** Class-track slug for documents filed under class 12 (mirrors
 *  chapter-resources.ts's CLASS_12; kept local to avoid an import cycle). */
const CLASS_12_NOTES = "class-12-notes";

/**
 * Old is Gold (Asmita Publication) Class 11 solution banks, hosted on Google
 * Drive. Only the verified Drive file ids are recorded here - the ids were
 * resolved from the publisher-mirror download pages, never invented:
 *   physics     1FY3cSHGlZetFhzUZU8hOJGWWuSWSASEk  (186 pages)
 *   chemistry   1CqSra69Tn_D9iFLKFEIPhIRjC2PHMSjr  (387 pages)
 *   mathematics 1n4-6ryBzVQLCWvIWqzsaym8bUuRzTJg1  (314 pages)
 * `frameSrcFor` turns each into its Drive /preview URL for the Direct stream.
 */
const driveDoc = (id: string) => `https://drive.google.com/file/d/${id}/view`;

export const OLD_IS_GOLD_DOCS: Doc[] = [
  {
    key: "old-is-gold-physics-11",
    title: "Old is Gold Solutions — Physics (Class 11)",
    subject: "Physics",
    topic: "Class 11 · Old is Gold question bank",
    description:
      "Solved past-year question bank for Grade 11 Physics by Asmita Publication, streamed from Google Drive.",
    href: driveDoc("1FY3cSHGlZetFhzUZU8hOJGWWuSWSASEk"),
    kind: "pdf",
  },
  {
    key: "old-is-gold-chemistry-11",
    title: "Old is Gold Solutions — Chemistry (Class 11)",
    subject: "Chemistry",
    topic: "Class 11 · Old is Gold question bank",
    description:
      "Solved past-year question bank for Grade 11 Chemistry by Asmita Publication, streamed from Google Drive.",
    href: driveDoc("1CqSra69Tn_D9iFLKFEIPhIRjC2PHMSjr"),
    kind: "pdf",
  },
  {
    key: "old-is-gold-mathematics-11",
    title: "Old is Gold Solutions — Mathematics (Class 11)",
    subject: "Mathematics",
    topic: "Class 11 · Old is Gold question bank",
    description:
      "Solved past-year question bank for Grade 11 Mathematics by Asmita Publication, streamed from Google Drive.",
    href: driveDoc("1n4-6ryBzVQLCWvIWqzsaym8bUuRzTJg1"),
    kind: "pdf",
  },
];

export const DOCS: Doc[] = [
  // ── Biology ───────────────────────────────────────────────────────────
  {
    key: "cdc-grade11-biology-textbook",
    title: "Biology Grade 11 — CDC Textbook (Feedback Copy, 2081)",
    subject: "Biology",
    topic: "Class 11 · Official textbook",
    description:
      "Complete Grade 11 Biology textbook published by Nepal's Curriculum Development Centre (CDC), streamed from the official government media host.",
    href: "https://giwmscdnone.gov.np/media/pdf_upload/3.%20Reduced-Biology_grade_11_ck4uozj.pdf",
    kind: "pdf",
  },
  {
    key: "study-hub",
    title: "Study Hub — Biology · Chemistry · Physics",
    subject: "Biology",
    topic: "Cross-subject · Illustrated",
    description:
      "Full-syllabus illustrated study hub across Biology, Chemistry and Physics with searchable chapters and inline diagrams (self-contained).",
    href: `${MAT_DIR}/STUDY_HUB.html`,
    kind: "html",
  },
  {
    key: "pioneer-grade11-biology-examcram",
    title: "Pioneer Grade 11 Biology — Exam Cram (Enhanced)",
    subject: "Biology",
    topic: "Class 11 · Full syllabus",
    description:
      "Full-syllabus rapid revision across Class 11 Biology — enhanced layout with section bookmarks and model answers.",
    href: `${PDFS_DIR}/pioneer-grade11-biology-examcram.pdf`,
    kind: "pdf",
  },
  {
    key: "bacteria-nutrition-classified-v2",
    title: "Nutrition in Bacteria — Fully Classified",
    subject: "Biology",
    topic: "Class 11/12 · Study guide",
    description:
      "Every nutritional type sorted by energy, carbon and electron source — tables, diagrams, 4-mark and 4.8-mark answer blocks.",
    href: `${PDFS_DIR}/bacteria-nutrition-classified-v2.pdf`,
    kind: "pdf",
  },
  {
    key: "biology-8mark-long-questions",
    title: "Biology — Probable 8-Mark Long Questions",
    subject: "Biology",
    topic: "Class 11 · Model answers",
    description:
      "Sixteen probable long-answer questions with full model answers, diagrams and marking points.",
    href: `${PDFS_DIR}/biology-8mark-long-questions.pdf`,
    kind: "pdf",
  },
  {
    key: "biology-8mark-core-outlets",
    title: "Biology — 8-Mark Core Outlets",
    subject: "Biology",
    topic: "Class 11 · Model answers",
    description:
      "Core 8-mark long-answer outlets with point-by-point diagrams, marking schemes, and revision outlines.",
    href: `${PDFS_DIR}/biology-8mark-core-outlets.pdf`,
    kind: "pdf",
  },
  {
    key: "intro-microbiology-kingdom-monera",
    title: "Introductory Microbiology — Kingdom Monera",
    subject: "Biology",
    topic: "Class 11 · Notes",
    description:
      "Monera characteristics, bacterial structure and classification — compact revision notes.",
    href: `${PDFS_DIR}/bacteria.pdf`,
    kind: "pdf",
  },
  {
    key: "meiosis-cell-division",
    title: "Meiosis — Cell Division",
    subject: "Biology",
    topic: "Class 11 · Diagrams",
    description:
      "Illustrated meiosis walkthrough with the stages of cell division laid out step by step.",
    href: `${PDFS_DIR}/meiosis.pdf`,
    kind: "pdf",
  },
  {
    key: "cell-biology-masterclass-slides",
    title: "Cell Biology — Masterclass Slides",
    subject: "Biology",
    topic: "Slides",
    description: "Optimised slide-style notes covering the full cell-biology unit.",
    href: `${MAT_DIR}/cell-biology-masterclass-slides.md`,
    kind: "md",
  },
  {
    key: "biology-units-1to5-mindmap-architecture",
    title: "Biology Units 1–5 — Mindmap Architecture",
    subject: "Biology",
    topic: "Study Material",
    description: "Concept-mindmap architecture for Biology Units 1 to 5.",
    href: `${MAT_DIR}/biology-units-1to5-mindmap-architecture.docx`,
    kind: "docx",
  },
  {
    key: "biology-units-1to5-conceptual-notes",
    title: "Biology Units 1–5 — Conceptual Study Notes",
    subject: "Biology",
    topic: "Study Material",
    description: "Conceptual study notes for Biology Units 1 to 5.",
    href: `${MAT_DIR}/biology-units-1to5-conceptual-notes.docx`,
    kind: "docx",
  },

  // ── Physics ───────────────────────────────────────────────────────────
  {
    key: "cdc-grade11-physics-textbook",
    title: "Physics Grade 11 — CDC Textbook (Feedback Copy, 2081)",
    subject: "Physics",
    topic: "Class 11 · Official textbook",
    description:
      "Complete Grade 11 Physics textbook published by Nepal's Curriculum Development Centre (CDC), streamed from the official government media host.",
    href: "https://giwmscdnone.gov.np/media/pdf_upload/1.%20Reduced-%20Grde-11-Physics_ogc1tkt.pdf",
    kind: "pdf",
  },
  {
    key: "ideal-and-real-gases-notes",
    title: "Ideal & Real Gases — Notes",
    subject: "Physics",
    topic: "Thermodynamics",
    description: "Kinetic theory, ideal gas law and deviations of real gases (van der Waals).",
    href: `${MAT_DIR}/ideal-and-real-gases-notes.pdf`,
    kind: "pdf",
  },
  {
    key: "liquid-state-notes",
    title: "Liquid State — Notes",
    subject: "Physics",
    topic: "States of Matter",
    description: "Intermolecular forces, viscosity, surface tension and liquid crystals.",
    href: `${MAT_DIR}/liquid-state-notes.pdf`,
    kind: "pdf",
  },
  {
    key: "liquid-crystal",
    title: "Liquid Crystals",
    subject: "Physics",
    topic: "States of Matter",
    description: "Mesophase behaviour and the physics of liquid-crystal materials.",
    href: `${MAT_DIR}/liquid-crystal.pdf`,
    kind: "pdf",
  },
  {
    key: "physics-guide-with-diagrams",
    title: "Physics Guide — With Diagrams",
    subject: "Physics",
    topic: "Illustrated",
    description: "9 illustrated diagrams with step-by-step worked explanations.",
    href: `${MAT_DIR}/physics-guide-with-diagrams.html`,
    kind: "html",
  },
  {
    key: "physics-mcq-test",
    title: "Physics — MCQ Test",
    subject: "Physics",
    topic: "Practice",
    description: "Optimised multiple-choice practice set.",
    href: `${MAT_DIR}/physics-mcq-test.md`,
    kind: "md",
  },
  {
    key: "physics-comprehensive-guide",
    title: "Physics Comprehensive Guide",
    subject: "Physics",
    topic: "Reference",
    description: "Tables + synonym/reference material for the physics unit.",
    href: `${MAT_DIR}/physics-comprehensive-guide.docx`,
    kind: "docx",
  },
  {
    key: "physics-conceptual-question-bank",
    title: "Physics — Conceptual Question Bank",
    subject: "Physics",
    topic: "140+ Qs",
    description: "140+ conceptual questions with reasoning.",
    href: `${MAT_DIR}/physics-conceptual-question-bank.docx`,
    kind: "docx",
  },
  {
    key: "neb-physics-all-probable-questions",
    title: "NEB Physics — All Probable Questions & Diagrams",
    subject: "Physics",
    topic: "Full syllabus · Question Bank",
    description:
      "Full NEB Class 11 Physics probable questions bank with step-by-step worked answers, formulas, and diagrams.",
    href: `${MAT_DIR}/neb-physics-all-probable-questions-answers-diagrams.html`,
    kind: "html",
  },

  // ── Chemistry ─────────────────────────────────────────────────────────
  {
    key: "cdc-grade11-chemistry-textbook",
    title: "Chemistry Grade 11 — CDC Textbook (Feedback Copy, 2081)",
    subject: "Chemistry",
    topic: "Class 11 · Official textbook",
    description:
      "Complete Grade 11 Chemistry textbook published by Nepal's Curriculum Development Centre (CDC), streamed from the official government media host.",
    href: "https://giwmscdnone.gov.np/media/pdf_upload/5.%20Reduced-Chemistry%20grade%2011_jndm9il.pdf",
    kind: "pdf",
  },
  {
    key: "chemistry-mcq-test",
    title: "Chemistry — MCQ Test",
    subject: "Chemistry",
    topic: "Practice",
    description: "Optimised multiple-choice practice set.",
    href: `${MAT_DIR}/chemistry-mcq-test.md`,
    kind: "md",
  },
  {
    key: "chemistry-hub",
    title: "Chemistry Hub — Grade 6 to 11 (Chronological)",
    subject: "Chemistry",
    topic: "Full syllabus · Study guide",
    description:
      "Chronological chemistry reference from Grade 6 through Grade 11 — unit-by-unit notes and key reactions in one navigable hub.",
    href: `${MAT_DIR}/CHEMISTRY_HUB.html`,
    kind: "html",
  },
  {
    key: "chemistry-probable-long-qs",
    title: "Chemistry — Probable Long Questions (Atomic, Bonding, Periodic)",
    subject: "Chemistry",
    topic: "Class 11 · Long Questions",
    description:
      "Probable long-answer questions and high-yield scoring points covering Atomic Structure, Chemical Bonding, and Periodic Classification.",
    href: `${MAT_DIR}/neb-chem11-probable-long-qs-atomic-bonding-periodic.docx`,
    kind: "docx",
  },

  // ── Chemistry XI — A4 solved workbook (solved + conceptual tabs) ──────
  // One white plain-paper A4 sheet pair per syllabus unit, generated from
  // content-tools/generators/build-chemistry-xi-workbook.mjs and served
  // straight from /resources/chemistry-xi. Each sheet answers its unit's
  // chapters in NEB style — state the principle, relate it, contrast it,
  // then answer exactly what was asked. Each key is filed in its own
  // syllabus unit's stream block via the matching DOC_LOCATIONS entries.
  ...[
    ["01", "foundation-and-fundamentals", "Foundation and Fundamentals"],
    ["02", "stoichiometry", "Stoichiometry"],
    ["03", "atomic-structure", "Atomic Structure"],
    ["04", "classification-of-elements-and-periodic-table", "Classification of Elements and Periodic Table"],
    ["05", "chemical-bonding-and-shapes-of-molecules", "Chemical Bonding and Shapes of Molecules"],
    ["06", "oxidation-and-reduction", "Oxidation and Reduction"],
    ["07", "states-of-matter", "States of Matter"],
    ["08", "chemical-equilibrium", "Chemical Equilibrium"],
    ["09", "chemistry-of-non-metals", "Chemistry of Non-metals"],
    ["10", "chemistry-of-metals", "Chemistry of Metals"],
    ["11", "bio-inorganic-chemistry", "Bio-inorganic Chemistry"],
    ["12", "basic-concept-of-organic-chemistry", "Basic Concept of Organic Chemistry"],
    ["13", "fundamental-principles-of-organic-chemistry", "Fundamental Principles of Organic Chemistry"],
    ["14", "hydrocarbons", "Hydrocarbons"],
    ["15", "aromatic-hydrocarbons", "Aromatic Hydrocarbons"],
    ["16", "fundamentals-of-applied-chemistry", "Fundamentals of Applied Chemistry"],
  ].map(([nn, unitId, title]) => ({
    key: `chem-xi-${unitId}`,
    title: `Chemistry XI · ${title} — Solved Workbook & Conceptual Bank`,
    subject: "Chemistry" as Subject,
    topic: "Class 11 · Unit workbook",
    description:
      `A4 plain-paper workbook sheet pair for ${title}: 12 solved NEB-style questions (state → relate → contrast → answer) plus a six-question two-mark conceptual tab, in curriculum order.`,
    href: `/resources/chemistry-xi/chapters/u${nn}-${unitId}.html`,
    kind: "html" as Kind,
  })),

  // ── Mathematics ───────────────────────────────────────────────────────
  {
    key: "math-mcq-test",
    title: "Math — MCQ Test",
    subject: "Mathematics",
    topic: "Practice",
    description: "Optimised multiple-choice practice set.",
    href: `${MAT_DIR}/math-mcq-test.md`,
    kind: "md",
  },
  {
    key: "math-unit-01-algebra",
    title: "Math XI Unit 1 — Algebra Master Resource Guide",
    subject: "Mathematics",
    topic: "Algebra · Full Notes",
    description:
      "Comprehensive master study document covering Logic, Sets, Real Numbers, Functions, Curves, Sequences, Matrices, Quadratics, and Complex Numbers.",
    href: `${MAT_DIR}/Math_XI_Unit_01_algebra.docx`,
    kind: "docx",
  },
  {
    key: "math-unit-02-trigonometry",
    title: "Math XI Unit 2 — Trigonometry Master Guide",
    subject: "Mathematics",
    topic: "Trigonometry · Full Notes",
    description:
      "Master study document covering Inverse Circular Functions, Trigonometric Equations, and standard identity proofs.",
    href: `${MAT_DIR}/Math_XI_Unit_02_trigonometry.docx`,
    kind: "docx",
  },
  {
    key: "math-unit-03-analytic-geometry",
    title: "Math XI Unit 3 — Analytic Geometry Master Guide",
    subject: "Mathematics",
    topic: "Analytic Geometry · Full Notes",
    description:
      "Master document covering Straight Lines, Pair of Straight Lines, Concurrency, and 3D Coordinates in Space.",
    href: `${MAT_DIR}/Math_XI_Unit_03_analytic-geometry.docx`,
    kind: "docx",
  },
  {
    key: "math-unit-04-vectors",
    title: "Math XI Unit 4 — Vectors Master Guide",
    subject: "Mathematics",
    topic: "Vectors · Full Notes",
    description:
      "Master document covering Vector Algebra, Scalar & Vector Products, and Geometric Applications.",
    href: `${MAT_DIR}/Math_XI_Unit_04_vectors.docx`,
    kind: "docx",
  },
  {
    key: "math-unit-05-statistics-probability",
    title: "Math XI Unit 5 — Statistics & Probability Master Guide",
    subject: "Mathematics",
    topic: "Statistics & Probability · Full Notes",
    description:
      "Master document covering Measures of Dispersion, Probability Axioms, Conditional Probability, and Binomial Distribution.",
    href: `${MAT_DIR}/Math_XI_Unit_05_statistics-probability.docx`,
    kind: "docx",
  },
  {
    key: "math-unit-06-calculus",
    title: "Math XI Unit 6 — Calculus Master Guide",
    subject: "Mathematics",
    topic: "Calculus · Full Notes",
    description:
      "Master document covering Limits & Continuity, Differentiation, Derivative Applications, and Definite & Indefinite Antiderivatives.",
    href: `${MAT_DIR}/Math_XI_Unit_06_calculus.docx`,
    kind: "docx",
  },
  {
    key: "math-unit-07-computational-mechanics",
    title: "Math XI Unit 7 — Computational Methods & Mechanics",
    subject: "Mathematics",
    topic: "Computational Methods · Full Notes",
    description:
      "Master document covering Numerical Integration, Linear Programming, and Statics & Dynamics applications.",
    href: `${MAT_DIR}/Math_XI_Unit_07_computational-mechanics.docx`,
    kind: "docx",
  },
  // ── Mathematics XI · Exercise Solutions & Conceptual Bank ────────────
  // These share the topic of the matching unit master guide above, so the
  // Resources tab files them in the SAME unit (stream) block, right beside
  // the notes for that unit. Source: public/resources/mathematics-xi/.
  {
    key: "math-xi-u1-algebra-solutions",
    title: "Math XI Unit 1 — Algebra: Exercise Solutions & Conceptual Bank",
    subject: "Mathematics",
    topic: "Algebra · Full Notes",
    description:
      "162 exercises solved in NEB answer style, 50 conceptual 2-mark questions, 12 reasoning drills (why/what/where), 9 fully worked long answers, formula sheet and traps.",
    href: "/resources/mathematics-xi/unit-01-algebra.html",
    kind: "html",
  },
  {
    key: "math-xi-u2-trigonometry-solutions",
    title: "Math XI Unit 2 — Trigonometry: Exercise Solutions & Conceptual Bank",
    subject: "Mathematics",
    topic: "Trigonometry · Full Notes",
    description:
      "86 inverse-circular and trigonometric-equation exercises solved, 46 conceptual questions, 12 reasoning drills, 7 long answers in general-value form (n ∈ ℤ).",
    href: "/resources/mathematics-xi/unit-02-trigonometry.html",
    kind: "html",
  },
  {
    key: "math-xi-u3-analytic-geometry-solutions",
    title: "Math XI Unit 3 — Analytic Geometry: Exercise Solutions & Conceptual Bank",
    subject: "Mathematics",
    topic: "Analytic Geometry · Full Notes",
    description:
      "69 distance, bisector, pair-of-lines and 3-D coordinate exercises solved, 33 conceptual questions, 12 reasoning drills, 6 long answers.",
    href: "/resources/mathematics-xi/unit-03-analytic-geometry.html",
    kind: "html",
  },
  {
    key: "math-xi-u4-vectors-solutions",
    title: "Math XI Unit 4 — Vectors: Exercise Solutions & Conceptual Bank",
    subject: "Mathematics",
    topic: "Vectors · Full Notes",
    description:
      "71 dot/cross-product, collinearity, coplanarity and linear-independence exercises solved, 36 conceptual questions, 12 reasoning drills, 5 long answers.",
    href: "/resources/mathematics-xi/unit-04-vectors.html",
    kind: "html",
  },
  {
    key: "math-xi-u5-statistics-probability-solutions",
    title: "Math XI Unit 5 — Statistics & Probability: Exercise Solutions & Conceptual Bank",
    subject: "Mathematics",
    topic: "Statistics & Probability · Full Notes",
    description:
      "76 dispersion, skewness and probability exercises solved, 40 conceptual questions, 12 reasoning drills, 6 long answers.",
    href: "/resources/mathematics-xi/unit-05-statistics-probability.html",
    kind: "html",
  },
  {
    key: "math-xi-u6-calculus-solutions",
    title: "Math XI Unit 6 — Calculus: Exercise Solutions & Conceptual Bank",
    subject: "Mathematics",
    topic: "Calculus · Full Notes",
    description:
      "158 limit, continuity, differentiation, extrema and integration exercises solved, 42 conceptual questions, 12 reasoning drills, 8 long answers.",
    href: "/resources/mathematics-xi/unit-06-calculus.html",
    kind: "html",
  },
  {
    key: "math-xi-u7-computational-methods-solutions",
    title: "Math XI Unit 7 — Computational Methods & Mechanics: Exercise Solutions & Conceptual Bank",
    subject: "Mathematics",
    topic: "Computational Methods · Full Notes",
    description:
      "84 bisection, Newton-Raphson, trapezoidal, Simpson, statics and dynamics exercises solved, 36 conceptual questions, 12 reasoning drills, 6 long answers.",
    href: "/resources/mathematics-xi/unit-07-computational-methods.html",
    kind: "html",
  },

  // ── Physics XI · Exercise Solutions & Conceptual Bank ─────────────
  // Generated from the registry in lib/streams/physics-xi-solutions.ts so a
  // unit cannot be published and left out of the catalog: title, description
  // (with the published counts) and href all come from the one source. The
  // matching DOC_LOCATIONS entry files each document in its own syllabus
  // unit's stream block, beside that unit's notes.
  ...physicsXiSolutionDocs(),

  // English
  {
    key: "cdc-grade11-english-textbook",
    title: "English Grade 11 — CDC Textbook (2080)",
    subject: "English",
    topic: "Class 11 · Official textbook",
    description:
      "Complete Grade 11 English textbook published by Nepal's Curriculum Development Centre (CDC), streamed from the official government media host.",
    href: "https://giwmscdnone.gov.np/media/pdf_upload/Reds-eng%2011%20for%20web%20site_jwout4l.pdf",
    kind: "pdf",
  },
  {
    key: "neb-essays-grade11-12",
    title: "NEB Essays — Grade 11 & 12",
    subject: "English",
    topic: "Essay Writing",
    description:
      "Model essays for NEB Grade 11 and 12 English — structure, arguments and polished vocabulary for the board exam.",
    href: `${PDFS_DIR}/neb-essays-grade11-12.pdf`,
    kind: "pdf",
  },
  {
    key: "writing-hub",
    title: "Writing & Vocabulary Hub — Generic to Pro",
    subject: "English",
    topic: "Writing · Vocabulary",
    description:
      "Guided writing and vocabulary progression from generic to professional level — essay forms, word banks and style upgrades.",
    href: `${MAT_DIR}/WRITING_HUB.html`,
    kind: "html",
  },

  // ── Nepali ────────────────────────────────────────────────────────────
  {
    key: "cdc-grade11-nepali-textbook",
    title: "नेपाली कक्षा ११ — CDC पाठ्यपुस्तक (२०७८)",
    subject: "Nepali",
    topic: "Class 11 · Official textbook",
    description:
      "कक्षा ११ को पूर्ण नेपाली पाठ्यपुस्तक — पाठ्यक्रम विकास केन्द्र (CDC) को आधिकारिक सरकारी मिडिया होस्टबाट प्रत्यक्ष स्ट्रिम।",
    href: "https://giwmscdnone.gov.np/media/pdf_upload/Reds-nepali11%20for%20web_7k85crc.pdf",
    kind: "pdf",
  },
  {
    key: "nepali-hub",
    title: "नेपाली हब — भाषा, व्याकरण र साहित्य",
    subject: "Nepali",
    topic: "Full syllabus · Study guide",
    description:
      "सम्पूर्ण परीक्षा-प्रासङ्गिक नेपाली भाषा, व्याकरण र साहित्य सामग्री — एउटै नेभिगेटेबल हबमा संकलित।",
    href: `${MAT_DIR}/NEPALI_HUB.html`,
    kind: "html",
  },

  // ── Nepali XI — CDC अभ्यास समाधान (पाठ १–१२) ─────────────────────────
  // One self-contained HTML answer document per CDC Class 11 Nepali chapter,
  // built from the official पाठ्यपुस्तक (2077). Each file answers every
  // exercise block (शब्दार्थ, बोध र अभिव्यक्ति, सुनाइ र बोलाइ, भाषातत्त्व,
  // सिर्जना/परियोजना) in NEB long-form style. Filed under the
  // `sahitya-adhyayan` syllabus unit so they render as Direct Stream blocks
  // on that unit's Resources tab — one block per chapter.
  ...[
    ["ch01-veer-purkha", "पाठ १ — वीर पुर्खा (कविता)", "लय-पद विचार, गद्य रूपान्तरण, कवितांश-प्रश्न, व्याख्या, समीक्षात्मक टिप्पणी, वर्ण-विचार र सिर्जना — सबै अभ्यासको गहन NEB-शैली उत्तर।"],
    ["ch02-gauko-maya", "पाठ २ — गाउँको माया (सामाजिक कथा)", "घटनाक्रम-मिलान, संवाद-भाषा, चरित्रचित्रण (कृष्ण, परिछन), व्याख्या, मूल/व्युत्पन्न र तत्सम-तद्भव-आगन्तुक अभ्यासको पूर्ण उत्तर।"],
    ["ch03-sanskriti", "पाठ ३ — संस्कृतिको नयाँ यात्रा (आत्मपरक निबन्ध)", "अनुच्छेद-बोध, भराइ, नाच-समुदाय तालिका, पदवर्ग (नाम) र अनुच्छेद-रचनासहितको सम्पूर्ण समाधान।"],
    ["ch04-yogmaya", "पाठ ४ — योगमाया (राष्ट्रिय जीवनी)", "मिति-घटना मिलान, घटनाक्रम, योगदान-विश्लेषण, नामयोगी/व्रियायोगी/संयोजक/निपात र रूपायन अभ्यासको गहन उत्तर।"],
    ["ch05-chithi", "पाठ ५ — साथीलाई चिठी (पत्र-साहित्य)", "चिठीको ढाँचा, आत्मीय भाषाशैली, भाव-बोध र मोडेल चिठी-रचनासहितको सम्पूर्ण समाधान।"],
    ["ch06-tyo-feri", "पाठ ६ — त्यो फेरि फर्कला? (मनोवैज्ञानिक कथा)", "मनोदशा-विश्लेषण, प्रतीक, चरित्रचित्रण र क्रिया/काल-पक्ष अभ्यासको पूर्ण उत्तर।"],
    ["ch07-paryatan", "पाठ ७ — पर्यापर्यटनका सम्भावना र आयाम (वस्तुपरक निबन्ध)", "तर्क-विश्लेषण, आँकडा-बोध, उपसर्ग/प्रत्यय र स्थानीय पर्यटन-प्रस्ताव रचनासहितको समाधान।"],
    ["ch08-taja-khabar", "पाठ ८ — लौ आयो ताजा खबर (लघुनाटक)", "व्यङ्ग्य-पहिचान, पात्र-सम्बन्ध, वाच्य र नाट्य-रचना अभ्यासको गहन उत्तर।"],
    ["ch09-safalta", "पाठ ९ — सफलताको कथा (रिपोर्टाजमूलक रचना)", "रिपोर्टाजका तत्त्व, साक्षात्कार-बोध, वाक्य-संरचना र रिपोर्ट-लेखन मोडेलसहितको समाधान।"],
    ["ch10-krishishala", "पाठ १० — कृषिशालामा एक दिन (संवाद)", "पात्र-पहिचान, भनाइ-मिलान, पदसङ्गति र संवाद-रचना अभ्यासको पूर्ण उत्तर।"],
    ["ch11-rara", "पाठ ११ — रारा भ्रमण (दैनिकी)", "दैनिकी-ढाँचा, यात्रा-वर्णन, लेख्य चिह्न र दैनिकी-रचना मोडेलसहितको समाधान।"],
    ["ch12-jalsrot", "पाठ १२ — जलस्रोत र ऊर्जा (वक्तृता)", "प्राकृतिक प्रकोप-बोध, प्रत्यक्ष/परोक्ष कथन र 'जलवायु परिवर्तनका चुनौती' वक्तृता-मोडेलसहितको उत्तर।"],
  ].map(([file, title, description]) => ({
    key: `nepali-xi-${file}`,
    title: `नेपाली ११ · ${title} — अभ्यास समाधान`,
    subject: "Nepali" as Subject,
    topic: "Class 11 · अभ्यास समाधान (CDC २०७७)",
    description,
    href: `/resources/nepali-xi/${file}.html`,
    kind: "html" as Kind,
  })),
  {
    key: "nepali-xi-overview",
    title: "नेपाली ११ — अभ्यास वर्गीकरण तथा उत्तर-सङ्ग्रह (मुख्य ढोका)",
    subject: "Nepali" as Subject,
    topic: "Class 11 · अभ्यास समाधान (CDC २०७७)",
    description:
      "१२ पाठका सबै अभ्यासको उच्चस्तरीय वर्गीकरण (शब्दार्थ, बोध, सुनाइ-बोलाइ, भाषातत्त्व, सिर्जना), NEB परीक्षा-शैलीसँगको सम्बन्ध र पाठगत उत्तर-फाइलहरूको सूची।",
    href: "/resources/nepali-xi/00-nepali-xi-overview.html",
    kind: "html" as Kind,
  },

  // ── English XII — authored unit deep-dives (language development) ────
  // One self-contained HTML study document per theme unit, generated from
  // the authored notes (content-tools/build-english-unit-docs.mjs) and filed
  // under the class-12 language-development unit so each chapter's Resources
  // tab lists its own unit's deep-dive.
  ...[
    ["01-unit-1-critical-thinking", "Unit 1 — Critical Thinking", "Claims, evidence and assumptions; the six-move argument paragraph."],
    ["02-unit-2-family", "Unit 2 — Family", "Family structures and Nepal's changing family; the comparison essay frame."],
    ["03-unit-3-sports", "Unit 3 — Sports", "Sport's values tension; the match-report genre with passive-voice grammar."],
    ["04-unit-4-technology", "Unit 4 — Technology", "Attention, privacy, the digital divide; the problem–solution frame."],
    ["05-unit-5-education", "Unit 5 — Education", "Aims of education, reform debates; rote vs conceptual learning."],
    ["06-unit-6-money-and-economy", "Unit 6 — Money and Economy", "Needs vs wants, Nepal's macro-story; the dialectical essay frame."],
    ["07-unit-7-humour", "Unit 7 — Humour", "What makes things funny; satire's public job; explaining a joke."],
    ["08-unit-8-human-culture", "Unit 8 — Human Culture", "Three layers of culture; preservation vs change, argued fairly."],
    ["09-unit-9-ecology-and-environment", "Unit 9 — Ecology and Environment", "Weather vs climate, mitigation vs adaptation; Nepal's environmental file."],
    ["10-unit-10-career-opportunities", "Unit 10 — Career Opportunities", "Career choice factors; CV, application letter and interview genres."],
    ["11-unit-11-hobbies", "Unit 11 — Hobbies", "What free time builds; active vs passive leisure."],
    ["12-unit-12-animal-world", "Unit 12 — Animal World", "Welfare vs rights; why species disappear; Nepal's tiger story."],
  ].map(([file, title, description]) => ({
    key: `english-xii-${file}`,
    title: `English XII · ${title} — Deep Dive`,
    subject: "English" as Subject,
    topic: "Class 12 · Language development",
    description,
    href: `${MAT_DIR}/english/${file}.html`,
    kind: "html" as Kind,
    classSlug: CLASS_12_NOTES,
  })),

  // ── English & Nepali (Class 11 & 12) · All-Units Solutions ───────────
  ...languageUnitSolutionDocs(),
];

/**
 * The Physics XI exercise-solution documents, shaped as catalog entries.
 * Derived from `PHYSICS_XI_SOLUTION_UNITS` so the catalog, the stream-block
 * locations and the published files always agree.
 */
function physicsXiSolutionDocs(): Doc[] {
  return PHYSICS_XI_SOLUTION_UNITS.map((unit) => ({
    key: physicsXiSolutionDocKey(unit),
    title: `Physics XI Unit ${unit.unitNo} — ${unit.unitName}: Exercise Solutions & Conceptual Bank`,
    subject: "Physics",
    topic: `${unit.unitName} · Exercise Solutions`,
    description: `${unit.exerciseCount} exercises solved in NEB answer style (given → statement → working → answer), ${unit.conceptualCount} conceptual 2-mark questions with model answers, ${unit.longAnswerCount} fully worked long answers, formula sheet and the traps that cost the most marks.`,
    href: physicsXiSolutionUrl(unit),
    kind: "html",
  }));
}

export const SUBJECT_ORDER: Subject[] = [
  "Biology",
  "Physics",
  "Chemistry",
  "Mathematics",
  "English",
  "Nepali",
];
