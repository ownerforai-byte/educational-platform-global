/**
 * Interactive lab specs — Biology, NEB Class 12 (animal tissues, human biology
 * and field project).
 */

import { num } from "../math";
import type { PracticalLabSpec } from "../types";

export const BIOLOGY_CLASS12_LABS_B: PracticalLabSpec[] = [
  {
    mode: "observation",
    slug: "study-of-animal-tissues-squamous-epithelium-muscle-fibres-blood-smear",
    title: "Animal tissues — identification record",
    goal: "Record the identifying features of each tissue seen on the slide.",
    instrument: "Permanent slides, compound microscope",
    columns: [
      { key: "tissue", label: "Tissue", placeholder: "squamous epithelium" },
      { key: "cells", label: "Cell shape / arrangement", placeholder: "flat, pavement-like sheet" },
      { key: "nucleus", label: "Nucleus", placeholder: "central, flattened" },
      { key: "inference", label: "Identification", placeholder: "simple squamous epithelium" },
    ],
    sample: [
      { tissue: "", cells: "", nucleus: "", inference: "" },
      { tissue: "", cells: "", nucleus: "", inference: "" },
      { tissue: "", cells: "", nucleus: "", inference: "" },
    ],
    expected: [
      { key: "Squamous epithelium", label: "flat pavement cells in a single sheet with a central flattened nucleus; lines the mouth and alveoli." },
      { key: "Striated muscle", label: "long unbranched cylindrical fibres with cross striations and many peripheral nuclei." },
      { key: "Blood smear", label: "most numerous are red cells (no nucleus); the larger nucleated cells are leucocytes; platelets are cell fragments." },
    ],
    prompts: [
      "Three tissues recorded with cell shape, nucleus and arrangement.",
      "Striated and un-striated muscle distinguished by the striations.",
      "One function written for each tissue identified.",
    ],
    tips: [
      "Focus at 10× before 40×: tissue architecture disappears at high power.",
      "In a blood smear, count relative abundance: RBCs far outnumber WBCs.",
    ],
  },

  {
    mode: "observation",
    slug: "study-of-mitosis-in-grasshopper-testis-permanent-slide",
    title: "Grasshopper testis — mitotic stages",
    goal: "Record each stage of mitosis and the feature that identifies it.",
    instrument: "Permanent slide of grasshopper testis, compound microscope",
    columns: [
      { key: "stage", label: "Stage", placeholder: "metaphase" },
      { key: "chromosome", label: "Chromosome arrangement", placeholder: "at the equator" },
      { key: "membrane", label: "Nuclear membrane / spindle", placeholder: "membrane gone, spindle formed" },
      { key: "identify", label: "How I recognised it", placeholder: "chromosomes in one plane" },
    ],
    sample: [
      { stage: "Prophase", chromosome: "", membrane: "", identify: "" },
      { stage: "Metaphase", chromosome: "", membrane: "", identify: "" },
      { stage: "Anaphase", chromosome: "", membrane: "", identify: "" },
      { stage: "Telophase", chromosome: "", membrane: "", identify: "" },
    ],
    expected: [
      { key: "Prophase", label: "chromosomes condense into visible threads; the nuclear membrane starts to break down." },
      { key: "Metaphase", label: "chromosomes line up on the equatorial plate with the spindle fully formed." },
      { key: "Anaphase", label: "sister chromatids separate and move to opposite poles." },
      { key: "Telophase", label: "chromosomes reach the poles, decondense and two nuclei reform." },
    ],
    prompts: [
      "All four stages located, drawn and labelled.",
      "Number of chromosomes in the metaphase plate counted.",
      "Difference between mitosis here and meiosis in the same organ noted.",
    ],
    tips: [
      "Squash the slide or use a thin section — otherwise the chromosomes overlap.",
      "Metaphase is the easiest stage to count chromosomes; use it for the count.",
    ],
  },

  {
    mode: "observation",
    slug: "study-of-frog-developmental-stages-fertilized-egg-cleavage-blastula-gastrula",
    title: "Frog development — stage record",
    goal: "Record each developmental stage and the structural change that marks it.",
    instrument: "Charts / permanent slides of frog embryos, hand lens",
    columns: [
      { key: "stage", label: "Stage", placeholder: "blastula" },
      { key: "feature", label: "Visible structure", placeholder: "hollow ball of cells" },
      { key: "size", label: "Approx. size", placeholder: "1.5 mm" },
      { key: "change", label: "Change from previous stage", placeholder: "cleavage complete" },
    ],
    sample: [
      { stage: "Fertilised egg", feature: "", size: "", change: "" },
      { stage: "Cleavage", feature: "", size: "", change: "" },
      { stage: "Blastula", feature: "", size: "", change: "" },
      { stage: "Gastrula", feature: "", size: "", change: "" },
    ],
    expected: [
      { key: "Fertilised egg", label: "single spherical cell with a pigmented animal pole and a yolky vegetal pole." },
      { key: "Cleavage", label: "holoblastic unequal division — 2, 4, 8 … micromeres at the animal pole, macromeres below." },
      { key: "Blastula", label: "hollow ball with a blastocoel; cells surround a fluid cavity." },
      { key: "Gastrula", label: "invagination at the vegetal pole forms the archenteron, blastopore and three germ layers." },
    ],
    prompts: [
      "Stages arranged in the correct order.",
      "Size and cleavage type recorded at each stage.",
      "Three germ layers named and one organ fate noted for each.",
    ],
    tips: [
      "Yolk content explains why cleavage is unequal — say so in the discussion.",
      "Gastrulation is identified by the blastopore, not by size.",
    ],
  },

  {
    mode: "observation",
    slug: "detect-the-presence-of-starch-in-a-given-sample",
    title: "Iodine test — starch in a sample",
    goal: "Record how iodine distinguishes starch from other food samples.",
    instrument: "Test tubes, iodine solution, dropper, samples",
    columns: [
      { key: "sample", label: "Sample", placeholder: "potato extract" },
      { key: "colour", label: "Colour after iodine", placeholder: "blue-black" },
      { key: "inference", label: "Inference", placeholder: "starch present" },
    ],
    sample: [
      { sample: "Potato extract", colour: "", inference: "" },
      { sample: "Rice paste", colour: "", inference: "" },
      { sample: "Glucose solution", colour: "", inference: "" },
    ],
    expected: [
      { key: "Potato / rice", label: "blue-black colour — the iodine–amylose complex forms, so starch is present." },
      { key: "Glucose or sucrose", label: "no blue-black colour; iodine stays brownish-yellow, so starch is absent." },
      { key: "Conclusion", label: "starch is polysaccharide, and this is the standard confirmatory test." },
    ],
    prompts: [
      "Positive and negative controls recorded.",
      "Colour change noted immediately after adding iodine.",
      "Reason for the blue-black colour explained (amylose helix traps iodine).",
    ],
    tips: [
      "Iodine solution is corrosive — handle with care and do not taste any sample.",
      "Read the colour immediately: prolonged standing darkens every sample.",
    ],
  },

  {
    mode: "observation",
    slug: "detect-the-presence-of-protein-in-a-given-sample-biuret-test",
    title: "Biuret test — protein in a sample",
    goal: "Record the biuret reaction and the inference for each sample.",
    instrument: "Test tubes, NaOH, CuSO₄ (1 %), samples",
    columns: [
      { key: "sample", label: "Sample", placeholder: "egg white" },
      { key: "colour", label: "Colour after reagent", placeholder: "violet" },
      { key: "inference", label: "Inference", placeholder: "protein present" },
    ],
    sample: [
      { sample: "Egg white", colour: "", inference: "" },
      { sample: "Sugar solution", colour: "", inference: "" },
      { sample: "Distilled water", colour: "", inference: "" },
    ],
    expected: [
      { key: "Egg white / dal extract", label: "violet to purple colour — peptide bonds chelate Cu²⁺, so protein is present." },
      { key: "Sugar / water", label: "the reagent stays pale blue; no violet colour, so protein is absent." },
      { key: "Conclusion", label: "the biuret test is positive only for compounds with two or more peptide bonds." },
    ],
    prompts: [
      "Reagent added in the correct order (NaOH first, then dilute CuSO₄).",
      "Positive and negative controls recorded.",
      "Reason for the violet colour stated in terms of peptide bonds.",
    ],
    tips: [
      "Add only a few drops of CuSO₄ — excess blue masks the violet colour.",
      "Amino acids and dipeptides do not give the biuret test, only larger peptides.",
    ],
  },

  {
    mode: "numeric",
    slug: "effect-of-temperature-and-ph-on-the-activity-of-salivary-amylase",
    title: "Salivary amylase — temperature optimum",
    goal: "Time the digestion of starch at each temperature and find the optimum.",
    instrument: "Amylase (saliva), starch solution, iodine, water baths, stop-watch",
    columns: [
      { key: "temp", label: "Temperature", unit: "°C", placeholder: "37" },
      { key: "time", label: "Time to digest starch", unit: "s", placeholder: "45" },
    ],
    derived: [
      {
        key: "rate",
        label: "Rate (1/t)",
        unit: "s⁻¹",
        decimals: 4,
        compute: (row) => {
          const t = num(row.time);
          return t && t > 0 ? 1 / t : null;
        },
      },
    ],
    formula: "Activity ∝ 1 / time taken for starch to disappear; optimum = the temperature of maximum activity",
    sample: [
      { temp: "20", time: "300" },
      { temp: "30", time: "120" },
      { temp: "37", time: "45" },
      { temp: "45", time: "70" },
      { temp: "60", time: "210" },
      { temp: "80", time: "900" },
    ],
    graph: {
      xKey: "temp",
      yKey: "rate",
      xLabel: "Temperature (°C)",
      yLabel: "Activity (1/t, s⁻¹)",
      fit: false,
    },
    result: ({ rows }) => {
      const parsed = rows
        .map((row) => ({ t: num(row.temp), time: num(row.time) }))
        .filter((entry): entry is { t: number; time: number } => entry.t !== null && entry.time !== null && entry.time > 0);
      if (!parsed.length) {
        return { label: "Optimum temperature", value: null, unit: "°C", decimals: 1 };
      }
      const best = parsed.reduce((a, b) => (1 / b.time > 1 / a.time ? b : a));
      return {
        label: "Optimum temperature for amylase",
        value: best.t,
        unit: "°C",
        decimals: 1,
        note: `Fastest digestion at ${best.t} °C (${best.time} s). Above 60 °C the enzyme is denatured, so activity falls to almost nothing.`,
      };
    },
    expected: { value: 37, unit: "°C", tolerancePct: 10 },
    tips: [
      "Bring enzyme and substrate to the bath temperature before mixing — otherwise the first reading is wrong.",
      "Iodine on a spotting tile every 30 s gives the end point without disturbing the tube.",
    ],
  },

  {
    mode: "observation",
    slug: "detect-the-presence-of-sugar-in-human-blood-benedict-s-test",
    title: "Benedict's test — sugar in blood",
    goal: "Record the colour sequence and estimate the reducing-sugar level.",
    instrument: "Benedict's reagent, water bath, test tubes, blood/serum sample",
    columns: [
      { key: "sample", label: "Sample", placeholder: "serum, 0.1 mL" },
      { key: "colour", label: "Colour of precipitate", placeholder: "green → yellow" },
      { key: "grade", label: "Approx. glucose", placeholder: "0.1–0.5 g/dL" },
    ],
    sample: [
      { sample: "Water (control)", colour: "", grade: "" },
      { sample: "Normal serum", colour: "", grade: "" },
      { sample: "Glucose solution 1 %", colour: "", grade: "" },
    ],
    expected: [
      { key: "Blue (no change)", label: "no reducing sugar — negative result." },
      { key: "Green → yellow → orange", label: "increasing reducing sugar; the Cu₂O precipitate deepens from green to brick red." },
      { key: "Brick red", label: "1–2 g/dL or more — strongly positive; normal fasting blood glucose is 0.07–0.11 g/dL." },
    ],
    prompts: [
      "Colour recorded after exactly 5 minutes in the boiling water bath.",
      "Semi-quantitative grade assigned from the colour chart.",
      "Normal and abnormal ranges compared in the conclusion.",
    ],
    tips: [
      "Boil for the full 5 minutes — a shorter time gives a false negative.",
      "Blood is a biohazard: use gloves, and use a commercial kit if available.",
    ],
  },

  {
    mode: "observation",
    slug: "study-of-the-human-skeleton-and-different-types-of-joints",
    title: "Human skeleton and joints — record",
    goal: "Record the bones forming each joint and the movement it allows.",
    instrument: "Skeleton model / chart, articulated joint models",
    columns: [
      { key: "joint", label: "Joint", placeholder: "knee" },
      { key: "bones", label: "Bones involved", placeholder: "femur + tibia + patella" },
      { key: "type", label: "Type", placeholder: "hinge, synovial" },
      { key: "movement", label: "Movement allowed", placeholder: "flexion / extension only" },
    ],
    sample: [
      { joint: "Shoulder", bones: "", type: "", movement: "" },
      { joint: "Knee", bones: "", type: "", movement: "" },
      { joint: "Skull sutures", bones: "", type: "", movement: "" },
    ],
    expected: [
      { key: "Shoulder", label: "scapula + humerus; ball-and-socket joint — movement in all planes, including rotation." },
      { key: "Knee", label: "femur + tibia (+ patella); hinge joint — flexion and extension only." },
      { key: "Skull sutures", label: "flat bones joined by fibrous tissue; immovable (synarthrosis)." },
    ],
    prompts: [
      "Number of bones in the adult human skeleton stated (206).",
      "One example each of ball-and-socket, hinge, pivot and gliding joint recorded.",
      "Difference between a movable and an immovable joint explained.",
    ],
    tips: [
      "Classify by the shape of the articulating surfaces, not by the name of the joint.",
      "Synovial joints all have a fluid-filled cavity — that is the defining feature.",
    ],
  },

  {
    mode: "numeric",
    slug: "sample-project-survey-on-local-communicable-diseases",
    title: "Field survey — communicable disease incidence",
    goal: "Tabulate the cases found in the survey and compute the incidence per 1,000 people.",
    instrument: "Questionnaire, field note-book, calculator",
    columns: [
      { key: "disease", label: "Disease", placeholder: "typhoid", wide: true },
      { key: "cases", label: "Cases reported", placeholder: "18" },
      { key: "population", label: "Population surveyed", placeholder: "500" },
    ],
    derived: [
      {
        key: "incidence",
        label: "Incidence",
        unit: "per 1 000",
        decimals: 2,
        compute: (row) => {
          const cases = num(row.cases);
          const population = num(row.population);
          if (cases === null || population === null || population === 0) return null;
          return (cases / population) * 1000;
        },
      },
    ],
    formula: "Incidence per 1 000 = (cases ÷ population surveyed) × 1 000",
    sample: [
      { disease: "Typhoid", cases: "18", population: "500" },
      { disease: "Diarrhoea", cases: "42", population: "500" },
      { disease: "Skin infection", cases: "25", population: "500" },
      { disease: "Tuberculosis", cases: "4", population: "500" },
    ],
    result: ({ means }) => ({
      label: "Mean incidence across the diseases surveyed",
      value: means.incidence ?? null,
      unit: "cases per 1 000 people",
      decimals: 2,
      note: "Report the highest-incidence disease first, with its probable cause (water, sanitation, crowding).",
    }),
    tips: [
      "Fix the denominator: the same population must be used for every disease.",
      "Record age group and sex too — incidence is far more useful when stratified.",
    ],
  },
];
