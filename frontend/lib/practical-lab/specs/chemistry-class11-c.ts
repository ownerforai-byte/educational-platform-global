/**
 * Interactive lab specs — Chemistry, NEB Class 11, part C.
 *
 * Melting point, CuO preparation, H₂S gas study, Ostwald viscometry,
 * hydrogen-displacement equivalent weight and oxalic acid standardization.
 * Slugs match `experimentSlug()` from `@/lib/practical-syllabus`.
 */

import { num } from "../math";
import type { PracticalLabSpec } from "../types";

export const CHEMISTRY_CLASS11_LABS_C: PracticalLabSpec[] = [
  {
    mode: "numeric",
    slug: "determination-of-the-melting-point-of-a-solid-organic-compound",
    title: "Melting point of a solid organic compound",
    goal: "Determine the melting point of an organic solid in a capillary and compare with the literature value.",
    instrument: "Melting point apparatus (Thiele tube), capillary tubes, thermometer, compound, sulphuric acid bath",
    columns: [
      { key: "trial", label: "Trial", placeholder: "1" },
      { key: "tm", label: "Observed melting point", unit: "°C", placeholder: "121.0" },
      { key: "note", label: "Appearance note", placeholder: "clear liquid at 121.5", wide: true },
    ],
    derived: [],
    formula: "Pure organic compounds melt sharply over a range of 1–2 °C; impurities lower and broaden the range (melting range)",
    sample: [
      { trial: "1", tm: "121.0", note: "first droplet" },
      { trial: "2", tm: "121.5", note: "complete liquid" },
      { trial: "3", tm: "121.0", note: "repeat, fresh sample" },
    ],
    result: ({ means }) => ({
      label: "Mean melting point",
      value: means.tm ?? null,
      unit: "°C",
      decimals: 1,
      note: "Compare with the literature value; agreement within ±1 °C confirms the compound is pure.",
    }),
    expected: { value: 122, unit: "°C", tolerancePct: 2 },
    tips: [
      "Heat slowly near the melting point (1–2 °C per minute) — fast heating overshoots the true point.",
      "Pack the powder tightly at the closed end of the capillary; the solid must be at the bulb's immersion depth.",
    ],
  },

  {
    mode: "observation",
    slug: "to-prepare-black-oxide-of-copper-cuo-and-study-its-properties",
    title: "Preparation of black oxide of copper (CuO)",
    goal: "Prepare CuO by heating copper nitrate and record its properties and reactions.",
    instrument: "Copper nitrate, China dish, burner, tripod, dilute H₂SO₄ / HCl, hydrogen or glucose (reduction test)",
    columns: [
      { key: "step", label: "Step / test", placeholder: "Heating copper nitrate" },
      { key: "observation", label: "Observation", placeholder: "brown fumes, black residue", wide: true },
      { key: "inference", label: "Inference / equation", placeholder: "2Cu(NO₃)₂ → 2CuO + 4NO₂ + O₂", wide: true },
    ],
    sample: [
      { step: "Heating copper nitrate crystals", observation: "", inference: "" },
      { step: "Action of dilute H₂SO₄ on the black residue", observation: "", inference: "" },
      { step: "Reduction of CuO by hydrogen (or heating with glucose)", observation: "", inference: "" },
    ],
    expected: [
      { key: "Heating copper nitrate crystals", label: "blue crystals first swell and melt, then decompose with brown fumes of NO₂ and oxygen, leaving a black residue of CuO: 2Cu(NO₃)₂ → 2CuO + 4NO₂ + O₂." },
      { key: "Action of dilute H₂SO₄ on the black residue", label: "the black CuO dissolves in warm dilute sulphuric acid to give a blue solution of copper sulphate: CuO + H₂SO₄ → CuSO₄ + H₂O — the oxide is basic." },
      { key: "Reduction of CuO by hydrogen (or heating with glucose)", label: "hydrogen passed over heated CuO reduces it to reddish-brown copper metal with water droplets: CuO + H₂ → Cu + H₂O — CuO acts as the oxidizing agent." },
    ],
    prompts: [
      "Balanced equation for the thermal decomposition written.",
      "Both acidic–basic character tests recorded (with acid; reduced by H₂).",
      "Colour changes noted at every stage: blue → black → blue solution → reddish-brown.",
    ],
    tips: [
      "Heat gently at first: vigorous heating spits the crystals out of the dish.",
      "Do the reduction test in a fanned hood — hydrogen–air mixtures are explosive.",
    ],
  },

  {
    mode: "observation",
    slug: "to-prepare-and-study-the-properties-of-hydrogen-sulphide-gas-h-s",
    title: "Preparation and properties of hydrogen sulphide (H₂S)",
    goal: "Prepare H₂S in the lab and record its physical and chemical tests.",
    instrument: "FeS, dilute HCl / H₂SO₄, Kipp's apparatus, lead acetate paper, lime water, oxidizing agents",
    columns: [
      { key: "property", label: "Property / test", placeholder: "Odour" },
      { key: "observation", label: "Observation", placeholder: "rotten-egg smell", wide: true },
      { key: "equation", label: "Equation / note", placeholder: "FeS + 2HCl → FeCl₂ + H₂S", wide: true },
    ],
    sample: [
      { property: "Preparation (FeS + dilute acid)", observation: "", equation: "" },
      { property: "Physical properties (colour, odour, solubility)", observation: "", equation: "" },
      { property: "Combustion in air", observation: "", equation: "" },
      { property: "Lead acetate paper test", observation: "", equation: "" },
      { property: "Action on metal salt solutions (CuSO₄, Pb(NO₃)₂, ZnSO₄)", observation: "", equation: "" },
      { property: "Reducing property (with Cl₂ / bromine water / Fe³⁺)", observation: "", equation: "" },
    ],
    expected: [
      { key: "Preparation (FeS + dilute acid)", label: "colourless gas evolved at once from lump FeS and dilute HCl: FeS + 2HCl → FeCl₂ + H₂S; collected by upward delivery (H₂S is heavier than air) — never over water freely, as it is fairly soluble." },
      { key: "Physical properties (colour, odour, solubility)", label: "colourless, poisonous gas with the characteristic rotten-egg smell; acidic in solution (hydrosulphuric acid); moderately soluble in water." },
      { key: "Combustion in air", label: "burns with a blue flame to give sulphur dioxide and water: 2H₂S + 3O₂ → 2SO₂ + 2H₂O; with limited air a yellow sulphur deposit forms: 2H₂S + O₂ → 2S + 2H₂O." },
      { key: "Lead acetate paper test", label: "moist lead acetate paper turns black — the standard test for H₂S: Pb(CH₃COO)₂ + H₂S → PbS (black) + 2CH₃COOH." },
      { key: "Action on metal salt solutions", label: "black precipitates of metal sulphides: CuS from copper sulphate, PbS from lead salt, ZnS (white) from zinc salt — the basis of the group separation in qualitative analysis." },
      { key: "Reducing property (with Cl₂ / bromine water / Fe³⁺)", label: "H₂S is a good reducing agent: it decolourises bromine water and turns acidified dichromate paper green, being itself oxidised to sulphur." },
    ],
    prompts: [
      "Preparation equation and collection method written.",
      "At least three confirmatory tests recorded with equations.",
      "Safety note written: H₂S is extremely toxic — the gas is generated and tested in a fume hood only.",
    ],
    tips: [
      "Waft the gas toward the nose, never smell directly — H₂S paralyses the sense of smell at dangerous concentrations.",
      "Excess iron sulphide left in the generator keeps the gas flowing; add acid, not more FeS, to resume.",
    ],
  },

  {
    mode: "numeric",
    slug: "relative-viscosity-of-a-liquid-by-the-ostwald-viscometer",
    title: "Ostwald viscometer — relative viscosity",
    goal: "Compare the viscosity of a liquid with that of water by flow-time ratio.",
    instrument: "Ostwald viscometer, water, test liquid (glycerine/sucrose solution), thermostat bath, stop-watch",
    columns: [
      { key: "liquid", label: "Liquid", placeholder: "water" },
      { key: "t1", label: "Flow time t₁", unit: "s", placeholder: "60" },
      { key: "t2", label: "Flow time t₂ (repeat)", unit: "s", placeholder: "61" },
      { key: "rho", label: "Density ρ", unit: "g/cm³", placeholder: "1.00" },
    ],
    derived: [
      {
        key: "t",
        label: "Mean flow time t",
        unit: "s",
        decimals: 1,
        compute: (row) => {
          const t1 = num(row.t1);
          const t2 = num(row.t2);
          if (t1 === null) return null;
          if (t2 === null) return t1;
          return (t1 + t2) / 2;
        },
      },
    ],
    formula: "η₁/η₂ = (ρ₁·t₁) / (ρ₂·t₂)  — same viscometer, same volume, fixed temperature",
    sample: [
      { liquid: "water", t1: "60", t2: "61", rho: "1.00" },
      { liquid: "glycerine solution", t1: "196", t2: "198", rho: "1.25" },
    ],
    result: ({ rows }) => {
      const find = (name: string) =>
        rows.find((row) => (row.liquid ?? "").toLowerCase().includes(name));
      const water = find("water");
      const test = find("glycerine") ?? find("sucrose") ?? rows.find((row) => row !== water);
      if (!water || !test) {
        return { label: "Relative viscosity vs water", value: null, unit: "", note: "Keep one water row and one test-liquid row in the table." };
      }
      const parse = (row: (typeof rows)[number]) => {
        const t = num(row.t1) === null ? null : ((num(row.t1) as number) + (num(row.t2) ?? (num(row.t1) as number))) / 2;
        return { t, rho: num(row.rho) ?? 1 };
      };
      const w = parse(water);
      const g = parse(test);
      if (w.t === null || g.t === null || w.t === 0) {
        return { label: "Relative viscosity vs water", value: null, unit: "", note: "Enter the flow times for both liquids." };
      }
      const value = (g.rho * g.t) / (w.rho * w.t);
      return {
        label: "Relative viscosity of the test liquid (vs water)",
        value,
        unit: "",
        decimals: 2,
        note: `η_rel = (ρ_test × t_test) / (ρ_water × t_water) = (${g.rho} × ${g.t.toFixed(1)}) / (${w.rho} × ${w.t.toFixed(1)})`,
      };
    },
    tips: [
      "Hold the viscometer vertical and keep the bath temperature constant — viscosity changes about 2% per °C.",
      "Suck the liquid just above the upper mark, time the fall between the two marks, and repeat until two times agree within 1 s.",
    ],
  },

  {
    mode: "numeric",
    slug: "equivalent-weight-of-a-metal-by-the-hydrogen-displacement-method",
    title: "Equivalent weight of a metal — hydrogen displacement",
    goal: "Find the equivalent weight of a divalent metal from the volume of hydrogen it displaces.",
    instrument: "Granulated metal (Mg/Zn), effervescence bottle, graduated gas measuring tube, water trough, balance",
    columns: [
      { key: "trial", label: "Trial", placeholder: "1" },
      { key: "m", label: "Mass of metal m", unit: "g", placeholder: "0.050" },
      { key: "v", label: "Volume of H₂ collected at STP", unit: "cm³", placeholder: "46.0" },
    ],
    derived: [
      {
        key: "eq",
        label: "Equivalent weight E = (m × 22400) / V",
        unit: "g/equiv",
        decimals: 2,
        compute: (row) => {
          const m = num(row.m);
          const v = num(row.v);
          if (m === null || v === null || v === 0) return null;
          return (m * 22400) / v;
        },
      },
    ],
    formula: "M + nH⁺ → Mⁿ⁺ + (n/2)H₂;  E = mass of metal × 22400 / volume of H₂ at STP (cm³)  (22 400 cm³ = 1 mole of gas)",
    sample: [
      { trial: "1", m: "0.050", v: "46.0" },
      { trial: "2", m: "0.052", v: "48.1" },
      { trial: "3", m: "0.048", v: "44.3" },
    ],
    result: ({ means }) => ({
      label: "Mean equivalent weight of the metal",
      value: means.eq ?? null,
      unit: "g/equiv",
      decimals: 2,
      note: "For magnesium (valency 2), E ≈ 12.1 g/equiv → atomic weight = 2 × E ≈ 24.3.",
    }),
    expected: { value: 12.2, unit: "g/equiv", tolerancePct: 10 },
    tips: [
      "Correct for the water vapour pressure if high accuracy is required; collect the gas over water at room temperature.",
      "Read the gas volume with the levelling bulb at the same height as the trough water so the gas is at atmospheric pressure.",
    ],
  },

  {
    mode: "numeric",
    slug: "preparation-of-a-standard-solution-of-oxalic-acid-and-standardization-of-naoh",
    title: "Oxalic acid standard solution & NaOH standardization",
    goal: "Prepare a standard oxalic acid solution and use it to find the exact molarity of NaOH.",
    instrument: "Oxalic acid diacid crystals (H₂C₂O₄·2H₂O), NaOH solution, phenolphthalein, burette, pipette, standard flask",
    columns: [
      { key: "trial", label: "Trial", placeholder: "1" },
      { key: "vb", label: "NaOH burette reading used", unit: "mL", placeholder: "22.5" },
      { key: "n_ox", label: "Moles of oxalic acid in flask (M×V)", unit: "mol", placeholder: "0.0025" },
    ],
    derived: [
      {
        key: "mnaoh",
        label: "M(NaOH) = 2·n(ox) / V(NaOH)",
        unit: "M",
        decimals: 4,
        compute: (row) => {
          const vb = num(row.vb);
          const n = num(row.n_ox);
          if (vb === null || n === null || vb === 0) return null;
          return (2 * n) / (vb / 1000);
        },
      },
    ],
    formula: "H₂C₂O₄ + 2NaOH → Na₂C₂O₄ + 2H₂O  ⇒  M(NaOH) = 2 × M(ox) × V(ox) / V(NaOH)  (oxalic acid is a dibasic acid)",
    sample: [
      { trial: "1", vb: "22.5", n_ox: "0.0025" },
      { trial: "2", vb: "22.4", n_ox: "0.0025" },
      { trial: "3", vb: "22.6", n_ox: "0.0025" },
    ],
    result: ({ means }) => ({
      label: "Molarity of the NaOH solution",
      value: means.mnaoh ?? null,
      unit: "M",
      decimals: 4,
      note: "Concordant titres within 0.1 mL are averaged; the mean gives the standard molarity.",
    }),
    expected: { value: 0.2222, unit: "M", tolerancePct: 5 },
    tips: [
      "Weigh the oxalic acid dihydrate quickly — it effloresces in dry air and changes composition.",
      "Phenolphthalein endpoint: the first permanent pale pink that lasts 30 seconds.",
    ],
  },
];