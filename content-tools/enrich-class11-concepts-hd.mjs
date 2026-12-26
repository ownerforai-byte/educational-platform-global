#!/usr/bin/env node
/**
 * High-definition conceptual enrichment for the 918 Class 11 concept JSONs.
 *
 *   node content-tools/enrich-class11-concepts-hd.mjs
 *   node content-tools/enrich-class11-concepts-hd.mjs --check
 *
 * Additive and idempotent: every existing authored field is preserved verbatim.
 * Adds conceptual order, higher classification, high-definition context/explanation,
 * coverage areas, structured tables, schematic graphs, diagrams, deep mindmaps,
 * comprehension checks and NEB exam mapping. Also writes a per-subject
 * `_conceptual-order.json` (which never reorders syllabus units).
 */
import { readdir, readFile, writeFile, mkdir } from "node:fs/promises";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SYLLABUS, getUnitTopicEntries, slugifySyllabusTopic } from "../frontend/lib/core/syllabus.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CONCEPTS = resolve(ROOT, "content", "notes", "concepts", "class-11");
const NEB = resolve(ROOT, "content", "notes", "neb", "class-11");
const SUBJECTS = ["physics", "chemistry", "mathematics", "biology", "english", "nepali"];
const check = process.argv.includes("--check");

const arr = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === "string" ? x.trim().length > 0 : x != null) : []);
const str = (v) => (typeof v === "string" ? v.trim() : "");
const uniq = (list) => [...new Set(list.map((s) => typeof s === "string" ? s.trim() : s).filter(Boolean))];
const clean = (s) => str(s).replace(/^#+\s*/, "").replace(/\*+/g, "").trim();
const short = (s, n = 260) => (s.length > n ? s.slice(0, n).trimEnd() + "…" : s);

function slugifyFileName(name) {
  return name.replace(/\.json$/, "").toLowerCase().normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\u0900-\u097F]+/g, "-").replace(/^-+|-+$/g, "");
}

function findSyllabusTopic(unit, topicSlug) {
  const cleaned = topicSlug.replace(/^\d+[.\-_ ]*/, "").toLowerCase().trim();
  if (!cleaned) return undefined;
  for (const t of unit.topics) if (slugifySyllabusTopic(t) === cleaned) return t;
  const cleanedWords = cleaned.replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);
  let best;
  for (const t of unit.topics) {
    const tWords = t.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w.length > 2);
    if (!tWords.length) continue;
    const hits = tWords.filter((w) => cleanedWords.some((cw) => cw === w || (w.length > 4 && cw.startsWith(w)))).length;
    const score = hits / tWords.length;
    if (score >= 0.5 && (!best || score > best.score)) best = { topic: t, score };
  }
  return best?.topic;
}

// Load canonical NEB metadata (priority, asking pattern, content area) for wiring.
const nebByKey = new Map();
for (const subject of SUBJECTS) {
  try {
    const plan = JSON.parse(await readFile(resolve(NEB, subject, "_priority-plan.json"), "utf-8"));
    for (const e of plan.priorityOrder) {
      nebByKey.set(`${subject}/${e.unitId}/${e.topicSlug}`, {
        ...e,
        paperPattern: plan.paperPattern,
        cognitiveDistribution: plan.cognitiveDistribution,
      });
    }
  } catch { /* no plan */ }
}

