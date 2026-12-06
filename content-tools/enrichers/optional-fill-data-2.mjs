// Real optional-field content (formulas, examples, importantConcepts,
// examShortTricks, importantStatements) for class-12 chemistry — physical
// chemistry block.

export const RECORDS = {
  "class-11/chemistry/atomic-structure/21-electron-and-cathode-rays": {
    importantStatements: [
      "The electron's charge-to-mass ratio (e/m = 1.76 × 10¹¹ C/kg) is identical for cathode rays from any gas or metal, proving the electron is a universal constituent of all matter.",
      "Millikan's oil-drop experiment fixed the electron's charge as 1.602 × 10⁻¹⁹ C; combined with Thomson's e/m this gives the electron mass 9.1 × 10⁻³¹ kg, about 1/1837 of a proton.",
    ],
  },
  "class-11/chemistry/atomic-structure/22-proton-and-anode-rays": {
    importantStatements: [
      "Goldstein's canal rays showed the positive particle's mass varies with the gas in the tube — the lightest anode ray, from hydrogen, is the proton with mass 1.672 × 10⁻²⁷ kg and charge +1.602 × 10⁻¹⁹ C.",
      "Unlike cathode rays, anode-ray e/m depends on the gas, because the rays are ionised atoms/molecules of that gas rather than a universal particle.",
    ],
  },
  "class-11/chemistry/atomic-structure/23-neutron-and-fundamental-particles": {
    importantStatements: [
      "Chadwick (1932) fired α-particles at beryllium: ⁹Be + ⁴He → ¹²C + ¹n — the emitted radiation knocked protons out of paraffin yet was not deflected by fields, revealing a neutral particle of mass ≈ proton.",
      "The three fundamental subatomic particles of chemistry: proton (1.672×10⁻²⁷ kg, +1e), neutron (1.675×10⁻²⁷ kg, neutral), electron (9.1×10⁻³¹ kg, −1e) — neutrons add mass without charge, which is why isotopes differ only in mass.",
    ],
  },
  "class-12/chemistry/chemical-kinetics/01-reaction-rate": {
    formulas: [
      "Average rate = −Δ[R]/Δt = +Δ[P]/Δt ( disappearance of reactant = appearance of product )",
      "Instantaneous rate = −d[R]/dt — the slope of the concentration–time curve at time t",
      "For aA + bB → products: rate = −(1/a) d[A]/dt = −(1/b) d[B]/dt (divide each by its stoichiometric coefficient)",
      "Units: mol L⁻¹ s⁻¹ for all rates; rates are always positive because of the sign convention",
    ],
    examples: [
      "Example: N₂ + 3H₂ → 2NH₃ — if [NH₃] rises 0.6 mol/L in 2 min, rate = 0.6/2 = 0.3 mol L⁻¹ min⁻¹, and −d[N₂]/dt = 0.3/2 = 0.15 mol L⁻¹ min⁻¹ (coefficients divide).",
      "Example: a 0.5 M reactant falls to 0.2 M in 100 s → average rate = (0.5−0.2)/100 = 3 × 10⁻³ mol L⁻¹ s⁻¹.",
    ],
    importantConcepts: [
      "Rate depends on concentration, temperature, catalyst and surface area — but NOT on the overall stoichiometry of the balanced equation (that is the rate law's job).",
      "Instantaneous vs average: average rate smears over an interval; instantaneous rate (calculus slope) is what rate laws use because concentration changes continuously.",
    ],
    examShortTricks: [
      "Always divide by the stoichiometric coefficient before comparing rates of different species — comparing raw d[ ]/dt values between N₂ and NH₃ is the classic error.",
      "Sign convention saves marks: reactants carry a minus sign so every reported rate is positive; if your answer is negative, you dropped the minus.",
    ],
    importantStatements: [
      "Reaction rate is defined as the change in molar concentration of a reactant or product per unit time, with reactant disappearance written negative so the rate is always positive.",
      "For reactions with unequal stoichiometric coefficients, the rate of consumption of each species differs by the ratio of those coefficients.",
    ],
  },
  "class-12/chemistry/chemical-kinetics/02-rate-law-order": {
    formulas: [
      "Rate law: rate = k[A]^m[B]^n where m, n are EXPERIMENTAL orders (not necessarily the coefficients)",
      "Overall order = m + n; units of k for order n: mol^(1−n) L^(n−1) s⁻¹",
      "Zero order: rate = k, units mol L⁻¹ s⁻¹; First order: rate = k[A], units s⁻¹; Second order: rate = k[A]², units mol⁻¹ L s⁻¹",
    ],
    examples: [
      "Example: doubling [A] doubles the rate and doubling [B] quadruples it → rate = k[A][B]², overall order 3, k units mol⁻² L² s⁻¹.",
      "Example: for 2N₂O₅ → 4NO₂ + O₂ the measured law is rate = k[N₂O₅] (first order) — proving coefficients ≠ orders.",
    ],
    importantConcepts: [
      "Order is experimental and can be zero, fractional or negative; molecularity (elementary-step count) is theoretical and always a whole number — the pair is a favourite contrast question.",
      "Molecularity applies only to elementary steps; a complex reaction's overall molecularity is meaningless.",
    ],
    examShortTricks: [
      "Get orders from a data table by ratio method: (rate₂/rate₁) = ([A]₂/[A]₁)^m — take logs or compare simple doublings to read off m directly.",
      "Units of k give the order away: s⁻¹ = first order; mol⁻¹ L s⁻¹ = second; mol L⁻¹ s⁻¹ = zero — a free mark when options show units.",
    ],
    importantStatements: [
      "The rate law expresses the experimentally found dependence of rate on concentration; its exponents (orders) are determined by measurement, not by the balanced equation.",
      "The proportionality constant k (specific rate constant) equals the rate at unit concentration and changes only with temperature.",
    ],
  },
  "class-12/chemistry/chemical-kinetics/03-integrated-rate-equations": {
    formulas: [
      "First order: k = (2.303/t) log([A]₀/[A]); half-life t½ = 0.693/k (independent of initial concentration)",
      "Zero order: [A] = [A]₀ − kt; t½ = [A]₀/2k (depends on initial concentration)",
      "First-order plot: log[A] vs t is a straight line with slope −k/2.303",
      "75% completion time = 2 × t½; 87.5% = 3 × t½ (successive half-lives)",
    ],
    examples: [
      "Example: a first-order reaction has t½ = 20 min; time for 75% completion = 2 × 20 = 40 min — no k needed.",
      "Example: [A]₀ = 0.8 M falls to 0.1 M in 60 s (first order): k = (2.303/60) log 8 = (2.303/60)(0.903) ≈ 0.0347 s⁻¹.",
    ],
    importantConcepts: [
      "The half-life test identifies order from data: constant t½ → first order; t½ ∝ 1/[A]₀ → zero order; t½ ∝ 1/[A]₀ → second order (doubling).",
      "Graphical identification: [A] linear in t → zero order; log[A] linear → first; 1/[A] linear → second.",
    ],
    examShortTricks: [
      "For 'time to 75%/87.5% completion' never compute k — count half-lives (2 and 3) and multiply; it is a 5-second answer.",
      "Given two concentrations and a time for a first-order reaction, go straight to k = (2.303/t) log([A]₀/[A]) — the only formula needed.",
    ],
    importantStatements: [
      "Integrating the differential rate law gives concentration–time relations: [A]₀/[A] = e^(kt) for first-order processes, the basis of all radioactive-decay and drug-elimination calculations.",
      "The first-order half-life depends only on the rate constant, which is why half-life is the standard measure for first-order processes.",
    ],
  },
  "class-12/chemistry/chemical-kinetics/04-arrhenius-equation": {
    formulas: [
      "Arrhenius equation: k = A e^(−Ea/RT); logarithmic form: log(k₂/k₁) = Ea/(2.303R) × (T₂−T₁)/(T₁T₂)",
      "Slope of log k vs 1/T = −Ea/2.303R (a straight line whose slope gives activation energy)",
      "Ea units: kJ/mol; R = 8.314 J K⁻¹ mol⁻¹; A = frequency (pre-exponential) factor",
    ],
    examples: [
      "Example: rate doubles for a 10 K rise near room temperature → Ea ≈ 52 kJ/mol from the doubling rule (2 = e^(Ea·10/RT²)).",
      "Example: with Ea = 50 kJ/mol, T from 300→310 K: log(k₂/k₁) = 50000/(2.303×8.314) × 10/(300×310) ≈ 0.28 → k₂ ≈ 1.9 k₁.",
    ],
    importantConcepts: [
      "Ea is the energy barrier between reactants and the activated complex; a catalyst works by providing an alternative path with LOWER Ea — it changes k and rate but never ΔH or the equilibrium position.",
      "The exponential factor means small Ea changes or small T rises produce large rate changes — the reason reaction rates are so temperature-sensitive.",
    ],
    examShortTricks: [
      "Use the two-point log form directly for 'rate at T₂' problems — rearranging from k = Ae^(−Ea/RT) wastes time and invites sign errors.",
      "Catalyst MCQs: 'lowers Ea' is the answer; 'changes ΔH' and 'shifts equilibrium' are the planted wrong options.",
    ],
    importantStatements: [
      "The Arrhenius equation relates the rate constant to temperature through an activation-energy barrier, k = A e^(−Ea/RT), with A the collision-frequency factor.",
      "A catalyst accelerates a reaction by lowering the activation energy of the alternative pathway without being consumed and without altering the reaction's enthalpy change.",
    ],
  },
  "class-12/chemistry/solutions/01-solution-concentration": {
    formulas: [
      "Molarity M = moles of solute / litres of solution; Molality m = moles of solute / kg of solvent (temperature-independent)",
      "Mole fraction x_A = n_A/(n_A + n_B); sum of all mole fractions = 1",
      "ppm = (mass of solute / mass of solution) × 10⁶; % w/w = (mass solute / mass solution) × 100",
      "Normality N = M × basicity/acidity factor (equivalents per litre)",
    ],
    examples: [
      "Example: 4 g NaOH (M = 40) in 500 mL → M = 0.2 mol/0.5 L = 0.4 M.",
      "Example: 18 g glucose in 500 g water → molality = 0.1 mol / 0.5 kg = 0.2 m.",
    ],
    importantConcepts: [
      "Molality and mole fraction are preferred for colligative-property work because they do not change with temperature; molarity does (volume expands).",
      "Concentration ladder: % (rough) → molarity (lab work) → molality/mole fraction (thermodynamics) — each unit fits a purpose.",
    ],
    examShortTricks: [
      "Convert between M and m via density: m = 1000M/(1000d − M·M_solute) — only needed when density is given; otherwise compute each from its own definition.",
      "Dilution shortcut: M₁V₁ = M₂V₂ — works for any concentration×volume pair in the same units.",
    ],
    importantStatements: [
      "Concentration may be expressed as molarity, molality, mole fraction, mass percentage or ppm, each defined by a different choice of denominator.",
      "Molality uses the mass of solvent, so it is independent of temperature, unlike molarity which uses solution volume.",
    ],
  },
  "class-12/chemistry/solutions/02-raoult-law": {
    formulas: [
      "Raoult's law (volatile solvent): P_A = x_A · P°_A",
      "Ideal solution total pressure: P_total = x_A P°_A + x_B P°_B",
      "Relative lowering of vapour pressure: (P° − P)/P° = x_solute (non-volatile solute)",
      "Ideal-solution conditions: ΔH_mix = 0, ΔV_mix = 0, A–B interactions = A–A = B–B",
    ],
    examples: [
      "Example: pure water P° = 31.8 mmHg at 25 °C; with x(glucose) = 0.1, P = 0.9 × 31.8 = 28.6 mmHg; relative lowering = 0.1 exactly.",
      "Example: benzene–toluene (both volatile) with x(benzene) = 0.5, P° = 120/40 mmHg → P_total = 60 + 20 = 80 mmHg, vapour richer in benzene (75%).",
    ],
    importantConcepts: [
      "Positive deviation (P > Raoult, e.g. ethanol + cyclohexane): solute–solvent attraction WEAKER than self-attraction → endothermic mixing, expanded volume.",
      "Negative deviation (P < Raoult, e.g. chloroform + acetone): H-bonding between unlike molecules → exothermic, contracted volume; strong deviation can produce azeotropes (constant-boiling mixtures that distil like pure liquids).",
    ],
    examShortTricks: [
      "Classify deviation in one step: ΔH_mix < 0 → negative deviation; ΔH_mix > 0 → positive — thermodynamics decides, not intuition.",
      "Azeotrope questions: remember azeotropes CANNOT be separated by simple distillation — that is their defining exam fact.",
    ],
    importantStatements: [
      "Raoult's law states that the partial vapour pressure of a component in solution equals its mole fraction times its pure-component vapour pressure.",
      "Solutions obeying Raoult's law over the whole composition range are ideal; real solutions deviate because unlike-molecule interactions differ from like-molecule interactions.",
    ],
  },
  "class-12/chemistry/solutions/03-colligative-properties": {
    formulas: [
      "Relative lowering of vapour pressure: ΔP/P° = x_solute",
      "Elevation of boiling point: ΔTb = Kb · m (Kb water = 0.52 K kg mol⁻¹)",
      "Depression of freezing point: ΔTf = Kf · m (Kf water = 1.86 K kg mol⁻¹)",
      "Osmotic pressure: π = cRT (c in mol/L, R = 0.0821 L atm K⁻¹ mol⁻¹)",
      "Molar mass from ΔTf: M = (Kf × w_solute × 1000)/(ΔTf × w_solvent)",
    ],
    examples: [
      "Example: 1.8 g glucose (M = 180) in 100 g water → m = 0.1 mol/0.1 kg = 1 → ΔTf = 1.86 K → freezes at −1.86 °C.",
      "Example: 0.1 M solution at 300 K → π = 0.1 × 0.0821 × 300 ≈ 2.46 atm — osmotic pressure of a tenth-molar solution.",
    ],
    importantConcepts: [
      "Colligative = 'tied to number': all four properties depend only on the NUMBER of solute particles, never their identity — which is why they measure molar mass.",
      "Why salt melts ice: solute lowers the solvent's freezing point (entropy of mixing); the solution stays liquid below 0 °C — the same physics as antifreeze.",
    ],
    examShortTricks: [
      "For molar-mass problems pick the property with the given data: ΔTf given → use Kf formula; π given → M = wRT/(πV) — matching formula to data avoids half the algebra.",
      "Osmotic pressure is the best colligative property for polymers because it is measurable at tiny concentrations (π ∝ c even at 10⁻³ M).",
    ],
    importantStatements: [
      "Colligative properties (vapour-pressure lowering, boiling-point elevation, freezing-point depression, osmotic pressure) depend only on the number of dissolved solute particles.",
      "The depression of freezing point is proportional to the molality of the solution through the cryoscopic constant Kf of the solvent.",
    ],
  },
  "class-12/chemistry/solutions/04-vant-hoff-factor": {
    formulas: [
      "i = observed colligative value / calculated (no-dissociation) value = actual particles / formula units",
      "ΔTb(observed) = i · Kb · m; π(observed) = i · cRT; ΔTf(observed) = i · Kf · m",
      "i for NaCl → 2; CaCl₂ → 3; K₄[Fe(CN)₆] → 5; benzoic acid in benzene → 0.5 (dimerisation)",
      "α (degree of dissociation) = (i − 1)/(n − 1) for a solute giving n particles",
    ],
    examples: [
      "Example: 0.1 m NaCl freezes at −0.372 °C instead of −0.186 → i = 0.372/0.186 = 2 → fully dissociated (α = 1).",
      "Example: K₄[Fe(CN)₆] gives 5 particles (4K⁺ + [Fe(CN)₆]⁴⁻), so its ΔTf is 5× that of glucose at the same molality.",
    ],
    importantConcepts: [
      "i > 1 means dissociation (electrolytes); i < 1 means association (acids in benzene dimerise via H-bonds); i = 1 means no change (non-electrolytes).",
      "Abnormal molar mass: dissociation makes the observed molar mass LOWER than the formula mass; association makes it HIGHER — direction questions come straight from i.",
    ],
    examShortTricks: [
      "Count particles per formula unit for instant i: Na₂SO₄ → 3, Al₂(SO₄)₃ → 5 — then multiply the colligative value.",
      "Association trap: benzoic acid in benzene has i = 0.5, so observed molar mass ≈ 2 × 244 — 'double the normal mass' is the giveaway of dimerisation.",
    ],
    importantStatements: [
      "The van't Hoff factor i is the ratio of the actual number of particles in solution to the number of formula units dissolved, correcting colligative properties for dissociation or association.",
      "Electrolyte solutions show enhanced colligative effects because each formula unit yields more than one particle on dissociation.",
    ],
  },
  "class-12/chemistry/electrochemistry/01-electrode-reactions": {
    formulas: [
      "Oxidation at anode: Zn(s) → Zn²⁺ + 2e⁻; Reduction at cathode: Cu²⁺ + 2e⁻ → Cu(s)",
      "Cell notation: Zn | Zn²⁺(1M) ‖ Cu²⁺(1M) | Cu — anode left, cathode right, salt bridge as ‖",
      "Faraday: Q = nF; mass deposited m = (E/F) × I × t (F = 96500 C/mol)",
    ],
    examples: [
      "Example: 0.5 A for 2 h through AgNO₃: m = (108/96500) × 0.5 × 7200 ≈ 4.03 g of silver deposited.",
      "Example: write the cell for Fe|Fe²⁺ ‖ Ag⁺|Ag — Fe oxidised (anode, left), Ag⁺ reduced (cathode, right).",
    ],
    importantConcepts: [
      "In a GALVANIC cell anode is negative (spontaneous oxidation pushes electrons out); in an ELECTROLYTIC cell anode is positive — same reaction site (oxidation), opposite polarity.",
      "The salt bridge completes the circuit and prevents charge build-up by migrating ions — without it the cell dies in seconds.",
    ],
    examShortTricks: [
      "Write cell notation left-to-right as anode-to-cathode and label oxidation first — most notation marks are lost to reversed order.",
      "Mass problems: convert minutes→seconds and use E = molar mass/valence — two mechanical steps, no physics needed.",
    ],
    importantStatements: [
      "In every electrochemical cell, oxidation occurs at the anode and reduction at the cathode; only the polarity of the electrodes changes between galvanic and electrolytic operation.",
      "The quantity of substance deposited or dissolved at an electrode is proportional to the quantity of electricity passed (Faraday's first law of electrolysis).",
    ],
  },
  "class-12/chemistry/electrochemistry/02-galvanic-cells": {
    formulas: [
      "E°cell = E°cathode − E°anode (both as reduction potentials)",
      "E°cell > 0 → spontaneous; ΔG° = −nFE°cell (n = electrons transferred)",
      "Cell potential decreases as the reaction proceeds; equilibrium → E = 0",
    ],
    examples: [
      "Example: Daniell cell Zn|Zn²⁺‖Cu²⁺|Cu: E° = 0.34 − (−0.76) = 1.10 V, n = 2 → ΔG° = −2 × 96500 × 1.10 ≈ −212 kJ/mol.",
      "Example: comparing metals — Mg (−2.37 V) displaces Zn (−0.76 V) from solution because E°cell = −0.76 − (−2.37) = +1.61 V > 0.",
    ],
    importantConcepts: [
      "Standard reduction potential is a ranking device: the more positive E°, the stronger the oxidising agent; the more negative, the stronger the reducing agent — one table orders every displacement question.",
      "EMF is an intensive property (does not scale with amount); ΔG is extensive (scales with n) — that is why ΔG, not E, tells you the total energy.",
    ],
    examShortTricks: [
      "Never subtract in the wrong order: E°cell = cathode − anode, both reduction values — writing 'anode − cathode' flips the sign and the answer.",
      "Displacement feasibility: metal A displaces B²⁺ if E°(A) < E°(B) — check with one subtraction before writing any equation.",
    ],
    importantStatements: [
      "The electromotive force of a galvanic cell is the difference between the standard reduction potentials of its cathode and anode half-cells.",
      "A positive cell potential corresponds to a negative ΔG°, i.e. a spontaneous cell reaction.",
    ],
  },
  "class-12/chemistry/electrochemistry/03-nernst-equation": {
    formulas: [
      "Nernst equation (298 K): E = E° − (0.0591/n) log([products]/[reactants])",
      "For Zn|Zn²⁺‖Cu²⁺|Cu: E = 1.10 − (0.0591/2) log([Zn²⁺]/[Cu²⁺])",
      "At equilibrium: E = 0 and log K = nE°/0.0591 (298 K)",
    ],
    examples: [
      "Example: [Zn²⁺] = 1 M, [Cu²⁺] = 0.1 M → E = 1.10 − (0.0591/2) log 10 = 1.10 − 0.0295 ≈ 1.07 V.",
      "Example: E° = 1.10 V, n = 2 → log K = (2 × 1.10)/0.0591 ≈ 37.2 → K ≈ 10³⁷ — essentially complete reaction.",
    ],
    importantConcepts: [
      "The Nernst equation converts standard potentials into real conditions — dilution of the cathode ion lowers E, because Le Chatelier's pull on the reduction is weaker at low concentration.",
      "E = 0 at equilibrium connects electrochemistry to K: the cell 'runs down' exactly when the reaction quotient reaches the equilibrium constant.",
    ],
    examShortTricks: [
      "Use 0.0591/n at 298 K without re-deriving — recomputing 2.303RT/F wastes time and risks error; only adjust if T ≠ 298 K.",
      "Concentration-ratio direction: numerator = OXIDISED side (anode ions), denominator = REDUCED side — get this backwards and the sign flips.",
    ],
    importantStatements: [
      "The Nernst equation gives the electrode potential under non-standard conditions as E = E° − (RT/nF) ln Q, where Q is the reaction quotient.",
      "At equilibrium the cell potential is zero and the Nernst equation reduces to a direct relation between E° and the equilibrium constant K.",
    ],
  },
  "class-12/chemistry/electrochemistry/04-conductance": {
    formulas: [
      "Conductance G = 1/R (Siemens); conductivity κ = G × (l/A) = cell constant × G (S m⁻¹ or S cm⁻¹)",
      "Molar conductivity Λm = κ × 1000/M (S cm² mol⁻¹, M in mol/cm³... with κ in S cm⁻¹ and M in mol L⁻¹)",
      "Kohlrausch: Λ°m = ν₊λ°₊ + ν₋λ°₋ (limiting molar conductivity = sum of ionic contributions)",
      "Λm = Λ°m − b√c (strong electrolytes, Debye–Hückel–Onsager); degree of dissociation α = Λm/Λ°m",
    ],
    examples: [
      "Example: κ = 0.0146 S cm⁻¹ for 0.1 M KCl in a cell with G = 0.146 S → cell constant = κ/G = 0.1 cm⁻¹.",
      "Example: CH₃COOH has Λm = 48 S cm²/mol while Λ°m = 391 → α = 48/391 ≈ 0.12 → weak electrolyte, 12% dissociated.",
    ],
    importantConcepts: [
      "Strong vs weak electrolytes by graph shape: Λm of KCl falls only slightly with concentration (interference), while CH₃COOH's Λm collapses at higher c (less dissociation) — the curve shape is the identification tool.",
      "Kohlrausch's law lets you build Λ°m for weak electrolytes from strong ones: Λ°(CH₃COOH) = Λ°(CH₃COONa) + Λ°(HCl) − Λ°(NaCl).",
    ],
    examShortTricks: [
      "Unit ladder: κ (S cm⁻¹) → Λm (×1000/M) → Λ°m — keep M in mol/L and κ in S/cm and the 1000 factor lands the answer in S cm² mol⁻¹.",
      "Weak-electrolyte degree of dissociation is always α = Λm/Λ°m — two conductivities, one division, done.",
    ],
    importantStatements: [
      "Molar conductivity increases with dilution for all electrolytes because the total ion-carrying volume increases, but weak electrolytes gain far more as dissociation advances.",
      "Kohlrausch's law of independent migration states that each ion contributes a definite amount to the limiting molar conductivity regardless of its counter-ion.",
    ],
  },
  "class-12/chemistry/electrochemistry/05-batteries-fuel-cells": {
    formulas: [
      "Lead-acid cell reaction: Pb + PbO₂ + 2H₂SO₄ → 2PbSO₄ + 2H₂O (E° ≈ 2.0 V per cell); discharged when both plates are PbSO₄",
      "Ni–Cd: Cd + 2NiO(OH) + 2H₂O → Cd(OH)₂ + 2Ni(OH)₂ (≈1.4 V, rechargeable)",
      "H₂–O₂ fuel cell: H₂ → 2H⁺ + 2e⁻ (anode); O₂ + 4H⁺ + 4e⁻ → 2H₂O (cathode); net 2H₂ + O₂ → 2H₂O, E ≈ 1.23 V",
    ],
    examples: [
      "Example: a 12 V car battery is six lead-acid cells in series — each contributes ~2 V, and hydrometer reading of H₂SO₄ density (~1.25 charged vs 1.15 discharged) shows the state of charge.",
      "Example: Apollo spacecraft ran on H₂–O₂ fuel cells — electricity plus drinking water from the same reaction.",
    ],
    importantConcepts: [
      "Primary vs secondary: dry cells (Zn–MnO₂) cannot be recharged (products not reversible); lead-acid and Li-ion can, because both electrode reactions reverse cleanly.",
      "Fuel cell advantage: electrodes are not consumed — fuel (H₂) is fed continuously, efficiency ~70% (double combustion engines), only water as emission.",
    ],
    examShortTricks: [
      "Battery questions hinge on reversibility: 'can it be recharged?' → check whether the discharge products stay on the electrodes (PbSO₄ does; dry-cell MnOOH migrates away).",
      "Fuel cell efficiency comparison: quote ~70% (electrochemical) vs ~40% (thermal) — the number anchors any 'why fuel cells?' answer.",
    ],
    importantStatements: [
      "A secondary (rechargeable) battery is one whose discharge reactions can be reversed by applying an external current, restoring the original electrode materials.",
      "In a hydrogen–oxygen fuel cell the combustion reaction of hydrogen is carried out electrochemically, converting chemical energy directly into electricity with water as the only product.",
    ],
  },
  "class-12/chemistry/chemistry-element-12/01-p-block-elements": {
    formulas: [
      "Oxidation-state pattern: group 15 shows −3 → +5 (N, P); group 16 −2 → +6; group 17 −1 → +7; inert pair effect makes Tl⁺, Pb²⁺, Bi³⁺ more stable down the groups",
      "Hydride acidity: HF < HCl < HBr < HI (bond energy falls); hydride b.p. anomaly: NH₃, H₂O, HF highest in their groups due to hydrogen bonding",
    ],
    examples: [
      "Example: PbCl₂ and PbCl₄ both exist, but PbCl₄ decomposes on heating — the inert pair effect leaves Pb's 6s² electrons inert, favouring +2.",
      "Example: H₂O boils at 100 °C while H₂S at −60 °C — hydrogen bonding in water adds ~180 °C.",
    ],
    importantConcepts: [
      "Inert pair effect: down groups 13–14, the ns² pair participates less in bonding (poor shielding by d/f electrons), so lower oxidation states grow more stable — Tl⁺ > Tl³⁺, Pb²⁺ > Pb⁴⁺.",
      "Catenation and allotropy peak in group 14 (C ≫ Si) and group 16 (O₂/O₃, rhombic/monoclinic S).",
    ],
    examShortTricks: [
      "For 'most stable oxidation state of Pb', answer +2 via the inert pair effect — never +4 below period 5 for groups 13–14.",
      "Boiling-point anomalies (NH₃, H₂O, HF) always mean hydrogen bonding — spot the three anchors and the trend question is solved.",
    ],
    importantStatements: [
      "In the p-block, the stability of the highest oxidation state decreases and that of lower states increases down a group — the inert pair effect.",
      "The abnormal boiling points of ammonia, water and hydrogen fluoride among their group hydrides arise from intermolecular hydrogen bonding.",
    ],
  },
  "class-12/chemistry/chemistry-element-12/02-d-block-elements": {
    formulas: [
      "Variable oxidation states from (n−1)d and ns electrons: Mn shows +2 → +7 (Mn²⁺, MnO₂, MnO₄⁻)",
      "Standard potentials: Cr₂O₇²⁻ + 14H⁺ + 6e⁻ → 2Cr³⁺ + 7H₂O (E° = 1.33 V); MnO₄⁻ + 8H⁺ + 5e⁻ → Mn²⁺ + 4H₂O (E° = 1.51 V)",
      "Magnetic moment μ = √(n(n+2)) BM for n unpaired electrons",
    ],
    examples: [
      "Example: Fe³⁺ (d⁵) has 5 unpaired electrons → μ = √35 ≈ 5.9 BM — maximum-spin stability explains why Fe³⁺ beats Fe²⁺ in aqueous solution.",
      "Example: colour of [Cu(H₂O)₆]²⁺ is blue due to d–d transition (d⁹, one hole); Zn²⁺ (d¹⁰) salts are white — no d–d transition possible.",
    ],
    importantConcepts: [
      "Why transition metals are transitional: incomplete d subshell in atoms or ions → variable oxidation states, coloured ions, catalysis (Fe in Haber, V₂O₅ in contact), complex formation, magnetism — all trace to the d electrons.",
      "Lanthanoid contraction: poor 4f shielding shrinks Zr (160 pm) to nearly match Hf (159 pm) — the reason Zr/Hf chemistry is nearly identical.",
    ],
    examShortTricks: [
      "Colour questions: count d electrons — d⁰ (Sc³⁺, Ti⁴⁺) and d¹⁰ (Zn²⁺, Cu⁺) are colourless; everything between is coloured.",
      "Magnetism: μ = √(n(n+2)) BM — compute n from the d-count, not from the group.",
    ],
    importantStatements: [
      "Transition metals exhibit variable oxidation states because the (n−1)d and ns electrons differ only slightly in energy and can be lost successively.",
      "Compounds of transition metals are usually coloured because d–d electronic transitions absorb visible light of specific wavelengths.",
    ],
  },
  "class-12/chemistry/chemistry-element-12/03-coordination-compounds": {
    formulas: [
      "Coordination number and EAN: EAN = Z − oxidation state (e.g. [Fe(CN)₆]⁴⁻: 26 − 2 = 24... correction: EAN = Z − OS of metal + donated electrons = 26 − 2 + 12 = 36 = Kr)",
      "Isomer count: [Co(NH₃)₄Cl₂]⁺ has 2 geometrical isomers (cis/violet, trans/green); [M(AA)₃] has Δ and Λ optical pair",
      "Crystal field: Δo splits d into t₂g (3) and eg (2); strong-field CN⁻ → low spin, weak-field H₂O → high spin",
    ],
    examples: [
      "Example: [Fe(CN)₆]³⁻ is low-spin (CN⁻ strong field): one unpaired electron; [Fe(H₂O)₆]³⁺ is high-spin: five — magnetism reveals the ligand field strength.",
      "Example: naming K₄[Fe(CN)₆] — potassium hexacyanoferrate(II): ligands first (cyanido), metal with -ate, oxidation state in brackets.",
    ],
    importantConcepts: [
      "Werner's theory: primary (ionisable) vs secondary (coordination) valence — AgNO₃ precipitates 3 Cl⁻ from [Co(NH₃)₆]Cl₃ but only 1 from [Co(NH₃)₅Cl]Cl₂, proving coordination number 6.",
      "Chelate effect: bidentate en or oxalate forms rings that are entropically favoured — [Ni(en)₃]²⁺ is far more stable than [Ni(NH₃)₆]²⁺ despite similar bond strengths.",
    ],
    examShortTricks: [
      "Naming order: ligands (alphabetical) → metal → oxidation state; anionic complexes end in '-ate' (ferrate, cuprate) — memorise both endings.",
      "Isomer counting: CN 4 square planar gives cis/trans; CN 6 with MA₄B₂ gives cis/trans; M(AA)₃ gives optical pair — three templates cover most questions.",
    ],
    importantStatements: [
      "Coordination compounds contain a central metal atom or ion bonded to surrounding ligands by coordinate bonds, with a fixed coordination number independent of the metal's usual valence.",
      "The crystal field theory explains colour and magnetism of complexes as consequences of the splitting of d-orbital energies by the ligand electrostatic field.",
    ],
  },
  "class-12/chemistry/chemistry-everyday-life-12/01-medicinal-chemicals": {
    formulas: [
      "Drug action targets: receptors (agonist mimics, antagonist blocks), enzymes (competitive inhibitors occupy the active site), nucleic acids",
      "Antacid chemistry: NaHCO₃/Mg(OH)₂ neutralise excess HCl; ranitidine blocks histamine H₂ receptors instead",
      "Antibiotic classes: chloramphenicol (broad-spectrum, typhoid), tetracycline (protein synthesis inhibitor), penicillin (cell-wall synthesis blocker)",
    ],
    examples: [
      "Example: aspirin (acetylsalicylic acid) inhibits prostaglandin synthesis — less pain and fever, but also stomach-lining thinning as the side effect.",
      "Example: competitive inhibitor example — sulfa drugs mimic para-aminobenzoic acid (PABA) and starve bacteria of folic acid; humans get folate from diet, so we are unaffected.",
    ],
    importantConcepts: [
      "Drug–target fit: drugs bind receptors by ionic, hydrogen and van der Waals forces — the 'lock and key' idea explains why small structural changes (thiomorpholinyl substitution in sulfonamide classes) switch activity.",
      "Chemicals in medicine are classified by ACTION (antacid, antibiotic, analgesic, antiseptic vs antibiotic distinction: antiseptics act on living tissue, disinfectants on objects).",
    ],
    examShortTricks: [
      "Antiseptic vs disinfectant: same chemicals, different concentration/target — 'applied to living tissue' is the antiseptic keyword.",
      "Broad vs narrow spectrum: chloramphenicol kills many species (broad); penicillin mainly gram-positive (narrower) — match example to term.",
    ],
    importantStatements: [
      "Drugs act by binding to specific biological target molecules — receptors or enzymes — and their effect depends on how strongly and where they bind.",
      "Antacid bases neutralise excess stomach hydrochloric acid, while H₂-receptor antagonists reduce acid secretion itself.",
    ],
  },
  "class-12/chemistry/chemistry-everyday-life-12/02-chemical-cleansers": {
    formulas: [
      "Soap structure: RCOO⁻Na⁺ with R = C₁₂–C₁₈ chain; CMC (critical micelle concentration) is where micelles form",
      "Soap + hard water: 2C₁₇H₃₅COONa + Ca²⁺ → (C₁₇H₃₅COO)₂Ca↓ + 2Na⁺ (scum — the reason detergents were invented)",
      "Detergent: alkyl benzene sulphonate R–C₆H₄–SO₃⁻Na⁺ — its Ca/Mg salts are soluble, so no scum",
    ],
    examples: [
      "Example: soap in hard water: the Ca²⁺ of dissolved Ca(HCO₃)₂ precipitates soap as calcium stearate — the grey ring in the bathtub is this salt.",
      "Example: anionic detergents (sodium lauryl sulphate in toothpaste), cationic (cetyltrimethylammonium bromide — hair conditioner, germicide), non-ionic (ethoxylates — dish wash).",
    ],
    importantConcepts: [
      "Micelle cleaning mechanism: the hydrophobic tails bury in grease, hydrophilic heads face water; agitation lifts the micelle-encapsulated grease away — emulsification, not dissolution.",
      "Why detergents beat soap in hard water: sulphonate salts of Ca²⁺/Mg²⁺ stay soluble; carboxylate salts precipitate.",
    ],
    examShortTricks: [
      "Soap-from-hard-water equation is the standard derivation: write the calcium stearate precipitate — it explains scum and why detergents were developed.",
      "Classify detergents by charge: anionic (washing), cationic (conditioning/germicidal), non-ionic (low foam, dishwash) — three examples, one mark each.",
    ],
    importantStatements: [
      "Soaps are sodium or potassium salts of long-chain fatty acids that form micelles around grease, but are precipitated by the calcium and magnesium ions of hard water.",
      "Synthetic detergents use sulphonate or sulphate heads whose calcium and magnesium salts remain soluble, allowing cleansing in hard water.",
    ],
  },
  "class-12/chemistry/chemistry-everyday-life-12/03-food-additives": {
    formulas: [
      "Preservative doses: sodium benzoate ~0.1% in juices; SO₂/sulphites in dried fruit; salt/sugar by water-activity lowering",
      "Sweetener relative sweetness: sucrose 1, saccharin ~300–500, aspartame ~200 (both approved), cyclamate banned in some countries",
      "Antioxidant chemistry: BHA/BHT donate H to radicals, halting rancidity chain reactions",
    ],
    examples: [
      "Example: sodium benzoate works only at low pH (< 4.5) where it becomes benzoic acid — which is why it preserves juices and pickles but not milk.",
      "Example: rancidity of chips is radical oxidation of unsaturated fats; BHT scavenges the radicals — the antioxidant is consumed sacrificially.",
    ],
    importantConcepts: [
      "Additive classes: preservatives (benzoate, sorbate), colourants (tartrazine), sweeteners (saccharin, aspartame), antioxidants (BHA/BHT), flavour enhancers (MSG) — each class has a different functional justification.",
      "Food-grade vs industrial purity: same compound, different specification — food colours must meet toxicological limits set by food standards bodies.",
    ],
    examShortTricks: [
      "Match additive to function in one line each: benzoate → preservative; tartrazine → colour; saccharin → sweetener; BHT → antioxidant — four examples cover most questions.",
      "pH-dependence of benzoate (needs < 4.5) is the conceptual question — connect it to why it is used in acidic foods only.",
    ],
    importantStatements: [
      "Food additives are substances added in small quantities to preserve flavour, appearance or shelf life, and are classified by their function rather than their chemistry.",
      "Antioxidants in food prevent rancidity by interrupting the free-radical oxidation chain of unsaturated fats.",
    ],
  },
};

export const ALIASES = {};
