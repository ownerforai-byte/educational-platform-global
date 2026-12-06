// Chemistry label/formula enrichment — aromatics, atomic structure, bio-inorganic, bonding, equilibrium.

const NITRATION_EX = "Nitration of benzene: C₆H₆ + conc. HNO₃ —conc. H₂SO₄, 50 °C→ C₆H₅NO₂ + H₂O — the –NO₂ group enters by electrophilic substitution, never addition, because substitution preserves the aromatic ring's stability.";

export const RECORDS = {
  "class-11/chemistry/applied-chemistry/01-chemical-industry": {
    SWAP: {
      examples: {
        "Polyethylene: [-CH₂-CH₂-]n": "Polyethylene — the addition polymer of ethene, [-CH₂-CH₂-]n; low-density (branched, high pressure) for films and bags, high-density (linear, Ziegler–Natta catalysis) for pipes and crates.",
      },
    },
  },
  "class-11/chemistry/aromatic-hydrocarbons/01-aromatic-compounds": {
    SWAP: {
      examples: {
        "Nitration: C₆H₆ + HNO₃ → C₆H₅NO₂": NITRATION_EX,
        "Toluene → TNT": "Toluene → TNT: exhaustive nitration of toluene (methylbenzene) with mixed acid gives 2,4,6-trinitrotoluene — the methyl group activates the ring, so nitration proceeds faster than on benzene itself.",
      },
    },
  },
  "class-11/chemistry/aromatic-hydrocarbons/02-benzene": {
    T: [
      "Explain the Kekulé-vs-resonance evidence — benzene's three C=C would decolourise bromine water and permanganate, but it does not; all six C–C bonds measure 139 pm (between single 154 and double 134 pm) — draw the hexagon with the delocalised π ring and state the heat of hydrogenation shortfall (−152 kJ expected vs −208 kJ observed for cyclohexatriene, so resonance stabilises benzene by ~150 kJ).",
    ],
    KP: [
      "Benzene's six C–C bonds are all identical at 139 pm — halfway between a single (154 pm) and a double (134 pm) bond — proof that the π electrons are delocalised over the ring, not held in three localised double bonds.",
    ],
    SWAP: {
      examples: {
        "Nitration: C₆H₆ + HNO₃ → C₆H₅NO₂": NITRATION_EX,
        "Toluene → TNT": "Toluene → TNT: exhaustive nitration of toluene gives 2,4,6-trinitrotoluene; the methyl group donates electron density, so each nitration proceeds faster than on benzene.",
      },
      examShortTricks: {
        "Recall the formula for Benzene.": "Benzene is C₆H₆ — one ring, six carbons, degree of unsaturation 4 (one ring + three 'double-bond equivalents'); its chemistry is substitution, not addition, and every NEB question about its reactions hinges on that.",
      },
      importantStatements: {
        "Key statement for 02 benzene.": "Benzene's extraordinary stability comes from aromaticity: six sp² carbons hold six π electrons in three delocalised molecular orbitals — 4n+2 (n=1) by Hückel's rule — so the ring survives reactions that would destroy an ordinary triene.",
      },
    },
  },
  "class-11/chemistry/aromatic-hydrocarbons/02-kekule-structure-of-benzene-resonance-and-isomerism-in-benzene": {
    SWAP: {
      examples: {
        "Nitration: C₆H₆ + HNO₃ → C₆H₅NO₂": NITRATION_EX,
        "Toluene → TNT": "Toluene → TNT: exhaustive nitration of toluene gives 2,4,6-trinitrotoluene — the methyl group activates the ring toward further substitution.",
      },
    },
  },
  "class-11/chemistry/aromatic-hydrocarbons/03-preparation-properties-and-uses-of-benzene": {
    SWAP: {
      examples: {
        "Nitration: C₆H₆ + HNO₃ → C₆H₅NO₂": NITRATION_EX,
        "Toluene → TNT": "Toluene → TNT: exhaustive nitration of toluene gives 2,4,6-trinitrotoluene, the high explosive — ring activation by –CH₃ makes the third nitration still feasible.",
      },
    },
  },
  "class-11/chemistry/atomic-structure/02-postulates-of-bohr-s-atomic-model-and-its-application": {
    KP: [
      "In a Bohr orbit the electron's kinetic energy is −E and potential energy is 2E (so PE = −2KE), and the ionisation energy from level n is 13.6·Z²/n² eV — for hydrogen's ground state, exactly 13.6 eV.",
    ],
    SWAP: {
      formulas: {
        "Eₙ = -13.6·Z²/n² eV (total energy)": "Bohr energy: Eₙ = −13.6·Z²/n² eV — negative because the electron is bound; e.g. H in n = 2 sits at −3.4 eV, so ionising it from there needs only 3.4 eV.",
      },
      importantNotes: {
        "mvr = nh/2π.": "Angular momentum is quantised: mvr = nh/2π (n = 1, 2, 3…) — Bohr's ad hoc postulate, later derived from de Broglie's standing-wave condition 2πr = nλ.",
      },
    },
  },
  "class-11/chemistry/atomic-structure/03-spectrum-of-hydrogen-atom": {
    SWAP: {
      formulas: {
        "E (eV) = 13.6(1/n_f² - 1/nᵢ²)": "Hydrogen line energy: ΔE = 13.6(1/n_f² − 1/nᵢ²) eV — e.g. the Balmer Hα line (3→2) emits 1.89 eV, λ ≈ 656 nm, the red line every emission-tube spectrum shows.",
        "E (J) = hc/λ = hcR(1/n_f² - 1/nᵢ²)": "Rydberg form: 1/λ = R(1/n_f² − 1/nᵢ²) with R = 1.097 × 10⁷ m⁻¹ — the same transition expressed as a wavelength, which is what the spectrometer actually measures.",
      },
      importantNotes: {
        "Lyman: to n=1 (UV).": "Series names encode the final level: Lyman ends at n = 1 (all UV, seen by vacuum instruments), Balmer at n = 2 (visible — Hα 656 nm red, Hβ 486 nm blue-green), Paschen at n = 3 (infrared).",
        "Balmer: to n=2 (visible).": "Balmer transitions land on n = 2 from n = 3, 4, 5… and are the only hydrogen series in the visible region — the reason classroom discharge tubes look pink-red.",
      },
    },
  },
  "class-11/chemistry/atomic-structure/04-defects-of-bohr-s-theory": {
    SWAP: {
      formulas: {
        "λ = h/p (de Broglie wavelength)": "de Broglie wavelength: λ = h/p = h/mv — for an electron accelerated through 100 V, λ ≈ 0.123 nm, comparable to atomic spacings, which is why electrons diffract like waves where classical particles would not.",
      },
    },
  },
  "class-11/chemistry/atomic-structure/05-elementary-idea-of-quantum-mechanical-model-de-broglie-s-wave-equation": {
    SWAP: {
      examples: {
        "Electron at 100 V: λ = 0.123 nm.": "Electron accelerated through 100 V: λ = h/√(2meV) = 6.63×10⁻³⁴/√(2×9.1×10⁻³¹×1.6×10⁻¹⁷×100²) ≈ 0.123 nm — the same order as atomic spacings, so electron diffraction probes crystal structure; a cricket ball at 40 m/s has λ ≈ 10⁻³⁴ m, utterly unobservable.",
      },
      formulas: {
        "Phase velocity: v_p = ω/k = E/p": "Matter-wave relations: E = hν and p = h/λ link particle properties to wave properties; a 100 V electron's λ ≈ 0.123 nm is measurable by diffraction, which is the experimental proof of de Broglie's postulate.",
      },
      importantNotes: {
        "|ψ|² = probability density.": "|ψ|² is the probability density: the chance of finding the electron in a small volume is |ψ|²·dV — the orbital is not a path but a probability map.",
        "Four quantum numbers per electron.": "Four quantum numbers label each electron: n (shell), l (subshell shape), m_l (orientation), m_s (±½ spin) — no two electrons in one atom share all four (Pauli exclusion).",
      },
    },
  },
  "class-11/chemistry/atomic-structure/06-heisenberg-s-uncertainty-principle-and-concept-of-probability": {
    SWAP: {
      formulas: {
        "ΔE·Δt ≥ h/4π = ħ/2 (energy-time)": "Energy–time uncertainty: ΔE·Δt ≥ h/4π — an excited state lasting 10⁻⁸ s has a minimum energy width ΔE ≈ 10⁻⁷ eV, which is exactly why spectral lines have natural width instead of being infinitely sharp.",
      },
      importantNotes: {
        "Δx·Δp ≥ h/4π.": "Position–momentum uncertainty: Δx·Δp ≥ h/4π — confining an electron to a 0.1 nm atom forces a momentum spread of ~10⁻²⁴ kg·m/s, so Bohr's exact orbits are impossible in principle; the result is the probability picture of the quantum-mechanical model.",
      },
    },
  },
  "class-11/chemistry/atomic-structure/08-orbitals-and-shape-of-s-and-p-orbitals-only": {
    SWAP: {
      formulas: {
        "Radial nodes = n - l - 1": "Radial (spherical) nodes = n − l − 1: a 3p orbital (n=3, l=1) has one radial node — a spherical surface where the probability density falls to zero.",
        "Angular nodes = l": "Angular (planar/conical) nodes = l: a p orbital's one angular node is the nodal plane through the nucleus where |ψ|² = 0.",
        "Total nodes = n - 1": "Total nodes = radial + angular = (n − l − 1) + l = n − 1: a 3s orbital (n=3) carries two radial nodes even though it is spherical.",
        "Penetration order: s > p > d > f": "Penetration order s > p > d > f: an s electron's probability cloud reaches the nucleus, so it feels the full nuclear charge and is held lower in energy — the origin of the 4s-before-3d filling order.",
        "Diamagnetic: all paired (u = 0)": "Diamagnetism: all electrons paired gives zero net magnetic moment (Ne: 1s²2s²2p⁶); any unpaired electron (O: two in 2p) makes the substance paramagnetic and attracted into a field.",
      },
      importantNotes: {
        "s — spherical; p — dumbbell × 3.": "Shapes: every s orbital is a sphere; every p orbital is a dumbbell along one axis, and the three p orbitals (pₓ, p_y, p_z) lie mutually perpendicular — the geometry that later becomes sp³, sp² and sp hybridisation.",
      },
    },
  },
  "class-11/chemistry/bio-inorganic-chemistry/01-bio-inorganic-intro": {
    SWAP: {
      examples: {
        "Hemoglobin: heme group with Fe": "Haemoglobin: an Fe²⁺ held in the porphyrin heme ring binds O₂ reversibly — one Fe per subunit, four subunits per molecule; swap Fe for CO and the binding is 200× stronger, which is why carbon monoxide poisons.",
        "Vitamin B₁₂: Co-containing": "Vitamin B₁₂ (cyanocobalamin): the only biomolecule with a cobalt–carbon bond; Co³⁺ sits in a corrin ring and the deficiency shows as pernicious anaemia.",
      },
    },
  },
  "class-11/chemistry/bio-inorganic-chemistry/02-metal-ions-biological-systems": {
    SWAP: {
      examples: {
        "Hemoglobin: heme group with Fe": "Haemoglobin's Fe²⁺ binds O₂ reversibly in the heme pocket; oxidation to Fe³⁺ (methaemoglobin) destroys the binding — the metal's oxidation state is the function.",
        "Vitamin B₁₂: Co-containing": "Vitamin B₁₂'s cobalt centre performs methyl transfers in enzyme reactions; without dietary Co the haematopoietic system fails — a metal ion as a vitamin.",
      },
    },
  },
  "class-11/chemistry/chemical-bonding-and-shapes-of-molecules/01-ionic-covalent-bond": {
    SWAP: {
      examples: {
        "H₂O: bent, 104.5°": "Water is bent at 104.5°: two O–H bond pairs plus two lone pairs — the lone pairs repel more, compressing the angle below the ideal 109.5°; the shape is why water is polar and dissolves salts.",
        "CH₄: tetrahedral, 109.5°": "Methane is a perfect tetrahedron: four identical C–H bond pairs, no lone pairs, angles exactly 109.5° — the geometry VSEPR predicts for AX₄.",
        "NH₃: pyramidal, 107°": "Ammonia is pyramidal at 107°: three N–H bonds plus one lone pair squeeze the bond angles slightly below tetrahedral — the lone pair is also why NH₃ is a base.",
      },
    },
  },
  "class-11/chemistry/chemical-bonding-and-shapes-of-molecules/02-vsepr-theory": {
    T: [
      "Apply VSEPR to three molecules and tabulate: CH₄ (AX₄, tetrahedral, 109.5°), NH₃ (AX₃E, pyramidal, 107°), H₂O (AX₂E₂, bent, 104.5°) — then explain the angle shrinkage by lone-pair–bond-pair repulsion outdoing bond-pair–bond-pair repulsion.",
    ],
    KP: [
      "VSEPR counts electron domains around the central atom and spreads them maximally apart; lone pairs repel more strongly than bond pairs, bending shapes and shrinking angles in the order LP–LP > LP–BP > BP–BP.",
    ],
    SWAP: {
      examples: {
        "H₂O: bent, 104.5°": "Water (AX₂E₂): four electron domains in tetrahedral arrangement, but two are lone pairs — the molecular shape is bent at 104.5°, and each extra lone pair compresses the angle further.",
        "CH₄: tetrahedral, 109.5°": "Methane (AX₄): four bond pairs, no lone pairs — the ideal tetrahedron with 109.5° angles; it is the reference geometry every departure is measured against.",
        "NH₃: pyramidal, 107°": "Ammonia (AX₃E): one lone pair pushes the three N–H bonds down to a pyramid with 107° angles — between methane's 109.5° and water's 104.5°, exactly as one lone pair should.",
      },
      importantStatements: {
        "Key statement for 02 vsepr theory.": "VSEPR treats a molecule's shape as the geometry that keeps electron domains — bonding pairs and lone pairs alike — as far apart as possible, with lone pairs occupying more space than bond pairs.",
      },
    },
  },
  "class-11/chemistry/chemical-bonding-and-shapes-of-molecules/03-covalent-bond-and-coordinate-covalent-bond-and-properties-of-covalent-compounds": {
    SWAP: {
      examples: {
        "H₂O: sp³, 2BP+2LP → bent": "Water: the O is sp³ hybridised with two bond pairs and two lone pairs — the geometry is bent (104.5°), and the two lone pairs make it both a Lewis base and hydrogen-bond donor.",
        "CO₂: sp, 2BP+0LP → linear": "Carbon dioxide: carbon is sp hybridised with two double bonds and no lone pairs — linear (180°), non-polar overall because the two polar C=O bonds cancel.",
      },
    },
  },
  "class-11/chemistry/chemical-bonding-and-shapes-of-molecules/03-hybridization": {
    KP: [
      "Hybridisation mixes atomic orbitals of one atom into equivalent hybrids: sp³ (tetrahedral, 109.5°, e.g. CH₄), sp² (trigonal planar, 120°, e.g. C₂H₄), sp (linear, 180°, e.g. C₂H₂) — count σ bonds plus lone pairs to assign it.",
    ],
    SWAP: {
      examples: {
        "H₂O: bent, 104.5°": "Water's oxygen is sp³ hybridised — four hybrids, two holding lone pairs — giving the bent 104.5° geometry; the hybrids' s-character also explains oxygen's high electronegativity effect on the O–H bond.",
        "CH₄: tetrahedral, 109.5°": "Methane's carbon is sp³ hybridised: one 2s and three 2p orbitals blend into four equivalent hybrids pointing to tetrahedron corners at 109.5° — identical C–H bond energies prove the hybrids really are equivalent.",
        "NH₃: pyramidal, 107°": "Ammonia's nitrogen is sp³ hybridised with one lone pair in a hybrid — pyramidal 107°, and the lone-pair hybrid is why NH₃ donates that pair so readily as a base.",
      },
    },
  },
  "class-11/chemistry/chemical-bonding-and-shapes-of-molecules/04-molecular-orbital-theory": {
    SWAP: {
      examples: {
        "H₂O: bent, 104.5°": "MOT beyond diatomics: water's bent shape and two lone pairs arise from localised O–H bonding MOs — but MOT's real power is paramagnetism, e.g. O₂'s two unpaired electrons in π* orbitals, which valence-bond theory cannot explain.",
        "CH₄: tetrahedral, 109.5°": "In MOT terms methane's four C–H bonds form delocalised MOs spanning the whole tetrahedron — the picture is equivalent to four sp³ hybrids but explains the identical ionisation behaviour of all four H atoms.",
        "NH₃: pyramidal, 107°": "Ammonia's lone pair occupies a non-bonding MO — its high energy explains why NH₃ is a good electron-pair donor and why its first ionisation removes that lone-pair electron.",
      },
    },
  },
  "class-11/chemistry/chemical-bonding-and-shapes-of-molecules/05-resonance": {
    T: [
      "Draw the three resonance contributors of the carbonate ion (CO₃²⁻) — two single C–O bonds and one C=O in each structure, the negative charge rotating — then state that all three C–O bonds measure identical 129 pm, between single (143 pm) and double (120 pm), proving the real structure is the resonance hybrid, not any one drawing.",
    ],
  },
  "class-11/chemistry/chemical-equilibrium/01-dynamic-equilibrium": {
    SWAP: {
      formulas: {
        "Kc = [Products]/[Reactants]": "Equilibrium constant: Kc = [C]^c[D]^d / [A]^a[B]^b for aA + bB ⇌ cC + dD — e.g. for N₂ + 3H₂ ⇌ 2NH₃, Kc = [NH₃]²/[N₂][H₂]³; only gases and solutes appear, pure solids and liquids are omitted.",
        "Kp = Kc(RT)^Δn": "Kp = Kc(RT)^Δn where Δn = moles of gaseous products − reactants; e.g. N₂ + 3H₂ ⇌ 2NH₃ has Δn = −2, so Kp = Kc(RT)⁻².",
        "pH = -log[H⁺]": "pH = −log[H⁺] — a water-splashed hand at pH 5.6 vs soap at pH 10 is a 10⁴·⁴ fold H⁺ difference; each pH unit is a tenfold change, which is why pH 2 acid and pH 4 acid are NOT 'twice as strong'.",
        "Ka × Kb = Kw": "Ka × Kb = Kw = 1.0 × 10⁻¹⁴ (25 °C) for a conjugate acid–base pair — strong acid ⇒ negligibly weak conjugate base, which is why Cl⁻ does not hydrolyse but CH₃COO⁻ does.",
      },
    },
  },
  "class-11/chemistry/chemical-equilibrium/02-law-mass-action": {
    KP: [
      "The law of mass action (Guldberg–Waage): at equilibrium the rate of the forward reaction equals the rate of the reverse, so the ratio [C]^c[D]^d/[A]^a[B]^b is a constant (Kc) fixed by temperature alone.",
    ],
    SWAP: {
      formulas: {
        "Kc = [Products]/[Reactants]": "Kc expression: for CaCO₃(s) ⇌ CaO(s) + CO₂(g), Kc = [CO₂] only — the solids drop out, which is why heating limestone in a closed vessel reaches equilibrium at one fixed CO₂ pressure.",
        "Kp = Kc(RT)^Δn": "Kp = Kc(RT)^Δn: for H₂ + I₂ ⇌ 2HI, Δn = 0, so Kp = Kc numerically — a quick exam check that costs one line.",
        "pH = -log[H⁺]": "pH = −log[H⁺]: 0.01 M HCl gives [H⁺] = 10⁻², pH = 2 — the log scale turns a 10⁻² concentration into a readable 2.",
        "Ka × Kb = Kw": "Ka × Kb = Kw: for acetic acid (Ka = 1.8 × 10⁻⁵) the acetate ion has Kb = Kw/Ka = 5.6 × 10⁻¹⁰ — a weak base, exactly as the weak-acid parent demands.",
      },
    },
  },
  "class-11/chemistry/chemical-equilibrium/03-le-chateliers-principle": {
    SWAP: {
      formulas: {
        "Kc = [Products]/[Reactants]": "Kc is temperature's property alone: for N₂ + 3H₂ ⇌ 2NH₃, Kc = [NH₃]²/[N₂][H₂]³ — Le Chatelier shifts the position, but only changing T shifts the constant itself.",
        "Kp = Kc(RT)^Δn": "Kp = Kc(RT)^Δn — for the ammonia synthesis Δn = −2; compressing the mixture shifts equilibrium toward fewer moles (NH₃), the industrial reason for 200 atm.",
        "pH = -log[H⁺]": "pH = −log[H⁺]: adding acid to pure water at pH 7 pushes [H⁺] up and the reading falls — the scale is inverse, which surprises every first-time titration student.",
        "Ka × Kb = Kw": "Ka × Kb = Kw: adding common ion CH₃COO⁻ to acetic acid suppresses dissociation — the buffer's mathematical backbone, since Ka stays fixed while [H⁺] readjusts.",
      },
    },
  },
};

export const ALIASES = {
  "class-11/chemistry/chemical-equilibrium/05-le-chatlier-s-principle": "class-11/chemistry/chemical-equilibrium/03-le-chateliers-principle",
};