function classifyTopic(subject, title, data) {
  const t = title.toLowerCase();
  const isLang = subject === "english" || subject === "nepali";
  if (isLang) {
    if (/grammar|vyakaran|व्याकरण|शब्द|सन्धि|समास|tense|voice|narration|clause|preposition|idiom|vocabulary/i.test(t)) {
      return { category: "Language mechanics & usage", bloomLevel: "Understand", difficulty: "Foundation" };
    }
    if (/writing|letter|notice|essay|report|लेखन|निबन्ध|पत्र|समाचार|आवेदन/i.test(t)) {
      return { category: "Composition & writing", bloomLevel: "Create", difficulty: "Intermediate" };
    }
    if (/poem|story|essay|play|novel|पाठ|कविता|कथा|नाटक|निबन्ध/i.test(t)) {
      return { category: "Literary text & analysis", bloomLevel: "Analyze", difficulty: "Intermediate" };
    }
    return { category: "Reading & comprehension", bloomLevel: "Understand", difficulty: "Foundation" };
  }
  if (/deriv|prove|proof|theorem|relation between|vyutpatti/i.test(t)) return { category: "Derivation & proof", bloomLevel: "Apply", difficulty: "Advanced" };
  if (/law|principle|theorem|rule|axiom/i.test(t)) return { category: "Law & principle", bloomLevel: "Understand", difficulty: "Intermediate" };
  if (/numerical|problem|calculation|example|solve/i.test(t)) return { category: "Worked application & numericals", bloomLevel: "Apply", difficulty: "Advanced" };
  if (/compare|difference|classification|types of|kinds of|vargikaran/i.test(t)) return { category: "Classification & comparison", bloomLevel: "Analyze", difficulty: "Foundation" };
  if (/structure|shape|anatomy|organism|cell|organ|system/i.test(t)) return { category: "Structure & morphology", bloomLevel: "Understand", difficulty: "Intermediate" };
  if (/process|mechanism|reaction|cycle|formation|manufacture|division/i.test(t)) return { category: "Process & mechanism", bloomLevel: "Apply", difficulty: "Intermediate" };
  if (/application|uses|effect|impact|environment|society/i.test(t)) return { category: "Application & impact", bloomLevel: "Evaluate", difficulty: "Intermediate" };
  if (arr(data.formulas).length > 0) return { category: "Quantitative concept", bloomLevel: "Apply", difficulty: "Intermediate" };
  return { category: "Definition & foundational concept", bloomLevel: "Remember", difficulty: "Foundation" };
}

function stagesFor(subject, title) {
  const t = title.toLowerCase();
  const isLang = subject === "english" || subject === "nepali";
  if (isLang) {
    if (/poem|story|play|पाठ|कविता|कथा|नाटक/i.test(t)) return ["text", "context", "structure", "literary-devices", "themes", "comprehension", "exam-answer"];
    if (/writing|लेखन|निबन्ध/i.test(t)) return ["format", "purpose", "structure", "language", "worked-model", "common-errors", "exam-answer"];
    return ["term", "rule", "examples", "usage", "exceptions", "practice", "exam-answer"];
  }
  return ["prerequisite", "definition", "principle", "form", "mechanism", "conditions", "applications", "exam-link"];
}

