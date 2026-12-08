/**
 * Concept packs: class 11 physics, modern physics batch.
 * Build entries with the shared kit; see unit-concepts-extra.ts for the rules.
 */

import { C, br, leaf, sub, type UnitConcept } from "./unit-concept-kit";

export const CLASS11_PHYSICS_C: Record<string, UnitConcept> = {
  "nuclear-physics": {
    name: "Nuclear Physics: Structure, Binding & Radioactivity",
    summary: "Nuclear size and density, mass defect and binding energy, radioactivity and its laws",
    annotations: [
      { id: "size", label: "Nuclear size", formulaOrValue: "R = R₀A^(1/3) · R₀ ≈ 1.2 fm", examNote: "NEB: Radius grows as the cube root of the mass number; density is nearly constant for all nuclei.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "be", label: "Mass defect & BE", formulaOrValue: "Δm = Zm(p) + Nm(n) − M(nucleus) · BE = Δm·c²", examNote: "CEE: Binding energy per nucleon peaks near A ≈ 56 (iron): both fission and fusion release energy toward it.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "radio", label: "Radioactivity", formulaOrValue: "α (⁴He²⁺) · β⁻ (e⁻) · γ (photon)", examNote: "NEB: α reduces A by 4, Z by 2; β⁻ keeps A but raises Z by 1; γ changes neither.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "decay", label: "Decay law", formulaOrValue: "N = N₀e^(−λt) · T(½) = 0.693/λ", examNote: "CEE: After n half-lives, N = N₀/2ⁿ: the standard numerical.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "emc", label: "Mass–energy", formulaOrValue: "E = mc² · 1 u ≈ 931.5 MeV", examNote: "NEB: A tiny mass defect corresponds to a large energy: the conversion factor 931.5 MeV/u is exam-critical.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <circle cx="450" cy="280" r="90" fill={C.blue} fillOpacity="0.1" stroke={C.blue} strokeWidth="2.5" />
        {[[420, 250, C.red], [470, 240, C.blue], [430, 300, C.red], [480, 300, C.blue], [450, 270, C.red], [460, 330, C.blue], [410, 320, C.red]].map(([x, y, col], i) => (
          <circle key={i} cx={x as number} cy={y as number} r="14" fill={String(col)} fillOpacity="0.5" />
        ))}
        <text x="450" y="120" fill="#e2e8f0" textAnchor="middle" fontSize="12" fontWeight="bold">nucleus (A nucleons)</text>
        <circle cx="640" cy="280" r="10" fill="none" stroke={C.green} strokeWidth="2" strokeDasharray="4 3" />
        <text x="655" y="284" fill={C.green} fontSize="9">e⁻</text>
        <text x="450" y="430" fill={C.gray} textAnchor="middle" fontSize="10">R ≈ 1.2·A^(1/3) fm · BE = Δm·c²</text>
      </g>
    ),
    branches: [
      br("uc-nuc-struct", "Nuclear Structure & Binding", C.blue, -60, 1, [
        sub("uc-nuc-1", "Size and Stability", "Why nuclei bind.", [
          leaf("c11p-nuc-b1l1", "Nuclear size & density", "R = R₀A^(1/3), constant density", "ρ ≈ 2.3×10¹⁷ kg/m³", "NEB: Define nuclear density and show it is independent of A (R ∝ A^(1/3), mass ∝ A).", 1),
          leaf("c11p-nuc-b1l2", "Mass defect & BE", "Missing mass became energy", "BE = Δm·c² (931.5 MeV/u)", "CEE: Compute BE per nucleon for a given nucleus and explain why A ≈ 56 is the most stable.", 2),
        ]),
      ]),
      br("uc-nuc-radio", "Radioactivity", C.amber, 0, 2, [
        sub("uc-nuc-2", "Decay and Its Laws", "Random, spontaneous.", [
          leaf("c11p-nuc-b2l1", "Types of decay", "α, β, γ changes", "α: A−4, Z−2 · β⁻: Z+1", "NEB: State the changes in A and Z for α, β⁻ and γ, then balance one decay equation.", 1),
          leaf("c11p-nuc-b2l2", "Decay law & half-life", "Exponential decay", "N = N₀e^(−λt) · T(½) = 0.693/λ", "CEE: After 3 half-lives what fraction remains? (1/8) Show N₀/2³.", 2),
        ]),
      ]),
    ],
  },

  solids: {
    name: "Solids: Crystal Structure & Energy Bands",
    summary: "Crystalline vs amorphous solids, unit cells, bonding in solids and band theory",
    annotations: [
      { id: "cryst", label: "Crystalline solids", formulaOrValue: "Long-range order · sharp melting point", examNote: "NEB: Crystals are anisotropic; amorphous solids (glass) are isotropic with no sharp melting point.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "cell", label: "Unit cell", formulaOrValue: "Simple cubic · BCC · FCC", examNote: "CEE: Atoms per cell: SC 1, BCC 2, FCC 4.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "bond", label: "Bonding in solids", formulaOrValue: "Ionic · covalent · metallic · molecular", examNote: "NEB: Metallic bonding explains conductivity and malleability.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "band", label: "Energy bands", formulaOrValue: "Valence band · forbidden gap · conduction band", examNote: "CEE: Eg: conductors ~0, semiconductors ~1 eV, insulators > 3 eV.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "semi", label: "Semiconductors", formulaOrValue: "Intrinsic (n = p) · extrinsic (n-type / p-type)", examNote: "NEB: Doping pentavalent → n-type (majority electrons), trivalent → p-type (majority holes).", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <rect x="180" y="210" width="440" height="30" rx="4" fill={C.purple} fillOpacity="0.2" stroke={C.purple} strokeWidth="2" />
        <text x="400" y="230" fill="#e2e8f0" textAnchor="middle" fontSize="10">conduction band</text>
        <rect x="180" y="270" width="440" height="30" rx="4" fill="none" stroke={C.gray} strokeWidth="1.5" strokeDasharray="5 4" />
        <text x="400" y="290" fill={C.gray} textAnchor="middle" fontSize="10">forbidden gap Eg</text>
        <rect x="180" y="330" width="440" height="30" rx="4" fill={C.blue} fillOpacity="0.2" stroke={C.blue} strokeWidth="2" />
        <text x="400" y="350" fill="#e2e8f0" textAnchor="middle" fontSize="10">valence band</text>
        <line x1="640" y1="270" x2="640" y2="330" stroke={C.red} strokeWidth="2" markerEnd="url(#arrow-red)" />
        <text x="650" y="305" fill={C.red} fontSize="9">Eg</text>
      </g>
    ),
    branches: [
      br("uc-sol-struct", "Structure of Solids", C.blue, -60, 1, [
        sub("uc-sol-1", "Order and Bonding", "From crystal to unit cell.", [
          leaf("c11p-sol-b1l1", "Crystalline vs amorphous", "Ordered vs disordered", "anisotropic vs isotropic", "NEB: Give two differences with an example each (NaCl vs glass).", 1),
          leaf("c11p-sol-b1l2", "Bonding in solids", "Ionic, covalent, metallic, molecular", "NaCl · diamond · Fe · ice", "CEE: Match each solid to its bonding type and explain one property.", 2),
        ]),
      ]),
      br("uc-sol-band", "Band Theory & Semiconductors", C.purple, 0, 2, [
        sub("uc-sol-2", "Why Solids Conduct", "Band gap decides.", [
          leaf("c11p-sol-b2l1", "Bands & classification", "Conductor, semiconductor, insulator", "Eg: 0 / ~1 eV / >3 eV", "NEB: Draw the three band diagrams and state why insulators don't conduct at ordinary T.", 1),
          leaf("c11p-sol-b2l2", "Intrinsic & extrinsic", "Doping changes n and p", "n-type / p-type", "CEE: Explain why doping raises conductivity by orders of magnitude.", 2),
        ]),
      ]),
    ],
  },

  "recent-trends-in-physics": {
    name: "Recent Trends in Physics",
    summary: "Nanotechnology, particle physics, cosmology and gravitational waves",
    annotations: [
      { id: "nano", label: "Nanotechnology", formulaOrValue: "1 nm = 10⁻⁹ m · quantum effects at nanosize", examNote: "NEB: Surface-to-volume ratio rises sharply at nanoscale, changing properties.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "part", label: "Particle physics", formulaOrValue: "Quarks · leptons · Standard Model · Higgs", examNote: "CEE: The Higgs boson explains why particles have mass.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "cosmo", label: "Cosmology", formulaOrValue: "Big Bang · dark matter · dark energy", examNote: "NEB: The universe is ~13.8 billion years old and expanding (Hubble).", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "gw", label: "Gravitational waves", formulaOrValue: "Ripples in spacetime (LIGO, 2015)", examNote: "CEE: Predicted by Einstein (1916), directly detected by LIGO.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "quant", label: "Quantum tech", formulaOrValue: "Quantum computing · cryptography", examNote: "NEB: A qubit is a superposition of 0 and 1, unlike a classical bit.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <circle cx="450" cy="280" r="70" fill={C.amber} fillOpacity="0.12" stroke={C.amber} strokeWidth="2.5" />
        <text x="450" y="265" fill="#e2e8f0" textAnchor="middle" fontSize="11" fontWeight="bold">MODERN</text>
        <text x="450" y="285" fill="#e2e8f0" textAnchor="middle" fontSize="11" fontWeight="bold">PHYSICS</text>
        {[[280, 170, C.blue, "Nano"], [620, 170, C.green, "Particle"], [280, 390, C.purple, "Gravity waves"], [620, 390, C.red, "Quantum tech"]].map(([x, y, col, t], i) => (
          <g key={i}>
            <line x1="450" y1="280" x2={x as number} y2={y as number} stroke={String(col)} strokeWidth="1.8" strokeDasharray="4 3" />
            <circle cx={x as number} cy={y as number} r="34" fill={String(col)} fillOpacity="0.12" stroke={String(col)} strokeWidth="2" />
            <text x={x as number} y={(y as number) + 4} fill="#e2e8f0" textAnchor="middle" fontSize="9" fontWeight="bold">{String(t)}</text>
          </g>
        ))}
      </g>
    ),
    branches: [
      br("uc-trend-small", "Small and Fundamental", C.blue, -60, 1, [
        sub("uc-trend-1", "Nano and Particles", "Two frontiers of scale.", [
          leaf("c11p-tr-b1l1", "Nanotechnology", "Matter at 1–100 nm", "surface/volume ↑", "NEB: Explain why properties change at the nanoscale and give one application (targeted drug delivery).", 1),
          leaf("c11p-tr-b1l2", "Particle physics", "Quarks, leptons, Higgs", "Standard Model", "CEE: Name the force carriers (photon, gluon, W/Z, graviton) and what each mediates.", 2),
        ]),
      ]),
      br("uc-trend-larg", "Cosmos and Quantum Tech", C.purple, 0, 2, [
        sub("uc-trend-2", "Biggest and Most Abstract", "Universe and information.", [
          leaf("c11p-tr-b2l1", "Cosmology & gravitational waves", "Expansion, dark matter, LIGO", "v = H₀d · h(f) ~ 10⁻²¹", "NEB: State Hubble's law and describe what a gravitational wave is.", 1),
          leaf("c11p-tr-b2l2", "Quantum technology", "Compute and cryptography", "qubit: α|0⟩ + β|1⟩", "CEE: Compare a classical bit with a qubit in one sentence.", 2),
        ]),
      ]),
    ],
  },
};

export const CLASS11_PHYSICS_C_SUBJECTS: Record<string, string> = {
  "nuclear-physics": "physics",
  solids: "physics",
  "recent-trends-in-physics": "physics",
};
