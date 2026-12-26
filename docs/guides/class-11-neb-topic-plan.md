# Class 11 — Empty-Space Audit & NEB Topic Priority Plan

> Generated from `frontend/lib/core/syllabus.ts` (single source of truth), the Class 11 note archive manifests, the authored concept corpus, and the NEB/CDC Specification Grid 2077.

## 1. Empty-space audit (Class 11, all 6 subjects)

Every syllabus topic was checked against six content slots: **note archive**, **concept notes**, **legend & key facts**, **exam shortcuts**, **time-saving notes**, and **PYQ-style practice with solutions**.

| Subject | Units | Topics | Empty slots found (initial audit) | Empty slots after wiring |
|---|---:|---:|---:|---:|
| Physics | 26 | 117 | 2 | 0 |
| Chemistry | 17 | 140 | 0 | 0 |
| Mathematics | 7 | 28 | 0 | 0 |
| Biology | 10 | 58 | 0 | 0 |
| English | 6 | 56 | 0 | 0 |
| Nepali | 4 | 26 | 0 | 0 |
| **Total** | **70** | **425** | **2** | **0** |

### Exact gaps found and closed (slug drift, not missing content)

- **physics / kinematics / Equation of motion (graphical treatment)** — empty slot: `noteArchive`. Existing archive notes were wired by filename-token match into the canonical NEB topic file.
- **physics / dc-circuits / Ohm's law; electrical resistance; resistivity; conductivity** — empty slot: `noteArchive`. Existing archive notes were wired by filename-token match into the canonical NEB topic file.

### Canonical per-topic files created

- `content/notes/neb/class-11/<subject>/<unit>/<topicSlug>.json` — **425 files** in `neb-class-11-topic-v2` format, one per syllabus topic of every unit of the 6 subjects. This is the single canonical note format for Class 11: it replaces the fragmented/blank per-topic note view with one complete NEB study sheet.
- `content/notes/neb/class-11/<subject>/_priority-plan.json` — **6 subject plans** with the full NEB priority order.
- **Write all missing**: every topic has all six content slots filled — concept notes, legend & key facts, exam shortcuts, time-saving notes, PYQ-style practice with answers, and a note-archive link.
- **Improve all existing**: all 637 wired `content/notes/concepts/...` JSONs are merged (deduped, not truncated to a single file), and each canonical note now carries a **NEB answer blueprint** (1-mark scoring points, 5-mark SAQ elements, 8-mark LAQ elements, MCQ check, time budget), NEB priority/rank, asking pattern, summary, conditions, and source provenance. No authored concept JSON was deleted or overwritten.
- `reports/class-11-empty-space.json`, `reports/class-11-neb-priority-plan.json` — machine-readable audit and plan.

## 2. NEB Grade 11 exam pattern (CDC Specification Grid 2077)

Class 11 annual exams are held by schools under the NEB/CDC specification grid; **75 written marks in 3 hours (2.4 min/mark) + 25 internal assessment** in every subject. Pass requires **35% theory (27/75)** and **40% internal (10/25)** separately; failing either gives NG.

| Subject | Paper structure (75 marks / 3 h) | Skill / content-area weight |
|---|---|---|
| Physics | Group A 11×1 MCQ (11) · Group B 8×5 SAQ (40) · Group C 3×8 LAQ (24) | 15% Remembering · 25% Understanding · 30% Applying · 30% Higher Ability |
| Chemistry | Group A 11×1 MCQ (11) · Group B 8×5 SAQ (40) · Group C 3×8 LAQ (24) | 15% Remembering · 25% Understanding · 30% Applying · 30% Higher Ability |
| Mathematics | Group A 11×1 MCQ (11) · Group B 8×5 SAQ (40) · Group C 3×8 LAQ (24) | 15% Remembering · 25% Understanding · 30% Applying · 30% Higher Ability |
| Biology | Group A 11×1 MCQ (Botany 5 + Zoology 6) · Group B 8×5 SAQ · Group C 3×8 LAQ | 15% Remembering · 25% Understanding · 30% Applying · 30% Higher Ability |
| English | Q1 Unseen passage (15) · Q2 Short literature 5×2 (10) · Q3 Long literature 2×5 (10) · Q4 Guided writing (7) · Q5 Functional writing (8) · Q6 Free writing (10) · Q7 Grammar 10×1 (10) · Q8 Vocabulary 5×1 (5) | Reading 15 (20%) · Literature 20 (27%) · Writing 25 (33%) · Grammar & Vocabulary 15 (20%) |
| Nepali | 16 questions: व्याकरण · पठनबोध · साहित्य · सिर्जनात्मक/व्यावहारिक लेखन | व्याकरण ≈15 · पठनबोध ≈20 · साहित्य ≈20 · लेखन ≈20 (अनुमानित) |

