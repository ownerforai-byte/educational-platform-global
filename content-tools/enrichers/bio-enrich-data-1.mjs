// Biology label/task enrichment — replaces label-only importantConcepts items
// and bare importantTasks with fully described conceptual statements and
// context-related tasks. C = full importantConcepts replacement, T = full
// importantTasks replacement, KP = keyPoints replacement (bullet-label cases),
// SWAP = positional junk→replacement swaps in other fields.

export const RECORDS = {
  "class-11/biology/biomolecules-and-cell-biology/01-biomolecules-functions": {
    C: [
      "Macromolecule monomers — the four classes of biological macromolecules are polymers built from specific monomer units: carbohydrates from monosaccharides (glucose), proteins from amino acids (20 types), nucleic acids from nucleotides (sugar + phosphate + base), while lipids are the exception with no true monomers (fatty acids + glycerol for triglycerides). Example: starch in rice grain is a polymer of thousands of glucose units joined by glycosidic bonds.",
      "Peptide bond — the covalent amide linkage (−CO−NH−) formed between the carboxyl group of one amino acid and the amino group of the next with loss of one water molecule (condensation reaction). Example: in the dipeptide glycyl-alanine, the C–N bond between glycine's carboxyl carbon and alanine's nitrogen is the peptide bond that ribosomes forge hundreds of times per second.",
      "Denaturation — loss of a protein's secondary and tertiary structure (hydrogen bonds, ionic interactions) by heat, pH extremes or heavy metals, destroying function while the primary amino-acid sequence stays intact. Example: boiling an egg turns transparent albumen opaque white because soluble ovalbumin unfolds and coagulates — yet its amino-acid sequence is unchanged.",
      "DNA vs RNA — DNA is double-stranded, uses deoxyribose sugar and thymine, and stores hereditary information; RNA is single-stranded, uses ribose and uracil, and serves as messenger (mRNA), adapter (tRNA) and scaffold (rRNA) in protein synthesis. Example: HIV stores its genes in RNA and must reverse-transcribe it into DNA inside human cells — proof that the two molecules can play interchangeable roles.",
      "Enzyme kinetics — enzyme-catalysed reactions proceed via enzyme–substrate complex formation; rate rises with substrate concentration until all active sites are saturated (Vmax), after which substrate concentration no longer increases the rate. Example: catalase decomposes up to 10⁷ H₂O₂ molecules per second — beyond a certain H₂O₂ concentration, adding more cannot speed it up because every active site is already occupied.",
      "Essential vs non-essential amino acids — essential amino acids (8 in adults, histidine, isoleucine, leucine, lysine, methionine, phenylalanine, threonine, tryptophan, valine) cannot be synthesised by the body and must come from diet; non-essential ones can be made from intermediates. Example: cereals lack lysine and pulses lack methionine, so the traditional dal-bhat combination supplies all essential amino acids — nutritional complementarity.",
      "Lipid types — triglycerides (glycerol + 3 fatty acids, energy storage), phospholipids (glycerol + 2 fatty acids + phosphate head, membrane structure), steroids (four fused rings, hormones like testosterone and cholesterol), and waxes (protective coatings). Example: the myelin sheath insulating neurons is rich in sphingolipids, which is why fat-rich diets matter for nerve function.",
    ],
    T: [
      "Draw a phospholipid bilayer — show two layers with hydrophilic phosphate heads facing the watery interior and exterior, hydrophobic fatty-acid tails sandwiched inside, a few integral proteins spanning it, and label why small non-polar molecules cross freely while ions cannot — the drawing must demonstrate selective permeability, not just shape.",
      "Explain the induced-fit enzyme model — describe how the active site is flexible and moulds around the substrate on binding (unlike the rigid lock-and-key idea), use hexokinase closing around glucose as the example, and state why this explains enzyme specificity AND catalytic power.",
      "Compare DNA and RNA in five points — tabulate sugar (deoxyribose vs ribose), bases (thymine vs uracil), strands (double vs single), function (genetic storage vs message/adapter/machinery) and location (nucleus mainly vs nucleus + cytoplasm/ribosome), and close with one sentence on why RNA's extra −OH makes it less stable but more versatile.",
      "Build the monomer–polymer–function table for all four biomolecule classes — columns for class, monomer unit, bond type, one function and one named example (glucose→starch→energy store; amino acid→protein→enzyme; nucleotide→DNA→heredity; glycerol+fatty acid→triglyceride→insulation) so the table itself proves the monomer–polymer logic.",
    ],
  },
  "class-11/biology/biomolecules-and-cell-biology/02-cell-introduction": {
    C: [
      "Cell theory — Schleiden (1838, plants), Schwann (1839, animals) and Virchow (1855, 'omnis cellula e cellula') established that all living things are made of cells, the cell is the structural and functional unit of life, and new cells arise only from pre-existing cells. Example: healing a cut on your finger literally replays Virchow's postulate — every new skin cell descends by division from an existing one.",
      "Prokaryote vs eukaryote — prokaryotes (bacteria) lack a membrane-bound nucleus and organelles, have a 70S ribosome, circular naked DNA in a nucleoid, and divide by binary fission; eukaryotes have a true nucleus with envelope, membrane-bound organelles, 80S ribosomes and linear chromosomes with histones. Example: E. coli (2 μm, no nucleus) vs a human liver cell (20 μm, nucleus plus dozens of mitochondria) — the same chemistry, two architectures.",
      "Cell wall types — plant cells build cellulose walls (glucose chains in microfibrils), fungi build chitin walls (N-acetylglucosamine), and bacteria build peptidoglycan (sugar + amino acid mesh) — three chemically different solutions to the same mechanical problem. Example: the Gram stain works precisely because Gram-positive bacteria trap crystal-violet in their thick peptidoglycan while Gram-negative's thin wall plus outer membrane loses it.",
      "Selective permeability — the plasma membrane's phospholipid bilayer with embedded proteins allows small non-polar molecules (O₂, CO₂) to diffuse freely, blocks ions and large polar molecules unless specific transport proteins carry them, and drives active transport against gradients using ATP. Example: the Na⁺/K⁺ pump exports 3 Na⁺ for every 2 K⁺ imported per ATP — the gradient this creates powers nerve impulses and glucose uptake.",
      "Ribosome types — prokaryotic 70S ribosomes (50S + 30S subunits) float free in cytoplasm and translate bacterial mRNA; eukaryotic 80S ribosomes (60S + 40S) occur free or on rough ER. Example: tetracycline binds only the 70S subunit, which is why it kills bacteria without stopping protein synthesis in our 80S ribosomes — antibiotic selectivity is ribosome architecture.",
      "Smallest and largest cells — the smallest free-living cell is Mycoplasma (~0.1–0.3 μm, no cell wall) while the largest known single cell is the ostrich egg (~15 cm) and the longest is a neuron extending a metre down the leg. Example: comparing Mycoplasma's minimal genome (~500 genes) with a human cell (~20,000 genes) shows the minimum molecular toolkit for independent life.",
    ],
    KP: [
      "Cell theory: all life is cellular; the cell is the unit of structure and function; cells arise only from pre-existing cells (Virchow).",
      "Prokaryote: no nucleus, 70S ribosome, circular DNA; eukaryote: true nucleus, 80S ribosome, organelles.",
      "Wall chemistry identifies the group: cellulose (plants), chitin (fungi), peptidoglycan (bacteria).",
      "Selective permeability: O₂ diffuses, glucose needs a transporter, Na⁺ needs an ATP pump — the bilayer decides.",
      "Antibiotic selectivity: tetracycline binds 70S only — prokaryote ribosome architecture is the drug target.",
    ],
    T: [
      "Label a bacterium — draw a rod-shaped cell with nucleoid DNA (no nuclear envelope), 70S ribosomes, plasma membrane, peptidoglycan wall, capsule, pili and flagellum, and annotate which structures are absent compared with a eukaryotic cell — the absence labels teach the prokaryote concept better than the presence ones.",
      "State the cell theory postulates — write the three postulates in your own words, attribute the right scientist to each (Schleiden/Schwann — all life is cellular; Virchow — cells from cells), and add one modern exception (viruses are not cells; mitochondria are semi-autonomous) to show the theory's boundaries.",
      "Explain selective permeability — trace one molecule each across the membrane by diffusion (O₂ straight through the bilayer), by facilitated diffusion (glucose through its transporter) and by active transport (Na⁺ against gradient via the pump), and state what feature of the bilayer decides each pathway.",
      "Construct the prokaryote vs eukaryote contrast table — rows for nucleus, DNA form, ribosome, organelles, cell division and typical size, with one named organism in each column (E. coli vs onion cell) so every row has a concrete anchor.",
    ],
  },
  "class-11/biology/biomolecules-and-cell-biology/03-detail-structure-of-eukaryotic-cells": {
    C: [
      "Fluid-mosaic model — Singer and Nicolson (1972) proposed that the membrane is a fluid phospholipid bilayer with proteins, cholesterol and glycolipids drifting laterally like tiles in a mosaic; fluidity depends on temperature and unsaturated fatty acids. Example: cold-tolerant fish insert more unsaturated fatty acids into their membranes so the bilayer stays fluid in freezing lakes — diet as membrane engineering.",
      "Rough vs smooth ER — rough ER is studded with ribosomes and synthesises/folds secretory and membrane proteins; smooth ER lacks ribosomes and makes lipids and steroids, detoxifies drugs (liver) and stores Ca²⁺ (muscle sarcoplasmic reticulum). Example: liver cells respond to phenobarbital by massively proliferating smooth ER — the detox machinery builds on demand.",
      "Protein-secretion pathway — a secretory protein is made on bound ribosomes, threaded into the rough ER lumen, folded, packaged into vesicles that travel to the Golgi, modified (glycosylation), sorted, and released by exocytosis at the plasma membrane. Example: insulin travels this exact route from beta-cell ribosome to bloodstream — which is why diabetics can measure the pathway's output in blood glucose.",
      "Endosymbiotic theory — mitochondria and chloroplasts descend from once free-living bacteria engulfed by an ancestral eukaryote; evidence: their own circular DNA, 70S ribosomes, double membrane and binary fission. Example: a mitochondrion divides inside your cell right now by fission, independently of the cell cycle — the bacterial habit survives a billion years of symbiosis.",
      "Mitochondrial respiration — the inner cristae membrane hosts the electron-transport chain where NADH/FADH₂ electrons drive proton pumping; the resulting gradient powers ATP synthase (chemiosmosis), yielding ~30–32 ATP per glucose. Example: brown-fat mitochondria contain thermogenin that short-circuits the proton gradient to generate heat instead of ATP — newborn mammals use this to stay warm.",
      "Chloroplast photosynthesis — the thylakoid membranes carry light reactions (photosystems II and I, water splitting, O₂ release, ATP and NADPH generation) while the stroma runs the Calvin cycle fixing CO₂ into glucose. Example: a single spinach chloroplast runs ~one million thylakoid reactions per second in sunlight — the planet's most deployed solar machine.",
      "Golgi functions — the Golgi receives ER vesicles, chemically modifies their cargo (glycosylation, sulphation, phosphorylation), sorts proteins by destination tags (e.g. mannose-6-phosphate for lysosomes) and dispatches vesicles to the membrane, lysosomes or secretory granules. Example: digestive enzymes reach the pancreas's zymogen granules through exactly this sort-and-ship route.",
      "Lysosome autophagy — lysosomes (pH ~4.8, acid hydrolases) digest cellular debris, worn organelles (autophagy) and engulfed pathogens; the acidic interior is maintained by proton pumps. Example: during starvation, liver cells autophagose their own mitochondria and recycle the amino acids — lysosomes as the cell's recycling depot.",
      "Cytoskeleton — microtubules (tubulin, 25 nm, vesicle tracks, spindle fibres), microfilaments (actin, 7 nm, muscle contraction, cytokinesis) and intermediate filaments (keratin, mechanical strength) give the cell shape, motility and intracellular transport. Example: kinesin motors literally walk vesicles along microtubule tracks toward the nerve terminal — the axon's supply line.",
      "Plant vs animal cell — plants add cellulose wall, chloroplasts and a large central vacuole but lack centrioles; animals have centrioles, more mitochondria and no wall. Example: the vacuole's turgor pressure is what keeps lettuce crisp — wilting is literally a loss of vacuole pressure, not of water content alone.",
    ],
    T: [
      "Differentiate RER and SER — draw one continuous membrane showing the ribosome-studded region and the ribosome-free region, then tabulate structure, products and one organ where each dominates (pancreas for RER, liver for SER).",
      "Trace protein secretion — follow insulin from mRNA on a bound ribosome through ER lumen, transport vesicle, Golgi cisternae, secretory vesicle and exocytosis, labelling five organelles in order; the sequence is the answer.",
      "Contrast plant vs animal cell — tabulate wall, plastids, vacuole, centrioles and shape, then explain one consequence of each difference (wall → turgor, chloroplast → autotrophy, vacuole → storage, centrioles → spindle).",
      "Draw the fluid-mosaic model — bilayer with at least four labelled components (phospholipid, integral protein, peripheral protein, cholesterol) and one arrow showing lateral drift of a protein to prove 'fluid'.",
    ],
  },
  "class-11/biology/biomolecules-and-cell-biology/04-cell-division": {
    C: [
      "Cell cycle (G1, S, G2, M) — interphase occupies ~90% of the cycle: G1 grows and makes proteins, S replicates DNA exactly once, G2 prepares machinery, and M (mitosis) divides; G0 is a resting state some cells (neurons) never leave. Example: intestinal lining cells complete a full cycle in ~12 hours while neurons stay permanently in G0 — same cycle, different exit decisions.",
      "Checkpoints — G1/S checks DNA damage and size, G2/M verifies complete replication, and the spindle checkpoint verifies chromosome attachment before anaphase; p53 halts the cycle at G1/S when DNA is damaged. Example: cervical cancer begins when HPV disables p53, removing the G1 checkpoint — the cell divides with broken DNA.",
      "PMAT phases — Prophase (chromosomes condense, spindle forms, nuclear envelope breaks), Metaphase (chromosomes align on the equator), Anaphase (sister chromatids separate to poles), Telophase (two nuclei reform) followed by cytokinesis. Example: colchicine arrests cells at metaphase by preventing spindle microtubule assembly — the standard trick for harvesting metaphase chromosomes in karyotyping.",
      "Meiosis I and II — Meiosis I is reductional (homologous pairs separate, centromeres intact, 2n → n) while Meiosis II is equational (sister chromatids separate, like mitosis); crossing over in Prophase I and independent assortment in Metaphase I generate variation. Example: a human cell makes 4 genetically different haploid gametes from one meiosis — two divisions, one duplication.",
      "Crossing over — during Prophase I, homologous chromosomes pair (synapsis) in bivalents and exchange segments at chiasmata, recombining maternal and paternal alleles; the enzyme complex responsible is the recombination nodule. Example: a single meiosis in a maize cell can create hundreds of new allele combinations — the raw material selection acts on.",
      "Independent assortment — in Metaphase I, each bivalent aligns independently, so n pairs give 2ⁿ possible gamete chromosome combinations; for humans n = 23 → 8.4 million combinations per parent. Example: siblings who are not identical twins differ largely because of this random alignment — each conception is a fresh genetic lottery.",
      "Cytokinesis (furrow vs cell plate) — animal cells constrict an actin-myosin contractile ring producing a cleavage furrow; plant cells build a cell plate from Golgi vesicles at the equator, later becoming the middle lamella. Example: the two daughter plant cells stay joined by the new wall — visible as the 'brick' pattern of onion tissue.",
      "Non-disjunction — failure of homologues (Meiosis I) or sister chromatids (Meiosis II) to separate yields gametes with n+1 or n−1 chromosomes; fertilisation then produces trisomy or monosomy. Example: trisomy 21 (Down syndrome) most often arises from maternal non-disjunction in Meiosis I — risk rising with maternal age.",
      "Cancer — uncontrolled mitosis from checkpoint failure and oncogene activation; cancer cells ignore density-dependent inhibition, are immortal (telomerase) and metastasise. Example: HeLa cells, taken from Henrietta Lacks in 1951, still divide in labs worldwide — checkpoint failure made them biologically immortal.",
      "Amitosis — direct nuclear division by simple constriction without spindle formation or chromosome condensation, seen in bacteria and degenerating tissues. Example: the macronucleus of Paramecium divides amitotically while its micronucleus uses true mitosis — one cell running both systems.",
      "Significance of meiosis — conserves the chromosome number across generations, creates genetic variation through crossing over and independent assortment, and enables natural selection by reshuffling alleles. Example: without meiosis, sexual reproduction would double the chromosome count every generation — humans would have 46, then 92, then 184 chromosomes.",
    ],
    KP: [
      "Cell cycle: G1 growth → S DNA replication → G2 preparation → M division; ~90% of the cycle is interphase.",
      "Checkpoints: G1/S (damage, p53), G2/M (replication complete), spindle (attachment) — each blocks progression until verified.",
      "PMAT: Prophase condense, Metaphase align, Anaphase separate, Telophase reform — one identifying event per phase.",
      "Meiosis I halves the number (2n → n, homologues separate); Meiosis II splits chromatids — two divisions, one duplication.",
      "Crossing over occurs in Prophase I only; independent assortment occurs in Metaphase I — variation sources stay phase-locked.",
    ],
    T: [
      "Label the four mitotic phases — draw Prophase (condensed chromosomes, spindle), Metaphase (equatorial alignment), Anaphase (separating chromatids) and Telophase (reforming nuclei), and write one identifying feature under each so the drawing alone distinguishes the phases.",
      "Build the mitosis vs meiosis table — rows for number of divisions, chromosome number in daughter cells, crossing over, daughter cell identity and biological role; each row must state the mechanism, not just the difference.",
      "Explain checkpoints and cancer — describe the G1/S, G2/M and spindle checkpoints, then explain how losing p53 (G1) converts a regulated cycle into uncontrolled mitosis, using HPV-induced cervical cancer as the example.",
      "Draw crossing over in Prophase I — show two homologues paired in a bivalent, mark the chiasma where chromatids exchange segments, and label one recombinant chromatid carrying a maternal-paternal mix.",
      "Explain the S/G2/M checkpoints — state what each checkpoint verifies (completion of replication, damage repair, spindle attachment), and connect the spindle checkpoint to colchicine's metaphase arrest.",
    ],
  },
  "class-11/biology/biomolecules-and-cell-biology/biotechnology-applications-and-ethical-considerations": {
    T: [
      "Tabulate three biotech applications against the ethical concern each raises — Bt crops vs gene flow to wild relatives, DNA fingerprinting vs informed consent and privacy, recombinant insulin vs patent ownership of life-forms — so the table itself dramatises the tension between benefit and risk.",
      "Trace one GM product from lab to plate — follow Bt cotton from the cry gene's insertion through field deployment to farmer economics in one paragraph, naming the vector, the selectable marker and the trait.",
    ],
    SWAP: {
      practice: {
        "State the contrast.": "Contrast traditional hybridisation with GM technology: hybridisation crosses whole organisms and shuffles thousands of genes, while GM transfers one identified gene across species boundaries — state one advantage of each.",
        "Name a use or a limit.": "Name one use of Bt cotton (built-in insect resistance cutting pesticide sprays) and one limit (pests evolving Cry resistance, requiring refuge cropping).",
      },
    },
  },
  "class-11/biology/biomolecules-and-cell-biology/cell-structure-and-organelles": {
    T: [
      "Tabulate five organelles by function — mitochondria (ATP), chloroplast (photosynthesis), ribosome (protein), lysosome (digestion), Golgi (packaging) — with one structural signature each (cristae, thylakoids, two subunits, acid hydrolases, cisternae) so the table doubles as an identification key.",
      "Trace the energy path from sunlight to muscle contraction — chloroplast fixes light into glucose, mitochondria respire it to ATP, actin-myosin spends the ATP; naming the three organelles in order demonstrates the cell as an energy circuit.",
    ],
    SWAP: {
      practice: {
        "State the contrast.": "Contrast mitochondria and chloroplasts: both are double-membraned with their own DNA, but mitochondria oxidise glucose to release energy while chloroplasts capture light to build glucose — state the direction of each energy conversion.",
        "Name a use or a limit.": "Name one use of lysosomes (digesting worn organelles via autophagy) and one limit (their enzymes would digest the cell itself if the membrane ruptured).",
      },
      practiceQuestions: {
        "Which organelle produces ATP?": "Which organelle produces most of a cell's ATP, and on which membrane does the enzyme ATP synthase sit?",
      },
      confusion: {
        "A lysosome is not the nucleus.": "A lysosome is not the nucleus: the nucleus stores DNA and runs transcription, while the lysosome digests material in its acidic interior — confusing them confuses information flow with waste disposal.",
      },
    },
  },
  "class-11/biology/biomolecules-and-cell-biology/ecology-and-ecosystems": {
    T: [
      "Draw a pond food chain with four trophic levels — phytoplankton → zooplankton → small fish → kingfisher — and label the 10% energy loss between each pair to show why top predators must be rare.",
      "Contrast population, community and ecosystem with one pond example each — all the frogs (population), frogs + insects + fish (community), and the whole pond with its water and mud (ecosystem) — three scales in one habitat.",
    ],
    SWAP: {
      practice: {
        "State the contrast.": "Contrast food chain and food web: a chain is a single linear energy path while a web interconnects many chains, and the web's redundancy is what stabilises the ecosystem when one species declines.",
        "Name a use or a limit.": "Name one use of the 10% rule (predicting trophic-level biomass) and one limit (it is an average; some chains transfer 20%, others 1%).",
      },
      practiceQuestions: {
        "What is a food web?": "What is a food web, and why does an ecosystem with more interconnections survive the loss of one species better than a simple food chain?",
      },
      confusion: {
        "Decomposers are not producers.": "Decomposers are not producers: producers make food from sunlight while decomposers recycle dead matter back into nutrients — one captures energy, the other returns matter.",
      },
    },
  },
  "class-11/biology/biomolecules-and-cell-biology/environmental-science-and-sustainability": {
    T: [
      "Evaluate one Nepali resource against the sustainability test — pick community forestry: state the harvest rate versus regrowth rate, and conclude whether current use is sustainable, over-used or under-used, with one piece of evidence for the judgement.",
      "Apply the reduce–reuse–recycle hierarchy to one waste stream — take plastic bags and rank the three strategies by environmental benefit, explaining why reduction beats recycling (energy economics of reprocessing).",
    ],
    SWAP: {
      practice: {
        "State the contrast.": "Contrast renewable and non-renewable resources: firewood regrows within a human generation while petroleum takes geological ages — define each by its renewal timescale, not its usefulness.",
        "Name a use or a limit.": "Name one use of community forestry (local fuel and fodder with regulated harvest) and one limit (pressure in high-demand seasons can still exceed regrowth).",
      },
    },
  },
  "class-11/biology/biomolecules-and-cell-biology/evolution-and-natural-selection": {
    T: [
      "Illustrate natural selection with one concrete episode — take antibiotic resistance: state the variation (some bacteria carry resistance alleles), the selection pressure (the antibiotic), the differential survival, and the changed population after treatment — four steps, one story.",
      "Distinguish the three conditions natural selection requires — heritable variation, differential survival/reproduction, and time — and explain why an acquired (non-genetic) change cannot evolve a population.",
    ],
    SWAP: {
      practice: {
        "State the contrast.": "Contrast natural selection with artificial selection: humans choose breeding pairs for yield while the environment chooses survivors by fitness — name one trait each has produced.",
        "Name a use or a limit.": "Name one use of the fossil record (dating evolutionary transitions) and one limit (soft-bodied organisms rarely fossilise).",
      },
      examShortTricks: {
        "Variation + selection = evolution.": "Variation + selection + inheritance = evolution — drop any one term and the mechanism fails; memorise the three-part formula.",
      },
    },
  },
  "class-11/biology/biomolecules-and-cell-biology/genetics-inheritance-and-mendelian-laws": {
    C: [
      "Dominant and recessive alleles — in a heterozygote (Tt) the dominant allele masks the recessive one phenotypically while remaining intact for the next generation; dominance is a statement about the PROTEIN product, not about 'strength'. Example: a single tall allele (T) produces enough enzyme for full height in pea — the dwarf allele (t) codes a non-functional enzyme but is not destroyed.",
      "Phenotype vs genotype — genotype is the allele pair (TT, Tt, tt); phenotype is the observable expression (tall, dwarf); three genotypes map to two phenotypes in a monohybrid cross. Example: two tall pea plants can be TT or Tt — only a test cross with a dwarf reveals which.",
    ],
    T: [
      "Work a full monohybrid cross on paper — P: TT × tt → all Tt (tall); F₁ self: Tt × Tt → 1 TT : 2 Tt : 1 tt (3 tall : 1 dwarf); annotate which law each step demonstrates (segregation in gamete formation).",
      "Replace the generic table with a data table of your own — cross a heterozygous tall plant with a dwarf and predict the ratio of genotypes and phenotypes, then state which single law the 1:1 ratio proves.",
    ],
    SWAP: {
      practice: {
        "State the contrast.": "Contrast phenotype and genotype with one example: two tall plants (same phenotype) may be TT or Tt (different genotypes) — only a test cross reveals the genotype.",
        "Name a use or a limit.": "Name one use of a test cross (revealing an unknown genotype) and one limit (it needs a true-breeding recessive partner, which takes generations to establish).",
      },
    },
  },
  "class-11/biology/biomolecules-and-cell-biology/human-physiology-and-homeostasis": {
    T: [
      "Trace one homeostatic feedback loop end to end — take blood glucose: rise after a meal → beta cells secrete insulin → cells uptake glucose → level falls → insulin shuts off (negative feedback); draw the loop with arrows and mark where the feedback turns the response off.",
      "Contrast the two blood-glucose hormones — insulin (beta cells, lowers glucose, promotes uptake/storage) versus glucagon (alpha cells, raises glucose, mobilises glycogen) — and state what disease results when the first hormone is absent.",
    ],
    SWAP: {
      practice: {
        "State the contrast.": "Contrast negative and positive feedback: negative feedback reverses a change (sweating reverses overheating) while positive feedback amplifies it (uterine contractions during birth) — state which one maintains homeostasis.",
        "Name a use or a limit.": "Name one use of sweating (evaporative cooling of skin) and one limit (it fails in humid air because evaporation slows).",
      },
      confusion: {
        "Sweating cools. Shivering warms.": "Sweating cools by evaporative heat loss; shivering warms by muscle-contraction heat generation — both are negative-feedback responses that return body temperature to the set point.",
      },
    },
  },
};

