// Physics label enrichment — measurement, kinematics, vectors, dynamics, work-energy, circular, elasticity, gravitation.

export const RECORDS = {
  "class-11/physics/physical-quantities/01-physical-quantities-fundamental-and-derived": {
    KP: [
      "Seven SI base quantities with units: length (metre), mass (kilogram), time (second), current (ampere), temperature (kelvin), amount (mole), luminous intensity (candela) — everything else is built from these.",
      "Derived quantities inherit base units: speed = m/s, force = kg·m/s² (the newton), energy = kg·m²/s² (the joule) — write the unit in the final line of every numerical answer.",
    ],
    SWAP: {
      formulas: {
        "Speed unit = m/s": "Derived units from base ones: speed = distance/time = m/s; force = mass × acceleration = kg·m/s² = 1 N; energy = force × distance = kg·m²/s² = 1 J — each derived unit is its defining equation read out loud.",
      },
      importantNotes: {
        "Write the unit in the final line.": "Write the unit in the final line: 'v = 12 m/s' earns full credit, bare 'v = 12' does not — the unit is part of the answer, and dimensional slips show up there first.",
      },
    },
  },
  "class-11/physics/physical-quantities/02-dimensions-and-dimensional-formula": {
    KP: [
      "Dimensional formulas in M, L, T: [v] = LT⁻¹, [F] = MLT⁻², [Energy] = ML²T⁻² — read them off the defining equation, e.g. W = Fd gives [W] = MLT⁻²·L = ML²T⁻².",
      "Homogeneity: only quantities of like dimensions may be added or equated — x = vt + ½at² passes because both terms carry L; sin θ or e^x must have dimensionless arguments.",
    ],
    SWAP: {
      formulas: {
        "[v] = [L T^-1]": "[v] = LT⁻¹: v = d/t reads distance over time straight into dimensions; the same logic gives [a] = LT⁻² and [Force] = MLT⁻².",
        "[F] = [M L T^-2]": "[F] = MLT⁻²: from F = ma, mass times acceleration — check it against the newton's base-unit breakdown (kg·m/s²) and they agree.",
        "[Energy] = [M L^2 T^-2]": "[Energy] = ML²T⁻²: from W = F·d, (MLT⁻²)(L) = ML²T⁻² — the same dimensions as ½mv² and mgh, which is why KE and PE add in one equation.",
      },
    },
  },
  "class-11/physics/physical-quantities/03-uses-and-limitations-of-dimensional-analysis": {
    KP: [
      "Uses: check an equation's homogeneity (T = 2π√(l/g) passes, T = 2π√(l/g²) fails), convert units (1 N = 10⁵ dyne by MLT⁻²), and find how a quantity depends on variables (T ∝ √(l/g) for a pendulum).",
      "Limitations: dimensional analysis cannot find dimensionless constants (the 2π in T = 2π√(l/g) is invisible), cannot distinguish sin θ from tan θ, and fails when too many variables share dimensions.",
    ],
  },
  "class-11/physics/physical-quantities/04-precision-accuracy-significant-figures": {
    KP: [
      "Accuracy vs precision: accuracy is closeness to the true value, precision is closeness of repeated readings to EACH OTHER — a biased calliper can be precise and still wrong.",
      "Significant-figure rules: all nonzero digits count, zeros between nonzero digits count, trailing zeros after a decimal point count (2.50 has 3 s.f., 250 has 2 by convention); in multiplication/division keep the FEWEST s.f. of the inputs.",
    ],
    SWAP: {
      examShortTricks: {
        "Round once, at the end.": "Round once, at the end: carry full precision through the calculation and round only the final answer — rounding at each step (2.5 × 3.2 → 8 → 8.0) accumulates error the marker will penalise.",
      },
    },
  },
  "class-11/physics/physical-quantities/05-errors-measurement-scientific-notation-order-of-magnitude": {
    KP: [
      "Error types: systematic (zero error, calibration bias — same shift every reading) vs random (scatter — averages shrink them); fix the zero error before averaging or the bias stays in.",
      "Error chain: absolute error Δx (mean of |deviations|), relative error Δx/x, percentage error (Δx/x)×100 — relative error is what propagates: for y = x², Δy/y = 2Δx/x; for z = a/b, Δz/z = Δa/a + Δb/b.",
      "Order of magnitude rounds to the nearest power of ten: a 3 × 10⁻³ m hair is order 10⁻³, Earth's radius 6.4 × 10⁶ m is order 10⁷ — the quick sanity check for any numerical answer.",
    ],
    SWAP: {
      formulas: {
        "Absolute error Δx": "Absolute error: Δx = mean of |xᵢ − x̄| — e.g. readings 2.31, 2.33, 2.29 s give x̄ = 2.31 s and Δx = 0.013 s ≈ 0.01 s.",
        "Relative error = Δx / x": "Relative error: Δx/x — 0.01 s on 2.31 s is 0.4 %; the same 0.01 s on 0.1 s would be 10 %, which is why relative error, not absolute error, judges quality.",
        "Percentage error = (Δx / x) × 100%": "Percentage error: (Δx/x) × 100 % — quote it with the result: 'T = 2.31 ± 0.01 s (0.4 %)'; multiplication adds the percentage errors of every factor.",
      },
      importantNotes: {
        "Use the same unit in Δx and x.": "Use the same unit in Δx and x: 0.01 s against 2.31 s is fine, but 1 cm against 2.31 m must first become 0.01 m — mixing units in an error ratio is a silent factor-of-100 error.",
      },
      examShortTricks: {
        "Fix a zero error before averaging.": "Fix a zero error before averaging: a micrometer reading 0.02 mm at closed jaws shifts every measurement by that amount — subtract it first; averaging cannot remove a systematic error.",
      },
    },
  },
  "class-11/physics/mechanics/dimensions": {
    C: [
      "Dimensional homogeneity — every term added or equated must carry the same dimensions: x = vt + ½at² works because vt (LT⁻¹·T = L) and at² (LT⁻²·T² = L) both give length. Example: the equation T = 2π√(l/g) is dimensionally consistent, T = 2π√(l/g²) is not, and the check takes one line.",
      "Dimensional formula of a quantity — powers of M, L, T read from the defining equation: [v] = LT⁻¹, [F] = MLT⁻², [Energy] = ML²T⁻². Example: pressure P = F/A gives MLT⁻²/L² = ML⁻¹T⁻², which is also the pascal's base-unit form.",
      "Uses of dimensions — testing equations, converting units and deriving dependences: from T ∝ lᵃgᵇmᶜ for a pendulum, solving dimensions gives a = ½, b = −½, c = 0 (mass cannot enter). Example: the derivation lands on T = k√(l/g) with k undetermined — the 2π needs experiment, the dependence needs only dimensions.",
      "Limitations — dimensionless constants, additive constants and trig/log arguments stay invisible: s = ut + ½at² and s = ut + at² are dimensionally identical but only one is right. Example: ½ is dimensionless, so dimensional analysis can never find it.",
    ],
    T: [
      "Check x = vt + ½at² dimensionally — show [vt] = LT⁻¹·T = L and [at²] = LT⁻²·T² = L, both equal to [x], then note the ½ is dimensionless and thus untestable.",
    ],
    KP: [
      "Only like dimensions may be added or equated — [v] = LT⁻¹ and [F] = MLT⁻² cannot enter the same sum; the rule that makes dimensional checking possible.",
      "Convert units before substituting: 72 km/h is 20 m/s — a factor of 3.6 the equation will not forgive; state the conversion in the working.",
      "Quote the unit with the result: 'F = 12 N' is an answer, 'F = 12' is not — the unit belongs to the physics, not the decoration.",
    ],
    SWAP: {
      formulas: {
        "[v]=LT⁻¹; [a]=LT⁻²; [F]=MLT⁻².": "Core dimensional formulas: [v] = LT⁻¹, [a] = LT⁻², [F] = MLT⁻² — derive each from its defining equation (v = d/t, a = v/t, F = ma) rather than memorising.",
      },
      importantNotes: {
        "Only like dimensions may be added.": "Only like dimensions may be added: convert every term to the same dimensions before summing — 5 m + 3 s is meaningless, and so is 5 m/s + 3 m/s² in any equation that claims to balance.",
      },
      examShortTricks: {
        "[v]=LT⁻¹; [a]=LT⁻²; [F]=MLT⁻².": "Memorise three and derive the rest: [v] = LT⁻¹, [a] = LT⁻², [F] = MLT⁻² — energy (ML²T⁻²), pressure (ML⁻¹T⁻²) and power (ML²T⁻³) all follow in one line each.",
      },
      importantStatements: {
        "Only like dimensions may be added.": "Physical equations are dimensionally homogeneous statements: adding meters to seconds is not a mistake in arithmetic but a mistake in physics — the equation is wrong before the numbers are tried.",
      },
    },
  },
  "class-11/physics/mechanics/errors": {
    C: [
      "Systematic vs random error — systematic shifts every reading the same way (zero error, calibration bias) and survives averaging; random scatter averages out. Example: a micrometer reading 0.02 mm with jaws closed biases every wire diameter by +0.02 mm — subtract it first; no amount of averaging removes it.",
      "Mean and absolute error — x̄ = Σxᵢ/N, then Δx = mean of |xᵢ − x̄|. Example: readings 2.31, 2.33, 2.29 s give x̄ = 2.31 s and Δx ≈ 0.01 s; report T = (2.31 ± 0.01) s.",
      "Relative and percentage error — Δx/x and (Δx/x)×100 %; products and quotients ADD relative errors. Example: density ρ = m/V with Δm/m = 1 % and ΔV/V = 2 % gives Δρ/ρ = 3 % — the largest error dominates the answer.",
    ],
    KP: [
      "Systematic errors are not removed by averaging — they shift every reading identically (zero error, calibration drift); identify and correct them before the arithmetic.",
      "Convert units before substituting: 0.02 mm is 2 × 10⁻⁵ m — an error quoted in the wrong unit inflates or deflates the ratio silently.",
      "Quote the unit with the result: report (2.31 ± 0.01) s, never (2.31 ± 0.01) — the error's unit is the measurement's unit.",
    ],
    SWAP: {
      formulas: {
        "Mean x̄=Σxi/N.": "Mean and spread: x̄ = Σxᵢ/N, then Δx = mean of |xᵢ − x̄| — for 2.31, 2.33, 2.29 s: x̄ = 2.31 s, Δx ≈ 0.01 s, reported as (2.31 ± 0.01) s.",
      },
      examShortTricks: {
        "Mean x̄=Σxi/N.": "Mean x̄ = Σxᵢ/N then Δx from the deviations — and remember relative error Δx/x is what multiplies through products: quote percentage error with the answer.",
      },
    },
  },
  "class-11/physics/mechanics/l-s-a-q-and-n": {
    C: [
      "SI base units and derived units — seven bases (m, kg, s, A, K, mol, cd) build every derived unit: N = kg·m/s², J = N·m, W = J/s, Pa = N/m². Example: a '2-horsepower' motor is ~1,500 W, and quoting 1,500 J/s is the same thing in base units.",
      "Supplementary and accepted units — radian (plane angle) and steradian (solid angle) are dimensionless supplements; litre, tonne and electron-volt are accepted non-SI units. Example: an electron-volt is 1.6 × 10⁻¹⁹ J — the energy unit atomic physics actually works in.",
      "Accuracy and precision — accuracy is agreement with the true value; precision is agreement among repeats. Example: three readings 9.78, 9.81, 9.79 m/s² are precise; they are accurate only if g really is 9.8 there.",
      "Quantity symbols and unit names — quantities are italic (m, t, F), units roman upright (kg, s, N) and never pluralised or capitalised wrongly (5 newtons, not 5 Newtons). Example: '5 N' and '5 newton' — the symbol capitalises, the name does not.",
      "Numericals with unit conversion — convert to SI before substituting: 72 km/h → 20 m/s, 2.7 g/cm³ → 2,700 kg/m³. Example: density of aluminium quoted as 2.7 g/cm³ becomes 2,700 kg/m³ by multiplying by 1,000 twice — a ×10⁶ shift in one step.",
    ],
    T: [
      "Convert 2.7 g cm⁻³ to kg m⁻³ — show the two-step: 2.7 g = 2.7 × 10⁻³ kg and 1 cm³ = 10⁻⁶ m³, so 2.7 × 10⁻³/10⁻⁶ = 2,700 kg/m³; state that g/cm³ → kg/m³ is ×1,000.",
    ],
    KP: [
      "Convert units before substituting: 72 km/h = 20 m/s and 2.7 g/cm³ = 2,700 kg/m³ — do it in the working line, not in your head.",
      "Quote the unit with the result: every numerical answer carries its unit; '12' alone is a number, not a physical quantity.",
    ],
    SWAP: {
      examNotes: {
        "Convert 2.7 g cm⁻³ to kg m⁻³.": "Convert 2.7 g cm⁻³ to kg m⁻³ in the working: (2.7 × 10⁻³ kg)/(10⁻⁶ m³) = 2,700 kg/m³ — then use SI in the formula; mixing g/cm³ with N and m silently costs a factor of a thousand.",
      },
    },
  },
  "class-11/physics/mechanics/m-p-errors": {
    C: [
      "Mean, absolute error and reporting — x̄ = Σxᵢ/N and Δx = mean of |xᵢ − x̄|; report (x̄ ± Δx) with unit. Example: three period timings 2.03, 2.05, 2.04 s give (2.04 ± 0.01) s — the ± is the honest range, not decoration.",
      "Propagation in products and quotients — relative errors ADD: for ρ = m/V, Δρ/ρ = Δm/m + ΔV/V. Example: 1 % mass error and 2 % volume error give 3 % density error — the dominant measurement sets the quality ceiling.",
      "Propagation in powers — relative error MULTIPLIES by the exponent: for T² ∝ l, Δ(T²)/T² = Δl/l; for V = r³, ΔV/V = 3Δr/r. Example: a 1 % error in a sphere's radius becomes 3 % in its volume — powers punish small errors.",
    ],
    KP: [
      "Convert units before substituting: put Δx and x in the same unit before forming the ratio — 0.02 mm against 2.31 m is 8.7 × 10⁻⁶, not a percentage.",
      "Quote the unit with the result: (2.31 ± 0.01) s and (3 %) — the report is incomplete without both.",
    ],
  },
  "class-11/physics/mechanics/physical-quantity": {
    C: [
      "Physical quantity = magnitude + unit — a measurement without a unit is a number, not a quantity. Example: '5' says nothing; '5 kg', '5 s' and '5 N' are three different physical facts.",
      "Fundamental and derived quantities — seven bases (length, mass, time, current, temperature, amount, luminous intensity) build the rest. Example: speed (m/s), force (kg·m/s²) and energy (kg·m²/s²) are derived, each traceable to base units.",
      "SI prefixes scale units by powers of ten — milli (10⁻³), centi (10⁻²), kilo (10³), mega (10⁶), giga (10⁹). Example: 1 GHz processor and 500 nm light sit seven orders apart on the same ladder.",
      "Rounding and significant figures — keep the inputs' least precise figure count; 2.50 s has three significant figures, 0.025 has two. Example: multiplying 8.764 (4 s.f.) by 2.1 (2 s.f.) must report 2 s.f. — 18, not 18.404.",
      "Order of magnitude — round to the nearest power of ten for sanity checks: a human is order 10⁰ m tall, a cell 10⁻⁵ m, an atom 10⁻¹⁰ m. Example: if a computed atom size comes out 10⁻³ m, the arithmetic is wrong before checking.",
    ],
    KP: [
      "A measurement needs a unit: 5 kg and 5 s are different quantities; 5 alone is just a number — write the unit every time.",
      "Convert units before substituting: 72 km/h → 20 m/s before v = d/t; the factor 3.6 belongs in the working.",
      "Quote the unit with the result: the final line reads 'E = 4.5 × 10³ J' — unit included, exponent tidy, significant figures honest.",
    ],
    SWAP: {
      formulas: {
        "1 N=1 kg m s⁻²; 1 J=1 kg m² s⁻².": "Base-unit anatomy: 1 N = 1 kg·m/s² and 1 J = 1 kg·m²/s² = 1 N·m — every derived unit is its defining equation in base units, which is also how dimensional checks work.",
      },
      importantNotes: {
        "A measurement needs a unit.": "A measurement needs a unit: carry it through every line of the numerical — losing the unit midway is how '20' appears where '20 m/s' was meant.",
      },
      examShortTricks: {
        "1 N=1 kg m s⁻²; 1 J=1 kg m² s⁻².": "Sanity-check with base units: 1 N = 1 kg·m/s², 1 J = 1 kg·m²/s² — if a force answer arrives in kg·m/s, the equation used was wrong, and the units said so before the arithmetic did.",
      },
      importantStatements: {
        "A measurement needs a unit.": "A number becomes a physical quantity only when a unit is attached — the unit carries the scale (metres vs miles) and the kind (length vs time), and without it the value is meaningless.",
      },
    },
  },
  "class-11/physics/mechanics/s-f-rules": {
    C: [
      "Significant-figure counting — nonzero digits, trapped zeros and trailing zeros after a decimal point all count: 2.50 has 3 s.f., 0.025 has 2, 250 is ambiguous (write 2.5 × 10²). Example: 1.20 × 10³ m has 3 s.f. even though it is '1200 m'.",
      "Rounding rules — round half up (or to even, stated once) at the FINAL step only: 8.764 × 2.1 = 18.4044 → 2 s.f. → 18. Example: rounding at each step (8.764→8.8, then 8.8×2.1 = 18.48→18) can shift the last digit — carry precision, round once.",
      "Error bounds from s.f. — a value quoted as 2.5 implies 2.45–2.55, i.e. ±0.05; significant figures ARE an error statement. Example: 9.8 m/s² carries ±0.05, so computing with it caps the answer at 2 s.f.",
    ],
    T: [
      "Round 8.764 × 2.1 correctly — 8.764 has 4 s.f., 2.1 has 2, so the product reports 2 s.f.: 18.4044 → 18; state the rule (fewest s.f. wins in multiplication) in the working.",
    ],
    KP: [
      "Absolute errors add for a sum: (2.31 ± 0.01) + (1.20 ± 0.03) = (3.51 ± 0.04) s — errors never cancel by addition, they accumulate.",
      "Convert units before substituting: match units first, then apply s.f. rules to the final number — 72 km/h and 20 m/s carry the same physics but different digit counts.",
      "Quote the unit with the result: 18 s, not 18 — significant figures without a unit are a maths exercise, not physics.",
    ],
    SWAP: {
      examNotes: {
        "Round 8.764×2.1 correctly.": "Round 8.764 × 2.1 once, at the end: product 18.4044, fewest s.f. is 2, answer 18 — show the unrounded product and the rounding step; both earn the method mark.",
      },
    },
  },
  "class-11/physics/mechanics/vector": {
    C: [
      "Scalar vs vector — scalars carry magnitude only (mass 5 kg, speed 20 m/s); vectors carry magnitude AND direction (velocity 20 m/s north, force 10 N at 30°). Example: driving a full circle at constant 20 m/s has zero displacement — the vector said so all along.",
      "Vector addition by components — resolve, add x and y separately, recombine: R = √(Rx² + Ry²), θ = tan⁻¹(Ry/Rx). Example: 3 N east + 4 N north = 5 N at 53° — never '3 + 4 = 7 N', that arithmetic belongs to scalars.",
      "Dot and cross products — A·B = AB cos θ (scalar, work), |A×B| = AB sin θ (vector, torque), with direction by right-hand rule. Example: W = F·d uses the dot (θ = 0 gives full Fd; θ = 90° gives zero), while τ = r×F uses the cross.",
    ],
    KP: [
      "Components add separately: 3 N east + 4 N north is 5 N at 53°, not 7 N — resolve, add, recombine.",
      "Convert units before substituting: match metres with metres before the Pythagoras step — mixing cm with m inflates one component silently.",
      "Quote the unit with the result: 'R = 5 N at 53° north of east' — magnitude, unit AND direction; a vector answer missing direction is half an answer.",
    ],
    SWAP: {
      formulas: {
        "A·B=ABcosθ; |A×B|=ABsinθ.": "Dot and cross: A·B = AB cos θ (scalar; θ = 90° gives zero — perpendicular vectors do no work on each other) and |A×B| = AB sin θ (vector; θ = 0 gives zero — parallel vectors make no torque).",
      },
      examShortTricks: {
        "A·B=ABcosθ; |A×B|=ABsinθ.": "One-line distinguishers: dot = AB cos θ (zero for perpendicular; used in work), cross = AB sin θ (zero for parallel; used in torque) — pick the product by which way the zero must fall.",
      },
    },
  },
  "class-11/physics/kinematics/01-motion-frame-of-reference-and-branches-of-mechanics": {
    C: [
      "Frame of reference — the observer's coordinate system against which motion is measured; motion is meaningless without naming one. Example: a passenger sitting still relative to the train is moving at 20 m/s relative to the platform — both statements are correct once the frame is named.",
      "Inertial frame — one in which Newton's first law holds (no acceleration); the train moving at constant velocity is inertial, the braking train is not. Example: in a braking bus, loose objects 'lurch forward' with no force acting — non-inertial frames invent pseudo-forces.",
      "Branches of mechanics — kinematics (description: displacement, velocity, acceleration), dynamics (causes: force, mass), statics (equilibrium). Example: 'the ball reached 20 m/s' is kinematics; 'the kick supplied the 20 m/s' is dynamics.",
      "Relative velocity — v_AB = v_A − v_B (velocity of A as seen from B); subtract vectors component-wise. Example: two cars at 20 m/s and 15 m/s in the same lane close at 5 m/s; head-on they close at 35 m/s — same speeds, different relative velocity.",
    ],
    T: [
      "Explain relative velocity with the two-cars example: same direction 20 and 15 m/s → v_rel = 5 m/s; opposite directions → 35 m/s — then state that v_AB = v_A − v_B handles both cases once vectors carry signs.",
    ],
    KP: [
      "Name the frame in the first line: 'at rest' and 'moving' are frame-relative — the same passenger is still in the train frame and 20 m/s in the platform frame.",
      "Convert units before substituting: 72 km/h and 15 m/s in one relative-velocity problem must become the same unit first — 20 m/s vs 15 m/s.",
      "Quote the unit with the result: relative velocity '5 m/s toward the rear car' — direction included, because relative velocity is a vector.",
    ],
    SWAP: {
      formulas: {
        "v_AB = v_A − v_B": "Relative velocity: v_AB = v_A − v_B, subtracted component-wise — two cars at 20 and 15 m/s in the same lane: 5 m/s closing; head-on: 35 m/s.",
      },
      examShortTricks: {
        "Name the frame in the first line.": "Name the frame in the first line — 'the ball is moving' is incomplete until you say relative to WHAT; half the marks in relative-motion questions sit in that one sentence.",
      },
      universalFacts: {
        "v_AB = v_A − v_B": "Relative velocity v_AB = v_A − v_B is antisymmetric: v_AB = −v_BA — if you see the car approach at 5 m/s, it sees you approach at 5 m/s in the opposite sense.",
      },
    },
  },
  "class-11/physics/kinematics/03-equation-of-motion-graphical": {
    SWAP: {
      examShortTricks: {
        "\"Missing t? Use v² = u² + 2as.\"": "Missing t? Use v² = u² + 2as — the t-free equation; a car braking from 20 m/s to rest over 25 m gives a = −(20²)/(2×25) = −8 m/s² without ever asking how long it took.",
      },
    },
  },
  "class-11/physics/kinematics/04-equations-of-motion-graphical": {
    C: [
      "Constant-acceleration equations — v = u + at, s = ut + ½at², v² = u² + 2as; each solves for a different unknown. Example: braking from 20 m/s over 25 m without timing: v² = u² + 2as → a = −8 m/s².",
      "v–t graph geometry — slope is acceleration, area under the curve is displacement. Example: a trapezoid v–t graph (accelerate, cruise, brake) splits into triangle + rectangle + triangle, and the areas add to total distance.",
      "Free fall — a = g = 9.8 m/s² downward, air resistance ignored; up is deceleration, down is acceleration, and v at the top of flight is zero while a is NOT zero. Example: a ball thrown up at 19.6 m/s rises for exactly 2 s and returns in another 2 s — symmetry the equations guarantee.",
    ],
    T: [
      "Derive the equations of motion from the v–t graph: slope gives v = u + at; area (rectangle ut + triangle ½at²) gives s = ut + ½at²; eliminate t between the two to get v² = u² + 2as — one graph, three equations.",
    ],
    KP: [
      "Free fall uses a = g downward: thrown-up objects decelerate at +9.8 m/s² (taking up as positive), fall back accelerating — the sign convention must be stated once and kept.",
      "Convert units before substituting: 72 km/h is 20 m/s — the equations assume SI; a km/h input silently multiplies every answer by 3.6.",
      "Quote the unit with the result: 's = 25 m', 'a = −8 m/s²' — the minus sign means opposite to the chosen positive direction, and the unit must still ride along.",
    ],
    SWAP: {
      formulas: {
        "v = u + at": "v = u + at: final velocity from initial velocity, acceleration and time — a car from rest at 2 m/s² for 5 s reaches 10 m/s; the slope of the v–t graph IS this equation.",
        "s = ut + (1/2)at^2": "s = ut + ½at²: displacement as rectangle (ut) plus triangle (½at²) on the v–t graph — from rest, s = ½at²: 5 s at 2 m/s² covers 25 m.",
        "v^2 = u^2 + 2as": "v² = u² + 2as: the time-free equation — braking 20 m/s to rest over 25 m gives a = −400/50 = −8 m/s²; use it whenever t is neither given nor asked.",
      },
      universalFacts: {
        "v = u + at": "v = u + at is the slope statement of the v–t graph: constant acceleration makes velocity change linearly — 2 m/s² for 5 s adds exactly 10 m/s.",
        "s = ut + (1/2)at^2": "s = ut + ½at² is the area statement of the v–t graph: rectangle plus triangle — the graph derives all three equations without algebra.",
      },
    },
  },
};

export const ALIASES = {};
