// Chemistry XI empty-tab fill data — part 1: foundation, stoichiometry,
// atomic structure, periodic table, chemical bonding.
// Each topic key carries NEB-style content for the empty tab fields it maps
// to; the filler only overwrites arrays that are currently empty.

export const TOPICS = {
  "foundation-intro": {
    exercises: [
      { id: "1", question: "State the scope of chemistry and name its three main branches.", steps: ["Chemistry studies composition, structure, properties and changes of matter", "Organic — carbon compounds", "Inorganic — non-carbon compounds", "Physical — energy, rates, equilibrium"], answer: "Organic, inorganic and physical chemistry." },
      { id: "2", question: "Distinguish an atom from a molecule with one example each.", steps: ["Atom — smallest particle of an element taking part in reaction", "Molecule — smallest independent particle of a substance", "Ne exists as free atoms; hydrogen exists only as H₂"], answer: "Atom: Ne; molecule: H₂ (or CO₂)." },
      { id: "3", question: "Define a radical and classify NO₃⁻ and Ca²⁺.", steps: ["Radical — charged atom/group acting as one unit", "Anions = acidic radicals; cations = basic radicals", "NO₃⁻ carries negative charge; Ca²⁺ positive"], answer: "NO₃⁻ acidic radical; Ca²⁺ basic radical." },
      { id: "4", question: "Why is chemistry called the central science?", steps: ["It links physics (energy, matter) with biology and medicine", "It supplies materials, medicines, fertilisers and fuels", "Every industry rests on chemical processes"], answer: "Because it connects and serves all the other sciences and industries." },
    ],
    examNotes: [
      "Define every term with one example — NEB 1-mark questions reward exact definitions (atom, molecule, radical, amu).",
      "In 'scope of chemistry' answers, always pair the statement of scope with two named branches and one application each.",
    ],
  },
  "importance-scope": {
    mcs: [
      { question: "Which branch of chemistry deals with carbon compounds?", options: ["Inorganic chemistry", "Organic chemistry", "Physical chemistry", "Analytical chemistry"], answer: "B", explanation: "Organic chemistry studies carbon compounds and their reactions." },
      { question: "The atomic mass unit (amu) is defined relative to:", options: ["O-16 atom", "H-1 atom", "C-12 atom", "N-14 atom"], answer: "C", explanation: "1 amu = 1/12 of the mass of one C-12 atom." },
      { question: "A radical is best defined as:", options: ["A neutral molecule", "A charged atom or group acting as one unit", "Any isotope of hydrogen", "A free electron"], answer: "B", explanation: "Radicals (ions like NO₃⁻, Ca²⁺) enter reactions as single units." },
    ],
  },
  "basic-concepts": {
    exercises: [
      { id: "1", question: "Calculate the molecular mass of CaCO₃ (Ca = 40, C = 12, O = 16).", steps: ["Add the atomic masses of each atom in the formula", "Ca = 40, C = 12, O = 16 × 3 = 48", "40 + 12 + 48"], answer: "100 amu." },
      { id: "2", question: "A compound has 26.7% C, 2.2% H, 71.1% O. Find the empirical formula (C = 12, H = 1, O = 16).", steps: ["Divide each % by atomic mass: C 2.22, H 2.2, O 4.44", "Divide by smallest (2.22): 1 : 1 : 2", "Empirical ratio C : H : O = 1 : 1 : 2"], answer: "CHO₂." },
      { id: "3", question: "How many grams are there in 0.25 mol of NaOH? (Na = 23, O = 16, H = 1)", steps: ["Molar mass NaOH = 40 g/mol", "mass = n × M = 0.25 × 40"], answer: "10 g." },
      { id: "4", question: "State the law of definite proportions.", steps: ["A pure compound always contains the same elements", "Combined in the same fixed proportion by mass", "Independent of the sample's source"], answer: "Same compound → same fixed mass ratio (e.g. water is always H : O = 1 : 8)." },
    ],
    examNotes: [
      "Empirical-formula numericals: show the three-step working (÷ mass, ÷ smallest, round) — steps carry marks even if rounding slips.",
      "Quote amu as 1.66 × 10⁻²⁴ g; atomic and molecular masses are dimensionless ratios against C-12.",
    ],
  },
  "formula-basics-mcs": {
    mcs: [
      { question: "1 amu equals:", options: ["1.66 × 10⁻²⁴ g", "1.66 × 10⁻²⁷ g", "9.1 × 10⁻²⁸ g", "6.022 × 10²³ g"], answer: "A", explanation: "1 amu = 1/12 mass of C-12 = 1.66 × 10⁻²⁴ g." },
      { question: "The empirical formula of C₆H₁₂O₆ is:", options: ["C₆H₁₂O₆", "C₂H₄O₂", "CH₂O", "CHO"], answer: "C", explanation: "Divide all subscripts by 6: CH₂O." },
      { question: "Which pair are radicals?", options: ["NH₄⁺ and SO₄²⁻", "Na and Cl", "H₂ and O₂", "C and S"], answer: "A", explanation: "Both are charged groups behaving as single units." },
      { question: "The number of atoms in 0.5 mol CO₂ is:", options: ["3.01 × 10²³", "6.022 × 10²³", "9.03 × 10²³", "1.5 × 10²³"], answer: "C", explanation: "0.5 × 6.022 × 10²³ molecules × 3 atoms each = 9.03 × 10²³." },
    ],
  },
  "basic-concepts-practice": {
    practice: [
      "Compute the molar mass of hydrated salts (CuSO₄·5H₂O, FeSO₄·7H₂O) and the % of water of crystallisation.",
      "Convert between mass, moles and number of particles for CO₂, H₂SO₄ and glucose.",
      "Derive the empirical formula from percentage data, then scale to the molecular formula with a given molar mass.",
    ],
    mcs: [
      { question: "The molecular formula is always:", options: ["Half the empirical formula", "An integer multiple of the empirical formula", "Equal to the empirical formula", "Unrelated to the empirical formula"], answer: "B", explanation: "Molecular = (empirical)ₙ with n a whole number." },
      { question: "Relative atomic mass is measured against:", options: ["H = 1 exactly", "O = 16 exactly", "C-12/12", "N-14/14"], answer: "C", explanation: "The unified scale is 1/12 of C-12." },
      { question: "Which is NOT a radical?", options: ["NH₄⁺", "SO₄²⁻", "CO₃²⁻", "CH₄"], answer: "D", explanation: "CH₄ is a neutral covalent molecule, not a charged group." },
    ],
  },
  "percentage-composition": {
    exercises: [
      { id: "1", question: "Calculate the % of nitrogen in NH₄NO₃ (N = 14, H = 1, O = 16).", steps: ["Molar mass = 2(14) + 4(1) + 14 + 3(16) = 80", "Mass of N = 28", "%N = 28/80 × 100"], answer: "35%." },
      { id: "2", question: "Find the % of water of crystallisation in FeSO₄·7H₂O (Fe = 56, S = 32, O = 16, H = 1).", steps: ["7H₂O = 7 × 18 = 126", "Formula mass = 56 + 32 + 64 + 126 = 278", "%H₂O = 126/278 × 100"], answer: "45.3%." },
      { id: "3", question: "A 2.0 g sample of an oxide of iron contains 1.4 g Fe. Find the % composition.", steps: ["%Fe = 1.4/2.0 × 100 = 70", "%O = 100 − 70 = 30"], answer: "Fe 70%, O 30%." },
    ],
    examNotes: [
      "Percentage questions are 'free marks' — write the formula (% = part/whole × 100) before substituting; the marker looks for it.",
      "For hydrates, remember water of crystallisation counts in the molar mass (CuSO₄·5H₂O = 249.5, not 159.5).",
    ],
  },
  "percentage-formula-mcs": {
    mcs: [
      { question: "The % of oxygen in H₂SO₄ (H = 1, S = 32, O = 16) is:", options: ["32.6%", "65.3%", "2.0%", "48.9%"], answer: "B", explanation: "O = 64 of 98 → 64/98 × 100 ≈ 65.3%." },
      { question: "An oxide has 43% Na and 57% O. Its empirical formula is (Na = 23, O = 16):", options: ["NaO", "Na₂O", "NaO₂", "Na₂O₂"], answer: "B", explanation: "Na 1.87, O 3.56 → ÷1.87 → 1 : 1.9 ≈ Na₂O." },
      { question: "Percentage composition is used to:", options: ["Count particles directly", "Check purity and identify formulae", "Measure pressure", "Balance equations"], answer: "B", explanation: "It links measured mass data to formulae and purity checks." },
    ],
  },
  "dalton-mcs": {
    mcs: [
      { question: "Dalton's theory could NOT explain:", options: ["Law of multiple proportions", "Law of conservation of mass", "Why atoms combine at all (bonding)", "Fixed composition of compounds"], answer: "C", explanation: "Bonding and atomic structure came later; Dalton treated atoms as solid indivisible spheres." },
      { question: "Which postulate of Dalton was later modified?", options: ["Atoms of the same element are identical in all respects", "Elements contain atoms", "Compounds form from whole-number combinations", "Atoms are indivisible"], answer: "A", explanation: "Isotopes of the same element differ in mass." },
      { question: "Dalton's law of multiple proportions is explained by:", options: ["Isotopy", "Whole-number atom ratios in different compounds of the same elements", "Electron sharing", "Radioactivity"], answer: "B", explanation: "CO and CO₂ combine C with O in ratio 2 : 1 — whole numbers." },
    ],
  },
  "limiting-reactant": {
    practice: [
      "For H₂ + N₂ → NH₃ mixtures, identify the limiting gas and compute the maximum NH₃ formed.",
      "Practise excess-reagent leftover calculations: how much of the excess reagent remains unreacted.",
      "Solve two-reagent mass problems by converting both reagents to moles before comparing.",
    ],
    mcs: [
      { question: "In 2H₂ + O₂ → 2H₂O, 3 mol H₂ and 2 mol O₂ are mixed. The limiting reagent is:", options: ["H₂", "O₂", "Neither — both finish together", "H₂O"], answer: "A", explanation: "3 mol H₂ needs only 1.5 mol O₂; H₂ runs out first." },
      { question: "The theoretical yield is always calculated from:", options: ["The excess reagent", "The limiting reagent", "The product's molar mass alone", "The total mass of the mixture"], answer: "B", explanation: "Only the limiting reagent is fully consumed; it fixes the product amount." },
      { question: "2 mol Al reacts with 2 mol Cl₂: 2Al + 3Cl₂ → 2AlCl₃. Limiting reagent:", options: ["Al", "Cl₂", "AlCl₃", "None"], answer: "B", explanation: "2 mol Al need 3 mol Cl₂; only 2 mol Cl₂ available, so Cl₂ limits." },
    ],
  },
  "yield-calculations": {
    practice: [
      "Compute theoretical yield from the limiting reagent, then actual yield, then % yield — in that order.",
      "Work back from measured product to the purity of an impure reactant (percentage purity).",
      "Interpret side reactions and mechanical loss as reasons actual yield stays below 100%.",
    ],
    mcs: [
      { question: "Actual yield is 12 g, theoretical yield 15 g. The percentage yield is:", options: ["125%", "80%", "62.5%", "27%"], answer: "B", explanation: "12/15 × 100 = 80%." },
      { question: "Percentage purity measures:", options: ["Product obtained ÷ theoretical", "Pure reactant ÷ impure sample × 100", "Waste ÷ input", "Atoms conserved"], answer: "B", explanation: "Purity describes the reactant side of the calculation." },
      { question: "A yield above 100% suggests:", options: ["Excellent technique", "The product is wet or contaminated", "The reagent was limiting", "The equation was unbalanced"], answer: "B", explanation: "Extra mass usually means solvent/impurity retained in the product." },
    ],
  },
  "empirical-numericals": {
    practice: [
      "Convert percentage (or mass) composition to mole ratios and reduce to whole numbers.",
      "Scale the empirical formula by n = molar mass ÷ empirical formula mass.",
      "Cross-check: the empirical mass of the molecular formula must reproduce the given molar mass.",
    ],
    mcs: [
      { question: "A compound is 85.7% C and 14.3% H (C = 12, H = 1). Empirical formula:", options: ["CH", "CH₂", "CH₄", "C₂H₆"], answer: "B", explanation: "C 7.14, H 14.3 → ratio 1 : 2." },
      { question: "If the empirical formula is CH₂O (mass 30) and molar mass is 90, the molecular formula is:", options: ["CHO₃", "C₃H₆O₃", "C₂H₄O₂", "C₆H₁₂O₆"], answer: "B", explanation: "n = 90/30 = 3 → C₃H₆O₃." },
      { question: "Which data pair can give the molecular formula?", options: ["% composition alone", "Empirical formula + molar mass", "Colour and smell", "Melting point alone"], answer: "B", explanation: "The multiple n needs the molar mass." },
    ],
  },
  "mole-concept-practice": {
    practiceQuestions: [
      "How many moles are 4.4 g of CO₂, and how many molecules does that represent?",
      "What volume at STP is occupied by 0.75 mol of oxygen gas?",
      "Compare the number of atoms in 1 g of H₂ and 1 g of O₂ — which holds more, and why?",
    ],
  },
  "bohr-postulates": {
    practice: [
      "Sketch the energy-level diagram of hydrogen and label n = 1…∞ with E = −13.6/n² eV.",
      "Derive rₙ = 0.529 n² Å and Eₙ = −13.6/n² eV by combining Coulomb attraction with quantised angular momentum.",
      "Use ΔE = hν to compute the wavelength of the first Balmer line (n = 3 → 2).",
    ],
    mcs: [
      { question: "In Bohr's model, the angular momentum of the electron is:", options: ["nh/2π", "h/2π", "n²h", "nh"], answer: "A", explanation: "mvr = nh/2π is the quantisation postulate." },
      { question: "The energy of an electron in the n-th orbit of hydrogen is:", options: ["−13.6 n² eV", "−13.6/n² eV", "13.6/n eV", "+13.6/n² eV"], answer: "B", explanation: "Energy is negative (bound) and falls as 1/n²." },
      { question: "Bohr's model explains quantitatively:", options: ["Multi-electron spectra", "The hydrogen line spectrum", "Zeeman effect", "Chemical bonding"], answer: "B", explanation: "It is exact only for one-electron systems." },
      { question: "When an electron jumps from n = 4 to n = 2, the line belongs to:", options: ["Lyman series", "Balmer series", "Paschen series", "Brackett series"], answer: "B", explanation: "Series are named by the final level n = 2 → Balmer (visible)." },
    ],
  },
  "hydrogen-spectrum": {
    practice: [
      "List the five spectral series with their n₁ values: Lyman 1, Balmer 2, Paschen 3, Brackett 4, Pfund 5.",
      "Calculate the longest and shortest wavelengths of the Balmer series using 1/λ = R(1/4 − 1/n²).",
      "Show that the Lyman series lies wholly in the UV region by computing its limits.",
    ],
    mcs: [
      { question: "The Balmer series falls in the:", options: ["Ultraviolet", "Visible", "Infrared", "Microwave"], answer: "B", explanation: "Transitions ending at n = 2 give visible lines." },
      { question: "Rydberg constant R has the value:", options: ["1.097 × 10⁷ m⁻¹", "6.022 × 10²³", "9.11 × 10⁻³¹", "1.6 × 10⁻¹⁹"], answer: "A", explanation: "R = 1.097 × 10⁷ m⁻¹ for hydrogen." },
      { question: "As n increases, the spectral lines:", options: ["Widen and merge", "Come closer together (converge)", "Disappear", "Split into more colours"], answer: "B", explanation: "Levels crowd together near n = ∞, so lines converge." },
    ],
  },
  "bohr-defects": {
    practice: [
      "State the four classic defects: fails for multi-electron atoms, no fine structure, no Zeeman splitting, treats electrons as particles in fixed paths.",
      "Contrast each defect with the wave-mechanical (quantum) model that replaces it.",
      "Explain why Bohr still survives in textbooks — it gives exact H-atom energies with simple algebra.",
    ],
    mcs: [
      { question: "Bohr's theory fails for:", options: ["H atom", "He⁺ ion", "Li²⁺ ion", "Neutral He atom"], answer: "D", explanation: "It works only for one-electron (hydrogen-like) systems; neutral He has two electrons." },
      { question: "The Zeeman effect (line splitting in a magnetic field) is:", options: ["Explained by Bohr", "Not explained by Bohr", "A nuclear effect", "Only in X-rays"], answer: "B", explanation: "Bohr's circular orbits predict single lines, not split ones." },
      { question: "Bohr's theory could not assign:", options: ["Radii of orbits", "Energies of orbits", "Shapes of orbitals", "Frequencies of H lines"], answer: "C", explanation: "Orbital shapes come from wave mechanics, not Bohr's circles." },
    ],
  },
  "quantum-model": {
    practice: [
      "State de Broglie's relation λ = h/mv and compute λ for an electron accelerated through 100 V.",
      "Show why wave character is observable for electrons but negligible for cricket balls.",
      "Explain how the wave equation leads to orbitals as probability distributions, not paths.",
    ],
    mcs: [
      { question: "de Broglie wavelength is given by:", options: ["λ = hv", "λ = h/mv", "λ = mc²", "λ = mv/h"], answer: "B", explanation: "λ = h/p = h/mv." },
      { question: "Wave nature is significant for:", options: ["Cricket ball", "Moving electron", "Stationary bodies", "Planets"], answer: "B", explanation: "Only very small masses give measurable wavelengths." },
      { question: "The quantum mechanical model replaces Bohr's orbit with:", options: ["A larger circle", "An orbital — a probability cloud", "A straight line", "A fixed shell list"], answer: "B", explanation: "Ψ² gives probability density, not a path." },
    ],
  },
  "heisenberg": {
    practice: [
      "State Δx·Δp ≥ h/4π and show that measuring position exactly destroys knowledge of momentum.",
      "Compute Δp for an electron confined to an atom-sized Δx ≈ 10⁻¹⁰ m and compare with its actual momentum.",
      "Contrast the uncertainty principle with experimental error — it is a law of nature, not bad apparatus.",
    ],
    mcs: [
      { question: "The uncertainty principle states:", options: ["Δx·Δp = 0", "Δx·Δp ≥ h/4π", "Δx·Δp ≤ h", "Δx = Δp"], answer: "B", explanation: "Position and momentum cannot both be exact; the product has a floor." },
      { question: "The uncertainty principle is significant for:", options: ["Bullets", "Planets", "Electrons in atoms", "Large machinery"], answer: "C", explanation: "Only for particles of atomic mass does h/4π matter." },
      { question: "The concept that replaces exact orbits because of uncertainty is:", options: ["Shells", "Probability orbitals", "Fixed rings", "Ellipses"], answer: "B", explanation: "We can only speak of probability of finding the electron." },
    ],
  },
  "heisenberg-practice": {
    practiceQuestions: [
      "Why can we never know both the exact position and velocity of an electron? Answer with the inequality and one sentence.",
      "An electron is confined to 10⁻¹⁰ m. Estimate the minimum uncertainty in its momentum.",
      "Contrast 'measurement error' with Heisenberg's uncertainty — why are they not the same thing?",
    ],
  },
  "orbitals-shapes": {
    practice: [
      "Sketch the boundary surfaces of 1s, 2s, 2pₓ, 2p_y, 2p_z with their nodal planes.",
      "Relate each quantum number to its role: n → size/energy, l → shape, m → orientation, s → spin.",
      "Show why there is one s orbital but three p orbitals in each shell (m values).",
    ],
    mcs: [
      { question: "The shape of a p orbital is:", options: ["Spherical", "Dumbbell", "Tetrahedral", "Ring"], answer: "B", explanation: "p orbitals are dumbbell-shaped along one axis with a nodal plane." },
      { question: "The number of p orbitals in a shell (n ≥ 2) is:", options: ["1", "3", "5", "7"], answer: "B", explanation: "m = −1, 0, +1 for l = 1 → three orientations." },
      { question: "An s orbital is:", options: ["Directional", "Spherical and non-directional", "Planar", "Always empty"], answer: "B", explanation: "s orbitals have l = 0 and spherical symmetry." },
    ],
  },
  "orbitals-practice": {
    practiceQuestions: [
      "How do the shapes of s and p orbitals explain directional versus non-directional bonding?",
      "For n = 2, list all orbitals with their l and m values and draw their shapes.",
      "Why is a nodal plane essential to the shape of a p orbital?",
    ],
  },
  "aufbau-pauli-hund": {
    practice: [
      "Write configurations up to Z = 30 using the (n + l) rule, then check Cr and Cu anomalies.",
      "Apply Hund's rule to fill the 2p³ and 3d⁵ sets with parallel spins first.",
      "Show why Fe³⁺ = [Ar]3d⁵ is extra stable (half-filled set) when Fe loses 4s electrons first.",
    ],
    mcs: [
      { question: "The (n + l) rule says the orbital filled first is the one with:", options: ["Larger n", "Smaller n + l (and smaller n if tied)", "Larger l", "Largest n + l"], answer: "B", explanation: "Lower n + l means lower energy; ties go to smaller n." },
      { question: "Hund's rule demands:", options: ["Pairing at once", "Maximum multiplicity — single filling with parallel spins first", "Random filling", "Always filling s first"], answer: "B", explanation: "Degenerate orbitals take one electron each before pairing." },
      { question: "The configuration of Cr (Z = 24) is:", options: ["[Ar]3d⁴4s²", "[Ar]3d⁵4s¹", "[Ar]3d⁶", "[Ar]4s²4p⁴"], answer: "B", explanation: "Half-filled d⁵ plus single 4s is more stable." },
      { question: "Pauli's principle limits an orbital to:", options: ["1 electron", "2 electrons of opposite spin", "4 electrons", "8 electrons"], answer: "B", explanation: "No two electrons share all four quantum numbers." },
    ],
  },
  "cathode-rays": {
    examNotes: [
      "For 'properties of cathode rays', give four: straight-line travel, negative deflection in E and B fields, eject cathode material, penetrate thin metal foils.",
      "e/m = 1.759 × 10¹¹ C kg⁻¹ (Thomson) and e = 1.602 × 10⁻¹⁹ C (Millikan) — quote both values when asked for the electron's discovery chain.",
    ],
    importantTasks: [
      "Draw the discharge-tube labelling: cathode, anode, slits, electric plates, fluorescent screen.",
      "Rehearse the derivation chain: Thomson's e/m → Millikan's e → electron mass m = e ÷ (e/m).",
    ],
    specialNotes: [
      "Cathode-ray properties are independent of the gas and the cathode metal — this universality is the key evidence that electrons are building blocks of all atoms.",
      "At very low pressure (~10⁻⁴ atm) rays travel unimpeded; at higher pressure they are scattered — mention the pressure condition in long answers.",
    ],
  },
  "anode-rays": {
    examNotes: [
      "Canal (anode) rays confirm the proton: e/m depends on the gas used, unlike cathode rays — quote this contrast.",
      "Proton charge = +1.602 × 10⁻¹⁹ C, mass = 1.67 × 10⁻²⁷ kg ≈ 1836 × electron mass — memorise both numbers.",
    ],
    importantTasks: [
      "Explain why the perforated cathode is essential to observe canal rays passing through it.",
      "Tabulate the three subatomic particles with mass, charge and discoverer (e: Thomson, p: Goldstein, n: Chadwick).",
    ],
    specialNotes: [
      "Anode rays are not 'positive electrons' — they are ions of the residual gas; their nature changes with the gas filled.",
      "Goldstein discovered them in 1886, before the electron's e/m was measured (1897) — chronology earns marks.",
    ],
  },
  "neutron-particles": {
    examNotes: [
      "Chadwick (1932): Be + α → C + n; the neutron is neutral with mass 1.675 × 10⁻²⁷ kg, slightly heavier than the proton.",
      "List the fundamental particles of the atom with charge and mass — a guaranteed 2-mark table question.",
    ],
    importantTasks: [
      "Explain why the neutron's discovery was delayed: it carries no charge, so it escaped electric and magnetic deflection tests.",
      "State three uses of neutrons: nuclear fission initiation, isotope production, neutron diffraction studies.",
    ],
    specialNotes: [
      "Neutrons in the nucleus add mass without charge — they explain isotopes having the same Z but different A.",
      "Free neutrons are unstable (β-decay, half-life ≈ 11 minutes) — only bound neutrons are stable inside nuclei.",
    ],
  },
  "octet-theory": {
    exercises: [
      { id: "1", question: "State the octet rule and give one exception on each side.", steps: ["Atoms bond to reach 8 valence electrons (ns²np⁶)", "Fewer than 8: H (duplet), BeCl₂, BF₃", "More than 8: PCl₅ (10), SF₆ (12)"], answer: "Octet completed by transfer or sharing; exceptions exist above and below 8." },
      { id: "2", question: "Why do noble gases not form bonds easily?", steps: ["They already hold ns²np⁶", "No driving force to gain/lose/share electrons", "Very high ionization energies"], answer: "Their valence shells are already complete (octet + full duplet for He)." },
      { id: "3", question: "Define valence shell and valence electrons.", steps: ["Valence shell — outermost shell of an atom", "Valence electrons — electrons in it, which take part in bonding", "Na (2,8,1): valence shell n = 3, 1 valence electron"], answer: "Outermost shell; electrons in it are the valence electrons." },
    ],
  },
  "ionic-bond": {
    exercises: [
      { id: "1", question: "Show the formation of MgO by electron transfer.", steps: ["Mg (2,8,2) → Mg²⁺ + 2e⁻", "O (2,6) + 2e⁻ → O²⁻", "Electrostatic attraction Mg²⁺ O²⁻"], answer: "Mg²⁺O²⁻ — an ionic (electrovalent) lattice." },
      { id: "2", question: "Give three properties of ionic compounds with reasons.", steps: ["High m.p./b.p. — strong electrostatic lattice forces", "Conduct in melt/solution — free mobile ions", "Soluble in polar solvents — ion–dipole hydration"], answer: "High melting point; conducting when molten/dissolved; soluble in water." },
      { id: "3", question: "Why are ionic compounds brittle?", steps: ["Displacement of one layer along the lattice", "Like charges face each other", "Repulsion splits the crystal"], answer: "Layer shift brings like charges together and the crystal shatters." },
      { id: "4", question: "Why does NaCl not conduct electricity as a solid?", steps: ["Ions are fixed in the lattice", "No free charge carriers can move", "Only melting or dissolving frees them"], answer: "Ions are locked in place — conduction needs mobile ions." },
    ],
  },
  "covalent-bond": {
    exercises: [
      { id: "1", question: "Contrast covalent and coordinate covalent bonds with examples.", steps: ["Covalent — each atom gives one electron (H₂, CH₄)", "Coordinate — donor atom gives both (NH₄⁺, H₃O⁺)", "Once formed, both bonds are indistinguishable"], answer: "Shared pair mutually vs shared pair from one donor." },
      { id: "2", question: "State three properties of covalent compounds.", steps: ["Low m.p./b.p. — weak intermolecular forces", "Non-conductors — no ions or free electrons", "Soluble in non-polar solvents (like dissolves like)"], answer: "Low melting point; poor conduction; soluble in organic solvents." },
      { id: "3", question: "Why is diamond hard but graphite soft, both being covalent carbon?", steps: ["Diamond — 3-D network of C–C bonds in all directions", "Graphite — 2-D layers held by weak van der Waals forces", "Layers slide over each other"], answer: "Network structure vs layered structure with weak interlayer forces." },
    ],
    examNotes: [
      "For 'properties of covalent compounds' list four: low m.p., non-conducting, organic-solvent soluble, molecular reactions (slow) — with one-line reasons.",
      "Coordinate bonds: always name the donor (lone-pair owner) and acceptor, e.g. N→H⁺ in NH₄⁺.",
    ],
  },
  "lewis-structures": {
    exercises: [
      { id: "1", question: "Draw the Lewis structure of H₂O and NH₃ (describe lone pairs).", steps: ["H₂O: two O–H bonds + two lone pairs on O", "NH₃: three N–H bonds + one lone pair on N", "Octets complete on O and N"], answer: "O with 2 lone pairs; N with 1 lone pair." },
      { id: "2", question: "Draw the Lewis structure of CO₂ and state its geometry.", steps: ["C forms two double bonds with two O atoms", "No lone pairs on C", "Four electron regions → linear"], answer: "O=C=O, linear 180°." },
      { id: "3", question: "Show the Lewis structure of the hydronium ion H₃O⁺.", steps: ["O bonds to three H", "One lone pair remains on O", "Formal charge +1 on O"], answer: "Coordinate bond N→H⁺-type structure; O carries the positive charge." },
      { id: "4", question: "Why does BF₃ not complete neon's octet on B?", steps: ["B has 3 valence electrons → three bonds = 6 electrons", "No lone pair remains to donate", "Electron-deficient but stable"], answer: "B is electron-deficient (sextet) — BF₃ is a strong Lewis acid." },
    ],
  },
  "resonance": {
    exercises: [
      { id: "1", question: "Explain resonance in the ozone molecule O₃.", steps: ["Two canonical forms with the double bond on either side", "Real molecule is the resonance hybrid", "Both bonds equal (128 pm), angle ≈ 117°"], answer: "O₃ is a hybrid of two forms — equal O–O bonds, intermediate length." },
      { id: "2", question: "Why are all C–O bonds in CO₃²⁻ equal?", steps: ["Three equivalent canonical forms", "Double bond delocalised over three positions", "Bond order = (2 + 1 + 1)/3 = 1⅓"], answer: "The π bond is delocalised; each C–O bond has order 1⅓." },
      { id: "3", question: "State two conditions for resonance to occur.", steps: ["Same arrangement of atoms in all forms", "Same number of unpaired electrons; only π/lone-pair electrons shift", "Forms of comparable energy"], answer: "Fixed σ-skeleton; only electrons move between canonical forms." },
    ],
  },
  "vsepr": {
    exercises: [
      { id: "1", question: "Predict the shape of PCl₅ and SF₆ by VSEPR.", steps: ["PCl₅ — 5 bond pairs → trigonal bipyramidal (sp³d)", "SF₆ — 6 bond pairs → octahedral (sp³d²)", "Lone pairs: none on either central atom"], answer: "PCl₅ trigonal bipyramidal; SF₆ octahedral." },
      { id: "2", question: "Account for the bond angles in NH₃ (107°) and H₂O (104.5°).", steps: ["lp–bp repulsion > bp–bp repulsion", "NH₃: one lone pair squeezes the tetrahedron", "H₂O: two lone pairs squeeze further"], answer: "Lone-pair repulsions compress angles below 109.5°." },
      { id: "3", question: "Predict the shape of H₂S and PH₃.", steps: ["H₂S: 2 bonds + 2 lone pairs → bent (~92°, little hybridization)", "PH₃: 3 bonds + 1 lone pair → pyramidal (~93°)", "Both less distorted than the 2nd-row analogues"], answer: "H₂S bent; PH₃ pyramidal — near-90° angles." },
      { id: "4", question: "Why is CH₃Cl polar although CH₄ is not?", steps: ["CH₄ — four identical bond dipoles cancel", "CH₃Cl — one C–Cl dipole differs from three C–H dipoles", "Vector sum ≠ 0"], answer: "Asymmetric substitution leaves a net dipole." },
    ],
  },
  "vbt": {
    exercises: [
      { id: "1", question: "State the main idea of Valence Bond Theory.", steps: ["A covalent bond forms by overlap of half-filled atomic orbitals", "Electrons pair with opposite spins in the overlap region", "Greater overlap → stronger bond"], answer: "Bond = overlap of half-filled orbitals with spin pairing." },
      { id: "2", question: "Why is the H₂ bond weaker than the N₂ triple bond?", steps: ["H₂ — one σ overlap, bond energy 436 kJ/mol", "N₂ — σ + two π overlaps, bond energy 945 kJ/mol", "More shared electron density → stronger attraction"], answer: "N₂ has three overlapping pairs; H₂ has one." },
      { id: "3", question: "Distinguish σ and π overlap.", steps: ["σ — head-on overlap along the internuclear axis", "π — sideway overlap above and below the axis", "σ overlap is stronger than π"], answer: "Axial overlap (σ) vs lateral overlap (π)." },
    ],
  },
  "hybridization": {
    exercises: [
      { id: "1", question: "Describe sp² hybridization with an example.", steps: ["One s + two p orbitals mix → three sp² orbitals", "Trigonal planar, 120° apart", "BF₃: three sp²–p σ bonds; one unhybridized p stays free"], answer: "BF₃ — sp², trigonal planar 120°." },
      { id: "2", question: "Show that C in ethene is sp² hybridized.", steps: ["Each C bonds two H + one C → 3 regions", "Three sp² orbitals form σ bonds", "Unhybridized p orbitals overlap side-on → π bond"], answer: "Planar C₂H₄ with one C=C σ + π pair." },
      { id: "3", question: "Why does sp³ hybridization give 109.5°?", steps: ["Four equivalent orbitals repel equally", "Tetrahedral directions minimise repulsion", "CH₄ bond angle measured 109.5°"], answer: "Equal repulsion among four equivalent orbitals → tetrahedron." },
      { id: "4", question: "Relate hybridization to bond angle: sp, sp², sp³.", steps: ["sp — 180° (BeCl₂, C₂H₂)", "sp² — 120° (BF₃, C₂H₄)", "sp³ — 109.5° (CH₄)"], answer: "More s-character → larger angle: 180° > 120° > 109.5°." },
    ],
  },
  "vdw-hbond": {
    exercises: [
      { id: "1", question: "Arrange van der Waals forces, dipole–dipole and hydrogen bonds by strength.", steps: ["van der Waals (London) — weakest, temporary dipoles", "Dipole–dipole — permanent dipoles", "Hydrogen bond — H attached to F/O/N, strongest of the three"], answer: "London < dipole–dipole < hydrogen bond." },
      { id: "2", question: "Explain why ice floats on water.", steps: ["H-bonds lock molecules into an open hexagonal lattice", "Lattice has more empty space than liquid water", "Density of ice ≈ 0.92 g/cm³ < water"], answer: "The open H-bonded structure makes ice less dense." },
      { id: "3", question: "Why is HF a liquid but HCl a gas at room temperature?", steps: ["HF forms extended H-bond chains", "HCl has only weak dipole forces (Cl less electronegative)", "Extra energy needed to break H-bonds"], answer: "Intermolecular hydrogen bonding in HF raises its boiling point." },
      { id: "4", question: "Define molecular solids with one example.", steps: ["Molecules held by van der Waals forces", "Soft, low m.p., volatile", "Examples: I₂, dry ice (CO₂), naphthalene"], answer: "I₂ or CO₂ (dry ice) — soft, low-melting molecular crystals." },
    ],
  },
  "metallic-bond": {
    exercises: [
      { id: "1", question: "Describe the electron-sea model of metallic bonding.", steps: ["Metal cations occupy lattice points", "Delocalised valence electrons form a mobile 'sea'", "Electrostatic attraction holds the lattice"], answer: "Cations in a sea of delocalised electrons." },
      { id: "2", question: "Explain two properties of metals from the electron-sea model.", steps: ["Conduction — free electrons move under a field", "Malleability — non-directional bonding lets layers slide", "Both follow from electron mobility and delocalisation"], answer: "Electrical/thermal conduction and malleability." },
      { id: "3", question: "Why do metals have high melting points?", steps: ["Strong cation–electron attraction throughout the lattice", "More valence electrons → stronger sea (W m.p. 3400 °C)", "Small cations pull harder"], answer: "Strong, non-directional electrostatic attraction across the whole lattice." },
    ],
  },
  "periodic-law": {
    exercises: [
      { id: "1", question: "State the modern periodic law and write one anomaly it removes.", steps: ["Properties are a periodic function of atomic number", "Te (127.6) before I (126.9) in mass order is wrong chemically", "Ordering by Z places I after Te correctly"], answer: "Modern law uses Z; the Te/I inversion disappears." },
      { id: "2", question: "Define a period and a group in the long-form table.", steps: ["Period — horizontal row; same number of shells", "Group — vertical column; same outer-shell electrons", "7 periods, 18 groups in the modern table"], answer: "7 periods and 18 groups." },
      { id: "3", question: "Why is the 2nd period called the bridge (typical) period?", steps: ["Li–F set the pattern of all chemistry below", "No d orbitals — properties differ sharply from period 3", "Diagonal relationships begin here"], answer: "Its elements define the properties their group members repeat." },
    ],
  },
  "periodic-trends": {
    exercises: [
      { id: "1", question: "Explain the trend of atomic radius across period 3 (Na → Cl).", steps: ["Same shell (n = 3) filled across the period", "Z_eff = Z − σ rises as Z grows", "Greater pull contracts the shell"], answer: "Radius falls from Na (186 pm) to Cl (99 pm)." },
      { id: "2", question: "Why does ionization energy fall down group 1?", steps: ["Each step adds a shell", "Outer electron farther from nucleus", "Inner shells shield (σ rises) → easier removal"], answer: "Size and shielding increase; IE decreases Li > Na > K > Rb > Cs." },
      { id: "3", question: "Why is the electron affinity of Cl higher than F?", steps: ["F's compact 2p shell forces the incoming electron next to existing pairs", "Repulsion reduces the energy released", "Cl's larger 3p shell relieves repulsion"], answer: "Inter-electronic repulsion in small F lowers its EA below Cl." },
      { id: "4", question: "Arrange Na, Mg, Al by metallic character and justify.", steps: ["Metallic character = ease of losing electrons", "IE₁ rises Na < Mg < Al", "Loss becomes harder across the period"], answer: "Na > Mg > Al (decreasing metallic character)." },
    ],
  },
  "periodic-trend-practice": {
    practiceQuestions: [
      "Explain the small increases and dips in ionization energy across period 2 (B < Be, O < N) using subshell stability.",
      "Compare the ionic radii of the isoelectronic series O²⁻, F⁻, Na⁺, Mg²⁺ and justify the order.",
      "Relate electronegativity difference to bond type: pick Na–Cl, H–Cl, Cl–Cl and classify each bond.",
    ],
  },
};
