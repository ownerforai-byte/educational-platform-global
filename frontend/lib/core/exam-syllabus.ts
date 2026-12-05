/**
 * Entrance-exam study map for the CEE (medical) and IOE (engineering) tracks.
 *
 * The exam hubs (/exams/cee, /exams/ioe) reuse the same shape as a class
 * subject hub: subjects → units → topics, with per-unit study notes, theory
 * points and mind-map nodes. Units carry `syllabusUnitId` where the entrance
 * unit maps onto an existing NEB syllabus unit, so chapter notes and the
 * NEB-classified stream PDFs can be linked from the same record instead of
 * being duplicated here.
 *
 * This is a STUDY MAP, not an official syllabus: exam weightage, dates and
 * seat information belong to the examination authority, and every page built
 * from this data says so.
 */

export type ExamTrackId = "cee" | "ioe";

export type ExamTopic = {
  slug: string;
  title: string;
  points: readonly string[];
};

export type ExamUnit = {
  id: string;
  title: string;
  topics: readonly ExamTopic[];
  /** Matching unit id in the NEB syllabus (class-11/12 notes), when one exists. */
  syllabusUnitId?: string;
  /** Subject slug in the NEB syllabus used to resolve the chapter link. */
  syllabusSubjectSlug?: string;
  /** Which class track the chapter link points at. */
  syllabusClassSlug?: "class-11-notes" | "class-12-notes";
  /** Short high-yield theory bullets for the Theory tab. */
  theory?: readonly string[];
  /** Mind-map node labels for the Mind Maps tab. */
  mindmap?: readonly string[];
  /** One-line description shown on the unit card. */
  summary?: string;
};

export type ExamSubject = {
  slug: string;
  name: string;
  description: string;
  units: readonly ExamUnit[];
};

export type ExamTrack = {
  id: ExamTrackId;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  subjects: readonly ExamSubject[];
};

