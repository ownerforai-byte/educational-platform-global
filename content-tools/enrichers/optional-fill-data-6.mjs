// Real optional-field content for class-12 physics.

export const RECORDS = {
  "class-12/physics/current-electricity/02-ohms-law": {
    formulas: [
      "Ohm's law: V = IR (constant temperature); R = ρl/A (ρ = resistivity, Ω·m)",
      "Temperature dependence: R_t = R₀(1 + αΔT) for conductors (α positive); thermistors have negative α",
      "Current density J = I/A = σE (microscopic Ohm's law); conductivity σ = 1/ρ = ne²τ/m",
    ],
    examples: [
      "Example: copper wire, l = 10 m, d = 1 mm (A = π×(0.5×10⁻³)² ≈ 7.85×10⁻⁷ m²): R = (1.7×10⁻⁸ × 10)/(7.85×10⁻⁷) ≈ 0.22 Ω.",
      "Example: a 60 W, 220 V bulb: R = V²/P = 220²/60 ≈ 807 Ω when hot (at operating temperature — its cold resistance is far lower).",
    ],
    importantConcepts: [
      "Ohm's law is a MATERIAL behaviour (linear conductors at constant temperature), not a universal law — diodes and electrolytes violate it, which is why V–I graphs curve.",
      "Drift velocity is tiny (~10⁻⁴ m/s) yet lights turn on instantly because the ELECTRIC FIELD propagates at near light speed, not the electrons.",
    ],
    examShortTricks: [
      "Resistivity questions: keep SI units (ρ in Ω·m, dimensions in m) — mixing mm² with metres is the top numerical error.",
      "Bulb brightness questions hinge on HOT resistance: quote R = V²/P at rated values, and mention cold resistance is lower (why bulbs fail at switch-on).",
    ],
    importantStatements: [
      "Ohm's law states that the current through a conductor between two points is proportional to the potential difference across them at constant temperature.",
      "The resistivity of a metallic conductor increases approximately linearly with temperature over ordinary ranges.",
    ],
  },
  "class-12/physics/current-electricity/03-resistors-combination": {
    formulas: [
      "Series: R_eq = R₁ + R₂ + ... (same current, voltages add)",
      "Parallel: 1/R_eq = 1/R₁ + 1/R₂ + ... (same voltage, currents add); two-resistor shortcut R_eq = R₁R₂/(R₁+R₂)",
      "Current divider (two branches): I₁ = I·R₂/(R₁+R₂); voltage divider: V₁ = V·R₁/(R₁+R₂)",
    ],
    examples: [
      "Example: 6 Ω and 3 Ω in parallel → (6×3)/9 = 2 Ω; in series → 9 Ω — the pair spans a factor of 4.5.",
      "Example: 4 equal resistors R: all series 4R; all parallel R/4 — extremes bracket every mixed network.",
    ],
    importantConcepts: [
      "Parallel resistance is always LESS than the smallest branch (extra paths ease current flow) — a sanity check that catches combination errors instantly.",
      "In series the largest resistor takes the most voltage; in parallel the smallest resistor draws the most current — current takes the easy path.",
    ],
    examShortTricks: [
      "For two resistors in parallel use the product-over-sum formula — three-resistor cases are faster via 1/R addition.",
      "Balance-check your answer: parallel result < min branch; series result > max branch — two seconds of verification.",
    ],
    importantStatements: [
      "In a series combination the same current passes through each resistor and the total potential difference is the sum of the individual drops.",
      "In a parallel combination the same potential difference appears across each resistor and the total current is the sum of the branch currents.",
    ],
  },
  "class-12/physics/current-electricity/04-kirchhoffs-laws": {
    formulas: [
      "Junction rule: ΣI_in = ΣI_out (charge conservation)",
      "Loop rule: ΣΔV = 0 around any closed loop (energy conservation); battery rises +, resistor drops in current direction −IR",
      "Wheatstone balance condition: P/Q = R/S (no galvanometer current)",
    ],
    examples: [
      "Example: two-loop circuit: label currents, write junction equation I₁ = I₂ + I₃, then two loop equations — three equations, three unknowns, solve linearly.",
      "Example: Wheatstone with P = 4 Ω, Q = 6 Ω, R = 8 Ω balanced → S = QR/P = 12 Ω.",
    ],
    importantConcepts: [
      "Kirchhoff's rules are bookkeeping of two conserved quantities: charge (junction) and energy (loop) — they work for ANY circuit, lumped or branched.",
      "Sign discipline: pick a loop direction, count battery + on the way from − to +, count −IR when traversing a resistor WITH the assumed current — consistency beats cleverness.",
    ],
    examShortTricks: [
      "Assign current directions arbitrarily; a negative answer means the true direction is opposite — never restart the problem.",
      "Number of independent loop equations = branches − nodes + 1; use it to check you have enough equations before solving.",
    ],
    importantStatements: [
      "Kirchhoff's junction rule expresses conservation of electric charge: the algebraic sum of currents at any node is zero.",
      "Kirchhoff's loop rule expresses conservation of energy: the algebraic sum of potential differences around any closed loop is zero.",
    ],
  },
  "class-12/physics/current-electricity/05-wheatstone-meter-bridge": {
    formulas: [
      "Wheatstone bridge: P/Q = R/S (balanced, Ig = 0)",
      "Meter bridge: R = S·(l)/(100 − l) where l = balancing length in cm from the left gap",
      "Specific resistance: ρ = R·A/L with A = πd²/4 from the wire diameter",
    ],
    examples: [
      "Example: balancing length 40 cm with S = 3 Ω in the right gap → R = 3×40/60 = 2 Ω.",
      "Example: unknown wire 0.5 m long, 0.4 mm diameter, R = 2 Ω → ρ = 2×π(0.2×10⁻³)²/0.5 ≈ 5.0×10⁻⁷ Ω·m.",
    ],
    importantConcepts: [
      "The meter bridge is a practical Wheatstone bridge where the two ratio arms are segments of a uniform wire — the balance point nulls the galvanometer.",
      "The balance condition is independent of the supply voltage and battery internal resistance — a null method measures ratios, not absolute values, which is why it is accurate.",
    ],
    examShortTricks: [
      "Balancing-length problems: keep the 100 − l complement straight (R = S·l/(100−l) when S is on the right) — reversing the complement flips the answer.",
      "Best accuracy near 50 cm: if the balance is at an extreme, interchange R and S and average — quote this as the experimental improvement.",
    ],
    importantStatements: [
      "A Wheatstone bridge is balanced when the ratio of resistances in one pair of arms equals the ratio in the other pair, at which point no current flows through the galvanometer.",
      "In a metre bridge the unknown resistance equals the product of the known resistance and the ratio of the two balancing lengths of the wire.",
    ],
  },
  "class-12/physics/current-electricity/06-potentiometer": {
    formulas: [
      "Potential gradient k = V_AB/L (fall of potential per unit length of wire)",
      "Comparing EMFs: E₁/E₂ = l₁/l₂ (balance lengths)",
      "Internal resistance: r = R(l₁ − l₂)/l₂ where l₁ open-circuit, l₂ with shunt R",
    ],
    examples: [
      "Example: 4 m wire driven by 2 V → k = 0.5 V/m; a cell balances at 120 cm → EMF = 0.5 × 1.2 = 0.6 V.",
      "Example: open balance 150 cm, with 10 Ω shunt balance 120 cm → r = 10(150−120)/120 = 2.5 Ω.",
    ],
    importantConcepts: [
      "The potentiometer measures EMF exactly because at balance NO current is drawn from the cell — the reading is the true EMF, not terminal voltage (unlike a voltmeter).",
      "Longer wire → smaller potential gradient → finer balance → more precise measurement; the wire's uniformity is the calibration assumption.",
    ],
    examShortTricks: [
      "Internal-resistance formula uses the DIFFERENCE of balance lengths over the closed-circuit length — keep l₁ (open) and l₂ (closed) in order.",
      "'Why potentiometer over voltmeter?' — the null (zero current) answer, every time.",
    ],
    importantStatements: [
      "A potentiometer compares potential differences by balancing them against a known potential gradient along a uniform wire without drawing current from the source.",
      "Because the balance condition involves no current through the cell, the potentiometer measures the true electromotive force rather than the terminal potential difference.",
    ],
  },
  "class-12/physics/electrostatics/01-coulombs-law": {
    formulas: [
      "Coulomb's law: F = (1/4πε₀)·q₁q₂/r² = 9×10⁹ q₁q₂/r² N (in vacuum); F_medium = F_vacuum/K",
      "Superposition: F_total = vector sum of all pairwise forces",
      "ε₀ = 8.85×10⁻¹² C²N⁻¹m⁻²; 1/4πε₀ = 9×10⁹ N·m²/C²",
    ],
    examples: [
      "Example: two 1 μC charges 3 cm apart: F = 9×10⁹ × (10⁻⁶)²/(0.03)² = 10 N — everyday-scale charges give huge forces at small distances.",
      "Example: in water (K = 80) the same pair's force drops 80-fold to 0.125 N — dielectrics screen charge.",
    ],
    importantConcepts: [
      "Coulomb's law is the electrostatic inverse-square law; the force acts along the line joining the charges and obeys superposition — vector addition, not scalar.",
      "Comparing with gravity: electrostatic force between two electrons is ~10⁴² times their gravitational attraction — which is why chemistry is electric, not gravitational.",
    ],
    examShortTricks: [
      "Distance-squared questions: halving r quadruples F — quick ratio reasoning (F ∝ 1/r²) beats recomputing constants.",
      "Medium questions divide by K (dielectric constant); keep the vacuum constant 9×10⁹ memorised.",
    ],
    importantStatements: [
      "Coulomb's law states that the electrostatic force between two point charges is proportional to the product of the charges and inversely proportional to the square of their separation.",
      "The force between a pair of charges is unaffected by the presence of other charges, so total forces follow the principle of superposition.",
    ],
  },
  "class-12/physics/electrostatics/02-electric-field-intensity": {
    formulas: [
      "E = F/q₀ (test charge) — vector, units N/C or V/m",
      "Point charge: E = kq/r², radially outward for +q; dipole on axis: E = 2kp/r³, equatorial: E = kp/r³ (opposite to dipole moment)",
      "Uniform field between plates: E = V/d; force on charge: F = qE; torque on dipole: τ = pE sin θ",
    ],
    examples: [
      "Example: field 3 cm from a 2 μC charge: E = 9×10⁹ × 2×10⁻⁶/(0.03)² = 2×10⁷ N/C — pointing away from the charge.",
      "Example: electron in a 5000 V/m field: a = eE/m = (1.6×10⁻¹⁹ × 5000)/(9.1×10⁻³¹) ≈ 8.8×10¹⁴ m/s² — enormous, field-reversed (negative charge).",
    ],
    importantConcepts: [
      "Field lines never cross (two directions at one point is impossible), start on + and end on −, and their density maps the field strength.",
      "Dipole field falls as 1/r³ (faster than a point charge's 1/r²) because the two opposite charges nearly cancel at distance.",
    ],
    examShortTricks: [
      "Direction discipline: E points away from + and toward −; forces on NEGATIVE charges reverse — electrons accelerate opposite to E.",
      "Dipole axial/equatorial ratio: axial field is TWICE the equatorial at equal distance — a memorised ratio for MCQs.",
    ],
    importantStatements: [
      "Electric field intensity at a point is the force experienced per unit positive test charge placed at that point.",
      "The electric field of a dipole at a point on its axis is twice that at an equatorial point at the same distance, with opposite direction relative to the dipole moment.",
    ],
  },
  "class-12/physics/electrostatics/05-dielectrics": {
    formulas: [
      "Capacitance with dielectric: C = KC₀ (K = dielectric constant > 1)",
      "Polarisation: E_inside = E₀/K (field reduced); induced surface charge density σ_p = σ(1 − 1/K)",
      "Partially filled capacitor (slab t, plate separation d): C = ε₀A/(d − t + t/K)",
    ],
    examples: [
      "Example: inserting a slab with K = 4 into a 10 μF capacitor → 40 μF; at constant charge the voltage drops 4× (energy ¼ of before, work done BY the slab).",
      "Example: mica (K ≈ 6) between plates raises capacitance 6-fold — why mica capacitors are compact.",
    ],
    importantConcepts: [
      "Polar vs non-polar dielectrics: H₂O has permanent dipoles that align; N₂/O₂ acquire induced dipoles — both reduce the internal field, water far more effectively (K ≈ 80).",
      "Battery connected vs disconnected: connected keeps V fixed (Q rises, energy rises); disconnected keeps Q fixed (V falls, energy falls) — the two cases give opposite energy changes.",
    ],
    examShortTricks: [
      "Energy-change questions: first ask 'is the battery connected?' — connected → energy increases when inserting dielectric; disconnected → decreases.",
      "Partially-filled slab formula: replace (d) by (d − t + t/K) — one substitution solves every slab MCQ.",
    ],
    importantStatements: [
      "A dielectric between capacitor plates increases the capacitance by a factor equal to its dielectric constant.",
      "Inside a dielectric the applied field is reduced by the opposing field of induced polarisation charges.",
    ],
  },
  "class-12/physics/emi/01-faradays-laws": {
    formulas: [
      "Faraday's law: ε = −dΦ/dt (Φ = BA cos θ); N-turn coil: ε = −N dΦ/dt",
      "Motional EMF: ε = Blv (rod length l moving at v perpendicular to B)",
      "Rotating coil (generator): ε = NBAω sin ωt (peak ε₀ = NBAω)",
    ],
    examples: [
      "Example: rod 0.5 m moving at 4 m/s perpendicular to B = 0.2 T: ε = 0.2 × 0.5 × 4 = 0.4 V.",
      "Example: coil 100 turns, A = 0.01 m², B = 0.5 T, rotating at 50 Hz (ω = 314 rad/s): ε₀ = 100 × 0.5 × 0.01 × 314 ≈ 157 V.",
    ],
    importantConcepts: [
      "Only CHANGE of flux induces EMF — a coil sitting motionless in a huge field induces nothing; motion or field change is required.",
      "The minus sign (Lenz) encodes energy conservation: the induced current opposes the change, so you must do work against it — free energy is impossible.",
    ],
    examShortTricks: [
      "Flux questions: identify what CHANGES (B, A, or θ) and differentiate that only — most errors come from differentiating the wrong factor.",
      "Motional EMF: only the velocity component PERPENDICULAR to B counts — use v⊥ in Blv.",
    ],
    importantStatements: [
      "Faraday's law states that the induced electromotive force in a circuit equals the negative rate of change of magnetic flux through it.",
      "The direction of the induced current is such that it opposes the change producing it (Lenz's law), consistent with conservation of energy.",
    ],
  },
  "class-12/physics/emi/02-lenzs-law": {
    formulas: [
      "Lenz's law: induced effects oppose the CAUSE of induction — ε = −dΦ/dt (the minus sign IS Lenz's law)",
      "Conservation anchor: work done against the opposing force = electrical energy generated",
    ],
    examples: [
      "Example: magnet dropped into a copper tube falls slowly — the induced current creates an opposing field (eddy-current braking), the physics of maglev brakes.",
      "Example: pulling a magnet's N-pole away from a coil makes the coil's near face a SOUTH pole (attraction resists removal); pushing it in makes the near face NORTH (repulsion resists entry).",
    ],
    importantConcepts: [
      "Lenz's law is nature's minus sign: without it, induced currents would reinforce the change, creating runaway energy — violating conservation.",
      "Eddy currents are Lenz's law in bulk conductors: unwanted in transformer cores (laminations reduce them) but harnessed in induction cooktops and braking.",
    ],
    examShortTricks: [
      "Face-polarity method: name the near face of the coil (N or S) that opposes the magnet's motion — faster than applying the right-hand rule under exam pressure.",
      "Whenever a question asks 'why is energy conserved?', answer via Lenz: opposition means external work supplies the electrical energy.",
    ],
    importantStatements: [
      "Lenz's law states that the direction of an induced current is such that its magnetic effect opposes the change in flux that produced it.",
      "The negative sign in Faraday's law of induction is the mathematical expression of Lenz's law.",
    ],
  },
  "class-12/physics/emi/03-self-mutual-induction": {
    formulas: [
      "Self-inductance: ε = −L dI/dt; L = μ₀N²A/l (solenoid, henry = Wb/A)",
      "Mutual inductance: ε₂ = −M dI₁/dt; M = μ₀N₁N₂A/l for coaxial solenoids",
      "Energy stored: U = ½LI² (magnetic analog of ½CV²)",
    ],
    examples: [
      "Example: solenoid 1000 turns, 0.5 m, A = 10 cm²: L = (4π×10⁻⁷ × 10⁶ × 10⁻³)/0.5 ≈ 2.5 mH; at I changing 4 A/s, ε = 2.5×10⁻³ × 4 = 10 mV back-EMF.",
      "Example: energy at 2 A through 0.5 H: U = ½ × 0.5 × 4 = 1 J — stored in the magnetic field, returned when current falls.",
    ],
    importantConcepts: [
      "Self-inductance is electrical inertia: it resists CHANGES in current just as mass resists changes in velocity — the reason inductors smooth current in filters.",
      "M = k√(L₁L₂) with k ≤ 1 the coupling coefficient; k = 1 only when all flux from one coil threads the other (iron core).",
    ],
    examShortTricks: [
      "Energy questions mirror capacitors: ½LI² ↔ ½CV² — quote the pair and you answer both chapters' energy questions.",
      "Back-EMF direction: opposes the change (Lenz); at switch-ON it fights the rise, at switch-OFF it sustains the current (sparks at switch opening).",
    ],
    importantStatements: [
      "Self-inductance is the property of a coil by which a change in its own current induces an opposing EMF in it.",
      "The mutual inductance of two coils equals the EMF induced in one per unit rate of change of current in the other.",
    ],
  },
  "class-12/physics/emi/04-lr-circuits": {
    formulas: [
      "LR growth: I = I₀(1 − e^(−Rt/L)); decay: I = I₀e^(−Rt/L)",
      "Time constant τ = L/R (seconds) — current reaches 63.2% of final in one τ",
      "Energy during decay returns through R: U = ½LI² dissipated",
    ],
    examples: [
      "Example: L = 2 H, R = 10 Ω → τ = 0.2 s; current reaches ~99% (5τ) in 1 s.",
      "Example: after one time constant, I = 0.632 I₀; after three, 0.95 I₀ — quote the 63%/95% ladder for graph questions.",
    ],
    importantConcepts: [
      "The time constant L/R measures the circuit's inertia: large L (more stored energy per amp) or small R (weak dissipation) → slower approach to steady state.",
      "LR is the magnetic mirror of RC: τ = L/R ↔ τ = RC; growth/decay curves have identical shapes with the roles of V and I swapped.",
    ],
    examShortTricks: [
      "Graph questions: mark τ, 2τ, 3τ on the time axis with 63%, 86%, 95% — the exponential ladder answers all reading questions.",
      "Steady state: inductor acts as a plain wire (dI/dt = 0 → no back-EMF); all drop across R.",
    ],
    importantStatements: [
      "In an LR circuit the current approaches its final value exponentially with time constant L/R.",
      "The time constant is the time in which the current would reach its final value if it continued changing at its initial rate.",
    ],
  },
  "class-12/physics/magnetism/01-magnetic-force-charges": {
    formulas: [
      "Force on charge: F = qv×B (magnitude qvB sin θ); force on wire: F = BIl sin θ",
      "Circular motion: r = mv/(qB); frequency f = qB/(2πm) (independent of v)",
      "Lorentz total force: F = q(E + v×B)",
    ],
    examples: [
      "Example: proton (m = 1.67×10⁻²⁷ kg) at v = 10⁶ m/s in B = 0.5 T: r = mv/qB = (1.67×10⁻²⁷ × 10⁶)/(1.6×10⁻¹⁹ × 0.5) ≈ 2.1 cm.",
      "Example: force is always ⊥ to v → does NO work; speed and kinetic energy stay constant while direction changes — circular motion at constant speed.",
    ],
    importantConcepts: [
      "The magnetic force does no work (⊥ to velocity) — it bends paths (circles/helices) without changing energy; electric fields do work, magnetic fields do not.",
      "Helical paths: velocity components — parallel to B drifts uniformly, perpendicular circles — the superposition is a helix (why cosmic rays spiral along field lines).",
    ],
    examShortTricks: [
      "Radius ratio questions: r ∝ mv/(qB) — compare protons vs alpha particles by m/q ratio; alpha (4m, 2q) has double the radius of a proton at equal v.",
      "FBI left-hand rule (or F = qv×B with right hand for positive charges): find direction from the cross product, flip for negative charges.",
    ],
    importantStatements: [
      "A moving charge in a magnetic field experiences a force perpendicular to both its velocity and the field, of magnitude qvB sin θ.",
      "Because the magnetic force is always perpendicular to the velocity, it changes the direction of motion but does no work on the charged particle.",
    ],
  },
  "class-12/physics/magnetism/02-biot-savart-law": {
    formulas: [
      "Biot–Savart: dB = (μ₀/4π)(I dl sin θ)/r²; μ₀ = 4π×10⁻⁷ T·m/A",
      "Straight wire: B = μ₀I( sin θ₁ + sin θ₂)/(4πd); infinite wire: B = μ₀I/(2πd)",
      "Circular loop centre: B = μ₀NI/(2r); on axis: B = μ₀NIr²/(2(r² + x²)^(3/2))",
    ],
    examples: [
      "Example: field 5 cm from a long wire carrying 10 A: B = (2×10⁻⁷ × 10)/0.05 = 4×10⁻⁵ T — comparable to Earth's field (~5×10⁻⁵ T).",
      "Example: loop radius 10 cm, 50 turns, 2 A: B_centre = (4π×10⁻⁷ × 50 × 2)/(0.2) ≈ 6.3×10⁻⁴ T.",
    ],
    importantConcepts: [
      "Field at the centre of a circular loop is perpendicular to the loop plane (right-hand curl); at the centre of a long straight wire it circles the wire.",
      "Ampere's law is the integrated form of Biot–Savart for symmetric cases — Biot–Savart is the general tool, Ampère the shortcut.",
    ],
    examShortTricks: [
      "Infinite-wire field is the workhorse: B = μ₀I/2πd — memorise with the 2×10⁻⁷ factor (μ₀/2π).",
      "Loop field doubles with turns N: B = μ₀NI/2r — flat coil vs single turn differs only by N.",
    ],
    importantStatements: [
      "The Biot–Savart law gives the magnetic field due to a current element as proportional to the current, the element length, the sine of the angle, and inversely to the square of the distance.",
      "The magnetic field at the centre of a circular current loop is μ₀NI/2r, directed perpendicular to the plane of the loop.",
    ],
  },
  "class-12/physics/magnetism/03-ampere-circuital-law": {
    formulas: [
      "Ampère's law: ∮B·dl = μ₀I_enclosed",
      "Infinite wire (circular Amperian loop): B(2πd) = μ₀I → B = μ₀I/2πd",
      "Inside a long solenoid: B = μ₀nI (n turns per metre); toroid: B = μ₀NI/(2πr)",
    ],
    examples: [
      "Example: solenoid 1000 turns over 0.5 m carrying 2 A: n = 2000/m → B = 4π×10⁻⁷ × 2000 × 2 ≈ 5.0×10⁻³ T.",
      "Example: field inside a wire of radius R carrying uniformly distributed I: B = μ₀Ir/(2πR²) — grows linearly with r inside, falls as 1/r outside.",
    ],
    importantConcepts: [
      "Ampère's law works only when symmetry makes B constant along the loop — infinite wires, solenoids, toroids; arbitrary circuits need Biot–Savart.",
      "Inside a solenoid the field is uniform and axial; outside it is nearly zero — the magnetic analogue of a parallel-plate capacitor's interior field.",
    ],
    examShortTricks: [
      "Choose the Amperian loop to match the symmetry: circle around a wire, rectangle threading a solenoid — loop shape IS the solution strategy.",
      "Enclosed current means the current PIERCING the loop surface — turns outside contribute nothing.",
    ],
    importantStatements: [
      "Ampère's circuital law states that the line integral of the magnetic field around any closed path equals μ₀ times the total current enclosed by the path.",
      "The magnetic field inside a long current-carrying solenoid is uniform, parallel to its axis, and equal to μ₀nI.",
    ],
  },
  "class-12/physics/magnetism/04-moving-coil-galvanometer": {
    formulas: [
      "Deflection torque: τ = NIAB (radial field keeps B ⊥ coil); equilibrium: NIAB = kθ",
      "Current sensitivity: θ/I = NAB/k (rad per amp); voltage sensitivity: θ/V = NAB/(kR_g)",
      "Conversion: ammeter shunt S = I_g·R_g/(I − I_g); voltmeter multiplier R = V/I_g − R_g",
    ],
    examples: [
      "Example: galvanometer 50 Ω, full-scale 1 mA → ammeter for 1 A: S = (10⁻³ × 50)/(1 − 10⁻³) ≈ 0.05 Ω (tiny, parallel).",
      "Example: same meter as 5 V voltmeter: R = 5/10⁻³ − 50 = 4950 Ω (huge, series).",
    ],
    importantConcepts: [
      "Radial pole pieces keep the coil plane parallel to B at all angles → torque constant with deflection → linear scale — the design feature that makes the scale uniform.",
      "Ammeter needs LOW shunt resistance (inserted in series, must not disturb the circuit); voltmeter needs HIGH multiplier (parallel connection) — opposite resistances for opposite jobs.",
    ],
    examShortTricks: [
      "Conversion formulas: shunt S = I_g R_g/(I − I_g); multiplier R = V/I_g − R_g — memorise both; every conversion question is one substitution.",
      "Sensitivity trade-off: increasing N raises sensitivity but also resistance — voltage sensitivity involves R_g in the denominator.",
    ],
    importantStatements: [
      "In a moving-coil galvanometer the deflecting torque NIAB is balanced by the restoring torque of the suspension, giving a deflection proportional to current.",
      "A galvanometer is converted into an ammeter by connecting a low shunt in parallel and into a voltmeter by connecting a high resistance in series.",
    ],
  },
  "class-12/physics/modern-physics-12/02-de-broglie-waves-12": {
    formulas: [
      "de Broglie: λ = h/p = h/mv = 12.27/√V Å for electrons accelerated through V volts",
      "Photon vs electron: photon λ = hc/E; electron λ = h/√(2meV)",
      "Wave nature verified by Davisson–Germer electron diffraction from nickel crystals",
    ],
    examples: [
      "Example: electron through 100 V: λ = 12.27/√100 ≈ 1.23 Å — matches atomic spacings, which is exactly why electron microscopes resolve atoms.",
      "Example: a cricket ball (0.15 kg at 30 m/s): λ = 6.63×10⁻³⁴/(0.15×30) ≈ 1.5×10⁻³⁴ m — unobservably small, hence no wave behaviour for cricket balls.",
    ],
    importantConcepts: [
      "Wave-particle duality is scale-dependent: λ becomes observable only for tiny masses — the de Broglie wavelength is the bridge between the two pictures.",
      "Electron microscopes beat light microscopes because 1 Å electron wavelengths are ~5000× shorter than visible light's 500 nm.",
    ],
    examShortTricks: [
      "Electron-voltage shortcut λ = 12.27/√V Å — compute mentally for 100 V (1.23 Å), 400 V (0.61 Å), 1 V (12.3 Å).",
      "Macroscopic-object questions: compute λ and note it is absurdly smaller than the object — that IS the full answer.",
    ],
    importantStatements: [
      "Matter waves assign every moving particle a wavelength inversely proportional to its momentum, λ = h/p.",
      "Electron diffraction experiments confirm the wave nature of matter by producing patterns identical in kind to X-ray diffraction.",
    ],
  },
  "class-12/physics/modern-physics-12/03-bohr-atom": {
    formulas: [
      "Bohr postulates: mvr = nh/2π; E_n = −13.6/n² eV (hydrogen); r_n = 0.529 n² Å",
      "Transition energy: hν = 13.6(1/n₁² − 1/n₂²) eV; Rydberg: 1/λ = R(1/n₁² − 1/n₂²), R = 1.097×10⁷ m⁻¹",
      "Series: Lyman → n=1 (UV), Balmer → n=2 (visible), Paschen → n=3 (IR)",
    ],
    examples: [
      "Example: Hα line (n=3→2): 1/λ = 1.097×10⁷(1/4 − 1/9) = 1.097×10⁷ × 5/36 → λ ≈ 656 nm — the red hydrogen line.",
      "Example: ionisation from ground state: 13.6 eV = 2.18×10⁻¹⁸ J — the energy to lift the electron to n = ∞.",
    ],
    importantConcepts: [
      "Bohr's quantisation mvr = nh/2π forces discrete orbits, which force discrete energies, which produce the observed LINE spectrum — the logical chain is the answer skeleton.",
      "Bohr's model fails for multi-electron atoms, fine structure, and violates the uncertainty principle — its successes (H spectrum, Rydberg constant) and failures are both examinable.",
    ],
    examShortTricks: [
      "Energy ladder: −13.6, −3.4, −1.51, −0.85 eV for n = 1..4 — transitions subtract these directly, no formula needed for common lines.",
      "Series identification by lower level: 1 → Lyman (UV), 2 → Balmer (visible), 3 → Paschen (IR) — three anchors cover all series questions.",
    ],
    importantStatements: [
      "Bohr postulated that electrons occupy stationary orbits of quantised angular momentum and radiate only when jumping between them.",
      "The hydrogen spectral series correspond to transitions ending on successively higher orbits, producing ultraviolet, visible and infrared lines.",
    ],
  },
  "class-12/physics/modern-physics-12/04-nucleus-binding-energy-12": {
    formulas: [
      "Binding energy: BE = Δm·931.5 MeV/u where Δm = (Zm_p + Nm_n) − M_nucleus",
      "BE per nucleon peaks ~8.8 MeV at Fe-56 — fusion releases energy below it, fission above it",
      "Radius: R = R₀A^(1/3), R₀ = 1.2 fm; nuclear density constant (~2.3×10¹⁷ kg/m³)",
    ],
    examples: [
      "Example: He-4: Δm = 2(1.0073) + 2(1.0087) − 4.0026 = 0.0294 u → BE = 27.3 MeV → 6.8 MeV/nucleon.",
      "Example: U-235 fission releases ~200 MeV per event — about 1 MeV/nucleon of the ~7.6 available.",
    ],
    importantConcepts: [
      "Mass defect is the energy that glued the nucleons: E = mc² at nuclear scale, 1 u ↔ 931.5 MeV — the conversion factor is the chapter's key number.",
      "The BE/nucleon curve explains BOTH energy sources: light nuclei climb toward iron by fusion; heavy nuclei descend toward iron by fission — iron is the ash of the universe.",
    ],
    examShortTricks: [
      "Mass-defect numericals: sum free nucleon masses, subtract nuclear mass, multiply by 931.5 — keep masses to 4 decimal places.",
      "Fusion-vs-fission logic: ask 'which direction moves BE/nucleon UP toward 8.8?' — that direction releases energy.",
    ],
    importantStatements: [
      "The binding energy of a nucleus equals the energy required to separate it into free nucleons, computed from the mass defect via E = mc².",
      "The variation of binding energy per nucleon with mass number explains why energy is released both by fusion of light nuclei and fission of heavy nuclei.",
    ],
  },
  "class-12/physics/modern-physics-12/05-semiconductors-devices": {
    formulas: [
      "Intrinsic carrier product: n_e·n_h = n_i²; extrinsic: n-type (donors, majority electrons), p-type (acceptors, majority holes)",
      "Diode: forward-biased below knee (~0.2 Ge, 0.7 Si V) → little current; above → exponential rise; reverse → small saturation current until breakdown",
      "Rectifier: half-wave conducts half cycles; full-wave (centre-tap) both halves; ripple frequency 50 Hz vs 100 Hz",
    ],
    examples: [
      "Example: silicon diode at 0.5 V forward → μA current; at 0.7 V → mA current — the knee makes diodes effective one-way valves.",
      "Example: full-wave rectifier with 50 Hz mains gives 100 Hz ripple — easier to smooth with a smaller filter capacitor.",
    ],
    importantConcepts: [
      "Doping creates majority carriers: pentavalent P in Si donates electrons (n-type); trivalent B accepts (p-type) — the junction's depletion region and barrier potential (~0.7 V) do all the rectifying work.",
      "Energy-band picture: conductors have overlapping bands, insulators wide gaps (~6 eV), semiconductors narrow gaps (~1 eV) — temperature excites carriers across the narrow gap, hence thermistors.",
    ],
    examShortTricks: [
      "Bias questions: forward reduces the depletion width (majority carriers flood across); reverse widens it — draw the depletion region, the answer follows.",
      "Rectifier comparison: full-wave gives double ripple frequency and uses both halves — two advantages, one mark each.",
    ],
    importantStatements: [
      "Semiconductors conduct between metals and insulators, their conductivity rising exponentially with temperature as carriers cross the narrow band gap.",
      "A p-n junction conducts current readily in forward bias and blocks it in reverse bias, forming the basis of rectification.",
    ],
  },
  "class-12/physics/ray-optics-12/01-mirrors-lenses": {
    formulas: [
      "Mirror: 1/f = 1/v + 1/u; lens: 1/f = 1/v − 1/u; magnification m = −v/u (mirror), m = v/u (lens)",
      "Power P = 1/f(m); lens-maker: 1/f = (n−1)(1/R₁ − 1/R₂); two lenses in contact: P = P₁ + P₂",
      "Sign convention: distances measured from pole, along incident light positive",
    ],
    examples: [
      "Example: object 30 cm from a +10 D (f = 10 cm) lens: 1/v = 1/10 − 1/30... v = 15 cm, m = 1.5 (enlarged, real, inverted).",
      "Example: concave mirror f = 20 cm, object at 30 cm: 1/v = 1/20 − 1/30... wait sign: 1/f = 1/v + 1/u with u = −30 → v = −60 cm → real image at 60 cm, m = −2.",
    ],
    importantConcepts: [
      "The mirror/lens equation pair differ by ONE sign because of reflection vs transmission — learn both with their magnification signs and half the ray-optics paper is done.",
      "Real images can be caught on screen (light actually converges); virtual cannot (rays only appear to diverge) — plane mirrors always give virtual, erect, same-size images.",
    ],
    examShortTricks: [
      "u is almost always negative (object in front) — substituting u = −30 with signs straight prevents the classic sign chaos.",
      "Magnification sign tells the image nature: negative = inverted/real (mirrors), positive = erect/virtual — one sign, full classification.",
    ],
    importantStatements: [
      "The mirror and lens equations relate object distance, image distance and focal length with sign conventions distinguishing real from virtual images.",
      "The power of a lens in dioptres is the reciprocal of its focal length in metres, and powers of thin lenses in contact add algebraically.",
    ],
  },
  "class-12/physics/ray-optics-12/02-optical-instruments": {
    formulas: [
      "Simple microscope: M = 1 + D/f (image at near point D = 25 cm) or M = D/f (relaxed eye)",
      "Compound microscope: M = (v₀/u₀)(1 + D/f_e) ≈ (L/f₀)(D/f_e) — product of two magnifications",
      "Telescope: M = f₀/f_e; length ≈ f₀ + f_e; resolving power ∝ D (aperture)",
    ],
    examples: [
      "Example: microscope f₀ = 1 cm, f_e = 2.5 cm, L = 20 cm: M ≈ (20/1)(25/2.5) = 200 — the standard numerical.",
      "Example: telescope f₀ = 150 cm, f_e = 5 cm → M = 30; tube length 155 cm.",
    ],
    importantConcepts: [
      "Microscope magnifies a NEAR object; telescope magnifies ANGLES of a distant object — their formulas share the eyepiece but differ in what is magnified.",
      "Large telescope aperture collects more light AND resolves finer detail (resolving power ∝ D) — the reason observatories chase mirror size, not magnification.",
    ],
    examShortTricks: [
      "Microscope formula M = (L/f₀)(D/f_e) — three given quantities, one product; check units are all in cm.",
      "Telescope questions give f₀ and f_e — M is their ratio, tube length their sum; two answers from two numbers.",
    ],
    importantStatements: [
      "A compound microscope produces an enlarged final virtual image through two successive magnifications by the objective and the eyepiece.",
      "The magnifying power of a telescope in normal adjustment is the ratio of the focal lengths of its objective and eyepiece.",
    ],
  },
  "class-12/physics/wave-optics-12/01-huygens-principle": {
    formulas: [
      "Huygens: every point on a wavefront is a source of secondary wavelets; the new wavefront is the envelope of these wavelets",
      "Snell from wavefronts: n₁ sin θ₁ = n₂ sin θ₂ (wavefront bends because v changes: v = c/n)",
      "Reflection and refraction both derive from the construction — including the prediction that light slows in denser media",
    ],
    examples: [
      "Example: light from air (n=1) to glass (n=1.5): θ₁ = 45° → sin θ₂ = sin45°/1.5 = 0.471 → θ₂ ≈ 28° — the ray bends toward the normal.",
      "Example: plane wavefront hitting a plane mirror at angle θ reflects at angle θ — the envelope construction shows the equality directly.",
    ],
    importantConcepts: [
      "Huygens' principle explains WHY laws hold geometrically: refraction bends toward the normal when light slows because the wavelet circle in the slower medium is smaller.",
      "Wavefront types: spherical (point source), cylindrical (line source), plane (far source) — identify the wavefront first, then construct.",
    ],
    examShortTricks: [
      "Derivation questions: draw incident and refracted wavefronts, mark vt₁ and vt₂, use the common hypotenuse to get sin θ₁/sin θ₂ = v₁/v₂ — the standard proof sequence.",
      "Connect Snell to speed: n = c/v, so bending toward the normal MEANS entering a slower medium — direction and speed are two sides of one fact.",
    ],
    importantStatements: [
      "Huygens' principle constructs each new wavefront as the envelope of secondary wavelets emanating from every point of the previous wavefront.",
      "The laws of reflection and refraction follow from the wavefront construction, with Snell's law expressing the ratio of wave speeds in the two media.",
    ],
  },
  "class-12/physics/wave-optics-12/02-young-double-slit": {
    formulas: [
      "Fringe width β = λD/d (D = slit-screen distance, d = slit separation)",
      "Bright: d sin θ = nλ; dark: d sin θ = (n + ½)λ",
      "In medium of refractive index n: β' = β/n; fringe count change when a mica sheet (t, n) covers a slit: shift = (n−1)tD/d",
    ],
    examples: [
      "Example: λ = 600 nm, D = 2 m, d = 1 mm: β = (6×10⁻⁷ × 2)/(10⁻³) = 1.2 mm — measurable with a millimetre scale.",
      "Example: inserting mica t = 2 μm, n = 1.5 → shift = 0.5 × 2×10⁻⁶ × 2/10⁻³ = 2×10⁻³ m = 2 mm sideways.",
    ],
    importantConcepts: [
      "Fringes come from PATH DIFFERENCE: bright where the difference is a whole number of wavelengths (constructive), dark at half-odd multiples — the entire pattern is geometry plus λ.",
      "All fringes have equal width in YDSE (unlike diffraction) and the pattern survives even when both slits are covered alternately — interference needs coherent sources, not continuous illumination.",
    ],
    examShortTricks: [
      "β = λD/d ratios: doubling D doubles β, doubling d halves it — ratio reasoning answers most MCQs without recomputation.",
      "Sheet-insertion shift: (μ − 1)tD/d — three factors to identify (μ−1, t, D/d) and one division.",
    ],
    importantStatements: [
      "Young's double-slit experiment demonstrates interference by dividing one wavefront into two coherent sources.",
      "The fringe spacing is proportional to the wavelength and the screen distance and inversely proportional to the slit separation.",
    ],
  },
  "class-12/physics/wave-optics-12/03-diffraction-polarization": {
    formulas: [
      "Single slit: minima at a sin θ = nλ; central maximum width = 2λD/a (double the others)",
      "Resolving limit (Rayleigh): θ_min = 1.22λ/D; Brewster's law: n = tan θ_p (polarising angle)",
      "Malus' law: I = I₀cos²θ (transmitted through analyser at angle θ)",
    ],
    examples: [
      "Example: slit a = 0.2 mm, λ = 500 nm, D = 1 m: central fringe width = 2λD/a = 5 mm — diffraction is easily visible for this geometry.",
      "Example: Brewster angle for glass (n = 1.5): θ_p = tan⁻¹(1.5) ≈ 56.3° — reflected light fully polarised there.",
    ],
    importantConcepts: [
      "Diffraction vs interference: diffraction fringes UNEQUAL width and rapidly falling intensity; YDSE fringes equal width — the visual difference is the exam discriminator.",
      "Polarisation proves light is a TRANSVERSE wave — longitudinal waves (sound) cannot be polarised; this argument is the classic theory question.",
    ],
    examShortTricks: [
      "Central diffraction maximum is TWICE the width of subsidiary maxima — the one number that answers most diffraction comparisons.",
      "Brewster: reflected ⊥ refracted at θ_p, tan θ_p = n — quote the perpendicularity, it is the physical content.",
    ],
    importantStatements: [
      "Diffraction is the bending of light around obstacles and edges, producing fringes whose widths decrease with increasing slit width.",
      "Polarisation of light demonstrates its transverse nature; reflected light is completely polarised at the Brewster angle.",
    ],
  },
  "class-12/physics/communication-systems/01-communication-elements": {
    formulas: [
      "Block chain: transmitter (transducer → modulator → antenna) → channel → receiver (antenna → demodulator → transducer)",
      "Bandwidth needs: speech ~3 kHz (300–3100 Hz), music ~15 kHz, TV video ~6 MHz; antenna size ≈ λ/4",
      "Modulation necessity: low-frequency audio cannot radiate efficiently — size λ/4 for 1 kHz is 75 km, for 1 MHz just 75 m",
    ],
    examples: [
      "Example: FM broadcast band 88–108 MHz → λ ≈ 3 m → quarter-wave antennas ~0.75 m — car radio whips.",
      "Example: AM radio channel spacing 10 kHz carries ~5 kHz audio; FM 200 kHz spacing carries 15 kHz stereo — why FM sounds better.",
    ],
    importantConcepts: [
      "Modulation solves two problems: antenna size (λ/4 shrinks from kilometres to metres at carrier frequency) and multiplexing (different stations on different carriers).",
      "Line-of-sight limits ground-wave/space-wave propagation: range d = √(2Rh) — taller antennas reach farther, why transmitters sit on hills.",
    ],
    examShortTricks: [
      "Antenna-size questions: λ/4 with λ = c/f — compute for the given frequency and compare to a building.",
      "Bandwidth matching: identify the signal type (speech/music/video) and quote its bandwidth from the memorised trio.",
    ],
    importantStatements: [
      "Communication systems consist of a transmitter that impresses information onto a carrier, a channel that carries it, and a receiver that recovers it.",
      "Audio signals must be modulated onto high-frequency carriers because efficient radiation requires antennas comparable in size to the wavelength.",
    ],
  },
};

export const ALIASES = {};
