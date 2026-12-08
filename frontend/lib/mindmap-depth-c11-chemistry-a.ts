import type { UnitDepth } from "./mindmap-depth";

/** Depth for the class-11 chemistry packs in unit-concepts-c11-chemistry-a.tsx. */
export const C11_CHEMISTRY_A_DEPTH: Record<string, UnitDepth> = {
  "foundation-and-fundamentals": {
    unitFacts: [
      "Relative atomic mass is a ratio to ¹²C/12, so it is dimensionless; the atomic mass unit u = 1.66×10⁻²⁷ kg.",
      "A law describes WHAT happens (repeatedly) while a theory explains WHY: the two are different kinds of statement.",
    ],
    unitEdgeCases: [
      "One mole of any substance holds 6.022×10²³ particles: 'mole' counts particles, it does not measure mass.",
      "An element's atomic mass is usually not an integer (Cl = 35.5) because it is a weighted average of isotopes.",
    ],
    unitExamAsked: [
      "NEB: 'Define atom, molecule, ion and mole with one example each.'",
      "CEE: 'Why is the atomic mass of chlorine 35.5 rather than 35 or 37?'",
    ],
    unitCommonMistakes: [
      "Giving atomic mass a unit (g or kg): it is a relative number.",
      "Using molecular mass where formula mass is meant for ionic compounds (NaCl has no molecule).",
    ],
    leaves: {
      "c11c-ff-b1l1": {
        keyFacts: ["Chemistry's main branches overlap: a reaction-rate study is physical chemistry applied to an organic reaction."],
        edgeCases: ["Biochemistry and analytical chemistry are often treated as separate branches but draw from all the others."],
        examAsked: ["NEB: 'What is chemistry? List its main branches with one example each.'"],
        commonMistakes: ["Forgetting analytical chemistry (identification and quantification)."],
      },
      "c11c-ff-b1l2": {
        keyFacts: ["Hypothesis → controlled experiment → repeated result → law; a theory explains the law."],
        edgeCases: ["A single repeatable observation can overturn a long-held theory: science is self-correcting."],
        examAsked: ["CEE: 'Differentiate a scientific law and a theory.'"],
        commonMistakes: ["Calling a theory a guess: it is a tested explanation."],
      },
      "c11c-ff-b2l1": {
        keyFacts: ["An atom is neutral, an ion carries charge, a molecule is a bonded group of atoms."],
        edgeCases: ["Some molecules are monatomic (noble gases): a 'molecule' need not contain several atoms."],
        examAsked: ["NEB: 'Classify O₂, O and O²⁻ as molecule, atom, ion.'"],
        commonMistakes: ["Calling an ion a molecule."],
      },
      "c11c-ff-b2l2": {
        keyFacts: ["A(r) is defined by 1/12 of the mass of one ¹²C atom; u = 1.66×10⁻²⁷ kg."],
        edgeCases: ["Average atomic mass weights isotopes by abundance, so it is not an integer."],
        examAsked: ["CEE: 'Average atomic mass from ³⁵Cl (75%) and ³⁷Cl (25%)?' (35.5)"],
        commonMistakes: ["Using the mass of a proton for the atomic mass (neutrons matter too)."],
      },
    },
  },

  "classification-of-elements-and-periodic-table": {
    unitFacts: [
      "Atomic radius shrinks across a period (Zeff grows) and increases down a group (new shells).",
      "Ionisation energy and electronegativity rise across a period and fall down a group: the opposite of radius.",
    ],
    unitEdgeCases: [
      "IE is not perfectly monotonic across a period: Mg > Al (3s is shielded and 3p removal starts a full subshell) and N > O (half-filled stability).",
      "Cation radius is smaller than the atom; anion radius is larger: losing/gaining electrons changes the electron count.",
    ],
    unitExamAsked: [
      "NEB: 'State the modern periodic law and write the significance of the periodic table.'",
      "CEE: 'Why does ionisation energy decrease down a group?'",
    ],
    unitCommonMistakes: [
      "Saying metallic character increases across a period (it decreases).",
      "Confusing periods (rows) with groups (columns).",
    ],
    leaves: {
      "c11c-per-b1l1": {
        keyFacts: ["The modern law uses atomic number Z, which fixed Mendeleev's anomalies (e.g. Ar/K ordering by mass was wrong)."],
        edgeCases: ["Isotopes have the same Z and sit in the same place: the modern basis handles them naturally."],
        examAsked: ["NEB: 'Why was the modern periodic law needed over Mendeleev's?'"],
        commonMistakes: ["Quoting the periodic law with atomic mass instead of number."],
      },
      "c11c-per-b1l2": {
        keyFacts: ["Period 4 has 18 elements: 4s (2) + 3d (10) + 4p (6)."],
        edgeCases: ["The f-block sits between groups 3 and 4 in period 6-7: a layout convention, not a separate period."],
        examAsked: ["CEE: 'How many elements are in the 3rd period?' (8)"],
        commonMistakes: ["Assuming 3d fills before 4s: 4s fills first (lower energy)."],
      },
      "c11c-per-b2l1": {
        keyFacts: ["Zeff = Z − shielding; a higher Zeff pulls electrons closer and raises IE."],
        edgeCases: ["The Mg/Al anomaly (Mg > Al) is the classic exception to quote in NEB answers."],
        examAsked: ["NEB: 'Explain the trend of atomic radius in a period and a group.'"],
        commonMistakes: ["Ignoring the anomaly and claiming a perfect monotonic IE."],
      },
      "c11c-per-b2l2": {
        keyFacts: ["Metallic character falls left→right and rises down a group (alkali metals are the most metallic)."],
        edgeCases: ["Fluorine's electronegativity (4.0) exceeds even oxygen's: it is not just 'a typical non-metal'."],
        examAsked: ["CEE: 'Why is fluorine the most electronegative element?'"],
        commonMistakes: ["Confusing electronegativity (in a bond) with electron affinity (isolated atom)."],
      },
    },
  },
};
