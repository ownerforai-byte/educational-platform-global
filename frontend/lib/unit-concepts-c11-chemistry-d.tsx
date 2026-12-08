/**
 * Concept packs: class 11 chemistry, fourth batch.
 * Build entries with the shared kit; see unit-concepts-extra.ts for the rules.
 */

import { C, br, leaf, sub, type UnitConcept } from "./unit-concept-kit";

export const CLASS11_CHEMISTRY_D: Record<string, UnitConcept> = {
  "bio-inorganic-chemistry": {
    name: "Bio-inorganic Chemistry",
    summary: "Micro and macro nutrients, metal ions in living systems, ion pumps and metal toxicity",
    annotations: [
      { id: "nutri", label: "Micro vs macro nutrients", formulaOrValue: "Macro: C H O N P S Na K Ca Mg Cl · Micro: Fe Cu Zn Mn I", examNote: "NEB: Macro needed in large amounts (g/day); micro (trace) in mg or less.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.green },
      { id: "ions", label: "Metal ions in life", formulaOrValue: "Fe (haemoglobin) · Mg (chlorophyll) · Ca (bones)", examNote: "CEE: Fe²⁺ binds O₂ in haem; Mg²⁺ is central in chlorophyll.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.blue },
      { id: "pump", label: "Ion pumps", formulaOrValue: "Na⁺/K⁺ pump: 3 Na⁺ out, 2 K⁺ in, ATP used", examNote: "NEB: The pump is active transport against the gradient, powered by ATP.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "gluc", label: "Sodium–glucose cotransport", formulaOrValue: "Na⁺ gradient drives glucose uptake", examNote: "CEE: Secondary active transport: the Na⁺ gradient (set by the pump) powers glucose entry.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "tox", label: "Metal toxicity", formulaOrValue: "Hg · Pb · Cd · As bind –SH groups", examNote: "NEB: Heavy metals denature enzymes by binding thiol (−SH) sites.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <rect x="330" y="180" width="240" height="200" rx="12" fill={C.blue} fillOpacity="0.06" stroke={C.slate} strokeWidth="2.5" />
        <text x="450" y="215" fill="#e2e8f0" textAnchor="middle" fontSize="11" fontWeight="bold">CELL MEMBRANE</text>
        <circle cx="450" cy="290" r="26" fill={C.amber} fillOpacity="0.25" stroke={C.amber} strokeWidth="2.5" />
        <text x="450" y="295" fill="#e2e8f0" textAnchor="middle" fontSize="9" fontWeight="bold">pump</text>
        <line x1="420" y1="260" x2="360" y2="240" stroke={C.red} strokeWidth="2" markerEnd="url(#arrow-red)" />
        <line x1="420" y1="320" x2="360" y2="340" stroke={C.red} strokeWidth="2" markerEnd="url(#arrow-red)" />
        <line x1="480" y1="260" x2="540" y2="240" stroke={C.green} strokeWidth="2" markerEnd="url(#arrow-emerald)" />
        <line x1="480" y1="320" x2="540" y2="340" stroke={C.green} strokeWidth="2" markerEnd="url(#arrow-emerald)" />
        <text x="300" y="250" fill={C.red} fontSize="10">Na⁺ out</text>
        <text x="560" y="250" fill={C.green} fontSize="10">K⁺ in</text>
        <text x="450" y="420" fill={C.gray} textAnchor="middle" fontSize="10">active transport uses ATP</text>
      </g>
    ),
    branches: [
      br("uc-bi-nutri", "Nutrients & Ions", C.green, -60, 1, [
        sub("uc-bi-1", "What Living Systems Need", "Amounts and roles.", [
          leaf("c11c-bi-b1l1", "Micro & macro nutrients", "Two classes by amount", "macro g · micro mg", "NEB: Classify Ca, Fe, Zn and give one function each.", 1),
          leaf("c11c-bi-b1l2", "Metal ions in biology", "Structural or functional", "Fe²⁺ haem · Mg²⁺ chlorophyll", "CEE: Why are these called essential trace elements?", 2),
        ]),
      ]),
      br("uc-bi-pump", "Transport & Toxicity", C.red, 0, 2, [
        sub("uc-bi-2", "Moving Ions and Poisoning", "Pumps and heavy metals.", [
          leaf("c11c-bi-b2l1", "Ion pumps", "Active transport", "3Na⁺ out / 2K⁺ in per ATP", "NEB: Explain the role of the Na⁺/K⁺ pump in nerve impulse and osmosis.", 1),
          leaf("c11c-bi-b2l2", "Metal toxicity", "Competing with essential ions", "Hg, Pb, Cd, As", "CEE: Explain why heavy metals denature enzymes (−SH binding).", 2),
        ]),
      ]),
    ],
  },

  "fundamental-principles-of-organic-chemistry": {
    name: "Fundamentals of Organic Chemistry",
    summary: "IUPAC nomenclature, isomerism, reaction mechanisms and electronic effects",
    annotations: [
      { id: "iupac", label: "IUPAC naming", formulaOrValue: "Longest chain → lowest locants → suffix by FG", examNote: "NEB: Priority decides the suffix: acid > aldehyde > ketone > OH > amine.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "iso", label: "Isomerism", formulaOrValue: "Structural · geometrical (cis/trans) · optical", examNote: "CEE: Optical isomers rotate plane-polarised light; a chiral centre gives them.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "mech", label: "Mechanism", formulaOrValue: "Homolytic (free radical) vs heterolytic (ionic)", examNote: "NEB: Heterolytic fission gives a carbocation + carbanion; homolytic gives radicals.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "reag", label: "Reagents", formulaOrValue: "Electrophile (e⁻-loving) · nucleophile (nucleus-loving)", examNote: "CEE: E⁺ attacks electron-rich sites; Nu⁻ attacks electron-poor carbons.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "eff", label: "Electronic effects", formulaOrValue: "Inductive (−I/+I) · resonance (+R/−R) · hyperconjugation", examNote: "NEB: −I withdraws via σ bonds; +R donates via π overlap.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <text x="250" y="260" fill="#e2e8f0" fontSize="18" fontWeight="bold">H₃C</text>
        <line x1="330" y1="255" x2="420" y2="255" stroke={C.gray} strokeWidth="3" />
        <text x="440" y="260" fill="#e2e8f0" fontSize="18" fontWeight="bold">CH₂</text>
        <line x1="510" y1="255" x2="600" y2="255" stroke={C.gray} strokeWidth="3" />
        <text x="620" y="260" fill="#e2e8f0" fontSize="18" fontWeight="bold">OH</text>
        <path d="M 470 290 L 470 340" stroke={C.red} strokeWidth="2" markerEnd="url(#arrow-red)" />
        <text x="480" y="330" fill={C.red} fontSize="10">nucleophile site</text>
        <text x="450" y="400" fill={C.gray} textAnchor="middle" fontSize="10">propan-1-ol · IUPAC: longest chain + lowest locant for the –OH</text>
      </g>
    ),
    branches: [
      br("uc-orgn-name", "Names & Isomers", C.blue, -60, 1, [
        sub("uc-orgn-1", "Identity", "Naming and varieties.", [
          leaf("c11c-orgn-b1l1", "IUPAC nomenclature", "Chain, locants, suffix, prefixes", "prefix-parent-suffix", "NEB: Name one branched compound with a functional group, showing the longest-chain choice.", 1),
          leaf("c11c-orgn-b1l2", "Isomerism types", "Same formula, different structure", "C₄H₁₀: butane & 2-methylpropane", "CEE: Distinguish chain, position, functional, geometrical and optical isomerism with one example each.", 2),
        ]),
      ]),
      br("uc-orgn-mech", "Mechanisms & Effects", C.amber, 0, 2, [
        sub("uc-orgn-2", "Why Reactions Happen", "Bond breaking and electron flow.", [
          leaf("c11c-orgn-b2l1", "Bond fission", "Homolytic vs heterolytic", "radical vs carbocation", "NEB: Give the products of homolytic and heterolytic fission of C–Cl.", 1),
          leaf("c11c-orgn-b2l2", "Electronic effects", "Inductive, resonance, hyperconjugation", "−I/+I · +R/−R", "CEE: Why is a carboxylic acid more acidic than an alcohol? (−COOH resonance stabilises the anion)", 2),
        ]),
      ]),
    ],
  },
};

export const CLASS11_CHEMISTRY_D_SUBJECTS: Record<string, string> = {
  "bio-inorganic-chemistry": "chemistry",
  "fundamental-principles-of-organic-chemistry": "chemistry",
};
