// Biology — empty-tab fill data, part 5: Class 12 — heredity & evolution,
// human health & diseases, microbes in human welfare.

export const TOPICS = {
  "c12-mendel-laws": {
    exercises: [
      { id: "1", question: "Solve a monohybrid and a dihybrid cross with ratios.", steps: ["Monohybrid Tt × Tt → 3:1 phenotype, 1:2:1 genotype", "Dihybrid RrYy × RrYy → 9:3:3:1", "Show Punnett squares", "Test cross concept (F1 × recessive)"], answer: "Cross-solving with Punnett squares and standard ratios." },
      { id: "2", question: "Explain Mendel's laws and their chromosomal basis.", steps: ["Segregation — alleles separate; parallels homolog separation in meiosis I", "Independent assortment — different chromosome pairs align independently", "Exceptions preview — linkage"], answer: "Mendelian behaviour maps directly onto meiotic chromosome behaviour." },
    ],
    numericals: ["Cross-drill: three crosses (monohybrid, test, dihybrid) with full squares and ratios."],
    examNotes: ["Always show working; a bare ratio without the square loses method marks."],
    mcs: [
      { question: "A test cross reveals the genotype by crossing with:", options: ["Homozygous dominant", "Homozygous recessive", "Heterozygote", "Itself"], answer: "B", explanation: "Recessive unmasks alleles." },
      { question: "Independent assortment reflects:", options: ["Linkage", "Random metaphase-I alignment", "Mitosis", "DNA repair"], answer: "B", explanation: "Meiotic orientation." },
    ],
    specialNotes: ["Linkage and epistasis are the standard 'when laws fail' follow-ups — mention them briefly."],
    importantNotes: ["Monohybrid 3:1; dihybrid 9:3:3:1; test cross diagnoses genotype.", "Chromosomal basis: meiosis I mechanics."],
    confusion: ["❌ Genotype and phenotype ratios are always equal. ✅ Only with complete dominance does 3:1 (pheno) coexist with 1:2:1 (geno)."],
    practice: ["Solve three crosses.", "Link each law to a meiotic event."],
    practiceQuestions: ["Question bank: crosses + laws + chromosomal basis."],
  },
  "c12-incomplete-codominance": {
    exercises: [
      { id: "1", question: "Distinguish incomplete dominance and codominance with crosses.", steps: ["Incomplete — snapdragon 1:2:1 (pink)", "Codominance — ABO blood, MN groups", "Ratios compared", "Punnett squares shown"], answer: "Intermediate expression vs dual expression, each with signature ratios." },
    ],
    numericals: ["Cross-drill: red × white snapdragon; IAIB × IAi with phenotypes."],
    examNotes: ["Name the standard examples — snapdragon/4 o'clock and ABO — explicitly."],
    mcs: [
      { question: "MN blood groups show:", options: ["Incomplete dominance", "Codominance", "Epistasis", "Linkage"], answer: "B", explanation: "Both antigens expressed." },
      { question: "In incomplete dominance, F2 phenotypic ratio:", options: ["3:1", "1:2:1", "9:3:3:1", "1:1"], answer: "B", explanation: "Three phenotypes." },
    ],
    specialNotes: ["Multiple allelism (ABO has 3 alleles) is adjacent — distinguish it from codominance."],
    importantNotes: ["Incomplete dominance: intermediate heterozygote.", "Codominance: both alleles expressed; multiple allelism is a separate concept."],
    confusion: ["❌ Codominance means blending. ✅ Both products appear distinctly (A and B antigens) — no blending."],
    practice: ["Solve both crosses.", "Write the distinction table."],
    practiceQuestions: ["Question bank: definitions + crosses."],
  },
  "c12-linkage-crossing-over": {
    exercises: [
      { id: "1", question: "Explain linkage and crossing over with their consequences.", steps: ["Linkage — genes on the same chromosome inherited together (Bateson–Punnett; Morgan's Drosophila)", "Coupling vs repulsion phases", "Crossing over in prophase I — recombination frequency ∝ distance", "Map distance — 1 map unit = 1% recombination"], answer: "Same-chromosome genes deviate from 9:3:3:1; crossing over reshuffles them proportionally to distance." },
    ],
    numericals: ["Map-drill: given recombination percentages, arrange three genes in order."],
    examNotes: ["State Morgan's contribution and the map-unit definition — both are standard mark points."],
    mcs: [
      { question: "Linkage was established in:", options: ["Peas", "Drosophila (Morgan)", "Neurospora", "Maize"], answer: "B", explanation: "Fruit-fly genetics." },
      { question: "1 map unit equals:", options: ["1% crossing over", "1 nm", "10% recombination", "One gene"], answer: "A", explanation: "Recombination-based distance." },
    ],
    specialNotes: ["Stronger linkage = fewer recombinants — state the inverse relationship."],
    importantNotes: ["Linkage: same-chromosome co-inheritance; phases coupling/repulsion.", "Crossing over generates recombination proportional to distance."],
    confusion: ["❌ Crossing over breaks Mendel's laws randomly. ✅ It explains deviations systematically — map units quantify it."],
    practice: ["Arrange three genes from recombination data.", "Define coupling and repulsion."],
    practiceQuestions: ["Question bank: linkage + crossing over + maps."],
  },
  "c12-sex-determination": {
    exercises: [
      { id: "1", question: "Explain sex determination in humans and sex-linked inheritance.", steps: ["XX–XY system; father's sperm determines sex", "X-linked traits — haemophilia, colour blindness; criss-cross inheritance", "Carrier mother × normal father → 50% affected sons", "Y-linked — holandric, father-to-son"], answer: "Chromosomal sex determination with X-linked recessive patterns in pedigrees." },
    ],
    numericals: ["Pedigree-drill: work the carrier-mother cross and predict offspring outcomes."],
    examNotes: ["Sex-linked crosses must show sex ratios alongside trait ratios — two dimensions at once."],
    mcs: [
      { question: "Haemophilia inheritance is:", options: ["Y-linked", "X-linked recessive", "Autosomal dominant", "Mitochondrial"], answer: "B", explanation: "Clotting-factor gene on X." },
      { question: "Human sex is determined by:", options: ["Mother's egg", "Father's sperm (X or Y)", "Chance environment", "Hormones only"], answer: "B", explanation: "Male heterogamety." },
    ],
    specialNotes: ["Colour-blindness frequency in males (~8%) exceeds females because males are hemizygous — explain it."],
    importantNotes: ["XX–XY: father determines sex.", "X-linked recessives show criss-cross inheritance and male bias."],
    confusion: ["❌ X-linked traits affect only males. ✅ Females can be carriers or affected (XX); males express because they are XY."],
    practice: ["Solve the carrier-mother cross.", "Interpret one three-generation pedigree."],
    practiceQuestions: ["Question bank: determination + X-linked + pedigrees."],
  },
  "c12-chromosome-theory": {
    exercises: [
      { id: "1", question: "State the chromosome theory of inheritance and Sutton–Boveri's contribution.", steps: ["Genes occupy loci on chromosomes", "Chromosome behaviour parallels Mendelian factors", "Sutton & Boveri (1902–03) — the unification", "Evidence — linkage groups = chromosome pairs"], answer: "Genes are chromosomal loci; meiotic behaviour explains Mendelian inheritance." },
    ],
    numericals: ["Evidence-drill: list four lines of evidence for the chromosome theory."],
    examNotes: ["The parallel table (Mendelian factor vs chromosome behaviour) is the expected answer form."],
    mcs: [
      { question: "The chromosome theory unified:", options: ["Chemistry and physics", "Mendelism and cytology", "Ecology and genetics", "Taxonomy and evolution"], answer: "B", explanation: "Genes on chromosomes." },
      { question: "Linkage groups correspond to:", options: ["Random genes", "Chromosome pairs (homologues)", "Species", "Nucleoli"], answer: "B", explanation: "One group per chromosome." },
    ],
    specialNotes: ["Thomas Hunt Morgan's Drosophila work (white-eye gene on X) sealed the theory — cite it."],
    importantNotes: ["Genes are located on chromosomes at loci.", "Sutton–Boveri + Morgan's evidence."],
    confusion: ["❌ Chromosomes and genes are unrelated structures. ✅ Genes are segments of chromosomes — the theory's core claim."],
    practice: ["Write the factor–chromosome parallel table.", "List four supporting evidences."],
    practiceQuestions: ["Question bank: theory + evidence + linkage groups."],
  },
  "c12-molecular-basis": {
    exercises: [
      { id: "1", question: "Describe DNA structure, replication, transcription and translation.", steps: ["DNA — double helix, antiparallel, A-T/G-C pairing (Watson–Crick)", "Replication — semiconservative, 5'→3' synthesis, leading/lagging, Okazaki", "Transcription — DNA → mRNA by RNA polymerase; template strand", "Translation — codons, tRNA anticodons, ribosome, peptide bond"], answer: "Information flows DNA → DNA (replication) → RNA (transcription) → protein (translation)." },
      { id: "2", question: "Outline the genetic code and gene regulation concepts.", steps: ["Code — triplet, degenerate, universal, non-overlapping; start AUG, stops UAA/UAG/UGA", "Operon concept — lac operon: repressor, inducer, operator", "Regulation — transcription-level control", "Mutation types — point, frameshift"], answer: "A degenerate triplet code with regulated expression via operon-style controls." },
    ],
    numericals: ["Central-dogma drill: label a replication/transcription/translation diagram completely."],
    examNotes: ["Know exact base-pair rules and codon properties — the 'degenerate, universal, triplet' trio is standard."],
    mcs: [
      { question: "DNA replication is:", options: ["Conservative", "Semiconservative", "Dispersive", "Random"], answer: "B", explanation: "One old + one new strand." },
      { question: "The start codon is:", options: ["UAA", "AUG", "UGA", "GGG"], answer: "B", explanation: "Methionine codon." },
    ],
    specialNotes: ["Meselson–Stahl experiment proved semiconservative replication — name it in replication answers."],
    importantNotes: ["DNA: antiparallel double helix; replication semiconservative.", "Dogma: replication → transcription → translation; code triplet-degenerate-universal."],
    confusion: ["❌ Transcription reads both DNA strands. ✅ Only the template (3'→5') strand is read into mRNA."],
    practice: ["Label the central-dogma diagram.", "List four genetic-code properties."],
    practiceQuestions: ["Question bank: structure + dogma + code + operon."],
  },
  "c12-human-genome-project": {
    exercises: [
      { id: "1", question: "State the objectives and significance of the Human Genome Project.", steps: ["Objective — sequence all ~3 billion base pairs, ~20,000–25,000 genes", "Identify all genes and their locations", "Store data in databases; address ethical-legal-social issues (ELSI)", "Completed 2003; methods — BAC contigs, Sanger sequencing"], answer: "HGP sequenced the human genome, catalogued genes and opened genomic medicine." },
    ],
    numericals: ["Significance-drill: list five HGP outcomes with one application each."],
    examNotes: ["Quote approximate figures (3 × 10⁹ bp; ~20–25k genes) — numbers earn marks."],
    mcs: [
      { question: "HGP was completed in:", options: ["1990", "2003", "2010", "1985"], answer: "B", explanation: "Draft 2001, complete 2003." },
      { question: "Human genes number roughly:", options: ["100,000", "20,000–25,000", "1,000", "500,000"], answer: "B", explanation: "Fewer than once predicted." },
    ],
    specialNotes: ["ELSI (ethical, legal, social implications) was built into HGP — a distinctive feature worth one line."],
    importantNotes: ["HGP: complete human sequence, gene catalogue, databases, ELSI.", "Genomic medicine and comparative genomics are its legacies."],
    confusion: ["❌ More genes = more complex organism. ✅ Humans have ~20k genes, rice has more — complexity lies in regulation."],
    practice: ["List five HGP goals.", "Write one genomic-medicine application paragraph."],
    practiceQuestions: ["Question bank: objectives + methods + significance."],
  },
  "c12-evolution-evidences-hw": {
    exercises: [
      { id: "1", question: "Discuss evidences of evolution, adaptive radiation and Hardy–Weinberg equilibrium.", steps: ["Evidences — fossils, homology, biogeography, molecular", "Adaptive radiation — Darwin's finches; one ancestor → many niches", "Hardy–Weinberg: p² + 2pq + q² = 1; equilibrium conditions", "Disturbance — selection, drift, migration, mutation, non-random mating"], answer: "Convergent evidence lines, niche-driven radiation, and a population-genetics null model." },
    ],
    numericals: ["HW drill: given p = 0.6, compute p², 2pq, q² and state conditions for equilibrium."],
    examNotes: ["Hardy–Weinberg questions need the equation AND the five conditions — both halves."],
    mcs: [
      { question: "Hardy–Weinberg equilibrium assumes:", options: ["Selection acting", "No mutation, migration, selection, drift; random mating", "Small population", "Mutation pressure"], answer: "B", explanation: "Five null conditions." },
      { question: "Darwin's finches illustrate:", options: ["Convergent evolution", "Adaptive radiation", "Genetic drift", "Polyploidy"], answer: "B", explanation: "Beak-form divergence." },
    ],
    specialNotes: ["Heterozygote advantage (sickle-cell) shows balancing selection — a favourite extension."],
    importantNotes: ["Evolution evidence: fossils, homology, biogeography, molecules.", "HW: p² + 2pq + q² = 1 under five conditions."],
    confusion: ["❌ HW equilibrium means no evolution in all populations. ✅ It is a null model for ideal populations — real ones deviate."],
    practice: ["Compute one HW distribution.", "Explain adaptive radiation with finches."],
    practiceQuestions: ["Question bank: evidences + radiation + HW."],
  },
  "c12-pathogens-diseases": {
    exercises: [
      { id: "1", question: "Describe pathogens and common diseases with symptoms and control.", steps: ["Malaria — Plasmodium; Anopheles; fever cycles; LLINs", "Dengue — virus; Aedes; haemorrhagic signs; vector source reduction", "Filariasis — Wuchereria; Culex; lymphoedema; MDA drugs", "Ascariasis — Ascaris; faecal-oral; sanitation", "Pneumonia, typhoid, TB — bacteria; respiratory/enteric transmission; antibiotics, DOTS"], answer: "Seven diseases organised by pathogen, transmission, symptom and control." },
    ],
    numericals: ["Table-drill: complete the seven-disease matrix (pathogen, vector, symptom, control)."],
    examNotes: ["Control answers split personal vs community measures — that split earns structure marks."],
    mcs: [
      { question: "Elephantiasis results from:", options: ["Malaria", "Filariasis (Wuchereria)", "Typhoid", "Dengue"], answer: "B", explanation: "Lymphatic blockage." },
      { question: "DOTS is the strategy for:", options: ["Malaria", "Tuberculosis", "Dengue", "Ascariasis"], answer: "B", explanation: "TB drug regimen." },
    ],
    specialNotes: ["Nepal context: dengue expansion and TB-elimination targets — one local line each."],
    importantNotes: ["Disease matrix: pathogen → transmission → symptom → control.", "Vector-borne vs faecal-oral vs airborne groups."],
    confusion: ["❌ Antibiotics cure all these diseases. ✅ Viral (dengue) and protozoan (malaria) diseases need different treatments — antibiotics target bacteria."],
    practice: ["Fill the disease matrix.", "Write one dengue-control plan."],
    practiceQuestions: ["Question bank: matrix + control strategies."],
  },
  "c12-immune-system": {
    exercises: [
      { id: "1", question: "Compare innate and adaptive immunity.", steps: ["Innate — barriers, phagocytes, complement, NK; nonspecific, immediate", "Adaptive — lymphocytes, specificity, memory; humoral + cell-mediated", "APC role — antigen presentation bridges tiers", "Primary vs secondary response"], answer: "Two cooperating tiers: immediate nonspecific defence plus specific memory-based response." },
    ],
    numericals: ["Cell-drill: assign eight immune cells to innate or adaptive arms."],
    examNotes: ["The four-axis comparison (speed, specificity, memory, cells) is the expected table."],
    mcs: [
      { question: "Antigen-presenting cells include:", options: ["RBC", "Macrophages and dendritic cells", "Platelets", "Adipocytes"], answer: "B", explanation: "T-cell activation bridge." },
      { question: "Cell-mediated immunity involves:", options: ["Antibodies", "Cytotoxic T cells", "Plasma cells only", "Complement only"], answer: "B", explanation: "Direct killing arm." },
    ],
    specialNotes: ["Humoral (B-cell → antibody → extracellular pathogens) vs cell-mediated (intracellular) — match arm to pathogen type."],
    importantNotes: ["Immunity tiers: innate (fast, nonspecific) and adaptive (specific, memory).", "APCs connect the tiers."],
    confusion: ["❌ Antibodies fight intracellular viruses. ✅ Antibodies work extracellularly; cytotoxic T cells handle infected cells."],
    practice: ["Build the four-axis comparison.", "Assign eight cells to tiers."],
    practiceQuestions: ["Question bank: tiers + cells + arms."],
  },
  "c12-antigens-antibodies": {
    exercises: [
      { id: "1", question: "Define antigens and antibodies and describe the immune response.", steps: ["Antigen — substance triggering specific response; epitope", "Antibody (immunoglobulin) — Y-shaped, heavy/light chains, antigen-binding sites", "Classes — IgG, IgM, IgA, IgE, IgD with roles", "Response — clonal selection, plasma + memory cells"], answer: "Antigen–antibody specificity underpins clonal selection and immunological memory." },
    ],
    numericals: ["Class-drill: match five immunoglobulin classes to their functions."],
    examNotes: ["Draw the antibody Y-structure labelled (constant/variable, hinge) — diagrams score."],
    mcs: [
      { question: "The first antibody produced in a primary response is:", options: ["IgG", "IgM", "IgA", "IgE"], answer: "B", explanation: "Pentameric early responder." },
      { question: "IgE is associated with:", options: ["Bacteria killing", "Allergy", "Mucosal immunity", "Memory"], answer: "B", explanation: "Mast-cell triggering." },
    ],
    specialNotes: ["IgG crosses the placenta — passive fetal immunity; a classic detail."],
    importantNotes: ["Antigen: epitope-bearing trigger; antibody: Y-shaped immunoglobulin.", "Five Ig classes with roles; clonal selection generates memory."],
    confusion: ["❌ Antibodies kill pathogens directly. ✅ They neutralise/opsonise/flag; complement and phagocytes do much of the killing."],
    practice: ["Draw and label an antibody.", "Match five Ig classes to functions."],
    practiceQuestions: ["Question bank: definitions + classes + response."],
  },
  "c12-vaccination": {
    exercises: [
      { id: "1", question: "Explain vaccination and immunisation.", steps: ["Principle — deliberate antigen exposure builds memory without disease", "Types — live attenuated, killed, toxoid, subunit, mRNA", "Herd immunity threshold", "Nepal schedule — BCG, DPT, measles, polio"], answer: "Vaccines prime adaptive memory, protecting individuals and populations." },
    ],
    numericals: ["Vaccine-type drill: classify ten vaccines by type."],
    examNotes: ["Explain WHY memory protects (secondary response speed/level) — mechanism, not assertion."],
    mcs: [
      { question: "BCG protects against:", options: ["Measles", "Tuberculosis", "Polio", "Hepatitis B"], answer: "B", explanation: "Live attenuated TB vaccine." },
      { question: "mRNA vaccines work by:", options: ["Injecting antibodies", "Instructing cells to make antigen", "Killing pathogens", "Boosting appetite"], answer: "B", explanation: "In-cell antigen production." },
    ],
    specialNotes: ["Herd immunity protects those who cannot be vaccinated — the equity argument in one line."],
    importantNotes: ["Vaccination: antigen exposure → memory → protection.", "Vaccine types and herd immunity."],
    confusion: ["❌ Vaccines cause the disease. ✅ Attenuated/subunit designs avoid disease while building memory; rare mild reactions are not the disease."],
    practice: ["Classify ten vaccines.", "Write one herd-immunity paragraph."],
    practiceQuestions: ["Question bank: principle + types + schedule."],
  },
  "c12-allergy-autoimmune": {
    exercises: [
      { id: "1", question: "Describe allergy and autoimmune diseases.", steps: ["Allergy — IgE-mediated hypersensitivity to harmless antigens; mast-cell histamine", "Symptoms — itching, anaphylaxis; management — antihistamines, adrenaline", "Autoimmunity — immune attack on self (rheumatoid arthritis, type 1 diabetes, lupus)", "Mechanism — loss of self-tolerance"], answer: "Misdirected immunity in two directions: over-response to allergens, attack on self." },
    ],
    numericals: ["Disease-drill: classify five conditions as allergic or autoimmune with mechanisms."],
    examNotes: ["Both sections need mechanism + example + management — the triple."],
    mcs: [
      { question: "Anaphylaxis is treated first with:", options: ["Antihistamine tablets", "Adrenaline (epinephrine)", "Aspirin", "Insulin"], answer: "B", explanation: "Rapid vasoconstriction." },
      { question: "Rheumatoid arthritis is:", options: ["Allergic", "Autoimmune", "Infectious", "Genetic only"], answer: "B", explanation: "Joint self-attack." },
    ],
    specialNotes: ["Hypersensitivity types (I–IV) frame allergies — Type I is IgE/mast-cell, the syllabus focus."],
    importantNotes: ["Allergy: IgE + histamine-mediated hypersensitivity.", "Autoimmunity: self-tolerance failure; RA, T1D, SLE."],
    confusion: ["❌ Allergy and autoimmunity are the same. ✅ Allergy attacks external harmless antigens; autoimmunity attacks the self."],
    practice: ["Classify five conditions.", "Write one anaphylaxis-management paragraph."],
    practiceQuestions: ["Question bank: mechanisms + examples + management."],
  },
  "c12-microbes-household": {
    exercises: [
      { id: "1", question: "Describe microbes in household products.", steps: ["Curd — Lactobacillus (milk → lactic acid)", "Bread — Saccharomyces cerevisiae (CO2 leavening)", "Idli/dosa — mixed fermentation", "Cheese — bacterial/enzymatic ripening", "Toddy and traditional ferments"], answer: "Fermentation underlies everyday foods from curd to bread." },
    ],
    numericals: ["Product–microbe drill: match eight household products to their microbes."],
    examNotes: ["Each product needs microbe + process + one change caused — the triple."],
    mcs: [
      { question: "Curd formation is caused by:", options: ["Yeast", "Lactobacillus", "Penicillium", "Rhizobium"], answer: "B", explanation: "Lactic acid bacteria." },
      { question: "Bread rises due to:", options: ["Lactic acid", "CO2 from yeast", "Alcohol", "Bacteria"], answer: "B", explanation: "Fermentation gas." },
    ],
    specialNotes: ["Nepali context: gundruk, kinema, dahi — traditional ferments make answers local and memorable."],
    importantNotes: ["Household ferments: curd, bread, idli, cheese.", "Lactobacillus and yeast are the core organisms."],
    confusion: ["❌ Fermentation spoils food only. ✅ Controlled fermentation preserves and enriches food — it is preservation, not spoilage."],
    practice: ["Match eight products to microbes.", "Describe one Nepali ferment."],
    practiceQuestions: ["Question bank: products + microbes + processes."],
  },
  "c12-microbes-industrial": {
    exercises: [
      { id: "1", question: "Describe industrial microbial production of antibiotics, alcohol and citric acid.", steps: ["Fermenter — large bioreactor, aeration, temperature, pH control", "Antibiotics — Penicillium → penicillin; downstream extraction", "Alcohol — yeast fermentation of molasses → ethanol; distillation", "Citric acid — Aspergillus niger on sugar; downstream precipitation"], answer: "Industrial bioprocesses: fermenter conditions convert microbial metabolism into products." },
    ],
    numericals: ["Process-drill: outline each product's steps (substrate → organism → conditions → product)." ],
    examNotes: ["Name the fermenter control variables (aeration, pH, temperature) — process marks live there."],
    mcs: [
      { question: "Industrial ethanol is produced by:", options: ["Lactobacillus", "Saccharomyces cerevisiae", "Aspergillus", "E. coli"], answer: "B", explanation: "Brewer's yeast." },
      { question: "Penicillin is produced by:", options: ["Bacteria", "Penicillium (fungus)", "Virus", "Algae"], answer: "B", explanation: "Mould fermentation." },
    ],
    specialNotes: ["Downstream processing (extraction, purification) completes every bioprocess — include it."],
    importantNotes: ["Industrial products: antibiotics, ethanol, citric acid.", "Fermenter controls + downstream processing."],
    confusion: ["❌ Fermentation happens only without oxygen for all products. ✅ Citric acid and penicillin need aeration — aerobic fermentations exist."],
    practice: ["Outline three bioprocess flows.", "List four fermenter control variables."],
    practiceQuestions: ["Question bank: products + processes + controls."],
  },
  "c12-biocontrol-biofertilizers": {
    exercises: [
      { id: "1", question: "Describe microbes as biocontrol agents and biofertilisers.", steps: ["Biocontrol — Bacillus thuringiensis (insects), Trichoderma (fungi), ladybirds/aphids", "Biopesticide logic — target specificity, no residues", "Biofertilisers — Rhizobium (legumes), Azotobacter/Azospirillum (free-living), mycorrhiza (phosphate)", "Benefits — sustainable agriculture, soil health"], answer: "Microbes replace chemicals both in pest control and in nutrient supply." },
    ],
    numericals: ["Agent-drill: match six biocontrol/biofertiliser organisms to their targets."],
    examNotes: ["Distinguish biocontrol (pests) from biofertiliser (nutrients) — different services."],
    mcs: [
      { question: "Trichoderma controls:", options: ["Insects", "Fungal plant pathogens", "Weeds", "Nematodes"], answer: "B", explanation: "Antagonistic fungus." },
      { question: "Rhizobium fixes nitrogen in:", options: ["Cereals", "Legume root nodules", "Algae", "Fungi"], answer: "B", explanation: "Symbiotic nodules." },
    ],
    specialNotes: ["IPM integrates biocontrol with minimal chemicals — name IPM as the framework."],
    importantNotes: ["Biocontrol: Bt, Trichoderma, predators.", "Biofertilisers: Rhizobium, Azotobacter, mycorrhizae."],
    confusion: ["❌ Biocontrol means eliminating all pests. ✅ It means regulating pest populations below economic damage levels."],
    practice: ["Match six organisms to targets.", "Write one sustainable-agriculture paragraph."],
    practiceQuestions: ["Question bank: agents + services + benefits."],
  },
  "c12-bioremediation-biogas": {
    exercises: [
      { id: "1", question: "Describe bioremediation and biogas production.", steps: ["Bioremediation — microbes degrade pollutants (oil spills, heavy-metal immobilisation)", "Biogas — anaerobic digestion: hydrolysis → acidogenesis → acetogenesis → methanogenesis", "Methanogens — Methanobacterium; substrate — cattle dung, waste", "Composition — CH4 ~55–75%, CO2; uses — cooking, lighting, slurry fertiliser"], answer: "Microbes clean pollutants and convert waste into methane fuel and fertiliser." },
    ],
    numericals: ["Stage-drill: order the four anaerobic-digestion stages with the organism group for each."],
    examNotes: ["Name methanogens and the biogas composition range — specifics score."],
    mcs: [
      { question: "Biogas mainly contains:", options: ["CO2 only", "Methane and CO2", "Oxygen", "Nitrogen"], answer: "B", explanation: "CH4-rich mixture." },
      { question: "Methanogens are:", options: ["Aerobic bacteria", "Anaerobic archaea", "Fungi", "Viruses"], answer: "B", explanation: "Strict anaerobes." },
    ],
    specialNotes: ["Nepal's biogas programme (household plants) is a national success — the local citation."],
    importantNotes: ["Bioremediation: microbial pollutant degradation.", "Biogas: four-stage anaerobic digestion by methanogens."],
    confusion: ["❌ Biogas plants need oxygen. ✅ Anaerobic digestion is oxygen-free — sealing the digester is essential."],
    practice: ["Order digestion stages.", "Write one Nepali biogas paragraph."],
    practiceQuestions: ["Question bank: bioremediation + biogas stages."],
  },
};
