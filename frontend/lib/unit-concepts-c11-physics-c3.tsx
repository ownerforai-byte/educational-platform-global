/**
 * Concept packs: class 11 physics, electric-field unit.
 * Build entries with the shared kit; see unit-concepts-extra.ts for the rules.
 */

import { C, br, leaf, sub, type UnitConcept } from "./unit-concept-kit";
import type { UnitDepth } from "./mindmap-depth";

export const CONCEPTS: Record<string, UnitConcept> = {
  "electric-field": {
    name: "Electric Field",
    summary: "Field intensity, field lines, dipole, Gauss law and its applications to shell, line charge and plane conductor",
    annotations: [
      { id: "intensity", label: "Field intensity", formulaOrValue: "E = F/q = kQ/r²", examNote: "NEB: E is a vector; define it as force per unit positive test charge and state its unit N/C = V/m.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "lines", label: "Field lines", formulaOrValue: "start on +, end on −", examNote: "CEE: Lines never cross and are denser where E is stronger; tangent gives direction.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "dipole", label: "Electric dipole", formulaOrValue: "p = q·2a · τ = pE sinθ", examNote: "NEB: On the axial line E = 2kp/r³, on the equatorial line E = kp/r³, both along/opposite p.", labelX: 130, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "flux", label: "Electric flux & Gauss", formulaOrValue: "Φ = E·A cosθ = q_enc/ε₀", examNote: "CEE: Flux through a closed surface depends only on the enclosed charge, not on its shape or position.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "applications", label: "Gauss applications", formulaOrValue: "shell: E = 0 in, kQ/r² out · σ/ε₀ plane", examNote: "NEB: Inside a charged shell E = 0 but V = kQ/R; for a conductor surface E = σ/ε₀.", labelX: 660, labelY: 460, targetX: 440, targetY: 350, controlX: 560, controlY: 430, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <circle cx="450" cy="260" r="130" fill="none" stroke={C.gray} strokeWidth="1.2" strokeDasharray="6 5" />
        <circle cx="450" cy="260" r="12" fill={C.red} fillOpacity="0.85" />
        <text x="457" y="245" fill={C.red} fontSize="10">+Q</text>
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          const x1 = 450 + 20 * Math.cos(rad);
          const y1 = 260 + 20 * Math.sin(rad);
          const x2 = 450 + 125 * Math.cos(rad);
          const y2 = 260 + 125 * Math.sin(rad);
          return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.blue} strokeWidth="1.6" />;
        })}
        <line x1="450" y1="260" x2="450" y2="135" stroke={C.blue} strokeWidth="2" />
        <polygon points="450,130 445,142 455,142" fill={C.blue} />
        <text x="480" y="120" fill={C.blue} fontSize="10">E = kQ/r²</text>
        <text x="300" y="250" fill={C.gray} fontSize="9">Gaussian surface</text>
        <text x="300" y="265" fill={C.amber} fontSize="10">Φ = q/ε₀</text>
        <line x1="330" y1="285" x2="425" y2="275" stroke={C.purple} strokeWidth="1.5" strokeDasharray="4 3" />
        <text x="500" y="330" fill={C.purple} fontSize="10">p = q·2a</text>
        <line x1="480" y1="330" x2="530" y2="330" stroke={C.purple} strokeWidth="2" />
        <line x1="505" y1="330" x2="505" y2="395" stroke={C.green} strokeWidth="1.5" strokeDasharray="4 3" />
        <text x="512" y="400" fill={C.green} fontSize="9">field lines never cross</text>
      </g>
    ),
    branches: [
      br("uc-ef-field", "Field & Dipole", C.blue, -60, 1, [
        sub("uc-ef-1", "Intensity & Lines", "E = kQ/r², field lines and the dipole.", [
          leaf("c11p-ef-b1l1", "Electric field intensity", "Force per unit positive test charge", "E = F/q = kQ/r²", "NEB: Define E = F/q (vector, N/C) and superpose fields as vectors, not scalars.", 1),
          leaf("c11p-ef-b1l2", "Field lines & dipole", "Direction map and dipole field", "E_axial = 2kp/r³ · E_eq = kp/r³", "CEE: Lines start on + and end on −, never cross; state the dipole direction relative to p.", 2),
        ]),
      ]),
      br("uc-ef-gauss", "Gauss Law", C.amber, 60, 2, [
        sub("uc-ef-2", "Flux & Applications", "Φ = q/ε₀ and standard fields.", [
          leaf("c11p-ef-b2l1", "Gauss law & flux", "Flux through a closed surface", "Φ = E·A cosθ = q_enc/ε₀", "NEB: Flux depends only on enclosed charge; state that E is the NET field on the surface.", 1),
          leaf("c11p-ef-b2l2", "Gauss applications", "Shell, line charge, plane conductor", "E_shell = kQ/r² · E_line = λ/2πε₀r · E_plane = σ/2ε₀", "CEE: Inside a shell E = 0; at a conductor surface E = σ/ε₀ (field just outside).", 2),
        ]),
      ]),
    ],
  },
};

export const SUBJECTS: Record<string, string> = {
  "electric-field": "physics",
};