function inferGraph(subject, title, formulas) {
  const t = `${title} ${formulas.slice(0, 3).join(" ")}`.toLowerCase();
  const isLang = subject === "english" || subject === "nepali";
  const pick = (g) => ({ ...g, schematic: true });
  if (/velocity.*time|v-t|acceleration.*time|a-t|motion/i.test(t)) return pick({ title: "Velocity–time relation", type: "line-graph", xAxis: "Time (s)", yAxis: "Velocity (m/s)", relation: "Slope gives acceleration; area under curve gives displacement", shapeDescription: "Straight line for uniform acceleration; curved for non-uniform acceleration", examUse: "Read slope and area in 5-mark SAQ / 8-mark LAQ" });
  if (/force|newton.*law|friction/i.test(t)) return pick({ title: "Force–acceleration relation", type: "line-graph", xAxis: "Net force (N)", yAxis: "Acceleration (m/s²)", relation: "F = ma (linear through origin, slope = 1/m)", shapeDescription: "Straight line through origin; steeper for smaller mass", examUse: "Interpret slope and predict change when mass doubles" });
  if (/pressure|volume|temperature|boyle|charles|ideal gas/i.test(t)) return pick({ title: "Pressure–volume relation", type: "curve-graph", xAxis: "Volume (V)", yAxis: "Pressure (P)", relation: "PV = constant at fixed temperature (Boyle's law)", shapeDescription: "Rectangular hyperbola; shifts outward at higher temperature", examUse: "Explain gas-law numericals and graph-based MCQs" });
  if (/stress|strain|elastic|young.*modulus/i.test(t)) return pick({ title: "Stress–strain curve", type: "curve-graph", xAxis: "Strain", yAxis: "Stress", relation: "Linear elastic region → yield point → plastic region → fracture", shapeDescription: "Initial straight line (Hooke's law), then yield plateau and necking", examUse: "Identify proportional limit, yield point and ultimate tensile strength" });
  if (/equilibrium|le chatelier|concentration|rate of reaction/i.test(t)) return pick({ title: "Equilibrium / rate progression", type: "curve-graph", xAxis: "Time or concentration", yAxis: "Rate or concentration of product", relation: "Forward and reverse rates become equal at dynamic equilibrium", shapeDescription: "Rising product curve meeting falling reactant curve at a plateau", examUse: "Explain effect of pressure, temperature and catalyst" });
  if (/\bpH\b|\bacid(s|ic)?\b|\btitration\b|\bbuffer\b|\balkali/i.test(t)) return pick({ title: "Titration pH curve", type: "sigmoid-curve", xAxis: "Volume of titrant added", yAxis: "pH", relation: "Sharp pH jump near the equivalence point", shapeDescription: "Flat buffer region followed by steep inflection at endpoint", examUse: "Select indicator and identify equivalence point" });
  if (/derivative|slope|differentiation|gradient|limit|continuity/i.test(t)) return pick({ title: "Function and tangent slope", type: "line-graph", xAxis: "x", yAxis: "f(x) and f'(x)", relation: "Derivative at a point equals slope of tangent to f(x)", shapeDescription: "Tangent line touches curve at one point; slope changes with x", examUse: "Interpret max/min and monotonicity in 8-mark LAQ" });
  if (/integral|area under/i.test(t)) return pick({ title: "Definite integral as area", type: "area-graph", xAxis: "x", yAxis: "f(x)", relation: "∫f(x)dx over [a,b] equals signed area under the curve", shapeDescription: "Shaded region between curve, x-axis and vertical lines x=a, x=b", examUse: "Compute area between curves" });
  if (/trigonometr|sine|cosine|wave|Simple Harmonic|oscillation/i.test(t)) return pick({ title: "Periodic wave relation", type: "sine-wave", xAxis: "Angle or time", yAxis: "Displacement or trigonometric ratio", relation: "Periodic oscillation with amplitude A and period T = 2π/ω", shapeDescription: "Smooth sinusoidal curve repeating every 2π radians", examUse: "Read amplitude, period and phase" });
  if (/heat|temperature|calorimet|specific heat|thermal/i.test(t)) return pick({ title: "Temperature–time heating curve", type: "line-graph", xAxis: "Time (with constant heat input)", yAxis: "Temperature (°C)", relation: "Flat plateaus occur during phase change (latent heat)", shapeDescription: "Rising line, horizontal plateau, rising line again", examUse: "Distinguish specific heat from latent heat" });
  if (/population|ecosystem|growth|evolution|natural selection/i.test(t)) return pick({ title: "Population growth curve", type: "curve-graph", xAxis: "Time", yAxis: "Population size (N)", relation: "Exponential (J-shaped) vs logistic (S-shaped) growth", shapeDescription: "J-curve under unlimited resources; S-curve approaching carrying capacity K", examUse: "Compare exponential and logistic growth in Biology LAQ" });
  if (/probability|distribution|statistics|mean|variance/i.test(t)) return pick({ title: "Frequency distribution", type: "bar-or-histogram", xAxis: "Class interval or outcome", yAxis: "Frequency or probability", relation: "Area under probability distribution sums to 1", shapeDescription: "Bars or bell-shaped density depending on discrete/continuous data", examUse: "Read mean, median, mode and spread" });
  if (isLang) return pick({ title: "Conceptual progression map", type: "schematic-map", xAxis: "Learning stage (context → form → analysis → answer)", yAxis: "Depth of comprehension", relation: "Each stage builds the answer expected in the NEB paper", shapeDescription: "Ascending stepped path from literal understanding to evaluation", examUse: "Plan a complete 5-mark or 10-mark written response" });
  return pick({ title: "Conceptual relationship graph", type: "schematic-map", xAxis: "Conceptual progression (prerequisite → core → application)", yAxis: "Level of abstraction", relation: "Maps how the topic's ideas connect within the unit", shapeDescription: "Ascending nodes linked by prerequisite arrows; schematic study aid, not measured data", examUse: "Revise the topic's logical chain before an exam answer" });
}