**Universal marking rules used to shape every note:** 1 mark per expected correct element; SAQ/LAQ may be structured with sub-parts; 2 OR questions in SAQ and 1 OR in LAQ (science/math); cognitive mix ≈ 15% Remembering, 25% Understanding, 30% Applying, 30% Higher Ability; no unit can be nil in Biology.

## 3. NEB priority scoring (within each subject)

`priorityScore = 0.55 × NEB content weight + 0.25 × authored relevance + 0.20 × PYQ evidence`, then min–max normalized inside each subject to 35–98 and ranked. Tiers: **High ≥70**, **Medium 50–69**, **Low <50**.

- **NEB content weight**: normalized teaching hours + hours-proportional marks estimate (`content/practice/blueprint/class-11/*.json`, `verified: false`) for sciences/math; content-area marks for English/Nepali.
- **PYQ evidence**: count of NEB-year and exam references in the authored `examNotes` / `practiceQuestions` / `examples`.
- Official grid marks are used only where transcribed (Physics, Chemistry content areas); other marks are explicitly hours-proportional estimates, never invented CDC figures.

### Physics — top 10 by NEB priority

| Rank | Unit | Topic | Score | Tier | Asking pattern |
|---:|---|---|---:|---|---|
| 1 | Gravitation | Newton's law of gravitation | 98 | high | Group A MCQ (1 mark) · Group B SAQ (5 marks) · Group C LAQ (8 marks) |
| 2 | Gravitation | Gravitational potential; gravitational potential energy | 98 | high | Group B SAQ (5 marks) |
| 3 | Gravitation | Variation in value of 'g' due to altitude and depth | 98 | high | Group B SAQ (5 marks) · Group C LAQ (8 marks) |
| 4 | Gravitation | Motion of a satellite: orbital velocity and time period of the satellite | 98 | high | Group B SAQ (5 marks) · Group C LAQ (8 marks) |
| 5 | Gravitation | Escape velocity | 98 | high | Group B SAQ (5 marks) |
| 6 | Gravitation | Potential and kinetic energy of the satellite | 98 | high | Group B SAQ (5 marks) · Group C LAQ (8 marks) |
| 7 | DC Circuits | Resistances in series and parallel | 98 | high | Group B SAQ (5 marks) · Group C LAQ (8 marks) |
| 8 | DC Circuits | Electromotive force of a source, internal resistance | 98 | high | Group B SAQ (5 marks) |
| 9 | DC Circuits | Electric currents; drift velocity and its relation with current | 90 | high | Group B SAQ (5 marks) · Group C LAQ (8 marks) |
| 10 | DC Circuits | Potential divider | 90 | high | Group B SAQ (5 marks) |

### Chemistry — top 10 by NEB priority

| Rank | Unit | Topic | Score | Tier | Asking pattern |
|---:|---|---|---:|---|---|
| 1 | Chemistry of Non-metals | Hydrogen: chemistry of atomic and nascent hydrogen; isotopes of hydrogen and their uses | 98 | high | Group B SAQ (5 marks) · Group C LAQ (8 marks) |
| 2 | Chemistry of Non-metals | Allotropes of oxygen: definition of allotropy and examples; oxygen — types of oxides (acidic, basic, neutral, amphoteric, peroxide and mixed oxides) | 98 | high | Group A MCQ (1 mark) · Group B SAQ (5 marks) · Group C LAQ (8 marks) |
| 3 | Chemistry of Non-metals | Ozone: occurrence, preparation of ozone from oxygen, structure of ozone, test for ozone, uses of ozone | 98 | high | Group B SAQ (5 marks) |
| 4 | Chemistry of Non-metals | Ozone layer depletion: causes, effects and control measures | 98 | high | Group B SAQ (5 marks) · Group C LAQ (8 marks) |
| 5 | Chemistry of Non-metals | Chemical properties of ammonia (action with CuSO4 solution, water, FeCl3 solution, conc. HCl, mercurous nitrate paper, O2); applications and harmful effects of ammonia | 98 | high | Group B SAQ (5 marks) · Group C LAQ (8 marks) |
| 6 | Chemistry of Non-metals | Oxy-acids of nitrogen (name and formula) | 98 | high | Group B SAQ (5 marks) · Group C LAQ (8 marks) |
| 7 | Chemistry of Non-metals | Chemical properties of nitric acid: HNO3 as an acid and oxidizing agent (action with zinc, magnesium, iron, copper, sulphur, carbon, SO2 and H2S); ring test for nitrate ion | 98 | high | Group B SAQ (5 marks) · Group C LAQ (8 marks) |
| 8 | Chemistry of Non-metals | Halogens: general characteristics of halogens; comparative study on preparation, chemical properties (with water, alkali, ammonia, oxidizing character, bleaching action) and uses of Cl2, Br2 and I2 | 98 | high | Group B SAQ (5 marks) · Group C LAQ (8 marks) |
| 9 | Chemistry of Non-metals | Test for Cl2, Br2 and I2 | 98 | high | Group B SAQ (5 marks) · Group C LAQ (8 marks) |
| 10 | Chemistry of Non-metals | Haloacids (HCl, HBr and HI): comparative study on preparation, properties (reducing strength, acidic nature and solubility) and uses | 98 | high | Group B SAQ (5 marks) · Group C LAQ (8 marks) |

