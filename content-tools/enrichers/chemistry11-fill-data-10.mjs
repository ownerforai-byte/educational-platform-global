// Chemistry (Class 11) — fill data supplement, part 10 (final block of topic
// keys plus MAP entries for the six previously unmapped atomic-structure files).

export const TOPICS = {
  "solid-state": {
    importantTasks: ["Classify ten solids as crystalline or amorphous with one reason each."],
    confusion: ["❌ All solids are crystalline. ✅ Glass, rubber and plastics are amorphous — no repeating lattice."],
  },
  "solubility-trends-confusion": {
    exercises: [{ id: "1", question: "Explain the solubility trends of alkaline-earth hydroxides, carbonates and sulphates.", steps: ["Hydroxides: more soluble down the group", "Carbonates and sulphates: less soluble down the group", "Hydration energy vs lattice energy decides each"], answer: "Opposite trends in hydroxides vs sulphates/carbonates follow from hydration-energy decay." }],
    mcs: [{ question: "The least soluble Group 2 sulphate is:", options: ["MgSO₄", "CaSO₄", "SrSO₄", "BaSO₄"], answer: "D", explanation: "Bottom of the group." }, { question: "The most soluble Group 2 hydroxide is:", options: ["Mg(OH)₂", "Ca(OH)₂", "Sr(OH)₂", "Ba(OH)₂"], answer: "D", explanation: "Increases down." }],
    specialNotes: ["Use the hydration vs lattice energy argument — one sentence for each trend."],
    importantTasks: ["Draw one solubility-trend table across the three anion families."],
    numericals: ["Problem: Explain why BaSO₄ is used for X-ray imaging while BaCl₂ is poisonous."],
  },
  "solvay-process": {
    exercises: [{ id: "1", question: "Describe the Solvay (ammonia-soda) process.", steps: ["NH₃ + CO₂ + H₂O → NH₄HCO₃; NH₄HCO₃ + NaCl → NaHCO₃↓ + NH₄Cl", "NaHCO₃ heated → Na₂CO₃ + CO₂ + H₂O", "NH₃ recovered from NH₄Cl with Ca(OH)₂ — recycled", "Raw materials: brine, limestone, ammonia (catalytic)"], answer: "Sodium bicarbonate precipitates from brine + CO₂ + NH₃ and calcines to soda ash; ammonia recycles." }],
    mcs: [{ question: "The precipitate formed in the Solvay process is:", options: ["NaCl", "NaHCO₃", "Na₂CO₃", "NH₄Cl"], answer: "B", explanation: "Low solubility." }, { question: "Ammonia in the Solvay process acts as:", options: ["Raw material consumed", "Recycled assistant (catalytic)", "Product", "Waste"], answer: "B", explanation: "Recovered and reused." }],
    specialNotes: ["NH₃ is only an assistant — the cycle loses none; that's the economic genius of Solvay."],
    importantTasks: ["Draw the Solvay flow-sheet with the ammonia recovery loop."],
    numericals: ["Problem: Write all four Solvay reactions and mark which species are recycled."],
  },
  "solvay-process-ex": {
    examNotes: ["Flow-sheet + recycling of NH₃ and CO₂ + by-product NH₄Cl handling — three elements."],
    mcs: [{ question: "By-product of the Solvay process is:", options: ["NaHCO₃", "NH₄Cl", "NaOH", "CaCO₃"], answer: "B", explanation: "From brine + NH₄HCO₃." }, { question: "CO₂ for the Solvay process comes from:", options: ["Air", "Limestone calcination", "Combustion of H₂", "NaHCO₃ only"], answer: "B", explanation: "CaCO₃ → CaO + CO₂." }],
    practiceQuestions: ["Why does NaHCO₃ precipitate while NH₄Cl stays in solution?", "Give two uses of the CaCl₂ by-product."],
    specialNotes: ["Brine concentration and low temperature favour NaHCO₃ precipitation — the condition detail."],
    numericals: ["Problem: Calculate the Na₂CO₃ obtained from 100 g NaHCO₃ by calcination."],
  },
  "stability-trends-confusion": {
    exercises: [{ id: "1", question: "Explain the thermal-stability trend of Group 2 carbonates and nitrates.", steps: ["Stability increases down the group (BeCO₃ decomposes easily; BaCO₃ needs high heat)", "Small cations polarise the anion more strongly", "Nitrates of lighter metals decompose to oxide + NO₂ + O₂"], answer: "Polarising power falls down the group, so thermal stability rises." }],
    mcs: [{ question: "Which carbonate is most thermally stable?", options: ["MgCO₃", "CaCO₃", "SrCO₃", "BaCO₃"], answer: "D", explanation: "Least polarising cation." }, { question: "LiNO₃ on heating gives:", options: ["Li₂O + NO₂ + O₂", "LiNO₂", "No reaction", "Li₂O₂"], answer: "A", explanation: "Like Mg (diagonal)." }],
    specialNotes: ["Diagonal relationship: Li compounds behave like Mg compounds — link to the stability trend."],
    importantTasks: ["Arrange the five Group 2 carbonates by decomposition temperature."],
    numericals: ["Problem: Write the decomposition equations of Mg(NO₃)₂ and Ba(NO₃)₂ and note the difference."],
  },
  "stages-product": {
    mcs: [{ question: "The first stage in producing a new product is:", options: ["Marketing", "Idea/research identification", "Plant building", "Selling"], answer: "B", explanation: "Feasibility first." }, { question: "A feasibility study checks:", options: ["Only colour", "Technical + economic viability", "Only chemistry", "Only staff"], answer: "B", explanation: "Both dimensions." }],
    practiceQuestions: ["List the stages from idea to market in order.", "Why is a pilot plant built between lab and full scale?"],
    specialNotes: ["Stage order: idea → research → pilot → design → build → operate — memorise the chain."],
    numericals: ["Problem: Map one Nepali product (e.g. noodles seasoning) through the production stages."],
  },
  "stereo-confusion": {
    exercises: [{ id: "1", question: "Explain geometrical (cis-trans) and optical isomerism.", steps: ["Geometrical: restricted rotation about C=C; identical groups on same side = cis, opposite = trans", "Optical: chiral centre (four different groups) gives non-superimposable mirror images", "Optical isomers rotate plane-polarised light in opposite directions"], answer: "Two stereo-chemistries: one from rigidity, one from chirality." }],
    mcs: [{ question: "cis- and trans-but-2-ene are:", options: ["Chain isomers", "Geometrical isomers", "Identical", "Optical isomers"], answer: "B", explanation: "Restricted rotation." }, { question: "A carbon showing optical activity bears:", options: ["Two identical groups", "Four different groups", "A double bond", "A charge"], answer: "B", explanation: "Chiral centre." }],
    specialNotes: ["Optical activity needs a chiral (asymmetric) carbon — the four-different-groups rule."],
    importantTasks: ["Draw cis/trans of but-2-ene and mark the chiral carbon in one given molecule."],
    numericals: ["Problem: Decide which of butan-2-ol and butan-1-ol shows optical isomerism."],
  },
  "stereo-isomerism": {
    examNotes: ["Define stereoisomerism; geometrical needs C=C with different substituents on each carbon; optical needs a chiral centre — give one example each."],
    mcs: [{ question: "2-butene shows geometrical isomerism because:", options: ["It is symmetric", "The double bond restricts rotation", "It has chiral carbon", "It is cyclic"], answer: "B", explanation: "Rigidity of π bond." }, { question: "d- and l-forms of a compound differ in:", options: ["Formula", "Rotation of plane-polarised light", "Melting point always", "Density"], answer: "B", explanation: "Optical rotation." }],
    practiceQuestions: ["Draw the cis and trans forms of 2-pentene.", "Define racemic mixture."],
    specialNotes: ["A racemic (±) mixture is optically inactive by external compensation — the definition mark."],
    numericals: ["Problem: State the condition for geometrical isomerism in alkenes and test three alkenes against it."],
  },
  "stoichiometry-laws": {
    importantTasks: ["Match the four laws of stoichiometry to named examples."],
  },
  "structural-isomerism-confusion": {
    exercises: [{ id: "1", question: "Describe the types of structural isomerism.", steps: ["Chain — different carbon skeletons (butane/isobutane)", "Position — same skeleton, group moved (butan-1-ol/butan-2-ol)", "Functional — different groups (ethanol/dimethyl ether)", "Metamerism and tautomerism as further types"], answer: "Same formula, different atom connectivity — five structural types." }],
    mcs: [{ question: "Ethanol and dimethyl ether are:", options: ["Chain isomers", "Functional isomers", "Identical", "Stereoisomers"], answer: "B", explanation: "Alcohol vs ether." }, { question: "Butane and isobutane show:", options: ["Position isomerism", "Chain isomerism", "Tautomerism", "Metamerism"], answer: "B", explanation: "Skeleton differs." }],
    specialNotes: ["Check connectivity, not just formula — isomers always share the molecular formula."],
    importantTasks: ["Give one example for each of the five structural isomerism types."],
    numericals: ["Problem: Draw all structural isomers of C₄H₁₀O and classify each."],
  },
  "sulphur-allotropes-confusion": {
    exercises: [{ id: "1", question: "Describe allotropes of sulphur and uses of sulphur.", steps: ["Rhombic (α) — yellow octagonal crystals, stable below 96 °C", "Monoclinic (β) — needle crystals, stable 96–119 °C", "Plastic, colloidal, milk of sulphur as minor forms", "Uses: H₂SO₄, vulcanisation, gunpowder, medicines"], answer: "Two main crystalline allotropes interconvert at 96 °C; sulphur feeds the chemical industry." }],
    specialNotes: ["The 96 °C transition temperature between rhombic and monoclinic sulphur is the exam number."],
    importantTasks: ["Compare rhombic and monoclinic sulphur in a two-column table."],
    numericals: ["Problem: Name the allotrope stable at 100 °C and justify by the transition temperature."],
  },
  "sulphur-dioxide": {
    exercises: [{ id: "1", question: "Describe the properties of sulphur dioxide.", steps: ["Prepared: Na₂SO₃ + dil. H₂SO₄ → SO₂ + H₂O + Na₂SO₄", "Acidic nature: SO₂ + H₂O → H₂SO₃", "Reducing: decolourises KMnO₄; bleaches by reduction", "Oxidising (with strong reducers): SO₂ + 2H₂S → 3S + 2H₂O"], answer: "SO₂ is an acidic, reducing gas that can also oxidise very strong reducers." }],
    specialNotes: ["SO₂ bleaches by REDUCTION (temporary) vs Cl₂ bleaching by OXIDATION (permanent) — the classic contrast."],
    importantTasks: ["Write two equations each for SO₂ as reducing and oxidising agent."],
    numericals: ["Problem: Explain why SO₂ bleaching of flower petals is temporary."],
  },
  "sulphur-topic": {
    mcs: [{ question: "The transition temperature between rhombic and monoclinic sulphur is:", options: ["96 °C", "119 °C", "444 °C", "25 °C"], answer: "A", explanation: "α ⇌ β." }, { question: "Sulphur is used in vulcanisation of:", options: ["Plastics", "Rubber", "Cement", "Glass"], answer: "B", explanation: "Cross-linking." }],
    practiceQuestions: ["Draw the S₈ crown structure.", "List three uses of sulphur."],
    specialNotes: ["Sulphur's position between metals and non-metals frames all its chemistry."],
    numericals: ["Problem: State the allotrope stable below and above 96 °C."],
  },
  "sulphuric-acid-confusion": {
    exercises: [{ id: "1", question: "Show the acidic, oxidising and dehydrating nature of H₂SO₄.", steps: ["Acidic: H₂SO₄ + NaOH → NaHSO₄/Na₂SO₄ + H₂O", "Oxidising: C + 2H₂SO₄ → CO₂ + 2SO₂ + 2H₂O", "Dehydrating: sugar → carbon (charring); CuSO₄·5H₂O → CuSO₄", "Also precipitates BaSO₄ with barium salts"], answer: "Concentrated H₂SO₄ is a strong acid, an oxidant and a powerful dehydrating agent." }],
    specialNotes: ["Dehydrating sugar to black carbon is the classic demonstration — quote the equation."],
    importantTasks: ["Write one equation each for the three natures of H₂SO₄."],
    numericals: ["Problem: Explain why dilute H₂SO₄ reacts with Zn but concentrated does not."],
  },
  "tetra-covalency": {
    examNotes: ["Tetra-covalency of carbon (four bonds, sp³) + catenation (C–C chain formation, strong bonds) explain organic diversity."],
    mcs: [{ question: "Carbon shows tetravalency because its excited state has:", options: ["2 unpaired electrons", "4 unpaired electrons", "8 electrons", "6 electrons"], answer: "B", explanation: "2s²2p² → 2s¹2p³." }, { question: "Catenation is the ability to:", options: ["Gain electrons", "Form chains of same atoms", "Lose electrons", "Sublime"], answer: "B", explanation: "Strong C–C bonds." }],
    practiceQuestions: ["Why is catenation weaker in Si than C?", "Show the excited-state promotion of carbon."],
    specialNotes: ["Compare C–C (348 kJ) with Si–Si (~226 kJ) bond energies to explain why silicon chemistry is poorer."],
    numericals: ["Problem: Write the ground and excited configurations of carbon and identify the valency."],
  },
  "thiosulphate": {
    specialNotes: ["Na₂S₂O₃·5H₂O (hypo) — photographic fixing (dissolves AgBr) and iodometric titrations."],
    numericals: ["Problem: Write the reaction of hypo with iodine (iodometry) and its role in photography."],
  },
  "thomson-model": {
    importantTasks: ["Contrast the plum-pudding model's prediction with the α-scattering result."],
  },
  "unit-cell-practice": {
    confusion: ["❌ Unit cell = crystal. ✅ The unit cell is the smallest REPEATING unit; the crystal is its 3D multiplication."],
    exercises: [{ id: "1", question: "Define crystal lattice and unit cell.", steps: ["Lattice — 3D array of points showing the arrangement of particles", "Unit cell — smallest repeating unit generating the lattice", "Parameters: edge lengths a, b, c and angles α, β, γ", "Types: primitive (particles only at corners) and centred"], answer: "The unit cell is the lattice's building block, defined by six parameters." }],
    examNotes: ["Lattice vs unit cell distinction + six parameters is the complete answer."],
    specialNotes: ["Seven crystal systems (cubic, tetragonal, orthorhombic, hexagonal, monoclinic, triclinic, rhombohedral) — name them."],
    numericals: ["Problem: Draw a cubic unit cell and mark the three angles and three edges."],
  },
  "unsaturation-confusion": {
    exercises: [{ id: "1", question: "Explain tests of unsaturation.", steps: ["Bromine water test: decolourisation without HBr fumes = unsaturation", "Baeyer's test: alkaline KMnO₄ decolourised, brown MnO₂ forms", "Both test the reactive π bond"], answer: "Bromine water and Baeyer's permanganate both detect the π bond." }],
    mcs: [{ question: "Baeyer's reagent is:", options: ["Bromine water", "Alkaline KMnO₄", "AgNO₃", "FeCl₃"], answer: "B", explanation: "Cold dilute permanganate." }, { question: "Benzene ___ bromine water.", options: ["Decolourises", "Does not decolourise", "Oxidises", "Dissolves"], answer: "B", explanation: "Aromatic stability." }],
    specialNotes: ["Benzene decolourises neither test — unsaturation tests separate alkenes/alkynes from aromatics."],
    importantTasks: ["Write both test equations with ethene."],
    numericals: ["Problem: A hydrocarbon decolourises bromine water but not Baeyer's reagent — comment on its identity."],
  },
  "unsaturation-tests-topic": {
    mcs: [{ question: "Ethyne decolourises bromine water giving:", options: ["Ethane", "Tetrabromoethane", "Ethanol", "CO₂"], answer: "B", explanation: "Two additions." }, { question: "Baeyer's test positive product for ethene is:", options: ["Ethylene glycol", "Ethanol", "Ethane", "CO₂"], answer: "A", explanation: "Diol formation." }],
    practiceQuestions: ["Give the reagent colours before and after each test.", "Why are these tests called 'tests of unsaturation'?"],
    specialNotes: ["State reagent colour changes (orange → colourless; purple → brown) explicitly."],
    numericals: ["Problem: Distinguish ethane, ethene and ethyne with two tests each."],
  },
  "vbt": {
    mcs: [{ question: "A covalent bond forms in VBT by:", options: ["Electron transfer", "Overlap of half-filled orbitals with paired electrons", "Dipole attraction", "Ionisation"], answer: "B", explanation: "Paired, shared electrons." }, { question: "Greater orbital overlap gives:", options: ["Weaker bond", "Stronger bond", "Longer bond", "No bond"], answer: "B", explanation: "VBT core idea." }],
    practiceQuestions: ["Show σ and π overlap in ethene by VBT.", "Explain why He₂ does not form by VBT."],
    specialNotes: ["VBT explains directionality via maximum overlap — contrast with MOT's delocalised picture."],
    numericals: ["Problem: Describe the bond formation in H₂ by VBT in three steps."],
  },
  "vdw-hbond": {
    examNotes: ["Bond parameters (length, energy, angle, order), dipole moment and hydrogen bonding (inter/intramolecular) — cover all."],
    mcs: [{ question: "Hydrogen bonding is strongest in:", options: ["HCl", "H₂O", "H₂S", "CH₄"], answer: "B", explanation: "F/O/N + H." }, { question: "Dipole moment units are:", options: ["Debye", "Newton", "Joule", "Tesla"], answer: "A", explanation: "D." }],
    practiceQuestions: ["Explain HF's high boiling point via H-bonding.", "Define bond length with a typical value."],
    specialNotes: ["o-nitrophenol (intramolecular) vs p-nitrophenol (intermolecular) — the classic H-bond contrast."],
    numericals: ["Problem: Explain why ice is less dense than water using hydrogen bonding."],
  },
  "vsepr": {
    examNotes: ["VSEPR: electron pairs repel → shapes (BeF₂ linear, BF₃ trigonal, CH₄ tetrahedral, PCl₅ trigonal bipyramidal, SF₆ octahedral, H₂O bent, NH₃ pyramidal)."],
    mcs: [{ question: "The shape of NH₃ is:", options: ["Planar", "Pyramidal", "Linear", "Tetrahedral (flat)"], answer: "B", explanation: "One lone pair." }, { question: "Lone pair–bond pair repulsion is ___ bond pair–bond pair.", options: ["Less than", "Greater than", "Equal to", "Unrelated to"], answer: "B", explanation: "Lone pairs spread more." }],
    practiceQuestions: ["Predict shapes of CO₂, H₂O and CH₄.", "State the repulsion order lp-lp > lp-bp > bp-bp."],
    specialNotes: ["Lone pairs compress bond angles: CH₄ 109.5° → NH₃ 107° → H₂O 104.5° — quote the sequence."],
    numericals: ["Problem: Predict the shapes of five molecules using VSEPR with the repulsion argument."],
  },
};

/** MAP additions for the six previously unmapped atomic-structure files. */
export const MAP_EXT2 = {
  "stoichiometry/06-yield-calculations.json": "yield-calculations",
  "atomic-structure/02-bohr-postulates.json": "bohr-postulates",
  "atomic-structure/03-hydrogen-spectrum.json": "hydrogen-spectrum",
  "atomic-structure/04-bohr-defects.json": "bohr-defects",
  "atomic-structure/05-de-broglie-waves.json": "quantum-model",
  "atomic-structure/07-quantum-numbers.json": "orbitals-shapes",
  "atomic-structure/09-aufbau-pauli-hund.json": "aufbau-pauli-hund",
};
