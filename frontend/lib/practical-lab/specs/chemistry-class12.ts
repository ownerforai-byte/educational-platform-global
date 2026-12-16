/**
 * Interactive lab specs — Chemistry, NEB Class 12 (salt recovery, volumetric
 * analysis and organic qualitative tests).
 */

import { num } from "../math";
import type { PracticalLabSpec } from "../types";

export const CHEMISTRY_CLASS12_LABS: PracticalLabSpec[] = [
  {
    mode: "numeric",
    slug: "to-recover-blue-vitriol-crystals-from-a-mixture-of-copper-sulphate-and-sodium-chloride",
    title: "Recovery of blue vitriol (CuSO₄·5H₂O)",
    goal: "Recover copper sulphate crystals from its mixture with sodium chloride and find the recovery.",
    instrument: "Beaker, water bath, filter funnel, china dish, balance",
    columns: [
      { key: "mixture", label: "Mass of mixture taken", unit: "g", placeholder: "10.00" },
      { key: "crystals", label: "Mass of crystals recovered", unit: "g", placeholder: "8.50" },
    ],
    derived: [
      {
        key: "recovery",
        label: "Recovery",
        unit: "%",
        decimals: 1,
        compute: (row) => {
          const mixture = num(row.mixture);
          const crystals = num(row.crystals);
          if (mixture === null || crystals === null || mixture === 0) return null;
          return (crystals / mixture) * 100;
        },
      },
    ],
    formula: "CuSO₄ is much more soluble in hot water than NaCl's solubility changes with temperature, so hot extraction then cooling crystallises CuSO₄·5H₂O alone.",
    sample: [
      { mixture: "10.00", crystals: "8.50" },
      { mixture: "10.00", crystals: "8.70" },
      { mixture: "10.00", crystals: "8.40" },
    ],
    result: ({ means }) => ({
      label: "Percentage recovery of blue vitriol",
      value: means.recovery ?? null,
      unit: "%",
      decimals: 1,
      note: "Crystals are CuSO₄·5H₂O and must be blue; a white product means over-heating.",
    }),
    expected: { value: 85, unit: "%", tolerancePct: 15 },
    tips: [
      "Concentrate the filtrate only to the crystallisation point — boiling it dry gives a white anhydrous powder.",
      "Cool slowly for large, well-formed blue crystals.",
    ],
  },

  {
    mode: "numeric",
    slug: "to-recover-caco-from-a-mixture-of-sodium-carbonate-and-calcium-chloride",
    title: "Recovery of CaCO₃ from a mixture",
    goal: "Precipitate calcium carbonate from the mixture and measure the recovery.",
    instrument: "Beakers, filter funnel, filter paper, balance, desiccator",
    columns: [
      { key: "mixture", label: "Mass of mixture taken", unit: "g", placeholder: "10.00" },
      { key: "caco3", label: "Mass of CaCO₃ recovered", unit: "g", placeholder: "8.80" },
    ],
    derived: [
      {
        key: "recovery",
        label: "Recovery",
        unit: "%",
        decimals: 1,
        compute: (row) => {
          const mixture = num(row.mixture);
          const caco3 = num(row.caco3);
          if (mixture === null || caco3 === null || mixture === 0) return null;
          return (caco3 / mixture) * 100;
        },
      },
    ],
    formula: "Na₂CO₃ + CaCl₂ → CaCO₃↓ + 2NaCl;   the white precipitate is filtered, washed and dried to constant mass",
    sample: [
      { mixture: "10.00", caco3: "8.80" },
      { mixture: "10.00", caco3: "8.65" },
      { mixture: "10.00", caco3: "8.90" },
    ],
    result: ({ means }) => ({
      label: "Percentage recovery of CaCO₃",
      value: means.recovery ?? null,
      unit: "%",
      decimals: 1,
      note: "Wash the precipitate free of NaCl, then dry to constant mass.",
    }),
    expected: { value: 88, unit: "%", tolerancePct: 15 },
    tips: [
      "Add CaCl₂ until no more precipitate forms — that is the equivalence point.",
      "Drying at high temperature can decompose CaCO₃; use a low oven or a desiccator.",
    ],
  },

  {
    mode: "numeric",
    slug: "standardization-of-naoh-solution-using-standard-hcl-acid-base-titration",
    title: "Standardising NaOH against standard HCl",
    goal: "Find the molarity of a sodium hydroxide solution from its titration with standard HCl.",
    instrument: "Burette, pipette, conical flask, phenolphthalein",
    columns: [
      { key: "Vh", label: "Volume of HCl (pipette)", unit: "mL", placeholder: "25.0" },
      { key: "Mh", label: "Molarity of HCl", unit: "M", placeholder: "0.100" },
      { key: "init", label: "Initial burette reading", unit: "mL", placeholder: "0.00" },
      { key: "final", label: "Final burette reading", unit: "mL", placeholder: "24.90" },
    ],
    derived: [
      {
        key: "Vn",
        label: "Volume of NaOH used",
        unit: "mL",
        decimals: 2,
        compute: (row) => {
          const a = num(row.init);
          const b = num(row.final);
          return a === null || b === null ? null : b - a;
        },
      },
      {
        key: "Mn",
        label: "Molarity of NaOH",
        unit: "M",
        decimals: 4,
        compute: (row) => {
          const Vh = num(row.Vh);
          const Mh = num(row.Mh);
          const a = num(row.init);
          const b = num(row.final);
          if (Vh === null || Mh === null || a === null || b === null) return null;
          const Vn = b - a;
          return Vn === 0 ? null : (Mh * Vh) / Vn;
        },
      },
    ],
    formula: "M₁V₁ = M₂V₂  ⇒  M(NaOH) = M(HCl) × V(HCl) / V(NaOH)",
    sample: [
      { Vh: "25.0", Mh: "0.100", init: "0.00", final: "24.90" },
      { Vh: "25.0", Mh: "0.100", init: "0.10", final: "25.05" },
      { Vh: "25.0", Mh: "0.100", init: "0.00", final: "24.95" },
    ],
    result: ({ means }) => ({
      label: "Molarity of the NaOH solution",
      value: means.Mn ?? null,
      unit: "M",
      decimals: 4,
      note: "Use the concordant (agreeing within 0.1 mL) burette readings only.",
    }),
    expected: { value: 0.1, unit: "M", tolerancePct: 5 },
    tips: [
      "Take the lower meniscus reading with your eye level at the mark.",
      "Rinse the burette with the NaOH solution before filling it.",
    ],
  },

  {
    mode: "numeric",
    slug: "to-determine-the-molar-mass-of-a-diprotic-organic-acid-by-neutralisation",
    title: "Molar mass of a diprotic acid",
    goal: "Neutralise a weighed sample of a diprotic acid and compute its molar mass.",
    instrument: "Burette, pipette, standard NaOH, phenolphthalein, balance",
    columns: [
      { key: "mass", label: "Mass of acid taken", unit: "g", placeholder: "1.260" },
      { key: "V", label: "Volume of NaOH used", unit: "mL", placeholder: "40.0" },
      { key: "M", label: "Molarity of NaOH", unit: "M", placeholder: "0.500" },
    ],
    derived: [
      {
        key: "molAcid",
        label: "Moles of acid",
        unit: "mol",
        decimals: 6,
        compute: (row) => {
          const V = num(row.V);
          const M = num(row.M);
          return V === null || M === null ? null : ((M * V) / 1000) / 2;
        },
      },
      {
        key: "Mwt",
        label: "Molar mass",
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
    formula: "H₂A + 2NaOH → Na₂A + 2H₂O;   moles acid = (M·V)/2;   molar mass = mass / moles acid",
    sample: [
      { mass: "1.260", V: "40.0", M: "0.500" },
      { mass: "1.250", V: "39.7", M: "0.500" },
      { mass: "1.270", V: "40.3", M: "0.500" },
    ],
    result: ({ means }) => ({
      label: "Molar mass of the diprotic acid",
      value: means.Mwt ?? null,
      unit: "g/mol",
      decimals: 1,
      note: "126 g/mol corresponds to oxalic acid dihydrate, H₂C₂O₄·2H₂O.",
    }),
    expected: { value: 126, unit: "g/mol", tolerancePct: 8 },
    tips: [
      "A diprotic acid has two replaceable H⁺ — divide the moles of NaOH by 2, not by 1.",
      "Dissolve the acid completely before titrating; undissolved solid gives a high result.",
    ],
  },

  {
    mode: "observation",
    slug: "to-test-for-the-presence-of-a-carboxylic-acid-nahco-test",
    title: "Carboxylic acid — NaHCO₃ test",
    goal: "Record the tests that distinguish a carboxylic acid from other organic compounds.",
    instrument: "Test tubes, NaHCO₃ solution, blue litmus, ethanol, conc. H₂SO₄",
    columns: [
      { key: "test", label: "Test performed", placeholder: "NaHCO₃ solution added" },
      { key: "obs", label: "Observation", placeholder: "brisk effervescence" },
      { key: "inference", label: "Inference", placeholder: "CO₂ evolved → –COOH present" },
    ],
    sample: [
      { test: "Blue litmus paper", obs: "", inference: "" },
      { test: "NaHCO₃ added to the sample", obs: "", inference: "" },
      { test: "Gas passed through lime water", obs: "", inference: "" },
    ],
    expected: [
      { key: "Blue litmus", label: "turns red — the compound is acidic." },
      { key: "NaHCO₃", label: "brisk effervescence of CO₂: R–COOH + NaHCO₃ → R–COONa + H₂O + CO₂↑." },
      { key: "Lime water", label: "turns milky, confirming that the evolved gas is carbon dioxide." },
    ],
    prompts: [
      "NaHCO₃ test used, not Na₂CO₃ (phenols also react with Na₂CO₃).",
      "Evolved gas confirmed with lime water.",
      "Conclusion drawn about the –COOH group.",
    ],
    tips: [
      "The NaHCO₃ test is the specific test for –COOH: phenols do not give CO₂ with it.",
      "Effervescence must be tested with lime water before you call it CO₂.",
    ],
  },

  {
    mode: "observation",
    slug: "to-test-for-the-presence-of-an-aldehyde-tollens-reagent-2-4-dnp-test",
    title: "Aldehyde — Tollens' and 2,4-DNP tests",
    goal: "Record the tests that identify the aldehyde group and separate it from a ketone.",
    instrument: "Test tubes, warm water bath, Tollens' reagent, 2,4-DNP, Fehling's solution",
    columns: [
      { key: "test", label: "Test performed", placeholder: "Tollens' reagent, warm" },
      { key: "obs", label: "Observation", placeholder: "silver mirror" },
      { key: "inference", label: "Inference", placeholder: "–CHO present" },
    ],
    sample: [
      { test: "2,4-DNP added", obs: "", inference: "" },
      { test: "Tollens' reagent, warm water bath", obs: "", inference: "" },
      { test: "Fehling's solution, heated", obs: "", inference: "" },
    ],
    expected: [
      { key: "2,4-DNP", label: "gives an orange/yellow crystalline precipitate — a carbonyl group is present (aldehyde or ketone)." },
      { key: "Tollens' reagent", label: "gives a shining silver mirror on the tube: the aldehyde reduces Ag⁺ to Ag." },
      { key: "Fehling's solution", label: "gives a red-brown precipitate of Cu₂O, confirming the aldehyde." },
    ],
    prompts: [
      "Freshly prepared Tollens' reagent used (it decomposes on standing).",
      "2,4-DNP result recorded first to prove a carbonyl group.",
      "Positive Tollens' result used to distinguish aldehyde from ketone.",
    ],
    tips: [
      "Use a clean, grease-free tube for the silver mirror.",
      "Tollens' reagent must be freshly made and used warm, never boiling.",
    ],
  },
];
