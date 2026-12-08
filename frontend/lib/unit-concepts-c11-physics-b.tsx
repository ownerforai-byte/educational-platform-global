/**
 * Concept packs: class 11 physics, optics batch.
 * Build entries with the shared kit; see unit-concepts-extra.ts for the rules.
 */

import { C, br, leaf, sub, type UnitConcept } from "./unit-concept-kit";

export const CLASS11_PHYSICS_B: Record<string, UnitConcept> = {
  "reflection-at-curved-mirror": {
    name: "Reflection at Spherical Mirrors",
    summary: "Concave and convex mirrors, image formation and the mirror formula",
    annotations: [
      { id: "types", label: "Mirror types", formulaOrValue: "Concave (converging) · convex (diverging)", examNote: "NEB: Concave can form real or virtual images; convex always gives a virtual, diminished image.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "formula", label: "Mirror formula", formulaOrValue: "1/f = 1/u + 1/v · f = R/2", examNote: "CEE: Use the sign convention consistently; f is negative for a concave mirror in the Cartesian convention.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "sign", label: "Sign convention", formulaOrValue: "Distances measured from the pole; incident light +", examNote: "NEB: Distances opposite to incident light are negative: state the convention before substituting.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "mag", label: "Magnification", formulaOrValue: "m = −v/u = h'/h", examNote: "CEE: m negative → inverted (real); m positive → erect (virtual).", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "app", label: "Applications", formulaOrValue: "Concave: shaving mirror, headlight · Convex: rear-view", examNote: "NEB: Convex mirrors give a wider field of view; concave ones concentrate light.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <path d="M 450 150 Q 380 280 450 410" fill="none" stroke={C.slate} strokeWidth="4" />
        <line x1="120" y1="280" x2="450" y2="280" stroke={C.gray} strokeWidth="1.5" strokeDasharray="5 4" />
        <circle cx="450" cy="280" r="5" fill={C.gray} />
        <text x="452" y="300" fill={C.gray} fontSize="9">P</text>
        <circle cx="330" cy="280" r="4" fill={C.amber} />
        <text x="315" y="300" fill={C.amber} fontSize="9">F</text>
        <circle cx="210" cy="280" r="4" fill={C.red} />
        <text x="195" y="300" fill={C.red} fontSize="9">C</text>
        <line x1="150" y1="230" x2="420" y2="200" stroke={C.blue} strokeWidth="2" markerEnd="url(#arrow-cyan)" />
        <line x1="420" y1="200" x2="560" y2="180" stroke={C.blue} strokeWidth="2" markerEnd="url(#arrow-cyan)" />
        <line x1="150" y1="330" x2="420" y2="360" stroke={C.green} strokeWidth="2" markerEnd="url(#arrow-emerald)" />
        <line x1="420" y1="360" x2="560" y2="380" stroke={C.green} strokeWidth="2" markerEnd="url(#arrow-emerald)" />
      </g>
    ),
    branches: [
      br("uc-mir-image", "Image Formation", C.blue, -60, 1, [
        sub("uc-mir-1", "Ray Diagram Results", "Where the image lands.", [
          leaf("c11p-mir-b1l1", "Mirror formula", "Relates u, v, f", "1/f = 1/u + 1/v", "NEB: Define the sign convention, then apply the formula to one numerical.", 1),
          leaf("c11p-mir-b1l2", "Magnification", "Size and orientation", "m = −v/u", "CEE: For a convex mirror m is always positive and < 1.", 2),
        ]),
      ]),
      br("uc-mir-cases", "Special Cases", C.amber, 0, 2, [
        sub("uc-mir-2", "Object Position Table", "The classic table.", [
          leaf("c11p-mir-b2l1", "Concave cases", "From infinity to inside F", "real ↔ virtual flip at F", "NEB: Object at C gives an equal, inverted, real image at C; inside F it is virtual and enlarged.", 1),
          leaf("c11p-mir-b2l2", "Convex case", "Always virtual, erect, diminished", "between P and F", "CEE: State why a convex mirror is used as a rear-view mirror (wide field, erect image).", 2),
        ]),
      ]),
    ],
  },

  "refraction-at-plane-surfaces": {
    name: "Refraction at Plane Surfaces",
    summary: "Snell's law, refractive index, real vs apparent depth and total internal reflection",
    annotations: [
      { id: "snell", label: "Snell's law", formulaOrValue: "μ = sin i / sin r", examNote: "NEB: Define μ and state that sin i/sin r is constant for a pair of media.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "speed", label: "Refractive index", formulaOrValue: "μ = c/v = λ(vacuum)/λ(medium)", examNote: "CEE: Light slows in a denser medium; frequency stays the same, wavelength shrinks.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "depth", label: "Real & apparent depth", formulaOrValue: "μ = real depth / apparent depth", examNote: "NEB: A coin in water looks raised; the pool looks shallower.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "tir", label: "Total internal reflection", formulaOrValue: "sin C = 1/μ (dense → rare)", examNote: "CEE: Only when light goes dense→rare and i > C; optical fibres use it.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "shift", label: "Lateral shift", formulaOrValue: "t·sin(i−r)/cos r", examNote: "NEB: A glass slab shifts the ray sideways but the emergent ray is parallel to the incident one.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <rect x="150" y="280" width="600" height="160" fill={C.blue} fillOpacity="0.12" />
        <line x1="150" y1="280" x2="750" y2="280" stroke={C.slate} strokeWidth="2.5" />
        <line x1="450" y1="200" x2="450" y2="360" stroke={C.gray} strokeWidth="1.5" strokeDasharray="5 4" />
        <line x1="330" y1="180" x2="450" y2="280" stroke={C.amber} strokeWidth="2.5" markerEnd="url(#arrow-amber)" />
        <line x1="450" y1="280" x2="500" y2="380" stroke={C.red} strokeWidth="2.5" markerEnd="url(#arrow-red)" />
        <text x="300" y="200" fill={C.amber} fontSize="10">i</text>
        <text x="455" y="340" fill={C.red} fontSize="10">r</text>
        <text x="200" y="310" fill={C.blue} fontSize="10">rarer (air)</text>
        <text x="200" y="350" fill={C.slate} fontSize="10">denser (glass/water)</text>
      </g>
    ),
    branches: [
      br("uc-refr-law", "The Law", C.blue, -60, 1, [
        sub("uc-refr-1", "Snell & Index", "Bending explained.", [
          leaf("c11p-ref-b1l1", "Snell's law", "sin i / sin r constant", "n₁sin i = n₂sin r", "NEB: State the law, define the refractive index, and give one example (light bending toward the normal in glass).", 1),
          leaf("c11p-ref-b1l2", "Refractive index", "Ratio of speeds", "μ = c/v", "CEE: Explain why frequency is unchanged while both speed and wavelength drop.", 2),
        ]),
      ]),
      br("uc-refr-app", "Consequences", C.purple, 0, 2, [
        sub("uc-refr-2", "TIR & Depth", "Two exam-tested effects.", [
          leaf("c11p-ref-b2l1", "Total internal reflection", "Beyond the critical angle", "sin C = 1/μ", "NEB: State both conditions for TIR and name two applications (fibre, diamond sparkle).", 1),
          leaf("c11p-ref-b2l2", "Apparent depth", "Objects look raised", "μ = real/apparent", "CEE: Compute apparent depth of a 4 m pool with μ = 1.33 (≈ 3 m).", 2),
        ]),
      ]),
    ],
  },

  "refraction-through-prisms": {
    name: "Refraction Through a Prism",
    summary: "Deviation, minimum deviation and the refractive index formula",
    annotations: [
      { id: "dev", label: "Deviation", formulaOrValue: "δ = i₁ + i₂ − A", examNote: "NEB: Angle of prism A = r₁ + r₂; deviation is the total turn of the ray.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "min", label: "Minimum deviation", formulaOrValue: "At δ(min): i₁ = i₂, r₁ = r₂ = A/2", examNote: "CEE: The ray passes symmetrically at minimum deviation; this is what a spectrometer sets.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "mu", label: "Prism formula", formulaOrValue: "μ = sin((A + δmin)/2) / sin(A/2)", examNote: "NEB: Derive it from Snell's law at both faces with the minimum-deviation conditions.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "thin", label: "Thin prism", formulaOrValue: "δ ≈ (μ − 1)A", examNote: "CEE: Small-angle approximation: useful for lenses and atmospheric refraction.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "disp", label: "Dispersion link", formulaOrValue: "μ differs per colour → δ differs", examNote: "NEB: Violet bends most (largest μ), red least; this is why a prism splits white light.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <polygon points="450,150 330,380 570,380" fill={C.blue} fillOpacity="0.08" stroke={C.blue} strokeWidth="2.5" />
        <line x1="200" y1="230" x2="375" y2="275" stroke={C.amber} strokeWidth="2.5" markerEnd="url(#arrow-amber)" />
        <line x1="375" y1="275" x2="520" y2="290" stroke={C.red} strokeWidth="2.5" />
        <line x1="520" y1="290" x2="700" y2="330" stroke={C.red} strokeWidth="2.5" markerEnd="url(#arrow-red)" />
        <line x1="375" y1="275" x2="520" y2="290" stroke={C.gray} strokeWidth="1.5" strokeDasharray="5 4" />
        <text x="450" y="360" fill={C.blue} fontSize="10">A</text>
        <text x="540" y="320" fill={C.red} fontSize="10">δ</text>
      </g>
    ),
    branches: [
      br("uc-pr-dev", "Deviation", C.blue, -60, 1, [
        sub("uc-pr-1", "Geometry of the Prism", "Two refractions.", [
          leaf("c11p-pri-b1l1", "Deviation formula", "Total turn of the ray", "δ = i₁ + i₂ − A", "NEB: Derive A = r₁ + r₂ and δ = i₁ + i₂ − A from the prism geometry.", 1),
          leaf("c11p-pri-b1l2", "Minimum deviation", "Symmetric passage", "i₁ = i₂ at δmin", "CEE: Explain why the emergent ray grazes the base at minimum deviation.", 2),
        ]),
      ]),
      br("uc-pr-mu", "Prism Formula", C.amber, 0, 2, [
        sub("uc-pr-2", "Measuring μ", "The formula used in labs.", [
          leaf("c11p-pri-b2l1", "Derivation", "Snell at both faces", "μ = sin((A+δmin)/2)/sin(A/2)", "NEB: Derive the prism formula and state the conditions i₁ = i₂.", 1),
          leaf("c11p-pri-b2l2", "Thin prism", "Small angle", "δ = (μ − 1)A", "CEE: Compare a thin prism's deviation with a lens's focal behaviour.", 2),
        ]),
      ]),
    ],
  },

  lenses: {
    name: "Spherical Lenses",
    summary: "Convex and concave lenses, lens formula, magnification, power and the lens maker's formula",
    annotations: [
      { id: "types", label: "Lens types", formulaOrValue: "Convex (converging) · concave (diverging)", examNote: "NEB: Convex can form real or virtual images; concave always gives virtual, diminished ones.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "formula", label: "Lens formula", formulaOrValue: "1/f = 1/v − 1/u", examNote: "CEE: Note the minus vs the mirror's plus: state the convention first.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "power", label: "Power", formulaOrValue: "P = 1/f (metres) · unit dioptre D", examNote: "NEB: P positive for convex, negative for concave; powers add for lenses in contact.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "maker", label: "Lens maker's formula", formulaOrValue: "1/f = (μ − 1)(1/R₁ − 1/R₂)", examNote: "CEE: Depends on both the material's μ and the two radii of curvature.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "mag", label: "Magnification", formulaOrValue: "m = v/u = h'/h", examNote: "NEB: For the microscope/telescope, ask whether the image is angularly or linearly magnified.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <ellipse cx="450" cy="280" rx="26" ry="120" fill={C.blue} fillOpacity="0.12" stroke={C.blue} strokeWidth="2.5" />
        <line x1="120" y1="280" x2="750" y2="280" stroke={C.gray} strokeWidth="1.5" strokeDasharray="5 4" />
        <circle cx="450" cy="280" r="4" fill={C.gray} />
        <circle cx="360" cy="280" r="4" fill={C.amber} />
        <circle cx="270" cy="280" r="4" fill={C.amber} />
        <text x="355" y="300" fill={C.amber} fontSize="9">F</text>
        <text x="265" y="300" fill={C.amber} fontSize="9">F</text>
        <line x1="180" y1="230" x2="430" y2="255" stroke={C.red} strokeWidth="2" markerEnd="url(#arrow-red)" />
        <line x1="430" y1="255" x2="640" y2="330" stroke={C.red} strokeWidth="2" markerEnd="url(#arrow-red)" />
        <line x1="180" y1="330" x2="640" y2="245" stroke={C.green} strokeWidth="2" markerEnd="url(#arrow-emerald)" />
      </g>
    ),
    branches: [
      br("uc-lens-form", "Lens Formula & Power", C.blue, -60, 1, [
        sub("uc-lens-1", "The Core Relations", "Formula, power, maker.", [
          leaf("c11p-len-b1l1", "Lens formula", "Relates u, v, f", "1/f = 1/v − 1/u", "NEB: Apply the formula with signs for one numerical (object beyond 2F of convex).", 1),
          leaf("c11p-len-b1l2", "Power", "Reciprocal focal length in metres", "P = 1/f", "CEE: A concave lens of f = −25 cm has P = −4 D; combined lenses add powers.", 2),
        ]),
      ]),
      br("uc-lens-im", "Images & Instruments", C.amber, 0, 2, [
        sub("uc-lens-2", "Where and How Big", "Cases and devices.", [
          leaf("c11p-len-b2l1", "Case table", "Object position → image nature", "inside F → virtual, erect, enlarged", "NEB: Draw the ray diagram for an object between F and 2F (real, inverted, enlarged beyond 2F).", 1),
          leaf("c11p-len-b2l2", "Microscope & telescope", "Angular magnification", "M = 1 + D/f (simple)", "CEE: A telescope needs a long-f objective and a short-f eyepiece; M = fo/fe.", 2),
        ]),
      ]),
    ],
  },

  dispersion: {
    name: "Dispersion, Spectrum & Achromatism",
    summary: "Splitting white light, dispersive power and the removal of chromatic aberration",
    annotations: [
      { id: "cause", label: "Cause", formulaOrValue: "μ(violet) > μ(red) in glass", examNote: "NEB: Different colours have different speeds in the medium, so they bend by different amounts.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.purple },
      { id: "spec", label: "Pure spectrum", formulaOrValue: "VIBGYOR in order", examNote: "CEE: A pure spectrum needs parallel light and parallel-emergent rays per colour (slit + collimator + prism + screen).", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.blue },
      { id: "power", label: "Dispersive power", formulaOrValue: "ω = (μv − μr)/(μy − 1)", examNote: "NEB: ω measures the SPREAD relative to the bend: a material can bend a lot yet disperse little.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "aber", label: "Chromatic aberration", formulaOrValue: "Longitudinal (f differs), lateral (size differs)", examNote: "CEE: Blue focuses closer than red (f(blue) < f(red)) for a convex lens.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.red },
      { id: "achro", label: "Achromatism", formulaOrValue: "Two lenses: −f₁/f₂ = ω₁/ω₂", examNote: "NEB: A converging crown lens paired with a diverging flint lens cancels the colour spread.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.green },
    ],
    renderSvg: () => (
      <g>
        <polygon points="400,160 300,360 500,360" fill={C.blue} fillOpacity="0.08" stroke={C.blue} strokeWidth="2.5" />
        <line x1="200" y1="255" x2="360" y2="270" stroke="#ffffff" strokeWidth="2.5" markerEnd="url(#arrow)" />
        {[[620, 300, C.red], [640, 320, C.amber], [660, 340, C.green], [680, 360, C.blue], [700, 380, C.purple]].map(([x, y, col], i) => (
          <line key={i} x1="420" y1="280" x2={x as number} y2={y as number} stroke={String(col)} strokeWidth="2" />
        ))}
        <text x="720" y="300" fill={C.red} fontSize="9">R</text>
        <text x="720" y="385" fill={C.purple} fontSize="9">V</text>
        <text x="200" y="240" fill="#e2e8f0" fontSize="10">white</text>
      </g>
    ),
    branches: [
      br("uc-disp-cause", "Dispersion", C.purple, -60, 1, [
        sub("uc-disp-1", "Why Colours Split", "μ depends on λ.", [
          leaf("c11p-dis-b1l1", "Varying refractive index", "Violet bends most, red least", "μv > μr", "NEB: Explain with the deviation δ = (μ − 1)A for a thin prism, so larger μ → larger δ.", 1),
          leaf("c11p-dis-b1l2", "Pure spectrum", "Slit, collimator, prism, screen", "one ray per colour", "CEE: Explain why a narrow slit gives a sharper spectrum.", 2),
        ]),
      ]),
      br("uc-disp-achro", "Aberration & Achromatism", C.green, 0, 2, [
        sub("uc-disp-2", "Removing the Blur", "Two lenses cancel.", [
          leaf("c11p-dis-b2l1", "Chromatic aberration", "f varies with colour", "f(blue) < f(red)", "NEB: Distinguish longitudinal from lateral chromatic aberration with a diagram.", 1),
          leaf("c11p-dis-b2l2", "Achromatic pair", "Crown convex + flint concave", "−f₁/f₂ = ω₁/ω₂", "CEE: Derive the condition and explain why a telescope objective is achromatic.", 2),
        ]),
      ]),
    ],
  },
};

export const CLASS11_PHYSICS_B_SUBJECTS: Record<string, string> = {
  "reflection-at-curved-mirror": "physics",
  "refraction-at-plane-surfaces": "physics",
  "refraction-through-prisms": "physics",
  lenses: "physics",
  dispersion: "physics",
};