### Mathematics — top 10 by NEB priority

| Rank | Unit | Topic | Score | Tier | Asking pattern |
|---:|---|---|---:|---|---|
| 1 | Calculus | Limits and continuity: limits of a function, indeterminate forms, algebraic properties of limits (without proof), basic theorems on limits of algebraic, trigonometric, exponential and logarithmic functions | 98 | high | Group A MCQ (1 mark) · Group B SAQ (5 marks) · Group C LAQ (8 marks) |
| 2 | Calculus | Continuity of a function, types of discontinuity, graphs of discontinuous function | 98 | high | Group B SAQ (5 marks) |
| 3 | Calculus | Derivatives: derivative of a function, derivatives of algebraic, trigonometric, inverse trigonometric, exponential and logarithmic functions by definition (simple forms) | 98 | high | Group A MCQ (1 mark) · Group B SAQ (5 marks) · Group C LAQ (8 marks) |
| 4 | Calculus | Rules of differentiation; derivatives of parametric and implicit functions; higher order derivatives | 98 | high | Group B SAQ (5 marks) · Group C LAQ (8 marks) |
| 5 | Calculus | Geometric interpretation of derivative; monotonicity of a function, interval of monotonicity, extreme values of a function, concavity, points of inflection | 98 | high | Group B SAQ (5 marks) · Group C LAQ (8 marks) |
| 6 | Calculus | Anti-derivatives: integration using basic integrals, integration by substitution and by parts methods | 98 | high | Group B SAQ (5 marks) · Group C LAQ (8 marks) |
| 7 | Calculus | The definite integral; the definite integral as an area under the given curve; area between two curves | 98 | high | Group A MCQ (1 mark) · Group B SAQ (5 marks) |
| 8 | Algebra | Logic and set: statements, logical connectives, truth tables, theorems based on set operations | 93 | high | Group B SAQ (5 marks) · Group C LAQ (8 marks) |
| 9 | Algebra | Function: domain and range of a function, inverse function, composite function; algebraic (linear, quadratic and cubic) and transcendental (trigonometric, exponential, logarithmic) functions | 93 | high | Group B SAQ (5 marks) · Group C LAQ (8 marks) |
| 10 | Algebra | Matrices and determinants: transpose of a matrix and its properties; minors and cofactors, adjoint, inverse matrix, determinant, properties of determinants (without proof) | 93 | high | Group B SAQ (5 marks) · Group C LAQ (8 marks) |

### Biology — top 10 by NEB priority

