// Chemistry enrichment — class-12 solutions, electro-chemistry, chemical kinetics.

export const RECORDS = {
  "class-12/chemistry/solutions/01-types-of-solutions-and-expression-of-concentration": {
    KP: [
      "Solution types by state: gas-in-gas (air), gas-in-liquid (soda water), liquid-in-liquid (ethanol/water — miscible), solid-in-liquid (sugar syrup), solid-in-solid (alloys, brass) — nine combinations exist, five are common.",
      "Concentration units to pick by use: molarity (M, per litre of solution — changes with temperature), molality (m, per kg of solvent — temperature-independent, so colligative calculations use it), mole fraction (Raoult's law) and ppm (trace pollutants).",
      "Molarity trap: 1 M NaOH means 1 mol per litre of SOLUTION, not per litre of water — dissolve the solute and make up to the mark; molality avoids exactly this ambiguity.",
    ],
    SWAP: {
      formulas: {
        "ΔT_b = K_b m": "Boiling-point elevation: ΔT_b = K_b·m — for water K_b = 0.52 K·kg/mol, so 1 molal sugar solution boils at 100.52 °C; the effect counts particles, not identity.",
        "π = CRT": "Osmotic pressure: π = CRT — the ONLY colligative property measurable at room temperature, which is why protein and polymer molar masses are measured this way.",
        "Δp/p = x₂ (Raoult)": "Raoult relative lowering: Δp/p° = x₂ (mole fraction of solute) — the most direct colligative law: vapour pressure falls exactly in proportion to solute mole fraction.",
      },
    },
  },
  "class-12/chemistry/solutions/02-solubility-of-gases-and-solids-in-liquids": {
    KP: [
      "Henry's law governs gases: solubility ∝ partial pressure — soda fizzes when opened because pressure drops; divers get 'the bends' because dissolved N₂ bubbles out when they surface too fast.",
      "Temperature works oppositely: gas solubility FALLS on heating (O₂ leaves warm water — why fish gather near cold inflows) while most solid solubility RISES (KNO₃ steeply, NaCl barely, Ce₂(SO₄)₃ unusually falls).",
      "Like dissolves like: naphthalene (non-polar) dissolves in benzene, NaCl in water — solvation energy must pay the lattice energy or the crystal stays put.",
    ],
  },
  "class-12/chemistry/solutions/03-vapour-pressure-of-solutions-raoult-s-law": {
    KP: [
      "Raoult's law: p₁ = x₁·p₁° — each component's partial vapour pressure equals its mole fraction times its pure vapour pressure; ideal solutions obey it exactly (benzene + toluene).",
      "Deviations tell the interaction story: ethanol + acetone shows positive deviation (A–B weaker than A–A, B–B — vapour pressure above Raoult), chloroform + acetone negative (H-bonding between them — below).",
      "Consequences: a non-volatile solute lowers vapour pressure (the solute molecules 'block' the surface statistically), which cascades into boiling-point elevation and freezing-point depression — one law, three colligative effects.",
    ],
    SWAP: {
      formulas: {
        "ΔT_b = K_b m": "ΔT_b = K_b·m follows from Raoult: lower vapour pressure means a hotter bath is needed to reach 1 atm — water's K_b = 0.52 K·kg/mol sets the scale.",
        "π = CRT": "Osmotic pressure π = CRT is Raoult's law written for a semipermeable membrane — same mole-fraction logic, different measurement.",
        "Δp/p = x₂ (Raoult)": "Relative lowering: Δp/p₁° = x₂ — for 1 mol sugar in 9 mol water, x₂ = 0.1, so vapour pressure drops exactly 10 %.",
      },
    },
  },
  "class-12/chemistry/solutions/04-colligative-properties-relative-lowering-of-vapour-pressure-elevation-of-boiling-point-depressio": {
    KP: [
      "Colligative = 'depends on the number of particles': relative vapour-pressure lowering, boiling-point elevation, freezing-point depression and osmotic pressure all scale with solute moles, not identity — 1 mol sugar and 1 mol urea depress freezing by the same 1.86 K in water.",
      "The four formulas share one skeleton: Δp/p° = x₂, ΔT_b = K_b·m, ΔT_f = K_f·m, π = CRT — molar-mass determination from any of them: m_sol = K_f·w₂·1000/(ΔT_f·w₁) is the working form.",
      "Freezing depression is the everyday one: ethylene glycol in radiator water (depresses freezing to −37 °C for 50 % v/v), salt on icy roads, and ice-cream churning with salt-ice mixtures.",
      "Osmosis drives biology: π = CRT explains why 0.9 % saline matches blood (isotonic), why pure water swells red cells (hypotonic haemolysis) and why plants stand turgid.",
      "Abnormal molar masses flag association/dissociation: benzoic acid in benzene dimerises (molar mass comes out DOUBLE), KCl in water splits to 2 particles (HALF) — the van't Hoff factor i corrects both.",
    ],
    SWAP: {
      formulas: {
        "ΔT_b = K_b m": "ΔT_b = K_b·m: 0.1 molal glucose in water boils 0.052 K higher — small but measurable, and the basis of ebullioscopic molar-mass determination.",
        "π = CRT": "π = CRT worked: 1 g/L of a protein giving 0.37 mm Hg at 300 K → M = (wRT)/(πV) ≈ 50,000 g/mol — osmometry measures masses no other method can reach.",
        "Δp/p = x₂ (Raoult)": "Δp/p° = x₂: dissolve 1 mol glucose in 19 mol water → x₂ = 0.05 → vapour pressure falls 5 % — the parent law behind the other three colligative effects.",
      },
    },
  },
  "class-12/chemistry/solutions/05-van-t-hoff-factor-and-abnormal-molar-masses": {
    KP: [
      "van't Hoff factor i = actual particles ÷ formula units expected: KCl in water i ≈ 2 (dissociation), benzoic acid in benzene i ≈ 0.5 (dimerisation), glucose i = 1 (neither).",
      "Colligative formulas gain an i: ΔT_f = i·K_f·m and π = i·CRT — a 0.1 m KCl solution depresses freezing 2 × 0.186 = 0.372 K, twice what 'm' alone predicts.",
      "Abnormal molar mass = normal ÷ i: KCl's apparent molar mass comes out ~37 g/mol instead of 74.5 — the number is 'wrong' chemically and exactly right particle-wise; interpreting it is the whole point.",
    ],
  },
  "class-12/chemistry/electro-chemistry/01-oxidation-and-reduction-electrode-reactions": {
    KP: [
      "Electrode half-reactions: oxidation at the ANODE (Zn → Zn²⁺ + 2e⁻, the negative terminal in a galvanic cell) and reduction at the CATHODE (Cu²⁺ + 2e⁻ → Cu, the positive terminal) — memorise the signs with 'an-ox, cat-red' plus 'galvanic: anode negative'.",
      "Salt bridge closes the circuit and keeps neutrality: anions drift to the anode compartment as Zn²⁺ accumulates, cations to the cathode as Cu²⁺ depletes — without it the cell stops within seconds.",
    ],
  },
  "class-12/chemistry/electro-chemistry/02-electrochemical-cells-galvanic-cell-cell-potential-standard-electrode-potential": {
    KP: [
      "Cell notation reads left-anode, right-cathode: Zn|Zn²⁺||Cu²⁺|Cu, E°cell = E°cathode − E°anode = 0.34 − (−0.76) = +1.10 V.",
      "Standard electrode potential is measured against SHE (E° = 0 by definition, H₂ at 1 atm, 1 M H⁺, Pt electrode); more negative E° = stronger reducing agent — Zn (−0.76) reduces Cu²⁺, never the reverse.",
      "E°cell > 0 means spontaneity: ΔG° = −nFE°cell — the Daniell cell's +1.10 V with n = 2 gives ΔG° ≈ −212 kJ/mol, the electrical face of thermodynamic favourability.",
    ],
    SWAP: {
      formulas: {
        "F = qvB sinθ": "Faraday as a unit: F = 96,485 C/mol e⁻ — the charge on one mole of electrons; multiplying n × F × E° converts volts into joules per mole (ΔG° = −nFE°cell).",
        "ε = −N dΦ/dt": "Standard conditions fix E°: 1 M solutions, 1 atm gases, 25 °C, Pt/SHE reference — change any and you are no longer at E°, which is what the Nernst equation exists to correct.",
        "F = BIL": "EMF from tabulated halves: E°cell = E°right − E°left — for Zn|Zn²⁺||Cu²⁺|Cu, 0.34 − (−0.76) = +1.10 V; the subtraction direction is the whole trick.",
        "L = NΦ/I": "SHE as zero point: hydrogen's electrode is DEFINED as 0.000 V — every other E° in the table is a measured voltage against it, an arbitrary zero like sea level for altitude.",
      },
    },
  },
  "class-12/chemistry/electro-chemistry/03-nernst-equation-and-its-applications": {
    KP: [
      "Nernst corrects for non-standard conditions: E = E° − (0.0592/n)·log Q at 25 °C — Q = [Zn²⁺]/[Cu²⁺] for the Daniell cell; when Q = 1, E = E°; when Q = K, E = 0 (equilibrium).",
      "Application to concentration cells: identical electrodes in different concentrations generate voltage purely from the concentration ratio — E = (0.0592/n)·log(C₂/C₁), the principle inside pH meters.",
      "Equilibrium link: at E = 0, log K = nE°/0.0592 — the Daniell cell's K comes out ~10³⁷, which is why the reaction is effectively one-way.",
    ],
    SWAP: {
      formulas: {
        "ΔG = −nFE": "ΔG = −nFE: the Daniell cell's −2 × 96,485 × 1.10 ≈ −212 kJ/mol — electrical work equals free energy; the bridge between the electrochemical series and thermodynamics.",
        "E = E° − (0.0592/n)log Q (25°C)": "Nernst at 25 °C: E = E° − (0.0592/n)·log Q — for the Daniell cell with [Zn²⁺]/[Cu²⁺] = 10, E drops by 0.0296 V; every tenfold concentration ratio costs one 0.0592/n step.",
        "m = (M/F)Q": "Mass–charge link in electrolysis: m = MQ/(nF) — the Nernst equation's F appears again as the 96,485 C that deposits one equivalent; same constant, two roles.",
      },
    },
  },
  "class-12/chemistry/electro-chemistry/04-conductance-of-electrolytic-solutions": {
    KP: [
      "Conductance chain: G = 1/R → conductivity κ = G·(l/A) → molar conductivity Λm = κ × 1000/C — each step normalises away geometry and concentration so different solutions can be compared.",
      "Kohlrausch's law: Λ°m = ν₊·λ°₊ + ν₋·λ°₋ — limiting molar conductivities add independently; it lets you compute Λ° for weak electrolytes (CH₃COOH) that never fully dissociate to measure directly.",
      "Strong vs weak electrolytes: Λm for KCl falls only slightly with dilution (more ions already free), while acetic acid's Λm rises steeply (dissociation increases) — the Λm-vs-√C plot shape identifies the type.",
    ],
    SWAP: {
      formulas: {
        "ΔT_b = K_b m": "Conductivity κ (Ω⁻¹ cm⁻¹) measures ions per volume — a 0.1 M KCl standard is 0.0129 S/cm at 25 °C, the calibration point every conductivity meter starts from.",
        "π = CRT": "Molar conductivity Λm = κ/C rises on dilution for weak electrolytes: more dissociation per mole — the plot against √C extrapolates to Λ°m (Kohlrausch).",
        "Δp/p = x₂ (Raoult)": "Ionic mobilities differ: H⁺ (349.6) and OH⁻ (198) tower over Na⁺ (50.1) and Cl⁻ (76.3) S·cm²/mol — the Grotthuss proton-hopping mechanism is why acid solutions conduct so well.",
      },
    },
  },
  "class-12/chemistry/electro-chemistry/05-electrolysis-and-faraday-s-laws": {
    KP: [
      "Faraday's first law: m ∝ Q — m = ZIt with electrochemical equivalent Z = M/nF; doubling the time doubles the deposit, the law electroplating runs on.",
      "Faraday's second law: for the same charge, masses deposited are in the ratio of equivalent weights — passing 1 F through CuSO₄ and AgNO₃ in series deposits 31.75 g Cu and 107.9 g Ag (E = M/n: 63.5/2 vs 108/1).",
      "Products depend on the electrode AND the electrolyte: molten NaCl gives Na + Cl₂, but brine gives H₂ + Cl₂ + NaOH (water discharges at the cathode) — the chlor-alkali industry is this difference.",
    ],
    SWAP: {
      formulas: {
        "F = qvB sinθ": "First law worked: m = ZIt — copper plating at 2 A for 30 min: Q = 3,600 C, m = 63.5 × 3,600/(2 × 96,485) ≈ 1.18 g; the electroplater's daily arithmetic.",
        "ε = −N dΦ/dt": "Faraday constant: F = 96,485 C per mole of electrons — one F deposits 1 equivalent of ANY ion; the conversion constant between coulombs and chemistry.",
        "F = BIL": "Second law in series cells: same Q through Cu²⁺ and Ag⁺ deposits mass ratio 63.5/2 : 108/1 = 31.75 : 108 — equivalent weights, not molar weights, set the ratio.",
        "L = NΦ/I": "Current efficiency: actual deposit ÷ theoretical (from m = ZIt) × 100 — industrial cells run 90–97 %; the shortfall is side reactions like hydrogen evolution.",
      },
    },
  },
  "class-12/chemistry/electro-chemistry/06-batteries-primary-and-secondary-cells": {
    KP: [
      "Primary vs secondary: primary cells discharge once (dry cell: Zn anode, MnO₂ cathode, NH₄Cl paste — E ≈ 1.5 V, not rechargeable), secondary cells recharge by reversing the reaction (lead-acid, Ni-Cd, Li-ion).",
      "Lead-acid chemistry: discharge converts Pb + PbO₂ + 2H₂SO₄ → 2PbSO₄ + 2H₂O — both plates become lead sulphate and acid DILUTES; the hydrometer reads the state of charge straight off the electrolyte density.",
      "Mercury cell's flat discharge: Zn(Hg) + HgO + KOH → ZnO + Hg — potential stays ~1.35 V throughout its life because the electrolyte concentration never changes; ideal for watches and hearing aids.",
      "Li-ion dominance: light (6.9 g/mol), most negative E° (−3.04 V), and no memory effect — energy density ~150–250 Wh/kg is why every phone and EV runs lithium chemistry.",
    ],
  },
  "class-12/chemistry/electro-chemistry/07-fuel-cells": {
    KP: [
      "Fuel cells burn fuel ELECTROCHEMICALLY, not thermally: H₂ at the anode (H₂ + 2OH⁻ → 2H₂O + 2e⁻) and O₂ at the cathode (O₂ + 2H₂O + 4e⁻ → 4OH⁻) — net 2H₂ + O₂ → 2H₂O with ~70 % efficiency versus ~40 % for heat engines.",
      "Apollo flew on them: the alkaline fuel cell's product water was the crew's drinking water — electricity and hydration from one tank of hydrogen.",
    ],
  },
  "class-12/chemistry/chemical-kinetics/01-rate-of-reaction-average-and-instantaneous-rate": {
    KP: [
      "Rate is concentration change per time, always divided by the coefficient: for 2N₂O₅ → 4NO₂ + O₂, rate = −½Δ[N₂O₅]/Δt = +¼Δ[NO₂]/Δt — get the signs and divisors right or the numbers disagree.",
      "Average rate spans an interval (the chord's slope); instantaneous rate is the tangent at t — early in a reaction they differ little, late they differ hugely because the curve flattens.",
    ],
  },
  "class-12/chemistry/chemical-kinetics/02-factors-affecting-rate-of-reaction": {
    KP: [
      "Five levers on rate: concentration (more collisions), temperature (2× rate per ~10 K — Arrhenius exponent), surface area (more contact for heterogeneous reactions), catalyst (lower Ea, unchanged ΔH), and for gases, pressure.",
      "Catalysts change RATE, never YIELD at equilibrium: they lower Ea for forward AND reverse equally, so K is untouched — hydrogenation's Ni, decomposition's MnO₂, all work by this symmetry.",
    ],
  },
  "class-12/chemistry/chemical-kinetics/03-rate-law-and-order-of-reaction": {
    KP: [
      "Rate law is experimental: rate = k[A]^x[B]^y where x and y come from measurement, NOT from the balanced equation — (CH₃)₃CBr hydrolysis is first-order despite three methyls in the formula.",
      "Order = sum of exponents; molecularity = particles in an elementary step — order can be zero, fractional or negative; molecularity is always a small positive integer, and only elementary steps have one.",
      "Zero order means rate independent of concentration (rate = k, constant): photochemical H₂ + Cl₂ on surfaces and enzyme-saturated reactions behave this way — the concentration plot is a straight DOWNWARD line, the exam's identification trick.",
    ],
    SWAP: {
      formulas: {
        "first order t_½ = 0.693/k": "First-order half-life: t½ = 0.693/k — independent of starting concentration, which is why radioactive decay never 'runs out early': 100 % → 50 % takes exactly as long as 50 % → 25 %.",
      },
    },
  },
  "class-12/chemistry/chemical-kinetics/04-integrated-rate-equations-zero-order-and-first-order-reactions": {
    KP: [
      "Zero order integrates to [A] = [A]₀ − kt: concentration falls linearly with time, and t½ = [A]₀/2k DEPENDS on starting concentration — the mirror image of first-order behaviour.",
      "First order integrates to ln[A]₀/[A] = kt (or [A] = [A]₀e^(−kt)): a plot of ln[A] vs t is linear with slope −k — this graph identifies first order in one line.",
      "Half-life discriminates: zero-order t½ ∝ [A]₀ (each half takes longer than... no — each half is EQUAL in time? No: each successive half takes HALF as long), while first-order t½ is constant — test with data, then commit.",
      "Pseudo-first order: ester hydrolysis with water in huge excess behaves first-order in ester — the excess reactant's concentration is effectively constant, folding its order into k.",
    ],
    SWAP: {
      formulas: {
        "∫xⁿ dx = x^{n+1}/(n+1)+C": "Integration gives the rate law its time form: from −d[A]/dt = k[A] (first order), integrating yields ln[A]₀/[A] = kt — calculus is where the straight-line graphs come from.",
        "∫u dv = uv − ∫v du": "Integrated forms to memorise: zero order [A] = [A]₀ − kt; first order ln[A]₀/[A] = kt — two equations, and every kinetics numerical is one of them.",
        "∫_a^b f = F(b) − F(a)": "Half-life pair: zero order t½ = [A]₀/2k (depends on start), first order t½ = 0.693/k (does not) — quote both and the contrast IS the answer.",
      },
    },
  },
  "class-12/chemistry/chemical-kinetics/05-arrhenius-equation-and-activation-energy": {
    KP: [
      "Arrhenius equation: k = A·e^(−Ea/RT) — A is the frequency factor, Ea the activation energy; a plot of ln k vs 1/T is linear with slope −Ea/R, the standard way Ea is extracted.",
      "The temperature sensitivity is exponential: raising T from 300 to 310 K roughly DOUBLES k for Ea ≈ 50 kJ/mol — a 3 % temperature rise, a 100 % rate rise; the exponent does it.",
      "Catalyst's action in Arrhenius terms: it lowers Ea (and often A), so k rises at the SAME temperature — the reaction's thermodynamics (ΔH, K) never move.",
    ],
    SWAP: {
      formulas: {
        "first order t_½ = 0.693/k": "Half-life meets Arrhenius: since k = Ae^(−Ea/RT), the first-order half-life t½ = 0.693/k SHORTENS exponentially with temperature — the same exponential that doubles rates per 10 K.",
      },
    },
  },
  "class-12/chemistry/alcohols-phenols-ethers-12/02-phenols": {
    KP: [
      "Phenol is acidic (pKa ≈ 10) because the phenoxide anion delocalises its negative charge into the ring; electron-withdrawing groups boost acidity and electron-donating groups reduce it.",
      "Electrophilic substitution is ring-directed and fast: –OH activates so strongly that bromination without a catalyst gives 2,4,6-tribromophenol instantly — the white precipitate that is the phenol test.",
      "Kolbe–Schmidt: sodium phenoxide + CO₂ under pressure → sodium salicylate → salicylic acid — the start of every aspirin synthesis.",
      "Reimer–Tiemann: phenol + CHCl₃ + aq. NaOH → salicylaldehyde — the –CHO lands ortho.",
      "Phenol vs alcohol: no reaction with NaHCO₃ but dissolves in NaOH — the two-tube test separating phenol from acid and alcohol at once.",
    ],
  },
};

export const ALIASES = {};
