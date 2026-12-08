import type { UnitDepth } from "./mindmap-depth";

/** Depth for the class-11 chemistry packs in unit-concepts-c11-chemistry-b.tsx. */
export const C11_CHEMISTRY_B_DEPTH: Record<string, UnitDepth> = {
  "oxidation-and-reduction": {
    unitFacts: [
      "Oxidation is loss of electrons and reduction is gain (OIL RIG); the two always happen together.",
      "At the anode oxidation occurs; at the cathode reduction occurs (in electrolysis and in galvanic cells alike).",
    ],
    unitEdgeCases: [
      "Oxygen in peroxides is −1 and in OF₂ is +2: the 'oxygen is always −2' rule has real exceptions.",
      "A substance can disproportionate: the same element is oxidised and reduced (e.g. Cl₂ in cold NaOH).",
    ],
    unitExamAsked: [
      "NEB: 'Assign oxidation numbers to all atoms in K₂Cr₂O₇ and find Cr.' (+6)",
      "CEE: 'How many faradays are needed to deposit 1 mol of Al from Al³⁺?' (3)",
    ],
    unitCommonMistakes: [
      "Treating oxidation as only 'addition of oxygen': the electron-transfer definition is general.",
      "Forgetting to multiply equivalents by the electron count in Faraday problems (Al³⁺ needs 3 F, not 1).",
    ],
    leaves: {
      "c11c-red-b1l1": {
        keyFacts: ["Rules in priority: element = 0, ion = its charge, O = −2 (peroxide −1), H = +1 (hydride −1), then solve for the rest."],
        edgeCases: ["In H₂O₂ oxygen is −1 and in OF₂ it is +2: never apply O = −2 blindly."],
        examAsked: ["NEB: 'Find the oxidation number of S in H₂SO₄.' (+6)", "CEE: 'Oxidation number of Fe in Fe₃O₄?' (+8/3, mixed)"],
        commonMistakes: ["Assigning an integer when Fe₃O₄ requires a fractional average."],
      },
      "c11c-red-b1l2": {
        keyFacts: ["Half-reaction method: balance atoms, O with H₂O, H with H⁺ (acidic), then charge with electrons; equalise electrons before adding."],
        edgeCases: ["In basic medium, finish by adding OH⁻ to both sides to neutralise H⁺."],
        examAsked: ["NEB: 'Balance MnO₄⁻ + Fe²⁺ → Mn²⁺ + Fe³⁺ in acid.'", "CEE: 'Which species is the oxidising agent in that reaction?' (MnO₄⁻)"],
        commonMistakes: ["Not equalising the number of electrons in the two half-reactions before adding."],
      },
      "c11c-red-b2l1": {
        keyFacts: ["Preferential discharge decides the actual products: in CuSO₄ solution with copper electrodes, copper dissolves at the anode instead of O₂ evolving."],
        edgeCases: ["With platinum electrodes in CuSO₄ solution, O₂ evolves at the anode (no copper to dissolve)."],
        examAsked: ["NEB: 'What is preferential discharge? Give one example.'"],
        commonMistakes: ["Assuming the anode always releases a gas without checking the electrode material."],
      },
      "c11c-red-b2l2": {
        keyFacts: ["First law: m ∝ charge (m = ZIt). Second law: equal charge deposits equivalent masses (m ∝ E)."],
        edgeCases: ["Z = equivalent weight / 96500, so 1 faraday deposits one gram-equivalent, not one mole of every element."],
        examAsked: ["NEB: 'State Faraday's laws and derive m = EIt/96500.'", "CEE: 'Mass of Ag deposited by 0.5 F?' (≈ 54 g)"],
        commonMistakes: ["Using the molar mass instead of the equivalent mass in Z."],
      },
    },
  },

  "chemical-equilibrium": {
    unitFacts: [
      "At equilibrium the forward and backward rates are equal, so concentrations stay constant, though the reaction never stops.",
      "The equilibrium constant depends only on temperature; concentration and pressure changes shift the position but not K.",
    ],
    unitEdgeCases: [
      "A catalyst speeds up both directions equally: it shortens the time to equilibrium but does not change the position.",
      "Le Chatelier's pressure rule applies only to gas-phase reactions with Δn ≠ 0.",
    ],
    unitExamAsked: [
      "NEB: 'Derive Kc for N₂ + 3H₂ ⇌ 2NH₃ and state the effect of pressure on it.'",
      "CEE: 'Why is the equilibrium called dynamic?'",
    ],
    unitCommonMistakes: [
      "Saying the reaction stops at equilibrium: both rates are non-zero.",
      "Thinking a catalyst increases the yield: it only speeds up reaching it.",
    ],
    leaves: {
      "c11c-eq-b1l1": {
        keyFacts: ["Kc = [products]^stoich/[reactants]^stoich; a large K means products dominate at equilibrium."],
        edgeCases: ["Pure solids and liquids are excluded from the expression: their concentration is effectively constant."],
        examAsked: ["NEB: 'Write Kc for CaCO₃(s) ⇌ CaO(s) + CO₂(g).' (Kc = [CO₂])", "CEE: 'What does K < 1 tell you?' (reactants favoured)"],
        commonMistakes: ["Including solids in the Kc expression."],
      },
      "c11c-eq-b1l2": {
        keyFacts: ["Kp uses partial pressures; Kp = Kc(RT)^Δn where Δn counts gas moles only."],
        edgeCases: ["When Δn = 0, Kp = Kc: e.g. H₂ + I₂ ⇌ 2HI."],
        examAsked: ["CEE: 'For H₂ + I₂ ⇌ 2HI, how do Kp and Kc compare?' (equal)"],
        commonMistakes: ["Counting liquid or solid moles in Δn."],
      },
      "c11c-eq-b2l1": {
        keyFacts: ["Adding reactant or removing product shifts the equilibrium forward; increasing pressure shifts toward fewer gas moles."],
        edgeCases: ["Adding an inert gas at constant volume does not shift the equilibrium (partial pressures of the reactants unchanged)."],
        examAsked: ["NEB: 'Predict the shift when pressure is increased in N₂ + 3H₂ ⇌ 2NH₃.' (forward: Δn < 0)"],
        commonMistakes: ["Assuming any pressure increase shifts every reaction (only Δn ≠ 0)."],
      },
      "c11c-eq-b2l2": {
        keyFacts: ["For exothermic reactions K decreases as T rises; for endothermic it increases."],
        edgeCases: ["A catalyst never shifts a position: it lowers both activation energies identically."],
        examAsked: ["CEE: 'Why does a catalyst not change the equilibrium constant?'"],
        commonMistakes: ["Claiming a catalyst increases product yield."],
      },
    },
  },
};
