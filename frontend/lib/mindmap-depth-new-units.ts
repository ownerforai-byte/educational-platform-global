import type { UnitDepth } from "./mindmap-depth";

/**
 * Depth packs for the units added to UNIT_CONCEPTS on 2026-12-07
 * (chemistry-of-non-metals, floral-diversity, faunal-diversity,
 * chemistry-of-metals, basic-concept-of-organic-chemistry,
 * environmental-issues). Every leaf id here must exist in the registry.
 */
export const NEW_UNITS_DEPTH: Record<string, UnitDepth> = {
  "heat-and-temperature": {
    unitFacts: [
      "Heat is energy in transit due to a temperature difference; temperature measures average molecular kinetic energy.",
      "The zeroth law (A=B, B=C in equilibrium → A=C) is what makes temperature measurable at all.",
    ],
    unitEdgeCases: [
      "A spark can have a very high temperature yet transfer little heat: temperature is intensive, heat depends on mass too.",
      "−40° is the single point where the Celsius and Fahrenheit scales agree.",
    ],
    unitExamAsked: [
      "NEB: 'Distinguish between heat and temperature with two points.'",
      "CEE: 'Convert 27°C to kelvin and Fahrenheit.' (300 K, 80.6°F)",
    ],
    unitCommonMistakes: [
      "Saying a body 'contains heat': it contains internal energy; heat is transfer.",
      "Forgetting to add 273 when converting °C to K in gas problems.",
    ],
    leaves: {
      "uc-htt-1a": {
        keyFacts: ["Q = mcΔT: heat depends on mass, material and temperature change, so two bodies at the same T can hold different heat."],
        edgeCases: ["Heat can flow without a temperature change (during melting): latent heat."],
        examAsked: ["NEB: 'Why does a bucket of water have more heat than a cup of boiling water?'", "CEE: 'Define heat and give its SI unit.'"],
        commonMistakes: ["Treating heat as a state variable like temperature."],
      },
      "uc-htt-1b": {
        keyFacts: ["Average KE ∝ T (kelvin), so at a given T all gases have the same average molecular KE regardless of mass."],
        edgeCases: ["At absolute zero classical KE is minimum, but quantum zero-point motion remains: molecules never fully stop."],
        examAsked: ["CEE: 'Why is temperature called a measure of average kinetic energy?'"],
        commonMistakes: ["Using °C instead of K in KE ∝ T."],
      },
      "uc-htt-2a": {
        keyFacts: ["C/100 = (F−32)/180 = (K−273)/100 links the three scales."],
        edgeCases: ["Kelvin has no degree symbol (K, not °K) and starts at absolute zero."],
        examAsked: ["NEB: 'Convert −40°C to °F and 373 K to °C.' (−40°F, 100°C)"],
        commonMistakes: ["Writing K = °C − 273 instead of + 273."],
      },
      "uc-htt-2b": {
        keyFacts: ["Two bodies in contact reach thermal equilibrium when temperatures are equal and net heat flow stops."],
        edgeCases: ["Equilibrium means equal temperature, not equal heat content."],
        examAsked: ["CEE: 'State the zeroth law and its significance.'"],
        commonMistakes: ["Claiming equilibrium means equal internal energy."],
      },
    },
  },

  "thermal-expansion": {
    unitFacts: [
      "For an isotropic solid β = 2α and γ = 3α, since volume is a three-dimensional product of lengths.",
      "Liquids expand more than their containers, so a vessel's apparent expansion is less than the liquid's real expansion.",
    ],
    unitEdgeCases: [
      "A hole in a heated plate EXPANDS like the material: rivet holes get larger, not smaller.",
      "Water contracts from 0 °C to 4 °C and only then expands: its density peaks at 4 °C.",
    ],
    unitExamAsked: [
      "NEB: 'Show β = 2α and γ = 3α.'",
      "CEE: 'Why does a bimetallic strip bend when heated?'",
    ],
    unitCommonMistakes: [
      "Assuming a hole shrinks on heating.",
      "Using γ(vessel) instead of γ(liquid) in apparent-expansion problems.",
    ],
    leaves: {
      "uc-exp-1a": {
        keyFacts: ["ΔL = L₀αΔT; from (1+αΔT)² ≈ 1 + 2αΔT we get β = 2α, and γ = 3α."],
        edgeCases: ["The relation β = 2α holds only for isotropic materials: wood expands differently along the grain."],
        examAsked: ["NEB: 'Derive γ = 3α for a solid.'", "CEE: 'A steel rail 10 m at 20°C; α = 1.2×10⁻⁵; length at 50°C?'"],
        commonMistakes: ["Quoting α without its unit (per °C or per K)."],
      },
      "uc-exp-1b": {
        keyFacts: ["A bimetallic strip bends toward the lower-α metal when heated; rail gaps prevent buckling."],
        edgeCases: ["On COOLING the strip bends the other way: the effect is reversible."],
        examAsked: ["CEE: 'Why are gaps left between railway rails?'"],
        commonMistakes: ["Saying the strip bends toward the higher-α metal."],
      },
      "uc-exp-2a": {
        keyFacts: ["Apparent expansion = real expansion − vessel expansion: γ(app) = γ(real) − γ(vessel)."],
        edgeCases: ["If the vessel expanded more than the liquid (rare), the level would fall on heating."],
        examAsked: ["NEB: 'Define real and apparent expansion of a liquid.'"],
        commonMistakes: ["Reporting the apparent value as the liquid's coefficient."],
      },
      "uc-exp-2b": {
        keyFacts: ["Water has maximum density at 4 °C: below and above that it is less dense."],
        edgeCases: ["This is why ice forms at the surface and lakes don't freeze solid from the bottom."],
        examAsked: ["NEB: 'Explain anomalous expansion of water and its biological importance.'"],
        commonMistakes: ["Claiming density increases monotonically as water cools."],
      },
    },
  },

  "quantity-of-heat": {
    unitFacts: [
      "Q = mcΔT applies with a temperature change; Q = mL applies during a phase change at constant temperature.",
      "Calorimetry assumes an isolated system: heat lost equals heat gained.",
    ],
    unitEdgeCases: [
      "During melting or boiling, added heat changes the phase, not the temperature: the heating-curve plateaus.",
      "Water's specific heat (≈ 4200 J/kg·K) is unusually high, which is why it is a good coolant and a slow-to-warm climate moderator.",
    ],
    unitExamAsked: [
      "NEB: 'State the principle of calorimetry and solve a mixture problem.'",
      "CEE: 'Why does ice at 0 °C cool a drink better than water at 0 °C?' (latent heat)",
    ],
    unitCommonMistakes: [
      "Forgetting the latent heat when ice melts in a calorimeter.",
      "Sign errors in ΔT when mixing hot and cold bodies.",
    ],
    leaves: {
      "uc-qh-1a": {
        keyFacts: ["c is the energy per kilogram per kelvin: water 4200, iron ≈ 450, copper ≈ 390 J/kg·K."],
        edgeCases: ["A material with a small c heats quickly for the same heat: metals feel hotter sooner."],
        examAsked: ["NEB: 'Define specific heat capacity and give its SI unit.'", "CEE: 'Heat to raise 2 kg water by 10 K?' (8.4×10⁴ J)"],
        commonMistakes: ["Using mass in grams with c in J/kg·K."],
      },
      "uc-qh-1b": {
        keyFacts: ["L is the energy per kilogram to change phase: for ice L ≈ 3.34×10⁵ J/kg; for water boiling ≈ 2.26×10⁶ J/kg."],
        edgeCases: ["Vaporisation needs far more heat than melting: it fully separates molecules."],
        examAsked: ["CEE: 'Why is L(vap) > L(fusion)?'", "NEB: 'Heat needed to melt 100 g ice at 0 °C?' (3.34×10⁴ J)"],
        commonMistakes: ["Adding mcΔT during melting, when ΔT = 0."],
      },
      "uc-qh-2a": {
        keyFacts: ["In a mixture, heat lost by hot bodies = heat gained by cold ones, if no loss to the surroundings."],
        edgeCases: ["If the final temperature is above 0 °C but ice was present, some ice may not have melted: check before applying the formula."],
        examAsked: ["NEB: '10 g ice at 0°C in 100 g water at 40°C. Find the final temperature.' (≈ 33°C)"],
        commonMistakes: ["Ignoring the latent heat of the melted ice."],
      },
      "uc-qh-2b": {
        keyFacts: ["Newton's law of cooling: the rate of heat loss is proportional to the excess temperature (T − T₀)."],
        edgeCases: ["It is only an approximation for small temperature differences, where radiation and convection scale roughly linearly."],
        examAsked: ["NEB: 'State Newton's law of cooling and derive its exponential form.'"],
        commonMistakes: ["Applying it when the body is warmer than the surroundings by a huge margin."],
      },
    },
  },

  "rate-of-heat-flow": {
    unitFacts: [
      "Conduction needs a medium (molecules/electrons), convection needs a fluid, radiation needs nothing.",
      "Stefan–Boltzmann: radiated power per unit area is σT⁴ for a blackbody and εσT⁴ for a grey body.",
    ],
    unitEdgeCases: [
      "A good absorber is a good emitter: a black surface heats fastest in sun and cools fastest at night.",
      "Wien's law: λ(max)·T is constant, so the Sun (≈5800 K) peaks in visible light while a human (≈310 K) peaks in infrared.",
    ],
    unitExamAsked: [
      "NEB: 'Define thermal conductivity and derive Q/t = kAΔT/L.'",
      "CEE: 'Why does a black kettle cool faster than a shiny one?'",
    ],
    unitCommonMistakes: [
      "Saying convection happens in solids.",
      "Forgetting that radiation happens at ALL temperatures above absolute zero.",
    ],
    leaves: {
      "uc-rhf-1a": {
        keyFacts: ["k is high for metals (free electrons), low for insulators: copper ≈ 400, wood ≈ 0.1 W/m·K."],
        edgeCases: ["In steady state the same heat flows through every layer (like current in series)."],
        examAsked: ["NEB: 'Define coefficient of thermal conductivity and give its unit.'", "CEE: 'Two rods joined end-to-end: where is the junction temperature?' (weighted by length/k)"],
        commonMistakes: ["Using °C instead of K for ΔT (fine numerically for differences, but the unit should be K)."],
      },
      "uc-rhf-1b": {
        keyFacts: ["Convection transfers heat by moving the heated fluid itself: warmer, less dense fluid rises."],
        edgeCases: ["Forced convection (a fan) is much more effective than natural convection."],
        examAsked: ["CEE: 'Why is there a sea breeze in the day?'", "NEB: 'Why does smoke rise up a chimney?'"],
        commonMistakes: ["Calling radiation 'convection' when the medium moves."],
      },
      "uc-rhf-2a": {
        keyFacts: ["E = σT⁴: doubling the absolute temperature multiplies the power by 16."],
        edgeCases: ["For a grey body E = εσT⁴ with ε < 1; ε = 1 is a perfect blackbody."],
        examAsked: ["CEE: 'How does radiated power change if T doubles?' (16×)"],
        commonMistakes: ["Using °C in T⁴: it must be kelvin."],
      },
      "uc-rhf-2b": {
        keyFacts: ["λ(max)T = 2.9×10⁻³ m·K: hotter objects glow with a shorter-wavelength peak."],
        edgeCases: ["A blackbody absorbs everything, so it also emits maximally: black objects are the best radiators."],
        examAsked: ["NEB: 'Explain why an iron rod glows red then white as it is heated.'"],
        commonMistakes: ["Thinking a black object emits nothing: it emits the most."],
      },
    },
  },

  "ideal-gas": {
    unitFacts: [
      "PV = nRT combines Boyle, Charles and Gay-Lussac; R ≈ 8.314 J/mol·K is the same for all gases.",
      "Kinetic theory gives P = ⅓(mN/V)c̄² and average KE = (3/2)kT.",
    ],
    unitEdgeCases: [
      "Real gases deviate from PV = nRT at high pressure and low temperature, where molecular volume and attraction matter.",
      "Average molecular KE depends only on T, so at the same T a heavy and a light gas share average KE but differ in average speed.",
    ],
    unitExamAsked: [
      "NEB: 'Derive PV = ⅓mNc̄² from kinetic theory.'",
      "CEE: 'Why does a real gas deviate from ideal behaviour at high pressure?'",
    ],
    unitCommonMistakes: [
      "Using the same R for moles and molecules: R is per mole, k = R/N_A is per molecule.",
      "Forgetting to convert T to kelvin.",
    ],
    leaves: {
      "uc-gas-1a": {
        keyFacts: ["Boyle (T constant): PV = const; Charles (P constant): V/T = const; Gay-Lussac (V constant): P/T = const."],
        edgeCases: ["The gas laws use absolute temperature: V doubles from 300 K to 600 K, not from 27 °C to 54 °C."],
        examAsked: ["NEB: 'State and explain the gas laws with their constant variables.'"],
        commonMistakes: ["Plugging Celsius into V/T = constant."],
      },
      "uc-gas-1b": {
        keyFacts: ["PV = nRT: combine the three laws; R = 8.314 J/mol·K = 0.0821 L·atm/mol·K."],
        edgeCases: ["At STP one mole occupies 22.4 L: a useful shortcut."],
        examAsked: ["CEE: 'Find the volume of 2 mol of gas at 300 K and 1 atm.' (≈ 49 L)"],
        commonMistakes: ["Mixing units of P and R (atm with 8.314)."],
      },
      "uc-gas-2a": {
        keyFacts: ["Postulates: random motion, elastic collisions, negligible molecular volume, no long-range forces, brief collisions."],
        edgeCases: ["At high density the 'negligible volume' postulate fails: real molecules occupy space."],
        examAsked: ["NEB: 'List the postulates of kinetic theory and name one that fails for real gases.'"],
        commonMistakes: ["Claiming molecules attract each other in the ideal model."],
      },
      "uc-gas-2b": {
        keyFacts: ["Derivation gives P = ⅓(mN/V)c̄², so P ∝ ρc̄²; with KE = ½mc̄² = (3/2)kT this yields PV = NkT."],
        edgeCases: ["The average of c² is not the square of the average of c: c̄² > (c̄)² because speeds spread."],
        examAsked: ["NEB: 'Show that the average kinetic energy per molecule is (3/2)kT.'"],
        commonMistakes: ["Using the same symbol for c̄ and c(rms)."],
      },
    },
  },

  kinematics: {
    unitFacts: [
      "The three equations of motion hold only for uniform acceleration; every NEB answer should state that condition before substituting.",
      "Horizontal and vertical projectile motions are independent: vertical motion alone decides the time of flight.",
    ],
    unitEdgeCases: [
      "At the highest point of a projectile the vertical velocity is zero but the horizontal velocity is not: the speed is u·cosθ.",
      "Relative velocity subtracts vectors: v(A rel B) = v(A) − v(B), not the sum of magnitudes.",
    ],
    unitExamAsked: [
      "NEB: 'Define projectile motion and derive R = u²sin2θ/g.'",
      "CEE: 'A ball is dropped and another fired horizontally from the same height. Which lands first?' (together)",
    ],
    unitCommonMistakes: [
      "Using s = ut + ½at² with mixed signs, e.g. g positive while the body goes up.",
      "Forgetting that range is maximum at 45°.",
    ],
    leaves: {
      "uc-kin-1a": {
        keyFacts: ["v² = u² + 2as is v = u + at with t eliminated: useful when time is unknown.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Under gravity, a = −g if up is positive: using +g is the classic error.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Derive s = ut + ½at² from the v–t graph.'", "CEE: 'A car brakes from 20 m/s to rest in 5 s. Find the distance.' (50 m)"],
        commonMistakes: ["Mixing units (km/h with m/s²) without converting first."],
      },
      "uc-kin-1b": {
        keyFacts: ["x–t slope = velocity; v–t slope = acceleration; v–t area = displacement.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["v–t area below the axis is negative displacement; distance is the sum of absolute areas.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'What does the area under an a–t graph give?' (change in velocity)"],
        commonMistakes: ["Reading v–t area as distance when the motion reverses direction."],
      },
      "uc-kin-2a": {
        keyFacts: ["R = u²sin2θ/g is maximum at 45°; H and T grow with θ up to 90°.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["θ and (90° − θ) give the same range but different heights and times.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Show that the maximum range is u²/g at 45°.'", "CEE: 'At what angle are range and maximum height equal?' (≈76°)"],
        commonMistakes: ["Using the full speed at the top instead of u·cosθ."],
      },
      "uc-kin-2b": {
        keyFacts: ["Without air resistance, dropped and horizontally fired balls hit the ground together: both start with zero vertical velocity.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["With air resistance the fired ball may stay up longer: independence holds only in vacuum.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Why does horizontal velocity not change the fall time?'"],
        commonMistakes: ["Thinking extra speed delays the fall."],
      },
      "uc-kin-3a": {
        keyFacts: ["Relative velocity is a vector difference: v(A rel B) = v(A) − v(B).", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Two bodies with the same velocity in the same direction have zero relative velocity.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Rain falls at 5 m/s vertically; a man walks at 3 m/s. At what angle should he tilt his umbrella?' (tanθ = 3/5 toward walking)"],
        commonMistakes: ["Adding speeds where the motional direction should be subtracted."],
      },
      "uc-kin-3b": {
        keyFacts: ["Shortest crossing time aims straight across; the straightest path aims upstream.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["If the current exceeds the boat speed, it cannot cross straight across at all.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Boat 5 m/s, river 3 m/s, width 40 m. Shortest crossing time?' (8 s)"],
        commonMistakes: ["Using the resultant speed for the shortest-time case."],
      },
    },
  },

  dynamics: {
    unitFacts: [
      "Newton's second law is F = dp/dt; F = ma is the constant-mass special case.",
      "Momentum is conserved in every collision; kinetic energy only in elastic ones.",
    ],
    unitEdgeCases: [
      "Limiting static friction slightly exceeds kinetic friction, which is why a stuck block is harder to start moving.",
      "Action and reaction never cancel because they act on different bodies.",
    ],
    unitExamAsked: [
      "NEB: 'State Newton's laws of motion and derive F = ma from the second law.'",
      "CEE: 'Why does a passenger fall forward when a moving bus stops suddenly?' (inertia)",
    ],
    unitCommonMistakes: [
      "Treating friction as always f = μN: that is only at the limiting point or in sliding.",
      "Claiming action-reaction cancel because they are equal and opposite.",
    ],
    leaves: {
      "uc-dyn-1a": {
        keyFacts: ["The first law defines inertia and implicitly defines an inertial frame.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["In an accelerating frame the first law appears violated: that signals a non-inertial frame and a pseudo-force.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'State the first law and explain why it is called the law of inertia.'"],
        commonMistakes: ["Saying the first law is just a special case of the second: it also defines frames."],
      },
      "uc-dyn-1b": {
        keyFacts: ["F = dp/dt with p = mv gives F = m(dv/dt) + v(dm/dt): the second term matters for rockets.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Rocket thrust = v(rel) × dm/dt: mass loss itself produces force.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Derive F = ma from the definition of momentum.'"],
        commonMistakes: ["Using F = ma for a variable-mass system where it fails."],
      },
      "uc-dyn-1c": {
        keyFacts: ["Third-law pairs act on different bodies and are simultaneous, not cause and effect.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["For a book on a table, weight and normal reaction are NOT an action-reaction pair (both act on the book).", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Identify the action-reaction pair for a book on a table.'"],
        commonMistakes: ["Pairing weight with normal reaction: the classic trap."],
      },
      "uc-dyn-2a": {
        keyFacts: ["Static friction self-adjusts up to μs·N; kinetic friction is ≈ constant μk·N with μk < μs.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Friction can be the driving force: it propels a walking person.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'State the laws of friction.'", "CEE: 'Why is starting a heavy box harder than keeping it moving?'"],
        commonMistakes: ["Using μk while the object is at rest."],
      },
      "uc-dyn-2b": {
        keyFacts: ["Angle of friction equals angle of repose: both give tanθ = μ.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["On an incline the angle of repose equals the slide angle only with no extra push.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Define angle of repose and show tanθ = μ.'"],
        commonMistakes: ["Using N = mg on an incline instead of mg·cosθ."],
      },
      "uc-dyn-3a": {
        keyFacts: ["Total momentum is constant when the net external force is zero (vector equation).", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Momentum is conserved during a collision even with friction or gravity acting, because the collision time is short (impulsive approximation).", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'State and prove the law of conservation of linear momentum.'", "CEE: 'Explain gun recoil with momentum conservation.'"],
        commonMistakes: ["Adding momenta as scalars without directions."],
      },
      "uc-dyn-3b": {
        keyFacts: ["Coefficient of restitution e = relative speed after / before: 1 elastic, 0 perfectly inelastic.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Equal masses swap velocities in a 1-D elastic collision.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Distinguish elastic and inelastic collisions with an example each.'", "CEE: '2 kg at 3 m/s hits a resting 2 kg ball elastically. Final speeds?' (0 and 3 m/s)"],
        commonMistakes: ["Claiming KE is conserved in an inelastic collision."],
      },
    },
  },

  "circular-motion": {
    unitFacts: [
      "Angular quantities describe the whole rotating body; linear ones depend on the radius r (v = ��r).",
      "Centripetal force does no work: it is perpendicular to velocity, changing direction only.",
    ],
    unitEdgeCases: [
      "In a vertical circle, tension is minimum at the top (needs v ≥ √(gr)) and maximum at the bottom.",
      "Centrifugal force exists only in a rotating frame; the real force is centripetal.",
    ],
    unitExamAsked: [
      "NEB: 'Derive the banking angle tanθ = v²/rg.'",
      "CEE: 'Why does a cyclist lean inward when turning?'",
    ],
    unitCommonMistakes: [
      "Calling centripetal force a new force: it is a role played by tension, gravity or friction.",
      "Using ω for one point and v for another without relating them by r.",
    ],
    leaves: {
      "uc-cm-1a": {
        keyFacts: ["1 rad ≈ 57.3°; v = ωr, so the rim of a wheel moves faster than the hub.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["One revolution = 2π rad, so ω = 2π/T and f = 1/T.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Define angular velocity and derive v = ωr.'"],
        commonMistakes: ["Mixing degrees and radians in v = ωr."],
      },
      "uc-cm-1b": {
        keyFacts: ["Rotational equations mirror linear ones: ω = ω₀ + αt, θ = ω₀t + ½αt², ω² = ω₀² + 2αθ.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["They hold only for constant angular acceleration.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'A wheel accelerates from rest at 2 rad/s². Angle in 3 s?' (9 rad)"],
        commonMistakes: ["Forgetting θ accumulates while ω is instantaneous."],
      },
      "uc-cm-1c": {
        keyFacts: ["1 rev = 2π rad; ω = 2π/T = 2πf connects period, frequency and angular speed.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["A wheel at 60 rpm has ω = 2π rad/s ≈ 6.28 rad/s: rpm is not rad/s.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'A wheel makes 300 revolutions per minute. Find its angular velocity.' (10π rad/s)"],
        commonMistakes: ["Inserting rpm directly into v = ωr without converting."],
      },
      "uc-cm-2a": {
        keyFacts: ["Fc = mv²/r = mω²r and ac = v²/r, both directed to the centre.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Work done by centripetal force is exactly zero over any arc since F ⊥ v.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Show that centripetal force does no work.'"],
        commonMistakes: ["Thinking centripetal force speeds the body up."],
      },
      "uc-cm-2b": {
        keyFacts: ["Centrifugal force has magnitude mv²/r, outward, but exists only in the rotating frame.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["In an inertial frame it does not exist: a released ball flies tangentially, not radially outward.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Why is centrifugal force called a pseudo-force?'"],
        commonMistakes: ["Treating centrifugal force as a genuine reaction to centripetal."],
      },
      "uc-cm-3a": {
        keyFacts: ["Frictionless banking: N·sinθ = mv²/r and N·cosθ = mg, so tanθ = v²/rg.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["With friction, speeds above and below the ideal v can be handled by friction along the incline.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Derive tanθ = v²/rg for a banked road.'"],
        commonMistakes: ["Omitting the word 'frictionless' from the derivation's assumptions."],
      },
      "uc-cm-3b": {
        keyFacts: ["Conical pendulum: T = 2π√(Lcosθ/g) = 2π√(h/g), where h is the vertical height.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Two pendulums of different L can share a period if h = Lcosθ is equal.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Derive the period of a conical pendulum.'", "CEE: 'Minimum speed at the top of a vertical loop?' (√(gr))"],
        commonMistakes: ["Using L instead of L·cosθ in the period formula."],
      },
    },
  },

  gravitation: {
    unitFacts: [
      "G is universal (6.67 × 10⁻¹¹ N·m²/kg²) while g = GM/R² varies with location.",
      "g decreases with height and depth, reaching exactly zero at the centre of the Earth.",
    ],
    unitEdgeCases: [
      "At height h = R, g = g/4; at depth d = R/2, g = g/2: height reduces g faster than depth for the same distance.",
      "Geostationary satellites must be equatorial and have a 24-hour period.",
    ],
    unitExamAsked: [
      "NEB: 'Derive the variation of g with height and depth.'",
      "CEE: 'Escape velocity from Earth?' (≈ 11.2 km/s)",
    ],
    unitCommonMistakes: [
      "Using g' = g(1 − 2h/R) for large h (valid only for h ≪ R).",
      "Confusing G (constant) with g (local).",
    ],
    leaves: {
      "uc-grav-1a": {
        keyFacts: ["F = Gm₁m₂/r² is mutual and attractive; G is the same everywhere.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["A uniform spherical shell behaves as a point mass at its centre for external points (shell theorem).", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'State the law of gravitation and define G.'", "CEE: 'SI unit and dimensions of G?' (N·m²/kg², M⁻¹L³T⁻²)"],
        commonMistakes: ["Writing F ∝ m₁m₂/r instead of r²."],
      },
      "uc-grav-1b": {
        keyFacts: ["g = GM/R² comes from equating mg = GMm/R²: weight per unit mass.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Weight differs on the Moon because M and R differ, not because mass changes.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Show g = GM/R² and explain why g varies but G does not.'"],
        commonMistakes: ["Calling g a 'gravitational constant'."],
      },
      "uc-grav-2a": {
        keyFacts: ["Height: g' = g(1 − 2h/R) to first order. Depth: g' = g(1 − d/R) exactly for uniform density.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["At h ≫ R use g' = gR²/(R+h)²; the linear form fails.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'At what height is g reduced by 1%?' (h ≈ R/200)", "CEE: 'Where is g zero?' (Earth's centre)"],
        commonMistakes: ["Applying the linear formula at h = R (gives 0 instead of g/4)."],
      },
      "uc-grav-2b": {
        keyFacts: ["Rotation reduces effective g by ω²Rcos²λ: maximum at the equator, zero at the poles.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["The centrifugal term ≈ 0.034 m/s² at the equator, tiny versus g ≈ 9.8.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Why is g maximum at the poles?'"],
        commonMistakes: ["Attributing the pole/equator difference to height alone."],
      },
      "uc-grav-3a": {
        keyFacts: ["Orbital speed v = √(GM/r); escape speed v(e) = √(2GM/R) = √2·v(orbit) at the surface.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Escape speed is independent of direction (ignoring air and Earth's rotation).", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Define escape velocity and derive v(e) = √(2gR).'", "CEE: 'Why has the Moon no atmosphere?' (low escape speed)"],
        commonMistakes: ["Using the Moon's M and R for Earth's escape speed."],
      },
      "uc-grav-3b": {
        keyFacts: ["Geostationary: equatorial, 24-hour period, radius ≈ 42,000 km from Earth's centre (≈ 36,000 km altitude).", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["An inclined 24-hour satellite is geosynchronous but traces a figure-eight, so it is not geostationary.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'State two conditions for a geostationary satellite.'"],
        commonMistakes: ["Equating geosynchronous with geostationary."],
      },
      "uc-grav-3c": {
        keyFacts: ["Weightlessness is N = 0, not g = 0: in free fall the astronaut and the ship accelerate together at g.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["A person in a freely falling lift feels weightless though g is unchanged.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Why does an astronaut in an orbiting station feel weightless?'", "CEE: 'Is g zero in orbit?' (no, just no normal reaction)"],
        commonMistakes: ["Saying gravity disappears in orbit: it supplies the centripetal force."],
      },
    },
  },

  elasticity: {
    unitFacts: [
      "Stress = F/A (N/m²), strain = ΔL/L (dimensionless); the ratio is a modulus.",
      "Solids have Young's, bulk and shear moduli; liquids and gases have only bulk.",
    ],
    unitEdgeCases: [
      "The proportional limit and elastic limit differ: the line stops being straight before permanent deformation starts.",
      "Poisson's ratio is bounded −1 to 0.5; rubber ≈ 0.5, steel ≈ 0.3.",
    ],
    unitExamAsked: [
      "NEB: 'Derive ΔL = FL/AY for a wire stretched by F.'",
      "CEE: 'Why is steel preferred over rubber for structures?' (higher Young's modulus)",
    ],
    unitCommonMistakes: [
      "Using diameter instead of radius in A = πr².",
      "Confusing the three moduli with the deformation each describes.",
    ],
    leaves: {
      "uc-ela-1a": {
        keyFacts: ["Stress normalises force by area, strain normalises elongation by length: their ratio is material-specific.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["The same force on a thinner wire gives more stress, hence more strain (A ∝ r²).", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Define stress, strain and elastic limit with units.'"],
        commonMistakes: ["Writing strain with a unit: it is dimensionless."],
      },
      "uc-ela-1b": {
        keyFacts: ["Longitudinal: ΔL/L; volume: ΔV/V; shear: angle φ in radians.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Shear strain is an angle (radians), not a length ratio.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Which strain is produced by a tangential force?' (shear)"],
        commonMistakes: ["Using ΔL/L for a volume change."],
      },
      "uc-ela-2a": {
        keyFacts: ["Y = FL/(AΔL); steel ~2×10¹¹ N/m², rubber much smaller.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["A wire under its own weight stretches half as much as one hanging an equal weight.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'A wire of length L and radius r hangs a mass M. Find the elongation.' (MgL/(πr²Y))"],
        commonMistakes: ["Forgetting A = πr² and using diameter directly."],
      },
      "uc-ela-2b": {
        keyFacts: ["Bulk modulus K resists volume change; shear modulus η resists shape change.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["For a gas, K differs isothermally vs adiabatically.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Why have liquids no shear modulus?' (they flow, no fixed shape)"],
        commonMistakes: ["Assigning a shear modulus to a liquid."],
      },
      "uc-ela-3a": {
        keyFacts: ["The slope in the linear region gives the modulus; ductile materials pass the yield point, brittle ones snap.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Ultimate strength can occur after the yield point, but fracture comes later still.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Draw and explain the stress–strain curve of a ductile material.'"],
        commonMistakes: ["Confusing yield strength with breaking stress."],
      },
      "uc-ela-3b": {
        keyFacts: ["σ = −(lateral strain)/(longitudinal strain): the minus sign makes it positive for normal materials.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Auxetic materials have negative σ (they widen when stretched) but are exotic.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Define Poisson's ratio and give its practical range.'"],
        commonMistakes: ["Reporting σ negative for normal materials by dropping the minus sign."],
      },
      "uc-ela-3c": {
        keyFacts: ["Elastic hysteresis: the loading and unloading curves differ, so the enclosed loop area is energy lost as heat per cycle.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Rubber has a large hysteresis loop (good for shock absorption), steel a tiny one (good for springs).", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Why does a rubber band get warm when stretched repeatedly?'"],
        commonMistakes: ["Thinking hysteresis means the material is permanently deformed: it can return fully while still losing energy."],
      },
    },
  },

  vegetation: {
    unitFacts: [
      "Nepal's vegetation changes with altitude, from Terai tropical forest to alpine scrub, because temperature and rainfall shift with elevation.",
      "In-situ conservation protects species inside their habitat; ex-situ (seed banks, botanical gardens) protects them outside it.",
    ],
    unitEdgeCases: [
      "A protected area can still lose biodiversity if human pressure around it is not managed (edge effects).",
      "Seed banks preserve genetic material but not the ecological interactions an in-situ reserve keeps.",
    ],
    unitExamAsked: [
      "NEB: 'Describe types of vegetation in Nepal with altitude.'",
      "CEE: 'Differentiate in-situ and ex-situ conservation.'",
    ],
    unitCommonMistakes: [
      "Listing vegetation types without linking them to altitude and climate.",
      "Treating ex-situ as a full replacement for habitat protection.",
    ],
    leaves: {
      "uc-veg-1a": {
        keyFacts: ["Sal (Shorea robusta) dominates the Terai tropical deciduous forest; it is deciduous and fire-tolerant.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["A riverbank (riparian) zone can hold subtropical species in the middle of the Terai: local moisture beats altitude.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Name the dominant tree of the Terai forest.'", "CEE: 'Which vegetation zone lies just above the tropical Terai?' (subtropical)"],
        commonMistakes: ["Assuming the whole Terai is one uniform forest type.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-veg-1b": {
        keyFacts: ["Temperate forests are dominated by oak (Quercus) and rhododendron; alpine zones hold juniper and dwarf shrubs.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Rhododendron arboreum is Nepal's national flower yet grows over a huge altitudinal range, not just one zone.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Which is Nepal's national flower?'", "NEB: 'Why does the treeline stop below the snowline?'"],
        commonMistakes: ["Placing rhododendron only in the alpine zone.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-veg-2a": {
        keyFacts: ["Nepal has national parks, wildlife reserves, conservation areas and hunting reserves as protected-area categories.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["A conservation area usually allows some human habitation, unlike a strict national park.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Name three protected areas of Nepal and one species each.", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Calling every protected area a national park.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-veg-2b": {
        keyFacts: ["Ex-situ facilities in Nepal include the Central Zoo, Godavari Botanical Garden and the national seed/animal banks.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Ex-situ animals may lose natural behaviour, so reintroduction often fails without in-situ protection.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Which is more efficient for storing genetic diversity of seeds: a seed bank or a zoo?' (seed bank)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Thinking a zoo conserves ecosystems: it conserves individuals/species only.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-veg-3a": {
        keyFacts: ["Fuelwood and grazing are the main drivers of forest degradation in Nepal's hills.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Community forest management can reverse degradation: local users become stewards.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Explain the role of community forests in conservation.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Blaming only deforestation for degradation: selective removal degrades without full clearing.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-veg-3b": {
        keyFacts: ["Removing vegetation raises erosion, landslides and floods downstream.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Reforestation helps, but planted monocultures can support less biodiversity than natural regeneration.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'How does deforestation cause landslides?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Ignoring the role of root binding in soil stability.", "Skipping the units or the sign convention in the final answer."],
      },
    },
  },

  "biodiversity-and-conservation": {
    unitFacts: [
      "Biodiversity has three levels: genetic, species and ecosystem, and loss can happen at any level.",
      "Habitat loss and fragmentation is the single largest cause of biodiversity decline.",
    ],
    unitEdgeCases: [
      "A high number of species in a degraded habitat can mask an extinction debt: species are doomed but not yet gone.",
      "Ex-situ conservation samples only a fraction of genetic diversity, so it protects a species more weakly than a habitat does.",
    ],
    unitExamAsked: [
      "NEB: 'Explain the three levels of biodiversity.'",
      "CEE: 'Differentiate in-situ and ex-situ conservation with examples.'",
    ],
    unitCommonMistakes: [
      "Treating 'biodiversity' as just 'many species': it starts at genes.",
      "Assuming a protected area automatically prevents extinction.",
    ],
    leaves: {
      "uc-bio-1a": {
        keyFacts: ["Genetic diversity within a species is what lets it adapt, e.g. disease resistance in crop landraces.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["A species with low genetic diversity (cheetah) can be numerous yet vulnerable.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Why is genetic diversity important for a species?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Equating biodiversity with species count only.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-bio-1b": {
        keyFacts: ["Species richness counts species; ecosystem diversity is the variety of habitats and their interactions.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["A biodiversity hotspot needs both high endemism AND high threat, not just abundance.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Define a biodiversity hotspot.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Counting only charismatic megafauna.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-bio-2a": {
        keyFacts: ["Habitat fragmentation splits populations, reduces gene flow and raises edge effects.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Corridors can reconnect fragments, but they also help transmit disease: a trade-off.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'How does habitat fragmentation lead to extinction?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Assuming smaller fragments hold proportionally fewer species.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-bio-2b": {
        keyFacts: ["Overexploitation and invasive species can drive decline even when habitat remains intact.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Some invasives hybridise with natives, an effect beyond simple competition.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Give an example of an invasive species in Nepal.' (e.g. water hyacinth, Lantana)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Assuming all non-native species are invasive (most are harmless).", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-bio-3a": {
        keyFacts: ["In-situ keeps species in their ecosystem, preserving interactions and evolution.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["In-situ fails for species with tiny populations outside reserves: hence ex-situ backup.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Why is in-situ preferred over ex-situ?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Calling a zoo in-situ: it is not the natural habitat.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-bio-3b": {
        keyFacts: ["Ex-situ includes seed banks, zoos, aquaria and tissue culture; cryopreservation preserves seeds at ultra-low temperature.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Some seeds (recalcitrant) cannot be dried and stored: cryopreservation or field banks are needed.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'What is the purpose of a seed bank?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Believing ex-situ alone can restore a species: reintroduction needs habitat.", "Skipping the units or the sign convention in the final answer."],
      },
    },
  },

  "organisms-and-environment": {
    unitFacts: [
      "Logistic growth is S-shaped, limited by the carrying capacity K: dN/dt = rN(1 − N/K).",
      "Adaptations are heritable traits that fit an organism to its environment; they are structural, behavioural or physiological.",
    ],
    unitEdgeCases: [
      "A population can overshoot K and then crash rather than settling smoothly at K.",
      "Phosphorus has no gaseous phase, unlike carbon and nitrogen: its cycle is sedimentary.",
    ],
    unitExamAsked: [
      "NEB: 'Differentiate exponential and logistic growth curves.'",
      "CEE: 'What is a limiting factor? Give one example.'",
    ],
    unitCommonMistakes: [
      "Drawing logistic growth as J-shaped.",
      "Confusing density-dependent (disease) with density-independent (drought) factors.",
    ],
    leaves: {
      "uc-oae-1a": {
        keyFacts: ["Exponential growth (J) assumes unlimited resources; logistic (S) assumes a ceiling K.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["r is the same in both models: the difference is only the (1 − N/K) factor.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Derive the logistic growth equation.'", "CEE: 'When does a population grow fastest in logistic growth?' (at N = K/2)"],
        commonMistakes: ["Thinking r is a rate constant independent of time in a changing environment.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-oae-1b": {
        keyFacts: ["Density-dependent factors (food, disease, competition) intensify with crowding; density-independent factors (drought, fire) do not.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["A factor can be both: fire spreads more in a dense forest, but its ignition is external.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Classify disease and earthquake as density-dependent or independent.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Calling weather density-dependent.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-oae-2a": {
        keyFacts: ["Xerophytes reduce water loss (thick cuticle, sunken stomata); hydrophytes have air spaces and thin cuticles.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["A same-species plant can show different traits in different environments (phenotypic plasticity).", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Give three adaptations of xerophytes.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Mixing xerophyte and hydrophyte traits.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-oae-2b": {
        keyFacts: ["Primary succession starts on a sterile surface; secondary starts where soil already exists and is faster.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["A climax community is not permanent: disturbance can reset the sequence.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Why is secondary succession faster than primary?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Calling each stage a climax.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-oae-3a": {
        keyFacts: ["Nitrogen cycling needs fixation, nitrification and denitrification; carbon cycles through photosynthesis and respiration.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Human activity (fertiliser, fossil fuel) significantly accelerates both cycles.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Explain the nitrogen cycle with a diagram.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Omitting decomposers from the diagram.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-oae-3b": {
        keyFacts: ["Phosphorus cycles through rock → soil → organisms → sediment with no atmospheric step.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Because it has no gas phase, P loss is basically irreversible over human timescales: a reason it limits ecosystems long-term.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Why is phosphorus often a limiting nutrient?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Drawing a gaseous P reservoir like the C cycle.", "Skipping the units or the sign convention in the final answer."],
      },
    },
  },

  "biota-and-environment": {
    unitFacts: [
      "Adaptations are classified by habitat (aquatic, cursorial, fossorial, arboreal, volant) and organisms also show behavioural responses (taxes, dominance).",
      "Non-biodegradable pesticides biomagnify: their concentration rises at each trophic level.",
    ],
    unitEdgeCases: [
      "Taxes are directional movements toward or away from a stimulus, distinct from random kinesis.",
      "Bird migration combines inherited direction with learned landmarks: naive birds often err.",
    ],
    unitExamAsked: [
      "NEB: 'Differentiate taxis and reflex action.'",
      "CEE: 'Explain biomagnification of DDT with a food chain.'",
    ],
    unitCommonMistakes: [
      "Confusing adaptation (heritable) with acclimatisation (reversible adjustment).",
      "Assuming every pollutant degrades: heavy metals and many pesticides persist.",
    ],
    leaves: {
      "uc-be-1a": {
        keyFacts: ["Cursorial = running, fossorial = burrowing, arboreal = tree-dwelling, volant = flying, aquatic = water-living.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["An animal can combine adaptations: a duck is both aquatic and volant.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Give one animal example for each habitat adaptation.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Treating the categories as mutually exclusive.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-be-1b": {
        keyFacts: ["Reflex is a quick involuntary response through a reflex arc; taxes are directional responses to a stimulus.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Complex behaviours (leadership, dominance hierarchies) are not simple taxes.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Which behaviour is shown by a moth flying to light?' (phototaxis)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Calling every behaviour 'reflex'.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-be-2a": {
        keyFacts: ["Migration is seasonal movement for food, breeding or escaping cold; salmon and many birds are classic examples.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Nomadism (irregular) differs from true migration (regular, seasonal).", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Why do birds migrate?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Using 'migration' for any movement.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-be-2b": {
        keyFacts: ["Navigation cues include the sun compass, star compass and geomagnetic sense.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Overcast skies leave magnetic cues to dominate: experiments rotate the field to test this.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'How do birds find their way?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Assuming a single sense explains all navigation.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-be-3a": {
        keyFacts: ["Air pollutants include SO₂, NOₓ, CO and particulates; water pollutants include sewage, nitrates and heavy metals.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Pollution is defined by harm, not by amount: even natural substances become pollutants in excess.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'List sources, effects and control measures of air pollution.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Listing sources without effects/control, as NEB asks for all three.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-be-3b": {
        keyFacts: ["Biomagnification multiplies persistent, fat-soluble toxins up the food chain; humans at the top accumulate the most.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Water-soluble toxins are excreted and do NOT biomagnify: fat-solubility is essential.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Why do top consumers have the highest DDT levels?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Confusing bioaccumulation (in one organism) with biomagnification (across levels).", "Skipping the units or the sign convention in the final answer."],
      },
    },
  },

  "conservation-biology": {
    unitFacts: [
      "The IUCN Red List ranks extinction risk: Extinct → Extinct in the Wild → Critically Endangered → Endangered → Vulnerable → Near Threatened → Least Concern.",
      "Conservation combines in-situ and ex-situ protection with legal, community and awareness measures.",
    ],
    unitEdgeCases: [
      "A species can be numerically abundant but Critically Endangered if its habitat or range is collapsing.",
      "Protected areas can displace local people: conservation plans that ignore livelihoods often fail.",
    ],
    unitExamAsked: [
      "NEB: 'Explain the roles of national parks in conservation.'",
      "CEE: 'Give the IUCN categories with one Nepali species in each.'",
    ],
    unitCommonMistakes: [
      "Using 'endangered' loosely: it is a specific IUCN category, not a synonym for 'rare'.",
      "Forgetting that conservation needs people, not just fences.",
    ],
    leaves: {
      "uc-cb-1a": {
        keyFacts: ["Biodiversity has ecological (services), economic (resources), aesthetic and ethical values.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["A species with no obvious economic value still has ecological value (keystone interactions).", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'What are the values of biodiversity?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Listing only economic value.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-cb-1b": {
        keyFacts: ["Nepal's protected-area network includes national parks, wildlife reserves, conservation areas and Ramsar wetland sites.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["A conservation area permits residents, unlike a strict national park.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Which Nepali wetlands are Ramsar sites?' (e.g. Koshi Tappu, Ghoda Ghodi)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Assuming all protected areas forbid people.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-cb-2a": {
        keyFacts: ["IUCN categories are standardised global risk ranks based on population size, decline rate and range.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Data-deficient species are not automatically 'safe': they are simply unknown.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Differentiate extinct and endangered.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Treating 'vulnerable' as worse than 'endangered'.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-cb-2b": {
        keyFacts: ["Nepal lists one-horned rhino, tiger, red panda, snow leopard and gharial among threatened species.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["The one-horned rhino recovered from near-extinction thanks to strict protection: a success story.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Name three endangered animals of Nepal.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Mixing endangered status with 'protected by law' (all endangered species are protected, not all protected are endangered).", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-cb-3a": {
        keyFacts: ["In-situ conservation preserves habitat and interactions; ex-situ preserves individuals and genes as a backup.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["A species extinct in the wild (EW) can survive only ex-situ: a real category.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Which is better and why: in-situ or ex-situ?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Assuming ex-situ can replace habitat.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-cb-3b": {
        keyFacts: ["Community forestry, anti-poaching patrols and environmental education all support conservation in Nepal.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Strict enforcement without local benefit can provoke backlash: incentives matter.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'How do community forests help conservation?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Ignoring the social dimension of conservation.", "Skipping the units or the sign convention in the final answer."],
      },
    },
  },

  "human-health-and-diseases": {
    unitFacts: [
      "Innate immunity is non-specific and fast; adaptive immunity is specific and creates memory cells.",
      "B cells produce antibodies (humoral); T cells act directly on infected cells (cell-mediated).",
    ],
    unitEdgeCases: [
      "Malaria is caused by a protozoan (Plasmodium) while dengue is viral: not every 'fever disease' is bacterial.",
      "AIDS is dangerous because HIV destroys the T-helper cells that coordinate the whole immune response.",
    ],
    unitExamAsked: [
      "NEB: 'Differentiate innate and acquired immunity.'",
      "CEE: 'How do memory cells make the second response faster?'",
    ],
    unitCommonMistakes: [
      "Saying vaccines give passive immunity: they give active immunity with memory.",
      "Mixing the vectors: Aedes (dengue) vs female Anopheles (malaria).",
    ],
    leaves: {
      "uc-hh-1a": {
        keyFacts: ["Malaria: Plasmodium vivax/falciparum, vector female Anopheles. Dengue: dengue virus, vector Aedes aegypti.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["P. falciparum causes the deadliest malaria, P. vivax is more widespread but milder.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Name the causative agent and vector of malaria and dengue.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Calling both vectors mosquitoes without naming the genus.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-hh-1b": {
        keyFacts: ["Typhoid is bacterial (Salmonella typhi), TB bacterial (Mycobacterium tuberculosis), AIDS viral (HIV).", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["AIDS itself is not killed by HIV directly: the deaths are from opportunistic infections.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Which of these is viral: typhoid, TB, AIDS?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Assuming all three are bacterial.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-hh-2a": {
        keyFacts: ["Innate defences include physical barriers (skin, mucus), phagocytes and the inflammatory response.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Innate immunity has no memory: it reacts the same way every time.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Give three components of innate immunity.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Claiming innate immunity is specific.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-hh-2b": {
        keyFacts: ["Adaptive immunity: specificity, diversity, memory and self/non-self discrimination.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Autoimmune disease is adaptive immunity attacking self: a failure of discrimination.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'What are the features of acquired immunity?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Forgetting memory as a defining feature.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-hh-3a": {
        keyFacts: ["Active immunity (vaccine, infection) is slow to develop but long-lasting; passive (antivenom, maternal antibodies) is quick but short-lived.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Maternal antibodies are passive immunity transferred across the placenta: temporary protection for the newborn.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Differentiate active and passive immunity with examples.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Calling breast-milk antibodies 'active'.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-hh-3b": {
        keyFacts: ["Allergy: hypersensitivity to a harmless antigen (histamine release). Autoimmune disease: immune attack on self (e.g. rheumatoid arthritis, type-1 diabetes).", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Rheumatoid arthritis and type-1 diabetes are both autoimmune but attack different tissues.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Give one example of an autoimmune disease.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Classifying allergy as an immune deficiency: it is an over-reaction.", "Skipping the units or the sign convention in the final answer."],
      },
    },
  },

  "microbes-in-human-welfare": {
    unitFacts: [
      "Microbes serve humans as fermenters (curd, bread, alcohol), producers (antibiotics), cleaners (bioremediation) and pest controllers.",
      "Methanogens are anaerobic archaea that produce methane in biogas plants.",
    ],
    unitEdgeCases: [
      "A microbe useful in one context can be a pathogen in another: E. coli is both gut flora and a food-poisoning agent.",
      "Biocontrol agents act specifically, unlike broad-spectrum chemical pesticides.",
    ],
    unitExamAsked: [
      "NEB: 'Explain the role of microbes in household and industrial products.'",
      "CEE: 'Name the microbe source of penicillin and citric acid.'",
    ],
    unitCommonMistakes: [
      "Calling every microbe harmful.",
      "Confusing fermentation (microbes) with purely chemical industrial processes.",
    ],
    leaves: {
      "uc-mw-1a": {
        keyFacts: ["Lactobacillus turns milk lactose into lactic acid (curd). Yeast releases CO₂ that raises bread dough.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Cheese uses different microbes at different stages (e.g. mould for blue cheese).", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'How is curd prepared? Name the microbe.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Saying bread rises because of yeast growth volume rather than CO₂.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-mw-1b": {
        keyFacts: ["Penicillin: Penicillium notatum/chrysogenum. Citric acid: Aspergillus niger. Alcohol: Saccharomyces cerevisiae.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Industrial strains are often mutated/engineered for higher yield, not wild types.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Match microbe to product.' (a classic NEB/CEE table question)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Mixing up Aspergillus niger and Penicillium.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-mw-2a": {
        keyFacts: ["Bacillus thuringiensis produces toxins that kill specific insect larvae; Trichoderma controls fungal pathogens.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Bt toxin is harmless to humans because we lack the specific gut receptor.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'What is biological control? Give two examples.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Assuming biocontrol is always safer than chemicals: specificity can cut both ways.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-mw-2b": {
        keyFacts: ["Bioremediation uses microbes (e.g. Pseudomonas) to degrade oil and organic pollutants.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Heavy metals cannot be 'degraded': they are immobilised or extracted instead.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Define bioremediation.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Claiming microbes destroy heavy metals.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-mw-3a": {
        keyFacts: ["Biogas plants digest organic slurry anaerobically: methanogens yield CH₄ (fuel) + CO₂.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Too much oxygen inhibits methanogens: biogas needs an anaerobic digester.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Draw a biogas plant and label it.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Calling biogas pure methane: it is a mixture.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-mw-3b": {
        keyFacts: ["C₆H₁₂O₆ → 2C₂H₅OH + 2CO₂ by yeast (anaerobic); aerobic fermentation gives acetic acid instead.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Oxygen decides the product: ethanol needs anaerobic conditions.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Why is alcohol fermentation carried out in sealed vessels?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Writing the aerobic product for the anaerobic equation.", "Skipping the units or the sign convention in the final answer."],
      },
    },
  },

  "strategies-for-food-production": {
    unitFacts: [
      "Plant breeding improves crops by selection, hybridisation, mutation and polyploidy.",
      "Biofertilizers (Rhizobium, Azotobacter, mycorrhiza) fix nitrogen or solubilise phosphorus biologically.",
    ],
    unitEdgeCases: [
      "Hybrid vigour (heterosis) is usually lost in the next generation, so hybrid seed must be bought fresh.",
      "Biofertilizers add nutrients but cannot instantly replace the bulk of chemical NPK: they complement it.",
    ],
    unitExamAsked: [
      "NEB: 'Explain the steps of plant breeding.'",
      "CEE: 'What is the role of Rhizobium in agriculture?'",
    ],
    unitCommonMistakes: [
      "Calling biofertilizers a source of all nutrients: they mainly fix N or solubilise P.",
      "Confusing animal husbandry with veterinary medicine alone: it is breeds + feeding + health + housing.",
    ],
    leaves: {
      "uc-fp-1a": {
        keyFacts: ["Breeding steps: variation → selection → testing → release; hybridisation crosses two parents; mutation creates new alleles.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Mutation breeding can create both useful and harmful traits: screening is essential.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'List the four main methods of plant breeding.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Assuming hybridisation alone is a full breeding programme.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-fp-1b": {
        keyFacts: ["Objectives include higher yield, better quality, disease resistance and early maturity.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["A high-yield variety without resistance can collapse under a new disease.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Name two objectives of plant breeding.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Listing only yield.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-fp-2a": {
        keyFacts: ["Different breeds are chosen for milk (e.g. Holstein), meat, eggs (Leghorn) or draught.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Exotic × local crosses are often used to combine yield with local hardiness.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'What is the importance of animal husbandry?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Ignoring that breed choice depends on the local climate.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-fp-2b": {
        keyFacts: ["Management includes balanced feed, clean housing, vaccination and disease control.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Overstocking raises disease spread even with good feed.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Why is vaccination part of good animal husbandry?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Treating husbandry as only feeding.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-fp-3a": {
        keyFacts: ["Rhizobium (legume symbiosis) and Azotobacter (free-living) fix nitrogen; mycorrhiza helps P uptake.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Rhizobium is host-specific: inoculant for one legume may fail on another.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Differentiate biofertilizer and chemical fertilizer.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Assuming any soil bacterium fixes nitrogen efficiently.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-fp-3b": {
        keyFacts: ["Sustainable practices: crop rotation, composting, integrated pest management, water conservation.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Organic farming yields can be lower per hectare yet more stable on marginal land.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'What is sustainable agriculture?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Equating sustainability with zero technology.", "Skipping the units or the sign convention in the final answer."],
      },
    },
  },

  ecology: {
    unitFacts: [
      "Energy flows one way through an ecosystem while nutrients cycle: the 10% law describes the energy loss at each trophic level.",
      "The energy pyramid is always upright; number and biomass pyramids can invert (a single tree supports many insects).",
    ],
    unitEdgeCases: [
      "In a parasitic food chain the number pyramid can be inverted: many parasites on one host.",
      "Gross primary productivity includes respiration; only net primary productivity (NPP = GPP − R) accumulates as biomass.",
    ],
    unitExamAsked: [
      "NEB: 'Why is the energy pyramid never inverted?'",
      "CEE: 'Differentiate food chain and food web.'",
      "NEB: define the key term precisely, then support it with one labelled figure from the syllabus."
    ],
    unitCommonMistakes: [
      "Confusing habitat (where) with niche (functional role).",
      "Claiming decomposers are consumers: they are saprotrophs returning minerals to the abiotic pool.",
    ],
    leaves: {
      "uc-eco-1a": {
        keyFacts: ["Abiotic factors include light, temperature, water, pH and salinity; each can act as a limiting factor.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["In a deep pond light becomes limiting long before temperature does.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Give three abiotic factors of a pond ecosystem.'", "CEE: 'Which factor limits photosynthesis deep underwater?' (light)"],
        commonMistakes: ["Calling soil organisms abiotic: they are biotic components living in the abiotic soil.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-eco-1b": {
        keyFacts: ["Producers fix energy; consumers transfer it; decomposers release minerals back to the abiotic pool.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Some organisms are both producer and consumer (insectivorous plants).", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Why are decomposers indispensable to a self-sustaining ecosystem?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Forgetting decomposers when listing ecosystem components.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-eco-2a": {
        keyFacts: ["Only about 10% of energy passes to the next trophic level, so food chains are short (usually ≤ 5 links).", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["A biomass pyramid can invert in an ocean where phytoplankton biomass is small but turn over fast.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Draw and compare the three ecological pyramids.'", "CEE: 'Why are the number of trophic levels limited?'"],
        commonMistakes: ["Drawing an inverted energy pyramid.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-eco-2b": {
        keyFacts: ["GPP is total energy fixed; NPP = GPP − respiration; secondary productivity is consumer biomass gain.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Tropical ecosystems can have low NPP despite high GPP if respiration is large.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Define primary productivity and give its unit.' (e.g. g/m²/yr)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Reporting GPP where the question asks for NPP.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-eco-3a": {
        keyFacts: ["Photosynthesis removes CO₂ and respiration returns it; fossil-fuel burning is a net addition.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Methane matters even though it holds less carbon than CO₂: it is a far stronger per-molecule greenhouse gas.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Explain the carbon cycle with a diagram.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Omitting decomposers or combustion from the cycle.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-eco-3b": {
        keyFacts: ["Hydrarch succession starts in water and moves to a mesic climax; xerarch starts on bare rock.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Succession can be arrested by fire or grazing, producing a disclimax.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Differentiate primary and secondary succession.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Calling every stage a 'climax': only the final stable community is.", "Skipping the units or the sign convention in the final answer."],
      },
    },
  },

  "introduction-to-biology": {
    unitFacts: [
      "Biology spans levels of organisation from molecules to the biosphere, and borrows from chemistry, physics, mathematics and computer science.",
      "The scientific method relies on a controlled experiment: one variable changed, everything else held constant.",
    ],
    unitEdgeCases: [
      "A hypothesis that cannot be tested is not scientific: falsifiability is the boundary.",
      "Correlation is not causation: two variables rising together need a controlled test.",
    ],
    unitExamAsked: [
      "NEB: 'Biology is interdisciplinary. Justify.'",
      "CEE: 'Name the field that studies fossils.' (palaeontology)",
      "NEB: define the key term precisely, then support it with one labelled figure from the syllabus."
    ],
    unitCommonMistakes: [
      "Listing fields without saying what each one studies.",
      "Treating a theory as a guess: in science it is a well-tested explanation.",
    ],
    leaves: {
      "uc-ib-1a": {
        keyFacts: ["Taxonomy = identification + nomenclature + classification.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Morphology studies form while physiology studies function: an organ can be studied by both.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Define taxonomy and its three components.'", "CEE: 'Who is the father of taxonomy?' (Linnaeus)"],
        commonMistakes: ["Using 'taxonomy' as a synonym for 'classification' only.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-ib-1b": {
        keyFacts: ["Molecular biology studies life at the DNA/RNA level; biotechnology turns organisms into products and tools.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Bioinformatics is biology plus computing, not a branch of physics.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Which field uses computers on genome data?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Mixing up genetics (inheritance) and molecular biology (molecules).", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-ib-2a": {
        keyFacts: ["Biochemistry studies the molecules of life; biophysics applies physical laws (diffusion, optics, mechanics) to living systems.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["A microscope is a physics instrument but a core tool of biology: disciplines overlap in the tool.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Give two examples of the relation of biology with chemistry.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Saying biology is independent of the other sciences.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-ib-2b": {
        keyFacts: ["Bioinformatics stores, compares and analyses sequence data, e.g. in genome databases.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["It needs statistics as much as computing: false positives are the main danger.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'What is the role of bioinformatics in genomics?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Confusing bioinformatics with biotechnology.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-ib-3a": {
        keyFacts: ["Applied biology includes medicine (vaccines), agriculture (crop improvement) and environmental management.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["An application can carry risk: antibiotics save lives yet drive resistance.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Explain the role of biology in agriculture.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Giving a general statement without one concrete example.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-ib-3b": {
        keyFacts: ["Bioremediation uses microbes or plants to degrade pollutants.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Conservation and exploitation are both managed biologically: sustainability balances them.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Define bioremediation.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Equating conservation with 'no use'.", "Skipping the units or the sign convention in the final answer."],
      },
    },
  },

  "introductory-microbiology": {
    unitFacts: [
      "Bacteria are prokaryotic (nucleoid, 70S ribosomes, peptidoglycan wall); viruses are acellular obligate parasites.",
      "Cyanobacteria are photosynthetic prokaryotes that once oxygenated the atmosphere.",
    ],
    unitEdgeCases: [
      "A virus shows features of both living (reproduces) and non-living (no metabolism) things: it is classified as a border case.",
      "Not all bacteria are harmful: most nitrogen-fixing and fermentation bacteria are useful.",
    ],
    unitExamAsked: [
      "NEB: 'Why is a virus called a borderline case between living and non-living?'",
      "CEE: 'Differentiate lytic and lysogenic cycles.'",
      "NEB: define the key term precisely, then support it with one labelled figure from the syllabus."
    ],
    unitCommonMistakes: [
      "Saying a virus has a cell: it has a capsid, not a membrane-bound cell.",
      "Confusing bacteriophage (infects bacteria) with animal viruses.",
    ],
    leaves: {
      "uc-mb-1a": {
        keyFacts: ["Bacterial wall is peptidoglycan; ribosomes are 70S; no membrane-bound nucleus.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Mycoplasma lacks a cell wall entirely, so penicillin does not affect it.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Draw a labelled bacterial cell.'", "CEE: 'What is the chemical nature of the bacterial cell wall?'"],
        commonMistakes: ["Calling the nucleoid a nucleus.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-mb-1b": {
        keyFacts: ["Cyanobacteria use chlorophyll a and phycobilin, and can fix nitrogen in heterocysts.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["They are true bacteria (Monera), not algae, despite 'blue-green algae'.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Why are cyanobacteria called blue-green algae?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Classifying them as eukaryotes.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-mb-2a": {
        keyFacts: ["A virus = nucleic acid core + protein capsid; a phage has a head, tail and fibres.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["TMV is RNA, most phages are DNA: never generalise 'virus = DNA'.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Draw and label a bacteriophage.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Forgetting that some viruses are RNA viruses.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-mb-2b": {
        keyFacts: ["Lytic cycle bursts the host; lysogenic cycle integrates as a prophage and can later switch to lytic.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["The same phage can go lytic or lysogenic depending on host conditions.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'What is a prophage?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Thinking lysogeny destroys the host immediately.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-mb-3a": {
        keyFacts: ["Penicillin is from Penicillium; vaccines use weakened or killed pathogens to trigger immunity.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Antibiotics act on bacteria, not viruses: prescribing them for flu is useless.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'How is an antibiotic different from a vaccine?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Saying antibiotics kill viruses.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-mb-3b": {
        keyFacts: ["Fermentation by microbes yields alcohol, citric acid and single-cell protein.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Aerobic vs anaerobic changes the product (ethanol vs acetic acid).", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Which microbe produces citric acid industrially?' (Aspergillus niger)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Assuming all fermentation products are the same regardless of oxygen.", "Skipping the units or the sign convention in the final answer."],
      },
    },
  },

  "chemistry-of-non-metals": {
    unitFacts: [
      "Non-metals form anions by gaining electrons; their oxides range from acidic (SO₂) to neutral (CO, NO) to amphoteric (none common at this level except Al₂O₃, a metal oxide).",
      "Bleaching by chlorine is oxidation (permanent); bleaching by sulphur dioxide is reduction (temporary, reverses in air).",
      "Halogen oxidising power falls down the group (Cl₂ > Br₂ > I₂) while the reducing power of their halides rises (I⁻ > Br⁻ > Cl⁻).",
    ],
    unitEdgeCases: [
      "Nitrogen is inert despite being in the same group as reactive phosphorus: the N≡N triple bond (~941 kJ/mol) is the reason.",
      "H₂O₂ can oxidise or reduce depending on the partner: it oxidises KI to I₂ yet reduces KMnO₄.",
      "Ozone is a stronger oxidiser than O₂ yet less stable: it decomposes to O₂ spontaneously.",
    ],
    unitExamAsked: [
      "NEB: 'Why is ozone thermodynamically unstable yet kinetically persistent?'",
      "CEE: 'Identify the gas that turns acidified K₂Cr₂O₇ green.' (SO₂ reduces Cr(VI) → Cr(III))",
      "NEB: 'Compare the bleaching action of Cl₂ and SO₂.'",
      "NEB: define the key term precisely, then support it with one labelled figure from the syllabus."
    ],
    unitCommonMistakes: [
      "Calling SO₂-bleaching permanent: it is reduction-based and fades on exposure to oxygen.",
      "Writing NH₃ as a strong base: it is weak (Kb ≈ 1.8 × 10⁻⁵).",
      "Treating every non-metal oxide as acidic: CO and NO are neutral.",
    ],
    leaves: {
      "uc-nm-1a": {
        keyFacts: ["Isotopes have identical chemistry but different nuclear mass; D₂O freezes at 3.8 °C and boils at 101.4 °C.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Protium contains no neutron, so 'number of neutrons = mass number − atomic number' gives zero.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Why is heavy water used as a moderator?' (slows neutrons without absorbing them much)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Confusing isotopes (same element) with isobars (same mass number, different element).", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-nm-1b": {
        keyFacts: ["Amphoteric oxides (Al₂O₃, ZnO) react with both acid and base to give salts.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["CO and NO are neutral oxides despite being non-metal oxides: no reaction with water, acid or base.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Classify the oxide: Al₂O₃ + 2NaOH → ?' (amphoteric; NaAlO₂ + H₂O)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Assuming every non-metal oxide is acidic: CO and NO are the standard counter-examples.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-nm-1c": {
        keyFacts: ["Oxygen in H₂O₂ is at −1, mid-way between 0 (O₂) and −2 (H₂O) in oxidation state.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Concentrated H₂O₂ disproportionates on heating: 2H₂O₂ → 2H₂O + O₂.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Show H₂O₂ acts as both oxidising and reducing agent.' (give one equation each)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Balancing H₂O₂ half-reactions without the acidic medium that KMnO₄ titrations actually use.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-nm-2a": {
        keyFacts: ["The N lone pair gives NH₃ its base character and its trigonal-pyramidal shape (~107°).", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["NH₃ is a weaker base than NH₂⁻ but stronger than H₂O.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Why does NH₃ turn CuSO₄ solution deep blue?' (forming [Cu(NH₃)₄]²⁺)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Drawing NH₃ planar: the lone pair compresses the bond angle below 109.5°.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-nm-2b": {
        keyFacts: ["Conc. HNO₃ is both a strong acid and a strong oxidiser; Zn reduces it to N₂O with dilute acid.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Gold and platinum do NOT react with HNO₃ alone; only aqua regia dissolves them.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Explain the brown ring test for nitrate.' (FeSO₄ + conc H₂SO₄ → [Fe(H₂O)₅NO]²⁺)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Writing H₂ as the product when a metal reacts with nitric acid: NO/NO₂ appear instead.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-nm-3a": {
        keyFacts: ["Cl₂-bleaching is an oxidation of the dye chromophore; SO₂-bleaching adds hydrogen (reduction).", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["SO₂ does not bleach all dyes, only those reducible by it: plant dyes fade, many synthetic ones resist.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Which bleaching is temporary?' (SO₂)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Thinking chlorine bleaches by reducing: it oxidises.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-nm-3b": {
        keyFacts: ["Oxidising power: Cl₂ > Br₂ > I₂; reducing power of the halides reverses: I⁻ > Br⁻ > Cl⁻.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["I₂ is nearly insoluble in water but dissolves in KI solution by forming I₃⁻.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Displace Br₂ from KBr using Cl₂, then explain the colour change.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Assuming F₂ would be safe to test this way: it oxidises water first.", "Skipping the units or the sign convention in the final answer."],
      },
    },
  },

  "floral-diversity": {
    unitFacts: [
      "The dominant generation flips at the bryophyte–pteridophyte boundary: bryophytes are gametophyte-dominant, all vascular plants sporophyte-dominant.",
      "Endosperm in angiosperms is triploid (3n) because one male nucleus fuses with two polar nuclei.",
    ],
    unitEdgeCases: [
      "Gymnosperm seeds store haploid (n) endosperm from the female gametophyte, unlike the 3n angiosperm endosperm.",
      "The sporophyte of a bryophyte (like a moss capsule) is dependent on the gametophyte, not independent.",
    ],
    unitExamAsked: [
      "NEB: 'Give floral formulae of Brassicaceae and Solanaceae.'",
      "CEE: 'Why are bryophytes called amphibians of the plant kingdom?'",
      "NEB: define the key term precisely, then support it with one labelled figure from the syllabus."
    ],
    unitCommonMistakes: [
      "Calling fungi plants: they are heterotrophic and have no chlorophyll.",
      "Mixing up which generation is dominant in bryophytes vs pteridophytes.",
    ],
    leaves: {
      "uc-fd-1a": {
        keyFacts: ["'Alternation of generations' = the haploid gametophyte and diploid sporophyte phases alternate through meiosis and fertilisation.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["In some algae both generations look identical (isomorphic alternation); in land plants they differ sharply.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Trace the dominant phase from algae to angiosperm.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Saying spores are diploid: spores are haploid products of meiosis.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-fd-1b": {
        keyFacts: ["A seed = embryo + stored food + seed coat; gymnosperms have 'naked' seeds, not enclosed in an ovary.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Gnetum (a gymnosperm) has broad leaves resembling a dicot, a classic look-alike trap.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Which group first shows a true seed?' (gymnosperms)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Equating 'naked seed' with 'no seed coat': it simply has no fruit covering.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-fd-2a": {
        keyFacts: ["Spirogyra's spiral chloroplast is the identifying feature; conjugation forms a zygospore.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Conjugation is isogamous (similar gametes) yet still sexual: no antheridium/archegonium.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Describe conjugation in Spirogyra with a labelled diagram.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Calling the zygospore haploid: it is the only diploid stage (2n).", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-fd-2b": {
        keyFacts: ["Double fertilisation: one male gamete fuses with the egg (→ 2n zygote), one with two polar nuclei (→ 3n endosperm).", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["In polyembryony, extra embryos can arise from synergids or nucellus, not just the zygote.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Why is endosperm 3n only in angiosperms?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Writing 2n endosperm: only gymnosperms are haploid, angiosperms are 3n.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-fd-3a": {
        keyFacts: ["Brassicaceae: tetradynamous stamens (4 long + 2 short) and a siliqua fruit; Fabaceae: papilionaceous corolla.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Not all Fabaceae are annuals: the family includes herbs, shrubs and trees.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Identify the family from its floral formula.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Mixing the placentation: Brassicaceae is parietal, Solanaceae is axile.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-fd-3b": {
        keyFacts: ["Solanaceae: actinomorphic, axile placentation; Liliaceae: trimerous flowers, superior ovary.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Potato (Solanaceae) is a tuber, an underground stem, not a root.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Which family does onion belong to?' (Liliaceae)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Assuming all Liliaceae are monocots with inferior ovaries: the ovary is superior.", "Skipping the units or the sign convention in the final answer."],
      },
    },
  },

  "faunal-diversity": {
    unitFacts: [
      "Body symmetry, coelom type and segmentation are the three traits used to order the invertebrate phyla.",
      "Pheretima (earthworm) is hermaphrodite with cross-fertilisation; the clitellum secretes the cocoon.",
    ],
    unitEdgeCases: [
      "Frog tadpoles are herbivorous and breathe by gills, while adults are carnivorous and lung-breathing: indirect development.",
      "Echinoderms are radially symmetrical as adults but bilaterally symmetrical as larvae.",
    ],
    unitExamAsked: [
      "NEB: 'Differentiate acoelomate, pseudocoelomate and coelomate with examples.'",
      "CEE: 'Why is the frog heart called three-chambered?'",
      "NEB: define the key term precisely, then support it with one labelled figure from the syllabus."
    ],
    unitCommonMistakes: [
      "Calling Platyhelminthes coelomates: they are acoelomate.",
      "Forgetting that the earthworm's blood is red (haemoglobin dissolved in plasma) though respiratory pigment in frogs is in RBCs.",
    ],
    leaves: {
      "uc-fa-1a": {
        keyFacts: ["Porifera have choanocytes (collar cells) driving water through the canal system; Coelenterata have nematocysts.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Sponges can reaggregate from separated cells, a rare property in animals.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Name the cells that create the water current in sponges.' (choanocytes)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Assuming sponges have tissues/organs: they are at the cellular grade.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-fa-1b": {
        keyFacts: ["Annelids show true metameric segmentation; arthropods have jointed appendages and a chitinous exoskeleton.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Not every segmented animal is an annelid: arthropods are also segmented but with a different body plan.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Which is the largest phylum?' (Arthropoda)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Claiming arthropods have an open circulatory system 'just like annelids': annelids are closed.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-fa-2a": {
        keyFacts: ["Three nephridia types: pharyngeal, integumentary and septal; each is coiled with a nephrostome.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Nephridia are open to the body wall/coelom, NOT connected to the gut: the gut is not the excretory route.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Describe the excretory system of earthworm.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Saying the nephridia open into the intestine: they open to the exterior via nephridiopores.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-fa-2b": {
        keyFacts: ["Male genital pores are on segment 18, female pores on segment 14; spermathecae at 6/7–8/9.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Despite being hermaphrodite, self-fertilisation is prevented by the arrangement of pores and reciprocal mating.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Where are the spermathecae located?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Swapping the male/female pore segments.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-fa-3a": {
        keyFacts: ["Three chambers (2 atria + 1 ventricle) with mixing of oxygenated and deoxygenated blood in the ventricle.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Cutaneous respiration matters so much that a frog can drown when kept submerged with no access to air.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Why is mixed circulation a limitation of amphibians?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Saying frogs have four chambers: only reptiles (partial) and birds/mammals (full) separate them.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-fa-3b": {
        keyFacts: ["External fertilisation in water; the tadpole undergoes metamorphosis into the adult.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Some frogs show parental care or direct development, but Rana tigrina is the classic indirect example.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'List three changes during metamorphosis of the frog.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Claiming internal fertilisation: frogs are external fertilisers.", "Skipping the units or the sign convention in the final answer."],
      },
    },
  },

  "chemistry-of-metals": {
    unitFacts: [
      "Metallurgy: concentration → roasting/calcination → reduction → refining; each step removes a specific impurity.",
      "Alkali metals are extracted by electrolysis of molten salts; reactivity increases down group 1 and 2.",
    ],
    unitEdgeCases: [
      "Roasting requires oxygen (sulphide ores), calcination does not (carbonate ores). Using 'roasting' for a carbonate is a common slip.",
      "Aluminium is refined by Hoope's process or electrolysis despite being abundant: it is too reactive for carbon reduction.",
    ],
    unitExamAsked: [
      "NEB: 'Differentiate roasting and calcination with one example each.'",
      "CEE: 'Write the role of cryolite in the Hall–Héroult process.'",
      "NEB: define the key term precisely, then support it with one labelled figure from the syllabus."
    ],
    unitCommonMistakes: [
      "Confusing slag (flux + gangue) with ore; slag is removed, it is not the metal.",
      "Assuming all metals are extracted by carbon reduction: Na, K, Al need electrolysis.",
    ],
    leaves: {
      "uc-met-1a": {
        keyFacts: ["Froth flotation works because sulphide particles are wetted by oil, not water; gangue is wetted by water.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Magnetic separation works only for magnetic ores like magnetite (Fe₃O₄).", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Explain froth flotation with a diagram.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Using flotation for oxide ores: it is specific to sulphide ores.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-met-1b": {
        keyFacts: ["Roasting: 2ZnS + 3O₂ → 2ZnO + 2SO₂. Calcination: CaCO₃ → CaO + CO₂ (no air).", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Both produce an oxide, so the final reduction step looks the same even though the input differed.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Which process would you use on FeCO₃?' (calcination)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Writing SO₂ as a product of calcination: it needs oxidising air.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-met-2a": {
        keyFacts: ["Down's process is the electrolysis of fused NaCl in a Downs cell; Na deposits at the cathode.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Sodium reacts violently with water yet is used in lamps: its emission is a simple doublet, unaffected by moisture if sealed.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Why cannot Na be extracted by carbon reduction?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Forgetting the CaCl₂ added to the melt to lower the working temperature.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-met-2b": {
        keyFacts: ["Solvay process makes Na₂CO₃ from brine, NH₃ and CO₂; CaCO₃ supplies the CO₂.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Na₂CO₃ solution is basic (hydrolysis of CO₃²⁻), not neutral as 'a salt' might suggest.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Why is NH₃ recovered in Solvay's process?' (for reuse, lowering cost)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Writing CO₂ as the final product instead of the intermediate NaHCO₃ that is calcined.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-met-3a": {
        keyFacts: ["Bleaching powder, Ca(OCl)Cl, is made by passing Cl₂ over slaked lime: Ca(OH)₂ + Cl₂ → Ca(OCl)Cl + H₂O.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["It smells of chlorine because it slowly decomposes, releasing Cl₂ on standing.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Write the reaction showing bleaching action of bleaching powder.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Calling it CaCl₂: that is calcium chloride, a different, non-bleaching salt.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-met-3b": {
        keyFacts: ["Plaster of Paris has ½ H₂O per formula unit; gypsum has 2.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Heating gypsum above ~400 K gives dead burnt plaster that will not set.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Why is Plaster of Paris stored in a moisture-proof container?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Writing the formula as CaSO₄·H₂O instead of CaSO₄·½H₂O.", "Skipping the units or the sign convention in the final answer."],
      },
    },
  },

  "basic-concept-of-organic-chemistry": {
    unitFacts: [
      "Carbon is tetravalent and catenates, which (with functional groups) explains the millions of organic compounds.",
      "The functional group determines chemical properties; the hydrocarbon part mainly determines physical properties.",
    ],
    unitEdgeCases: [
      "Homologous members differ by CH₂ (14 u) yet are not isomers of each other: they belong to different molecular formulas.",
      "Bond-line structures hide all C and most H atoms: every vertex and line end is a carbon.",
    ],
    unitExamAsked: [
      "NEB: 'Why is the number of organic compounds so large?'",
      "CEE: 'Identify the functional group from a given IUPAC name.'",
      "NEB: define the key term precisely, then support it with one labelled figure from the syllabus."
    ],
    unitCommonMistakes: [
      "Assuming all C compounds are organic: CO, CO₂, carbonates and carbides are inorganic.",
      "Drawing bond-line structures with the H's still attached, which defeats the notation.",
    ],
    leaves: {
      "uc-org-1a": {
        keyFacts: ["Carbon forms four strong covalent bonds: no lone pairs to lose, so it neither donates nor accepts like N or O.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["In carbocations carbon has only 3 bonds and is sp² hybridised, violating the 'tetravalent' picture only formally.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Explain tetravalency with the example of methane.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Writing C as C⁴⁺ or C⁴⁻: carbon shares electrons, it doesn't form simple ions in organic compounds.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-org-1b": {
        keyFacts: ["Catenation strength: C–C ≈ 348 kJ/mol, far stronger than Si–Si, which is why silicon chains are short.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Catenation allows rings and branches, not just straight chains: isomers of C₄H₁₀ are two.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Why does carbon not catenate like nitrogen?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Thinking catenation means only linear chains.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-org-2a": {
        keyFacts: ["IUPAC priority for the suffix: carboxylic acid > aldehyde > ketone > alcohol > amine.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["A molecule with both –OH and –COOH is named as an acid with a hydroxy prefix, not an alcohol with an acid prefix.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Name HO–CH₂–CH₂–COOH.' (3-hydroxypropanoic acid)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Using the wrong suffix when several groups coexist.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-org-2b": {
        keyFacts: ["Amines are basic (lone pair on N); haloalkanes are electrophilic at carbon and undergo substitution/elimination.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Aniline's amine is far less basic than methylamine: the benzene ring delocalises the lone pair.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Why is aniline less basic than ammonia?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Thinking halogens are always prefixes: in haloalkanes they are part of the parent name.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-org-3a": {
        keyFacts: ["General formulas: alkane CₙH₂ₙ₊₂, alkene/cycloalkane CₙH₂ₙ, alkyne/diene CₙH₂ₙ₋₂.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["An alkene and a cycloalkane share CₙH₂ₙ: they are isomers, distinguished by reaction not formula.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Give the general formula of an alkyne and one example.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Using CₙH₂ₙ for an alkyne: the double-BOND count changes by two H each time.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-org-3b": {
        keyFacts: ["Boiling point rises with chain length (more surface contact); solubility in water falls (hydrophobic tail grows).", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Branching lowers boiling point at identical molecular formula: less surface area, weaker van der Waals.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Arrange hexane, 2-methylpentane and heptane by boiling point.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Assuming more H → more soluble in water: it is usually the opposite for long chains.", "Skipping the units or the sign convention in the final answer."],
      },
    },
  },

  "environmental-issues": {
    unitFacts: [
      "Pollution effects are studied as source → effect → control; the global problems (greenhouse, ozone) are distinct from local ones (SO₂, PM, effluent).",
      "Ozone is protective in the stratosphere but a harmful pollutant at ground level.",
    ],
    unitEdgeCases: [
      "The greenhouse effect and ozone depletion are different mechanisms: one traps infrared, the other removes ultraviolet protection.",
      "CO is dangerous precisely because it binds haemoglobin ~200× more strongly than O₂ and is colourless and odourless.",
    ],
    unitExamAsked: [
      "NEB: 'Explain the greenhouse effect with a diagram.'",
      "CEE: 'How does a catalytic converter reduce pollution?'",
      "NEB: define the key term precisely, then support it with one labelled figure from the syllabus."
    ],
    unitCommonMistakes: [
      "Saying CFCs cause global warming *by* destroying ozone: the warming comes from CFCs as greenhouse gases, a separate role.",
      "Writing that high BOD means clean water: high BOD means high organic pollution.",
    ],
    leaves: {
      "uc-env-1a": {
        keyFacts: ["CO binds haemoglobin to form carboxyhaemoglobin, cutting oxygen transport; SO₂ is a precursor of acid rain.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["CO is not an acid-rain precursor: it is a direct poison and a greenhouse precursor via oxidation to CO₂.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Why is CO more dangerous than CO₂?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Assuming CO is acidic: it is a neutral oxide.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-env-1b": {
        keyFacts: ["PM₂.₅ particles (< 2.5 µm) reach the alveoli; electrostatic precipitators charge and collect dust particles.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["A precipitator works on particulates but NOT on gaseous pollutants: those need scrubbers or converters.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Which device removes particulate matter from flue gas?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Thinking a precipitator removes SO₂ and CO: it removes dust only.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-env-2a": {
        keyFacts: ["Eutrophication: nutrient enrichment → algal bloom → decay → O₂ depletion → fish death; BOD measures demand for O₂.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Phosphorus often limits in freshwater while nitrogen limits in marine systems: the limiting nutrient differs.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'Define BOD and explain its significance.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Confusing BOD (biological oxygen demand) with COD (chemical oxygen demand).", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-env-2b": {
        keyFacts: ["The waste hierarchy: reduce > reuse > recycle > recover > dispose.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Biodegradable and non-biodegradable waste need different handling: plastics need recycling, not composting.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'List the 4 R's with one example each.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Putting plastic bags in the compost: only biodegradable matter belongs there.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-env-3a": {
        keyFacts: ["Greenhouse gases absorb outgoing infrared and re-emit it, warming the surface; CO₂, CH₄, N₂O and water vapour are key.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["Water vapour is the largest greenhouse gas by effect but feedback-controlled, unlike CO₂.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["NEB: 'What would Earth be like without greenhouse gases?' (≈ −18 °C average, frozen)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Claiming the greenhouse effect is purely harmful: some warming is essential for life.", "Skipping the units or the sign convention in the final answer."],
      },
      "uc-env-3b": {
        keyFacts: ["CFCs break down in the stratosphere to Cl radicals; each Cl destroys thousands of O₃ molecules in a chain.", "This result follows from the standard derivation; quote the governing relation before using it."],
        edgeCases: ["The Antarctic ozone hole is worst in spring because polar stratospheric clouds catalyse the release of Cl in winter.", "At the limiting condition the usual formula breaks down and the qualitative argument must be stated instead."],
        examAsked: ["CEE: 'Why is the ozone hole seen over Antarctica?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Thinking the ozone hole lets in infrared: it lets in UV, a different part of the spectrum from the greenhouse effect.", "Skipping the units or the sign convention in the final answer."],
      },
    },
  },
};
