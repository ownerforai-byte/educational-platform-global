/**
 * Concept packs: class 11 chemistry, third batch.
 * Build entries with the shared kit; see unit-concepts-extra.ts for the rules.
 */

import { C, br, leaf, sub, type UnitConcept } from "./unit-concept-kit";

export const CLASS11_CHEMISTRY_C: Record<string, UnitConcept> = {
  "atomic-structure": {
    name: "Atomic Structure: Models to Quantum Numbers",
    summary: "Rutherford and Bohr models, hydrogen spectrum, de Broglie waves and electronic configuration",
    annotations: [
      { id: "ruth", label: "Rutherford model", formulaOrValue: "Dense positive nucleus + electrons", examNote: "NEB: The α-scattering experiment showed most of the atom is empty space.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "bohr", label: "Bohr model", formulaOrValue: "Eₙ = −13.6/n² eV · rₙ ∝ n²", examNote: "CEE: The model works for one-electron species (H, He⁺) only.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "spec", label: "H spectrum", formulaOrValue: "1/λ = R(1/n₁² − 1/n₂²)", examNote: "NEB: Lyman (UV), Balmer (visible), Paschen+ (IR): know which series is visible.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "qm", label: "Quantum mechanics", formulaOrValue: "de Broglie: λ = h/mv · Heisenberg: ΔxΔp ≥ h/4π", examNote: "CEE: Bohr ignored the wave nature of the electron; the uncertainty principle forbids exact orbits.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "config", label: "Electronic configuration", formulaOrValue: "Aufbau · Pauli · Hund", examNote: "NEB: Aufbau fills lowest energy first, Pauli forbids 4 identical quantum numbers, Hund maximises spins.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <circle cx="450" cy="280" r="12" fill={C.red} fillOpacity="0.5" />
        {[60, 100, 140].map((r, i) => (
          <circle key={i} cx="450" cy="280" r={r} fill="none" stroke={[C.blue, C.green, C.amber][i]} strokeWidth="1.8" strokeDasharray="5 4" />
        ))}
        <circle cx="510" cy="280" r="7" fill={C.blue} />
        <circle cx="450" cy="380" r="7" fill={C.green} />
        <circle cx="310" cy="280" r="7" fill={C.amber} />
        <text x="450" y="480" fill={C.gray} textAnchor="middle" fontSize="10">Eₙ = −13.6/n² eV: energy is quantised</text>
      </g>
    ),
    branches: [
      br("uc-at-model", "Atomic Models", C.blue, -60, 1, [
        sub("uc-at-1", "From Thomson to Bohr", "Each fixes the last.", [
          leaf("c11c-at-b1l1", "Rutherford", "Nucleus from α-scattering", "mostly empty space", "NEB: What did the few large deflections prove? (a tiny dense positive nucleus)", 1),
          leaf("c11c-at-b1l2", "Bohr", "Quantised orbits", "mvr = nh/2π · Eₙ = −13.6/n² eV", "CEE: Derive rₙ ∝ n² and Eₙ ∝ −1/n², then give the model's limitations.", 2),
        ]),
      ]),
      br("uc-at-qm", "Spectrum & Quantum Picture", C.purple, 0, 2, [
        sub("uc-at-2", "Waves, Uncertainty, Configuration", "Beyond orbits.", [
          leaf("c11c-at-b2l1", "Hydrogen spectrum", "Line spectra from transitions", "1/λ = R(1/n₁² − 1/n₂²)", "NEB: Why are atomic spectra line spectra and not continuous? (quantised energy levels)", 1),
          leaf("c11c-at-b2l2", "Quantum numbers & configuration", "n, l, m, s", "2n² max electrons in shell", "CEE: Write the configuration of Cr (24) and explain the anomaly. (4s¹3d⁵)", 2),
        ]),
      ]),
    ],
  },

  "states-of-matter": {
    name: "States of Matter: Gases & Solids",
    summary: "Kinetic theory, gas laws, real-gas deviation, liquids and crystal lattices",
    annotations: [
      { id: "kt", label: "Kinetic theory", formulaOrValue: "Postulates: random motion, elastic collisions", examNote: "NEB: List the postulates, then derive pressure from them.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "laws", label: "Gas laws", formulaOrValue: "PV = nRT · P₁V₁/T₁ = P₂V₂/T₂", examNote: "CEE: Always convert T to kelvin before substituting.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "real", label: "Real-gas deviation", formulaOrValue: "Deviation at high P, low T", examNote: "NEB: Ideal gas ignores molecular volume and attraction; real molecules don't.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "liquid", label: "Liquid state", formulaOrValue: "Vapour pressure · surface tension · viscosity", examNote: "CEE: Vapour pressure depends only on T, not on the liquid's surface area.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "lattice", label: "Crystal lattice", formulaOrValue: "Unit cell · amorphous vs crystalline", examNote: "NEB: A crystal has long-range order; glass is amorphous.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <rect x="230" y="200" width="440" height="180" rx="8" fill="none" stroke={C.slate} strokeWidth="2.5" />
        {[[280, 250], [330, 300], [380, 240], [430, 300], [480, 250], [530, 310], [580, 260], [350, 340], [500, 340], [620, 320]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="8" fill={[C.blue, C.green, C.amber][i % 3]} fillOpacity="0.5" />
        ))}
        <line x1="280" y1="250" x2="310" y2="230" stroke={C.gray} strokeWidth="1.2" markerEnd="url(#arrow)" />
        <text x="450" y="420" fill={C.gray} textAnchor="middle" fontSize="10">molecules collide with walls → pressure P = ⅓ρc̄²</text>
      </g>
    ),
    branches: [
      br("uc-st-gas", "Gaseous State", C.blue, -60, 1, [
        sub("uc-st-1", "Ideal to Real", "Laws and limits.", [
          leaf("c11c-st-b1l1", "Kinetic theory & gas laws", "Pressure from molecular collisions", "PV = nRT", "NEB: List the postulates and derive PV = ⅓mNc̄².", 1),
          leaf("c11c-st-b1l2", "Deviation from ideality", "Compressibility factor Z", "Z = PV/nRT ≠ 1", "CEE: Why does Z < 1 at moderate pressure? (attractions dominate)", 2),
        ]),
      ]),
      br("uc-st-liq", "Liquid & Solid States", C.purple, 0, 2, [
        sub("uc-st-2", "Condensed Phases", "Properties and order.", [
          leaf("c11c-st-b2l1", "Liquid properties", "Vapour pressure, surface tension, viscosity", "vapour pressure ∝ T only", "NEB: Why does boiling occur when vapour pressure equals the external pressure?", 1),
          leaf("c11c-st-b2l2", "Solids & unit cells", "Crystalline vs amorphous", "SC/BCC/FCC atoms per cell", "CEE: How many atoms per unit cell in BCC? (2)", 2),
        ]),
      ]),
    ],
  },
};

export const CLASS11_CHEMISTRY_C_SUBJECTS: Record<string, string> = {
  "atomic-structure": "chemistry",
  "states-of-matter": "chemistry",
};
