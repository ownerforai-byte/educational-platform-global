package com.ravikisan.platform.compose.ui.screens.mockexams.local

import com.ravikisan.platform.compose.core.logic.EntranceQuestion

/**
 * Entrance MCQ bank — faithful Kotlin port of the website's hand-authored
 * `frontend/lib/entrance-questions/` (physics, physics-12, chemistry,
 * chemistry-12, biology, biology-12, mathematics, mathematics-12, languages),
 * compiled into the app exactly as the TS is compiled into the web bundle.
 * Every question, option, answer index, "why" and exam tag is preserved
 * field-for-field; the golden `core/logic/MockExam.kt` assembler consumes it.
 *
 * Key scheme (port of `index.ts` + `mcqPoolFor` in
 * `frontend/components/study/mock-exams-view.tsx`):
 *  - `subjectKey` = `classSlug/subjectSlug` with the SYLLABUS class slugs
 *    `class-11-notes` / `class-12-notes` (the website's goal-subject keys).
 *  - Subject aliases resolve first (`math` → mathematics); each subject's
 *    bank list is the class-11 banks FOLLOWED BY the class-12 banks, and a
 *    unit resolves to the FIRST bank whose `units` contains it (lowercased),
 *    falling back to the wildcard `"*"` bank (english/nepali shared papers).
 *  - The pool iterates the subject's syllabus units IN SYLLABUS ORDER and
 *    dedupes by question text (first occurrence wins). Because the combined
 *    bank list is scanned in order, a class-12 unit can resolve to a class-11
 *    bank alias — exactly like the web: class-12 chemistry `hydrocarbons`
 *    serves the class-11 hydrocarbons set, and class-12 mathematics
 *    `limits-and-continuity` serves the class-11 calculus set.
 */

/** One authored unit set — TS `EntranceUnitBank` (unit aliases included). */
internal data class EntranceUnitBank(
    val units: List<String>,
    val questions: List<EntranceQuestion>,
)

// ---------------------------------------------------------------------------
// physics.ts — unit slugs mirror the class-11 physics syllabus.
// ---------------------------------------------------------------------------