const CEE: ExamTrack = {
  id: "cee",
  name: "CEE Medical Entrance",
  shortName: "CEE",
  tagline: "Medical entrance",
  description:
    "A medical-entrance study map built from the Class 11 and 12 science base. Study each unit, read its theory points and mind map, then drill its model questions.",
  subjects: [
    {
      slug: "biology",
      name: "Biology",
      description: "Botany and zoology units that carry the largest CEE share.",
      units: [
        {
          id: "cell-biology",
          title: "Cell Biology",
          summary: "Cell structure, organelles, division and transport.",
          syllabusUnitId: "biomolecules-and-cell-biology",
          syllabusSubjectSlug: "biology",
          syllabusClassSlug: "class-11-notes",
          topics: [
            { slug: "cell-structure", title: "Cell structure and organelles", points: ["Prokaryotic vs eukaryotic cells", "Membrane-bound organelles and their functions", "Cell membrane models"] },
            { slug: "cell-division", title: "Cell division", points: ["Mitosis stages", "Meiosis and crossing over", "Significance of each division"] },
          ],
          theory: [
            "Mitochondria carry their own DNA; chloroplasts too.",
            "Meiosis produces four haploid cells; mitosis produces two diploid ones.",
          ],
          mindmap: ["Cell", "Organelles", "Membrane transport", "Mitosis", "Meiosis"],
        },
        {
          id: "genetics",
          title: "Genetics",
          summary: "Mendelism, molecular genetics and variation.",
          syllabusUnitId: "heredity-and-evolution",
          syllabusSubjectSlug: "biology",
          syllabusClassSlug: "class-12-notes",
          topics: [
            { slug: "mendelian-genetics", title: "Mendelian genetics", points: ["Monohybrid and dihybrid crosses", "Law of segregation", "Law of independent assortment"] },
            { slug: "molecular-genetics", title: "Molecular genetics", points: ["DNA replication", "Transcription and translation", "Mutations"] },
          ],
          theory: [
            "3:1 phenotypic ratio in a monohybrid F2; 9:3:3:1 in a dihybrid.",
            "A codon is three nucleotides; 64 codons encode 20 amino acids plus stop signals.",
          ],
          mindmap: ["Genetics", "Mendel", "DNA", "RNA", "Mutation"],
        },
        {
          id: "human-physiology",
          title: "Human Physiology",
          summary: "Digestion, circulation, respiration and excretion.",
          syllabusUnitId: "human-health-and-diseases",
          syllabusSubjectSlug: "biology",
          syllabusClassSlug: "class-12-notes",
          topics: [
            { slug: "circulation", title: "Circulation", points: ["Heart structure and cardiac cycle", "Blood pressure", "Lymphatic system"] },
            { slug: "respiration", title: "Respiration", points: ["Gas exchange", "Lung volumes", "Respiratory pigments"] },
            { slug: "excretion", title: "Excretion", points: ["Nephron function", "Urine formation", "Counter-current mechanism"] },
          ],
          theory: [
            "The SA node is the natural pacemaker of the heart.",
            "Glomerular filtration → tubular reabsorption → tubular secretion in the nephron.",
          ],
          mindmap: ["Physiology", "Circulation", "Respiration", "Excretion"],
        },
        {
          id: "ecology",
          title: "Ecology",
          summary: "Ecosystems, population and biodiversity.",
          syllabusUnitId: "ecology",
          syllabusSubjectSlug: "biology",
          syllabusClassSlug: "class-11-notes",
          topics: [
            { slug: "ecosystem", title: "Ecosystem", points: ["Energy flow", "Food chains and webs", "Ecological pyramids"] },
            { slug: "biodiversity", title: "Biodiversity", points: ["Hotspots", "Conservation in Nepal", "Endemism"] },
          ],
          theory: [
            "Only about 10% of energy passes to the next trophic level.",
            "Nepal is a biodiversity hotspot crossroads of Palearctic and Oriental realms.",
          ],
          mindmap: ["Ecology", "Energy flow", "Populations", "Biodiversity"],
        },
      ],
    },
    {
      slug: "chemistry",
      name: "Chemistry",
      description: "Physical, organic and inorganic chemistry units.",
      units: [
        {
          id: "atomic-structure",
          title: "Atomic Structure",
          summary: "Quantum numbers, orbitals and periodic trends.",
          syllabusUnitId: "atomic-structure",
          syllabusSubjectSlug: "chemistry",
          syllabusClassSlug: "class-11-notes",
          topics: [
            { slug: "quantum-model", title: "Quantum mechanical model", points: ["Quantum numbers", "Orbital shapes", "Electronic configuration rules"] },
            { slug: "periodic-trends", title: "Periodic trends", points: ["Atomic radius", "Ionization energy", "Electronegativity"] },
          ],
          theory: [
            "Aufbau, Pauli exclusion and Hund's rule fill orbitals in energy order.",
            "Ionization energy rises across a period and falls down a group.",
          ],
          mindmap: ["Atom", "Quantum numbers", "Orbitals", "Periodic trends"],
        },
        {
          id: "organic-chemistry",
          title: "Organic Chemistry",
          summary: "Nomenclature, reactions and functional groups.",
          syllabusUnitId: "hydrocarbons",
          syllabusSubjectSlug: "chemistry",
          syllabusClassSlug: "class-12-notes",
          topics: [
            { slug: "hydrocarbons", title: "Hydrocarbons", points: ["Alkanes, alkenes, alkynes", "Markovnikov's rule", "Aromaticity"] },
            { slug: "functional-groups", title: "Functional groups", points: ["Alcohols and ethers", "Aldehydes and ketones", "Carboxylic acids and amines"] },
          ],
          theory: [
            "Markovnikov: H adds to the carbon with more hydrogens.",
            "Hückel's rule: 4n+2 π electrons make a planar ring aromatic.",
          ],
          mindmap: ["Organic", "Hydrocarbons", "Functional groups", "Reaction mechanisms"],
        },
        {
          id: "physical-chemistry",
          title: "Physical Chemistry",
          summary: "Thermodynamics, equilibrium and kinetics.",
          syllabusUnitId: "chemical-equilibrium",
          syllabusSubjectSlug: "chemistry",
          syllabusClassSlug: "class-11-notes",
          topics: [
            { slug: "equilibrium", title: "Equilibrium", points: ["Le Chatelier's principle", "Kc and Kp", "Acid-base equilibria"] },
            { slug: "kinetics", title: "Kinetics", points: ["Rate laws", "Order vs molecularity", "Arrhenius equation"] },
          ],
          theory: [
            "Catalysts lower activation energy without changing ΔH or equilibrium position.",
            "pH + pOH = 14 at 25 °C.",
          ],
          mindmap: ["Physical", "Thermodynamics", "Equilibrium", "Kinetics"],
        },
      ],
    },
    {
      slug: "physics",
      name: "Physics",
      description: "Mechanics, waves, electricity and modern physics.",
      units: [
        {
          id: "mechanics",
          title: "Mechanics",
          summary: "Kinematics, Newton's laws, work-energy, rotational motion.",
          syllabusUnitId: "dynamics",
          syllabusSubjectSlug: "physics",
          syllabusClassSlug: "class-11-notes",
          topics: [
            { slug: "kinematics", title: "Kinematics", points: ["Equations of motion", "Projectiles", "Relative velocity"] },
            { slug: "dynamics", title: "Dynamics", points: ["Newton's laws", "Friction", "Circular motion"] },
            { slug: "work-energy", title: "Work, energy and power", points: ["Work-energy theorem", "Conservation of energy", "Power"] },
          ],
          theory: [
            "For a projectile, horizontal velocity stays constant; vertical motion is accelerated.",
            "Centripetal force always points to the centre of circular motion.",
          ],
          mindmap: ["Mechanics", "Kinematics", "Dynamics", "Energy", "Rotation"],
        },
        {
          id: "electricity",
          title: "Electricity and Magnetism",
          summary: "Electrostatics, circuits and magnetic effects.",
          syllabusUnitId: "electrostatics",
          syllabusSubjectSlug: "physics",
          syllabusClassSlug: "class-12-notes",
          topics: [
            { slug: "electrostatics", title: "Electrostatics", points: ["Coulomb's law", "Electric field and potential", "Capacitance"] },
            { slug: "current", title: "Current electricity", points: ["Ohm's law", "Kirchhoff's laws", "Wheatstone bridge"] },
            { slug: "magnetism", title: "Magnetism", points: ["Biot-Savart law", "Ampere's law", "Electromagnetic induction"] },
          ],
          theory: [
            "Capacitors in series share charge; in parallel they share voltage.",
            "A moving charge in a magnetic field experiences force perpendicular to its velocity.",
          ],
          mindmap: ["Electricity", "Electrostatics", "Circuits", "Magnetism", "Induction"],
        },
        {
          id: "waves-optics",
          title: "Waves and Optics",
          summary: "Oscillations, sound waves, geometrical and wave optics.",
          syllabusUnitId: "wave-optics",
          syllabusSubjectSlug: "physics",
          syllabusClassSlug: "class-12-notes",
          topics: [
            { slug: "oscillations", title: "Oscillations", points: ["SHM", "Simple pendulum", "Damping and resonance"] },
            { slug: "optics", title: "Optics", points: ["Lenses and mirrors", "Interference", "Diffraction"] },
          ],
          theory: [
            "In SHM, acceleration is proportional and opposite to displacement.",
            "Thin lens formula: 1/f = 1/v − 1/u (sign convention applied).",
          ],
          mindmap: ["Waves", "SHM", "Sound", "Geometrical optics", "Wave optics"],
        },
      ],
    },
  ],
};