function buildTables(subject, title, data, meta) {
  const tables = [];
  const keyPoints = uniq(arr(data.keyPoints));
  const concepts = uniq(arr(data.importantConcepts));
  const formulas = uniq(arr(data.formulas));
  const conditions = uniq(arr(data.specificConditions));
  const confusions = arr(data.confusion);
  const shortcuts = uniq(arr(data.examShortTricks));
  const mcqs = arr(data.mcs ?? data.mcqs);
  const isLang = subject === "english" || subject === "nepali";

  // Table 1 — concept at a glance (always 2+ rows)
  const glanceRows = [
    ...keyPoints.slice(0, 4).map((k, i) => [`Key point ${i + 1}`, short(clean(k), 220), isLang ? "text/usage" : "concept"]),
    ...formulas.slice(0, 3).map((f) => ["Core relation", short(clean(f), 220), isLang ? "form" : "formula"]),
    ...concepts.slice(0, 2).map((c) => ["Core concept", short(clean(c), 220), "definition"]),
  ].slice(0, 6);
  if (glanceRows.length < 2) {
    glanceRows.push(["Topic", clean(title), meta?.nebContentArea || subject]);
    glanceRows.push(["Unit", clean(data.unitTitle || meta?.unitTitle || ""), "CDC syllabus order"]);
  }
  tables.push({
    title: `${clean(title)} — concept at a glance`,
    kind: "reference",
    headers: ["Element", "Explanation / relation", "Type"],
    rows: glanceRows,
  });

  // Table 2 — misconception vs clarification (or comparison of key ideas)
  const confusionRows = confusions.slice(0, 4).map((c) => {
    if (typeof c === "string") {
      const parts = c.split(/(?:\s+—\s+)|(?:\s*:\s*)/);
      return parts.length >= 2 ? [short(clean(parts[0]), 160), short(clean(parts.slice(1).join(" — ")), 240)]
        : ["Common error", short(clean(c), 240)];
    }
    return [short(c.misconception || "Common error", 160), short(c.clarification || "", 240)];
  });
  if (confusionRows.length) {
    tables.push({
      title: "Common misconceptions and correct understanding",
      kind: "comparison",
      headers: ["Misconception / trap", "Correct clarification"],
      rows: confusionRows,
    });
  } else {
    const pairRows = [...keyPoints, ...concepts, ...conditions].slice(0, 4)
      .map((item, i) => [`Idea ${i + 1}`, short(clean(item), 240)]);
    tables.push({
      title: "Key ideas compared",
      kind: "comparison",
      headers: ["Component", "Role in this topic"],
      rows: pairRows.length >= 2 ? pairRows : [["Definition", short(clean(title), 200)], ["Application", "See worked examples below"]],
    });
  }

  // Table 3 — conditions / formula / shortcut matrix
  const ruleRows = [
    ...formulas.slice(0, 3).map((f) => ["Formula / rule", short(clean(f), 220), "State symbols and conditions"]),
    ...conditions.slice(0, 3).map((c) => ["Condition / bound", short(clean(c), 220), "Check before applying"]),
    ...shortcuts.slice(0, 3).map((s) => ["Exam shortcut", short(clean(s), 220), "Saves time in SAQ/LAQ"]),
  ].slice(0, 6);
  if (ruleRows.length >= 2) {
    tables.push({
      title: "Formulas, conditions and exam shortcuts",
      kind: "rule-matrix",
      headers: ["Category", "Statement", "How to use"],
      rows: ruleRows,
    });
  }

  // Table 4 — MCQ answer key table
  const mcqRows = mcqs.slice(0, 5).filter((m) => m?.question).map((m, i) => [
    `Q${i + 1}`,
    short(clean(m.question), 180),
    short(str(m.answer) || "—", 60),
    short(clean(m.explanation || ""), 160),
  ]);
  if (mcqRows.length >= 2) {
    tables.push({
      title: "Objective check — answer key",
      kind: "assessment",
      headers: ["No.", "Question", "Answer", "Reason"],
      rows: mcqRows,
    });
  }
  return tables;
}

