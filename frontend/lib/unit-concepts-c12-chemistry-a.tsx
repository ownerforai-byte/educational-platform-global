/**
 * Concept packs: class 12 chemistry, physical chemistry batch.
 * Build entries with the shared kit; see unit-concepts-extra.ts for the rules.
 */

import { C, br, leaf, sub, type UnitConcept } from "./unit-concept-kit";

export const CLASS12_CHEMISTRY_A: Record<string, UnitConcept> = {
  solutions: {
    name: "Solutions",
    summary: "Concentration terms, Raoult's law, colligative properties and abnormal molar mass",
    annotations: [
      { id: "conc", label: "Concentration", formulaOrValue: "Molarity (M) · molality (m) · mole fraction (x)", examNote: "NEB: Molality is temperature-independent; molarity is not (volume changes with T).", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "raoult", label: "Raoult's law", formulaOrValue: "p(sol) = p°·x(solvent)", examNote: "CEE: Relative lowering of vapour pressure equals the mole fraction of solute.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "collig", label: "Colligative properties", formulaOrValue: "Relative lowering · ΔTb · ΔTf · osmotic pressure", examNote: "NEB: All four depend on number of particles, not their identity.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "deltaT", label: "ΔTb and ΔTf", formulaOrValue: "ΔTb = Kb·m · ΔTf = Kf·m", examNote: "CEE: Freezing-point depression is used to find molar mass: M = Kf·w/(ΔTf·W).", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "vant", label: "van't Hoff factor", formulaOrValue: "i = observed / calculated; i > 1 dissociation, i < 1 association", examNote: "NEB: NaCl gives i ≈ 2, glucose i = 1, benzoic acid in benzene i < 1.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <rect x="220" y="180" width="460" height="220" rx="10" fill={C.blue} fillOpacity="0.06" stroke={C.slate} strokeWidth="2" />
        <line x1="220" y1="250" x2="680" y2="250" stroke={C.blue} strokeWidth="2" strokeDasharray="6 4" />
        <text x="450" y="240" fill={C.blue} textAnchor="middle" fontSize="10">vapour (p)</text>
        <text x="450" y="330" fill={C.gray} textAnchor="middle" fontSize="11">solution (solvent + solute)</text>
        {[[300, 320], [380, 350], [470, 310], [560, 345], [620, 315]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 2 ? 8 : 12} fill={i % 2 ? C.amber : C.green} fillOpacity="0.4" />
        ))}
        <line x1="450" y1="250" x2="450" y2="200" stroke={C.red} strokeWidth="2" markerEnd="url(#arrow-red)" />
        <text x="460" y="215" fill={C.red} fontSize="10">p = p°·x</text>
      </g>
    ),
    branches: [
      br("uc-sol-conc", "Concentration & Vapour Pressure", C.blue, -60, 1, [
        sub("uc-sol-1", "Measuring and Predicting", "How much, how volatile.", [
          leaf("c12c-sol-b1l1", "Concentration terms", "Molarity, molality, mole fraction, ppm", "m = moles/kg solvent · x = n/N(total)", "NEB: Convert 10% w/w solution to molarity given density.", 1),
          leaf("c12c-sol-b1l2", "Raoult's law", "Vapour pressure of ideal solutions", "p(total) = p₁°x₁ + p₂°x₂", "CEE: Positive/negative deviation when solute–solvent forces are weaker/stronger than pure.", 2),
        ]),
      ]),
      br("uc-sol-collig", "Colligative Properties", C.amber, 0, 2, [
        sub("uc-sol-2", "Particle-Count Properties", "All four, plus i.", [
          leaf("c12c-sol-b2l1", "Boiling & freezing-point changes", "ΔTb and ΔTf ∝ molality", "ΔTf = Kf·m", "NEB: Why does adding salt lower the freezing point of water? Explain from vapour pressure.", 1),
          leaf("c12c-sol-b2l2", "Osmotic pressure & van't Hoff factor", "πV = i·nRT", "π = i·MRT", "CEE: Compute i for NaCl from a freezing-point measurement.", 2),
        ]),
      ]),
    ],
  },

  "electro-chemistry": {
    name: "Electrochemistry",
    summary: "Electrode potentials, galvanic cells, Nernst equation, conductance and batteries",
    annotations: [
      { id: "cell", label: "Galvanic cell", formulaOrValue: "E°(cell) = E°(cathode) − E°(anode)", examNote: "NEB: In any electrochemical cell, oxidation at the anode, reduction at the cathode.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "nernst", label: "Nernst equation", formulaOrValue: "E = E° − (0.059/n)·log[products]/[reactants]", examNote: "CEE: At 25 °C, 2.303RT/F = 0.059 V; n is the number of electrons transferred.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "cond", label: "Conductance", formulaOrValue: "Λm = κ/c · Λ°m from limiting extrapolation", examNote: "NEB: Molar conductivity rises on dilution; strong and weak electrolytes differ in shape of the curve.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "kohl", label: "Kohlrausch's law", formulaOrValue: "Λ°m = ν₊λ°₊ + ν₋λ°₋", examNote: "CEE: Lets you find Λ°m of a weak electrolyte indirectly.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "batt", label: "Batteries & fuel cells", formulaOrValue: "Primary (dry cell) · secondary (lead acid, Li-ion) · fuel (H₂–O₂)", examNote: "NEB: Primary cells are irreversible; secondary cells recharge; fuel cells keep running while fuel is supplied.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <rect x="230" y="220" width="180" height="160" rx="6" fill={C.red} fillOpacity="0.08" stroke={C.red} strokeWidth="2" />
        <rect x="490" y="220" width="180" height="160" rx="6" fill={C.blue} fillOpacity="0.08" stroke={C.blue} strokeWidth="2" />
        <text x="320" y="410" fill={C.red} textAnchor="middle" fontSize="10">anode (−) oxidation</text>
        <text x="580" y="410" fill={C.blue} textAnchor="middle" fontSize="10">cathode (+) reduction</text>
        <line x1="320" y1="220" x2="320" y2="180" stroke={C.gray} strokeWidth="3" />
        <line x1="580" y1="220" x2="580" y2="180" stroke={C.gray} strokeWidth="3" />
        <line x1="320" y1="180" x2="580" y2="180" stroke={C.gray} strokeWidth="3" />
        <circle cx="450" cy="180" r="16" fill={C.amber} fillOpacity="0.3" stroke={C.amber} strokeWidth="2" />
        <text x="450" y="185" fill="#e2e8f0" textAnchor="middle" fontSize="10">e⁻</text>
        <path d="M 410 300 L 490 300" stroke={C.green} strokeWidth="2" strokeDasharray="5 4" />
        <text x="450" y="330" fill={C.green} textAnchor="middle" fontSize="9">salt bridge</text>
      </g>
    ),
    branches: [
      br("uc-el-cell", "Cells & Potentials", C.blue, -60, 1, [
        sub("uc-el-1", "Which Direction?", "Redox in space.", [
          leaf("c12c-el-b1l1", "Electrode potentials", "Standard hydrogen electrode as 0 reference", "E°(cell) = E°(R) − E°(L)", "NEB: For Zn/Cu, identify the anode, cathode and compute E°(cell) = 1.1 V.", 1),
          leaf("c12c-el-b1l2", "Nernst equation", "Potential depends on concentration", "E = E° − (0.059/n)log Q", "CEE: Find the emf when [products]/[reactants] is not 1, or at equilibrium (E = 0).", 2),
        ]),
      ]),
      br("uc-el-cond", "Conductance & Cells", C.amber, 0, 2, [
        sub("uc-el-2", "Ions in Solution & Storage", "Conduct and store.", [
          leaf("c12c-el-b2l1", "Conductance & Kohlrausch", "Λm, Λ°m and dilution", "Λm = κ/c", "NEB: Explain why Λm of a weak electrolyte rises sharply on dilution (degree of ionisation).", 1),
          leaf("c12c-el-b2l2", "Batteries & fuel cells", "Primary, secondary, fuel", "lead acid: Pb + PbO₂ + H₂SO₄", "CEE: Differentiate a primary and a secondary cell with one example each.", 2),
        ]),
      ]),
    ],
  },

  "chemical-kinetics": {
    name: "Chemical Kinetics",
    summary: "Rate of reaction, rate law, order, integrated rate equations and the Arrhenius equation",
    annotations: [
      { id: "rate", label: "Rate", formulaOrValue: "Average vs instantaneous: −d[A]/dt", examNote: "NEB: Rate is always positive; a reactant's rate has a minus sign in the formula.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "law", label: "Rate law & order", formulaOrValue: "Rate = k[A]^m[B]^n · order = m + n", examNote: "CEE: Order is experimental, not read from the balanced equation.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "int", label: "Integrated rate", formulaOrValue: "1st order: [A] = [A]₀e^(−kt), t½ = 0.693/k", examNote: "NEB: First-order half-life is independent of concentration; zero-order's is not.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "arr", label: "Arrhenius", formulaOrValue: "k = A·e^(−Ea/RT)", examNote: "CEE: A higher Ea makes k more temperature-sensitive; ln k vs 1/T is a straight line of slope −Ea/R.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "factors", label: "Factors", formulaOrValue: "Concentration · T · catalyst · surface area", examNote: "NEB: A catalyst lowers Ea, increasing the fraction of molecules with enough energy.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <line x1="120" y1="400" x2="700" y2="400" stroke={C.gray} strokeWidth="2" />
        <line x1="120" y1="400" x2="120" y2="140" stroke={C.gray} strokeWidth="2" />
        <path d="M 120 330 Q 280 300 350 230 T 470 210 Q 560 200 650 150" fill="none" stroke={C.blue} strokeWidth="3" />
        <path d="M 120 330 Q 280 300 350 260 T 470 250 Q 560 240 650 150" fill="none" stroke={C.red} strokeWidth="2" strokeDasharray="6 4" />
        <line x1="350" y1="230" x2="350" y2="260" stroke={C.green} strokeWidth="2" />
        <text x="360" y="240" fill={C.green} fontSize="9">Ea lowered by catalyst</text>
        <text x="400" y="440" fill={C.gray} textAnchor="middle" fontSize="10">reaction progress →</text>
        <text x="100" y="270" fill={C.gray} fontSize="10" transform="rotate(-90 100 270)" textAnchor="middle">energy</text>
      </g>
    ),
    branches: [
      br("uc-kin-rate", "Rate & Order", C.blue, -60, 1, [
        sub("uc-kin-1", "Describing the Speed", "Experiment first.", [
          leaf("c12c-kin-b1l1", "Rate expression & factors", "Average vs instantaneous rate", "rate = −(1/a)d[A]/dt", "NEB: List the factors affecting rate and explain one (temperature) with collision theory.", 1),
          leaf("c12c-kin-b1l2", "Rate law & order", "Determined experimentally", "order = m + n (may be 0, 1, 2, or fractional)", "CEE: Given initial-rate data, find the order with respect to each reactant.", 2),
        ]),
      ]),
      br("uc-kin-int", "Integrated Laws & Arrhenius", C.amber, 0, 2, [
        sub("uc-kin-2", "Concentration in Time", "Integrate and accelerate.", [
          leaf("c12c-kin-b2l1", "Zero and first order", "Half-life behaviour", "zero: [A] = [A]₀ − kt · first: t½ = 0.693/k", "NEB: Show that first-order half-life does not depend on initial concentration.", 1),
          leaf("c12c-kin-b2l2", "Arrhenius", "Temperature dependence", "k = Ae^(−Ea/RT)", "CEE: From ln k vs 1/T, find Ea from the slope.", 2),
        ]),
      ]),
    ],
  },
};

export const CLASS12_CHEMISTRY_A_SUBJECTS: Record<string, string> = {
  solutions: "chemistry",
  "electro-chemistry": "chemistry",
  "chemical-kinetics": "chemistry",
};
