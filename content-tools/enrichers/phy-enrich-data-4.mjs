// Physics enrichment — class-11 optics, DC electricity, thermal expansion, remaining heat topics.

export const RECORDS = {
  "class-11/physics/optics/01-optics-introduction": {
    SWAP: {
      formulas: {
        "Snell's law: n₁ sin θ₁ = n₂ sin θ₂": "Snell's law: n₁ sin θ₁ = n₂ sin θ₂ — light entering glass (n = 1.5) at 45° bends to sin θ₂ = sin 45°/1.5, θ₂ ≈ 28°, always toward the normal into the denser medium.",
      },
    },
  },
  "class-11/physics/optics/02-mirrors-and-lenses": {
    SWAP: {
      formulas: {
        "Mirror formula: 1/f = 1/v + 1/u": "Mirror formula: 1/f = 1/v + 1/u — an object 30 cm from a concave mirror of f = 10 cm images at v = 15 cm (real, inverted, magnified ½×... check: 1/10 = 1/v + 1/30 → v = 15 cm).",
        "Lens formula: 1/f = 1/v - 1/u": "Lens formula: 1/f = 1/v − 1/u — an object 30 cm from a convex lens of f = 10 cm images at v = 15 cm on the far side; the sign convention makes the difference from the mirror's plus.",
        "Magnification: m = -v/u = h_i/h_o": "Magnification: m = −v/u = hᵢ/h₀ — the mirror's minus says inverted for real images; v/u = 15/30 gives |m| = ½, a half-size image.",
        "Focal length and radius: f = R/2": "Focal length and radius: f = R/2 — a mirror with 40 cm radius of curvature focuses at 20 cm; the paraxial approximation makes the sphere's geometry this simple.",
      },
    },
  },
  "class-11/physics/optics/n1": {
    C: [
      "Refraction basics — light bends crossing a boundary because its speed changes: n = c/v measures the slowdown; glass slows light to c/1.5. Example: a coin in a water glass appears raised — the sight line bends at the surface, and the brain back-projects straight, lifting the image.",
      "Snell's law in components — n₁ sin i = n₂ sin r: entering water (n = 1.33) at 45° gives sin r = sin 45°/1.33, r ≈ 32°, toward the normal. Example: the same ray leaving water back to air at 32° returns to exactly 45° — reversibility is Snell's law read backwards.",
      "When the ray model fails — diffraction and interference need the wave model when apertures approach the wavelength. Example: sound bends around doorways (λ ~ 1 m comparable to the opening) while light does not (λ ~ 500 nm, far smaller) — the same wave physics at different scales.",
    ],
    T: [
      "Answer when a ray model is inadequate: when aperture or obstacle size approaches the wavelength (diffraction spreads the beam) or when two coherent beams overlap (interference fringes) — ray optics predicts sharp shadows and finds neither.",
    ],
    KP: [
      "n₁ sin i = n₂ sin r with angles from the normal: into a denser medium the ray bends toward the normal; the law is reversible, which is why light retraces its path.",
      "Convert units before substituting: angles go into sin as degrees or radians consistently, and refractive indices are ratios — unitless but wavelength-dependent.",
      "Quote the unit with the result: 'r = 32°' — degrees for geometry answers; refractive index itself carries no unit (it is a ratio of speeds).",
    ],
    SWAP: {
      examNotes: {
        "When is a ray model inadequate?": "When is a ray model inadequate? When the geometry approaches the wavelength: slit widths of a few λ diffract, thin films interfere — the ray model's sharp shadows break and wave optics takes over.",
      },
    },
  },
  "class-11/physics/optics/n2": {
    C: [
      "Total internal reflection condition — only from denser to rarer medium, and only beyond the critical angle: sin C = n_rare/n_dense. Example: glass-to-air with n = 1.5 gives C = 41.8°; rays striking the surface at 45° reflect completely, no refraction at all.",
      "Applications riding on TIR — optical fibres pipe light by repeated total internal reflection; prisms in binoculars replace mirrors (100 % reflection vs 96 %). Example: a 45°-45°-90° prism turns light by 90° with zero loss — silvered mirrors would absorb 4 % every bounce.",
      "Critical angle measurement — the onset of TIR pins the refractive index: sin C = 1/n for glass-air. Example: measuring C = 42° gives n = 1/sin 42° = 1.49 — a refractive index from an angle, no timing needed.",
    ],
    KP: [
      "Convert units before substituting: angles in degrees into sin directly; n values are ratios (glass 1.5, water 1.33, diamond 2.42) with no unit.",
      "Quote the unit with the result: 'C = 41.8°' — the critical angle is an angle; the refractive index computed from it is dimensionless.",
    ],
  },
  "class-11/physics/optics/n3": {
    C: [
      "Thin lens equation — 1/f = 1/v − 1/u with the real-is-positive convention: an object 30 cm left of a 10 cm convex lens images 15 cm right (real, inverted). Example: the same lens with object inside f (u = 5 cm) gives v = −10 cm — virtual, upright, magnified 2×, the magnifying-glass regime.",
      "Magnification and power — m = v/u for lenses (positive = upright); P = 1/f in dioptres with f in metres. Example: the 10 cm lens has P = +10 D; combining it with a −6 D lens gives P = +4 D, f = 25 cm — powers add for lenses in contact.",
      "Sign discipline — a real object has negative u in the 1/f = 1/v − 1/u convention; virtual objects (converging rays) have positive u. Example: two-lens problems pass the first lens's real image as the second's REAL object only if it forms before the second lens — otherwise it enters as virtual with positive u.",
    ],
    KP: [
      "1/v − 1/u = 1/f for a thin lens — the working equation of every lens numerical; the minus sign distinguishes it from the mirror formula.",
      "A real object has negative u (light diverges from it toward the lens); a virtual object (converging in) carries positive u — the sign decides which case you are in.",
      "Convert units before substituting: focal lengths quoted in cm enter the lens equation in cm and convert to metres ONLY for power — 10 cm is f = 0.10 m = +10 D.",
      "Quote the unit with the result: 'v = 15 cm, m = −0.5 (inverted, half-size)' or 'P = +10 D' — dioptres for power, centimetres for positions, and the nature of the image stated in words.",
    ],
    SWAP: {
      formulas: {
        "Thin lens: 1/f=1/v−1/u; m=v/u.": "Thin lens working set: 1/f = 1/v − 1/u and m = v/u — object at 2f gives image at 2f, same size inverted (m = −1); object inside f gives a virtual upright magnified image (the magnifier).",
        "Lens power P=1/f with f in metres.": "Lens power: P = 1/f with f in METRES — f = 25 cm is P = +4 D; a −2 D lens has f = −50 cm (diverging), and powers in contact add algebraically.",
      },
      examShortTricks: {
        "Thin lens: 1/f=1/v−1/u; m=v/u.": "Thin lens pair: 1/f = 1/v − 1/u and m = v/u — solve the first for v, read the second for size and orientation; two equations answer every single-lens numerical.",
        "Lens power P=1/f with f in metres.": "Lens power P = 1/f with f in metres: convert cm → m before dividing — 50 cm gives +2 D, and forgetting the conversion multiplies the power by 100.",
      },
    },
  },
  "class-11/physics/optics/on1": {
    C: [
      "Refraction and Snell's law — n₁ sin i = n₂ sin r governs every bending: into glass (n = 1.5) from air at 40° bends to 25.4°. Example: the straight-straw-appears-bent effect is Snell's law photographed in a glass of water.",
      "Critical angle and TIR — from denser to rarer beyond C, light reflects totally: sin C = 1/n. Example: diamond's n = 2.42 gives C = 24.4° — almost every internal ray meets TIR, which is why diamonds hold light until it exits through the top facets.",
      "Apparent depth — real depth/apparent depth = n: a pool 2 m deep looks 1.5 m deep through water (n = 1.33). Example: the 2-for-3 depth ratio is why spearfishing aims BELOW the seen fish — the refraction that lifts the image lifts it by exactly this factor.",
    ],
    KP: [
      "Convert units before substituting: angles from the normal into sin directly; the refractive index ratio n₂/n₁ enters Snell's law as a pure number.",
      "Quote the unit with the result: angles in degrees, refractive index unitless — 'n = 1.5' and 'C = 41.8°' are complete answers in this topic.",
    ],
  },
  "class-11/physics/optics/opticsn1": {
    C: [
      "Angles are measured from the normal — the perpendicular to the surface at the point of incidence; angles from the surface itself give sin/cos confusion and wrong answers. Example: a ray 30° above the GLASS strikes at 60° from the normal — Snell's law wants the 60°, and using 30° inflates every bending calculation.",
      "Snell's law and reversibility — n₁ sin i = n₂ sin r retraces perfectly: exit at the entry angle. Example: light entering glass at 30° exits at 30° through parallel faces — lateral shift without angular change, the slab's signature behaviour.",
      "Measurement discipline — draw the normal first, label i and r from it, then apply the law. Example: prism problems fail most often at this step: apex angle A, incident i and refractions r₁, r₂ all measured from their own normals, with A = r₁ + r₂ falling out of the geometry.",
    ],
    KP: [
      "Angles are from the normal: i, r, and every prism angle in the formulas measure from the perpendicular — drawing the normal first is half the problem solved.",
      "Convert units before substituting: degrees into sin consistently; refractive indices (air 1.0003, water 1.33, glass 1.5) are unitless ratios.",
      "Quote the unit with the result: 'i = 60°, r = 35°' — angles in degrees; the refractive index answer carries no unit and should not pretend to.",
    ],
    SWAP: {
      importantNotes: {
        "Angles are from the normal.": "Angles are from the normal: Snell's law, the critical angle and reflection's equality all use the perpendicular — a ray 30° from the SURFACE is 60° from the normal, and every formula in the chapter wants the 60°.",
      },
      universalFacts: {
        "Angles are from the normal.": "Angles are from the normal — the convention that makes the law of reflection (i = r) and Snell's law (n₁ sin i = n₂ sin r) hold in every medium pair.",
      },
      importantStatements: {
        "Angles are from the normal.": "All optical angles are measured from the normal, not the surface — the single convention that keeps reflection, refraction, TIR and prism geometry mutually consistent.",
      },
    },
  },
  "class-11/physics/optics/reflection-at-curve-surface": {
    C: [
      "Spherical mirror geometry — concave (converging, real focus) vs convex (diverging, virtual focus); the focal length is f = R/2 for paraxial rays. Example: a shaving mirror (concave, f = 30 cm) magnifies the face when used inside f; a vehicle's convex mirror shrinks the field... expands the field, shrinks the images.",
      "Mirror formula and magnification — 1/f = 1/v + 1/u with m = −v/u: object at 2f images at 2f inverted same-size. Example: object at 15 cm from f = 10 cm mirror: 1/10 = 1/v + 1/15 → v = 30 cm, m = −2 — doubled, inverted, real.",
      "Paraxial assumption — the formula holds only for rays near the axis making small angles; wide-angle rays blur the focus (spherical aberration). Example: a shaving mirror curved too deeply shows a distorted image at the edges — the paraxial limit made visible.",
    ],
    T: [
      "Answer why paraxial rays are assumed: only near-axis rays reflect to a common focus; wide-angle rays from a spherical surface focus progressively closer (spherical aberration), so the mirror formula's single v exists only under the small-angle assumption.",
    ],
    KP: [
      "f = R/2 for a spherical mirror: the focal point sits halfway between the pole and the centre of curvature — measurable directly on the bench by focusing a distant object.",
      "A concave mirror has a real focus (rays actually converge in front); a convex mirror's focus is virtual (rays diverge as if from behind) — the sign of f encodes which.",
      "Convert units before substituting: keep u, v, f in the same unit (usually cm) inside the mirror formula; convert to metres only for power-style comparisons.",
      "Quote the unit with the result: 'v = 30 cm, m = −2 (real, inverted, magnified)' — position, ratio and image nature together make a complete optics answer.",
    ],
    SWAP: {
      examNotes: {
        "Why are paraxial rays assumed?": "Why are paraxial rays assumed? Because sin θ ≈ θ only for small angles — the derivation that collapses the sphere to f = R/2 needs it, and wide-angle rays break the single-focus property (spherical aberration).",
      },
    },
  },
  "class-11/physics/reflection-at-curved-mirror/01-mirror-formula": {
    C: [
      "Mirror formula derivation sketch — from similar triangles in the ray diagram (paraxial rays, small angles), 1/f = 1/v + 1/u emerges with f = R/2 built in. Example: u = 30 cm, f = 10 cm gives 1/v = 1/10 − 1/30 = 2/30 → v = 15 cm, between f and 2f, inverted and reduced — the formula's numbers match the diagram every time.",
      "Magnification and image nature — m = −v/u: negative m means inverted real image, positive m upright virtual. Example: the u = 30 case gives m = −15/30 = −0.5: half-size, inverted, real; move the object inside f and m turns positive — virtual, upright, magnified, the shaving-mirror regime.",
      "Sign convention discipline — distances measured from the pole, real-is-positive for mirrors; stating the convention once prevents every downstream sign error. Example: the same numbers under the Cartesian convention (real-is-negative) give the same PHYSICS with different signed algebra — the convention is a tool, not the truth.",
    ],
    T: [
      "Answer why paraxial rays are assumed in the mirror formula derivation: the small-angle approximation (sin θ ≈ tan θ ≈ θ) collapses the spherical geometry to f = R/2 and a single focal point; without it, wide-angle rays focus at different distances (spherical aberration) and no single v exists.",
    ],
    KP: [
      "1/v + 1/u = 1/f: the mirror equation — every concave/convex numerical reduces to this plus m = −v/u.",
      "m = −v/u: negative means inverted (real), positive means upright (virtual) — the sign of m IS the orientation answer.",
      "Convert units before substituting: u, v, f all in cm (or all in m); mixing them inside one fraction is the fastest route to a nonsense image distance.",
      "Quote the unit with the result: 'v = 15 cm behind the mirror (virtual, upright, 2×)' — the image nature in words completes the numerical.",
    ],
    SWAP: {
      examNotes: {
        "Why are paraxial rays assumed?": "Why are paraxial rays assumed? The derivation uses sin θ ≈ θ for small angles; wide-angle rays from a spherical mirror focus progressively nearer the mirror (spherical aberration), so a single focal length — and a single formula — exists only for paraxial rays.",
      },
    },
  },
  "class-11/physics/reflection-at-curved-mirror/02-mirror-formula": {
    T: [
      "Answer why paraxial rays are assumed: small-angle rays satisfy sin θ ≈ θ, making the reflected bundle converge to ONE point (f = R/2); wide-angle rays violate this and focus closer to the mirror — spherical aberration, the reason telescope mirrors are parabolised.",
    ],
  },
  "class-11/physics/lenses/01-lens-maker-formula": {
    C: [
      "Lens maker's formula — 1/f = (μ − 1)(1/R₁ − 1/R₂): focal length from the glass index and the two surface radii; the lens grinder's equation. Example: a biconvex lens with R₁ = 20 cm, R₂ = −20 cm, μ = 1.5 gives 1/f = 0.5 × (1/20 + 1/20) = 1/20 → f = 20 cm.",
      "Sign convention for radii — R positive if the surface bulges toward the incident light; the formula's minus handles the orientation. Example: swapping the lens in air for one in water (μ_rel = 1.5/1.33 = 1.13) drops f from 20 cm to ~77 cm — the lens maker's formula explains why spectacles change power underwater.",
      "Why radii carry signs — the formula must produce f > 0 for converging and f < 0 for diverging regardless of which face meets the light first; the radii's signs carry that information. Example: a meniscus lens (both surfaces curved the same way) converges or diverges according to which radius is larger — only the signed subtraction (1/R₁ − 1/R₂) can encode this.",
    ],
    T: [
      "Answer why radii carry signs: 1/R₁ − 1/R₂ must distinguish a converging meniscus from a diverging one — same curvature magnitudes, opposite results; the signs encode which surface meets the light and which way each curves.",
    ],
    KP: [
      "1/f = (μ − 1)(1/R₁ − 1/R₂): focal length from material and geometry — μ = 1.5 glass, R₁ = 20 cm, R₂ = −20 cm gives f = 20 cm.",
      "Convert units before substituting: radii in cm give f in cm; convert to metres only for power (P = 1/f) — 20 cm is +5 D.",
      "Quote the unit with the result: 'f = 20 cm (converging)' — the sign of f already says converging/diverging; say it in words as well.",
    ],
    SWAP: {
      examNotes: {
        "Why do radii carry signs?": "Why do radii carry signs? Because (1/R₁ − 1/R₂) must encode surface orientation: biconvex gives (1/R + 1/R) > 0 (converging), biconcave gives negative (diverging), and a meniscus's sign depends on which radius wins — unsigned radii cannot make these distinctions.",
      },
    },
  },
  "class-11/physics/lenses/02-lens-maker-s-formula": {
    T: [
      "Answer why radii carry signs: the term (1/R₁ − 1/R₂) changes sign between a biconvex and biconcave lens even with equal |R| — the signs are how the formula knows converging from diverging; for a meniscus, the larger-magnitude radius decides.",
    ],
    KP: [
      "1/f = (n − 1)(1/R₁ − 1/R₂): with n = 1.5, R₁ = +20 cm, R₂ = −20 cm → f = +20 cm (converging); flip both radii and f goes negative (diverging) — the signs do the physics.",
    ],
  },
  "class-11/physics/lenses/02-power-of-lens": {
    C: [
      "Power definition — P = 1/f with f in metres, unit dioptre (D = m⁻¹): a measure of how strongly the lens bends light. Example: f = 25 cm → P = +4 D; f = −50 cm → P = −2 D; the sign carries converging/diverging.",
      "Powers in contact add — P = P₁ + P₂ for thin lenses touching: +4 D and −2 D in contact give +2 D, f = 50 cm. Example: optometrists add prescriptions this way; a +1 D sphere with −0.25 D cylinder simplifies to one equivalent lens.",
      "Worked case with sign — find power for f = −40 cm: P = 1/(−0.40) = −2.5 D, a diverging lens. Example: the negative power means the lens spreads rays — reading glasses for a myope carry exactly such negative dioptres.",
    ],
    T: [
      "Find power for f = −40 cm: P = 1/(−0.40 m) = −2.5 D — state the metre conversion in the working; the negative sign identifies a diverging (concave) lens.",
    ],
    KP: [
      "P = 1/f with f in metres: 25 cm → +4 D; the dioptre is m⁻¹ and the sign is the lens's character.",
      "Powers in contact add: P = P₁ + P₂ — a +4 D with a −2 D makes +2 D, f = +50 cm; the combined lens behaves as one.",
      "Convert units before substituting: cm to metres before P = 1/f — 40 cm is 0.40 m, and P = 1/40 = 0.025 D is the classic unit slip.",
      "Quote the unit with the result: 'P = −2.5 D' — dioptres with sign; a bare number cannot distinguish reading glasses from distance ones.",
    ],
    SWAP: {
      formulas: {
        "P=1/f with f in metres; 1 D=1 m⁻¹.": "Power: P = 1/f with f in metres, 1 D = 1 m⁻¹ — f = −40 cm gives P = −2.5 D; optometry prescriptions, lens combinations and camera specs all speak dioptres.",
      },
      examShortTricks: {
        "P=1/f with f in metres; 1 D=1 m⁻¹.": "P = 1/f with f in METRES: 40 cm → 0.40 m → 2.5 D — converting cm to m is the single step every power numerical turns on; powers in contact then simply add.",
      },
      examNotes: {
        "Find power for f=−40 cm.": "Find power for f = −40 cm: convert to metres (−0.40 m), then P = 1/(−0.40) = −2.5 D — quote the sign and the unit; the negative dioptre says diverging, which is the physics point of the question.",
      },
    },
  },
  "class-11/physics/lenses/03-power-of-a-lens": {
    T: [
      "Find power for f = −40 cm: P = 1/(−0.40 m) = −2.5 D — show the cm→m conversion; the negative power identifies a diverging lens, and two such lenses in contact would give −5 D.",
    ],
  },
  "class-11/physics/lenses/01-spherical-lenses-and-angular-magnification": {
    C: [
      "Angular magnification — the ratio of angle subtended WITH the instrument to the angle WITHOUT: M = θ/θ₀; the eye judges size by angle, which is why a small lens can 'magnify'. Example: a simple microscope holding an object at the near point gives M = 1 + D/f — a 5 D lens gives M = 6, the object six times larger in ANGLE.",
      "Near point and relaxed eye — D ≈ 25 cm is the closest comfortable focus; the relaxed eye focuses at infinity, where the image forms with least strain. Example: simple microscope in relaxed-eye use gives M = D/f = 5 for the same 5 D lens — one dioptre less magnification for infinite less strain.",
      "Unit consistency for D and f — M = 1 + D/f requires f in metres matching D in dioptres. Example: f = 5 cm must enter as 0.05 m: M = 1 + 1/0.05 = 21... for a +20 D lens — mixing cm into the formula inflates M by 100.",
    ],
    KP: [
      "Use consistent units for D and f: f in metres when D = 1/f is in play — 5 cm is 0.05 m is 20 D; mixing units inflates angular magnification by 100.",
      "D ≈ 25 cm: the near point where simple-microscope magnification M = 1 + D/f peaks; beyond it strain grows without adding magnification.",
      "Convert units before substituting: cm to m for every focal length in magnification formulas — the conversion is one line and saves the whole answer.",
      "Quote the unit with the result: 'M = 6' is dimensionless — state relaxed-eye or near-point use alongside it, since the same lens gives both values.",
    ],
    SWAP: {
      importantNotes: {
        "Use consistent units for D and f.": "Use consistent units for D and f: M = 1 + D/f with D in dioptres demands f in metres — f = 5 cm must enter as 0.05 m; the formula's honest answer depends on this single conversion.",
      },
      universalFacts: {
        "Use consistent units for D and f.": "D and f consistency: 1 D corresponds to f = 1 m exactly — a +2 D lens has f = 50 cm, and any magnification formula mixing them without conversion is wrong by 100×.",
      },
      importantStatements: {
        "Use consistent units for D and f.": "Angular magnification formulas are unit-sensitive: D (dioptres) and f (metres) must agree before M = 1 + D/f is evaluated — the near-point magnification of a +5 D lens is 6 only when the conversion is done.",
      },
    },
  },
  "class-11/physics/refraction-at-plane-surfaces/01-laws-of-refraction-and-refractive-index": {
    SWAP: {
      importantNotes: {
        "Snell's law; n = c/v.": "Snell's law n₁ sin i = n₂ sin r with n = c/v: glass (n = 1.5) slows light to 2 × 10⁸ m/s — the speed ratio IS the bending ratio, the two faces of one definition.",
        "TIR: i > C where sin C = 1/n.": "Total internal reflection: beyond C where sin C = 1/n — glass's C = 41.8°; rays inside glass striking shallower than 41.8° from the normal reflect completely, the fibre-optic principle.",
      },
    },
  },
  "class-11/physics/refraction-at-plane-surfaces/01-laws-refraction-refractive-index": {
    KP: [
      "n₁ sin i = n₂ sin r: angles from the normal; into a denser medium the ray bends toward it — air (1.00) to water (1.33) at 45° gives r = 32°.",
      "n = c/v: refractive index as the speed ratio — water's 1.33 means light travels 2.25 × 10⁸ m/s there; the faster the medium, the smaller n, the less the bend.",
      "Convert units before substituting: angles in degrees into sin directly; n values are ratios, wavelength-dependent (blue bends more than red in the same glass).",
      "Quote the unit with the result: 'r = 32°' for angles; 'n = 1.33' for indices — neither carries a unit, and pretending otherwise confuses the marker.",
    ],
    SWAP: {
      importantNotes: {
        "Snell's law; n = c/v.": "Snell's law with n = c/v: the SAME quantity enters as a speed ratio and as a bending law — n_water = 1.33 means light at 2.25 × 10⁸ m/s and sin r = sin i/1.33.",
        "TIR: i > C where sin C = 1/n.": "TIR condition: i > C with sin C = 1/n (dense-to-rare only) — water-to-air C = 48.6°; an underwater lamp shining up at 50° from vertical reflects back into the pool entirely.",
      },
    },
  },
  "class-11/physics/refraction-at-plane-surfaces/03-lateral-shift": {
    SWAP: {
      importantNotes: {
        "Snell's law; n = c/v.": "Lateral shift through a slab: d = t sin(i − r)/cos r — a 5 cm glass slab (n = 1.5) at 45° shifts the emerging ray ~1.6 cm sideways without changing its direction; Snell's law (n = c/v) set the internal angle r that the shift formula consumes.",
        "TIR: i > C where sin C = 1/n.": "Slabs never show TIR from air side, but internal rays CAN: inside the slab, rays beyond C = 41.8° (sin C = 1/n) reflect off the faces — the geometry that makes light pipes work.",
      },
    },
  },
  "class-11/physics/refraction-at-plane-surfaces/04-total-internal-reflection": {
    SWAP: {
      importantNotes: {
        "Snell's law; n = c/v.": "TIR's foundation is Snell's law (n = c/v): as i grows, r approaches 90°, and setting sin r = 1 gives sin C = n₂/n₁ = 1/n — the critical angle is Snell's law at its limit.",
        "TIR: i > C where sin C = 1/n.": "TIR conditions in full: denser-to-rarer AND i > C (sin C = 1/n) — glass-air C = 41.8°; meet both and reflection is 100 %, the mirror-clause that optical fibres and binocular prisms exploit.",
      },
    },
  },
  "class-11/physics/refraction-through-prisms/01-minimum-deviation": {
    SWAP: {
      examShortTricks: {
        "\"At δm: i = e, r₁ = r₂ = A/2.\"": "At δm: i = e and r₁ = r₂ = A/2 — the ray inside runs parallel to the base; for A = 60°, r = 30° each, and μ = sin((A + δm)/2)/sin(A/2) follows from one measured δm.",
      },
    },
  },
  "class-11/physics/refraction-through-prisms/01-minimum-deviation-condition": {
    SWAP: {
      importantNotes: {
        "Achromatism: ω₁A₁ + ω₂A₂ = 0.": "Achromatic condition: ω₁A₁ + ω₂A₂ = 0 — a crown prism (ω = 0.02, A = 6°) pairs with a flint prism (ω = 0.035) of A₂ = −3.4° (inverted) so dispersions cancel while deviations partially survive.",
      },
    },
  },
  "class-11/physics/refraction-through-prisms/02-prism-deviation-formula": {
    KP: [
      "μ = sin((A + δ_m)/2)/sin(A/2): refractive index from apex angle and minimum deviation — A = 60°, δ_m = 40° gives μ = sin 50°/sin 30° = 1.53.",
      "δ = i + e − A: general deviation as the sum of exterior angles — it shrinks to δ_m when the ray runs symmetrically (i = e, r₁ = r₂ = A/2).",
      "Convert units before substituting: A and δ_m in degrees into sin directly; the ratio is dimensionless and wavelength-dependent (violet's μ exceeds red's).",
      "Quote the unit with the result: 'μ = 1.53 at δ_m = 40°' — refractive index unitless, angles in degrees; state the wavelength colour when dispersion is in play.",
    ],
    SWAP: {
      importantNotes: {
        "Achromatism: ω₁A₁ + ω₂A₂ = 0.": "Achromatic combination: ω₁A₁ + ω₂A₂ = 0 with the second prism INVERTED — dispersions cancel (no colour fringes) while net deviation ω₁A₁(μ₁−1)/(μ₂−1)·... survives reduced; the direct-vision spectroscope is this equation built in brass.",
      },
    },
  },
  "class-11/physics/refraction-through-prisms/02-relation-between-prism-angle-minimum-deviation-and-refractive-index": {
    SWAP: {
      importantNotes: {
        "Snell's law; n = c/v.": "Prism relations ride on Snell's law (n = c/v): at minimum deviation r₁ = r₂ = A/2 and i = (A + δ_m)/2, so μ = sin((A + δ_m)/2)/sin(A/2) — one measured angle pins the index.",
        "TIR: i > C where sin C = 1/n.": "Prisms and TIR: if the incidence angle is too shallow, the second face exceeds C (sin C = 1/n) and the ray reflects internally instead of exiting — the reason some prism entrances show no emergent beam at all.",
      },
    },
  },
  "class-11/physics/refraction-through-prisms/03-deviation-in-a-small-angle-prism": {
    SWAP: {
      importantNotes: {
        "Achromatism: ω₁A₁ + ω₂A₂ = 0.": "Thin-prism dispersion and its cure: δ_v − δ_r = (μ_v − μ_r)A, cancelled by an inverted flint prism meeting ω₁A₁ + ω₂A₂ = 0 — the thin-angle prism is where the achromatic condition lives.",
      },
    },
  },
  "class-11/physics/refraction-through-prisms/03-deviation-in-small-angle-prism": {
    SWAP: {
      examples: {
        "***A = 4°, n = 1.5*** → δ = 2°.": "Thin prism worked: A = 4°, n = 1.5 → δ = (n − 1)A = 0.5 × 4° = 2° — the small-angle formula δ = (μ − 1)A replaces the full sine machinery whenever A is a few degrees.",
      },
    },
  },
  "class-11/physics/dispersion/01-dispersive-power": {
    C: [
      "Dispersive power definition — ω = (μ_v − μ_r)/(μ − 1): the fractional spread of refractive index over the mean; a material property, angle-independent. Example: crown glass ω ≈ 0.016, flint ω ≈ 0.030 — flint disperses nearly twice as much per unit deviation, which is why it takes the second seat in achromats.",
      "Angular dispersion — δ_v − δ_r = (μ_v − μ_r)A for a thin prism: the actual colour spread in degrees. Example: A = 8° crown prism with μ_v − μ_r = 0.012 spreads colours by 0.096° — small, but a spectroscope slit turns it into a measurable spectrum.",
      "Mean deviation — δ = (μ − 1)A with μ the mean index (yellow): the yellow ray's bending defines the prism's 'main' deviation. Example: the 8° crown prism deviates yellow by (1.52 − 1) × 8° = 4.2° while spreading violet-red by only 0.1° — deviation dominates dispersion, the fact achromats exploit.",
    ],
    KP: [
      "ω = (μ_v − μ_r)/(μ − 1): dispersive power as a ratio — crown ~0.016, flint ~0.030; it says how much colour per unit deviation, not how much deviation.",
      "Convert units before substituting: A in degrees and refractive indices as decimals — δ_v − δ_r = (μ_v − μ_r)A comes out in degrees directly.",
      "Quote the unit with the result: 'ω = 0.016 (crown)' — dispersive power is dimensionless; angular dispersion is in degrees, and the two must not be conflated.",
    ],
  },
  "class-11/physics/dispersion/01-dispersive-power-2": {
    SWAP: {
      importantNotes: {
        "W = Fd cosθ; P = Fv.": "Dispersive power in use: ω = (μ_v − μ_r)/(μ − 1) — it ratios colour spread to mean bending; flint glass (ω ≈ 0.03) disperses twice crown's (0.016), the property table behind every achromatic pair.",
      },
    },
  },
  "class-11/physics/dispersion/02-chromatic-aberration": {
    C: [
      "Chromatic aberration cause — n varies with wavelength (violet bends more than red), so a single lens focuses violet closer than red: the image fringes with colour. Example: a simple magnifier shows purple fringes at the edges of white print — each colour's focal length differs by ~1–2 %.",
      "Longitudinal and lateral chromatic aberration — focal length spread (violet focus nearest the lens) and off-axis colour fringing. Example: a camera shot against a bright edge shows purple-green borders on cheap lenses — the longitudinal spread plus the aperture's off-axis geometry.",
      "Achromatic cure — a crown convex with a flint concave in contact cancels dispersion (ω₁A₁ + ω₂A₂ = 0) while retaining net power. Example: the achromatic doublet in every camera lens: +6° crown dispersion cancelled by −6° flint, leaving the 2° mean deviation intact and colours converged to one focus.",
    ],
    KP: [
      "Chromatic aberration is dispersion wearing lenses: violet focuses nearest (highest n), red farthest — a spread of ~1.5 % in f across the visible for crown glass.",
    ],
  },
  "class-11/physics/dispersion/03-achromatism": {
    C: [
      "Achromatic condition — ω₁δ₁ + ω₂δ₂ = 0: the two prisms' dispersions must cancel exactly while their deviations need not. Example: crown (ω = 0.017, A = 6°) with inverted flint (ω = 0.030, A = 3.4°) zeroes the colour spread and keeps ~2.9° of net deviation.",
      "Achromatic lens pair — convex crown + concave flint in contact: 1/F = 1/f₁ + 1/f₂ with ω₁/f₁ + ω₂/f₂ = 0. Example: f₁ = 20 cm crown (ω = 0.017) needs f₂ = −11.8 cm flint (ω = 0.030) — the combination's net power stays positive while its colour error vanishes.",
      "Residual limitation — achromats fix two wavelengths; secondary spectrum remains for others, cured only by apochromats (three glasses). Example: a cheap doublet still shows faint purple fringes off-axis — the third wavelength's leftover, the reason premium lenses carry three-element groups.",
    ],
    KP: [
      "Contact rule: ω₁/f₁ + ω₂/f₂ = 0 — the dispersion-to-power ratio equalised; choose the flint's focal length from the crown's once both ω values are known.",
      "Convert units before substituting: focal lengths in the same unit (cm) inside the contact rule; ω values are dimensionless material constants.",
      "Quote the unit with the result: 'f₂ = −11.8 cm (flint, inverted)' — the negative sign IS the concave partner; achromatism lives in that minus.",
    ],
    SWAP: {
      formulas: {
        "Net power: 1/F=1/f1+1/f2.": "Net power of the doublet: 1/F = 1/f₁ + 1/f₂ — crown f₁ = +20 cm and flint f₂ = −11.8 cm give F = +28 cm: less power than the crown alone, but one colour focus instead of three.",
      },
      examShortTricks: {
        "Net power: 1/F=1/f1+1/f2.": "Two equations run achromatism: dispersion kill ω₁/f₁ + ω₂/f₂ = 0, then net power 1/F = 1/f₁ + 1/f₂ — solve the first for f₂, substitute in the second; the residual F is always longer than f₁.",
      },
    },
  },
  "class-11/physics/capacitor/01-capacitance-and-capacitor": {
    KP: [
      "C = Q/V with the farad as C/V: a 1 F capacitor holds 1 coulomb per volt — enormous in practice, so real capacitors speak μF and pF (1 μF = 10⁻⁶ F).",
    ],
  },
  "class-11/physics/capacitor/03-energy-charged-capacitor": {
    C: [
      "Energy stored as the work of charging — U = ½CV²: charging moves charge against a rising voltage, so the average voltage is V/2, not V. Example: a 100 μF capacitor at 20 V stores ½ × 10⁻⁴ × 400 = 0.02 J — small, but released in microseconds it is a camera flash.",
      "Three equivalent forms — U = ½CV² = ½QV = Q²/2C: pick by what is held constant. Example: a capacitor disconnected from its battery (Q fixed) loses energy when a dielectric is inserted — U = Q²/2C halves as C doubles; connected instead (V fixed), energy DOUBLES. Same slab, opposite outcomes, and the formula choice explains it.",
      "Battery work vs stored energy — the battery does QV of work but stores only ½QV; the missing half is heat/radiation in the charging circuit. Example: charging the 100 μF cap costs the battery 0.04 J while the capacitor holds 0.02 J — the 50 % efficiency is a law, not a design flaw.",
    ],
    KP: [
      "Do not skip the unit conversion: μF to farads (×10⁻⁶) before U = ½CV² — 100 μF at 20 V is 0.02 J, but 100 × 400 = 40,000 J is the classic catastrophic slip.",
    ],
    SWAP: {
      importantConcepts: {
        "Definition": "Energy stored in a capacitor — the work done charging it against its own rising voltage; U = ½CV², with the ½ because the average potential during charging is V/2, not V. Example: a camera flash charges 200 μF to 300 V, storing 9 J released in a millisecond — 9 kW of pulse power from a battery.",
        "Formula": "Three equivalent energy forms — U = ½CV² = ½QV = Q²/2C: use V-form when voltage is fixed (battery connected), Q-form when charge is fixed (battery removed). Example: inserting a dielectric at fixed V doubles U (C doubled); at fixed Q it halves U — the same slab, opposite results, and the formula choice is the explanation.",
        "Unit": "Energy in joules with capacitor units converted: 1 μF = 10⁻⁶ F — a 100 μF cap at 20 V stores ½ × 10⁻⁴ × 20² = 0.02 J. Example: defibrillators store ~200–400 J in ~100 μF at kilovolt potentials — joules from microfarads needs the conversion every time.",
        "Worked case": "Worked charging case — 100 μF charged to 20 V: U = ½CV² = 0.02 J stored; battery supplied QV = 0.04 J, so 0.02 J dissipated in the circuit resistance. Example: the 50 % figure holds for ANY RC charging from a constant source — the energy audit is a standard derivation worth knowing cold.",
      },
    },
  },
  "class-11/physics/capacitor/04-dielectric-effect": {
    T: [
      "Derive κ = 1 + χ_e: polarisation P = χ_eε₀E gives the bound (depolarising) field E_p = P/ε₀ = χ_eE opposing the applied field, so net E = E₀(1 − χ_e); since κ = E₀/E, κ = 1/(1 − χ_e)... state carefully which convention your text uses and derive the inserted-dielectric capacitance C = κC₀.",
    ],
  },
  "class-11/physics/capacitor/04-energy-of-charged-capacitor": {
    KP: [
      "U = ½CV² = ½QV = Q²/2C: three faces of the same energy — pick V-form for fixed voltage (battery connected), Q-form for fixed charge (battery removed); the choice decides whether a dielectric raises or lowers the stored energy.",
    ],
  },
  "class-11/physics/electric-field/02-gauss-law-electric-flux": {
    KP: [
      "Φ = EA cos θ counts field lines through a surface; Gauss's law ∮E·dA = q_enc/ε₀ converts symmetry into field values — the sphere around a point charge gives 4πr²E = q/ε₀ → E = kq/r², Coulomb recovered.",
    ],
    SWAP: {
      examShortTricks: {
        "\"Sheet: 2EA = σA/ε₀ → E = σ/2ε₀.\"": "Sheet: 2EA = σA/ε₀ → E = σ/2ε₀ — the pillbox straddling an infinite sheet counts TWO flat faces, hence the 2; the field is uniform (no 1/r²) because the sheet is infinite.",
      },
    },
  },
  "class-11/physics/potential-potential-difference-and-potential-energy/01-potential-difference-point-charge": {
    SWAP: {
      importantConcepts: {
        "Definition of electrostatic potential and potential difference with units and dimensions.": "Electrostatic potential V = U/q — work per unit charge to bring a test charge from infinity; potential difference is the same idea between two points. V = kq/r for a point charge. Example: 9 × 10⁹ × 10⁻⁸/0.03 gives V = 3,000 V at 3 cm from a 10 nC charge — volts, with the zero at infinity by convention.",
      },
    },
  },
  "class-11/physics/potential-potential-difference-and-potential-energy/01-potential-difference-potential-due-to-point-charge-potential-energy-and-electron-volt": {
    SWAP: {
      importantConcepts: {
        "Definition of electrostatic potential and potential difference with units and dimensions.": "Electrostatic potential: V = kq/r, work per unit charge from infinity; the electron-volt (1 eV = 1.6 × 10⁻¹⁹ J) is the energy unit that falls out when electrons cross such potentials. Example: an electron accelerated through 3,000 V gains 3,000 eV = 4.8 × 10⁻¹⁶ J — the eV definition doing real work.",
      },
    },
  },
  "class-11/physics/potential-potential-difference-and-potential-energy/02-equipotential-surfaces": {
    SWAP: {
      importantConcepts: {
        "Definition of equipotential surfaces and the zero-work consequence.": "Equipotential surfaces — locus of constant V (concentric spheres around a point charge, parallel planes in a uniform field); moving a charge ALONG one costs zero work because ΔV = 0. Example: work = qΔV = q × 0 = 0 along the surface — which is why field lines cross equipotentials at right angles: any tangential field component would do work, contradicting the surface.",
      },
    },
  },
  "class-11/physics/dc-circuits/01-electric-current-drift-velocity": {
    KP: [
      "I = neAv_d: current from carrier density, charge, area and drift speed — copper (n = 8.5 × 10²⁸ /m³) carrying 1 A in 1 mm² has v_d ≈ 7 × 10⁻⁵ m/s, slower than a snail.",
      "J = I/A = ne v_d: current density as the local statement — the vector form J = σE is Ohm's law's microscopic face.",
      "Convert units before substituting: mm² to m² (×10⁻⁶) and minutes to seconds before I = neAv_d — the drift-velocity answer lives or dies on the area conversion.",
      "Quote the unit with the result: 'v_d = 7 × 10⁻⁵ m/s' — drift speeds are small; quoting '0.07 mm/s' without context invites the mark-loss that it is the ELECTRONS, not the signal, that drift.",
    ],
    SWAP: {
      importantNotes: {
        "I = neAv_d; V = IR.": "The current pair: I = neAv_d (microscopic — carriers in the wire) and V = IR (macroscopic — circuit behaviour); the first explains WHY copper conducts, the second predicts WHAT the ammeter reads.",
      },
    },
  },
  "class-11/physics/dc-circuits/02-ohms-law-resistance": {
    KP: [
      "V = IR at constant temperature: the proportionality that defines the ohm — 1 V across 1 Ω drives 1 A; filament lamps violate it because R grows with temperature.",
      "R = ρL/A: resistance from geometry and material — copper's ρ = 1.7 × 10⁻⁸ Ω·m; double the length or halve the area and R doubles either way.",
      "Convert units before substituting: mm² to m² (×10⁻⁶) in R = ρL/A — a 1 mm² copper wire per metre is 0.017 Ω, the number house-wiring maths starts from.",
      "Quote the unit with the result: 'R = 0.017 Ω per metre' — ohms for resistance, Ω·m for resistivity; the two units are the classic confusion pair.",
    ],
    SWAP: {
      importantNotes: {
        "I = neAv_d; V = IR.": "Micro meets macro: I = neAv_d says current is drifting electrons; V = IR says the same current responds to voltage — the bridge between them is resistivity, the material's property that geometry turns into resistance.",
      },
    },
  },
  "class-11/physics/dc-circuits/02-ohm-s-law-electrical-resistance-resistivity-conductivity": {
    KP: [
      "V = IR; R = ρL/A; σ = 1/ρ: the Ohm's-law trio — behaviour, geometry and material; σ (conductivity, S/m) is resistivity upside down, large for copper, tiny for glass.",
    ],
  },
  "class-11/physics/dc-circuits/03-current-voltage-relations-and-ohmic-and-non-ohmic-resistance": {
    SWAP: {
      importantNotes: {
        "I = neAv_d; V = IR.": "Ohmic vs non-ohmic: a metal at constant temperature gives the straight I–V line (V = IR with fixed R); a filament's line curves (R grows as it heats) and a diode's is one-sided — I = neAv_d still holds microscopically, but V = IR with constant R does not.",
      },
    },
  },
  "class-11/physics/dc-circuits/06-work-power-circuits": {
    KP: [
      "P = I²R = VI = V²/R: three forms of Joule heating — use I²R when current is common (series), V²/R when voltage is common (parallel); a 2 A current through 10 Ω dissipates 40 W.",
      "Energy = Pt: a 40 W lamp for 25 hours consumes 1 kWh — the electricity board's unit equals 3.6 × 10⁶ J, and billing is this multiplication.",
      "Convert units before substituting: mA to A and kΩ to Ω before P = I²R — 2 mA through 10 kΩ is (2 × 10⁻³)² × 10⁴ = 0.04 W, not 40 W.",
      "Quote the unit with the result: 'P = 40 W' or 'E = 1 kWh = 3.6 MJ' — watts for rates, kilowatt-hours for totals; the two answer different questions.",
    ],
    SWAP: {
      importantNotes: {
        "W = Fd cosθ; P = Fv.": "Mechanical-to-electrical bridge: W = Fd cos θ and P = Fv are the same ideas as W = VIt and P = VI — a motor lifting at F = 200 N, v = 0.5 m/s draws P = 100 W minimum; real motors draw more because efficiency is not 1.",
      },
    },
  },
  "class-11/physics/dc-circuits/07-work-and-power-in-electrical-circuits": {
    SWAP: {
      examShortTricks: {
        "\"Bulb: R = V²/P, I = P/V.\"": "Bulb arithmetic: R = V²/P and I = P/V — a '100 W, 220 V' bulb has R = 484 Ω and I = 0.45 A; run it at 110 V and P drops to V²/R = 25 W (quarter power at half voltage), the dimmer-switch physics.",
      },
    },
  },
  "class-11/physics/nuclear-physics/01-nucleus-discovery": {
    C: [
      "Rutherford's nuclear discovery — alpha particles through gold foil: most passed straight, ~1 in 8,000 bounced back; the atom is mostly empty space with a tiny dense positive core. Example: the large-angle rebounds were 'as if you fired a shell at tissue paper and it came back' — the scattering that created the nuclear model.",
      "Nuclear size and density — nucleus radius R = R₀A^(1/3) (R₀ = 1.2 fm), density constant ~2 × 10¹⁷ kg/m³. Example: nuclear density is ~10¹³× water's — a teaspoon of nuclear matter would mass a billion tonnes; the a^(1/3) law says density is independent of nucleus size.",
      "Composition — Z protons and N = A − Z neutrons: nuclear charge +Ze, mass number A the nucleon count. Example: carbon-12 has Z = 6, N = 6; uranium-238 has Z = 92, N = 146 — the neutron count grows faster than the proton count, the stability story in numbers.",
      "Isotopes and isobars — same Z different A (isotopes), same A different Z (isobars). Example: C-12, C-13, C-14 are isotopes (chemistry identical, nuclear behaviour not); C-14 and N-14 are isobars — the labels that organise every nuclear chart.",
    ],
    T: [
      "Find the neutron number for ²³⁸₉₂U: N = A − Z = 238 − 92 = 146 neutrons — then state the nuclear charge (+92e) and note that N > Z here because large nuclei need neutrons for stability.",
    ],
    KP: [
      "Convert units before substituting: nuclear radii in fermi (1 fm = 10⁻¹⁵ m) and masses in u (1 u = 1.66 × 10⁻²⁷ kg) — atomic-scale units are the native currency here.",
      "Quote the unit with the result: 'N = 146 neutrons' and 'R = 7.4 fm for A = 238' — the fermi and the count are the units of this topic; metres would be absurd.",
    ],
    SWAP: {
      examples: {
        "For ²³⁵₉₂U, N=235−92=143.": "Neutron count worked: for ²³⁵₉₂U, N = 235 − 92 = 143 — the isotope that fissions with slow neutrons; its ²³⁸ sibling with N = 146 does not, and the difference runs the nuclear industry.",
      },
      formulas: {
        "N=A−Z; nuclear charge=+Ze.": "Nucleus bookkeeping: N = A − Z neutrons and nuclear charge +Ze — ²³⁸₉₂U: N = 146, charge +92e; the two numbers label every nuclide on the chart.",
      },
      examShortTricks: {
        "N=A−Z; nuclear charge=+Ze.": "N = A − Z and charge +Ze: for any nuclide ʸₓX, subtract to get neutrons and read Z for the charge — two subtractions that answer half the nuclear-structure questions.",
      },
      examNotes: {
        "Find neutron number for ²³⁸₉₂U.": "Find neutron number for ²³⁸₉₂U: N = A − Z = 238 − 92 = 146 — and note the trend: heavy nuclei need N > Z (~1.5×) for stability, the neutron excess that makes fission fragments radioactive.",
      },
    },
  },
  "class-11/physics/nuclear-physics/03-fission-fusion": {
    C: [
      "Fission — a heavy nucleus splits (U-235 + n → Ba-141 + Kr-92 + 3n + ~200 MeV): the fragments' binding energy per nucleon exceeds the parent's, and the difference is released. Example: 1 kg of U-235 fissioning releases ~8 × 10¹³ J — two million times the burning of 1 kg of coal.",
      "Fusion — light nuclei merge (D + T → He-4 + n + 17.6 MeV): the curve of binding energy rises steeply at the light end. Example: the Sun converts 4 million tonnes of mass to energy every second by fusing hydrogen; a fusion gram outshines a fission kilogram per gram.",
      "Chain reaction and criticality — each fission's 2-3 neutrons can trigger more: subcritical (dies out), critical (steady), supercritical (exponential). Example: reactors hold k = 1 with control rods absorbing the excess neutrons; bombs run k ≫ 1 — the same physics with a dial between them.",
      "Energy accounting — Q = (m_initial − m_final)c² with 1 u c² = 931.5 MeV. Example: the U-235 fission's mass defect of ~0.215 u gives 0.215 × 931.5 ≈ 200 MeV per fission — the arithmetic every reactor design starts from.",
    ],
    KP: [
      "Fission splits a heavy nucleus into two mid-weight fragments plus neutrons — mass converts to energy because the fragments bind tighter per nucleon.",
      "Convert units before substituting: mass defects in u, energies in MeV via 1 u ↔ 931.5 MeV — mixing kg and joules here buries the answer in exponents.",
      "Quote the unit with the result: 'Q ≈ 200 MeV per fission' — MeV per event, J per kilogram; state which accounting you are using.",
    ],
    SWAP: {
      formulas: {
        "Q=(mi−mf)c²; 1 u c²≈931.5 MeV.": "Q-value: Q = (m_initial − m_final)c² with 1 u·c² ≈ 931.5 MeV — a 0.215 u defect in U-235 fission gives ~200 MeV; the conversion constant is the topic's centrepiece.",
      },
      examShortTricks: {
        "Q=(mi−mf)c²; 1 u c²≈931.5 MeV.": "Q = Δm·c² with 1 u → 931.5 MeV: count nucleons before and after, subtract masses, multiply by 931.5 — three lines from reaction to MeV, no kg or J needed.",
      },
    },
  },
  "class-11/physics/nuclear-physics/04-creation-and-annihilation-nuclear-fission-and-fusion": {
    C: [
      "Creation and annihilation — pair production (γ → e⁻ + e⁺ near a nucleus, needs E > 1.022 MeV) and annihilation (e⁺ + e⁻ → 2γ): mass and energy convert both ways at the rate c². Example: a 1.5 MeV photon makes an electron-positron pair costing 1.022 MeV, with the remainder as kinetic energy — matter from light, measured in the lab.",
      "Fission vs fusion energetics — both move UP the binding-energy-per-nucleon curve: heavy splits (U-235 → ~200 MeV), light merges (D-T → 17.6 MeV). Example: per nucleon, fusion releases ~3.5 MeV vs fission's ~0.9 — the sun outpowers reactors per gram, which is why fusion research persists.",
      "Conservation bookkeeping — charge, nucleon number and energy-momentum balance in every nuclear equation. Example: U-235 + n → Ba-141 + Kr-92 + 3n balances A (236 = 236) and Z (92 = 92) — the equation is checked before any energy is computed.",
    ],
    KP: [
      "Convert units before substituting: energies in MeV and masses in u ride together via 1 u c² = 931.5 MeV — the topic's unit system, not SI.",
      "Quote the unit with the result: '1.022 MeV threshold' and '17.6 MeV per fusion' — MeV per event; converting to joules only when totals over macroscopic amounts are asked.",
    ],
  },
  "class-11/physics/nuclear-physics/05-mass-defect-packing-fraction-binding-energy-per-nucleon": {
    SWAP: {
      examShortTricks: {
        "\"BE (MeV) = Δm (u) × 931.5.": "BE (MeV) = Δm (u) × 931.5: He-4's defect of 0.0304 u gives 28.3 MeV total, 7.07 MeV per nucleon — the per-nucleon division is what the binding-energy CURVE plots, and its peak near iron is where stability lives.",
      },
    },
  },
  "class-11/physics/thermal-expansion/01-linear-expansion-and-its-measurement": {
    SWAP: {
      importantNotes: {
        "Δl = αl₀ΔT; β = 2α, γ = 3α.": "Linear expansion: Δl = αl₀ΔT with β = 2α and γ = 3α following — a 10 m steel rail (α = 1.2 × 10⁻⁵/K) grows 1.2 mm per 10 K; the 2× and 3× come from squaring and cubing (1 + x)² ≈ 1 + 2x.",
      },
    },
  },
  "class-11/physics/thermal-expansion/02-cubical-and-superficial-expansion": {
    SWAP: {
      importantNotes: {
        "Δl = αl₀ΔT; β = 2α, γ = 3α.": "Expansion coefficients chain: Δl = αl₀ΔT gives β = 2α (area) and γ = 3α (volume) — a brass sheet (α = 2 × 10⁻⁵/K) has γ = 6 × 10⁻⁵/K; the 1.2 mm-per-10 K rail grows 3.6 mm³ per metre per 10 K in volume terms.",
      },
    },
  },
  "class-11/physics/thermal-expansion/02-cubical-superficial-expansion": {
    KP: [
      "γ = 3α for an isotropic solid: the cube's side grows by α, so its volume grows thrice — (1 + αΔT)³ ≈ 1 + 3αΔT for small ΔT.",
      "Superficial expansion β = 2α: the square's area grows twice as fast as its side — a 1 m² steel plate (α = 1.2 × 10⁻⁵) gains 24 × 10⁻⁶ m² per 10 K.",
      "Convert units before substituting: ΔT in K equals ΔT in °C (differences agree), but l₀ must be in the unit you want Δl in — metres with α per kelvin give metres.",
      "Quote the unit with the result: 'ΔV = 3.6 cm³' — coefficients carry K⁻¹, expansions carry the length unit cubed; state which.",
    ],
    SWAP: {
      importantNotes: {
        "Δl = αl₀ΔT; β = 2α, γ = 3α.": "The α → β → γ chain: linear Δl = αl₀ΔT, area ΔA = βA₀ΔT with β = 2α, volume ΔV = γV₀ΔT with γ = 3α — three formulas, one coefficient; measure α and the other two come free.",
      },
    },
  },
  "class-11/physics/thermal-expansion/03-liquid-expansion": {
    SWAP: {
      importantNotes: {
        "γ_abs = γ_app + γ_container.": "Liquid expansion needs two coefficients: γ_abs = γ_app + γ_container — mercury's apparent rise in glass understates its true expansion by the glass's own growth; the thermometer calibration bakes this in.",
        "Water: maximum density at 4 °C.": "Water's anomaly: maximum density at 4 °C, so lakes freeze from the TOP — the 4 °C layer sinks, insulating aquatic life under the ice; the one substance in the syllabus whose γ flips sign.",
      },
    },
  },
  "class-11/physics/thermal-expansion/04-dulong-and-petit-method-for-liquid-expansivity": {
    SWAP: {
      importantNotes: {
        "γ_abs = γ_app + γ_container.": "Dulong–Petit logic: weigh the liquid's overflow for a known temperature rise; γ_app = overflow/(V·ΔT), and the true γ_abs = γ_app + γ_vessel — the container's expansion must be added back, which is the method's whole point.",
        "Water: maximum density at 4 °C.": "Water's 4 °C anomaly in context: below 4 °C water EXPANDS on cooling — pipes burst from the freezing end, lakes stratify — the exception that proves expansion coefficients are usually positive.",
      },
    },
  },
  "class-11/physics/thermal-expansion/04-dulong-petit-method": {
    KP: [
      "ΔL = αLΔT: the linear expansion the Dulong–Petit apparatus measures — a heated rod pushes a lever, and the pointer's sweep reads ΔL from which α = ΔL/(LΔT) follows.",
      "Convert units before substituting: rod length in metres, temperature rise in K (equals °C difference), pointer readings scaled to actual extension before α is computed.",
      "Quote the unit with the result: 'α = 1.9 × 10⁻⁵ K⁻¹ (brass)' — per kelvin, quoted against the material; the value's smallness is the point, not an error.",
    ],
    SWAP: {
      importantNotes: {
        "γ_abs = γ_app + γ_container.": "Liquid vs solid bookkeeping: γ_abs = γ_app + γ_container — Dulong–Petit's apparent expansion under-measures the true one by the vessel's own growth; the correction is the method's reason for existing.",
        "Water: maximum density at 4 °C.": "Water's 4 °C maximum density: cooling from 4 to 0 °C EXPANDS water — the γ < 0 window that bursts pipes and floats ice; every other liquid in the syllabus expands monotonically.",
      },
    },
  },
};

export const ALIASES = {};
