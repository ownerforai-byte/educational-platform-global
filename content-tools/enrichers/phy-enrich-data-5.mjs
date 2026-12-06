// Physics enrichment — class-12 electrostatics, current electricity, magnetism, EMI, AC.

export const RECORDS = {
  "class-12/physics/electrostatics/01-coulomb-s-law-and-its-applications": {
    KP: [
      "Inverse square: F = kq₁q₂/r² — double the separation and the force quarters; the 1/r² is what makes field lines spread and potentials fall as 1/r.",
      "Like charges repel, unlike attract, along the line joining them — the force is central and pairwise; a third charge feels each pair independently.",
      "Superposition is a vector sum: add the force components, not the magnitudes — two 30°-off forces of 5 N each do not give 10 N.",
    ],
    SWAP: {
      formulas: {
        "F = k q₁q₂/r²": "Coulomb's law: F = kq₁q₂/r² with k = 9 × 10⁹ N·m²/C² — two 1 μC charges 3 cm apart push with 9 × 10⁹ × 10⁻¹²/9 × 10⁻⁴ = 10 N; static charges pack real forces.",
        "E = F/q": "E = F/q: field as force per unit positive test charge — 10 N on a 2 μC probe means E = 5 × 10⁶ N/C there; the field exists whether or not the probe is present.",
        "∮E·dA = Q/ε₀": "Gauss's law: ∮E·dA = Q_enc/ε₀ — a sphere around 1 μC gives E × 4πr² = 10⁻⁶/8.85 × 10⁻¹², E = 9 × 10⁵/r² N/C; symmetry turns the integral into algebra.",
        "V = kq/r": "Potential of a point charge: V = kq/r — 1 μC at 3 cm sits at 3 × 10⁵ V; scalars add algebraically, which is why potential problems are easier than field ones.",
      },
      importantNotes: {
        "Convert microcoulombs first.": "Convert microcoulombs first: 1 μC = 10⁻⁶ C enters the formula before squaring — (3 μC)² is 9 × 10⁻¹² C², and forgetting the conversion inflates the force by 10¹².",
      },
      examShortTricks: {
        "Double r, quarter F.": "Double r, quarter F: the inverse square in one line — r → 2r gives F/4; r → 3r gives F/9; quick ratio questions die here.",
      },
      specialNotes: {
        "k = 9.0 × 10^9.": "k = 1/4πε₀ = 9.0 × 10⁹ N·m²/C² — the Coulomb constant that encodes ε₀ = 8.85 × 10⁻¹² F/m; memorise k, derive ε₀ or vice versa.",
        "1 μC = 10^−6 C.": "Charge prefixes: 1 μC = 10⁻⁶ C, 1 nC = 10⁻⁹ C, 1 pC = 10⁻¹² C — electrostatics works in micro- and nanocoulombs; convert before every substitution.",
      },
      confusion: {
        "Superposition is a vector sum.": "Superposition is a vector sum, not arithmetic: two 5 N forces at 120° give 5 N resultant, not 10 N — resolve, add components, recombine; the angle between charges decides everything.",
      },
    },
  },
  "class-12/physics/electrostatics/01-coulombs-law": {
    SWAP: {
      importantNotes: {
        "Coulomb's law with ε₀; E = F/q.": "Coulomb's law in ε₀ form: F = q₁q₂/4πε₀r² with ε₀ = 8.85 × 10⁻¹² F/m; the field E = F/q reads the same law per unit charge — and a dipole in that field feels torque τ = pE sin θ, zero when p aligns with E.",
        "Dipole: torque pE sinθ.": "Dipole torque: τ = pE sin θ, maximum when the dipole sits perpendicular to the field (θ = 90°) and zero when aligned — p = q(2a) for charges ±q separated by 2a; the torque drives every dipole toward alignment, the molecular origin of dielectric behaviour.",
      },
    },
  },
  "class-12/physics/electrostatics/02-electric-field-intensity": {
    SWAP: {
      importantNotes: {
        "Coulomb's law with ε₀; E = F/q.": "Field intensity: E = F/q = kq_source/r² — 1 μC at 3 cm gives E = 10⁷ N/C; the field is the Coulomb force wearing a per-charge costume, and the dipole adds torque τ = pE sin θ on top.",
        "Dipole: torque pE sinθ.": "Dipole in a field: τ = pE sin θ with U = −pE cos θ — torque turns the dipole, potential energy is lowest when aligned; the two formulas together explain why polar molecules rotate and then settle.",
      },
      confusion: {
        "E is not the force. Force is qE.": "E is not the force: E = F/q is the field's own property (N/C), independent of any test charge; the force a charge q feels is F = qE — a −2 μC charge in a 5 × 10⁶ N/C field feels 10 N OPPOSITE the field.",
      },
    },
  },
  "class-12/physics/electrostatics/02-electric-field-and-electric-field-intensity-due-to-point-charges-line-charges-and-charged-sheets": {
    KP: [
      "A point charge's field falls as 1/r²: E = kq/r² — triple the distance, ninth the field; field lines radiate and thin out.",
      "A long line charge's field falls as 1/r: E = λ/2πε₀r — slower decay because each added distance ring still contributes; field lines radiate horizontally from the wire.",
      "An infinite sheet's field is uniform: E = σ/2ε₀, no distance dependence at all — the field lines are parallel and equally spaced, the geometry capacitors rely on.",
      "A conductor's surface field is σ/ε₀ (twice the sheet's) and zero inside — charges reside on the surface, the electrostatic shielding fact behind Faraday cages.",
    ],
    SWAP: {
      formulas: {
        "F = k q₁q₂/r²": "Point charge field: E = kq/r² — 1 μC at 3 cm gives 10⁷ N/C; the inverse square is the geometry of spreading field lines over a sphere.",
        "E = F/q": "E = F/q: the definition — force per unit positive charge, N/C or V/m; the field is real whether or not a probe is there to feel it.",
        "∮E·dA = Q/ε₀": "Gauss's law: ∮E·dA = Q_enc/ε₀ — the pillbox on an infinite sheet (σ = 2 μC/m²) gives 2EA = σA/ε₀ → E = 1.13 × 10⁵ N/C, uniform at every distance.",
        "V = kq/r": "Potential from the same charge: V = kq/r — 3 × 10⁵ V at 3 cm for 1 μC; potential is the scalar partner of the vector field, easier to add and easier to measure.",
      },
      importantNotes: {
        "Name the shape before the formula.": "Name the shape before the formula: point (1/r²), line (1/r), sheet (uniform) — three geometries, three decays; quoting kq/r² for a sheet is the exam's planted error.",
      },
      specialNotes: {
        "ε0 = 8.85 × 10^−12.": "ε₀ = 8.85 × 10⁻¹² C²/N·m² and k = 1/4πε₀ = 9.0 × 10⁹ N·m²/C² — the two constants of electrostatics; every formula contains exactly one of them.",
        "k = 1/(4 π ε0) = 9.0 × 10^9.": "k = 1/(4πε₀) = 9.0 × 10⁹ N·m²/C²: the Coulomb constant in its Gauss's-law costume — memorise both values and the unit conversions they encode.",
      },
      confusion: {
        "The sheet field is not k Q / r^2.": "The sheet field is not kQ/r²: an infinite sheet gives E = σ/2ε₀, uniform with distance — Gauss's law's pillbox, not Coulomb's inverse square; the difference is the whole point of the geometry.",
      },
    },
  },
  "class-12/physics/electrostatics/03-electric-potential": {
    KP: [
      "Potential is a scalar: V = kq/r adds algebraically — two +5 V contributions make 10 V, no angles needed; the field needed vectors, the potential does not.",
      "The zero of potential is conventional, usually at infinity — 'V = 3,000 V' means 3,000 V above infinity; only differences are physical.",
    ],
    SWAP: {
      importantNotes: {
        "V = kq/r; C = Q/V = ε₀A/d.": "The potential-capacitance pair: V = kq/r for a point charge, and C = Q/V = ε₀A/d for a parallel-plate capacitor — one formula per geometry; a 1 m² plate pair 1 mm apart holds C = 8.85 nF.",
        "U = ½CV²; combination rules.": "Capacitor energy and combinations: U = ½CV² with series 1/C = Σ1/Cᵢ and parallel C = ΣCᵢ (opposite to resistors) — two 2 μF in parallel make 4 μF; in series, 1 μF.",
      },
      confusion: {
        "Potential is not a vector.": "Potential is not a vector: V = kq/r adds as plain numbers — +3 kV and −1 kV give 2 kV with no angle; confusing it with field E (vector) is the topic's standard error.",
        "Work on an equipotential is zero.": "Work on an equipotential is zero: W = qΔV = q × 0 — moving a charge along a constant-V surface costs nothing, which is why field lines must cross equipotentials at 90°.",
      },
    },
  },
  "class-12/physics/electrostatics/03-electric-potential-and-potential-difference": {
    SWAP: {
      importantNotes: {
        "V = kq/r; C = Q/V = ε₀A/d.": "The potential chain: V = kq/r (point charge) → C = Q/V (capacitance defined) → ε₀A/d (parallel-plate value) — one topic, three formulas, all joules-per-coulomb at the root.",
        "U = ½CV²; combination rules.": "Capacitor energy: U = ½CV² = ½QV = Q²/2C with series 1/C = Σ1/Cᵢ and parallel C = ΣCᵢ — a 2 μF pair in series stores a quarter of what they store in parallel at the same V.",
      },
    },
  },
  "class-12/physics/electrostatics/04-capacitance": {
    KP: [
      "Capacitance is charge per volt: C = Q/V — a capacitor holding 10 μC at 5 V has C = 2 μF; the ratio is the geometry's property, not the charge's.",
      "A larger area raises C: C = ε₀A/d doubles when the plates double — more room for charge at the same voltage.",
      "A larger separation lowers C: halve d and C doubles — the field strengthens, the voltage for the same charge rises... C = ε₀A/d, so d in the denominator.",
      "A dielectric multiplies C by K: paper (K ≈ 3) triples a capacitor's capacitance — polar molecules align against the field, cutting the effective field inside.",
    ],
    SWAP: {
      formulas: {
        "Derivation result for Capacitance": "Parallel-plate derivation: E = σ/ε₀ between the plates gives V = Ed = Qd/ε₀A, so C = Q/V = ε₀A/d — the derivation is three lines and ends in the most-used capacitor formula.",
        "C = Q/V": "C = Q/V: 10 μC at 5 V means C = 2 μF — charge per volt, the definition; doubling V at fixed geometry doubles Q, leaving C unchanged.",
        "C = ε₀A/d": "Parallel-plate: C = ε₀A/d — 1 m² plates 1 mm apart give 8.85 nF; the ε₀ in the numerator says vacuum is a poor capacitor, hence dielectrics.",
        "U = ½CV²": "Stored energy: U = ½CV² — the ½ because the average voltage during charging is V/2; a 2 μF cap at 100 V holds 0.01 J.",
      },
      importantNotes: {
        "V = kq/r; C = Q/V = ε₀A/d.": "From potential to capacitance: V = kq/r is a point-charge potential, but C = Q/V = ε₀A/d belongs to the parallel-plate geometry — the two live in different geometries and must not be cross-applied.",
        "U = ½CV²; combination rules.": "Energy plus combination: U = ½CV² with series 1/C = Σ1/Cᵢ and parallel C = ΣCᵢ — series halves the capacitance of a pair but shares the voltage; parallel doubles it but shares the charge.",
      },
      universalFacts: {
        "Energy stored U = ½CV² = Q²/2C.": "U = ½CV² = Q²/2C: three forms, one energy — pick V-form when the battery stays connected, Q-form when it is disconnected; the dielectric-in-a-capacitor paradox resolves entirely by this choice.",
      },
    },
  },
  "class-12/physics/electrostatics/04-capacitance-and-capacitors-parallel-plate-series-and-parallel-combination": {
    KP: [
      "Stored energy U = ½CV² = Q²/2C: the V-form for a battery-connected capacitor, the Q-form for an isolated one — inserting a dielectric raises energy in the first case and lowers it in the second.",
    ],
    SWAP: {
      importantNotes: {
        "Wheatstone balance: P/Q = R/S.": "Capacitor combinations: series 1/C = Σ1/Cᵢ (same charge, voltages add) and parallel C = ΣCᵢ (same voltage, charges add) — the resistor rules with the fractions swapped; two 2 μF in series give 1 μF.",
      },
    },
  },
  "class-12/physics/electrostatics/05-dielectric-and-dielectric-constant": {
    KP: [
      "A dielectric is an insulator that polarises: its molecules align (or stretch) against the field, weakening the field inside by factor K.",
      "K is greater than 1 always: vacuum K = 1, air 1.0006, paper 3, water 80 — the larger K, the more the internal field is cancelled.",
      "It increases capacitance: C = KC₀ — a paper dielectric triples the capacitance; that is what 'dielectric' does in every capacitor datasheet.",
    ],
    SWAP: {
      practiceQuestions: {
        "What is K?": "What is K? — the dielectric constant: the ratio of the capacitance with the dielectric to the capacitance without it (C/C₀ = E₀/E); paper ≈ 3, water ≈ 80, vacuum = 1 by definition.",
      },
      formulas: {
        "C = K C_0": "C = KC₀: inserting a dielectric multiplies capacitance by K — a 2 μF air capacitor with paper (K = 3) becomes 6 μF; the plates' geometry never changed.",
        "F_medium = F_vacuum / K": "Force in a dielectric: F_medium = F_vacuum/K — two charges in water (K = 80) attract 80× less strongly; the polarised medium partially screens each charge from the other.",
      },
      importantNotes: {
        "K has no unit.": "K has no unit: it is a ratio of capacitances (or fields) — 1 for vacuum by definition, up to ~80 for water; quoting 'K = 3 farads' is instantly wrong.",
      },
      examShortTricks: {
        "C = K C_0.": "C = KC₀: the one-line dielectric effect — multiply the capacitance, divide the internal field (E = E₀/K), divide the force (F/K); three consequences, one multiplier.",
      },
      specialNotes: {
        "K = 1 for vacuum.": "K = 1 for vacuum by definition — the baseline every dielectric constant measures against; air at 1.0006 is nearly vacuum, which is why open-air capacitor problems skip K.",
      },
      universalFacts: {
        "C = K C_0": "C = KC₀ holds for ANY geometry: sphere, plate, coaxial — the dielectric multiplies whatever the vacuum capacitance was; the geometry formulas stay, only ε₀ → Kε₀.",
        "F_medium = F_vacuum / K": "F_medium = F_vacuum/K: the dielectric screens the interaction — charges in water (K = 80) interact 80× more weakly, the electrostatic reason polar solvents dissolve salts.",
      },
    },
  },
  "class-12/physics/electrostatics/05-dielectrics": {
    SWAP: {
      importantNotes: {
        "K raises capacitance K-fold.": "K raises capacitance K-fold: C = KC₀ — paper triples, water multiplies by 80; the inserted slab's polarised molecules weaken the internal field, letting more charge sit at the same voltage.",
      },
      confusion: {
        "E = E_0/K, not E_0 times K.": "E = E₀/K, not E₀ × K: the dielectric WEAKENS the internal field — K = 3 means E drops to a third; the field division and the capacitance multiplication are the same fact seen from two sides.",
      },
    },
  },
  "class-12/physics/electrostatics/06-energy-stored-in-a-capacitor": {
    KP: [
      "Energy is the work of charging: U = ½QV — the first coulomb enters free, the last against nearly full voltage; the average is half.",
      "The energy sits in the field: energy density u = ½ε₀E² — the space between the plates carries it, not the plates; a vacuum can hold energy, which is the field's reality certificate.",
    ],
    SWAP: {
      formulas: {
        "C = Q/V": "C = Q/V: the definition feeding every energy form — 2 μF at 100 V holds 200 μC.",
        "C = ε₀A/d": "C = ε₀A/d: the parallel-plate value — 1 m² plates 1 mm apart give 8.85 nF, the geometry behind every practical capacitor.",
        "U = ½CV²": "U = ½CV²: 2 μF at 100 V stores ½ × 2 × 10⁻⁶ × 10⁴ = 0.01 J — small energies, short times, high powers.",
      },
      examShortTricks: {
        "U = (1/2) C V^2.": "U = ½CV²: the ½ is compulsory — dropping it doubles the answer; the average voltage during charging is V/2 because the capacitor starts empty.",
        "Battery work is twice U.": "Battery work is twice U: the battery supplies QV = CV² while the capacitor stores ½CV² — the other half burns in the charging resistance; a 50 % efficiency that is a law, not a flaw.",
      },
      specialNotes: {
        "Energy density is (1/2) ε0 E^2.": "Energy density: u = ½ε₀E² in J/m³ — 1 MV/m field stores 4.4 J/m³; the formula proves energy lives in the FIELD, since it references neither the plates nor the charge.",
      },
      universalFacts: {
        "Energy stored U = ½CV² = Q²/2C.": "U = ½CV² = Q²/2C: three forms — fixed-V problems (battery connected) use the first, fixed-Q problems (battery removed) the last; the dielectric paradox in this topic is resolved by exactly this choice.",
      },
      confusion: {
        "The one-half is required.": "The one-half is required: U = ½CV², never CV² — the capacitor's voltage RISES from 0 during charging, so the work is the average (V/2) times the charge; the ½ is the rising-voltage story compressed.",
      },
    },
  },
  "class-12/physics/current-electricity/01-electric-current-drift-velocity-and-relaxation-time": {
    SWAP: {
      practice: {
        "Derive I = neAv_d.": "Derive I = neAv_d: in time Δt every electron within volume A·v_dΔt crosses the section — charge Q = (nAv_dΔt)e, so I = Q/Δt = neAv_d; quote copper's numbers (n = 8.5 × 10²⁸, A = 1 mm², I = 1 A) to get v_d ≈ 7 × 10⁻⁵ m/s.",
      },
      importantNotes: {
        "I = neAv_d; v_d = eEτ/m.": "The drift pair: I = neAv_d (current from carriers) and v_d = eEτ/m (drift from field and relaxation time τ) — copper's v_d for 1 A in 1 mm² is 7 × 10⁻⁵ m/s; the SIGNAL travels near c, the electrons crawl.",
      },
    },
  },
  "class-12/physics/current-electricity/01-electric-current-drift": {
    KP: [
      "Current is charge per unit time: I = Q/t — 1 A means 1 coulomb (6.24 × 10¹⁸ electrons) crossing per second.",
      "Drift speed is very small: v_d ≈ 10⁻⁴ m/s in copper at 1 A — the electrons stroll while the field's signal moves at near light speed; flipping a switch is signal, not electron delivery.",
      "The electric field sets the drift: v_d = eEτ/m — the field accelerates electrons between collisions, and the average over the relaxation time τ is the drift.",
    ],
    SWAP: {
      formulas: {
        "V = IR": "V = IR: 12 V across 4 Ω drives 3 A — the circuit-level law the drift picture underpins.",
        "P = IV = I²R = V²/R": "P = IV = I²R = V²/R: a 3 A current through 4 Ω dissipates 36 W — pick the form matching what the circuit holds constant.",
        "V_term = E − Ir": "Terminal voltage: V_term = E − Ir — a 12 V battery with r = 0.5 Ω delivering 3 A reads 10.5 V; the 'lost volts' heat the battery's innards.",
      },
      importantNotes: {
        "I = neAv_d; v_d = eEτ/m.": "Current from carriers: I = neAv_d with v_d = eEτ/m — 1 A in 1 mm² copper needs only 7 × 10⁻⁵ m/s of drift because n is astronomically large; the smallness of v_d is the exam's favourite surprise.",
      },
    },
  },
  "class-12/physics/current-electricity/02-ohm-s-law-and-its-limitations": {
    KP: [
      "A lamp curves as it heats: its filament's R grows with temperature, so the I–V plot bends away from the line — Ohm's law is a constant-temperature statement, and the filament refuses the constant.",
    ],
    SWAP: {
      formulas: {
        "V = IR": "V = IR at constant temperature: 12 V across 4 Ω gives 3 A — the law's domain is ohmic conductors at fixed temperature; the filament lamp is already an exception.",
        "P = IV = I²R = V²/R": "P = IV = I²R = V²/R: three power faces — a 12 V 3 A device dissipates 36 W whichever form you compute.",
        "V_term = E − Ir": "Terminal voltage: V_term = E − Ir — a 12 V battery with r = 0.5 Ω at 3 A delivers 10.5 V; the 1.5 V 'lost volts' warm the battery.",
      },
      specialNotes: {
        "The ohm is 1 V per ampere.": "The ohm is 1 V per ampere: R = 1 Ω means 1 A flows under 1 V — the definition that ties the unit to the law it names.",
      },
      confusion: {
        "Slope of I against V is 1/R.": "Slope of I against V is 1/R, not R: plotting I (y) vs V (x) gives slope 1/R — an I–V line of slope 2 means R = 0.5 Ω; reading the slope as R inverts every answer.",
        "A diode has no single resistance.": "A diode has no single resistance: its I–V curve is exponential in forward and blocking in reverse — V/I changes at every point, so 'the resistance of a diode' is meaningless without specifying the operating point.",
      },
    },
  },
  "class-12/physics/current-electricity/03-resistance-and-resistivity-temperature-dependence": {
    KP: [
      "Resistance depends on shape: R = ρL/A — a long thin wire resists more; resistivity ρ is the material's own property, geometry-free.",
      "Semiconductors usually decrease: heating a semiconductor frees more carriers, so R falls — opposite to metals, whose lattice scattering grows; the sign of α separates the two classes.",
    ],
    SWAP: {
      formulas: {
        "V = IR": "V = IR: 240 V through a 48 Ω heater draws 5 A — the working equation, valid while temperature stays fixed.",
        "P = IV = I²R = V²/R": "P = IV = I²R = V²/R: the heater dissipates 1,200 W — V²/R since the supply voltage is what the wall fixes.",
        "V_term = E − Ir": "Terminal voltage: V_term = E − Ir — a car battery (E = 12.6 V, r = 0.02 Ω) delivering 100 A sags to 10.6 V; the starter-motor dim is internal resistance made visible.",
      },
      examShortTricks: {
        "Long and thin: large R.": "Long and thin: large R — R = ρL/A doubles with length and doubles again when the area halves; fuse wires are thin to guarantee their R heats them first.",
      },
      confusion: {
        "Resistivity is not resistance.": "Resistivity is not resistance: ρ (Ω·m) is the material's fingerprint; R (Ω) is what geometry does to it — copper's ρ is 1.7 × 10⁻⁸ Ω·m whether the wire is 1 cm or 1 km, but the resistances differ a million-fold.",
        "α for a metal is positive.": "α for a metal is positive: heating a metal raises R (α ≈ +0.004/K for copper); a semiconductor's α is negative — the sign of α is the quickest material-class test in the chapter.",
      },
    },
  },
  "class-12/physics/current-electricity/03-resistors-combination": {
    SWAP: {
      importantNotes: {
        "Wheatstone balance: P/Q = R/S.": "Series and parallel in one line: R_series = ΣR (currents shared, voltages add) and 1/R_parallel = Σ1/R (voltages shared, currents add) — two 4 Ω in series make 8 Ω; in parallel, 2 Ω; the Wheatstone balance P/Q = R/S is the parallel rule dressed as a bridge.",
      },
    },
  },
  "class-12/physics/current-electricity/04-kirchhoffs-laws": {
    SWAP: {
      importantNotes: {
        "Systematic loop equations.": "Systematic loop equations: label every branch current with a direction, write ΣI = 0 at each junction and ΣE = ΣIR around each closed loop — consistency of sign matters more than the direction you guessed; a wrong guess just flips the sign of the answer.",
      },
    },
  },
  "class-12/physics/current-electricity/04-series-and-parallel-combination-of-resistors": {
    KP: [
      "Draw the current splits: at every junction, decide which branches share current (parallel) and which pass it whole (series) — the topology decision precedes any arithmetic.",
      "Then parallel: reduce parallel groups to one equivalent resistor, redraw, repeat — the staircase method turns any network into a single R in three or four redraws.",
    ],
    SWAP: {
      formulas: {
        "R_series = Σ R": "Series: R_series = ΣR — 2, 3 and 5 Ω in series make 10 Ω; the same current crosses each, so voltages divide in proportion to R.",
        "1/R_parallel = Σ (1/R)": "Parallel: 1/R_p = Σ(1/R) — two 4 Ω in parallel make 2 Ω (always less than the smallest branch); the same voltage spans each, so currents divide inversely to R.",
      },
      importantNotes: {
        "Name the group you are reducing.": "Name the group you are reducing: 'the 2-3 pair is in parallel, giving 1.2 Ω' — every redraw needs a sentence; unnamed reductions hide the error that the redraw would have exposed.",
      },
      examShortTricks: {
        "Redraw after every replacement.": "Redraw after every replacement: the fresh drawing shows the NEXT parallel/series group that was invisible in the old one — network reduction is a loop of solve-and-redraw, not one calculation.",
      },
      universalFacts: {
        "R_series = Σ R": "R_series = ΣR is always LARGER than the largest branch — adding resistance in series can only impede; the current has no alternative route.",
        "1/R_parallel = Σ (1/R)": "1/R_p = Σ(1/R) makes the equivalent SMALLER than the smallest branch — a parallel path can only help the current; two 4 Ω branches give 2 Ω.",
      },
    },
  },
  "class-12/physics/current-electricity/05-kirchhoff-s-laws-and-their-applications": {
    KP: [
      "Label every branch current with an arrow before writing anything: the arrows are guesses, and a wrong guess only flips a sign — an unlabeled branch guarantees a sign error.",
      "Solve the linear equations: junction rules give the count, loop rules give the equations; n unknowns need n independent equations, and the junction rules are not all independent.",
    ],
    SWAP: {
      formulas: {
        "Junction: I1 + I2 = I3": "Junction rule: I₁ + I₂ = I₃ — charge conservation at a node: what flows in equals what flows out; 3 A in from two branches must leave as 3 A in the third.",
        "Loop: Σ E = Σ IR": "Loop rule: ΣE = ΣIR — energy conservation around a closed path: battery lifts, resistors drop; traversing a resistor against the current ADDS +IR, with it subtracts.",
      },
      examShortTricks: {
        "Check in = out at the end.": "Check in = out at the end: after solving, verify every junction — a solution violating a junction rule hides an arithmetic slip; the check costs one line and catches half the errors.",
      },
      universalFacts: {
        "Junction: I1 + I2 = I3": "Junction rule I₁ + I₂ = I₃ is Kirchhoff's current law: charge has nowhere to pile up in a steady circuit — the conservation law that makes node analysis possible.",
        "Loop: Σ E = Σ IR": "Loop rule ΣE = ΣIR is Kirchhoff's voltage law: potential is single-valued, so any closed trip returns to the start's potential — the conservation law that makes mesh analysis possible.",
      },
    },
  },
  "class-12/physics/current-electricity/05-wheatstone-meter-bridge": {
    SWAP: {
      importantNotes: {
        "Sensitivity near the middle.": "Metre bridge sensitivity: the balance is most accurate near the 50 cm mark — contact-resistance errors divide by the balance length, so choose the known resistance to land the jockey mid-wire; at the ends, errors explode.",
      },
    },
  },
  "class-12/physics/current-electricity/06-electromotive-force-emf-internal-resistance-and-cells-in-combination": {
    KP: [
      "Emf is the open-circuit voltage: E is what the chemistry supplies; the terminal voltage V = E − Ir is what the circuit receives — a 12 V battery delivering 3 A through r = 0.5 Ω reads 10.5 V.",
      "Internal resistance lives inside the cell: r grows as the battery ages (electrolyte dries, plates sulphate) — the dimming headlights on cranking are r announcing itself.",
      "Series and parallel cells: series adds emfs and internal resistances (nE, nr); identical parallel cells keep E but divide r by n — the car battery is six lead-acid cells in series for 12 V.",
    ],
    SWAP: {
      formulas: {
        "V = IR": "V = IR: the load's law — what the external circuit sees and obeys.",
        "P = IV = I²R = V²/R": "P = IV = I²R = V²/R: the load dissipates; the battery's internal loss is separately I²r — a 3 A draw on r = 0.5 Ω wastes 4.5 W inside the cell.",
        "V_term = E − Ir": "V_term = E − Ir: the terminal voltage sags with current — 12 V emf, 0.5 Ω internal, 3 A drawn: 10.5 V at the terminals; open circuit (I = 0) restores the full 12 V.",
      },
      specialNotes: {
        "On open circuit, I = 0 and V = E.": "On open circuit, I = 0 and V = E: the voltmeter across an unused battery reads the emf exactly, because no current means no internal drop — the standard way to measure E before any loading.",
      },
      confusion: {
        "Lost volts are I r, not I R.": "Lost volts are Ir, not IR: the internal drop belongs to the cell's r; IR is the useful voltage across the LOAD — 3 A through r = 0.5 Ω loses 1.5 V inside while the 3.5 Ω load receives 10.5 V.",
      },
    },
  },
  "class-12/physics/current-electricity/06-potentiometer": {
    KP: [
      "ε ratio = length ratio at null: ε₁/ε₂ = l₁/l₂ — the potentiometer compares emfs without drawing current from either, which is why it beats a voltmeter for accuracy.",
    ],
    SWAP: {
      importantNotes: {
        "ε ratio = length ratio at null.": "Potentiometer comparison: at null, ε₁/ε₂ = l₁/l₂ — the balance lengths ARE the emf ratio; no current flows through the cell at balance, so internal resistance cannot corrupt the reading.",
      },
      confusion: {
        "k cancels in a comparison.": "k cancels in a comparison: the potential gradient k depends on the driver current, but ε₁/ε₂ = l₁/l₂ needs only the ratio of balance lengths — k's instability between measurements does not matter, only its stability DURING one.",
      },
    },
  },
  "class-12/physics/current-electricity/07-wheatstone-bridge-and-meter-bridge": {
    KP: [
      "Same balance idea: the Wheatstone bridge and metre bridge both detect P/Q = R/S by a null — no current through the galvanometer means the ratios match.",
      "The metre wire replaces two arms: the 100 cm wire's two segments ARE R and S, so the balance point's position reads the ratio directly — X = R·l/(100 − l).",
      "A centre balance is preferred: sensitivity peaks when the null sits near 50 cm, where a 1 cm jockey shift still moves the galvanometer visibly.",
    ],
    SWAP: {
      practiceQuestions: {
        "Write P/Q = R/S.": "Write P/Q = R/S and mean it: the balance condition holds ONLY at null (galvanometer reads zero) — away from balance the ratios are unequal and the equation is false; state the condition with the equation.",
      },
      formulas: {
        "P/Q = R/S": "Balance condition: P/Q = R/S — for the metre bridge, R/S = l/(100 − l), so an unknown X in the right gap with known R in the left gives X = R(100 − l)/l.",
      },
      importantNotes: {
        "Report X in ohms.": "Report X in ohms: X = R(100 − l)/l with R = 2 Ω and balance at 40 cm gives X = 3 Ω — quote the unit; a bare '3' in a bridge report is a number, not a resistance.",
      },
      examShortTricks: {
        "Near 50 cm is the accurate region.": "Near 50 cm is the accurate region: contact and end errors shrink relative to the balance length — choose the known resistor so the null lands mid-wire; balances at 5 cm or 95 cm are systematically unreliable.",
      },
      universalFacts: {
        "P/Q = R/S": "P/Q = R/S at balance is geometry-independent: it holds for the Wheatstone box, the metre bridge and the post-office box alike — one condition, three instruments.",
      },
      confusion: {
        "P/Q = R/S only at balance.": "P/Q = R/S only at balance: away from the null point the bridge carries galvanometer current and the ratio equation is simply false — quoting it without the null condition is the topic's standard trap.",
        "The wire is not the unknown.": "The wire is not the unknown: the 100 cm wire provides two ratio arms; the unknown sits in a GAP — confusing the wire's resistance with X confuses the map with the destination.",
      },
    },
  },
  "class-12/physics/current-electricity/08-potentiometer-and-its-applications": {
    KP: [
      "Compare emfs: ε₁/ε₂ = l₁/l₂ at null — no current drawn from either cell, so internal resistance cannot distort the comparison.",
      "Measure internal resistance: r = R(l₁ − l₂)/l₂ from the balance lengths with the switch open (l₁) and closed (l₂) — the drop l₁ − l₂ is the internal loss made visible.",
      "Sensitivity is a small k: potential gradient k = V_driver/L — a smaller k (longer wire, lower drive) resolves smaller emf differences; the thermocouple's microvolts need it.",
    ],
    SWAP: {
      formulas: {
        "r = R (l1 − l2)/l2": "Internal resistance: r = R(l₁ − l₂)/l₂ — open-circuit balance 150 cm, loaded balance 120 cm with R = 4 Ω gives r = 4 × 30/120 = 1 Ω; the lengths do the measurement, no ammeter needed.",
      },
      importantNotes: {
        "Polarity must oppose.": "Polarity must oppose: the cell under test and the driver must oppose each other along the wire for a null to exist — same-sign polarity gives no balance point anywhere on the wire.",
      },
      examShortTricks: {
        "r = R (l1 − l2)/l2.": "r = R(l₁ − l₂)/l₂: one formula turns two balance lengths into the internal resistance — quote the open/closed distinction and the formula carries the marks.",
      },
      specialNotes: {
        "A thermocouple needs a small k.": "A thermocouple needs a small k: its emf is microvolts, so the potentiometer's gradient must be correspondingly tiny (long wire, small driver current) — sensitivity is k's smallness.",
      },
      universalFacts: {
        "r = R (l1 − l2)/l2": "r = R(l₁ − l₂)/l₂ follows from two null conditions: E = kl₁ (open) and E − IR = kl₂ (closed) — subtract and solve; the potentiometer measures what a voltmeter cannot see.",
      },
    },
  },
};

export const ALIASES = {};
