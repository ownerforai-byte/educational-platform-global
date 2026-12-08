import type { UnitDepth } from "./mindmap-depth";

/** Depth for the class-12 chemistry packs in unit-concepts-c12-chemistry-a.tsx. */
export const C12_CHEMISTRY_A_DEPTH: Record<string, UnitDepth> = {
  solutions: {
    unitFacts: [
      "Colligative properties (relative lowering of vapour pressure, ΔTb, ΔTf, osmotic pressure) depend on the NUMBER of solute particles, not their identity.",
      "Osmotic pressure is preferred for molar-mass determination of macromolecules because it is measurable at ordinary temperature.",
    ],
    unitEdgeCases: [
      "The van't Hoff factor i corrects for dissociation (i > 1) and association (i < 1): NaCl gives i ≈ 2.",
      "Solutions with positive deviation from Raoult's law (weaker solute–solvent forces) show higher vapour pressure than predicted, e.g. ethanol + acetone.",
    ],
    unitExamAsked: [
      "NEB: 'State Raoult's law and derive a relation for the relative lowering of vapour pressure.'",
      "CEE: 'Why is molality preferred over molarity for colligative-property calculations?'",
    ],
    unitCommonMistakes: [
      "Using molarity in formulas that need molality (ΔTb, ΔTf).",
      "Forgetting the van't Hoff factor for electrolytes, which halves the apparent molar mass.",
    ],
    leaves: {
      "c12c-sol-b1l1": {
        keyFacts: ["Molarity = mol/L solution (T-dependent), molality = mol/kg solvent (T-independent), mole fraction is dimensionless."],
        edgeCases: ["In very dilute aqueous solutions molarity ≈ molality, which is why the approximation is common but not exact."],
        examAsked: ["NEB: 'Convert 10% w/w aqueous solution (d = 1.2 g/mL) to molarity.'", "CEE: 'Define ppm.'"],
        commonMistakes: ["Using solution mass where solvent mass is needed for molality."],
      },
      "c12c-sol-b1l2": {
        keyFacts: ["For ideal solutions p(total) = p₁°x₁ + p₂°x₂: the total vapour pressure is a linear function of mole fraction."],
        edgeCases: ["Positive deviation: p > predicted (e.g. ethanol + acetone); negative: p < predicted (chloroform + acetone)."],
        examAsked: ["NEB: 'What are ideal and non-ideal solutions? Give one example of each.'"],
        commonMistakes: ["Calling any mixture an ideal solution: ideality needs ΔH(mix) = 0 and ΔV(mix) = 0."],
      },
      "c12c-sol-b2l1": {
        keyFacts: ["ΔTb = Kb·m and ΔTf = Kf·m: the constants are solvent-specific and molality-based."],
        edgeCases: ["Freezing-point depression is larger and more precisely measurable than boiling-point elevation, so it is the usual lab choice."],
        examAsked: ["NEB: 'Why does salt melt ice?' (lowers freezing point)", "CEE: 'Compute molar mass from ΔTf = 1.86·m.'"],
        commonMistakes: ["Using the solute's mass instead of molality in ΔT."],
      },
      "c12c-sol-b2l2": {
        keyFacts: ["π = iMRT at equilibrium with a semi-permeable membrane; i = observed colligative / calculated."],
        edgeCases: ["For a solution of a protein, i = 1 (no dissociation) and π gives its molar mass directly."],
        examAsked: ["NEB: 'Calculate the osmotic pressure of 0.1 M glucose at 300 K.' (≈ 2.46 atm)", "CEE: 'Define isotonic, hypertonic and hypotonic solutions.'"],
        commonMistakes: ["Using degrees Celsius in π = MRT (must be kelvin)."],
      },
    },
  },

  "electro-chemistry": {
    unitFacts: [
      "In every electrochemical cell: oxidation at the anode, reduction at the cathode (an ox / red cat).",
      "E°(cell) = E°(cathode) − E°(anode) > 0 for a spontaneous cell reaction.",
    ],
    unitEdgeCases: [
      "A positive E°(cell) means ΔG < 0 (spontaneous): E and ΔG have opposite signs (ΔG = −nFE).",
      "At equilibrium the cell potential is zero (E = 0) even though the electrodes are still different.",
    ],
    unitExamAsked: [
      "NEB: 'Write the Nernst equation for a Daniell cell and explain each term.'",
      "CEE: 'Why is the standard hydrogen electrode assigned a potential of exactly 0 V?'",
    ],
    unitCommonMistakes: [
      "Reversing anode and cathode in E°(cell) = E°(cathode) − E°(anode).",
      "Forgetting that n (electrons) multiplies in ΔG = −nFE.",
    ],
    leaves: {
      "c12c-el-b1l1": {
        keyFacts: ["Standard reduction potentials rank oxidising/reducing strength: a higher E° means a stronger oxidising agent."],
        edgeCases: ["A metal with a more negative E° can displace a metal with a more positive E° from solution."],
        examAsked: ["NEB: 'Given E°(Zn²⁺/Zn) = −0.76 V and E°(Cu²⁺/Cu) = 0.34 V, find E°(cell) for Zn/Cu.' (1.10 V)"],
        commonMistakes: ["Adding the two reduction potentials directly without the sign convention."],
      },
      "c12c-el-b1l2": {
        keyFacts: ["E = E° − (0.059/n)·log Q at 25 °C: as products accumulate, the cell potential falls."],
        edgeCases: ["When Q = K the potential reaches 0: the cell is dead at equilibrium."],
        examAsked: ["NEB: 'Derive E = E° − (0.059/n)log[Zn²⁺]/[Cu²⁺] for the Daniell cell.'"],
        commonMistakes: ["Inverting Q (reactants over products)."],
      },
      "c12c-el-b2l1": {
        keyFacts: ["Molar conductivity Λm = κ/c rises on dilution; weak electrolytes rise steeply because ionisation increases."],
        edgeCases: ["For a weak electrolyte the Λm–√c curve is not linear: Kohlrausch's law gives Λ°m indirectly."],
        examAsked: ["NEB: 'Why does the molar conductivity of acetic acid increase sharply on dilution?'"],
        commonMistakes: ["Confusing conductivity (κ) with molar conductivity (Λm)."],
      },
      "c12c-el-b2l2": {
        keyFacts: ["Primary cells (dry cell, mercury cell) cannot recharge; secondary (lead-acid, Li-ion) can; fuel cells convert continuously-supplied fuel."],
        edgeCases: ["Li-ion batteries work by intercalation, not simple redox dissolution: the electrode structure survives cycling."],
        examAsked: ["CEE: 'Write the cell reactions of a lead-acid battery.'"],
        commonMistakes: ["Calling the dry cell rechargeable."],
      },
    },
  },

  "chemical-kinetics": {
    unitFacts: [
      "Order of reaction is experimental; it is NOT necessarily the sum of coefficients in the balanced equation.",
      "For a first-order reaction t½ = 0.693/k is independent of concentration: the exponential-decay signature.",
    ],
    unitEdgeCases: [
      "A zero-order reaction has rate independent of concentration and a half-life proportional to [A]₀.",
      "Rate has a positive value in the definition −d[A]/dt: the minus sign already corrects for the decrease.",
    ],
    unitExamAsked: [
      "NEB: 'Derive the integrated rate equation for a first-order reaction.'",
      "CEE: 'From initial-rate data, determine the order with respect to each reactant.'",
    ],
    unitCommonMistakes: [
      "Equating order with the balanced-equation coefficients.",
      "Using units of k incorrectly: k's unit depends on the overall order.",
    ],
    leaves: {
      "c12c-kin-b1l1": {
        keyFacts: ["Rate = −(1/a)d[A]/dt = (1/x)d[X]/dt: coefficients normalise the rate to the reaction itself."],
        edgeCases: ["Average rate over an interval differs from instantaneous rate at a moment: only the latter is a derivative."],
        examAsked: ["NEB: 'For N₂ + 3H₂ → 2NH₃, relate the rates of N₂, H₂, NH₃.'"],
        commonMistakes: ["Forgetting the stoichiometric coefficients when relating the rates."],
      },
      "c12c-kin-b1l2": {
        keyFacts: ["Rate = k[A]^m[B]^n with m, n found from experiment, not from the equation."],
        edgeCases: ["When one reactant is in large excess, a pseudo-first-order simplification often applies."],
        examAsked: ["CEE: 'If doubling [A] quadruples the rate, what is the order in A?' (2)"],
        commonMistakes: ["Reading the order off the balanced equation."],
      },
      "c12c-kin-b2l1": {
        keyFacts: ["Zero order: [A] = [A]₀ − kt. First order: ln[A] = ln[A]₀ − kt, t½ = 0.693/k."],
        edgeCases: ["Radioactive decay is a first-order reaction: half-life is constant, which is its identifying test."],
        examAsked: ["NEB: 'Show that a first-order reaction takes ~3.32 half-lives to reach 10% of its initial amount.'"],
        commonMistakes: ["Assuming every reaction has a constant half-life."],
      },
      "c12c-kin-b2l2": {
        keyFacts: ["k = Ae^(−Ea/RT): ln k = ln A − Ea/(RT), a straight line against 1/T."],
        edgeCases: ["A catalyst raises the rate mainly by lowering Ea, not by changing A."],
        examAsked: ["CEE: 'Why does a 10 K rise roughly double most reaction rates?' (more molecules exceed Ea)"],
        commonMistakes: ["Using log base 10 with the natural-exponential form (must use ln)."],
      },
    },
  },
};
