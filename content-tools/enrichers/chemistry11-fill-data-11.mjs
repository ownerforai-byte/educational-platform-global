// Chemistry (Class 11) — fill data supplement, part 11: final block closing
// the last unfilled fields (mostly importantTasks, plus a few examNotes/mcs).

export const TOPICS = {
  "alkaline-earth-topic": {
    mcs: [{ question: "Which Group 2 metal reacts with water at room temperature?", options: ["Be", "Mg", "Ca", "All equally"], answer: "C", explanation: "Be and Mg need heat/steam." }, { question: "Group 2 oxides react with water to give:", options: ["Acids", "Hydroxides", "Peroxides", "Nothing"], answer: "B", explanation: "MO + H₂O → M(OH)₂." }],
    practiceQuestions: ["Give the flame colours of Ca, Sr and Ba.", "Explain why Be compounds are covalent."],
    specialNotes: ["Beryllium is the anomaly: small, high IE, covalent compounds, amphoteric oxide."],
    numericals: ["Problem: Write the reaction of Ca with cold water and compare with Mg + steam."],
  },
  "alkanes-properties-confusion": {
    exercises: [{ id: "1", question: "Describe the substitution reactions of alkanes.", steps: ["Halogenation: CH₄ + Cl₂ (sunlight) → CH₃Cl + HCl, onward to CCl₄", "Nitration: vapour-phase with HNO₃ at 400 °C", "Sulphonation: only long-chain alkanes with fuming H₂SO₄"], answer: "Alkanes react by substitution, replacing H with halogen/nitro/sulpho groups." }],
    mcs: [{ question: "Monochlorination of methane gives:", options: ["CH₃Cl only", "CH₃Cl, CH₂Cl₂, CHCl₃, CCl₄ mixture", "No reaction", "Ethane"], answer: "B", explanation: "Successive substitution." }, { question: "Alkanes undergo nitration in the ___ phase.", options: ["Liquid", "Vapour", "Solid", "Aqueous"], answer: "B", explanation: "High temperature vapour." }],
    specialNotes: ["Free-radical substitution stops only by controlling the Cl₂:CH₄ ratio — the industrial detail."],
    importantTasks: ["Write the four steps of methane chlorination with conditions."],
    numericals: ["Problem: Predict the products when ethane reacts with Cl₂ in sunlight (first step only)."],
  },
  "atomic-fundamentals": {
    importantTasks: ["Classify six nuclide pairs as isotopes, isobars, isotones or isodiaphers."],
  },
  "aufbau-pauli-hund": {
    importantTasks: ["Write ground-state configurations for ten atoms using the three rules."],
  },
  "basic-concepts-practice": {
    importantTasks: ["Convert five percentage compositions into empirical formulas."],
  },
  "bohr-defects": {
    importantTasks: ["List the four defects of Bohr's model with one line each."],
  },
  "bohr-postulates": {
    importantTasks: ["Derive the energy expression Eₙ = −13.6/n² eV from the postulates."],
  },
  "dalton-mcs": {
    importantTasks: ["List Dalton's five postulates and mark which two were later revised."],
  },
  "electrolysis-notes": {
    mcs: [{ question: "Electrolysis of molten NaCl gives ___ at the cathode.", options: ["Cl₂", "Na", "H₂", "NaOH"], answer: "B", explanation: "Na⁺ reduced." }, { question: "Aqueous NaCl electrolysis at cathode gives:", options: ["Na", "H₂", "O₂", "Cl₂"], answer: "B", explanation: "Water is reduced." }],
    practiceQuestions: ["Compare molten vs aqueous NaCl electrolysis products.", "Why is a diaphragm needed in the chlor-alkali cell?"],
    specialNotes: ["Preferential discharge depends on position in the electrochemical series and concentration."],
    numericals: ["Problem: Predict all products of electrolysis of aqueous CuSO₄ with copper electrodes."],
  },
  "electrolysis-redox": {
    importantTasks: ["Predict electrode products for four electrolytes (molten and aqueous)."],
  },
  "empirical-numericals": {
    importantTasks: ["Solve three empirical→molecular formula problems end to end."],
  },
  "foundation-numericals": {
    exercises: [{ id: "1", question: "Solve basic numerical problems on formulas and masses.", steps: ["Compute molecular masses from formulas", "Convert mass ↔ moles ↔ particles", "Apply percentage composition"], answer: "Foundation calculations drill the mole–mass–formula triangle." }],
    specialNotes: ["Always write the molar mass step explicitly — marks hang on it."],
    importantTasks: ["Compute molar masses of ten common compounds."],
  },
  "h2o2-confusion": {
    exercises: [{ id: "1", question: "Describe the applications of hydrogen peroxide and oxygen.", steps: ["H₂O₂: antiseptic (3%), bleaching hair/silk, rocket propellant, pollution control", "O₂: medical breathing, steel-making (LD converter), welding cylinders", "Both oxidise; H₂O₂ is the milder, cleaner oxidant (water by-product)"], answer: "H₂O₂ serves medicine and bleaching; oxygen serves metallurgy and medicine." }],
    specialNotes: ["H₂O₂'s strength is that its oxidation product is water — 'clean oxidant'."],
    importantTasks: ["List three medical and three industrial uses of H₂O₂/O₂."],
    numericals: ["Problem: Write the decomposition equation of H₂O₂ and explain its storage in wax bottles."],
  },
  "h2s-confusion": {
    exercises: [{ id: "1", question: "Describe H₂S preparation (Kipp's apparatus) and properties.", steps: ["FeS + dil. H₂SO₄ → H₂S (Kipp's apparatus, controlled gas supply)", "Smells of rotten eggs, highly poisonous", "Acidic in water (weak diprotic)", "Reducing agent: oxidised to S by halogens, KMnO₄", "Analytical reagent: group II and IV sulphide precipitates"], answer: "H₂S is a reducing, acidic hydride whose metal sulphides underpin qualitative analysis." }],
    specialNotes: ["Black ppt of PbS is the standard H₂S test with lead acetate paper."],
    importantTasks: ["Write three equations showing H₂S as a reducing agent."],
    numericals: ["Problem: Explain why H₂S turns lead acetate paper black with the equation."],
  },
  "heisenberg": {
    importantTasks: ["State the uncertainty principle and its two consequences for atomic models."],
  },
  "heisenberg-practice": {
    examNotes: ["Formula + macro/micro contrast + orbital consequence — three answer parts."],
  },
  "hydrogen-spectrum": {
    importantTasks: ["Name the five spectral series with their lower levels and regions."],
  },
  "hygroscopic-practice": {
    examNotes: ["Definition + example + direction of water movement for each of the three terms."],
  },
  "ideal-gas-practice": {
    importantTasks: ["Solve three PV = nRT problems selecting the correct R units."],
    mcs: [{ question: "The value of R in SI units is:", options: ["0.0821", "8.314", "1.987", "6.022"], answer: "B", explanation: "J/molK." }, { question: "At STP one mole of gas occupies:", options: ["22.4 L", "11.2 L", "24 L", "2.24 L"], answer: "A", explanation: "Molar volume." }],
  },
  "inductive-effect-topic": {
    mcs: [{ question: "The −I effect ___ acidity of carboxylic acids.", options: ["Decreases", "Increases", "Does not change", "Reverses"], answer: "B", explanation: "Stabilises the anion." }, { question: "Which group shows +I effect?", options: ["−Cl", "−NO₂", "−CH₃", "−COOH"], answer: "C", explanation: "Electron releasing." }],
    practiceQuestions: ["Order CH₃COOH < ClCH₂COOH < Cl₂CHCOOH < Cl₃CCOOH by acidity.", "Define the inductive effect with a diagram."],
    specialNotes: ["The effect weakens with each σ bond — negligible beyond the third carbon."],
    numericals: ["Problem: Predict the acidity order of four substituted acetic acids."],
  },
  "iupac-nomenclature": {
    examNotes: ["Rules: longest chain, lowest locants, alphabetical prefixes — apply to five structures."],
  },
  "kinetic-theory-practice": {
    importantTasks: ["Derive Boyle's and Charles's laws from the kinetic postulates."],
    mcs: [{ question: "Average kinetic energy of gas molecules is proportional to:", options: ["Pressure", "Absolute temperature", "Volume", "Molar mass"], answer: "B", explanation: "KE = (3/2)kT." }, { question: "Collisions of ideal gas molecules are:", options: ["Inelastic", "Perfectly elastic", "Sticky", "Impossible"], answer: "B", explanation: "No energy loss." }],
  },
  "limiting-reactant": {
    importantTasks: ["Solve two limiting-reactant problems including leftover excess."],
  },
  "liquid-crystals-practice": {
    importantTasks: ["List four applications of liquid crystals with the property each exploits."],
    mcs: [{ question: "Liquid crystals are used in:", options: ["Cement", "LCD displays", "Fertilisers", "Batteries"], answer: "B", explanation: "Field-responsive order." }, { question: "The nematic phase has:", options: ["Layered order", "Parallel orientational order only", "No order", "Ionic order"], answer: "B", explanation: "Alignment without layers." }],
  },
  "metal-ions-bio": {
    importantNotes: ["Fe²⁺ — haemoglobin O₂ transport; Mg²⁺ — chlorophyll; Zn²⁺ — enzymes; Ca²⁺ — bones, signalling; Co — vitamin B₁₂."],
  },
  "metal-toxicity-confusion": {
    mcs: [{ question: "Itai-itai disease is caused by:", options: ["Mercury", "Cadmium", "Lead", "Arsenic"], answer: "B", explanation: "Cadmium in rice water." }, { question: "Chelation therapy removes toxic metals by:", options: ["Oxidation", "Complex formation with EDTA", "Filtration", "Dilution"], answer: "B", explanation: "Soluble complexes." }],
  },
  "mole-concept-practice": {
    importantTasks: ["Solve three mass↔mole↔volume↔particles conversion problems."],
    mcs: [{ question: "The number of molecules in 2 moles is:", options: ["6.022×10²³", "1.204×10²⁴", "3.011×10²³", "6.022×10²⁶"], answer: "B", explanation: "2 × Avogadro." }, { question: "Mass of 0.5 mole CaCO₃ (M=100) is:", options: ["100 g", "50 g", "25 g", "200 g"], answer: "B", explanation: "n×M." }],
  },
  "orbitals-practice": {
    examNotes: ["Shape + orientation + quantum-number link for s and p orbitals — three marks."],
  },
  "orbitals-shapes": {
    importantTasks: ["Draw the s orbital and the three p orbitals with axes and nodes."],
  },
  "organic-intro": {
    examNotes: ["Define organic chemistry, cite tetra-covalency + catenation, and give the inorganic-exception list."],
  },
  "periodic-trend-practice": {
    examNotes: ["State each trend's direction across a period and down a group with the Zeff/shielding reason."],
  },
  "quantum-model": {
    importantTasks: ["Contrast Bohr's orbit with the quantum orbital in a two-column table."],
  },
  "reaction-mechanism": {
    examNotes: ["Define fission (homo/heterolytic), give the attacking species for each, one example each."],
  },
  "redox-concepts": {
    examNotes: ["Define oxidation/reduction in four senses (O, H, electrons, oxidation number) with one example each."],
  },
  "unit-cell-practice": {
    importantTasks: ["Name the seven crystal systems with their axial parameters."],
    mcs: [{ question: "The number of crystal systems is:", options: ["5", "7", "14", "4"], answer: "B", explanation: "Seven systems." }, { question: "A primitive unit cell has lattice points:", options: ["At faces", "Only at corners", "At body centre", "Everywhere"], answer: "B", explanation: "Corners only." }],
  },
  "vdw-hbond": {
    importantTasks: ["Tabulate bond length, bond energy, bond angle and bond order with one example each."],
  },
  "yield-calculations": {
    exercises: [{ id: "1", question: "Compute theoretical, actual and percentage yield.", steps: ["Theoretical yield from the limiting reactant", "Actual yield from experiment", "% yield = actual/theoretical × 100"], answer: "Three yield quantities connected by one percentage." }, { id: "2", question: "Explain why actual yield is lower than theoretical.", steps: ["Side reactions consume reactants", "Mechanical losses in transfer/purification", "Incomplete reactions and equilibria"], answer: "Side reactions, losses and incomplete conversion lower real yields." }],
    examNotes: ["Show theoretical yield computation before the percentage — the method mark."],
    importantTasks: ["Compute theoretical, actual and percentage yield for two reactions."],
    specialNotes: ["Percentage yield above 100% signals impure product — a good analytical remark."],
    importantNotes: ["% yield = actual/theoretical × 100.", "Base theoretical yield on the limiting reactant."],
    numericals: ["Problem: From 10 g CaCO₃, 4.4 g CO₂ is collected — compute the percentage yield."],
  },
};
