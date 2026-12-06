// Real optional-field content — remaining class-11 physics records.

export const RECORDS = {
  "class-11/physics/quantity-of-heat/01-newton-law-cooling": {
    importantConcepts: [
      "Newton's law linearises the fourth-power radiation law for small excess temperatures: (T⁴ − T_s⁴) ≈ 4T_s³(T − T_s) — proportionality to excess emerges from the binomial expansion.",
      "The excess temperature θ = T − T_s decays exponentially: θ = θ₀e^(−kt) — halving time t½ = 0.693/k is independent of the starting temperature.",
    ],
    examShortTricks: [
      "Two-reading problems: measure the excess at two times, take the ratio, solve for k in one logarithm — θ₂/θ₁ = e^(−k(t₂−t₁)).",
      "State the validity condition ('small excess') in every derivation — it is the mark separating Newton's law from Stefan's law.",
    ],
  },
  "class-11/physics/quantity-of-heat/11-unknown-specific-heat-via-cooling-rates": {
    importantConcepts: [
      "Cooling-curve comparison method: two calorimeters (one with water, one with the test liquid) cooling in the same environment lose heat at rates proportional to their heat capacities — the ratio of cooling times gives the unknown specific heat.",
      "The method avoids measuring absolute heat loss: only the RATIO between the known (water) and unknown enters the answer, cancelling systematic errors.",
    ],
    examShortTricks: [
      "Ratio setup: (m₁c₁ + w₁)/(m₂c₂ + w₂) = t₁/t₂ for equal temperature falls — include both water equivalents w.",
      "Assumptions to state: identical containers, same excess temperature range, same surroundings — three lines earn the discussion marks.",
    ],
  },
  "class-11/physics/quantity-of-heat/13-newtons-law-limitations": {
    examShortTricks: [
      "Limitations to quote: (1) excess must be small, (2) surrounding temperature must stay constant, (3) convection must be the dominant mode — three conditions, three marks.",
      "For large excess (red-hot bodies) use Stefan's law: rate ∝ (T⁴ − T_s⁴) — knowing WHEN each law applies is the tested skill.",
    ],
    importantConcepts: [
      "Newton's law is an approximation regime, not a fundamental law — it fails exactly where the fourth-power behaviour of radiation dominates.",
      "Experimental cooling curves bend away from exponential at large excess — the deviation is itself evidence for the T⁴ law.",
    ],
  },
  "class-11/physics/dc-circuits/01-electric-current-drift-velocity": {
    importantConcepts: [
      "Drift velocity v_d = eEτ/m arises from repeated acceleration and collision — the average velocity superimposed on random thermal motion (~10⁶ m/s) is only ~10⁻⁴ m/s.",
      "I = neAv_d links the macroscopic current to carrier density n — semiconductors have small n but adequate I because v_d can be large.",
    ],
    examShortTricks: [
      "Numericals: compute v_d from I/(neA) with n ≈ 8.5×10²⁸ m⁻³ for copper — the tiny answer (~mm/s) is the discussion point.",
      "Distinguish three speeds: thermal (~10⁶ m/s), drift (~10⁻⁴ m/s), signal (~10⁸ m/s) — one line each.",
    ],
  },
  "class-11/physics/dc-circuits/02-ohms-law-resistance": {
    importantConcepts: [
      "Resistance geometry vs material: R = ρl/A — doubling length doubles R, doubling diameter quarters it (area ∝ d²) — the geometry factors are the numerical workhorses.",
      "Ohmic conductors show linear V–I at constant temperature; filaments and diodes do not — temperature coefficient α distinguishes conductors (+) from semiconductors (−).",
    ],
    examShortTricks: [
      "Wire-drawing questions: stretching to n× length reduces area n× → R increases n² — quote the square law.",
      "Series bulb question: identical bulbs in series each get V/n — dimmer; one bulb shorted brightens the rest — qualitative circuits are ratio arguments.",
    ],
  },
  "class-11/physics/dc-circuits/05-emf-internal-resistance": {
    importantConcepts: [
      "EMF ε is the open-circuit terminal voltage (work per coulomb by the cell); terminal voltage V = ε − Ir drops when current flows — the difference IS the internal drop.",
      "Maximum power transfer: load R = r delivers P_max = ε²/4r — efficiency then only 50%, explaining why real systems run above matched resistance.",
    ],
    examShortTricks: [
      "Find r from two readings: r = (ε − V)/I — one voltmeter reading under load plus the EMF gives r directly.",
      "Charging vs discharging: while charging, V = ε + Ir (terminal voltage EXCEEDS EMF) — the sign flip is the favourite trick question.",
    ],
  },
  "class-11/physics/dc-circuits/05-potential-divider": {
    examShortTricks: [
      "Divider output: V_out = V·R₂/(R₁+R₂) across the lower resistor — loaded dividers need the load in parallel with R₂ (compute the combination first).",
      "Rheostat vs potentiometer wording: a potential divider TAPS a fraction of the voltage; a rheostat varies series resistance — name the distinction for terminology marks.",
    ],
  },
  "class-11/physics/dc-circuits/06-work-power-circuits": {
    importantConcepts: [
      "Power triangle: P = VI = I²R = V²/R — use I²R when current is common (series), V²/R when voltage is common (parallel).",
      "Rating and reality: a '100 W/220 V' bulb draws 100 W only at 220 V; at lower voltage P ∝ V²/R drops quadratically — dimming is quadratic.",
    ],
    examShortTricks: [
      "Series bulbs: power divides inversely with resistance (P = I²R) — the HIGHEST resistance bulb glows brightest in series; the lowest in parallel.",
      "Energy billing: 1 kWh = 3.6×10⁶ J — convert appliance watts × hours directly to units.",
    ],
  },
  "class-11/physics/dispersion/01-dispersive-power": {
    importantConcepts: [
      "Dispersive power ω = (δ_V − δ_R)/δ_mean = (n_V − n_R)/(n − 1) — measures how strongly a prism spreads the spectrum relative to mean bending.",
      "Angular dispersion = (n_V − n_R)A; it is the SPREAD; dispersive power divides it by mean deviation — two quantities, one ratio apart.",
    ],
    examShortTricks: [
      "Compute ω from three refractive indices: (n_V − n_R)/(n − 1) with n = (n_V + n_R)/2 — a two-step numerical.",
      "Achromatic combination: ω₁δ₁ + ω₂δ₂ = 0 cancels dispersion while keeping net deviation — the design condition for achromatic prisms.",
    ],
  },
  "class-11/physics/dynamics/04-moment-torque-and-equilibrium": {
    importantConcepts: [
      "Torque τ = r×F (magnitude rF sin θ) — moment of force about a point; couple = two equal-opposite forces giving pure rotation (τ = F×d, no net force).",
      "Equilibrium conditions: ΣF = 0 (no translation) AND Στ = 0 (no rotation) — both needed; a body can satisfy one and fail the other (couple).",
    ],
    examShortTricks: [
      "Ladder/wall problems: take torques about the CONTACT POINT to eliminate the unknown there — choice of pivot is the entire solution strategy.",
      "Centre of gravity: the point where the total weight may be taken to act; Στ = 0 about it for any orientation.",
    ],
  },
  "class-11/physics/heat-and-temperature/01-thermal-energy-heat-temperature": {
    importantConcepts: [
      "Heat is energy in transit due to temperature difference (joules); temperature measures the average kinetic energy of molecules (kelvin) — different quantities, different units.",
      "Thermal equilibrium defines temperature (zeroth law): two bodies each in equilibrium with a third are in equilibrium with each other — the reason thermometers work.",
    ],
    examShortTricks: [
      "Calorie vs joule: 1 cal = 4.186 J — conversions appear in every numerical; keep SI throughout and convert once.",
      "'Heat flows from hot to cold' is about energy transfer, not 'coldness flowing' — precise language earns theory marks.",
    ],
  },
  "class-11/physics/kinematics/01-instantaneous-velocity-acceleration": {
    importantStatements: [
      "Instantaneous velocity is the limit of average velocity as the time interval shrinks to zero — the slope of the position-time graph at that instant.",
      "Instantaneous acceleration is the slope of the velocity-time graph, positive for speeding up along the chosen direction and negative for slowing.",
    ],
  },
  "class-11/physics/kinematics/04-freely-falling-body": {
    importantStatements: [
      "A freely falling body accelerates uniformly at g ≈ 9.8 m/s² near the Earth's surface, independent of its mass.",
      "Equations of motion with u = 0 reduce to v = gt, h = ½gt², v² = 2gh — the distance fallen in successive seconds follows the odd-number ratio 1:3:5.",
    ],
  },
  "class-11/physics/nuclear-physics/01-nucleus-discovery-density-mass-number-and-atomic-number": {
    importantConcepts: [
      "Rutherford's α-scattering fixed the nucleus: ~10⁻⁵ of atomic radius holding > 99.9% of the mass — nuclear density ~2.3×10¹⁷ kg/m³ (a thimble-full = 10⁸ tonnes).",
      "Z (protons) defines the element; A = Z + N defines the isotope; neutron number N = A − Z — the notation ⁴²₂₀Ca encodes both.",
    ],
    examShortTricks: [
      "Density-constancy: nuclear density is the same for ALL nuclei (R ∝ A^(1/3) cancels the volume growth) — the standard conceptual question.",
      "Radius formula R = 1.2×10⁻¹⁵ A^(1/3) m — compute for A = 27 → 3.6 fm.",
    ],
  },
  "class-11/physics/nuclear-physics/02-mass-energy-binding-energy": {
    importantConcepts: [
      "Mass defect Δm = (Zm_p + Nm_n) − M_nucleus converts to binding energy via 1 u = 931.5 MeV — the mass 'missing' is the energy that binds.",
      "Einstein's E = mc² makes mass a form of energy: 1 kg ↔ 9×10¹⁶ J — nuclear reactions tap this million-fold advantage over chemical energies.",
    ],
    examShortTricks: [
      "BE/nucleon = total BE / A — compare stability by this ratio, not absolute BE; Fe-56 (~8.8 MeV) tops the curve.",
      "Keep four decimals in atomic masses — rounding to three destroys MeV-level answers.",
    ],
  },
  "class-11/physics/nuclear-physics/03-einstein-s-mass-energy-relation-mass-defect-packing-fraction-and-binding-energy": {
    importantConcepts: [
      "Packing fraction = (M − A)/A (excess mass per nucleon) — negative for most stable nuclei; its rise beyond iron signals fission-favourable territory.",
      "BE/nucleon curve shape: steep rise to ~8 MeV by A ≈ 20, plateau ~8.5 to A ≈ 56, slow decline — the single most information-dense graph in nuclear physics.",
    ],
    examShortTricks: [
      "Packing-fraction sign logic: negative Δm means mass converted to binding — more negative = more tightly bound per nucleon.",
      "Connect curve regions to energy: left side → fusion releases; right side → fission releases; the peak is iron.",
    ],
  },
  "class-11/physics/rate-of-heat-flow/03-radiation-black-body": {
    importantConcepts: [
      "A black body absorbs ALL incident radiation and is the perfect emitter; its spectrum depends only on temperature — the cavity-with-small-hole is the practical realisation.",
      "Wien's law: λ_max T = 2.9×10⁻³ m·K — the Sun's λ_max ≈ 500 nm (yellow) vs a 1000 K body at 2.9 μm (infrared); colour is a thermometer.",
    ],
    examShortTricks: [
      "Wien numericals: divide 2.9×10⁻³ by the temperature in kelvin — Sun (5800 K) → 500 nm; human body (310 K) → 9.4 μm (infrared imaging).",
      "Prevost's theory: ALL bodies radiate AND absorb continuously; net exchange decides heating or cooling.",
    ],
  },
  "class-11/physics/rate-of-heat-flow/05-stefan-boltzmann-law": {
    examShortTricks: [
      "Stefan–Boltzmann: P = eσAT⁴ (σ = 5.67×10⁻⁸) — net exchange P = eσA(T⁴ − T_s⁴); the T⁴ factor makes radiation brutal at high temperature.",
      "Emissivity e: black body e = 1, polished metals e ≈ 0.05 — thermos flasks silver the surfaces to cut e, not just to reflect.",
    ],
  },
  "class-11/physics/recent-trends-in-physics/03-dark-matter-black-holes": {
    importantConcepts: [
      "Dark matter evidence: galaxy rotation curves stay flat far from the centre instead of falling — visible mass cannot supply the required gravity; ~85% of matter is dark.",
      "Black hole criterion: escape velocity ≥ c when the mass compresses inside its Schwarzschild radius R_s = 2GM/c² — the Sun would need ~3 km.",
    ],
    examShortTricks: [
      "Schwarzschild radius: R_s = 2GM/c² — compute for Earth (~9 mm) to show how extreme compression must be.",
      "Gravitational waves (LIGO 2015): ripples in spacetime from merging compact objects — detected via interferometer arm-length changes ~10⁻¹⁸ m.",
    ],
  },
  "class-11/physics/refraction-at-plane-surfaces/01-laws-refraction-refractive-index": {
    importantConcepts: [
      "Refractive index measures optical density via speed ratio n = c/v; it also equals real/apparent depth — two independent definitions, one number.",
      "Lateral shift through a slab grows with thickness and incidence angle but vanishes at normal incidence — the slab displaces without deviating.",
    ],
    examShortTricks: [
      "Slab lateral shift d = t sin(i − r)/cos r — substitute and compute; at i = 0 the shift is zero.",
      "Multiple media chains: multiply refractive indices pairwise (n₁₃ = n₁₂ × n₂₃) — relative indices chain like ratios.",
    ],
  },
  "class-11/physics/refraction-at-plane-surfaces/03-lateral-shift": {
    examShortTricks: [
      "d = t sin(i − r)/cos r — identify t (slab thickness), then the two angles; the formula is the whole answer.",
      "Maximum shift approaches t as i → 90° (grazing) — the limiting behaviour question.",
    ],
  },
  "class-11/physics/refraction-at-plane-surfaces/04-total-internal-reflection": {
    examShortTricks: [
      "Two conditions for TIR: travel dense→rare AND i > C where sin C = 1/n — check both before answering.",
      "Applications with numbers: optical fibres (n_core > n_clad), diamond brilliance (C ≈ 24°), mirage (air gradient) — one example each.",
    ],
  },
  "class-11/physics/refraction-through-prisms/01-minimum-deviation-condition": {
    examShortTricks: [
      "At δ_m: i = e and r₁ = r₂ = A/2 — quote both symmetries; they reduce the prism formula to one substitution.",
      "Experimental method: rotate the prism watching the refracted ray reverse direction — the reversal point IS minimum deviation.",
    ],
  },
  "class-11/physics/refraction-through-prisms/02-prism-deviation-formula": {
    importantConcepts: [
      "General deviation δ = (i₁ + i₂) − A; minimum deviation is its smallest value as incidence varies — the U-shaped δ vs i curve.",
      "Dispersion: δ_violet > δ_red because n_violet > n_red; mean deviation uses the yellow (n) line.",
    ],
    examShortTricks: [
      "Sketch δ vs i: it falls, flattens at δ_m, rises — the flat minimum is where the prism formula applies.",
      "Deviation grows linearly with (n − 1)A for thin prisms — one formula covers lens-thin-prism combination questions too.",
    ],
  },
  "class-11/physics/vectors/01-triangle-parallelogram-polygon-laws": {
    importantStatements: [
      "The triangle law: when two vectors are represented head-to-tail, the line from the first tail to the second head gives their resultant.",
      "The polygon law extends addition to any number of vectors, the closing side of the polygon representing the resultant in the opposite sense.",
    ],
  },
  "class-11/physics/vectors/02-resolution-of-vectors-unit-vectors": {
    examShortTricks: [
      "Unit vectors give direction algebraically: â = (cos θ, sin θ) in 2D — components ARE the direction cosines.",
      "Resolution check: |a|² = aₓ² + a_y² — verify every resolution by the Pythagorean identity before using it.",
    ],
  },
  "class-11/physics/vectors/02-resolution-unit-vectors": {
    importantConcepts: [
      "Unit vectors î, ĵ, k̂ form an orthonormal basis: any vector = x î + y ĵ + z k̂ with magnitude √(x²+y²+z²) — the algebraic home of geometry.",
      "Direction cosines (l, m, n) satisfy l² + m² + n² = 1 — the 3D generalisation of the unit-vector idea.",
    ],
    examShortTricks: [
      "Convert between angle form and component form: aₓ = a cos θ, a_y = a sin θ; invert with atan2(a_y, a_x) — keeping quadrant in mind.",
      "Add vectors component-wise, never by magnitudes — |a + b| ≠ |a| + |b| except when parallel.",
    ],
  },
  "class-11/physics/vectors/11-multiplication-of-vectors-vector-cross-product": {
    importantStatements: [
      "The vector product a×b has magnitude |a||b|sin θ and direction given by the right-hand rule, perpendicular to both factors.",
      "The magnitude of a×b equals the area of the parallelogram formed by the two vectors, so the triangle area is half of it.",
    ],
  },
  "class-11/physics/work-energy-and-power/03-work-energy-theorem": {
    importantConcepts: [
      "Work-energy theorem: W_net = ΔKE — the net work of ALL forces (including friction) equals the change in kinetic energy; it holds path-independently for the total.",
      "Power = F·v (instantaneous) — the dot product form explains why forces perpendicular to motion (magnetic, normal) deliver zero power.",
    ],
    examShortTricks: [
      "Braking-distance problems: W_friction = −μmgd = 0 − ½mv² → d = v²/2μg — one-line derivation, doubled speed quadruples distance.",
      "Power numericals: P = Fv at constant velocity (F balances resistance) — car engine problems reduce to this.",
    ],
  },
};

export const ALIASES = {};
