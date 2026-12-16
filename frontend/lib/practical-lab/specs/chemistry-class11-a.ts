/**
 * Interactive lab specs — Chemistry, NEB Class 11 (laboratory techniques and
 * types of chemical reactions).
 */

import { num } from "../math";
import type { PracticalLabSpec } from "../types";

const M_BASO4 = 233.4;
const M_NACL = 58.5;

export const CHEMISTRY_CLASS11_LABS_A: PracticalLabSpec[] = [
  {
    mode: "observation",
    slug: "to-separate-insoluble-components-from-a-mixture-nacl-sand-camphor",
    title: "Separation of a NaCl + sand + camphor mixture",
    goal: "Record the technique used at each stage and the component it separates.",
    instrument: "Funnel, filter paper, evaporating basin, china dish, burner",
    columns: [
      { key: "stage", label: "Stage", placeholder: "1 — sublimation" },
      { key: "technique", label: "Technique", placeholder: "heating with inverted funnel" },
      { key: "component", label: "Component separated", placeholder: "camphor" },
      { key: "why", label: "Observation / reason", placeholder: "white sublimate on the cold funnel" },
    ],
    sample: [
      { stage: "1", technique: "Sublimation", component: "Camphor", why: "" },
      { stage: "2", technique: "Dissolution + filtration", component: "Sand (residue)", why: "" },
      { stage: "3", technique: "Evaporation", component: "NaCl (crystals)", why: "" },
    ],
    expected: [
      { key: "Camphor", label: "sublimes on heating and collects as a white sublimate on the cold inner surface of the funnel." },
      { key: "Sand", label: "is insoluble in water and stays on the filter paper as residue." },
      { key: "NaCl", label: "is soluble in water and crystallises out when the filtrate is evaporated." },
    ],
    prompts: [
      "Camphor separated first by sublimation (only it sublimes).",
      "Sand separated by filtration (insoluble in water).",
      "NaCl recovered by evaporating the filtrate.",
      "Residue dried and weighed, filtrate evaporated to crystallisation point.",
    ],
    tips: [
      "Order matters: sublimation first, because heating the mixture later would also drive off nothing but water.",
      "Wash the residue with a little distilled water so no NaCl is lost with the filtrate.",
    ],
  },

  {
    mode: "numeric",
    slug: "to-separate-a-mixture-of-two-soluble-solids-by-fractional-crystallization-kno-nacl",
    title: "Fractional crystallisation — KNO₃ recovery",
    goal: "Recover KNO₃ from a KNO₃ + NaCl mixture by cooling crystallisation.",
    instrument: "Beaker, water bath, thermometer, filter funnel, ice bath",
    columns: [
      { key: "temp", label: "Temperature of solution", unit: "°C", placeholder: "0" },
      { key: "mass", label: "Mass of crystals obtained", unit: "g", placeholder: "6.00" },
      { key: "mixture", label: "Mass of mixture taken", unit: "g", placeholder: "10.00" },
    ],
    derived: [
      {
        key: "purity",
        label: "Recovery",
        unit: "%",
        decimals: 1,
        compute: (row) => {
          const mass = num(row.mass);
          const mixture = num(row.mixture);
          if (mass === null || mixture === null || mixture === 0) return null;
          return (mass / mixture) * 100;
        },
      },
    ],
    formula: "KNO₃ is far more soluble hot than cold: cool the hot saturated solution and KNO₃ crystallises while NaCl stays in solution.",
    sample: [
      { temp: "0", mass: "5.80", mixture: "10.00" },
      { temp: "10", mass: "0.15", mixture: "10.00" },
    ],
    result: ({ rows, means }) => {
      const total = rows
        .map((row) => num(row.mass))
        .filter((value): value is number => value !== null)
        .reduce((a, b) => a + b, 0);
      return {
        label: "Total mass of KNO₃ recovered",
        value: total || null,
        unit: "g",
        decimals: 2,
        note: means.purity
          ? `Mean recovery from the mixture taken = ${means.purity.toFixed(1)}%.`
          : "Sum of the crystals filtered off at each temperature.",
      };
    },
    expected: { value: 6, unit: "g", tolerancePct: 15 },
    tips: [
      "Cool slowly and scratch the wall — rapid cooling traps NaCl inside the crystals.",
      "Suck the crystals dry between filter papers before weighing.",
    ],
  },

  {
    mode: "numeric",
    slug: "to-determine-the-number-of-water-of-crystallization-in-a-hydrated-salt",
    title: "Water of crystallisation of a hydrated salt",
    goal: "Drive off the water of crystallisation and compute x in the hydrate formula.",
    instrument: "Crucible, desiccator, balance, burner",
    columns: [
      { key: "hydrated", label: "Mass of hydrated salt", unit: "g", placeholder: "2.44" },
      { key: "anhydrous", label: "Mass after heating", unit: "g", placeholder: "2.08" },
      { key: "M", label: "Molar mass of anhydrous salt", unit: "g/mol", placeholder: "208" },
    ],
    derived: [
      {
        key: "water",
        label: "Mass of water lost",
        unit: "g",
        decimals: 3,
        compute: (row) => {
          const a = num(row.hydrated);
          const b = num(row.anhydrous);
          return a === null || b === null ? null : a - b;
        },
      },
      {
        key: "x",
        label: "x (moles H₂O per mole salt)",
        decimals: 3,
        compute: (row) => {
          const a = num(row.hydrated);
          const b = num(row.anhydrous);
          const M = num(row.M);
          if (a === null || b === null || M === null || b === 0) return null;
          const waterMol = (a - b) / 18;
          const saltMol = b / M;
          return saltMol === 0 ? null : waterMol / saltMol;
        },
      },
    ],
    formula: "x = (mass of water / 18) ÷ (mass of anhydrous salt / M)   where M is the molar mass of the anhydrous salt",
    sample: [
      { hydrated: "2.44", anhydrous: "2.08", M: "208" },
      { hydrated: "2.43", anhydrous: "2.07", M: "208" },
      { hydrated: "2.45", anhydrous: "2.09", M: "208" },
    ],
    result: ({ means }) => ({
      label: "Water of crystallisation, x",
      value: means.x ?? null,
      unit: "mol H₂O / mol salt",
      decimals: 2,
      note: "Round to the nearest whole number — 1.97 means the hydrate is BaCl₂·2H₂O.",
    }),
    expected: { value: 2, unit: "mol H₂O", tolerancePct: 10 },
    tips: [
      "Heat to constant mass — weigh, reheat, weigh again until two readings agree.",
      "Cool in a desiccator; a hot crucible absorbs moisture from the air.",
    ],
  },

  {
    mode: "numeric",
    slug: "to-determine-the-volume-of-1-mole-of-hydrogen-gas-at-ntp",
    title: "Molar volume of hydrogen at NTP",
    goal: "Collect hydrogen from a known mass of magnesium and find the volume of 1 mole at NTP.",
    instrument: "Eudiometer / gas syringe, Mg ribbon, dilute HCl, thermometer",
    columns: [
      { key: "mass", label: "Mass of Mg taken", unit: "g", placeholder: "0.0480" },
      { key: "vol", label: "Volume of H₂ collected", unit: "mL", placeholder: "44.3" },
    ],
    derived: [
      {
        key: "mol",
        label: "Moles of H₂",
        unit: "mol",
        decimals: 6,
        compute: (row) => {
          const mass = num(row.mass);
          return mass === null ? null : mass / 24.3;
        },
      },
      {
        key: "molarVol",
        label: "Molar volume",
        unit: "L/mol",
        decimals: 2,
        compute: (row) => {
          const mass = num(row.mass);
          const vol = num(row.vol);
          if (mass === null || vol === null || mass === 0) return null;
          return vol / 1000 / (mass / 24.3);
        },
      },
    ],
    formula: "Mg + 2HCl → MgCl₂ + H₂;   moles H₂ = mass Mg / 24.3;   molar volume = volume at NTP / moles H₂",
    sample: [
      { mass: "0.0480", vol: "44.3" },
      { mass: "0.0360", vol: "33.2" },
      { mass: "0.0600", vol: "55.4" },
    ],
    result: ({ means }) => ({
      label: "Volume occupied by 1 mole of H₂ at NTP",
      value: means.molarVol ?? null,
      unit: "L/mol",
      decimals: 2,
      note: "1 g of Mg liberates 1/24.3 mol H₂; the accepted molar volume is 22.4 L/mol.",
    }),
    expected: { value: 22.4, unit: "L/mol", tolerancePct: 5 },
    tips: [
      "Let the apparatus cool to room temperature and level the water columns before reading the volume.",
      "Clean the Mg ribbon with sandpaper — the oxide layer gives a low gas volume.",
    ],
  },

  {
    mode: "numeric",
    slug: "to-perform-a-precipitation-reaction-of-bacl-and-h-so",
    title: "Precipitation of BaSO₄ — yield",
    goal: "Precipitate BaSO₄ from barium chloride and compare the mass obtained with the theoretical yield.",
    instrument: "Beakers, filter funnel, filter paper, balance, desiccator",
    columns: [
      { key: "V", label: "Volume of BaCl₂", unit: "mL", placeholder: "25.0" },
      { key: "M", label: "Molarity of BaCl₂", unit: "M", placeholder: "0.50" },
      { key: "mass", label: "Mass of BaSO₄ obtained", unit: "g", placeholder: "2.80" },
    ],
    derived: [
      {
        key: "theory",
        label: "Theoretical mass",
        unit: "g",
        decimals: 3,
        compute: (row) => {
          const V = num(row.V);
          const M = num(row.M);
          if (V === null || M === null) return null;
          return (M * V) / 1000 * M_BASO4;
        },
      },
      {
        key: "yield",
        label: "Yield",
        unit: "%",
        decimals: 1,
        compute: (row) => {
          const V = num(row.V);
          const M = num(row.M);
          const mass = num(row.mass);
          if (V === null || M === null || mass === null) return null;
          const theory = (M * V) / 1000 * M_BASO4;
          return theory === 0 ? null : (mass / theory) * 100;
        },
      },
    ],
    formula: "BaCl₂ + H₂SO₄ → BaSO₄↓ + 2HCl;   1 mol BaCl₂ ≡ 233.4 g BaSO₄;   % yield = mass obtained × 100 / theoretical mass",
    sample: [
      { V: "25.0", M: "0.50", mass: "2.80" },
      { V: "20.0", M: "0.50", mass: "2.26" },
      { V: "25.0", M: "0.50", mass: "2.85" },
    ],
    result: ({ means }) => ({
      label: "Mean percentage yield of BaSO₄",
      value: means.yield ?? null,
      unit: "%",
      decimals: 1,
      note: "Losses come from precipitate left in the beaker and on the filter paper.",
    }),
    expected: { value: 100, unit: "%", tolerancePct: 10 },
    tips: [
      "Add H₂SO₄ slowly with stirring; a coarse precipitate filters faster.",
      "Wash the precipitate with hot distilled water to remove adsorbed HCl before drying.",
    ],
  },

  {
    mode: "numeric",
    slug: "to-neutralize-naoh-with-hcl-and-recover-nacl-crystals",
    title: "Neutralisation of NaOH — NaCl recovery",
    goal: "Neutralise a measured volume of NaOH with HCl and recover the NaCl formed.",
    instrument: "Pipette, burette, evaporating basin, burner, balance",
    columns: [
      { key: "Vn", label: "Volume of NaOH", unit: "mL", placeholder: "25.0" },
      { key: "Vh", label: "Volume of HCl used", unit: "mL", placeholder: "24.9" },
      { key: "Mh", label: "Molarity of HCl", unit: "M", placeholder: "0.10" },
      { key: "mass", label: "Mass of NaCl obtained", unit: "g", placeholder: "0.140" },
    ],
    derived: [
      {
        key: "theory",
        label: "Theoretical NaCl",
        unit: "g",
        decimals: 3,
        compute: (row) => {
          const Vh = num(row.Vh);
          const Mh = num(row.Mh);
          if (Vh === null || Mh === null) return null;
          return (Mh * Vh) / 1000 * M_NACL;
        },
      },
      {
        key: "yield",
        label: "Yield",
        unit: "%",
        decimals: 1,
        compute: (row) => {
          const Vh = num(row.Vh);
          const Mh = num(row.Mh);
          const mass = num(row.mass);
          if (Vh === null || Mh === null || mass === null) return null;
          const theory = (Mh * Vh) / 1000 * M_NACL;
          return theory === 0 ? null : (mass / theory) * 100;
        },
      },
    ],
    formula: "NaOH + HCl → NaCl + H₂O;   moles NaCl = M(HCl) × V(HCl);   mass = moles × 58.5 g/mol",
    sample: [
      { Vn: "25.0", Vh: "24.9", Mh: "0.10", mass: "0.140" },
      { Vn: "25.0", Vh: "25.0", Mh: "0.10", mass: "0.143" },
      { Vn: "25.0", Vh: "24.95", Mh: "0.10", mass: "0.138" },
    ],
    result: ({ means }) => ({
      label: "Mean percentage yield of NaCl",
      value: means.yield ?? null,
      unit: "%",
      decimals: 1,
      note: "Evaporate to the crystallisation point only — over-heating decomposes nothing here, but it spatters salt out.",
    }),
    expected: { value: 100, unit: "%", tolerancePct: 12 },
    tips: [
      "Use phenolphthalein: the end point is the first permanent pale-pink to faint colour.",
      "Weigh the cooled, dry basin plus crystals and subtract the empty basin mass.",
    ],
  },

  {
    mode: "observation",
    slug: "to-test-for-ferrous-ions-and-oxidize-them-to-ferric-ions",
    title: "Fe²⁺ tests and oxidation to Fe³⁺",
    goal: "Record the reagent, the observation and the inference for each ferrous-ion test.",
    instrument: "Test tubes, FeSO₄ solution, K₄[Fe(CN)₆], KMnO₄, KSCN, H₂O₂, Cl₂ water",
    columns: [
      { key: "test", label: "Test / reagent", placeholder: "K₄[Fe(CN)₆]" },
      { key: "obs", label: "Observation", placeholder: "pale blue precipitate" },
      { key: "inference", label: "Inference", placeholder: "Fe²⁺ present" },
    ],
    sample: [
      { test: "K₄[Fe(CN)₆] added to Fe²⁺", obs: "", inference: "" },
      { test: "KMnO₄ in acid medium", obs: "", inference: "" },
      { test: "KSCN after oxidation by Cl₂ water", obs: "", inference: "" },
    ],
    expected: [
      { key: "K₄[Fe(CN)₆]", label: "gives a pale blue (Prussian blue on standing) precipitate with Fe²⁺." },
      { key: "KMnO₄ (acidic)", label: "is decolourised: Fe²⁺ is oxidised to Fe³⁺, so the purple colour fades." },
      { key: "KSCN after oxidation", label: "gives a blood-red colouration, confirming Fe³⁺ and therefore that Fe²⁺ was oxidised." },
    ],
    prompts: [
      "Freshly prepared FeSO₄ used (Fe²⁺ oxidises in air).",
      "Observation recorded before and after adding the oxidising agent.",
      "Ionic equation written for the oxidation Fe²⁺ → Fe³⁺ + e⁻.",
    ],
    tips: [
      "Use freshly prepared FeSO₄ solution; old solutions are already partly Fe³⁺.",
      "Add dilute H₂SO₄ before KMnO₄ — in neutral solution MnO₂ forms instead.",
    ],
  },
];
