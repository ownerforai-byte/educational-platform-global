import type { UnitDepth } from "./mindmap-depth";

/** Depth for the class-11 optics packs in unit-concepts-c11-physics-b.tsx. */
export const C11_PHYSICS_B_DEPTH: Record<string, UnitDepth> = {
  "reflection-at-curved-mirror": {
    unitFacts: [
      "The mirror formula 1/f = 1/u + 1/v works for both concave and convex mirrors with the Cartesian sign convention; f = R/2 always.",
      "A convex mirror always gives a virtual, erect, diminished image, which is why it is used as a rear-view mirror (wide field of view).",
    ],
    unitEdgeCases: [
      "The focal length of a concave mirror is negative in the Cartesian convention (focus is on the incident side), while it is positive for a convex mirror.",
      "For an object placed exactly at the focus F of a concave mirror, the image is at infinity: the special case that breaks the formula's numerical value.",
    ],
    unitExamAsked: [
      "NEB: 'Derive the mirror formula for a concave mirror.'",
      "CEE: 'Why is a convex mirror preferred as a rear-view mirror?'",
    ],
    unitCommonMistakes: [
      "Mixing the sign convention halfway through the substitution: choose Cartesian and keep it.",
      "Forgetting the minus sign in m = −v/u and then misreading an inverted image as erect.",
    ],
    leaves: {
      "c11p-mir-b1l1": {
        keyFacts: ["1/f = 1/u + 1/v with f = R/2: knowing any two of u, v, f gives the third."],
        edgeCases: ["For a virtual image (behind a mirror), v is positive in the Cartesian convention: the sign of v encodes the image type."],
        examAsked: ["NEB: 'An object 20 cm from a concave mirror of f = 15 cm. Find v.' (v = 60 cm, real)", "CEE: 'State the mirror formula and sign convention.'"],
        commonMistakes: ["Using f = R instead of f = R/2."],
      },
      "c11p-mir-b1l2": {
        keyFacts: ["m = −v/u = h'/h: |m| > 1 enlarged, m < 0 inverted (real), m > 0 erect (virtual)."],
        edgeCases: ["For a convex mirror m is always between 0 and 1: erect and diminished."],
        examAsked: ["CEE: 'An image is twice the object and inverted. What does that say about m?' (m = −2, real)"],
        commonMistakes: ["Dropping the minus sign and calling an inverted image erect."],
      },
      "c11p-mir-b2l1": {
        keyFacts: ["Concave: object beyond C → real, inverted, between F and C; at C → equal at C; between F and C → virtual, enlarged."],
        edgeCases: ["At the pole the image is at the pole with m ≈ +1: a degenerate case."],
        examAsked: ["NEB: 'Draw the ray diagram for an object between F and C of a concave mirror.'"],
        commonMistakes: ["Claiming a concave mirror always makes a real image: inside F it is virtual."],
      },
      "c11p-mir-b2l2": {
        keyFacts: ["Convex mirror: image always between P and F, virtual, erect, diminished regardless of object position."],
        edgeCases: ["The image never crosses the mirror, so a convex mirror cannot project onto a screen."],
        examAsked: ["CEE: 'Can a convex mirror form a real image? Explain.'"],
        commonMistakes: ["Assuming a convex mirror can form a real image for some object position."],
      },
    },
  },

  "refraction-at-plane-surfaces": {
    unitFacts: [
      "Snell's law: n₁ sin i = n₂ sin r; the refractive index μ = c/v also equals λ(vacuum)/λ(medium).",
      "Frequency does not change on refraction: only speed and wavelength do.",
    ],
    unitEdgeCases: [
      "Total internal reflection needs BOTH conditions: light going dense→rare AND the angle exceeding the critical angle.",
      "A glass slab shifts the ray laterally but the emergent ray is parallel to the incident ray: the net deviation is zero.",
    ],
    unitExamAsked: [
      "NEB: 'Derive the relation μ = real depth / apparent depth.'",
      "CEE: 'A diamond sparkles. Explain using critical angle.' (μ ≈ 2.4 → C ≈ 24°)",
    ],
    unitCommonMistakes: [
      "Using μ = sin r / sin i instead of sin i / sin r.",
      "Forgetting that TIR cannot happen going from rare to dense.",
    ],
    leaves: {
      "c11p-ref-b1l1": {
        keyFacts: ["n₁ sin i = n₂ sin r: the index multiplies the sine of the angle in that medium."],
        edgeCases: ["At i = 0 (normal incidence) the ray passes undeviated whatever the index."],
        examAsked: ["NEB: 'State Snell's law and define absolute refractive index.'", "CEE: 'Light enters glass at 45°; μ = 1.5. Find r.' (≈ 28°)"],
        commonMistakes: ["Measuring angles from the surface instead of from the normal."],
      },
      "c11p-ref-b1l2": {
        keyFacts: ["μ = c/v: light travels slower in a denser medium, but frequency stays fixed, so λ shrinks."],
        edgeCases: ["The refractive index depends on colour (dispersion): μ is not a single number for white light."],
        examAsked: ["CEE: 'Why does frequency remain constant during refraction?'"],
        commonMistakes: ["Claiming the frequency changes when light enters glass."],
      },
      "c11p-ref-b2l1": {
        keyFacts: ["sin C = 1/μ (for rare medium air): larger μ means a smaller critical angle."],
        edgeCases: ["If the rare medium is not air, use sin C = n(rare)/n(dense)."],
        examAsked: ["NEB: 'State conditions for TIR and derive sin C = 1/μ.'", "CEE: 'Critical angle of glass with μ = 1.5?' (≈ 42°)"],
        commonMistakes: ["Applying TIR when going air → glass."],
      },
      "c11p-ref-b2l2": {
        keyFacts: ["μ = real depth / apparent depth: a coin under water appears raised by a factor 1/μ."],
        edgeCases: ["Multiple layers each compress the apparent depth by their own μ."],
        examAsked: ["NEB: 'A tank 4 m deep, μ = 4/3. Apparent depth?' (3 m)"],
        commonMistakes: ["Inverting the ratio (apparent/real instead of real/apparent)."],
      },
    },
  },

  "refraction-through-prisms": {
    unitFacts: [
      "For a prism A = r₁ + r₂ and δ = i₁ + i₂ − A.",
      "At minimum deviation the ray passes symmetrically: i₁ = i₂ and r₁ = r₂ = A/2.",
    ],
    unitEdgeCases: [
      "The prism formula μ = sin((A+δmin)/2)/sin(A/2) holds ONLY at minimum deviation.",
      "For a thin prism δ ≈ (μ − 1)A: the same formula that explains dispersion.",
    ],
    unitExamAsked: [
      "NEB: 'Derive the prism formula μ = sin((A+δmin)/2)/sin(A/2).'",
      "CEE: 'Why does the deviation pass through a minimum as i₁ varies?'",
    ],
    unitCommonMistakes: [
      "Using the prism formula away from minimum deviation.",
      "Mixing A (angle of prism) with δ (deviation).",
    ],
    leaves: {
      "c11p-pri-b1l1": {
        keyFacts: ["The deviation is a sum of the turns at each face minus the prism angle: δ = i₁ + i₂ − A."],
        edgeCases: ["If the ray grazes the second face (i₂ = 90°), δ is at its extreme and the ray may emerge along the base."],
        examAsked: ["NEB: 'Show that δ = i₁ + i₂ − A.'"],
        commonMistakes: ["Adding A instead of subtracting it."],
      },
      "c11p-pri-b1l2": {
        keyFacts: ["δ is minimum when the ray inside the prism is parallel to the base: i₁ = i₂."],
        edgeCases: ["For each δ > δmin there are two values of i₁: the deviation curve is symmetric about δmin."],
        examAsked: ["CEE: 'How do you set a spectrometer at minimum deviation experimentally?'"],
        commonMistakes: ["Assuming minimum deviation happens at i₁ = A."],
      },
      "c11p-pri-b2l1": {
        keyFacts: ["Substituting r = A/2 and i = (A+δmin)/2 into μ = sin i / sin r gives the prism formula."],
        edgeCases: ["For A = 60° and δmin = 38°, μ ≈ 1.5: a typical spectrometer measurement."],
        examAsked: ["NEB: 'A prism of A = 60° gives δmin = 30°. Find μ.' (≈ 1.41)", "CEE: 'State the conditions used in the derivation.'"],
        commonMistakes: ["Forgetting to divide (A + δmin) by 2."],
      },
      "c11p-pri-b2l2": {
        keyFacts: ["For small A, sin θ ≈ θ, so δ ≈ (μ − 1)A: deviation is independent of the incident angle."],
        edgeCases: ["The thin-prism approximation fails for A > ~10°."],
        examAsked: ["CEE: 'Derive δ = (μ − 1)A for a thin prism.'"],
        commonMistakes: ["Using the thin-prism formula for a 60° prism."],
      },
    },
  },

  lenses: {
    unitFacts: [
      "The lens formula is 1/f = 1/v − 1/u (minus because both u and v are measured from the optic centre with the same sign convention).",
      "Power P = 1/f in dioptres: powers of thin lenses in contact add: P = P₁ + P₂.",
    ],
    unitEdgeCases: [
      "A concave lens always forms virtual, erect, diminished images for real objects.",
      "The lens maker's formula 1/f = (μ − 1)(1/R₁ − 1/R₂) shows f changes with the surrounding medium: a lens can even change sign underwater.",
    ],
    unitExamAsked: [
      "NEB: 'Derive the lens maker's formula.'",
      "CEE: 'A convex and concave lens in contact: combined power?' (algebraic sum)",
    ],
    unitCommonMistakes: [
      "Using the mirror formula's plus sign for lenses.",
      "Forgetting f must be in metres for power in dioptres.",
    ],
    leaves: {
      "c11p-len-b1l1": {
        keyFacts: ["1/f = 1/v − 1/u: with u negative (object on the left), a real image has v positive."],
        edgeCases: ["For a virtual image v is negative: the sign tells the story."],
        examAsked: ["NEB: 'An object 30 cm from a convex lens of f = 10 cm. Find v.' (15 cm)"],
        commonMistakes: ["Writing 1/f = 1/v + 1/u as for mirrors."],
      },
      "c11p-len-b1l2": {
        keyFacts: ["P = 1/f(m). Convex → P > 0, concave → P < 0; combined P = P₁ + P₂ for contact lenses."],
        edgeCases: ["A 100 cm focal length lens has P = 1 D, so cm must be converted to metres."],
        examAsked: ["CEE: 'Find the power of a concave lens of focal length 25 cm.' (−4 D)"],
        commonMistakes: ["Using centimetres in P = 1/f."],
      },
      "c11p-len-b2l1": {
        keyFacts: ["Convex: beyond 2F → real, inverted, between F and 2F; between F and 2F → beyond 2F; inside F → virtual, enlarged."],
        edgeCases: ["At 2F the image is equal and at 2F: the symmetric case."],
        examAsked: ["NEB: 'Draw a ray diagram for an object between F and 2F of a convex lens.'"],
        commonMistakes: ["Thinking a convex lens always makes a real image (inside F it is virtual)."],
      },
      "c11p-len-b2l2": {
        keyFacts: ["Simple microscope: M = 1 + D/f (image at near point); telescope: M = fo/fe."],
        edgeCases: ["A telescope's magnification is far smaller than a microscope's: different purpose (angular size of distant objects)."],
        examAsked: ["CEE: 'Why is fo long and fe short in a telescope?'"],
        commonMistakes: ["Swapping the objectives of microscope and telescope."],
      },
    },
  },

  dispersion: {
    unitFacts: [
      "Dispersion happens because μ varies with wavelength: violet bends more than red in glass.",
      "Dispersive power ω = (μv − μr)/(μy − 1) measures the spread relative to the mean deviation.",
    ],
    unitEdgeCases: [
      "A pure spectrum needs collimated light and a narrow slit: a wide slit overlaps adjacent colours.",
      "A rainbows is dispersion plus total internal reflection inside water droplets.",
    ],
    unitExamAsked: [
      "NEB: 'Define dispersive power and derive its expression.'",
      "CEE: 'Why is a flint-glass combination needed for an achromatic lens?'",
    ],
    unitCommonMistakes: [
      "Confusing deviation with dispersion: a prism can deviate a lot yet disperse little.",
      "Thinking chromatic aberration is only longitudinal: lateral aberration also exists (images of different colours differ in size).",
    ],
    leaves: {
      "c11p-dis-b1l1": {
        keyFacts: ["μ(violet) > μ(red): violet deviates more, so the spectrum runs from red (least bent) to violet (most)."],
        edgeCases: ["The spectral order is opposite to the wavelength's: longer λ bends less."],
        examAsked: ["NEB: 'Why does white light split on passing through a prism?'"],
        commonMistakes: ["Saying red bends most because it has more energy (it has less)."],
      },
      "c11p-dis-b1l2": {
        keyFacts: ["A pure spectrum separates colours without overlap: narrow slit + collimator + prism + screen/telescope."],
        edgeCases: ["An impure spectrum has overlapping bands."],
        examAsked: ["CEE: 'What is a pure spectrum and how is it obtained?'"],
        commonMistakes: ["Calling any coloured band a pure spectrum."],
      },
      "c11p-dis-b2l1": {
        keyFacts: ["Longitudinal chromatic aberration: f differs per colour; lateral: magnification differs per colour."],
        edgeCases: ["For a convex lens f(blue) < f(red): violet focuses closer."],
        examAsked: ["NEB: 'Define chromatic aberration and its types.'"],
        commonMistakes: ["Using the same f for all colours."],
      },
      "c11p-dis-b2l2": {
        keyFacts: ["Achromatism: two lenses in contact satisfy −f₁/f₂ = ω₁/ω₂ (crown converging + flint diverging)."],
        edgeCases: ["A perfect achromat needs glasses with high ω difference: hence the crown + flint combination."],
        examAsked: ["CEE: 'Derive the condition for an achromatic doublet.'"],
        commonMistakes: ["Using the same glass for both lenses (ω would cancel nothing)."],
      },
    },
  },
};
