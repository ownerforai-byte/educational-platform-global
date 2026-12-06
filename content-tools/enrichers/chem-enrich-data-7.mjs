// Chemistry enrichment — atomic-structure dups, stoichiometry variants (correct strings).

export const RECORDS = {
  "class-11/chemistry/atomic-structure/06-heisenberg-uncertainty": {
    KP: [
      "Heisenberg's uncertainty principle: Δx·Δp ≥ h/4π — exact position and exact momentum cannot coexist, so Bohr's precisely defined orbits are impossible in principle.",
      "Concept of probability: because position is uncertain, quantum mechanics gives |ψ|², the probability density of finding the electron — the orbital is a probability map, not a path.",
    ],
    SWAP: {
      formulas: {
        "P(A∪B) = P(A)+P(B)−P(A∩B)": "Position–momentum uncertainty: Δx·Δp ≥ h/4π — confining an electron to a 0.1 nm atom forces Δp ≈ 10⁻²⁴ kg·m/s; the orbit picture dies and the probability picture begins.",
        "P(A∩B) = P(A)P(B|A)": "Energy–time uncertainty: ΔE·Δt ≥ h/4π — excited states lasting 10⁻⁸ s spread their energy by ~10⁻⁷ eV, which is why spectral lines have natural width.",
        "P(A') = 1 − P(A)": "Probability density: the chance of finding the electron in volume dV is |ψ|²·dV — integrating |ψ|² over all space must give exactly 1 (the electron exists somewhere).",
      },
    },
  },
  "class-11/chemistry/atomic-structure/08-orbitals-shapes": {
    KP: [
      "Orbitals are |ψ|² probability maps: the region where the electron is likely to be found — not fixed paths; each orbital holds up to two electrons of opposite spin.",
      "Shape of s orbitals: spherical at every n (1s, 2s, 3s…) with n−1 radial nodes inside — a 3s orbital carries two internal spherical surfaces where probability is zero.",
      "p orbitals: dumbbell-shaped along one axis, three of them (pₓ, p_y, p_z) mutually perpendicular, each with one nodal plane through the nucleus — the geometry that hybridisation later uses to build sp³, sp² and sp bonds.",
    ],
  },
  "class-11/chemistry/stoichiometry/01-dalton-atomic-theory": {
    SWAP: {
      formulas: {
        "No formulas — conceptual topic.": "Dalton in numbers: the law of definite proportions as an equation — in CaCO₃, Ca:C:O = 40:12:48 by mass in EVERY sample; fixed ratios were the evidence the theory was built on.",
      },
    },
  },
  "class-11/chemistry/stoichiometry/03-avogadro-s-law-and-some-deductions-molecular-mass-and-vapour-density-molecular-mass-and-volume-o": {
    SWAP: {
      importantNotes: {
        "M = 2VD; 22.4 L at STP.": "Avogadro's deductions: molecular mass = 2 × vapour density (vs H₂), and 1 mol of any ideal gas = 22.4 L at STP — e.g. a gas with VD 22 has M = 44, matching CO₂ or C₃H₈ before any chemical test.",
      },
    },
  },
  "class-11/chemistry/stoichiometry/06-limiting-reactant-and-excess-reactant": {
    SWAP: {
      formulas: {
        "n = m / M": "Mole bridge: n = m/M — convert every reactant to moles before comparing; 28 g N₂ is 1 mol and 6 g H₂ is 3 mol, the numbers the ratio test needs.",
        "n = V / 22.4 (gas at STP)": "Gas mole bridge: n = V/22.4 L at STP — 5.6 L of H₂ is 0.25 mol; gases enter stoichiometry through volume, not mass.",
        "n = M_conc × V_L (solution)": "Solution mole bridge: n = M × V(L) — 250 mL of 0.2 M HCl carries 0.05 mol; titration stoichiometry starts here.",
        "limiting: min( n_i / coeff_i )": "Limiting test: compute n_i ÷ coefficient for each reactant — the SMALLEST quotient marks the limiting reagent; e.g. 1 mol N₂ (÷1 = 1) vs 1.5 mol H₂ (÷3 = 0.5) makes hydrogen limiting, capping NH₃ at 1 mol.",
      },
    },
  },
  "class-11/chemistry/stoichiometry/08-calculation-of-empirical-and-molecular-formula-from-composition-solving-related-numerical-proble": {
    SWAP: {
      formulas: {
        "M_r = Σ A_r": "Molecular mass = sum of atomic masses: C₆H₁₂O₆ = 6(12) + 12(1) + 6(16) = 180 u — the number that turns the empirical formula into the molecular one.",
        "M_r = 2 × vapour density (H₂ = 2)": "Molecular mass from vapour density: M = 2 × VD — a measured VD of 90 gives M = 180, which combined with the empirical formula CH₂O (30) yields n = 6 → C₆H₁₂O₆.",
      },
      importantNotes: {
        "Molecular = n × empirical.": "Molecular = n × empirical, where n = M ÷ empirical mass — empirical CH₂O (30) with M = 180 gives n = 6 (glucose); the SAME empirical formula with M = 30 would be formaldehyde, which is why the molecular step is never optional.",
      },
    },
  },
};

export const ALIASES = {
  "class-11/chemistry/foundation-and-fundamentals/01-introduction-importance-chemistry": "class-11/chemistry/foundation-and-fundamentals/01-general-introduction-and-importance-of-chemistry",
};
