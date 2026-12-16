/**
 * Interactive lab specs — Biology, NEB Class 12 (anatomy, plant physiology,
 * genetics and embryology).
 */

import { num } from "../math";
import type { PracticalLabSpec } from "../types";

export const BIOLOGY_CLASS12_LABS_A: PracticalLabSpec[] = [
  {
    mode: "observation",
    slug: "study-of-t-s-of-dicot-and-monocot-roots-and-stems-primary",
    title: "T.S. of dicot and monocot root / stem",
    goal: "Record the anatomical features that separate dicot from monocot sections.",
    instrument: "Permanent slides, compound microscope, hand lens",
    columns: [
      { key: "slide", label: "Slide", placeholder: "dicot stem" },
      { key: "vascular", label: "Vascular bundles", placeholder: "arranged in a ring" },
      { key: "pith", label: "Pith", placeholder: "present, large" },
      { key: "inference", label: "Identification", placeholder: "dicot stem" },
    ],
    sample: [
      { slide: "Dicot stem", vascular: "", pith: "", inference: "" },
      { slide: "Monocot stem", vascular: "", pith: "", inference: "" },
      { slide: "Dicot root", vascular: "", pith: "", inference: "" },
      { slide: "Monocot root", vascular: "", pith: "", inference: "" },
    ],
    expected: [
      { key: "Dicot stem", label: "vascular bundles in a ring, each with cambium; secondary growth possible." },
      { key: "Monocot stem", label: "scattered vascular bundles without cambium; no secondary growth." },
      { key: "Dicot root", label: "xylem in a few (2–6) radial ridges with a small pith or none." },
      { key: "Monocot root", label: "xylem in many radial ridges (polyarch) around a large pith." },
    ],
    prompts: [
      "Number of xylem ridges counted for the root sections.",
      "Bundle arrangement (ring or scattered) recorded for the stem sections.",
      "Cambium presence noted — this decides secondary growth.",
    ],
    tips: [
      "Scan the whole section at 10× first; the bundle arrangement only becomes obvious at low power.",
      "Polyarch root with a wide pith means monocot; a small pith means dicot.",
    ],
  },

  {
    mode: "numeric",
    slug: "temporary-mount-of-onion-root-tip-to-study-mitosis",
    title: "Onion root tip — mitotic index",
    goal: "Count dividing cells and compute the mitotic index of the root tip.",
    instrument: "Onion root tip, aceto-carmine, coverslip, microscope",
    columns: [
      { key: "field", label: "Field of view", placeholder: "F1", wide: true },
      { key: "total", label: "Total cells counted", placeholder: "320" },
      { key: "dividing", label: "Cells in division", placeholder: "48" },
    ],
    derived: [
      {
        key: "index",
        label: "Mitotic index",
        unit: "%",
        decimals: 2,
        compute: (row) => {
          const total = num(row.total);
          const dividing = num(row.dividing);
          if (total === null || dividing === null || total === 0) return null;
          return (dividing / total) * 100;
        },
      },
    ],
    formula: "Mitotic index = (number of dividing cells ÷ total cells scored) × 100",
    sample: [
      { field: "F1", total: "320", dividing: "48" },
      { field: "F2", total: "300", dividing: "51" },
      { field: "F3", total: "280", dividing: "38" },
    ],
    result: ({ means }) => ({
      label: "Mitotic index of the root tip",
      value: means.index ?? null,
      unit: "%",
      decimals: 2,
      note: "Score only the meristematic zone 1–2 mm behind the root cap — cells above it divide rarely.",
    }),
    expected: { value: 15, unit: "%", tolerancePct: 30 },
    tips: [
      "Count prophase to telophase as dividing; interphase cells are the non-dividing ones.",
      "A well-squashed mount spreads the chromosomes into one layer — press gently under filter paper.",
    ],
  },

  {
    mode: "numeric",
    slug: "study-of-osmosis-by-potato-osmometer",
    title: "Potato osmometer — isotonic concentration",
    goal: "Plot the level change against sucrose concentration and find the concentration at which no change occurs.",
    instrument: "Potato cups, sucrose solutions, capillary tube, pin, beaker",
    columns: [
      { key: "conc", label: "Sucrose concentration", unit: "M", placeholder: "0.30" },
      { key: "h1", label: "Initial level", unit: "cm", placeholder: "0.00" },
      { key: "h2", label: "Final level", unit: "cm", placeholder: "0.40" },
    ],
    derived: [
      {
        key: "change",
        label: "Change in level",
        unit: "cm",
        decimals: 2,
        compute: (row) => {
          const a = num(row.h1);
          const b = num(row.h2);
          return a === null || b === null ? null : b - a;
        },
      },
    ],
    formula: "Water moves in by osmosis when the cup solution is more dilute than the sap; the level change is zero at the isotonic concentration (graph x-intercept).",
    sample: [
      { conc: "0.10", h1: "0.00", h2: "1.60" },
      { conc: "0.20", h1: "0.00", h2: "1.00" },
      { conc: "0.30", h1: "0.00", h2: "0.40" },
      { conc: "0.40", h1: "0.00", h2: "-0.30" },
      { conc: "0.50", h1: "0.00", h2: "-0.90" },
    ],
    graph: {
      xKey: "conc",
      yKey: "change",
      xLabel: "Sucrose concentration (M)",
      yLabel: "Change in level (cm)",
    },
    result: ({ slope, intercept }) => {
      const isotonic =
        slope && intercept !== null ? -intercept / slope : null;
      return {
        label: "Isotonic (cell-sap) concentration",
        value: isotonic,
        unit: "M",
        decimals: 2,
        note: isotonic
          ? "Read where the fitted line crosses zero — no net water movement at that concentration."
          : "Add readings on both sides of zero change to fix the crossing point.",
      };
    },
    expected: { value: 0.35, unit: "M", tolerancePct: 20 },
    tips: [
      "Seal the potato cup properly — a leak makes the rise meaningless.",
      "Give osmosis time: read the level after 20–30 minutes, not immediately.",
    ],
  },

  {
    mode: "observation",
    slug: "study-of-plasmolysis-in-epidermal-peels-e-g-rhoeo-leaves",
    title: "Plasmolysis in Rhoeo epidermal peel",
    goal: "Record the effect of hypertonic and hypotonic solutions on a plant cell.",
    instrument: "Rhoeo leaf peel, sucrose solutions, slide, cover slip, microscope",
    columns: [
      { key: "solution", label: "Solution", placeholder: "10 % sucrose" },
      { key: "cytoplasm", label: "Cytoplasm / vacuole", placeholder: "pulled away from the wall" },
      { key: "wall", label: "Cell wall", placeholder: "intact, outline unchanged" },
      { key: "stage", label: "Stage", placeholder: "plasmolysed" },
    ],
    sample: [
      { solution: "0.1 % (hypotonic)", cytoplasm: "", wall: "", stage: "" },
      { solution: "10 % sucrose (hypertonic)", cytoplasm: "", wall: "", stage: "" },
      { solution: "10 % sucrose → distilled water", cytoplasm: "", wall: "", stage: "" },
    ],
    expected: [
      { key: "Hypotonic", label: "cells stay turgid; the protoplast presses on the cell wall and nothing visibly shrinks." },
      { key: "10 % sucrose", label: "incipient then evident plasmolysis: the protoplast shrinks away from the wall, leaving gaps." },
      { key: "Return to water", label: "cells deplasmolyse — the protoplast swells back to the wall, showing the process is reversible." },
    ],
    prompts: [
      "Hypotonic, hypertonic and deplasmolysis states all recorded.",
      "Shrinking of the protoplast distinguished from shrinking of the whole cell.",
      "Conclusion written on exosmosis and endosmosis.",
    ],
    tips: [
      "Peel the lower epidermis of Rhoeo: the pigment makes plasmolysis visible without staining.",
      "Wait 5–10 minutes in each solution before calling the stage.",
    ],
  },

  {
    mode: "numeric",
    slug: "study-of-the-rate-of-respiration-in-germinating-seeds",
    title: "Respiration of germinating seeds — rate",
    goal: "Measure the gas volume respired over time and compute the rate of respiration.",
    instrument: "Respirometer / gas syringe, germinating seeds, KOH, stop-watch",
    columns: [
      { key: "t", label: "Time", unit: "min", placeholder: "2" },
      { key: "vol", label: "Volume of gas absorbed", unit: "mL", placeholder: "1.2" },
    ],
    derived: [
      {
        key: "rate",
        label: "Rate",
        unit: "mL/min",
        decimals: 3,
        compute: (row) => {
          const t = num(row.t);
          const vol = num(row.vol);
          if (t === null || vol === null || t === 0) return null;
          return vol / t;
        },
      },
    ],
    formula: "Rate of respiration = volume of gas (CO₂ absorbed by KOH / O₂ consumed) ÷ time",
    sample: [
      { t: "2", vol: "1.20" },
      { t: "4", vol: "2.40" },
      { t: "6", vol: "3.60" },
      { t: "8", vol: "4.85" },
      { t: "10", vol: "6.05" },
    ],
    graph: {
      xKey: "t",
      yKey: "vol",
      xLabel: "Time (min)",
      yLabel: "Gas absorbed (mL)",
      throughOrigin: true,
    },
    result: ({ slope, means }) => ({
      label: "Rate of respiration",
      value: slope ?? means.rate ?? null,
      unit: "mL/min",
      decimals: 3,
      note: "The gradient of the volume–time graph is the rate; a straight line shows a steady rate.",
    }),
    tips: [
      "Use germinating seeds: dormant seeds respire too slowly to measure.",
      "Keep the apparatus airtight and let it settle for a minute before starting the clock.",
    ],
  },

  {
    mode: "numeric",
    slug: "study-of-mendelian-inheritance-using-seeds-of-different-colours-sizes",
    title: "Mendelian inheritance — 9:3:3:1 test",
    goal: "Count the four seed phenotypes, test the 9:3:3:1 ratio and compute χ².",
    instrument: "Seed mixture (F₂), petri dishes, forceps, hand lens",
    columns: [
      { key: "phenotype", label: "Phenotype", placeholder: "yellow round", wide: true },
      { key: "observed", label: "Number observed", placeholder: "315" },
      { key: "ratio", label: "Expected ratio", placeholder: "9" },
    ],
    formula: "χ² = Σ (O − E)² / E  with E = total × ratio / 16;  the 9:3:3:1 ratio is accepted when χ² is below the table value (7.82 at 3 d.f.)",
    sample: [
      { phenotype: "Yellow round", observed: "315", ratio: "9" },
      { phenotype: "Yellow wrinkled", observed: "108", ratio: "3" },
      { phenotype: "Green round", observed: "101", ratio: "3" },
      { phenotype: "Green wrinkled", observed: "32", ratio: "1" },
    ],
    result: ({ rows }) => {
      const parsed = rows
        .map((row) => ({ o: num(row.observed), r: num(row.ratio) }))
        .filter((entry): entry is { o: number; r: number } => entry.o !== null && entry.r !== null);
      const total = parsed.reduce((sum, entry) => sum + entry.o, 0);
      const ratioTotal = parsed.reduce((sum, entry) => sum + entry.r, 0);
      if (!parsed.length || !total || !ratioTotal) {
        return { label: "Chi-square (χ²)", value: null, unit: "", decimals: 3 };
      }
      const chi2 = parsed.reduce((sum, entry) => {
        const expected = (total * entry.r) / ratioTotal;
        return expected ? sum + ((entry.o - expected) ** 2) / expected : sum;
      }, 0);
      return {
        label: "Chi-square (χ²) of the observed counts",
        value: chi2,
        unit: "",
        decimals: 3,
        note: `Total ${total} seeds. χ² = ${chi2.toFixed(3)} with ${parsed.length - 1} d.f. — below 7.82 means the 9:3:3:1 ratio is accepted.`,
      };
    },
    tips: [
      "Classify seeds by both traits (colour and shape) — a single-trait count will not test 9:3:3:1.",
      "Count at least 200 seeds; small samples give a spuriously large χ².",
    ],
  },

  {
    mode: "numeric",
    slug: "study-of-imbibition-in-seeds-raisins",
    title: "Imbibition in seeds and raisins",
    goal: "Measure the water absorbed by seeds or raisins as a percentage of their dry mass.",
    instrument: "Raisins / seeds, beaker, blotting paper, balance",
    columns: [
      { key: "sample", label: "Sample", placeholder: "raisin", wide: true },
      { key: "before", label: "Initial mass", unit: "g", placeholder: "1.20" },
      { key: "after", label: "Mass after soaking", unit: "g", placeholder: "1.75" },
    ],
    derived: [
      {
        key: "increase",
        label: "(Δm / m) × 100",
        unit: "%",
        decimals: 1,
        compute: (row) => {
          const before = num(row.before);
          const after = num(row.after);
          if (before === null || after === null || before === 0) return null;
          return ((after - before) / before) * 100;
        },
      },
    ],
    formula: "Percentage imbibition = (mass after soaking − initial mass) × 100 / initial mass",
    sample: [
      { sample: "Raisins (30 min)", before: "1.20", after: "1.75" },
      { sample: "Raisins (60 min)", before: "1.20", after: "1.92" },
      { sample: "Bean seeds (24 h)", before: "2.00", after: "2.95" },
    ],
    result: ({ means }) => ({
      label: "Mean percentage imbibition",
      value: means.increase ?? null,
      unit: "%",
      decimals: 1,
      note: "Blot the surface water before every weighing — otherwise you weigh the film of water, not the imbibed water.",
    }),
    expected: { value: 50, unit: "%", tolerancePct: 40 },
    tips: [
      "Imbibition is a physical process: dead seeds imbibe too, which is why it cannot prove viability.",
      "Weigh at fixed intervals to plot the saturation curve.",
    ],
  },

  {
    mode: "observation",
    slug: "preparation-of-bio-fertilizer-e-g-from-rhizobium-and-a-note-on-its-significance",
    title: "Bio-fertilizer from Rhizobium — record",
    goal: "Record the preparation steps, the observations at each stage and the significance.",
    instrument: "Rhizobium culture, carrier (peat/lignite), steriliser, polythene bags",
    columns: [
      { key: "step", label: "Step", placeholder: "carrier sterilised" },
      { key: "method", label: "What was done", placeholder: "autoclaved at 121 °C for 20 min" },
      { key: "obs", label: "Observation", placeholder: "carrier cooled, neutral pH" },
    ],
    sample: [
      { step: "1. Carrier preparation", method: "", obs: "" },
      { step: "2. Inoculation", method: "", obs: "" },
      { step: "3. Curing and packing", method: "", obs: "" },
    ],
    expected: [
      { key: "Carrier", label: "peat or lignite is dried, ground, neutralised and sterilised so the bacteria survive storage." },
      { key: "Inoculation", label: "broth culture of Rhizobium is mixed into the carrier under sterile conditions (≈10⁸ cells per gram)." },
      { key: "Packing", label: "cured for a few days, packed in sterile polythene bags and stored cool; used as seed treatment." },
    ],
    prompts: [
      "Carrier sterilised before inoculation.",
      "Significance noted: fixes atmospheric N₂ in root nodules, cuts urea use, no soil pollution.",
      "Storage and expiry conditions written down.",
    ],
    tips: [
      "Everything after sterilisation must stay sterile — a contaminated carrier is useless.",
      "Bio-fertilizer is host-specific: Rhizobium for legumes only.",
    ],
  },
];