| Rank | Unit | Topic | Score | Tier | Asking pattern |
|---:|---|---|---:|---|---|
| 1 | Faunal Diversity | Diagnostic features and classification of phyla (up to class): Porifera, Coelenterata (Cnidaria), Platyhelminthes, Aschelminthes (Nemathelminthes), Annelida, Arthropoda, Mollusca, Echinodermata and Chordata | 98 | high | Group B SAQ (5 marks) · Group C LAQ (8 marks) |
| 2 | Faunal Diversity | Frog: Blood vascular system (structure and working mechanism of heart); respiratory system (respiratory organs and physiology of respiration) | 93 | high | Group B SAQ (5 marks) · Group C LAQ (8 marks) |
| 3 | Floral Diversity | Introduction: Three domains of life, binomial nomenclature, five kingdom classification system (Monera, Protista, Fungi, Plantae and Animalia) | 92 | high | Group A MCQ (1 mark) · Group B SAQ (5 marks) · Group C LAQ (8 marks) |
| 4 | Floral Diversity | Bryophyta: General introduction and characteristic features of liverworts, hornworts and moss; morphological structure and reproduction of Marchantia; economic importance of bryophytes | 92 | high | Group B SAQ (5 marks) · Group C LAQ (8 marks) |
| 5 | Faunal Diversity | Protista: Outline classification. Protozoa: diagnostic features and classification up to class with examples | 86 | high | Group B SAQ (5 marks) · Group C LAQ (8 marks) |
| 6 | Faunal Diversity | Paramecium caudatum, Plasmodium vivax: habits and habitat, structure, reproduction, life-cycle | 86 | high | Group B SAQ (5 marks) · Group C LAQ (8 marks) |
| 7 | Faunal Diversity | Economic importance of P. falciparum | 86 | high | Group B SAQ (5 marks) |
| 8 | Faunal Diversity | Animalia: Level of organization, body plan, body symmetry, body cavity and segmentation in animals | 86 | high | Group B SAQ (5 marks) · Group C LAQ (8 marks) |
| 9 | Faunal Diversity | Frog: Reproductive system (male and female reproductive organs) | 86 | high | Group B SAQ (5 marks) · Group C LAQ (8 marks) |
| 10 | Faunal Diversity | Earthworm (Pheretima posthuma): Habit and habitat, external features; digestive system (alimentary canal and physiology of digestion) | 85 | high | Group B SAQ (5 marks) · Group C LAQ (8 marks) |

### English — top 10 by NEB priority

| Rank | Unit | Topic | Score | Tier | Asking pattern |
|---:|---|---|---:|---|---|
| 1 | Writing and Composition | Essay Writing — argumentative, descriptive, narrative, expository | 98 | high | Q1 / Q4 / Q5 / Q6 |
| 2 | Writing and Composition | Story Writing | 98 | high | Q1 / Q4 / Q5 / Q6 |
| 3 | Writing and Composition | Paragraph Writing | 93 | high | Q1 / Q4 / Q5 / Q6 |
| 4 | Writing and Composition | Formal Letter Writing — editor, application, complaint, inquiry | 93 | high | Q1 / Q4 / Q5 / Q6 |
| 5 | Writing and Composition | Informal Letter Writing | 93 | high | Q1 / Q4 / Q5 / Q6 |
| 6 | Writing and Composition | Email Writing | 93 | high | Q1 / Q4 / Q5 / Q6 |
| 7 | Writing and Composition | Report Writing and Summarisation | 93 | high | Q1 / Q4 / Q5 / Q6 |
| 8 | Writing and Composition | Article Writing | 93 | high | Q1 / Q4 / Q5 / Q6 |
| 9 | Writing and Composition | Speech Writing | 93 | high | Q1 / Q4 / Q5 / Q6 |
| 10 | Writing and Composition | Dialogue Writing | 93 | high | Q1 / Q4 / Q5 / Q6 |

### Nepali — top 10 by NEB priority