export const DEPTH: Record<string, UnitDepth> = {
  "electric-field": {
    unitFacts: [
      "The electric field is a VECTOR field: E at a point is the vector sum of kQ/r² terms, so equal charges can cancel at a midpoint while the potential there doubles.",
      "Gauss law Φ = q_enc/ε₀ holds for ANY closed surface, but it only lets you COMPUTE E when symmetry fixes its magnitude and direction (sphere, cylinder, infinite plane).",
      "Field lines are a bookkeeping device: their density is proportional to E, they start on positive and end on negative charge, and they never form closed loops in electrostatics.",
    ],
    unitEdgeCases: [
      "Inside a charged conducting shell E = 0 (Gaussian surface encloses no charge), yet V is kQ/R, not zero: zero field does not mean zero potential.",
      "For a thin charged SHEET E = σ/2ε₀ on both sides, but just outside a CONDUCTOR E = σ/ε₀: the conductor's surface charge has the field on one side only.",
      "A dipole's field falls as 1/r³, faster than the 1/r² of a point charge, because +q and −q nearly cancel at large distance.",
    ],
    unitExamAsked: [
      "NEB: 'Define electric field intensity and derive E = kQ/r² for a point charge.' — E = F/q with F = kQq/r².",
      "NEB: 'State Gauss law and use it to find the field of a uniformly charged spherical shell.' — E = 0 inside, kQ/r² outside.",
      "CEE: 'A charge q sits at the centre of a cube. What is the flux through one face?' — q/6ε₀ by symmetry.",
    ],
    unitCommonMistakes: [
      "Adding field magnitudes as scalars. E is a vector: resolve into components before summing.",
      "Applying Gauss law with E outside the integral when E is not uniform on the chosen surface.",
      "Writing E = σ/2ε₀ for the field at the surface of a conductor instead of σ/ε₀.",
    ],
    leaves: {
      "c11p-ef-b1l1": {
        keyFacts: [
          "E = kQ/r² points away from positive charge and toward negative charge; the test charge q must be small so it does not disturb the source.",
          "k = 1/4πε₀ ≈ 9×10⁹ N·m²/C², so a 1 μC charge gives E ≈ 9×10³ N/C at 1 m.",
        ],
        edgeCases: [
          "E is undefined exactly at a point charge (r = 0), and the field inside a conductor in equilibrium is zero.",
          "At the midpoint between two equal positive charges E = 0 but between +q and −q E = 2kQ/r², doubled.",
        ],
        examAsked: [
          "NEB: 'Define electric field intensity and write its SI unit.'",
          "CEE: 'Two charges +4 μC and −4 μC are 0.2 m apart. Find E at the midpoint.' — E = 2kQ/r² = 7.2×10⁶ N/C.",
        ],
        commonMistakes: [
          "Confusing E = kQ/r² (field) with F = kQq/r² (force) and dropping the second charge.",
          "Using metres with centimetres given, so r is off by 10².",
        ],
      },
      "c11p-ef-b1l2": {
        keyFacts: [
          "Field lines are closer together where E is stronger: density of lines ∝ magnitude of E.",
          "For a dipole, E on the axial line is 2kp/r³ and on the equatorial line kp/r³, i.e. half, with opposite direction relative to p.",
        ],
        edgeCases: [
          "Lines from a charge near a conducting plate meet it at 90° because the surface is equipotential.",
          "A uniform field is drawn as equally spaced parallel lines, which is the field between two large charged plates away from the edges.",
        ],
        examAsked: [
          "NEB: 'What are electric field lines? Write any two properties.'",
          "CEE: 'Show that the axial field of a dipole is twice the equatorial field at the same distance.'",
        ],
        commonMistakes: [
          "Drawing field lines that cross, or ending them in mid-air instead of on a charge.",
          "Forgetting that the equatorial field of a dipole is opposite in direction to p.",
        ],
      },
      "c11p-ef-b2l1": {
        keyFacts: [
          "Electric flux is a scalar: Φ = E·A cosθ, maximum when the field is normal to the area, zero when parallel to it.",
          "Gauss law: the net flux through any closed surface is q_enc/ε₀, independent of the size or shape of the surface.",
        ],
        edgeCases: [
          "A charge OUTSIDE a closed surface contributes zero net flux: every field line entering leaves again.",
          "A charge exactly on the surface is ambiguous; the usual treatment encloses half its flux (q/2ε₀).",
        ],
        examAsked: [
          "NEB: 'State Gauss law and express it mathematically.'",
          "CEE: 'A charge 8.85 μC is enclosed. Find the net flux.' — Φ = q/ε₀ ≈ 10⁶ N·m²/C.",
        ],
        commonMistakes: [
          "Using the total charge in space instead of only the charge INSIDE the closed surface.",
          "Treating flux as a vector, or forgetting cosθ when the area is tilted.",
        ],
      },
      "c11p-ef-b2l2": {
        keyFacts: [
          "Charged shell: E = 0 for r < R (like a conductor) and E = kQ/r² for r > R, as if all charge sat at the centre.",
          "Infinite line charge: E = λ/2πε₀r; infinite plane sheet: E = σ/2ε₀; conductor surface: E = σ/ε₀.",
        ],
        edgeCases: [
          "The shell result is exact only for a spherically symmetric charge distribution; a solid uniformly charged sphere gives E = kQr/R³ inside.",
          "The plane-sheet field does not depend on distance from the sheet: it is uniform on both sides.",
        ],
        examAsked: [
          "NEB: 'Use Gauss law to find the field inside and outside a uniformly charged spherical shell.'",
          "CEE: 'Surface charge density 17.7 μC/m² on a conductor. Find E just outside.' — E = σ/ε₀ = 2×10⁶ N/C.",
        ],
        commonMistakes: [
          "Claiming E inside the shell is kQ/R² instead of zero.",
          "Using σ/2ε₀ at the surface of a conductor, where it should be σ/ε₀.",
        ],
      },
    },
  },
};
