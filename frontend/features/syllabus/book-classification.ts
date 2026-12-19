export interface BookClassificationSpec {
  code: string;
  title: string;
  levelHighlight: string;
  unitIds: string[];
}

export interface BookClassificationGroup<T> {
  code: string;
  title: string;
  levelHighlight: string;
  units: Array<{ unit: T; bookOrder: number }>;
  totalHours: number;
}

/**
 * Higher-level NEB CDC textbook groupings (in official book order) across all
 * Class 11 & Class 12 subjects, with highlighting classification level labels.
 */
export const BOOK_CLASSIFICATION_MAP: Record<
  string,
  Record<string, BookClassificationSpec[]>
> = {
  "class-11-notes": {
    physics: [
      {
        code: "Part I",
        title: "Mechanics",
        levelHighlight:
          "Foundation Level · Measurement, motion, forces, energy, gravitation & elasticity",
        unitIds: [
          "physical-quantities",
          "vectors",
          "kinematics",
          "dynamics",
          "work-energy-and-power",
          "circular-motion",
          "gravitation",
          "elasticity",
        ],
      },
      {
        code: "Part II",
        title: "Heat & Thermodynamics",
        levelHighlight:
          "Thermal Level · Temperature, expansion, calorimetry, heat flow & kinetic gas laws",
        unitIds: [
          "heat-and-temperature",
          "thermal-expansion",
          "quantity-of-heat",
          "rate-of-heat-flow",
          "ideal-gas",
        ],
      },
      {
        code: "Part III",
        title: "Optics",
        levelHighlight:
          "Geometrical Optics Level · Curved mirrors, refraction, prisms, lenses & dispersion",
        unitIds: [
          "reflection-at-curved-mirror",
          "refraction-at-plane-surfaces",
          "refraction-through-prisms",
          "lenses",
          "dispersion",
        ],
      },
      {
        code: "Part IV",
        title: "Electricity & Magnetism",
        levelHighlight:
          "Electrostatics & Circuits Level · Charge, field, potential, capacitance & DC networks",
        unitIds: [
          "electric-charges",
          "electric-field",
          "potential-potential-difference-and-potential-energy",
          "capacitor",
          "dc-circuits",
        ],
      },
      {
        code: "Part V",
        title: "Modern Physics",
        levelHighlight:
          "Quantum & Frontier Level · Nuclear structure, solid-state matter & modern physics trends",
        unitIds: ["nuclear-physics", "solids", "recent-trends-in-physics"],
      },
    ],
    chemistry: [
      {
        code: "Part I",
        title: "General & Physical Chemistry",
        levelHighlight:
          "Theoretical & Quantitative Level · Mole concept, quantum atom, bonding, redox & equilibrium",
        unitIds: [
          "foundation-and-fundamentals",
          "stoichiometry",
          "atomic-structure",
          "classification-of-elements-and-periodic-table",
          "chemical-bonding-and-shapes-of-molecules",
          "oxidation-and-reduction",
          "states-of-matter",
          "chemical-equilibrium",
        ],
      },
      {
        code: "Part II",
        title: "Inorganic Chemistry",
        levelHighlight:
          "Elemental & Coordination Level · Non-metals, reactive metals & bio-inorganic roles",
        unitIds: [
          "chemistry-of-non-metals",
          "chemistry-of-metals",
          "bio-inorganic-chemistry",
        ],
      },
      {
        code: "Part III",
        title: "Organic Chemistry",
        levelHighlight:
          "Carbon-Framework Level · Nomenclature, isomerism, mechanisms & aliphatic/aromatic hydrocarbons",
        unitIds: [
          "basic-concept-of-organic-chemistry",
          "fundamental-principles-of-organic-chemistry",
          "hydrocarbons",
          "aromatic-hydrocarbons",
        ],
      },
      {
        code: "Part IV",
        title: "Applied Chemistry",
        levelHighlight:
          "Industrial & Applied Level · Chemical engineering fundamentals & industrial syntheses",
        unitIds: [
          "fundamentals-of-applied-chemistry",
          "modern-chemical-manufactures",
        ],
      },
    ],
    biology: [
      {
        code: "Part A",
        title: "Botany",
        levelHighlight:
          "Plant & Cellular Level · Biomolecules, cell division, plant taxonomy, microbes & ecology",
        unitIds: [
          "biomolecules-and-cell-biology",
          "floral-diversity",
          "introductory-microbiology",
          "ecology",
          "vegetation",
        ],
      },
      {
        code: "Part B",
        title: "Zoology",
        levelHighlight:
          "Animal & Evolutionary Level · Origin of life, animal phyla, adaptation & wildlife conservation",
        unitIds: [
          "introduction-to-biology",
          "evolutionary-biology",
          "faunal-diversity",
          "biota-and-environment",
          "conservation-biology",
        ],
      },
    ],
    mathematics: [
      {
        code: "Group I",
        title: "Algebra & Trigonometry",
        levelHighlight:
          "Symbolic & Structural Level · Logic, sets, real numbers, functions, matrices & trigonometry",
        unitIds: ["algebra", "trigonometry"],
      },
      {
        code: "Group II",
        title: "Geometry & Vectors",
        levelHighlight:
          "Spatial & Coordinate Level · Straight lines, pair of lines, circles & vector operations",
        unitIds: ["analytic-geometry", "vectors"],
      },
      {
        code: "Group III",
        title: "Statistics, Calculus & Applied",
        levelHighlight:
          "Analytical & Applied Level · Dispersion, probability, limits, derivatives, integrals & mechanics",
        unitIds: [
          "statistics-and-probability",
          "calculus",
          "computational-methods-or-mechanics",
        ],
      },
    ],
    english: [
      {
        code: "Section I",
        title: "Language Development",
        levelHighlight:
          "Communicative Core Level · Theme-based reading, grammar & academic vocabulary",
        unitIds: ["language-development", "language-and-grammar"],
      },
      {
        code: "Section II",
        title: "Literature",
        levelHighlight:
          "Literary Appreciation Level · Short stories, poems, essays & one-act plays",
        unitIds: ["reading-and-comprehension", "literature-essays-plays"],
      },
      {
        code: "Section III",
        title: "Writing & Critical Thinking",
        levelHighlight:
          "Expression & Reasoning Level · Essays, reports, arguments & analytical writing",
        unitIds: ["writing-and-composition", "critical-thinking"],
      },
    ],
    nepali: [
      {
        code: "खण्ड क",
        title: "भाषा र व्याकरण",
        levelHighlight: "भाषिक आधार तह · वर्णविन्यास, पदवर्ग, वाक्य संरचना र व्याकरण",
        unitIds: ["bhasha-ra-vyakarana"],
      },
      {
        code: "खण्ड ख",
        title: "साहित्य अध्ययन",
        levelHighlight:
          "साहित्यिक विश्लेषण तह · निर्धारित पाठ १–१२, कथा, कविता, निबन्ध र संस्कृति",
        unitIds: ["sahitya-adhyayan", "katha-natak-ra-sanskriti"],
      },
      {
        code: "खण्ड ग",
        title: "लेखन र रचना",
        levelHighlight:
          "सिर्जनात्मक लेखन तह · अनुच्छेद, चिठी, प्रतिवेदन, समीक्षा र निबन्ध लेखन",
        unitIds: ["lekhan-ra-rachana"],
      },
    ],
  },
  "class-12-notes": {
    physics: [
      {
        code: "Part I",
        title: "Electricity & Magnetism",
        levelHighlight:
          "Electrodynamics Level · Fields, Kirchhoff circuits, magnetic effects, EMI & AC circuits",
        unitIds: [
          "electrostatics",
          "current-electricity",
          "magnetism-and-magnetic-effect",
          "electromagnetic-induction",
          "alternating-current",
        ],
      },
      {
        code: "Part II",
        title: "Optics",
        levelHighlight:
          "Optical Physics Level · Optical instruments, interference, diffraction & polarization",
        unitIds: ["ray-optics", "wave-optics"],
      },
      {
        code: "Part III",
        title: "Modern Physics & Electronics",
        levelHighlight:
          "Quantum & Digital Level · Photoelectric effect, Bohr atom, radioactivity & communication",
        unitIds: ["modern-physics", "communication-systems"],
      },
    ],
    chemistry: [
      {
        code: "Part I",
        title: "Physical Chemistry",
        levelHighlight:
          "Energetics & Rates Level · Colligative properties, electrode potentials & reaction kinetics",
        unitIds: ["solutions", "electro-chemistry", "chemical-kinetics"],
      },
      {
        code: "Part II",
        title: "Organic Chemistry",
        levelHighlight:
          "Functional Group Level · Haloalkanes, alcohols, carbonyls, amines & biomolecules",
        unitIds: [
          "general-and-organic-fundamentals",
          "hydrocarbons",
          "alcohols-phenols-ethers",
          "aldehydes-ketones-carboxylic-acids",
          "amines",
          "biomolecules",
        ],
      },
      {
        code: "Part III",
        title: "Inorganic & Applied Chemistry",
        levelHighlight:
          "Transition & Practical Level · Transition/heavy metals, polymers, medicines & everyday chemistry",
        unitIds: ["chemistry-of-element", "chemistry-in-everyday-life"],
      },
    ],
    biology: [
      {
        code: "Part A",
        title: "Genetics & Applied Biology",
        levelHighlight:
          "Inheritance & Health Level · Genetics, immunity, food production & applied microbes",
        unitIds: [
          "heredity-and-evolution",
          "human-health-and-diseases",
          "strategies-for-food-production",
          "microbes-in-human-welfare",
        ],
      },
      {
        code: "Part B",
        title: "Biotechnology",
        levelHighlight:
          "Genetic Engineering Level · Recombinant DNA tools, PCR, GM crops & medical biotech",
        unitIds: ["biotechnology-principles", "biotechnology-applications"],
      },
      {
        code: "Part C",
        title: "Ecology & Environment",
        levelHighlight:
          "Biosphere & Conservation Level · Ecosystems, biodiversity hotspots & environmental stewardship",
        unitIds: [
          "organisms-and-environment",
          "biodiversity-and-conservation",
          "environmental-issues",
        ],
      },
    ],
    mathematics: [
      {
        code: "Group I",
        title: "Calculus & Differential Equations",
        levelHighlight:
          "Continuous Analysis Level · Continuity, derivatives, integrals & differential equations",
        unitIds: [
          "limits-and-continuity",
          "differentiation",
          "integration",
          "differential-equations",
        ],
      },
      {
        code: "Group II",
        title: "Vectors & 3D Geometry",
        levelHighlight:
          "3D Spatial Level · Scalar/vector products, direction cosines, lines & planes in space",
        unitIds: ["vector-algebra", "three-dimensional-geometry"],
      },
      {
        code: "Group III",
        title: "Optimization & Probability",
        levelHighlight:
          "Decision & Stochastic Level · Linear optimization, Bayes theorem & probability distributions",
        unitIds: ["linear-programming", "probability"],
      },
    ],
    english: [
      {
        code: "Section I",
        title: "Language & Grammar",
        levelHighlight:
          "Advanced Proficiency Level · Academic discourse, syntax accuracy & usage",
        unitIds: ["language-development", "grammar"],
      },
      {
        code: "Section II",
        title: "Literature",
        levelHighlight:
          "Critical Interpretation Level · Theme, character, style & literary devices",
        unitIds: ["literary-analysis"],
      },
      {
        code: "Section III",
        title: "Communication & Writing",
        levelHighlight:
          "Applied Expression Level · Academic essays, formal reports & oral fluency",
        unitIds: ["writing-skills", "oral-communication"],
      },
    ],
    nepali: [
      {
        code: "खण्ड क",
        title: "भाषा तथा व्याकरण",
        levelHighlight:
          "उच्च भाषिक तह · मानक नेपाली व्याकरण, शब्दनिर्माण र वाक्य विश्लेषण",
        unitIds: ["bhasha-tatha-vyakaran"],
      },
      {
        code: "खण्ड ख",
        title: "साहित्य अध्ययन",
        levelHighlight:
          "विमर्श तथा संस्कृति तह · निर्धारित पाठ १–१२ र नेपाली समाज-संस्कृति",
        unitIds: ["sahitya-adhyayan", "sanskriti-tatha-samaj"],
      },
      {
        code: "खण्ड ग",
        title: "लेखन कौशल",
        levelHighlight:
          "व्यावहारिक लेखन तह · औपचारिक पत्र, प्रतिवेदन, सम्पादकीय र निबन्ध",
        unitIds: ["lekhan-koushal"],
      },
    ],
  },
};