const IOE: ExamTrack = {
  id: "ioe",
  name: "IOE Engineering Entrance",
  shortName: "IOE",
  tagline: "Engineering entrance",
  description:
    "An engineering-entrance study map built around mathematics, physics and English. Work each unit, review the theory and mind map, then test yourself with its model questions.",
  subjects: [
    {
      slug: "mathematics",
      name: "Mathematics",
      description: "Algebra, trig, calculus, geometry and vectors.",
      units: [
        {
          id: "algebra",
          title: "Algebra",
          summary: "Sets, functions, sequences, complex numbers.",
          syllabusUnitId: "algebra",
          syllabusSubjectSlug: "mathematics",
          syllabusClassSlug: "class-11-notes",
          topics: [
            { slug: "sets-functions", title: "Sets and functions", points: ["Set operations", "Domain and range", "Composition and inverse"] },
            { slug: "sequences", title: "Sequences and series", points: ["AP and GP", "Sum formulas", "Infinite series"] },
            { slug: "complex", title: "Complex numbers", points: ["Argand plane", "De Moivre's theorem", "Roots of unity"] },
          ],
          theory: [
            "AP sum: Sn = n/2·(2a + (n−1)d).",
            "For z = r(cos θ + i sin θ), zⁿ = rⁿ(cos nθ + i sin nθ).",
          ],
          mindmap: ["Algebra", "Sets", "Sequences", "Complex numbers"],
        },
        {
          id: "trigonometry",
          title: "Trigonometry",
          summary: "Identities, equations and inverse functions.",
          syllabusUnitId: "trigonometry",
          syllabusSubjectSlug: "mathematics",
          syllabusClassSlug: "class-11-notes",
          topics: [
            { slug: "identities", title: "Identities", points: ["Compound angles", "Multiple angles", "Product-to-sum"] },
            { slug: "equations", title: "Trigonometric equations", points: ["General solutions", "Quadratic forms", "Inverse trig"] },
          ],
          theory: [
            "sin²θ + cos²θ = 1 for every θ.",
            "General solution of sin θ = sin α is θ = nπ + (−1)ⁿα.",
          ],
          mindmap: ["Trig", "Identities", "Equations", "Inverse"],
        },
        {
          id: "calculus",
          title: "Calculus",
          summary: "Limits, derivatives and integrals.",
          syllabusUnitId: "calculus",
          syllabusSubjectSlug: "mathematics",
          syllabusClassSlug: "class-11-notes",
          topics: [
            { slug: "derivatives", title: "Derivatives", points: ["Rules of differentiation", "Maxima and minima", "Related rates"] },
            { slug: "integrals", title: "Integrals", points: ["Standard integrals", "Substitution", "Definite integrals and areas"] },
          ],
          theory: [
            "At a local extremum, f′(x) = 0 and f″ decides the type.",
            "∫ᵃᵇ f(x) dx gives the signed area under the curve.",
          ],
          mindmap: ["Calculus", "Limits", "Derivatives", "Integrals"],
        },
        {
          id: "geometry-vectors",
          title: "Geometry and Vectors",
          summary: "Coordinate geometry, conics and vectors.",
          syllabusUnitId: "vector-algebra",
          syllabusSubjectSlug: "mathematics",
          syllabusClassSlug: "class-12-notes",
          topics: [
            { slug: "coordinate", title: "Coordinate geometry", points: ["Lines", "Circles", "Conics"] },
            { slug: "vectors", title: "Vectors", points: ["Dot and cross product", "Scalar triple product", "Applications"] },
          ],
          theory: [
            "Distance from (x₀,y₀) to ax+by+c=0 is |ax₀+by₀+c|/√(a²+b²).",
            "a·b = |a||b|cos θ; a×b = |a||b|sin θ n̂.",
          ],
          mindmap: ["Geometry", "Lines", "Conics", "Vectors"],
        },
      ],
    },
    {
      slug: "physics",
      name: "Physics",
      description: "Mechanics, electricity, waves and modern physics.",
      units: [
        {
          id: "mechanics",
          title: "Mechanics",
          summary: "Kinematics, dynamics, energy and rotation.",
          syllabusUnitId: "kinematics",
          syllabusSubjectSlug: "physics",
          syllabusClassSlug: "class-11-notes",
          topics: [
            { slug: "kinematics", title: "Kinematics", points: ["Equations of motion", "Projectiles", "Graphs"] },
            { slug: "rotation", title: "Rotational motion", points: ["Torque", "Moment of inertia", "Angular momentum"] },
          ],
          theory: [
            "Moment of inertia depends on the axis of rotation, not just the mass.",
            "Angular momentum is conserved when net torque is zero.",
          ],
          mindmap: ["Mechanics", "Kinematics", "Dynamics", "Rotation"],
        },
        {
          id: "electricity",
          title: "Electricity and Magnetism",
          summary: "Circuits, fields and induction.",
          syllabusUnitId: "current-electricity",
          syllabusSubjectSlug: "physics",
          syllabusClassSlug: "class-12-notes",
          topics: [
            { slug: "circuits", title: "Circuits", points: ["Kirchhoff's laws", "RC circuits", "Power"] },
            { slug: "fields", title: "Fields and induction", points: ["Electric field", "Magnetic force", "Faraday's law"] },
          ],
          theory: [
            "Faraday's law: induced emf equals the negative rate of change of flux.",
            "In a series circuit, current is the same through every element.",
          ],
          mindmap: ["Electricity", "Circuits", "Fields", "Induction"],
        },
        {
          id: "modern-physics",
          title: "Modern Physics",
          summary: "Quantum ideas, nuclear physics and semiconductors.",
          syllabusUnitId: "modern-physics",
          syllabusSubjectSlug: "physics",
          syllabusClassSlug: "class-12-notes",
          topics: [
            { slug: "quantum", title: "Quantum physics", points: ["Photoelectric effect", "Bohr model", "de Broglie waves"] },
            { slug: "nuclear", title: "Nuclear physics", points: ["Radioactivity", "Half-life", "Binding energy"] },
          ],
          theory: [
            "E = hf for a photon; the photoelectric effect needs f above a threshold.",
            "After n half-lives, half the sample remains: N = N₀(1/2)ⁿ.",
          ],
          mindmap: ["Modern", "Quantum", "Nuclear", "Semiconductors"],
        },
      ],
    },
    {
      slug: "english",
      name: "English",
      description: "Comprehension, grammar and vocabulary.",
      units: [
        {
          id: "comprehension",
          title: "Reading Comprehension",
          summary: "Passage-based questions and inference.",
          syllabusUnitId: "reading-and-comprehension",
          syllabusSubjectSlug: "english",
          syllabusClassSlug: "class-11-notes",
          topics: [
            { slug: "main-idea", title: "Main idea and inference", points: ["Topic sentence", "Author's purpose", "Tone"] },
            { slug: "detail", title: "Supporting detail", points: ["Scan for keywords", "Paraphrase matching", "Eliminate extremes"] },
          ],
          theory: [
            "Answer from the passage, not from outside knowledge.",
            "Extreme options (always, never) are usually wrong in inference questions.",
          ],
          mindmap: ["Comprehension", "Main idea", "Inference", "Detail"],
        },
        {
          id: "grammar",
          title: "Grammar",
          summary: "Tenses, agreement, prepositions and sentence structure.",
          syllabusUnitId: "language-and-grammar",
          syllabusSubjectSlug: "english",
          syllabusClassSlug: "class-11-notes",
          topics: [
            { slug: "tenses", title: "Tenses", points: ["Present, past, future forms", "Perfect aspect", "Time markers"] },
            { slug: "agreement", title: "Subject-verb agreement", points: ["Singular and plural subjects", "Collective nouns", "Proximity rules"] },
          ],
          theory: [
            "Each of the students IS; the students ARE.",
            "A past time marker (yesterday, last week) forces a past tense.",
          ],
          mindmap: ["Grammar", "Tenses", "Agreement", "Prepositions"],
        },
        {
          id: "vocabulary",
          title: "Vocabulary",
          summary: "Synonyms, antonyms and word usage.",
          syllabusUnitId: "language-development",
          syllabusSubjectSlug: "english",
          syllabusClassSlug: "class-11-notes",
          topics: [
            { slug: "synonyms", title: "Synonyms and antonyms", points: ["Context clues", "Prefix and suffix", "Common confusables"] },
            { slug: "usage", title: "Word usage", points: ["Idioms", "Collocations", "Register"] },
          ],
          theory: [
            "Prefixes change meaning (un-, dis-); suffixes change class (-ness, -ly).",
            "Read the whole sentence before choosing a synonym.",
          ],
          mindmap: ["Vocabulary", "Synonyms", "Antonyms", "Usage"],
        },
      ],
    },
  ],
};

