// Optional-field content — class-11 chemistry leftovers (atomic structure, stoichiometry,
// states of matter, hydrocarbons, redox). Fills only EMPTY/missing fields.

export const RECORDS = {
  "class-11/chemistry/aromatic-hydrocarbons/02-benzene": {
    universalFacts: [
      "Benzene's formula C₆H₆ (degree of unsaturation 4) puzzled chemists for decades: Kekulé's 1865 ring with alternating double bonds explained the formula, but benzene's refusal to add like alkenes demanded the resonance picture.",
      "All six C–C bonds in benzene measure 139 pm — exactly between a single bond (154 pm) and a double bond (134 pm) — the experimental fingerprint of delocalisation.",
      "Benzene's heat of hydrogenation is 208 kJ/mol versus an expected 360 kJ/mol for three isolated double bonds — the 152 kJ/mol gap is the resonance energy, the stability premium of aromaticity.",
    ],
  },
  "class-11/chemistry/aromatic-hydrocarbons/02-kekule-structure-of-benzene-resonance-and-isomerism-in-benzene": {
    universalFacts: [
      "Kekulé reportedly dreamed of a snake seizing its own tail (ouroboros) — the inspiration for benzene's ring structure, presented in 1865 and refined in 1872 with oscillating double bonds.",
      "Resonance structures are not real alternating forms: benzene is a single hybrid whose true structure lies between the two Kekulé drawings — the o-/m-/p- disubstitution pattern settled the ring question.",
    ],
  },
  "class-11/chemistry/aromatic-hydrocarbons/03-preparation-properties-and-uses-of-benzene": {
    universalFacts: [
      "Industrial benzene comes mainly from catalytic reforming of petroleum naphtha and from pyrolysis gasoline — coal-tar distillation, the nineteenth-century source, now supplies only a small fraction.",
      "Benzene is a confirmed carcinogen (leukaemia risk), so modern laboratories substitute toluene where the solvent's aromaticity, not benzene itself, is needed.",
      "Annual world benzene production exceeds 50 million tonnes, feedstock for styrene, cumene, cyclohexane and nylon's adipic acid — the aromatic platform chemical.",
    ],
  },
  "class-11/chemistry/atomic-structure/01-rutherford-alpha-particle-scattering": {
    keyPoints: [
      "The gold-foil experiment's numbers tell the story: most α-particles passed straight through (atom mostly empty), about 1 in 8000 deflected beyond 90° (a dense positive core), and ~1 in 10⁴ bounced back.",
      "The nucleus holds 99.9 % of the atom's mass in ~10⁻¹⁵ m — the atom is 10⁵ times wider than its core, the emptiness that lets α-particles sail through electron clouds.",
    ],
    importantConcepts: [
      "Rutherford's planetary model: electrons orbit a tiny positive nucleus like planets around the sun — electrostatic attraction replacing gravity. Example: the model predicted atomic size ~10⁻¹⁰ m correctly but could not explain why orbiting electrons do not radiate away their energy.",
      "Deflection geometry fixes nuclear size: the rare back-scattering of 5.5 MeV α-particles sets an upper bound of ~10⁻¹⁴ m on the nucleus — far smaller than the atom's 10⁻¹⁰ m. Example: the closer the α-particle's aim to the centre, the larger the deflection, following a 1/sin⁴(θ/2) law that Rutherford's analysis confirmed.",
    ],
    examShortTricks: [
      "Quote the three observations in order (mostly straight through, some large deflections, rare bounce-backs) and pair each with its conclusion — the observation-conclusion pairing is the whole answer.",
      "Size comparison memory hook: nucleus : atom = cricket ball : the stadium it sits in — the ratio carries the model's meaning.",
    ],
    importantStatements: [
      "Rutherford's scattering experiment established that an atom's positive charge and nearly all its mass are concentrated in a tiny central nucleus.",
      "Most of the atom is empty space, which is why the great majority of α-particles pass through the gold foil undeflected.",
    ],
  },
  "class-11/chemistry/atomic-structure/02-postulates-of-bohr-s-atomic-model-and-its-application": {
    importantConcepts: [
      "Bohr's postulates in compact form: (1) electrons move in fixed circular orbits with quantised angular momentum mvr = nh/2π; (2) no radiation while in an orbit; (3) radiation occurs only on jumping between orbits, hν = E₂ − E₁.",
      "The model's numerical victories: hydrogen's radius rₙ = 0.529n² Å and energy Eₙ = −13.6/n² eV fall straight out of the postulates. Example: r₂ = 2.12 Å, E₂ = −3.4 eV — the level diagram of every hydrogen question.",
      "Bohr's model explains atomic spectra as level differences: the Balmer, Lyman and Paschen series are transitions to n = 2, 1, 3 respectively. Example: 3→2 gives 656 nm red, the first line an exam asks for.",
    ],
  },
  "class-11/chemistry/atomic-structure/02-rutherford-stability-crisis": {
    keyPoints: [
      "The classical crisis: an orbiting electron is an accelerating charge, and Maxwell's theory demands it radiate energy continuously — the orbit should shrink in ~10⁻⁸ seconds.",
      "The observed contradiction: atoms are stable and their spectra are sharp lines, not the continuous rainbow a spiralling electron would emit.",
    ],
    importantConcepts: [
      "Classical electrodynamics kills the planetary atom: radiation carries away energy, so the orbit radius decays and the electron spirals into the nucleus. Example: the calculated collapse time of ~10⁻⁸ s versus the observed permanence of matter — a factor of 10¹⁶.",
      "Bohr's escape: quantum conditions (fixed orbits, no radiation inside them) forbid the classical spiral — a deliberate rule imposed to save the atom, justified by its successes.",
    ],
    examShortTricks: [
      "Name the two classical failures separately: (1) instability (radiating orbit collapse) and (2) wrong spectrum (continuous vs line) — each needs its own sentence.",
      "Quote the collapse time ~10⁻⁸ s to make the crisis quantitative — one number separates a good answer from a vague one.",
    ],
    importantStatements: [
      "Classical physics predicted that an orbiting electron would radiate continuously and collapse into the nucleus, contradicting the observed stability of atoms.",
      "Bohr resolved the crisis by postulating stationary states in which electrons do not radiate.",
    ],
  },
  "class-11/chemistry/atomic-structure/04-defects-of-bohr-s-theory": {
    importantConcepts: [
      "Fine structure: high-resolution spectroscopy shows each hydrogen line is a cluster of close lines (doublets) — Bohr's single quantum number n cannot produce them.",
      "Zeeman and Stark effects: magnetic and electric fields split spectral lines further — a model with only circular orbits in a central field has no room for these splits.",
      "Multi-electron failure: the model works only for hydrogen and hydrogen-like ions (He⁺, Li²⁺); electron-electron repulsion breaks its simple energy formula. Example: helium's spectrum defies Eₙ = −13.6Z²/n² once two electrons share the atom.",
      "Wave nature ignored: de Broglie showed electrons are waves; Bohr's fixed particle-orbits give no account of why mvr = nh/2π should hold at all.",
    ],
    examShortTricks: [
      "List four defects in four lines: fine structure, Zeeman/Stark splitting, multi-electron failure, no wave picture — one sentence each with its evidence.",
      "Connect each defect to its fix: Sommerfeld's elliptical orbits, quantum mechanics' orbitals — showing the model's historical role.",
    ],
    importantStatements: [
      "Bohr's model, though successful for hydrogen, fails to explain fine structure, the Zeeman and Stark effects, and the spectra of multi-electron atoms.",
      "The model's quantisation condition was an ad hoc postulate until de Broglie's wave hypothesis gave it a physical basis.",
    ],
  },
  "class-11/chemistry/atomic-structure/05-elementary-idea-of-quantum-mechanical-model-de-broglie-s-wave-equation": {
    importantConcepts: [
      "The quantum mechanical model replaces orbits with orbitals: regions of maximum probability of finding the electron — |ψ|² as a probability cloud. Example: the 1s orbital is a sphere of 90 % probability at 1.4 Å for hydrogen, not a tracked path.",
      "The wave equation's meaning: ψ itself has no direct physical meaning, but ψ² gives probability density — Born's interpretation that made the wave function operational.",
      "Quantum numbers emerge from the mathematics: n (size/energy), l (shape), m (orientation), s (spin) — four numbers specify an electron's state completely. Example: 2pₓ is n = 2, l = 1, m = −1, spin ½.",
    ],
    examShortTricks: [
      "Orbit vs orbital in one line: orbit = Bohr's fixed path (now abandoned); orbital = probability region — the vocabulary distinction examiners probe.",
      "Quote de Broglie's bridge: λ = h/mv gives the electron at 100 V a wavelength of 1.23 Å — atomic-scale waves make wave mechanics plausible.",
    ],
    importantStatements: [
      "The quantum mechanical model describes the electron by a wave function whose square gives the probability density of finding it at a point.",
      "Atomic orbitals are regions of space where the probability of finding the electron is maximum.",
    ],
  },
  "class-11/chemistry/atomic-structure/06-heisenberg-s-uncertainty-principle-and-concept-of-probability": {
    importantConcepts: [
      "The uncertainty statement: Δx·Δp ≥ h/4π — position and momentum cannot both be known exactly, a property of nature, not of instruments. Example: pinning an electron to its atom (Δx ~ 10⁻¹⁰ m) forces a momentum uncertainty of ~10⁻²⁴ kg·m/s — comparable to the momentum itself.",
      "Probability replaces trajectory: because position and momentum are mutually fuzzy, the electron's 'path' dissolves into an orbital — the conceptual foundation of the quantum model. Example: the 1s orbital's probability cloud replaces Bohr's circle.",
      "Why macroscopic objects escape: for a 1 g ball at 1 m/s, Δx from the same relation is ~10⁻³² m — unmeasurably small; quantum fuzziness is a small-mass phenomenon.",
    ],
    examShortTricks: [
      "Memorise the inequality Δx·Δp ≥ h/4π and one worked number (electron in atom) — the pair carries any uncertainty answer.",
      "Distinguish measurement limitation (classical) from fundamental indeterminacy (quantum): the principle says nature itself is fuzzy, not our instruments.",
    ],
    importantStatements: [
      "Heisenberg's uncertainty principle states that the position and momentum of a particle cannot simultaneously be determined with arbitrary precision.",
      "The principle's consequence for atoms is that electron trajectories must be replaced by probability distributions — orbitals.",
    ],
  },
  "class-11/chemistry/atomic-structure/06-heisenberg-uncertainty": {
    importantConcepts: [
      "Δx·Δp ≥ h/4π is nature's own rule: sharper position forces blurrier momentum — an electron confined to the nucleus-sized Δx ~ 10⁻¹⁵ m would need impossible relativistic energies.",
      "Uncertainty kills the orbit: a definite Bohr path means exact position AND momentum, which the principle forbids — hence orbitals as probability clouds. Example: hydrogen's 1s cloud, densest at 0.529 Å.",
    ],
    examShortTricks: [
      "Compute one example and quote the conclusion: electron confined to 10⁻¹⁰ m ⇒ Δp ≥ 1.05 × 10⁻²⁴ kg·m/s — momentum uncertainty comparable to its orbit momentum, so paths are meaningless.",
      "Contrast macro and micro: the same Δx for a cricket ball gives Δp ~ 10⁻³⁴ — unobservable; uncertainty is quantum-only.",
    ],
    importantStatements: [
      "It is impossible to determine simultaneously the exact position and exact momentum of a microscopic particle.",
      "Uncertainty is intrinsic to quantum systems, not a defect of measurement technique.",
    ],
  },
  "class-11/chemistry/atomic-structure/08-orbitals-shapes": {
    importantConcepts: [
      "s orbitals are spherical: probability density depends only on distance from the nucleus — the same in every direction. Example: 1s is a simple sphere; 2s adds an inner node (a zero-probability shell).",
      "p orbitals are dumbbell-shaped along the axes: three of them (pₓ, p_y, p_z) at right angles, each with a nodal plane through the nucleus. Example: p_z has zero probability in the xy-plane — the node is the shape's boundary.",
      "d orbitals begin with n = 3: five shapes — four cloverleafs and one (d_z²) with a doughnut ring — the beginning of transition-metal chemistry. Example: the d_xy lobes lie between the axes, the geometry behind ligand-field splitting.",
      "Nodes encode quantum numbers: an orbital has n − 1 total nodes, l of them angular — 2s has one radial node, 2p has one angular node. Example: count nodes to identify the orbital from its probability map.",
    ],
    examShortTricks: [
      "Shape-memory set: s = sphere, p = dumbbell (3 orientations), d = cloverleaf (5 orientations) — quote the count and the shape in one line each.",
      "Nodal arithmetic: total nodes = n − 1, angular = l, radial = n − l − 1 — verify any orbital's picture in one line.",
    ],
    importantStatements: [
      "Orbital shapes represent surfaces of constant probability density, not paths of the electron.",
      "The number and orientation of orbitals increase with shell: one s, three p, five d, seven f.",
    ],
  },
  "class-11/chemistry/atomic-structure/09-aufbau-principle-pauli-s-exclusion-principle-hund-s-rule-and-electronic-configurations-of-atoms-": {
    importantConcepts: [
      "Aufbau: fill orbitals in order of increasing (n + l) energy — 1s, 2s, 2p, 3s, 3p, 4s, 3d, 4p… Example: potassium is 1s²2s²2p⁶3s²3p⁶4s¹, not 3d¹ — 4s lies below 3d.",
      "Pauli's exclusion: no two electrons in an atom share all four quantum numbers — an orbital holds at most two electrons of opposite spin. Example: the 1s orbital's pair has (n=1, l=0, m=0, +½) and (…, −½).",
      "Hund's rule: degenerate orbitals fill singly first, with parallel spins, before pairing — half-filled stability. Example: nitrogen is 2p¹2p¹2p¹ (three unpaired), not 2p²2p¹ — which is why nitrogen is paramagnetic.",
      "Writing configurations: use the aufbau order, verify electron count = atomic number, then check for exceptional stability (Cr: 3d⁵4s¹; Cu: 3d¹⁰4s¹). Example: chromium's half-filled d-shell beats the expected 3d⁴4s².",
    ],
    examShortTricks: [
      "Diagonal rule draws the fill order in ten seconds — memorise it, then every configuration is mechanical.",
      "Check unpaired electrons for magnetism questions: count singly-occupied orbitals — Fe³⁺ (3d⁵) has five, hence strongly paramagnetic.",
    ],
    importantStatements: [
      "Electrons fill orbitals in order of increasing energy, each orbital holding a maximum of two electrons of opposite spin.",
      "Degenerate orbitals are occupied singly with parallel spins before pairing occurs.",
    ],
  },
  "class-11/chemistry/atomic-structure/20-atom-and-dalton-atomic-theory": {
    keyPoints: [
      "Dalton's five postulates (1808): matter is made of indivisible atoms; atoms of an element are identical; atoms combine in fixed ratios; compounds form by simple whole-number unions; atoms are only rearranged, never created or destroyed, in reactions.",
    ],
    importantConcepts: [
      "Dalton's atoms explained the mass laws before they were discovered independently — conservation and definite proportions follow directly from indivisibility and identity. Example: hydrogen + oxygen always gives water with H:O mass ratio 1:8 — fixed because atoms combine as units.",
      "Modern verdicts on each postulate: indivisibility fell (electron, proton, neutron), identity fell (isotopes), but whole-number combination and rearrangement survived — the theory's surviving core.",
    ],
    examShortTricks: [
      "Structure the answer as 'postulate → modern status': five rows, two columns — the exam-ready format for theory-evaluation questions.",
    ],
    importantStatements: [
      "Dalton's atomic theory explained the laws of chemical combination by proposing indivisible, identical atoms combining in whole-number ratios.",
      "The discovery of subatomic particles and isotopes required modifications, but the theory's central idea — atoms as the units of chemical change — remains.",
    ],
  },
  "class-11/chemistry/atomic-structure/24-atomic-number": {
    keyPoints: [
      "Atomic number Z = number of protons = the element's identity card: change Z and you change the element; change only neutrons and you get an isotope.",
      "Mosekley's 1913 X-ray work ordered elements by Z, not by mass — the periodic law's true basis, fixing tellurium-iodine and argon-potassium anomalies.",
    ],
    importantConcepts: [
      "Z determines everything: electron count in a neutral atom, chemical behaviour, position in the periodic table. Example: Z = 6 is carbon (four valence electrons, organic chemistry's backbone) regardless of whether the isotope is C-12 or C-14.",
      "Ions preserve Z: Fe²⁺ and Fe³⁺ both have Z = 26 — they differ in electrons (24, 23), not in identity; the nuclear charge is untouchable by chemistry.",
    ],
    examShortTricks: [
      "For any symbol ₐXᵇ, read Z = a, mass number = b, neutrons = b − a — the three quantities in one substitution.",
      "Isotope questions: same Z, different A — write the neutron counts for each isotope to show the difference.",
    ],
    importantStatements: [
      "The atomic number of an element equals the number of protons in the nucleus of its atom and defines the element's identity.",
      "Isotopes of an element share the same atomic number but differ in mass number.",
    ],
  },
  "class-11/chemistry/atomic-structure/26-isobars-isotones-isodiaphers": {
    keyPoints: [
      "Four nuclear families by their number-pairs: isotopes (same Z, different A — ¹H, ²H, ³H), isobars (same A, different Z — ¹⁴C and ¹⁴N), isotones (same neutrons — ³H and ¹⁴C have 2 and 8... use ³⁶S and ³⁷Cl with 20 neutrons each), isodiaphers (same A − Z difference).",
    ],
    importantConcepts: [
      "Isotopes share chemistry, differ in mass: same electrons, so the same reactions; radio-dating and tracing exploit the mass difference. Example: ¹²C and ¹⁴C behave identically in metabolism — which is why ¹⁴C dates organic matter.",
      "Isobars share mass, differ in chemistry: different elements with the same mass number. Example: ⁴⁰Ar, ⁴⁰K, ⁴⁰Ca — three elements, one mass; potassium-argon dating rests on this family.",
      "Isotones share neutron count: n = A − Z equal. Example: ³⁶S (16 p, 20 n) and ³⁷Cl (17 p, 20 n) — same neutrons, neighbours on the chart.",
    ],
    examShortTricks: [
      "Compute before classifying: write (Z, A − Z) for each species, then compare — the numbers decide the family, never the name.",
      "Family-memory line: 'Isotopes = same protons; isobars = same mass; isotones = same neutrons; isodiaphers = same (A − Z)'.",
    ],
    importantStatements: [
      "Isotopes have identical atomic numbers but different mass numbers; isobars have identical mass numbers but different atomic numbers.",
      "Isotones are nuclides containing the same number of neutrons.",
    ],
  },
  "class-11/chemistry/atomic-structure/27-thomson-plum-pudding-model": {
    keyPoints: [
      "Thomson's 1904 model: the atom is a sphere of positive charge with electrons embedded like plums in a pudding — overall neutral, radius ~10⁻¹⁰ m.",
    ],
    importantConcepts: [
      "Thomson's model explained what was then known: neutrality (equal positive and negative charge), ionisation (electrons could be removed), and atomic stability (electrons in equilibrium positions). Example: it predicted small-angle α-scattering only — which Rutherford's data then demolished.",
      "The model's death by experiment: large-angle α deflections are impossible off a diffuse positive sphere — Rutherford's gold foil replaced the pudding with a nucleus. Example: Thomson's own assistant Rutherford did the killing — a rare student-supersedes-teacher story.",
    ],
    examShortTricks: [
      "State the model, its one success (neutrality, small-angle scattering), and its failure (large-angle deflections) — three sentences, full marks.",
      "Link the model to the cathode-ray discovery: Thomson identified the electron in 1897 and built the atom around it — history in one line.",
    ],
    importantStatements: [
      "Thomson proposed that an atom is a uniform sphere of positive charge in which electrons are embedded, giving overall neutrality.",
      "The model could not explain the large-angle scattering of α-particles, which led to its replacement by Rutherford's nuclear model.",
    ],
  },
  "class-11/chemistry/bio-inorganic-chemistry/02-ion-pumps-and-metal-toxicity": {
    formulas: [
      "Na⁺/K⁺-ATPase stoichiometry: 3 Na⁺ out : 2 K⁺ in per ATP hydrolysed — the pump that keeps the nerve's resting potential at −70 mV.",
      "Calcium pump: Ca²⁺-ATPase moves 2 Ca²⁺ per ATP, keeping cytoplasmic Ca²⁺ at ~100 nM against a reservoir of ~1 mM — a 10⁴-fold gradient.",
    ],
    keyPoints: [
      "Ion pumps are ATP-powered metal transporters: they spend energy to maintain gradients that nerves, muscles and kidneys consume. Example: the brain spends ~20 % of the body's ATP mostly on Na⁺/K⁺ pumping.",
    ],
    importantConcepts: [
      "Gradient = energy currency: ion pumps build electrochemical gradients that channels and symporters later spend — the cell's battery. Example: glucose uptake in the gut rides the Na⁺ gradient the pump built.",
      "Metal toxicity = the wrong metal in the right binding site: Pb²⁺ mimics Ca²⁺ in bones and nerves; Hg²⁺ binds thiols in enzymes; Cd²⁺ replaces Zn²⁺ in enzymes. Example: lead's interference with haem synthesis causes anaemia — toxicity as molecular impersonation.",
      "Chelation therapy: EDTA, DMSA and dimercaprol wrap toxic metals in soluble complexes the kidney can excrete. Example: dimercaprol's two thiols grab Hg²⁺ or As³⁺ specifically — the antidote shaped like the poison's binding preference.",
    ],
    examples: [
      "Example: thallium poisoning treated with Prussian blue — the ion-exchange lattice traps Tl⁺ in the gut, breaking the enterohepatic cycle.",
      "Example: iron overload (thalassaemia) managed with desferrioxamine — a chelator whose six donors wrap Fe³⁺ into an excretable complex.",
    ],
    examShortTricks: [
      "Ion-pump answers: name the pump, its stoichiometry, and its physiological job — three lines each for Na⁺/K⁺ and Ca²⁺ pumps.",
      "Toxicity answers follow the mimicry logic: name the toxic metal, the essential metal it mimics, the target site, the chelator — a four-step chain.",
    ],
    importantStatements: [
      "Ion pumps use ATP hydrolysis to maintain ionic gradients essential for nerve conduction, muscle contraction and cellular volume control.",
      "Metal toxicity commonly arises when a toxic metal mimics an essential one at biological binding sites; chelation therapy exploits selective complexation to remove it.",
    ],
  },
  "class-11/chemistry/chemical-bonding-and-shapes-of-molecules/04-molecular-orbital-theory": {
    universalFacts: [
      "MO theory's triumph: O₂ is paramagnetic — two unpaired electrons in antibonding π* orbitals — a fact valence-bond theory cannot explain, and the standard proof that orbitals delocalise over the whole molecule.",
      "Bond order from MO filling: (bonding − antibonding)/2 gives O₂ = 2, N₂ = 3, He₂ = 0 — helium's bond order zero is why He₂ does not exist.",
      "MO order differs between light and heavier diatomics: for B₂–N₂ the σ2p lies above the π2p pair, for O₂–F₂ below — the s-p mixing that exam questions love to test.",
    ],
  },
  "class-11/chemistry/classification-of-elements-and-periodic-table/03-iupac-classification-of-elements": {
    formulas: [
      "IUPAC period naming: periods 1–7 with elements 119 → 'Uue' (un-un-enium), 120 → 'Ubn' — the temporary-name rule: digit roots un(1), bi(2), tri(3), quad(4), pent(5), hex(6), sept(7), oct(8), enn(9) + '-ium'.",
      "Block classification: s-block (groups 1–2), p-block (13–18), d-block (3–12), f-block (lanthanoids/actinoids) — read the block from the last-filled orbital's letter.",
    ],
    importantConcepts: [
      "The modern periodic law: properties are periodic functions of atomic number Z, not mass — Moseley's X-ray ordering resolved the mass-anomaly pairs. Example: Te (127.6) before I (126.9) sits correctly by Z.",
      "s, p, d, f blocks map to chemistry: s = reactive metals, p = metals + nonmetals + noble gases, d = transition metals, f = inner transition — the block predicts the character. Example: d-block's variable oxidation states come from d-electron availability.",
      "Groups and periods as electron bookkeeping: group number ≈ valence electrons (s/p blocks); period number = highest principal shell. Example: chlorine (period 3, group 17) — 7 valence electrons in n = 3.",
    ],
    examples: [
      "Example: element 115 (Moscovium, Mc) sits in period 7, group 15, p-block — predicted properties from its position, confirmed after synthesis.",
      "Example: hydrogen's lonely placement — one electron but nonmetal behaviour; its position atop group 1 is a convention, not a family resemblance.",
    ],
    universalFacts: [
      "The IUPAC recognises 118 elements; elements 113–118 (Nh, Fl, Mc, Lv, Ts, Og) were named in 2016, completing period 7.",
      "The f-block's 14-member rows reflect the seven f orbitals' 14-electron capacity — the table's shape is orbital geometry made visible.",
    ],
    importantStatements: [
      "The modern periodic table arranges elements by increasing atomic number, with properties recurring periodically because of repeating valence-shell configurations.",
      "Elements are classified into s, p, d and f blocks according to the orbital into which the distinguishing electron enters.",
    ],
  },
  "class-11/chemistry/fundamental-principles-organic/02-isomerism": {
    universalFacts: [
      "Isomer counts explode with carbon number: C₄H₁₀ has 2 isomers, C₅H₁₂ has 3, C₁₀H₂₂ has 75 — the combinatorial root of organic chemistry's size.",
      "Optical isomerism's biological bite: thalidomide's two enantiomers differed in safety — one sedative, one teratogen; the drug molecule's handedness is not a chemical detail but a pharmacological fate.",
      "Geometrical isomerism needs a locked frame: restricted rotation (C=C or a ring) plus two different groups on each carbon — but-2-ene's cis/trans pair differ in boiling point by 4 °C.",
    ],
  },
  "class-11/chemistry/hydrocarbons/01-alkanes": {
    universalFacts: [
      "Alkane boiling points rise with chain length (methane −162 °C to decane 174 °C) and fall with branching — isobutane boils 11 °C below butane because spheres touch less than rods.",
      "Methane's hydration number: each C₄+ alkane's viscosity, flammability and lubricity follow the same chain-length logic — petrol (C₅–C₁₀), diesel (C₁₀–C₁₆), wax (C₂₀+), a molecular ladder of fuels.",
      "The free-radical halogenation mechanism was proven by photochemistry: no reaction in the dark, explosive rates in sunlight — Cl₂ photolysis to Cl· radicals is the ignition key.",
    ],
  },
  "class-11/chemistry/hydrocarbons/02-alkenes": {
    universalFacts: [
      "Ethene ripens fruit: the plant hormone ethene triggers the banana-avocado climacteric — 'one rotten apple spoils the barrel' is ethene chemistry in proverb form.",
      "Markovnikov's rule is electron logic, not magic: H⁺ adds to the carbon bearing MORE hydrogens because that builds the more stable (more substituted) carbocation — the rule is the intermediate's stability made visible.",
      "Polythene's story: ethene polymerised under 1000 atm at 200 °C (ICI, 1933) became the world's most-produced plastic — an alkene's double bond turned into a global material.",
    ],
  },
  "class-11/chemistry/oxidation-reduction/01-redox-concepts": {
    universalFacts: [
      "OXIDATION IS LOSS (of electrons/hydrogen), REDUCTION IS GAIN — OIL RIG; the memory hook survives because it tracks all four historical definitions (oxygen, hydrogen, electrons, oxidation number).",
      "Redox is always paired: the oxidising agent is itself reduced — Fe²⁺ loses an electron to Ce⁴⁺ and the cerium takes it; there is no naked electron transfer without both partners.",
      "Oxidation numbers resolve ambiguous cases: in H₂O₂ oxygen averages −1 (between −2 and 0); in Fe₃O₄ iron averages +8/3 — fractional values signal mixed valence states.",
    ],
  },
  "class-11/chemistry/oxidation-reduction/03-electrolysis": {
    examShortTricks: [
      "Cathode = reduction, anode = oxidation, in BOTH electrolytic and galvanic cells — the polarity differs, the chemistry does not; the memory hook 'AN OX, RED CAT' works everywhere.",
      "Quantify with Faraday: 1 F (96,500 C) deposits 1 equivalent — for Cu²⁺ (n = 2), 1 F gives half a mole = 31.75 g; convert charge → moles of electrons → product in two steps.",
      "Prefer discharge of the ion lower in the electrochemical series: concentrated NaCl gives Cl₂ at the anode (not O₂) because Cl⁻ discharges over water despite the series — overpotential decides real cells.",
    ],
  },
  "class-11/chemistry/states-of-matter/02-gas-laws-boyle-s-law-charles-law-avogadro-s-law-combined-gas-equation-dalton-s-law-of-partial-pr": {
    formulas: [
      "Boyle: P₁V₁ = P₂V₂ (T fixed) — 2 L at 1 atm → 1 L at 2 atm; the piston's inverse trade.",
      "Charles: V₁/T₁ = V₂/T₂ (P fixed) — 2 L at 300 K → 2.2 L at 330 K; volume grows as kelvin grows.",
      "Avogadro: equal volumes, equal molecules at same T, P — 22.4 L per mole at STP, the molar volume.",
      "Combined: P₁V₁/T₁ = P₂V₂/T₂ — merge Boyle and Charles for any two-state comparison.",
      "Dalton: P_total = P₁ + P₂ + … — air at 1 atm ≈ 0.78 (N₂) + 0.21 (O₂) + 0.01 (Ar + others).",
    ],
    importantConcepts: [
      "Each law holds one variable fixed: Boyle freezes T, Charles freezes P, Avogadro freezes T and P — the fixed variable is the law's identity.",
      "Absolute zero is Charles's extrapolation: every gas's V–T line hits V = 0 at −273.15 °C — the temperature scale's empirical origin.",
      "Dalton's law assumes no interaction between gases: each gas contributes as if alone — valid for ideal mixtures, violated at high pressure where molecules feel each other.",
    ],
    examples: [
      "Example: a 10 L balloon rises from 1 atm (300 K) to 0.5 atm (250 K): V₂ = 10 × (1/0.5) × (250/300) ≈ 16.7 L — combined-gas arithmetic.",
      "Example: collecting H₂ over water: total 750 mmHg at 25 °C, water vapour 24 mmHg → dry H₂ = 726 mmHg — Dalton's correction in every gas-lab measurement.",
    ],
    universalFacts: [
      "STP (IUPAC) is now 273.15 K and 100 kPa, giving 22.7 L/mol; the older 'STP' at 1 atm gives 22.4 L/mol — state which convention the exam uses.",
      "Boyle published in 1662, Charles's unpublished 1787 work was credited by Gay-Lussac in 1802 — the gas laws' history spans the birth of quantitative chemistry.",
    ],
    importantStatements: [
      "At constant temperature the volume of a fixed mass of gas is inversely proportional to its pressure; at constant pressure, directly proportional to its kelvin temperature.",
      "The total pressure of a mixture of non-reacting gases equals the sum of the partial pressures each gas would exert alone.",
    ],
  },
  "class-11/chemistry/states-of-matter/04-deviation-of-real-gas-from-ideality-solving-related-numerical-problems-based-on-gas-laws": {
    formulas: [
      "van der Waals: (P + a n²/V²)(V − nb) = nRT — 'a' corrects attraction (lowers observed P), 'b' corrects volume (molecules occupy space).",
      "Compressibility factor: Z = PV/nRT; Z = 1 ideal, Z < 1 attraction-dominated, Z > 1 repulsion-dominated — the deviation meter.",
    ],
    importantConcepts: [
      "Two rival causes: at moderate pressure attraction pulls molecules inward (observed P < ideal P, Z < 1); at high pressure molecular volume dominates (Z > 1). Example: CO₂ at 250 K crosses from Z < 1 to Z > 1 as pressure climbs — the Boyle-temperature boundary.",
      "Boyle temperature: the temperature where a = correction cancels b = correction and the gas behaves ideally longest — each gas has its own (CO₂ ≈ 705 K).",
      "Liquefaction logic: cooling below T_c plus pressure squeezes gas into liquid — above the critical temperature no pressure liquefies (CO₂'s T_c = 31 °C, hence liquid-CO₂ fire extinguishers work only below it).",
    ],
    examples: [
      "Example: N₂ in a 1 L flask at 273 K, 100 atm — ideal law predicts 4.4 mol; van der Waals gives ~3.9 mol — the 11 % error is the deviation's scale.",
      "Example: CO₂ cylinder gauge at 60 bar on a hot day (35 °C > T_c): the content is supercritical fluid, not liquid — why cylinder mass, not pressure, tracks remaining CO₂.",
    ],
    universalFacts: [
      "The van der Waals constants are tabulated per gas: CO₂ (a = 3.64, b = 0.0427) vs H₂ (a = 0.244, b = 0.0266) — CO₂'s large 'a' reflects its strong intermolecular attraction.",
      "Real gases behave most ideally at low pressure and high temperature — the two conditions that make molecular volume and attraction negligible.",
    ],
    importantStatements: [
      "Real gases deviate from ideal behaviour because molecules have finite volume and attract one another.",
      "The van der Waals equation corrects the ideal gas equation for these two effects and describes real-gas behaviour over wide ranges.",
    ],
  },
  "class-11/chemistry/states-of-matter/05-liquid-state-physical-properties-of-liquids-evaporation-and-condensation-vapour-pressure-and-boi": {
    formulas: [
      "Vapour pressure vs temperature: rises exponentially — water: 17.5 mmHg at 20 °C, 31.8 mmHg at 30 °C, 760 mmHg at 100 °C.",
      "Boiling condition: P_vapour = P_external — at Everest (P ≈ 260 mmHg), water boils at ≈ 70 °C.",
    ],
    importantConcepts: [
      "Evaporation is surface escape of the fastest molecules: the distribution's high-energy tail leaves, cooling the remainder — why sweat cools. Example: alcohol's higher vapour pressure (weaker H-bonding) makes it feel colder than water.",
      "Vapour pressure is equilibrium pressure: in a closed flask escape and return balance; the value depends only on T and the liquid's identity. Example: petrol (high v.p.) evaporates from an open can, cooking oil (low) does not.",
      "Boiling = internal bubble formation: bubbles survive only when vapour pressure matches the burden above — hence pressure cookers (2 atm → 121 °C) cook faster.",
    ],
    examples: [
      "Example: altitude cooking — at 4,000 m water boils near 86 °C; dal needs 40 % longer — the boiling-condition equation on a trek.",
      "Example: vacuum evaporation in sugar refining — reduced pressure boils syrup below 100 °C without burning it.",
    ],
    universalFacts: [
      "Water's vapour pressure table anchors every correction: 0 °C 4.6 mmHg, 25 °C 23.8, 37 °C 47.1 (body), 100 °C 760 — four anchor points cover most problems.",
      "Surface tension and viscosity both fall with temperature — hot water wets and flows better, the physics behind hot washing.",
    ],
    importantStatements: [
      "The vapour pressure of a liquid is the pressure exerted by its vapour in equilibrium with the liquid at a given temperature.",
      "A liquid boils when its vapour pressure equals the external pressure.",
    ],
  },
  "class-11/chemistry/states-of-matter/07-solid-state-types-of-solids-amorphous-and-crystalline-solids": {
    formulas: [
      "Unit-cell geometry: simple cubic has 1 atom/cell (8 × ⅛), bcc 2 (8 × ⅛ + 1), fcc 4 (8 × ⅛ + 6 × ½ + 1) — count shares, not appearances.",
    ],
    importantConcepts: [
      "Crystalline vs amorphous: order long-range (sharp melting point, anisotropy) versus order short-range only (softening over a range, isotropy) — glass vs quartz, same composition, different order. Example: glass breaks into curved shards (no cleavage planes); NaCl cleaves along flat cubes.",
      "Four bonding families of crystals: ionic (NaCl — high m.p., brittle), covalent network (diamond, SiO₂ — hardest, nonconducting), molecular (ice, I₂ — soft, low m.p.), metallic (Cu — conducting, malleable). Example: diamond and graphite, both pure carbon, differ in bonding geometry — 3D network vs 2D layers.",
      "Isotropy test: amorphous solids give identical properties in all directions; crystals differ along different axes — the X-ray or optical test for order.",
    ],
    examples: [
      "Example: NaCl's fcc lattice of ions with coordination number 6 — each Na⁺ touches six Cl⁻; the rock-salt structure's geometry.",
      "Example: amorphous silicon in solar panels — disorder tuned for photovoltaics, an industrial use of non-crystallinity.",
    ],
    universalFacts: [
      "Glass is a supercooled liquid: medieval cathedral windows are often (slightly) thicker at the bottom — the amorphous state creeps over centuries.",
      "X-ray diffraction (1912, von Laue) is the definitive crystal test: sharp diffraction spots demand long-range order — the technique that founded crystallography.",
    ],
    importantStatements: [
      "Crystalline solids possess long-range periodic order and sharp melting points; amorphous solids lack long-range order and soften over a temperature range.",
      "Solids are classified by bonding type — ionic, covalent, molecular and metallic — each with characteristic properties.",
    ],
  },
  "class-11/chemistry/stoichiometry/01-dalton-s-atomic-theory-and-its-postulates": {
    importantConcepts: [
      "Dalton's postulates as explanations: indivisible atoms → conservation of mass; identical atoms → definite proportions; whole-number unions → multiple proportions — each law is a postulate in disguise. Example: CO and CO₂ (carbon to oxygen 1:2 by ratio for fixed carbon) are multiple proportions made visible.",
      "The theory's fixes: subatomic particles broke indivisibility, isotopes broke identity, but combination-by-atoms survived — modern chemistry is Dalton minus two postulates.",
    ],
    examShortTricks: [
      "Answer 'state the postulates' with five numbered lines; answer 'evaluate' with a postulate-status table — different question shapes need different formats.",
      "Attach one law to one postulate when evaluating: the mapping is the analytical content examiners seek.",
    ],
    importantStatements: [
      "Dalton's atomic theory holds that elements consist of identical indivisible atoms which combine in fixed whole-number ratios.",
      "Discoveries of subatomic particles and isotopes modified but did not destroy the atomic hypothesis.",
    ],
  },
  "class-11/chemistry/stoichiometry/01-law-of-conservation-of-mass": {
    keyPoints: [
      "Mass is bookkeeping in chemistry: atoms rearrange but never vanish — 2 g H₂ + 16 g O₂ → 18 g H₂O, exactly; the balance's zero drift is experimental error, not created or lost mass.",
      "The law's laboratory proof: sealed-flask precipitation reactions weigh identically before and after — Landolt's classic sealed-glass experiments closed the question to 10⁻⁶ g.",
    ],
    importantConcepts: [
      "Conservation underpins every stoichiometric calculation: the balanced equation IS the mass ledger. Example: burning 12 g of charcoal in 32 g O₂ yields 44 g CO₂ — the ledger closes because atoms are conserved.",
      "Scope limits: the law holds for ordinary chemical reactions; nuclear reactions convert mass to energy (E = mc²) — chemistry's bookkeeping stops at the nucleus.",
    ],
    examShortTricks: [
      "Balance the equation first, then argue — an unbalanced equation cannot support any conservation claim.",
      "Gas-evolution questions: weigh in a closed system or the escaping gas breaks the ledger — the classic experimental-design trap.",
    ],
    importantStatements: [
      "In every chemical reaction the total mass of the reactants equals the total mass of the products.",
      "The law of conservation of mass follows from the indestructibility of atoms in chemical change.",
    ],
  },
  "class-11/chemistry/stoichiometry/02-law-of-definite-proportions": {
    keyPoints: [
      "A compound's composition is fixed by its formula: pure water is always 11.1 % H and 88.9 % O by mass — from the Ganges to the lab tap, no matter the source.",
    ],
    importantConcepts: [
      "Definite proportions follow from Dalton: molecules contain fixed atom ratios, and fixed atom ratios fix mass ratios. Example: CuCO₃ from any mine decomposes to the same CuO:CO₂ ratio — the compound, not the origin, sets composition.",
      "Mixtures are exempt: brass, air and salt-water vary in composition — the law draws the compound-mixture boundary. Example: 18-carat vs 22-carat gold are both 'gold alloys' with different compositions — alloys are mixtures.",
    ],
    examShortTricks: [
      "Verify the law numerically: compute the mass percentage from the formula (H₂O: 2/18 = 11.1 %) and quote it as the proof.",
      "Distinguish compounds from solutions in answers: definite proportions apply to the former only — one sentence settles the classification.",
    ],
    importantStatements: [
      "A pure chemical compound always contains the same elements combined in the same proportion by mass.",
      "Proust's law follows from the fixed atomic composition of each compound.",
    ],
  },
  "class-11/chemistry/stoichiometry/03-avogadro-s-law-and-some-deductions-molecular-mass-and-vapour-density-molecular-mass-and-volume-o": {
    formulas: [
      "Avogadro's law: V ∝ n at fixed T, P — equal volumes of all gases at the same T, P hold equal molecule numbers; molar volume 22.4 L at STP.",
      "Vapour density relation: molecular mass = 2 × vapour density (relative to H₂) — V.D. 22 ⇒ M = 44 (CO₂).",
      "Molar volume arithmetic: n = V/22.4 at STP — 5.6 L of any gas = 0.25 mol.",
    ],
    importantConcepts: [
      "Avogadro's hypothesis unified Gay-Lussac's volumes: H₂ + Cl₂ → 2HCl needs diatomic H₂ and Cl₂ — the hypothesis forced the diatomic conclusion. Example: one volume of H₂ + one of Cl₂ giving two of HCl is only explicable if each molecule is a pair.",
      "Vapour density as a weighing method: Regnault's/Dumas' method measures gas density, doubles it for molar mass — how Victorians weighed molecules without mass spectrometers.",
    ],
    examples: [
      "Example: 0.56 L of a gas at STP weighs 1.1 g → M = 1.1/(0.56/22.4) = 44 g/mol — the classic density-to-molar-mass chain.",
      "Example: a hydrocarbon's vapour density 36 → M = 72; with 83.3 % C by mass → C₅H₁₂ — identity from two numbers.",
    ],
    universalFacts: [
      "Avogadro's number 6.022 × 10²³ links the invisible mole to countable molecules — the same number governs eggs (a mole of anything).",
      "Molar volume varies with convention: 22.4 L (1 atm STP) vs 22.7 L (100 kPa STP) — quote the exam's convention.",
    ],
    importantStatements: [
      "Equal volumes of all gases at the same temperature and pressure contain equal numbers of molecules.",
      "The molecular mass of a gas equals twice its vapour density when vapour density is defined relative to hydrogen.",
    ],
  },
  "class-11/chemistry/stoichiometry/03-law-of-multiple-proportions": {
    keyPoints: [
      "Two elements forming several compounds use masses in simple whole-number ratios: carbon with oxygen gives CO (C:O = 12:16) and CO₂ (12:32) — oxygen ratio 1:2.",
    ],
    importantConcepts: [
      "Multiple proportions is Dalton's theory made data: fixed atoms combine as units, so extra atoms arrive in whole numbers. Example: N₂O, NO, N₂O₃, NO₂, N₂O₅ — five nitrogen oxides, oxygen masses 1:2:3:4:5 for fixed nitrogen — the law's textbook exhibit.",
      "The law presupposes definite proportions: each compound must first be definite before multiples can be compared — the two laws form a sequence.",
    ],
    examShortTricks: [
      "Compute the ratio table: fix one element's mass, divide the other's masses across compounds, reduce to small integers — the numerical proof.",
      "Name the compound pair (CO/CO₂ or N₂O/NO) and quote the ratio — one concrete pair carries the answer.",
    ],
    importantStatements: [
      "When two elements combine to form more than one compound, the masses of one that combine with a fixed mass of the other are in simple whole-number ratios.",
      "The law follows from atoms combining as indivisible whole units.",
    ],
  },
  "class-11/chemistry/stoichiometry/04-law-of-reciprocal-proportions": {
    keyPoints: [
      "Two elements each combining with a third combine with each other in ratios that are simple multiples: C–H is 3:1 (CH₄), C–O is 3:4 (CO₂); predicted C:O = (3/1) : (4/1) → 3:4 — matching CO₂'s actual 3:4.",
    ],
    importantConcepts: [
      "The law extends definite proportions across a chain: it is the mass-based version of equivalent weights — every element's combining mass is its equivalent. Example: H = 1, O = 8, C = 3 (in CH₄ context) as equivalent-scale anchors.",
      "Equivalent weights from the law: once two elements' equivalents are known via a common third, all stoichiometry becomes ratio arithmetic — pre-mole chemistry's working tool.",
    ],
    examShortTricks: [
      "Set up the equivalent table: element ↔ mass combined with the reference (H = 1) — then the cross-ratio verifies the law in one line.",
      "Quote the CH₄/CO₂/CO triangle: three compounds, one law — the compact proof.",
    ],
    importantStatements: [
      "When two elements combine separately with a fixed mass of a third, the ratio in which they do so is the same as, or a simple multiple of, the ratio in which they combine with each other.",
      "The law underlies the concept of equivalent weights.",
    ],
  },
  "class-11/chemistry/stoichiometry/05-verifying-whole-number-ratios": {
    keyPoints: [
      "Empirical formula from percentages: assume 100 g → masses = percentages → divide by atomic masses → divide by the smallest → whole numbers. Example: 40 % Ca, 12 % C, 48 % O → 1 : 1 : 3 → CaCO₃.",
      "Whole-number forcing: ratios like 1 : 1.33 multiply by 3 (1 : 4); 1 : 1.5 by 2 (2 : 3) — the multiplier is the smallest number that clears the fractions.",
    ],
    importantConcepts: [
      "Empirical vs molecular: the empirical formula is the simplest ratio; the molecular formula is a whole-number multiple (n = M/empirical mass). Example: CH₂O (empirical, mass 30) × 2 = C₂H₄O₂ (molecular, M = 60 — acetic acid).",
      "The whole-number step is experimental noise's correction: real analysis gives 1 : 1.97, not 1 : 2 — round sensibly, not blindly. Example: 1 : 2.02 rounds to 1 : 2; 1 : 1.33 must multiply by 3.",
    ],
    examShortTricks: [
      "Tabulate: element | % | ÷ atomic mass | ÷ smallest | ratio — five columns, one formula; speed comes from the table.",
      "Always finish by stating both formulas when the molar mass is given — half the marks sit in the molecular formula.",
    ],
    importantStatements: [
      "The empirical formula of a compound gives the simplest whole-number ratio of atoms of each element.",
      "The molecular formula is an integral multiple of the empirical formula, the multiplier being the ratio of molar mass to empirical formula mass.",
    ],
  },
  "class-11/chemistry/stoichiometry/07-theoretical-yield-experimental-yield-and-yield": {
    importantConcepts: [
      "Theoretical yield: from the limiting reactant through the balanced equation — the ledger's maximum. Example: 8 g H₂ + 32 g O₂ → theoretical 36 g H₂O (H₂ excess; O₂ limits at 1 mol → 2 mol H₂O).",
      "Percentage yield = (actual/theoretical) × 100: real reactions lose to side reactions, transfers and equilibria. Example: 30 g actual from 36 g theoretical = 83.3 % — a realistic industrial number, not a book one.",
      "Limiting reactant logic: divide each reactant's moles by its coefficient; the smallest quotient limits. Example: 2 mol H₂ vs 1 mol O₂ for 2H₂ + O₂ → quotients 1 and 1 — exactly stoichiometric; any imbalance picks the limiter.",
    ],
    examShortTricks: [
      "Three-step yield answer: (1) identify limiting reactant, (2) theoretical mass from it, (3) percentage — label each step; structure carries marks.",
      "Watch purity and excess: '95 % pure Zn' means 0.95 × mass enters the ledger — the purity discount is the most-missed adjustment.",
    ],
    importantStatements: [
      "The theoretical yield is the maximum amount of product calculated from the limiting reactant.",
      "Percentage yield compares the actual yield with the theoretical yield.",
    ],
  },
  "class-11/chemistry/stoichiometry/08-calculation-of-empirical-and-molecular-formula-from-composition-solving-related-numerical-proble": {
    importantConcepts: [
      "The two-formula chain: percentages → empirical ratio → empirical formula → molecular formula via n = M/empirical-mass. Example: 85.7 % C, 14.3 % H → CH₂ (14) → with M = 42 → C₃H₆ (propene).",
      "Combustion analysis as data source: burn a known mass, catch CO₂ and H₂O, convert to %C and %H — the carbon goes to CO₂ (12/44 of its mass), hydrogen to H₂O (2/18). Example: 0.30 g organic compound gives 0.44 g CO₂ → C mass = 0.12 g → 40 % C.",
    ],
    examShortTricks: [
      "Memorise the conversion factors: %C = 12 × mass(CO₂)/(44 × sample); %H = 2 × mass(H₂O)/(18 × sample) — two fractions solve all combustion problems.",
      "Check oxygen by subtraction: O % = 100 − (C + H + …) — the balance closes the analysis.",
    ],
    importantStatements: [
      "Empirical and molecular formulas are determined from percentage composition and molar mass.",
      "In combustion analysis the carbon and hydrogen of an organic compound are recovered as CO₂ and H₂O and converted to percentage composition.",
    ],
  },
};

export const ALIASES = {};
