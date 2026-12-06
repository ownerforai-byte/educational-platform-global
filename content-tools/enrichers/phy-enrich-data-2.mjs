// Physics enrichment — vectors, dynamics, work-energy, circular motion, elasticity, gravitation.

export const RECORDS = {
  "class-11/physics/vectors/01-scalars-and-vectors": {
    SWAP: {
      importantNotes: {
        "R = √(A² + B² + 2AB cosθ).": "Parallelogram resultant: R = √(A² + B² + 2AB cos θ) — 3 N and 4 N at 90° give exactly 5 N; at 0° they give 7 N and at 180° they give 1 N, the whole range the formula spans.",
      },
    },
  },
  "class-11/physics/vectors/01-triangle-parallelogram-polygon-laws": {
    KP: [
      "Triangle law: two vectors drawn head-to-tail give the resultant as the closing side — 3 N east then 4 N north closes with 5 N at 53°; the order of drawing does not matter.",
      "Parallelogram law: two vectors from one point form adjacent sides; the diagonal is R = √(A² + B² + 2AB cos θ), spanning 7 N (θ = 0°) to 1 N (θ = 180°) for 3 and 4 N.",
      "Polygon law: for many vectors, head-to-tail chains close with the resultant — or, if the polygon CLOSES itself, the resultant is zero and the body is in equilibrium.",
      "Scalar product A·B = AB cos θ gives a scalar (work = F·d); vector product A×B = AB sin θ n̂ gives a vector perpendicular to both (torque, magnetic force) with direction by the right-hand rule.",
    ],
    SWAP: {
      formulas: {
        "Bounds: $|P - Q| \\le R \\le P + Q$": "Resultant bounds: |P − Q| ≤ R ≤ P + Q — two 5 N forces give anything from 0 to 10 N depending on the angle; any claimed resultant outside this range is wrong before calculation.",
        "Equilibrant: $\\vec{E} = -\\vec{R}$": "Equilibrant: E = −R, equal and opposite to the resultant — 5 N at 53° north of east is balanced by 5 N at 53° south of west; the equilibrant is what a third force must supply to hold equilibrium.",
        "a·b = a₁b₁+a₂b₂+a₃b₃": "Dot product in components: a·b = a₁b₁ + a₂b₂ + a₃b₃ — for â·b̂ it equals cos θ directly, the fastest way to get the angle between two vectors.",
        "|a×b| = |a||b|sinθ": "Cross product magnitude: |a×b| = ab sin θ — maximum for perpendicular vectors (torque with force perpendicular to the arm) and zero for parallel ones (force along the arm does no turning).",
        "|a| = √(a²+b²+c²)": "Vector magnitude: |a| = √(a² + b² + c²) — a 3-4-5 component set gives magnitude 5; check components and magnitude agree before squaring anything bigger.",
      },
      importantNotes: {
        "R = √(A² + B² + 2AB cosθ).": "Parallelogram formula R = √(A² + B² + 2AB cos θ) — cos θ with the INCLUDED angle; using the angle from one vector to the other's opposite (supplement) flips the sign of the 2AB term, the classic slip.",
      },
    },
  },
  "class-11/physics/vectors/02-addition-of-vectors-same-and-opposite-directions--2": {
    C: [
      "Head-to-tail addition — draw the first vector, start the second where the first ends; the closing side from start to finish is the resultant. Example: 3 N east then 4 N north closes with 5 N at 53° north of east — order of drawing is irrelevant.",
      "Same-direction addition — parallel vectors add arithmetically: R = P + Q. Example: 5 N and 3 N both east give 8 N east; their magnitudes simply sum because cos 0° = 1.",
      "Opposite-direction addition — anti-parallel vectors subtract: R = |P − Q|, pointing the way of the larger. Example: 5 N east and 3 N west give 2 N east; the smaller one partially cancels, never reverses, the larger.",
      "Zero resultant — equal magnitudes at 180° cancel exactly: P = Q anti-parallel gives R = 0. Example: two 5 N forces pulling opposite ends of a rope in a tug-of-war leave the rope's centre motionless — equilibrium is a zero vector, not 'no forces'.",
    ],
    T: [
      "Show all three cases for 5 N and 3 N: same direction → 8 N; opposite → 2 N; perpendicular → √(25+9) ≈ 5.83 N — then state the general bounds 2 N ≤ R ≤ 8 N.",
    ],
    KP: [
      "Vectors add head to tail: draw, chain, close — the resultant runs from the very first tail to the very last head.",
      "Convert units before substituting: if one force is in kgf and the other in newtons, convert first (1 kgf ≈ 9.8 N) or the resultant is meaningless.",
      "Quote the unit with the result: 'R = 5 N at 53° north of east' — magnitude, unit and direction; the direction is the part scalars never need and vectors always do.",
    ],
    SWAP: {
      formulas: {
        "Same direction: R = P + Q": "Same direction: R = P + Q (θ = 0°, cos θ = 1) — 5 N and 3 N east give 8 N east; the parallelogram formula degenerates to plain addition.",
        "Opposite direction: R = |P − Q|": "Opposite direction: R = |P − Q| (θ = 180°, cos θ = −1) — 5 N east and 3 N west give 2 N east; the resultant points with the larger vector.",
      },
      examShortTricks: {
        "θ = 0: add. θ = 180: subtract.": "θ = 0°: add magnitudes. θ = 180°: subtract them. Everything between uses R = √(P² + Q² + 2PQ cos θ) — the two special angles bracket every possible resultant.",
      },
      universalFacts: {
        "Same direction: R = P + Q": "Same direction: R = P + Q is the maximum possible resultant — no arrangement of the two vectors can ever exceed this.",
        "Opposite direction: R = |P − Q|": "Opposite direction: R = |P − Q| is the minimum possible resultant — the bounds |P − Q| ≤ R ≤ P + Q hold for every angle between.",
      },
    },
  },
  "class-11/physics/vectors/03-scalar-vector-products": {
    SWAP: {
      formulas: {
        "Bounds: $|P - Q| \\le R \\le P + Q$": "Resultant bounds: |P − Q| ≤ R ≤ P + Q — 5 N and 3 N give 2 to 8 N; the bounds come straight from cos θ = ±1.",
        "Equilibrant: $\\vec{E} = -\\vec{R}$": "Equilibrant: E = −R — if two forces give 5 N at 53°, a third force of 5 N at 233° holds equilibrium; the equilibrant is the missing force.",
      },
    },
  },
  "class-11/physics/vectors/04-law-of-parallelogram-of-vectors": {
    SWAP: {
      importantNotes: {
        "R = √(A² + B² + 2AB cosθ).": "Parallelogram law: R = √(A² + B² + 2AB cos θ) with the included angle — 3 N and 4 N at 90° give 5 N; the diagonal's direction is tan⁻¹(Q sin θ/(P + Q cos θ)) off the P axis.",
      },
    },
  },
  "class-11/physics/vectors/06-resolution-of-a-vector--2": {
    C: [
      "Resolution into perpendicular components — Fₓ = F cos θ, F_y = F sin θ, with θ measured from the x-axis; the components REPLAC the vector, they are not added to it. Example: 10 N at 30° is 8.66 N horizontal + 5 N vertical — two scalars that together behave exactly like the one vector.",
      "Component along the adjacent axis uses cos — the projection onto the axis the angle is measured FROM. Example: 10 N at 60° from the y-axis has y-component 10 cos 60° = 5 N; using sin here is the classic half-marks error.",
      "Reconstruction and quadrant signs — F = √(Fₓ² + F_y²), and the SIGNS of the components locate the quadrant. Example: (−8.66, +5) is a vector in the second quadrant at 150°, not 30°; negative x means 'west', and the angle must reflect it.",
    ],
    T: [
      "Resolve a 50 N force at 37° above the horizontal into components — Fₓ = 50 cos 37° ≈ 40 N, F_y = 50 sin 37° ≈ 30 N — then verify √(40² + 30²) = 50 N and state which trig function pairs with which axis.",
    ],
    KP: [
      "cos for the adjacent axis, sin for the other: θ measured from x gives Fₓ = F cos θ and F_y = F sin θ — mispairing them swaps the components and every downstream answer.",
      "Convert units before substituting: degrees vs radians matters only in calculators, but newtons vs kgf matters everywhere — settle the unit first.",
      "Quote the unit with the result: 'Fₓ = 40 N, F_y = 30 N' — both components carry the unit; the vector's own unit transfers to each component.",
    ],
    SWAP: {
      formulas: {
        "F_x = F cosθ": "Fₓ = F cos θ: the component along the axis the angle is measured FROM — 50 N at 37° from horizontal gives 40 N horizontal.",
        "F_y = F sinθ": "F_y = F sin θ: the component perpendicular to the reference axis — 50 N at 37° gives 30 N vertical; 3-4-5 triangle geometry hides in every resolution.",
        "F = sqrt(F_x^2 + F_y^2)": "Reconstruction: F = √(Fₓ² + F_y²) — √(40² + 30²) = 50 N; if the check fails, a component was computed with the wrong trig function.",
      },
      importantNotes: {
        "Say which axis θ is measured from.": "Say which axis θ is measured from: '50 N at 37°' is ambiguous until you write 'from the horizontal' — the same 37° from vertical gives completely different components.",
      },
      examShortTricks: {
        "Adjacent: cos. Opposite: sin.": "Adjacent: cos. Opposite: sin. — the trig functions attach to GEOMETRY, not to x or y; measure the angle from a vertical wall and the roles swap.",
        "Signs come from the quadrant.": "Signs come from the quadrant: a vector pointing up-left has Fₓ < 0 and F_y > 0 — resolve magnitudes first, attach signs second, and the resultant recombination works itself out.",
      },
      universalFacts: {
        "F_x = F cosθ": "Fₓ = F cos θ is a projection: the shadow the vector casts on the axis — cos 90° = 0 means a perpendicular vector casts no component at all.",
        "F_y = F sinθ": "F_y = F sin θ is the complementary projection: sin 0° = 0 means a vector along the x-axis has no y-part — the two projections together always reconstruct the vector.",
      },
    },
  },
  "class-11/physics/vectors/07-resolution-of-vectors-finding-components--2": {
    C: [
      "Resolving several vectors — resolve EVERY vector into components before adding anything: no exceptions, no shortcuts. Example: 10 N at 30° + 10 N at 120° → (8.66, 5) + (−5, 8.66) = (3.66, 13.66), not '10 + 10 = 20 N'.",
      "Adding x-components and y-components — Rₓ = ΣF cos θ, R_y = ΣF sin θ, each with its own sign from the quadrant. Example: the two vectors above give Rₓ = 3.66 N, R_y = 13.66 N; opposite-pointing contributions subtract automatically once signs are attached.",
      "Resultant and angle — R = √(Rₓ² + R_y²), θ = tan⁻¹(R_y/Rₓ) with the quadrant taken from the SIGNS. Example: √(3.66² + 13.66²) ≈ 14.1 N at 75°; tan⁻¹ of a negative ratio must be corrected into the correct quadrant, not read blindly off the calculator.",
    ],
    T: [
      "Add 10 N at 30° and 10 N at 120° by components: Rₓ = 8.66 − 5 = 3.66 N, R_y = 5 + 8.66 = 13.66 N, R ≈ 14.1 N at 75° — then verify the answer lies between the bounds 0 and 20 N.",
    ],
    KP: [
      "Resolve every vector before adding: mixing a 30° vector's full magnitude with another's component is the commonest route to a wrong resultant.",
      "Add the x-components and the y-components separately — opposite directions cancel through the signs, never through extra reasoning.",
      "Then find R and the angle: R = √(Rₓ² + R_y²) and θ = tan⁻¹(R_y/Rₓ), corrected into the quadrant the signs demand.",
    ],
    SWAP: {
      formulas: {
        "R_x = Σ F cosθ": "Rₓ = ΣF cos θ: sum of every x-component with signs — east-positive, west-negative; the sum is the resultant's x-component, nothing more.",
        "R_y = Σ F sinθ": "R_y = ΣF sin θ: sum of every y-component — north-positive, south-negative; a vector pointing south contributes a negative sin term automatically.",
        "R = sqrt(R_x^2 + R_y^2)": "R = √(Rₓ² + R_y²): the Pythagorean recombination — 3.66 and 13.66 give 14.1 N; the magnitude never depends on the order of addition, which is the point of components.",
      },
      examShortTricks: {
        "Signs first, then Pythagoras.": "Signs first, then Pythagoras: attach ± to every component from its quadrant, add algebraically, and only then square and add — a sign lost at the start is invisible at the end.",
      },
      universalFacts: {
        "R_x = Σ F cosθ": "Rₓ = ΣF cos θ holds for any number of vectors, in any order — addition of components is commutative where direct vector addition is error-prone.",
        "R_y = Σ F sinθ": "R_y = ΣF sin θ completes the pair: together with Rₓ it fully determines the resultant — two scalars encode everything a vector addition knows.",
      },
    },
  },
  "class-11/physics/vectors/08-types-of-vectors--2": {
    C: [
      "Zero vector — magnitude zero, arbitrary direction: adding it changes nothing. Example: two 5 N forces at 180° sum to the zero vector; the object's acceleration is zero even though forces act.",
      "Unit vector — magnitude 1, pure direction: â = A/|A|; î, ĵ, k̂ mark the axes. Example: writing F = 10(0.6î + 0.8ĵ) N separates 'how much' (10) from 'which way' (0.6, 0.8) — components and direction in one line.",
      "Equal and negative vectors — equal vectors share magnitude AND direction (parallel, same sense); the negative vector reverses the sense only. Example: the reaction to a 10 N downward push is 10 N upward — equal magnitude, negative vector.",
      "Position vector — from the origin to the point: r = xî + yĵ + zk̂; displacement is the DIFFERENCE of position vectors. Example: from (1, 2) to (4, 6) is Δr = 3î + 4ĵ, magnitude 5 — the path travelled may be longer, but the displacement is the straight 5.",
    ],
    T: [
      "Contrast the four vector types in a table: zero (|A| = 0), unit (|A| = 1), negative (same magnitude, reversed direction), position (origin-to-point) — with one concrete example each.",
    ],
    KP: [
      "A unit vector has magnitude 1 and carries only direction: â = A/|A| — 10 N at 53° is 10 × (0.6î + 0.8ĵ); the hat notation strips the magnitude for pure direction.",
      "Convert units before substituting: position vectors in cm and displacement in m must be reconciled before subtracting — (400, 300) cm is (4, 3) m.",
      "Quote the unit with the result: unit vectors carry no unit (they are pure direction), but any vector built from them inherits the physical unit — F = 10(0.6î + 0.8ĵ) N.",
    ],
    SWAP: {
      formulas: {
        "Unit vector â = A / |A|": "Unit vector: â = A/|A| — a 5 N force along 3î + 4ĵ direction is F = 5(0.6î + 0.8ĵ) = 3î + 4ĵ N; dividing by the magnitude costs nothing physical and buys pure direction.",
      },
      importantNotes: {
        "Types of Vectors is based on fundamental principles.": "Vector types rest on two fundamentals: magnitude (zero, unit, equal) and direction (parallel, anti-parallel, negative) — every 'type' is a statement about one or both, which is why the definitions overlap by design.",
      },
      universalFacts: {
        "Unit vector â = A / |A|": "â = A/|A| always has magnitude exactly 1: dividing a vector by its own length is the only normalisation that guarantees it — the identity behind every direction cosine.",
      },
    },
  },
  "class-11/physics/vectors/08-types-of-vectors": {
    SWAP: {
      importantNotes: {
        "R = √(A² + B² + 2AB cosθ).": "Parallelogram resultant: R = √(A² + B² + 2AB cos θ) — for unit vectors the formula reduces to 2 cos(θ/2), since |A| = |B| = 1.",
      },
    },
  },
  "class-11/physics/vectors/11-multiplication-of-vectors-vector-cross-product": {
    KP: [
      "Dot product A·B = AB cos θ is a scalar: work W = F·d, power P = F·v — it measures how much of one vector lies along the other.",
      "Cross product A×B = AB sin θ n̂ is a vector perpendicular to both, direction by the right-hand rule: torque τ = r×F, magnetic force F = qv×B.",
      "Component forms: A·B = AₓBₓ + A_yB_y + A_zB_z; the cross product's components come from the 3×3 determinant — î(aybz − azby) − ĵ(axbz − azbx) + k̂(axby − aybx).",
    ],
    SWAP: {
      formulas: {
        "a·b = a₁b₁+a₂b₂+a₃b₃": "Dot in components: a·b = a₁b₁ + a₂b₂ + a₃b₃ — (2,3,1)·(1,0,4) = 2 + 0 + 4 = 6; zero result means perpendicular vectors.",
        "|a×b| = |a||b|sinθ": "Cross magnitude: |a×b| = ab sin θ — area of the parallelogram the two vectors span; a×a = 0 because sin 0° = 0 (no parallelogram, no area).",
        "|a| = √(a²+b²+c²)": "Magnitude check: |a| = √(a² + b² + c²) — needed before any unit vector or cross product; (2,3,6) has magnitude 7 exactly.",
      },
    },
  },
  "class-11/physics/dynamics/01-newtons-laws-of-motion": {
    C: [
      "Newton's first law (inertia) — a body stays at rest or in uniform motion unless a net force acts; it holds only in inertial frames. Example: passengers lurch forward when a bus brakes — their bodies obey inertia while the bus does not.",
      "Newton's second law — F_net = ma, the net force of ALL forces on ONE body. Example: a 2 kg mass under 10 N forward and 4 N friction accelerates at (10 − 4)/2 = 3 m/s² — never 5 m/s², because F_net, not F, enters the law.",
      "Newton's third law — action and reaction are equal, opposite and act on TWO DIFFERENT bodies, so they never cancel on one body. Example: the 700 N you exert on the floor is matched by 700 N up on you — the pair acts on different objects, which is why you can still accelerate.",
      "Free-body diagram — draw ONE body, all forces ON it, nothing else; every dynamics solution starts here. Example: a block on an incline shows mg downward, N perpendicular to the surface, friction up the slope — three arrows, one body, and the equations write themselves.",
    ],
    KP: [
      "Second law: F_net = ma — the SUM of all forces, vector-summed, drives the acceleration; one force alone rarely does.",
      "Draw forces on one body only: the free-body diagram excludes forces the body exerts on other objects — third-law partners belong to somebody else's diagram.",
      "Convert units before substituting: mass in grams (500 g = 0.5 kg) and forces in kgf (1 kgf = 9.8 N) must reach SI before F = ma is applied.",
      "Quote the unit with the result: 'a = 3 m/s² up the incline' — the direction statement is part of a vector answer, the unit is part of any answer.",
    ],
    SWAP: {
      formulas: {
        "F = ma": "F = ma: net force equals mass times acceleration — 2 kg under 6 N net accelerates at 3 m/s²; the 'net' is the whole point of the equation.",
        "W = mg": "W = mg: weight is a force, not a mass — a 60 kg person weighs 60 × 9.8 = 588 N; on the Moon (g = 1.6) the same person weighs 96 N with unchanged mass.",
        "a = F_net / m": "a = F_net/m: acceleration is inversely proportional to mass for a fixed net force — double the load and the same engine gives half the acceleration.",
      },
      examShortTricks: {
        "F_net, not one force, equals ma.": "F_net, not one force, equals ma: sum the free-body diagram first — 10 N forward minus 4 N friction is what accelerates, and forgetting the 4 N doubles the answer's error.",
        "Third-law pairs are on two bodies.": "Third-law pairs act on two different bodies: they never appear together in one free-body diagram and can never cancel each other on a single object — the commonest conceptual trap in the chapter.",
      },
      universalFacts: {
        "F = ma": "F = ma defines the unit: 1 N is the force that gives 1 kg an acceleration of 1 m/s² — the equation is also the newton's birth certificate.",
        "W = mg": "W = mg makes weight frame-independent only in inertial frames: in a lift accelerating up at a, the floor pushes N = m(g + a) — the 'heavier' feeling is real N, unchanged g.",
      },
    },
  },
  "class-11/physics/dynamics/02-momentum-impulse-and-conservation": {
    C: [
      "Momentum p = mv — mass in motion, a vector; direction decides the sign. Example: a 0.16 kg cricket ball at 30 m/s carries 4.8 kg·m/s; a 1,200 kg car at 20 m/s carries 24,000 — momentum compares 'how hard to stop', not speed.",
      "Impulse J = FΔt = Δp — force multiplied by its duration equals the momentum change. Example: a cricketer pulling the hands back extends Δt from 0.01 s to 0.05 s, cutting the average force fivefold for the same Δp — padding is impulse management.",
      "Conservation of momentum — in an isolated system (no net external force), total momentum stays constant: m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂. Example: a 60 kg skater at 2 m/s throws a 2 kg ball forward at 8 m/s: 120 = 2×8 + 58v → v = 1.8 m/s backwards; the system's total never changed.",
      "Inelastic collision — kinetic energy is NOT conserved (some becomes heat, sound, deformation), but momentum still is. Example: two 2 kg lumps at 3 and −1 m/s sticking together: 4 = 4v → v = 1 m/s, while KE falls from 10 J to 2 J — 8 J lost, momentum intact.",
    ],
    KP: [
      "Momentum is mass times velocity, a vector: p = mv with the sign from the direction — +4.8 kg·m/s east is not −4.8 kg·m/s west even though the magnitudes match.",
      "Direction decides the sign: head-on collisions need a sign convention stated up front — rightward positive is the usual choice, then every velocity enters with its sign.",
      "Convert units before substituting: grams to kilograms (200 g ball = 0.2 kg) and km/h to m/s (36 km/h = 10 m/s) before p = mv or the conservation sum is wrong by orders of magnitude.",
      "Quote the unit with the result: 'p = 4.8 kg·m/s eastward' — momentum's unit is kg·m/s, and the direction rides with it in every collision answer.",
    ],
    SWAP: {
      formulas: {
        "p = mv": "p = mv: momentum is mass times velocity, a vector — 0.2 kg at 10 m/s gives 2 kg·m/s; the same magnitude moving the other way is a different momentum.",
        "Impulse = F Δt = Δp": "Impulse J = FΔt = Δp: force times its duration equals momentum change — 50 N for 0.2 s changes momentum by 10 kg·m/s, however the force was distributed in time.",
        "m1 u1 + m2 u2 = m1 v1 + m2 v2": "Conservation of momentum: m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂ — a 2 kg trolley at 3 m/s hitting a stationary 1 kg trolley and locking: 6 = 3v → v = 2 m/s; energy dropped, momentum did not.",
      },
      universalFacts: {
        "p = mv": "p = mv is the quantity Newton's second law actually regulates: F = dp/dt — the familiar F = ma is its constant-mass special case.",
        "Impulse = F Δt = Δp": "Impulse J = ∫F dt = Δp is the area under the force–time graph — a sharp spike and a long plateau with equal areas give identical momentum changes.",
      },
    },
  },
  "class-11/physics/dynamics/02-conservation-linear-momentum": {
    SWAP: {
      examShortTricks: {
        "Trick 2: Recoil: $V = -mv/M$.": "Recoil: V = −mv/M — a 5 kg rifle firing a 0.02 kg bullet at 300 m/s kicks back at −1.2 m/s; the minus sign is the physics (opposite direction), not a typo.",
      },
    },
  },
  "class-11/physics/dynamics/04-moment-torque-and-equilibrium": {
    SWAP: {
      importantNotes: {
        "Equilibrium: ΣF = 0, Στ = 0.": "Equilibrium needs BOTH conditions: ΣF = 0 (no translation) and Στ = 0 about ANY axis (no rotation) — a metre rule balanced at its centre satisfies both; balanced at one end with one weight, it satisfies neither and rotates.",
      },
    },
  },
  "class-11/physics/dynamics/05-solid-friction": {
    KP: [
      "Angle of repose: the incline angle at which a block just slides, μ = tan θ_r — for μ = 0.5 the critical angle is 26.6°; tip a book slowly and the slide angle reads μ directly.",
    ],
    SWAP: {
      examShortTricks: {
        "\"Just slides → μ = tan θ.\"": "Just slides → μ = tan θ: at the sliding angle, mg sin θ = μmg cos θ, so the masses cancel — μ = tan θ independent of the block's weight; a heavier block slides at the SAME angle.",
      },
    },
  },
  "class-11/physics/dynamics/05-solid-friction-laws-of-solid-friction-and-their-verifications": {
    SWAP: {
      formulas: {
        "Kinetic friction: $f_k = \\mu_k N$": "Kinetic friction: f_k = μ_k N, proportional to the NORMAL force and independent of contact area — dragging the same block on a different face changes nothing, doubling the load doubles the friction.",
      },
      examShortTricks: {
        "f ∝ N → plot f vs N → slope = μ.": "f ∝ N → plot f vs N → slope = μ: load the block with known weights, plot friction against normal force, and the straight line's gradient is μ_k — the verification experiment in one sentence.",
      },
    },
  },
  "class-11/physics/elasticity/01-hooke-law-force-constant": {
    SWAP: {
      formulas: {
        "Hooke's law: F = kx": "Hooke's law: F = kx — restoring force proportional to extension; a spring stretching 2 cm under 4 N has k = 200 N/m, and doubling the load doubles the extension (until the elastic limit).",
        "Series springs: 1/k = 1/k₁ + 1/k₂": "Series springs: 1/k = 1/k₁ + 1/k₂ — two 200 N/m springs in series act as one 100 N/m spring (softer); the same force passes through both and the extensions add.",
        "Parallel springs: k = k₁ + k₂": "Parallel springs: k = k₁ + k₂ — two 200 N/m springs side by side act as one 400 N/m spring (stiffer); both stretch by the same amount and the forces add.",
      },
    },
  },
  "class-11/physics/elasticity/02-stress-strain-elasticity-and-plasticity": {
    SWAP: {
      formulas: {
        "Stress: σ = F/A (N/m² or Pa)": "Stress: σ = F/A in N/m² (pascal) — a 100 N load on a 1 mm² wire gives 10⁸ Pa; stress is the force normalised by area, which is why thin wires snap first.",
      },
    },
  },
  "class-11/physics/elasticity/03-elastic-modulus-young-bulk-shear": {
    SWAP: {
      formulas: {
        "Bulk modulus: B = −P/(ΔV/V)": "Bulk modulus: B = −P/(ΔV/V) — resistance to uniform compression; water's B ≈ 2.2 × 10⁹ Pa means 1 atm pressure shrinks water by only ~0.005 %, why hydraulics work.",
        "Shear modulus: G = (F/A)/θ = τ/θ": "Shear modulus: G = τ/θ — resistance to shape change at constant volume; a book pushed sideways on a table shears by angle θ = τ/G, and G < B always (solids resist compression better than sliding).",
      },
    },
  },
  "class-11/physics/elasticity/03-elastic-modulus": {
    SWAP: {
      formulas: {
        "Bulk modulus: B = −P/(ΔV/V)": "Bulk modulus B = −P/(ΔV/V): gases have tiny B (compressible), liquids large B, solids largest — the modulus hierarchy mirrors compressibility, its exact inverse.",
        "Shear modulus: G = (F/A)/θ = τ/θ": "Shear modulus G = τ/θ: it vanishes for liquids (no shape resistance) — a fluid cannot support shear, which is the formal definition of a fluid.",
      },
    },
  },
  "class-11/physics/elasticity/04-poisson-ratio": {
    SWAP: {
      formulas: {
        "σ from E and B: σ = (3B − E)/(6B)": "Poisson ratio from E and B: σ = (3B − E)/(6B) — steel's E ≈ 2 × 10¹¹ and B ≈ 1.6 × 10¹¹ give σ ≈ 0.28, matching measured values; the moduli are not independent.",
        "σ from E and G: σ = E/(2G) − 1": "Poisson ratio from E and G: σ = E/(2G) − 1 — E = 3G for σ = 1/6 (the incompressible ideal is σ = 0.5, where E = 3G/2); knowing any two moduli gives the third.",
      },
      examShortTricks: {
        "From E and B: σ = (3B − E)/(6B).": "From E and B: σ = (3B − E)/(6B) — sanity range 0 ≤ σ ≤ 0.5; an answer outside it means one of the moduli was misread, since no material stretches while thinning outward.",
      },
    },
  },
  "class-11/physics/circular-motion/01-angular-displacement-velocity": {
    SWAP: {
      examShortTricks: {
        "\"Diameter given? Halve it first.\"": "Diameter given? Halve it first: v = ωr uses RADIUS — a wheel of diameter 0.8 m at 10 rad/s has rim speed 4 m/s, not 8; the r in every circular formula is a radius.",
      },
    },
  },
  "class-11/physics/circular-motion/03-conical-pendulum": {
    KP: [
      "Conical pendulum period T = 2π√(L cos θ/g) — the period depends on the vertical component of the string length; a 1 m string at 30° swings with T ≈ 1.9 s regardless of bob mass.",
    ],
  },
  "class-11/physics/circular-motion/04-conical-pendulum": {
    SWAP: {
      importantNotes: {
        "F_c = mv²/r from real forces.": "F_c = mv²/r comes from REAL forces, never appears free: the horizontal component of string tension supplies it — T sin θ = mv²/r with T cos θ = mg, and dividing gives tan θ = v²/rg.",
        "Conical pendulum: tanθ = v²/rg.": "Conical pendulum: tan θ = v²/rg — steeper angle for faster whirl; with r = L sin θ, the period T = 2π√(L cos θ/g) follows, and the bob's mass cancels out of every equation.",
      },
    },
  },
  "class-11/physics/circular-motion/04-vertical-circle": {
    SWAP: {
      formulas: {
        "Tension at top: T_top = mv²/r − mg": "Tension at the top: T_top = mv²/r − mg — both tension and weight point to the centre there; T_top = 0 at the minimum speed v = √(gr) ≈ 3.1 m/s for a 1 m string, below which the string goes slack.",
      },
    },
  },
  "class-11/physics/gravitation/01-newton-law-gravitation": {
    SWAP: {
      formulas: {
        "Orbital velocity: v = √(GM/r)": "Orbital velocity: v = √(GM/r) — for a low Earth orbit (r ≈ R), v = √(gR) ≈ 7.9 km/s; halving the orbital radius raises the speed only √2-fold, not twofold.",
        "Orbital period: T = 2π√(r³/GM)": "Orbital period: T = 2π√(r³/GM) — Kepler's third law in disguise: T² ∝ r³; the Moon's r is 60 Earth radii, so its period is 60^1.5 ≈ 465× our 84-minute low-orbit period.",
        "g at height h: g' = g(R/(R+h))²": "g at altitude: g' = g(R/(R+h))² — at h = R (two radii from centre), g' = g/4 = 2.45 m/s²; the inverse-square law in its altitude form.",
      },
      examShortTricks: {
        "To find Earth's mass: M = gR²/G.": "Earth's mass from surface gravity: M = gR²/G — plug g = 9.8, R = 6.4 × 10⁶ m, G = 6.67 × 10⁻¹¹ and out comes 6 × 10²⁴ kg; one measurement at the surface weighs the whole planet.",
      },
    },
  },
  "class-11/physics/gravitation/04-variation-g-altitude-depth": {
    C: [
      "g is maximum at Earth's surface — altitude reduces it by the inverse-square factor, depth reduces it LINEARLY because only the mass below you still attracts. Example: g' = g at h = 0 AND at d = 0, and both formulas agree there — the surface is the peak of the g-profile.",
      "Altitude formula — g' = g(R/(R+h))²: at the ISS (h ≈ 400 km ≈ R/16), g' ≈ 0.89 g — astronauts float not because g vanished but because they are in free fall. Example: at h = R, g' = g/4 = 2.45 m/s².",
      "Depth formula — g' = g(1 − d/R): linear fall, reaching zero at the centre. Example: a mine 3,200 km deep (d = R/2) has g' = g/2 = 4.9 m/s²; at d = R (the centre), g' = 0 — you would be weightless, pulled equally in all directions.",
    ],
    KP: [
      "g is maximum at the surface: it falls as (R/(R+h))² upward and linearly as (1 − d/R) downward — two different curves meeting at the same peak.",
    ],
    SWAP: {
      examples: {
        "$d = R$: $g' = 0$.": "At depth d = R (Earth's centre): g' = g(1 − R/R) = 0 — the shell theorem says all the mass pulls outward equally in every direction, cancelling exactly.",
        "h = R: g' = g/4 = 2.45 m/s².": "At altitude h = R (two radii from centre): g' = g/4 = 2.45 m/s² — the inverse-square law doubling distance quarters the field.",
        "d = R/2: g' = g/2 = 4.9 m/s².": "At depth d = R/2 (3,200 km down): g' = g/2 = 4.9 m/s² — only the inner core-plus-mantle sphere still attracts, and it holds half the mass.",
      },
      formulas: {
        "g at altitude h: g' = g(R/(R+h))²": "Altitude: g' = g(R/(R+h))² — GPS satellites at 20,200 km (h ≈ 3.2R) feel g' ≈ 0.06g; clocks there also run fast by relativity, both effects the system must correct.",
        "g at depth d: g' = g(1 − d/R)": "Depth: g' = g(1 − d/R) — linear because the shell above you contributes NOTHING (shell theorem); a train through a diameter tunnel would experience simple harmonic motion under exactly this profile.",
      },
      importantStatements: {
        "g is maximum at Earth's surface.": "g is maximum at Earth's surface — altitude gives an inverse-square fall, depth a linear fall, and both curves peak exactly at sea level; no point inside or outside beats the surface.",
        "At altitude h, g' = g(R/(R+h))².": "At altitude h, g' = g(R/(R+h))² — the inverse-square law rewritten for heights above the surface; double the distance from the CENTRE and g quarters.",
        "At depth d, g' = g(1 − d/R).": "At depth d, g' = g(1 − d/R) — the shell theorem strips the mass above you; only the sphere of radius (R − d) beneath attracts, and its mass shrinks with its volume.",
      },
    },
  },
  "class-11/physics/gravitation/04-variation-of-g-due-to-altitude-and-depth": {
    SWAP: {
      examples: {
        "$d = R$: $g' = 0$.": "At depth d = R (the centre): g' = g(1 − 1) = 0 — weightless at the centre of the Earth, pulled equally in all directions.",
      },
      importantStatements: {
        "g is maximum at Earth's surface.": "g is maximum at Earth's surface — decreasing both upward (inverse square) and downward (linear); the surface is the profile's peak.",
      },
    },
  },
  "class-11/physics/gravitation/05-centre-mass-gravity": {
    C: [
      "Centre of mass — the mass-weighted average position: X_cm = Σmᵢxᵢ/M; for a uniform rod it sits at the midpoint. Example: a 2 kg mass at 0 and 6 kg at 3 m balance at X_cm = (0×2 + 3×6)/8 = 2.25 m — two-thirds of the way to the heavy end.",
      "Centre of gravity — the point where the net gravitational torque vanishes; in a UNIFORM field it coincides with the centre of mass. Example: a tall building's CG and CM coincide for building-scale heights; for a satellite kilometres long, the two separate because g varies along it.",
      "Velocity of centre of mass — V_cm = Σmᵢvᵢ/M, which conservation of momentum keeps constant for isolated systems. Example: an exploding shell's fragments fly every which way, but their mass-weighted average velocity stays exactly the shell's pre-explosion velocity — the COM continues on the original trajectory.",
    ],
    T: [
      "Explain the COM = CG condition: a uniform gravitational field gives every mass element the same g, so the weighted average of positions (COM) is also the point where gravity's torque vanishes (CG); near a planet, g variation splits them apart.",
    ],
    SWAP: {
      examples: {
        "Uniform rod: COM at length/2.": "Uniform rod: COM at length/2 — a 2 m rod's balance point is exactly 1 m from either end; adding a 1 kg blob to one end shifts the COM toward that end in proportion to the added mass fraction.",
      },
      formulas: {
        "Velocity of COM: V_cm = Σmᵢvᵢ / M": "Velocity of centre of mass: V_cm = Σmᵢvᵢ/M — two 2 kg carts at +3 and −1 m/s give V_cm = (6 − 2)/4 = 1 m/s, unchanged by any collision between them.",
      },
    },
  },
  "class-11/physics/gravitation/06-motion-of-a-satellite-orbital-velocity-and-time-period": {
    C: [
      "Weightlessness = free fall — an orbiting satellite accelerates toward Earth at exactly g', so everything inside falls together and presses on nothing; there is no gravity-free zone up there. Example: the ISS at 400 km feels g' ≈ 8.7 m/s² — astronauts float because they AND the station fall at the same rate, not because g is zero.",
      "Orbital velocity — v₀ = √(GM/r): the speed at which gravity exactly supplies the centripetal force. Example: at r = R (grazing orbit), v₀ = √(gR) ≈ 7.9 km/s; launching slower means falling back, faster means an elliptical or escape path.",
      "Kinetic and total energy — K = GMm/2r and E = −GMm/2r (half the potential): the negative total energy is the 'binding' that keeps the satellite owned by the planet. Example: doubling r halves the kinetic energy and makes the total energy less negative — larger orbits are slower and less tightly bound.",
    ],
    KP: [
      "Weightlessness = free fall, not zero gravity: the station and its contents share the same acceleration, so contact forces vanish — a lift cable snapped is the same physics in a smaller box.",
    ],
    SWAP: {
      formulas: {
        "Orbital velocity: v₀ = √(GM/r)": "Orbital velocity: v₀ = √(GM/r) — set gravity equal to the required centripetal force (GMm/r² = mv²/r) and v falls out; 7.9 km/s for a grazing Earth orbit.",
        "Kinetic energy: K = GMm/2r": "Orbital kinetic energy: K = GMm/2r — half the magnitude of the potential energy; total E = K + U = −GMm/2r, negative for any bound orbit.",
      },
    },
  },
  "class-11/physics/gravitation/06-satellite-motion": {
    SWAP: {
      importantConcepts: {
        "Weightlessness = free fall.": "Weightlessness = free fall: the satellite and everything in it accelerate toward Earth identically, so no surface presses on anything — the same physics as a freely falling lift, sustained for the whole orbit.",
      },
    },
  },
  "class-11/physics/gravitation/08-geostationary-satellite": {
    SWAP: {
      examples: {
        "Speed: v = 2πr/T ≈ 3.07 km/s.": "Geostationary speed: v = 2πr/T = 2π(4.22 × 10⁷ m)/86,164 s ≈ 3.07 km/s — slower than a low-orbit satellite's 7.9 km/s, because a bigger orbit needs less speed for the same angular rate.",
      },
      formulas: {
        "Altitude: h = r − R ≈ 35,800 km": "Geostationary altitude: h = r − R ≈ 42,240 − 6,400 ≈ 35,800 km — the UNIQUE height where the orbital period equals Earth's rotation (23 h 56 min); any other altitude drifts relative to the ground.",
      },
    },
  },
  "class-11/physics/gravitation/09-gps": {
    SWAP: {
      formulas: {
        "Distance from delay: d = c × Δt": "GPS ranging: d = c × Δt — a 0.067 s signal delay means 20,000 km; four satellites triangulate position, and relativistic clock corrections (7 μs/day fast) must be applied or positions drift ~10 km/day.",
      },
    },
  },
  "class-11/physics/work-energy-and-power/01-work-done-by-constant-and-variable-force": {
    SWAP: {
      importantNotes: {
        "W = Fd cosθ; P = Fv.": "Work W = Fd cos θ counts only the force component along the displacement — carrying a 20 kg bag level for 10 m does zero work on the bag (θ = 90°), while P = Fv converts the same ideas into instantaneous power.",
      },
    },
  },
  "class-11/physics/work-energy-and-power/02-power": {
    C: [
      "Power is the time rate of doing work: P = W/t (average) or P = dW/dt = F·v (instantaneous). Example: a 60 W bulb consumes 60 J every second; a 1,000 W kettle boils a litre in minutes because P × t is the energy delivered.",
      "Units and the commercial unit — watt = J/s; the kilowatt-hour is the electricity board's unit: 1 kWh = 3.6 × 10⁶ J. Example: a 2 kW heater for 3 hours uses 6 kWh — the 'units' on a Nepali electricity bill are literally kilowatt-hours.",
      "Power in machines — P = Fv: a 600 N climbing force at 5 m/s needs 3,000 W. Example: the same engine climbing a hill at low speed delivers the same force with less power demand — gears trade speed for force at constant power.",
    ],
    KP: [
      "P = W/t: power is work per unit time — a 100 W motor delivers 100 J each second, whatever the mechanism.",
      "Convert units before substituting: horsepower to watts (1 hp = 746 W) and minutes to seconds before P = W/t — the kWh confusion starts here.",
      "Quote the unit with the result: 'P = 3,000 W = 3 kW' — watts for physics, kilowatt-hours for bills, and never the two confused.",
    ],
  },
  "class-11/physics/work-energy-and-power/02-power--2": {
    KP: [
      "P = W/t = Fv cos θ with the watt as J/s: a 600 N climbing force at 5 m/s along the slope delivers 3,000 W.",
      "1 kWh = 3.6 × 10⁶ J (NEB 2024 asked it): a 2 kW heater for 3 hours consumes 6 kWh = 2.16 × 10⁷ J — the billing unit and the SI unit differ by six orders of magnitude.",
    ],
  },
  "class-11/physics/work-energy-and-power/03-work-energy-theorem": {
    SWAP: {
      importantNotes: {
        "W = Fd cosθ; P = Fv.": "Work–energy theorem: W_net = ΔKE — the net work of ALL forces equals the kinetic-energy change; a 10 N force over 5 m on a 2 kg body from rest gives ΔKE = 50 J → v = √50 ≈ 7.1 m/s, with no kinematics needed.",
      },
    },
  },
  "class-11/physics/work-energy-and-power/05-conservative-and-non-conservative-forces": {
    KP: [
      "Work by a conservative force over a closed loop is zero: W = −ΔPE — gravity returns every joule it took on the way up; friction (non-conservative) never does, converting the loop's work to heat instead.",
    ],
    SWAP: {
      examShortTricks: {
        "\"Closed loop zero → conservative.\"": "Closed loop zero → conservative: lift a mass up and back down — gravity's net work is 0 J; drag the same mass around a loop on a rough table and friction's net work is negative every time — the loop test separates the two classes in one line.",
      },
    },
  },
};

export const ALIASES = {};