function sumHours<T extends { hours?: number }>(items: Array<{ unit: T }>): number {
  return items.reduce((acc, item) => acc + (typeof item.unit.hours === "number" ? item.unit.hours : 0), 0);
}

/**
 * Group syllabus units into higher-level CDC textbook sections in book order,
 * preserving every unit cleanly (unmapped or Class 6–10 units go into a Book
 * Order group so zero units are ever dropped).
 */
export function groupUnitsByBookOrder<T extends { id: string; hours?: number }>(
  classSlug: string,
  subjectSlug: string,
  units: T[],
): BookClassificationGroup<T>[] {
  if (units.length === 0) return [];
  const specs = BOOK_CLASSIFICATION_MAP[classSlug]?.[subjectSlug];
  if (!specs || specs.length === 0) {
    const items = units.map((unit, idx) => ({ unit, bookOrder: idx + 1 }));
    return [
      {
        code: "Book Order",
        title: "Textbook Sequence",
        levelHighlight:
          "Curriculum Foundation Level · Official CDC textbook sequence",
        units: items,
        totalHours: sumHours(items),
      },
    ];
  }

  const byId = new Map(units.map((u) => [u.id, u]));
  const consumed = new Set<string>();
  const groups: BookClassificationGroup<T>[] = [];
  let runningOrder = 1;

  for (const spec of specs) {
    const groupItems: Array<{ unit: T; bookOrder: number }> = [];
    for (const id of spec.unitIds) {
      const unit = byId.get(id);
      if (!unit || consumed.has(id)) continue;
      consumed.add(id);
      groupItems.push({ unit, bookOrder: runningOrder++ });
    }
    if (groupItems.length > 0) {
      groups.push({
        code: spec.code,
        title: spec.title,
        levelHighlight: spec.levelHighlight,
        units: groupItems,
        totalHours: sumHours(groupItems),
      });
    }
  }

  const remainder = units.filter((u) => !consumed.has(u.id));
  if (remainder.length > 0) {
    const extraItems = remainder.map((unit) => ({ unit, bookOrder: runningOrder++ }));
    groups.push({
      code: groups.length === 0 ? "Book Order" : "Additional",
      title: groups.length === 0 ? "Textbook Sequence" : "Additional Curriculum Units",
      levelHighlight:
        "Curriculum Foundation Level · Official CDC textbook sequence",
      units: extraItems,
      totalHours: sumHours(extraItems),
    });
  }

  return groups;
}
