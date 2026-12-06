// Physics — empty-tab fill data, part 2: Class 11 — heat block
// (heat & temperature, quantity of heat, heat flow, ideal gas, thermodynamics,
// thermal expansion).

export const TOPICS = {
  "heat-thermal-energy-temp": {
    exercises: [
      { id: "1", question: "Distinguish heat, thermal energy and temperature.", steps: ["Thermal energy — total internal kinetic energy of particles", "Temperature — average kinetic energy per particle", "Heat — energy in transit due to temperature difference", "Direction: hot → cold spontaneously"], answer: "Temperature measures particle agitation; heat is the transferred energy." },
      { id: "2", question: "State the Zeroth law of thermodynamics and its significance.", steps: ["If A ~ C and B ~ C, then A ~ B (thermal equilibrium)", "Significance — defines temperature as a measurable property", "Basis of thermometry"], answer: "The Zeroth law makes temperature a well-defined, measurable quantity." },
    ],
    numericals: ["Conceptual: two bodies at 50 °C and 30 °C touch — state the direction of heat flow and the final equilibrium condition."],
    examNotes: ["The three-way distinction (heat/thermal energy/temperature) is the standard short question — give all three."],
    mcs: [
      { question: "Heat flows spontaneously from:", options: ["Cold to hot", "Hot to cold", "Both ways equally", "Nowhere"], answer: "B", explanation: "Second-law direction." },
      { question: "Temperature measures:", options: ["Total energy", "Average KE of particles", "Heat content", "Mass"], answer: "B", explanation: "Per-particle agitation." },
    ],
    specialNotes: ["Mercury thermometer works because thermal equilibrium transfers the body's temperature to the bulb — link Zeroth law to thermometry."],
    importantNotes: ["Heat = energy in transit; temperature = average KE.", "Zeroth law underpins temperature measurement."],
    confusion: ["❌ Heat and temperature are the same. ✅ A spark (high temperature) vs a bathtub (high heat) — small object can be hotter with less heat energy."],
    practice: ["Write the three definitions.", "Explain thermometer working via the Zeroth law."],
    practiceQuestions: ["Question bank: distinctions + Zeroth law."],
  },
  "heat-scales-thermometer": {
    exercises: [
      { id: "1", question: "Convert between Celsius, Fahrenheit and Kelvin scales.", steps: ["C → F: F = (9/5)C + 32", "C → K: K = C + 273.15", "Absolute zero = −273.15 °C = 0 K"], answer: "Fixed conversion formulae link the three scales." },
      { id: "2", question: "Explain thermometer construction and the triple point.", steps: ["Mercury thermometer — bulb, uniform bore, scale calibration at ice/steam points", "Triple point of water — 273.16 K, where solid–liquid–vapour coexist", "Absolute scale anchor"], answer: "Thermometers are calibrated at fixed points; the triple point anchors the Kelvin scale." },
    ],
    numericals: ["Problem: Convert 37 °C to Fahrenheit and Kelvin.", "Problem: At what temperature do the Celsius and Fahrenheit readings coincide?"],
    examNotes: ["Show the conversion formula before substituting — formula marks."],
    mcs: [
      { question: "Absolute zero in Celsius is:", options: ["0 °C", "−273 °C", "−100 °C", "273 °C"], answer: "B", explanation: "0 K reference." },
      { question: "The triple point of water is:", options: ["0 K", "273.16 K", "373 K", "100 K"], answer: "B", explanation: "Fixed-point definition." },
    ],
    specialNotes: ["Kelvin has no degree symbol — write '300 K', not '300 °K'."],
    importantNotes: ["Conversion: F = (9/5)C + 32; K = C + 273.15.", "Triple point: 273.16 K anchors the scale."],
    confusion: ["❌ −40 °C and −40 °F differ. ✅ They coincide — the single crossing point of the scales."],
    practice: ["Convert four temperatures.", "Explain the triple point."],
    practiceQuestions: ["Question bank: conversions + fixed points."],
  },
  "heat-latent-calorimetry": {
    exercises: [
      { id: "1", question: "Explain change of phase and latent heat.", steps: ["During phase change, temperature stays constant while heat is absorbed/released", "Latent heat of fusion (ice → water, 334 kJ/kg) and vaporisation (2256 kJ/kg)", "Q = mL", "Cooling curve interpretation"], answer: "Latent heat changes phase without changing temperature." },
      { id: "2", question: "State the principle of calorimetry and apply it.", steps: ["Heat lost by hot body = heat gained by cold body (isolated system)", "Q = mcΔT for each component; include the calorimeter", "Solve for the unknown (final temperature or specific heat)"], answer: "Energy bookkeeping in an isolated mixture determines the equilibrium temperature." },
    ],
    numericals: ["Problem: 0.1 kg of ice at 0 °C is added to 0.5 kg of water at 30 °C. Find the final temperature (L_f = 334 kJ/kg, c = 4200 J/kgK).", "Problem: A calorimeter method determines the specific heat of a metal — outline the calculation."],
    examNotes: ["Check whether ice fully melts before assuming a single final phase — the classic trap."],
    mcs: [
      { question: "During melting at 0 °C, water's temperature:", options: ["Rises", "Stays constant", "Falls", "Oscillates"], answer: "B", explanation: "Latent heat absorbed." },
      { question: "Calorimetry assumes:", options: ["Heat gain ≠ loss", "Heat lost = heat gained", "No container", "Changing mass"], answer: "B", explanation: "Isolated system." },
    ],
    specialNotes: ["Steam burns are worse than boiling-water burns at the same mass because of latent heat — vivid example."],
    importantNotes: ["Q = mL during phase change at constant temperature.", "Calorimetry: heat lost = heat gained."],
    confusion: ["❌ Adding heat always raises temperature. ✅ During phase changes heat goes into latent form — thermometer steady."],
    practice: ["Solve one ice-water mixture problem.", "Draw and interpret a cooling curve."],
    practiceQuestions: ["Question bank: latent heat + calorimetry."],
  },
  "heat-quantity-specific": {
    exercises: [
      { id: "1", question: "Define heat capacity, specific heat capacity and their relation.", steps: ["Heat capacity C = Q/ΔT (J/K) — whole object", "Specific heat c = C/m (J/kg·K) — per unit mass", "Q = mcΔT", "Water's high c — climate and cooling relevance"], answer: "Specific heat is the per-mass heat capacity; water's large value moderates climate and cooling." },
    ],
    numericals: ["Problem: How much heat raises 2 kg of water from 20 °C to 80 °C? (c = 4200 J/kgK)", "Problem: A 0.5 kg metal at 100 °C dropped into 0.4 kg water at 20 °C raises it to 25 °C — find the metal's c (neglect calorimeter)."],
    examNotes: ["Quote water's c = 4200 J/kgK in every solution — it is expected."],
    mcs: [
      { question: "The substance with the highest specific heat is:", options: ["Iron", "Water", "Copper", "Mercury"], answer: "B", explanation: "Climate moderator." },
      { question: "Heat capacity depends on:", options: ["Material only", "Mass and material", "Temperature only", "Shape"], answer: "B", explanation: "C = mc." },
    ],
    specialNotes: ["Coastal climates are milder because of water's high c — a favourite application."],
    importantNotes: ["Q = mcΔT; C = mc.", "Water's c = 4200 J/kgK."],
    confusion: ["❌ Heat capacity and specific heat are identical. ✅ C refers to the whole body; c is normalised per kilogram."],
    practice: ["Solve two Q = mcΔT problems.", "Explain one climate application."],
    practiceQuestions: ["Question bank: definitions + calculations."],
  },
  "heat-newton-cooling": {
    exercises: [
      { id: "1", question: "State Newton's law of cooling and its applications.", steps: ["dT/dt = −k(T − T_s) — rate ∝ temperature difference", "Integrated: T − T_s = (T₀ − T_s)e^(−kt)", "Valid for small temperature differences and forced convection", "Applications — cooling curves, specific heat determination"], answer: "Cooling rate is proportional to the excess temperature; exponential decay follows." },
      { id: "2", question: "Explain the identical-cooling-conditions method for finding specific heat.", steps: ["Two liquids cooled under identical conditions", "Equal rates → equal heat loss rates", "m₁c₁(T−T_s) rate relation gives c₁/c₂", "Assumptions — same vessel, same surface, small ΔT"], answer: "Comparing cooling curves under identical conditions yields the unknown specific heat." },
    ],
    numericals: ["Problem: A liquid cools from 70 °C to 60 °C in 5 min and from 60 °C to 50 °C in 8 min. Comment on the law's validity and estimate k behaviour.", "Problem: Outline how two liquids with equal masses compare specific heats via cooling rates."],
    examNotes: ["State the law's validity conditions (small ΔT, still air or forced convection) — often asked."],
    mcs: [
      { question: "Newton's cooling law states the rate of cooling is proportional to:", options: ["Temperature", "Excess temperature over surroundings", "Mass", "Time"], answer: "B", explanation: "T − T_s." },
      { question: "Newton's law of cooling is valid for:", options: ["All ΔT", "Small temperature differences", "Radiation only", "Vacuum"], answer: "B", explanation: "Linear approximation." },
    ],
    specialNotes: ["The exponential solution T = T_s + (T₀−T_s)e^(−kt) — sketch the curve for full marks."],
    importantNotes: ["dT/dt ∝ (T − T_s); exponential solution.", "Identical-cooling method for specific heats."],
    confusion: ["❌ Cooling is always linear in time. ✅ It is exponential — faster while hot, slower as it approaches room temperature."],
    practice: ["Sketch the cooling curve.", "Solve one comparison problem."],
    practiceQuestions: ["Question bank: law + solution + applications."],
  },
  "heat-transfer-modes": {
    exercises: [
      { id: "1", question: "Compare conduction, convection and radiation.", steps: ["Conduction — particle-to-particle energy transfer, no bulk motion (metals best)", "Convection — bulk fluid motion; forced vs natural", "Radiation — electromagnetic waves; needs no medium; ∝ T⁴"], answer: "Three mechanisms: contact, flow, and waves — differing in medium needs." },
      { id: "2", question: "Explain thermal conductivity and its measurement.", steps: ["Q/t = kA(θ₁−θ₂)/d — Fourier's law", "Good conductors vs insulators (k values)", "Searle's apparatus idea for metals", "Applications — building insulation, cookware"], answer: "Thermal conductivity k measures heat flow per gradient; the slab equation applies in steady state." },
    ],
    numericals: ["Problem: A glass window 2 m², 4 mm thick, has faces at 20 °C and 5 °C (k = 0.8 W/mK). Find the heat flow rate.", "Problem: Two rods in series — derive the equivalent thermal resistance."],
    examNotes: ["Steady-state conduction: same Q/t through every layer — use it for series slabs."],
    mcs: [
      { question: "Heat transfer without a medium is:", options: ["Conduction", "Convection", "Radiation", "Diffusion"], answer: "C", explanation: "EM waves." },
      { question: "The best thermal conductors are usually good:", options: ["Insulators", "Electrical conductors", "Radiators", "Absorbers of nothing"], answer: "B", explanation: "Free electrons carry both." },
    ],
    specialNotes: ["Thermal resistance R = d/kA adds like electrical resistors in series — a powerful analogy."],
    importantNotes: ["Three transfer modes with distinct mechanisms.", "Fourier's law: Q/t = kAΔθ/d."],
    confusion: ["❌ Conduction needs fluid movement. ✅ That is convection; conduction is purely molecular energy passing along."],
    practice: ["Solve one slab problem.", "Compare the three modes in a table."],
    practiceQuestions: ["Question bank: modes + conductivity + series slabs."],
  },
  "heat-radiation-blackbody": {
    exercises: [
      { id: "1", question: "Explain radiation, black body and Stefan–Boltzmann law.", steps: ["Radiation — EM emission by all bodies above 0 K", "Black body — perfect absorber and emitter; cavity model", "E = σAT⁴ (σ = 5.67×10⁻⁸ W/m²K⁴)", "Prevost's theory of heat exchange; Kirchhoff's good absorber = good emitter"], answer: "Radiation follows the T⁴ law; a black body is the ideal reference emitter." },
    ],
    numericals: ["Problem: Find the power radiated by a 0.1 m² black body at 727 °C.", "Problem: Compare radiated power when a body's absolute temperature doubles."],
    examNotes: ["Convert °C to K BEFORE using T⁴ — the most common calculation slip."],
    mcs: [
      { question: "Doubling absolute temperature multiplies radiated power by:", options: ["2", "4", "8", "16"], answer: "D", explanation: "T⁴ law." },
      { question: "A black body is:", options: ["Black coloured object", "Perfect absorber and emitter", "Mirror", "Always cold"], answer: "B", explanation: "Ideal reference." },
    ],
    specialNotes: ["Wien's displacement law (λ_m T = constant) explains colour change with temperature — add it for depth."],
    importantNotes: ["Stefan–Boltzmann: E = σAT⁴.", "Black body: perfect absorber = perfect emitter."],
    confusion: ["❌ Radiated power depends on temperature in °C. ✅ It depends on absolute temperature raised to the fourth power."],
    practice: ["Solve one σAT⁴ problem.", "Explain the cavity black-body model."],
    practiceQuestions: ["Question bank: radiation + black body + T⁴."],
  },
  "gas-ideal-equation": {
    exercises: [
      { id: "1", question: "Derive and apply the ideal gas equation.", steps: ["Boyle: P ∝ 1/V (T const); Charles: V ∝ T (P const); Avogadro", "Combine: PV = nRT; R = 8.314 J/molK", "Alternative: PV = NkT with Boltzmann constant k = R/N_A"], answer: "Three gas laws combine into PV = nRT." },
    ],
    numericals: ["Problem: Find the volume of 2 moles of gas at 300 K and 1.5×10⁵ Pa.", "Problem: A gas at 300 K, 1 L is heated to 450 K at constant pressure — find the new volume."],
    examNotes: ["State which variables are held constant before applying any gas law."],
    mcs: [
      { question: "The universal gas constant R equals:", options: ["1.38×10⁻²³ J/K", "8.314 J/molK", "6.02×10²³", "9.8"], answer: "B", explanation: "Per-mole constant." },
      { question: "At constant temperature, doubling pressure:", options: ["Doubles V", "Halves V", "Quadruples V", "No change"], answer: "B", explanation: "Boyle's law." },
    ],
    specialNotes: ["Standard temperature and pressure: 273 K, 1 atm — handy reference."],
    importantNotes: ["PV = nRT combines the gas laws.", "k = R/N_A links molar and molecular pictures."],
    confusion: ["❌ Ideal gases exist. ✅ They are a model — real gases approximate them at low pressure and high temperature."],
    practice: ["Solve two PV = nRT problems.", "State the three constituent gas laws."],
    practiceQuestions: ["Question bank: derivation + applications."],
  },
  "gas-kinetic-theory": {
    exercises: [
      { id: "1", question: "Explain the kinetic molecular model and derive gas pressure.", steps: ["Assumptions — point molecules, elastic collisions, no forces except during impact", "Pressure arises from molecular momentum change on wall collisions", "Derivation: P = (1/3)ρc²̄ (rms)", "Links micro to macro"], answer: "Gas pressure is the statistical result of molecular collisions with the walls." },
      { id: "2", question: "Explain rms speed, average translational KE and Boltzmann constant.", steps: ["c_rms = √(3kT/m) = √(3RT/M)", "KE_avg = (3/2)kT — depends only on T", "Boltzmann constant k = 1.38×10⁻²³ J/K per molecule", "Temperature as molecular energy scale"], answer: "Molecular speeds follow √(T/m); average translational KE is proportional to absolute temperature." },
    ],
    numericals: ["Problem: Find the rms speed of O₂ molecules at 300 K (M = 0.032 kg/mol).", "Problem: Compute the average translational KE of a gas molecule at 300 K."],
    examNotes: ["Distinguish rms, average and most-probable speeds — ratios 1 : √(8/3π) : √(1/3) if asked."],
    mcs: [
      { question: "Average translational KE of gas molecules is proportional to:", options: ["V", "P", "T", "n"], answer: "C", explanation: "(3/2)kT." },
      { question: "At the same temperature, lighter gas molecules have:", options: ["Lower rms speed", "Higher rms speed", "Same speed", "Zero speed"], answer: "B", explanation: "c ∝ 1/√m." },
    ],
    specialNotes: ["rms speed of hydrogen vs oxygen at the same T differs by √16 = 4 — vivid comparison."],
    importantNotes: ["P = (1/3)ρc_rms²; c_rms = √(3RT/M).", "KE_avg = (3/2)kT."],
    confusion: ["❌ All molecules move at the rms speed. ✅ Speeds distribute (Maxwell); rms is one statistical measure."],
    practice: ["Compute one rms speed.", "State the kinetic-theory assumptions."],
    practiceQuestions: ["Question bank: model + speeds + KE."],
  },
  "gas-heat-capacities": {
    exercises: [
      { id: "1", question: "Distinguish Cp and Cv for gases and explain γ.", steps: ["Cv — constant volume heat capacity; Cv = (3/2)R per mole (monatomic)", "Cp — constant pressure; Cp = Cv + R (Mayer's relation)", "γ = Cp/Cv = 5/3 monatomic, 7/5 diatomic", "Why Cp > Cv — expansion work"], answer: "Constant-pressure heating must also do expansion work, so Cp exceeds Cv by R." },
    ],
    numericals: ["Problem: Compute Cv and Cp for one mole of a monatomic ideal gas.", "Problem: Heat 2 moles of a diatomic gas through 20 K at constant pressure — find Q."],
    examNotes: ["Derive Mayer's relation Cp − Cv = R from the first law — a standard derivation question."],
    mcs: [
      { question: "For a monatomic ideal gas, γ =", options: ["1.4", "1.67", "1.3", "1.0"], answer: "B", explanation: "Cp/Cv = 5/3." },
      { question: "Cp > Cv because at constant pressure the gas:", options: ["Cooler", "Does expansion work", "Has more mass", "Is compressed"], answer: "B", explanation: "Extra energy for work." },
    ],
    specialNotes: ["γ appears in adiabatic processes (PV^γ = constant) — connect it."],
    importantNotes: ["Mayer: Cp = Cv + R; γ = Cp/Cv.", "Monatomic γ = 5/3; diatomic γ = 7/5."],
    confusion: ["❌ Cv and Cp are equal for gases. ✅ Unlike solids, gases expand — the extra heat at constant pressure becomes work."],
    practice: ["Derive Mayer's relation.", "Compute γ for two gas types."],
    practiceQuestions: ["Question bank: capacities + derivation."],
  },
  "thermo-first-law": {
    exercises: [
      { id: "1", question: "State the first law of thermodynamics and apply it.", steps: ["ΔU = Q − W (or Q = ΔU + W depending on sign convention)", "W = PΔV for constant pressure", "Isothermal: ΔU = 0, Q = W; Adiabatic: Q = 0, ΔU = −W", "Applications — engines, compression"], answer: "Energy conservation for thermal systems: heat supplied changes internal energy and/or does work." },
    ],
    numericals: ["Problem: A gas absorbs 500 J of heat and does 200 J of work. Find ΔU.", "Problem: A gas is compressed adiabatically by 300 J of work — find ΔU and the temperature change direction."],
    examNotes: ["State your sign convention (Q positive in, W positive by system) at the top — conventions differ between books."],
    mcs: [
      { question: "In an isothermal process for an ideal gas:", options: ["Q = 0", "ΔU = 0", "W = 0", "ΔU > 0"], answer: "B", explanation: "T constant → U constant." },
      { question: "First law of thermodynamics is conservation of:", options: ["Momentum", "Energy", "Mass", "Charge"], answer: "B", explanation: "Including heat." },
    ],
    specialNotes: ["Adiabatic vs isothermal distinction (Q = 0 vs ΔU = 0) — the pair is examined relentlessly."],
    importantNotes: ["ΔU = Q − W; W = PΔV at constant P.", "Special cases: isothermal (ΔU = 0), adiabatic (Q = 0)."],
    confusion: ["❌ Heat and internal energy are the same. ✅ Heat is transfer in transit; internal energy is a state property."],
    practice: ["Solve two first-law problems.", "State the special cases."],
    practiceQuestions: ["Question bank: first law + processes."],
  },
  "thermo-expansion-linear": {
    exercises: [
      { id: "1", question: "Explain linear expansion and its measurement.", steps: ["Δl = α l₀ ΔT; α — linear expansivity (K⁻¹)", "Compensated pendulum, bimetallic strip applications", "Measurement — optical lever/micrometer methods"], answer: "Length change is proportional to original length and temperature rise." },
      { id: "2", question: "Derive relations between α, β (superficial) and γ (cubical).", steps: ["Area: A = l² → β ≈ 2α", "Volume: V = l³ → γ ≈ 3α", "β = 2α, γ = 3α for isotropic solids", "Apparent vs absolute liquid expansion"], answer: "Expansivities follow geometric dimension counting: β = 2α, γ = 3α." },
    ],
    numericals: ["Problem: A 50 m steel bridge expands 3 cm in summer. Find α (ΔT = 30 K).", "Problem: A solid's α = 1.2×10⁻⁵ K⁻¹. Find β and γ."],
    examNotes: ["State the small-expansion approximation when using β = 2α, γ = 3α."],
    mcs: [
      { question: "If α = 2×10⁻⁵ K⁻¹, then γ =", options: ["2×10⁻⁵", "4×10⁻⁵", "6×10⁻⁵", "1×10⁻⁵"], answer: "C", explanation: "γ = 3α." },
      { question: "A bimetallic strip bends because metals have different:", options: ["Colours", "Expansivities", "Densities", "Masses"], answer: "B", explanation: "Differential expansion." },
    ],
    specialNotes: ["Gaps left in railway tracks and bridges accommodate expansion — the standard application."],
    importantNotes: ["Δl = αl₀ΔT; β = 2α, γ = 3α.", "Applications: bimetallic strips, expansion gaps."],
    confusion: ["❌ Expansion changes mass. ✅ Mass is constant — volume and dimensions change, density falls."],
    practice: ["Solve one linear-expansion problem.", "Derive β = 2α."],
    practiceQuestions: ["Question bank: expansions + relations."],
  },
  "thermo-expansion-liquids": {
    exercises: [
      { id: "1", question: "Distinguish absolute and apparent expansion of liquids.", steps: ["Liquid expands relative to its container — apparent expansion observed", "Absolute = apparent + container's expansion", "γ_apparent < γ_absolute", "Dulong–Petit method for liquid expansivity"], answer: "Observed (apparent) expansion underestimates the liquid's true (absolute) expansion because the vessel also expands." },
      { id: "2", question: "Describe the Dulong–Petit method.", steps: ["Liquid in a U-tube/siphon heated through ΔT", "Column heights give apparent expansion", "Container expansion corrected using solid's γ", "Compute γ_liquid absolute"], answer: "The Dulong–Petit apparatus separates liquid expansion from container expansion." },
    ],
    numericals: ["Problem: A liquid's apparent γ = 8×10⁻⁴ K⁻¹ in a glass vessel with γ_glass = 2.7×10⁻⁵ K⁻¹. Find the absolute γ.", "Problem: Anomalous expansion of water — explain why lakes freeze from the top at 4 °C."],
    examNotes: ["Water's anomalous expansion (maximum density at 4 °C) is the classic discussion point — explain the lake consequence."],
    mcs: [
      { question: "γ_absolute = γ_apparent +", options: ["γ_solid/3", "γ_container", "α_container", "2γ_container"], answer: "B", explanation: "Vessel expands too." },
      { question: "Water's density is maximum at:", options: ["0 °C", "4 °C", "10 °C", "100 °C"], answer: "B", explanation: "Anomalous expansion." },
    ],
    specialNotes: ["Aquatic life survives winter because 4 °C water sinks, insulating the lake bottom — the payoff of the anomaly."],
    importantNotes: ["γ_abs = γ_app + γ_container.", "Water: maximum density at 4 °C."],
    confusion: ["❌ Liquids expand more than their containers always. ✅ The observed level may fall if the container expands faster — hence 'apparent'."],
    practice: ["Solve one apparent/absolute problem.", "Explain the water anomaly."],
    practiceQuestions: ["Question bank: liquid expansion + Dulong–Petit."],
  },
};
