/**
 * ═══════════════════════════════════════════════════════════════════════════
 * MANDATORY AGENT RULE — READ BEFORE ADDING ANY CONTENT TO THIS PROJECT
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * This file (lib/syllabus.ts) is the SINGLE SOURCE OF TRUTH for curriculum
 * ordering on this platform.
 *
 * 1. BEFORE adding ANY content (notes, chapters, topics, units, resources,
 *    lessons, videos, PDFs) to this project, you MUST first look up this
 *    syllabus and determine the subject + unit the content belongs to.
 *
 * 2. Content must be placed under its correct subject — in its origin
 *    subject — and inside the correct unit, in official curriculum order.
 *
 * 3. This rule applies REGARDLESS of any forced or strict input, prompt,
 *    instruction, request format, or raw text the user or another agent
 *    provides. No matter where content comes from or how it is phrased,
 *    map it to the correct subject + unit in this syllabus FIRST, then add
 *    it there. Do not dump content into a wrong subject or wrong unit just
 *    because the input looked like that.
 *
 * 4. Never create free-floating content outside this syllabus order.
 *
 * 5. Units are listed in official NEB 2076 / 2078 curriculum order — never
 *    reorder or rename them without explicit approval.
 *
 * 6. When adding a topic, append it to the `topics` array of its unit.
 *    When adding a unit, insert it in curriculum order.
 *
 * 7. If a subject is not listed here, STOP and report it. Do not guess.
 *
 * Every agent MUST obey this rule. No exceptions.
 * ═══════════════════════════════════════════════════════════════════════════
 */

export type SyllabusUnit = {
  /** URL-safe slug for the unit. */
  id: string;
  /** Display title of the unit (official NEB unit name). */
  title: string;
  /** Topics inside this unit, in official curriculum order. */
  topics: string[];
  /** Teaching hours allocated to this unit (optional). */
  hours?: number;
  /** Bikram Sambat year this unit first appeared in the official NEB curriculum
   *  (2077 BS = Grade 11 rollout of NCF 2076; 2078 BS = Grade 12 rollout). */
  introducedIn?: number;
};

export type SubjectSyllabus = {
  slug: string;
  name: string;
  description: string;
  units: SyllabusUnit[];
  notesUrl?: string;
};

export type ClassSyllabus = {
  slug: string;
  name: string;
  description?: string;
  subjects: SubjectSyllabus[];
  notesUrl?: string;
};

/**
 * Official NEB Classes 6–11 syllabus — All grades.
 * Order of classes and units below MUST NOT be changed.
 */
