import type { UnitDepth } from "./mindmap-depth";

/** Depth for the class-11 chemistry packs in unit-concepts-c11-chemistry-d.tsx. */
export const C11_CHEMISTRY_D_DEPTH: Record<string, UnitDepth> = {
  "bio-inorganic-chemistry": {
    unitFacts: [
      "Macro nutrients (C, H, O, N, P, S, Na, K, Ca, Mg, Cl) are needed in large amounts; micro (trace) nutrients (Fe, Cu, Zn, Mn, I, …) in tiny amounts but still essential.",
      "Metal ions work as enzyme cofactors, structural centres (Ca in bone) or charge carriers (Na⁺, K⁺ in nerve impulses).",
    ],
    unitEdgeCases: [
      "An essential element can be toxic at high concentration and necessary at low concentration: dose matters (e.g. Fe, Cu).",
      "The Na⁺/K⁺ pump moves 3 Na⁺ out for 2 K⁺ in, which leaves the cell interior net negative: this charges the membrane.",
    ],
    unitExamAsked: [
      "NEB: 'Explain the role of Na⁺/K⁺ pump in the transport of ions.'",
      "CEE: 'Which metal is central in chlorophyll?' (Mg)",
    ],
    unitCommonMistakes: [
      "Calling Fe a macro nutrient: it is a trace (micro) nutrient despite its importance.",
      "Thinking the pump moves ions along their gradient: it moves them against it using ATP.",
    ],
    leaves: {
      "c11c-bi-b1l1": {
        keyFacts: ["Macro nutrients: C, H, O, N, P, S, Na, K, Ca, Mg, Cl; micro nutrients: Fe, Cu, Zn, Mn, I, etc."],
        edgeCases: ["Whether an element is macro or micro depends on required amount, not on importance."],
        examAsked: ["NEB: 'Classify essential elements into macro and micro nutrients.'", "CEE: 'Is iron macro or micro?' (micro)"],
        commonMistakes: ["Classifying Fe as macro because haemoglobin needs a lot of it."],
      },
      "c11c-bi-b1l2": {
        keyFacts: ["Fe²⁺ in haemoglobin carries O₂; Mg²⁺ in chlorophyll captures light; Ca²⁺ hardens bone and triggers muscle contraction."],
        edgeCases: ["A metal can be essential yet poisonous in excess: free Fe²⁺ catalyses harmful radicals."],
        examAsked: ["CEE: 'Give two metal ions with their biological roles.'"],
        commonMistakes: ["Confusing Zn (enzyme cofactor) with Fe (oxygen transport)."],
      },
      "c11c-bi-b2l1": {
        keyFacts: ["Na⁺/K⁺ pump: 3 Na⁺ out, 2 K⁺ in, one ATP per cycle, maintaining the resting potential."],
        edgeCases: ["Digitoxin inhibits the pump, raising intracellular Na⁺ and strengthening heart contraction: a medical use of a 'failure'."],
        examAsked: ["NEB: 'Why is the Na⁺/K⁺ pump called active transport?'", "CEE: 'What powers the sodium-glucose cotransport?' (the Na⁺ gradient)"],
        commonMistakes: ["Saying the pump moves equal numbers of Na⁺ and K⁺."],
      },
      "c11c-bi-b2l2": {
        keyFacts: ["Heavy metals (Hg, Pb, Cd, As) bind enzyme –SH groups and displace essential metals, denaturing proteins."],
        edgeCases: ["Pb and Hg cause irreversible neurological damage because the metal accumulates in tissue and is not metabolised."],
        examAsked: ["CEE: 'How do heavy metals poison enzymes?'", "NEB: 'Give two symptoms of lead poisoning.'"],
        commonMistakes: ["Thinking the metals are destroyed by detoxification like organic toxins: they are only bound/excreted slowly."],
      },
    },
  },

  "fundamental-principles-of-organic-chemistry": {
    unitFacts: [
      "IUPAC: longest carbon chain parent, lowest locants for the principal functional group, then alphabetically ordered prefixes.",
      "Heterolytic fission gives ions (electrophile + nucleophile); homolytic gives free radicals.",
    ],
    unitEdgeCases: [
      "A molecule can be a stereoisomer without being a structural isomer: same connectivity but different spatial arrangement.",
      "Resonance (+R) and inductive (−I) effects can pull in opposite directions on the same atom, e.g. –Cl is +R but −I.",
    ],
    unitExamAsked: [
      "NEB: 'Assign the IUPAC name to a given branched organic compound.'",
      "CEE: 'Differentiate electrophiles and nucleophiles with one example each.'",
    ],
    unitCommonMistakes: [
      "Choosing the longest chain that misses the principal functional group (the FG must be in the chain if possible).",
      "Calling all carbocations electrophiles: they are, but not all electrophiles are carbocations.",
    ],
    leaves: {
      "c11c-orgn-b1l1": {
        keyFacts: ["Numbering starts at the end giving the lowest locant to the principal functional group, then to the multiple bonds."],
        edgeCases: ["Multiple bonds take priority over simple substituents when numbering: the lowest locant set decides."],
        examAsked: ["NEB: 'Name CH₃–CH(CH₃)–CH₂–OH.' (2-methylpropan-1-ol)"],
        commonMistakes: ["Numbering from the wrong end and getting a higher locant set."],
      },
      "c11c-orgn-b1l2": {
        keyFacts: ["Structural isomers differ in connectivity; stereoisomers (geometrical, optical) share connectivity but differ in space."],
        edgeCases: ["Geometrical isomerism needs restricted rotation (a double bond or a ring) and two different groups on each end of the C=C."],
        examAsked: ["CEE: 'How many structural isomers does C₄H₁₀ have?' (2)", "NEB: 'Which isomer shows optical activity and why?'"],
        commonMistakes: ["Assuming every alkene shows cis/trans: it needs different groups on the same carbon."],
      },
      "c11c-orgn-b2l1": {
        keyFacts: ["Homolysis: one electron to each fragment (radicals, from heat/light/UV). Heterolysis: the shared pair goes to one atom (ions, in polar solvents)."],
        edgeCases: ["Carbocations are stabilised by hyperconjugation and +I groups: tertiary > secondary > primary > methyl."],
        examAsked: ["NEB: 'Which is more stable: tertiary or primary carbocation? Why?'"],
        commonMistakes: ["Writing heterolysis as producing two radicals."],
      },
      "c11c-orgn-b2l2": {
        keyFacts: ["−I groups withdraw via the σ chain; +R groups donate lone-pair electrons through π overlap; hyperconjugation stabilises via σ-C–H overlap with an empty p orbital."],
        edgeCases: ["Carboxylic acid is more acidic than alcohol because its anion is resonance-stabilised over two oxygens."],
        examAsked: ["CEE: 'Why is p-nitrophenol more acidic than phenol? (−NO₂ is −I, −R)", "NEB: 'Explain +R effect with an example.'"],
        commonMistakes: ["Thinking –NO₂ is +R: it is electron-withdrawing (−I, −R)."],
      },
    },
  },
};
