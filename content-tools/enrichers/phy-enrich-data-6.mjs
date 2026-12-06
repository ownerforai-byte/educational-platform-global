// Physics enrichment — class-12 magnetism, electromagnetic induction, alternating current.

export const RECORDS = {
  "class-12/physics/magnetism/01-magnetic-force-charges": {
    SWAP: {
      importantNotes: {
        "F = qvB sinθ; r = mv/qB.": "Magnetic force and radius: F = qvB sin θ with circular radius r = mv/qB — a 1 m/s, 1 C charge in a 1 T field feels 1 N; an electron at 10⁶ m/s in 0.5 T circles with r = 1.1 cm, the cyclotron principle in one line.",
      },
      confusion: {
        "Negative charges reverse the rule.": "Negative charges reverse the rule: the right-hand rule gives the force on a POSITIVE charge; electrons feel the opposite — the same B field curves electrons and protons into opposite spirals, which is how bubble chambers read charge signs.",
      },
    },
  },
  "class-12/physics/magnetism/02-biot-savart-law": {
    SWAP: {
      confusion: {
        "μ0 and μ0/4π are different.": "μ₀ and μ₀/4π are different: μ₀ = 4π × 10⁻⁷ T·m/A goes into ∮B·dl = μ₀I, while μ₀/4π = 10⁻⁷ T·m/A goes into Biot–Savart's dB = (μ₀/4π)Idl sin θ/r² — mixing them shifts every answer by 4π.",
      },
    },
  },
  "class-12/physics/magnetism/03-ampere-circuital-law": {
    SWAP: {
      formulas: {
        "Ampère's law: ∮B·dl = μ₀I_enclosed": "Ampère's law: ∮B·dl = μ₀I_enc — a circular path r from a long wire gives B·2πr = μ₀I, so B = μ₀I/2πr; the symmetry chosen (circle around the wire) is what makes the integral solvable.",
      },
    },
  },
  "class-12/physics/magnetism/04-moving-coil-galvanometer": {
    SWAP: {
      importantNotes: {
        "Galvanometer conversion formulas.": "Galvanometer conversions: ammeter shunt S = I_gG/(I − I_g) in PARALLEL; voltmeter multiplier R = V/I_g − G in SERIES — a 1 mA, 100 Ω galvanometer becomes a 1 A ammeter with S ≈ 0.1 Ω or a 10 V voltmeter with R = 9,900 Ω.",
      },
      confusion: {
        "The shunt is parallel, not series.": "The shunt is parallel, not series: the shunt must bypass most of the current around the delicate coil — parallel for the ammeter (low resistance), series multiplier for the voltmeter (high resistance); swapping them destroys both the reading and possibly the coil.",
      },
    },
  },
  "class-12/physics/magnetism-and-magnetic-effect/01-magnetic-field-and-magnetic-force-on-moving-charges": {
    KP: [
      "No force if the charge is at rest: F = qvB sin θ vanishes at v = 0 — magnets act on MOVING charges only, the deep difference from electric fields.",
      "The force is perpendicular to v: it changes direction, never speed — a magnetic field can curve a particle's path but cannot slow or speed it.",
      "Speed does not change: since F ⊥ v, the work done is zero (W = F·v = 0) — kinetic energy is conserved in a pure magnetic field, whatever the spiral.",
      "Perpendicular motion is a circle: radius r = mv/qB — faster or heavier means wider circle; stronger field or bigger charge means tighter.",
    ],
    SWAP: {
      formulas: {
        "F = qvB sinθ": "Magnetic force: F = qvB sin θ — maximum when v ⊥ B (θ = 90°), zero when v ∥ B; a 1 C charge at 1 m/s in 1 T feels 1 N, and the direction comes from the right-hand rule.",
        "ε = −N dΦ/dt": "Not a magnetic-force formula: ε = −N dΦ/dt belongs to induction — a charged particle in a STATIC B field feels only qv×B; mixing the two chapters' formulas is the planted error here.",
        "F = BIL": "Force on a current-carrying wire: F = BIL sin θ — the sum of every charge's qvB along the wire; 1 m of wire carrying 1 A in a 1 T field feels 1 N, the ampere's defining experiment.",
        "L = NΦ/I": "Not this topic's formula: L = NΦ/I is inductance (EMI chapter) — the magnetic-force chapter runs on qvB and BIL; knowing which formulas belong where is itself examinable.",
      },
      examShortTricks: {
        "Parallel to B: no force.": "Parallel to B: no force — sin 0° = 0; a charge moving along the field sails straight through undeflected, the velocity-selector's blind spot.",
        "Radius = m v / (q B).": "Radius r = mv/qB: an electron (m = 9.1 × 10⁻³¹ kg) at 10⁶ m/s in 0.5 T circles at r = 1.1 cm — heavier, faster or weaker-field all widen the circle; the formula's ratios ARE the design rules of cyclotrons and mass spectrometers.",
      },
      specialNotes: {
        "e = 1.6 × 10^−19 C.": "Elementary charge: e = 1.6 × 10⁻¹⁹ C — the charge unit every qvB calculation plugs in; an electron's q is −e, flipping the force direction via the minus sign.",
      },
    },
  },
  "class-12/physics/magnetism-and-magnetic-effect/02-lorentz-force-and-motion-of-charged-particles-in-magnetic-fields": {
    KP: [
      "Electric force is qE: it acts on rest or moving charges, along the field — push or pull regardless of motion.",
      "Magnetic force is qvB: it needs motion and acts perpendicular to both v and B — no speed, no force.",
      "They can be set opposite: E along −y and B into the page give opposing forces on a beam moving along x.",
      "The selected speed is E/B: only charges with v = E/B pass undeflected — q cancels, so the selector sorts by SPEED, not charge; a velocity selector's × 10⁴ m/s setting passes every charge at that speed.",
    ],
    SWAP: {
      formulas: {
        "F = qvB sinθ": "Magnetic component: F = qvB sin θ — zero for motion along B, maximum for perpendicular; the cross product qv×B is the general form.",
        "ε = −N dΦ/dt": "Wrong chapter's formula: ε = −N dΦ/dt is induction; the Lorentz-force topic runs on F = q(E + v×B) — the electric part qE and magnetic part qv×B in one expression.",
        "F = BIL": "Wire version: F = BIL sin θ — the aggregate of qvB over all drifting charges in length L of wire; it is how the ampere is defined (1 N per metre between parallel 1 A wires).",
        "L = NΦ/I": "Inductance, not force: L = NΦ/I belongs to the EMI chapter — flagging which formulas belong to which chapter is part of this topic's discipline.",
      },
      examShortTricks: {
        "v = E/B.": "v = E/B: the velocity selector's setting — 10⁵ V/m and 0.5 T select 2 × 10⁵ m/s charges; the charge's magnitude and sign cancel out, so the selector is blind to both.",
      },
    },
  },
  "class-12/physics/magnetism-and-magnetic-effect/03-biot-savart-law-and-its-applications-straight-wire-circular-loop-solenoid": {
    KP: [
      "Each current element contributes: dB = (μ₀/4π)·Idl sin θ/r² — the field is the vector sum over the whole circuit; the law is Coulomb's law wearing magnetism.",
      "A solenoid is the stack of loops: B = μ₀nI inside (n turns per metre) — a 1,000-turn-per-metre solenoid at 2 A gives B = 2.5 mT, uniform along the axis.",
    ],
    SWAP: {
      formulas: {
        "Long wire: B = μ0 I /(2π r)": "Long straight wire: B = μ₀I/2πr — 1 A at 1 cm gives B = 2 × 10⁻⁵ T (the μ₀/2π = 2 × 10⁻⁷ shortcut); the field circles the wire, right-hand rule for direction.",
        "Loop centre: B = μ0 N I /(2 R)": "Loop centre: B = μ₀NI/2R — a 100-turn 10 cm-radius coil at 1 A gives B = 6.3 × 10⁻⁴ T; N turns multiply the single-turn field directly.",
      },
      importantNotes: {
        "Match the formula to the shape.": "Match the formula to the shape: wire (μ₀I/2πr), loop centre (μ₀NI/2R), solenoid (μ₀nI) — three geometries, three fields; quoting the wire formula for a solenoid is the planted error.",
        "State circles or along the axis.": "State circles or along the axis: the wire's field circles it, the solenoid's runs along its axis — direction is half the answer, and the right-hand rule supplies it.",
      },
      specialNotes: {
        "μ0 / 2π = 2 × 10^−7.": "μ₀/2π = 2 × 10⁻⁷ T·m/A: the wire-field shortcut — B = (2 × 10⁻⁷)(I/r); 1 A at 1 m gives exactly 2 × 10⁻⁷ T, the number the ampere's definition uses.",
      },
      universalFacts: {
        "Long wire: B = μ0 I /(2π r)": "Long wire: B = μ₀I/2πr decays as 1/r — slower than a point charge's 1/r² because the wire is infinite; doubling the distance halves the field.",
        "Loop centre: B = μ0 N I /(2 R)": "Loop centre: B = μ₀NI/2R — halving the radius doubles the field; tight coils concentrate flux, the reason electromagnet windings are compact.",
      },
    },
  },
  "class-12/physics/magnetism-and-magnetic-effect/04-ampere-s-circuital-law-and-its-applications": {
    KP: [
      "Same law, applied: ∮B·dl = μ₀I_enc — Ampère's law is Gauss's law for magnetism's cousin; pick the Amperian path to MATCH the symmetry (circle for a wire, rectangle for a solenoid).",
      "The path is chosen, not measured: any closed loop satisfies the law, but only symmetric ones make B constant along it — that is the entire art of the application.",
      "The toroid is the curved solenoid: B = μ₀NI/2πr inside the ring — a solenoid bent into a doughnut confines its field completely; the toroid's field outside is zero.",
    ],
    SWAP: {
      formulas: {
        "Wire: B × 2πr = μ0 I": "Wire application: B × 2πr = μ₀I — the circular path makes B constant, so the integral collapses to B × 2πr; B = μ₀I/2πr follows in one line.",
        "Toroid: B = μ0 N I /(2π r)": "Toroid: B = μ₀NI/2πr inside the ring — N total turns threading the circular path; the field outside is zero, the confinement property transformers exploit.",
      },
      examShortTricks: {
        "Inside a uniform wire, B ∝ r.": "Inside a uniform wire, B ∝ r: the enclosed current grows as r² (area fraction) while the path grows as r — B = μ₀Ir/2πR², rising linearly to the surface value μ₀I/2πR, then falling as 1/r outside.",
      },
      universalFacts: {
        "Wire: B × 2πr = μ0 I": "Wire: B × 2πr = μ₀I — the field circulates (right-hand rule), and the 2πr comes from the chosen circle's circumference; the law plus the symmetry IS the derivation.",
        "Toroid: B = μ0 N I /(2π r)": "Toroid: B = μ₀NI/2πr — the r in the denominator says the inner edge's field exceeds the outer edge's; the toroid is not perfectly uniform, unlike the long solenoid.",
      },
    },
  },
  "class-12/physics/magnetism-and-magnetic-effect/05-force-between-two-parallel-current-carrying-conductors": {
    KP: [
      "Opposite currents repel: same-direction currents attract — each wire sits in the other's circling field and feels F = BIL; the force per metre is F/L = μ₀I₁I₂/2πr.",
    ],
    SWAP: {
      practiceQuestions: {
        "Write F/L.": "Write F/L: F/L = μ₀I₁I₂/2πr = 2 × 10⁻⁷·I₁I₂/r — two 1 A wires 1 m apart feel 2 × 10⁻⁷ N/m, the number that DEFINES the ampere in SI.",
      },
      formulas: {
        "F/L = μ0 I1 I2 /(2π r)": "Force per unit length: F/L = μ₀I₁I₂/2πr — 1 A and 5 A wires 2 cm apart feel 5 × 10⁻⁵ N/m; the formula is the wire-field (μ₀I/2πr) times the other wire's BIL.",
        "Same direction: attraction": "Same direction: attraction — each wire's field circulates the other way at its partner's location, and the resulting F = BIL pulls them together; reverse one current and the force reverses.",
      },
      importantNotes: {
        "Keep F and F/L distinct.": "Keep F and F/L distinct: F = BIL is the total force on length L; F/L = μ₀I₁I₂/2πr is the per-metre force — quote the right one for the question asked; per-metre is the standard for long parallel wires.",
      },
      examShortTricks: {
        "Same way: attract.": "Same way: attract — the mnemonic plus the formula F/L = 2 × 10⁻⁷ I₁I₂/r; opposite currents repel, and reversing ONE wire reverses the force direction only.",
        "F/L = 2 × 10^−7 I1 I2 / r.": "F/L = 2 × 10⁻⁷ I₁I₂/r: the μ₀/2π shortcut — two 5 A wires 5 cm apart feel 10⁻⁴ N/m; plug I₁, I₂, r in SI and the force arrives without ever writing μ₀.",
      },
      specialNotes: {
        "μ0 / 2π = 2 × 10^−7.": "μ₀/2π = 2 × 10⁻⁷ T·m/A: the constant that defines the ampere — two parallel 1 A wires 1 m apart feel exactly 2 × 10⁻⁷ N/m; the SI's mechanical definition of current.",
      },
      universalFacts: {
        "F/L = μ0 I1 I2 /(2π r)": "F/L = μ₀I₁I₂/2πr is symmetric in I₁ and I₂: swapping the wires changes nothing — the force obeys Newton's third law, equal and opposite on the two wires.",
        "Same direction: attraction": "Same direction: attraction, opposite: repulsion — the reverse of like charges; current DIRECTION, not sign, sets the magnetic interaction's sign.",
      },
      confusion: {
        "The wires are not point charges.": "The wires are not point charges: the force follows 1/r (per metre), not 1/r² — each wire feels the other's extended field, not a Coulomb point interaction; the exponent difference is the topic's fingerprint.",
        "Opposite currents repel.": "Opposite currents repel — do not import the like-charges-repel intuition: magnetic attraction follows current DIRECTION (same = attract), and the field-reversal argument proves it.",
      },
    },
  },
  "class-12/physics/magnetism-and-magnetic-effect/06-moving-coil-galvanometer-ammeter-and-voltmeter": {
    KP: [
      "Torque balances a spring: NIAB = kθ — the deflection θ is proportional to current, which is what makes the scale linear; the radial field keeps B perpendicular to the coil at every angle.",
      "A shunt makes an ammeter: S = I_gG/(I − I_g) in parallel with the galvanometer — it bypasses most of the current; a 1 mA, 100 Ω galvanometer becomes a 1 A ammeter with S ≈ 0.1 Ω.",
    ],
    SWAP: {
      formulas: {
        "N I A B = k θ": "Galvanometer equation: NIAB = kθ — 100 turns, 1 cm² coil, 0.1 T field and k = 10⁻⁵ N·m/rad give θ per mA; the radial field keeps the product NAB constant across the deflection, which is why the scale is linear.",
        "Shunt S = I_g G / (I − I_g)": "Shunt: S = I_gG/(I − I_g) — a 1 mA, 100 Ω movement converted to 1 A full-scale needs S = (0.001 × 100)/(0.999) ≈ 0.1 Ω; the shunt takes 99.9 % of the current.",
      },
      importantNotes: {
        "Do not swap shunt and multiplier.": "Do not swap shunt and multiplier: the ammeter's shunt is PARALLEL (low resistance, bypasses current); the voltmeter's multiplier is SERIES (high resistance, drops voltage) — swapping them gives a burned coil or a dead meter.",
      },
      examShortTricks: {
        "S = I_g G / (I − I_g).": "S = I_gG/(I − I_g): the shunt formula — a 50 μA, 1 kΩ galvanometer to 50 mA needs S = (5 × 10⁻⁵ × 1000)/(0.04995) ≈ 1 Ω; the numbers always come out small for ammeters, large for voltmeters.",
      },
      universalFacts: {
        "N I A B = k θ": "NIAB = kθ is linear in I: the radial field holds B ⊥ coil at all angles, making θ ∝ I exactly — the linearity that lets the dial be marked in equal divisions.",
        "Shunt S = I_g G / (I − I_g)": "S = I_gG/(I − I_g) comes from equal voltage across the parallel pair: I_gG = (I − I_g)S — one line of parallel-circuit algebra turns a galvanometer into an ammeter.",
      },
      confusion: {
        "The shunt is parallel.": "The shunt is parallel: it must divert current AROUND the coil — a series 'shunt' would force the full current through the coil and destroy it; parallel = ammeter, series = voltmeter, always.",
        "The voltmeter resistor is series.": "The voltmeter resistor is series: the multiplier must DROP the excess voltage so the coil sees only its rated V_g — a 10 V range on a 1 mA, 100 Ω movement needs R = 10/0.001 − 100 = 9,900 Ω in series.",
      },
    },
  },
  "class-12/physics/electromagnetic-induction/01-faraday-s-laws-of-electromagnetic-induction": {
    KP: [
      "A changing flux induces an emf: ε = −dΦ/dt — the rate, not the size, of the change matters; a slowly moved magnet induces almost nothing.",
      "More turns mean a larger emf: ε = −N dΦ/dt — N coils in series add their emfs; 100 turns give 100× a single turn.",
      "A steady flux induces nothing: constant Φ gives dΦ/dt = 0 — a magnet sitting still in a coil reads zero on the galvanometer; only CHANGES register.",
      "The minus sign is Lenz's law: the induced emf opposes the change producing it — energy conservation written into the sign.",
    ],
    SWAP: {
      formulas: {
        "F = qvB sinθ": "Magnetic force context: F = qvB sin θ acts on the charges that drift in response to the induced emf — the force chapter explains the current; Faraday's law explains the emf that drives it.",
        "ε = −N dΦ/dt": "Faraday's law: ε = −N dΦ/dt — a 100-turn coil with flux falling 0.02 Wb in 0.1 s induces ε = 100 × 0.2 = 20 V; the N multiplies, the rate decides.",
        "F = BIL": "Motional force companion: F = BIL — the induced current I (from ε/R) in the same field B feels a force that OPPOSES the motion (Lenz); 20 V across 4 Ω gives 5 A, and B = 0.5 T over 0.2 m pushes back with 0.5 N.",
        "L = NΦ/I": "Inductance connection: L = NΦ/I — the same NΦ that Faraday differentiates defines the inductance L; a coil's L is its flux-per-ampere fingerprint.",
      },
      importantNotes: {
        "Say what is changing.": "Say what is changing: Φ = BA cos θ can change via B, A or θ — a rotating coil (θ changes), a shrinking loop (A changes) or a dying magnet (B changes) all induce emf; naming the channel earns the reasoning mark.",
      },
      examShortTricks: {
        "No change, no emf.": "No change, no emf: a magnet resting inside a coil, a DC-carrying wire beside it, a steady field through a fixed loop — all give zero; the galvanometer deflects only while something is in motion.",
      },
      specialNotes: {
        "1 V = 1 Wb/s.": "Unit check: 1 V = 1 Wb/s — the weber per second is the volt; ε = −dΦ/dt is dimensionally consistent by construction, and the check catches flux-unit slips.",
      },
      confusion: {
        "N multiplies the emf.": "N multiplies the emf, not the flux: each turn links the SAME flux Φ, so ε_total = N × dΦ/dt — the turns add voltages in series; saying 'more turns, more flux' reverses the logic.",
      },
    },
  },
  "class-12/physics/electromagnetic-induction/02-lenz-s-law-and-conservation-of-energy": {
    KP: [
      "Direction, not magnitude: Lenz's law tells WHERE the induced current points, never how big — the size comes from Faraday's rate law.",
      "Oppose the change, not the field: approaching north pole → coil's near face becomes north (repels the approach); the coil opposes the APPROACH, not magnetism itself.",
      "The agent must do work: pushing the magnet against the magnetic repulsion converts mechanical work to electrical energy — no free energy, ever; the push is the power plant.",
    ],
    SWAP: {
      practiceQuestions: {
        "State Lenz's law.": "State Lenz's law with the energy argument: the induced current opposes the CHANGE in flux producing it — because if it aided the change, the motion would accelerate itself, creating energy from nothing; Lenz's minus sign is conservation of energy in formula clothing.",
      },
      formulas: {
        "W = F s cosθ": "Work against induction: W = Fs cos θ — the force needed to move the magnet through the coil exceeds the no-coil case by exactly the electrical energy generated; the extra push is the bill.",
        "KE = ½mv²": "Magnet falling through a pipe: KE = ½mv² grows slower than free fall because eddy currents drain energy — a magnet in a copper pipe descends at terminal-like speed, the demo that makes Lenz visible.",
        "PE = mgh": "Energy ledger: PE = mgh at the top equals KE at the bottom PLUS the electrical energy dissipated — the missing kinetic energy is exactly the lamp's light; Lenz's law enforces the audit.",
        "P = Fv": "Generator power: P = Fv — the torque × angular speed a turbine supplies equals the electrical power out (plus losses); P = Fv is where Lenz's opposition meets the power station.",
      },
      examShortTricks: {
        "The push does the work.": "The push does the work: the induced current's opposition means the magnet's motion is resisted — the extra force × distance is the electrical energy; conservation of energy is not a consequence of Lenz's law, it IS Lenz's law.",
      },
    },
  },
  "class-12/physics/electromagnetic-induction/03-self-induction-and-self-inductance": {
    KP: [
      "The emf opposes the change: ε = −L dI/dt — growing current induces a back-emf, decaying current a forward one; the coil resists change in either direction.",
    ],
    SWAP: {
      practiceQuestions: {
        "Define L.": "Define L: self-inductance is flux linkage per unit current, L = NΦ/I — 1 henry means 1 Wb of flux linkage per ampere, equivalently 1 V of back-emf per A/s of change; L is the coil's inertia for current.",
      },
      formulas: {
        "Φ = L I": "Flux linkage: Φ = LI — the coil's own flux proportional to its current; doubling I doubles Φ, with L the proportionality constant set by geometry (solenoid: L = μ₀N²A/l).",
        "Induced emf = −L dI/dt": "Back-emf: ε = −L dI/dt — a 2 H coil with current rising at 5 A/s develops ε = −10 V opposing the growth; the minus sign is Lenz's, always.",
      },
      importantNotes: {
        "Use dI/dt in A/s.": "Use dI/dt in A/s: a current rising from 0 to 4 A in 0.2 s gives dI/dt = 20 A/s — dividing by milliseconds without converting multiplies the emf by 1,000.",
      },
      examShortTricks: {
        "Steady current, zero self-emf.": "Steady current, zero self-emf: dI/dt = 0 kills ε = −L dI/dt — a DC-carrying ideal coil is just a wire (its resistance only); the inductor is a device for CHANGING currents.",
      },
      specialNotes: {
        "The unit is the henry.": "The unit is the henry (H) = Wb/A = V·s/A — a 2 H coil develops 2 V of back-emf per A/s; millihenries are the practical currency of radio circuits.",
      },
      universalFacts: {
        "Φ = L I": "Φ = LI defines L structurally: flux linkage per ampere — the solenoid's L = μ₀N²A/l shows L grows with the SQUARE of turns; 2× the turns, 4× the inductance.",
        "Induced emf = −L dI/dt": "ε = −L dI/dt is the coil's inertia law: current cannot change instantly through an inductor any more than velocity can through mass — the LR circuit's exponential is this law integrated.",
      },
      confusion: {
        "Energy is (1/2) L I^2, not L I.": "Energy is ½LI², not LI: the energy stored while the current grows from 0 is ∫εI dt = ∫LI(dI/dt)dt = ½LI² — a 2 H coil at 3 A stores 9 J; LI alone is flux linkage, not energy.",
      },
    },
  },
  "class-12/physics/electromagnetic-induction/04-mutual-induction-and-mutual-inductance": {
    KP: [
      "M is mutual inductance: flux linkage in coil 2 per unit current in coil 1, M = N₂Φ₂₁/I₁ — 1 henry of mutual inductance gives 1 V in the secondary per A/s in the primary.",
      "It is symmetric: M₁₂ = M₂₁ — the same M whether coil 1 drives coil 2 or the reverse; the reciprocity is a theorem, not an accident.",
      "A transformer uses it: the primary's changing current induces the secondary's emf ε_s = −M dI_p/dt — mutual induction industrialised.",
    ],
    SWAP: {
      formulas: {
        "Emf in the secondary = −M dI_p/dt": "Secondary emf: ε_s = −M dI_p/dt — M = 0.5 H with the primary current falling at 4 A/s gives ε_s = 2 V; the minus sign says the induced current opposes the change, as Lenz demands.",
        "M = M_21 = M_12": "Reciprocity: M₁₂ = M₂₁ = M — drive the primary and read the secondary, or drive the secondary and read the primary: same M either way; the symmetry saves half the measurements.",
      },
      importantNotes: {
        "Name which current is changing.": "Name which current is changing: ε_s = −M dI_p/dt keys on the PRIMARY's rate — the secondary's own current changes too, but it does not induce in itself here; label which coil drives and which responds.",
        "Use the same M both ways.": "Use the same M both ways: the reciprocity M₁₂ = M₂₁ means one measurement serves both directions — the transformer's design M is a single geometric property of the pair.",
      },
      examShortTricks: {
        "Shared core, large M.": "Shared core, large M: an iron core channels flux between the coils, raising M from ~μH (air, loose) to ~H (iron, tight) — geometry and core decide M, the transformer's whole design problem.",
      },
      specialNotes: {
        "Right-angled coils couple weakly.": "Right-angled coils couple weakly: M depends on flux overlap — perpendicular coils share almost no flux, M ≈ 0; coupling k = M/√(L₁L₂) runs from 0 (orthogonal) to 1 (perfect core).",
      },
      universalFacts: {
        "Emf in the secondary = −M dI_p/dt": "ε_s = −M dI_p/dt is mutual induction's Faraday law: the same dΦ/dt logic, with Φ₂₁ = MI₁ doing the linking — the transformer equation in its differential dress.",
        "M = M_21 = M_12": "M = M₂₁ = M₁₂ follows from energy conservation: if the two differed, driving A→B then B→A around a loop would create or destroy energy — reciprocity is conservation wearing geometry.",
      },
      confusion: {
        "The two directions share one M.": "The two directions share one M: exciting coil 1 induces in coil 2 with the SAME M that exciting coil 2 induces in coil 1 — 'M₁₂' and 'M₂₁' are labels for one number, not two properties.",
      },
    },
  },
  "class-12/physics/electromagnetic-induction/05-growing-and-decaying-current-in-lr-circuits": {
    KP: [
      "Growth is toward V/R: I = I₀(1 − e^(−t/τ)) — the current starts at zero (the back-emf forbids a jump) and approaches V/R asymptotically.",
      "The time constant is τ = L/R: the time to reach 63 % of the final current — L = 2 H, R = 4 Ω gives τ = 0.5 s; five τ makes the growth complete for practical purposes.",
    ],
    SWAP: {
      formulas: {
        "Growth: I = I_0 (1 − e^(−Rt/L))": "Growth: I = I₀(1 − e^(−t/τ)) with I₀ = V/R — 12 V, 4 Ω, 2 H: I₀ = 3 A, τ = 0.5 s, so at t = 0.5 s the current is 3 × 0.63 ≈ 1.9 A; the exponential is the back-emf dying away.",
        "Decay: I = I_0 e^(−Rt/L)": "Decay: I = I₀e^(−t/τ) — opening the switch at 3 A with τ = 0.5 s leaves 1.1 A after 0.5 s; the stored ½LI² = 9 J dissipates through R as the field collapses.",
        "τ = L/R": "Time constant: τ = L/R — 2 H over 4 Ω gives 0.5 s; big L (more inertia) slows, big R (more drain) speeds; τ is the circuit's reaction time in seconds.",
      },
      importantNotes: {
        "I_0 is V/R, not V/L.": "I₀ is V/R, not V/L: the final current is set by OHM's law (the inductor is transparent to DC); V/L would give an acceleration-like quantity with wrong units — the asymptote is V/R, always.",
      },
      examShortTricks: {
        "τ = L/R.": "τ = L/R in seconds: 2 H/4 Ω = 0.5 s — quote it with units; writing τ = R/L inverts the physics (more resistance would then slow the decay, absurdly).",
      },
      specialNotes: {
        "e^(−1) ≈ 0.37.": "e⁻¹ ≈ 0.37: at t = τ the decay current is 37 % and the growth current is 63 % — the two faces of the same time constant; five τ leaves under 1 %.",
      },
      universalFacts: {
        "Growth: I = I_0 (1 − e^(−Rt/L))": "Growth: I = I₀(1 − e^(−t/τ)) starts at ZERO — the inductor's back-emf equals the supply at t = 0, so no current can leap; the current approaches V/R the way a falling body approaches terminal velocity.",
        "Decay: I = I_0 e^(−Rt/L)": "Decay: I = I₀e^(−t/τ) — the inductor becomes the SOURCE, driving its stored ½LI² through R; the current direction stays the same as before the switch opened, the inductor's momentum made visible.",
      },
      confusion: {
        "The current does not jump to V/R.": "The current does not jump to V/R: at t = 0⁺ the inductor's back-emf cancels the supply exactly, so I = 0 — the jump to V/R happens only in a purely resistive circuit; the exponential IS the transition.",
        "τ = L/R, not R/L.": "τ = L/R, not R/L: more inductance means MORE inertia and a SLOWER circuit; more resistance drains faster — R/L would predict the opposite of both, and the seconds in τ = L/R check it dimensionally.",
      },
    },
  },
  "class-12/physics/emi/01-faradays-laws": {
    SWAP: {
      importantNotes: {
        "ε = −dΦ/dt; Lenz's opposition.": "Faraday plus Lenz: ε = −dΦ/dt — the magnitude from the rate of flux change, the direction from the minus sign (oppose the change); a coil losing 0.1 Wb in 0.05 s gives ε = 2 V, opposing the loss.",
        "Motional EMF = Blv.": "Motional emf: ε = Blv — a 0.2 m rod at 5 m/s across a 0.5 T field generates 0.5 V; it is Faraday's law for a moving circuit (dΦ/dt = Blv), the rail-generator's working equation.",
      },
    },
  },
  "class-12/physics/emi/02-lenzs-law": {
    SWAP: {
      importantNotes: {
        "ε = −dΦ/dt; Lenz's opposition.": "Lenz in the formula: ε = −dΦ/dt — the minus sign IS the law; the induced current opposes the flux change, so pushing a magnet into a coil always costs work, and the work becomes the electrical energy.",
        "Motional EMF = Blv.": "Motional emf and Lenz: ε = Blv drives a current whose BIL force opposes the rod's motion — the rod slows as it generates, the electromagnetic brake in one paragraph.",
      },
    },
  },
  "class-12/physics/emi/03-self-mutual-induction": {
    SWAP: {
      importantNotes: {
        "LR transients with τ = L/R.": "Self and mutual together: self-inductance L gives ε = −L dI/dt within a coil; mutual M gives ε₂ = −M dI₁/dt between coils — and the LR transient τ = L/R is self-induction's exponential signature.",
      },
    },
  },
  "class-12/physics/emi/04-lr-circuits": {
    SWAP: {
      importantNotes: {
        "LR transients with τ = L/R.": "LR transient: I = I₀(1 − e^(−t/τ)) growing toward V/R with τ = L/R — 2 H and 4 Ω give τ = 0.5 s and a final 3 A; the back-emf ε = −L dI/dt starts at V and decays to zero.",
      },
      confusion: {
        "τ is L/R in seconds.": "τ is L/R in seconds: 2 H/4 Ω = 0.5 s — check the units (H/Ω = V·s/A ÷ V/A = s); writing τ = R/L gives seconds⁻¹, and the dimensional slip flags itself.",
      },
    },
  },
  "class-12/physics/alternating-current/01-ac-voltage-applied-to-resistor-inductor-and-capacitor": {
    C: [
      "Resistive AC — V and I in phase: I = V/R instantaneously, power P = I²R always positive, average power V_rms I_rms. Example: a 220 V rms heater through 48.4 Ω draws 4.55 A rms and dissipates 1,000 W — the resistor is AC's honest citizen.",
      "Inductive reactance — X_L = ωL = 2πfL: the inductor opposes CURRENT change, so current LAGS voltage by 90°; X_L grows with frequency (a choke blocks highs). Example: 0.1 H at 50 Hz gives X_L = 31.4 Ω; at 5 kHz it is 3,142 Ω — the frequency-selective behaviour radios exploit.",
      "Capacitive reactance — X_C = 1/ωC: the capacitor opposes VOLTAGE change, so current LEADS voltage by 90°; X_C shrinks with frequency (a bypass passes highs). Example: 100 μF at 50 Hz gives X_C = 31.8 Ω; at 5 kHz, 0.318 Ω — X_L and X_C run opposite ways with f.",
      "RMS values — I_rms = I₀/√2 ≈ 0.707 I₀: the DC-equivalent that delivers the same heating. Example: '220 V mains' is rms; the peak is 311 V — insulation is specified against the PEAK, bills against the RMS.",
    ],
    KP: [
      "Inductor: current lags by 90° — the coil's back-emf opposes current change, so the current arrives late; draw V first, I a quarter-cycle behind.",
      "Capacitor: current leads by 90° — the capacitor charges first, current flows before the voltage builds; V first, I a quarter-cycle AHEAD.",
      "Use rms with rms: P = V_rms I_rms cos φ — mixing rms with peak inflates power by √2 twice, a factor of 2; every AC meter reads rms.",
    ],
    SWAP: {
      formulas: {
        "C = Q/V": "Capacitor's DC definition still holds: C = Q/V — but in AC the charge reverses every half-cycle, so the 'resistance' becomes reactance X_C = 1/ωC, frequency-dependent.",
        "C = ε₀A/d": "Geometry unchanged: C = ε₀A/d sets the capacitance; the AC behaviour (X_C = 1/2πfC) then follows — a 100 μF cap at 50 Hz looks like 31.8 Ω.",
        "U = ½CV²": "Instantaneous energy: U = ½CV² pulsates at twice the supply frequency — zero at voltage zero, peak at voltage peak; the capacitor breathes energy in and out twice per cycle.",
      },
      importantNotes: {
        "Name the element before the phase.": "Name the element before the phase: resistor (in phase), inductor (I lags), capacitor (I leads) — the phase answer is meaningless until the element is named; '90°' alone earns nothing.",
      },
      examShortTricks: {
        "Pure L or C: average power zero.": "Pure L or C: average power zero — the element returns every joule it borrows within the cycle (reactive power); only R dissipates, which is why the electricity board charges for cos φ < 1.",
      },
      universalFacts: {
        "Energy stored U = ½CV² = Q²/2C.": "U = ½CV² = Q²/2C applies instant-by-instant in AC: the energy sloshes between capacitor and source at 2f — the same formula, now time-dependent; rms values give the average only after the cos φ bookkeeping.",
      },
    },
  },
  "class-12/physics/alternating-current/01-ac-voltage-resistor-inductor-capacitor": {
    C: [
      "Phasor diagrams — rotating arrows represent sinusoidal quantities; the angle between phasors IS the phase difference. Example: for a series LCR, V_R along I, V_L 90° ahead, V_C 90° behind — the diagram turns trigonometry into geometry.",
      "Impedance and reactance — Z = √(R² + (X_L − X_C)²): the total opposition, with X_L = 2πfL and X_C = 1/2πfC frequency-dependent. Example: R = 30 Ω, X_L = 40 Ω, X_C = 0 gives Z = 50 Ω — a 3-4-5 triangle in complex-plane clothing.",
      "Series resonance — at X_L = X_C the reactances cancel: Z = R (minimum), I maximum, f_r = 1/2π√(LC). Example: L = 2 H, C = 8 μF resonate at f_r = 1/(2π√(16 × 10⁻⁶)) ≈ 40 Hz; below it the circuit is capacitive, above it inductive.",
      "Power factor — cos φ = R/Z: the fraction of apparent power that does real work; P = V_rms I_rms cos φ. Example: Z = 50, R = 30 gives cos φ = 0.6 — 40 % of the current's effort is reactive shuttling, which is why industries pay power-factor penalties.",
      "Quality factor — Q = (1/R)√(L/C): the resonance's sharpness; high Q means narrow band and high voltage magnification at resonance. Example: Q = 50 means the voltage across L (or C) at resonance is 50× the supply voltage — the radio's station-selecting mechanism.",
    ],
    KP: [
      "Phasor diagram representations: V_R along I, V_L 90° ahead, V_C 90° behind — the phasor sum (not arithmetic) gives the total voltage.",
      "Definition of impedance and reactance: Z = √(R² + (X_L − X_C)²) in ohms — reactance stores/returns energy, impedance includes the resistive loss.",
      "Condition for resonance: X_L = X_C → f_r = 1/2π√(LC), where Z = R and the current peaks.",
      "Power in AC circuits: P = V_rms I_rms cos φ — only the in-phase component does net work.",
      "Frequency dependence of reactances: X_L ∝ f rises, X_C ∝ 1/f falls — their crossover IS the resonance.",
    ],
    SWAP: {
      formulas: {
        "Inductive Reactance X_L = 2πfL": "Inductive reactance: X_L = 2πfL — 0.1 H at 50 Hz gives 31.4 Ω; the reactance doubles every frequency doubling, which is why chokes block radio frequencies but pass mains.",
        "Impedance Z = √(R² + (X_L - X_C)²)": "Impedance: Z = √(R² + (X_L − X_C)²) — R = 30, X_L = 40, X_C = 0 gives Z = 50 Ω; the square-root is the phasor diagram's Pythagoras, not arithmetic.",
        "Power Factor cos φ = R/Z": "Power factor: cos φ = R/Z — R = 30, Z = 50 gives 0.6; at resonance Z = R so cos φ = 1, all power real.",
      },
    },
  },
  "class-12/physics/alternating-current/02-lc-oscillations-and-resonance": {
    SWAP: {
      importantNotes: {
        "LC oscillation f = 1/2π√(LC).": "LC oscillation: f = 1/2π√(LC) — 2 H and 8 μF give f = 1/(2π√(16 × 10⁻⁶)) ≈ 40 Hz; the charge sloshes between C's electric field and L's magnetic field at exactly this frequency.",
      },
      examShortTricks: {
        "Trick 1: Frequency f = 1/(2π√LC).": "f = 1/(2π√LC): convert μF to farads BEFORE the root — 8 μF is 8 × 10⁻⁶ F; √(LC) = √(16 × 10⁻⁶) = 4 × 10⁻³ s, and f = 1/(2π × 4 × 10⁻³) ≈ 40 Hz.",
      },
      examNotes: {
        "Practice frequency calculations.": "Practice frequency calculations: the conversion μF → F under the square root is where every LC numerical slips — one missed 10⁻⁶ shifts the answer by a factor of 1,000.",
      },
    },
  },
  "class-12/physics/alternating-current/02-lc-oscillations": {
    C: [
      "Energy exchange — the capacitor's ½q²/C and the inductor's ½Li² trade places twice per cycle: all-electric at max charge, all-magnetic at max current. Example: at t = 0 all energy sits in C; a quarter-cycle later it has fully migrated to L — a pendulum's PE↔KE in electrical dress.",
      "Natural frequency — ω = 1/√(LC), f = 1/2π√(LC): the circuit rings at its own frequency regardless of how it was excited. Example: L = 2 mH, C = 2 μF gives f ≈ 2.5 kHz — the tank circuit every radio tunes with.",
      "Mechanical analogy — q ↔ displacement, I ↔ velocity, L ↔ mass, 1/C ↔ spring constant: the LC circuit IS a mass-spring system. Example: the differential equation L d²q/dt² + q/C = 0 is literally m d²x/dt² + kx = 0 with letters swapped — recognising the analogy converts one chapter's problems into the other's.",
      "Damping — real circuits lose energy to R, so the oscillation decays exponentially: the envelope shrinks by e^(−Rt/2L). Example: a frequency meter's reading blurs as R grows — every practical LC tank needs periodic energy injection to keep ringing.",
      "Differential equation — L d²q/dt² + q/C = 0: SHM in charge form, solved by q = q₀cos(ωt). Example: differentiating gives I = −ωq₀sin(ωt) — the current leads the charge by a quarter cycle, the energy-exchange schedule in one line.",
    ],
    KP: [
      "Natural frequency formula: f = 1/2π√(LC) — set by L and C alone; exciting the circuit harder changes amplitude, never frequency.",
      "Damping in practical circuits: R dissipates ½LI² + ½q²/C continuously, so the oscillation decays — the envelope falls as e^(−Rt/2L).",
    ],
    SWAP: {
      examples: {
        "Analyzing energy transfer stages": "Energy transfer stages: t = 0, all ½q₀²/C in the capacitor; t = T/4, all ½LI₀² in the inductor; t = T/2, all back in the capacitor with reversed polarity — two full exchanges per cycle, the pendulum's schedule exactly.",
      },
      formulas: {
        "Angular Frequency ω = 1/√(LC)": "Angular frequency: ω = 1/√(LC) — L = 2 mH, C = 2 μF gives ω = 1/√(4 × 10⁻⁹) = 1.58 × 10⁴ rad/s; the frequency the circuit rings at however you excite it.",
        "Frequency f = 1 / (2π√(LC))": "Frequency: f = 1/2π√(LC) — the same ω divided by 2π: 1.58 × 10⁴/6.28 ≈ 2.5 kHz; quote kHz for radio, Hz for mains-scale tanks.",
        "Energy in Capacitor U_E = q²/2C": "Electric energy: U_E = q²/2C — peaks when q = q₀ (current zero), vanishes when q = 0 (current maximum); the two energies trade, never coexist at maximum.",
        "Energy in Inductor U_B = ½Li²": "Magnetic energy: U_B = ½Li² — peaks when I = I₀ = ωq₀, exactly when the capacitor is empty; total U stays ½q₀²/C throughout, the conservation the oscillation performs.",
      },
      importantNotes: {
        "LC oscillation f = 1/2π√(LC).": "LC oscillation: f = 1/2π√(LC) — the natural frequency; driving the circuit at exactly f gives resonance (maximum energy transfer), which is how radios select stations.",
      },
      examShortTricks: {
        "Trick 1: Frequency f = 1/(2π√LC).": "f = 1/(2π√LC): do the unit conversion INSIDE the root — L in henries, C in farads; μF → 10⁻⁶ F is the step that separates correct answers from factor-of-1,000 errors.",
      },
      examNotes: {
        "Practice frequency calculations.": "Practice frequency calculations: LC numericals die on the μF conversion — write C = 8 × 10⁻⁶ F explicitly before √(LC); the extra line is the marks.",
      },
      confusion: {
        "ω here is 1/√(LC), not √(LC).": "ω here is 1/√(LC), not √(LC): the frequency is INVERSE to √(LC) — bigger L or C means SLOWER oscillation, like a heavier mass or softer spring; the reciprocal is the whole physics.",
      },
    },
  },
  "class-12/physics/alternating-current/03-lcr-circuit": {
    C: [
      "Impedance — Z = √(R² + (X_L − X_C)²): the phasor sum of resistance and net reactance; the (X_L − X_C) difference is why series L and C partially cancel. Example: R = 30 Ω, X_L = 50 Ω, X_C = 20 Ω gives Z = √(900 + 900) ≈ 42.4 Ω, not 100 Ω.",
      "Resonance — X_L = X_C makes the reactance vanish: Z = R, I = V/R (maximum), f_r = 1/2π√(LC). Example: L = 2 H, C = 8 μF resonate at ≈ 40 Hz — at resonance a 12 V supply drives 3 A through R = 4 Ω, the circuit's maximum possible current.",
      "Phase angle — tan φ = (X_L − X_C)/R: the current's phase relative to voltage; inductive circuits lag, capacitive lead. Example: X_L > X_C gives φ > 0 (current lags); at resonance φ = 0, V and I in step.",
      "Power factor — cos φ = R/Z: the real-work fraction; P = V_rms I_rms cos φ. Example: cos φ = 0.6 means 60 % of VI does work — the rest sloshes between source and reactance each cycle, heating nothing.",
      "Q-factor — Q = (1/R)√(L/C) = f_r/bandwidth: resonance sharpness and voltage magnification. Example: Q = 50 means V_L at resonance is 50× the supply — the selectivity that lets a radio pick one station from fifty.",
    ],
    KP: [
      "Phasor diagram analysis: V_L and V_C oppose each other along the imaginary axis; their NET (X_L − X_C) with R gives Z by Pythagoras.",
      "Frequency dependence of impedance: below f_r, X_C dominates (capacitive, I leads); above, X_L dominates (inductive, I lags); at f_r, Z = R.",
      "Power factor cos φ = R/Z: 1 at resonance (pure R), 0 for pure L or C; utilities penalise industrial cos φ below ~0.9.",
      "Sharpness of resonance (Q-factor): Q = (1/R)√(L/C) = f_r/Δf — small R and large L/C ratio give tall, narrow resonance peaks.",
    ],
    SWAP: {
      examples: {
        "Finding resonance frequency": "Finding resonance frequency: f_r = 1/2π√(LC) — L = 2 H, C = 8 μF: √(LC) = √(16 × 10⁻⁶) = 4 × 10⁻³ s, so f_r = 1/(2π × 4 × 10⁻³) ≈ 40 Hz; do the μF conversion inside the root.",
        "Calculating power dissipation": "Calculating power dissipation: P = V_rms I_rms cos φ — 220 V, 4.4 A, cos φ = 0.6 gives P = 580 W, NOT 968 W; the cos φ is the difference between apparent and real power.",
        "Determining bandwidth and Q-factor": "Determining bandwidth and Q-factor: Q = f_r/Δf — f_r = 40 Hz with a half-power bandwidth of 2 Hz gives Q = 20; equivalently Q = (1/R)√(L/C) = (1/4)√(2/8 × 10⁶) ≈ 177 for the same circuit... compute honestly and compare.",
      },
      formulas: {
        "Impedance Z = √(R² + (X_L - X_C)²)": "Impedance: Z = √(R² + (X_L − X_C)²) — R = 30 Ω, X_L = 50 Ω, X_C = 20 Ω: Z = √(900 + 900) ≈ 42.4 Ω; the reactances SUBTRACT before the root.",
        "Current I = V / Z": "Current: I = V/Z — 220 V across Z = 42.4 Ω gives 5.2 A rms; Ohm's law survives AC with Z wearing R's costume.",
        "Quality Factor Q = (1/R)√(L/C)": "Q-factor: Q = (1/R)√(L/C) — R = 4 Ω, L = 2 H, C = 8 μF: Q = ¼ × √(250,000) = 125; high Q means narrow bandwidth and V_L = QV at resonance.",
      },
      importantNotes: {
        "X_L = ωL, X_C = 1/ωC; Z and phase.": "Reactances and impedance: X_L = ωL, X_C = 1/ωC — they oppose each other in series, so Z = √(R² + (X_L − X_C)²) with phase tan φ = (X_L − X_C)/R; the subtraction is the circuit's signature.",
        "Resonance frequency 1/2π√(LC).": "Resonance: f_r = 1/2π√(LC) — where X_L = X_C, Z = R, I is maximum and cos φ = 1; below it the circuit behaves capacitive, above it inductive.",
      },
      examShortTricks: {
        "Trick 1: f_r = 1 / (2π√LC).": "f_r = 1/(2π√LC): convert μF → F under the root first; √(LC) has units of seconds, so f_r comes out in Hz — a dimensional check worth doing out loud.",
        "Trick 2: At resonance, Z = R.": "At resonance, Z = R: the reactances cancel exactly, leaving the pure resistance — the current is then V/R, maximum possible, and cos φ = 1; every resonance question routes through this.",
        "Trick 5: Q = (1/R)√(L/C).": "Q = (1/R)√(L/C): small R raises Q, large L/C ratio raises Q — the sharpness dial; a radio's selectivity and a filter's steepness are this same number.",
      },
      examNotes: {
        "Know the definition of Q-factor.": "Know the definition of Q-factor: Q = ω_rL/R = (1/R)√(L/C) = f_r/bandwidth = V_L/V at resonance — four equivalent forms; quoting two of them usually earns the full definition mark.",
      },
      confusion: {
        "Z is not R + X_L + X_C.": "Z is not R + X_L + X_C: the phasors add at RIGHT ANGLES, so Z = √(R² + (X_L − X_C)²) — arithmetic addition ignores the 90° geometry; R = 30, X_L = 50, X_C = 20 gives 42.4 Ω, not 100 Ω.",
      },
    },
  },
  "class-12/physics/alternating-current/03-lcr-series-circuit-and-power-factor": {
    KP: [
      "Power factor is cos φ: the ratio R/Z — the fraction of the applied voltage doing real work.",
      "It equals R/Z: R = 30, Z = 50 gives 0.6 — three-fifths of the current's effort is productive.",
      "It is 1 at resonance: X_L = X_C leaves pure R, φ = 0 — V and I in step, maximum real power.",
      "It is 0 for a pure L or C: no net energy transfer, all shuttling — the reactive limit.",
    ],
    SWAP: {
      formulas: {
        "Average power = V_rms I_rms cosφ": "Average power: P = V_rms I_rms cos φ — 220 V, 4.4 A, cos φ = 0.6 gives 580 W; the cos φ subtracts the reactive shuttling from the apparent 968 W.",
        "cosφ = R/Z": "cos φ = R/Z: the power factor as a resistance fraction — at resonance R/Z = 1 (all real); for a pure capacitor R/Z = 0 (all reactive).",
      },
      importantNotes: {
        "Do not drop cos φ.": "Do not drop cos φ: P = VI is the APPARENT power; P = VI cos φ is what the electricity meter records — dropping cos φ overstates the bill by up to 100 % for a pure reactance.",
        "R/Z cannot exceed 1.": "R/Z cannot exceed 1: the power factor is bounded by unity — a 'power factor of 1.2' means an arithmetic slip (usually R and Z swapped), since the hypotenuse never shrinks below a leg.",
      },
      examShortTricks: {
        "Power factor 1 means φ = 0.": "Power factor 1 means φ = 0: voltage and current perfectly in step — resonance, or a pure resistor; the condition for maximum power transfer in one number.",
        "Useful power is I^2 R.": "Useful power is I²R: only the resistive part heats — I²R = (V/Z)²R = VI·(R/Z) = VI cos φ; the three power formulas are one formula seen three ways.",
      },
      universalFacts: {
        "Average power = V_rms I_rms cosφ": "Average power P = V_rms I_rms cos φ: the cos φ integrates out the reactive exchanges — over a full cycle the inductor and capacitor return what they borrowed, leaving only the resistor's share.",
        "cosφ = R/Z": "cos φ = R/Z: the impedance triangle's ratio — the same triangle that gives Z by Pythagoras gives the power factor by division; one diagram, both quantities.",
      },
      confusion: {
        "cosφ = R/Z, not Z/R.": "cos φ = R/Z, not Z/R: the power factor cannot exceed 1, so R (a leg) over Z (the hypotenuse) — Z/R would exceed 1 whenever reactance exists, which is the self-check.",
      },
    },
  },
  "class-12/physics/alternating-current/04-transformer-principle-types-and-losses": {
    KP: [
      "Changing flux links the two coils: ε_s/ε_p = N_s/N_p — a shared iron core channels the primary's flux through the secondary; no change, no transfer (transformers are AC-only devices).",
    ],
    SWAP: {
      formulas: {
        "V_s/V_p = N_s/N_p": "Turns ratio: V_s/V_p = N_s/N_p — 100 primary turns to 1,000 secondary turns steps 220 V up to 2,200 V; the current transforms inversely (I_s/I_p = N_p/N_s), keeping power (ideally) constant.",
      },
      examShortTricks: {
        "Efficiency = P_out / P_in.": "Efficiency = P_out/P_in: real transformers run 95–99 % — the losses (copper I²R, eddy currents, hysteresis, flux leakage) are each minimised by a named design feature; quoting the ratio is the first mark.",
      },
      universalFacts: {
        "V_s/V_p = N_s/N_p": "V_s/V_p = N_s/N_p is Faraday's law divided: both coils share dΦ/dt, so the emf ratio equals the turns ratio — the transformer's whole design in one fraction.",
      },
      confusion: {
        "Efficiency is not the turns ratio.": "Efficiency is not the turns ratio: N_s/N_p sets the VOLTAGE ratio; efficiency compares POWERS (P_out/P_in) — a step-up transformer raises voltage and LOWERS current proportionally; no energy is created.",
        "Step-up does not increase power.": "Step-up does not increase power: raising V by 10× drops I by 10× — P = VI stays (minus losses); the transformer trades voltage for current, never manufactures energy.",
      },
    },
  },
  "class-12/physics/alternating-current/04-transformer": {
    C: [
      "Mutual induction principle — the primary's changing current creates a changing shared flux, inducing the secondary's emf: ε_s/ε_p = N_s/N_p. Example: 100:1,000 turns steps 220 V to 2,200 V; the same flux threads both coils, so the ratio is pure geometry.",
      "Step-up vs step-down — N_s > N_p raises voltage (power stations to grid); N_s < N_p lowers it (grid to homes at 220 V). Example: the grid runs at 132 kV to cut I²R line losses (P = I²R, so small I wins); the local transformer steps it down for safety.",
      "Causes of energy loss — copper loss (I²R in windings), eddy currents (core heating, cured by laminated cores), hysteresis (magnetisation cycling, cured by soft iron), flux leakage (imperfect coupling). Example: laminating the core into insulated sheets breaks the eddy-current loops — each layer's high resistance strangles its own circulation.",
      "Efficiency — η = P_out/P_in, typically 95–99 % for power transformers. Example: a 100 kVA transformer at 97 % efficiency dissipates 3 kW as heat — the oil cooling exists for exactly this 3 %.",
      "Turns ratio and current — I_s/I_p = N_p/N_s: voltage up means current down. Example: stepping 220 V to 11 kV divides the current by 50 — the thin grid wires carry 1/50th the current they otherwise would, which is the entire economic argument for high-voltage transmission.",
    ],
    KP: [
      "Principle of mutual induction: a changing primary current creates a changing shared flux, inducing the secondary emf — DC gives a momentary blip only, never steady transfer.",
      "Step-up vs step-down transformers: N_s > N_p raises voltage and divides current; the product VI is (ideally) invariant.",
      "Causes of energy loss (hysteresis, eddy currents, copper loss, flux leakage) — each has a named cure: soft iron, laminated cores, thick windings, tight coupling.",
      "Efficiency η = P_out/P_in: real power transformers achieve 95–99 %; the losses are the four named mechanisms.",
    ],
    SWAP: {
      importantNotes: {
        "LC oscillation f = 1/2π√(LC).": "Transformer frequency note: the transformer transfers power at ANY frequency within its design band — the LC resonance f = 1/2π√(LC) belongs to tank circuits, not to transformers; mixing the two chapters' formulas is the planted error.",
      },
      examShortTricks: {
        "Trick 4: P_in = P_out for ideal.": "P_in = P_out for an ideal transformer: V_pI_p = V_sI_s — stepping 10× in voltage divides current 10×; quote the invariance and the 'no free energy' conclusion follows in one line.",
      },
      confusion: {
        "A transformer does not change DC.": "A transformer does not change DC: dΦ/dt = 0 for steady current means zero induced emf — only the switch-on/off transient registers; the transformer is fundamentally an AC machine.",
      },
    },
  },
};

export const ALIASES = {};
