// Physics enrichment — importantConcepts label arrays, round 2.

export const RECORDS = {
  "class-11/physics/capacitor/03-energy-charged-capacitor": {
    SWAP: {
      importantNotes: {
        "Do not skip the unit conversion.": "Do not skip the unit conversion: μF → F (×10⁻⁶) before U = ½CV² — 100 μF at 20 V is ½ × 10⁻⁴ × 400 = 0.02 J; skipping the conversion claims 40,000 J from a camera capacitor.",
      },
    },
  },
  "class-11/physics/gravitation/04-variation-g-altitude-depth": {
    SWAP: {
      examples: {
        "d = R: g' = 0.": "At depth d = R (Earth's centre): g' = g(1 − R/R) = 0 — the shell theorem cancels every pull; a body at the exact centre is weightless though surrounded by the whole planet's mass.",
      },
    },
  },
  "class-11/physics/gravitation/04-variation-of-g-due-to-altitude-and-depth": {
    SWAP: {
      importantConcepts: {
        "g is maximum at Earth's surface.": "g is maximum at Earth's surface: altitude reduces it by (R/(R+h))² (inverse square), depth reduces it linearly by (1 − d/R) — two curves peaking together at sea level. Example: h = R gives g/4 = 2.45 m/s²; d = R/2 gives g/2 = 4.9 m/s²; d = R gives zero.",
      },
      keyPoints: [
        "g is maximum at the surface: upward it falls as the inverse square of distance from the CENTRE; downward it falls linearly because the shell theorem strips the mass above.",
      ],
    },
  },
  "class-11/physics/heat-and-temperature/temperature-scales": {
    SWAP: {
      formulas: {
        "Conversion formulas:": "Conversion formulas — K = °C + 273.15, °F = (9/5)°C + 32, °C = (°F − 32) × 5/9: a 37 °C body is 310.15 K and 98.6 °F; gas-law and radiation problems accept kelvin only.",
      },
    },
  },
  "class-11/physics/mechanics/dimensions": {
    SWAP: {
      universalFacts: {
        "Only like dimensions may be added.": "Only like dimensions may be added: [v] = LT⁻¹ and [F] = MLT⁻² cannot share a sum — the homogeneity principle that makes dimensional checking a valid test of any equation.",
      },
      examNotes: {
        "Check x=vt+(1/2)at² dimensionally.": "Check x = vt + ½at² dimensionally: [vt] = LT⁻¹·T = L and [at²] = LT⁻²·T² = L — both terms match [x]; the ½ is dimensionless and beyond the test's reach.",
      },
    },
  },
  "class-11/physics/mechanics/physical-quantity": {
    SWAP: {
      universalFacts: {
        "A measurement needs a unit.": "A measurement needs a unit: 5 alone is a number; 5 m, 5 s and 5 N are three different physical quantities — the unit carries both the kind and the scale.",
      },
    },
  },
  "class-11/physics/physical-quantities/01-physical-quantities-fundamental-and-derived": {
    C: [
      "Base quantity — one of the seven independently defined pillars of SI: length (m), mass (kg), time (s), current (A), temperature (K), amount of substance (mol), luminous intensity (cd). Example: the metre is defined by fixing c = 299,792,458 m/s and the second via caesium transitions — two base units already locked to constants of nature.",
      "Derived quantity — built from base quantities by definition equations: speed (m/s), force (kg·m/s² = N), energy (kg·m²/s² = J), pressure (N/m² = Pa). Example: density = mass/volume gives kg/m³ — water's 1,000 kg/m³ is a derived quantity carrying no hidden constants.",
      "SI unit — the agreed unit of each quantity, base or derived: N, J, W, Pa, Hz — all traceable to the seven bases. Example: 1 W = 1 J/s = 1 kg·m²/s³; every SI unit unfolds into base units, which is the machinery behind dimensional checking.",
      "Prefix — decimal multipliers on units: milli (10⁻³), centi (10⁻²), kilo (10³), mega (10⁶), giga (10⁹), nano (10⁻⁹), pico (10⁻¹²). Example: 470 nF capacitors and 2.4 GHz processors sit eleven orders apart on the same prefix ladder — fluency in prefixes is half of practical units work.",
    ],
    SWAP: {
      universalFacts: {
        "Speed unit = m/s": "Speed's unit is m/s: distance (m) over time (s) — read the defining equation aloud and the unit writes itself; the same recipe gives N = kg·m/s² and J = N·m.",
      },
    },
  },
  "class-11/physics/physical-quantities/02-dimensions-and-dimensional-formula": {
    C: [
      "Dimensional formula — the quantity expressed in powers of base dimensions M, L, T (and A, K for electricity/heat): [v] = LT⁻¹, [F] = MLT⁻², [Energy] = ML²T⁻². Example: pressure P = F/A gives ML⁻¹T⁻² — the pascal's anatomy in three symbols.",
      "Homogeneity — every term of a valid equation carries identical dimensions: only like can add or equate. Example: x = vt + ½at² passes (both terms L); v = u + at² fails instantly (L/T against L) — the check that kills wrong formulas in one line.",
      "Dimensionless argument — trigonometric, exponential and logarithmic functions must take pure numbers: sin θ, e^x, ln t demand dimensionless inputs. Example: v = v₀e^(−t/RC) works because t/RC is dimensionless; v = v₀e^(−t) is dimensionally meaningless.",
      "M, L, T conventions — mass, length and time are the mechanics trio: every mechanical quantity reduces to them. Example: [Power] = ML²T⁻³ (from W/t), [Pressure] = ML⁻¹T⁻² — two lines from the trio and the whole mechanics table follows.",
    ],
    SWAP: {
      universalFacts: {
        "[v] = [L T^-1]": "[v] = LT⁻¹ and [F] = MLT⁻²: two memorised formulas from which velocity, acceleration, force, energy and power all derive — the minimal memorisation set of dimensional analysis.",
      },
    },
  },
  "class-11/physics/physical-quantities/03-uses-and-limitations-of-dimensional-analysis": {
    C: [
      "Checking equations — homogeneity test: every term must share dimensions, or the equation is wrong. Example: T = 2π√(l/g) survives ([√(L/LT⁻²)] = T); T = 2π√(l/g²) fails immediately — a free mark per question.",
      "Finding a dependence — assume Q ∝ xᵃyᵇ and solve for exponents dimensionally: the pendulum gives T ∝ √(l/g) with mass absent. Example: setting [T] = [l]ᵃ[g]ᵇ gives a = ½, b = −½; the constant 2π stays invisible, the dependence does not.",
      "Dimensionless constant — the blind spot: numerical factors (½, 2π), additive constants and trig functions never appear in dimensions. Example: s = ut + ½at² and s = ut + at² are dimensionally identical — the experiment, not the dimensions, picks the ½.",
      "Too many variables — when unknowns outnumber independent dimension equations, the method stalls: three exponents, two equations (M, L, T) leave one free. Example: drag force F ∝ ρᵃvᵇrᶜ has three unknowns in three dimensions but one equation degenerates — a full derivation needs the constant from experiment.",
    ],
    KP: [
      "Convert a unit by dimensions: 1 N = 10⁵ dyne because MLT⁻² in cgs is g·cm/s² — the factor 10⁵ follows from the base-unit ratios alone.",
      "Check an equation before trusting it: one line of dimensional homogeneity filters half the wrong formulas the syllabus could throw at you.",
    ],
  },
  "class-11/physics/physical-quantities/04-precision-accuracy-significant-figures": {
    C: [
      "Accuracy — closeness to the TRUE value: a balance calibrated wrong gives consistently wrong readings (precise, inaccurate). Example: three masses reading 101.2, 101.3, 101.1 g for a true 100 g are precise to 0.1 g but inaccurate by 1.2 g — the distinction the definitions encode.",
      "Precision — closeness among REPEATED readings: small scatter means high precision, regardless of truth. Example: a stopwatch read to 0.01 s is more precise than one read to 0.1 s, even if its button lag biases every timing.",
      "Significant figures — the digits that carry meaning: 2.50 has three (trailing zero after decimal counts), 0.025 has two, 250 is ambiguous (write 2.5 × 10²). Example: 1.20 × 10³ m has three s.f. — the exponent notation makes the precision explicit where '1200' hides it.",
      "Rounding — half-up (or half-to-even, stated once) applied at the FINAL step: 8.764 × 2.1 = 18.4044 → 2 s.f. → 18. Example: rounding mid-calculation (8.764→8.8 first) can move the last digit; carry full precision, round once, state the rule used.",
    ],
  },
  "class-11/physics/physical-quantities/05-errors-measurement-scientific-notation-order-of-magnitude": {
    C: [
      "Systematic error — a constant shift affecting every reading identically: zero error, calibration bias, reaction-time bias. Example: a micrometer closing on 0.02 mm biases every wire diameter by +0.02 mm — subtract it first; averaging cannot touch it.",
      "Random error — unpredictable scatter in both directions: parallax jitter, fluctuating friction, thermal noise. Example: three timings 2.31, 2.33, 2.29 s scatter ±0.02 s around 2.31 — averaging halves the random error but leaves systematic error untouched.",
      "Relative error — Δx/x, the error scaled by the value: the fair comparator. Example: 0.01 s on 2.31 s is 0.4 %; the same 0.01 s on 0.1 s is 10 % — absolute error alone cannot rank the measurements.",
      "Order of magnitude — the nearest power of ten: 3 × 10⁻³ m is order 10⁻³; 6.4 × 10⁶ m is order 10⁷. Example: a computed atomic radius of 10⁻³ m is wrong by eight orders — the sanity check that catches calculator slips before the marker does.",
    ],
    SWAP: {
      universalFacts: {
        "Absolute error Δx": "Absolute error Δx = mean of |xᵢ − x̄|, and relative error = Δx/x — the first is in units, the second is dimensionless; products and quotients ADD the relative errors.",
        "Relative error = Δx / x": "Relative error Δx/x propagates: for y = x², Δy/y = 2Δx/x — a 1 % radius error becomes 2 % in area and 3 % in volume; powers multiply relative error by the exponent.",
      },
    },
  },
  "class-11/physics/quantity-of-heat/04-heat-capacity-thermal-capacity": {
    SWAP: {
      universalFacts: {
        "(what he called ~|~ quantity of heat ~|~ ) is different from": "Black's 'quantity of heat' (heat capacity C′ = Q/Δθ for the whole body) differs from specific heat (c = C′/m per unit mass) — a 2 kg block: C′ = 770 J/K, c = 385 J/kg·K; the historical terms survive as the two sides of C′ = mc.",
      },
    },
  },
  "class-12/physics/alternating-current/01-ac-voltage-resistor-inductor-capacitor": {
    SWAP: {
      importantNotes: {
        "X_L = ωL, X_C = 1/ωC; Z and phase.": "Reactances and impedance: X_L = ωL rises with frequency, X_C = 1/ωC falls — Z = √(R² + (X_L − X_C)²) with phase tan φ = (X_L − X_C)/R; the frequency dependence is what makes the circuit tunable.",
        "Resonance frequency 1/2π√(LC).": "Resonance: f_r = 1/2π√(LC) — where X_L = X_C, Z collapses to R and the current peaks; L = 2 H, C = 8 μF gives ≈ 40 Hz.",
      },
    },
  },
  "class-12/physics/alternating-current/03-lcr-series-circuit-and-power-factor": {
    C: [
      "Power factor — cos φ = R/Z: the fraction of apparent power doing real work; industries pay penalties below ~0.9. Example: R = 30 Ω, Z = 50 Ω gives cos φ = 0.6 — 40 % of the current's effort is reactive shuttling that heats nothing.",
      "Average power — P = V_rms I_rms cos φ: the meter-recorded power; dropping cos φ overstates the bill. Example: 220 V, 4.4 A, cos φ = 0.6 gives 580 W real against 968 W apparent — the difference sloshes between source and reactance each cycle.",
      "Resonance at cos φ = 1 — X_L = X_C leaves pure R: V and I in step, maximum real power. Example: at resonance the 220 V supply delivers its full V²/R to the resistor; below or above, the phase angle steals part of it.",
      "Lagging and leading — inductive circuits draw lagging current (φ > 0), capacitive leading (φ < 0): the sign of (X_L − X_C) decides. Example: motors (inductive) drag factory power factors down; capacitor banks are installed specifically to push cos φ back toward 1.",
    ],
    SWAP: {
      importantNotes: {
        "Do not drop cosφ.": "Do not drop cos φ: P = V_rms I_rms cos φ — the cos φ is the difference between apparent power (VI) and billed power; dropping it claims 968 W from a circuit that actually uses 580 W.",
      },
    },
  },
  "class-12/physics/alternating-current/04-transformer-principle-types-and-losses": {
    C: [
      "Turns ratio — V_s/V_p = N_s/N_p: the voltage transforms with the turn count, current inversely. Example: 100:1,000 turns steps 220 V to 2,200 V while dividing the current by 10 — P = VI conserved (minus losses).",
      "Copper loss — I²R heating in the windings: thick copper wire minimises it. Example: doubling the winding's cross-section halves its resistance and quarters the copper loss at the same current — the reason high-current transformer secondaries use bus bars.",
      "Core loss — eddy currents (heating from induced circulating currents, cured by laminated cores) and hysteresis (magnetisation cycling, cured by soft iron). Example: laminating the core into 0.5 mm insulated sheets breaks each eddy's loop, cutting the loss roughly as the square of sheet thickness.",
      "Efficiency — η = P_out/P_in, typically 95–99 % for power transformers. Example: a 100 kVA unit at 97 % wastes 3 kW as heat — the oil circulation exists to carry exactly this loss away.",
    ],
  },
  "class-12/physics/communication-systems/03-bandwidth-and-propagation-of-electromagnetic-waves": {
    C: [
      "Bandwidth — the frequency span a signal or channel occupies: AM audio needs 2f_m (10 kHz for 5 kHz audio); FM needs ~200 kHz per channel. Example: the AM band 540–1,700 kHz hosts ~116 stations at 10 kHz spacing; the FM band 88–108 MHz hosts ~100 at 200 kHz — bandwidth is the shared resource.",
      "Ground wave — propagation along the Earth's surface: works below ~2 MHz, attenuated by ground conductivity; the AM broadcast mode. Example: a 1,000 kHz station covers a few hundred km by ground wave — beyond that the Earth's absorption wins.",
      "Sky wave — reflection off the ionosphere (60–400 km up): works for 3–30 MHz (shortwave); the ionosphere's electron density reflects below the critical frequency. Example: a 15 MHz signal hops Kathmandu-to-Europe in two skips of ~3,000 km each — the ionosphere as a natural mirror.",
      "Space wave — line-of-sight propagation above ~30 MHz: the ionosphere is transparent there, so the wave travels straight; horizon d = √(2hR). Example: a 100 m TV tower reaches ~36 km; beyond that, satellites or repeater towers must relay.",
    ],
  },
  "class-12/physics/current-electricity/01-electric-current-drift": {
    SWAP: {
      practice: {
        "Derive I = neAv_d.": "Derive I = neAv_d: electrons drifting at v_d cross area A in time Δt from a cylinder of volume Av_dΔt — charge Q = ne·Av_dΔt, so I = Q/Δt = neAv_d; copper's numbers (n = 8.5 × 10²⁸ /m³, A = 1 mm², I = 1 A) give v_d ≈ 7 × 10⁻⁵ m/s.",
      },
    },
  },
  "class-12/physics/current-electricity/02-ohm-s-law-and-its-limitations": {
    C: [
      "Ohmic metal — a conductor obeying V = IR at constant temperature: straight I–V line through the origin. Example: manganin wire holds R constant across the lab's voltage range — the calibration standard because its α ≈ 0.",
      "Constant temperature — Ohm's law's hidden condition: resistance depends on temperature, so the law holds only while T stays fixed. Example: the same copper wire reads different R in ice water and boiling water — the law never said otherwise.",
      "Filament curve — a lamp's I–V bends: R grows as the filament heats (α > 0), so the plot flattens at high V. Example: a '100 W, 220 V' bulb measures only ~10 Ω cold and 484 Ω hot — inrush current on switch-on is why bulbs fail at the moment of lighting.",
      "Diode — the extreme non-ohmic case: conducts exponentially above ~0.7 V forward, blocks in reverse — V/I varies at every point, so a single R is meaningless. Example: the diode curve's one-sidedness is what turns AC into DC in every rectifier.",
    ],
  },
  "class-12/physics/current-electricity/03-resistance-and-resistivity-temperature-dependence": {
    C: [
      "Resistivity — the material's own opposition, ρ in Ω·m: copper 1.7 × 10⁻⁸, nichrome 10⁻⁶, glass 10¹⁰ — fifteen orders of span. Example: ρ is the same for a hair-thin or hose-thick copper wire; only R = ρL/A changes with geometry.",
      "Temperature coefficient — α in R = R₀(1 + αΔT): copper +0.004/K, nichrome +0.0004/K, semiconductors negative. Example: a copper coil warming 50 K raises R by 20 % — motor windings run hotter and draw more than their cold rating suggests.",
      "Metal scattering — heating increases lattice vibrations, scattering electrons more often: mobility falls, R rises. Example: the free-electron picture explains α > 0 directly — more thermal jitter means shorter mean free path τ, so R = m/(ne²τ) grows.",
      "Semiconductor contrast — heating frees MORE carriers (exponentially), overwhelming the mobility loss: R falls. Example: silicon's carrier density doubles every ~10 K near room temperature — the negative α that makes thermistors into thermometers.",
    ],
  },
  "class-12/physics/current-electricity/04-series-and-parallel-combination-of-resistors": {
    C: [
      "Network reduction — collapse series and parallel groups step by step, redrawing after each: the staircase method. Example: 6 Ω and 3 Ω in parallel (2 Ω) in series with 4 Ω gives 6 Ω total — two redraws, one answer.",
      "Branch current — in parallel, current divides inversely to resistance: I₁/I₂ = R₂/R₁. Example: 3 A entering 2 Ω and 4 Ω in parallel splits 2 A and 1 A — the smaller branch takes more, which is why shunts are low-R.",
      "Power sum — total power equals the sum over branches: P_total = ΣI²R; series shares current, parallel shares voltage. Example: 2 Ω and 4 Ω in series across 12 V dissipate 8 W and 16 W — the bigger resistor burns brighter in series; in parallel the roles reverse.",
      "Short and open — a shorted branch (R = 0) carries ALL the parallel current; an open branch (R = ∞) carries none. Example: a shorted 4 Ω beside a 2 Ω leaves the 2 Ω idle — the circuit's current takes the zero-resistance path exclusively.",
    ],
  },
  "class-12/physics/current-electricity/05-kirchhoff-s-laws-and-their-applications": {
    C: [
      "Branch labelling — assign a current (with arrow) to every branch before writing any equation: guesses are free, sign discipline is not. Example: three branches meeting at a node get I₁, I₂, I₃ with directions chosen; a wrong direction only flips the answer's sign, an unlabelled branch guarantees confusion.",
      "Shared resistor — a resistor between two meshes carries the DIFFERENCE of the mesh currents: mesh analysis's bookkeeping rule. Example: the middle 2 Ω in a two-loop circuit sees (I₁ − I₂) through it — write the loop equations with this difference, not either current alone.",
      "Balanced bridge — when P/Q = R/S the galvanometer branch carries zero current and can be ignored: the bridge collapses to simple series-parallel. Example: a balanced Wheatstone's central 10 Ω does nothing — remove it and the network reduces to two series pairs in parallel.",
      "Power check — after solving, verify ΣP_delivered = ΣP_dissipated: the energy audit that catches sign slips. Example: batteries' ΣEI should equal the resistors' ΣI²R within rounding — a 5 % mismatch means a loop equation was mis-signed.",
    ],
  },
  "class-12/physics/current-electricity/06-electromotive-force-emf-internal-resistance-and-cells-in-combination": {
    C: [
      "Emf — the open-circuit potential difference the cell's chemistry provides: E is the work per unit charge INSIDE the source. Example: a 12 V lead-acid cell's emf comes from the Pb/PbO₂/H₂SO₄ chemistry; the voltmeter on an unused battery reads it directly.",
      "Internal resistance — the electrolyte and plates' own opposition r: the terminal voltage sags as V = E − Ir. Example: a 12.6 V car battery with r = 0.02 Ω delivering 100 A cranking current sags to 10.6 V — the dimming headlights are r made visible.",
      "Terminal voltage — what the external circuit receives: V = E − Ir, equal to E only at I = 0. Example: charging a battery REVERSES the sign (V = E + Ir) — the charger must push above emf, which is why charging voltage exceeds rated voltage.",
      "Series and parallel cells — n identical cells in series give nE and nr; in parallel give E and r/n. Example: six 2 V cells in series make the 12 V car battery (r = 6r_cell); two in parallel keep 2 V but halve the internal drop under load — capacity, not voltage, is parallel's gift.",
    ],
  },
  "class-12/physics/current-electricity/07-wheatstone-bridge-and-meter-bridge": {
    C: [
      "Ratio arms — the bridge's two known arms set the ratio P/Q: the comparison is ratiometric, so the known's absolute accuracy matters less than its stability. Example: choosing P = Q makes the null sit at the mid-wire, the most sensitive configuration.",
      "Central balance — the null point's position IS the measurement: X = R(100 − l)/l for the metre bridge. Example: balance at 40 cm with R = 2 Ω gives X = 3 Ω; the jockey taps along the wire until the galvanometer stays silent.",
      "Key order — close the battery key FIRST, the galvanometer key AFTER: the inductive kick on first contact would throw the needle. Example: the standard operating sequence protects the galvanometer — reversing it risks a full-scale slam every time the circuit closes.",
      "Unknown in one gap — the unknown X sits in the RIGHT gap with known R in the left: the balance then reads X directly as R(100 − l)/l. Example: swapping the gaps inverts the formula (X = R·l/(100 − l)) — the geometry decides which end of the wire is which.",
    ],
  },
  "class-12/physics/current-electricity/08-potentiometer-and-its-applications": {
    C: [
      "Internal resistance measurement — r = R(l₁ − l₂)/l₂ from two balance lengths: open circuit (l₁ ∝ E) and loaded (l₂ ∝ terminal V). Example: 150 cm open, 120 cm loaded with R = 4 Ω gives r = 4 × 30/120 = 1 Ω — no ammeter, no voltmeter loading error.",
      "Standard cell — a Weston cell's stable 1.0186 V calibrates the potentiometer's gradient k: the reference every comparison inherits. Example: balancing the Weston cell at 101.86 cm sets k = 0.01 V/cm; every subsequent balance length then reads emf directly in volts.",
      "Potential gradient — k = V_driver/L, volts per cm of wire: smaller k means finer resolution. Example: a 10 m wire on a 2 V driver gives k = 0.2 mV/mm — resolving microvolt thermocouple emfs needs a longer wire or smaller drive.",
      "Sensitivity — the smallest emf difference the null can reveal: improves with small k and a sensitive galvanometer. Example: two cells differing by 1 mV separate by 10 cm on a 0.1 mV/mm potentiometer — the comparison the voltmeter could never resolve.",
    ],
  },
  "class-12/physics/electromagnetic-induction/01-faraday-s-laws-of-electromagnetic-induction": {
    C: [
      "Flux linkage — NΦ = NBA cos θ: the total magnetic threading through all turns; the quantity whose CHANGE induces emf. Example: a 100-turn coil of 50 cm² in a 0.2 T field links 1 mWb — rotate it 90° and the linkage swings the full 1 mWb, driving the emf.",
      "Faraday emf — ε = −dΦ/dt: the induced emf equals the rate of flux change. Example: the coil above rotated in 0.1 s induces ε = 1 mWb/0.1 s = 10 V — the rate, not the size, of the change is the emf.",
      "Many turns — ε = −N dΦ/dt: turns add emfs in series. Example: 100 turns give 100× a single turn's emf for the same flux change — the winding count is the generator's voltage dial.",
      "Open-circuit emf — with the coil's circuit open, the emf appears with no current: the voltmeter reading IS Faraday's emf. Example: the rotating coil on a scope shows a sinusoidal emf with zero current drawn — the pure induced emf before any load shapes it.",
    ],
  },
  "class-12/physics/electromagnetic-induction/02-lenz-s-law-and-conservation-of-energy": {
    C: [
      "Oppose the change — the induced current's direction opposes the flux CHANGE producing it: Lenz's law in one clause. Example: increasing flux through a coil induces a current whose own flux points against the increase.",
      "South-pole approach — a magnet's south pole approaching the coil makes the coil's near face south (repulsion): the coil fights the approach. Example: withdrawing it makes the near face north (attraction), fighting the departure — both directions oppose the CHANGE.",
      "Work done by the agent — pushing the magnet against the magnetic opposition converts mechanical work to electrical energy: no free energy. Example: the extra force × distance on the magnet equals the energy dissipated in the coil's resistance — Lenz's minus sign is the conservation ledger.",
      "Eddy-current brake — bulk conductors moving through fields develop swirling induced currents that oppose the motion: Lenz's law on a solid. Example: a magnet falling through a copper pipe descends at a crawl; roller-coaster brakes and train eddy brakes are the same physics scaled up.",
    ],
  },
  "class-12/physics/electromagnetic-induction/03-self-induction-and-self-inductance": {
    C: [
      "Self-inductance — a coil's flux linkage per unit of its own current: L = NΦ/I; the coil's electrical inertia. Example: a solenoid's L = μ₀N²A/l — 1,000 turns, 10 cm², 20 cm gives L ≈ 6.3 mH; L grows with the SQUARE of turns.",
      "Lenz opposition — the self-induced emf ε = −L dI/dt opposes the current's own change in either direction. Example: opening the switch on a 2 H coil carrying 3 A tries to stop the current instantly — the coil answers with a huge forward emf, the spark across the opening contacts.",
      "Henry — the unit: 1 H = 1 Wb/A = 1 V·s/A. Example: a 2 H coil develops 2 V of back-emf for every A/s of change; millihenries are radio's currency, henries are mains-frequency chokes.",
      "Stored energy — U = ½LI²: the magnetic field's energy, built as the current grows against the back-emf. Example: the 2 H coil at 3 A stores 9 J — released when the circuit opens, which is why inductive circuits spark at switch-off.",
    ],
  },
  "class-12/physics/electromagnetic-induction/04-mutual-induction-and-mutual-inductance": {
    C: [
      "Mutual inductance — coil 2's flux linkage per unit current in coil 1: M = N₂Φ₂₁/I₁; the coupling measure. Example: two coils sharing an iron core reach M ~ 1 H; the same coils in air manage microhenries.",
      "Flux linkage — Φ₂₁ = MI₁: the flux threading coil 2 because of coil 1's current; the bridge quantity between the circuits. Example: M = 0.5 H with 4 A in the primary links 2 Wb through the secondary.",
      "Coupling — k = M/√(L₁L₂) runs from 0 (orthogonal coils) to 1 (shared core): the geometry's coupling grade. Example: right-angled coils couple almost nothing (k ≈ 0); coaxial coils on one iron core approach k ≈ 1.",
      "Transformer link — ε_s = −M dI_p/dt: mutual induction industrialised; the turns ratio multiplies the per-turn emf. Example: the transformer is two coils engineered for maximal M and a chosen N_s/N_p — mutual induction with a design brief.",
    ],
  },
  "class-12/physics/electromagnetic-induction/05-growing-and-decaying-current-in-lr-circuits": {
    C: [
      "LR growth — I = I₀(1 − e^(−t/τ)) with I₀ = V/R: the current starts at zero (back-emf forbids the jump) and approaches V/R exponentially. Example: 12 V, 4 Ω, 2 H gives I₀ = 3 A, τ = 0.5 s; at t = 0.5 s the current is 1.9 A.",
      "LR decay — I = I₀e^(−t/τ): opening the circuit lets the inductor drive its stored energy through R. Example: the 3 A current decays to 1.1 A in one τ = 0.5 s; the ½LI² = 9 J dissipates as heat during the collapse.",
      "Time constant — τ = L/R in seconds: the 63 % mark of growth or the 37 % mark of decay. Example: 2 H/4 Ω = 0.5 s; five τ (2.5 s) leaves the transient effectively over.",
      "Stored energy — U = ½LI²: the magnetic field's reservoir, filling as the current grows. Example: at 3 A the 2 H coil holds 9 J — the energy an opening switch must suddenly find a home for, hence the spark.",
    ],
  },
  "class-12/physics/electrostatics/01-coulomb-s-law-and-its-applications": {
    C: [
      "Coulomb force — F = kq₁q₂/r² along the line joining the charges: k = 9 × 10⁹ N·m²/C². Example: two 1 μC charges 3 cm apart push with 10 N — electrostatic forces at cm scales are newton-scale.",
      "Inverse square — F ∝ 1/r²: double the separation, quarter the force. Example: r → 3r gives F/9; the same law that dims light with distance shapes electric force.",
      "Superposition — the net force on a charge is the VECTOR sum of all pairwise forces: components, not magnitudes. Example: two 5 N forces at 120° give 5 N resultant — the angle, not the count, decides.",
      "Spherical shell — a uniformly charged shell acts as a point charge OUTSIDE and zero field INSIDE: the shell theorem. Example: a test charge anywhere inside a hollow charged sphere feels nothing — the electrostatic core of the gravitation-shell argument.",
    ],
  },
  "class-12/physics/electrostatics/02-electric-field-and-electric-field-intensity-due-to-point-charges-line-charges-and-charged-sheets": {
    C: [
      "Point-charge field — E = kq/r², radially outward from positive charge: inverse-square decay. Example: 1 μC at 3 cm gives 10⁷ N/C; triple the distance, ninth the field.",
      "Line charge — E = λ/2πε₀r for an infinite line: 1/r decay, slower than a point's. Example: a charged wire's field at 5 cm is twice its field at 10 cm, not four times — the geometry's extra contributions flatten the fall.",
      "Infinite sheet — E = σ/2ε₀, uniform at every distance: the field lines are parallel and equally spaced. Example: σ = 2 μC/m² gives E = 1.13 × 10⁵ N/C at 1 mm and at 1 m alike — the geometry capacitors are built on.",
      "Conductor surface — E = σ/ε₀ just outside a charged conductor surface and zero inside: charges sit on the surface. Example: a charged hollow sphere's interior is field-free — the Faraday cage principle in its purest form.",
    ],
  },
  "class-12/physics/electrostatics/05-dielectric-and-dielectric-constant": {
    C: [
      "Dielectric constant — K = C/C₀ = E₀/E: the ratio measuring how much a material weakens an internal field. Example: paper K ≈ 3, water K ≈ 80, vacuum K = 1 by definition.",
      "Polarisation — the dielectric's molecules align (polar) or stretch (non-polar) against the field, creating bound surface charges that oppose the applied field. Example: water's permanent dipoles rotate to oppose the field; the induced dipole picture explains why K multiplies capacitance.",
      "Capacitance increase — C = KC₀: inserting the dielectric multiplies capacitance by K at unchanged geometry. Example: the 2 μF air capacitor becomes 6 μF with paper — the datasheet's 'K' is exactly this multiplier.",
      "Fixed Q or fixed V — the dielectric's effect depends on the electrical condition: fixed Q (battery removed) lowers V and U by K; fixed V (battery connected) raises Q and U by K. Example: the same slab inserted two ways gives opposite energy changes — the classic paradox resolved by stating the condition first.",
    ],
  },
  "class-12/physics/electrostatics/06-energy-stored-in-a-capacitor": {
    C: [
      "Stored energy — U = ½CV²: the work done charging against the rising voltage. Example: 2 μF at 100 V stores 0.01 J — modest energy, fast release, hence the flash.",
      "Average voltage — during charging the capacitor's voltage rises 0 → V, so the average charging voltage is V/2: the origin of the ½. Example: the final coulomb costs V; the first costs nearly nothing — the integral averages to V/2.",
      "Battery work — the source supplies QV = CV² while the capacitor stores ½CV²: exactly half is lost in the charging resistance. Example: the 0.02 J stored from a 0.04 J battery draw — a 50 % efficiency that is a theorem, not a design flaw.",
      "Field energy — u = ½ε₀E²: the energy density of the field itself, independent of any plates. Example: a 1 MV/m field stores 4.4 J/m³; the formula referencing only ε₀ and E proves the energy lives in the field.",
    ],
  },
  "class-12/physics/magnetism-and-magnetic-effect/01-magnetic-field-and-magnetic-force-on-moving-charges": {
    C: [
      "Magnetic force — F = qvB sin θ, perpendicular to both v and B: the cross product qv×B in magnitude. Example: 1 C at 1 m/s in 1 T feels 1 N; direction by the right-hand rule.",
      "No work — the force being perpendicular to v does zero work: W = F·v = 0. Example: the magnetic field curves the particle's path while its speed and kinetic energy stay untouched — fields steer, they never fuel.",
      "Cyclotron radius — r = mv/qB: the circular orbit's size for perpendicular motion. Example: an electron at 10⁶ m/s in 0.5 T circles at 1.1 cm; heavier, faster, or weaker-field all widen it.",
      "Helix — velocity components both parallel and perpendicular to B combine: circular motion around the field plus drift along it. Example: the spiral path of particles in Earth's field funnels them toward the poles — the aurora's delivery mechanism.",
    ],
  },
  "class-12/physics/magnetism-and-magnetic-effect/02-lorentz-force-and-motion-of-charged-particles-in-magnetic-fields": {
    C: [
      "Lorentz force — F = q(E + v×B): electric and magnetic components in one expression. Example: the electric part pushes along E whether the charge moves or not; the magnetic part needs motion and acts sideways.",
      "Velocity selector — crossed E and B pass only v = E/B: the forces cancel for that speed alone. Example: E = 10⁵ V/m with B = 0.5 T selects 2 × 10⁵ m/s — the charge's sign and size cancel, so the selector is speed-blind to everything else.",
      "Mass spectrometer — after the selector, r = mv/qB separates ions by mass: heavier ions circle wider. Example: carbon-12 and carbon-14 at the same v and q land at radii differing by 14/12 — the isotope separation that dates artefacts.",
      "Cyclotron frequency — f = qB/2πm: independent of SPEED, so all particles of one type orbit in step. Example: protons in 1 T circle at 15.2 MHz whatever their energy — the resonance that lets a modest RF voltage accelerate particles to high energy in spirals.",
    ],
  },
  "class-12/physics/magnetism-and-magnetic-effect/03-biot-savart-law-and-its-applications-straight-wire-circular-loop-solenoid": {
    C: [
      "Biot–Savart — dB = (μ₀/4π)Idl sin θ/r²: every current element contributes a field piece, vector-summed over the circuit. Example: the law is Coulomb's magnetic twin — element, distance, angle, inverse square.",
      "Straight wire — B = μ₀I/2πr, circling the wire by the right-hand rule: 1/r decay. Example: 1 A at 1 cm gives 2 × 10⁻⁵ T; the μ₀/2π = 2 × 10⁻⁷ shortcut does the conversion inline.",
      "Coil centre — B = μ₀NI/2R at the centre of an N-turn loop: turns add linearly. Example: 100 turns of 10 cm radius at 1 A give 6.3 × 10⁻⁴ T at the centre.",
      "Solenoid — B = μ₀nI inside, uniform along the axis: the stack of loops' field adds to near-perfect uniformity. Example: n = 1,000 turns/m at 2 A gives B = 2.5 mT inside — the electromagnet's working geometry.",
    ],
  },
  "class-12/physics/magnetism-and-magnetic-effect/04-ampere-s-circuital-law-and-its-applications": {
    C: [
      "Field inside a wire — for uniform current density, B = μ₀Ir/2πR² inside (rises linearly), μ₀I/2πr outside: Ampère's law with r-dependent enclosed current. Example: at half the radius the field is half the surface value; outside it follows the usual 1/r.",
      "Toroid — B = μ₀NI/2πr inside the ring, zero outside: a solenoid bent into a circle. Example: the field confines itself entirely within the doughnut — transformers and RF chokes use toroids to avoid stray flux.",
      "Amperian path — any closed loop satisfies ∮B·dl = μ₀I_enc, but only SYMMETRIC paths make B constant along them: the choice is the solution. Example: the circle around a wire and the rectangle through a solenoid are the two geometries that turn the integral into arithmetic.",
      "Matching at the surface — inside and outside formulas agree at r = R: B_surface = μ₀I/2πR from both. Example: the continuity check verifies the wire's field derivation; a mismatch means the enclosed-current bookkeeping slipped.",
    ],
  },
  "class-12/physics/magnetism-and-magnetic-effect/05-force-between-two-parallel-current-carrying-conductors": {
    C: [
      "Force per unit length — F/L = μ₀I₁I₂/2πr: one wire sits in the other's field and feels BIL. Example: 1 A and 5 A wires 2 cm apart feel 5 × 10⁻⁵ N/m; the ampere's definition lives in this formula.",
      "Attraction — same-direction currents attract: each wire's field circulates its partner into an attractive BIL. Example: the two wires pull together; reverse one current and the force flips to repulsion.",
      "Repulsion — opposite currents repel: the field direction at the partner reverses, reversing the force. Example: household wiring's adjacent opposite-direction conductors spread slightly — measurable, and the reason high-current feeds are spaced.",
      "Ampere definition — 1 A is the current making two parallel wires 1 m apart feel 2 × 10⁻⁷ N/m: the SI's mechanical definition of current. Example: F/L = 2 × 10⁻⁷ × (1)(1)/1 — the number that anchored the unit before the 2019 constant-based redefinition.",
    ],
  },
  "class-12/physics/magnetism-and-magnetic-effect/06-moving-coil-galvanometer-ammeter-and-voltmeter": {
    C: [
      "Radial field — the pole pieces curve the field so B stays perpendicular to the coil at every deflection angle: the linearity guarantee. Example: without the radial field, NIAB cos θ would fall as the coil turns and the scale would bunch — the radial magnet is what makes θ ∝ I exact.",
      "Spring balance — the control spring's restoring torque kθ balances the magnetic torque NIAB: the deflection reads the current. Example: NIAB = kθ defines the scale; a stiffer spring (larger k) means less deflection per ampere — the sensitivity dial.",
      "Ammeter shunt — a low resistance S = I_gG/(I − I_g) in parallel bypasses most of the current: the galvanometer becomes an ammeter. Example: 1 mA, 100 Ω movement to 1 A needs S ≈ 0.1 Ω; the shunt takes 99.9 % of the current.",
      "Voltmeter multiplier — a high resistance R = V/I_g − G in series drops the excess voltage: the galvanometer becomes a voltmeter. Example: the same movement to 10 V needs R = 9,900 Ω in series; the coil sees only its rated 0.1 V.",
    ],
  },
  "class-12/physics/modern-physics/02-de-broglie-wavelength-and-matter-waves": {
    C: [
      "Matter wave — every moving particle has a wavelength λ = h/p: matter behaves as a wave at small momentum. Example: an electron at 100 eV has λ = 0.123 nm, atomic-scale; the wave is as real as the particle.",
      "Momentum — p = mv (or √(2mE) for accelerated particles): the wavelength's denominator. Example: doubling the accelerating voltage raises momentum by √2 and cuts λ by √2 — the electron microscope's zoom control.",
      "Electron wavelength — λ(Å) ≈ 12.27/√V: the shortcut for electrons accelerated through V volts. Example: 100 V → 1.23 Å; 10⁴ V → 0.12 Å — the same formula spanning crystal diffraction to electron microscopy.",
      "Davisson–Germer — electrons diffracted off nickel showed ring/peak patterns matching λ = h/p: matter waves confirmed. Example: 54 V electrons gave a 65° peak exactly where the Bragg analysis predicted — the Nobel-winning verification that particles diffract.",
    ],
    SWAP: {
      specialNotes: {
        "1 Å = 10^−10 m.": "1 Å = 10⁻¹⁰ m: the angstrom is atomic spacing's native unit — an electron at 150 V has λ = 1 Å, matching lattice planes; quoting λ in Å keeps the numbers human-sized.",
      },
    },
  },
  "class-12/physics/modern-physics/03-atom-bohr-s-model-and-hydrogen-spectrum": {
    C: [
      "Bohr orbits — stationary states where mvr = nh/2π: only these orbits are allowed; between them the electron cannot exist. Example: n = 1 sits at r = 0.529 Å with E = −13.6 eV — the ground state every excitation starts from.",
      "Energy levels — E_n = −13.6/n² eV: negative (bound), crowding toward zero as n grows. Example: E₂ = −3.4, E₃ = −1.51, E₄ = −0.85 eV — the levels bunch up like rungs near the top of a ladder.",
      "Balmer series — transitions ending on n = 2, visible light: Hα (3→2, 656 nm red), Hβ (4→2, 486 nm blue-green). Example: the four visible Balmer lines were known BEFORE Bohr; his levels explained them in one subtraction each.",
      "Photon difference — hν = E_high − E_low: each line is one level difference. Example: the 3→2 jump gives 1.89 eV → 656 nm via λ = 1240/1.89; every line in the spectrum is one such subtraction.",
    ],
  },
  "class-12/physics/modern-physics/04-nucleus-binding-energy-nuclear-fission-and-fusion": {
    C: [
      "Mass defect — Δm = (constituent masses) − (nuclear mass): the missing mass became binding energy. Example: He-4's 2p + 2n sum to 4.0330 u but the nucleus masses 4.0026 u — the 0.0304 u defect is the glue, worth 28.3 MeV.",
      "Binding energy per nucleon — BE/A: the stability measure, peaking at ~8.8 MeV near iron (A ≈ 56). Example: U-235's 7.6 MeV/nucleon sits below iron's peak — splitting it toward the peak releases energy; H-2's 1.1 sits far below — fusing it releases more.",
      "Fission — heavy nucleus splits into mid-weight fragments: U-235 + n → Ba-141 + Kr-92 + 3n + ~200 MeV. Example: each fission releases 2-3 neutrons, enabling the chain reaction; the fragments are neutron-rich and radioactive.",
      "Fusion — light nuclei merge into heavier ones: D + T → He-4 + n + 17.6 MeV. Example: per nucleon, fusion releases ~3.5 MeV versus fission's ~0.9 — the Sun's engine and the reason fusion research persists despite the temperature bill.",
    ],
  },
  "class-12/physics/modern-physics/05-semiconductors-intrinsic-and-extrinsic-p-n-junction-diode-transistor": {
    C: [
      "Intrinsic semiconductor — a pure crystal with n = p = n_i: silicon's n_i ≈ 1.5 × 10¹⁶ /m³ at room temperature, carriers only from thermal bond-breaking. Example: pure Si conducts poorly and equally with electrons and holes — the baseline doping improves upon.",
      "Doping — adding controlled impurities: Group 15 donors (P, As) give n-type (electrons); Group 13 acceptors (B, Al) give p-type (holes). Example: one phosphorus atom per million silicon atoms raises n by a factor of ~10⁶ — doping is chemistry at the part-per-million that changes conductivity by orders of magnitude.",
      "Forward bias — p-side positive shrinks the depletion layer: current flows exponentially above ~0.7 V (silicon knee). Example: the diode's I–V turns sharply on at 0.7 V — the one-way valve that rectifies AC into DC.",
      "Current gain — β = I_C/I_B: the transistor's amplification, typically 50–200. Example: a 20 μA base current steers a 2 mA collector current (β = 100); with I_E = I_B + I_C, the emitter carries the sum — the transistor as a current-controlled valve.",
    ],
  },
  "class-12/physics/ray-optics/01-reflection-at-plane-and-curved-surfaces-mirrors": {
    C: [
      "Law of reflection — angle of incidence equals angle of reflection, both from the normal, in one plane: the founding law of ray optics. Example: a 30°-from-normal ray leaves at 30°; measured from the surface instead, both become 60° — the normal convention keeps every law consistent.",
      "Plane mirror — virtual, upright, same-size image as far behind the mirror as the object is in front, laterally reversed. Example: your mirror image raises the hand your real left hand is on — left-right is flipped, up-down is not; the reversal is front-to-back, perceived as left-right.",
      "Concave mirror — converging with real focus at f = R/2: object beyond C gives a diminished inverted real image; inside f gives a magnified virtual one. Example: the shaving mirror (object inside f) magnifies; the telescope mirror (object at infinity) focuses to a point.",
      "Sign convention — distances measured from the pole, real-is-positive (or Cartesian, declared once): consistency is the entire skill. Example: u = 30 cm, f = 10 cm in real-is-positive gives 1/v = 1/10 − 1/30 → v = 15 cm real inverted; the same physics under Cartesian signs moves the minus signs, not the answer.",
    ],
  },
  "class-12/physics/ray-optics/02-refraction-at-plane-surfaces-total-internal-reflection": {
    C: [
      "Snell's law — n₁ sin i = n₂ sin r with angles from the normal: into a denser medium, toward the normal. Example: air to glass (1.5) at 45° bends to 28°; the law is reversible — exit at the entry angle through parallel faces.",
      "Critical angle — sin C = n₂/n₁ (dense-to-rare): at C the refracted ray grazes at 90°. Example: glass-air C = 41.8°; water-air 48.6°; diamond-air 24.4° — the smallest C gives the most internal capture.",
      "Total internal reflection — beyond C, from denser to rarer: 100 % reflection, no refracted ray at all. Example: rays inside a diamond strike most faces beyond 24.4° and reflect internally until they exit through the top — the sparkle is geometry.",
      "Optical fibre — light guided by repeated TIR down a thin glass core: total internal reflection with essentially zero loss per bounce. Example: the internet's backbone runs on infrared pulses confined in hair-thin fibres; each bounce is perfectly efficient, and the bandwidth dwarfs copper.",
    ],
  },
  "class-12/physics/ray-optics/03-refraction-through-prisms-angle-of-deviation-and-minimum-deviation": {
    C: [
      "Prism deviation — δ = i + e − A: the total bending is the sum of the exterior angles; the apex angle A is geometry, not bending. Example: a 60° prism deviates a typical ray by 40–50° — deviation and apex are different numbers.",
      "Minimum deviation — rotating the prism, δ falls to a minimum δ_m then rises: at δ_m the path is symmetric, i = e and r₁ = r₂ = A/2. Example: the experimental signature is the deviation stopping and reversing as the prism turns — the spectrometer reads δ_m there.",
      "Index formula — μ = sin((A + δ_m)/2)/sin(A/2): two measured angles give the refractive index. Example: A = 60°, δ_m = 40° gives μ = sin 50°/sin 30° = 1.53 — the spectrometer's index measurement.",
      "Dispersion — μ varies with wavelength, so δ does too: violet deviates more than red, spreading white light into a spectrum. Example: the same 60° prism spreads 400–700 nm light by ~2° — the angular foundation of every spectroscope.",
    ],
  },
  "class-12/physics/ray-optics/04-thin-lenses-lens-maker-s-formula-and-power-of-lens": {
    C: [
      "Lens maker — 1/f = (μ − 1)(1/R₁ − 1/R₂): focal length from glass index and surface curvatures. Example: μ = 1.5, R₁ = 20 cm, R₂ = −20 cm gives f = 20 cm; the lens grinder chooses radii to hit a target f.",
      "Dioptre — P = 1/f with f in metres, the lens's rating unit: +4 D converges with f = 25 cm. Example: reading glasses +1 to +3 D mean focal lengths 1 m down to 33 cm; the optometrist's prescription is a power list.",
      "Convex and concave — positive P converges (real focus), negative P diverges (virtual focus): the sign IS the identity. Example: a −2 D lens spreads rays as if from 50 cm behind it — myopia's correcting lens.",
      "Thin-lens equation — 1/f = 1/v − 1/u: object 30 cm from a 10 cm lens images at 15 cm (real, inverted, ½×); object inside f gives a virtual upright magnified image. Example: the magnifying glass regime is u < f — same lens, two regimes, one equation.",
    ],
  },
  "class-12/physics/ray-optics/05-combination-of-lenses-and-mirrors": {
    C: [
      "Powers in contact — P = P₁ + P₂ for thin lenses touching: +4 D and −2 D combine to +2 D, f = 50 cm. Example: optometrists sum prescriptions directly; the equivalent single lens replaces the pair.",
      "Separated lenses — the first lens's image becomes the second's object: chain the thin-lens equation through each element. Example: two +10 D lenses 10 cm apart do NOT behave as +20 D in contact — the 10 cm gap reroutes the converging cone before the second lens sees it.",
      "Virtual object — when converging rays approach the second lens before meeting, the first image lies BEHIND lens 2 and enters with positive u: the sign flip that separated-lens problems hinge on. Example: the intermediate image 5 cm behind lens 2 acts as a virtual object 5 cm from it — draw it, label it, and the equation's signs follow.",
      "Lens and mirror — a lens plus a mirror chains refraction then reflection: treat the mirror's image as the lens's object for the return path. Example: a lens-mirror combination folds the optical path in a compact camera; each element is applied in sequence with its own sign convention.",
    ],
  },
  "class-12/physics/ray-optics/06-optical-instruments-microscope-and-telescope": {
    C: [
      "Compound microscope — objective (tiny f₀) forms a magnified real image inside the eyepiece's focal length; the eyepiece re-magnifies: m ≈ (L/f₀)(D/f_e). Example: f₀ = 5 mm, f_e = 25 mm, L = 160 mm, D = 250 mm gives m = 320× — the two stages multiply.",
      "Astronomical telescope — long-focal objective and short-focal eyepiece in normal adjustment (final image at infinity): m = f₀/f_e. Example: f₀ = 1 m, f_e = 2 cm gives 50×; the objective's DIAMETER gathers light and sets resolution, a separate spec from magnification.",
      "Magnifying power — the ratio of visual angles with and without the instrument: M = θ/θ₀. Example: the telescope's 50× means the Moon subtends 50× its naked-eye angle — angular, not areal, magnification.",
      "Relaxed eye — final image at infinity for least strain: the telescope's normal adjustment and the microscope's relaxed setting trade a little magnification for comfort. Example: microscope M drops from 1 + D/f_e to D/f_e in relaxed use — one dioptre less magnification for infinite less strain.",
    ],
  },
  "class-12/physics/wave-optics/01-wavefront-and-huygens-principle": {
    C: [
      "Wavefront — the locus of points at equal phase: spheres from a point source, planes from a distant one. Example: a pebble's ripples are circular wavefronts on water; sunlight's are planes by the time they arrive.",
      "Ray — the perpendicular to the wavefront marking energy's direction: rays and wavefronts are two views of one wave. Example: drawing the normal from each wavefront converts Huygens problems into geometry problems.",
      "Secondary wavelet — Huygens' construction: every point on a wavefront launches a spherical wavelet of radius vt in time t. Example: the construction needs no source at the wavefront itself — each point IS a source, which is how diffraction through slits arises.",
      "Envelope — the new wavefront is the tangent envelope of all secondary wavelets: forward only (no back-wave, with the obliquity correction). Example: in a new medium the wavelets use v/n, and the tilted envelope yields sin i/sin r = n₂/n₁ — Snell's law from pure construction.",
    ],
  },
  "class-12/physics/wave-optics/02-interference-of-light-young-s-double-slit-experiment": {
    C: [
      "Coherence — constant phase relationship between the two beams: derived from ONE wavefront split in two. Example: two independent lamps drift randomly and show nothing; Young's slits sample one wavefront twice — the trick that made interference visible before lasers.",
      "Path difference — Δ = d sin θ determines bright (mλ) or dark ((m+½)λ): geometry decides the outcome. Example: a point where the farther slit's path exceeds the nearer by exactly λ arrives in phase — bright; by λ/2 — dark.",
      "Fringe width — β = λD/d: the bright-to-bright spacing, equal for all orders. Example: 600 nm light, D = 2 m, d = 0.2 mm gives β = 6 mm — measurable with a ruler, which is why the demo works in a classroom.",
      "White-light centre — the zeroth order is bright for ALL wavelengths (zero path difference): a white central fringe with coloured edges. Example: the first few fringes show blue inside/red outside splitting, then wash to white — the dispersion of interference orders.",
    ],
  },
  "class-12/physics/wave-optics/03-diffraction-of-light-single-slit-diffraction": {
    C: [
      "Single-slit minimum — a sin θ = mλ (m = ±1, ±2…): the slit's own wavelets cancel in pairs at these angles. Example: a 0.2 mm slit with 600 nm light puts first minima at θ ≈ 0.17° — narrower slit, wider spread.",
      "Central maximum — bright and twice as wide as every secondary maximum: all wavelets arrive in phase at the centre. Example: the central band spans ±λ/a in angle; the first dark edges frame it — the intensity pattern's dominant lobe.",
      "Narrow-slit spread — the diffraction angle varies inversely with a: smaller apertures diffract more. Example: halving the slit width doubles the spread — sound through doorways (λ ~ 1 m) bends dramatically; light (λ ~ 500 nm) through the same doorway does not.",
      "Grating order — N slits make maxima N times sharper at d sin θ = mλ: the resolving-power machine. Example: 1,000 lines/mm with 600 nm light puts first order at 37°; thousands of slits turn the broad single-slit maxima into needle-sharp spectral lines.",
    ],
  },
  "class-12/physics/wave-optics/04-polarization-brewster-s-law-and-polaroids": {
    C: [
      "Plane polarisation — the E-vector confined to one plane perpendicular to propagation: transverse waves only (sound cannot polarise). Example: reflected light off a lake is horizontally polarised — the wave's electric field lies parallel to the surface.",
      "Brewster angle — tan i_p = n: at this incidence the reflected ray is fully polarised and perpendicular to the refracted ray. Example: glass (1.5) polarises at 57° — photographers' polarising filters exploit the glare's polarisation at just this geometry.",
      "Malus — I = I₀cos²θ: polarised light through an analyser loses cos² of intensity. Example: crossed polaroids pass nothing (cos²90° = 0); at 45°, half passes — the law every polarimeter runs on.",
      "Polaroid — a sheet transmitting one polarisation direction: sunglasses and camera filters are analyser-and-polariser in one. Example: rotating polaroid sunglasses kills road glare at Brewster's angle — the consumer product built on this chapter.",
    ],
  },
};

export const ALIASES = {};
