// Physics enrichment — class-12 ray optics, wave optics, modern physics, communication; class-11 leftovers.

export const RECORDS = {
  "class-11/physics/nuclear-physics/05-mass-defect-packing-fraction-binding-energy-per-nucleon": {
    SWAP: {
      examShortTricks: {
        "\"BE (MeV) = Δm (u) × 931.5.\"": "BE (MeV) = Δm (u) × 931.5 — He-4's 0.0304 u defect gives 28.3 MeV, ÷4 nucleons = 7.07 MeV per nucleon; the per-nucleon division is what the binding-energy curve plots, peaking near iron (~8.8 MeV).",
      },
    },
  },
  "class-11/physics/quantity-of-heat/07-newtons-law-rate-of-fall-of-temperature": {
    C: [
      "Newton's law of cooling — the rate of temperature fall is proportional to the excess over the surroundings: dθ/dt = −k(θ − θ₀), valid for small excesses (forced convection conditions). Example: tea at 80 °C in a 25 °C room cools at a rate proportional to its 55 K excess; as the excess halves, so does the cooling rate.",
      "Excess temperature — θ − θ₀ is the quantity that decays, not θ itself: the body approaches room temperature asymptotically, never reaching it. Example: the excess halves in equal time intervals (exponential), so the tea gets within 1 K of the room but never exactly there.",
      "Rate of fall and its measure — dθ/dt read from the tangent of the θ–t curve, or measured between two close times. Example: falling 60→55 K in 100 s gives an average rate of 0.05 K/s at ~57.5 K excess — the ratio defines the cooling constant k ≈ 8.7 × 10⁻⁴ s⁻¹.",
      "Role of mc — the thermal capacity mc buffers the cooling: k = K/(mc), where K is the surface heat-transfer coefficient. Example: a full kettle (large mc) cools slower than a half-full one in the same room — the water equivalent is inside the constant.",
    ],
    KP: [
      "The law is for a small excess: dθ/dt = −k(θ − θ₀) holds when convection dominates and θ − θ₀ is modest (~up to 30–40 K); large excesses need Stefan's T⁴ instead.",
      "k depends on surface and on mc: k = K/(mc) — a larger surface area raises K (faster cooling); a larger thermal capacity mc lowers k (slower cooling).",
    ],
    SWAP: {
      formulas: {
        "dθ/dt = −k (θ − θ0)": "Cooling equation: dθ/dt = −k(θ − θ₀) — tea 55 K above the room loses temperature at k × 55; as the excess shrinks to 5 K, the rate shrinks elevenfold, the curve flattening by law.",
        "k = K /(mc)": "Cooling constant: k = K/(mc) — the surface coefficient K divided by the thermal capacity mc; doubling the water mass halves k, stretching every cooling time proportionally.",
      },
      specialNotes: {
        "K grows with surface area.": "K grows with surface area: K = hA for heat-transfer coefficient h — a wide shallow dish cools faster than a tall narrow one at the same content; surface area is the radiator's design variable.",
      },
      universalFacts: {
        "dθ/dt = −k (θ − θ0)": "dθ/dt = −k(θ − θ₀) is exponential decay's differential form: the solution θ − θ₀ = (θ₁ − θ₀)e^(−kt) follows by separation of variables — the excess halves every ln2/k seconds.",
        "k = K /(mc)": "k = K/(mc) separates the environment (K) from the body (mc): the same cup of tea cools at different rates on a windy versus still day (K changes) or when half-drunk (mc changes).",
      },
    },
  },
  "class-11/physics/quantity-of-heat/08-newtons-law-identical-cooling-conditions": {
    C: [
      "Identical cooling — two liquids cooling in the SAME environment (same enclosure, same surface conditions) share the same K: the environment's contribution cancels in comparison. Example: equal volumes of oil and water in identical calorimeters under the same fan cool at rates whose ratio reflects only their thermal capacities.",
      "Comparison of specific heats — for identical cooling conditions and equal excess temperatures, m₁c₁/t₁ = m₂c₂/t₂: the heat-loss rates match, so the thermal capacities divide by the times. Example: if equal masses cool such that water takes 200 s to fall a given excess and the unknown liquid takes 100 s, then c_liquid = ½c_water ≈ 2,100 J/kg·K.",
      "Same temperature interval — the comparison must use the SAME excess range (e.g. both from 60 °C to 50 °C): the law's proportionality holds locally, and different intervals sample different cooling rates. Example: comparing water's fall from 80→70 with oil's 60→50 compares different excesses — invalid; align the intervals first.",
      "Water equivalent — each calorimeter's water equivalent W adds to the liquid's mc: use m_eff·c_eff = mc + W·c_water. Example: ignoring a 0.05 kg water equivalent on a 0.2 kg sample inflates c by 25 % — the correction the experiment sheet demands.",
    ],
    KP: [
      "Same surrounding temperature: both liquids must cool toward the SAME θ₀ in the same enclosure — a draught on one vessel invalidates the comparison.",
      "Then m1 c1 / t1 = m2 c2 / t2: equal heat-loss rates under identical conditions tie thermal capacity to cooling time; the unknown c follows from two measured times.",
    ],
    SWAP: {
      examShortTricks: {
        "Larger mc means a longer time.": "Larger mc means a longer time: the thermal capacity is the buffer — doubling mc doubles the cooling time for the same excess interval; the comparison formula m₁c₁/t₁ = m₂c₂/t₂ is this proportionality inverted.",
      },
      confusion: {
        "A lid or a fan changes K.": "A lid or a fan changes K: any change to the environment between the two measurements breaks the 'identical conditions' premise — lid on for water and off for oil compares two different K values; keep the enclosure state fixed for both runs.",
      },
    },
  },
  "class-11/physics/quantity-of-heat/10-newtons-law-exponential-solution": {
    C: [
      "Separation of variables — from dθ/dt = −k(θ − θ₀), write dθ/(θ − θ₀) = −k dt and integrate: the technique that turns the law into its solution. Example: the integral runs from θ₁ (initial) to θ (time t), yielding ln[(θ − θ₀)/(θ₁ − θ₀)] = −kt.",
      "Exponential excess — θ − θ₀ = (θ₁ − θ₀)e^(−kt): the excess decays exponentially, never reaching zero. Example: tea's 55 K excess falls to 20 K in t = ln(55/20)/k; with k = 8.7 × 10⁻⁴ s⁻¹ that is ~112 minutes.",
      "Half-cooling time — the excess halves every t½ = (ln 2)/k = 0.693/k: equal halves in equal times, the exponential's fingerprint. Example: if the excess falls 55→27.5 K in 13 minutes, the next 27.5→13.75 K takes another 13 minutes — a property usable to measure k without any formula.",
      "Log graph — ln(θ − θ₀) vs t is a straight line of slope −k: plotting converts the law into a line whose gradient measures k. Example: a curved θ–t plot straightens under the logarithm — the graph-paper test of whether cooling truly follows Newton's law.",
    ],
    KP: [
      "Separate variables: dθ/(θ − θ₀) = −k dt — the one manipulation that unlocks the solution.",
      "Integrate from the initial excess: ln[(θ − θ₀)/(θ₁ − θ₀)] = −kt, the logarithmic form the log-graph uses.",
      "The excess decays exponentially: θ − θ₀ = (θ₁ − θ₀)e^(−kt) — equal halves in equal times, never touching the surroundings' temperature.",
    ],
    SWAP: {
      formulas: {
        "θ − θ0 = (θ1 − θ0) e^(−Kt/mc)": "Exponential solution: θ − θ₀ = (θ₁ − θ₀)e^(−kt) with k = K/mc — tea's excess falls as e^(−t/1150 s) for a typical cup; after one half-time (800 s), half the excess remains.",
        "Half-excess time = (mc/K) ln 2": "Half-cooling time: t½ = (mc/K)ln2 = 0.693/k — the excess halves every t½ regardless of its size; three half-times leave one-eighth, the exponential's promise.",
      },
      examShortTricks: {
        "ln(excess) versus t is linear.": "ln(excess) versus t is linear with slope −k: plot the logarithm, read k off the gradient — if the plotted points curve, the conditions were not Newtonian (too hot, draughty, or radiating significantly).",
        "Half-excess time is (mc/K) ln 2.": "Half-excess time = (mc/K)ln2: doubling mc doubles every half-time — the thermal capacity sets the clock; quote the halving property as the exponential's experimental test.",
      },
      universalFacts: {
        "θ − θ0 = (θ1 − θ0) e^(−Kt/mc)": "θ − θ₀ = (θ₁ − θ₀)e^(−kt) is the same exponential as RC discharge and LR decay — one mathematical shape across the syllabus; the cooling constant k plays τ's reciprocal.",
        "Half-excess time = (mc/K) ln 2": "t½ = (mc/K)ln2 is independent of the starting excess: 80 °C tea and 40 °C tea halve their excesses in the SAME time — the property that distinguishes exponential from linear decay on sight.",
      },
    },
  },
  "class-11/physics/quantity-of-heat/11-unknown-specific-heat-via-cooling-rates--2": {
    C: [
      "Cooling comparison method — cool the unknown liquid and a reference (water) in the SAME calorimeter under the SAME conditions: the shared K cancels. Example: equal volumes at equal initial excess, both cooled through the same interval — the times carry the specific-heat information.",
      "Known specific heat of water — c₁ = 4,200 J/kg·K is the reference standard: the unknown is measured AGAINST water, not against an absolute scale. Example: the unknown cooling twice as fast as water (same masses, same interval) has half the thermal capacity — c₂ ≈ 2,100 J/kg·K.",
      "Water equivalent — the calorimeter's contribution W (in kg of water) adds to both runs and cancels in the ratio IF the same vessel is used: mc_eff = mc + Wc_w. Example: using the same calorimeter for both liquids makes W's effect common and the ratio clean — switching vessels reintroduces the error.",
      "Same interval — both liquids must cool through the SAME temperature range: the law's proportionality is local. Example: water 60→50 K-excess and oil 60→50 K-excess are comparable; mismatched intervals sample different rates and corrupt the ratio.",
    ],
    KP: [
      "Use a known liquid, usually water: c₁ = 4,200 J/kg·K is the reference the unknown is measured against.",
      "Times are measured, not assumed: t₁ and t₂ for the SAME temperature interval carry the whole answer — stopwatch work, not estimate work.",
      "Solve for the unknown c: c₂ = m₁c₁t₂/(m₂t₁) — the cooling comparison rearranged; mass ratio and time ratio do the rest.",
    ],
    SWAP: {
      formulas: {
        "c2 = m1 c1 t2 / (m2 t1)": "Cooling comparison: c₂ = m₁c₁t₂/(m₂t₁) — water (m₁ = 0.2 kg, t₁ = 300 s) and unknown (m₂ = 0.2 kg, t₂ = 150 s): c₂ = 4,200 × 150/300 = 2,100 J/kg·K; the time ratio IS the specific-heat ratio for equal masses.",
      },
      importantNotes: {
        "Write whether W was included.": "Write whether W was included: state 'water equivalent of calorimeter = 0.05 kg (included in both runs)' — the marker looks for the correction; an unstated W is an assumed-uncontrolled error.",
      },
      universalFacts: {
        "c2 = m1 c1 t2 / (m2 t1)": "c₂ = m₁c₁t₂/(m₂t₁) comes from equating the two cooling rates: m₁c₁/t₁ = m₂c₂/t₂ under identical K — the formula is the comparison's algebra, and the identical-conditions premise is its validity.",
      },
    },
  },
  "class-11/physics/quantity-of-heat/11-unknown-specific-heat-via-cooling-rates": {
    KP: [
      "Use a known liquid, usually water: c₁ = 4,200 J/kg·K anchors the comparison.",
      "Times are measured, not assumed: the two cooling times over the SAME interval carry the answer.",
      "Solve for the unknown c: c₂ = m₁c₁t₂/(m₂t₁) — equal masses make it a pure time ratio.",
    ],
    SWAP: {
      importantNotes: {
        "Q = mcΔT; C = mc.": "Calorimetry basics under the cooling method: Q = mcΔT with heat capacity C = mc — the same bookkeeping the comparison formula inherits; water's c = 4200 J/kg·K is the reference standard.",
        "Water's c = 4200 J/kgK.": "Water's c = 4200 J/kgK is the comparison's anchor: the unknown liquid's specific heat emerges as a RATIO to water's — c₂/c₁ = m₁t₂/m₂t₁ under identical cooling conditions.",
      },
    },
  },
  "class-12/physics/ray-optics/01-reflection-at-plane-and-curved-surfaces-mirrors": {
    KP: [
      "A plane-mirror image is virtual, upright, same-size and laterally reversed — perverted left-right; the image is as far BEHIND the mirror as the object is in front.",
    ],
    SWAP: {
      formulas: {
        "1/f = (μ−1)(1/R₁ − 1/R₂)": "Lens-maker's formula context: 1/f = (μ − 1)(1/R₁ − 1/R₂) sets the lens focal length that mirrors do not need — mirrors reflect, lenses refract; the mirror formula 1/f = 1/v + 1/u and f = R/2 govern this topic.",
        "P = 1/f": "Power context: P = 1/f applies to lenses; a mirror's 'power' is 2/R — mixing the dioptre convention across mirrors and lenses is a sign-chapter error.",
        "n = sin((A+D)/2)/sin(A/2)": "Prism context: n = sin((A + D_m)/2)/sin(A/2) belongs to refraction through prisms; the mirror topic needs only 1/f = 1/v + 1/u, m = −v/u and f = R/2 — knowing which formulas belong where is itself the discipline.",
      },
      importantNotes: {
        "State the sign convention.": "State the sign convention: real-is-positive for mirrors (u, v positive for real object/image) or the Cartesian convention — declare it once, apply it consistently, and the algebra keeps the physics honest.",
      },
      specialNotes: {
        "f = R/2.": "f = R/2: the focal length is half the radius of curvature — a 40 cm-radius concave mirror focuses parallel light at 20 cm; the paraxial approximation buys this simplicity.",
      },
    },
  },
  "class-12/physics/ray-optics/02-refraction-at-plane-surfaces-total-internal-reflection": {
    KP: [
      "Frequency stays the same: refraction changes SPEED and WAVELENGTH (λ = λ₀/n), never frequency — the source's clock does not care about the medium.",
      "The critical angle is the onset: sin C = n₂/n₁ (dense-to-rare); at i = C the refracted ray grazes the surface at 90°, beyond it total internal reflection.",
    ],
    SWAP: {
      practiceQuestions: {
        "Write Snell's law.": "Write Snell's law with its meaning: n₁ sin i = n₂ sin r — angles from the normal; into a denser medium (n₂ > n₁) the ray bends toward the normal, and the law is reversible.",
      },
      formulas: {
        "1/f = (μ−1)(1/R₁ − 1/R₂)": "Not this topic: 1/f = (μ − 1)(1/R₁ − 1/R₂) is the lens-maker's formula; refraction at PLANE surfaces runs on Snell's law, n = c/v, sin C = 1/n and apparent depth = real depth/n.",
        "P = 1/f": "Not this topic: P = 1/f is lens power in dioptres; the plane-surface toolkit is Snell's law, critical angle, lateral shift d = t sin(i − r)/cos r and apparent depth ratios.",
        "n = sin((A+D)/2)/sin(A/2)": "Not this topic: the prism formula n = sin((A + D_m)/2)/sin(A/2) needs two refractions through angled faces; plane-surface refraction uses plain Snell's law — one boundary, one bending.",
      },
      importantNotes: {
        "Use angles from the normal.": "Use angles from the normal: i, r and C all measure from the perpendicular — a ray 30° above the surface strikes at 60° from the normal, and every formula here wants the 60°.",
      },
      examShortTricks: {
        "Into glass: toward the normal.": "Into glass: toward the normal — n₂ > n₁ means sin r < sin i; out of glass at more than C (≈ 42° for n = 1.5): total internal reflection, no refracted ray at all.",
        "Out of glass, past c: TIR.": "Out of glass, past c: TIR — sin C = 1/n gives C = 41.8° for n = 1.5; beyond it the interface is a perfect mirror, the optical fibre's and binocular prism's operating principle.",
      },
      specialNotes: {
        "For n = 1.50, c is about 42°.": "For n = 1.50, C ≈ 42°: sin C = 1/1.5 = 0.667, C = 41.8° — memorise the pair; every TIR numerical either supplies n and asks for C or the reverse.",
      },
      confusion: {
        "Frequency does not fall in glass.": "Frequency does not fall in glass: n = c/v changes SPEED (and λ = λ₀/n shrinks wavelength), but the frequency is set by the source and never changes — colour is frequency, and colour survives refraction.",
      },
    },
  },
  "class-12/physics/ray-optics/03-refraction-through-prisms-angle-of-deviation-and-minimum-deviation": {
    KP: [
      "The index is found from A and δ_m: μ = sin((A + δ_m)/2)/sin(A/2) — measure the minimum deviation with a spectrometer, compute the index in one substitution; A = 60°, δ_m = 40° gives μ = 1.53.",
    ],
    SWAP: {
      formulas: {
        "1/f = (μ−1)(1/R₁ − 1/R₂)": "Not this topic: the lens-maker's formula belongs to thin lenses; the prism topic runs on δ = i + e − A, the minimum-deviation condition (i = e, r₁ = r₂ = A/2) and μ = sin((A + δ_m)/2)/sin(A/2).",
        "P = 1/f": "Not this topic: P = 1/f is lens power; the prism's 'power' is its deviation δ and its dispersion δ_v − δ_r — different quantities in a different geometry.",
        "n = sin((A+D)/2)/sin(A/2)": "Prism formula: n = sin((A + δ_m)/2)/sin(A/2) — A = 60°, δ_m = 40° gives n = sin 50°/sin 30° = 1.53; the spectrometer's two measurements (A, δ_m) yield the refractive index.",
      },
      examShortTricks: {
        "At minimum deviation, i = e.": "At minimum deviation, i = e and r₁ = r₂ = A/2: the internal ray runs parallel to the base — the symmetry that converts the general deviation formula into the index formula; rotating the prism past δ_m shows the deviation rising again, the experimental signature.",
      },
      specialNotes: {
        "For A = 60° and μ = √2, δ_m = 30°.": "For A = 60° and μ = √2: δ_m = 2 sin⁻¹(μ sin 30°) − A = 2 × 45° − 60° = 30° — the classic worked pair; verify with μ = sin((60 + 30)/2)/sin 30° = sin 45°/0.5 = √2.",
      },
      confusion: {
        "Deviation is not the apex angle.": "Deviation is not the apex angle: δ is the total bending (i + e − A), A is merely the prism's geometry — a 60° prism deviates a typical ray by 40–50°, and the minimum can be smaller or larger than A.",
        "Violet deviates more than red.": "Violet deviates more than red: n_violet > n_red in every normal glass, so violet bends more and emerges lower — the spectrum's violet edge is the deviated extreme; saying 'red deviates more' reverses the dispersion.",
      },
    },
  },
  "class-12/physics/ray-optics/04-thin-lenses-lens-maker-s-formula-and-power-of-lens": {
    KP: [
      "A convex lens has positive power: P = 1/f > 0 converges parallel rays to a real focus; a concave lens's negative power diverges them as if from a virtual focus.",
    ],
    SWAP: {
      formulas: {
        "1/f = (μ−1)(1/R₁ − 1/R₂)": "Lens-maker's formula: 1/f = (μ − 1)(1/R₁ − 1/R₂) — μ = 1.5, R₁ = 20 cm, R₂ = −20 cm gives f = 20 cm, P = +5 D; the lens grinder designs f by choosing radii and glass.",
        "P = 1/f": "Power: P = 1/f with f in metres — f = 20 cm gives P = +5 D; powers in contact add, which is how optometrists sum prescriptions.",
        "n = sin((A+D)/2)/sin(A/2)": "Not this topic: the prism formula belongs to refraction through prisms; the lens topic runs on the maker's formula, the thin-lens equation 1/f = 1/v − 1/u and P = 1/f.",
      },
      importantNotes: {
        "Draw the sign of each radius.": "Draw the sign of each radius: R positive when the surface bulges toward the incident light — a biconvex lens is (+R, −R) and the subtraction (1/R₁ − 1/R₂) doubles; sign errors here flip converging to diverging on paper.",
      },
      examShortTricks: {
        "P = 1/f in metres.": "P = 1/f in metres: 25 cm → 0.25 m → +4 D — the cm-to-m conversion is the whole numerical; powers in contact then add algebraically.",
      },
      specialNotes: {
        "A 2 D lens has f = 0.50 m.": "A 2 D lens has f = 0.50 m: P = 2 → f = 1/P = 0.5 m — the inversion between dioptres and focal length; reading-glass powers (+1 to +3 D) mean focal lengths of 1 m down to 33 cm.",
      },
      confusion: {
        "A concave lens has negative power.": "A concave lens has negative power: P = 1/f with f < 0 (virtual focus) — a −2 D lens diverges rays as if from 50 cm behind it; the negative sign is the lens's character, not a bookkeeping choice.",
      },
    },
  },
  "class-12/physics/ray-optics/05-combination-of-lenses-and-mirrors": {
    KP: [
      "In contact: add powers — P = P₁ + P₂ (+4 D and −2 D make +2 D, f = 50 cm); separated lenses need the first's image as the second's object.",
    ],
    SWAP: {
      formulas: {
        "1/f = (μ−1)(1/R₁ − 1/R₂)": "Maker's formula role: 1/f = (μ − 1)(1/R₁ − 1/R₂) gives each lens's individual power; the combination then adds them (in contact) or chains them (separated) — design first, combine second.",
        "P = 1/f": "P = 1/f per lens: the combination's P is the sum for contact — +5 D and −2 D give +3 D, f = 33 cm; separated combinations need position tracking instead.",
        "n = sin((A+D)/2)/sin(A/2)": "Not this topic: the prism formula stays with prisms; lens combinations run on powers, separations and chained images.",
      },
      importantNotes: {
        "Sketch the intermediate image.": "Sketch the intermediate image: lens 1's image is lens 2's object — draw it, decide real-vs-virtual (before or after lens 2), and the second application of the lens equation writes itself; skipping the sketch is how sign errors enter.",
      },
      examShortTricks: {
        "In contact: add powers.": "In contact: add powers — P = P₁ + P₂ assumes thin lenses touching; a 1 cm separation on 20 cm focal lengths already shifts the answer by ~5 %, so 'in contact' is a physical claim, not just algebra.",
      },
      specialNotes: {
        "F in metres is 1/P.": "F in metres is 1/P: +3 D combination means F = 33 cm — the dioptre-to-length inversion again; state the combination's focal length in cm to keep it visible.",
      },
      confusion: {
        "A concave power is negative.": "A concave power is negative: adding a −2 D lens REDUCES the system's power — +5 D with −2 D is +3 D, longer focal length; negative lenses weaken, never strengthen, a converging combination.",
      },
    },
  },
  "class-12/physics/ray-optics/06-optical-instruments-microscope-and-telescope": {
    KP: [
      "Compound microscope: m = (L/f₀)(D/f_e) — objective forms a magnified real image inside the focal length of the eyepiece, which magnifies it again as a simple microscope; L is the tube length.",
    ],
    SWAP: {
      formulas: {
        "Microscope m ≈ (L/f_o)(D/f_e)": "Microscope magnification: m ≈ (L/f₀)(D/f_e) — f₀ = 5 mm, f_e = 25 mm, L = 160 mm, D = 250 mm gives m = 32 × 10 = 320; the two stages multiply, which is why the objective's tiny f dominates.",
      },
      examShortTricks: {
        "Telescope m = f_o/f_e.": "Telescope magnification: m = f₀/f_e in normal adjustment — f₀ = 1 m, f_e = 2 cm gives m = 50×; large objective diameter gathers light (resolving power), large f₀/f_e ratio magnifies — the two specifications answer different questions.",
      },
      universalFacts: {
        "Microscope m ≈ (L/f_o)(D/f_e)": "m ≈ (L/f₀)(D/f_e): the objective magnifies by tube length, the eyepiece by near point — both factors must exceed 1 for the instrument to net-magnify; the microscope's design keeps both f's small.",
      },
    },
  },
  "class-12/physics/ray-optics-12/01-mirrors-lenses": {
    SWAP: {
      importantNotes: {
        "Lens-maker's equation and power.": "Lens-maker's equation and power: 1/f = (μ − 1)(1/R₁ − 1/R₂) gives f, then P = 1/f in dioptres — μ = 1.5, equal 20 cm radii give f = 20 cm and P = +5 D; design, then rate.",
      },
      confusion: {
        "A positive lens is converging.": "A positive lens is converging: P > 0 ⇔ f > 0 ⇔ convex (thicker middle) — parallel rays meet at a real focus; negative power means concave and virtual focus, and the signs must stay consistent through every calculation.",
      },
    },
  },
  "class-12/physics/ray-optics-12/02-optical-instruments": {
    SWAP: {
      confusion: {
        "The simple microscope is one lens.": "The simple microscope is one lens: a magnifying glass (M = 1 + D/f near point, D/f relaxed); the COMPOUND microscope adds an objective — simple magnifies once, compound twice (m = (L/f₀)(D/f_e)); naming which instrument the question means is the first task.",
      },
    },
  },
  "class-12/physics/wave-optics/01-wavefront-and-huygens-principle": {
    KP: [
      "A point source gives spheres: wavefronts are spheres expanding at v — the locus of equal phase.",
      "A distant source gives planes: at large distance the sphere's curvature flattens — sunlight arrives as plane wavefronts, which is why aperture problems simplify.",
    ],
    SWAP: {
      examShortTricks: {
        "Ray perpendicular to wavefront.": "Ray perpendicular to wavefront: the ray marks the direction of energy transport, always normal to the constant-phase surface — drawing the normal converts every wavefront problem into a geometry problem.",
      },
      specialNotes: {
        "Wavelet radius = speed × time.": "Wavelet radius = speed × time: each point on a wavefront launches a secondary wavelet of radius vt in time t — the ENVELOPE of all wavelets is the new wavefront; in a new medium the wavelet radius uses v/n, which derives Snell's law geometrically.",
      },
      confusion: {
        "A wavefront is not a ray.": "A wavefront is not a ray: the wavefront is a surface of equal phase (spheres, planes); the ray is the perpendicular direction arrow — the wavefront tells WHERE the wave is, the ray tells WHERE IT GOES.",
      },
    },
  },
  "class-12/physics/wave-optics/02-interference-of-light-young-s-double-slit-experiment": {
    KP: [
      "One source feeds both slits: coherence — the two slits sample the SAME wavefront, so their phases stay locked; two independent lamps drift randomly and show no fringes.",
      "The centre is bright: path difference zero at the midline — constructive interference by symmetry; the zeroth order sits dead centre.",
      "Fringes are equally spaced: β = λD/d — equal-β ladder of bright and dark bands; blue light fringes tighter than red (λ smaller).",
    ],
    SWAP: {
      formulas: {
        "β = λD/d": "Fringe width: β = λD/d — λ = 600 nm, D = 2 m, d = 0.2 mm gives β = 6 mm; closer slits (smaller d) or a farther screen (bigger D) widen the fringes.",
        "a sinθ = mλ": "Wrong-slot formula: a sin θ = mλ is the single-slit DIFFRACTION condition; Young's interference uses d sin θ = mλ with d the slit SEPARATION — the two a's and d's are the topic's classic swap trap.",
        "r_m = √(mRλ)": "Newton's rings context: r_m = √(mRλ) is the ring radius for lens-on-plate interference; Young's double slit measures straight fringes with β = λD/d — different geometry, different formula.",
      },
      examShortTricks: {
        "Centre bright.": "Centre bright: zero path difference at the midline means constructive — the white-light fringe sits exactly there (all colours constructive at zero), the experimental landmark for setting up.",
        "Bigger d, smaller β.": "Bigger d, smaller β: β = λD/d — doubling the slit separation halves the fringe width; the inverse relation is why barely-separated slits make visible fringes and wide ones blur them out.",
      },
      specialNotes: {
        "Order m = 0 is the centre.": "Order m = 0 is the centre: the zeroth bright fringe sits at the midline, m = ±1 the first pair, and so on — counting orders from the centre locates any fringe at y = mβ.",
      },
      confusion: {
        "The centre is bright.": "The centre is bright: path difference zero → constructive — provided the reflections involved carry no extra π phase (Young's slits have none); a reflected-beam setup can INVERT this, which is why soap films show dark centres.",
        "β = λ D / d, not λ d / D.": "β = λD/d, not λd/D: the screen distance D sits in the NUMERATOR — a farther screen stretches the fringes; the inverted formula predicts fringes shrinking with distance, absurdly.",
        "Closer slits make wider fringes.": "Closer slits make wider fringes: d in the denominator — halve the separation, double β; the counter-intuitive direction is why the formula must be quoted, not intuited.",
        "Two lamps are not coherent.": "Two lamps are not coherent: independent sources drift in phase randomly (~10⁻⁸ s), washing the fringes out — Young's genius was deriving both beams from ONE wavefront; lasers made this trivial, candles made it impossible.",
      },
    },
  },
  "class-12/physics/wave-optics/03-diffraction-of-light-single-slit-diffraction": {
    KP: [
      "One slit spreads the light: diffraction bends rays through an aperture comparable to λ — geometric optics' sharp shadow blurs at the edges.",
      "The centre is bright and wide: the central maximum spans ±λ/a in angle — twice the width of every secondary maximum; the minima sit at a sin θ = mλ (m = ±1, ±2…).",
      "A grating makes sharp orders: N slits concentrate the same energy into N-times-narrower maxima — the spectroscope's resolving power.",
    ],
    SWAP: {
      formulas: {
        "β = λD/d": "Wrong-slot formula: β = λD/d is Young's fringe width; single-slit diffraction uses minima at a sin θ = mλ with a the SLIT WIDTH — the two topics' symbols collide deliberately in exams.",
        "a sinθ = mλ": "Single-slit minima: a sin θ = mλ, m = ±1, ±2… — a = 0.2 mm slit, λ = 600 nm gives first minima at sin θ = 3 × 10⁻³, θ ≈ 0.17°; the central maximum spans twice this angle.",
        "r_m = √(mRλ)": "Newton's rings context: r_m = √(mRλ) belongs to thin-film interference; the single-slit topic plots intensity against a sin θ = mλ minima.",
      },
      importantNotes: {
        "a is the width of one slit.": "a is the width of one slit: in a sin θ = mλ, a is the single aperture's width — NOT Young's d (separation); using d here computes a nonsense diffraction angle.",
      },
      examShortTricks: {
        "Small a, large θ.": "Small a, large θ: the spread is inverse to the aperture — halving the slit width doubles the diffraction angle; the reason narrow doorways 'leak' sound but wide walls do not.",
        "Grating: d sinθ = m λ.": "Grating: d sin θ = mλ with d the slit SPACING (here d means separation!) — 1,000 lines per mm gives d = 1 μm; first-order 600 nm light sits at sin θ = 0.6, θ = 37° — the grating equation, same shape as the single-slit minima but for MAXIMA.",
      },
      confusion: {
        "The single-slit centre is bright.": "The single-slit centre is bright: all secondary wavelets arrive IN PHASE at the centre (zero path difference) — the dark fringes are where the slit's wavelets cancel in pairs; the bright centre is the interference of the whole aperture with itself.",
      },
    },
  },
  "class-12/physics/wave-optics/04-polarization-brewster-s-law-and-polaroids": {
    KP: [
      "A Polaroid passes one direction: the transmission axis admits only the parallel E-component — unpolarised light emerges at half intensity, polarised light obeys Malus.",
    ],
    SWAP: {
      formulas: {
        "n = tan i_p": "Brewster's law: n = tan i_p — glass (n = 1.5) polarises reflected light at i_p = tan⁻¹(1.5) ≈ 57°; at this angle reflected and refracted rays are perpendicular, and the reflection is fully plane-polarised.",
        "Malus: I = I_0 cos^2 θ": "Malus's law: I = I₀cos²θ — polarised light through a polaroid at angle θ loses cos² of its intensity; crossed polaroids (θ = 90°) pass NOTHING, and 45° passes half.",
      },
      importantNotes: {
        "Use tan, not sin.": "Use tan, not sin: Brewster's law is n = tan i_p — the sine version belongs to Snell's law and the critical angle; the tangent is Brewster's signature and swapping them fails every polarisation numerical.",
        "Square the cosine in Malus.": "Square the cosine in Malus: I = I₀cos²θ — the square reflects amplitude-to-intensity conversion; cos θ (unsquared) is the AMPLITUDE transmission, cos²θ the intensity.",
      },
      examShortTricks: {
        "n = tan i_p.": "n = tan i_p: glass 1.5 → i_p = 57°; water 1.33 → 53° — polaroid sunglasses cut the horizontal glare off roads and lakes because that glare is Brewster-polarised.",
        "Crossed means dark.": "Crossed means dark: two polaroids at 90° pass zero — Malus's cos²90° = 0; rotate one and light returns as cos²θ — the demonstration that IS the law.",
      },
      specialNotes: {
        "i_p is often near 57° for glass.": "i_p ≈ 57° for glass (n = 1.5): tan⁻¹(1.5) = 56.3° — at this incidence the refracted ray at 33.7° makes 90° with the reflected; photographers' polarising filters rotate to this geometry.",
      },
      universalFacts: {
        "n = tan i_p": "n = tan i_p holds for every dielectric: the Brewster angle rises with n — diamond (2.42) polarises at 67.5°, water (1.33) at 53°; the refracted-and-reflected-perpendicular condition is the law's proof.",
        "Malus: I = I_0 cos^2 θ": "I = I₀cos²θ is intensity through an ANALYSER: the transmitted E-amplitude is E₀cos θ, and intensity goes as amplitude squared — the cos² that no amount of intuition substitutes for.",
      },
    },
  },
  "class-12/physics/wave-optics-12/01-huygens-principle": {
    SWAP: {
      importantNotes: {
        "Refraction from speed change.": "Huygens derives refraction from speed change: the wavelet radius is v₂t in the second medium while v₁t in the first — the envelope tilts, and the tilt angle obeys sin i/sin r = v₁/v₂ = n₂/n₁; Snell's law from pure geometry.",
      },
      confusion: {
        "Refractive index is c/v, not v/c.": "Refractive index is c/v, not v/c: n > 1 means light SLOWS in the medium (v = c/n) — glass n = 1.5 gives v = 2 × 10⁸ m/s; the inverted definition would put light faster than c in glass, which is both wrong and impossible.",
      },
    },
  },
  "class-12/physics/wave-optics-12/02-young-double-slit": {
    SWAP: {
      confusion: {
        "β = λ D / d, not λ d / D.": "β = λD/d, not λd/D: D (screen distance) in the numerator — a 2 m screen and 0.2 mm slits with 600 nm light give 6 mm fringes; the inverted formula would predict fringes shrinking as you step back, which no experiment shows.",
        "Closer slits make wider fringes.": "Closer slits make wider fringes: d in the denominator — the inverse relation surprises everyone once; quote β = λD/d and the direction is settled.",
        "Two lamps are not coherent.": "Two lamps are not coherent: independent sources have random, drifting phase — fringes need phase-locked beams, which is why Young split ONE wavefront in two; the laser postscript made coherence a switch, not a trick.",
      },
    },
  },
  "class-12/physics/wave-optics-12/03-diffraction-polarization": {
    SWAP: {
      importantNotes: {
        "Single-slit minima: a sinθ = nλ.": "Single-slit minima at a sin θ = nλ: a 0.2 mm slit and 600 nm light put the first dark edges at ±0.17° — the central bright band spans twice that; the width varies inversely with a.",
        "Brewster: tanθ_p = n.": "Brewster: tan θ_p = n — glass (1.5) polarises at 57°, water (1.33) at 53°; the reflected ray at these angles is fully plane-polarised and perpendicular to the refracted ray.",
      },
    },
  },
  "class-12/physics/modern-physics/01-photoelectric-effect-and-einstein-s-photoelectric-equation": {
    SWAP: {
      importantNotes: {
        "Einstein: hν = φ + KE_max.": "Einstein's equation: hν = φ + KE_max — photon energy splits into work function and maximum electron KE; 400 nm light (3.1 eV) on a 2 eV surface gives KE_max = 1.1 eV, and the stopping potential is 1.1 V.",
      },
    },
  },
  "class-12/physics/modern-physics/02-de-broglie-wavelength-and-matter-waves": {
    KP: [
      "Every particle has a wavelength: λ = h/p — not just electrons; a cricket ball's λ is 10⁻³⁴ m, why nobody diffracts one.",
    ],
    SWAP: {
      formulas: {
        "λ = h / p": "de Broglie wavelength: λ = h/p — an electron accelerated through 100 V has p = √(2meV) and λ = 0.123 nm, matching atomic spacings (hence diffraction); the same formula for a 0.15 kg ball at 40 m/s gives λ ≈ 10⁻³⁴ m — unobservable by 34 orders.",
      },
      examShortTricks: {
        "λ(Å) ≈ 12.27 / √V for electrons.": "λ(Å) ≈ 12.27/√V for electrons: 100 V → 1.23 Å, 10⁴ V → 0.12 Å — the shortcut every electron-diffraction numerical uses; the wavelength shrinks as voltage's square root.",
        "Big momentum, short wavelength.": "Big momentum, short wavelength: λ = h/p is inverse — the electron microscope's 100 kV electrons (λ = 0.004 nm) resolve atoms because their momentum dwarfs a light microscope photon's effective scale.",
      },
      specialNotes: {
        "h = 6.63 × 10^−34 J s.": "Planck's constant: h = 6.63 × 10⁻³⁴ J·s — the conversion factor between momentum and wavelength; 1 Å = 10⁻¹⁰ m is the natural wavelength unit for electrons at tens of volts.",
      },
      universalFacts: {
        "λ = h / p": "λ = h/p applies universally: light (photon p = h/λ), electrons, neutrons, molecules — the Davisson–Germer experiment confirmed it for electrons at 54 V with a 1.65 Å diffraction ring matching 12.27/√54.",
      },
    },
  },
  "class-12/physics/modern-physics/03-atom-bohr-s-model-and-hydrogen-spectrum": {
    KP: [
      "Angular momentum is n h/2π: Bohr's quantisation condition — mvr = nh/2π for n = 1, 2, 3…, which singles out the allowed orbits.",
      "A jump emits one photon: hν = E_high − E_low — the energy difference leaves as a single quantum; a 3→2 jump emits exactly 1.89 eV.",
      "Balmer jumps end on n = 2: the visible series (Hα 656 nm from 3→2, Hβ 486 nm from 4→2); Lyman ends on n = 1 and is ultraviolet.",
    ],
    SWAP: {
      practiceQuestions: {
        "Write E_n.": "Write E_n: E_n = −13.6/n² eV for hydrogen — E₁ = −13.6, E₂ = −3.4, E₃ = −1.51, E₄ = −0.85 eV; the levels crowd toward zero, and ionisation from the ground state costs exactly 13.6 eV.",
      },
      formulas: {
        "En(H) = −13.6 Z²/n² eV": "Bohr energies: E_n = −13.6Z²/n² eV — hydrogen's n = 2 level sits at −3.4 eV; for He⁺ (Z = 2) the same level quadruples to −13.6 eV, the Z² that makes hydrogenic ions punchy.",
        "hν = ΔE": "Photon energy: hν = ΔE — the 3→2 jump gives hν = −1.51 − (−3.4) = 1.89 eV → λ = 1240/1.89 ≈ 656 nm, the red Hα line; every spectral line is one such subtraction.",
        "λ = h/(mv) (de Broglie)": "Standing-wave condition: λ = h/mv = 2πr/n — the electron's wave fits a whole number of times around the orbit, which is the de Broglie RE-derivation of Bohr's mvr = nh/2π; the ad-hoc postulate becomes geometry.",
      },
      importantNotes: {
        "Name the two values of n.": "Name the two values of n: every spectral line is a TRANSITION — 'from n = 3 to n = 2' identifies Hα completely; a bare wavelength answer without both levels is half an answer.",
      },
      examShortTricks: {
        "Difference of levels.": "Difference of levels: hν = E_high − E_low — 1240/λ(nm) equals the energy difference in eV; the conversion constant 1240 eV·nm turns every level diagram into a wavelength in one division.",
      },
      specialNotes: {
        "E_2 = −3.40 eV and E_3 = −1.51 eV.": "E₂ = −3.40 eV, E₃ = −1.51 eV: their difference 1.89 eV is Hα at 656 nm — memorise these two levels and the Balmer α line is arithmetic.",
        "R is about 1.097 × 10^7 per metre.": "Rydberg constant: R ≈ 1.097 × 10⁷ m⁻¹ — 1/λ = R(1/n_f² − 1/n_i²); the Balmer Hα check: 1/λ = R(1/4 − 1/9) = 5R/36 → λ ≈ 656 nm, matching the photon-route answer.",
      },
      confusion: {
        "Balmer ends on n = 2, not n = 1.": "Balmer ends on n = 2, not n = 1: transitions TO n = 2 are visible (Balmer); transitions TO n = 1 are Lyman and ultraviolet — the final level names the series, and mixing them misplaces every line in the spectrum.",
        "The photon energy is a difference.": "The photon energy is a difference: hν = E_high − E_low, never a single level's energy — levels are negative (bound), and the emitted photon carries the gap; quoting '−1.51 eV photon' confuses a level with a transition.",
      },
    },
  },
  "class-12/physics/modern-physics/04-nucleus-binding-energy-nuclear-fission-and-fusion": {
    SWAP: {
      formulas: {
        "BE = Δm c²": "Binding energy: BE = Δm·c² — the mass defect (constituents minus nucleus) converted at 1 u → 931.5 MeV; He-4's 0.0304 u defect gives 28.3 MeV, 7.07 MeV per nucleon.",
        "N = N₀ e^(−λt)": "Decay law context: N = N₀e^(−λt) with t½ = ln2/λ — the instability side of nuclear physics; binding energy says WHY the nucleus holds, decay says HOW some of them let go.",
        "t_½ = ln2 / λ": "Half-life: t½ = ln2/λ ≈ 0.693/λ — carbon-14's 5,730 years sets the radiocarbon clock; the decay constant λ is the probability per nucleus per second.",
      },
      examShortTricks: {
        "MeV = 931 × defect in u.": "MeV = 931 × defect in u: a 0.2 u fission defect releases ~186 MeV — count the masses before and after the reaction, subtract, multiply; the 931.5 does the unit conversion.",
      },
      specialNotes: {
        "Iron is near the top of the curve.": "Iron is near the top of the curve: BE/A peaks at ~8.8 MeV for A ≈ 56 — fission (heavy → mid) and fusion (light → mid) both climb toward iron; the curve's shape IS why both processes release energy.",
      },
      confusion: {
        "1 u is 931 MeV, not 931 J.": "1 u is 931 MeV, not 931 J: 1 u × c² = 1.66 × 10⁻²⁷ × 9 × 10¹⁶ ≈ 1.49 × 10⁻¹⁰ J = 931.5 MeV — the conversion is to MeV; using 931 J overstates the energy by 10¹².",
      },
    },
  },
  "class-12/physics/modern-physics/05-semiconductors-intrinsic-and-extrinsic-p-n-junction-diode-transistor": {
    KP: [
      "Intrinsic means pure: Si with no dopants, n = p = n_i ≈ 1.5 × 10¹⁶ /m³ at room temperature — carriers only from thermal breaking of bonds.",
      "n-type electrons, p-type holes: Group 15 donors (P, As) add electrons; Group 13 acceptors (B, Al) add holes — the majority carrier's name labels the material.",
      "Forward bias conducts: p-side to + terminal collapses the depletion layer — the diode's exponential I–V with ~0.7 V knee for silicon.",
    ],
    SWAP: {
      formulas: {
        "F = qvB sinθ": "Not this topic: F = qvB sin θ is magnetic force; semiconductors run on band gaps (1.1 eV for Si), doping concentrations and the diode equation I = I₀(e^(eV/kT) − 1).",
        "ε = −N dΦ/dt": "Not this topic: ε = −N dΦ/dt is Faraday's law; the semiconductor chapter's formulas are np = n_i², the diode equation and β = I_C/I_B.",
        "F = BIL": "Not this topic: F = BIL is the current-wire force; semiconductor behaviour comes from carrier statistics and junction physics, not from magnetic forces.",
        "L = NΦ/I": "Not this topic: L = NΦ/I is inductance; the transistor's key ratios are β = I_C/I_B and α = I_C/I_E — know which chapter each formula serves.",
      },
      examShortTricks: {
        "Group 15: n. Group 13: p.": "Group 15: n-type. Group 13: p-type — pentavalent donors (P) give electrons; trivalent acceptors (B) give holes; the dopant's valence electrons relative to silicon's four decides the majority carrier.",
        "β = I_c / I_b.": "β = I_C/I_B: current gain ~50–200 for typical transistors — a 20 μA base current controls a 2 mA collector; the transistor is a current-controlled valve, and β is its gain setting.",
      },
      confusion: {
        "Forward bias is p positive.": "Forward bias is p positive: connecting + to the p-side shrinks the depletion layer and current flows exponentially; reverse bias widens it to a near-blocking state — the asymmetry IS the diode.",
        "β is I_c / I_b, not I_b / I_c.": "β is I_C/I_B, not I_B/I_C: collector over base, the gain ~100 — inverting it gives ~0.01, and every transistor numerical downstream inherits the flip; the emitter sits between: I_E = I_B + I_C.",
      },
    },
  },
  "class-12/physics/modern-physics/06-logic-gates-and-or-not-nand-nor": {
    KP: [
      "XOR gives 1 for unequal inputs: 00→0, 01→1, 10→1, 11→0 — the 'difference detector', built from two ANDs, an OR and a NOT.",
    ],
    SWAP: {
      importantNotes: {
        "NAND/NOR universality.": "NAND/NOR universality: every gate (AND, OR, NOT, XOR) can be built from NAND alone (or NOR alone) — NOT is NAND tied inputs, AND is NAND followed by NAND-as-NOT; the fact that makes NAND the chip industry's primitive.",
      },
    },
  },
  "class-12/physics/modern-physics-12/01-photoelectric-effect": {
    KP: [
      "Light arrives in photons: E = hν packets — one photon ejects one electron (if E > φ); intensity sets the RATE, frequency sets the KE.",
    ],
    SWAP: {
      formulas: {
        "K_max = hν − φ": "Einstein's equation: KE_max = hν − φ — 400 nm light (3.1 eV) on a 2 eV surface gives KE_max = 1.1 eV; below the threshold frequency (hν < φ) NO electrons emerge regardless of intensity.",
        "V_s = (h/e)(ν − ν₀)": "Stopping potential: eV_s = KE_max → V_s = (h/e)(ν − ν₀) — the V–ν plot is a straight line of slope h/e; Millikan's measurement of that slope gave the first accurate h.",
        "p = h/λ": "Photon momentum: p = h/λ — a 400 nm photon carries p = 1.66 × 10⁻²⁷ kg·m/s; light pressure and Compton scattering are this momentum in action.",
      },
      importantNotes: {
        "Einstein: hν = φ + KE_max.": "Einstein's photoelectric equation: hν = φ + KE_max — the photon's energy splits into escape cost and kinetic energy; the graph of KE_max vs ν is a line with slope h and x-intercept ν₀ = φ/h.",
      },
    },
  },
  "class-12/physics/modern-physics-12/03-bohr-atom": {
    SWAP: {
      importantNotes: {
        "E_n = −13.6/n² eV; radii ∝ n².": "Bohr's levels and radii: E_n = −13.6/n² eV with r_n = 0.529n² Å — n = 1 sits at −13.6 eV and 0.53 Å; the levels crowd toward zero while the orbits spread quadratically.",
      },
      confusion: {
        "Lyman is not the visible series.": "Lyman is not the visible series: Lyman ends on n = 1 and is ultraviolet; the VISIBLE series is Balmer (ending on n = 2) with Hα at 656 nm — naming the series by its FINAL level is the whole trick.",
      },
    },
  },
  "class-12/physics/modern-physics-12/04-nucleus-binding-energy-12": {
    SWAP: {
      confusion: {
        "1 u is 931 MeV, not 931 joules.": "1 u is 931 MeV, not 931 joules: Δm(u) × 931.5 gives MeV — He-4's 0.0304 u defect is 28.3 MeV; the joule equivalent is 4.5 × 10⁻¹² J, twelve orders smaller than '931 J'.",
      },
    },
  },
  "class-12/physics/modern-physics-12/06-logic-gates": {
    KP: [
      "NAND and NOR are universal: any logic function can be built from NAND alone (or NOR alone) — NOT is the gate with tied inputs, AND is NAND followed by inversion.",
    ],
    SWAP: {
      formulas: {
        "Derivation result for Logic Gates": "Boolean identities as 'derivations': A + A·B = A (absorption), A + Ā·B = A + B — verify by truth table: the first holds for all four input combinations; these identities are how circuits shrink before fabrication.",
      },
      importantNotes: {
        "NAND/NOR universality.": "NAND/NOR universality: NOT = NAND(A,A), AND = NOT(NAND(A,B)), OR = NAND(NOT A, NOT B) — three constructions prove every gate derivable; chip fabrication standardises on one primitive for exactly this reason.",
      },
      confusion: {
        "NOT has one input.": "NOT has one input: a single-input inverter (0→1, 1→0); an AND gate with both inputs tied is NOT an AND, it is a two-input NAND... it is an AND of A with itself (A·A = A), i.e. a buffer — tying inputs changes the gate's identity, and the truth table proves which.",
      },
    },
  },
  "class-12/physics/communication-systems/01-communication-elements": {
    SWAP: {
      importantNotes: {
        "Reasons for modulation.": "Reasons for modulation: (1) low-frequency audio will not radiate efficiently (antennas would need km-scale sizes); (2) baseband signals overlap and interfere — each station needs its own carrier band; (3) modulation lets multiplexing share one channel — three reasons, each sufficient alone.",
      },
      confusion: {
        "The channel is not the message.": "The channel is not the message: the message is the information (voice, data); the channel is the PATH (wire, fibre, free space) — a modulator prepares the message FOR the channel; confusing the two mixes the map with the road.",
      },
    },
  },
  "class-12/physics/communication-systems/01-elements-of-a-communication-system": {
    C: [
      "Transducer — converts one energy form to another at each end: microphone (sound → electrical) at transmission, loudspeaker (electrical → sound) at reception. Example: the microphone's diaphragm moves a coil in a field, generating a voltage that mirrors the sound pressure — the first conversion of every phone call.",
      "Modulated wave — the carrier carrying the message: the information rides on a high-frequency wave (AM on amplitude, FM on frequency) suitable for the channel. Example: a 1 MHz carrier modulated by 5 kHz audio carries the message efficiently where the raw audio could never radiate.",
      "Medium — the physical path: copper cable, optical fibre, or free space. Example: twisted pair for telephone, coaxial for cable TV, fibre for backbone internet, free space for broadcast — the medium's bandwidth sets the service's ceiling.",
      "Demodulator — extracts the message from the carrier at reception: a diode envelope-detector for AM, a discriminator for FM. Example: the AM detector's RC circuit follows the envelope and ignores the 1 MHz carrier, returning the 5 kHz audio to the amplifier.",
    ],
    KP: [
      "The medium may be cable or space: guided (twisted pair, coax, fibre) versus unguided (radio) — the channel's bandwidth and noise set what the system can carry.",
      "The destination is the user: the transducer chain ends at the loudspeaker or display — the whole system exists to reproduce the message there faithfully.",
    ],
    SWAP: {
      practiceQuestions: {
        "What is the medium?": "What is the medium? — the physical path the signal travels: twisted-pair copper (telephone), coaxial cable (TV), optical fibre (light pulses), or free space (radio waves); each medium's bandwidth and attenuation define its service.",
      },
      importantNotes: {
        "Name the transducer at each end.": "Name the transducer at each end: microphone (sound→electrical) at transmit, loudspeaker (electrical→sound) at receive — naming both closes the block diagram; an unnamed end leaves the system open.",
      },
      examShortTricks: {
        "Microphone in, loudspeaker out.": "Microphone in, loudspeaker out: the block diagram's two ends — transducer → modulator → (channel) → demodulator → transducer; sketch all five blocks and label the signal form between each.",
      },
      specialNotes: {
        "Fibre uses light as the carrier.": "Fibre uses light as the carrier: infrared pulses (~1550 nm) in glass fibre, modulated at GHz rates — total internal reflection keeps the light inside, and the fibre's enormous bandwidth carries the internet's backbone.",
      },
    },
  },
  "class-12/physics/communication-systems/02-modulation-amplitude-modulation-and-frequency-modulation": {
    SWAP: {
      importantNotes: {
        "AM vs FM characteristics.": "AM vs FM characteristics: AM varies the carrier's amplitude (simple, noise-prone — noise adds amplitude too, medium-wave bands); FM varies frequency (noise-resistant, constant amplitude, needs wider bandwidth ~200 kHz per channel) — the trade is simplicity versus fidelity.",
      },
    },
  },
  "class-12/physics/communication-systems/02-modulation": {
    KP: [
      "The message is low frequency: audio spans 20 Hz–20 kHz — too low to radiate efficiently from practical antennas.",
      "The carrier can be radiated: a high-frequency carrier (530 kHz–1.7 GHz) couples to an antenna of practical size (antenna ~ λ/4).",
      "AM varies the carrier amplitude: V_c(1 + m sin ω_m t) — the envelope IS the message; modulation index m = A_m/A_c must stay ≤ 1 or distortion sets in.",
    ],
    SWAP: {
      formulas: {
        "Application formula for Modulation": "Modulation index: m = A_m/A_c — the envelope's fractional swing; m = 0.5 means the carrier amplitude rises 50 % above and falls 50 % below its mean at the audio rate.",
        "Derivation result for Modulation": "AM spectrum result: the modulated wave contains the carrier ω_c plus sidebands ω_c ± ω_m — the message now occupies a BAND of width 2ω_m, which is why each AM station needs 10 kHz of spectrum.",
      },
      importantNotes: {
        "AM vs FM characteristics.": "AM vs FM: AM modulates amplitude (envelope carries the message, sidebands at ω_c ± ω_m, noise-prone); FM modulates frequency (noise-resistant, constant amplitude, ~200 kHz channels) — the broadcast bands split on exactly this choice.",
      },
    },
  },
  "class-12/physics/communication-systems/03-bandwidth-and-propagation-of-electromagnetic-waves": {
    KP: [
      "Ground waves follow the Earth: diffracting along the surface, useful below ~2 MHz (AM medium wave); the Earth's conductivity attenuates them gradually.",
    ],
    SWAP: {
      formulas: {
        "F = qvB sinθ": "Not this topic: F = qvB sin θ is magnetic force; propagation runs on ground-wave attenuation, sky-wave ionospheric reflection (critical frequency), space-wave line-of-sight d = √(2hR).",
        "ε = −N dΦ/dt": "Not this topic: ε = −N dΦ/dt is induction; the propagation chapter's formulas are the horizon distance √(2hR) and the bandwidth formulas for AM/FM channels.",
        "F = BIL": "Not this topic: F = BIL belongs to magnetic force on wires; here the working relations are d_horizon = √(2hR) and the service-band table (AM: ground wave; shortwave: sky; TV/f microwave: space).",
        "L = NΦ/I": "Not this topic: L = NΦ/I is inductance; this topic's key numbers are frequencies (AM 540–1700 kHz ground wave, SW 3–30 MHz sky wave, TV 30–300 MHz space wave).",
      },
      importantNotes: {
        "Match the service to the path.": "Match the service to the path: AM broadcast rides ground waves (below 2 MHz), shortwave bounces off the ionosphere (3–30 MHz sky wave), TV and microwave need line of sight (space wave, d = √(2hR)) — the frequency decides the propagation mode.",
      },
      examShortTricks: {
        "Ground, sky, space.": "Ground, sky, space: the three propagation modes in frequency order — ground (< 2 MHz, AM), sky (3–30 MHz, shortwave via ionosphere), space (VHF+, line of sight); classify the frequency and the mode follows.",
        "Higher antenna, farther horizon.": "Higher antenna, farther horizon: d = √(2hR) — a 100 m tower sees ~36 km; doubling h gains only √2 (41 %), the square-root law that limits TV towers and motivates satellites.",
      },
    },
  },
};

export const ALIASES = {
  "class-11/physics/solids/01-energy-bands": "class-11/physics/solids/01-energy-bands-in-solids",
};