function buildMindmap(title, data, meta) {
  const notes = arr(data.notes);
  const headings = notes.map((n) => clean(n.match(/^#{1,4}\s+(.+)$/m)?.[1] || "")).filter(Boolean);
  const branch = (topic, details) => ({ topic, details: uniq(details).slice(0, 6) });
  const branches = [
    branch("Core definition", [str(data.summary), ...arr(data.importantConcepts).slice(0, 3), ...arr(data.keyPoints).slice(0, 2)]),
    branch("Principles & structure", [...headings.slice(0, 4), ...arr(data.importantStatements).slice(0, 2)]),
    branch("Formulas & rules", [...arr(data.formulas).slice(0, 5), ...arr(data.specificConditions).slice(0, 3)]),
    branch("Worked examples", arr(data.examples).slice(0, 4)),
    branch("Common confusions", arr(data.confusion).slice(0, 4)),
    branch("Exam shortcuts", [...arr(data.examShortTricks).slice(0, 3), ...arr(data.examNotes).slice(0, 2)]),
    branch("NEB exam focus", [
      meta?.questionNumbers ? `Asked in: ${meta.questionNumbers}` : "",
      meta?.contentArea ? `Content area: ${meta.contentArea}` : "",
      ...arr(data.practiceQuestions).slice(0, 2),
    ]),
  ].filter((b) => b.details.length > 0);
  return {
    centralConcept: clean(title),
    classification: meta?.tier ? `NEB ${meta.tier} priority` : "Syllabus topic",
    branches,
  };
}

function buildHighDefinition(subject, title, data, meta, prevTitles, nextTitles) {
  const notes = arr(data.notes);
  const headings = notes.map((n) => clean(n.match(/^#{1,4}\s+(.+)$/m)?.[1] || "")).filter(Boolean);
  const summaryLine = str(data.summary) || short(clean(notes.find((n) => n.length > 60) || ""), 320) || `${clean(title)} — ${clean(data.unitTitle || "")}.`;
  const coreConcept = clean(arr(data.importantConcepts)[0] || arr(data.keyPoints)[0] || summaryLine.split(/(?<=[.!?])\s+/)[0] || clean(title));
  const isLang = subject === "english" || subject === "nepali";
  const unitTitle = clean(data.unitTitle || meta?.unitTitle || "");

  const context = [
    `In NEB Class 11 ${subject.charAt(0).toUpperCase() + subject.slice(1)} (${unitTitle}), "${clean(title)}" is a ${classifyTopic(subject, title, data).category.toLowerCase()} topic.`,
    prevTitles.length ? `It builds on: ${prevTitles.slice(-2).join("; ")}.` : "It is an entry concept of this unit.",
    nextTitles.length ? `It prepares the learner for: ${nextTitles.slice(0, 2).join("; ")}.` : "It completes the unit's conceptual chain.",
    meta?.questionNumbers ? `NEB asks it through ${meta.questionNumbers}.` : "",
  ].filter(Boolean).join(" ");

  const conceptualExplanation = [
    { stage: "Prerequisite", content: prevTitles.length ? `Recall ${prevTitles.slice(-2).join(" and ")} before starting.` : `Start from the unit's core idea: ${unitTitle}.` },
    { stage: "Core concept", content: coreConcept },
    { stage: "Key principles", content: uniq([...arr(data.keyPoints), ...arr(data.importantConcepts)]).slice(0, 4).map(clean).join(" · ") || summaryLine },
    { stage: isLang ? "Structure & form" : "Mathematical / structural form", content: uniq([...arr(data.formulas), ...arr(data.specificConditions)]).slice(0, 4).map(clean).join(" · ") || "See the concept notes for the governing relations." },
    { stage: "Mechanism / development", content: headings.slice(0, 4).join(" → ") || short(clean(notes[0] || ""), 240) },
    { stage: "Conditions & scope", content: uniq([...arr(data.specificConditions), ...arr(data.bounds || [])]).slice(0, 3).map(clean).join(" · ") || "Apply within the syllabus boundaries stated in the notes." },
    { stage: isLang ? "Textual / writing application" : "Applications & worked examples", content: uniq([...arr(data.examples), ...arr(data.practice)]).slice(0, 3).map(clean).join(" · ") || "Use the worked exercises below." },
    { stage: "Exam link", content: uniq([...arr(data.examNotes), ...arr(data.examShortTricks)]).slice(0, 3).map(clean).join(" · ") || (meta?.questionNumbers ? `Prepare a 1-mark MCQ, 5-mark SAQ and 8-mark LAQ answer for ${meta.questionNumbers}.` : "Prepare definition, explanation and application answers.") },
  ].filter((s) => s.content);

  const learningSequence = [
    `Review prerequisite: ${prevTitles.slice(-1)[0] || unitTitle}`,
    `Read the core definition: ${short(coreConcept, 140)}`,
    ...headings.slice(0, 3).map((h) => `Study ${h}`),
    `Master ${isLang ? "structure and usage" : "formulas and conditions"}`,
    "Work through the examples and exercises",
    "Check the misconception table and traps",
    `Practise the NEB ${meta?.questionNumbers || "MCQ / SAQ / LAQ"} response`,
  ];

  const coverageAreas = {
    definition: uniq([str(data.summary), ...arr(data.importantConcepts).slice(0, 2)]).map(short),
    mechanism: headings.slice(0, 4),
    formulasOrStructure: uniq([...arr(data.formulas), ...arr(data.specificConditions)]).slice(0, 6).map(short),
    conditionsAndBounds: uniq([...arr(data.specificConditions), ...arr(data.bounds || [])]).slice(0, 4).map(short),
    applications: uniq([...arr(data.examples), ...arr(data.practice)]).slice(0, 4).map(short),
    commonErrors: arr(data.confusion).slice(0, 4).map(short),
    workedPractice: uniq([...arr(data.practiceQuestions), ...arr(data.exercises).map((e) => e?.question || "").filter(Boolean)]).slice(0, 4).map(short),
    examFocus: uniq([...arr(data.examNotes), ...arr(data.examShortTricks)]).slice(0, 4).map(short),
  };

  const comprehension = {
    bloomLevel: classifyTopic(subject, title, data).bloomLevel,
    conceptualQuestions: uniq([...arr(data.practiceQuestions), ...arr(data.examples), ...arr(data.keyPoints).map((k) => `Explain: ${clean(k)}`)]).slice(0, 5),
    selfCheckChecklist: [
      `Can I define "${clean(title)}" without looking?`,
      `Can I state the ${isLang ? "structure and purpose" : "governing relation and conditions"}?`,
      "Can I solve one worked example step by step?",
      "Can I avoid the listed misconceptions?",
      `Can I write a complete ${meta?.questionNumbers || "NEB"} answer?`,
    ],
    masteryCriteria: "Defines accurately, applies the relation/structure correctly under stated conditions, explains at least one example, and writes a 1-mark-per-element exam answer.",
  };

  const extraDiagrams = [
    {
      title: `${clean(title)} — conceptual flow diagram`,
      type: "schematic-flow",
      caption: `Prerequisite → definition → ${isLang ? "structure/usage" : "relation/mechanism"} → application → exam answer`,
      imageUrl: null,
      searchQuery: `${clean(title)} ${unitTitle} diagram`,
      schematic: true,
      nodes: [prevTitles.slice(-1)[0] || unitTitle, clean(title), ...headings.slice(0, 3), "NEB application"],
      source: "hd-enrichment",
    },
    {
      title: `${clean(title)} — key elements map`,
      type: "schematic-structure",
      caption: "Labeled components drawn from the topic's own key points and formulas",
      imageUrl: null,
      searchQuery: `${clean(title)} labelled diagram`,
      schematic: true,
      nodes: uniq([...arr(data.keyPoints).slice(0, 3).map(clean), ...arr(data.formulas).slice(0, 2).map(clean)]),
      source: "hd-enrichment",
    },
  ];

  return {
    hdVersion: 2,
    hdFormat: "concept-hd-v2",
    conceptualOrder: {
      subject,
      unitId: data.unitSlug || meta?.unitId || "",
      syllabusIndex: meta?.rank || 0,
      conceptualStage: stagesFor(subject, title)[0],
      prerequisites: prevTitles.slice(-3),
      leadsTo: nextTitles.slice(0, 3),
      learningStages: stagesFor(subject, title),
    },
    classification: {
      domain: subject,
      category: classifyTopic(subject, title, data).category,
      bloomLevel: classifyTopic(subject, title, data).bloomLevel,
      difficulty: classifyTopic(subject, title, data).difficulty,
      nebContentArea: meta?.contentArea || unitTitle,
      nebPriorityScore: meta?.priorityScore ?? null,
      nebPriorityTier: meta?.tier || null,
      nebPriorityRank: meta?.rank ?? null,
      nebQuestionNumbers: meta?.questionNumbers || "",
      askingPattern: meta?.askingPattern || "",
    },
    highDefinition: { context, coreConcept, conceptualExplanation, learningSequence, coverageAreas, summary: summaryLine },
    comprehension,
    tables: buildTables(subject, title, data, meta),
    graphs: [inferGraph(subject, title, arr(data.formulas))],
    hdDiagrams: extraDiagrams,
    mindmap: buildMindmap(title, data, meta),
  };
}

// ── Main pass ────────────────────────────────────────────────────────────────
const c11 = SYLLABUS.find((c) => c.slug === "class-11-notes");
let processed = 0;
let changed = 0;
let drift = 0;
const bySubject = {};

for (const subject of SUBJECTS) {
  const subj = c11.subjects.find((s) => s.slug === subject);
  const unitById = new Map(subj.units.map((u) => [u.id, u]));
  const conceptualOrder = [];
  const unitDirs = (await readdir(resolve(CONCEPTS, subject), { withFileTypes: true })).filter((d) => d.isDirectory());
  for (const unitDir of unitDirs) {
    const unitId = unitDir.name;
    const unit = unitById.get(unitId);
    const syllabusTitles = unit ? getUnitTopicEntries(unit).map((e) => e.title) : [];
    const files = (await readdir(resolve(CONCEPTS, subject, unitId), { withFileTypes: true }))
      .filter((f) => f.name.endsWith(".json")).sort((a, b) => a.name.localeCompare(b.name));
    for (const file of files) {
      const abs = resolve(CONCEPTS, subject, unitId, file.name);
      const original = await readFile(abs, "utf-8");
      const data = JSON.parse(original);
      const topicSlug = slugifyFileName(file.name);
      const sylTitle = findSyllabusTopic(unit, topicSlug);
      const nebMeta = nebByKey.get(`${subject}/${unitId}/${sylTitle ? slugifySyllabusTopic(sylTitle) : topicSlug}`);
      const title = str(data.topicTitle) || str(data.title) || sylTitle || file.name.replace(/\.json$/, "");
      const idx = syllabusTitles.indexOf(sylTitle || title);
      const prevTitles = idx >= 0 ? syllabusTitles.slice(Math.max(0, idx - 3), idx) : [];
      const nextTitles = idx >= 0 ? syllabusTitles.slice(idx + 1, idx + 4) : [];

      const hd = buildHighDefinition(subject, title, data, nebMeta, prevTitles, nextTitles);
      const enriched = {
        ...data,
        summary: data.summary || hd.highDefinition.summary,
        diagrams: [
          ...arr(data.diagrams),
          ...hd.hdDiagrams.filter((d) => !arr(data.diagrams).some((e) => e.title === d.title)),
        ],
        ...hd,
      };
      const output = JSON.stringify(enriched, null, 2);
      processed++;
      bySubject[subject] = (bySubject[subject] || 0) + 1;
      if (output !== original) {
        changed++;
        if (check) drift++;
        else await writeFile(abs, output, "utf-8");
      }
      conceptualOrder.push({
        file: `content/notes/concepts/class-11/${subject}/${unitId}/${file.name}`,
        unitId,
        unitTitle: unit?.title || unitId,
        title,
        syllabusIndex: idx,
        category: hd.classification.category,
        difficulty: hd.classification.difficulty,
        nebPriorityRank: hd.classification.nebPriorityRank,
        tables: enriched.tables.length,
        graphs: enriched.graphs.length,
        diagrams: enriched.diagrams.length,
        mindmapBranches: enriched.mindmap.branches.length,
      });
    }
  }
  conceptualOrder.sort((a, b) =>
    (unitById.has(a.unitId) ? subj.units.findIndex((u) => u.id === a.unitId) : 999) -
    (unitById.has(b.unitId) ? subj.units.findIndex((u) => u.id === b.unitId) : 999) ||
    a.syllabusIndex - b.syllabusIndex);
  const orderFile = resolve(CONCEPTS, subject, "_conceptual-order.json");
  const orderPayload = JSON.stringify({
    subject,
    classSlug: "class-11-notes",
    note: "Conceptual learning order within official CDC syllabus units; unit order is never changed.",
    totalFiles: conceptualOrder.length,
    entries: conceptualOrder,
  }, null, 2);
  if (check) {
    try { if (await readFile(orderFile, "utf-8") !== orderPayload) drift++; } catch { drift++; }
  } else {
    await mkdir(resolve(CONCEPTS, subject), { recursive: true });
    await writeFile(orderFile, orderPayload, "utf-8");
  }
}

if (check) {
  if (drift) { console.error(`concept-hd: GATE FAIL — ${drift} file(s) out of sync`); process.exit(1); }
  console.log(`concept-hd: GATE PASS — ${processed} files in sync`);
} else {
  console.log(`concept-hd: enriched ${changed}/${processed} files across ${SUBJECTS.length} subjects`);
  console.log("bySubject:", bySubject);
}
