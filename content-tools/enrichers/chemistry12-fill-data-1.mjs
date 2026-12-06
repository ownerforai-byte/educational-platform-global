// Chemistry XII empty-tab fill data — part 1: solutions, electrochemistry,
// chemical kinetics, chemistry of elements (p/d/f-block, coordination).
// Fields: authored NEB-style content. The filler inserts these for fields
// that are missing or empty, and swaps them in wherever every existing item
// is placeholder junk ("Note 1…", "Field A", "Use F = qvB sinθ — pick…").

export const TOPICS = {
  "solutions-concentration": {
    exercises: [
      { id: "1", question: "Calculate the molarity of a solution containing 4 g of NaOH in 500 mL (Na = 23, O = 16, H = 1).", steps: ["Moles NaOH = 4/40 = 0.1 mol", "Volume = 0.5 L", "M = n/V = 0.1/0.5"], answer: "0.2 M." },
      { id: "2", question: "Convert 10% (w/W) NaCl solution to molality if the solvent mass is 90 g (Na = 23, Cl = 35.5).", steps: ["NaCl = 10 g in 90 g water", "n = 10/58.5 = 0.171 mol", "molality = 0.171/0.090 kg"], answer: "1.90 mol kg⁻¹." },
      { id: "3", question: "State the difference between molarity and molality and which is temperature-independent.", steps: ["Molarity — mol per litre of solution (volume changes with T)", "Molality — mol per kg of solvent (mass constant)", "Mass does not expand on heating"], answer: "Molality is temperature-independent." },
      { id: "4", question: "Define an ideal solution with one example.", steps: ["Obey Raoult's law at all compositions", "ΔH_mix = 0, ΔV_mix = 0", "A–A and B–B interactions ≈ A–B"], answer: "Benzene + toluene (n-hexane + n-heptane)." },
    ],
    numericals: [
      "58.5 g NaCl dissolved to make 1 L solution: molarity = 58.5/58.5 ÷ 1 = 1.0 M; if instead dissolved in 1 kg water, molality = 1.0 mol kg⁻¹.",
      "A 2 M solution is diluted from 250 mL to 1 L: M₁V₁ = M₂V₂ → M₂ = 2 × 250/1000 = 0.5 M.",
    ],
    examNotes: [
      "Concentration-unit conversions (M ↔ m ↔ mole fraction) appear every year — practise mol → volume vs mol → mass switches explicitly.",
      "Normality = molarity × basicity/valence factor; state the factor you used — silent factors lose marks.",
    ],
    mcs: [
      { question: "Which concentration unit is temperature-independent?", options: ["Molarity", "Molality", "Normality", "% v/v"], answer: "B", explanation: "Molality uses mass of solvent, which does not change with temperature." },
      { question: "Mole fraction of solute + mole fraction of solvent equals:", options: ["100", "1", "Depends on temperature", "Molar mass"], answer: "B", explanation: "x₁ + x₂ = 1 by definition." },
      { question: "An ideal solution is characterised by:", options: ["ΔH_mix ≠ 0", "ΔV_mix = 0 and Raoult's law obeyed", "Positive deviation always", "Minimum boiling azeotrope"], answer: "B", explanation: "No volume or enthalpy change; obeys Raoult's law at every composition." },
      { question: "10 g of glucose in 90 g water (M = 180) has molality:", options: ["0.62 m", "1.11 m", "0.10 m", "6.2 m"], answer: "A", explanation: "0.0556 mol ÷ 0.090 kg = 0.62 m." },
    ],
    specialNotes: [
      "Molality and mole fraction survive temperature changes; molarity and %v/v do not — examiners test exactly this distinction.",
      "For electrolytes, van't Hoff factor multiplies the particle count — carry it into every colligative formula.",
    ],
    importantTasks: [
      "Rehearse M ↔ m ↔ mole-fraction conversions for one glucose and one NaCl example until automatic.",
      "Memorise the four colligative-property formulas and which way each property shifts on adding solute.",
    ],
  },
  "solubility": {
    exercises: [
      { id: "1", question: "State Henry's law and give its two applications.", steps: ["Solubility of a gas ∝ its partial pressure above the liquid", "Soda bottles sealed under high CO₂ pressure", "Scuba divers: high-P N₂ dissolves in blood → bends on rapid ascent"], answer: "p = K_H·x; carbonated drinks and scuba diving (bends)." },
      { id: "2", question: "Why does the solubility of O₂ in water decrease as temperature rises?", steps: ["Dissolution of gases is exothermic", "Raising T shifts equilibrium backward (Le Chatelier)", "Dissolved molecules escape more easily"], answer: "Gas dissolution is exothermic — boiling water drives dissolved air out." },
      { id: "3", question: "Contrast the solubility behaviour of solids and gases with temperature.", steps: ["Most solids: solubility rises with T (endothermic dissolution)", "Gases: solubility falls with T", "Pressure affects gases strongly, solids negligibly"], answer: "Solids: ↑ with T; gases: ↓ with T, ↑ with pressure." },
    ],
    numericals: [
      "Henry's law: KH for N₂ = 1 × 10⁵ atm; at p(N₂) = 0.8 atm, x(N₂) = p/KH = 0.8/1e5 = 8 × 10⁻⁶ in water.",
      "A soda at 2 atm CO₂ holds twice the CO₂ of one at 1 atm — direct proportionality from p = KH·x.",
    ],
    examNotes: [
      "Henry's-law numericals are one-line divisions (x = p/KH) — the marks sit in quoting the law and watching units (atm, bar).",
      "Applications to quote: soda bottles, bends/scuba, altitude anoxia — pick two with one sentence each.",
    ],
    mcs: [
      { question: "Henry's law constant KH is large when the gas is:", options: ["Very soluble", "Poorly soluble", "Lighter", "Hotter"], answer: "B", explanation: "x = p/KH — large KH means small solubility." },
      { question: "The bends in scuba diving result from:", options: ["O₂ toxicity", "N₂ bubbles forming on rapid pressure release", "CO₂ buildup", "Salt water"], answer: "B", explanation: "Dissolved N₂ comes out of solution when pressure drops quickly." },
      { question: "Solubility of a gas in water ______ with rise in temperature.", options: ["Increases", "Decreases", "Stays same", "Doubles"], answer: "B", explanation: "Exothermic dissolution — Le Chatelier shifts back on heating." },
    ],
    specialNotes: [
      "KH values depend on the gas, the solvent and temperature — a KH quoted without conditions is meaningless; quote all three in answers.",
      "Oxygenated-water aquatic life: warm water holds less O₂ — thermal pollution asphyxiates fish through Henry's law, a favourite application line.",
    ],
    importantTasks: [
      "Derive x = p/KH from Henry's statement and practise two numericals with atm and bar units.",
      "Write the three-cause note: why aquatic life dies in thermally polluted water.",
    ],
  },
  "raoult": {
    exercises: [
      { id: "1", question: "State Raoult's law for a volatile solute and for a binary solution.", steps: ["Component's partial p = x × p° (pure vapour pressure)", "p_total = x₁p₁° + x₂p₂° for ideal mixtures", "Mole fractions in vapour follow Dalton"], answer: "p_i = x_i · p_i°; p_total = x₁p₁° + x₂p₂°." },
      { id: "2", question: "Contrast positive and negative deviations with one example each.", steps: ["Positive — A–B weaker than A–A/B–B: ethanol + cyclohexane (VP above Raoult)", "Negative — A–B stronger: chloroform + acetone (H-bonding)", "Deviations show as maxima/minima on p–x plots"], answer: "Ethanol+cyclohexane positive; chloroform+acetone negative." },
      { id: "3", question: "What is an azeotrope? Give the two types.", steps: ["Constant-boiling mixture — same composition in liquid and vapour", "Minimum-boiling (positive deviation): ethanol–water 95%", "Maximum-boiling (negative deviation): HNO₃–water 68%"], answer: "Ethanol–water (min. b.p.); HNO₃–water (max. b.p.)." },
    ],
    numericals: [
      "p°(A) = 300 mm, p°(B) = 100 mm; equimolar vapour: p_total = 0.5(300) + 0.5(100) = 200 mm; y_A = 150/200 = 0.75.",
      "Liquids A and B in mole ratio 1:3 with p°A = 450, p°B = 150 mm → p_total = 0.25(450) + 0.75(150) = 225 mm.",
    ],
    examNotes: [
      "Raoult numericals: compute p_total first, then vapour composition y_i = p_i/p_total — skipping the second step drops the last mark.",
      "Deviation questions want the cause in one line: A–B interaction strength vs A–A/B–B — tie it to H-bonding examples.",
    ],
    mcs: [
      { question: "For an ideal binary solution, total vapour pressure varies with composition:", options: ["Exponentially", "Linearly", "Hyperbolically", "Not at all"], answer: "B", explanation: "p_total = x₁p₁° + x₂p₂° is a straight line in x." },
      { question: "Chloroform + acetone shows:", options: ["Positive deviation", "Negative deviation", "Ideal behaviour", "No mixing"], answer: "B", explanation: "H-bonding between the two strengthens A–B → VP below Raoult line." },
      { question: "A minimum-boiling azeotrope corresponds to:", options: ["Negative deviation", "Positive deviation", "Ideal solution", "Solid solution"], answer: "B", explanation: "Maximum vapour pressure → minimum boiling point." },
    ],
    specialNotes: [
      "Fractional distillation cannot cross an azeotrope — ethanol–water stops at 95%; dehydration needs CaO or molecular sieves.",
      "Raoult's law is the liquid-phase analogue of Dalton's law; stating this link earns comprehension marks.",
    ],
    importantTasks: [
      "Sketch the p–x–y diagram for positive and negative deviations marking the azeotrope point.",
      "Compute one p_total and vapour-composition numerical per deviation type.",
    ],
  },
  "colligative": {
    exercises: [
      { id: "1", question: "Define colligative properties and list the four.", steps: ["Properties depending on the NUMBER of solute particles, not their nature", "Relative lowering of vapour pressure", "Elevation of b.p. (ΔTb = Kb·m), depression of f.p. (ΔTf = Kf·m)", "Osmotic pressure (π = CRT)"], answer: "Δp/p°, ΔTb, ΔTf and π." },
      { id: "2", question: "Why is the molal scale used for ΔTb and ΔTf?", steps: ["Colligative effects depend on particle count per solvent amount", "Mass of solvent is temperature-independent", "Molarity would vary with T and ruin the measurement"], answer: "Molality keeps the particle-to-solvent ratio fixed at all temperatures." },
      { id: "3", question: "Why is osmotic pressure preferred for macromolecule molar masses?", steps: ["π measurable at room T with tiny concentrations", "ΔTb/ΔTf too small to measure for big molecules", "Magnitude of π is measurable even at 10⁻⁴ M"], answer: "It gives measurable values at very low concentration." },
      { id: "4", question: "State the condition for reverse osmosis and one use.", steps: ["Applied pressure > osmotic pressure on the solution side", "Solvent flows backward through the membrane", "Desalination of sea water; water purification"], answer: "P > π reverses osmosis — desalination." },
    ],
    numericals: [
      "ΔTf = Kf·m: 1.8 g glucose (180) in 100 g water, Kf = 1.86 → m = 0.1 → ΔTf = 0.186 K; f.p. = −0.186 °C.",
      "π = CRT: 0.1 M urea at 300 K → π = 0.1 × 0.0821 × 300 = 2.46 atm.",
      "ΔTb = Kb·m: 1 molal NaCl with i = 2 → effective molality 2 → ΔTb = 2 × 0.52 = 1.04 K (Kb water = 0.52 K kg mol⁻¹).",
    ],
    examNotes: [
      "Numericals: identify the property, write the formula, substitute with units — ΔTf/ΔTb need molality; π needs molarity and kelvin.",
      "For electrolytes, multiply by i BEFORE substituting into the formula — forgetting i is the most-marked-lost error.",
    ],
    mcs: [
      { question: "Which is NOT a colligative property?", options: ["Osmotic pressure", "Optical activity", "Elevation of b.p.", "Relative lowering of vapour pressure"], answer: "B", explanation: "Optical activity depends on structure, not particle count." },
      { question: "Osmotic pressure of 0.1 M solution at 300 K (R = 0.0821):", options: ["2.46 atm", "0.246 atm", "24.6 atm", "0.0246 atm"], answer: "A", explanation: "π = 0.1 × 0.0821 × 300 = 2.46 atm." },
      { question: "The best method for finding the molar mass of a polymer is:", options: ["Boiling-point elevation", "Freezing-point depression", "Osmotic pressure", "Vapour-pressure lowering"], answer: "C", explanation: "π is measurable at very low concentrations where other effects vanish." },
    ],
    specialNotes: [
      "ΔTb and ΔTf both scale with molality and i — one worked example with KCl (i = 2) and one with glucose (i = 1) covers every exam variant.",
      "Isotonic, hypertonic, hypotonic language: compare π values, not concentrations loosely — define each with one cell-behaviour line.",
    ],
    importantTasks: [
      "Solve one ΔTf numerical with i = 1 and one with i = 3 (e.g. FeCl₃) and compare results.",
      "Write the reverse-osmosis condition and its desalination use in two lines.",
    ],
  },
  "vant-hoff": {
    exercises: [
      { id: "1", question: "Define the van't Hoff factor i.", steps: ["i = observed colligative value ÷ calculated (no-dissociation) value", "= actual particles ÷ formula units dissolved", "i = 1 for non-electrolytes"], answer: "Ratio of observed to normal particle concentration." },
      { id: "2", question: "Predict i for NaCl, CaCl₂, K₄[Fe(CN)₆] and benzoic acid in benzene.", steps: ["NaCl → 2 ions: i ≈ 2", "CaCl₂ → 3 ions: i ≈ 3", "K₄[Fe(CN)₆] → 5 ions: i ≈ 5; benzoic acid dimerises → i < 1 (≈0.5)"], answer: "2, 3, 5, and <1 (dimerisation)." },
      { id: "3", question: "How does i reveal association vs dissociation?", steps: ["i > 1 — dissociation into more particles", "i < 1 — association (dimers, H-bonded pairs)", "i = 1 — no change (glucose, urea)"], answer: "i > 1 dissociation; i < 1 association." },
      { id: "4", question: "Why does measured i fall short of the ideal value for strong electrolytes?", steps: ["Ion pairing in concentrated solutions", "Some ions travel/act as pairs", "Inter-ionic attraction reduces effective particle count"], answer: "Inter-ionic attractions/pairing lower the effective particle number." },
    ],
    numericals: [
      "0.1 m NaCl shows ΔTf = 0.372 K (expected 0.186 K): i = 0.372/0.186 = 2.0.",
      "Benzoic acid in benzene shows half the expected ΔTf → i = 0.5 → degree of association: 2 molecules per dimer, α ≈ 1 (almost fully dimerised).",
      "2 g NaCl in 100 g water, ΔTf measured 0.64 K: expected m = (2/58.5)/0.1 = 0.342 → ΔTf(ideal) = 0.636 — i ≈ 1 (verify by numbers).",
    ],
    examNotes: [
      "Abnormal-mass questions: observed molar mass = true mass ÷ i — write the relation before numbers.",
      "Degree of dissociation α = (i − 1)/(n − 1) for one mole splitting into n ions — quote and use it.",
    ],
    mcs: [
      { question: "The van't Hoff factor for K₄[Fe(CN)₆] (complete dissociation) is:", options: ["2", "3", "4", "5"], answer: "D", explanation: "4 K⁺ + [Fe(CN)₆]⁴⁻ = 5 particles." },
      { question: "i < 1 indicates:", options: ["Dissociation", "Association", "Ideal behaviour", "Ionisation"], answer: "B", explanation: "Fewer particles than formula units — molecules associate (dimers)." },
      { question: "Observed molar mass is greater than the true molar mass when the solute:", options: ["Dissociates", "Associates", "Is ionic", "Is volatile"], answer: "B", explanation: "Association halves particle count → measured mass doubles (i = 0.5)." },
    ],
    specialNotes: [
      "Carry i through ALL colligative formulas — a 0.1 m CaCl₂ solution behaves like 0.3 m in particles.",
      "Benzoic acid in benzene (dimer via H-bond) is the standard association example; NaCl/KCl are the dissociation standards.",
    ],
    importantTasks: [
      "Derive α = (i − 1)/(n − 1) and apply it to one KCl (n = 2) and one Na₂SO₄ (n = 3) measurement.",
      "Tabulate i for glucose, NaCl, CaCl₂, Al₂(SO₄)₃ and benzoic-acid-in-benzene.",
    ],
  },
  "electrode-reactions": {
    exercises: [
      { id: "1", question: "Define oxidation potential and reduction potential.", steps: ["Oxidation potential — tendency of the electrode to lose electrons", "Reduction potential — tendency to gain electrons", "They are equal in magnitude, opposite in sign for the same couple"], answer: "E_ox = −E_red for the same half-cell." },
      { id: "2", question: "Write the electrode reactions of the Daniell cell.", steps: ["Anode (Zn): Zn → Zn²⁺ + 2e⁻", "Cathode (Cu): Cu²⁺ + 2e⁻ → Cu", "Cell: Zn|Zn²⁺||Cu²⁺|Cu"], answer: "Zn oxidised at anode; Cu²⁺ reduced at cathode; E°cell = 1.10 V." },
      { id: "3", question: "Why is the standard hydrogen electrode assigned 0.00 V?", steps: ["Absolute single-electrode potentials unmeasurable", "SHE (1 M H⁺, 1 atm H₂, Pt) chosen as reference zero", "All others measured against it"], answer: "It is the arbitrary reference zero of the potential scale." },
    ],
    numericals: [
      "Zn²⁺/Zn = −0.76 V, Cu²⁺/Cu = +0.34 V → E°cell = 0.34 − (−0.76) = +1.10 V (spontaneous).",
      "Electrode with E° = −0.44 V (Fe²⁺/Fe) vs SHE: cell E° = 0 − (−0.44) = +0.44 V with Fe as anode.",
    ],
    examNotes: [
      "E°cell = E°(cathode) − E°(anode) using REDUCTION potentials for both — mixing conventions is the classic lost mark.",
      "Positive E°cell ⇔ spontaneous ⇔ ΔG° < 0; link the sign convention in one line.",
    ],
    mcs: [
      { question: "In a galvanic cell, oxidation occurs at the:", options: ["Cathode", "Anode", "Salt bridge", "Voltmeter"], answer: "B", explanation: "Anode = oxidation even in a galvanic cell (− terminal)." },
      { question: "E°(Zn²⁺/Zn) = −0.76 V, E°(Cu²⁺/Cu) = +0.34 V. E°cell for the Daniell cell is:", options: ["0.42 V", "1.10 V", "−1.10 V", "0.76 V"], answer: "B", explanation: "0.34 − (−0.76) = 1.10 V." },
      { question: "The standard hydrogen electrode potential is:", options: ["+1 V", "−1 V", "0.00 V", "Undefined"], answer: "C", explanation: "SHE is the reference zero at all temperatures by convention." },
    ],
    specialNotes: [
      "Negative E° metals (Zn, Fe) displace H₂ from acids; positive E° metals (Cu, Ag) do not — one line connecting E° with reactivity earns marks.",
      "The salt bridge keeps the solutions neutral and completes the circuit; without it the cell dies from charge buildup.",
    ],
    importantTasks: [
      "Compute E°cell for three couples from a table and predict spontaneity from the sign.",
      "Draw the Daniell cell labelled with anode, cathode, electron flow and salt-bridge ion flow.",
    ],
  },
  "galvanic-cells": {
    exercises: [
      { id: "1", question: "Describe the construction of a galvanic (voltaic) cell.", steps: ["Two half-cells with electrodes in their ion solutions", "Salt bridge connecting the solutions", "External wire with voltmeter for electron flow"], answer: "Zn|Zn²⁺||Cu²⁺|Cu with salt bridge and external circuit." },
      { id: "2", question: "State the function of the salt bridge.", steps: ["Completes the internal circuit", "Maintains electrical neutrality of both solutions", "Prevents mixing of the two electrolytes"], answer: "Ion flow (anions→anode side, cations→cathode side) keeps both solutions neutral." },
      { id: "3", question: "Predict the cell reaction from two half-cells: Mg|Mg²⁺ and Ag|Ag⁺.", steps: ["E° Mg²⁺/Mg = −2.37 V; Ag⁺/Ag = +0.80 V", "Mg = anode, Ag = cathode", "Mg + 2Ag⁺ → Mg²⁺ + 2Ag"], answer: "E°cell = 0.80 − (−2.37) = +3.17 V, spontaneous." },
    ],
    numericals: [
      "Cell notation Fe|Fe²⁺||Ag⁺|Ag: E°cell = 0.80 − (−0.44) = 1.24 V; Fe is the anode.",
      "A cell delivers 0.46 V from E°(Ni²⁺/Ni) = −0.25 V and an unknown cathode: E°cathode = 0.46 + (−0.25) = +0.21 V.",
    ],
    examNotes: [
      "Cell notation runs anode | anode-ion || cathode-ion | cathode — left-to-right convention; reversed notation flips the sign of E°cell.",
      "Always state electron flow (anode→cathode through wire) and ion flow (bridge) — diagram questions award these labels.",
    ],
    mcs: [
      { question: "Electrons in a galvanic cell flow from:", options: ["Cathode to anode", "Anode to cathode through the external wire", "Through the salt bridge", "Nowhere"], answer: "B", explanation: "Electrons leave the oxidation (anode) electrode for the reduction (cathode)." },
      { question: "In the notation Zn|Zn²⁺||Cu²⁺|Cu, the anode is:", options: ["Cu", "Zn", "Salt bridge", "Either"], answer: "B", explanation: "Left side is the anode by convention." },
      { question: "The salt bridge mainly maintains:", options: ["Voltage supply", "Electrical neutrality of the half-cells", "Electron flow", "Temperature"], answer: "B", explanation: "Ion migration prevents charge buildup that would stop the cell." },
    ],
    specialNotes: [
      "Cell potential is an intensive property — it does NOT change with the size of the electrodes or amount of solution.",
      "A dead battery is an equilibrium-reached cell: E = 0 when the reaction quotient equals the equilibrium condition.",
    ],
    importantTasks: [
      "Write three cell notations from given couples and mark anode/cathode/E°cell for each.",
      "Label a full galvanic-cell diagram: electrodes, half-cells, bridge ions, electron direction, +/− terminals.",
    ],
  },
  "nernst": {
    exercises: [
      { id: "1", question: "Write the Nernst equation for a general cell at 298 K.", steps: ["E = E° − (0.0591/n) log Q", "Q = product of product activities ÷ reactant activities", "n = electrons transferred"], answer: "E = E° − (0.0591/n)·log Q (298 K)." },
      { id: "2", question: "Apply the Nernst equation to the Daniell cell with [Zn²⁺] = 1 M, [Cu²⁺] = 0.1 M.", steps: ["E = 1.10 − (0.0591/2) log([Zn²⁺]/[Cu²⁺])", "= 1.10 − 0.0296 log(10)", "= 1.10 − 0.0296"], answer: "E ≈ 1.07 V." },
      { id: "3", question: "Relate E°cell to the equilibrium constant K.", steps: ["At equilibrium E = 0, Q = K", "E° = (0.0591/n) log K", "log K = nE°/0.0591"], answer: "E° = (0.0591/n) log K." },
      { id: "4", question: "How does dilution of the electrolyte affect cell potential?", steps: ["Q changes as concentrations drop", "Nernst term shifts E", "Cell potential falls toward 0 as the cell runs down"], answer: "E changes with log Q; diluted reactant-side ions lower E." },
    ],
    numericals: [
      "E° = 0.46 V, n = 2 → log K = 2 × 0.46/0.0591 = 15.6 → K ≈ 4 × 10¹⁵.",
      "Zn|Zn²⁺(0.01 M)||Cu²⁺(0.1 M)|Cu: E = 1.10 − 0.0296 log(0.01/0.1) = 1.10 + 0.0296 ≈ 1.13 V.",
    ],
    examNotes: [
      "Watch the Q direction: products over reactants for the CELL reaction as written — flipping the cell flips the log term sign.",
      "Numericals usually need only one log step — keep 0.0591/n together and quote log values to 2 decimals.",
    ],
    mcs: [
      { question: "At 298 K, the Nernst equation uses the factor:", options: ["0.0591/n", "0.0591·n", "2.303RT/nF only at 25 °C", "n/0.0591"], answer: "A", explanation: "2.303RT/F = 0.0591 V at 298 K, divided by n electrons." },
      { question: "When the cell reaches equilibrium, E equals:", options: ["E°", "0", "∞", "−E°"], answer: "B", explanation: "No driving force remains at equilibrium; E = 0 and Q = K." },
      { question: "If [Cu²⁺] is increased in the Daniell cell, E will:", options: ["Fall", "Rise", "Stay same", "Become negative"], answer: "B", explanation: "Q = [Zn²⁺]/[Cu²⁺] falls → −log Q rises → E rises." },
    ],
    specialNotes: [
      "Concentration cells generate voltage purely from concentration difference (E° = 0) — a neat Nernst application examiners love.",
      "The Nernst equation applies to electrode potentials too: E(Mⁿ⁺/M) = E° + (0.0591/n) log[Mⁿ⁺].",
    ],
    importantTasks: [
      "Compute E for one Daniell variant with non-standard concentrations.",
      "Convert one E° into K using log K = nE°/0.0591 and interpret the magnitude.",
    ],
  },
  "conductance": {
    exercises: [
      { id: "1", question: "Define conductance, specific conductance and molar conductance.", steps: ["Conductance G = 1/R (siemens)", "Specific κ = G × cell constant (S cm⁻¹)", "Λm = 1000κ/M (S cm² mol⁻¹)"], answer: "G from resistance; κ per cm³; Λm per mole." },
      { id: "2", question: "State Kohlrausch's law of independent migration of ions.", steps: ["Λ°m = ν₊λ°₊ + ν₋λ°₋", "Each ion contributes its limiting molar conductivity independently", "Valid at infinite dilution only"], answer: "Limiting molar conductivity is the sum of the ions' individual contributions." },
      { id: "3", question: "Why does molar conductance rise on dilution while specific conductance falls?", steps: ["Dilution → fewer ions per cm³ → κ falls", "But per mole, ions separate more fully → Λm rises", "Weak electrolytes show the steeper rise (more ionisation)"], answer: "κ counts ions per volume; Λm counts ions per mole — dilution helps the latter." },
    ],
    numericals: [
      "κ = 0.014 S cm⁻¹, cell constant 1.2 cm⁻¹ → G = κ/l = 0.014/1.2 = 0.0117 S... (verify: G = κ/cell constant).",
      "0.1 M KCl with κ = 0.0129 S cm⁻¹: Λm = 1000 × 0.0129/0.1 = 129 S cm² mol⁻¹.",
    ],
    examNotes: [
      "Λm = 1000κ/M — the factor 1000 converts cm³ to litres; forgetting it is the standard error.",
      "Cell constant = l/a; conductance measurements must quote it — state it in every conductivity numerical.",
    ],
    mcs: [
      { question: "Molar conductance is defined as:", options: ["κ × M", "1000κ/M", "M/κ", "κ/M"], answer: "B", explanation: "Λm = 1000κ/M in S cm² mol⁻¹." },
      { question: "On dilution, specific conductance of an electrolyte:", options: ["Increases", "Decreases", "Constant", "Doubles"], answer: "B", explanation: "Fewer ions per unit volume → κ falls even though Λm rises." },
      { question: "Kohlrausch's law holds at:", options: ["Any concentration", "Infinite dilution", "High temperature", "Saturation"], answer: "B", explanation: "Ion independence requires negligible inter-ionic effects — infinite dilution." },
    ],
    specialNotes: [
      "Λ°m for weak electrolytes (CH₃COOH) cannot be measured directly — obtain it from strong electrolytes via Kohlrausch's law; quote this method.",
      "Degree of dissociation α = Λm/Λ°m — connect conductance data to weak-electrolyte ionisation.",
    ],
    importantTasks: [
      "Compute Λm for one strong and one weak electrolyte and compare their dilution behaviour.",
      "Derive Λ°(CH₃COOH) from Λ°(HCl), Λ°(NaCl) and Λ°(CH₃COONa) using Kohlrausch additivity.",
    ],
  },
  "electrolysis-faraday": {
    exercises: [
      { id: "1", question: "State the products of electrolysis of (a) molten NaCl (b) aqueous NaCl.", steps: ["Molten: Na at cathode, Cl₂ at anode", "Aqueous: H₂ at cathode (water reduced), Cl₂ at anode", "NaOH remains in solution"], answer: "Na/Cl₂ vs H₂/Cl₂ + NaOH." },
      { id: "2", question: "State Faraday's first and second laws.", steps: ["1st: m ∝ Q (m = ZIt)", "2nd: same Q through different electrolytes → m ∝ E (equivalents)", "Connect via F = 96 500 C mol⁻¹"], answer: "m = ZIt; m₁/m₂ = E₁/E₂." },
      { id: "3", question: "What is the products ratio in the electrolysis of water?", steps: ["2H₂O → 2H₂ + O₂", "Volume ratio H₂ : O₂ = 2 : 1", "Cathode: 4H⁺ + 4e⁻ → 2H₂; anode: 2H₂O → O₂ + 4H⁺ + 4e⁻"], answer: "H₂ : O₂ = 2 : 1 by volume." },
    ],
    numericals: [
      "2 A for 30 min through CuSO₄: Q = 3600 C = 0.0373 F → Cu deposited = 0.0373 × 63.5/2 ≈ 1.19 g.",
      "Same charge through AgNO₃ deposits 0.0373 × 108 ≈ 4.03 g — the Faraday second-law ratio Cu:Ag = 31.75:108.",
    ],
    examNotes: [
      "Always compute Q = It first, then faradays Q/96500, then use the electrode mole ratio — this three-step layout earns full method marks.",
      "State the discharge preference (E° order) when two ions compete, e.g. H₂O reduced before Na⁺.",
    ],
    mcs: [
      { question: "One faraday deposits from CuSO₄ solution:", options: ["63.5 g Cu", "31.75 g Cu", "127 g Cu", "96500 g Cu"], answer: "B", explanation: "Cu²⁺ + 2e⁻ → Cu: 1 F deposits half a mole." },
      { question: "Electrolysis of aqueous NaCl at the cathode gives:", options: ["Na", "H₂", "NaOH", "Cl₂"], answer: "B", explanation: "Water is reduced in preference to Na⁺ (E° comparison)." },
      { question: "The charge required to deposit 1 mole of Al from Al³⁺ is:", options: ["1 F", "2 F", "3 F", "96500 C only"], answer: "C", explanation: "Al³⁺ + 3e⁻ → Al needs 3 × 96500 C." },
    ],
    specialNotes: [
      "Discharge at the electrode follows lower discharge potential, NOT simply concentration — mix-ups between molten and aqueous cells hinge on this.",
      "Anode mud in Cu refining carries Au/Ag — link electrolysis to metallurgy for cross-unit marks.",
    ],
    importantTasks: [
      "Solve one mass-deposited numerical and one time-required numerical (inverse direction).",
      "Tabulate electrode products for molten NaCl, brine, water and CuSO₄ solution.",
    ],
  },
  "batteries-fuel-cells": {
    exercises: [
      { id: "1", question: "Contrast primary and secondary batteries with one example each.", steps: ["Primary — single use, irreversible: dry cell (Leclanché)", "Secondary — rechargeable, reversible: lead storage, Ni-Cd", "Recharging reverses the discharge reactions"], answer: "Dry cell vs lead-acid accumulator." },
      { id: "2", question: "Write the discharge reactions of the lead storage battery.", steps: ["Anode: Pb + SO₄²⁻ → PbSO₄ + 2e⁻", "Cathode: PbO₂ + 4H⁺ + SO₄²⁻ + 2e⁻ → PbSO₄ + 2H₂O", "Both plates become PbSO₄; H₂SO₄ consumed"], answer: "Pb + PbO₂ + 2H₂SO₄ → 2PbSO₄ + 2H₂O (discharge)." },
      { id: "3", question: "How is a discharged lead battery recharged?", steps: ["External current reverses the reactions", "PbSO₄ → Pb and PbO₂ re-form", "H₂SO₄ concentration recovers (measured by hydrometer)"], answer: "Reverse electrolysis regenerates Pb, PbO₂ and acid." },
      { id: "4", question: "Write the H₂–O₂ fuel cell reaction and its advantage.", steps: ["Anode: H₂ + 2OH⁻ → 2H₂O + 2e⁻", "Cathode: O₂ + 2H₂O + 4e⁻ → 4OH⁻", "Overall: 2H₂ + O₂ → 2H₂O — clean electricity"], answer: "Efficiency ~70%, only product water (space programme)." },
    ],
    numericals: [
      "Lead cell: 2 e⁻ per Pb atom; 1 F (96500 C) consumes 0.5 mol Pb and 1 mol H₂SO₄ — quantify battery capacity from acid density.",
      "Fuel cell: 2 F per mole H₂ — 1 mol H₂ (22.4 L STP) delivers 2 × 96500 C of charge.",
    ],
    examNotes: [
      "Lead-battery questions expect the state-of-charge indicator: H₂SO₄ density falls on discharge, rises on charge — quote the hydrometer link.",
      "Fuel-cell merits list: high efficiency (~70%), pollution-free (water), continuous operation as long as fuel flows — any two earn the mark.",
    ],
    mcs: [
      { question: "During discharge of a lead storage battery, the electrolyte:", options: ["Becomes more acidic", "Dilutes (H₂SO₄ consumed)", "Turns basic", "Evaporates"], answer: "B", explanation: "H₂SO₄ is consumed; water forms — density falls." },
      { question: "A dry cell is a primary battery because:", options: ["It is dry inside", "Its reaction cannot be reversed", "It is cheap", "It uses zinc"], answer: "B", explanation: "Primary = single-use; recharging is not practical." },
      { question: "The H₂–O₂ fuel cell converts:", options: ["Chemical to heat only", "Chemical energy directly to electricity", "Electricity to chemicals", "Heat to light"], answer: "B", explanation: "Direct, efficient conversion without combustion." },
    ],
    specialNotes: [
      "Ni-Cd and lithium-ion are secondary cells — the recharge reverses species at both electrodes; compare with the irreversible dry cell in one table line.",
      "Fuel cells are NOT batteries in the storage sense — they convert a continuous fuel flow; the distinction appears in definition questions.",
    ],
    importantTasks: [
      "Write both half-reactions and the overall reaction for the lead-acid cell in discharge and charge directions.",
      "List three fuel-cell advantages and one limitation (fuel storage/cost).",
    ],
  },
  "reaction-rate": {
    exercises: [
      { id: "1", question: "Define average and instantaneous rate of reaction.", steps: ["Average — Δconcentration/Δtime over an interval", "Instantaneous — dC/dt at a moment (tangent slope)", "Rates of reactants negative, products positive"], answer: "Δ[A]/Δt vs d[A]/dt." },
      { id: "2", question: "For 2N₂O₅ → 4NO₂ + O₂, relate the three rate expressions.", steps: ["Rate = −½ d[N₂O₅]/dt = ¼ d[NO₂]/dt = d[O₂]/dt", "Divide by stoichiometric coefficients", "All three equal the single reaction rate"], answer: "−½Δ[N₂O₅]/Δt = ¼Δ[NO₂]/Δt = Δ[O₂]/Δt." },
      { id: "3", question: "Why does the rate of a reaction generally fall with time?", steps: ["Reactant concentration falls", "Fewer collisions per second", "Rate ∝ concentration (for most orders)"], answer: "Decreasing reactant concentration slows the collision frequency." },
    ],
    numericals: [
      "[A] falls 2.0 M → 1.6 M in 20 s: average rate = 0.4/20 = 0.02 mol L⁻¹ s⁻¹.",
      "For the N₂O₅ decomposition with d[O₂]/dt = 0.002 M s⁻¹ → d[NO₂]/dt = 0.008 M s⁻¹ (×4).",
    ],
    examNotes: [
      "Always divide by the stoichiometric coefficient when writing rate from a balanced equation — omitting ½ or ¼ is the classic error.",
      "Units of rate: mol L⁻¹ s⁻¹ (or M s⁻¹) — quote units even in 1-mark definition answers.",
    ],
    mcs: [
      { question: "Instantaneous rate is obtained from:", options: ["Total change/total time", "The slope of the tangent to the concentration curve", "The final concentration", "The rate constant"], answer: "B", explanation: "dC/dt is the tangent slope at that instant." },
      { question: "For 2A → B, the rate of formation of B is:", options: ["−d[A]/dt", "½(−d[A]/dt)", "2(−d[A]/dt)", "d[A]/dt"], answer: "B", explanation: "Rate = −½d[A]/dt = +d[B]/dt." },
      { question: "Rate of reaction is measured in:", options: ["mol L⁻¹", "mol L⁻¹ s⁻¹", "L mol⁻¹ s⁻¹", "s⁻¹"], answer: "B", explanation: "Concentration change per unit time." },
    ],
    specialNotes: [
      "Rate is always positive; the minus sign belongs to the reactant expression, not to 'the rate' — keep the sign discipline in written answers.",
      "The rate falls with time but the rate constant k does not — separating rate from k is a favourite conceptual check.",
    ],
    importantTasks: [
      "Convert one tangent-slope reading into an instantaneous rate with correct units.",
      "Write the three-way rate relation for 2H₂O₂ → 2H₂O + O₂.",
    ],
  },
  "factors-rate": {
    exercises: [
      { id: "1", question: "List the factors affecting reaction rate with one line each.", steps: ["Concentration — more collisions per second", "Temperature — more molecules exceed Ea", "Catalyst — lowers activation energy (alternative path)", "Surface area — more contact sites; Nature of reactants"], answer: "Concentration, temperature, catalyst, surface area, nature of reactants." },
      { id: "2", question: "Why does a 10 °C rise roughly double many reaction rates?", steps: ["Maxwell–Boltzmann tail grows steeply with T", "Fraction exceeding Ea rises ~2× for +10 K", "Not because average energy doubles"], answer: "The fraction of molecules above Ea rises exponentially with T." },
      { id: "3", question: "How does a catalyst increase rate without being consumed?", steps: ["Provides an alternative path of lower Ea", "More collisions are effective", "Regenerated each cycle; unchanged at the end"], answer: "Lowers activation energy via an alternative mechanism." },
    ],
    numericals: [
      "Rate doubles for +10 K: k(310)/k(300) = 2 — from Arrhenius, this implies Ea ≈ 53 kJ/mol (check with the two-temperature equation).",
      "Pulverised marble reacts faster than a lump: same mass, ~100× surface area — rate ∝ surface contact.",
    ],
    examNotes: [
      "Catalyst answers: 'lowers Ea, does not change ΔH or equilibrium position' — the last clause is where marks hide.",
      "Temperature answers must reference the Boltzmann distribution tail, not just 'more heat'.",
    ],
    mcs: [
      { question: "A catalyst increases the rate by:", options: ["Raising temperature", "Lowering activation energy", "Increasing concentration", "Shifting equilibrium"], answer: "B", explanation: "Alternative low-Ea path; equilibrium position unchanged." },
      { question: "Increasing temperature increases rate mainly by:", options: ["Increasing collision frequency only", "Increasing the fraction of molecules with E ≥ Ea", "Lowering ΔH", "Reducing order"], answer: "B", explanation: "The exponential factor dominates the rate change." },
      { question: "Powdering a solid reactant increases rate by:", options: ["Raising its concentration", "Increasing surface area", "Lowering Ea", "Changing order"], answer: "B", explanation: "More exposed sites for collision." },
    ],
    specialNotes: [
      "A catalyst speeds forward AND reverse reactions equally — it can never make an unfavourable reaction favourable.",
      "Inhibitors are negative catalysts: they raise the effective barrier (or trap radicals) — mention if asked for 'substances affecting rate'.",
    ],
    importantTasks: [
      "Draw two Boltzmann curves (T and T+10) shading the Ea region to explain the rate doubling.",
      "Tabulate five rate factors with one experiment demonstrating each.",
    ],
  },
  "rate-law-order": {
    exercises: [
      { id: "1", question: "Define rate law, order and molecularity; contrast order with molecularity.", steps: ["Rate law: rate = k[A]^a[B]^b (experimental)", "Order = a + b — can be 0, fractional, integer", "Molecularity — molecules in an elementary step (whole number, theoretical)"], answer: "Order is experimental and can be fractional; molecularity is theoretical and whole-numbered." },
      { id: "2", question: "Write the units of k for zero, first and second order.", steps: ["Zero: mol L⁻¹ s⁻¹", "First: s⁻¹", "Second: L mol⁻¹ s⁻¹"], answer: "M s⁻¹; s⁻¹; M⁻¹ s⁻¹." },
      { id: "3", question: "Why can order be fractional?", steps: ["Rate law comes from mechanism, not the balanced equation", "Slow step + pre-equilibria can give fractional powers", "Example: 3/2 order in some decompositions"], answer: "Order reflects the mechanism; chain and complex mechanisms give fractional values." },
      { id: "4", question: "Why is the rate law not written from the balanced equation?", steps: ["Balanced equation is the overall stoichiometry", "Rate depends on the slow (rate-determining) step", "Experiments, not coefficients, fix the exponents"], answer: "The mechanism's slow step, not stoichiometry, controls the rate law." },
    ],
    numericals: [
      "Rate doubles when [A] doubles (B constant): first order in A; rate ×9 when [B] triples: second order in B → order = 3, rate = k[A][B]².",
      "Units check: for rate = k[A][B]², k = rate/[A][B]² → M s⁻¹/M³ = M⁻² s⁻¹.",
    ],
    examNotes: [
      "Determining order from data tables: compare two rows changing ONE concentration — write 'doubling → ×2 means first order' explicitly.",
      "Units of k are an order-detector: quote the unit table and read the order back from the unit when data is missing.",
    ],
    mcs: [
      { question: "The order of a reaction can be:", options: ["Only integers", "Zero or fractional", "Always 2", "Negative only"], answer: "B", explanation: "Order is experimental — 0, fractional or integral." },
      { question: "For rate = k[A]²[B], the overall order is:", options: ["1", "2", "3", "4"], answer: "C", explanation: "2 + 1 = 3." },
      { question: "The units of k for a first-order reaction are:", options: ["s⁻¹", "M s⁻¹", "M⁻¹ s⁻¹", "M⁻² s⁻¹"], answer: "A", explanation: "rate = k[A] → k = s⁻¹." },
      { question: "Molecularity of a reaction is:", options: ["Always equal to order", "A whole number for elementary steps", "Fractional", "Determined by experiment"], answer: "B", explanation: "Elementary steps involve 1, 2 or 3 molecules." },
    ],
    specialNotes: [
      "Order of a reaction can even be negative or zero (independent of concentration) — cite photochemical or saturation cases.",
      "For multi-step reactions, molecularity is defined per elementary step only — 'molecularity of the overall reaction' is meaningless; say so.",
    ],
    importantTasks: [
      "Determine order and k from a three-row data table.",
      "Write the k-unit table for orders 0–3 and use it to check one rate law.",
    ],
  },
  "integrated-rate": {
    exercises: [
      { id: "1", question: "Write the integrated rate equations for zero and first order.", steps: ["Zero: [A] = [A]₀ − kt (linear vs t)", "First: ln([A]₀/[A]) = kt or [A] = [A]₀e⁻ᵏᵗ", "First-order half-life t½ = 0.693/k (concentration-independent)"], answer: "[A] = [A]₀ − kt; k = (2.303/t)log([A]₀/[A])." },
      { id: "2", question: "Show that first-order half-life is independent of initial concentration.", steps: ["t½: [A] = [A]₀/2", "k = (2.303/t½) log 2 = 0.693/t½", "No [A]₀ in the result"], answer: "t½ = 0.693/k — same for any starting concentration." },
      { id: "3", question: "How would you identify reaction order graphically?", steps: ["[A] linear in t → zero order", "ln[A] linear in t → first order", "1/[A] linear in t → second order"], answer: "Plot and see which transform gives a straight line." },
      { id: "4", question: "A reaction is 75% complete in two half-lives — show it.", steps: ["After 1st half-life: 50% remains", "After 2nd: 25% remains → 75% consumed", "Independent of [A]₀ for first order"], answer: "2 × t½ = 75% completion for a first-order reaction." },
    ],
    numericals: [
      "k = 0.03 s⁻¹ first order → t½ = 0.693/0.03 = 23.1 s.",
      "A first-order reaction is 90% complete: t = (2.303/k) log 10 = 2.303/k ≈ 3.3 t½.",
      "Zero order: [A]₀ = 1 M, k = 0.01 M s⁻¹ → t½ = [A]₀/2k = 50 s (depends on [A]₀).",
    ],
    examNotes: [
      "Use k = (2.303/t)·log([A]₀/[A]) for first-order numericals; switching natural/decimal logs mid-way is the standard slip.",
      "Contrast half-life behaviour: t½ constant → first order; t½ ∝ 1/[A]₀ → zero order — quote both when comparing.",
    ],
    mcs: [
      { question: "The half-life of a first-order reaction is:", options: ["Proportional to [A]₀", "0.693/k", "k/0.693", "Infinite"], answer: "B", explanation: "t½ = 0.693/k — independent of concentration." },
      { question: "For a zero-order reaction, the plot of [A] vs t is:", options: ["Exponential", "Linear with negative slope", "Parabolic", "Logarithmic"], answer: "B", explanation: "[A] = [A]₀ − kt is a straight line." },
      { question: "A first-order reaction is 50% complete in 10 min. It is 87.5% complete in:", options: ["20 min", "30 min", "40 min", "15 min"], answer: "B", explanation: "87.5% = 3 half-lives → 30 min." },
    ],
    specialNotes: [
      "Pseudo-first-order: ester hydrolysis with excess water behaves first-order because [H₂O] is effectively constant — define with the ester example.",
      "Second-order t½ = 1/(k[A]₀) — it DOES depend on initial concentration; quote when asked to contrast.",
    ],
    importantTasks: [
      "Compute t½ and 90%-completion time for one first-order reaction.",
      "Match three data sets to zero/first/second order via the linear-plot test.",
    ],
  },
  "arrhenius": {
    exercises: [
      { id: "1", question: "Write the Arrhenius equation and define each term.", steps: ["k = A·e^(−Ea/RT)", "A — frequency (pre-exponential) factor", "Ea — activation energy; R — gas constant; T — kelvin"], answer: "k = A e^(−Ea/RT)." },
      { id: "2", question: "What is activation energy and how does a catalyst change it?", steps: ["Ea — minimum energy for effective collision", "Catalyst offers a lower-Ea path", "A and ΔH unchanged; k rises"], answer: "Barrier height; the catalyst lowers Ea, raising k." },
      { id: "3", question: "Write the two-temperature form used in numericals.", steps: ["ln(k₂/k₁) = −Ea/R (1/T₂ − 1/T₁)", "or log(k₂/k₁) = Ea/(2.303R) × (T₂−T₁)/(T₁T₂)", "Solve for Ea or for the rate ratio"], answer: "log(k₂/k₁) = (Ea/2.303R)·(T₂−T₁)/(T₁T₂)." },
    ],
    numericals: [
      "k doubles from 300 K to 310 K: log 2 = Ea/(2.303×8.314) × 10/(300×310) → Ea ≈ 53.9 kJ/mol.",
      "Ea = 50 kJ/mol, T from 300→310 K: log(k₂/k₁) = 50000/(19.15) × 10/93000 ≈ 0.281 → k₂ ≈ 1.9 k₁.",
    ],
    examNotes: [
      "Use R = 8.314 J K⁻¹ mol⁻¹ with Ea in joules — mixing J and kJ without converting is the commonest numerical failure.",
      "Interpret the Arrhenius plot: slope = −Ea/2.303R (log k vs 1/T); intercept = log A — quote both when reading graphs.",
    ],
    mcs: [
      { question: "In k = A e^(−Ea/RT), A is:", options: ["Activation energy", "Frequency factor", "Rate constant", "Equilibrium constant"], answer: "B", explanation: "A is the pre-exponential/frequency factor." },
      { question: "A catalyst increases k by:", options: ["Increasing A", "Decreasing Ea", "Increasing T", "Increasing order"], answer: "B", explanation: "Lower barrier → larger exponential factor." },
      { question: "For Ea = 0, the rate constant would:", options: ["Be zero", "Equal A", "Double", "Vanish with T"], answer: "B", explanation: "e⁰ = 1 → k = A: every collision reacts." },
    ],
    specialNotes: [
      "Threshold vs activation energy: threshold is the theoretical minimum; Ea is the measured excess over average molecular energy — distinguish once in writing.",
      "Temperature coefficient (2× per 10 K) is a rule of thumb valid only for Ea ≈ 50 kJ/mol near room temperature.",
    ],
    importantTasks: [
      "Derive the two-temperature equation from ln k = ln A − Ea/RT.",
      "Compute Ea from one k-ratio data pair and predict k at a third temperature.",
    ],
  },
  "p-block": {
    exercises: [
      { id: "1", question: "Describe the general trends across groups 15–18.", steps: ["Group 15 N, P, As, Sb, Bi — −3 to +5 states, decreasing metallic→increasing metallic", "Group 16 chalcogens — −2, +4, +6 states", "Group 17 halogens — −1 dominant, high EN; Group 18 — closed shells, zero chemistry (XeF₂ exception)"], answer: "Non-metallic character falls down each group; oxidation states span −3→+8 across the four groups." },
      { id: "2", question: "Why does the +5 state of bismuth act as a strong oxidant while +3 dominates?", steps: ["Inert pair effect — 6s² pair reluctant to bond", "Bi⁵⁺ unstable → oxidises others to become Bi³⁺", "Same reason Pb⁴⁺ is oxidising"], answer: "Inert-pair effect stabilises the +3 (6s²) state for heavy p-block elements." },
      { id: "3", question: "Account for the anomalous behaviour of nitrogen (inertness, small size).", steps: ["Strong N≡N triple bond", "Absence of d orbitals — no π bonding like P", "Small size, high EN"], answer: "Triple bond + no d-orbitals make N₂ unique among group 15." },
    ],
    numericals: [
      "XeF₂ + 2H₂O → 2Xe + O₂ + 4HF — balance and confirm Xe's +2 → 0 reduction (oxidant behaviour of noble-gas compounds).",
      "Interhalogen ICl₃: count σ pairs (3) + lone pairs (2) → sp³d, T-shaped — VSEPR applied to interhalogens.",
    ],
    examNotes: [
      "Inert-pair effect is the single most-asked p-block concept: state it for Tl⁺/Pb²⁺/Bi³⁺ stability and connect to oxidising behaviour of the higher states.",
      "Group 15 hydrides: basicity falls NH₃ > PH₃ > AsH₃ but thermal stability also falls — quote both trends with reasons (size, bond strength).",
    ],
    mcs: [
      { question: "The stability of the +5 oxidation state decreases down group 15 because of:", options: ["Lanthanoid contraction", "Inert pair effect", "High EN", "d-orbital filling"], answer: "B", explanation: "Reluctance of the ns² pair to participate grows down the group." },
      { question: "Which noble gas forms compounds most readily?", options: ["He", "Ne", "Xe", "Rn (radioactive)"], answer: "C", explanation: "Xe's lower ionisation energy allows XeF₂/XeF₄ formation." },
      { question: "Basicity order of group 15 hydrides:", options: ["NH₃ > PH₃ > AsH₃", "PH₃ > NH₃", "AsH₃ > NH₃", "All equal"], answer: "A", explanation: "Lone pair availability falls as the central atom grows." },
    ],
    specialNotes: [
      "Group 16: oxygen is the anomaly (no d orbitals, high EN, H-bonding) — its chemistry differs from sulphur's despite the same group pattern.",
      "Halogen displacement ladder F₂ > Cl₂ > Br₂ > I₂ is simultaneously the oxidising-power order — one fact, two answers.",
    ],
    importantTasks: [
      "Tabulate oxidation states for groups 15–18 with one compound example per state.",
      "Explain the inert-pair effect twice: once for stability, once for oxidising behaviour.",
    ],
  },
  "d-block": {
    exercises: [
      { id: "1", question: "State four general characteristics of transition elements.", steps: ["Partly filled d orbitals in atoms/ions", "Variable oxidation states", "Coloured ions (d–d transitions)", "Paramagnetism, catalysis, alloy formation, complex formation"], answer: "Variable states, coloured ions, catalysis, complexes (and more)." },
      { id: "2", question: "Why are Zn, Cd, Hg not typical transition elements?", steps: ["d¹⁰ complete in atoms AND ions", "No d–d transitions → colourless", "Few variable states"], answer: "Their d shell is filled in all common oxidation states." },
      { id: "3", question: "Describe the preparation and properties of K₂Cr₂O₇ and KMnO₄.", steps: ["K₂Cr₂O₇ from chromite ore (Na₂CrO₄ route); strong oxidant in acid: Cr₂O₇²⁻ + 14H⁺ + 6e⁻ → 2Cr³⁺ + 7H₂O", "KMnO₄ from MnO₂; oxidant: MnO₄⁻ + 8H⁺ + 5e⁻ → Mn²⁺ + 4H₂O", "Both used in volumetric analysis"], answer: "Both are strong oxidants — dichromate in acid (orange→green), permanganate (purple→colourless)." },
    ],
    numericals: [
      "Equivalent mass of KMnO₄ in acid = M/5 = 158/5 = 31.6; in neutral (MnO₂) = 158/3 ≈ 52.7 — show both.",
      "Oxidation-state ladder for Mn: +2, +3, +4, +6, +7 — match each to a compound (MnCl₂, Mn₂O₃, MnO₂, K₂MnO₄, KMnO₄).",
    ],
    examNotes: [
      "Colour questions: d–d transition explanation + one example each (Cu²⁺ blue, Fe³⁺ yellow-brown, MnO₄⁻ purple via charge transfer).",
      "KMnO₄ vs K₂Cr₂O₇: quote the half-reactions and the colour change — the two together are the standard 5-mark answer.",
    ],
    mcs: [
      { question: "Transition metals show variable oxidation states because:", options: ["Of low IE only", "ns and (n−1)d electrons have similar energies", "Of large size", "Of high EN"], answer: "B", explanation: "Small (n−1)d–ns gap allows successive electron loss." },
      { question: "Which ion is colourless?", options: ["Cu²⁺", "Zn²⁺", "Fe³⁺", "Ni²⁺"], answer: "B", explanation: "Zn²⁺ is d¹⁰ — no d–d transition possible." },
      { question: "In acid medium, MnO₄⁻ is reduced to:", options: ["MnO₄²⁻", "MnO₂", "Mn²⁺", "Mn"], answer: "C", explanation: "MnO₄⁻ + 8H⁺ + 5e⁻ → Mn²⁺ + 4H₂O (colourless)." },
    ],
    specialNotes: [
      "Maximum oxidation state rises to +7 (Mn) then falls — the middle of the series shows the widest variety; tabulate to see it.",
      "Mn²⁺ is d⁵ (pale pink, half-filled stability); MnO₄⁻ colour is charge-transfer, not d–d — one subtle distinction examiners reward.",
    ],
    importantTasks: [
      "Write half-equations for acid and neutral KMnO₄ reductions and their equivalent masses.",
      "Explain colour, variable states and catalysis from the d-electron picture in three sentences.",
    ],
  },
  "f-block": {
    exercises: [
      { id: "1", question: "Define lanthanoid contraction and give two consequences.", steps: ["Steady decrease in Ln³⁺ radii across the series (poor 4f shielding)", "Consequences: Zr ≈ Hf similarity; separation difficulty of Ln³⁺", "Also increased basicity order changes"], answer: "4f electrons shield poorly → size falls Z → Ce → Lu; Zr/Hf twins result." },
      { id: "2", question: "Contrast lanthanoids and actinoids.", steps: ["Lanthanoids — 4f filling, mostly +3, less radioactive (Pm radioactive)", "Actinoids — 5f filling, wider oxidation states, all radioactive", "Actinoids contract more (poorer 5f shielding)"], answer: "Lanthanoids: 4f, +3 dominant; actinoids: 5f, variable states, radioactive." },
      { id: "3", question: "State two uses of lanthanoids.", steps: ["Mischmetall — lighter flints, alloys", "Nd magnets (NdFeB), phosphors, catalysts", "La in hydrogen storage"], answer: "Mischmetall, magnets, phosphors." },
    ],
    numericals: [
      "Eu²⁺ (4f⁷) and Yb²⁺ (4f¹⁴) are the stable +2 exceptions — link half/full-filled 4f stability to their existence.",
      "Ce⁴⁺ (4f⁰) is a strong oxidant — the empty-shell stability argument mirrors Cr³⁺/Mn²⁺ d-shell cases.",
    ],
    examNotes: [
      "Lanthanoid contraction answers need cause (poor 4f shielding) AND two consequences — one-cause answers lose half the marks.",
      "Actinoid comparison: always mention radioactivity and wider oxidation range (+3 to +7 for U, Np).",
    ],
    mcs: [
      { question: "Lanthanoid contraction is due to:", options: ["Perfect 4f shielding", "Poor 4f shielding of nuclear charge", "Relativistic effects only", "d-orbital filling"], answer: "B", explanation: "4f electrons shield poorly → effective nuclear charge grows across the series." },
      { question: "The most common oxidation state of lanthanoids is:", options: ["+2", "+3", "+4", "+6"], answer: "B", explanation: "Ln³⁺ dominates (4f, 5d, 6s electrons lost)." },
      { question: "Actinoids exhibit a wider range of oxidation states because:", options: ["Larger size", "5f, 6d and 7s have comparable energies", "Radioactivity", "Poor shielding"], answer: "B", explanation: "Small energy gaps allow several electrons to participate in bonding." },
    ],
    specialNotes: [
      "Lanthanoid contraction makes Zr/Hf (and Nb/Ta) chemical twins — separation difficulty is the industrial consequence.",
      "Eu²⁺/Yb²⁺ and Ce⁴⁺ exist because half-, full- and empty-filled 4f shells are extra stable — the same stability argument as d-block anomalies.",
    ],
    importantTasks: [
      "Explain lanthanoid contraction with cause + two consequences in exam format.",
      "Tabulate the +2/+4 exceptions (Eu, Yb, Ce) with their f-electron counts.",
    ],
  },
  "coordination": {
    exercises: [
      { id: "1", question: "Define coordination compound, ligand and coordination number.", steps: ["Coordination compound — central metal + ligands retaining identity", "Ligand — ion/molecule donating a lone pair (Lewis base)", "CN — number of donor atoms bonded to the metal"], answer: "e.g. [Cu(NH₃)₄]²⁺: Cu²⁺ centre, 4 NH₃ ligands, CN = 4." },
      { id: "2", question: "State Werner's postulates with the CoCl₃·xNH₃ example.", steps: ["Two valencies: primary (ionisable) and secondary (coordination)", "CoCl₃·6NH₃ = [Co(NH₃)₆]Cl₃ → 3 AgCl; ·5NH₃ = [Co(NH₃)₅Cl]Cl₂ → 2 AgCl", "Precipitation count proved the theory"], answer: "Ionisable vs coordination valence; AgCl counts prove the sphere structure." },
      { id: "3", question: "Name [Co(NH₃)₆]Cl₃ and K₄[Fe(CN)₆] by IUPAC rules.", steps: ["Cation named first; ligands alphabetical; metal with oxidation state", "Hexaamminecobalt(III) chloride", "Potassium hexacyanoferrate(II)"], answer: "Hexaamminecobalt(III) chloride; potassium hexacyanoferrate(II)." },
      { id: "4", question: "State the types of isomerism in coordination compounds.", steps: ["Structural: ionisation, hydrate, linkage, coordination", "Stereo: geometrical (cis/trans), optical", "[Co(NH₃)₄Cl₂]⁺ gives cis/trans; [Co(en)₃]³⁺ gives optical"], answer: "Ionisation, hydrate, linkage, coordination + geometrical and optical." },
    ],
    numericals: [
      "EAN rule: EAN = Z − ox.no + 2×CN; for [Fe(CN)₆]⁴⁻: 26 − 2 + 12 = 36 (Kr) — stable.",
      "CFT: d-orbital splitting Δo for octahedral; d⁴ high-spin vs low-spin — t₂g³eg¹ vs t₂g⁴eg⁰, count CFSE (0.6Δo vs 1.6Δo).",
    ],
    examNotes: [
      "IUPAC naming marks: ligands alphabetical, oxidation state in Roman numerals, anionic complex ending -ate — three rules, quoted explicitly.",
      "CFT answers: draw the d-orbital splitting diagram, place electrons, compute CFSE in Δo units — the standard long-question format.",
    ],
    mcs: [
      { question: "The coordination number of Co in [Co(NH₃)₄Cl₂]⁺ is:", options: ["4", "5", "6", "8"], answer: "C", explanation: "4 NH₃ + 2 Cl⁻ = 6 donor atoms." },
      { question: "Linkage isomerism arises with ligands like:", options: ["NH₃", "NO₂⁻", "Cl⁻", "H₂O"], answer: "B", explanation: "Ambidentate NO₂⁻ binds via N (nitro) or O (nitrito)." },
      { question: "The oxidation state of Fe in K₄[Fe(CN)₆] is:", options: ["+2", "+3", "0", "+4"], answer: "A", explanation: "4(+1) + x + 6(−1) = 0 → x = +2." },
      { question: "[Co(en)₃]³⁺ exhibits:", options: ["Geometrical isomerism", "Optical isomerism", "Ionisation isomerism", "No isomerism"], answer: "B", explanation: "Three bidentate en ligands give a chiral, non-superimposable mirror image." },
    ],
    specialNotes: [
      "Chelate effect: polydentate ligands (en, EDTA) form extra-stable rings — the entropy argument is the mark-winning line.",
      "Crystal field vs valence bond: CFT explains colour via Δo; VBT explains geometry via hybridisation — name the theory you are using.",
    ],
    importantTasks: [
      "Name five complexes by IUPAC rules including one anionic complex.",
      "Draw the octahedral splitting diagram for d⁶ strong-field and weak-field cases and compare CFSE.",
    ],
  },
};