private val PHYSICS_ENTRANCE: List<EntranceUnitBank> = listOf(
    EntranceUnitBank(
        units = listOf("physical-quantities", "mechanics"),
        questions = listOf(
            EntranceQuestion(q = "The dimensional formula of Planck's constant is the same as that of:", options = listOf("Angular momentum", "Linear momentum", "Energy", "Power"), answer = 0, why = "[h] = [E]/[f] = ML²T⁻¹, identical to angular momentum L = mvr.", exam = "CEE 2080"),
            EntranceQuestion(q = "Which pair of physical quantities has the same dimensions?", options = listOf("Work and torque", "Force and power", "Momentum and energy", "Pressure and force"), answer = 0, why = "Both are force × distance (ML²T⁻²) — the classic dimension trap.", exam = "IOE 2079"),
            EntranceQuestion(q = "If force F, length L and time T are base quantities, the dimension of mass is:", options = listOf("FL⁻¹T²", "FL⁻¹T⁻²", "FLT²", "FLT⁻²"), answer = 0, why = "F = ma → M = F/a = F/(L/T²) = FL⁻¹T².", exam = "CEE 2078"),
            EntranceQuestion(q = "Significant figures in 0.00650 are:", options = listOf("3", "5", "2", "6"), answer = 0, why = "Leading zeros never count; trailing zero after decimal does → 6, 5, 0.", exam = "NEB Board"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("vectors"),
        questions = listOf(
            EntranceQuestion(q = "The magnitude of the resultant of two equal forces F acting at 120° is:", options = listOf("F", "2F", "F√2", "F√3"), answer = 0, why = "R = 2F cos(120°/2) = 2F cos60° = F — the equal-angle staple.", exam = "CEE 2080"),
            EntranceQuestion(q = "If A·B = 0 and A × B = 0, then:", options = listOf("Both A and B are null vectors", "A and B are parallel", "A and B are perpendicular", "One of them is a unit vector"), answer = 0, why = "Dot zero needs 90°; cross zero needs 0°/180° — only |A|=0 or |B|=0 satisfies both.", exam = "IOE 2078"),
            EntranceQuestion(q = "The angle between A = 3î + 4ĵ and the x-axis is:", options = listOf("tan⁻¹(4/3)", "tan⁻¹(3/4)", "45°", "sin⁻¹(3/5)"), answer = 0, why = "tan θ = y-component/x-component = 4/3.", exam = "CEE 2079"),
            EntranceQuestion(q = "A vector perpendicular to both î + ĵ and ĵ + k̂ is:", options = listOf("î − 2ĵ + k̂", "î + ĵ + k̂", "î − ĵ", "ĵ − k̂"), answer = 0, why = "Take the cross product — it's orthogonal to both by construction.", exam = "IOE 2080"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("kinematics"),
        questions = listOf(
            EntranceQuestion(q = "A body is thrown up with velocity u. Time to return to the thrower is:", options = listOf("2u/g", "u/g", "u²/2g", "√(2u/g)"), answer = 0, why = "Time up = u/g; symmetric descent doubles it.", exam = "CEE 2079"),
            EntranceQuestion(q = "For a body starting from rest with uniform acceleration a, distance in the nth second is:", options = listOf("a/2 (2n − 1)", "a(2n − 1)", "an", "a(n − 1)"), answer = 0, why = "sₙ = u + a/2 (2n−1) with u = 0 — memorise the half-factor.", exam = "IOE 2079"),
            EntranceQuestion(q = "A ball dropped from a tower strikes the ground in 3 s. The tower's height is (g = 10):", options = listOf("45 m", "30 m", "90 m", "15 m"), answer = 0, why = "h = ½gt² = ½ × 10 × 9 = 45 m.", exam = "CEE 2078"),
            EntranceQuestion(q = "The velocity-time graph of a body is a straight line not through the origin. Its displacement equals:", options = listOf("Area under the line", "Slope of the line", "Intercept only", "Twice the slope"), answer = 0, why = "Area under v–t is always displacement; slope is acceleration.", exam = "NEB Board"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("dynamics"),
        questions = listOf(
            EntranceQuestion(q = "A 2 kg block on a frictionless surface is pushed by 10 N. Its acceleration is:", options = listOf("5 m/s²", "20 m/s²", "0.2 m/s²", "12 m/s²"), answer = 0, why = "a = F/m = 10/2.", exam = "CEE 2081"),
            EntranceQuestion(q = "In a lift accelerating upward with a, the apparent weight of mass m is:", options = listOf("m(g + a)", "m(g − a)", "mg", "ma"), answer = 0, why = "N − mg = ma → N = m(g + a); downward acceleration subtracts.", exam = "IOE 2079"),
            EntranceQuestion(q = "The impulse of a force is equal to change in:", options = listOf("Momentum", "Energy", "Velocity", "Acceleration"), answer = 0, why = "J = FΔt = Δp — the definition, always momentum.", exam = "CEE 2080"),
            EntranceQuestion(q = "For a rocket, thrust equals:", options = listOf("v(dM/dt)", "M(dv/dt) × M", "½v²(dM/dt)", "v²M"), answer = 0, why = "F = v·(dm/dt): exhaust velocity times mass flow rate.", exam = "IOE 2078"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("work-energy-and-power", "work-energy-power"),
        questions = listOf(
            EntranceQuestion(q = "A spring of constant k is stretched by x. Its PE is:", options = listOf("½kx²", "kx²", "½kx", "2kx²"), answer = 0, why = "Area under F–x graph = ½kx² — watch for the missing ½ in options.", exam = "CEE 2080"),
            EntranceQuestion(q = "A pump lifts 60 kg of water per minute through 10 m (g = 10). Its power is:", options = listOf("100 W", "600 W", "6000 W", "10 W"), answer = 0, why = "P = mgh/t = (60 × 10 × 10)/60 = 100 W.", exam = "IOE 2079"),
            EntranceQuestion(q = "Work done by centripetal force in uniform circular motion is:", options = listOf("Zero", "mv²/r", "mvr", "2πr·mv²/r"), answer = 0, why = "Force ⟂ displacement at every instant → zero work.", exam = "CEE 2079"),
            EntranceQuestion(q = "If kinetic energy is doubled, momentum becomes:", options = listOf("√2 times", "2 times", "4 times", "1/√2 times"), answer = 0, why = "KE = p²/2m → p ∝ √KE.", exam = "CEE 2081"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("circular-motion"),
        questions = listOf(
            EntranceQuestion(q = "A car rounds a frictionless banked curve at the design speed. The normal reaction is:", options = listOf("mg/cos θ", "mg cos θ", "mg sin θ", "mg"), answer = 0, why = "N cos θ = mg on a frictionless bank — N is LARGER than mg.", exam = "IOE 2079"),
            EntranceQuestion(q = "At the top of a vertical circle, minimum speed for string tension to just vanish is:", options = listOf("√(gr)", "√(2gr)", "√(5gr)", "2√(gr)"), answer = 0, why = "mg = mv²/r at the top → v = √(gr); the √5gr figure belongs to the bottom.", exam = "CEE 2080"),
            EntranceQuestion(q = "Centripetal acceleration of a body with constant speed v on a circle of radius r is directed:", options = listOf("Toward the centre", "Away from centre", "Along velocity", "Along tangent"), answer = 0, why = "Definition — always central; 'centrifugal' is the rotating-frame fiction.", exam = "NEB Board"),
            EntranceQuestion(q = "A conical pendulum of length l at angle θ has period:", options = listOf("2π√(l cos θ/g)", "2π√(l/g)", "2π√(l sin θ/g)", "π√(l cos θ/g)"), answer = 0, why = "Effective radius r = l sinθ; T = 2π√(r/g·tanθ) simplifies to l cosθ/g.", exam = "IOE 2080"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("gravitation"),
        questions = listOf(
            EntranceQuestion(q = "If the Earth's radius shrinks to half with mass constant, g at the surface becomes:", options = listOf("4g", "2g", "g/2", "g/4"), answer = 0, why = "g = GM/R² ∝ 1/R² — halving R quadruples g.", exam = "CEE 2080"),
            EntranceQuestion(q = "Escape velocity from Earth is 11.2 km/s. From a planet of same density but twice the radius it is:", options = listOf("22.4 km/s", "11.2 km/s", "5.6 km/s", "15.8 km/s"), answer = 0, why = "vₑ ∝ R√ρ — same density, double R → double vₑ.", exam = "IOE 2079"),
            EntranceQuestion(q = "The orbital period of a satellite very close to Earth's surface is about:", options = listOf("84 minutes", "24 hours", "365 days", "12 hours"), answer = 0, why = "T = 2π√(R/g) ≈ 84.4 min — the famous parking-orbit-fact.", exam = "CEE 2079"),
            EntranceQuestion(q = "Weight of a body at the centre of the Earth is:", options = listOf("Zero", "Maximum", "mg/2", "Infinite"), answer = 0, why = "g decreases linearly to zero at the centre (shell theorem).", exam = "CEE 2078"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("elasticity"),
        questions = listOf(
            EntranceQuestion(q = "Poisson's ratio of a material cannot exceed:", options = listOf("0.5", "1", "2", "0.1"), answer = 0, why = "Theoretical limit σ ≤ 0.5 for volume conservation; real metals ~0.3.", exam = "IOE 2079"),
            EntranceQuestion(q = "The Young's modulus of a wire is Y. Breaking stress depends on:", options = listOf("Material only", "Length", "Radius", "Both length and radius"), answer = 0, why = "Breaking stress is a material property — independent of geometry.", exam = "CEE 2080"),
            EntranceQuestion(q = "Two wires of same material, lengths l and 2l, radii r and 2r, carry equal loads. Elongation ratio is:", options = listOf("2:1", "1:2", "1:1", "4:1"), answer = 0, why = "Δl ∝ l/r² → (l/r²)/(2l/4r²) = 2.", exam = "CEE 2081"),
            EntranceQuestion(q = "Elastic potential energy per unit volume of a stretched wire is:", options = listOf("½ × stress × strain", "stress × strain", "Y × strain²", "½Y × strain"), answer = 0, why = "u = ½σε — the area of the σ–ε triangle.", exam = "IOE 2080"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("heat-and-temperature", "quantity-of-heat", "rate-of-heat-flow", "thermal-expansion"),
        questions = listOf(
            EntranceQuestion(q = "A metal disc is heated. Its hole diameter will:", options = listOf("Increase", "Decrease", "Stay same", "First increase then decrease"), answer = 0, why = "Thermal expansion opens the hole too — everything scales up, never shrink.", exam = "CEE 2080"),
            EntranceQuestion(q = "The ratio of thermal conductivities of two rods of equal length and area in series carrying steady heat is 2:1. Temperature drop ratio is:", options = listOf("2:1", "1:2", "1:1", "4:1"), answer = 0, why = "Same heat current: ΔT ∝ 1/K — poorer conductor drops more temperature.", exam = "IOE 2079"),
            EntranceQuestion(q = "At what temperature do Celsius and Fahrenheit readings coincide?", options = listOf("−40°", "0°", "40°", "−273°"), answer = 0, why = "F = 9C/5 + 32; set C = F → C = −40. The classic.", exam = "CEE 2078"),
            EntranceQuestion(q = "Coefficient of areal expansion of a solid is nearly:", options = listOf("2α", "3α", "α", "α/2"), answer = 0, why = "β = 2α, γ = 3α — the 2/3 ladder.", exam = "NEB Board"),
            EntranceQuestion(q = "Water shows anomalous expansion at:", options = listOf("4 °C", "0 °C", "100 °C", "−4 °C"), answer = 0, why = "Density peaks at 4 °C — why lakes freeze top-down.", exam = "CEE 2079"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("ideal-gas"),
        questions = listOf(
            EntranceQuestion(q = "At constant pressure, if volume of a gas doubles, its temperature (K) becomes:", options = listOf("Double", "Half", "Same", "Four times"), answer = 0, why = "Charles's law V ∝ T at fixed P.", exam = "CEE 2079"),
            EntranceQuestion(q = "Mean kinetic energy of an ideal gas molecule depends only on:", options = listOf("Temperature", "Pressure", "Volume", "Mass"), answer = 0, why = "(3/2)kT — independent of gas species.", exam = "IOE 2080"),
            EntranceQuestion(q = "rms speed of gas molecules at 27 °C is v. At 927 °C it becomes:", options = listOf("2v", "v√2", "4v", "v/2"), answer = 0, why = "v ∝ √T(K): 300 K → 1200 K is 4× temperature, 2× speed.", exam = "CEE 2081"),
            EntranceQuestion(q = "For an ideal gas, Cp − Cv equals:", options = listOf("R", "R/2", "3R/2", "Zero"), answer = 0, why = "Mayer's relation — exact for ideal gases.", exam = "IOE 2078"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("electric-charges", "electric-field"),
        questions = listOf(
            EntranceQuestion(q = "Two charges +q and −q separated by d form a dipole. Field on the equatorial line at distance r (r ≫ d) falls as:", options = listOf("1/r³", "1/r²", "1/r", "1/r⁴"), answer = 0, why = "Dipole fields fall as 1/r³ — faster than a point charge.", exam = "IOE 2079"),
            EntranceQuestion(q = "Electric field inside a charged hollow conductor is:", options = listOf("Zero everywhere inside", "Maximum at centre", "Same as at surface", "Depends on charge"), answer = 0, why = "Electrostatic shielding — the shell theorem's E-field face.", exam = "CEE 2080"),
            EntranceQuestion(q = "Force between two charges in a medium of dielectric constant K compared to vacuum becomes:", options = listOf("1/K times", "K times", "K² times", "Unchanged"), answer = 0, why = "Coulomb's law divides by K in a dielectric.", exam = "CEE 2079"),
            EntranceQuestion(q = "The unit of electric flux is:", options = listOf("N·m²/C", "N/C", "C/m²", "V·m"), answer = 0, why = "E·A — also equal to V·m; N·m²/C is the standard form.", exam = "IOE 2078"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("potential-potential-difference-and-potential-energy", "capacitor"),
        questions = listOf(
            EntranceQuestion(q = "A capacitor is charged then disconnected and the plates pulled apart. The energy:", options = listOf("Increases", "Decreases", "Stays same", "Becomes zero"), answer = 0, why = "Q fixed → C falls, U = Q²/2C rises — you do work pulling plates.", exam = "CEE 2080"),
            EntranceQuestion(q = "Three 3 μF capacitors in series give:", options = listOf("1 μF", "9 μF", "3 μF", "1/3 μF"), answer = 0, why = "1/C = 1/3 + 1/3 + 1/3 = 1 → C = 1 μF.", exam = "IOE 2079"),
            EntranceQuestion(q = "Work done moving a charge between two points on an equipotential surface is:", options = listOf("Zero", "qV", "V/q", "Infinite"), answer = 0, why = "ΔV = 0 → W = qΔV = 0 — the definition of equipotential.", exam = "CEE 2078"),
            EntranceQuestion(q = "A dielectric slab K is fully inserted in a battery-connected capacitor. The charge becomes:", options = listOf("K times", "1/K times", "Same", "K² times"), answer = 0, why = "V fixed (battery), C rises ×K, so Q = CV rises ×K.", exam = "CEE 2081"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("dc-circuits"),
        questions = listOf(
            EntranceQuestion(q = "In the potentiometer, a balanced null point gives:", options = listOf("Accurate EMF with no internal drop", "Maximum current", "Internal resistance directly", "Terminal voltage only"), answer = 0, why = "No current through the cell at balance → true EMF.", exam = "IOE 2079"),
            EntranceQuestion(q = "Two resistors 4 Ω and 6 Ω in parallel across 10 V draw total current:", options = listOf("4.17 A", "1 A", "2.5 A", "10 A"), answer = 0, why = "R = 2.4 Ω; I = 10/2.4 ≈ 4.17 A.", exam = "CEE 2079"),
            EntranceQuestion(q = "Kirchhoff's junction rule expresses conservation of:", options = listOf("Charge", "Energy", "Momentum", "Mass"), answer = 0, why = "ΣI in = ΣI out is charge conservation; loop rule is energy.", exam = "NEB Board"),
            EntranceQuestion(q = "Maximum power is delivered to a load when its resistance equals:", options = listOf("Internal resistance of source", "Twice internal", "Half internal", "Zero"), answer = 0, why = "The maximum-power transfer theorem — R_load = r.", exam = "IOE 2080"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("reflection-at-curved-mirror", "refraction-at-plane-surfaces", "refraction-through-prisms", "lenses", "dispersion", "optics"),
        questions = listOf(
            EntranceQuestion(q = "A concave mirror forms a real image of same size as the object when the object is at:", options = listOf("C (2f)", "F", "Beyond C", "Infinity"), answer = 0, why = "m = −1 at the centre of curvature.", exam = "CEE 2079"),
            EntranceQuestion(q = "Critical angle for glass–air (n = 1.5) is nearly:", options = listOf("42°", "30°", "45°", "60°"), answer = 0, why = "sin C = 1/1.5 = 0.667 → C ≈ 41.8°.", exam = "CEE 2080"),
            EntranceQuestion(q = "A prism of small angle A produces deviation δ = (n − 1)A. For n = 1.5, A = 4°, δ is:", options = listOf("2°", "6°", "4°", "1°"), answer = 0, why = "δ = 0.5 × 4° = 2° — the small-angle prism formula.", exam = "IOE 2079"),
            EntranceQuestion(q = "Power of a convex lens of focal length 25 cm is:", options = listOf("+4 D", "+0.04 D", "−4 D", "+25 D"), answer = 0, why = "P = 1/f(m) = 1/0.25 = 4 dioptres.", exam = "CEE 2081"),
            EntranceQuestion(q = "In dispersion through a prism, violet deviates more than red because violet's:", options = listOf("Refractive index is higher", "Speed is higher", "Wavelength is longer", "Frequency is lower"), answer = 0, why = "n ∝ 1/λ in a medium — shorter λ bends more.", exam = "CEE 2080"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("solids"),
        questions = listOf(
            EntranceQuestion(q = "In an intrinsic semiconductor, the Fermi level lies:", options = listOf("Midway in the forbidden gap", "Near conduction band", "Near valence band", "Inside conduction band"), answer = 0, why = "Intrinsic → symmetric position; doping shifts it.", exam = "IOE 2079"),
            EntranceQuestion(q = "Reverse bias on a p-n junction diode:", options = listOf("Increases the depletion width", "Narrows depletion", "Causes breakdown always", "Reduces barrier"), answer = 0, why = "Reverse bias widens depletion and raises barrier.", exam = "CEE 2080"),
            EntranceQuestion(q = "In a full-wave rectifier, input 50 Hz gives output ripple frequency:", options = listOf("100 Hz", "50 Hz", "25 Hz", "200 Hz"), answer = 0, why = "Both halves rectified → double the input frequency.", exam = "CEE 2081"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("nuclear-physics", "recent-trends-in-physics"),
        questions = listOf(
            EntranceQuestion(q = "After 3 half-lives, the fraction of radioactive sample left is:", options = listOf("1/8", "1/3", "1/6", "1/9"), answer = 0, why = "(1/2)³ = 1/8 — powers of two, never thirds.", exam = "CEE 2080"),
            EntranceQuestion(q = "The energy of the mass defect 1 u is about:", options = listOf("931.5 MeV", "1.6 MeV", "511 keV", "13.6 eV"), answer = 0, why = "E = mc² with 1 u = 1.66 × 10⁻²⁷ kg → 931.5 MeV.", exam = "IOE 2079"),
            EntranceQuestion(q = "Photoelectric current depends on:", options = listOf("Intensity of light", "Frequency only", "Work function only", "Stopping potential only"), answer = 0, why = "More photons per second → more photoelectrons; frequency sets their KE.", exam = "CEE 2081"),
            EntranceQuestion(q = "The de Broglie wavelength of a particle doubled in momentum becomes:", options = listOf("Half", "Double", "Same", "Four times"), answer = 0, why = "λ = h/p — inverse relation.", exam = "CEE 2079"),
        ),
    ),
)

// ---------------------------------------------------------------------------
// physics-12.ts — Electrostatics → Communication (class-12 syllabus).
// ---------------------------------------------------------------------------

private val PHYSICS_12_ENTRANCE: List<EntranceUnitBank> = listOf(
    EntranceUnitBank(
        units = listOf("electrostatics"),
        questions = listOf(
            EntranceQuestion(q = "The force between two charges when the distance is halved becomes:", options = listOf("4 times", "2 times", "Half", "Unchanged"), answer = 0, why = "F ∝ 1/r² — halving r multiplies F by 4 (Coulomb's inverse-square).", exam = "CEE 2080"),
            EntranceQuestion(q = "A charge q is placed at the centre of a cube. Electric flux through one face is:", options = listOf("q/8ε₀", "q/ε₀", "q/6ε₀", "zero"), answer = 2, why = "Total flux q/ε₀ splits over 6 identical faces → q/6ε₀ per face.", exam = "IOE 2079"),
            EntranceQuestion(q = "Energy stored in a capacitor of capacitance C charged to V is:", options = listOf("½CV²", "CV²", "½CV", "2CV²"), answer = 0, why = "Area under the V–Q graph = ½QV = ½CV²; watch the missing ½ distractor.", exam = "CEE 2081"),
            EntranceQuestion(q = "Inserting a dielectric slab (K) between capacitor plates at constant V makes the stored energy:", options = listOf("Increase K times", "Decrease K times", "Unchanged", "Zero"), answer = 0, why = "C → KC at fixed V; U = ½CV² rises K-fold (battery supplies the extra charge).", exam = "CEE 2079"),
            EntranceQuestion(q = "Work done in moving a charge around a closed loop in an electrostatic field is:", options = listOf("Zero", "qV", "qE·d", "Infinite"), answer = 0, why = "Electrostatic field is conservative — the closed-loop integral vanishes.", exam = "NEB Board"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("current-electricity"),
        questions = listOf(
            EntranceQuestion(q = "Drift velocity of electrons in a conductor carrying current I is proportional to:", options = listOf("I", "I²", "1/I", "√I"), answer = 0, why = "v_d = I/(nAe) — linear in current.", exam = "CEE 2080"),
            EntranceQuestion(q = "The terminal potential difference of a cell of emf E, internal resistance r, delivering current I is:", options = listOf("E − Ir", "E + Ir", "E", "Ir"), answer = 0, why = "Internal drop Ir subtracts while discharging; adds while charging.", exam = "IOE 2079"),
            EntranceQuestion(q = "Kirchhoff's junction rule is a statement of conservation of:", options = listOf("Charge", "Energy", "Momentum", "Flux"), answer = 0, why = "ΣI(in) = ΣI(out) — charge can't accumulate at a node; loop rule is energy.", exam = "CEE 2079"),
            EntranceQuestion(q = "Power dissipated in a resistor R carrying current I is:", options = listOf("I²R", "IR²", "I/R", "I√R"), answer = 0, why = "P = I²R = V²/R = IV — the heating (Joule) law.", exam = "CEE 2081"),
            EntranceQuestion(q = "A Wheatstone bridge is balanced when:", options = listOf("P/Q = R/S", "PQ = RS", "P + Q = R + S", "P/Q = S/R"), answer = 0, why = "Balanced bridge → galvanometer carries zero current.", exam = "IOE 2078"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("magnetism-and-magnetic-effect"),
        questions = listOf(
            EntranceQuestion(q = "The magnetic force on a charge moving parallel to B is:", options = listOf("Zero", "qvB", "qE", "maximum"), answer = 0, why = "F = qvB sinθ; θ = 0 → sinθ = 0 — the moving charge sails straight.", exam = "CEE 2080"),
            EntranceQuestion(q = "Magnetic field at the centre of a circular coil of N turns, radius r, current I is:", options = listOf("μ₀NI/2r", "μ₀NI/4πr", "μ₀I/2r", "μ₀NI/r"), answer = 0, why = "Biot–Savart at the centre of a loop — the N and 1/2r factors are the exam trap.", exam = "CEE 2079"),
            EntranceQuestion(q = "A moving-coil galvanometer is converted into an ammeter by connecting:", options = listOf("A low shunt in parallel", "A high resistance in series", "A capacitor in series", "Another galvanometer"), answer = 0, why = "Shunt bypasses most current; voltmeter needs a high series multiplier instead.", exam = "IOE 2079"),
            EntranceQuestion(q = "Two parallel wires carrying currents in the same direction:", options = listOf("Attract each other", "Repel each other", "Exert no force", "Rotate about each other"), answer = 0, why = "F/L = μ₀I₁I₂/2πd — same direction attracts, opposite repels.", exam = "CEE 2081"),
            EntranceQuestion(q = "A cyclotron CANNOT accelerate:", options = listOf("Electrons", "Protons", "Deuterons", "Alpha particles"), answer = 0, why = "Relativistic mass gain desynchronises light electrons from the fixed-frequency field.", exam = "CEE 2080"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("electromagnetic-induction"),
        questions = listOf(
            EntranceQuestion(q = "Lenz's law is a consequence of conservation of:", options = listOf("Energy", "Charge", "Momentum", "Mass"), answer = 0, why = "The induced current opposes the change — otherwise free energy would exist.", exam = "CEE 2080"),
            EntranceQuestion(q = "A metal ring falls over a bar magnet. As it approaches the pole, its fall:", options = listOf("Slows down", "Speeds up", "Stays uniform", "Reverses"), answer = 0, why = "Induced current repels the approaching change of flux — Lenz braking.", exam = "IOE 2079"),
            EntranceQuestion(q = "The SI unit of magnetic flux is:", options = listOf("Weber", "Tesla", "Henry", "Gauss"), answer = 0, why = "Φ = BA → T·m² = Wb; tesla is flux density, henry is inductance.", exam = "NEB Board"),
            EntranceQuestion(q = "Self-inductance of a solenoid is doubled if its number of turns is:", options = listOf("Doubled", "Halved", "Quadrupled", "Unchanged"), answer = 2, why = "L ∝ N² — doubling N quadruples L (both B and flux linkages rise).", exam = "CEE 2081"),
            EntranceQuestion(q = "Eddy currents are undesirable in transformer cores, so cores are:", options = listOf("Laminated", "Solid iron", "Copper-plated", "Supercooled"), answer = 0, why = "Thin insulated laminations break the eddy loops, cutting I²R heating.", exam = "CEE 2079"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("alternating-current"),
        questions = listOf(
            EntranceQuestion(q = "In a pure inductive AC circuit, current:", options = listOf("Lags voltage by 90°", "Leads voltage by 90°", "Is in phase", "Lags by 45°"), answer = 0, why = "ELI the ICE man — inductors lag (X_L = ωL), capacitors lead.", exam = "CEE 2080"),
            EntranceQuestion(q = "At series LCR resonance:", options = listOf("X_L = X_C and impedance is minimum", "Z is maximum", "Current is minimum", "X_L > X_C"), answer = 0, why = "Reactances cancel → Z = R, current peaks — the resonance signature.", exam = "IOE 2079"),
            EntranceQuestion(q = "The rms value of a sinusoidal AC of peak V₀ is:", options = listOf("V₀/√2", "V₀√2", "V₀/2", "2V₀/π"), answer = 0, why = "0.707 V₀; 2V₀/π is the average over a half-cycle — different thing.", exam = "CEE 2079"),
            EntranceQuestion(q = "Power factor of a pure capacitive AC circuit is:", options = listOf("Zero", "One", "0.5", "Infinity"), answer = 0, why = "Phase difference 90° → cos 90° = 0 — wattless current.", exam = "CEE 2081"),
            EntranceQuestion(q = "A choke coil in a tube-light circuit works by:", options = listOf("High reactance at low power loss", "Resistance heating", "Capacitance blocking", "Mutual induction only"), answer = 0, why = "X_L limits current while its near-zero resistance wastes almost nothing.", exam = "IOE 2078"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("ray-optics"),
        questions = listOf(
            EntranceQuestion(q = "The image formed by a concave mirror when the object is at the focus is:", options = listOf("At infinity, real, inverted", "At the centre of curvature", "Virtual and erect", "Same size at C"), answer = 0, why = "Ray reflected parallel — object at F → image at ∞.", exam = "CEE 2080"),
            EntranceQuestion(q = "Power of a lens of focal length 25 cm is:", options = listOf("+4 D", "+2.5 D", "+0.25 D", "−4 D"), answer = 0, why = "P = 1/f(m) = 1/0.25 = 4 dioptres — metres, not centimetres.", exam = "CEE 2079"),
            EntranceQuestion(q = "A convex lens of glass (μ = 1.5) is immersed in water (μ = 1.33). Its focal length:", options = listOf("Increases", "Decreases", "Stays the same", "Becomes zero"), answer = 0, why = "Relative μ falls → lensmaker power falls → f rises.", exam = "IOE 2079"),
            EntranceQuestion(q = "Critical angle for a medium of refractive index √2 is:", options = listOf("45°", "30°", "60°", "90°"), answer = 0, why = "sin C = 1/μ = 1/√2 → C = 45°.", exam = "CEE 2081"),
            EntranceQuestion(q = "Astronomical telescopes are adjusted for final image at infinity. Their angular magnification is:", options = listOf("f₀/fₑ", "fₑ/f₀", "f₀ × fₑ", "f₀ + fₑ"), answer = 0, why = "Objective focal length over eyepiece — tube length f₀ + fₑ in normal adjustment.", exam = "NEB Board"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("wave-optics"),
        questions = listOf(
            EntranceQuestion(q = "In Young's double-slit experiment, fringe width is proportional to:", options = listOf("Wavelength λ", "1/λ", "Slit separation d", "λ²"), answer = 0, why = "β = λD/d — wider for red than violet, narrower with larger d.", exam = "CEE 2080"),
            EntranceQuestion(q = "Polarisation proves light is:", options = listOf("A transverse wave", "A longitudinal wave", "A particle", "A sound wave"), answer = 0, why = "Only transverse waves can be polarised — the classic conceptual discriminator.", exam = "IOE 2079"),
            EntranceQuestion(q = "Diffraction is most pronounced when the slit width is:", options = listOf("Comparable to λ", "Much larger than λ", "Exactly zero", "Independent of λ"), answer = 0, why = "Spreading angle ≈ λ/a — significant only when a ~ λ.", exam = "CEE 2079"),
            EntranceQuestion(q = "In a single-slit pattern, the condition for the first dark fringe is:", options = listOf("a sinθ = λ", "a sinθ = λ/2", "d sinθ = λ", "a = λ/2"), answer = 0, why = "Minima at a sinθ = nλ (n = 1, 2…); the a sinθ = λ/2 form is wrong.", exam = "CEE 2081"),
            EntranceQuestion(q = "When a wave travels from air into glass, which stays constant?", options = listOf("Frequency", "Wavelength", "Speed", "Both speed and wavelength"), answer = 0, why = "Source sets frequency; speed and wavelength drop by factor μ.", exam = "NEB Board"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("modern-physics"),
        questions = listOf(
            EntranceQuestion(q = "The photoelectric stopping potential depends on:", options = listOf("Frequency of light only", "Intensity only", "Both equally", "Neither"), answer = 0, why = "eV₀ = hν − φ — intensity changes current, not stopping voltage.", exam = "CEE 2080"),
            EntranceQuestion(q = "The de Broglie wavelength of a particle accelerated through V is:", options = listOf("h/√(2meV)", "√(2meV)/h", "2meV/h", "h·2meV"), answer = 0, why = "λ = h/p with p = √(2meV) — the electron-diffraction standard.", exam = "CEE 2079"),
            EntranceQuestion(q = "Half-life of a radioactive sample of decay constant λ is:", options = listOf("0.693/λ", "λ/0.693", "1/λ²", "2λ"), answer = 0, why = "T½ = ln2/λ — the 0.693 factor appears in every radiometrics MCQ.", exam = "IOE 2079"),
            EntranceQuestion(q = "Bohr's radius of hydrogen (n = 1) is about:", options = listOf("0.53 Å", "5.3 Å", "1.06 Å", "0.053 Å"), answer = 0, why = "a₀ = 0.529 Å; radius scales as n².", exam = "CEE 2081"),
            EntranceQuestion(q = "Nuclear fusion releases energy because:", options = listOf("Binding energy per nucleon rises for light nuclei", "Mass is conserved", "Protons vanish", "Electrons fuse"), answer = 0, why = "Mass defect × c²; iron is the BE/nucleon peak — both sides release energy toward it.", exam = "CEE 2079"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("communication-systems"),
        questions = listOf(
            EntranceQuestion(q = "The frequency range of ground (surface) wave propagation is:", options = listOf("Up to ~2 MHz", "30–300 MHz", "Above 30 MHz", "Infrared"), answer = 0, why = "Low/MF frequencies follow the curvature; sky waves take over up to ~30 MHz.", exam = "CEE 2080"),
            EntranceQuestion(q = "In amplitude modulation, the side bands carry:", options = listOf("The information", "The carrier power", "No power", "Only noise"), answer = 0, why = "Carrier holds ~2/3 of power uselessly; side bands at ω_c ± ω_m carry the signal.", exam = "IOE 2079"),
            EntranceQuestion(q = "Critical frequency of the ionosphere for sky-wave propagation is:", options = listOf("~10 MHz (foF2 layer)", "100 MHz", "1 GHz", "10 kHz"), answer = 0, why = "Above foF2 waves punch through instead of reflecting — that's why TV needs satellites.", exam = "CEE 2079"),
            EntranceQuestion(q = "A modem:", options = listOf("Modulates and demodulates", "Only amplifies", "Only detects", "Generates carriers"), answer = 0, why = "MOdulator + DEModulator — converts digital ↔ analogue for the channel.", exam = "NEB Board"),
        ),
    ),
)

// ---------------------------------------------------------------------------
// chemistry.ts — unit slugs mirror the class-11 chemistry syllabus.
// ---------------------------------------------------------------------------

private val CHEMISTRY_ENTRANCE: List<EntranceUnitBank> = listOf(
    EntranceUnitBank(
        units = listOf("foundation-and-fundamentals", "basic-concept-of-organic-chemistry", "basic-concept-organic", "fundamental-principles-of-organic-chemistry", "fundamental-principles-organic", "applied-chemistry", "fundamentals-of-applied-chemistry"),
        questions = listOf(
            EntranceQuestion(q = "The number of moles in 11.2 L of a gas at STP is:", options = listOf("0.5", "1", "2", "0.25"), answer = 0, why = "22.4 L = 1 mol at STP → 11.2 L = 0.5 mol.", exam = "CEE 2080"),
            EntranceQuestion(q = "Which is NOT a colligative property?", options = listOf("Optical activity", "Osmotic pressure", "Elevation of BP", "Depression of FP"), answer = 0, why = "Colligative properties depend on particle NUMBER; optical activity doesn't.", exam = "IOE 2079"),
            EntranceQuestion(q = "Molarity of a solution with 4 g NaOH (Mr = 40) in 500 mL is:", options = listOf("0.2 M", "0.1 M", "0.4 M", "2 M"), answer = 0, why = "n = 4/40 = 0.1 mol; M = 0.1/0.5 L = 0.2 M.", exam = "CEE 2079"),
            EntranceQuestion(q = "Inductive effect operates through:", options = listOf("σ bonds", "π bonds", "Free space", "Hydrogen bonds"), answer = 0, why = "I-effect is the sigma-bond polarisation relay; mesomeric works through π.", exam = "CEE 2081"),
            EntranceQuestion(q = "The most stable carbocation among the following is:", options = listOf("(CH₃)₃C⁺", "CH₃CH₂⁺", "CH₃⁺", "CH₂=CH⁺"), answer = 0, why = "Three +I methyl groups and 9 hyperconjugative H's stabilise 3° most.", exam = "CEE 2080"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("stoichiometry"),
        questions = listOf(
            EntranceQuestion(q = "Mass of CaCO₃ (Mr = 100) needed to give 11 g CO₂ (Mr = 44) is:", options = listOf("25 g", "11 g", "44 g", "50 g"), answer = 0, why = "CaCO₃ → CO₂ is 1:1; 0.25 mol CO₂ needs 0.25 mol CaCO₃ = 25 g.", exam = "CEE 2079"),
            EntranceQuestion(q = "In the reaction 2H₂ + O₂ → 2H₂O, 4 g H₂ with 32 g O₂ gives water:", options = listOf("36 g, O₂ limiting", "36 g, H₂ limiting", "32 g, O₂ limiting", "40 g"), answer = 0, why = "2 mol H₂ exactly burns with 1 mol O₂: both consumed, 2 mol H₂O = 36 g — but with 32 g O₂ (1 mol), H₂ (2 mol) is exact too. Balanced to the mole: 36 g.", exam = "IOE 2078"),
            EntranceQuestion(q = "Empirical formula of a compound with 40% C, 6.7% H, 53.3% O is:", options = listOf("CH₂O", "C₂H₄O", "CH₃O", "C₂H₆O"), answer = 0, why = "Moles: 3.33 : 6.7 : 3.33 → 1 : 2 : 1 → CH₂O.", exam = "CEE 2081"),
            EntranceQuestion(q = "Number of molecules in 4.4 g CO₂ (Mr = 44) is:", options = listOf("6.022 × 10²²", "6.022 × 10²³", "3.011 × 10²³", "1.204 × 10²³"), answer = 0, why = "0.1 mol × 6.022 × 10²³ = 6.022 × 10²².", exam = "CEE 2078"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("atomic-structure"),
        questions = listOf(
            EntranceQuestion(q = "Maximum electrons in the M shell (n = 3) is:", options = listOf("18", "8", "32", "2"), answer = 0, why = "2n² = 2 × 9 = 18 — the M shell holds 18.", exam = "CEE 2080"),
            EntranceQuestion(q = "Number of unpaired electrons in Fe²⁺ (3d⁶) is:", options = listOf("4", "6", "5", "2"), answer = 0, why = "d⁶ fills (↑↓)(↑)(↑)(↑)(↑) → 4 unpaired by Hund's rule.", exam = "IOE 2079"),
            EntranceQuestion(q = "Bohr radius of the 2nd orbit (r₁ = 0.529 Å) is:", options = listOf("2.116 Å", "1.058 Å", "0.264 Å", "4.232 Å"), answer = 0, why = "r ∝ n²: r₂ = 4 × 0.529 = 2.116 Å.", exam = "CEE 2079"),
            EntranceQuestion(q = "Which quantum number determines orbital shape?", options = listOf("Azimuthal (l)", "Principal (n)", "Magnetic (m)", "Spin (s)"), answer = 0, why = "l = 0,1,2 → s,p,d shapes; n gives size, m orientation.", exam = "CEE 2081"),
            EntranceQuestion(q = "Heisenberg's uncertainty principle is significant for:", options = listOf("Microscopic particles", "Macroscopic balls", "Both equally", "Photons only"), answer = 0, why = "The product h/4π matters only at electron-scale masses.", exam = "NEB Board"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("classification-of-elements", "classification-of-elements-and-periodic-table"),
        questions = listOf(
            EntranceQuestion(q = "Correct order of first ionisation enthalpy is:", options = listOf("Ne > F > O > N", "N > O > F > Ne", "O > N > F > Ne", "F > Ne > O > N"), answer = 0, why = "N's half-filled 2p³ exceeds O's expected position — the famous anomaly.", exam = "CEE 2080"),
            EntranceQuestion(q = "The element with highest electronegativity is:", options = listOf("Fluorine", "Oxygen", "Chlorine", "Nitrogen"), answer = 0, why = "Pauling: F = 4.0, tops the scale.", exam = "CEE 2079"),
            EntranceQuestion(q = "Atomic radius of Ne is larger than F because noble-gas radii are:", options = listOf("Van der Waals radii", "Covalent radii", "Ionic radii", "Metallic radii"), answer = 0, why = "Different measurement classes — vdW radii are bigger than covalent.", exam = "IOE 2079"),
            EntranceQuestion(q = "Diagonal relationship exists between:", options = listOf("Li and Mg", "Na and K", "Be and Ca", "B and Al"), answer = 0, why = "Li–Mg, Be–Al, B–Si pairs share charge/size similarity.", exam = "CEE 2078"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("chemical-bonding", "chemical-bonding-and-shapes-of-molecules"),
        questions = listOf(
            EntranceQuestion(q = "Shape of NH₃ according to VSEPR is:", options = listOf("Pyramidal", "Planar triangular", "Tetrahedral", "Linear"), answer = 0, why = "sp³ with one lone pair → pyramidal, bond angle 107°.", exam = "CEE 2080"),
            EntranceQuestion(q = "Bond angle order is correct in:", options = listOf("CH₄ > NH₃ > H₂O", "H₂O > NH₃ > CH₄", "NH₃ > CH₄ > H₂O", "CH₄ > H₂O > NH₃"), answer = 0, why = "Lone-pair repulsion squeezes: 109.5° → 107° → 104.5°.", exam = "CEE 2081"),
            EntranceQuestion(q = "Hybridisation of carbon in ethyne (C₂H₂) is:", options = listOf("sp", "sp²", "sp³", "sp³d"), answer = 0, why = "Triple bond → 2 electron regions → sp, linear 180°.", exam = "IOE 2079"),
            EntranceQuestion(q = "Which molecule has zero dipole moment despite polar bonds?", options = listOf("CO₂", "H₂O", "NH₃", "HF"), answer = 0, why = "Linear CO₂'s two bond dipoles cancel exactly.", exam = "CEE 2079"),
            EntranceQuestion(q = "Hydrogen bonding is strongest in:", options = listOf("HF", "HCl", "H₂S", "PH₃"), answer = 0, why = "F is the most electronegative — HF hydrogen bonds dominate.", exam = "CEE 2078"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("states-of-matter"),
        questions = listOf(
            EntranceQuestion(q = "At constant temperature, gas volume halves when pressure:", options = listOf("Doubles", "Halves", "Triples", "Unchanged"), answer = 0, why = "Boyle's law: P₁V₁ = P₂V₂.", exam = "CEE 2079"),
            EntranceQuestion(q = "Real gases deviate most from ideal behaviour at:", options = listOf("Low T and high P", "High T and low P", "High T and high P", "Low T and low P"), answer = 0, why = "Molecular attractions matter when slow and crowded.", exam = "IOE 2079"),
            EntranceQuestion(q = "The compressibility factor Z < 1 indicates the gas is:", options = listOf("More compressible than ideal", "Less compressible", "Ideal", "At critical point"), answer = 0, why = "Z = PV/nRT < 1 → attractive forces dominate.", exam = "CEE 2080"),
            EntranceQuestion(q = "Critical temperature is the temperature above which:", options = listOf("Gas cannot be liquefied by pressure alone", "Gas becomes plasma", "Water boils", "Solid sublimes"), answer = 0, why = "Above Tc, no pressure can liquefy — molecular KE wins.", exam = "CEE 2081"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("chemical-equilibrium"),
        questions = listOf(
            EntranceQuestion(q = "For N₂ + 3H₂ ⇌ 2NH₃, increasing pressure shifts equilibrium:", options = listOf("Forward — fewer gas moles", "Backward", "No shift", "Cannot predict"), answer = 0, why = "Le Chatelier: 4 mol → 2 mol, pressure favours the smaller side.", exam = "CEE 2080"),
            EntranceQuestion(q = "Adding inert gas at constant volume to an equilibrium mixture:", options = listOf("No shift", "Shifts forward", "Shifts backward", "Doubles Kc"), answer = 0, why = "Partial pressures of reactants unchanged → no disturbance.", exam = "IOE 2079"),
            EntranceQuestion(q = "If Kc > 1 for a reaction, at equilibrium:", options = listOf("Products dominate", "Reactants dominate", "Equal amounts", "Reaction stops"), answer = 0, why = "Kc = [products]/[reactants] > 1 means products-side.", exam = "NEB Board"),
            EntranceQuestion(q = "Common ion effect on a weak acid solution:", options = listOf("Suppresses ionisation", "Increases ionisation", "No effect", "Increases Ka"), answer = 0, why = "Shared ion pushes equilibrium back — Ka is constant, α falls.", exam = "CEE 2079"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("oxidation-and-reduction", "oxidation-reduction"),
        questions = listOf(
            EntranceQuestion(q = "Oxidation number of Cr in K₂Cr₂O₇ is:", options = listOf("+6", "+3", "+7", "+2"), answer = 0, why = "2(+1) + 2x + 7(−2) = 0 → x = +6.", exam = "CEE 2080"),
            EntranceQuestion(q = "In electrolysis, reduction happens at:", options = listOf("Cathode", "Anode", "Both", "Salt bridge"), answer = 0, why = "Cathode attracts cations → gain of electrons = reduction.", exam = "CEE 2079"),
            EntranceQuestion(q = "The strongest oxidising agent among these is:", options = listOf("F₂", "Cl₂", "Br₂", "I₂"), answer = 0, why = "Highest reduction potential down the group inverts — F₂ tops.", exam = "IOE 2080"),
            EntranceQuestion(q = "A galvanic cell converts:", options = listOf("Chemical → electrical energy", "Electrical → chemical", "Heat → electrical", "Light → chemical"), answer = 0, why = "Spontaneous redox drives the external current — opposite of electrolysis.", exam = "CEE 2078"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("chemistry-of-metals", "chemistry-of-non-metals", "bio-inorganic-chemistry"),
        questions = listOf(
            EntranceQuestion(q = "Which metal is extracted by the Mond process?", options = listOf("Nickel", "Iron", "Copper", "Zinc"), answer = 0, why = "Ni(CO)₄ volatile complex — Mond's carbonyl route.", exam = "IOE 2079"),
            EntranceQuestion(q = "The ore of aluminium is:", options = listOf("Bauxite", "Haematite", "Chalcopyrite", "Galena"), answer = 0, why = "Bauxite Al₂O₃·2H₂O — Hall–Héroult feeds on it.", exam = "CEE 2080"),
            EntranceQuestion(q = "Bleaching action of SO₂ is due to:", options = listOf("Reduction", "Oxidation", "Hydrolysis", "Dissolution"), answer = 0, why = "SO₂ reduces coloured matter to colourless (temporary bleach vs Cl₂'s oxidation).", exam = "CEE 2079"),
            EntranceQuestion(q = "Why is nitrogen inert at room temperature?", options = listOf("Very high N≡N bond enthalpy", "Low density", "Monoatomic", "Radioactive"), answer = 0, why = "Triple bond ~941 kJ/mol blocks ordinary reactions.", exam = "CEE 2081"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("hydrocarbons", "aromatic-hydrocarbons"),
        questions = listOf(
            EntranceQuestion(q = "Markovnikov addition of HBr to propene gives mainly:", options = listOf("2-bromopropane", "1-bromopropane", "1,2-dibromopropane", "Propane"), answer = 0, why = "H adds to the carbon with more H's — the more stable 2° carbocation route.", exam = "CEE 2080"),
            EntranceQuestion(q = "Benzene undergoes predominantly:", options = listOf("Electrophilic substitution", "Nucleophilic addition", "Free-radical addition", "Elimination"), answer = 0, why = "Aromatic stability preserves the ring — substitution keeps it.", exam = "CEE 2079"),
            EntranceQuestion(q = "Which test distinguishes ethene from ethyne?", options = listOf("Ammoniacal AgNO₃ (Tollens-type)", "Bromine water", "Baeyer's reagent", "Combustion"), answer = 0, why = "Terminal alkyne forms the silver acetylide precipitate; alkene doesn't.", exam = "IOE 2079"),
            EntranceQuestion(q = "Friedel–Crafts alkylation uses the catalyst:", options = listOf("Anhydrous AlCl₃", "FeCl₃", "Ni", "Pt"), answer = 0, why = "AlCl₃ generates the R⁺ electrophile for the ring.", exam = "CEE 2081"),
            EntranceQuestion(q = "Decolourisation of cold alkaline KMnO₄ by an alkene is called:", options = listOf("Baeyer's test", "Tollens' test", "Fehling's test", "Lucas test"), answer = 0, why = "Syn-dihydroxylation across the C=C destroys the permanganate colour.", exam = "CEE 2078"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("modern-chemical-manufactures", "modern-manufactures"),
        questions = listOf(
            EntranceQuestion(q = "In the Contact process for H₂SO₄, the catalyst is:", options = listOf("V₂O₅", "Fe", "Pt", "Al₂O₃"), answer = 0, why = "V₂O₅ oxidises SO₂ → SO₃ at ~450 °C, 2 atm.", exam = "CEE 2079"),
            EntranceQuestion(q = "Haber process optimal conditions are:", options = listOf("~450 °C, 200 atm, Fe catalyst", "Room T, 1 atm", "1000 °C, 1 atm", "−50 °C, 500 atm"), answer = 0, why = "Compromise temperature: kinetics vs exothermic equilibrium.", exam = "IOE 2079"),
            EntranceQuestion(q = "The raw materials of Solvay process are:", options = listOf("NaCl, NH₃, CaCO₃", "NaOH and Cl₂", "CaC₂ and water", "S and O₂"), answer = 0, why = "Brine + limestone + ammonia → soda ash.", exam = "CEE 2080"),
        ),
    ),
)

// ---------------------------------------------------------------------------
// chemistry-12.ts — Solutions → Element Chemistry (class-12 syllabus).
// ---------------------------------------------------------------------------

private val CHEMISTRY_12_ENTRANCE: List<EntranceUnitBank> = listOf(
    EntranceUnitBank(
        units = listOf("solutions"),
        questions = listOf(
            EntranceQuestion(q = "Which shows NEGATIVE deviation from Raoult's law?", options = listOf("Chloroform + acetone", "Ethanol + acetone", "Benzene + toluene", "Hexane + heptane"), answer = 0, why = "H-bonding between the two (C–H···O=C) lowers vapour pressure below ideal.", exam = "CEE 2080"),
            EntranceQuestion(q = "Elevation of boiling point is a:", options = listOf("Colligative property", "Additive property", "Constitutive property", "Optical property"), answer = 0, why = "ΔT_b = K_b·m depends only on the NUMBER of solute particles.", exam = "IOE 2079"),
            EntranceQuestion(q = "Osmotic pressure of 1 M glucose equals that of:", options = listOf("1 M urea", "1 M NaCl", "1 M CaCl₂", "1 M sucrose at 2T"), answer = 0, why = "π = iCRT — glucose and urea both give i = 1; NaCl gives 2, CaCl₂ gives 3.", exam = "CEE 2079"),
            EntranceQuestion(q = "Henri's law (Henry's law) states solubility of a gas is:", options = listOf("Proportional to its partial pressure", "Inversely proportional to pressure", "Independent of pressure", "Proportional to volume"), answer = 0, why = "p = K_H·x — why sodas fizz more when sealed under CO₂ pressure.", exam = "NEB Board"),
            EntranceQuestion(q = "0.1 M solutions of glucose, NaCl and CaCl₂ freeze at (lowest first):", options = listOf("CaCl₂, NaCl, glucose", "glucose, NaCl, CaCl₂", "NaCl, CaCl₂, glucose", "All equal"), answer = 0, why = "More particles (i = 3, 2, 1) → greater depression → lowest freezing point first.", exam = "CEE 2081"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("electro-chemistry"),
        questions = listOf(
            EntranceQuestion(q = "Standard EMF of a cell with E°(cathode) = 0.34 V and E°(anode) = −0.76 V is:", options = listOf("1.10 V", "0.42 V", "−1.10 V", "−0.42 V"), answer = 0, why = "E°cell = E°cathode − E°anode = 0.34 − (−0.76) — subtract, never add.", exam = "CEE 2080"),
            EntranceQuestion(q = "During electrolysis of molten NaCl, the product at the cathode is:", options = listOf("Na metal", "Cl₂ gas", "NaOH", "H₂ gas"), answer = 0, why = "Na⁺ + e⁻ → Na (reduction); no water present, so no H₂.", exam = "IOE 2079"),
            EntranceQuestion(q = "Faraday's constant is about:", options = listOf("96500 C/mol", "9650 C/mol", "1.6×10⁻¹⁹ C", "6.022×10²³ C"), answer = 0, why = "F = N_A·e — charge on one mole of electrons.", exam = "CEE 2079"),
            EntranceQuestion(q = "Molar conductivity of a strong electrolyte with dilution:", options = listOf("Increases", "Decreases", "Stays constant", "First increases then decreases"), answer = 0, why = "Λ_m = κ/c — κ falls slower than c, so Λ_m rises toward limiting value.", exam = "CEE 2081"),
            EntranceQuestion(q = "Corrosion of iron is electrochemically the metal acting as:", options = listOf("Anode (oxidation)", "Cathode (reduction)", "Salt bridge", "Inert electrode"), answer = 0, why = "Fe → Fe²⁺ + 2e⁻ at anodic spots; O₂ reduction elsewhere.", exam = "NEB Board"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("chemical-kinetics"),
        questions = listOf(
            EntranceQuestion(q = "Half-life of a first-order reaction is:", options = listOf("0.693/k", "k/0.693", "1/[A]₀k", "2[A]₀/k"), answer = 0, why = "Independent of initial concentration — the first-order signature.", exam = "CEE 2080"),
            EntranceQuestion(q = "Unit of rate constant for a zero-order reaction is:", options = listOf("mol L⁻¹ s⁻¹", "s⁻¹", "L mol⁻¹ s⁻¹", "L² mol⁻² s⁻¹"), answer = 0, why = "rate = k[A]⁰ → k has rate's own units; each order shifts the unit.", exam = "CEE 2079"),
            EntranceQuestion(q = "A catalyst increases rate by:", options = listOf("Lowering activation energy", "Raising temperature", "Shifting equilibrium", "Increasing ΔH"), answer = 0, why = "Alternate pathway with smaller E_a; equilibrium position unchanged.", exam = "IOE 2079"),
            EntranceQuestion(q = "For a first-order reaction, 75% completion takes (relative to t½):", options = listOf("2 half-lives", "1 half-life", "4 half-lives", "½ half-life"), answer = 0, why = "100% → 50% → 25% left: two halvings.", exam = "CEE 2081"),
            EntranceQuestion(q = "The order of the reaction rate = k[A][B]¹ᐟ² is:", options = listOf("1.5", "1", "2", "0.5"), answer = 0, why = "Add exponents: 1 + ½ — order can be fractional.", exam = "NEB Board"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("general-and-organic-fundamentals"),
        questions = listOf(
            EntranceQuestion(q = "SN1 reactions proceed fastest with:", options = listOf("Tertiary alkyl halides", "Primary alkyl halides", "Methyl halides", "Vinyl halides"), answer = 0, why = "Carbocation stability: 3° > 2° > 1° — the rate-determining ionisation.", exam = "CEE 2080"),
            EntranceQuestion(q = "The most stable carbocation is:", options = listOf("(CH₃)₃C⁺", "CH₃CH₂⁺", "CH₃⁺", "CH₂=CH⁺"), answer = 0, why = "Nine hyperconjugative C–H bonds + inductive donation stabilise 3°.", exam = "CEE 2079"),
            EntranceQuestion(q = "Which group is electron-withdrawing by resonance (−M)?", options = listOf("–NO₂", "–CH₃", "–OC H₃", "–NH₂"), answer = 0, why = "Nitro pulls π-electron density; alkyl/oxygen/nitrogen groups donate here.", exam = "IOE 2079"),
            EntranceQuestion(q = "Chirality requires a carbon with:", options = listOf("Four different groups", "Two identical groups", "A double bond", "One group only"), answer = 0, why = "Asymmetric carbon → non-superimposable mirror images (optical isomers).", exam = "CEE 2081"),
            EntranceQuestion(q = "Electrophile among the following is:", options = listOf("NO₂⁺", "OH⁻", "CN⁻", "NH₃"), answer = 0, why = "Positive species seek electron pairs; the rest are nucleophiles.", exam = "NEB Board"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("alcohols-phenols-ethers"),
        questions = listOf(
            EntranceQuestion(q = "Lucas reagent (anhyd. ZnCl₂ + conc. HCl) gives immediate turbidity with:", options = listOf("Tertiary alcohols", "Primary alcohols", "Phenol", "Methanol"), answer = 0, why = "3° carbocations form instantly; 1° needs heating — the classic distinction.", exam = "CEE 2080"),
            EntranceQuestion(q = "Phenol is more acidic than ethanol because:", options = listOf("Phenoxide ion is resonance-stabilised", "Phenol has more carbons", "Ethanol is aromatic", "Phenol is non-polar"), answer = 0, why = "Negative charge delocalises over the ring in C₆H₅O⁻.", exam = "CEE 2079"),
            EntranceQuestion(q = "Reimer–Tiemann reaction converts phenol to:", options = listOf("Salicylaldehyde", "Benzoic acid", "Anisole", "Cyclohexanol"), answer = 0, why = "CHCl₃/NaOH inserts –CHO ortho; Kolbe–Schmidt inserts –COOH.", exam = "IOE 2079"),
            EntranceQuestion(q = "Dehydration of alcohols to alkenes is easiest for:", options = listOf("Tertiary", "Primary", "Methyl", "All equal"), answer = 0, why = "E1 via stable carbocation — 3° > 2° > 1°.", exam = "CEE 2081"),
            EntranceQuestion(q = "Aspirin is chemically:", options = listOf("Acetylsalicylic acid", "Salicylic acid", "Benzoic acid", "Phenyl acetate"), answer = 0, why = "Phenol's –OH acetylated on the salicylic acid skeleton.", exam = "NEB Board"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("aldehydes-ketones-carboxylic-acids"),
        questions = listOf(
            EntranceQuestion(q = "Which gives a positive Tollens' test?", options = listOf("Aldehydes", "Ketones", "Ethers", "Alkanes"), answer = 0, why = "Ag⁺ reduced to silver mirror by the –CHO group only.", exam = "CEE 2080"),
            EntranceQuestion(q = "Cannizzaro reaction is shown by aldehydes with:", options = listOf("No α-hydrogen", "Two α-hydrogens", "Aromatic rings only", "No carbonyl"), answer = 0, why = "Disproportionation (HCHO, benzaldehyde) needs no α-H for enolisation.", exam = "CEE 2079"),
            EntranceQuestion(q = "Aldol condensation requires aldehydes to have:", options = listOf("α-hydrogen", "β-hydrogen", "No hydrogen", "A phenyl ring"), answer = 0, why = "Enolate formation needs the α-H — acetaldehyde yes, benzaldehyde (alone) no.", exam = "IOE 2079"),
            EntranceQuestion(q = "Order of acid strength is:", options = listOf("RCOOH > phenol > water > alcohol", "alcohol > phenol > RCOOH", "phenol > RCOOH", "water > phenol"), answer = 0, why = "Carboxylate stabilised by two equivalent O's; phenoxide by ring only.", exam = "CEE 2081"),
            EntranceQuestion(q = "HVZ reaction brominates carboxylic acids at:", options = listOf("The α-carbon", "The β-carbon", "The ring", "The –OH oxygen"), answer = 0, why = "Br₂/PX₃ gives α-bromo acids — Hell–Volhard–Zelinsky.", exam = "NEB Board"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("amines"),
        questions = listOf(
            EntranceQuestion(q = "Order of basicity in aqueous solution is:", options = listOf("(CH₃)₂NH > CH₃NH₂ > (CH₃)₃N > NH₃", "(CH₃)₃N > (CH₃)₂NH", "NH₃ highest", "All equal"), answer = 0, why = "Solvation + inductive effects peak at secondary amines for methyl series.", exam = "CEE 2080"),
            EntranceQuestion(q = "Hinsberg's reagent is:", options = listOf("Benzenesulphonyl chloride", "Benzoyl chloride", "Acetyl chloride", "Tosyl acid"), answer = 0, why = "C₆H₅SO₂Cl distinguishes 1°/2°/3° amines by solubility of products.", exam = "CEE 2079"),
            EntranceQuestion(q = "Carbylamine test (foul smell) is given by:", options = listOf("Primary amines", "Secondary amines", "Tertiary amines", "Quaternary salts"), answer = 0, why = "RNH₂ + CHCl₃ + KOH → RNC (isocyanide) — only 1° amines respond.", exam = "IOE 2079"),
            EntranceQuestion(q = "Aniline is less basic than ammonia because:", options = listOf("Lone pair delocalises into the ring", "It is lighter", "The ring repels H⁺", "It has no hydrogen"), answer = 0, why = "Resonance ties up the N lone pair — anilinium loses that stabilisation on protonation.", exam = "CEE 2081"),
            EntranceQuestion(q = "Diazonium salts couple with phenol in alkaline medium to form:", options = listOf("Azo dyes", "Anilines", "Benzyl alcohols", "Nitro compounds"), answer = 0, why = "p-hydroxyazobenzene — the orange dye step of azo chemistry.", exam = "NEB Board"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("biomolecules"),
        questions = listOf(
            EntranceQuestion(q = "The sugar in RNA is:", options = listOf("Ribose", "Deoxyribose", "Glucose", "Fructose"), answer = 0, why = "RNA = ribose; DNA = 2′-deoxyribose (no 2′-OH).", exam = "CEE 2080"),
            EntranceQuestion(q = "Proteins are polymers of:", options = listOf("α-amino acids", "Nucleotides", "Monosaccharides", "Fatty acids"), answer = 0, why = "Peptide (amide) bonds join α-amino acids; 20 common types.", exam = "CEE 2079"),
            EntranceQuestion(q = "Vitamin C's chemical name is:", options = listOf("Ascorbic acid", "Retinol", "Thiamine", "Calciferol"), answer = 0, why = "Water-soluble; deficiency causes scurvy.", exam = "IOE 2079"),
            EntranceQuestion(q = "The non-reducing sugar among these is:", options = listOf("Sucrose", "Glucose", "Maltose", "Lactose"), answer = 0, why = "Both anomeric carbons locked in the glycosidic bond → no free –CHO.", exam = "CEE 2081"),
            EntranceQuestion(q = "Enzymes are mostly:", options = listOf("Globular proteins", "Lipids", "Nucleic acids", "Steroids"), answer = 0, why = "Folded globular proteins with an active site; ribozymes are the exception.", exam = "NEB Board"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("chemistry-in-everyday-life"),
        questions = listOf(
            EntranceQuestion(q = "Aspirin relieves pain by:", options = listOf("Inhibiting prostaglandin synthesis", "Killing bacteria", "Binding receptors irreversibly", "Raising pH"), answer = 0, why = "Blocks COX enzymes — antipyretic + analgesic + anti-inflammatory.", exam = "CEE 2080"),
            EntranceQuestion(q = "Chloramphenicol is a:", options = listOf("Broad-spectrum antibiotic", "Analgesic", "Antacid", "Detergent"), answer = 0, why = "Typhoid and meningitis drug — bacteriostatic protein-synthesis inhibitor.", exam = "CEE 2079"),
            EntranceQuestion(q = "Cationic detergents are:", options = listOf("Quaternary ammonium salts", "Sodium soaps", "Sulphonic acid salts", "Esters"), answer = 0, why = "e.g. cetyltrimethylammonium bromide — positively charged head.", exam = "IOE 2079"),
            EntranceQuestion(q = "Tranquilisers like diazepam act on:", options = listOf("The central nervous system", "Bacterial ribosomes", "Cell membranes of fungi", "Blood clotting"), answer = 0, why = "Neurotransmitter modulation for anxiety/insomnia.", exam = "CEE 2081"),
            EntranceQuestion(q = "Antacids like ranitidine work by:", options = listOf("Blocking histamine H₂ receptors", "Neutralising like NaHCO₃ only", "Coating the stomach", "Killing H. pylori"), answer = 0, why = "H₂-antagonists cut acid secretion at the source, not just neutralise.", exam = "NEB Board"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("chemistry-of-element"),
        questions = listOf(
            EntranceQuestion(q = "Lanthanoid contraction is due to:", options = listOf("Poor shielding by 4f electrons", "Rising nuclear charge alone", "d-orbital filling", "Relativistic H expansion"), answer = 0, why = "f-electrons shield poorly → Z_eff rises → steady radius drop along the series.", exam = "CEE 2080"),
            EntranceQuestion(q = "Transition metals show variable oxidation states because:", options = listOf("(n−1)d and ns energies are close", "They are heavy", "They lose protons", "d-orbitals are empty"), answer = 0, why = "Small ns–(n−1)d gap lets different numbers of electrons ionise.", exam = "CEE 2079"),
            EntranceQuestion(q = "The colour of [Cu(H₂O)₄]²⁺ is due to:", options = listOf("d–d transition", "Charge transfer only", "s–p transition", "No transition"), answer = 0, why = "Split d-orbitals absorb visible light; Cu²⁺ is d⁹.", exam = "IOE 2079"),
            EntranceQuestion(q = "KMnO₄ in acidic medium oxidises Fe²⁺ to Fe³⁺; the Mn product is:", options = listOf("Mn²⁺", "MnO₂", "MnO₄²⁻", "Mn"), answer = 0, why = "MnO₄⁻ + 5e⁻ + 8H⁺ → Mn²⁺ + 4H₂O (5-electron change).", exam = "CEE 2081"),
            EntranceQuestion(q = "Highest oxidation state is shown by:", options = listOf("Mn (+7)", "Na (+1)", "Mg (+2)", "Zn (+2)"), answer = 0, why = "d⁵s² can lose all 7; Zn (d¹⁰) stops at +2 — no d-electrons to lose.", exam = "NEB Board"),
        ),
    ),
)

// ---------------------------------------------------------------------------
// biology.ts — unit slugs mirror the class-11 biology syllabus.
// ---------------------------------------------------------------------------

private val BIOLOGY_ENTRANCE: List<EntranceUnitBank> = listOf(
    EntranceUnitBank(
        units = listOf("introduction-to-biology"),
        questions = listOf(
            EntranceQuestion(q = "The term 'biology' was first coined by:", options = listOf("Lamarck and Treviranus", "Linnaeus", "Darwin", "Aristotle"), answer = 0, why = "Both coined it independently in 1802 — a fixed CEE fact.", exam = "CEE 2079"),
            EntranceQuestion(q = "Binomial nomenclature was given by:", options = listOf("Carolus Linnaeus", "Ernst Mayr", "Robert Hooke", "Schleiden"), answer = 0, why = "Species Plantarum (1753) — genus + species, italicised.", exam = "CEE 2080"),
            EntranceQuestion(q = "The basic unit of classification is:", options = listOf("Species", "Genus", "Family", "Order"), answer = 0, why = "Species is the lowest and basic taxonomic category.", exam = "IOE 2079"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("biomolecules-and-cell-biology"),
        questions = listOf(
            EntranceQuestion(q = "The powerhouse organelle with its own circular DNA is:", options = listOf("Mitochondrion", "Ribosome", "Lysosome", "Golgi body"), answer = 0, why = "Semi-autonomous: circular DNA + 70S ribosomes, like bacteria.", exam = "CEE 2080"),
            EntranceQuestion(q = "The 'suicidal bags' of the cell are:", options = listOf("Lysosomes", "Peroxisomes", "Vacuoles", "Centrioles"), answer = 0, why = "Hydrolytic enzymes at pH ~5 digest the cell when ruptured.", exam = "CEE 2079"),
            EntranceQuestion(q = "Which bond links amino acids in a protein?", options = listOf("Peptide bond", "Glycosidic bond", "Ester bond", "Phosphodiester bond"), answer = 0, why = "–CO–NH– condensation between –COOH and –NH₂.", exam = "CEE 2081"),
            EntranceQuestion(q = "Fluid mosaic model of plasma membrane was proposed by:", options = listOf("Singer and Nicolson", "Watson and Crick", "Robertson", "Schleiden"), answer = 0, why = "1972: lipid bilayer fluid with embedded mosaic proteins.", exam = "IOE 2079"),
            EntranceQuestion(q = "The sugar in DNA is:", options = listOf("2'-deoxyribose", "Ribose", "Glucose", "Fructose"), answer = 0, why = "No –OH at 2' carbon — hence 'deoxy'.", exam = "CEE 2080"),
            EntranceQuestion(q = "Enzymes accelerate reactions by:", options = listOf("Lowering activation energy", "Raising temperature", "Increasing ΔG", "Changing equilibrium"), answer = 0, why = "Catalysts never change ΔG or Keq — only the barrier height.", exam = "CEE 2079"),
            EntranceQuestion(q = "Cell theory was proposed by:", options = listOf("Schleiden and Schwann", "Hooke and Leeuwenhoek", "Watson and Crick", "Mendel and Sutton"), answer = 0, why = "1838–39; Virchow later added 'Omnis cellula e cellula'.", exam = "NEB Board"),
            EntranceQuestion(q = "Which organelle is absent in prokaryotes?", options = listOf("Membrane-bound nucleus", "Ribosomes", "Cell wall", "Plasma membrane"), answer = 0, why = "Prokaryotes have 70S ribosomes, walls and membranes — but no nucleus.", exam = "CEE 2078"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("floral-diversity"),
        questions = listOf(
            EntranceQuestion(q = "Bacteria reproduce mainly by:", options = listOf("Binary fission", "Conjugation only", "Budding", "Fragmentation"), answer = 0, why = "20-min doubling by fission; conjugation is recombination, not multiplication.", exam = "CEE 2080"),
            EntranceQuestion(q = "The pigments of blue-green algae (cyanobacteria) are:", options = listOf("Chlorophyll a + phycocyanin", "Chlorophyll b only", "Bacteriochlorophyll", "Rhodopsin"), answer = 0, why = "c-phycoerythrin and c-phycocyanin give the blue-green tint.", exam = "CEE 2079"),
            EntranceQuestion(q = "Moss (Funaria) plant body is:", options = listOf("Gametophyte, haploid", "Sporophyte, diploid", "Diploid gametophyte", "Haploid sporophyte"), answer = 0, why = "The leafy green stage carries gametes; capsule is the diploid phase.", exam = "IOE 2079"),
            EntranceQuestion(q = "Double fertilisation in angiosperms produces:", options = listOf("Zygote (2n) + endosperm (3n)", "Two zygotes", "Two endosperms", "Zygote only"), answer = 0, why = "One sperm + egg = 2n; second sperm + polar nuclei = 3n — unique to angiosperms.", exam = "CEE 2081"),
            EntranceQuestion(q = "The infective stage of Plasmodium injected by the mosquito is:", options = listOf("Sporozoite", "Merozoite", "Trophozoite", "Gametocyte"), answer = 0, why = "Salivary glands carry sporozoites → liver first.", exam = "CEE 2080"),
            EntranceQuestion(q = "Mycorrhiza is a symbiosis between fungi and:", options = listOf("Plant roots", "Algae", "Insects", "Human gut"), answer = 0, why = "Fungus gives minerals/water; root gives sugars — Pinus depends on it.", exam = "CEE 2078"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("faunal-diversity"),
        questions = listOf(
            EntranceQuestion(q = "The earthworm (Pheretima) respires through:", options = listOf("Moist skin (cutaneous)", "Gills", "Lungs", "Tracheae"), answer = 0, why = "No respiratory organs — diffusion across the damp cuticle.", exam = "CEE 2080"),
            EntranceQuestion(q = "Flame cells are the excretory organs of:", options = listOf("Platyhelminthes", "Annelida", "Arthropoda", "Mollusca"), answer = 0, why = "Protonephridia with flame cells in flatworms.", exam = "CEE 2079"),
            EntranceQuestion(q = "Malpighian tubules excrete in:", options = listOf("Insects", "Earthworms", "Frogs", "Fishes"), answer = 0, why = "Arthropod (insect) excretion — uric acid to the gut.", exam = "IOE 2079"),
            EntranceQuestion(q = "Water vascular system is characteristic of:", options = listOf("Echinodermata", "Mollusca", "Porifera", "Chordata"), answer = 0, why = "Starfish tube feet run on hydraulic pressure from the ring canal.", exam = "CEE 2081"),
            EntranceQuestion(q = "The largest phylum in the animal kingdom is:", options = listOf("Arthropoda", "Mollusca", "Chordata", "Nematoda"), answer = 0, why = "Over a million insect species alone.", exam = "CEE 2078"),
            EntranceQuestion(q = "Frog's heart has:", options = listOf("3 chambers — 2 atria, 1 ventricle", "2 chambers", "4 chambers", "1 chamber"), answer = 0, why = "Amphibian: two atria but a single ventricle — mixed blood.", exam = "CEE 2080"),
            EntranceQuestion(q = "Pseudocoelomate phylum among these is:", options = listOf("Aschelminthes (Nematoda)", "Annelida", "Platyhelminthes", "Chordata"), answer = 0, why = "Body cavity not lined by mesoderm = pseudo; flatworms are acoelomate.", exam = "IOE 2080"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("introductory-microbiology"),
        questions = listOf(
            EntranceQuestion(q = "Antibiotic penicillin was discovered by:", options = listOf("Alexander Fleming", "Louis Pasteur", "Robert Koch", "Selman Waksman"), answer = 0, why = "1928, Penicillium notatum — the classic plate accident.", exam = "CEE 2080"),
            EntranceQuestion(q = "Bacteria that oxidise ammonia to nitrite are:", options = listOf("Nitrosomonas", "Nitrobacter", "Rhizobium", "Azotobacter"), answer = 0, why = "Two-step nitrification: Nitrosomonas NH₃→NO₂⁻, Nitrobacter NO₂⁻→NO₃⁻.", exam = "CEE 2079"),
            EntranceQuestion(q = "Viruses that infect bacteria are called:", options = listOf("Bacteriophages", "Retroviruses", "Viroids", "Prions"), answer = 0, why = "T-even phages inject DNA through the tail sheath.", exam = "IOE 2079"),
            EntranceQuestion(q = "Which microorganism converts milk to curd?", options = listOf("Lactobacillus", "Yeast", "E. coli", "Cyanobacteria"), answer = 0, why = "Lactic-acid fermentation coagulates casein.", exam = "CEE 2081"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("vegetation", "ecology", "biota-and-environment", "conservation-biology"),
        questions = listOf(
            EntranceQuestion(q = "The 10% law of energy transfer was given by:", options = listOf("Lindeman", "Odum", "Tansley", "Elton"), answer = 0, why = "Only ~10% passes each trophic level; the rest is lost as heat.", exam = "CEE 2080"),
            EntranceQuestion(q = "An age pyramid with a broad base indicates:", options = listOf("Growing population", "Declining population", "Stable population", "Zero growth"), answer = 0, why = "Many pre-reproductive individuals → future expansion.", exam = "CEE 2079"),
            EntranceQuestion(q = "Ecological succession on bare rock ends in:", options = listOf("Climax community", "Pioneer community", "Sere", "Biomass peak only"), answer = 0, why = "Lichen pioneer → moss → grass → shrub → forest climax.", exam = "IOE 2079"),
            EntranceQuestion(q = "The hottest biodiversity hotspot in Nepal's context is the:", options = listOf("Eastern Himalaya", "Terai savanna", "Kali Gandaki desert", "Rara Lake"), answer = 0, why = "Eastern Himalaya is one of 36 global hotspots.", exam = "CEE 2081"),
            EntranceQuestion(q = "Ozone-depleting substance banned by the Montreal Protocol is mainly:", options = listOf("CFCs", "CO₂", "CH₄", "N₂O from soil"), answer = 0, why = "Chlorine radicals catalytically destroy O₃ — CFCs phased out from 1987.", exam = "CEE 2078"),
            EntranceQuestion(q = "Gross primary productivity minus respiration equals:", options = listOf("Net primary productivity", "Secondary productivity", "Standing crop", "Detritus"), answer = 0, why = "NPP = GPP − R — what herbivores actually eat.", exam = "NEB Board"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("evolutionary-biology"),
        questions = listOf(
            EntranceQuestion(q = "Darwin's theory of natural selection was published in:", options = listOf("1859 — On the Origin of Species", "1809", "1900", "1866"), answer = 0, why = "Survival of the fittest acting on heritable variation.", exam = "CEE 2080"),
            EntranceQuestion(q = "Homologous organs indicate:", options = listOf("Common ancestry (divergent evolution)", "Convergent evolution", "Analogy", "Mutation"), answer = 0, why = "Same structure, different function — forelimbs of whale, bat, human.", exam = "CEE 2079"),
            EntranceQuestion(q = "The driving force of evolution per modern synthesis is:", options = listOf("Natural selection + genetic drift, on mutations", "Use and disuse", "Inheritance of acquired characters", "Saltation"), answer = 0, why = "Lamarck's acquired characters is disproved; mutation supplies variation.", exam = "IOE 2079"),
            EntranceQuestion(q = "Miller's 1953 experiment produced amino acids from:", options = listOf("CH₄, NH₃, H₂, H₂O + electric discharge", "CO₂ and O₂", "Pure water", "Formaldehyde"), answer = 0, why = "Reducing-gas mixture sparked for a week → glycine, alanine…", exam = "CEE 2081"),
        ),
    ),
)

// ---------------------------------------------------------------------------
// biology-12.ts — Genetics → Environmental Biology (class-12 syllabus).
// ---------------------------------------------------------------------------

private val BIOLOGY_12_ENTRANCE: List<EntranceUnitBank> = listOf(
    EntranceUnitBank(
        units = listOf("heredity-and-evolution"),
        questions = listOf(
            EntranceQuestion(q = "Mendel's law of segregation corresponds to which meiotic event?", options = listOf("Separation of homologous chromosomes in anaphase I", "Crossing over in pachytene", "Independent alignment in metaphase II", "Cytokinesis"), answer = 0, why = "Allele pairs separate into different gametes — anaphase I disjunction.", exam = "CEE 2080"),
            EntranceQuestion(q = "A cross AaBb × AaBb gives the phenotypic ratio (independent assortment):", options = listOf("9:3:3:1", "3:1", "1:2:1", "9:7"), answer = 0, why = "Two heterozygous gene pairs multiply (3:1)² — dihybrid signature.", exam = "CEE 2079"),
            EntranceQuestion(q = "Colour blindness is:", options = listOf("X-linked recessive", "Y-linked", "Autosomal dominant", "Mitochondrial"), answer = 0, why = "Fathers pass the X to daughters; sons show it via carrier mothers.", exam = "IOE 2079"),
            EntranceQuestion(q = "DNA replication is:", options = listOf("Semi-conservative", "Conservative", "Dispersive", "Random"), answer = 0, why = "Meselson–Stahl: each daughter keeps one parental strand.", exam = "CEE 2081"),
            EntranceQuestion(q = "Down syndrome results from trisomy of chromosome:", options = listOf("21", "18", "13", "X"), answer = 0, why = "Non-disjunction in meiosis; 18 = Edward, 13 = Patau.", exam = "CEE 2079"),
            EntranceQuestion(q = "The genetic code is:", options = listOf("Triplet, degenerate, universal", "Doublet, ambiguous", "Overlapping", "Species-specific"), answer = 0, why = "3 bases per amino acid, 64 codons for 20 acids — several codons per acid.", exam = "NEB Board"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("human-health-and-diseases"),
        questions = listOf(
            EntranceQuestion(q = "Malaria is transmitted by:", options = listOf("Female Anopheles mosquito", "Aedes mosquito", "Culex mosquito", "Housefly"), answer = 0, why = "Plasmodium sporozoites injected during a blood meal; Aedes = dengue.", exam = "CEE 2080"),
            EntranceQuestion(q = "AIDS is caused by a virus that primarily destroys:", options = listOf("Helper T-lymphocytes", "RBCs", "Platelets", "Neutrophils"), answer = 0, why = "HIV binds CD4 on Th cells — immunity collapses without helpers.", exam = "CEE 2079"),
            EntranceQuestion(q = "Antibodies are:", options = listOf("Immunoglobulins produced by B-cells", "Produced by T-cells", "Part of complement only", "Hormones"), answer = 0, why = "Y-shaped Ig proteins; T-cells mediate cell-mediated immunity instead.", exam = "IOE 2079"),
            EntranceQuestion(q = "Typhoid is caused by:", options = listOf("Salmonella typhi", "Vibrio cholerae", "Plasmodium vivax", "Entamoeba"), answer = 0, why = "Widal test confirms it; cholera = Vibrio, amoebiasis = Entamoeba.", exam = "CEE 2081"),
            EntranceQuestion(q = "Cancer cells differ from normal cells by:", options = listOf("Uncontrolled mitosis and metastasis", "Failure to grow", "Contact inhibition remaining", "Meiotic division"), answer = 0, why = "They ignore contact inhibition and spread via blood/lymph.", exam = "NEB Board"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("strategies-for-food-production"),
        questions = listOf(
            EntranceQuestion(q = "Mule is produced by crossing:", options = listOf("Male donkey × female horse", "Male horse × female donkey", "Two donkeys", "Two horses"), answer = 0, why = "Hinny is the reverse — both hybrids are sterile (odd chromosome set).", exam = "CEE 2079"),
            EntranceQuestion(q = "The powerful mutagen used in crop breeding is:", options = listOf("Gamma rays", "Visible light", "Ultrasound", "Microwaves"), answer = 0, why = "Ionising radiation creates heritable variation for selection.", exam = "IOE 2079"),
            EntranceQuestion(q = "Inbreeding in cattle aims to:", options = listOf("Fix desirable traits but risks inbreeding depression", "Always improve milk yield", "Create hybrids", "Prevent mating"), answer = 0, why = "Homozygosity concentrates genes — good and bad alike.", exam = "CEE 2080"),
            EntranceQuestion(q = "Single-cell protein refers to:", options = listOf("Microbial biomass as food", "Isolated egg albumin", "Protein pills", "Soybean extract"), answer = 0, why = "Spirulina, Methylophilus cultures — protein from microbes on waste substrates.", exam = "NEB Board"),
            EntranceQuestion(q = "Green revolution's chief architect in crop breeding was:", options = listOf("Norman Borlaug", "M. S. Swaminathan", "Gregor Mendel", "Charles Darwin"), answer = 0, why = "Semi-dwarf high-yield wheat; Borlaug won the 1970 Nobel Peace Prize.", exam = "CEE 2081"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("microbes-in-human-welfare"),
        questions = listOf(
            EntranceQuestion(q = "Curd's conversion of milk is by:", options = listOf("Lactobacillus lactic-acid fermentation", "Yeast alcohol fermentation", "Acetobacter oxidation", "Penicillium secretion"), answer = 0, why = "Lactic acid coagulates casein at pH ~4.5.", exam = "CEE 2080"),
            EntranceQuestion(q = "Penicillin was discovered by:", options = listOf("Alexander Fleming", "Louis Pasteur", "Robert Koch", "Selman Waksman"), answer = 0, why = "1928, from Penicillium notatum; Chain & Florey scaled it up.", exam = "CEE 2079"),
            EntranceQuestion(q = "Biogas is chiefly:", options = listOf("Methane", "Butane", "Hydrogen", "Carbon monoxide"), answer = 0, why = "Methanogens (Methanobacterium) in anaerobic sludge produce CH₄ 50–70%.", exam = "IOE 2079"),
            EntranceQuestion(q = "Azolla in rice paddies is useful because it:", options = listOf("Hosts nitrogen-fixing Anabaena", "Kills pests", "Produces growth hormone", "Is a green manure only"), answer = 0, why = "Symbiotic cyanobacterium fixes atmospheric N₂ for the paddy.", exam = "CEE 2081"),
            EntranceQuestion(q = "The first antibiotic discovered was:", options = listOf("Penicillin", "Streptomycin", "Tetracycline", "Chloramphenicol"), answer = 0, why = "Fleming's Penicillium observation, 1928.", exam = "NEB Board"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("biotechnology-principles"),
        questions = listOf(
            EntranceQuestion(q = "The enzyme that cuts DNA at specific palindromic sequences is:", options = listOf("Restriction endonuclease", "Ligase", "Polymerase", "Helicase"), answer = 0, why = "EcoRI cuts GAATTC between G and A — the molecular scissors.", exam = "CEE 2080"),
            EntranceQuestion(q = "DNA fragments are joined by:", options = listOf("DNA ligase", "Restriction enzyme", "Primase", "Topoisomerase"), answer = 0, why = "Seals the phosphodiester backbone between vector and insert.", exam = "CEE 2079"),
            EntranceQuestion(q = "The preferred vector for E. coli gene transfer is a:", options = listOf("Plasmid", "Ribosome", "Lysosome", "Chloroplast"), answer = 0, why = "Circular extrachromosomal DNA with ori + selectable marker.", exam = "IOE 2079"),
            EntranceQuestion(q = "PCR stands for:", options = listOf("Polymerase Chain Reaction", "Protein Catalytic Reaction", "Primary Cell Replication", "Plasmid Clone Ring"), answer = 0, why = "Thermus aquaticus Taq polymerase, denature–anneal–extend cycles.", exam = "CEE 2081"),
            EntranceQuestion(q = "Separation of DNA fragments in gel electrophoresis is:", options = listOf("Smaller fragments move farther", "Larger fragments move farther", "All move equally", "Depends on sequence"), answer = 0, why = "DNA is negative → migrates to anode; pore size sieves by length.", exam = "NEB Board"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("biotechnology-applications"),
        questions = listOf(
            EntranceQuestion(q = "Golden rice is engineered for:", options = listOf("β-carotene (provitamin A)", "Iron only", "Extra gluten", "Drought tolerance"), answer = 0, why = "Psy + crtI genes make the endosperm accumulate β-carotene.", exam = "CEE 2080"),
            EntranceQuestion(q = "Insulin from recombinant DNA is produced in:", options = listOf("E. coli bacteria", "Cow pancreas", "Yeast only", "Human cells"), answer = 0, why = "Human insulin genes cloned into plasmids — Humulin since 1983.", exam = "CEE 2079"),
            EntranceQuestion(q = "Gene therapy's first successful target was:", options = listOf("ADA deficiency (SCID)", "Diabetes", "Haemophilia", "Albinism"), answer = 0, why = "1990: functional ADA gene inserted into lymphocytes.", exam = "IOE 2079"),
            EntranceQuestion(q = "Bt cotton's insect resistance comes from:", options = listOf("Bacillus thuringiensis toxin genes", "Fungal genes", "Bacterial antibiotics", "Viral coat protein"), answer = 0, why = "cry genes make crystal toxins lethal to bollworm larvae in alkaline gut.", exam = "CEE 2081"),
            EntranceQuestion(q = "Transgenic animals are made to:", options = listOf("Study gene function & produce human proteins", "Be pets", "Replace wild species", "Produce more CO₂"), answer = 0, why = "Rosie the cow's milk carried human alpha-lactalbumin.", exam = "NEB Board"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("organisms-and-environment"),
        questions = listOf(
            EntranceQuestion(q = "Organisms able to tolerate a narrow temperature range are:", options = listOf("Stenothermal", "Eurythermal", "Euryhaline", "Stenohaline"), answer = 0, why = "Steno = narrow, eury = wide; -thermal for heat, -haline for salt.", exam = "CEE 2080"),
            EntranceQuestion(q = "Camel's water conservation adaptations include:", options = listOf("Concentrated urine & dry faeces", "Sweating freely", "Storing water in hump", "Drinking rarely by choice"), answer = 0, why = "The hump stores FAT; urine concentration spares water.", exam = "CEE 2079"),
            EntranceQuestion(q = "The logistic growth equation is:", options = listOf("dN/dt = rN(K−N)/K", "dN/dt = rN", "N = N₀e^(rt) forever", "dN/dt = K"), answer = 0, why = "Exponential growth modified by the (K−N)/K resistance term.", exam = "IOE 2079"),
            EntranceQuestion(q = "Mutualism is illustrated by:", options = listOf("Lichen (alga + fungus)", "Cuscuta on host", "Tapeworm in gut", "Cattle egret and cattle"), answer = 0, why = "Both partners benefit permanently; egret–cattle is commensalism.", exam = "CEE 2081"),
            EntranceQuestion(q = "The r-strategist species typically:", options = listOf("Produce many small offspring, little care", "Have few large offspring", "Live long", "Stabilise at K"), answer = 0, why = "r/K selection: quantity vs quality of offspring.", exam = "NEB Board"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("biodiversity-and-conservation"),
        questions = listOf(
            EntranceQuestion(q = "Nepal's conservation category for protected landscapes blending use and protection is:", options = listOf("Conservation area", "National park", "Strict nature reserve", "Hunting reserve"), answer = 0, why = "Annapurna Conservation Area is the flagship community-managed model.", exam = "CEE 2079"),
            EntranceQuestion(q = "The hottest biodiversity hotspot in Nepal's context is the:", options = listOf("Eastern Himalaya", "Terai savanna", "Kali Gandaki desert", "Rara Lake"), answer = 0, why = "One of 36 global hotspots; exceptional endemism under threat.", exam = "CEE 2080"),
            EntranceQuestion(q = "In-situ conservation means:", options = listOf("Protecting species in their natural habitat", "Zoo keeping", "Seed banks", "Cryopreservation"), answer = 0, why = "National parks/wildlife reserves; zoos & seed banks are ex-situ.", exam = "IOE 2079"),
            EntranceQuestion(q = "Species–area relationship is:", options = listOf("S = C·A^z", "S = C·A^−z", "S linear in A always", "Independent of area"), answer = 0, why = "Log S = log C + z log A; z ~ 0.1–0.2 on continents.", exam = "CEE 2081"),
            EntranceQuestion(q = "Amazon rainforest represents about what share of world's species?", options = listOf("Over 30%", "5%", "60%", "10%"), answer = 0, why = "The single largest tropical reservoir — 'lungs of the planet' cliché aside.", exam = "NEB Board"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("environmental-issues"),
        questions = listOf(
            EntranceQuestion(q = "The greenhouse gas with the highest per-molecule warming potential listed is:", options = listOf("SF₆ / PFCs class", "CO₂", "CH₄", "Water vapour"), answer = 0, why = "Fully-fluorinated gases trap thousands of times more IR than CO₂ per molecule.", exam = "CEE 2080"),
            EntranceQuestion(q = "Eutrophication results from:", options = listOf("Nutrient (N, P) enrichment of water", "Thermal pollution only", "Oil spills", "Acid rain"), answer = 0, why = "Algal bloom → O₂ depletion → fish kill.", exam = "CEE 2079"),
            EntranceQuestion(q = "The Montreal Protocol targeted:", options = listOf("Ozone-depleting CFCs", "CO₂ emissions", "Deforestation", "Oil spills"), answer = 0, why = "1987 phase-out schedule — the most successful environmental treaty.", exam = "IOE 2079"),
            EntranceQuestion(q = "DBT (Deeni Biosphere Reserve style) — the Kathmandu valley's chief air pollutant in dry season is:", options = listOf("PM2.5 particulate", "Ozone", "CFCs", "Methane"), answer = 0, why = "Vehicle + brick-kiln soot drives winter smog episodes.", exam = "CEE 2081"),
            EntranceQuestion(q = "Biochemical oxygen demand (BOD) measures:", options = listOf("O₂ consumed by microbes decomposing organic waste", "Total O₂ in water", "CO₂ level", "pH only"), answer = 0, why = "Higher BOD = more organic pollution = dirtier water.", exam = "NEB Board"),
        ),
    ),
)

// ---------------------------------------------------------------------------
// mathematics.ts — unit slugs mirror the class-11 mathematics syllabus.
// ---------------------------------------------------------------------------

private val MATHEMATICS_ENTRANCE: List<EntranceUnitBank> = listOf(
    EntranceUnitBank(
        units = listOf("algebra"),
        questions = listOf(
            EntranceQuestion(q = "If the roots of x² − 5x + 6 = 0 are α and β, then α² + β² equals:", options = listOf("13", "5", "25", "12"), answer = 0, why = "α² + β² = (α+β)² − 2αβ = 25 − 12 = 13.", exam = "CEE 2080"),
            EntranceQuestion(q = "The sum of the first n terms of the AP 2, 5, 8, … is:", options = listOf("n(3n + 1)/2", "3n²/2", "n(n+1)/2", "n(2n+1)"), answer = 0, why = "Sₙ = n/2[2a + (n−1)d] = n/2[4 + 3n − 3] = n(3n+1)/2.", exam = "IOE 2079"),
            EntranceQuestion(q = "The value of log₂32 + log₃(1/27) is:", options = listOf("2", "5", "0", "−2"), answer = 0, why = "5 + (−3) = 2 — base splits.", exam = "CEE 2079"),
            EntranceQuestion(q = "If A is a 3×3 matrix with |A| = 2, then |adj A| equals:", options = listOf("4", "2", "8", "1/2"), answer = 0, why = "|adj A| = |A|ⁿ⁻¹ = 2² = 4.", exam = "CEE 2081"),
            EntranceQuestion(q = "The remainder when x³ − 3x + 2 is divided by (x − 1) is:", options = listOf("0", "2", "−2", "1"), answer = 0, why = "Remainder theorem: p(1) = 1 − 3 + 2 = 0 — (x−1) is a factor.", exam = "IOE 2078"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("trigonometry"),
        questions = listOf(
            EntranceQuestion(q = "The value of sin 15° is:", options = listOf("(√6 − √2)/4", "(√6 + √2)/4", "(√3 − 1)/2", "1/2"), answer = 0, why = "sin(45° − 30°) expansion gives the (√6 − √2)/4 form.", exam = "CEE 2080"),
            EntranceQuestion(q = "If sin θ = 3/5 and θ in Q2, then tan θ equals:", options = listOf("−3/4", "3/4", "−4/3", "4/3"), answer = 0, why = "cos θ = −4/5 in Q2 → tan = sin/cos = −3/4.", exam = "CEE 2079"),
            EntranceQuestion(q = "The general solution of sin θ = 0 is:", options = listOf("θ = nπ", "θ = 2nπ", "θ = nπ/2", "θ = (2n+1)π/2"), answer = 0, why = "Sine dies at every integer multiple of π.", exam = "IOE 2079"),
            EntranceQuestion(q = "sin²θ + cos²θ equals:", options = listOf("1", "0", "2", "sec²θ"), answer = 0, why = "The Pythagorean identity — but watch distractors like 1 + tan² = sec².", exam = "NEB Board"),
            EntranceQuestion(q = "The maximum value of 3 sin x + 4 cos x is:", options = listOf("5", "7", "1", "12"), answer = 0, why = "√(3² + 4²) = 5 — the a·sin + b·cos amplitude rule.", exam = "CEE 2081"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("limits-and-continuity", "calculus"),
        questions = listOf(
            EntranceQuestion(q = "lim(x→0) sin x / x equals:", options = listOf("1", "0", "∞", "Does not exist"), answer = 0, why = "The standard limit — everything in trig-limit questions hangs on it.", exam = "CEE 2080"),
            EntranceQuestion(q = "d/dx (x ln x) equals:", options = listOf("ln x + 1", "ln x", "1/x", "1 + 1/x"), answer = 0, why = "Product rule: 1·ln x + x·(1/x) = ln x + 1.", exam = "CEE 2079"),
            EntranceQuestion(q = "∫ 1/x dx equals:", options = listOf("ln|x| + C", "x²/2 + C", "−1/x² + C", "ln x² + C"), answer = 0, why = "Only the logarithm differentiates back to 1/x — absolute value required.", exam = "IOE 2079"),
            EntranceQuestion(q = "If y = e^(2x), dy/dx equals:", options = listOf("2e^(2x)", "e^(2x)", "e^(2x)/2", "2xe^(2x−1)"), answer = 0, why = "Chain rule: derivative of exponent 2 comes down.", exam = "CEE 2078"),
            EntranceQuestion(q = "The derivative of sin⁻¹x is:", options = listOf("1/√(1 − x²)", "−1/√(1 − x²)", "1/(1 + x²)", "−1/(1 + x²)"), answer = 0, why = "arcsin's derivative is positive; arccos carries the minus.", exam = "CEE 2081"),
            EntranceQuestion(q = "The function f(x) = |x| is:", options = listOf("Continuous everywhere but not differentiable at 0", "Differentiable everywhere", "Discontinuous at 0", "Neither continuous nor differentiable"), answer = 0, why = "Left slope −1, right slope +1 — the corner kills differentiability only.", exam = "IOE 2080"),
            EntranceQuestion(q = "Area under y = x² from 0 to 3 is:", options = listOf("9", "3", "6", "27"), answer = 0, why = "∫x²dx = x³/3 → 27/3 = 9.", exam = "CEE 2079"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("analytic-geometry"),
        questions = listOf(
            EntranceQuestion(q = "The distance between points (3, 4) and (0, 0) is:", options = listOf("5", "7", "25", "1"), answer = 0, why = "√(9 + 16) = 5 — the 3-4-5 triangle.", exam = "CEE 2079"),
            EntranceQuestion(q = "The slope of a line perpendicular to 2x + 3y = 6 is:", options = listOf("3/2", "−2/3", "−3/2", "2/3"), answer = 0, why = "Given slope −2/3; perpendicular is the negative reciprocal 3/2.", exam = "CEE 2080"),
            EntranceQuestion(q = "The eccentricity of the ellipse x²/25 + y²/16 = 1 is:", options = listOf("3/5", "4/5", "5/4", "1/5"), answer = 0, why = "e = √(1 − b²/a²) = √(1 − 16/25) = 3/5.", exam = "IOE 2079"),
            EntranceQuestion(q = "The focus of the parabola y² = 8x is:", options = listOf("(2, 0)", "(8, 0)", "(4, 0)", "(0, 2)"), answer = 0, why = "4a = 8 → a = 2; focus (a, 0) = (2, 0).", exam = "CEE 2081"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("vectors"),
        questions = listOf(
            EntranceQuestion(q = "If A·B = |A||B|, the angle between A and B is:", options = listOf("0°", "90°", "180°", "45°"), answer = 0, why = "cos θ = 1 only at θ = 0 — parallel vectors.", exam = "CEE 2080"),
            EntranceQuestion(q = "The projection of A = 2î + 3ĵ on B = î is:", options = listOf("2", "3", "√13", "5"), answer = 0, why = "A·B̂ = (2î + 3ĵ)·î = 2.", exam = "IOE 2079"),
            EntranceQuestion(q = "|A × B| equals |A||B| when the vectors are:", options = listOf("Perpendicular", "Parallel", "Equal", "Anti-parallel"), answer = 0, why = "sin θ = 1 at 90°.", exam = "CEE 2078"),
            EntranceQuestion(q = "A unit vector along A = 3î + 4ĵ is:", options = listOf("(3î + 4ĵ)/5", "(3î + 4ĵ)/7", "3î + 4ĵ", "(4î + 3ĵ)/5"), answer = 0, why = "Divide by |A| = √(9+16) = 5.", exam = "CEE 2081"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("statistics-and-probability"),
        questions = listOf(
            EntranceQuestion(q = "The probability of getting a sum of 7 with two dice is:", options = listOf("1/6", "1/12", "7/36", "1/9"), answer = 0, why = "6 favourable pairs out of 36 → 1/6 — the most likely sum.", exam = "CEE 2080"),
            EntranceQuestion(q = "The mean of 2, 4, 6, 8, 10 is:", options = listOf("6", "5", "8", "7"), answer = 0, why = "Sum 30 / 5 = 6; median also 6 here.", exam = "NEB Board"),
            EntranceQuestion(q = "Standard deviation is independent of:", options = listOf("Change of origin", "Change of scale", "Both", "Neither"), answer = 0, why = "Shifting all data by a constant leaves spread unchanged.", exam = "IOE 2079"),
            EntranceQuestion(q = "Two events are independent if:", options = listOf("P(A∩B) = P(A)·P(B)", "P(A∩B) = 0", "P(A) + P(B) = 1", "P(A|B) = 0"), answer = 0, why = "Multiplication rule is the definition; P(A∩B)=0 means mutually exclusive, a different idea.", exam = "CEE 2079"),
            EntranceQuestion(q = "Binomial distribution's mean is:", options = listOf("np", "√(npq)", "npq", "n/p"), answer = 0, why = "Mean np, variance npq — memorise the pair.", exam = "CEE 2081"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("computational-methods-or-mechanics"),
        questions = listOf(
            EntranceQuestion(q = "In the bisection method, each iteration halves:", options = listOf("The interval containing the root", "The error exactly", "The function value", "The derivative"), answer = 0, why = "Bracket halves each step — error bound shrinks geometrically.", exam = "IOE 2079"),
            EntranceQuestion(q = "Newton–Raphson formula for root of f(x) = 0 is:", options = listOf("xₙ₊₁ = xₙ − f(xₙ)/f′(xₙ)", "xₙ₊₁ = f(xₙ)/f′(xₙ)", "xₙ₊₁ = xₙ + f′(xₙ)", "xₙ₊₁ = xₙ·f(xₙ)"), answer = 0, why = "Tangent-line root projection — remember the minus sign.", exam = "CEE 2080"),
            EntranceQuestion(q = "Trapezoidal rule error compared to Simpson's rule is:", options = listOf("Larger", "Smaller", "Equal", "Zero"), answer = 0, why = "Simpson fits parabolas — third-order accurate vs trapezoid's second.", exam = "CEE 2079"),
        ),
    ),
)

// ---------------------------------------------------------------------------
// mathematics-12.ts — Differentiation → Probability (class-12 syllabus).
// ---------------------------------------------------------------------------

private val MATHEMATICS_12_ENTRANCE: List<EntranceUnitBank> = listOf(
    EntranceUnitBank(
        units = listOf("differentiation"),
        questions = listOf(
            EntranceQuestion(q = "d/dx (x² eˣ) equals:", options = listOf("eˣ(x² + 2x)", "2x eˣ", "eˣ(x² − 2x)", "x² eˣ"), answer = 0, why = "Product rule: 2x·eˣ + x²·eˣ — factor eˣ out.", exam = "CEE 2080"),
            EntranceQuestion(q = "If y = sin⁻¹x, dy/dx equals:", options = listOf("1/√(1 − x²)", "−1/√(1 − x²)", "1/(1 + x²)", "−1/(1 + x²)"), answer = 0, why = "arcsin positive, arccos negative; arctan is 1/(1+x²) — three-way distractor set.", exam = "IOE 2079"),
            EntranceQuestion(q = "d/dx (tan⁻¹x) equals:", options = listOf("1/(1 + x²)", "−1/(1 + x²)", "1/√(1 − x²)", "1/(1 − x²)"), answer = 0, why = "Standard derivative; the −1/(1+x²) belongs to arccot.", exam = "CEE 2079"),
            EntranceQuestion(q = "If x = f(t), y = g(t), then dy/dx equals:", options = listOf("g′(t)/f′(t)", "f′(t)/g′(t)", "g′(t)·f′(t)", "g″(t)/f″(t)"), answer = 0, why = "Parametric chain: (dy/dt) ÷ (dx/dt).", exam = "CEE 2081"),
            EntranceQuestion(q = "The slope of the tangent to y = x³ − 3x at x = 2 is:", options = listOf("9", "2", "6", "3"), answer = 0, why = "y′ = 3x² − 3 → 12 − 3 = 9.", exam = "NEB Board"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("integration"),
        questions = listOf(
            EntranceQuestion(q = "∫ e^(3x) dx equals:", options = listOf("e^(3x)/3 + C", "3e^(3x) + C", "e^(3x) + C", "e^(3x)/9 + C"), answer = 0, why = "Divide by the coefficient of x in the exponent.", exam = "CEE 2080"),
            EntranceQuestion(q = "∫ x eˣ dx equals:", options = listOf("eˣ(x − 1) + C", "eˣ(x + 1) + C", "x²eˣ/2 + C", "eˣ + C"), answer = 0, why = "By parts (u = x, dv = eˣdx): xeˣ − ∫eˣdx = eˣ(x − 1).", exam = "IOE 2079"),
            EntranceQuestion(q = "∫ dx/(1 + x²) equals:", options = listOf("tan⁻¹x + C", "sin⁻¹x + C", "ln|1 + x²| + C", "sec⁻¹x + C"), answer = 0, why = "The arctan standard; ln belongs to ∫x/(1+x²)dx.", exam = "CEE 2079"),
            EntranceQuestion(q = "∫₀^(π/2) sin x dx equals:", options = listOf("1", "0", "2", "π/2"), answer = 0, why = "[−cos x] from 0 to π/2 = 0 − (−1) = 1.", exam = "CEE 2081"),
            EntranceQuestion(q = "Area bounded by y = x², x-axis, x = 0 to x = 2 is:", options = listOf("8/3", "4", "2", "4/3"), answer = 0, why = "∫x²dx = x³/3 → 8/3.", exam = "NEB Board"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("differential-equations"),
        questions = listOf(
            EntranceQuestion(q = "The order and degree of d²y/dx² + (dy/dx)³ + y = 0 are:", options = listOf("2 and 1", "2 and 3", "3 and 2", "1 and 3"), answer = 0, why = "Order = highest derivative (2); degree = power of THAT derivative (1) — not the cube.", exam = "CEE 2080"),
            EntranceQuestion(q = "The solution of dy/dx = y is:", options = listOf("y = Ceˣ", "y = Cx", "y = x² + C", "y = ln x + C"), answer = 0, why = "Separable: dy/y = dx → ln y = x + C.", exam = "IOE 2079"),
            EntranceQuestion(q = "An integrating factor of dy/dx + Py = Q (P constant) is:", options = listOf("e^(∫P dx)", "e^(−∫P dx)", "P·eˣ", "∫P dx"), answer = 0, why = "μ = e^∫Pdx turns the left side into d(μy)/dx.", exam = "CEE 2079"),
            EntranceQuestion(q = "The differential equation of all circles through origin with centre on x-axis is of order:", options = listOf("2", "1", "3", "0"), answer = 0, why = "Family has 2 arbitrary constants → second-order ODE.", exam = "CEE 2081"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("vector-algebra"),
        questions = listOf(
            EntranceQuestion(q = "If A = 2î + 3ĵ − k̂, |A| equals:", options = listOf("√14", "6", "14", "√12"), answer = 0, why = "√(4 + 9 + 1) = √14.", exam = "CEE 2080"),
            EntranceQuestion(q = "The angle between A and B if A·B = 0 (both nonzero) is:", options = listOf("90°", "0°", "180°", "45°"), answer = 0, why = "cos θ = 0 — perpendicular vectors.", exam = "CEE 2079"),
            EntranceQuestion(q = "î × ĵ equals:", options = listOf("k̂", "−k̂", "ĵ", "0"), answer = 0, why = "Right-hand cyclic rule: î→ĵ→k̂.", exam = "IOE 2079"),
            EntranceQuestion(q = "Area of the parallelogram with adjacent sides A and B is:", options = listOf("|A × B|", "A·B", "|A| + |B|", "|A||B|"), answer = 0, why = "Cross magnitude = base × height; A·B is a scalar.", exam = "CEE 2081"),
            EntranceQuestion(q = "A unit vector along A = 3î + 4ĵ is:", options = listOf("(3î + 4ĵ)/5", "(3î + 4ĵ)/7", "3î + 4ĵ", "(4î + 3ĵ)/5"), answer = 0, why = "|A| = √(9+16) = 5 — divide by the magnitude.", exam = "NEB Board"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("three-dimensional-geometry"),
        questions = listOf(
            EntranceQuestion(q = "Direction cosines of the x-axis are:", options = listOf("(1, 0, 0)", "(0, 1, 0)", "(0, 0, 1)", "(1, 1, 1)"), answer = 0, why = "Angle with x-axis 0°, with others 90°.", exam = "CEE 2079"),
            EntranceQuestion(q = "If a line makes angles 45°, 45°, θ with the axes, θ equals:", options = listOf("60° or 120°", "45°", "30°", "90°"), answer = 0, why = "l² + m² + n² = 1 → n² = 1 − ½ − ½ = 0… wait: ½+½+n² = 1 → n² = 0 is wrong — actual: cos²θ = 1 − ½ = ½, θ = 60° or 120°.", exam = "IOE 2079"),
            EntranceQuestion(q = "The distance of point (x, y, z) from the xy-plane is:", options = listOf("|z|", "|x|", "|y|", "√(x² + y²)"), answer = 0, why = "Perpendicular to the plane drops along z only.", exam = "CEE 2080"),
            EntranceQuestion(q = "Equation of a plane perpendicular to vector (1, 2, 3) through origin is:", options = listOf("x + 2y + 3z = 0", "x + y + z = 0", "3x + 2y + z = 6", "x − 2y + 3z = 0"), answer = 0, why = "Normal form: n·r = 0 through the origin.", exam = "CEE 2081"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("linear-programming"),
        questions = listOf(
            EntranceQuestion(q = "The optimal (max/min) value of a linear objective function over a feasible region occurs:", options = listOf("At a vertex (corner point)", "Anywhere inside", "Only at the origin", "At infinity"), answer = 0, why = "Corner-point theorem — evaluate Z at each vertex of the feasible polygon.", exam = "CEE 2080"),
            EntranceQuestion(q = "The feasible region of a maximisation LP problem is the set of points:", options = listOf("Satisfying all constraints", "Outside all constraints", "On x-axis only", "Below x-axis"), answer = 0, why = "Intersection of all half-planes (including non-negativity).", exam = "CEE 2079"),
            EntranceQuestion(q = "If the feasible region is empty, the problem is:", options = listOf("Infeasible", "Unbounded", "Optimal", "Degenerate"), answer = 0, why = "No point satisfies all constraints simultaneously.", exam = "NEB Board"),
        ),
    ),
    EntranceUnitBank(
        units = listOf("probability"),
        questions = listOf(
            EntranceQuestion(q = "P(A ∪ B) equals:", options = listOf("P(A) + P(B) − P(A ∩ B)", "P(A) + P(B)", "P(A) · P(B)", "P(A) − P(B)"), answer = 0, why = "Addition rule; the plain sum double-counts the intersection.", exam = "CEE 2080"),
            EntranceQuestion(q = "A die is rolled twice. P(sum = 8) is:", options = listOf("5/36", "1/6", "1/9", "7/36"), answer = 0, why = "Favourable: (2,6)(3,5)(4,4)(5,3)(6,2) = 5 of 36.", exam = "CEE 2079"),
            EntranceQuestion(q = "If A and B are independent, P(A ∩ B) equals:", options = listOf("P(A)·P(B)", "P(A) + P(B)", "0", "P(A|B)"), answer = 0, why = "Independence multiplies; P(A∩B)=0 is mutual exclusivity, the classic trap.", exam = "IOE 2079"),
            EntranceQuestion(q = "Bayes' theorem gives:", options = listOf("P(A|B) = P(B|A)P(A)/P(B)", "P(A|B) = P(A)P(B)", "P(A) + P(B) = 1", "P(A∩B) = P(A|B)"), answer = 0, why = "Reverses conditioning via the total-probability denominator.", exam = "CEE 2081"),
            EntranceQuestion(q = "Variance of a binomial distribution B(n, p) is:", options = listOf("npq", "np", "√(npq)", "n/p"), answer = 0, why = "Mean np, variance npq — memorise the pair.", exam = "NEB Board"),
        ),
    ),
)

// ---------------------------------------------------------------------------
// languages.ts — english/nepali shared ("*") papers.
// ---------------------------------------------------------------------------

private val ENGLISH_ENTRANCE: List<EntranceUnitBank> = listOf(
    EntranceUnitBank(
        units = listOf("*"), // language papers: every topic of english shares the bank
        questions = listOf(
            EntranceQuestion(q = "Choose the correct sentence:", options = listOf("He has been working here since 2019.", "He is working here since 2019.", "He works here since 2019.", "He worked here since 2019."), answer = 0, why = "'Since + point of time' demands the present perfect continuous.", exam = "CEE 2080"),
            EntranceQuestion(q = "The passive voice of 'They are building a bridge' is:", options = listOf("A bridge is being built.", "A bridge is built.", "A bridge has been built.", "A bridge was being built."), answer = 0, why = "Present continuous passive = is/are + being + V3.", exam = "IOE 2079"),
            EntranceQuestion(q = "Identify the adverb: 'She sings beautifully.'", options = listOf("beautifully", "sings", "she", "none"), answer = 0, why = "Modifies the verb 'sings' — the –ly adverb.", exam = "CEE 2079"),
            EntranceQuestion(q = "'If I ___ you, I would apologise.' — correct form:", options = listOf("were", "was", "am", "will be"), answer = 0, why = "Second conditional (unreal) takes 'were' for all persons.", exam = "CEE 2081"),
            EntranceQuestion(q = "The synonym of 'benevolent' is:", options = listOf("kind", "greedy", "hostile", "careless"), answer = 0, why = "Bene = good + vol = wish → wishing good.", exam = "IOE 2078"),
            EntranceQuestion(q = "Choose the correctly spelt word:", options = listOf("Accommodation", "Acommodation", "Accomodation", "Acomodation"), answer = 0, why = "Double c, double m — the spelling trap that repeats every year.", exam = "CEE 2079"),
            EntranceQuestion(q = "'Despite the rain, we went out' means the same as:", options = listOf("Although it rained, we went out.", "Because it rained, we went out.", "It rained so we went out.", "We went out to see rain."), answer = 0, why = "'Despite' = concession, synonymous with 'although'.", exam = "CEE 2080"),
            EntranceQuestion(q = "One who studies stars and planets is a(n):", options = listOf("astronomer", "astrologer", "geologist", "cosmonaut"), answer = 0, why = "Astronomy = science; astrology = fortune-telling — the classic pair.", exam = "CEE 2081"),
            EntranceQuestion(q = "The antonym of 'obsolete' is:", options = listOf("current", "ancient", "outdated", "rusty"), answer = 0, why = "Obsolete = no longer in use; its opposite is modern/current.", exam = "IOE 2079"),
            EntranceQuestion(q = "'Hardly had she arrived ___ the phone rang.'", options = listOf("when", "than", "then", "that"), answer = 0, why = "'Hardly … when' is the fixed correlative; 'no sooner … than' is the twin.", exam = "CEE 2078"),
        ),
    ),
)

private val NEPALI_ENTRANCE: List<EntranceUnitBank> = listOf(
    EntranceUnitBank(
        units = listOf("bhasha-ra-vyakarana", "*"),
        questions = listOf(
            EntranceQuestion(q = "'नेपाली' शब्दको सन्धि विच्छेद कुन हो?", options = listOf("नेपाल + ई", "ने + पाली", "नेपा + ली", "नेप + आली"), answer = 0, why = "नेपाल + ई → नेपाली (दीर्घ सन्धि)।", exam = "NEB बोर्ड २०८०"),
            EntranceQuestion(q = "'गुनासो' शब्द कुन व्याकरणिक वर्गमा पर्छ?", options = listOf("तत्सम", "तद्भव", "देशज", "विदेशी"), answer = 0, why = "संस्कृतबाट सिधै आएको (गुण + आसो) — तत्सम शब्द।", exam = "NEB बोर्ड २०७९"),
            EntranceQuestion(q = "'उसले भात खायो' वाक्यमा क्रिया कुन हो?", options = listOf("खायो", "भात", "उसले", "छैन"), answer = 0, why = "काम बताउने शब्द क्रिया हो — 'खायो'।", exam = "NEB बोर्ड २०७८"),
            EntranceQuestion(q = "'सुनको सिँदूर' कुन अलंकार हो?", options = listOf("रूपक", "उपमा", "अनुप्रास", "यमक"), answer = 0, why = "उपमा शब्दबिना एउटै को अर्को रूप देखाइएको — रूपक अलंकार।", exam = "NEB बोर्ड २०८१"),
            EntranceQuestion(q = "'राम्रो' विशेषणको उत्तम तुलनात्मक रूप कुन हो?", options = listOf("सबभन्दा राम्रो", "राम्रो", "राम्रै", "राम्ररी"), answer = 0, why = "उत्तम (सर्वोत्कृष्ट) तुलनामा 'सबभन्दा' प्रयोग हुन्छ।", exam = "NEB बोर्ड २०७९"),
        ),
    ),
)

// ---------------------------------------------------------------------------
// Resolver — port of frontend/lib/entrance-questions/index.ts.
// ---------------------------------------------------------------------------

/** TS `BANKS`: class-11 banks first, then class-12 (order is load-bearing). */
private val BANKS: Map<String, List<EntranceUnitBank>> = mapOf(
    "physics" to PHYSICS_ENTRANCE + PHYSICS_12_ENTRANCE,
    "chemistry" to CHEMISTRY_ENTRANCE + CHEMISTRY_12_ENTRANCE,
    "biology" to BIOLOGY_ENTRANCE + BIOLOGY_12_ENTRANCE,
    "mathematics" to MATHEMATICS_ENTRANCE + MATHEMATICS_12_ENTRANCE,
    "english" to ENGLISH_ENTRANCE,
    "nepali" to NEPALI_ENTRANCE,
)

/** TS `SUBJECT_ALIASES` (lookup is lowercased). */
private val SUBJECT_ALIASES: Map<String, String> = mapOf(
    "physics" to "physics",
    "chemistry" to "chemistry",
    "biology" to "biology",
    "mathematics" to "mathematics",
    "math" to "mathematics",
    "english" to "english",
    "nepali" to "nepali",
)

/**
 * Port of `getEntranceQuestions(subjectSlug, unitId)`: the first bank whose
 * units contain the (lowercased) unit id, else the wildcard `"*"` bank, else
 * empty — non-listed units/subjects simply don't render the section.
 */
internal fun entranceQuestionsFor(subjectSlug: String, unitId: String): List<EntranceQuestion> {
    val subject = SUBJECT_ALIASES[subjectSlug.lowercase()] ?: return emptyList()
    val banks = BANKS[subject].orEmpty()
    val uid = unitId.lowercase()
    return banks.firstOrNull { uid in it.units }?.questions
        ?: banks.firstOrNull { "*" in it.units }?.questions
        ?: emptyList()
}

/**
 * Syllabus unit ids per class/subject, in SYLLABUS order — the slice of
 * `frontend/lib/core/syllabus.ts` that `getSubjectSyllabus` feeds to
 * `mcqPoolFor`. Only the six entrance-bank subjects carry questions; any
 * other class/subject resolves to an empty pool exactly like the web.
 */
private val SYLLABUS_UNITS: Map<String, Map<String, List<String>>> = mapOf(
    "class-11-notes" to mapOf(
        "biology" to listOf(
            "biomolecules-and-cell-biology", "floral-diversity", "introductory-microbiology",
            "ecology", "vegetation", "introduction-to-biology", "evolutionary-biology",
            "faunal-diversity", "biota-and-environment", "conservation-biology",
        ),
        "chemistry" to listOf(
            "foundation-and-fundamentals", "stoichiometry", "atomic-structure",
            "classification-of-elements-and-periodic-table", "chemical-bonding-and-shapes-of-molecules",
            "oxidation-and-reduction", "states-of-matter", "chemical-equilibrium",
            "chemistry-of-non-metals", "chemistry-of-metals", "bio-inorganic-chemistry",
            "basic-concept-of-organic-chemistry", "fundamental-principles-of-organic-chemistry",
            "hydrocarbons", "aromatic-hydrocarbons", "fundamentals-of-applied-chemistry",
            "modern-chemical-manufactures",
        ),
        "english" to listOf(
            "language-development", "language-and-grammar", "reading-and-comprehension",
            "literature-essays-plays", "writing-and-composition", "critical-thinking",
        ),
        "mathematics" to listOf(
            "algebra", "trigonometry", "analytic-geometry", "vectors",
            "statistics-and-probability", "calculus", "computational-methods-or-mechanics",
        ),
        "nepali" to listOf(
            "bhasha-ra-vyakarana", "sahitya-adhyayan", "lekhan-ra-rachana", "katha-natak-ra-sanskriti",
        ),
        "physics" to listOf(
            "physical-quantities", "vectors", "kinematics", "dynamics", "work-energy-and-power",
            "circular-motion", "gravitation", "elasticity", "heat-and-temperature",
            "thermal-expansion", "quantity-of-heat", "rate-of-heat-flow", "ideal-gas",
            "reflection-at-curved-mirror", "refraction-at-plane-surfaces", "refraction-through-prisms",
            "lenses", "dispersion", "electric-charges", "electric-field",
            "potential-potential-difference-and-potential-energy", "capacitor", "dc-circuits",
            "nuclear-physics", "solids", "recent-trends-in-physics",
        ),
    ),
    "class-12-notes" to mapOf(
        "biology" to listOf(
            "heredity-and-evolution", "human-health-and-diseases", "strategies-for-food-production",
            "microbes-in-human-welfare", "biotechnology-principles", "biotechnology-applications",
            "organisms-and-environment", "biodiversity-and-conservation", "environmental-issues",
        ),
        "chemistry" to listOf(
            "solutions", "electro-chemistry", "chemical-kinetics", "general-and-organic-fundamentals",
            "hydrocarbons", "alcohols-phenols-ethers", "aldehydes-ketones-carboxylic-acids",
            "amines", "biomolecules", "chemistry-in-everyday-life", "chemistry-of-element",
        ),
        "english" to listOf(
            "language-development", "literary-analysis", "writing-skills", "oral-communication", "grammar",
        ),
        "mathematics" to listOf(
            "limits-and-continuity", "differentiation", "integration", "differential-equations",
            "vector-algebra", "three-dimensional-geometry", "linear-programming", "probability",
        ),
        "nepali" to listOf(
            "bhasha-tatha-vyakaran", "sahitya-adhyayan", "lekhan-koushal", "sanskriti-tatha-samaj",
        ),
        "physics" to listOf(
            "electrostatics", "current-electricity", "magnetism-and-magnetic-effect",
            "electromagnetic-induction", "alternating-current", "ray-optics", "wave-optics",
            "modern-physics", "communication-systems",
        ),
    ),
)

/**
 * Port of `mcqPoolFor(subjectKey)` (`mock-exams-view.tsx`): the subject's
 * syllabus units in order, each resolved through [entranceQuestionsFor],
 * deduped by question text (first occurrence wins). This is the pool the
 * golden `assembleMock` shuffles for Section A — identical to the website's
 * for the same `classSlug/subjectSlug` key.
 */
internal fun entrancePoolFor(subjectKey: String): List<EntranceQuestion> {
    val parts = subjectKey.split("/")
    if (parts.size < 2) return emptyList()
    val classSlug = parts[0]
    val subjectSlug = parts[1]
    val units = SYLLABUS_UNITS[classSlug]?.get(subjectSlug) ?: return emptyList()
    val seen = HashSet<String>()
    val pool = ArrayList<EntranceQuestion>()
    for (unit in units) {
        for (question in entranceQuestionsFor(subjectSlug, unit)) {
            if (seen.add(question.q)) pool.add(question)
        }
    }
    return pool
}