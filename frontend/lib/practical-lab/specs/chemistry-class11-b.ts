/**
 * Interactive lab specs — Chemistry, NEB Class 11 (gas preparation,
 * quantitative analysis and qualitative salt analysis).
 */

import { num } from "../math";
import type { PracticalLabSpec } from "../types";

export const CHEMISTRY_CLASS11_LABS_B: PracticalLabSpec[] = [
  {
    mode: "observation",
    slug: "to-prepare-and-study-the-properties-of-hydrogen-gas",
    title: "Preparation and properties of hydrogen",
    goal: "Record how hydrogen is prepared and the observation for each confirmatory test.",
    instrument: "Kipp's apparatus, granulated zinc, dilute H₂SO₄, delivery tube",
    columns: [
      { key: "test", label: "Test performed", placeholder: "burning splinter at the jet" },
      { key: "obs", label: "Observation", placeholder: "burns with a pop" },
      { key: "inference", label: "Inference", placeholder: "H₂ is combustible" },
    ],
    sample: [
      { test: "Zn + dilute H₂SO₄", obs: "", inference: "" },
      { test: "Burning splinter at the jet", obs: "", inference: "" },
      { test: "Passed over heated CuO", obs: "", inference: "" },
    ],
    expected: [
      { key: "Zn + dilute H₂SO₄", label: "effervescence of a colourless, odourless gas: Zn + H₂SO₄ → ZnSO₄ + H₂↑." },
      { key: "Burning splinter", label: "the gas burns with a pale blue flame and a characteristic 'pop'." },
      { key: "Heated CuO", label: "black copper(II) oxide turns reddish-brown: H₂ + CuO → Cu + H₂O." },
    ],
    prompts: [
      "Apparatus purged of air before igniting the gas.",
      "Equation written for the preparation.",
      "Two reducing-property tests recorded with observation and inference.",
    ],
    tips: [
      "Never ignite hydrogen until all air is expelled — a H₂/air mixture explodes.",
      "Use granulated zinc with a little copper sulphate to speed up the reaction.",
    ],
  },

  {
    mode: "observation",
    slug: "to-prepare-and-study-the-properties-of-ammonia-gas",
    title: "Preparation and properties of ammonia",
    goal: "Record the preparation, drying and the confirmatory tests for ammonia.",
    instrument: "Round-bottom flask, NH₄Cl, Ca(OH)₂, quicklime, delivery tube, litmus",
    columns: [
      { key: "test", label: "Test performed", placeholder: "moist red litmus" },
      { key: "obs", label: "Observation", placeholder: "turns blue" },
      { key: "inference", label: "Inference", placeholder: "NH₃ is basic" },
    ],
    sample: [
      { test: "NH₄Cl + Ca(OH)₂ heated", obs: "", inference: "" },
      { test: "Moist red litmus paper", obs: "", inference: "" },
      { test: "Glass rod dipped in conc. HCl", obs: "", inference: "" },
    ],
    expected: [
      { key: "NH₄Cl + Ca(OH)₂", label: "evolves a colourless gas with a pungent smell: 2NH₄Cl + Ca(OH)₂ → CaCl₂ + 2NH₃ + 2H₂O." },
      { key: "Moist red litmus", label: "turns blue: NH₃ dissolves to give OH⁻, so it is basic." },
      { key: "Conc. HCl on a glass rod", label: "dense white fumes of NH₄Cl form: NH₃ + HCl → NH₄Cl." },
    ],
    prompts: [
      "Gas dried with quicklime (CaO), never with H₂SO₄ or CaCl₂.",
      "Gas collected by downward displacement of air (lighter than air).",
      "Both confirmatory tests recorded with observation and inference.",
    ],
    tips: [
      "CaCl₂ forms CaCl₂·8NH₃, and H₂SO₄ absorbs NH₃ — neither can be used as a drying agent.",
      "The flask is heated gently; strong heating gives water vapour in the gas.",
    ],
  },

  {
    mode: "observation",
    slug: "to-prepare-and-study-the-properties-of-carbon-dioxide-gas",
    title: "Preparation and properties of carbon dioxide",
    goal: "Record the preparation of CO₂ and the observation for each test.",
    instrument: "Kipp's apparatus, marble chips, dilute HCl, lime water, delivery tube",
    columns: [
      { key: "test", label: "Test performed", placeholder: "bubble through lime water" },
      { key: "obs", label: "Observation", placeholder: "milkiness, clears on excess" },
      { key: "inference", label: "Inference", placeholder: "CO₂ present" },
    ],
    sample: [
      { test: "CaCO₃ + dilute HCl", obs: "", inference: "" },
      { test: "Passed through lime water", obs: "", inference: "" },
      { test: "Burning splinter lowered in", obs: "", inference: "" },
    ],
    expected: [
      { key: "CaCO₃ + dilute HCl", label: "brisk effervescence of a colourless, odourless gas: CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑." },
      { key: "Lime water", label: "turns milky, and the milkiness clears with excess CO₂ (soluble bicarbonate)." },
      { key: "Burning splinter", label: "is extinguished, because CO₂ does not support combustion." },
    ],
    prompts: [
      "Gas dried with conc. H₂SO₄ before testing.",
      "Milkiness then clearing in excess CO₂ both recorded.",
      "Equation for the lime-water test written.",
    ],
    tips: [
      "Marble chips are used, not powdered CaCO₃ — powder froths out of the apparatus.",
      "CO₂ collected by upward displacement of air: it is heavier than air.",
    ],
  },

  {
    mode: "numeric",
    slug: "to-determine-the-molecular-weight-of-a-metal-carbonate-by-acid-titration",
    title: "Titration — molar mass of a metal carbonate",
    goal: "Titrate the carbonate against standard HCl and compute its molar mass.",
    instrument: "Burette, pipette, MCO₃ solution, standard HCl, methyl orange",
    columns: [
      { key: "mass", label: "Mass of carbonate taken", unit: "g", placeholder: "1.000" },
      { key: "V", label: "Volume of HCl used", unit: "mL", placeholder: "40.0" },
      { key: "M", label: "Molarity of HCl", unit: "M", placeholder: "0.50" },
    ],
    derived: [
      {
        key: "mol",
        label: "Moles of carbonate",
        unit: "mol",
        decimals: 6,
        compute: (row) => {
          const V = num(row.V);
          const M = num(row.M);
          return V === null || M === null ? null : ((M * V) / 1000) / 2;
        },
      },
      {
        key: "Mw",
        label: "Molar mass of MCO₃",
        unit: "g/mol",
        decimals: 1,
        compute: (row) => {
          const mass = num(row.mass);
          const V = num(row.V);
          const M = num(row.M);
          if (mass === null || V === null || M === null) return null;
          const mol = (M * V) / 1000 / 2;
          return mol === 0 ? null : mass / mol;
        },
      },
    ],
    formula: "MCO₃ + 2HCl → MCl₂ + H₂O + CO₂;   moles of MCO₃ = (M·V)/2;   molar mass = mass taken / moles",
    sample: [
      { mass: "1.000", V: "40.0", M: "0.50" },
      { mass: "0.990", V: "39.7", M: "0.50" },
      { mass: "1.010", V: "40.3", M: "0.50" },
    ],
    result: ({ means }) => ({
      label: "Molar mass of the metal carbonate",
      value: means.Mw ?? null,
      unit: "g/mol",
      decimals: 1,
      note: "Subtract the molar mass of CO₃²⁻ (60) to identify the metal — 100 g/mol means CaCO₃.",
    }),
    expected: { value: 100, unit: "g/mol", tolerancePct: 10 },
    tips: [
      "Methyl orange is the indicator: the end point is orange, not colourless.",
      "One mole of carbonate consumes two moles of HCl — the commonest error here is forgetting the 2.",
    ],
  },

  {
    mode: "numeric",
    slug: "to-determine-the-solubility-of-a-given-solid",
    title: "Solubility of a solid",
    goal: "Find the mass of solute that dissolves in 100 g of solvent at a given temperature.",
    instrument: "Beaker, thermometer, water bath, balance, stirrer",
    columns: [
      { key: "solute", label: "Mass of solute", unit: "g", placeholder: "3.60" },
      { key: "solvent", label: "Mass of solvent", unit: "g", placeholder: "10.00" },
      { key: "temp", label: "Temperature", unit: "°C", placeholder: "25" },
    ],
    derived: [
      {
        key: "solubility",
        label: "Solubility",
        unit: "g / 100 g solvent",
        decimals: 2,
        compute: (row) => {
          const solute = num(row.solute);
          const solvent = num(row.solvent);
          if (solute === null || solvent === null || solvent === 0) return null;
          return (solute / solvent) * 100;
        },
      },
    ],
    formula: "Solubility = (mass of solute ÷ mass of solvent) × 100   at constant temperature",
    sample: [
      { solute: "3.60", solvent: "10.00", temp: "25" },
      { solute: "3.62", solvent: "10.00", temp: "25" },
      { solute: "3.58", solvent: "10.00", temp: "25" },
    ],
    result: ({ means }) => ({
      label: "Solubility of the solid at the recorded temperature",
      value: means.solubility ?? null,
      unit: "g per 100 g solvent",
      decimals: 2,
      note: "Solubility is only meaningful when the temperature is stated — it rises with temperature.",
    }),
    expected: { value: 36, unit: "g per 100 g water", tolerancePct: 8 },
    tips: [
      "Keep stirring until no more solid dissolves, then filter and weigh the undissolved excess.",
      "Solubility uses the mass of solvent, not the mass of the solution.",
    ],
  },

  {
    mode: "numeric",
    slug: "to-determine-the-relative-surface-tension-by-the-drop-count-method",
    title: "Drop-count method — relative surface tension",
    goal: "Compare drop numbers from the same stalagmometer to get the relative surface tension.",
    instrument: "Stalagmometer (drop pipette), liquid, water, beaker",
    columns: [
      { key: "nw", label: "Drops of water", placeholder: "50" },
      { key: "nl", label: "Drops of liquid", placeholder: "104" },
      { key: "rho", label: "Density of liquid", unit: "g/cm³", placeholder: "0.80" },
    ],
    derived: [
      {
        key: "rel",
        label: "γ(liquid)/γ(water)",
        decimals: 3,
        compute: (row) => {
          const nw = num(row.nw);
          const nl = num(row.nl);
          const rho = num(row.rho);
          if (nw === null || nl === null || rho === null || nl === 0) return null;
          return (nw / nl) * (rho / 1);
        },
      },
    ],
    formula: "γ₁/γ₂ = (n₂ ρ₁) / (n₁ ρ₂)   with n = number of drops of the same volume, ρ = density",
    sample: [
      { nw: "50", nl: "104", rho: "0.80" },
      { nw: "50", nl: "102", rho: "0.80" },
      { nw: "50", nl: "106", rho: "0.80" },
    ],
    result: ({ means }) => ({
      label: "Relative surface tension (liquid / water)",
      value: means.rel ?? null,
      unit: "× γ(water)",
      decimals: 3,
      note: "Multiply by 0.0728 N/m to get the absolute surface tension if needed.",
    }),
    tips: [
      "Count drops from the same stalagmometer, at the same temperature and flow rate.",
      "Clean the stalagmometer with chromic acid between liquids — grease changes the drop size.",
    ],
  },

  {
    mode: "observation",
    slug: "to-detect-basic-and-acid-radicals-of-a-given-salt",
    title: "Qualitative analysis — acid and basic radicals",
    goal: "Record the dry and wet tests that identify the cation and anion of the given salt.",
    instrument: "Platinum wire, burner, test tubes, dilute HCl, NH₄OH, (NH₄)₂CO₃",
    columns: [
      { key: "radical", label: "Radical", placeholder: "Cu²⁺" },
      { key: "test", label: "Test", placeholder: "dry: flame test" },
      { key: "obs", label: "Observation", placeholder: "bluish-green flame" },
      { key: "conf", label: "Confirmed?", placeholder: "yes" },
    ],
    sample: [
      { radical: "Cu²⁺", test: "Flame test (dry)", obs: "", conf: "" },
      { radical: "Cu²⁺", test: "NH₄OH drop by drop (wet)", obs: "", conf: "" },
      { radical: "SO₄²⁻", test: "BaCl₂ in acid medium", obs: "", conf: "" },
    ],
    expected: [
      { key: "Cu²⁺ (dry)", label: "bluish-green flame; a moist salt on the wire gives the same colour with a blue bead." },
      { key: "Cu²⁺ (wet)", label: "pale blue precipitate with a little NH₄OH, dissolving to a deep blue solution in excess." },
      { key: "SO₄²⁻", label: "white precipitate of BaSO₄ insoluble in conc. HCl — confirms the sulphate." },
    ],
    prompts: [
      "Dry tests performed first, then wet tests.",
      "Observation recorded for both the precipitate and its behaviour in excess reagent.",
      "Radicals named with charge and the salt formula deduced.",
    ],
    tips: [
      "Use a little reagent at a time and note the change in excess — that is what distinguishes similar cations.",
      "A charcoal cavity test helps for the basic radical before you use any solution.",
    ],
  },
];