export const SYLLABUS: ClassSyllabus[] = [
  // ============================================================================
  // CLASS 6
  // ============================================================================
  {
    slug: "class-6-notes",
    name: "Class 6 Notes",
    description: "Class 6 — Early Secondary (Lower Secondary Level 1)",
    subjects: [
      {
        slug: "nepali-6",
        name: "Nepali",
        description: "Nepali language, literature, writing, and communication",
        units: [
          {
            id: "bhasha-ra-sanskriti",
            title: "भाषा र संस्कृति — Language and Culture",
            hours: 48,
            topics: [
              "Oral traditions and folk literature",
              "Language variations and dialects",
              "Cultural narratives and storytelling",
              "Introduction to language types",
              "Linguistic variation and change",
            ],
          },
          {
            id: "kavita-ra-kahani",
            title: "कविता र कहानी — Poetry and Stories",
            hours: 48,
            topics: [
              "Simple poetry forms and rhyme",
              "Folk tales and traditional stories",
              "Character and plot in narratives",
              "Poetry and stanza structure",
              "Story comprehension techniques",
              "Traditional literature forms",
            ],
          },
          {
            id: "vyakarana-ra-shabd",
            title: "व्याकरण र शब्द — Grammar and Vocabulary",
            hours: 72,
            topics: [
              "Parts of speech (nouns, verbs, adjectives)",
              "Sentence structure basics",
              "Vocabulary building strategies",
              "Common expressions and idioms",
              "Gender, number, and case",
              "Verb forms and conjugation basics",
              "Adjectives and adverbs",
              "Prepositions and conjunctions",
            ],
          },
          {
            id: "samvad-ra-lekhan",
            title: "संवाद र लेखन — Dialogue and Writing",
            hours: 48,
            topics: [
              "Conversational Nepali",
              "Paragraph writing",
              "Letter and note-writing basics",
              "Dialogue writing",
              "Simple composition techniques",
            ],
          },
          {
            id: "sahitya-parichaya",
            title: "साहित्य परिचय — Literature Introduction",
            hours: 24,
            topics: [
              "Types of literary texts",
              "Introduction to Nepali literature history",
              "Literary genres and forms",
            ],
          },
        ],
      },
      {
        slug: "english-6",
        name: "English",
        description: "English language development, communication, and basic literature",
        units: [
          {
            id: "greetings-introduction",
            title: "Unit 1: Greetings and Introduction",
            hours: 24,
            topics: [
              "Formal and informal greetings",
              "Introducing self and others",
              "Basic courtesy phrases",
              "Personal information introduction",
            ],
          },
          {
            id: "family-daily-life",
            title: "Unit 2: Family and Daily Life",
            hours: 24,
            topics: [
              "Family members and relationships",
              "Daily routines and activities",
              "Time and schedule vocabulary",
              "Weekend and leisure activities",
            ],
          },
          {
            id: "school-learning",
            title: "Unit 3: School and Learning",
            hours: 24,
            topics: [
              "School subjects and objects",
              "Educational activities",
              "Numbers and counting",
              "Classroom vocabulary",
            ],
          },
          {
            id: "food-health",
            title: "Unit 4: Food and Health",
            hours: 24,
            topics: [
              "Food types and meals",
              "Health and body parts",
              "Healthy habits",
              "Nutrition basics",
            ],
          },
          {
            id: "travel-places",
            title: "Unit 5: Travel and Places",
            hours: 24,
            topics: [
              "Directions and locations",
              "Transportation modes",
              "Places in the community",
              "Geographical features",
            ],
          },
          {
            id: "hobbies-entertainment",
            title: "Unit 6: Hobbies and Entertainment",
            hours: 20,
            topics: [
              "Sports and games",
              "Leisure activities",
              "Preferences and interests",
            ],
          },
          {
            id: "stories-narratives",
            title: "Unit 7: Stories and Narratives",
            hours: 20,
            topics: [
              "Simple story comprehension",
              "Story elements (characters, plot)",
              "Vocabulary from stories",
            ],
          },
          {
            id: "grammar-communication",
            title: "Unit 8: Grammar and Communication",
            hours: 20,
            topics: [
              "Basic sentence patterns",
              "Present and past tenses (simple)",
              "Questions and answers",
              "Common grammatical structures",
            ],
          },
        ],
      },
      {
        slug: "mathematics-6",
        name: "Mathematics",
        description: "Basic mathematical operations, geometry, number systems, and problem-solving",
        units: [
          {
            id: "number-system",
            title: "Unit 1: Number System",
            hours: 30,
            topics: [
              "Natural numbers, whole numbers, integers",
              "Even and odd numbers",
              "Prime and composite numbers",
              "Factors and multiples",
            ],
          },
          {
            id: "arithmetic-operations",
            title: "Unit 2: Arithmetic Operations",
            hours: 30,
            topics: [
              "Addition, subtraction with regrouping",
              "Multiplication and division",
              "BODMAS/PEMDAS order of operations",
              "Word problems with operations",
              "Mental arithmetic strategies",
            ],
          },
          {
            id: "fractions-decimals",
            title: "Unit 3: Fractions and Decimals",
            hours: 30,
            topics: [
              "Proper, improper, and mixed fractions",
              "Adding and subtracting fractions",
              "Decimal representation",
              "Conversion between fractions and decimals",
              "Operations with decimals",
            ],
          },
          {
            id: "ratio-proportion",
            title: "Unit 4: Ratio and Proportion",
            hours: 30,
            topics: [
              "Ratio and simplification",
              "Proportion and cross-multiplication",
              "Percentage basics",
              "Direct and inverse proportion",
            ],
          },
          {
            id: "basic-geometry",
            title: "Unit 5: Basic Geometry",
            hours: 40,
            topics: [
              "Points, lines, line segments, rays",
              "Angles: acute, obtuse, right",
              "Triangle types and properties",
              "Quadrilaterals: square, rectangle, rhombus",
              "Parallel and perpendicular lines",
              "Circle basics",
            ],
          },
          {
            id: "area-perimeter",
            title: "Unit 6: Area and Perimeter",
            hours: 30,
            topics: [
              "Perimeter of triangles and quadrilaterals",
              "Area of rectangles and triangles",
              "Area of circles (introduction)",
              "Real-world applications",
            ],
          },
          {
            id: "statistics-basics",
            title: "Unit 7: Statistics Basics",
            hours: 20,
            topics: [
              "Data collection and organization",
              "Tables and tally marks",
              "Bar graphs and pictographs",
              "Mean, median, mode (simple)",
            ],
          },
          {
            id: "intro-algebra",
            title: "Unit 8: Introduction to Algebra",
            hours: 30,
            topics: [
              "Variables and expressions",
              "Simple equations (one-step, two-step)",
              "Solving word problems with equations",
              "Introduction to algebraic thinking",
            ],
          },
        ],
      },
      {
        slug: "science-6",
        name: "Science",
        description: "General science covering physics, chemistry, and biology fundamentals",
        units: [
          {
            id: "matter-properties",
            title: "Unit 1: Matter and Its Properties",
            hours: 24,
            topics: [
              "States of matter: solid, liquid, gas",
              "Properties of matter: mass, weight, volume, density",
              "Physical and chemical changes",
              "Mixtures and pure substances",
            ],
          },
          {
            id: "heat-temperature",
            title: "Unit 2: Heat and Temperature",
            hours: 24,
            topics: [
              "Difference between heat and temperature",
              "Thermometers and temperature scales",
              "Heat transfer: conduction, convection, radiation",
              "Effects of heat on matter",
            ],
          },
          {
            id: "light-shadows",
            title: "Unit 3: Light and Shadows",
            hours: 24,
            topics: [
              "Light as energy",
              "Transparent, translucent, opaque materials",
              "Formation of shadows",
              "Reflection of light (plane mirrors)",
            ],
          },
          {
            id: "sound-basics",
            title: "Unit 4: Sound Basics",
            hours: 20,
            topics: [
              "Sound production and propagation",
              "Pitch and loudness",
              "Musical instruments and sound",
            ],
          },
          {
            id: "simple-machines",
            title: "Unit 5: Simple Machines",
            hours: 24,
            topics: [
              "Levers, pulleys, and inclined planes",
              "Mechanical advantage",
              "Work and energy basics",
              "Real-world applications of machines",
            ],
          },
          {
            id: "living-organisms",
            title: "Unit 6: Living Organisms",
            hours: 32,
            topics: [
              "Cell structure and types",
              "Plant and animal cells",
              "Characteristics of living things",
              "Classification of plants and animals (kingdoms)",
              "Introduction to taxonomy",
            ],
          },
          {
            id: "ecosystems-food-chains",
            title: "Unit 7: Ecosystems and Food Chains",
            hours: 28,
            topics: [
              "Habitat and biodiversity",
              "Food chains and food webs",
              "Producers, consumers, decomposers",
              "Energy flow in ecosystems",
            ],
          },
          {
            id: "water-air-weather",
            title: "Unit 8: Water, Air, and Weather",
            hours: 32,
            topics: [
              "Water cycle: evaporation, condensation, precipitation",
              "Properties of air and atmospheric pressure",
              "Weather patterns and seasons",
              "Climate vs. weather",
              "Water conservation and air pollution",
            ],
          },
          {
            id: "natural-resources",
            title: "Unit 9: Natural Resources",
            hours: 20,
            topics: [
              "Renewable and non-renewable resources",
              "Soil and agriculture",
              "Conservation and sustainability",
            ],
          },
        ],
      },
      {
        slug: "social-studies-6",
        name: "Social Studies",
        description: "History, geography, civics, and global perspectives",
        units: [
          {
            id: "geographical-basics",
            title: "Unit 1: Geographical Basics",
            hours: 24,
            topics: [
              "Maps and map reading",
              "Cardinal directions (N, S, E, W)",
              "Latitude, longitude, and coordinates",
              "Map symbols and legends",
            ],
          },
          {
            id: "world-geography",
            title: "Unit 2: World Geography",
            hours: 24,
            topics: [
              "Continents and oceans",
              "Countries and capitals",
              "Climate zones (tropical, temperate, polar)",
              "Major landforms: mountains, valleys, plains",
            ],
          },
          {
            id: "nepal-geography",
            title: "Unit 3: Nepal Geography",
            hours: 24,
            topics: [
              "Location and borders of Nepal",
              "Himalayan, Hills, and Terai regions",
              "Major rivers and water resources",
              "Peaks and geographical features",
            ],
          },
          {
            id: "ancient-civilizations",
            title: "Unit 4: Ancient Civilizations",
            hours: 24,
            topics: [
              "Indus Valley Civilization",
              "Ancient Egypt and Mesopotamia",
              "Classical Greek and Roman civilizations",
              "Early Asian civilizations (China, India)",
            ],
          },
          {
            id: "medieval-history",
            title: "Unit 5: Medieval History",
            hours: 24,
            topics: [
              "Islamic empires and expansion",
              "European Middle Ages",
              "Feudalism and monarchy",
              "Medieval Asian kingdoms",
            ],
          },
          {
            id: "modern-history",
            title: "Unit 6: Modern History",
            hours: 20,
            topics: [
              "Renaissance and Reformation",
              "Age of Exploration",
              "Early modern state systems",
            ],
          },
          {
            id: "citizenship-rights",
            title: "Unit 7: Citizenship and Rights",
            hours: 20,
            topics: [
              "What is citizenship?",
              "Rights and responsibilities",
              "Individual freedoms and community roles",
            ],
          },
          {
            id: "economic-activities",
            title: "Unit 8: Economic Activities",
            hours: 20,
            topics: [
              "Primary activities: agriculture, fishing, mining",
              "Secondary activities: manufacturing",
              "Tertiary activities: services and commerce",
            ],
          },
        ],
      },
    ],
  },

  // ============================================================================
  // CLASS 7
  // ============================================================================
  {
    slug: "class-7-notes",
    name: "Class 7 Notes",
    description: "Class 7 — Early Secondary (Lower Secondary Level 2)",
    subjects: [
      {
        slug: "nepali-7",
        name: "Nepali",
        description: "Intermediate Nepali language, literature, and writing skills",
        units: [
          {
            id: "bhasha-vikash",
            title: "भाषा विकास — Language Development",
            hours: 48,
            topics: [
              "Language register (formal vs. informal)",
              "Vocabulary enrichment and word families",
              "Parts of speech and their functions",
              "Sentence variety and complexity",
              "Advanced grammar structures",
            ],
          },
          {
            id: "kavita-adhyayan",
            title: "कविता अध्ययन — Poetry Study",
            hours: 48,
            topics: [
              "Poetic devices: metaphor, simile, alliteration",
              "Stanza and verse forms",
              "Rhyme schemes and rhythm",
              "Modern and traditional Nepali poetry",
              "Poetry composition basics",
            ],
          },
          {
            id: "katha-sahitya",
            title: "कथा साहित्य — Story Literature",
            hours: 48,
            topics: [
              "Plot structure and narrative techniques",
              "Character development",
              "Setting and atmosphere",
              "Theme identification and analysis",
              "Story writing techniques",
            ],
          },
          {
            id: "nibandh-lekhan",
            title: "निबन्ध लेखन — Essay Writing",
            hours: 48,
            topics: [
              "Essay types: descriptive, narrative, expository",
              "Introduction, body, conclusion structure",
              "Supporting ideas with examples",
              "Essay organization and coherence",
              "Research-based essay writing",
            ],
          },
          {
            id: "natak-parichaya",
            title: "नाटक परिचय — Drama Introduction",
            hours: 24,
            topics: [
              "Drama vs. prose fiction",
              "Acts, scenes, and dialogue",
              "Stage directions and performance",
            ],
          },
          {
            id: "vyakarana-gahirоkaran",
            title: "व्याकरण गहीरोकरण — Grammar Deepening",
            hours: 24,
            topics: [
              "Complex sentence structures",
              "Verb conjugation and tenses",
              "Agreement rules (noun-verb, etc.)",
              "Advanced punctuation",
            ],
          },
        ],
      },
      {
        slug: "english-7",
        name: "English",
        description: "Intermediate English language and literature",
        units: [
          {
            id: "narrative-texts",
            title: "Unit 1: Narrative Texts",
            hours: 24,
            topics: [
              "Story structure and plot",
              "Point of view (first, third person)",
              "Narrative techniques and flashback",
              "Understanding conflict and resolution",
            ],
          },
          {
            id: "descriptive-texts",
            title: "Unit 2: Descriptive Texts",
            hours: 20,
            topics: [
              "Descriptive language and imagery",
              "Sensory details",
              "Creating mood and atmosphere",
            ],
          },
          {
            id: "expository-texts",
            title: "Unit 3: Expository Texts",
            hours: 20,
            topics: [
              "Informative writing",
              "Facts vs. opinions",
              "Main idea and supporting details",
            ],
          },
          {
            id: "poetry-verse",
            title: "Unit 4: Poetry and Verse",
            hours: 24,
            topics: [
              "Poetic devices: simile, metaphor, personification",
              "Rhyme and rhythm",
              "Line breaks and stanzas",
              "Different poem forms",
            ],
          },
          {
            id: "drama-scripts",
            title: "Unit 5: Drama and Scripts",
            hours: 20,
            topics: [
              "Dialogue and stage directions",
              "Acts and scenes",
              "Character portrayal through dialogue",
            ],
          },
          {
            id: "grammar-punctuation",
            title: "Unit 6: Grammar and Punctuation",
            hours: 20,
            topics: [
              "Sentence types and structures",
              "Commas, semicolons, colons",
              "Subject-verb agreement",
              "Common spelling challenges",
            ],
          },
          {
            id: "letter-email-writing",
            title: "Unit 7: Letter and Email Writing",
            hours: 24,
            topics: [
              "Formal letter structure",
              "Email conventions",
              "Tone and register in correspondence",
            ],
          },
          {
            id: "reading-comprehension",
            title: "Unit 8: Reading Comprehension",
            hours: 20,
            topics: [
              "Active reading strategies",
              "Inference and analysis",
              "Vocabulary in context",
            ],
          },
        ],
      },
      {
        slug: "mathematics-7",
        name: "Mathematics",
        description: "Intermediate mathematics with focus on algebra and geometry",
        units: [
          {
            id: "rational-numbers",
            title: "Unit 1: Rational Numbers",
            hours: 30,
            topics: [
              "Rational numbers and representation on number line",
              "Operations on rational numbers",
              "Properties of rational numbers",
              "Comparison of rational numbers",
            ],
          },
          {
            id: "linear-equations",
            title: "Unit 2: Linear Equations",
            hours: 30,
            topics: [
              "Linear equations in one variable",
              "Solving linear equations",
              "Verification of solutions",
              "Real-world applications",
            ],
          },
          {
            id: "lines-angles",
            title: "Unit 3: Lines and Angles",
            hours: 30,
            topics: [
              "Pairs of angles: adjacent, vertically opposite, linear pair",
              "Transversal and angles",
              "Parallel lines and angles",
              "Angle bisectors",
              "Geometric theorems",
            ],
          },
          {
            id: "triangles-congruence",
            title: "Unit 4: Triangles and Congruence",
            hours: 30,
            topics: [
              "Triangle properties and types",
              "Congruent triangles: SSS, SAS, ASA criteria",
              "Medians, altitudes, angle bisectors",
              "Inequalities in triangles",
              "Triangle construction",
            ],
          },
          {
            id: "polygons-quadrilaterals",
            title: "Unit 5: Polygons and Quadrilaterals",
            hours: 24,
            topics: [
              "Polygons and their properties",
              "Types of quadrilaterals: parallelogram, trapezoid, kite",
              "Properties and theorems for quadrilaterals",
              "Special quadrilaterals: square, rectangle, rhombus",
            ],
          },
          {
            id: "perimeter-area",
            title: "Unit 6: Perimeter and Area",
            hours: 24,
            topics: [
              "Perimeter of polygons",
              "Area formulas for triangles, rectangles, parallelograms",
              "Area of trapezoids and rhombus",
              "Applications in real problems",
            ],
          },
          {
            id: "volume-surface-area",
            title: "Unit 7: Volume and Surface Area",
            hours: 20,
            topics: [
              "3D shapes: cubes, rectangles prisms, cylinders",
              "Volume calculations",
              "Surface area and lateral area",
            ],
          },
          {
            id: "algebraic-expressions",
            title: "Unit 8: Algebraic Expressions",
            hours: 24,
            topics: [
              "Variables and algebraic expressions",
              "Simplifying expressions",
              "Expanding and factoring",
              "Polynomials basics",
            ],
          },
          {
            id: "statistics-data",
            title: "Unit 9: Statistics and Data",
            hours: 24,
            topics: [
              "Data collection and organization",
              "Mean, median, mode, range",
              "Graphs: bar, line, pie charts",
              "Data interpretation and analysis",
            ],
          },
        ],
      },
      {
        slug: "science-7",
        name: "Science",
        description: "Intermediate science with emphasis on physical and life sciences",
        units: [
          {
            id: "states-of-matter",
            title: "Unit 1: States of Matter",
            hours: 24,
            topics: [
              "Characteristics of solid, liquid, gas states",
              "Kinetic theory of matter",
              "Phase changes: melting, boiling, sublimation",
              "Real gases vs. ideal gases",
            ],
          },
          {
            id: "motion-force",
            title: "Unit 2: Motion and Force",
            hours: 24,
            topics: [
              "Motion: distance, displacement, speed, velocity",
              "Acceleration and Newton's laws of motion",
              "Friction and types of friction",
              "Applications of forces",
            ],
          },
          {
            id: "energy",
            title: "Unit 3: Energy",
            hours: 20,
            topics: [
              "Forms of energy: kinetic, potential, thermal",
              "Energy conservation and transformation",
              "Work and power concepts",
              "Energy in daily life",
            ],
          },
          {
            id: "waves-sound",
            title: "Unit 4: Waves and Sound",
            hours: 20,
            topics: [
              "Wave properties: frequency, wavelength, amplitude",
              "Sound production and propagation",
              "Echo and reverberation",
              "Applications of sound (ultrasound, etc.)",
            ],
          },
          {
            id: "light-optics",
            title: "Unit 5: Light and Optics",
            hours: 20,
            topics: [
              "Nature of light: waves and particles",
              "Reflection and refraction",
              "Lenses and magnification",
              "Human eye and vision",
            ],
          },
          {
            id: "electricity-magnetism-basics",
            title: "Unit 6: Electricity and Magnetism Basics",
            hours: 24,
            topics: [
              "Electric charge and electric field",
              "Current electricity basics",
              "Simple circuits and components",
              "Introduction to magnetism",
            ],
          },
          {
            id: "cell-structure-function",
            title: "Unit 7: Cell Structure and Function",
            hours: 24,
            topics: [
              "Cell theory and cell types",
              "Prokaryotic vs. eukaryotic cells",
              "Cell organelles and their functions",
              "Cell division: mitosis and meiosis",
            ],
          },
          {
            id: "plant-animal-diversity",
            title: "Unit 8: Plant and Animal Diversity",
            hours: 20,
            topics: [
              "Plant classification and structures",
              "Animal classification and characteristics",
              "Adaptation and evolution basics",
            ],
          },
          {
            id: "nutrition-digestion",
            title: "Unit 9: Nutrition and Digestion",
            hours: 20,
            topics: [
              "Nutrients and balanced diet",
              "Digestive system organs and function",
              "Digestion process and enzyme role",
              "Nutritional deficiencies and health",
            ],
          },
          {
            id: "respiration-circulation",
            title: "Unit 10: Respiration and Circulation",
            hours: 24,
            topics: [
              "Respiratory system and gas exchange",
              "Cellular respiration (aerobic/anaerobic)",
              "Circulatory system and blood flow",
              "Heart structure and cardiac function",
            ],
          },
        ],
      },
      {
        slug: "social-studies-7",
        name: "Social Studies",
        description: "Intermediate social studies and world perspectives",
        units: [
          {
            id: "population-settlement",
            title: "Unit 1: Population and Settlement",
            hours: 24,
            topics: [
              "Population distribution worldwide",
              "Birth rate, death rate, migration",
              "Urban and rural settlements",
              "Population growth and density",
            ],
          },
          {
            id: "climate-vegetation",
            title: "Unit 2: Climate and Vegetation",
            hours: 24,
            topics: [
              "Climate classifications",
              "Monsoon and cyclones",
              "Biomes and vegetation zones",
              "Climate change impacts",
            ],
          },
          {
            id: "economic-activities-7",
            title: "Unit 3: Economic Activities",
            hours: 20,
            topics: [
              "Primary industries: agriculture, forestry, fishing",
              "Secondary industries: manufacturing",
              "Tertiary industries: services",
            ],
          },
          {
            id: "nepal-geography-7",
            title: "Unit 4: Nepal's Geography and Regions",
            hours: 24,
            topics: [
              "Himalayan, Hills, and Terai regions",
              "Rivers and water resources",
              "Mineral resources",
              "Districts and local geography",
            ],
          },
          {
            id: "world-history-medieval",
            title: "Unit 5: World History: Medieval Period",
            hours: 20,
            topics: [
              "Islamic empires and culture",
              "European feudalism",
              "Medieval Asian kingdoms (China, Japan, India)",
            ],
          },
          {
            id: "modern-world-renaissance",
            title: "Unit 6: Modern World: Renaissance to Enlightenment",
            hours: 20,
            topics: [
              "Italian Renaissance",
              "Scientific Revolution",
              "Age of Enlightenment",
            ],
          },
          {
            id: "democratic-systems",
            title: "Unit 7: Democratic Systems",
            hours: 20,
            topics: [
              "What is democracy?",
              "Democratic institutions and processes",
              "Rights and responsibilities in democracies",
            ],
          },
          {
            id: "society-culture-7",
            title: "Unit 8: Society and Culture",
            hours: 20,
            topics: [
              "Culture and cultural diversity",
              "Social change and tradition",
              "Global perspectives and understanding",
            ],
          },
        ],
      },
    ],
  },

  // ============================================================================
  // CLASS 8
  // ============================================================================
  {
    slug: "class-8-notes",
    name: "Class 8 Notes",
    description: "Class 8 — Upper Secondary (Lower Secondary Level 3)",
    subjects: [
      {
        slug: "nepali-8",
        name: "Nepali",
        description: "Advanced Nepali literature and language skills",
        units: [
          {
            id: "sahitya-rup",
            title: "साहित्य रूपहरु — Literary Forms",
            hours: 48,
            topics: [
              "Prose, poetry, drama distinctions",
              "Major literary genres in Nepali",
              "Literary traditions and movements",
              "Analysis of literary texts",
              "Literary criticism basics",
            ],
          },
          {
            id: "aadhunik-kavita",
            title: "आधुनिक कविता — Modern Poetry",
            hours: 48,
            topics: [
              "Modern poetry movements",
              "Symbolism and metaphorical language",
              "Contemporary Nepali poets",
              "Poetic techniques and analysis",
              "Free verse and experimental forms",
            ],
          },
          {
            id: "katha-upanyas",
            title: "कथा र उपन्यास — Story and Novel",
            hours: 48,
            topics: [
              "Novel structure and development",
              "Character analysis",
              "Theme and symbolism in novels",
              "Short story techniques",
              "Narrative perspectives and techniques",
            ],
          },
          {
            id: "nibandh-lekh",
            title: "निबन्ध र लेख — Essay and Article",
            hours: 48,
            topics: [
              "Essay types and structures",
              "Journalistic writing",
              "Opinion pieces and editorials",
              "Research and academic writing",
              "Report writing",
            ],
          },
          {
            id: "natak-sahitya",
            title: "नाटक साहित्य — Dramatic Literature",
            hours: 24,
            topics: [
              "Dramatic works analysis",
              "Dialogue and character development in plays",
              "Stage performance and adaptation",
            ],
          },
          {
            id: "bhasha-vishleshan",
            title: "भाषा विश्लेषण — Language Analysis",
            hours: 24,
            topics: [
              "Linguistic structures and patterns",
              "Rhetoric and persuasive language",
              "Register and discourse analysis",
            ],
          },
        ],
      },
      {
        slug: "english-8",
        name: "English",
        description: "Advanced English language and literature comprehension",
        units: [
          {
            id: "short-stories-8",
            title: "Unit 1: Short Stories",
            hours: 24,
            topics: [
              "Story analysis and critique",
              "Literary techniques in short fiction",
              "Theme and moral significance",
              "Author's style and voice",
            ],
          },
          {
            id: "novels-narratives",
            title: "Unit 2: Novels and Long Narratives",
            hours: 24,
            topics: [
              "Novel structure and plot development",
              "Character complexity and development",
              "Symbolism and allegory",
              "Major works and their themes",
            ],
          },
          {
            id: "poetry-verse-drama",
            title: "Unit 3: Poetry and Verse Drama",
            hours: 20,
            topics: [
              "Advanced poetic analysis",
              "Verse forms: sonnet, villanelle, free verse",
              "Dramatic verse and blank verse",
              "Poetry interpretation",
            ],
          },
          {
            id: "drama-theater-8",
            title: "Unit 4: Drama and Theater",
            hours: 20,
            topics: [
              "Dramatic structure: exposition, rising action, climax",
              "Dialogue and stage directions",
              "Theater production and staging",
              "Major playwrights and plays",
            ],
          },
          {
            id: "essay-nonfiction",
            title: "Unit 5: Essay and Non-fiction",
            hours: 20,
            topics: [
              "Essay types and purposes",
              "Biographical and autobiographical writing",
              "Argumentative and persuasive essays",
            ],
          },
          {
            id: "formal-writing",
            title: "Unit 6: Formal Writing",
            hours: 20,
            topics: [
              "Report writing and structure",
              "Academic writing conventions",
              "Citations and references",
              "Formal correspondence",
            ],
          },
          {
            id: "presentation-skills",
            title: "Unit 7: Presentation Skills",
            hours: 20,
            topics: [
              "Oral presentations and public speaking",
              "Visual aids and multimedia",
              "Audience engagement and delivery",
            ],
          },
          {
            id: "critical-reading-analysis",
            title: "Unit 8: Critical Reading and Analysis",
            hours: 20,
            topics: [
              "Critical thinking and analysis",
              "Textual analysis techniques",
              "Bias recognition and evaluation",
              "Literary criticism approaches",
            ],
          },
        ],
      },
      {
        slug: "mathematics-8",
        name: "Mathematics",
        description: "Upper secondary mathematics with algebra and geometry focus",
        units: [
          {
            id: "rational-irrational",
            title: "Unit 1: Rational and Irrational Numbers",
            hours: 30,
            topics: [
              "Rational and irrational number properties",
              "Surds and their simplification",
              "Operations with surds",
              "Representation on number line",
            ],
          },
          {
            id: "powers-roots",
            title: "Unit 2: Powers and Roots",
            hours: 24,
            topics: [
              "Exponent rules and laws",
              "Radical expressions and simplification",
              "Fractional exponents",
              "Real number exponents",
            ],
          },
          {
            id: "polynomials-factorization",
            title: "Unit 3: Polynomials and Factorization",
            hours: 30,
            topics: [
              "Polynomial operations",
              "Factoring techniques: GCF, grouping, special forms",
              "Remainder and factor theorems",
              "Polynomial division",
              "Synthetic division",
            ],
          },
          {
            id: "linear-equations-2vars",
            title: "Unit 4: Linear Equations in Two Variables",
            hours: 24,
            topics: [
              "Linear equations and graphs",
              "Slope and y-intercept",
              "Systems of linear equations",
              "Graphical and algebraic solutions",
            ],
          },
          {
            id: "quadratic-equations",
            title: "Unit 5: Quadratic Equations",
            hours: 24,
            topics: [
              "Solving quadratic equations: factoring, formula, completing square",
              "Nature of roots (discriminant)",
              "Applications of quadratic equations",
              "Quadratic functions and graphs",
            ],
          },
          {
            id: "coordinate-geometry",
            title: "Unit 6: Coordinate Geometry",
            hours: 24,
            topics: [
              "Distance and midpoint formulas",
              "Section formula",
              "Area using coordinates",
              "Locus and equations of lines",
            ],
          },
          {
            id: "trigonometry-basics",
            title: "Unit 7: Trigonometry Basics",
            hours: 24,
            topics: [
              "Trigonometric ratios in right triangles",
              "Special angles and their ratios",
              "Trigonometric identities",
              "Applications in real problems",
            ],
          },
          {
            id: "circles-8",
            title: "Unit 8: Circles",
            hours: 24,
            topics: [
              "Circle properties and theorems",
              "Tangents and secants",
              "Arc length and sector area",
              "Circle equations",
              "Inscribed and circumscribed angles",
            ],
          },
          {
            id: "statistics-probability",
            title: "Unit 9: Statistics and Probability",
            hours: 24,
            topics: [
              "Data distribution and analysis",
              "Standard deviation and variance",
              "Probability basics and rules",
              "Combinatorics and permutations",
              "Statistical inference basics",
            ],
          },
        ],
      },
      {
        slug: "science-8",
        name: "Science",
        description: "Advanced science with integration of physics, chemistry, and biology",
        units: [
          {
            id: "atomic-structure",
            title: "Unit 1: Atomic Structure",
            hours: 24,
            topics: [
              "Atomic models: Bohr, quantum mechanical",
              "Electron configurations",
              "Isotopes and atomic mass",
              "Radioactivity and nuclear reactions",
            ],
          },
          {
            id: "chemical-reactions-equations",
            title: "Unit 2: Chemical Reactions and Equations",
            hours: 20,
            topics: [
              "Chemical equations and balancing",
              "Types of reactions: synthesis, decomposition, etc.",
              "Stoichiometry and mole calculations",
              "Reaction rates and catalysts",
            ],
          },
          {
            id: "acids-bases-salts",
            title: "Unit 3: Acids, Bases, and Salts",
            hours: 20,
            topics: [
              "Properties and indicators of acids and bases",
              "pH scale and calculations",
              "Neutralization reactions",
              "Salt formation and properties",
            ],
          },
          {
            id: "metals-nonmetals",
            title: "Unit 4: Metals and Non-metals",
            hours: 20,
            topics: [
              "Properties of metals and non-metals",
              "Reactivity series",
              "Corrosion and rusting",
              "Alloys and uses",
            ],
          },
          {
            id: "force-work",
            title: "Unit 5: Force and Work",
            hours: 20,
            topics: [
              "Newton's laws of motion",
              "Work, energy, and power",
              "Momentum and collisions",
              "Simple machines and mechanical advantage",
            ],
          },
          {
            id: "heat-thermodynamics",
            title: "Unit 6: Heat and Thermodynamics",
            hours: 20,
            topics: [
              "Temperature and heat transfer",
              "Specific heat and latent heat",
              "Thermal expansion",
              "Laws of thermodynamics",
            ],
          },
          {
            id: "light-lenses",
            title: "Unit 7: Light and Lenses",
            hours: 20,
            topics: [
              "Light properties: reflection, refraction",
              "Lenses and magnification",
              "Optical instruments: microscope, telescope",
              "Color and spectrum",
            ],
          },
          {
            id: "electricity-circuits",
            title: "Unit 8: Electricity and Circuits",
            hours: 20,
            topics: [
              "Electric current and voltage",
              "Resistivity and Ohm's law",
              "Series and parallel circuits",
              "Power and energy in circuits",
            ],
          },
          {
            id: "magnetism-8",
            title: "Unit 9: Magnetism",
            hours: 16,
            topics: [
              "Magnetic fields and forces",
              "Electromagnetism",
              "Magnetic materials",
            ],
          },
          {
            id: "life-processes",
            title: "Unit 10: Life Processes",
            hours: 20,
            topics: [
              "Nutrition and energy flow",
              "Respiration and gas exchange",
              "Circulation and transport",
              "Photosynthesis and chemosynthesis",
            ],
          },
          {
            id: "reproduction-8",
            title: "Unit 11: Reproduction",
            hours: 16,
            topics: [
              "Sexual and asexual reproduction",
              "Meiosis and gamete formation",
              "Reproductive systems",
            ],
          },
          {
            id: "evolution-heredity",
            title: "Unit 12: Evolution and Heredity",
            hours: 20,
            topics: [
              "Genes and inheritance",
              "Punnett squares and probability",
              "Evolution and natural selection",
              "Evidence for evolution",
            ],
          },
        ],
      },
      {
        slug: "social-studies-8",
        name: "Social Studies",
        description: "Advanced social studies with global and historical perspectives",
        units: [
          {
            id: "globalization-development",
            title: "Unit 1: Globalization and Development",
            hours: 20,
            topics: [
              "Global trade and interdependence",
              "Development indicators",
              "Impact of globalization",
            ],
          },
          {
            id: "political-systems",
            title: "Unit 2: Political Systems",
            hours: 20,
            topics: [
              "Types of governments",
              "Separation of powers",
              "International relations",
            ],
          },
          {
            id: "economic-systems-8",
            title: "Unit 3: Economic Systems",
            hours: 20,
            topics: [
              "Market economies",
              "Command economies",
              "Mixed economies",
            ],
          },
          {
            id: "nepal-history-ancient",
            title: "Unit 4: Nepal's History: Ancient to Medieval",
            hours: 24,
            topics: [
              "Early kingdoms and republics",
              "Licchavis and Palas period",
              "Malla kingdoms",
              "Cultural development in ancient Nepal",
            ],
          },
          {
            id: "nepal-history-modern",
            title: "Unit 5: Nepal's Modern History",
            hours: 24,
            topics: [
              "Unification under Prithvi Narayan Shah",
              "Rana period and administration",
              "Democracy movement",
              "Modern Nepal's political evolution",
            ],
          },
          {
            id: "world-history-1800s",
            title: "Unit 6: World History: 1800s",
            hours: 20,
            topics: [
              "Industrial Revolution",
              "Nationalism and imperialism",
              "Colonial expansion",
            ],
          },
          {
            id: "world-history-20century",
            title: "Unit 7: World History: 20th Century",
            hours: 20,
            topics: [
              "World War I and II",
              "Cold War era",
              "Decolonization and independence movements",
            ],
          },
          {
            id: "culture-society-8",
            title: "Unit 8: Culture and Society",
            hours: 16,
            topics: [
              "Cultural values and traditions",
              "Social institutions and change",
              "Diversity and social harmony",
            ],
          },
        ],
      },
    ],
  },

  // ============================================================================
  // CLASS 9 (SSC I)
  // ============================================================================
  {
    slug: "class-9-notes",
    name: "Class 9 Notes",
    description: "Class 9 — Secondary School Certificate (SSC I)",
    subjects: [
      {
        slug: "nepali-9",
        name: "Nepali",
        description: "SSC I Nepali: Literature and advanced language skills",
        units: [
          {
            id: "nirdharit-patha",
            title: "निर्धारित पाठहरु — Prescribed Literary Texts",
            hours: 120,
            topics: [
              "पाठ १ — Prescribed text 1",
              "पाठ २ — Prescribed text 2",
              "पाठ ३ — Prescribed text 3",
              "पाठ ४ — Prescribed text 4",
              "पाठ ५ — Prescribed text 5",
              "पाठ ६ — Prescribed text 6",
              "पाठ ७ — Prescribed text 7",
              "पाठ ८ — Prescribed text 8",
              "पाठ ९ — Prescribed text 9",
              "पाठ १० — Prescribed text 10",
              "पाठ ११ — Prescribed text 11",
              "पाठ १२ — Prescribed text 12",
            ],
          },
          {
            id: "kavita-adhyayan-9",
            title: "कविता पाठ — Poetry",
            hours: 40,
            topics: [
              "Selected poems from curriculum",
              "Poetic devices and analysis",
              "Thematic interpretation",
              "Contemporary poetry",
            ],
          },
          {
            id: "katha-9",
            title: "कथा — Short Stories",
            hours: 40,
            topics: [
              "Selected short stories from curriculum",
              "Character and narrative analysis",
              "Theme and symbolism",
              "Story critique",
            ],
          },
          {
            id: "nibandh-9",
            title: "निबन्ध — Essays",
            hours: 20,
            topics: [
              "Selected essays from curriculum",
              "Essay analysis and writing",
            ],
          },
          {
            id: "natak-9",
            title: "नाटक — Drama",
            hours: 20,
            topics: [
              "Selected one-act plays from curriculum",
              "Dramatic structure and dialogue",
            ],
          },
        ],
      },
      {
        slug: "english-9",
        name: "English",
        description: "SSC I English: Literature and language proficiency",
        units: [
          {
            id: "prescribed-texts-9",
            title: "Unit 1: Prescribed Literary Texts",
            hours: 100,
            topics: [
              "Text 1 from prescribed curriculum",
              "Text 2 from prescribed curriculum",
              "Text 3 from prescribed curriculum",
              "Text 4 from prescribed curriculum",
              "Text 5 from prescribed curriculum",
              "Text 6 from prescribed curriculum",
              "Text 7 from prescribed curriculum",
              "Text 8 from prescribed curriculum",
            ],
          },
          {
            id: "short-stories-9",
            title: "Unit 2: Short Stories",
            hours: 40,
            topics: [
              "Selected short stories",
              "Literary techniques",
              "Theme analysis",
              "Character development",
            ],
          },
          {
            id: "poetry-9",
            title: "Unit 3: Poetry",
            hours: 40,
            topics: [
              "Selected poems",
              "Poetic devices and language",
              "Interpretation",
              "Poetry analysis",
            ],
          },
          {
            id: "drama-9",
            title: "Unit 4: Drama",
            hours: 20,
            topics: [
              "Selected play from curriculum",
              "Dramatic analysis",
            ],
          },
          {
            id: "grammar-vocabulary-9",
            title: "Unit 5: Grammar and Vocabulary",
            hours: 20,
            topics: [
              "Advanced grammar concepts",
              "Vocabulary building",
              "Usage and mechanics",
              "Sentence structure",
            ],
          },
          {
            id: "writing-skills-9",
            title: "Unit 6: Writing Skills",
            hours: 20,
            topics: [
              "Essay writing (various types)",
              "Report and formal writing",
              "Persuasive writing",
            ],
          },
        ],
      },
      {
        slug: "mathematics-9",
        name: "Mathematics",
        description: "SSC I Mathematics: Algebra, geometry, and trigonometry",
        units: [
          {
            id: "indices-surds",
            title: "Unit 1: Indices and Surds",
            hours: 24,
            topics: [
              "Exponent rules and laws",
              "Surds and rationalization",
              "Surds in equations",
              "Radical operations",
            ],
          },
          {
            id: "polynomials-9",
            title: "Unit 2: Polynomials",
            hours: 24,
            topics: [
              "Polynomial operations",
              "Remainder and factor theorems",
              "Polynomial division",
              "Roots of polynomials",
            ],
          },
          {
            id: "factorization-9",
            title: "Unit 3: Factorization",
            hours: 20,
            topics: [
              "Factoring techniques",
              "Special forms",
              "Applications",
            ],
          },
          {
            id: "simultaneous-equations",
            title: "Unit 4: Simultaneous Linear Equations",
            hours: 24,
            topics: [
              "Systems of two linear equations",
              "Graphical solutions",
              "Algebraic methods (substitution, elimination)",
              "Real-world applications",
            ],
          },
          {
            id: "quadratic-equations-9",
            title: "Unit 5: Quadratic Equations",
            hours: 24,
            topics: [
              "Solving quadratic equations",
              "Nature of roots",
              "Sum and product of roots",
              "Quadratic functions",
            ],
          },
          {
            id: "trigonometry-9",
            title: "Unit 6: Trigonometry",
            hours: 32,
            topics: [
              "Trigonometric ratios",
              "Special angles",
              "Trigonometric identities and equations",
              "Applications in real problems",
              "Inverse trigonometric functions",
            ],
          },
          {
            id: "coordinate-geometry-9",
            title: "Unit 7: Coordinate Geometry",
            hours: 24,
            topics: [
              "Distance and section formulas",
              "Area of triangles",
              "Straight line equations",
              "Locus",
            ],
          },
          {
            id: "vectors-9",
            title: "Unit 8: Vectors",
            hours: 20,
            topics: [
              "Vector operations",
              "Dot and cross products",
              "Applications",
              "Vector geometry",
            ],
          },
          {
            id: "geometry-9",
            title: "Unit 9: Geometry",
            hours: 24,
            topics: [
              "Triangle theorems",
              "Circle properties",
              "Transformations and congruence",
              "Similarity and proportionality",
            ],
          },
          {
            id: "statistics-9",
            title: "Unit 10: Statistics",
            hours: 20,
            topics: [
              "Data analysis and representation",
              "Statistical measures",
              "Probability basics",
              "Data interpretation",
            ],
          },
        ],
      },
      {
        slug: "science-9",
        name: "Science",
        description: "SSC I Science: Integrated physics, chemistry, and biology",
        units: [
          {
            id: "matter-9",
            title: "Unit 1: Matter",
            hours: 24,
            topics: [
              "Atomic structure and models",
              "Chemical bonding",
              "Classification of matter",
              "Physical properties",
            ],
          },
          {
            id: "acids-bases-salts-9",
            title: "Unit 2: Acids, Bases, and Salts",
            hours: 20,
            topics: [
              "Properties and indicators",
              "pH and titration",
              "Neutralization reactions",
              "Salt hydrolysis",
            ],
          },
          {
            id: "metals-nonmetals-9",
            title: "Unit 3: Metals and Non-metals",
            hours: 20,
            topics: [
              "Properties of metals and non-metals",
              "Reactivity and displacement",
              "Corrosion and prevention",
              "Uses and applications",
            ],
          },
          {
            id: "carbon-compounds",
            title: "Unit 4: Carbon and Its Compounds",
            hours: 24,
            topics: [
              "Carbon allotropes",
              "Hydrocarbons basics",
              "Alkanes, alkenes, alkynes",
              "Organic compounds",
              "Functional groups",
            ],
          },
          {
            id: "classification-elements",
            title: "Unit 5: Classification of Elements",
            hours: 16,
            topics: [
              "Periodic table",
              "Periodic trends",
              "Electronic configuration",
              "Group properties",
            ],
          },
          {
            id: "motion-9",
            title: "Unit 6: Motion",
            hours: 20,
            topics: [
              "Kinematics and dynamics",
              "Newton's laws of motion",
              "Work, energy, power",
              "Applications",
            ],
          },
          {
            id: "heat-9",
            title: "Unit 7: Heat",
            hours: 16,
            topics: [
              "Temperature and heat transfer",
              "Thermal properties",
              "Heat calculations",
              "Applications",
            ],
          },
          {
            id: "light-9",
            title: "Unit 8: Light",
            hours: 16,
            topics: [
              "Reflection and refraction",
              "Lenses and magnification",
              "Optical instruments",
              "Light spectrum",
            ],
          },
          {
            id: "sound-9",
            title: "Unit 9: Sound",
            hours: 12,
            topics: [
              "Wave properties and propagation",
              "Applications of sound",
              "Musical acoustics",
            ],
          },
          {
            id: "electricity-9",
            title: "Unit 10: Electricity",
            hours: 20,
            topics: [
              "Current and circuits",
              "Resistance and Ohm's law",
              "Power and energy",
              "Circuit analysis",
            ],
          },
          {
            id: "magnetism-9",
            title: "Unit 11: Magnetism",
            hours: 12,
            topics: [
              "Magnetic fields",
              "Electromagnetism",
              "Magnetic induction",
            ],
          },
          {
            id: "current-electricity",
            title: "Unit 12: Current Electricity",
            hours: 12,
            topics: [
              "Circuit analysis",
              "Electromagnetic induction",
              "Applications",
            ],
          },
          {
            id: "cell-9",
            title: "Unit 13: Cell: Structure and Functions",
            hours: 20,
            topics: [
              "Cell structure and organelles",
              "Cell division",
              "Cell function",
              "Cellular processes",
            ],
          },
          {
            id: "reproduction-9",
            title: "Unit 14: Reproduction",
            hours: 16,
            topics: [
              "Asexual and sexual reproduction",
              "Meiosis and gametogenesis",
              "Life cycles",
            ],
          },
          {
            id: "respiration-circulation-9",
            title: "Unit 15: Respiration and Circulation",
            hours: 16,
            topics: [
              "Respiratory system and function",
              "Circulatory system and blood",
              "Gas exchange",
            ],
          },
          {
            id: "nervous-system",
            title: "Unit 16: Nervous System",
            hours: 12,
            topics: [
              "Nervous system organization",
              "Nerve impulse and synapse",
              "Brain and spinal cord",
            ],
          },
        ],
      },
      {
        slug: "social-studies-9",
        name: "Social Studies",
        description: "SSC I Social Studies: History, geography, civics, and economics",
        units: [
          {
            id: "geography-spatial-analysis",
            title: "Unit 1: Geography: Maps and Spatial Analysis",
            hours: 20,
            topics: [
              "Map projections and types",
              "GIS and spatial analysis",
              "Scale and measurement",
            ],
          },
          {
            id: "geography-climate-biodiversity",
            title: "Unit 2: Geography: Climate and Biodiversity",
            hours: 20,
            topics: [
              "Climate systems and patterns",
              "Ecosystems and biomes",
              "Conservation",
              "Biodiversity",
            ],
          },
          {
            id: "geography-population",
            title: "Unit 3: Geography: Population and Urbanization",
            hours: 20,
            topics: [
              "Population distribution and dynamics",
              "Urban development",
              "Migration patterns",
              "Demographics",
            ],
          },
          {
            id: "geography-resources",
            title: "Unit 4: Geography: Economic Resources",
            hours: 20,
            topics: [
              "Resource distribution",
              "Economic activities by region",
              "Sustainable development",
              "Resource management",
            ],
          },
          {
            id: "nepal-physical",
            title: "Unit 5: Geography: Nepal's Physical Features",
            hours: 20,
            topics: [
              "Himalayan, Hills, Terai regions",
              "Rivers and water systems",
              "Natural resources of Nepal",
              "Geography of Nepal",
            ],
          },
          {
            id: "nepal-economy",
            title: "Unit 6: Geography: Nepal's Economy and Resources",
            hours: 20,
            topics: [
              "Agricultural economy",
              "Tourism and development",
              "Economic sectors",
              "Trade",
            ],
          },
          {
            id: "history-ancient",
            title: "Unit 7: History: Ancient Civilizations",
            hours: 24,
            topics: [
              "Early human societies",
              "Ancient empires (Egypt, Mesopotamia, Indus, China)",
              "Classical Greek and Roman periods",
              "Ancient world",
            ],
          },
          {
            id: "history-medieval",
            title: "Unit 8: History: Medieval Empires",
            hours: 24,
            topics: [
              "Islamic empires and expansion",
              "European medieval period",
              "Asian medieval kingdoms",
              "Medieval world",
            ],
          },
          {
            id: "history-renaissance",
            title: "Unit 9: History: Renaissance and Exploration",
            hours: 20,
            topics: [
              "Italian Renaissance and humanism",
              "Scientific Revolution",
              "Age of Exploration",
              "Modern emergence",
            ],
          },
          {
            id: "history-industrial",
            title: "Unit 10: History: Industrial Revolution",
            hours: 24,
            topics: [
              "Technological innovations",
              "Industrial society development",
              "Social and economic changes",
              "Modern world formation",
            ],
          },
          {
            id: "history-20century",
            title: "Unit 11: History: 20th Century Wars and Revolutions",
            hours: 24,
            topics: [
              "World Wars I and II",
              "Russian Revolution",
              "Cold War emergence",
              "Contemporary world",
            ],
          },
          {
            id: "nepal-history-9",
            title: "Unit 12: History: Nepal's Ancient Period",
            hours: 20,
            topics: [
              "Early kingdoms and republics",
              "Licchavis and Palas period",
              "Buddhist and Hindu cultural development",
              "Ancient Nepal",
            ],
          },
          {
            id: "nepal-history-medieval-9",
            title: "Unit 13: History: Nepal's Medieval Period",
            hours: 20,
            topics: [
              "Malla kingdoms period",
              "Political fragmentation",
              "Cultural flourishing",
              "Medieval Nepal",
            ],
          },
          {
            id: "nepal-modern-nation",
            title: "Unit 14: History: Nepal's Modern Nation-Building",
            hours: 20,
            topics: [
              "Unification under Prithvi Narayan Shah",
              "Modern state formation",
              "International relations",
              "Modern Nepal",
            ],
          },
          {
            id: "civics-constitution",
            title: "Unit 15: Civics: Constitution and Rights",
            hours: 20,
            topics: [
              "Constitutional framework",
              "Fundamental rights",
              "Duties and responsibilities",
              "Democratic principles",
            ],
          },
          {
            id: "civics-politics",
            title: "Unit 16: Civics: Political Systems",
            hours: 20,
            topics: [
              "Government structure and functions",
              "Political processes and participation",
              "International governance",
              "Political institutions",
            ],
          },
          {
            id: "economics-micro",
            title: "Unit 17: Economics: Microeconomics Basics",
            hours: 16,
            topics: [
              "Supply and demand",
              "Consumer and producer behavior",
              "Market structures",
            ],
          },
          {
            id: "economics-macro",
            title: "Unit 18: Economics: Macroeconomics Basics",
            hours: 16,
            topics: [
              "National income and GDP",
              "Inflation and employment",
              "Fiscal policy",
            ],
          },
        ],
      },
    ],
  },

  // ============================================================================
  // CLASS 10 (SSC II)
  // ============================================================================
  {
    slug: "class-10-notes",
    name: "Class 10 Notes",
    description: "Class 10 — Secondary School Certificate (SSC II)",
    subjects: [
      {
        slug: "nepali-10",
        name: "Nepali",
        description: "SSC II Nepali: Advanced literature and language proficiency",
        units: [
          {
            id: "nirdharit-patha-10",
            title: "निर्धारित पाठहरु — Prescribed Literary Texts",
            hours: 120,
            topics: [
              "12 prescribed literary pieces from Class 10 CDC textbook",
              "Comprehensive literary analysis",
              "Thematic and stylistic study",
              "Advanced literary critique",
            ],
          },
          {
            id: "kavita-10",
            title: "कविता पाठ — Poetry",
            hours: 40,
            topics: [
              "Selected poems from curriculum",
              "Advanced poetic analysis",
              "Comparative poetry study",
              "Poetry composition",
            ],
          },
          {
            id: "katha-10",
            title: "कथा — Short Stories",
            hours: 40,
            topics: [
              "Selected short stories",
              "Literary critique",
              "Character and narrative techniques",
              "Story analysis",
            ],
          },
          {
            id: "nibandh-10",
            title: "निबन्ध — Essays",
            hours: 20,
            topics: [
              "Selected essays from curriculum",
              "Essay analysis and composition",
              "Writing techniques",
            ],
          },
          {
            id: "natak-10",
            title: "नाटक — Drama",
            hours: 20,
            topics: [
              "Selected plays from curriculum",
              "Dramatic interpretation",
              "Performance analysis",
            ],
          },
        ],
      },
      {
        slug: "english-10",
        name: "English",
        description: "SSC II English: Advanced literature and language skills",
        units: [
          {
            id: "prescribed-10",
            title: "Unit 1: Prescribed Literature",
            hours: 100,
            topics: [
              "8 prescribed texts from Class 10 curriculum",
              "Advanced literary analysis",
              "Critical evaluation",
              "Textual interpretation",
            ],
          },
          {
            id: "short-stories-10",
            title: "Unit 2: Short Stories",
            hours: 40,
            topics: [
              "Selected stories",
              "Literary criticism and interpretation",
              "Comparative analysis",
              "Story elements",
            ],
          },
          {
            id: "poetry-10",
            title: "Unit 3: Poetry and Verse",
            hours: 40,
            topics: [
              "Selected poems",
              "Advanced poetic devices",
              "Metrical analysis",
              "Poetry interpretation",
            ],
          },
          {
            id: "drama-10",
            title: "Unit 4: Drama",
            hours: 20,
            topics: [
              "Full-length play from curriculum",
              "Dramatic analysis and critique",
              "Performance interpretation",
            ],
          },
          {
            id: "grammar-mechanics-10",
            title: "Unit 5: Grammar and Mechanics",
            hours: 20,
            topics: [
              "Complex grammar structures",
              "Style and register",
              "Advanced punctuation",
              "Stylistics",
            ],
          },
          {
            id: "writing-10",
            title: "Unit 6: Writing Skills",
            hours: 20,
            topics: [
              "Essay writing (all types)",
              "Research and academic writing",
              "Formal composition",
              "Critical writing",
            ],
          },
        ],
      },
      {
        slug: "mathematics-10",
        name: "Mathematics",
        description: "SSC II Mathematics: Advanced algebra, geometry, and trigonometry",
        units: [
          {
            id: "sets-functions",
            title: "Unit 1: Sets and Functions",
            hours: 24,
            topics: [
              "Set operations and properties",
              "Functions and relations",
              "Function composition and inverse",
              "Function applications",
            ],
          },
          {
            id: "arithmetic-geometric-sequences",
            title: "Unit 2: Arithmetic and Geometric Sequences",
            hours: 24,
            topics: [
              "Arithmetic progressions",
              "Geometric progressions",
              "Series and summation",
              "Applications",
            ],
          },
          {
            id: "trigonometric-ratios-identities",
            title: "Unit 3: Trigonometric Ratios and Identities",
            hours: 24,
            topics: [
              "Ratios in various quadrants",
              "Trigonometric identities",
              "Proof of identities",
              "Advanced trigonometry",
            ],
          },
          {
            id: "trigonometric-functions-equations",
            title: "Unit 4: Trigonometric Functions and Equations",
            hours: 24,
            topics: [
              "Trigonometric functions",
              "Trigonometric equations",
              "General solutions",
              "Applications",
            ],
          },
          {
            id: "coordinate-geometry-10",
            title: "Unit 5: Coordinate Geometry",
            hours: 24,
            topics: [
              "Distance and section formulas",
              "Locus",
              "Equation of lines and circles",
              "Conic sections",
            ],
          },
          {
            id: "lines-angles-2d",
            title: "Unit 6: Lines and Angles in 2D",
            hours: 20,
            topics: [
              "Angle theorems",
              "Parallel and perpendicular lines",
              "Geometric proofs",
              "Transformation geometry",
            ],
          },
          {
            id: "circles-10",
            title: "Unit 7: Circles",
            hours: 24,
            topics: [
              "Circle properties and theorems",
              "Tangents and secants",
              "Circle equations",
              "Cyclic quadrilaterals",
              "Advanced circle geometry",
            ],
          },
          {
            id: "statistics-10",
            title: "Unit 8: Statistics",
            hours: 24,
            topics: [
              "Data analysis methods",
              "Measures of central tendency and dispersion",
              "Correlation and regression",
              "Statistical inference",
            ],
          },
          {
            id: "probability-10",
            title: "Unit 9: Probability",
            hours: 20,
            topics: [
              "Probability principles",
              "Conditional probability",
              "Probability distributions",
              "Bayesian probability",
            ],
          },
          {
            id: "vectors-10",
            title: "Unit 10: Vectors",
            hours: 20,
            topics: [
              "Vector operations",
              "Scalar and vector products",
              "Applications in geometry",
              "3D vectors",
            ],
          },
        ],
      },
      {
        slug: "science-10",
        name: "Science",
        description: "SSC II Science: Advanced physics, chemistry, and biology",
        units: [
          {
            id: "heat-temperature-10",
            title: "Unit 1: Heat and Temperature",
            hours: 20,
            topics: [
              "Heat transfer mechanisms",
              "Thermal properties",
              "Calorimetry and heat calculations",
              "Thermodynamics",
            ],
          },
          {
            id: "light-10",
            title: "Unit 2: Light",
            hours: 20,
            topics: [
              "Reflection and refraction laws",
              "Lens and mirror formula",
              "Optical instruments",
              "Wave optics",
            ],
          },
          {
            id: "sound-10",
            title: "Unit 3: Sound",
            hours: 12,
            topics: [
              "Wave nature of sound",
              "Sound intensity and applications",
              "Acoustics",
            ],
          },
          {
            id: "electricity-10",
            title: "Unit 4: Electricity",
            hours: 20,
            topics: [
              "Current and circuits",
              "Electrical networks and analysis",
              "Power and energy in circuits",
              "Circuit applications",
            ],
          },
          {
            id: "magnetism-10",
            title: "Unit 5: Magnetism",
            hours: 12,
            topics: [
              "Magnetic fields and forces",
              "Magnetic materials",
              "Applications",
            ],
          },
          {
            id: "modern-physics",
            title: "Unit 6: Modern Physics",
            hours: 16,
            topics: [
              "Atomic models and structure",
              "Radioactivity and decay",
              "Nuclear reactions",
              "Relativity basics",
            ],
          },
          {
            id: "atomic-bonding",
            title: "Unit 7: Atomic Structure and Chemical Bonding",
            hours: 16,
            topics: [
              "Electronic configuration",
              "Ionic and covalent bonding",
              "Bond properties",
              "Molecular structure",
            ],
          },
          {
            id: "redox-reactions",
            title: "Unit 8: Redox Reactions",
            hours: 12,
            topics: [
              "Oxidation numbers",
              "Redox balancing and calculations",
              "Applications",
            ],
          },
          {
            id: "acids-bases-10",
            title: "Unit 9: Acids and Bases",
            hours: 12,
            topics: [
              "pH and buffer solutions",
              "Titration",
              "Acid-base equilibria",
            ],
          },
          {
            id: "organic-chemistry",
            title: "Unit 10: Organic Chemistry",
            hours: 16,
            topics: [
              "Organic compound classification",
              "Functional groups",
              "Reactions of organic compounds",
              "Synthesis",
            ],
          },
          {
            id: "metals-nonmetals-10",
            title: "Unit 11: Metals and Non-metals",
            hours: 12,
            topics: [
              "Extraction principles",
              "Reactivity and applications",
              "Metallurgy",
            ],
          },
          {
            id: "heredity-evolution",
            title: "Unit 12: Heredity and Evolution",
            hours: 20,
            topics: [
              "Mendelian inheritance",
              "DNA and genetic material",
              "Evolutionary mechanisms",
              "Genetics applications",
            ],
          },
          {
            id: "nervous-system-10",
            title: "Unit 13: Nervous System and Sense Organs",
            hours: 16,
            topics: [
              "Neural organization",
              "Neurotransmission",
              "Sensory mechanisms",
              "Brain function",
            ],
          },
          {
            id: "endocrine-system",
            title: "Unit 14: Endocrine System",
            hours: 12,
            topics: [
              "Hormone function",
              "Endocrine glands",
              "Hormonal regulation",
            ],
          },
          {
            id: "ecosystem-biodiversity",
            title: "Unit 15: Ecosystem and Biodiversity",
            hours: 20,
            topics: [
              "Ecosystem structure and function",
              "Biodiversity and conservation",
              "Environmental management",
              "Ecology applications",
            ],
          },
        ],
      },
      {
        slug: "social-studies-10",
        name: "Social Studies",
        description: "SSC II Social Studies: Advanced history, geography, civics, and economics",
        units: [
          {
            id: "geography-maps-10",
            title: "Unit 1: Geography: Maps and Spatial Analysis",
            hours: 20,
            topics: [
              "Advanced map interpretation",
              "Cartography and GIS",
              "Spatial patterns",
              "Geospatial analysis",
            ],
          },
          {
            id: "geography-climate-biodiversity-10",
            title: "Unit 2: Geography: Climate and Biodiversity",
            hours: 20,
            topics: [
              "Climate change mechanisms",
              "Biodiversity hotspots",
              "Conservation strategies",
              "Environmental management",
            ],
          },
          {
            id: "geography-population-10",
            title: "Unit 3: Geography: Population and Urbanization",
            hours: 20,
            topics: [
              "Demographic transitions",
              "Urban planning",
              "Sustainable cities",
              "Population policy",
            ],
          },
          {
            id: "geography-resources-10",
            title: "Unit 4: Geography: Economic Resources",
            hours: 20,
            topics: [
              "Resource management",
              "Global trade and development",
              "Economic sectors",
              "Sustainable development",
            ],
          },
          {
            id: "nepal-physical-10",
            title: "Unit 5: Geography: Nepal's Physical Features",
            hours: 20,
            topics: [
              "Detailed regional geography",
              "Terrain and climate of regions",
              "Natural resources",
              "Environmental challenges",
            ],
          },
          {
            id: "nepal-economy-10",
            title: "Unit 6: Geography: Nepal's Economy",
            hours: 20,
            topics: [
              "Economic development",
              "Resource utilization",
              "Trade and investment",
              "Development planning",
            ],
          },
          {
            id: "history-ancient-10",
            title: "Unit 7: History: Ancient World",
            hours: 20,
            topics: [
              "Ancient civilizations",
              "Early empires and kingdoms",
              "Cultural development",
              "Ancient philosophy",
            ],
          },
          {
            id: "history-medieval-10",
            title: "Unit 8: History: Medieval World",
            hours: 20,
            topics: [
              "Medieval societies",
              "Religious movements",
              "Trade and culture",
              "Medieval institutions",
            ],
          },
          {
            id: "history-modern-10",
            title: "Unit 9: History: Early Modern Period",
            hours: 20,
            topics: [
              "Renaissance and Reformation",
              "Scientific Revolution",
              "Global expansion",
              "Early modern states",
            ],
          },
          {
            id: "history-19th-20th",
            title: "Unit 10: History: 19th and 20th Centuries",
            hours: 20,
            topics: [
              "Industrial development",
              "Nationalism and imperialism",
              "World wars",
              "Cold War and contemporary world",
            ],
          },
          {
            id: "nepal-ancient-modern-10",
            title: "Unit 11: History: Nepal from Ancient to Modern Times",
            hours: 24,
            topics: [
              "Early Nepal history",
              "Medieval kingdoms",
              "Unification and state formation",
              "Modern Nepal",
            ],
          },
          {
            id: "civics-governance-10",
            title: "Unit 12: Civics: Governance and Rights",
            hours: 20,
            topics: [
              "Constitutional democracy",
              "Fundamental rights and duties",
              "Governance structures",
              "Citizen participation",
            ],
          },
          {
            id: "civics-politics-10",
            title: "Unit 13: Civics: Political Systems and Processes",
            hours: 20,
            topics: [
              "Political ideologies",
              "Electoral processes",
              "International governance",
              "Political change",
            ],
          },
          {
            id: "economics-10",
            title: "Unit 14: Economics: Micro and Macroeconomics",
            hours: 20,
            topics: [
              "Market structures and behavior",
              "National economies",
              "Development economics",
              "Global trade",
            ],
          },
        ],
      },
    ],
  },

  // ============================================================================
  // CLASS 11 (Original)
  // ============================================================================
  {
    slug: "class-11-notes",
    name: "Class 11 Notes",
    subjects: [
      {
        slug: "biology",
        name: "Biology",
        description: "Official NEB Biology XI (Bio. 201) — Botany and Zoology in curriculum order.",
        notesUrl: "/class-11-notes/biology",
        units: [
          {
            id: "biomolecules-and-cell-biology",
            introducedIn: 2077,
            title: "Biomolecules and Cell Biology",
            hours: 15,
            topics: [
              "Biomolecules: Introduction and functions of carbohydrates, proteins, lipids, nucleic acids, minerals, enzymes and water",
              "Cell: Introduction of cell, concepts of prokaryotic and eukaryotic cells",
              "Detail structure of eukaryotic cells: cell wall, cell membrane, mitochondria, plastids, endoplasmic reticulum, golgi bodies, lysosomes, ribosomes, nucleus, chromosomes, cilia, flagella and cell inclusions",
              "Cell division: Concept of cell cycle, types of cell division (amitosis, mitosis and meiosis) and significances",
            ],
          },
          {
            id: "floral-diversity",
            introducedIn: 2077,
            title: "Floral Diversity",
            hours: 30,
            topics: [
              "Introduction: Three domains of life, binomial nomenclature, five kingdom classification system (Monera, Protista, Fungi, Plantae and Animalia)",
              "Status of flora in Nepal and world representation",
              "Fungi: General introduction and characteristic features of phycomycetes, ascomycetes, basidiomycetes and deuteromycetes",
              "Structure and reproduction of Mucor and Yeast",
              "Introduction of Mushrooms, poisonous and non-poisonous mushrooms, economic importance of fungi",
              "Lichen: General introduction, characteristic features and economic importance of lichen",
              "Algae: General introduction and characteristic features of green, brown and red algae; structure and reproduction of Spirogyra; economic importance of algae",
              "Bryophyta: General introduction and characteristic features of liverworts, hornworts and moss; morphological structure and reproduction of Marchantia; economic importance of bryophytes",
              "Pteridophyta: General introduction and characteristic features of pteridophytes; morphological structure and reproduction of Dryopteris; economic importance of pteridophytes",
              "Gymnosperm: General introduction and characteristic features of Gymnosperms; morphology and reproduction of Pinus; economic importance of gymnosperm",
              "Angiosperm: Morphology of root, stem, leaves, inflorescences, flowers and fruit",
              "Taxonomic study: Definition, taxonomic hierarchy, classification systems (artificial, natural and phylogenetic) of angiosperms",
              "Angiosperm families with economic importance: Brassicaceae, Fabaceae, Solanaceae and Liliaceae",
            ],
          },
          {
            id: "introductory-microbiology",
            introducedIn: 2077,
            title: "Introductory Microbiology",
            hours: 5,
            topics: [
              "Monera: General introduction, structure of bacterial cell, mode of nutrition, bacterial growth; cyanobacteria (blue green algae)",
              "Virus: General introduction, structure and importance of virus, bacteriophage",
              "Impacts of biotechnology in the field of microbiology",
            ],
          },
          {
            id: "ecology",
            introducedIn: 2077,
            title: "Ecology",
            hours: 11,
            topics: [
              "Ecosystem ecology: Concept of ecology, biotic and abiotic factors, species interactions",
              "Concept of ecosystem, structural and functional aspects of pond and forest ecosystem",
              "Food chain, food web, trophic level, ecological pyramids, productivity",
              "Biogeochemical cycles: carbon and nitrogen cycles; concept of succession",
              "Ecological adaptation: Concept of adaptation, hydrophytes and xerophytes",
              "Ecological imbalances: Greenhouse effects and climate change, depletion of ozone layer, acid rain and biological invasion",
            ],
          },
          {
            id: "vegetation",
            introducedIn: 2077,
            title: "Vegetation",
            hours: 3,
            topics: [
              "Vegetation: Introduction, types of vegetation in Nepal",
              "In-situ (protected areas) and Ex-situ (botanical garden, seed bank) conservation",
              "Natural environment-vegetation and human activities",
            ],
          },
          {
            id: "introduction-to-biology",
            introducedIn: 2077,
            title: "Introduction to Biology",
            hours: 2,
            topics: [
              "Introduction to Biology: Scope and fields of biology",
              "Relation of biology with other sciences",
            ],
          },
          {
            id: "evolutionary-biology",
            introducedIn: 2077,
            title: "Evolutionary Biology",
            hours: 15,
            topics: [
              "Life and its origin: Oparin-Haldane theory, Miller and Urey's experiment",
              "Evidences of evolution: Morphological, Anatomical, Paleontological, Embryological and Biochemical",
              "Theories of evolution: Lamarckism, Darwinism and concept of Neo-Darwinism",
              "Human evolution: Position of man in animal kingdom",
              "Differences between new world monkeys and old-world monkeys, apes and man",
              "Evolution of modern man starting from anthropoid ancestor",
            ],
          },
          {
            id: "faunal-diversity",
            introducedIn: 2077,
            title: "Faunal Diversity",
            hours: 34,
            topics: [
              "Protista: Outline classification. Protozoa: diagnostic features and classification up to class with examples",
              "Paramecium caudatum, Plasmodium vivax: habits and habitat, structure, reproduction, life-cycle",
              "Economic importance of P. falciparum",
              "Animalia: Level of organization, body plan, body symmetry, body cavity and segmentation in animals",
              "Diagnostic features and classification of phyla (up to class): Porifera, Coelenterata (Cnidaria), Platyhelminthes, Aschelminthes (Nemathelminthes), Annelida, Arthropoda, Mollusca, Echinodermata and Chordata",
              "Earthworm (Pheretima posthuma): Habit and habitat, external features; digestive system (alimentary canal and physiology of digestion)",
              "Earthworm: Excretory system (types of nephridia, structure and arrangement of septal nephridia); nervous system (central and peripheral, working mechanism)",
              "Earthworm: Reproductive systems (male and female reproductive organs), copulation, cocoon formation and economic importance",
              "Frog (Rana tigrina): Habit and habitat, external features; digestive system (alimentary canal, digestive glands and physiology of digestion)",
              "Frog: Blood vascular system (structure and working mechanism of heart); respiratory system (respiratory organs and physiology of respiration)",
              "Frog: Reproductive system (male and female reproductive organs)",
            ],
          },
          {
            id: "biota-and-environment",
            introducedIn: 2077,
            title: "Biota and Environment",
            hours: 10,
            topics: [
              "Animal adaptation: Aquatic (primary and secondary), terrestrial (cursorial, fossorial and arboreal) and volant adaptation",
              "Animal behavior: Reflex action, taxes, dominance and leadership",
              "Fish and bird migration",
              "Environmental pollution: Sources, effects and control measures of air, water and soil pollution",
              "Pesticides and their effects",
            ],
          },
          {
            id: "conservation-biology",
            introducedIn: 2077,
            title: "Conservation Biology",
            hours: 3,
            topics: [
              "Conservation biology: Concept of biodiversity, biodiversity conservation",
              "National parks, wildlife reserves, conservation areas, biodiversity hotspots, wetland and Ramsar sites",
              "Wildlife: Importance, causes of extinction and conservation strategies",
              "IUCN categories of threatened species: meaning of extinct, endangered, vulnerable, rare and threatened species",
              "Endangered species in Nepal",
            ],
          },
        ],
      },
      {
        slug: "chemistry",
        name: "Chemistry",
        description: "Official NEB Chemistry XI (Che. 201) — General/Physical, Inorganic, Organic and Applied chemistry in curriculum order.",
        notesUrl: "/class-11-notes/chemistry",
        units: [
          {
            id: "foundation-and-fundamentals",
            introducedIn: 2077,
            title: "Foundation and Fundamentals",
            hours: 2,
            topics: [
              "General introduction of chemistry",
              "Importance and scope of chemistry",
              "Basic concepts of chemistry: atoms, molecules, relative masses of atoms and molecules, atomic mass unit (amu), radicals, molecular formula, empirical formula",
              "Percentage composition from molecular formula",
            ],
          },
          {
            id: "stoichiometry",
            introducedIn: 2077,
            title: "Stoichiometry",
            hours: 8,
            topics: [
              "Dalton's atomic theory and its postulates",
              "Laws of stoichiometry",
              "Avogadro's law and some deductions: molecular mass and vapour density, molecular mass and volume of gas, molecular mass and number of particles",
              "Mole and its relation with mass, volume and number of particles",
              "Calculations based on mole concept",
              "Limiting reactant and excess reactant",
              "Theoretical yield, experimental yield and % yield",
              "Calculation of empirical and molecular formula from % composition (solving related numerical problems)",
            ],
          },
          {
            id: "atomic-structure",
            introducedIn: 2077,
            title: "Atomic Structure",
            hours: 8,
            topics: [
              "Rutherford's atomic model and its limitations",
              "Postulates of Bohr's atomic model and its application",
              "Spectrum of hydrogen atom",
              "Defects of Bohr's theory",
              "Elementary idea of quantum mechanical model: de Broglie's wave equation",
              "Heisenberg's Uncertainty Principle and concept of probability",
              "Quantum numbers",
              "Orbitals and shape of s and p orbitals only",
              "Aufbau principle, Pauli's exclusion principle, Hund's rule and electronic configurations of atoms and ions (up to atomic no. 30)",
            ],
          },
          {
            id: "classification-of-elements-and-periodic-table",
            introducedIn: 2077,
            title: "Classification of Elements and Periodic Table",
            hours: 5,
            topics: [
              "Modern periodic law and modern periodic table",
              "Classification of elements into different groups, periods and blocks",
              "IUPAC classification of elements",
              "Nuclear charge and effective nuclear charge",
              "Periodic trend and periodicity: atomic radii, ionic radii, ionization energy, electron affinity, electronegativity, metallic characters (general trend and explanation only)",
            ],
          },
          {
            id: "chemical-bonding-and-shapes-of-molecules",
            introducedIn: 2077,
            title: "Chemical Bonding and Shapes of Molecules",
            hours: 9,
            topics: [
              "Valence shell, valence electron and octet theory",
              "Ionic bond and its properties",
              "Covalent bond and coordinate covalent bond; properties of covalent compounds",
              "Lewis dot structure of some common compounds of s and p block elements",
              "Resonance",
              "VSEPR theory and shapes of simple molecules (BeF2, BF3, CH4, CH3Cl, PCl5, SF6, H2O, NH3, CO2, H2S, PH3)",
              "Elementary idea of Valence Bond Theory",
              "Hybridization involving s and p orbitals only",
              "Bond characteristics: bond length, ionic character, dipole moment",
              "Vander Waal's force and molecular solids; hydrogen bonding and its application",
              "Metallic bonding and properties of metallic solids",
            ],
          },
          {
            id: "oxidation-and-reduction",
            introducedIn: 2077,
            title: "Oxidation and Reduction",
            hours: 5,
            topics: [
              "General and electronic concept of oxidation and reduction",
              "Oxidation number and rules for assigning oxidation number",
              "Balancing redox reactions by oxidation number and ion-electron (half reaction) method",
              "Electrolysis: qualitative aspect",
              "Electrolysis: quantitative aspect (Faraday's laws of electrolysis)",
            ],
          },
          {
            id: "states-of-matter",
            introducedIn: 2077,
            title: "States of Matter",
            hours: 8,
            topics: [
              "Gaseous state: Kinetic theory of gas and its postulates",
              "Gas laws: Boyle's law, Charles' law, Avogadro's law, combined gas equation, Dalton's law of partial pressure, Graham's law of diffusion",
              "Ideal gas and ideal gas equation; universal gas constant and its significance",
              "Deviation of real gas from ideality (solving related numerical problems based on gas laws)",
              "Liquid state: physical properties of liquids — evaporation and condensation, vapour pressure and boiling point, surface tension and viscosity (qualitative idea only)",
              "Liquid crystals and their applications",
              "Solid state: types of solids, amorphous and crystalline solids",
              "Efflorescent, deliquescent and hygroscopic solids; crystallization and crystal growth; water of crystallization",
              "Introduction to unit crystal lattice and unit cell",
            ],
          },
          {
            id: "chemical-equilibrium",
            introducedIn: 2077,
            title: "Chemical Equilibrium",
            hours: 3,
            topics: [
              "Physical and chemical equilibrium; dynamic nature of chemical equilibrium",
              "Law of mass action",
              "Expression for equilibrium constant and its importance",
              "Relationship between Kp and Kc",
              "Le Chatelier's Principle (numericals not required)",
            ],
          },
          {
            id: "chemistry-of-non-metals",
            introducedIn: 2077,
            title: "Chemistry of Non-metals",
            hours: 21,
            topics: [
              "Hydrogen: chemistry of atomic and nascent hydrogen; isotopes of hydrogen and their uses",
              "Application of hydrogen as fuel; heavy water and its applications",
              "Allotropes of oxygen: definition of allotropy and examples; oxygen — types of oxides (acidic, basic, neutral, amphoteric, peroxide and mixed oxides)",
              "Applications of hydrogen peroxide; medical and industrial application of oxygen",
              "Ozone: occurrence, preparation of ozone from oxygen, structure of ozone, test for ozone, uses of ozone",
              "Ozone layer depletion: causes, effects and control measures",
              "Nitrogen: reason for inertness of nitrogen and active nitrogen",
              "Chemical properties of ammonia (action with CuSO4 solution, water, FeCl3 solution, conc. HCl, mercurous nitrate paper, O2); applications and harmful effects of ammonia",
              "Oxy-acids of nitrogen (name and formula)",
              "Chemical properties of nitric acid: HNO3 as an acid and oxidizing agent (action with zinc, magnesium, iron, copper, sulphur, carbon, SO2 and H2S); ring test for nitrate ion",
              "Halogens: general characteristics of halogens; comparative study on preparation, chemical properties (with water, alkali, ammonia, oxidizing character, bleaching action) and uses of Cl2, Br2 and I2",
              "Test for Cl2, Br2 and I2",
              "Haloacids (HCl, HBr and HI): comparative study on preparation, properties (reducing strength, acidic nature and solubility) and uses",
              "Carbon: allotropes of carbon (crystalline and amorphous) including fullerenes (structure, general properties and uses only)",
              "Properties (reducing action, reaction with metals and nonmetals) and uses of carbon monoxide",
              "Phosphorus: allotropes of phosphorus (name only)",
              "Phosphine: preparation, properties (basic nature, reducing nature, action with halogens and oxygen) and uses",
              "Sulphur: allotropes of sulphur (name only) and uses of sulphur",
              "Hydrogen sulphide: preparation from Kipp's apparatus (with diagram), properties (acidic nature, reducing nature, analytical reagent) and uses",
              "Sulphur dioxide: properties (acidic nature, reducing nature, oxidising nature and bleaching action) and uses",
              "Sulphuric acid: properties (acidic nature, oxidising nature, dehydrating nature) and uses",
              "Sodium thiosulphate (formula and uses)",
            ],
          },
          {
            id: "chemistry-of-metals",
            introducedIn: 2077,
            title: "Chemistry of Metals",
            hours: 10,
            topics: [
              "Metals and metallurgical principles: definition of metallurgy and its types (hydrometallurgy, pyrometallurgy, electrometallurgy)",
              "Introduction of ores; gangue or matrix, flux and slag, alloy and amalgam",
              "General principles of extraction of metals: concentration, calcination and roasting, smelting, carbon reduction, thermite and electrochemical reduction",
              "Refining of metals (poling and electro-refinement)",
              "Alkali metals: general characteristics of alkali metals",
              "Sodium: extraction from Down's process, properties (action with oxygen, water, acids, nonmetals and ammonia) and uses",
              "Sodium hydroxide: properties (precipitation reaction and action with carbon monoxide) and uses",
              "Sodium carbonate: properties (action with CO2, SO2, water, precipitation reactions) and uses",
              "Alkaline earth metals: general characteristics of alkaline earth metals",
              "Molecular formula and uses of quick lime, bleaching powder, magnesia, plaster of paris and epsom salt",
              "Solubility of hydroxides, carbonates and sulphates of alkaline earth metals (general trend with explanation)",
              "Stability of carbonate and nitrate of alkaline earth metals (general trend with explanation)",
            ],
          },
          {
            id: "bio-inorganic-chemistry",
            introducedIn: 2077,
            title: "Bio-inorganic Chemistry",
            hours: 3,
            topics: [
              "Introduction to Bio-inorganic Chemistry",
              "Micro and macro nutrients",
              "Importance of metal ions in biological systems (ions of Na, K, Mg, Ca, Fe, Cu, Zn, Ni, Co, Cr)",
              "Ion pumps (sodium-potassium and sodium-glucose pump)",
              "Metal toxicity (toxicity due to iron, arsenic, mercury, lead and cadmium)",
            ],
          },
          {
            id: "basic-concept-of-organic-chemistry",
            introducedIn: 2077,
            title: "Basic Concept of Organic Chemistry",
            hours: 6,
            topics: [
              "Introduction to organic chemistry and organic compounds",
              "Reasons for the separate study of organic compounds from inorganic compounds",
              "Tetra-covalency and catenation properties of carbon",
              "Classification of organic compounds",
              "Alkyl groups, functional groups and homologous series",
              "Idea of structural formula, contracted formula and bond line structural formula",
              "Preliminary idea of cracking and reforming, quality of gasoline, octane number, cetane number and gasoline additive",
            ],
          },
          {
            id: "fundamental-principles-of-organic-chemistry",
            introducedIn: 2077,
            title: "Fundamental Principles of Organic Chemistry",
            hours: 10,
            topics: [
              "IUPAC Nomenclature of Organic Compounds (up to chain having 6-carbon atoms)",
              "Qualitative analysis of organic compounds (detection of N, S and halogens by Lassaigne's test)",
              "Isomerism in organic compounds: definition and classification of isomerism",
              "Structural isomerism and its types: chain isomerism, position isomerism, functional isomerism, metamerism and tautomerism",
              "Concept of geometrical isomerism (cis and trans) and optical isomerism (d and l form)",
              "Preliminary idea of reaction mechanism: homolytic and heterolytic fission",
              "Electrophiles, nucleophiles and free-radicals",
              "Inductive effect: +I and -I effect",
              "Resonance effect: +R and -R effect",
            ],
          },
          {
            id: "hydrocarbons",
            introducedIn: 2077,
            title: "Hydrocarbons",
            hours: 8,
            topics: [
              "Saturated hydrocarbons (Alkanes): preparation from haloalkanes (reduction and Wurtz reaction), decarboxylation, catalytic hydrogenation of alkene and alkyne",
              "Chemical properties of alkanes: substitution reactions (halogenation, nitration and sulphonation only), oxidation of ethane",
              "Unsaturated hydrocarbons (Alkenes): preparation by dehydration of alcohol, dehydrohalogenation, catalytic hydrogenation of alkyne",
              "Chemical properties of alkenes: addition reaction with HX (Markovnikov's addition and peroxide effect), H2O, O3, H2SO4 only",
              "Alkynes: preparation from carbon and hydrogen, 1,2-dibromoethane, chloroform/iodoform only",
              "Chemical properties of alkynes: addition reaction with H2, HX, H2O; acidic nature (action with sodium, ammoniacal AgNO3 and ammoniacal Cu2Cl2)",
              "Test of unsaturation (ethene and ethyne): bromine water test and Baeyer's test",
              "Comparative studies of physical properties of alkane, alkene and alkyne",
              "Kolbe's electrolysis methods for the preparation of alkanes, alkenes and alkynes",
            ],
          },
          {
            id: "aromatic-hydrocarbons",
            introducedIn: 2077,
            title: "Aromatic Hydrocarbons",
            hours: 6,
            topics: [
              "Introduction and characteristics of aromatic compounds",
              "Huckel's rule of aromaticity",
              "Kekule structure of benzene",
              "Resonance and isomerism in benzene",
              "Preparation of benzene from decarboxylation of sodium benzoate, phenol, and ethyne only",
              "Physical properties of benzene",
              "Chemical properties of benzene: addition reactions (hydrogen, halogen); electrophilic substitution reactions: orientation of benzene derivatives (o, m and p), nitration, sulphonation, halogenation, Friedel-Crafts reaction (alkylation and acylation)",
              "Combustion of benzene (free combustion only) and uses",
            ],
          },
          {
            id: "fundamentals-of-applied-chemistry",
            introducedIn: 2077,
            title: "Fundamentals of Applied Chemistry",
            hours: 4,
            topics: [
              "Fundamentals of Applied Chemistry: chemical industry and its importance",
              "Stages in producing a new product",
              "Economics of production; cash flow in the production cycle",
              "Running a chemical plant; designing a chemical plant",
              "Continuous and batch processing",
              "Environmental impact of the chemical industry",
            ],
          },
          {
            id: "modern-chemical-manufactures",
            introducedIn: 2077,
            title: "Modern Chemical Manufactures",
            hours: 11,
            topics: [
              "Manufacture of ammonia by Haber's process (principle and flow sheet diagram only)",
              "Manufacture of nitric acid by Ostwald's process",
              "Manufacture of sulphuric acid by contact process",
              "Manufacture of sodium hydroxide by Diaphragm Cell",
              "Manufacture of sodium carbonate by ammonia soda or Solvay process",
              "Fertilizers: chemical fertilizers, types of chemical fertilizers, production of urea with flow-sheet diagram",
            ],
          },
        ],
      },
      {
        slug: "english",
        name: "English",
        description: "Official NEB English XI (Eng. 003) — Section I: Language Development (17 thematic units); Section II: Literature (7 short stories, 5 poems, 5 essays, 3 one-act plays). CDC textbook first used 2077 BS (2020 AD).",
        notesUrl: "/class-11-notes/english",
        units: [
          {
            id: "language-development",
            introducedIn: 2077,
            title: "Section I — Language Development (Units 1–17)",
            topics: [
              "Unit 1 — Education and Humanity",
              "Unit 2 — Communication",
              "Unit 3 — Media and Society",
              "Unit 4 — History and Culture",
              "Unit 5 — Life and Love",
              "Unit 6 — Health and Exercise",
              "Unit 7 — Ecology and Development",
              "Unit 8 — Humour and Satire",
              "Unit 9 — Democracy and Human Rights",
              "Unit 10 — Home Life and Family Relationship",
              "Unit 11 — Arts and Creation",
              "Unit 12 — Fantasy",
              "Unit 13 — Career and Entrepreneurship",
              "Unit 14 — Power and Politics",
              "Unit 15 — War and Peace",
              "Unit 16 — Critical Thinking",
              "Unit 17 — Globalization and Diaspora",
            ],
          },
          {
            id: "language-and-grammar",
            introducedIn: 2077,
            title: "Grammar & Vocabulary (integrated across Section I units)",
            topics: ["Grammar and Usage", "Vocabulary Building", "Communication Skills"],
          },
          {
            id: "reading-and-comprehension",
            introducedIn: 2077,
            title: "Section II — Literature · Short Stories & Poems",
            topics: [
              "Short Story 1 — The Selfish Giant (Oscar Wilde)",
              "Short Story 2 — The Oval Portrait (Edgar Allan Poe)",
              "Short Story 3 — God Sees the Truth but Waits (Leo Tolstoy)",
              "Short Story 4 — The Wish (Roald Dahl)",
              "Short Story 5 — Civil Peace (Chinua Achebe)",
              "Short Story 6 — Two Little Soldiers (Guy de Maupassant)",
              "Short Story 7 — An Astrologer's Day (R. K. Narayan)",
              "Poem 1 — Corona Says (Vishnu S. Rai)",
              "Poem 2 — A Red, Red Rose (Robert Burns)",
              "Poem 3 — All the World's a Stage (William Shakespeare)",
              "Poem 4 — Who are you, little i? (E. E. Cummings)",
              "Poem 5 — The Gift in Wartime (Tran Mong Tu)",
            ],
          },
          {
            id: "literature-essays-plays",
            introducedIn: 2077,
            title: "Section II — Literature · Essays & One-Act Plays",
            topics: [
              "Essay 1 — Sharing Tradition (Frank LaPena)",
              "Essay 2 — How to Live Before You Die (Steve Jobs)",
              "Essay 3 — What I Require From Life (J.B.S. Haldane)",
              "Essay 4 — What is Poverty? (Jo Goodwin Parker)",
              "Essay 5 — Scientific Research is a Token of Humankind's Survival (Vladimir Keilis-Borok)",
              "One-Act Play 1 — Trifles (Susan Glaspell)",
              "One-Act Play 2 — A Sunny Morning (Serafín and Joaquín Álvarez Quintero)",
              "One-Act Play 3 — Refund (Fritz Karinthy)",
            ],
          },
          {
            id: "writing-and-composition",
            introducedIn: 2077,
            title: "Writing and Composition",
            topics: [
              "Essay Writing — argumentative, descriptive, narrative, expository",
              "Paragraph Writing",
              "Formal Letter Writing — editor, application, complaint, inquiry",
              "Informal Letter Writing",
              "Email Writing",
              "Report Writing and Summarisation",
              "Article Writing",
              "Story Writing",
              "Speech Writing",
              "Dialogue Writing",
              "Review Writing — book and film",
              "Summary and Note-making",
              "Comprehension and Unseen Passage",
              "Grammar for Writing — sentences, clauses, punctuation",
            ],
          },
          {
            id: "critical-thinking",
            introducedIn: 2077,
            title: "Critical Thinking",
            topics: ["Critical Thinking", "Literary Analysis and Interpretation"],
          },
        ],
      },
      {
        slug: "mathematics",
        name: "Mathematics",
        description: "Official NEB Mathematics XI (Mat. 007) in curriculum order.",
        notesUrl: "/class-11-notes/mathematics",
        units: [
          {
            id: "algebra",
            introducedIn: 2077,
            title: "Algebra",
            hours: 44,
            topics: [
              "Logic and set: statements, logical connectives, truth tables, theorems based on set operations",
              "Real numbers: geometric representation of real numbers, interval, absolute value",
              "Function: domain and range of a function, inverse function, composite function; algebraic (linear, quadratic and cubic) and transcendental (trigonometric, exponential, logarithmic) functions",
              "Curve sketching: odd and even functions, periodicity, symmetry (about origin, X- and Y-axis), monotonicity; graphs of quadratic, cubic and rational functions, trigonometric (asinbx and acosbx), exponential (e^x), logarithmic (lnx)",
              "Sequence and series: arithmetic, geometric, harmonic sequences and series and their properties; A.M, G.M, H.M and their relations; sum of infinite geometric series",
              "Matrices and determinants: transpose of a matrix and its properties; minors and cofactors, adjoint, inverse matrix, determinant, properties of determinants (without proof)",
              "Quadratic equation: nature and roots of a quadratic equation, relation between roots and coefficient, formation of a quadratic equation, symmetric roots, one or both roots common",
              "Complex number: imaginary unit, algebra of complex numbers, geometric representation, absolute (modulus) value and conjugate of complex numbers and their properties, square root of a complex number",
            ],
          },
          {
            id: "trigonometry",
            introducedIn: 2077,
            title: "Trigonometry",
            hours: 12,
            topics: [
              "Inverse circular functions",
              "Trigonometric equations and general values",
            ],
          },
          {
            id: "analytic-geometry",
            introducedIn: 2077,
            title: "Analytic Geometry",
            hours: 20,
            topics: [
              "Straight line: length of perpendicular from a given point to a given line, bisectors of the angles between two straight lines",
              "Pair of straight lines: general equation of second degree in x and y, condition for representing a pair of lines, homogenous second-degree equation in x and y, angle between pair of lines, bisectors of the angles between pair of lines",
              "Coordinates in space: points in space, distance between two points, direction cosines and ratios of a line",
            ],
          },
          {
            id: "vectors",
            introducedIn: 2077,
            title: "Vectors",
            hours: 12,
            topics: [
              "Collinear and non-collinear vectors, coplanar and non-coplanar vectors",
              "Linear combination of vectors, linearly dependent and independent vectors",
            ],
          },
          {
            id: "statistics-and-probability",
            introducedIn: 2077,
            title: "Statistics and Probability",
            hours: 12,
            topics: [
              "Measure of dispersion: standard deviation, variance, coefficient of variation, skewness, Karl Pearson's coefficient of skewness",
              "Probability: independent cases, mathematical and empirical definition of probability, two basic laws of probability (without proof)",
            ],
          },
          {
            id: "calculus",
            introducedIn: 2077,
            title: "Calculus",
            hours: 48,
            topics: [
              "Limits and continuity: limits of a function, indeterminate forms, algebraic properties of limits (without proof), basic theorems on limits of algebraic, trigonometric, exponential and logarithmic functions",
              "Continuity of a function, types of discontinuity, graphs of discontinuous function",
              "Derivatives: derivative of a function, derivatives of algebraic, trigonometric, inverse trigonometric, exponential and logarithmic functions by definition (simple forms)",
              "Rules of differentiation; derivatives of parametric and implicit functions; higher order derivatives",
              "Geometric interpretation of derivative; monotonicity of a function, interval of monotonicity, extreme values of a function, concavity, points of inflection",
              "Anti-derivatives: integration using basic integrals, integration by substitution and by parts methods",
              "The definite integral; the definite integral as an area under the given curve; area between two curves",
            ],
          },
          {
            id: "computational-methods-or-mechanics",
            introducedIn: 2077,
            title: "Computational Methods or Mechanics",
            hours: 12,
            topics: [
              "Numerical computation: roots of algebraic and transcendental equations (bisection and Newton-Raphson method)",
              "Numerical integration: Trapezoidal rule and Simpson's rule",
              "Mechanics (optional): Statics — forces and resultant forces, parallelogram law of forces, composition and resolution of forces, resultant of coplanar forces acting on a point",
              "Mechanics (optional): Dynamics — motion of particle in a straight line, motion with uniform acceleration, motion under gravity, motion down a smooth inclined plane",
            ],
          },
        ],
      },
      {
        slug: "nepali",
        name: "Nepali",
        description: "Official NEB Nepali XI (Nep. 001) — भाषा र व्याकरण, निर्धारित १२ पाठ (कविता, कथा, निबन्ध, नाटक, जीवनी), लेखन र रचना। CDC पाठ्यपुस्तक पहिलो प्रयोग २०७७ वि.सं. (२०२०)।",
        notesUrl: "/class-11-notes/nepali",
        units: [
          {
            id: "bhasha-ra-vyakarana",
            introducedIn: 2077,
            title: "भाषा र व्याकरण",
            topics: [
              "पदप्रकरण — लिङ्ग, पुरुष, वचन, कारक र विभक्ति",
              "क्रियाप्रकरण — धातु, काल, वाच्य र सार्वनामिक क्रिया",
              "समास — तत्पुरुष, कर्मधारय, द्वन्द्व र बहुव्रीहि",
              "शब्द परिवर्तन — शब्द रूपान्तर, समानार्थक र विपरीतार्थक शब्द",
              "राष्ट्रभाषा नेपाली — ऐतिहासिक विकास र भाषा नीति",
            ],
          },
          {
            id: "sahitya-adhyayan",
            introducedIn: 2077,
            title: "निर्धारित पाठ — पाठ्यपुस्तक पाठ १–१२",
            topics: [
              "पाठ १ — वीर पुर्खा (कविता)",
              "पाठ २ — गाउँको माया (सामाजिक कथा)",
              "पाठ ३ — संस्कृतिको नयाँ यात्रा (आत्मपरक निबन्ध)",
              "पाठ ४ — योगमाया (राष्ट्रिय जीवनी)",
              "पाठ ५ — साथीलाई चिठी (चिठी)",
              "पाठ ६ — त्यो फेरि फर्कला? (मनोवैज्ञानिक कथा)",
              "पाठ ७ — पर्यापर्यटनका सम्भावना र आयाम (वस्तुपरक निबन्ध)",
              "पाठ ८ — लौ आयो ताजा खबर (लघु नाटक)",
              "पाठ ९ — सफलताको कथा (रिपोर्ताजमूलक रचना)",
              "पाठ १० — कृषिशालामा एक दिन (संवाद)",
              "पाठ ११ — रारा भ्रमण (दैनिकी)",
              "पाठ १२ — जलस्रोत र ऊर्जा (वक्तृता)",
            ],
          },
          {
            id: "lekhan-ra-rachana",
            introducedIn: 2077,
            title: "लेखन र रचना",
            topics: [
              "निबन्ध लेखन — आत्मपरक र वस्तुपरक",
              "चिठी लेखन — औपचारिक र अनौपचारिक",
              "संवाद लेखन",
              "दैनिकी लेखन",
              "वक्तृता र रिपोर्ताजमूलक रचना",
            ],
          },
          {
            id: "katha-natak-ra-sanskriti",
            introducedIn: 2077,
            title: "साहित्यिक विधा र संस्कृति",
            topics: [
              "कथा, कविता र नाटकका विधागत विशेषता",
              "व्यंग्य र हास्यव्यंग्य",
              "नेपाली सांस्कृतिक विविधता, चाडपर्व र परम्परा",
              "भाषा-साहित्यमा योगदान पुर्‍याउने साहित्यकार",
            ],
          },
        ],
      },
      {
        slug: "physics",
        name: "Physics",
        description: "Official NEB Physics XI (Phy. 101) — Mechanics, Heat, Waves/Optics, Electricity and Modern Physics in curriculum order.",
        notesUrl: "/class-11-notes/physics",
        units: [
          {
            id: "physical-quantities",
            introducedIn: 2077,
            title: "Physical Quantities",
            hours: 3,
            topics: [
              "Precision and significant figures",
              "Dimensions and uses of dimensional analysis",
            ],
          },
          {
            id: "vectors",
            introducedIn: 2077,
            title: "Vectors",
            hours: 4,
            topics: [
              "Triangle, parallelogram and polygon laws of vectors",
              "Resolution of vectors; unit vectors",
              "Scalar and vector products",
            ],
          },
          {
            id: "kinematics",
            introducedIn: 2077,
            title: "Kinematics",
            hours: 5,
            topics: [
              "Instantaneous velocity and acceleration",
              "Relative velocity",
              "Equation of motion (graphical treatment)",
              "Motion of a freely falling body",
              "Projectile motion and its applications",
            ],
          },
          {
            id: "dynamics",
            introducedIn: 2077,
            title: "Dynamics",
            hours: 6,
            topics: [
              "Linear momentum, impulse",
              "Conservation of linear momentum",
              "Application of Newton's laws",
              "Moment, torque and equilibrium",
              "Solid friction: laws of solid friction and their verifications",
            ],
          },
          {
            id: "work-energy-and-power",
            introducedIn: 2077,
            title: "Work, Energy and Power",
            hours: 6,
            topics: [
              "Work done by a constant force and a variable force",
              "Power",
              "Work-energy theorem; kinetic and potential energy",
              "Conservation of energy",
              "Conservative and non-conservative forces",
              "Elastic and inelastic collisions",
            ],
          },
          {
            id: "circular-motion",
            introducedIn: 2077,
            title: "Circular Motion",
            hours: 6,
            topics: [
              "Angular displacement, velocity and acceleration",
              "Relation between angular and linear velocity and acceleration",
              "Centripetal acceleration and centripetal force",
              "Conical pendulum",
              "Motion in a vertical circle",
              "Applications of banking",
            ],
          },
          {
            id: "gravitation",
            introducedIn: 2077,
            title: "Gravitation",
            hours: 10,
            topics: [
              "Newton's law of gravitation",
              "Gravitational field strength",
              "Gravitational potential; gravitational potential energy",
              "Variation in value of 'g' due to altitude and depth",
              "Centre of mass and centre of gravity",
              "Motion of a satellite: orbital velocity and time period of the satellite",
              "Escape velocity",
              "Potential and kinetic energy of the satellite",
              "Geostationary satellite",
              "GPS",
            ],
          },
          {
            id: "elasticity",
            introducedIn: 2077,
            title: "Elasticity",
            hours: 5,
            topics: [
              "Hooke's law: force constant",
              "Stress; strain; elasticity and plasticity",
              "Elastic modulus: Young modulus, bulk modulus, shear modulus",
              "Poisson's ratio",
              "Elastic potential energy",
            ],
          },
          {
            id: "heat-and-temperature",
            introducedIn: 2077,
            title: "Heat and Temperature",
            hours: 3,
            topics: [
              "Molecular concept of thermal energy, heat and temperature; cause and direction of heat flow",
              "Meaning of thermal equilibrium and Zeroth law of thermodynamics",
              "Thermal equilibrium as a working principle of a mercury thermometer",
            ],
          },
          {
            id: "thermal-expansion",
            introducedIn: 2077,
            title: "Thermal Expansion",
            hours: 4,
            topics: [
              "Linear expansion and its measurement",
              "Cubical expansion, superficial expansion and their relation with linear expansion",
              "Liquid expansion: absolute and apparent",
              "Dulong and Petit method of determining expansivity of liquid",
            ],
          },
          {
            id: "quantity-of-heat",
            introducedIn: 2077,
            title: "Quantity of Heat",
            hours: 6,
            topics: [
              "Newton's law of cooling",
              "Measurement of specific heat capacity of solids and liquids",
              "Change of phases: latent heat",
              "Specific latent heat of fusion and vaporization",
              "Measurement of specific latent heat of fusion and vaporization",
              "Triple point",
            ],
          },
          {
            id: "rate-of-heat-flow",
            introducedIn: 2077,
            title: "Rate of Heat Flow",
            hours: 5,
            topics: [
              "Conduction: thermal conductivity and measurement",
              "Convection",
              "Radiation: ideal radiator",
              "Black-body radiation",
              "Stefan-Boltzmann law",
            ],
          },
          {
            id: "ideal-gas",
            introducedIn: 2077,
            title: "Ideal Gas",
            hours: 8,
            topics: [
              "Ideal gas equation",
              "Molecular properties of matter",
              "Kinetic-molecular model of an ideal gas",
              "Derivation of pressure exerted by gas",
              "Average translational kinetic energy of gas molecule",
              "Boltzmann constant, root mean square speed",
              "Heat capacities of gases and solids",
            ],
          },
          {
            id: "reflection-at-curved-mirror",
            introducedIn: 2077,
            title: "Reflection at Curved Mirror",
            hours: 2,
            topics: [
              "Real and virtual images",
              "Mirror formula",
            ],
          },
          {
            id: "refraction-at-plane-surfaces",
            introducedIn: 2077,
            title: "Refraction at Plane Surfaces",
            hours: 4,
            topics: [
              "Laws of refraction: refractive index",
              "Relation between refractive indices",
              "Lateral shift",
              "Total internal reflection",
            ],
          },
          {
            id: "refraction-through-prisms",
            introducedIn: 2077,
            title: "Refraction through Prisms",
            hours: 4,
            topics: [
              "Minimum deviation condition",
              "Relation between the angle of prism, minimum deviation and refractive index",
              "Deviation in small-angle prism",
            ],
          },
          {
            id: "lenses",
            introducedIn: 2077,
            title: "Lenses",
            hours: 3,
            topics: [
              "Spherical lenses, angular magnification",
              "Lens maker's formula",
              "Power of a lens",
            ],
          },
          {
            id: "dispersion",
            introducedIn: 2077,
            title: "Dispersion",
            hours: 3,
            topics: [
              "Pure spectrum and dispersive power",
              "Chromatic and spherical aberration",
              "Achromatism and its applications",
            ],
          },
          {
            id: "electric-charges",
            introducedIn: 2077,
            title: "Electric Charges",
            hours: 3,
            topics: [
              "Electric charges",
              "Charging by induction",
              "Coulomb's law: force between two point charges",
              "Force between multiple electric charges",
            ],
          },
          {
            id: "electric-field",
            introducedIn: 2077,
            title: "Electric Field",
            hours: 3,
            topics: [
              "Electric field due to point charges; field lines",
              "Gauss law: electric flux",
              "Application of Gauss law: field of a charge sphere, line charge, charged plane conductor",
            ],
          },
          {
            id: "potential-potential-difference-and-potential-energy",
            introducedIn: 2077,
            title: "Potential, Potential Difference and Potential Energy",
            hours: 4,
            topics: [
              "Potential difference, potential due to a point charge, potential energy, electron volt",
              "Equipotential lines and surfaces",
              "Potential gradient",
            ],
          },
          {
            id: "capacitor",
            introducedIn: 2077,
            title: "Capacitor",
            hours: 5,
            topics: [
              "Capacitance and capacitor",
              "Parallel plate capacitor",
              "Combination of capacitors",
              "Energy of charged capacitor",
              "Effect of a dielectric: polarization and displacement",
            ],
          },
          {
            id: "dc-circuits",
            introducedIn: 2077,
            title: "DC Circuits",
            hours: 10,
            topics: [
              "Electric currents; drift velocity and its relation with current",
              "Ohm's law; electrical resistance; resistivity; conductivity",
              "Current-voltage relations; ohmic and non-ohmic resistance",
              "Resistances in series and parallel",
              "Potential divider",
              "Electromotive force of a source, internal resistance",
              "Work and power in electrical circuits",
            ],
          },
          {
            id: "nuclear-physics",
            introducedIn: 2077,
            title: "Nuclear Physics",
            hours: 4,
            topics: [
              "Nucleus: discovery of nucleus",
              "Nuclear density; mass number; atomic number",
              "Atomic mass; isotopes",
              "Einstein's mass-energy relation",
              "Mass defect, packing fraction, binding energy per nucleon",
              "Creation and annihilation",
              "Nuclear fission and fusion",
            ],
          },
          {
            id: "solids",
            introducedIn: 2077,
            title: "Solids",
            hours: 3,
            topics: [
              "Energy bands in solids (qualitative ideas)",
              "Difference between metals, insulators and semiconductors using band theory",
              "Intrinsic and extrinsic semiconductors",
            ],
          },
          {
            id: "recent-trends-in-physics",
            introducedIn: 2077,
            title: "Recent Trends in Physics",
            hours: 6,
            topics: [
              "Particle physics: particles and antiparticles, quarks (baryons and mesons) and leptons (neutrinos)",
              "Universe: Big Bang and Hubble law — expansion of the Universe",
              "Dark matter, black hole and gravitational wave",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "class-12-notes",
    name: "Class 12 Notes",
    subjects: [
      {
        slug: "biology",
        name: "Biology",
        description: "Official NEB Biology XII (Bio. 202) — Genetics, Evolution, Biotechnology, Human Physiology.",
        notesUrl: "/class-12-notes/biology",
        units: [
          {
            id: "heredity-and-evolution",
            introducedIn: 2078,
            title: "Heredity and Evolution",
            hours: 24,
            topics: [
              "Mendel's laws of inheritance — monohybrid and dihybrid cross",
              "Incomplete dominance and codominance",
              "Linkage and crossing over",
              "Sex determination and sex-linked disorders",
              "Chromosome theory of inheritance",
              "Molecular basis of inheritance: DNA structure, replication, transcription, translation, gene regulation",
              "Human genome project — objectives and significance",
              "Evolution: evidences, adaptive radiation, Hardy-Weinberg equilibrium, human evolution",
            ],
          },
          {
            id: "human-health-and-diseases",
            introducedIn: 2078,
            title: "Human Health and Diseases",
            hours: 10,
            topics: [
              "Pathogens and diseases: malaria, dengue, filariasis, ascariasis, pneumonia, typhoid, tuberculosis, common cold, AIDS, ringworm",
              "Immune system — innate and adaptive immunity",
              "Antigens and antibodies, immune response",
              "Vaccination and immunization",
              "Allergy and autoimmune diseases",
            ],
          },
          {
            id: "strategies-for-food-production",
            introducedIn: 2078,
            title: "Strategies for Enhancement in Food Production",
            hours: 6,
            topics: [
              "Plant breeding — methods and examples",
              "Single cell protein (SCP)",
              "Animal husbandry — breeds and management",
              "Biofertilizers and sustainable agriculture",
            ],
          },
          {
            id: "microbes-in-human-welfare",
            introducedIn: 2078,
            title: "Microbes in Human Welfare",
            hours: 5,
            topics: [
              "Microorganisms in household products",
              "Industrial production of antibiotics, alcoholic beverages, citric acid",
              "Microbes as biocontrol agents and biofertilizers",
              "Bioremediation, biogas",
            ],
          },
          {
            id: "biotechnology-principles",
            introducedIn: 2078,
            title: "Biotechnology — Principles and Processes",
            hours: 8,
            topics: [
              "Principles of biotechnology — recombinant DNA technology",
              "Tools: restriction enzymes, vectors, competent host",
              "Processes: DNA isolation, PCR, gel electrophoresis, gene transfer",
              "Applications of recombinant DNA technology",
            ],
          },
          {
            id: "biotechnology-applications",
            introducedIn: 2078,
            title: "Biotechnology and Its Applications",
            hours: 8,
            topics: [
              "Biotechnological applications in agriculture: Bt cotton, nematode-resistant tobacco",
              "Biotechnological applications in medicine: insulin, gene therapy, therapeutic proteins",
              "Transgenic animals",
              "Biopiracy and patent issues",
            ],
          },
          {
            id: "organisms-and-environment",
            introducedIn: 2078,
            title: "Organisms and Environment",
            hours: 10,
            topics: [
              "Adaptations of organisms to environmental conditions",
              "Population ecology — growth, regulation, interactions",
              "Ecosystem structure and function — productivity, decomposition",
              "Ecological succession",
              "Nutrient cycling — carbon, nitrogen, phosphorus",
              "Ecological pyramids and energy flow",
            ],
          },
          {
            id: "biodiversity-and-conservation",
            introducedIn: 2078,
            title: "Biodiversity and Conservation",
            hours: 6,
            topics: [
              "Biodiversity — genetic, species, and ecosystem levels",
              "Patterns of biodiversity — global and Nepal",
              "Biodiversity loss — causes and consequences",
              "Conservation strategies — in-situ and ex-situ",
              "Red Data Book and IUCN categories",
            ],
          },
          {
            id: "environmental-issues",
            introducedIn: 2078,
            title: "Environmental Issues",
            hours: 8,
            topics: [
              "Air pollution — causes, effects, and control",
              "Water pollution — causes, effects, and control",
              "Solid waste management",
              "Nuclear radiation hazards",
              "Greenhouse effect, global warming, climate change",
              "Ozone layer depletion",
              "Rainwater harvesting and wasteland development",
            ],
          },
        ],
      },
      {
        slug: "chemistry",
        name: "Chemistry",
        description: "Official NEB Chemistry XII (Che. 202) — Physical, Inorganic, Organic chemistry.",
        notesUrl: "/class-12-notes/chemistry",
        units: [
          {
            id: "solutions",
            introducedIn: 2078,
            title: "Solutions",
            hours: 7,
            topics: [
              "Types of solutions and expression of concentration",
              "Solubility of gases and solids in liquids",
              "Vapour pressure of solutions — Raoult's law",
              "Colligative properties — relative lowering of vapour pressure, elevation of boiling point, depression of freezing point, osmosis and osmotic pressure",
              "Van't Hoff factor and abnormal molar masses",
            ],
          },
          {
            id: "electro-chemistry",
            introducedIn: 2078,
            title: "Electrochemistry",
            hours: 8,
            topics: [
              "Oxidation and reduction — electrode reactions",
              "Electrochemical cells — galvanic cell, cell potential, standard electrode potential",
              "Nernst equation and its applications",
              "Conductance of electrolytic solutions",
              "Electrolysis and Faraday's laws",
              "Batteries — primary and secondary cells",
              "Fuel cells",
            ],
          },
          {
            id: "chemical-kinetics",
            introducedIn: 2078,
            title: "Chemical Kinetics",
            hours: 6,
            topics: [
              "Rate of reaction — average and instantaneous rate",
              "Factors affecting rate of reaction",
              "Rate law and order of reaction",
              "Integrated rate equations — zero order and first order reactions",
              "Arrhenius equation and activation energy",
            ],
          },
          {
            id: "general-and-organic-fundamentals",
            introducedIn: 2078,
            title: "General and Fundamental Principles of Organic Chemistry",
            hours: 8,
            topics: [
              "Purification and qualitative/quantitative analysis of organic compounds",
              "Inductive effect, resonance, hyperconjugation",
              "Electrophilic and nucleophilic substitution reactions",
              "Free radical reactions",
              "Important organic reactions: oxidation, reduction, addition, elimination",
            ],
          },
          {
            id: "hydrocarbons",
            introducedIn: 2078,
            title: "Hydrocarbons",
            hours: 7,
            topics: [
              "Alkanes: conformations, combustion, free radical halogenation",
              "Alkenes: preparation, geometrical isomerism, electrophilic addition (Markovnikov, anti-Markovnikov), ozonolysis, polymerisation",
              "Alkynes: preparation, acidic character, addition reactions",
              "Aromatic hydrocarbons: benzene — resonance, aromaticity, electrophilic substitution (halogenation, nitration, sulphonation, Friedel-Crafts)",
            ],
          },
          {
            id: "alcohols-phenols-ethers",
            introducedIn: 2078,
            title: "Alcohols, Phenols and Ethers",
            hours: 7,
            topics: [
              "Alcohols: classification, preparation, physical and chemical properties",
              "Phenols: acidity, electrophilic substitution, Kolbe's reaction, Reimer-Tiemann reaction",
              "Ethers: preparation and chemical reactions (cleavage by HI)",
            ],
          },
          {
            id: "aldehydes-ketones-carboxylic-acids",
            introducedIn: 2078,
            title: "Aldehydes, Ketones and Carboxylic Acids",
            hours: 10,
            topics: [
              "Aldehydes and ketones: preparation, physical properties, nucleophilic addition reactions",
              "Carboxylic acids: preparation, physical properties, acidic character, reactions",
              "Name reactions: Aldol condensation, Cannizzaro reaction, HVZ reaction",
            ],
          },
          {
            id: "amines",
            introducedIn: 2078,
            title: "Amines",
            hours: 6,
            topics: [
              "Classification, nomenclature and preparation",
              "Physical and chemical properties",
              "Basic character of amines",
              "Reactions: diazotisation, coupling reactions, Hinsberg test",
            ],
          },
          {
            id: "biomolecules",
            introducedIn: 2078,
            title: "Biomolecules",
            hours: 5,
            topics: [
              "Carbohydrates: monosaccharides (glucose, fructose), disaccharides, polysaccharides",
              "Proteins: amino acids, peptide bond, primary to quaternary structure, denaturation",
              "Enzymes: definition, classification, enzyme action",
              "Vitamins: classification and functions",
              "Hormones: definition, types, functions",
            ],
          },
          {
            id: "chemistry-in-everyday-life",
            introducedIn: 2078,
            title: "Chemistry in Everyday Life",
            hours: 4,
            topics: [
              "Medicinal chemicals — analgesics, tranquilizers, antipyretics, antibiotics, antihistamines, antacids",
              "Chemical cleansers — soaps and detergents",
              "Food additives — preservatives and artificial sweetening agents",
            ],
          },
          {
            id: "chemistry-of-element",
            introducedIn: 2078,
            title: "Chemistry of Element",
            hours: 8,
            topics: [
              "p-block elements (Group 15–18): important compounds, trends in properties",
              "d-block elements: general characteristics, important compounds (KMnO₄, K₂Cr₂O₇)",
              "f-block elements: lanthanoids and actinoids",
              "Coordination compounds: Werner's theory, IUPAC nomenclature, VBT, CFT (qualitative), isomerism",
            ],
          },
        ],
      },
      {
        slug: "english",
        name: "English",
        description: "Official NEB English XII (Eng. 004) — Section I: Language Development (20 thematic units); Section II: Literature (7 short stories, 5 poems, 5 essays, 3 one-act plays). CDC textbook first used 2078 BS (2021 AD).",
        notesUrl: "/class-12-notes/english",
        units: [
          {
            id: "language-development",
            introducedIn: 2078,
            title: "Section I — Language Development (Units 1–20)",
            topics: [
              "Unit 1 — Critical Thinking",
              "Unit 2 — Family",
              "Unit 3 — Sports",
              "Unit 4 — Technology",
              "Unit 5 — Education",
              "Unit 6 — Money and Economy",
              "Unit 7 — Humour",
              "Unit 8 — Human Culture",
              "Unit 9 — Ecology and Environment",
              "Unit 10 — Career Opportunities",
              "Unit 11 — Hobbies",
              "Unit 12 — Animal World",
              "Unit 13 — History",
              "Unit 14 — Human Rights",
              "Unit 15 — Leisure and Entertainment",
              "Unit 16 — Fantasy",
              "Unit 17 — War and Peace",
              "Unit 18 — Music and Creation",
              "Unit 19 — Migration and Diaspora",
              "Unit 20 — Power and Politics",
            ],
          },
          {
            id: "literary-analysis",
            introducedIn: 2078,
            title: "Section II — Literature (Stories · Poems · Essays · One-Act Plays)",
            topics: [
              "Short Story 1 — Neighbours (Tim Winton)",
              "Short Story 2 — A Respectable Woman (Kate Chopin)",
              "Short Story 3 — A Devoted Son (Anita Desai)",
              "Short Story 4 — The Treasure in the Forest (H. G. Wells)",
              "Short Story 5 — My Old Home (Lu Xun)",
              "Short Story 6 — The Half-closed Eyes of the Buddha and the Slowly Sinking Sun (Manjushree Thapa)",
              "Short Story 7 — A Very Old Man with Enormous Wings (Gabriel García Márquez)",
              "Poem 1 — A Day (Emily Dickinson)",
              "Poem 2 — Every Morning I Wake (Dylan Thomas)",
              "Poem 3 — I Was My Own Route (Julia de Burgos)",
              "Poem 4 — The Awakening Age (Ben Okri)",
              "Poem 5 — Soft Storm (Abhi Subedi)",
              "Essay 1 — On Libraries (Oliver Sacks)",
              "Essay 2 — Marriage as a Social Institution (Stephen L. Carter)",
              "Essay 3 — Knowledge and Wisdom (Bertrand Russell)",
              "Essay 4 — Humility (Yuval Noah Harari)",
              "Essay 5 — Human Rights and the Age of Inequality (Samuel Moyn)",
              "One-Act Play 1 — A Matter of Husbands (Ferenc Molnár)",
              "One-Act Play 2 — Facing Death (August Strindberg)",
              "One-Act Play 3 — The Bull (Bhimnidhi Tiwari)",
            ],
          },
          {
            id: "writing-skills",
            introducedIn: 2078,
            title: "Writing Skills",
            hours: 16,
            topics: [
              "Essay writing — argumentative, descriptive, narrative, expository",
              "Letter writing — formal and informal",
              "Email writing",
              "Report writing and summarisation",
              "Article writing",
              "Note-making and summary",
              "Story writing",
              "Speech and dialogue writing",
              "Review writing — book and film",
              "Comprehension and paraphrasing",
              "Grammar for writing — sentences, clauses, punctuation",
            ],
          },
          {
            id: "oral-communication",
            introducedIn: 2078,
            title: "Oral Communication",
            hours: 8,
            topics: [
              "Conversation and role play",
              "Presentation skills",
              "Debate and discussion",
              "Listening comprehension",
            ],
          },
          {
            id: "grammar",
            introducedIn: 2078,
            title: "Grammar",
            hours: 12,
            topics: [
              "Tenses and their uses",
              "Clauses and sentence types",
              "Voice and narration",
              "Modals and conditionals",
              "Punctuation and capitalisation",
            ],
          },
        ],
      },
      {
        slug: "mathematics",
        name: "Mathematics",
        description: "Official NEB Mathematics XII (Mat. 201) — Calculus, Vectors, Probability, Linear Programming.",
        notesUrl: "/class-12-notes/mathematics",
        units: [
          {
            id: "limits-and-continuity",
            introducedIn: 2078,
            title: "Limits and Continuity",
            hours: 8,
            topics: [
              "Concept of limit — geometric and physical interpretation",
              "Standard limits and evaluation (algebraic, trigonometric, exponential, logarithmic)",
              "Indeterminate forms: 0/0, ∞/∞, 0·∞, ∞−∞, 1^∞, 0^0, ∞^0",
              "Continuity of algebraic, trigonometric, exponential, logarithmic functions",
              "Differentiability and its relation with continuity",
            ],
          },
          {
            id: "differentiation",
            introducedIn: 2078,
            title: "Differentiation",
            hours: 16,
            topics: [
              "Derivatives of algebraic, trigonometric, inverse trigonometric, exponential and logarithmic functions",
              "Rules of differentiation: product rule, quotient rule, chain rule",
              "Derivatives of parametric and implicit functions",
              "Higher order derivatives",
              "Logarithmic differentiation",
              "Leibniz's theorem for nth derivative",
              "Geometric interpretation — tangent and normal",
              "Monotonicity, maxima and minima (first and second derivative tests)",
              "Applications: rate of change, approximation, error estimation",
            ],
          },
          {
            id: "integration",
            introducedIn: 2078,
            title: "Integration",
            hours: 14,
            topics: [
              "Integration as inverse of differentiation",
              "Standard integrals and methods: substitution, parts, partial fractions",
              "Definite integrals and properties",
              "Integration of trigonometric functions",
              "Applications: area under curve, area between two curves",
            ],
          },
          {
            id: "differential-equations",
            introducedIn: 2078,
            title: "Differential Equations",
            hours: 8,
            topics: [
              "Formation of differential equations",
              "Solving first order, first degree equations: variable separable, homogeneous, linear",
              "Applications: growth and decay, population dynamics",
            ],
          },
          {
            id: "vector-algebra",
            introducedIn: 2078,
            title: "Vector Algebra",
            hours: 8,
            topics: [
              "Scalar and vector quantities, types of vectors",
              "Addition, subtraction and scalar multiplication of vectors",
              "Dot product (scalar product) and its applications",
              "Cross product (vector product) and its applications",
              "Scalar and vector triple products",
              "Applications: work, torque, angular momentum",
            ],
          },
          {
            id: "three-dimensional-geometry",
            introducedIn: 2078,
            title: "Three Dimensional Geometry",
            hours: 8,
            topics: [
              "Direction cosines and direction ratios of a line",
              "Equation of a line in space — standard and general form",
              "Equation of a plane — normal form, general form",
              "Angle between two lines, two planes, and a line and a plane",
              "Distance of a point from a plane and line",
            ],
          },
          {
            id: "linear-programming",
            introducedIn: 2078,
            title: "Linear Programming",
            hours: 6,
            topics: [
              "Linear programming — formulation of LPP",
              "Graphical method for solving LPP with two variables",
              "Maximization and minimization problems",
            ],
          },
          {
            id: "probability",
            introducedIn: 2078,
            title: "Probability",
            hours: 10,
            topics: [
              "Conditional probability and multiplication theorem",
              "Independent events",
              "Bayes' theorem and its applications",
              "Random variable and its probability distribution",
              "Mean, variance and standard deviation of a random variable",
              "Binomial distribution — definition, mean, variance",
              "Poisson distribution — definition, mean, variance",
            ],
          },
        ],
      },
      {
        slug: "nepali",
        name: "Nepali",
        description: "Official NEB Nepali XII (Nep. 002) — निर्धारित १२ पाठ (कविता, कथा, निबन्ध, उपन्यास, जीवनी), व्याकरण र लेखन कौशल। CDC पाठ्यपुस्तक पहिलो प्रयोग २०७८ वि.सं. (२०२१)।",
        notesUrl: "/class-12-notes/nepali",
        units: [
          {
            id: "bhasha-tatha-vyakaran",
            introducedIn: 2078,
            title: "भाषा र व्याकरण",
            hours: 16,
            topics: [
              "शब्द-वर्ग, पद-वर्ग र पदबन्ध",
              "कारक, विभक्ति र समास (तत्पुरुष, कर्मधारय, द्वन्द्व, बहुव्रीहि)",
              "क्रिया — काल, वाच्य र पदबन्ध",
              "वाक्य रचना — सरल, मिश्रित र संयुक्त वाक्य; शुद्ध-अशुद्ध वाक्य",
              "मुहावरा, लोकोक्ति र शब्द-सम्पदा",
            ],
          },
          {
            id: "sahitya-adhyayan",
            introducedIn: 2078,
            title: "निर्धारित पाठ — पाठ्यपुस्तक पाठ १–१२",
            hours: 24,
            topics: [
              "पाठ १ — आमाको सपना (कविता, गोपालप्रसाद रिमाल)",
              "पाठ २ — विरहिणी दमयन्ती (कथा, मदनमणि दीक्षित)",
              "पाठ ३ — घनघस्याको उकालो काट्दा (निबन्ध)",
              "पाठ ४ — व्यावसायिक पत्र (पत्र लेखन)",
              "पाठ ५ — एक चिहान (उपन्यास, पारिजात)",
              "पाठ ६ — स्टिफन विलियम हकिङ (जीवनी)",
              "पाठ ७ — हामीलाई बोलाउँछन् हिमचुली (कविता, भूपी शेरचन)",
              "पाठ ८ — मातृत्व (निबन्ध)",
              "पाठ ९ — गोर्खे (कथा)",
              "पाठ १० — नेपाली पहिचान (निबन्ध)",
              "पाठ ११ — सहकारी (कथा)",
              "पाठ १२ — जीवन मार्ग (कविता)",
            ],
          },
          {
            id: "lekhan-koushal",
            introducedIn: 2078,
            title: "लेखन कौशल",
            hours: 10,
            topics: [
              "आवधिक निबन्ध लेखन",
              "पत्र लेखन — आधिकारिक र अनौपचारिक (व्यावसायिक पत्र सहित)",
              "प्रतिवेदन र सम्पादन लेखन",
              "समीक्षा र सारांश लेखन",
              "सृजनात्मक लेखन — कथा, कविता, संवाद",
            ],
          },
          {
            id: "sanskriti-tatha-samaj",
            introducedIn: 2078,
            title: "संस्कृति र समाज",
            hours: 6,
            topics: [
              "नेपाली संस्कृति, रीतिरिवाज र सामाजिक संरचना",
              "साहित्यमा सामाजिक वास्तविकताको प्रतिनिधित्व",
              "भाषा र पहिचान — नेपाली पहिचानका पाठहरूसँग सम्बन्ध",
            ],
          },
        ],
      },
      {
        slug: "physics",
        name: "Physics",
        description: "Official NEB Physics XII (Phy. 202) — Electrostatics, Current Electricity, Magnetism, EMI, AC, Optics, Modern Physics.",
        notesUrl: "/class-12-notes/physics",
        units: [
          {
            id: "electrostatics",
            introducedIn: 2078,
            title: "Electrostatics",
            hours: 10,
            topics: [
              "Coulomb's law and its applications",
              "Electric field and electric field intensity due to point charges, line charges, and charged sheets",
              "Electric potential and potential difference",
              "Capacitance and capacitors — parallel plate, series and parallel combination",
              "Dielectric and dielectric constant",
              "Energy stored in a capacitor",
            ],
          },
          {
            id: "current-electricity",
            introducedIn: 2078,
            title: "Current Electricity",
            hours: 10,
            topics: [
              "Electric current, drift velocity, and relaxation time",
              "Ohm's law and its limitations",
              "Resistance and resistivity — temperature dependence",
              "Series and parallel combination of resistors",
              "Kirchhoff's laws and their applications",
              "Electromotive force (emf), internal resistance, and cells in combination",
              "Wheatstone bridge and meter bridge",
              "Potentiometer and its applications",
            ],
          },
          {
            id: "magnetism-and-magnetic-effect",
            introducedIn: 2078,
            title: "Magnetism and Magnetic Effect of Current",
            hours: 12,
            topics: [
              "Magnetic field and magnetic force on moving charges",
              "Lorentz force and motion of charged particles in magnetic fields",
              "Biot-Savart law and its applications (straight wire, circular loop, solenoid)",
              "Ampere's circuital law and its applications",
              "Force between two parallel current-carrying conductors",
              "Moving coil galvanometer, ammeter, and voltmeter",
            ],
          },
          {
            id: "electromagnetic-induction",
            introducedIn: 2078,
            title: "Electromagnetic Induction",
            hours: 8,
            topics: [
              "Faraday's laws of electromagnetic induction",
              "Lenz's law and conservation of energy",
              "Self-induction and self-inductance",
              "Mutual induction and mutual inductance",
              "Growing and decaying current in LR circuits",
            ],
          },
          {
            id: "alternating-current",
            introducedIn: 2078,
            title: "Alternating Current",
            hours: 8,
            topics: [
              "AC voltage applied to resistor, inductor, and capacitor",
              "LC oscillations and resonance",
              "LCR series circuit and power factor",
              "Transformer — principle, types, and losses",
            ],
          },
          {
            id: "ray-optics",
            introducedIn: 2078,
            title: "Ray Optics",
            hours: 10,
            topics: [
              "Reflection at plane and curved surfaces — mirrors",
              "Refraction at plane surfaces — total internal reflection",
              "Refraction through prisms — angle of deviation and minimum deviation",
              "Thin lenses — lens maker's formula and power of lens",
              "Combination of lenses and mirrors",
              "Optical instruments — microscope and telescope",
            ],
          },
          {
            id: "wave-optics",
            introducedIn: 2078,
            title: "Wave Optics",
            hours: 8,
            topics: [
              "Wavefront and Huygens' principle",
              "Interference of light — Young's double slit experiment",
              "Diffraction of light — single slit diffraction",
              "Polarization — Brewster's law and polaroids",
            ],
          },
          {
            id: "modern-physics",
            introducedIn: 2078,
            title: "Modern Physics",
            hours: 12,
            topics: [
              "Photoelectric effect and Einstein's photoelectric equation",
              "De Broglie wavelength and matter waves",
              "Atom — Bohr's model and hydrogen spectrum",
              "Nucleus — binding energy, nuclear fission and fusion",
              "Semiconductors — intrinsic and extrinsic, p-n junction, diode, transistor",
              "Logic gates — AND, OR, NOT, NAND, NOR",
            ],
          },
          {
            id: "communication-systems",
            introducedIn: 2078,
            title: "Communication Systems",
            hours: 4,
            topics: [
              "Elements of a communication system",
              "Modulation — amplitude modulation and frequency modulation",
              "Bandwidth and propagation of electromagnetic waves",
            ],
          },
        ],
      },
    ],
  },
];

export const CLASS_TRACK_SLUGS = [
  "class-11-notes",
  "class-12-notes",
] as const;

export type ClassTrackSlug = (typeof CLASS_TRACK_SLUGS)[number];

export function isClassTrackSlug(value: string): value is ClassTrackSlug {
  return (CLASS_TRACK_SLUGS as readonly string[]).includes(value);
}

export type SyllabusTopicEntry = {
  slug: string;
  title: string;
  index: number;
};

export function slugifySyllabusTopic(title: string): string {
  const slug = title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\u0900-\u097f]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
  return slug || "topic";
}

export function getUnitTopicEntries(unit: SyllabusUnit): SyllabusTopicEntry[] {
  const used = new Set<string>();
  return unit.topics.map((title, index) => {
    const slug = slugifySyllabusTopic(title);
    let unique = slug;
    let n = 2;
    while (used.has(unique)) {
      unique = `${slug}-${n++}`;
    }
    used.add(unique);
    return { slug: unique, title, index };
  });
}

/**
 * Decode a route param that may arrive percent-encoded.
 *
 * Next passes non-ASCII dynamic segments percent-encoded (measured on
 * 16.3.5: `[topicSlug]` = `%E0%A4%AA%E0%A4%BE…` for `पाठ-१-वीर-पुर्खा-कविता`),
 * while syllabus slugs carry the raw characters — so every Devanagari topic
 * slug failed the exact match and the page rendered notFound. ASCII slugs are
 * unaffected: they contain no `%` and are returned untouched.
 */
function decodeRouteParam(value: string): string {
  if (!value.includes("%")) return value;
  try {
    return decodeURIComponent(value) || value;
  } catch {
    // Malformed percent-escape: treat the input as already decoded.
    return value;
  }
}

export function getTopicEntryBySlug(
  unit: SyllabusUnit,
  topicSlug: string,
): SyllabusTopicEntry | undefined {
  // Route params may be percent-encoded; callers also pass raw slugs.
  const wanted = decodeRouteParam(topicSlug);

  // 1. Exact match first (fast path for full syllabus slugs).
  const exact = getUnitTopicEntries(unit).find((t) => t.slug === wanted);
  if (exact) return exact;

  // 2. Fallback: match by checking that each slug-word appears in the title.
  //    This bridges short manifest slugs (e.g. "biomolecules-functions") to
  //    the full syllabus slugs derived from long topic titles.
  const slugWords = wanted.toLowerCase().split(/[-]+/).filter(Boolean);
  if (slugWords.length === 0) return undefined;
  return getUnitTopicEntries(unit).find((t) => {
    const lowerTitle = t.title.toLowerCase();
    return slugWords.every((w) => lowerTitle.includes(w));
  });
}

export function getSyllabusByClass(classSlug: string): ClassSyllabus | undefined {
  return SYLLABUS.find((c) => c.slug === classSlug);
}

export function getSubjectSyllabus(classSlug: string, subjectSlug: string): SubjectSyllabus | undefined {
  const cls = getSyllabusByClass(classSlug);
  if (!cls) return undefined;
  return cls.subjects.find((s) => s.slug === subjectSlug);
}

export function getUnitSyllabus(subject: SubjectSyllabus, unitId: string): SyllabusUnit | undefined {
  return subject.units.find((u) => u.id === unitId);
}

/**
 * Class track slugs for all classes (6-11).
 * Used for navigation, routing, and content organization.
 */
export const CLASS_TRACK_SLUGS = [
  "class-6-notes",
  "class-7-notes",
  "class-8-notes",
  "class-9-notes",
  "class-10-notes",
  "class-11-notes",
] as const;

export type ClassTrackSlug = (typeof CLASS_TRACK_SLUGS)[number];

/**
 * Flatten all units of a subject into a single list of topics (curriculum order).
 */
export function getSubjectTopics(subject: SubjectSyllabus): string[] {
  return subject.units.flatMap((unit) => unit.topics);
}

/**
 * Find a subject across ALL classes by slug. Returns the first match plus its
 * class slug, or `undefined` when the slug does not match any subject.
 *
 * Used by subject-level routes that receive only a `subject` param (e.g.
 * `/quiz/physics`, `/progress/chemistry`) and need to resolve it to a
 * {@link SubjectSyllabus} without a class segment.
 */
export function findSubjectBySlug(
  subjectSlug: string,
): { classSlug: string; subject: SubjectSyllabus } | undefined {
  for (const cls of SYLLABUS) {
    const subject = cls.subjects.find((s) => s.slug === subjectSlug);
    if (subject) return { classSlug: cls.slug, subject };
  }
  return undefined;
}