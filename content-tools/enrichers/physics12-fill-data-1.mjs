// Physics — empty-tab fill data, part 4: Class 12 — current electricity,
// electrostatics, magnetism, electromagnetic induction and AC.

export const TOPICS = {
  "c12-drift-current": {
    exercises: [
      { id: "1", question: "Explain electric current, drift velocity and relaxation time.", steps: ["I = dQ/dt; conventional direction opposite to electron flow", "Drift velocity v_d = eEτ/m — net motion amid random thermal speeds", "I = neAv_d links micro to macro", "Relaxation time τ — mean time between collisions"], answer: "Current is organised charge flow; drift velocity quantifies the slow carrier motion that produces it." },
    ],
    numericals: ["Problem: A copper wire (n = 8.5×10²⁸ m⁻³, A = 2 mm²) carries 10 A. Compute v_d.", "Problem: Explain why drift speed is small yet bulbs glow instantly."],
    examNotes: ["Quote the I = neAv_d derivation sketch — it is the standard derivation question."],
    mcs: [
      { question: "Drift velocity is of the order of:", options: ["10⁸ m/s", "10⁻⁴ m/s", "1 m/s", "10⁴ m/s"], answer: "B", explanation: "Slow carrier motion." },
      { question: "Current density J relates to v_d by:", options: ["J = nev_d", "J = v_d/n", "J = ne/v_d", "J = e/n"], answer: "A", explanation: "Current per area." },
    ],
    specialNotes: ["Current is a scalar despite direction talk — it adds algebraically at junctions."],
    importantNotes: ["I = neAv_d; v_d = eEτ/m.", "Current: rate of charge flow (scalar)."],
    confusion: ["❌ Drift velocity equals thermal speed. ✅ Thermal speeds are ~10⁶ m/s; drift is mm/s — random motion cancels, drift remains."],
    practice: ["Derive I = neAv_d.", "Compute one drift velocity."],
    practiceQuestions: ["Question bank: current + drift + derivation."],
  },
  "c12-ohm-resistivity": {
    exercises: [
      { id: "1", question: "State Ohm's law with limitations; explain temperature dependence.", steps: ["V = IR for ohmic conductors at constant temperature", "Limitations — non-ohmic (diodes, electrolytes), heating effects", "Metals: R rises with T (more scattering); semiconductors: R falls (more carriers)", "Resistivity ρ, temperature coefficient α"], answer: "Ohm's law holds under fixed conditions; temperature changes resistance differently in metals and semiconductors." },
    ],
    numericals: ["Problem: A wire's resistance is 5 Ω at 20 °C and 5.4 Ω at 60 °C. Find α.", "Problem: Sketch I–V curves for an ohmic resistor and a diode."],
    examNotes: ["The I–V graph distinction (straight line vs curve) is the classic ohmic/non-ohmic comparison."],
    mcs: [
      { question: "For metals, resistance with temperature:", options: ["Falls", "Rises", "Constant", "Oscillates"], answer: "B", explanation: "More lattice scattering." },
      { question: "Ohm's law fails for:", options: ["Copper at 20 °C", "A p–n diode", "Manganin wire", "Nichrome"], answer: "B", explanation: "Non-linear device." },
    ],
    specialNotes: ["Resistivity is the material property; resistance includes geometry — never conflate in definitions."],
    importantNotes: ["V = IR with limitations; ρ temperature coefficient.", "Metal vs semiconductor temperature behaviour."],
    confusion: ["❌ Ohm's law is universal. ✅ It is empirical for ohmic materials — many devices violate it."],
    practice: ["Solve one α problem.", "Draw two I–V curves."],
    practiceQuestions: ["Question bank: Ohm + limitations + temperature."],
  },
  "c12-resistor-networks": {
    exercises: [
      { id: "1", question: "Analyse series-parallel resistor networks.", steps: ["Series: R = ΣRᵢ (same I); parallel: 1/R = Σ1/Rᵢ (same V)", "Reduce step by step; redraw the circuit", "Current division: I₁ = I·R₂/(R₁+R₂)", "Wheatstone bridge balance: P/Q = R/S — no current through galvanometer"], answer: "Networks reduce by series-parallel rules; balanced bridges detect resistance ratios." },
    ],
    numericals: ["Problem: Find the equivalent resistance of 6 Ω and 3 Ω in parallel, in series with 5 Ω, across 12 V — find all currents.", "Problem: A Wheatstone bridge has P = 4, Q = 6, R = 8 — find S for balance."],
    examNotes: ["State the balance condition for the meter-bridge application: unknown S = R·(balance length/(100 − length))."],
    mcs: [
      { question: "Three equal resistors R in parallel give:", options: ["3R", "R/3", "R", "R²"], answer: "B", explanation: "Three paths." },
      { question: "A balanced Wheatstone bridge draws current through the galvanometer of:", options: ["Maximum", "Zero", "Half", "Unknown"], answer: "B", explanation: "Equal potentials." },
    ],
    specialNotes: ["Meter bridge finds unknown resistance from the balance point — know the working sketch."],
    importantNotes: ["Series/parallel reduction; current division.", "Wheatstone balance: P/Q = R/S."],
    confusion: ["❌ Parallel resistance always increases. ✅ It decreases below the smallest branch — more paths for current."],
    practice: ["Reduce one mixed network.", "Solve one bridge-balance problem."],
    practiceQuestions: ["Question bank: networks + bridge."],
  },
  "c12-kirchhoff-cells": {
    exercises: [
      { id: "1", question: "Apply Kirchhoff's laws and analyse cells in combination.", steps: ["Junction rule (charge) + loop rule (energy)", "EMF ε, internal r; V = ε − Ir discharging, ε + Ir charging", "Series cells add ε and r; parallel identical cells: ε, r/n", "Solve multi-loop circuits systematically"], answer: "Kirchhoff's rules plus the cell equation solve any circuit with internal resistances." },
    ],
    numericals: ["Problem: Two cells (2 V, 0.5 Ω) and (1.5 V, 0.3 Ω) in parallel drive a 2.7 Ω load — find the load current.", "Problem: Apply loop analysis to a two-loop circuit and solve for the branch currents."],
    examNotes: ["Choose loop directions consistently; a negative answer just means the current flows opposite to your guess."],
    mcs: [
      { question: "While charging a cell, terminal voltage is:", options: ["ε − Ir", "ε + Ir", "ε", "Zero"], answer: "B", explanation: "External source pushes current in." },
      { question: "Kirchhoff's loop rule expresses conservation of:", options: ["Charge", "Energy", "Momentum", "Mass"], answer: "B", explanation: "Potential gains = drops." },
    ],
    specialNotes: ["Maximum power transfer occurs when external R equals internal r — quote as an application."],
    importantNotes: ["V = ε ± Ir by mode; cell combination rules.", "Systematic loop equations."],
    confusion: ["❌ EMF and terminal voltage are identical. ✅ They differ by Ir whenever current flows."],
    practice: ["Solve one parallel-cells problem.", "Apply Kirchhoff to one network."],
    practiceQuestions: ["Question bank: Kirchhoff + cells."],
  },
  "c12-wheatstone-meter-bridge": {
    exercises: [
      { id: "1", question: "Explain the Wheatstone bridge and meter bridge measurements.", steps: ["Bridge: P/Q = R/S at balance; galvanometer null", "Meter bridge — 1 m uniform wire; balance length l gives S = R·l/(100−l)", "Sensitivity — near the middle balance point", "Error analysis — end corrections"], answer: "Null comparison methods measure resistances without absolute calibration." },
    ],
    numericals: ["Problem: In a meter bridge the balance point is at 40 cm with R = 6 Ω in the left gap. Find the unknown resistance.", "Problem: Explain why the balance point should be near the middle for accuracy."],
    examNotes: ["Draw the meter-bridge circuit with gaps labelled — the diagram is expected."],
    mcs: [
      { question: "At bridge balance, current through the galvanometer is:", options: ["Maximum", "Zero", "Half", "Reversed"], answer: "B", explanation: "Null condition." },
      { question: "The meter bridge works on the principle of:", options: ["Ohm's law only", "Wheatstone bridge", "Kirchhoff's junction rule only", "Induction"], answer: "B", explanation: "Four-arm balance." },
    ],
    specialNotes: ["Interchange the known and unknown to average out end errors — the standard lab practice."],
    importantNotes: ["Wheatstone balance condition; meter-bridge formula.", "Sensitivity near the middle."],
    confusion: ["❌ The meter bridge measures EMF. ✅ It measures resistance; the potentiometer measures EMF."],
    practice: ["Solve one meter-bridge problem.", "Explain the null method's advantage."],
    practiceQuestions: ["Question bank: bridge + meter bridge."],
  },
  "c12-potentiometer": {
    exercises: [
      { id: "1", question: "Explain the potentiometer and its applications.", steps: ["Principle — potential drop per unit length constant along a uniform wire", "Comparing EMFs: ε₁/ε₂ = l₁/l₂ (no current drawn — null method)", "Measuring internal resistance: r = R(l₁−l₂)/l₂", "Advantages over voltmeter — no current from source"], answer: "The potentiometer compares potentials without drawing current, giving accurate EMF measurements." },
    ],
    numericals: ["Problem: Two cells balance at 60 cm and 45 cm. Find the ratio of their EMFs.", "Problem: A cell balances at 75 cm; with a 10 Ω shunt it balances at 65 cm. Find internal resistance."],
    examNotes: ["Emphasise the null method — zero galvanometer current is why the EMF reading is exact."],
    mcs: [
      { question: "The potentiometer measures EMF accurately because:", options: ["It is long", "It draws no current at balance", "It has high resistance", "It is cheap"], answer: "B", explanation: "Null condition." },
      { question: "Sensitivity of a potentiometer increases with:", options: ["Shorter wire", "Longer wire", "Higher current", "Smaller drop per length"], answer: "B", explanation: "Finer gradient." },
    ],
    specialNotes: ["Gradient k = V/L (V/m) — compute it first in every potentiometer problem."],
    importantNotes: ["ε ratio = length ratio at null.", "Internal resistance: r = R(l₁−l₂)/l₂."],
    confusion: ["❌ A voltmeter reads true EMF. ✅ It draws current, reading terminal voltage; only the potentiometer reads true EMF."],
    practice: ["Solve two potentiometer problems.", "Explain the null-method advantage."],
    practiceQuestions: ["Question bank: potentiometer + applications."],
  },
  "c12-coulomb-field": {
    exercises: [
      { id: "1", question: "State Coulomb's law and define electric field intensity.", steps: ["F = (1/4πε₀)q₁q₂/r²; permittivity of free space ε₀", "E = F/q₀; superposition principle", "Field due to point charge E = kq/r²; due to line and sheet", "Dipole field and behaviour in fields"], answer: "Coulomb's law defines the electrostatic interaction; the field describes its spatial influence." },
    ],
    numericals: ["Problem: Two charges +4 μC and −4 μC are 10 cm apart (a dipole). Find E on the axis at 20 cm from the centre.", "Problem: Find E at a point due to two perpendicular charges by superposition."],
    examNotes: ["Work in vector form for multi-charge fields — magnitudes alone miss direction marks."],
    mcs: [
      { question: "Electric field intensity units:", options: ["N/C or V/m", "N·C", "V·C", "J"], answer: "A", explanation: "Force per charge." },
      { question: "A dipole in a uniform field experiences:", options: ["Net force", "Torque only", "Both", "Nothing"], answer: "B", explanation: "Equal-opposite forces." },
    ],
    specialNotes: ["Dipole moment p = q(2a) points from −q to +q — the definition is examined."],
    importantNotes: ["Coulomb's law with ε₀; E = F/q.", "Dipole: torque pE sinθ."],
    confusion: ["❌ Electric field is a scalar like potential. ✅ Field is a vector; potential is the scalar whose gradient gives it."],
    practice: ["Solve one superposition problem.", "Compute one dipole field."],
    practiceQuestions: ["Question bank: Coulomb + field + dipole."],
  },
  "c12-potential-capacitance": {
    exercises: [
      { id: "1", question: "Explain electric potential, potential difference and capacitance.", steps: ["V = W/q; V = kq/r for a point charge; superposition scalar addition", "Potential difference and work done", "Capacitance C = Q/V; parallel-plate C = ε₀A/d", "Energy U = ½CV²; series/parallel combination rules"], answer: "Potential is energy per charge; capacitance measures charge stored per volt." },
    ],
    numericals: ["Problem: Find the work done moving a 2 μC charge between points at 100 V and 40 V.", "Problem: Three capacitors 2, 3, 6 μF — find the combination in series and in parallel."],
    examNotes: ["Scalar addition of potentials beats vector methods — mention why potential is easier than field."],
    mcs: [
      { question: "The farad equals:", options: ["C/V", "V/C", "J/C", "C·V"], answer: "A", explanation: "Charge per volt." },
      { question: "Capacitors in series have the same:", options: ["Voltage", "Charge", "Energy", "Field"], answer: "B", explanation: "Series charges equal." },
    ],
    specialNotes: ["Energy density of an electric field u = ½ε₀E² — a useful advanced link."],
    importantNotes: ["V = kq/r; C = Q/V = ε₀A/d.", "U = ½CV²; combination rules."],
    confusion: ["❌ Capacitance depends on charge stored. ✅ It is a geometry/dielectric property — Q and V change together."],
    practice: ["Solve one potential problem.", "Reduce one capacitor network."],
    practiceQuestions: ["Question bank: potential + capacitance."],
  },
  "c12-dielectrics-energy": {
    exercises: [
      { id: "1", question: "Explain dielectrics, polarization and energy stored in capacitors.", steps: ["Dielectric — insulator with bound charges; K = relative permittivity", "Polarization — induced dipoles reduce internal field", "C = Kε₀A/d; energy density u = ½ε₀E²", "Energy stored: ½CV² — where does it come from? (charging work)"], answer: "Dielectrics increase capacitance by polarising; capacitor energy equals the charging work." },
    ],
    numericals: ["Problem: A 2 μF capacitor charged to 200 V is disconnected and a dielectric (K = 5) inserted. Find the new voltage and energy.", "Problem: Derive the energy density formula for a parallel-plate capacitor."],
    examNotes: ["Disconnected-battery problems conserve CHARGE; connected problems conserve VOLTAGE — the decisive distinction."],
    mcs: [
      { question: "With a battery connected, inserting a dielectric:", options: ["Q constant, V falls", "V constant, Q rises", "Both constant", "Both fall"], answer: "B", explanation: "Battery holds V." },
      { question: "Energy density in a field is:", options: ["ε₀E", "½ε₀E²", "ε₀E²", "½ε₀E"], answer: "B", explanation: "Per-volume energy." },
    ],
    specialNotes: ["Dielectric strength (breakdown field) limits capacitor voltage ratings — practical point."],
    importantNotes: ["K raises capacitance K-fold.", "Battery connected: V fixed; disconnected: Q fixed."],
    confusion: ["❌ Dielectric = conductor. ✅ It is an insulator — its charges are bound, only displaced (polarised)."],
    practice: ["Solve one dielectric-insertion problem.", "Derive the energy density."],
    practiceQuestions: ["Question bank: dielectrics + energy."],
  },
  "c12-force-charges-lorentz": {
    exercises: [
      { id: "1", question: "Describe the magnetic force on moving charges and the Lorentz force.", steps: ["F = qvB sinθ — perpendicular to v and B (right-hand rule)", "Lorentz force F = q(E + v×B) — total electromagnetic force", "Circular motion: r = mv/qB; frequency independent of speed", "Velocity selector — crossed E and B"], answer: "Magnetic forces bend charge paths without doing work; combined E and B fields filter velocities." },
    ],
    numericals: ["Problem: A proton moves at 10⁶ m/s perpendicular to a 0.5 T field. Find the force and the circle's radius.", "Problem: Explain the velocity-selector condition v = E/B."],
    examNotes: ["Magnetic force does NO work (F ⊥ v) — state it; it changes direction only."],
    mcs: [
      { question: "Magnetic force on a charge moving parallel to B is:", options: ["qvB", "Zero", "qvB/2", "Maximum"], answer: "B", explanation: "sinθ = 0." },
      { question: "The radius of a charge's circular path is:", options: ["qB/mv", "mv/qB", "qvB/m", "mq/B"], answer: "B", explanation: "Centripetal balance." },
    ],
    specialNotes: ["Cyclotron frequency f = qB/2πm is speed-independent — the design principle of cyclotrons."],
    importantNotes: ["F = qvB sinθ; r = mv/qB.", "Lorentz force combines E and B effects."],
    confusion: ["❌ Magnetic fields speed charges up. ✅ They only redirect — no work, no kinetic energy change."],
    practice: ["Compute one radius of curvature.", "Explain the velocity selector."],
    practiceQuestions: ["Question bank: Lorentz + circular motion."],
  },
  "c12-biot-ampere": {
    exercises: [
      { id: "1", question: "State Biot–Savart law and Ampère's circuital law with applications.", steps: ["dB = (μ₀/4π)·I dl sinθ/r²; μ₀ = 4π×10⁻⁷ Tm/A", "Straight wire: B = μ₀I/2πr; loop centre: μ₀I/2R; solenoid: μ₀nI", "Ampère's law: ∮B·dl = μ₀I_enc — for symmetric currents", "Solenoid and toroid fields"], answer: "Two calculation routes: Biot–Savart integrates elements; Ampère's law exploits symmetry." },
    ],
    numericals: ["Problem: Find B at 5 cm from a long wire carrying 10 A.", "Problem: A solenoid of 1000 turns/m carries 2 A — find the field inside."],
    examNotes: ["Use Ampère's law where symmetry exists (wire, solenoid); Biot–Savart for loops — say which you chose and why."],
    mcs: [
      { question: "The field inside a long solenoid is:", options: ["μ₀I/2πr", "μ₀nI", "μ₀I/2R", "Zero"], answer: "B", explanation: "Uniform interior." },
      { question: "Biot–Savart's law is analogous to:", options: ["Gauss's law", "Coulomb's law (Biot–Savart ↔ Coulomb)", "Ohm's law", "Faraday's law"], answer: "B", explanation: "Element-source superposition." },
    ],
    specialNotes: ["Magnetic field lines form closed loops (no monopoles) — contrast with electric field lines."],
    importantNotes: ["Biot–Savart results: wire, loop, solenoid.", "Ampère's law for symmetric currents."],
    confusion: ["❌ Ampère's law works everywhere easily. ✅ Only for symmetric distributions — otherwise integrate Biot–Savart."],
    practice: ["Compute one wire field.", "Compute one solenoid field."],
    practiceQuestions: ["Question bank: Biot–Savart + Ampère."],
  },
  "c12-force-wires-galvanometer": {
    exercises: [
      { id: "1", question: "Explain the force between parallel currents and the moving-coil galvanometer.", steps: ["F/l = μ₀I₁I₂/2πd — same direction attracts", "Defines the ampere (SI)", "Galvanometer: τ = NIAB sinθ; radial field gives linear scale", "Conversion: ammeter (shunt, low R in series... parallel shunt), voltmeter (series high R)"], answer: "Current–current forces define the ampere; the galvanometer converts current to deflection, then converts to ammeter or voltmeter." },
    ],
    numericals: ["Problem: Two parallel wires 10 cm apart carry 5 A each in the same direction. Find the force per metre.", "Problem: A galvanometer of 50 Ω, full-scale 1 mA — find the shunt for a 1 A ammeter."],
    examNotes: ["Conversion formulas: shunt S = I_g·G/(I − I_g); series multiplier R = V/I_g − G — both standard."],
    mcs: [
      { question: "Parallel currents in the same direction:", options: ["Repel", "Attract", "No force", "Rotate"], answer: "B", explanation: "Field superposition." },
      { question: "An ammeter must have:", options: ["High resistance", "Very low resistance", "Infinite resistance", "Variable only"], answer: "B", explanation: "Minimal circuit disturbance." },
    ],
    specialNotes: ["Ammeters in series, voltmeters in parallel — the connection rule follows from their resistances."],
    importantNotes: ["F/l = μ₀I₁I₂/2πd; ampere definition.", "Galvanometer conversion formulas."],
    confusion: ["❌ A voltmeter in series measures better. ✅ Its high resistance would stop the current — voltmeters go in parallel."],
    practice: ["Solve one force-per-metre problem.", "Design one ammeter conversion."],
    practiceQuestions: ["Question bank: parallel forces + galvanometer."],
  },
  "c12-faraday-lenz": {
    exercises: [
      { id: "1", question: "State Faraday's laws and Lenz's law with conservation of energy.", steps: ["Faraday: ε = −dΦ/dt; Φ = BA cosθ", "Lenz — induced current opposes the change causing it (minus sign)", "Energy conservation: the opposition costs mechanical work", "Applications — generators, induction cooktops, eddy-current braking"], answer: "Changing flux induces EMF opposing the change — electromagnetic induction conserves energy." },
    ],
    numericals: ["Problem: A coil of 100 turns, area 0.01 m², experiences B falling from 0.5 T to 0 in 0.1 s (field ⊥ coil). Find the induced EMF.", "Problem: A rod of length l moves at v perpendicular to B — derive the motional EMF."],
    examNotes: ["State the flux expression before differentiating; the minus sign's meaning (Lenz) is a mark point."],
    mcs: [
      { question: "Lenz's law is a consequence of:", options: ["Coulomb's law", "Conservation of energy", "Ampère's law", "Ohm's law"], answer: "B", explanation: "Opposition costs work." },
      { question: "Motional EMF of a rod (length l, speed v, field B) is:", options: ["Blv", "B/lv", "Bv/l", "lv/B"], answer: "A", explanation: "Flux cutting rate." },
    ],
    specialNotes: ["Eddy currents (solid conductors in changing flux) — applications in induction braking and their losses in transformers."],
    importantNotes: ["ε = −dΦ/dt; Lenz's opposition.", "Motional EMF = Blv."],
    confusion: ["❌ A stationary magnet inside a coil induces current. ✅ Only CHANGING flux induces EMF — static flux does nothing."],
    practice: ["Solve one flux-change EMF.", "Derive the motional EMF."],
    practiceQuestions: ["Question bank: Faraday + Lenz + motional EMF."],
  },
  "c12-self-mutual-lr": {
    exercises: [
      { id: "1", question: "Explain self and mutual inductance and LR circuit transients.", steps: ["Self: ε = −L dI/dt; L — geometry-based henry", "Mutual: ε₂ = −M dI₁/dt; transformer basis", "LR circuit: growth I = I₀(1 − e^(−t/τ)), decay I = I₀e^(−t/τ); τ = L/R", "Energy stored U = ½LI²"], answer: "Inductors oppose current change; circuits approach steady state exponentially with time constant L/R." },
    ],
    numericals: ["Problem: An inductor of 2 H carries a current changing at 5 A/s. Find the induced EMF.", "Problem: An LR circuit with L = 4 H, R = 8 Ω — find the time constant and current after one time constant."],
    examNotes: ["The energy stored in an inductor (½LI²) parallels the capacitor's ½CV² — use the analogy in answers."],
    mcs: [
      { question: "The unit of inductance is:", options: ["Farad", "Henry", "Weber", "Tesla"], answer: "B", explanation: "V·s/A." },
      { question: "Time constant of an LR circuit:", options: ["L/R", "R/L", "LR", "L²R"], answer: "A", explanation: "τ = L/R." },
    ],
    specialNotes: ["Self-inductance is the electrical analogue of inertia — a standard conceptual comparison."],
    importantNotes: ["ε = −L dI/dt; mutual ε₂ = −M dI₁/dt.", "LR transients with τ = L/R."],
    confusion: ["❌ Inductance depends on current. ✅ L is a geometry property; the induced EMF depends on dI/dt."],
    practice: ["Solve one LR-transient problem.", "Compute one induced EMF."],
    practiceQuestions: ["Question bank: inductance + transients."],
  },
  "c12-ac-circuits": {
    exercises: [
      { id: "1", question: "Analyse AC through R, L and C; derive impedance and resonance.", steps: ["Resistor: V and I in phase; inductor: I lags V by 90°; capacitor: I leads by 90°", "Reactances: X_L = ωL, X_C = 1/ωC", "Impedance Z = √(R² + (X_L − X_C)²); phase tanφ = (X_L − X_C)/R", "Resonance: X_L = X_C → f = 1/2π√(LC); Z minimum, I maximum"], answer: "AC components respond phase-shifted; at resonance reactances cancel and current peaks." },
    ],
    numericals: ["Problem: A series LCR circuit with R = 30 Ω, X_L = 40 Ω, X_C = 20 Ω across 100 V — find Z, I and the phase angle.", "Problem: Find the resonant frequency of a 2 mH inductor with a 5 μF capacitor."],
    examNotes: ["Draw the impedance (phasor) triangle — Z and φ follow from it directly."],
    mcs: [
      { question: "In a pure inductor, current:", options: ["Leads V by 90°", "Lags V by 90°", "In phase", "Lags by 180°"], answer: "B", explanation: "Back-EMF delay." },
      { question: "At resonance, the circuit behaves as:", options: ["Capacitive", "Inductive", "Purely resistive", "Open"], answer: "C", explanation: "Reactances cancel." },
    ],
    specialNotes: ["Power factor cosφ = R/Z — unity at resonance; define rms values (V_rms = V₀/√2) before power sums."],
    importantNotes: ["X_L = ωL, X_C = 1/ωC; Z and phase.", "Resonance frequency 1/2π√(LC)."],
    confusion: ["❌ AC power equals V_rms × I_rms always. ✅ Only with power factor 1; P = V_rms I_rms cosφ in general."],
    practice: ["Solve one impedance problem.", "Compute one resonance frequency."],
    practiceQuestions: ["Question bank: AC elements + resonance + power."],
  },
  "c12-lc-oscillations-transformer": {
    exercises: [
      { id: "1", question: "Explain LC oscillations and the transformer.", steps: ["LC circuit: energy oscillates between capacitor (E-field) and inductor (B-field); f = 1/2π√(LC)", "Transformer: ε_s/ε_p = N_s/N_p; step-up/step-down", "Efficiency losses — copper, eddy, hysteresis, flux leakage", "Transmission advantage — high voltage reduces I²R loss"], answer: "LC circuits oscillate at their natural frequency; transformers shift voltage levels with near-unity efficiency." },
    ],
    numericals: ["Problem: A transformer steps 220 V down to 22 V with 1000 primary turns. Find secondary turns.", "Problem: Find the oscillation frequency of a 10 mH inductor with a 1 μF capacitor."],
    examNotes: ["Transformers need AC — a changing flux is required; explain why DC fails."],
    mcs: [
      { question: "A step-up transformer increases:", options: ["Current", "Voltage", "Power", "Frequency"], answer: "B", explanation: "More secondary turns." },
      { question: "The LC oscillation frequency is:", options: ["√(LC)/2π", "1/2π√(LC)", "2π√(LC)", "LC/2π"], answer: "B", explanation: "Natural frequency." },
    ],
    specialNotes: ["Power conservation (ideal): I_s/I_p = N_p/N_s — voltage up means current down."],
    importantNotes: ["LC oscillation f = 1/2π√(LC).", "Transformer ratio and transmission economics."],
    confusion: ["❌ Transformers amplify power. ✅ They conserve power (ideally) — voltage rises only as current falls."],
    practice: ["Solve one transformer problem.", "Compute one LC frequency."],
    practiceQuestions: ["Question bank: LC + transformer + transmission."],
  },
};
