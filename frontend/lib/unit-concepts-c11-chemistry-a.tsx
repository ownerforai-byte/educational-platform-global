/**
 * Concept packs: class 11 chemistry, first batch.
 * Build entries with the shared kit; see unit-concepts-extra.ts for the rules.
 */

import { C, br, leaf, sub, type UnitConcept } from "./unit-concept-kit";

export const CLASS11_CHEMISTRY_A: Record<string, UnitConcept> = {
  "foundation-and-fundamentals": {
    name: "Foundation & Fundamentals of Chemistry",
    summary: "Scope of chemistry, scientific method and the basic concepts: atoms, molecules and relative masses",
    annotations: [
      { id: "scope", label: "Scope of chemistry", formulaOrValue: "Matter, its composition, properties & changes", examNote: "NEB: Chemistry is the study of matter and the changes it undergoes.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "branches", label: "Branches", formulaOrValue: "Physical · inorganic · organic · analytical · bio", examNote: "CEE: Match a topic to a branch (e.g. reaction rates → physical chemistry).", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "atom", label: "Atoms & molecules", formulaOrValue: "Atom = smallest unit · Molecule = bonded atoms", examNote: "NEB: Define each with one example (O atom, O₂ molecule).", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "mass", label: "Relative masses", formulaOrValue: "Atomic mass unit u = 1/12 of ¹²C", examNote: "CEE: Relative atomic mass is a ratio: no unit.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "method", label: "Scientific method", formulaOrValue: "Observation → hypothesis → experiment → law", examNote: "NEB: A law states what happens; a theory explains why.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <circle cx="330" cy="270" r="36" fill={C.blue} fillOpacity="0.2" stroke={C.blue} strokeWidth="2.5" />
        <text x="330" y="275" fill="#e2e8f0" textAnchor="middle" fontSize="13" fontWeight="bold">O</text>
        <text x="330" y="330" fill={C.gray} textAnchor="middle" fontSize="9">atom</text>
        <circle cx="520" cy="250" r="36" fill={C.blue} fillOpacity="0.2" stroke={C.blue} strokeWidth="2.5" />
        <circle cx="590" cy="290" r="36" fill={C.blue} fillOpacity="0.2" stroke={C.blue} strokeWidth="2.5" />
        <text x="520" y="255" fill="#e2e8f0" textAnchor="middle" fontSize="13" fontWeight="bold">O</text>
        <text x="590" y="295" fill="#e2e8f0" textAnchor="middle" fontSize="13" fontWeight="bold">O</text>
        <text x="555" y="360" fill={C.gray} textAnchor="middle" fontSize="9">molecule O₂</text>
      </g>
    ),
    branches: [
      br("uc-ff-scope", "What Chemistry Studies", C.blue, -60, 1, [
        sub("uc-ff-1", "Matter and Method", "Scope and the scientific method.", [
          leaf("c11c-ff-b1l1", "Scope & branches", "Chemistry spans composition and change", "physical · organic · inorganic · analytical", "NEB: Define chemistry, list the branches and give one topic for each.", 1),
          leaf("c11c-ff-b1l2", "Scientific method", "Observation to law", "hypothesis → experiment → law", "CEE: Distinguish a law (what) from a theory (why) with one example each.", 2),
        ]),
      ]),
      br("uc-ff-basic", "Basic Concepts", C.amber, 0, 2, [
        sub("uc-ff-2", "Atoms, Molecules, Masses", "The vocabulary.", [
          leaf("c11c-ff-b2l1", "Atoms & molecules", "Smallest unit vs bonded group", "O vs O₂", "NEB: Define atom, molecule and ion, each with an example.", 1),
          leaf("c11c-ff-b2l2", "Relative atomic mass", "Compared with ¹²C = 12", "A(r) = m(atom)/(1/12 m(¹²C))", "CEE: Why is atomic mass unitless? It is a ratio.", 2),
        ]),
      ]),
    ],
  },

  "classification-of-elements-and-periodic-table": {
    name: "Periodic Classification & Periodicity",
    summary: "Modern periodic law, periods and blocks, and the trends in atomic radii, ionisation energy and electronegativity",
    annotations: [
      { id: "law", label: "Modern periodic law", formulaOrValue: "Properties are a periodic function of Z", examNote: "NEB: State the law with atomic number (not mass) as the basis.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "blocks", label: "Blocks & periods", formulaOrValue: "s · p · d · f blocks · 7 periods · 18 groups", examNote: "CEE: Group = valence shell count for main-group elements.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "radii", label: "Atomic radius", formulaOrValue: "Decreases across a period, increases down a group", examNote: "NEB: Effective nuclear charge (Zeff) explains both directions.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "ie", label: "Ionisation energy", formulaOrValue: "Energy to remove an electron", examNote: "CEE: Noble gases have the highest IE in each period.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "en", label: "Electronegativity", formulaOrValue: "Electron-attracting power in a bond", examNote: "NEB: F is the most electronegative; trend rises left→right and falls down.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        {[["Li", 0, 0, C.red], ["Be", 1, 0, C.red], ["B", 2, 0, C.green], ["C", 3, 0, C.green], ["N", 4, 0, C.green], ["O", 5, 0, C.green], ["F", 6, 0, C.green], ["Ne", 7, 0, C.blue], ["Na", 0, 1, C.red], ["Mg", 1, 1, C.red], ["Al", 2, 1, C.green], ["Si", 3, 1, C.green], ["P", 4, 1, C.green], ["S", 5, 1, C.green], ["Cl", 6, 1, C.green], ["Ar", 7, 1, C.blue]].map(([s, gx, gy, col], i) => (
          <g key={i}>
            <rect x={180 + (gx as number) * 66} y={190 + (gy as number) * 66} width="60" height="60" rx="6" fill={String(col)} fillOpacity="0.15" stroke={String(col)} strokeWidth="1.8" />
            <text x={210 + (gx as number) * 66} y={226 + (gy as number) * 66} fill="#e2e8f0" textAnchor="middle" fontSize="13" fontWeight="bold">{String(s)}</text>
          </g>
        ))}
        <text x="450" y="360" fill={C.gray} textAnchor="middle" fontSize="10">across a period: radius ↓, IE ↑, EN ↑</text>
      </g>
    ),
    branches: [
      br("uc-per-table", "The Table", C.blue, -60, 1, [
        sub("uc-per-1", "Modern Classification", "Law and layout.", [
          leaf("c11c-per-b1l1", "Modern periodic law", "Basis = atomic number", "Z not mass", "NEB: State Mendeleev's law, then why the modern one uses Z.", 1),
          leaf("c11c-per-b1l2", "Periods, groups, blocks", "Rows, columns, orbital types", "s p d f", "CEE: How many elements in period 4? (18) Explain using 4s, 3d, 4p.", 2),
        ]),
      ]),
      br("uc-per-trends", "Periodic Trends", C.amber, 0, 2, [
        sub("uc-per-2", "Properties That Repeat", "Across and down.", [
          leaf("c11c-per-b2l1", "Atomic radius & IE", "Shrink across, grow down", "Zeff explains both", "NEB: Explain why IE of Mg is greater than that of Al.", 1),
          leaf("c11c-per-b2l2", "Electronegativity & metallic character", "Opposite trends", "EN ↑ across period", "CEE: Explain why alkali metals are most metallic.", 2),
        ]),
      ]),
    ],
  },
};

export const CLASS11_CHEMISTRY_A_SUBJECTS: Record<string, string> = {
  "foundation-and-fundamentals": "chemistry",
  "classification-of-elements-and-periodic-table": "chemistry",
};
