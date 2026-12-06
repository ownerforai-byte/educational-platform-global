// Chemistry label/formula enrichment — periodic classification, fundamentals, stoichiometry, organic basics, manufactures, redox, states of matter.

export const RECORDS = {
  "class-11/chemistry/classification-of-elements/01-modern-periodic-law": {
    SWAP: {
      examples: {
        "Group 1: alkali metals (Li, Na, K)": "Periodic law in action: Group 1 (Li, Na, K) all lose one electron to form +1 ions with low IE, while Group 17 (F, Cl, Br) all gain one — same outer configuration, same chemistry, which IS the periodic law.",
        "Group 17: halogens (F, Cl, Br)": "A property that runs across a period: Na (metal, basic oxide), Al (amphoteric oxide), Cl (non-metal, acidic oxide) — metallic character fades left to right as nuclear charge pulls electrons in.",
      },
    },
  },
  "class-11/chemistry/classification-of-elements/02-periodic-trends": {
    KP: [
      "Periodic trends in one line each: atomic radius falls left→right (rising Z_eff) and rises down a group (new shells); IE and electronegativity mirror the radius; metallic character runs opposite to both.",
    ],
    SWAP: {
      examples: {
        "Group 1: alkali metals (Li, Na, K)": "Radius trend measured: Li 152 pm → Na 186 pm → K 227 pm down the group, but Na 186 pm → Mg 160 pm → Al 143 pm across the period — down grows, across shrinks.",
        "Group 17: halogens (F, Cl, Br)": "IE trend measured: first ionisation energies rise across period 2 (Li 520 → Ne 2,080 kJ/mol) with dips at Be→B and N→O — the dips are the exam-favourite exceptions.",
      },
    },
  },
  "class-11/chemistry/classification-of-elements-and-periodic-table/02-classification-of-elements-into-different-groups-periods-and-blocks": {
    SWAP: {
      importantNotes: {
        "Four blocks: s, p, d, f.": "Four blocks by the orbital being filled: s-block (Groups 1–2), p-block (Groups 13–18), d-block (transition metals, 3d–5d), f-block (lanthanoids/actinoids) — the block tells you the outer electron configuration at a glance.",
      },
    },
  },
  "class-11/chemistry/classification-of-elements-and-periodic-table/03-iupac-classification-of-elements": {
    SWAP: {
      importantNotes: {
        "Four blocks: s, p, d, f.": "IUPAC group numbering 1–18 runs across the whole table including the d-block — e.g. Fe is Group 8, not 'VIII B'; the modern numbering removes the old A/B ambiguity.",
      },
    },
  },
  "class-11/chemistry/classification-of-elements-and-periodic-table/05-periodic-trend-and-periodicity": {
    KP: [
      "Atomic radius falls left→right across a period (Z_eff rises, shells unchanged: Na 186 → Cl 99 pm) and rises down a group (new shells added: Li 152 → Cs 262 pm).",
      "Ionic radius: cations shrink below the parent atom (Na 186 → Na⁺ 102 pm) because a shell is lost; anions expand (Cl 99 → Cl⁻ 181 pm) from added repulsion.",
      "Ionisation energy rises across a period (harder to strip a tightly-held electron) and falls down a group (outer electron farther out) — with Be→B and N→O dips from subshell structure.",
      "Electron affinity is most negative for halogens (Cl −349 kJ/mol) and rises across a period; Group 18 shows near-zero values because their octets are already full.",
      "Electronegativity rises across and falls down (F 3.98 highest, Cs 0.79 lowest) — it decides bond polarity: ΔEN > 1.7 is ionic territory.",
      "Metallic character falls left→right and rises down: Cs gives up electrons to any oxidant, F takes from any reductant — the two extremes of the same trend.",
    ],
  },
  "class-11/chemistry/foundation-and-fundamentals/01-general-introduction-and-importance-of-chemistry": {
    SWAP: {
      examples: {
        "Water: H₂O (compound)": "Compound vs mixture by example: water (H₂O) boils at exactly 100 °C everywhere — a compound's fixed composition — while saltwater boils higher the saltier it gets — a mixture's variable composition.",
        "Air: mixture of N₂, O₂, etc.": "Air as mixture proof: fractional distillation of liquid air yields 78 % N₂ and 21 % O₂ in the same ratio anywhere on Earth, with no fixed formula — mixtures keep their components' properties.",
      },
    },
  },
  "class-11/chemistry/foundation-and-fundamentals/01-general-introduction-of-chemistry": {
    SWAP: {
      formulas: {
        "No formulas — conceptual topic.": "Mass conservation in every reaction: Σm(reactants) = Σm(products) — e.g. 2 g H₂ + 16 g O₂ → 18 g H₂O, nothing gained or lost; the law that makes all stoichiometry possible.",
      },
    },
  },
  "class-11/chemistry/foundation-and-fundamentals/02-basic-concepts-atoms-molecules-relative-masses-and-formulae": {
    SWAP: {
      examples: {
        "Water: H₂O (compound)": "Formula reading: H₂O says two H atoms bonded to one O; CO₂ says one C to two O — subscripts count atoms, and a missing subscript (NaCl) means 1:1.",
        "Air: mixture of N₂, O₂, etc.": "Molecule vs mixture: N₂ and O₂ are molecules (fixed internal bonding); air is a mixture of those molecules in variable proportion — the distinction sits between chemical bond and physical mixing.",
      },
    },
  },
  "class-11/chemistry/foundation-and-fundamentals/02-importance-and-scope-of-chemistry": {
    SWAP: {
      formulas: {
        "No formulas — conceptual topic.": "Chemistry's scope in one equation class: C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + energy — respiration, combustion and the carbon cycle all ride on the same balanced equation.",
      },
    },
  },
  "class-11/chemistry/foundation-and-fundamentals/03-basic-concepts-of-chemistry-atoms-molecules-relative-masses-of-atoms-and-molecules-atomic-mass-unit-amu-radicals-molecular-formula-empirical-formula": {
    SWAP: {
      formulas: {
        "n = m / M": "Mole from mass: n = m/M — e.g. 9 g of water (M = 18 g/mol) is 0.5 mol, containing 3 × 10²³ molecules.",
        "n = V / 22.4 (g at STP)": "Mole from gas volume: n = V/22.4 L at STP — e.g. 11.2 L of any ideal gas at STP is 0.5 mol, whatever the gas is (Avogadro's law at work).",
        "n = N / Nₐ": "Mole from particle count: n = N/Nₐ with Nₐ = 6.022 × 10²³ — 12.044 × 10²³ CO₂ molecules are exactly 2 mol.",
        "M_r = Σ A_r": "Molecular mass = sum of atomic masses: H₂SO₄ = 2(1) + 32 + 4(16) = 98 u — the arithmetic behind every molarity calculation.",
        "M_r = 2 × vapour density (H₂ = 2)": "Vapour density relation: molecular mass = 2 × VD (relative to H₂) — a gas with VD 22 has M = 44, identifying it as CO₂ or C₃H₈ before any test.",
      },
      importantNotes: {
        "amu = 1/12 mass of C-12.": "One amu (u) = 1/12 the mass of a C-12 atom = 1.66 × 10⁻²⁴ g — C-12 was chosen as the standard so atomic masses come out near whole numbers.",
      },
    },
  },
  "class-11/chemistry/foundation-and-fundamentals/03-percentage-composition": {
    SWAP: {
      examples: {
        "Water: H₂O (compound)": "Percentage composition worked: in H₂O, %H = (2×1)/18 × 100 = 11.1 %, %O = 88.9 % — every 18 g of water carries 2 g of hydrogen, the arithmetic fertiliser bags and ore grades are built on.",
        "Air: mixture of N₂, O₂, etc.": "Air's composition is volume-percent, not mass: 78 % N₂ by volume but only ~75 % by mass — a reminder that gas percentages are counted in moles, not grams.",
      },
    },
  },
  "class-11/chemistry/fundamental-principles-organic/01-iupac-nomenclature": {
    SWAP: {
      examples: {
        "Benzene: resonance stabilization": "IUPAC naming worked: CH₃–CH₂–OH is ethanol (ethan- + -ol, functional group suffix), CH₃–COOH is ethanoic acid, and CH₃–CH=CH₂ is propene — longest chain, lowest locants, suffix for the senior group.",
      },
    },
  },
  "class-11/chemistry/fundamental-principles-organic/02-isomerism": {
    T: [
      "Draw all three structural isomers of C₅H₁₂ (pentane, 2-methylbutane, 2,2-dimethylpropane), name each by IUPAC rules, and note the boiling-point fall (36 → 28 → 9.5 °C) as branching increases — shape changes physical properties while the formula stays constant.",
    ],
    KP: [
      "Isomers share a molecular formula but differ in structure: chain (butane vs isobutane), position (1- vs 2-bromopropane) and functional (ethanol vs dimethyl ether) — same atoms, different properties.",
    ],
    SWAP: {
      examples: {
        "Benzene: resonance stabilization": "Functional isomerism: ethanol (CH₃CH₂OH, liquid, reacts with Na) and dimethyl ether (CH₃OCH₃, gas, inert to Na) — C₂H₆O both, utterly different compounds.",
      },
      importantStatements: {
        "Key statement for 02 isomerism.": "Isomerism proves molecular formula alone does not determine properties — connectivity does; every isomer has its own melting point, reactivity and often its own biological activity.",
      },
    },
  },
  "class-11/chemistry/fundamental-principles-organic/03-reaction-mechanism": {
    SWAP: {
      examples: {
        "Benzene: resonance stabilization": "Mechanism in action: CH₃Br + OH⁻ → CH₃OH + Br⁻ proceeds in one concerted backside step (SN2, inversion) while (CH₃)₃CBr goes through a carbocation first (SN1) — the substrate decides the mechanism.",
      },
    },
  },
  "class-11/chemistry/fundamental-principles-organic/04-inductive-effect": {
    SWAP: {
      examples: {
        "Benzene: resonance stabilization": "Inductive effect measured: trichloroacetic acid (pKa 0.7) is 10,000× stronger than acetic acid (pKa 4.76) — three –I chlorine groups pull electron density through σ bonds, weakening the O–H.",
      },
    },
  },
  "class-11/chemistry/fundamental-principles-organic/05-resonance-effect": {
    SWAP: {
      examples: {
        "Benzene: resonance stabilization": "Resonance effect measured: phenol (pKa 10) is a million times more acidic than cyclohexanol (pKa 16) — the phenoxide anion delocalises its negative charge into the ring, which no σ-inductive effect can match.",
      },
    },
  },
  "class-11/chemistry/hydrocarbons/01-alkanes": {
    T: [
      "Write the two alkane preparation routes with equations: decarboxylation (CH₃COONa + NaOH —CaO, Δ→ CH₄ + Na₂CO₃) and Wurtz reaction (2CH₃Br + 2Na → CH₃CH₃ + 2NaBr, dry ether) — then note Wurtz's limitation: mixed alkyl halides give all three possible alkanes, useless for unsymmetrical products.",
    ],
  },
  "class-11/chemistry/hydrocarbons/02-alkenes": {
    T: [
      "Write alkene preparation by dehydration: CH₃CH₂OH —conc. H₂SO₄, 170 °C→ CH₂=CH₂ + H₂O, and dehydrohalogenation (CH₃CH₂Br + alc. KOH → CH₂=CH₂ + KBr + H₂O) — then state Markovnikov's rule with the propene + HBr example (2-bromopropane major, via the more stable secondary carbocation).",
    ],
  },
  "class-11/chemistry/hydrocarbons/03-alkynes": {
    T: [
      "Write alkyne preparation from calcium carbide (CaC₂ + 2H₂O → C₂H₂ + Ca(OH)₂ — the lamp-carbide reaction) and show the acidic character test: HC≡CH + 2[Ag(NH₃)₂]⁺ → Ag₂C₂↓ (white precipitate) — terminal alkynes only, a diagnostic that distinguishes them from internal ones.",
    ],
  },
  "class-11/chemistry/modern-chemical-manufactures/01-modern-chemical-manufactures": {
    SWAP: {
      examples: {
        "Sulfuric acid: Contact process": "Sulphuric acid by the Contact process: S + O₂ → SO₂, then 2SO₂ + O₂ ⇌ 2SO₃ over V₂O₅ at 450 °C and 2 atm, absorbed into H₂SO₄ (never water) — the chemical whose consumption once indexed a nation's industrial output.",
      },
    },
  },
  "class-11/chemistry/modern-manufactures/01-hber-process": {
    T: [
      "Describe the Haber process with conditions and reasons: N₂ + 3H₂ ⇌ 2NH₃, ΔH = −92 kJ — 450 °C (compromise between rate and the exothermic equilibrium), 200 atm (favours fewer gas moles), Fe catalyst with K₂O/Al₂O₃ promoters (rate), and recycling unreacted gas — four conditions, four justifications.",
    ],
    KP: [
      "The Haber process is a Le Chatelier showcase: exothermic equilibrium shifted right by pressure, compromised on temperature, catalysed for rate — and it fixes the nitrogen that feeds half the world.",
    ],
    SWAP: {
      examples: {
        "Portland cement: Ca₃SiO₅, Ca₂SiO₄": "Haber's product at work: NH₃ → urea and ammonium sulphate fertilisers; without the 150-million-tonne annual ammonia output, conventional farming could not feed the current population.",
        "Soda-lime glass: SiO₂, Na₂O, CaO": "Haber's by-product logic: the H₂ feed comes from methane steam reforming (CH₄ + H₂O → CO + 3H₂), and the N₂ from liquefied air — the process is an exercise in sourcing two unreactive gases cheaply.",
      },
      importantStatements: {
        "Key statement for 01 hber process.": "The Haber process balances three opposing demands — fast rate (high T), high yield (low T, high P) and cost (moderate conditions with catalyst) — the template for every industrial equilibrium since.",
      },
    },
  },
  "class-11/chemistry/modern-manufactures/02-contact-process": {
    KP: [
      "The Contact process makes H₂SO₄: burn sulphur to SO₂, oxidise to SO₃ over V₂O₅ at 450 °C/2 atm, absorb in 98 % H₂SO₄ to give oleum — the exothermic 2SO₂ + O₂ ⇌ 2SO₃ step is the Le Chatelier heart of the plant.",
    ],
    SWAP: {
      examples: {
        "Portland cement: Ca₃SiO₅, Ca₂SiO₄": "Sulphuric acid's uses span the syllabus: fertiliser (superphosphate), car batteries, steel pickling and the dehydration demos — hence 'king of chemicals'.",
        "Soda-lime glass: SiO₂, Na₂O, CaO": "Contact process details that earn marks: absorbing SO₃ directly in water fogs the acid mist — the plant dissolves it in 98 % acid instead, an engineering answer to a chemistry problem.",
      },
    },
  },
  "class-11/chemistry/modern-manufactures/03-solvay-process": {
    KP: [
      "The Solvay process makes Na₂CO₃ from brine and limestone: NH₃ + CO₂ + H₂O + NaCl → NaHCO₃ precipitate → heated to Na₂CO₃, with NH₃ recovered from the mother liquor — the ammonia is a catalyst-like recycler, not a raw material.",
    ],
    SWAP: {
      examples: {
        "Portland cement: Ca₃SiO₅, Ca₂SiO₄": "Solvay economics: the only inputs consumed are NaCl and CaCO₃ (CaCO₃ → CaO + CO₂ feeds the carbonation tower); every NH₃ loop closes, which is why the process displaced all earlier soda routes.",
        "Soda-lime glass: SiO₂, Na₂O, CaO": "Soda ash outlets: Na₂CO₃ from Solvay feeds glass-making (with SiO₂ and CaO), soap, paper and water softening — one process, four industries.",
      },
    },
  },
  "class-11/chemistry/oxidation-and-reduction/04-electrolysis-qualitative-and-quantitative-aspect": {
    SWAP: {
      examples: {
        "Zn|Zn²⁺||Cu²⁺|Cu: E°=+1.10V": "Daniell cell quantified: Zn|Zn²⁺||Cu²⁺|Cu gives E°cell = 0.34 − (−0.76) = +1.10 V, and two electrons per zinc atom means 65.4 g of zinc dissolving delivers 2 F of charge — stoichiometry and voltage in one cell.",
      },
      formulas: {
        "E°cell = E°cathode - E°anode": "Cell potential: E°cell = E°cathode − E°anode — for Daniell, 0.34 − (−0.76) = +1.10 V; positive means the cell pushes electrons spontaneously.",
        "Q = It": "Charge from current: Q = I·t — 0.5 A for 2 hours is 3,600 C, or 3,600/96,500 ≈ 0.037 F of electrons.",
        "m = ZIt (Faraday's first law)": "Faraday's first law: m = ZIt, where Z = M/nF — for copper (M = 63.5, n = 2), 1 F deposits 31.75 g; electroplating thickness is this equation with a stopwatch.",
      },
    },
  },
  "class-11/chemistry/oxidation-reduction/01-redox-concepts": {
    KP: [
      "Redox is electron bookkeeping: oxidation is loss (OIL), reduction is gain (RIG); the oxidising agent itself gets reduced — in Zn + Cu²⁺ → Zn²⁺ + Cu, Cu²⁺ is the oxidising agent even though zinc is the metal being 'oxidised'.",
    ],
  },
  "class-11/chemistry/oxidation-reduction/02-balancing-redox": {
    KP: [
      "Balancing by ion-electron method: split into half-reactions, balance O with H₂O and H with H⁺, balance charge with electrons, then add so electrons cancel — in MnO₄⁻ + Fe²⁺, one MnO₄⁻ consumes exactly 5 Fe²⁺ (Mn +7 → +2 takes 5 electrons).",
    ],
  },
  "class-11/chemistry/oxidation-reduction/03-electrolysis": {
    T: [
      "Explain electrolysis of molten NaCl with electrode products: Na⁺ gains an electron at the cathode (Na⁺ + e⁻ → Na, reduction), Cl⁻ loses one at the anode (2Cl⁻ → Cl₂ + 2e⁻, oxidation) — then contrast aqueous brine, where water competes and H₂ evolves at the cathode instead.",
    ],
    KP: [
      "Electrolysis reverses spontaneity: the external battery forces reduction at the cathode (−) and oxidation at the anode (+) — the opposite sign convention from galvanic cells, the single most-examined trap in the chapter.",
    ],
    SWAP: {
      importantStatements: {
        "Key statement for 03 electrolysis.": "Electrolysis obeys Faraday's laws: the mass deposited is proportional to charge passed and to equivalent weight — 1 faraday (96,500 C) deposits one mole of electrons' worth of any ion, a universal conversion constant.",
      },
    },
  },
  "class-11/chemistry/states-of-matter/02-kinetic-theory-gas": {
    KP: [
      "Kinetic theory postulates: gas molecules are point masses in constant random motion, colliding elastically; pressure is molecular bombardment, and average KE ∝ T — temperature is a measure of molecular motion, nothing else.",
      "Postulates to consequences: equal KE for equal T explains Graham's law (lighter molecules move faster at the same T), and elastic collisions explain why gases expand to fill containers without cooling.",
      "The model's failures define real gases: molecules DO attract (van der Waals 'a') and DO occupy volume ('b') — corrections that matter most at high pressure and low temperature, exactly where ideal behaviour breaks.",
    ],
    SWAP: {
      formulas: {
        "$$M=\\frac{3RT}{v_{rms}^{2}}$$": "Molar mass from speed: M = 3RT/v²rms — measuring how fast a gas streams (effusion) gives its molecular mass; the maths behind the porous-pot experiment.",
        "PV = nRT": "Ideal gas equation: PV = nRT with R = 8.314 J/K·mol — at STP it predicts 22.4 L per mole for any ideal gas, the number the whole mole concept leans on.",
        "c_rms = √(3RT/M)": "Root-mean-square speed: c_rms = √(3RT/M) — O₂ at 25 °C moves at ~482 m/s; halve the molar mass (N₂) and the speed rises only √2×, not 2×.",
        "KE_mole = 3RT/2": "Molar kinetic energy: KE = 3RT/2 for any ideal gas — at 300 K that is 3.7 kJ/mol for hydrogen and for oxygen alike; KE depends only on temperature, a core postulate.",
      },
    },
  },
  "class-11/chemistry/states-of-matter/06-ideal-gas-and-universal-gas-constant": {
    KP: [
      "Ideal gas: a gas obeying PV = nRT at all temperatures and pressures — a fiction that real gases approach at low P and high T, where molecular volume and attractions stop mattering.",
      "The ideal gas equation packs four laws: Boyle (P ∝ 1/V at constant T), Charles (V ∝ T at constant P), Avogadro (V ∝ n at constant T, P) — one equation, three experiments.",
      "Universal gas constant R = 8.314 J/K·mol = 0.0821 L·atm/K·mol — the same constant in two unit systems; pick the one that matches your pressure and volume units or the answer fails dimensional checks.",
      "R's significance: it is the work done per mole per kelvin (8.314 J) — connecting the mechanical (PV) and thermal (T) worlds, which is why it appears in kinetics, thermodynamics AND electrochemistry.",
    ],
    SWAP: {
      formulas: {
        "PV = nRT": "Ideal gas law: PV = nRT — e.g. 1 mol at 273 K and 1 atm occupies 22.4 L; rearranged, it converts any two knowns into the third unknown.",
        "c_rms = √(3RT/M)": "RMS speed via R: c_rms = √(3RT/M) — the same R that sets molar volume also sets molecular speed; 300 K gives ~515 m/s for N₂.",
        "KE_mole = 3RT/2": "Molar KE: 3RT/2 = 3.7 kJ/mol at 300 K for ANY ideal gas — identical for He and Xe, the cleanest statement of temperature's meaning.",
      },
    },
  },
  "class-11/chemistry/states-of-matter/07-liquid-crystals-and-applications": {
    KP: [
      "Liquid crystals flow like liquids but order like crystals between a melting point T₁ and a clearing point T₂; the ordered phase responds to electric fields and temperature — nematic (rods aligned), smectic (layered), cholesteric (twisted planes).",
      "Applications ride on the optical switch: LCDs twist polarised light ON/OFF under voltage (watches, screens), and cholesteric colour change makes thermometers and fever strips that read skin temperature.",
    ],
  },
  "class-11/chemistry/states-of-matter/08-efflorescent-deliquescent-and-hygroscopic-solids": {
    KP: [
      "Efflorescent solids LOSE water to air: Na₂CO₃·10H₂O crumbles to a monohydrate powder in open air — the washing-soda crystals you leave out do not survive the week.",
      "Deliquescent solids PULL water until they dissolve: CaCl₂ and NaOH turn to solution in humid air — why NaOH pellets must be weighed fast and CaCl₂ works as a drying agent.",
      "Hygroscopic solids absorb moisture without dissolving: conc. H₂SO₄ and silica gel take up water vapour but stay solid/liquid — desiccators run on this distinction.",
      "Water of crystallisation is structural: CuSO₄·5H₂O's four waters coordinate the Cu²⁺ and one hydrogen-bonds — heating to 250 °C drives them off and the blue crystal turns white powder.",
      "Crystallisation separates pure from impure: dissolve, filter hot, cool slowly — the pure crystal lattice rejects foreign molecules, the basis of every recrystallisation purification.",
      "Crystal growth is layer-by-layer at the lattice sites: slow cooling gives large crystals (few nucleation sites), fast cooling gives many small ones — the same rule that makes rock candy versus sugar frost.",
    ],
  },
  "class-11/chemistry/states-of-matter/09-unit-crystal-lattice-and-unit-cell": {
    KP: [
      "Crystal lattice = infinite array of points where each point has identical surroundings; the unit cell is the smallest repeating block — stack enough unit cells and you rebuild the whole crystal.",
      "Unit-cell efficiency by packing: simple cubic shares 8 corners (1 atom/cell), body-centred adds 1 centre (2 atoms), face-centred adds 6 faces (4 atoms) — packing efficiency rises 52 % → 68 % → 74 % in the same order.",
    ],
  },
  "class-11/chemistry/stoichiometry/01-dalton-atomic-theory": {
    SWAP: {
      formulas: {
        "n = m / M": "Dalton in numbers: his 'atoms combine in simple whole-number ratios' is n = m/M applied to H₂O — 2 g H per 16 g O, exactly a 2:1 atom ratio, the evidence his theory predicted.",
      },
    },
  },
  "class-11/chemistry/stoichiometry/01-dalton-s-atomic-theory-and-its-postulates": {
    KP: [
      "Dalton's postulates in modern form: elements are made of atoms; atoms of one element are identical in mass; compounds form from atoms in fixed whole-number ratios; atoms are rearranged, never created or destroyed, in reactions.",
      "Postulate 3 is the law of definite proportions operationalised: water is always H:O = 2:1 by atoms (11.1 % : 88.9 % by mass) from any source — a testable claim Dalton made falsifiable.",
      "Postulate 4 is the law of conservation of mass: 2 g H₂ + 16 g O₂ → 18 g H₂O, balances close to milligrams — the postulate that still anchors every stoichiometry problem.",
      "Two postulates died: atoms ARE divisible (electrons, protons, neutrons) and identical atoms are NOT all identical (isotopes, e.g. Cl-35 and Cl-37) — a theory surviving by amendment, which is how science works.",
      "Dalton's symbols (circles with dots for oxygen, hydrogen) were replaced by Berzelius's letters — a reminder that notation itself evolves when it fails to scale.",
    ],
    SWAP: {
      importantNotes: {
        "Isotopes disproved identical mass.": "Isotopes disproved the identical-mass postulate: Cl-35 and Cl-37 share chemistry but differ in weight — average atomic mass 35.5 is the isotope-weighted compromise, and the postulate survives only as 'identical chemical properties'.",
      },
    },
  },
  "class-11/chemistry/stoichiometry/03-avogadro-s-law-and-some-deductions-molecular-mass-and-vapour-density-molecular-mass-and-volume-o": {
    SWAP: {
      importantNotes: {
        "Equal volumes contain equal molecules (Avogadro).": "Avogadro's deduction chain: equal volumes of gases at the same T and P hold equal molecules (V ∝ n); hence molecular mass = 2 × vapour density, and one mole of ANY ideal gas occupies 22.4 L at STP — three results from one hypothesis.",
      },
    },
  },
  "class-11/chemistry/stoichiometry/04-mole-concept": {
    KP: [
      "One mole = 6.022 × 10²³ particles = 22.4 L of gas at STP = the molar mass in grams — three faces of the same counting unit; 1 mol of H₂O is 18 g, 18 mL of liquid, and 3 × 10²³ molecules' worth of O atoms plus 6 × 10²³ of H.",
      "Mole conversions run through n = m/M, n = V/22.4 (STP gases) and n = N/Nₐ — pick the bridge the question gives you; 9 g H₂O → 0.5 mol → 3 × 10²³ molecules → 1 g H atoms, all in two lines.",
      "Stoichiometry is mole algebra: balance the equation, convert everything to moles, use the coefficient ratio, convert back — CH₄ + 2O₂ → CO₂ + 2H₂O means 16 g CH₄ needs exactly 64 g O₂, not 'some amount'.",
      "Limiting reagent: the reactant that runs out first caps the product — 2 g H₂ (1 mol) with 71 g Cl₂ (1 mol) makes 2 mol HCl and leaves... nothing? No: H₂ + Cl₂ is 1:1, so both finish together; change to 4 g H₂ and H₂ becomes limiting, capping HCl at 4 mol.",
      "Percentage yield compares reality to theory: if the HCl synthesis above yields 65.6 g instead of 72.9 g theoretical, the yield is 90 % — losses to side reactions, transfer and measurement, never to 'bad chemistry'.",
    ],
    SWAP: {
      formulas: {
        "n = m / M": "n = m/M: 8 g of O₂ (M = 32) is 0.25 mol — the most-used line in stoichiometry; get M right (O₂ = 32, not 16) or every downstream number doubles.",
        "n = V / 22.4 (g at STP)": "n = V/22.4 L at STP: 5.6 L of CO₂ is 0.25 mol — and at room temperature use 24 L instead; the 22.4 belongs to 273 K only.",
      },
    },
  },
  "class-11/chemistry/stoichiometry/06-limiting-reactant-and-excess-reactant": {
    SWAP: {
      formulas: {
        "Limiting = smaller mole/coefficient ratio": "Limiting reagent test: divide each reactant's moles by its coefficient — N₂ (2 mol ÷ 1 = 2) with H₂ (3 mol ÷ 3 = 1): hydrogen's 1 is smaller, so H₂ is limiting and the yield caps at 2 mol NH₃.",
        "Excess left = initial − used": "Excess remaining: with H₂ limiting above, N₂ used = 1 mol, so 2 − 1 = 1 mol N₂ (28 g) leaves unreacted — weigh the leftovers and the limiting-reagent logic checks itself.",
        "Theoretical yield from limiting": "Theoretical yield comes from the limiting reagent alone: 3 mol H₂ → 2 mol NH₃ (34 g) — real yields fall short of this, never exceed it without an arithmetic error.",
        "Percent yield = actual/theoretical × 100": "Percent yield: actual 27.2 g ÷ theoretical 34 g × 100 = 80 % — the gap is side reactions and transfer losses, reportable but not 'wrong chemistry'.",
      },
    },
  },
  "class-11/chemistry/stoichiometry/08-calculation-of-empirical-and-molecular-formula-from-composition-solving-related-numerical-proble": {
    SWAP: {
      formulas: {
        "Empirical = simplest whole-number ratio": "Empirical formula recipe: divide each element's % by its atomic mass, then divide all by the smallest — 40 % C, 6.7 % H, 53.3 % O → 3.33 : 6.67 : 3.33 → CH₂O (the empirical formula of glucose, formaldehyde AND acetic acid).",
        "Molecular = n × empirical": "Molecular formula: n = M/empirical-mass — glucose M = 180, CH₂O = 30, so n = 6 and the molecular formula is C₆H₁₂O₆; the empirical step alone cannot distinguish glucose from formaldehyde.",
        "% element = (atoms × A_r)/M × 100": "Reverse check: %N in NH₃ = 14/17 × 100 = 82.4 % — running the percentage formula backwards verifies every empirical-formula answer in one line.",
      },
      importantNotes: {
        "Ratios must be whole numbers.": "When ratios land on fractions (1 : 1.33), multiply through by the denominator (×3 → 3 : 4) — 1.33 means 'four-thirds', not 'about one'; rounding here loses the mark.",
      },
    },
  },
};

export const ALIASES = {};