export const EXAM_TRACKS: Readonly<Record<ExamTrackId, ExamTrack>> = { cee: CEE, ioe: IOE };

export const EXAM_TRACK_IDS: readonly ExamTrackId[] = ["cee", "ioe"];

export function isExamTrackId(value: string): value is ExamTrackId {
  return value === "cee" || value === "ioe";
}

export function getExamTrack(id: ExamTrackId): ExamTrack {
  return EXAM_TRACKS[id];
}

export function getExamSubject(trackId: ExamTrackId, subjectSlug: string): ExamSubject | undefined {
  return EXAM_TRACKS[trackId].subjects.find((s) => s.slug === subjectSlug);
}

export function getExamUnit(
  trackId: ExamTrackId,
  subjectSlug: string,
  unitId: string,
): { subject: ExamSubject; unit: ExamUnit } | undefined {
  const subject = getExamSubject(trackId, subjectSlug);
  const unit = subject?.units.find((u) => u.id === unitId);
  return subject && unit ? { subject, unit } : undefined;
}

/** NEB chapter route for a unit that maps onto the official syllabus. */
export function syllabusChapterHref(unit: ExamUnit): string | null {
  if (!unit.syllabusUnitId || !unit.syllabusSubjectSlug || !unit.syllabusClassSlug) return null;
  return `/${unit.syllabusClassSlug}/${unit.syllabusSubjectSlug}/chapters/${unit.syllabusUnitId}`;
}

/** Subject-level NEB hub route for the unit's subject, when mapped. */
export function syllabusSubjectHref(unit: ExamUnit): string | null {
  if (!unit.syllabusSubjectSlug || !unit.syllabusClassSlug) return null;
  return `/${unit.syllabusClassSlug}/${unit.syllabusSubjectSlug}`;
}