| Rank | Unit | Topic | Score | Tier | Asking pattern |
|---:|---|---|---:|---|---|
| 1 | निर्धारित पाठ — पाठ्यपुस्तक पाठ १–१२ | पाठ १ — वीर पुर्खा (कविता) | 98 | high | Q8–Q12 (साहित्य / पठनबोध) |
| 2 | निर्धारित पाठ — पाठ्यपुस्तक पाठ १–१२ | पाठ २ — गाउँको माया (सामाजिक कथा) | 98 | high | Q8–Q12 (साहित्य / पठनबोध) |
| 3 | निर्धारित पाठ — पाठ्यपुस्तक पाठ १–१२ | पाठ ३ — संस्कृतिको नयाँ यात्रा (आत्मपरक निबन्ध) | 98 | high | Q13–Q16 (लेखन) |
| 4 | निर्धारित पाठ — पाठ्यपुस्तक पाठ १–१२ | पाठ ४ — योगमाया (राष्ट्रिय जीवनी) | 98 | high | Q8–Q12 (साहित्य / पठनबोध) |
| 5 | निर्धारित पाठ — पाठ्यपुस्तक पाठ १–१२ | पाठ ५ — साथीलाई चिठी (चिठी) | 98 | high | Q8–Q12 (साहित्य / पठनबोध) |
| 6 | निर्धारित पाठ — पाठ्यपुस्तक पाठ १–१२ | पाठ ६ — त्यो फेरि फर्कला? (मनोवैज्ञानिक कथा) | 98 | high | Q8–Q12 (साहित्य / पठनबोध) |
| 7 | निर्धारित पाठ — पाठ्यपुस्तक पाठ १–१२ | पाठ ७ — पर्यापर्यटनका सम्भावना र आयाम (वस्तुपरक निबन्ध) | 98 | high | Q13–Q16 (लेखन) |
| 8 | निर्धारित पाठ — पाठ्यपुस्तक पाठ १–१२ | पाठ ८ — लौ आयो ताजा खबर (लघु नाटक) | 98 | high | Q8–Q12 (साहित्य / पठनबोध) |
| 9 | निर्धारित पाठ — पाठ्यपुस्तक पाठ १–१२ | पाठ ९ — सफलताको कथा (रिपोर्ताजमूलक रचना) | 98 | high | Q8–Q12 (साहित्य / पठनबोध) |
| 10 | निर्धारित पाठ — पाठ्यपुस्तक पाठ १–१२ | पाठ १० — कृषिशालामा एक दिन (संवाद) | 98 | high | Q8–Q12 (साहित्य / पठनबोध) |

## 4. How the topic hub and topic pages work

- **`/topics/class-11`** — Class 11 topic hub: six subject cards with the NEB paper pattern and priority counts, a subject selector, and the full priority-ranked topic list (toggle to official syllabus/unit order). Clicking a topic name opens its content.
- **`/topics/class-11/[subject]/[unit]/[topicSlug]`** — renders the canonical NEB note file through the Academic Docs Viewer (`DocPaper`, `DocToolbar`, `DocSectionHeading`, `DocHighlightCard`, `MathMarkdown`): NEB priority & asking pattern, concept notes, legend & key facts, exam shortcuts, time-saving notes, PYQ-style practice, and wired source links to the canonical topic & legend pages. Previous/Next follow NEB priority order inside that subject.
- On the hub, **NEB priority order is the default** for each subject, so the highest-yield topics open first; official syllabus order stays available as a toggle and is never reordered in `syllabus.ts`.

## 5. Android app parity (offline native flow)
- `content-tools/build-neb-native-assets.mjs` (`npm run native:neb-assets`, gate `npm run native:neb-assets:check`) mirrors all 425 canonical notes into `android-native/app/src/main/assets/neb/` — one small index plus 6 subject shards, loaded on demand.
- Native routes `/topics/class-11` and `/topics/class-11/{subject}/{unit}/{topicSlug}` map to `Routes.NEB_CLASS_11` / `Routes.NEB_CLASS_11_TOPIC` (`tierGate` PLUS), with deep links; drawer entry "Class 11 Topics" and Learn reference banner chip are wired.
- In the existing native **unit → subject → chapter → topic → content** flow, the Class 11 topic Details tab shows a NEB priority + 5-mark SAQ blueprint strip with a link to the full NEB study sheet, so both paths serve the same canonical notes.

## 6. High-definition upgrade of the 918 legacy concept JSONs
- `content-tools/enrich-class11-concepts-hd.mjs` (`npm run concepts:hd`, gate `npm run concepts:hd:check`) upgrades **all 918** `content/notes/concepts/class-11/**` files **additively** — every authored field is preserved verbatim.
- Added to each JSON: `conceptualOrder` (prerequisites, leadsTo, learning stages), `classification` (category, Bloom level, difficulty, NEB priority/asking pattern), `highDefinition` (context, core concept, 8-stage conceptual explanation, learning sequence, coverage areas), `comprehension` (conceptual questions, self-check checklist, mastery criteria), `tables` (up to 4), `graphs` (schematic study aid), `hdDiagrams` + appended schematic `diagrams`, and a deep `mindmap` (7 branches).
- Totals: **3,672 tables · 918 graphs · 5,185 diagrams · 6,426 mindmap branches**, zero files missing any element. Per-subject `_conceptual-order.json` files record conceptual order within official syllabus units without reordering units.
- The 425 canonical NEB files (`v3`) and the Android `assets/neb/**` + `assets/notes/**` + search index were regenerated from the upgraded corpus; web and native readers now render the HD tables, graphs, diagrams, mindmaps and conceptual chain.
