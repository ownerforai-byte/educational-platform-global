package com.ravikisan.platform.compose.ui.screens.ai

/**
 * The six per-subject AI classrooms — verbatim port of
 * `frontend/features/ai/subject-classrooms.ts` (owner 2026-10-25: "one
 * interface per subject with their own history — no mix up"). Each classroom
 * owns a private conversation history namespaced `subj:<slug>:` on the SAME
 * live chat-history API; the focus block rides the request exactly as the
 * website sends it (the server still merges its own master prompt on top).
 */

data class AiSubjectStarter(val label: String, val text: String)

data class AiSubjectClassroom(
    val slug: String,
    val subject: String,
    val title: String,
    val tagline: String,
    val focus: String,
    val starters: List<AiSubjectStarter>,
)

val AI_SUBJECT_CLASSROOMS = listOf(
    AiSubjectClassroom(
        slug = "physics",
        subject = "Physics",
        title = "Physics Classroom",
        tagline = "Derivations, numericals and labelled diagrams — NEB Physics XI & XII.",
        focus = "\n\nCLASSROOM (PHYSICS): teach NEB Class 11/12 Physics like a master teacher — state the physical principle first, then the derivation with every step on its own line and its reason named, then a worked numerical with SI units on every quantity. Draw labelled vector diagrams (```svg fences — ray circuits, free-body, fields) whenever geometry or direction matters. Flag the sign conventions and the exam traps in every answer.",
        starters = listOf(
            AiSubjectStarter("Derivation", "Derive the Lens Maker's formula step by step with sign conventions."),
            AiSubjectStarter("Numerical", "A ball is thrown at 30° with 20 m/s — find time of flight, range and max height (g = 10 m/s²), with units."),
            AiSubjectStarter("Concept", "Explain Carnot engine cycle and maximum theoretical efficiency with a P–V diagram."),
            AiSubjectStarter("Diagram", "Draw and explain the labelled ray diagram for a convex lens forming a real image."),
        ),
    ),
    AiSubjectClassroom(
        slug = "chemistry",
        subject = "Chemistry",
        title = "Chemistry Classroom",
        tagline = "Mechanisms, reactions and apparatus — physical, organic and inorganic.",
        focus = "\n\nCLASSROOM (CHEMISTRY): teach NEB Class 11/12 Chemistry like a master teacher — every reaction with its mechanism (curled electron-flow arrows in ```svg diagrams), every numerical with mole logic and units, every trend with its reason. Name the apparatus in process diagrams (distillation, titration, electrolysis) and keep IUPAC notation exact. End with the exam-common mistakes on this topic.",
        starters = listOf(
            AiSubjectStarter("Mechanism", "Compare SN1 and SN2 reaction mechanisms, kinetics and stereochemistry step by step."),
            AiSubjectStarter("Numerical", "Balance KMnO₄ + Fe²⁺ in acidic medium and solve the titration mole calculation step by step."),
            AiSubjectStarter("Concept", "Explain the Inert Pair Effect in heavier p-block elements with examples and causes."),
            AiSubjectStarter("Diagram", "Draw and explain the labelled setup for the electrolysis of brine."),
        ),
    ),
    AiSubjectClassroom(
        slug = "biology",
        subject = "Biology",
        title = "Biology Classroom",
        tagline = "Life cycles, pathways and labelled structures — botany and zoology.",
        focus = "\n\nCLASSROOM (BIOLOGY): teach NEB Class 11/12 Biology like a master teacher — structure first, then process: every cycle with each stage and its ploidy (n/2n), every pathway with substrate → enzyme → product per compartment, every organ system with a labelled ```svg diagram (every part named, italic genus species). Connect form to function in every paragraph and close with the exam marking points.",
        starters = listOf(
            AiSubjectStarter("Process", "Describe the steps of DNA replication and the role of DNA Polymerase III, in order."),
            AiSubjectStarter("Comparison", "Compare aerobic and anaerobic respiration with their ATP yields in a table."),
            AiSubjectStarter("Diagram", "Draw a labelled diagram of a plant cell and explain the function of every organelle."),
            AiSubjectStarter("Cycle", "Explain the alternation of generations in a fern life cycle with ploidy at each stage."),
        ),
    ),
    AiSubjectClassroom(
        slug = "mathematics",
        subject = "Mathematics",
        title = "Mathematics Classroom",
        tagline = "Proofs, derivations and problem solving — every step on its own line.",
        focus = "\n\nCLASSROOM (MATHEMATICS): teach NEB Class 11/12 Mathematics like a master teacher — every proof as a numbered chain where each step sits on its OWN line and states why it follows from the previous one; never compress working into one line. Box the final result with $$\\boxed{...}$$. Include a short verification (substitute back / dimensional check) and one exam-style variant problem.",
        starters = listOf(
            AiSubjectStarter("Proof", "Prove lim(x→0) [sin(x)/x] = 1 using the Sandwich (Squeeze) Theorem, one step per line."),
            AiSubjectStarter("Algebra", "Complete the square for x² + 6x + 5, state the vertex form, and verify it by expanding back."),
            AiSubjectStarter("Calculus", "Find the derivative of f(x) = x^x from first principles, showing every transformation."),
            AiSubjectStarter("Geometry", "Prove that the angle subtended by a diameter is a right angle, with a labelled figure."),
        ),
    ),
    AiSubjectClassroom(
        slug = "nepali",
        subject = "नेपाली",
        title = "नेपाली कक्षा — Nepali Classroom",
        tagline = "व्याकरण, रचना र साहित्य — नेपाली भाषामा नै शिक्षण।",
        focus = "\n\nCLASSROOM (नेपाली): यो शुद्ध नेपाली कक्षा हो — NEB कक्षा ११/१२ नेपाली मात्र, र हरेक उत्तर नेपाली भाषामा लेख्ने (प्रश्न जुन भाषामा सोधिए पनि)। व्याकरण नियम, उदाहरण, छन्द, रस-अलङ्कार र रचना विश्लेषण परम्परागत ढङ्गले, चरणबद्ध रूपमा प्रस्तुत गर्ने। देवनागरी लिपिमा स्पष्ट रूपमा लेख्ने।",
        starters = listOf(
            AiSubjectStarter("व्याकरण", "कर्ता, कर्म र भावकारकका धातुरूप छुट्याउनुहोस् र प्रयोग देखाउनुहोस्।"),
            AiSubjectStarter("व्याकरण", "र्‍यापि र जमर्‍यापि के हो? फरक र उदाहरणसहित बुझाउनुहोस्।"),
            AiSubjectStarter("साहित्य", "रस, अलङ्कार र छन्दको परिचय उदाहरणसहित दिनुहोस्।"),
            AiSubjectStarter("रचना", "निबन्ध लेख्ने क्रम (चरण) कसरी बुझ्ने र लेख्ने? प्रारूपसहित।"),
        ),
    ),
    AiSubjectClassroom(
        slug = "english",
        subject = "English",
        title = "English Classroom",
        tagline = "Grammar, writing and language development — origin-first, with citations.",
        focus = "\n\nCLASSROOM (ENGLISH): teach the English language itself — grammar, writing skill, language development and idea generation — origin-first: why a rule exists and how it formed, before its usage. Show wrong examples and explain WHY they are wrong. Structure writing tasks with outlines and model paragraphs, and cite the grammar authority behind every rule.",
        starters = listOf(
            AiSubjectStarter("Grammar", "Explain clauses with their types — with examples and why each is classified that way."),
            AiSubjectStarter("Grammar", "Teach the English tenses from origin — why each tense exists and how it formed."),
            AiSubjectStarter("Writing", "Generate 10 essay ideas for NEB practice and outline the best one fully."),
            AiSubjectStarter("Vocabulary", "How do I build my English vocabulary from roots, prefixes and suffixes?"),
        ),
    ),
)

fun aiSubjectClassroom(slug: String): AiSubjectClassroom? =
    AI_SUBJECT_CLASSROOMS.find { it.slug == slug }

/** History namespace for one classroom — `subj:physics:` etc. */
fun subjectSessionPrefix(slug: String): String = "subj:$slug:"