export const ALIASES = {
  "class-11/biology/biomolecules-and-cell-biology/01-biomolecules-introduction-and-functions": "class-11/biology/biomolecules-and-cell-biology/01-biomolecules-functions",
  "class-11/biology/biomolecules-and-cell-biology/01-biomolecules-introduction-and-functions-of-carbohydrates-proteins-lipids-nucleic-acids-minerals-": "class-11/biology/biomolecules-and-cell-biology/01-biomolecules-functions",
  "class-11/biology/biomolecules-and-cell-biology/02-cell-introduction-of-cell-concepts-of-prokaryotic-and-eukaryotic-cells": "class-11/biology/biomolecules-and-cell-biology/02-cell-introduction",
  "class-11/biology/biomolecules-and-cell-biology/02-cell-introduction-prokaryotic-and-eukaryotic": "class-11/biology/biomolecules-and-cell-biology/02-cell-introduction",
  "class-11/biology/biomolecules-and-cell-biology/03-eukaryotic-cell-structure": "class-11/biology/biomolecules-and-cell-biology/03-detail-structure-of-eukaryotic-cells",
  "class-11/biology/biomolecules-and-cell-biology/04-cell-division-concept-of-cell-cycle-types-of-cell-division-and-significances": "class-11/biology/biomolecules-and-cell-biology/04-cell-division",
  "class-11/biology/biomolecules-and-cell-biology/04-cell-division-concept-of-cell-cycle-types-of-cell-division-amitosis-mitosis-and-meiosis-and-sign": "class-11/biology/biomolecules-and-cell-biology/04-cell-division",
  "class-11/biology/biomolecules-and-cell-biology/04-cell-division-concept-of-cell-cycle-types-of-cell-division-and-significances": "class-11/biology/biomolecules-and-cell-biology/04-cell-division",
};
