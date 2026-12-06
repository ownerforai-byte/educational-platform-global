// Real optional-field content — class-12 physics extras + class-11 physics.

export const RECORDS = {
  "class-12/physics/communication-systems/02-modulation": {
    examShortTricks: [
      "Modulation index μ = A_m/A_c ≤ 1 — over-modulation (μ > 1) distorts the envelope and the demodulated signal; quote the μ ≤ 1 condition.",
      "AM vs FM in one line: AM varies amplitude (noise-prone, 10 kHz channels), FM varies frequency (noise-limited, 200 kHz channels, better fidelity).",
    ],
  },
  "class-12/physics/communication-systems/02-modulation-amplitude-modulation-and-frequency-modulation": {
    examShortTricks: [
      "For AM sidebands: carrier ± message frequencies (ω_c ± ω_m) — bandwidth = 2× highest message frequency.",
      "Why FM resists noise: noise adds amplitude fluctuations, which FM ignores (only zero-crossings matter) — one sentence, the standard answer.",
    ],
  },
  "class-12/physics/current-electricity/01-electric-current-drift": {
    examShortTricks: [
      "Drift velocity v_d = I/(neA) — copper carries huge current with v_d ~ mm/s; the signal speed is the FIELD speed (~c), not the electron speed.",
      "Relaxation time τ links microscopic to macroscopic: I = neAv_d = ne²τE/m — quote the chain when asked 'derive Ohm's law'.",
    ],
  },
  "class-12/physics/current-electricity/01-electric-current-drift-velocity-and-relaxation-time": {
    examShortTricks: [
      "Compute v_d from I = neAv_d with n ≈ 10²⁹ per m³ for copper — the enormous n is why v_d is tiny.",
      "Mobility μ = v_d/E = eτ/m — mobility, not speed, is the material property; compare copper vs semiconductor by mobility.",
    ],
  },
  "class-12/physics/electrostatics/03-electric-potential": {
    examShortTricks: [
      "Potential is scalar — add algebraically (V = kq/r for each charge); fields add vectorially — mixing these is the top error.",
      "Equipotential surfaces ⊥ field lines; no work is done moving a charge ON one — two facts that answer half the potential questions.",
    ],
  },
  "class-12/physics/electrostatics/03-electric-potential-and-potential-difference": {
    examShortTricks: [
      "E = −dV/dr: field points DOWN the potential gradient — 'from high to low potential' for positive charges.",
      "Work by external agent = qΔV — moving +q from low to high potential costs energy; negative charges release it.",
    ],
  },
  "class-12/physics/electrostatics/04-capacitance": {
    examShortTricks: [
      "C = ε₀A/d — halving d doubles C; dielectric multiplies by K; combinations: parallel adds, series uses product/sum — mirror the resistor rules with roles swapped.",
      "Energy ½CV² = ½QV = Q²/2C — pick the form matching what is held constant (V → ½CV²; Q → Q²/2C).",
    ],
  },
  "class-12/physics/electrostatics/04-capacitance-and-capacitors-parallel-plate-series-and-parallel-combination": {
    examShortTricks: [
      "Capacitor series/parallel are OPPOSITE to resistors: series → 1/C adds, parallel → C adds — the classic deliberate-confusion MCQ.",
      "Battery questions: V constant → Q and U rise with inserted dielectric; isolated: Q constant → V and U fall.",
    ],
  },
  "class-12/physics/modern-physics/01-photoelectric-effect-and-einstein-s-photoelectric-equation": {
    examShortTricks: [
      "Einstein's equation: hν = φ + KEmax — intensity changes current (number), frequency changes KE (quality); the two knobs are independent.",
      "Threshold: ν₀ = φ/h; stopping potential eV₀ = KEmax = hν − φ — two subtractions give both.",
    ],
  },
  "class-12/physics/modern-physics/06-logic-gates-and-or-not-nand-nor": {
    examShortTricks: [
      "Truth tables: AND (111... only 11→1), OR (000... only 00→0), NAND/NOR are their inverses — NAND alone can build everything (universal gate).",
      "De Morgan shortcut: NAND = OR of inverted inputs; NOR = AND of inverted inputs — write the two identities and most gate questions collapse.",
    ],
  },
  "class-12/physics/modern-physics-12/01-photoelectric-effect": {
    examShortTricks: [
      "Graph questions: KE vs ν is a straight line of slope h, x-intercept ν₀ — intensity changes only the HEIGHT of I–V saturation, not the stopping potential.",
      "Instant emission (< 10⁻⁹ s) even at dim light contradicts wave theory's energy-accumulation — the historical killer argument.",
    ],
  },
  "class-12/physics/modern-physics-12/06-logic-gates": {
    examShortTricks: [
      "Identify gates from Boolean expressions: AB (AND), A+B (OR), Ā (NOT), complemented outputs = NAND/NOR — translate the expression first, then truth-table.",
      "Diode–transistor realisation: series diodes make AND, parallel make OR, transistor makes NOT — the hardware picture earns construction marks.",
    ],
  },
  "class-11/physics/ideal-gas/03-kinetic-molecular-model-of-an-ideal-gas": {
    formulas: [
      "Pressure from kinetics: P = (1/3)ρ(v_rms)² = (1/3)(mn/V)v²_rms",
      "v_rms = √(3RT/M); v_avg = √(8RT/πM); v_mp = √(2RT/M) — ratio v_mp : v_avg : v_rms = 1.41 : 1.59 : 1.73",
      "Average KE per molecule = (3/2)kT — depends ONLY on temperature",
    ],
    examples: [
      "Example: O₂ at 300 K: v_rms = √(3 × 8.314 × 300/0.032) ≈ 483 m/s — faster than sound in air (~340 m/s).",
      "Example: at the same T, hydrogen's v_rms is 4× oxygen's (√32/2) — why H₂ leaks through pores that O₂ cannot.",
    ],
    importantConcepts: [
      "The kinetic model derives pressure from molecular impacts: momentum transfer per collision × collision rate — temperature is nothing but mean kinetic energy.",
      "Graham's law of diffusion (rate ∝ 1/√M) follows directly from equal average KE at equal T — one derivation links two chapters.",
    ],
    examShortTricks: [
      "Speed-order memory: v_mp < v_avg < v_rms with √2 : √(8/π) : √3 — the peak, mean and RMS of one Maxwell distribution.",
      "Temperature-only fact: average KE is the same for ALL gases at the same T — heavier molecules move slower, and by exactly the factor that equalises KE.",
    ],
    importantStatements: [
      "The kinetic theory derives gas pressure from the rate of molecular momentum transfer to the container walls.",
      "At a given temperature the average translational kinetic energy of gas molecules is the same for all gases.",
    ],
  },
  "class-11/physics/nuclear-physics/03-fission-fusion-2": {
    formulas: [
      "Fission: ²³⁵U + n → ¹⁴¹Ba + ⁹²Kr + 3n + ~200 MeV; chain reaction needs k = 1 (critical)",
      "Fusion (p-p cycle): 4¹H → ⁴He + 2e⁺ + 2ν + ~26.7 MeV; D–T: ²H + ³H → ⁴He + n + 17.6 MeV",
      "Energy comparison: fusion per nucleon ~3.5 MeV vs fission ~1 MeV; 1 kg D–T ≈ 4× fission energy",
    ],
    examples: [
      "Example: 1 g of U-235 fully fissioned releases ~8×10¹⁰ J ≈ 2.5×10⁴ kWh — a day's electricity for hundreds of homes from a gram.",
      "Example: the Sun converts 4 million tonnes of mass to energy every second via the p-p fusion chain.",
    ],
    importantConcepts: [
      "Both processes climb the binding-energy curve toward iron-56 — fusion merges light nuclei upward, fission splits heavy nuclei downward; direction of BE increase = energy release.",
      "Fission needs a neutron to start and releases more neutrons (chain); fusion needs enormous temperature (~10⁷ K) to overcome Coulomb repulsion — the two activation problems differ completely.",
    ],
    examShortTricks: [
      "Balance fission equations by A and Z: the sum of mass numbers and atomic numbers must match on both sides — the missing fragment follows from arithmetic.",
      "'Why fusion needs heat': Coulomb barrier between positive nuclei — quote ~10⁷ K and tunnelling for the complete answer.",
    ],
    importantStatements: [
      "Nuclear fission is the splitting of a heavy nucleus into two comparable fragments with release of energy and neutrons.",
      "Nuclear fusion combines light nuclei into heavier ones, releasing more energy per nucleon than fission but requiring extreme temperatures.",
    ],
  },
  "class-11/physics/quantity-of-heat/01-heat-mass-and-temperature-dependency": {
    formulas: [
      "Heat equation: Q = mcΔT (no state change); Q = mL (state change)",
      "Specific heat of water: 4200 J/kg·K — the reference substance",
      "Heat capacity (whole body): C' = mc; water equivalent W = mc/4200 kg",
    ],
    examples: [
      "Example: heating 2 kg water from 20 °C to 70 °C: Q = 2 × 4200 × 50 = 420,000 J — about the energy of a 100 W bulb for 70 minutes.",
      "Example: 0.5 kg aluminium (c = 900) needs Q = 0.5 × 900 × 50 = 22,500 J for the same 50 K rise — water needs 9.3× more.",
    ],
    importantConcepts: [
      "Heat is energy in transit (measured in joules); temperature is the state variable — the distinction that ended the caloric theory.",
      "Water's enormous specific heat (4× most metals) moderates climate (sea breeze), enables water-cooled engines, and makes it the calorimetry standard.",
    ],
    examShortTricks: [
      "Calorimetry mixtures: heat lost = heat gained with the SAME ΔT magnitudes — set up one equation and solve for the unknown (usually c or final T).",
      "Water-equivalent trick: replace the calorimeter by extra water of mass W = mc/4200 — then treat everything as water.",
    ],
    importantStatements: [
      "The heat gained or lost by a body without change of state is proportional to its mass and its temperature change.",
      "Water's high specific heat capacity makes it an effective coolant and heat reservoir in both machines and climate.",
    ],
  },
  "class-11/physics/quantity-of-heat/02-specific-heat-capacity": {
    formulas: [
      "c = Q/(mΔT); units J/kg·K or cal/g·°C (1 cal = 4.186 J)",
      "Molar heat capacity of solids (Dulong–Petit): C ≈ 3R ≈ 25 J/mol·K",
      "Calorimetry: m₁c₁(T₁ − T) = m₂c₂(T − T₂) — heat balance at final temperature T",
    ],
    examples: [
      "Example: metal of unknown c: 100 g metal at 100 °C into 200 g water at 20 °C, final 22 °C → c_metal = 200×4200×2/(0.1×78) ≈ 215 J/kg·K (a plausible metal).",
      "Example: specific heats ladder: water 4200 > ice 2100 > steam 2010 > Al 900 > Fe 450 > Cu 385 J/kg·K.",
    ],
    importantConcepts: [
      "Specific heat measures thermal inertia per kg: high-c materials resist temperature change — copper pans heat fast, water pots heat slowly.",
      "Dulong–Petit: at room temperature most solids absorb ~25 J per mole per kelvin — atomic-scale evidence that temperature is average molecular energy.",
    ],
    examShortTricks: [
      "Unit conversions: 1 cal/g°C = 4186 J/kg·K — the factor 4186 appears in every cgs-to-SI switch; memorise it once.",
      "In mixture problems, always put the hotter body's term with (T_hot − T) and colder with (T − T_cold) — sign errors vanish with this arrangement.",
    ],
    importantStatements: [
      "Specific heat capacity is the heat required to raise the temperature of unit mass of a substance by one kelvin.",
      "In an isolated calorimeter the heat lost by hot bodies equals the heat gained by cold ones, which determines the final equilibrium temperature.",
    ],
  },
  "class-11/physics/quantity-of-heat/04-heat-capacity-thermal-capacity": {
    formulas: [
      "Thermal capacity C' = mc (J/K) — heat per kelvin for the WHOLE body",
      "Water equivalent W = mc/4200 (kg of water with the same capacity)",
      "Relation: C' = W × 4200",
    ],
    examples: [
      "Example: 0.5 kg copper (c = 385): C' = 192.5 J/K → W = 192.5/4200 ≈ 0.046 kg ≈ 46 g of water equivalent.",
      "Example: a calorimeter labelled 'water equivalent 50 g' behaves like adding 50 g of water in every heat balance.",
    ],
    importantConcepts: [
      "Thermal capacity depends on the OBJECT (mass included); specific heat is the MATERIAL property (per kg) — the pair is a favourite terminology question.",
      "Water equivalent converts any body into 'equivalent water mass' so calorimetry equations use a single specific heat.",
    ],
    examShortTricks: [
      "Convert C' ↔ W with the single factor 4200 J/kg·K — one division either way.",
      "Calorimeter correction: add the water equivalent to the water mass in heat-balance equations — omitting it is the standard experimental error.",
    ],
    importantStatements: [
      "The thermal capacity of a body is the heat required to raise its temperature by one kelvin, equal to the product of its mass and specific heat.",
      "The water equivalent of a body is the mass of water requiring the same heat for the same temperature rise.",
    ],
  },
  "class-11/physics/quantity-of-heat/05-principle-of-calorimetry": {
    formulas: [
      "Principle: heat lost = heat gained (isolated system); m₁c₁(T₁ − T) = m₂c₂(T − T₂) + W·(T − T₂)",
      "Including state changes: latent heat terms mL added where phase changes occur",
    ],
    examples: [
      "Example: steam at 100 °C condensing in water: heat released = mL_v + mc_w(100 − T) — latent term plus cooling term; forgetting mL_v is the classic error.",
      "Example: ice at 0 °C melting in warm water: m_ice × 334,000 + m_ice × 4200 × (T − 0) = heat given by water.",
    ],
    importantConcepts: [
      "The method of mixtures assumes NO heat exchange with surroundings — a real calorimeter's water equivalent and a radiation correction improve accuracy.",
      "Phase changes absorb/release heat at CONSTANT temperature — the plateau in heating curves; mixtures containing ice or steam need latent terms.",
    ],
    examShortTricks: [
      "Inventory every phase change before writing the heat balance: melting, vaporising each add mL terms at fixed T.",
      "Check the final temperature lies between the two initial temperatures — an impossible result (e.g. T above both) signals a sign error.",
    ],
    importantStatements: [
      "The principle of calorimetry states that in an isolated system the total heat lost by hot bodies equals the total heat gained by cold ones.",
      "Latent heat must be included in heat balances whenever a change of state occurs during the mixing.",
    ],
  },
  "class-11/physics/quantity-of-heat/06-newtons-law-of-cooling-statement": {
    formulas: [
      "Newton's law: dT/dt = −k(T − T_s) → T = T_s + (T₀ − T_s)e^(−kt)",
      "Small excess assumption: valid when (T − T_s) ≪ T_s (linearised radiation)",
      "Rate form: rate of fall ∝ excess temperature",
    ],
    examples: [
      "Example: tea at 80 °C in a 25 °C room cools to 50 °C in 5 min: e^(−5k) = 25/55 → k ≈ 0.157/min; at 10 min T ≈ 37 °C.",
      "Example: the same cooling curve shows faster fall when the excess is larger — the rate slows as the drink approaches room temperature.",
    ],
    importantConcepts: [
      "The law is a linearisation of Stefan's law: for small temperature excesses, radiation ∝ (T⁴ − T_s⁴) ≈ 4T_s³(T − T_s) — proportional to excess.",
      "It applies to convection-dominated cooling too — any mechanism whose rate is proportional to the excess temperature difference.",
    ],
    examShortTricks: [
      "Work with the EXCESS temperature θ = T − T_s: it decays exponentially θ = θ₀e^(−kt), independent of room temperature — the substitution simplifies every numerical.",
      "Time to halve the excess: t½ = ln2/k = 0.693/k — the cooling analogue of half-life.",
    ],
    importantStatements: [
      "Newton's law of cooling states that the rate of loss of heat of a body is proportional to the difference between its temperature and that of its surroundings.",
      "The law holds accurately for small excess temperatures, where it approximates the fourth-power radiation law.",
    ],
  },
  "class-11/physics/recent-trends-in-physics/02-big-bang-and-hubble-law-expansion-of-the-universe": {
    formulas: [
      "Hubble's law: v = H₀d with H₀ ≈ 70 km/s/Mpc; redshift z = Δλ/λ ≈ v/c for small z",
      "Age estimate: t ≈ 1/H₀ ≈ 14 billion years",
      "Evidence chain: redshift → recession → expansion → hot dense beginning (CMB at 2.7 K)",
    ],
    examples: [
      "Example: galaxy at 100 Mpc recedes at ~7000 km/s (Hubble flow) — recession velocity grows linearly with distance.",
      "Example: CMB discovered in 1965 at 2.7 K — the cooled remnant glow of the hot early universe, predicted before detection.",
    ],
    importantConcepts: [
      "Redshift of distant galaxies (recession ∝ distance) is direct evidence of expansion — not galaxies flying through space but SPACE ITSELF stretching.",
      "The Big Bang timeline: inflation → nucleosynthesis (H/He) → recombination (CMB release) → galaxy formation — each era leaves an observable signature.",
    ],
    examShortTricks: [
      "Hubble numericals: v = H₀d — convert Mpc to km (1 Mpc = 3.086×10¹⁹ km) before multiplying.",
      "Age-of-universe questions: t = 1/H₀ — dimensional analysis alone gives ~10¹⁰ years for H₀ ~ 70 km/s/Mpc.",
    ],
    importantStatements: [
      "Hubble's law states that the recessional velocity of a galaxy is proportional to its distance from us.",
      "The cosmic microwave background is the redshifted remnant radiation of the early hot universe, now at about 2.7 K.",
    ],
  },
  "class-11/physics/refraction-at-plane-surfaces/01-laws-of-refraction-and-refractive-index": {
    formulas: [
      "Snell's law: n₁ sin i = n₂ sin r; n = c/v = real depth/apparent depth",
      "Lateral shift (glass slab): d = t sin(i − r)/cos r",
      "Critical angle: sin C = 1/n (denser-to-rarer)",
    ],
    examples: [
      "Example: pool appears 2 m deep actually 2/1.33 ≈ 1.5 m — apparent depth = real/n; the 'shallow pool' illusion quantified.",
      "Example: glass n = 1.5 → C = sin⁻¹(1/1.5) ≈ 42° — angles beyond this undergo total internal reflection.",
    ],
    importantConcepts: [
      "Refraction happens because light CHANGES SPEED at the interface — frequency stays constant, wavelength changes (λ_medium = λ/n).",
      "Bending toward the normal means entering a denser (slower) medium; Snell's law quantifies what Huygens' construction explains.",
    ],
    examShortTricks: [
      "Apparent-depth problems: n = real/apparent — one ratio solves pool, coin-in-water and slab questions.",
      "Critical angle: only for dense-to-rare transitions; quote sin C = 1/n and compute in one step.",
    ],
    importantStatements: [
      "Snell's law states that the ratio of the sines of the angles of incidence and refraction equals the ratio of wave speeds, i.e. the relative refractive index.",
      "Light travelling from a denser to a rarer medium undergoes total internal reflection when the angle of incidence exceeds the critical angle.",
    ],
  },
  "class-11/physics/refraction-through-prisms/02-relation-between-prism-angle-minimum-deviation-and-refractive-index": {
    formulas: [
      "Prism formula: n = sin((A + δ_m)/2)/sin(A/2)",
      "At minimum deviation: i = e, r₁ = r₂ = A/2, ray parallel to the base",
      "Deviation: δ = i + e − A; small-angle prism: δ = (n − 1)A",
    ],
    examples: [
      "Example: A = 60°, δ_m = 40°: n = sin 50°/sin 30° = 0.766/0.5 ≈ 1.53 — the classic measurement of glass refractive index.",
      "Example: thin prism A = 5°, n = 1.5 → δ = 0.5 × 5° = 2.5° — deviation independent of incidence angle for thin prisms.",
    ],
    importantConcepts: [
      "Minimum deviation is symmetric: the ray inside the prism runs parallel to the base, and i = e — the experimental condition that makes n measurable.",
      "Dispersion follows because n varies with λ: violet bends more (higher n) → violet deviated most, red least, giving the spectrum.",
    ],
    examShortTricks: [
      "At δ_m substitute r = A/2 directly into Snell — the symmetric condition halves the algebra.",
      "Thin-prism deviation δ = (n − 1)A is independent of i — a one-line answer worth memorising.",
    ],
    importantStatements: [
      "At minimum deviation the ray passes symmetrically through the prism, and the refractive index follows from the prism formula.",
      "For a thin prism the angle of deviation is independent of the angle of incidence and equals (n − 1)A.",
    ],
  },
  "class-11/physics/thermal-expansion/02-cubical-and-superficial-expansion": {
    formulas: [
      "Area: A = A₀(1 + 2αΔT); Volume: V = V₀(1 + 3αΔT)",
      "Relations: β = 2α (superficial), γ = 3α (cubical) — same material",
      "Apparent expansion of liquid in container: γ_app = γ_liquid − γ_container",
    ],
    examples: [
      "Example: steel α = 12×10⁻⁶: a 2 m² plate at ΔT = 50 K gains ΔA = 2 × 24×10⁻⁶ × 50 = 2.4×10⁻³ m².",
      "Example: mercury in glass: γ_Hg = 180×10⁻⁶, γ_glass = 27×10⁻⁶ → apparent γ = 153×10⁻⁶ — what the thermometer actually measures.",
    ],
    importantConcepts: [
      "The factors 2α and 3α come from squaring/cubing (1 + αΔT) — the derivation is a binomial expansion to first order.",
      "Liquids can only show APPARENT expansion (container expands too); the real γ needs the container's γ subtracted.",
    ],
    examShortTricks: [
      "Coefficient ladder: γ = 3β... inverse — β = 2α, γ = 3α; give one and derive the other two mentally.",
      "Liquid-in-vessel questions: subtract coefficients (γ_real = γ_app + γ_vessel) — apparent is what you see, real is the liquid's own.",
    ],
    importantStatements: [
      "The superficial and cubical expansivities of an isotropic solid are respectively twice and thrice its linear expansivity.",
      "The apparent expansion of a liquid in a container equals the difference between the liquid's real cubical expansion and that of the container.",
    ],
  },
  "class-11/physics/thermal-expansion/04-dulong-and-petit-method-for-liquid-expansivity": {
    formulas: [
      "Dulong–Petit apparatus: γ_liquid = γ_app + γ_vessel (measuring apparent, correcting for the bulb)",
      "Balance-column method: the liquid column height compensates expansion — γ from the column shift",
    ],
    examples: [
      "Example: measured apparent γ = 150×10⁻⁶ with glass bulb γ = 27×10⁻⁶ → real γ = 177×10⁻⁶ (typical of a liquid like olive oil).",
    ],
    importantConcepts: [
      "Any liquid-expansion measurement through a vessel sees APPARENT expansion; the vessel's own expansion must be added back.",
      "The Dulong–Petit method uses a U-tube with the bulb immersed in baths at two temperatures — the liquid level difference gives the expansion directly.",
    ],
    examShortTricks: [
      "Always add the container's γ to the measured apparent value — real = apparent + vessel.",
      "Describe the apparatus in one sentence (U-tube, two baths, level difference) for the diagram mark.",
    ],
    importantStatements: [
      "The Dulong and Petit method determines the real expansivity of a liquid by measuring its apparent expansion and correcting for the expansion of the containing vessel.",
      "The real cubical expansivity of a liquid is the sum of its apparent expansivity in a given vessel and the cubical expansivity of that vessel.",
    ],
  },
  "class-11/physics/vectors/01-scalars-and-vectors": {
    formulas: [
      "Vector classification: collinear (parallel/antiparallel lines), coplanar (same plane), unit (â = a/|a|), equal (same magnitude + direction)",
      "Null vector: a + (−a) = 0 — magnitude zero, arbitrary direction",
      "Position vector: r = xi + yj + zk; |r| = √(x² + y² + z²)",
    ],
    examples: [
      "Example: a = 3i + 4j → |a| = 5, â = (3/5, 4/5) — components give the unit vector directly.",
      "Example: displacement 5 m east then 5 m north → resultant 5√2 m at 45° — vector addition in action.",
    ],
    importantConcepts: [
      "Scalars add arithmetically (mass, time, energy); vectors add geometrically (displacement, force, velocity) — the entire chapter is this distinction's consequences.",
      "Angle between vectors is measured TAIL to TAIL — a common diagram error that flips sign answers.",
    ],
    examShortTricks: [
      "Classify quantities by asking 'does direction matter?' — work and speed are scalars; momentum and velocity are vectors.",
      "Component method beats law-of-parallelogram for non-special angles: resolve, add, recombine.",
    ],
    importantStatements: [
      "Scalars are specified by magnitude alone while vectors require magnitude and direction and obey vector addition.",
      "Two vectors are equal only when they have the same magnitude and the same direction regardless of their points of application.",
    ],
  },
  "class-11/physics/vectors/04-law-of-parallelogram-of-vectors": {
    formulas: [
      "Triangle law: resultant = third side of head-to-tail triangle",
      "Parallelogram law: R = √(a² + b² + 2ab cos θ), direction tan α = b sin θ/(a + b cos θ)",
      "Polygon law: for many vectors, the closing side of the polygon is the resultant",
    ],
    examples: [
      "Example: 3 N and 4 N at 90°: R = √(9+16) = 5 N at tan⁻¹(4/3) ≈ 53° from the 3 N force.",
      "Example: same 3 N and 4 N at 60°: R = √(9+16+12) = √37 ≈ 6.1 N — angle changes everything.",
    ],
    importantConcepts: [
      "All three laws are equivalent statements of vector addition — the parallelogram's two diagonals are R and (a − b); recognising which diagonal is asked saves confusion.",
      "Special angles: θ = 0 → a+b; θ = 90° → √(a²+b²); θ = 180° → |a−b|; θ = 120° with a = b → R = a — the four anchor cases.",
    ],
    examShortTricks: [
      "Memorise the four special-angle results — most MCQs use 0°, 90°, 120° or 180°.",
      "For the direction angle, tan α = (b sin θ)/(a + b cos θ) — quote it rather than deriving.",
    ],
    importantStatements: [
      "The law of parallelogram of vectors states that the diagonal of the parallelogram formed on two vectors represents their resultant in magnitude and direction.",
      "The polygon law generalises vector addition: consecutive sides represent vectors and the closing side represents their resultant.",
    ],
  },
  "class-11/physics/vectors/06-resolution-of-a-vector": {
    formulas: [
      "Components: aₓ = a cos θ, a_y = a sin θ; a = aₓî + a_yĵ",
      "Recombination: a = √(aₓ² + a_y²), tan θ = a_y/aₓ",
      "Unit vectors: î ⊥ ĵ ⊥ k̂; any vector = sum of its components",
    ],
    examples: [
      "Example: 50 N at 37°: Fₓ = 40 N, F_y = 30 N (3-4-5 triangle in degrees ≈ 37°/53°) — recognise Pythagorean triples to skip trig.",
      "Example: projectile initial velocity u at angle θ: horizontal u cos θ (constant), vertical u sin θ (accelerated) — resolution is the whole projectile chapter's first step.",
    ],
    importantConcepts: [
      "Resolution splits a vector into perpendicular components that act independently — horizontal and vertical motions are separable, which is the foundation of 2D kinematics.",
      "Components along a direction are projections: the dot product a·n̂ is the component along n̂ — connecting this chapter to dot products.",
    ],
    examShortTricks: [
      "Recognise 3-4-5, 5-12-13, 8-15-17 triangles and 37°/53° angles — instant components without a calculator.",
      "Check resolution: components must be smaller than the vector — a component exceeding |a| signals a swapped sin/cos.",
    ],
    importantStatements: [
      "A vector may be resolved into two perpendicular components whose magnitudes are the products of the vector's magnitude with the cosine and sine of the angle it makes with the axes.",
      "The rectangular components of a vector along orthogonal axes combine to reproduce the original vector exactly.",
    ],
  },
};

export const ALIASES = {
  "class-11/physics/vectors/07-resolution-of-vectors-finding-components": "class-11/physics/vectors/06-resolution-of-a-vector",
  "class-11/physics/vectors/08-types-of-vectors": "class-11/physics/vectors/01-scalars-and-vectors",
};
