// Real optional-field content for class-12 biology.

export const RECORDS = {
  "class-12/biology/biotech-principles/02-tools-biotech": {
    formulas: [
      "Restriction enzymes cut palindromic sites: EcoRI recognises GAATTC and leaves sticky ends (5'-AATT); BamHI recognises GGATCC",
      "Vector essentials: origin of replication (ori), selectable marker (amp^R), cloning site (MCS); plasmid size 1–10 kb vs insert ≤ ~10 kb",
      "Transformation efficiency: recombinant selection by insertional inactivation (blue-white screening on X-gal)",
    ],
    examples: [
      "Example: pBR322 carries amp^R and tet^R; inserting at the tet^R site kills tetracycline resistance — survivors on ampicillin but not tetracycline plates carry inserts.",
      "Example: EcoRI's sticky ends AATT anneal with any other EcoRI-cut DNA, and DNA ligase seals the phosphodiester backbone — the join is the recombinant molecule.",
    ],
    importantConcepts: [
      "Restriction enzymes are bacterial immune weapons: they cut INVADING phage DNA at specific palindromes while methylase-protected host DNA survives — 'molecular scissors' with sequence specificity.",
      "A cloning vector must replicate autonomously (ori), be selectable (marker), and accept inserts at defined sites — three requirements, three functions.",
    ],
    examShortTricks: [
      "Name the enzyme by its source: EcoRI = E. coli, strain R, first enzyme — the naming convention is itself a question.",
      "Blue-white screening: intact lacZ → blue colonies (no insert); disrupted lacZ → white colonies (recombinant) — pick the WHITE ones.",
    ],
    importantStatements: [
      "Restriction endonucleases recognise specific palindromic sequences and cut the phosphodiester backbone, often leaving complementary sticky ends.",
      "Recombinant DNA molecules are selected by markers whose function is disrupted by insertion of foreign DNA.",
    ],
  },
  "class-12/biology/heredity-evolution/01-mendels-laws": {
    formulas: [
      "Monohybrid F₂ ratio 3:1; test cross with recessive gives 1:1 if heterozygous",
      "Dihybrid F₂ ratio 9:3:3:1 — the product of two independent 3:1 ratios",
      "Punnett bookkeeping: gametes YyRr → YR, Yr, yR, yr (four types, equal frequency)",
    ],
    examples: [
      "Example: Tt × Tt → 1TT : 2Tt : 1tt — three tall : one dwarf; the 3 is a ratio of GENOTYPES 1:2, not three identical genotypes.",
      "Example: dihybrid test cross TtRr × ttrr → 1:1:1:1 — proves the four gamete types are equally frequent (independent assortment).",
    ],
    importantConcepts: [
      "Law of dominance: in a heterozygote the dominant allele masks the recessive phenotypically but does not destroy it — the recessive reappears in F₂.",
      "Law of segregation: the two alleles separate cleanly during gamete formation — every gamete carries ONE allele, which is why recessive traits skip generations.",
      "Law of independent assortment: allele pairs for different characters segregate independently — valid only for genes on DIFFERENT chromosomes or far apart on the same one.",
    ],
    examShortTricks: [
      "Recognise test crosses: any 1:1 (monohybrid) or 1:1:1:1 (dihybrid) ratio means an unknown was crossed with the recessive — ratio identifies the cross type.",
      "For dihybrid phenotype probabilities, multiply independent monohybrid probabilities: P(tall AND round) = 3/4 × 3/4 = 9/16.",
    ],
    importantStatements: [
      "Mendel's law of segregation states that allele pairs separate during gamete formation and unite randomly at fertilisation.",
      "The law of independent assortment applies to gene pairs located on different chromosomes, each pair segregating independently of the others.",
    ],
  },
  "class-12/biology/heredity-evolution/02-incomplete-codominance": {
    formulas: [
      "Incomplete dominance: F₂ phenotypic ratio 1:2:1 (red : pink : white in snapdragon) — genotype and phenotype ratios identical",
      "Codominance: F₂ 1:2:1 with BOTH alleles expressed (AB blood group; roan cattle)",
      "Multiple alleles: ABO system — I^A, I^B codominant, i recessive; six genotypes, four phenotypes",
    ],
    examples: [
      "Example: snapdragon red (RR) × white (rr) gives pink F₁; selfing gives 1 red : 2 pink : 1 white — pink is a BLEND (incomplete), not a mix of patches.",
      "Example: AB blood shows BOTH A and B antigens on every cell (codominant); Bombay phenotype (hh) masks ABO entirely — epistasis exception.",
    ],
    importantConcepts: [
      "Incomplete dominance vs codominance: blending produces an INTERMEDIATE (pink); codominance shows BOTH products simultaneously (AB antigens) — the distinction is about what the heterozygote looks like.",
      "Multiple alleles exist in the POPULATION (ABO has three) but any individual carries at most two — population-level variation vs individual genotype.",
    ],
    examShortTricks: [
      "A 1:2:1 phenotypic ratio signals either incomplete dominance or codominance — decide by whether the heterozygote is intermediate or dual-expressing.",
      "Blood-group cross problems: list parental genotypes first (e.g. AB × O → 1/2 A, 1/2 B, never AB or O children).",
    ],
    importantStatements: [
      "In incomplete dominance the heterozygote shows a phenotype intermediate between the two homozygotes, so phenotypic and genotypic ratios coincide.",
      "In codominance both alleles of a gene are fully expressed in the heterozygote, as in the A and B antigens of the AB blood group.",
    ],
  },
  "class-12/biology/heredity-evolution/03-linkage-crossing-over": {
    formulas: [
      "Recombination frequency = (recombinants / total offspring) × 100%; 1 map unit (centimorgan) = 1% recombination",
      "Testcross with linked genes gives parent-rich ratios (e.g. 8:1:1:8 instead of 1:1:1:1)",
      "Map distance order: genes farther apart recombine more; maximum observable ≈ 50% (independent assortment limit)",
    ],
    examples: [
      "Example: Drosophila yellow-body and white-eye genes recombine ~1.5% — they sit nearly together on the X chromosome; Bateson–Punnett's sweet-pea data deviated from 9:3:3:1 the same way.",
      "Example: three-point testcross order: the double-crossover class is the SMALLEST; comparing it with parentals places the middle gene.",
    ],
    importantConcepts: [
      "Linkage keeps parental combinations together; crossing over during pachytene swaps segments between nonsister chromatids — the balance decides the ratio.",
      "Recombination frequency is a DISTANCE measure: genes 50 cM apart assort independently; closer genes show parent-heavy testcross ratios.",
    ],
    examShortTricks: [
      "Identify recombinants by comparing to the PARENTAL phenotypes — the two least-frequent classes are usually the crossovers.",
      "Gene-order problems: largest pair-sum distance = ends; subtract to find the middle gene's position.",
    ],
    importantStatements: [
      "Linked genes tend to be inherited together because they reside on the same chromosome, but crossing over between them generates recombinant gametes.",
      "The frequency of recombination between two genes is proportional to the map distance separating them.",
    ],
  },
  "class-12/biology/heredity-evolution/04-sex-determination": {
    formulas: [
      "XX–XY system (humans): father's sperm (X or Y) decides sex — 50:50 expectation",
      "Humans: 23 pairs; sex determined by SRY gene on Y; ZW system (birds): female is heterogametic (ZW)",
      "Sex-linked inheritance: X-linked recessive shows criss-cross pattern (father→daughter, mother→son)",
    ],
    examples: [
      "Example: colour-blind mother (X^c X^c) × normal father (X^Y) → all daughters carriers (X^c X), all sons colour-blind (X^c Y) — the classic criss-cross.",
      "Example: haemophilia pedigree: affected males descend from CARRIER mothers through unaffected sires — queen Victoria's descendants spread it across European royalty.",
    ],
    importantConcepts: [
      "Sex determination mechanisms vary: XX–XY (humans), ZW (birds, female heterogametic), XO (some insects), haplo-diploid (bees — fertilisation decides female).",
      "X-linked recessive traits appear far more in males (hemizygous — one X only); females need both X's affected, so carriers bridge generations.",
    ],
    examShortTricks: [
      "Pedigree sex-linked test: affected MALE with affected SON (via unaffected mother) suggests X-linked recessive; male-to-male transmission rules OUT X-linkage.",
      "Always write sex chromosomes in gametes for these problems — omitting them causes the common '50% affected' error.",
    ],
    importantStatements: [
      "In humans the sex of the child is determined by the sex chromosome carried by the father's sperm.",
      "X-linked recessive traits such as colour blindness and haemophilia appear predominantly in males and pass from carrier mothers to sons.",
    ],
  },
  "class-12/biology/heredity-evolution/05-molecular-basis-inheritance": {
    formulas: [
      "Central dogma: DNA →(transcription) RNA →(translation) protein; retroviruses add RNA → DNA (reverse transcriptase)",
      "Replication: semi-conservative (Meselson–Stahl), 5'→3' synthesis, leading strand continuous, lagging in Okazaki fragments",
      "Genetic code: triplet, degenerate (64 codons/20 amino acids), universal, non-overlapping; AUG = start/met, UAA/UAG/UGA = stop",
    ],
    examples: [
      "Example: transcription unit — promoter → structural gene → terminator; RNA polymerase binds the promoter, TATA box positions it.",
      "Example: translation — ribosome reads mRNA 5'→3', tRNA anticodons match codons, peptide bond forms on the large subunit; initiation at AUG.",
    ],
    importantConcepts: [
      "Semi-conservative replication: each daughter duplex keeps one parental strand — Meselson–Stahl proved it with ¹⁵N/¹⁴N density shifts after one and two generations.",
      "The genetic code's degeneracy (wobble) protects against point mutations at the third position — synonymous codons often change nothing.",
    ],
    examShortTricks: [
      "Meselson–Stahl interpretation: after one generation ALL DNA is hybrid density (rules out conservative); after two, half light + half hybrid (confirms semi-conservative).",
      "Codon problems: write mRNA from DNA template strand (complementary, T→U) before translating — reading the coding strand directly is the classic error.",
    ],
    importantStatements: [
      "DNA replication is semi-conservative: each new double helix conserves one parental strand and synthesises one complementary strand.",
      "The flow of genetic information proceeds from DNA to RNA to protein, with the genetic code specifying each amino acid as a nucleotide triplet.",
    ],
  },
  "class-12/biology/heredity-evolution/06-human-genome-project": {
    formulas: [
      "HGP scale: 3 × 10⁹ base pairs, ~20,000–25,000 genes (fewer than expected), completed 2003",
      "Methods: clone-by-clone (BAC contigs) + shotgun sequencing; Sanger chain-termination reads 500–800 bp fragments assembled by overlaps",
      "Findings: < 2% codes for proteins; repeat sequences (SNUs, microsatellites) > 50%; all humans 99.9% identical",
    ],
    examples: [
      "Example: Sanger sequencing: ddNTPs terminate chains at specific bases; four-lane gel reads the sequence — automated capillary versions made the HGP feasible.",
      "Example: bioinformatics payoff: BLAST searching new disease genes against the reference genome finds homologues in hours instead of years.",
    ],
    importantConcepts: [
      "HGP goals beyond sequencing: identify all genes, store data in databases, address ethical-legal-social issues (ELSI) — privacy of genetic information was a funded work package.",
      "The gene count surprise (~25k, similar to rice) shows organism complexity comes from REGULATION and protein modification, not gene number.",
    ],
    examShortTricks: [
      "Memorise the headline numbers: 3 billion bp, ~25,000 genes, 13-year project (1990–2003), 1.4% difference from chimpanzee.",
      "ELSI questions: insurance/employment discrimination, privacy of genetic data — name one concrete concern for the discussion mark.",
    ],
    importantStatements: [
      "The Human Genome Project determined the complete nucleotide sequence of the human genome and identified the location of all its genes.",
      "Only a small fraction of the human genome encodes proteins; most consists of repetitive and regulatory sequences.",
    ],
  },
  "class-12/biology/heredity-evolution/07-evolution-evidence": {
    formulas: [
      "Homologous organs: same structure, different function (forelimbs of human, whale, bat, cat — pentadactyl plan)",
      "Analogous organs: different structure, same function (wings of bat and insect; eyes of octopus and human) — convergent evolution",
      "Embryological evidence: Haeckel's observation of gill-slits and tail in vertebrate embryos",
    ],
    examples: [
      "Example: bat wing and whale flipper share the same bone layout (humerus-radius-carpals) adapted to flight vs swimming — homology proves common descent.",
      "Example: marsupial vs placental mice/tasmanian wolf — similar forms evolved independently on separated continents (convergent evolution via analogy).",
    ],
    importantConcepts: [
      "Palaeontology: fossil age by strata (older deeper) and radioisotope dating; missing links like Archaeopteryx (reptile scales + feathers) bridge groups.",
      "Biogeography: Darwin's finches (13 species, one ancestor, different beaks) and Galapagos tortoises — isolation plus adaptation generate diversity.",
    ],
    examShortTricks: [
      "Homology vs analogy in one test: same STRUCTURE = homologous (common ancestor); same FUNCTION = analogous (convergent) — structure/function, not appearance.",
      "Connect each evidence type to a named example — palaeontology → Archaeopteryx; embryology → gill clefts; biogeography → Darwin's finches.",
    ],
    importantStatements: [
      "Homologous structures share a common anatomical plan modified for different functions, evidencing descent from a common ancestor.",
      "Analogous structures perform similar functions but arise from different developmental origins, evidencing convergent evolution.",
    ],
  },
  "class-12/biology/heredity-evolution/08-hardy-weinberg": {
    formulas: [
      "p + q = 1 (allele frequencies); p² + 2pq + q² = 1 (genotype frequencies)",
      "p² = homozygous dominant, 2pq = heterozygote, q² = homozygous recessive",
      "Five conditions for equilibrium: no mutation, no selection, random mating, infinite population, no migration",
    ],
    examples: [
      "Example: 16% of a population shows a recessive trait: q² = 0.16 → q = 0.4, p = 0.6, carriers 2pq = 0.48 — nearly half the population hides the allele.",
      "Example: PKU incidence 1/10,000 → q² = 0.0001 → q = 0.01 → carriers 2(0.99)(0.01) ≈ 2% — rare diseases hide common carriers.",
    ],
    importantConcepts: [
      "Allele frequency p is the fraction of all alleles that are dominant; genotype frequencies p², 2pq, q² follow from random combination of gametes — a binomial, not a biological, result.",
      "Hardy–Weinberg is the NULL MODEL of evolution: a population matching its predictions is NOT evolving; deviation from p²:2pq:q² measures the evolutionary forces at work.",
    ],
    examShortTricks: [
      "Given phenotype frequency of the recessive, take its square root to get q — then everything else follows from the two equations.",
      "Five violations to name for 'why do populations evolve?': mutation, selection, drift, migration, non-random mating — list them in one line each.",
    ],
    importantStatements: [
      "The Hardy–Weinberg principle states that allele and genotype frequencies remain constant across generations in a large randomly mating population free of evolutionary forces.",
      "Disturbance of Hardy–Weinberg equilibrium by natural selection, mutation, migration or drift is the mechanism of evolutionary change.",
    ],
  },
  "class-12/biology/human-health-diseases/01-pathogens-diseases": {
    formulas: [
      "Typhoid: Salmonella typhi (bacterium), faecal-oral, Widal test; Malaria: Plasmodium via female Anopheles",
      "AIDS: HIV (retrovirus) attacks helper T cells, diagnosed by ELISA; Cancer: uncontrolled mitosis, metastasis",
      "Common cold: Rhinovirus; Ringworm: fungi (Microsporum); Ascariasis/elephantiasis: helminths",
    ],
    examples: [
      "Example: malaria cycle — sporozoites injected → liver schizogony → merozoites invade RBCs → release causes fever paroxysms every 48 h (P. vivax).",
      "Example: HIV progression: acute → latent (years, virus replicating) → AIDS when CD4 count falls below 200/mm³; transmission by body fluids, NOT casual contact.",
    ],
    importantConcepts: [
      "Pathogen taxonomy drives symptom and treatment: bacteria respond to antibiotics; viruses need antivirals/vaccines; protozoan and helminth drugs differ again — never prescribe penicillin for flu.",
      "Vector-borne diseases need vector control (mosquito nets, larvicide) alongside drug treatment — two-pronged public health.",
    ],
    examShortTricks: [
      "Match disease → pathogen → vector/portal in a three-column table; NEB questions sample any two columns.",
      "Malaria species fevers: P. vivax 48 h tertian, P. malariae 72 h quartan — the periodicity identifies the species.",
    ],
    importantStatements: [
      "Communicable diseases are caused by pathogens — bacteria, viruses, fungi, protozoa or helminths — transmitted through air, water, food or vectors.",
      "AIDS results from progressive destruction of helper T lymphocytes by HIV, leaving the body defenceless against opportunistic infections.",
    ],
  },
  "class-12/biology/human-health-diseases/02-immune-system": {
    formulas: [
      "Innate (nonspecific: skin, mucus, phagocytes, complement) vs acquired (specific, memory)",
      "Humoral: B cells → plasma cells → antibodies (IgG, IgA, IgM, IgE, IgD); Cell-mediated: T cells (helper CD4, killer CD8)",
      "Antibody structure: Y-shaped, 2 heavy + 2 light chains, antigen-binding sites at tips",
    ],
    examples: [
      "Example: primary vs secondary response — first exposure: slow IgM then IgG; second exposure: rapid, massive IgG (memory B cells) — the basis of vaccination.",
      "Example: MHC presentation: infected cells display peptide on MHC-I for CD8 killers; APCs use MHC-II for CD4 helpers — two presentation routes, two cell armies.",
    ],
    importantConcepts: [
      "Clonal selection: antigen picks the pre-existing lymphocyte with the matching receptor; that clone expands — 'selection', not 'instruction', explains immunity's specificity.",
      "Active (own antibodies, long-lasting) vs passive (borrowed, e.g. maternal IgG through placenta, antiserum — immediate but temporary) immunity.",
    ],
    examShortTricks: [
      "Antibody-class matching: IgG crosses placenta; IgA in secretions (milk); IgE in allergy; IgM first-response (pentamer) — four anchors.",
      "B vs T in one line: B makes antibodies (humoral, extracellular pathogens); T kills infected cells (cell-mediated, intracellular).",
    ],
    importantStatements: [
      "The immune system combines nonspecific innate barriers with specific acquired responses mediated by lymphocytes and antibodies.",
      "Memory lymphocytes formed during a primary response provide accelerated and stronger protection on re-exposure.",
    ],
  },
  "class-12/biology/human-health-diseases/03-vaccination": {
    formulas: [
      "Vaccine types: live attenuated (BCG, MMR), killed/inactivated (rabies), toxoid (tetanus), subunit/recombinant (Hepatitis B surface antigen)",
      "Herd immunity threshold: when a sufficient fraction is immune, epidemics cannot sustain — protection extends to the unvaccinated",
      "Cold chain: 2–8 °C for most live vaccines (OPV below freezing)",
    ],
    examples: [
      "Example: BCG contains live attenuated Mycobacterium bovis — gives a cellular response (Mantoux-positive) protecting against severe childhood TB.",
      "Example: Hepatitis B vaccine is a recombinant surface-antigen protein made in yeast — no live organism, safe even for immunocompromised.",
    ],
    importantConcepts: [
      "Vaccination creates ACTIVE artificial immunity: exposure to a harmless antigen form primes memory cells without causing disease — Edward Jenner's cowpox (vacca = cow) named the field.",
      "Passive immunisation (antivenom, tetanus immunoglobulin) gives ready-made antibodies for emergencies — immediate protection, no memory.",
    ],
    examShortTricks: [
      "Classify vaccines by type when asked 'which is live?': BCG, OPV, MMR live; DPT, rabies killed; HepB recombinant — three buckets.",
      "Active vs passive in one line: active = your own memory (slow, lasting); passive = borrowed antibodies (instant, temporary).",
    ],
    importantStatements: [
      "Vaccination immunises by exposing the immune system to antigenic material without causing the disease, generating memory lymphocytes.",
      "Herd immunity protects unvaccinated individuals when a sufficiently high proportion of the population is immune.",
    ],
  },
  "class-12/biology/human-health-diseases/04-allergy-autoimmune": {
    formulas: [
      "Allergy: allergen → IgE → mast-cell degranulation → histamine (vasodilation, itching, bronchoconstriction); treated with antihistamines/adrenaline",
      "Autoimmunity: loss of self-tolerance — rheumatoid arthritis (joints), insulin-dependent diabetes (β cells), Graves' disease (thyroid)",
      "Immunodeficiency: AIDS (HIV kills CD4 cells); congenital (SCID)",
    ],
    examples: [
      "Example: anaphylactic shock — bee sting in a sensitised person releases massive histamine; blood pressure collapses; adrenaline injector reverses it within minutes.",
      "Example: rheumatoid arthritis — antibodies attack the synovial membrane; joints swell symmetrically; it is inflammation turned against self.",
    ],
    importantConcepts: [
      "Allergy is misdirected immunity: harmless substances (pollen, dust) trigger the IgE pathway evolved for parasites — the hygiene hypothesis links modern cleanliness to rising allergy.",
      "Autoimmunity breaks self-tolerance: normally developing lymphocytes that bind self are deleted (clonal deletion) — failures leave self-attacking clones.",
    ],
    examShortTricks: [
      "Allergy mediators: IgE is the antibody, histamine the chemical, mast cell the source, antihistamine the drug — a four-element chain worth memorising.",
      "Autoimmune examples by organ: joints (RA), pancreas (type 1 diabetes), thyroid (Graves/Hashimoto) — organ-matching answers identification questions.",
    ],
    importantStatements: [
      "Allergic reactions result from IgE-mediated degranulation of mast cells releasing histamine and other inflammatory mediators.",
      "Autoimmune diseases arise when the immune system loses tolerance and attacks the body's own tissues.",
    ],
  },
  "class-12/biology/microbes-welfare/01-microbes-household": {
    formulas: [
      "Lactobacillus: milk → curd (lactic acid coagulates casein; also boosts vitamin B12)",
      "Fermentation ladder: milk → curd → cheese (propionibacteria make Swiss holes; Roquefort uses Penicillium roqueforti)",
      "Bread: Saccharomyces cerevisiae CO₂ leavens dough; toddy/idli/dosa use wild yeasts and bacteria",
    ],
    examples: [
      "Example: a little curd (inoculum) sours a litre of milk overnight — thousands of lactic acid bacteria multiply, dropping pH below 4.6 to precipitate casein.",
      "Example: Swiss cheese's eyes are CO₂ bubbles from Propionibacterium shermanii; its nutty flavour is propionic acid.",
    ],
    importantConcepts: [
      "Fermentation is anaerobic energy harvest: microbes convert sugars to acid/alcohol/CO₂, and the by-products preserve food (low pH inhibits spoilers) and create texture.",
      "Household fermentation relies on starter cultures — the inoculum idea (recycling yesterday's curd) is biotechnology at kitchen scale.",
    ],
    examShortTricks: [
      "Microbe-product pairs: Lactobacillus → curd; yeast → bread/beer; Propionibacterium → Swiss cheese; Penicillium → Roquefort — four pairs cover household and dairy questions.",
      "Explain curdling chemically: lactic acid lowers pH, casein precipitates — one sentence earns the mechanism mark.",
    ],
    importantStatements: [
      "Lactic acid bacteria convert lactose in milk to lactic acid, which coagulates casein to form curd and gives it acidity.",
      "Baker's and brewer's yeast ferment sugars to ethanol and carbon dioxide, the latter leavening dough.",
    ],
  },
  "class-12/biology/microbes-welfare/02-microbes-industrial": {
    formulas: [
      "Industrial fermentation stages: upstream (strain, media, sterilisation) → fermenter (bioreactor) → downstream (separation, purification)",
      "Products: penicillin (Penicillium notatum/chrysogenum), citric acid (Aspergillus niger), ethanol (yeast), statins (Monascus), biofertilisers (Rhizobium, Azotobacter)",
      "Antibiotic scale: penicillin produced in 100,000-litre fermenters; yield improved ~1000× by strain selection and mutation",
    ],
    examples: [
      "Example: penicillin discovery — Fleming's contaminated Staphylococcus plate showed a bacterial-free halo around the Penicillium colony; Florey/Chain scaled it during WWII.",
      "Example: biogas and biofuel microbes; Aspergillus niger citric acid goes into every soft drink — industrial microbes hide in daily products.",
    ],
    importantConcepts: [
      "Fermenter design controls aeration, pH and temperature — submerged aerobic fermentation differs from anaerobic brewing; the bioreactor is the factory's heart.",
      "Downstream processing often costs more than fermentation: filtration, solvent extraction, crystallisation and quality control turn broth into pharma-grade product.",
    ],
    examShortTricks: [
      "Three-stage answer frame (upstream, fermenter, downstream) fits every industrial-microbiology question — name one operation in each.",
      "Strain improvement by mutation/selection is why antibiotic yields rose from mg/L to g/L — quote it for the 'how is production increased?' question.",
    ],
    importantStatements: [
      "Industrial microbial products are manufactured in bioreactors where temperature, pH, aeration and nutrition are controlled for maximal yield.",
      "Antibiotics such as penicillin are secondary metabolites produced by moulds during the stationary phase of growth.",
    ],
  },
  "class-12/biology/microbes-welfare/03-bioremediation-biogas": {
    formulas: [
      "Biogas: anaerobic digestion — hydrolysis → acidogenesis → acetogenesis → methanogenesis; product ~60% CH₄ + CO₂ + traces",
      "Biogas plant parts: digester (anaerobic) + floating-dome or fixed-dome gas holder; fed with dung/slurry",
      "Bioremediation: Pseudomonas putida (oil spills — 'superbug'),activated sludge treatment of sewage; BOD as pollution index",
    ],
    examples: [
      "Example: methanogens (Methanobacterium) in anaerobic sludge convert acetate/CO₂ + H₂ to CH₄ — cow-dung plants feed families and fertiliser slurry comes out the other end.",
      "Example: sewage treatment: primary (physical settling) → secondary (aerobic flocs, activated sludge) → anaerobic sludge digestion makes the plant self-powered in biogas.",
    ],
    importantConcepts: [
      "Biogas turns waste into dual value: fuel (CH₄) and fertiliser (spent slurry) — the closed-loop argument makes it Nepal-relevant rural technology.",
      "BOD (biochemical oxygen demand) measures organic pollution: higher BOD = more microbes = dirtier water; treatment aims to cut BOD before discharge.",
    ],
    examShortTricks: [
      "Biogas composition: ~60% methane, 25–35% CO₂, traces H₂S — quote the methane percentage.",
      "STP stages: primary physical, secondary biological (aeration + flocs), sludge digester — three stages, one mark each.",
    ],
    importantStatements: [
      "Biogas is produced by anaerobic methanogenic bacteria from organic wastes, yielding a methane-rich fuel and nutrient-rich slurry.",
      "Bioremediation uses microbes to degrade pollutants such as hydrocarbons and sewage organics into harmless products.",
    ],
  },
  "class-12/biology/organisms-environment-12/01-adaptations-organisms": {
    formulas: [
      "Habitat vs niche: address (where) vs profession (role + tolerances); Gause's competitive exclusion — two species, one niche, one survives",
      "Adaptations: desert (thick skin, concentrated urine, nocturnal in kangaroo rat), altitude (more RBCs, higher haemoglobin in Andean/Tibetan humans), aquatic (air bladders in Nostoc? — hydrophytes have aerenchyma)",
    ],
    examples: [
      "Example: kangaroo rat never drinks — metabolic water from fat oxidation plus nasal counter-current cooling; extreme desert adaptation.",
      "Example: deep-sea fishes have pressure-tolerant enzymes and no swim bladder vs abyssal pressures of 400 atm.",
    ],
    importantConcepts: [
      "Adaptation is any heritable trait increasing fitness in the habitat — morphological (shape), physiological (biochemistry), behavioural (timing) — three classes.",
      "Niche overlap drives competition; the competitive exclusion principle predicts local extinction of the inferior competitor — why niches partition.",
    ],
    examShortTricks: [
      "Answer adaptation questions by class: one morphological, one physiological, one behavioural example — structured answers score uniformly.",
      "Habitat vs niche in one line: address vs profession — memorable and marks-earning.",
    ],
    importantStatements: [
      "Adaptations are heritable characteristics that increase an organism's ability to survive and reproduce in its habitat.",
      "Two species cannot occupy the same niche in the same habitat indefinitely — the competitive exclusion principle.",
    ],
  },
  "class-12/biology/organisms-environment-12/02-population-ecology": {
    formulas: [
      "Growth: exponential dN/dt = rN (J-curve); logistic dN/dt = rN(K − N)/K (S-curve) with carrying capacity K",
      "Population attributes: natality, mortality, immigration, emigration; density N = (natality + immigration) − (mortality + emigration)",
      "r-strategists (many small offspring, no care, unstable habitats) vs K-strategists (few large, parental care, stable habitats)",
    ],
    examples: [
      "Example: reindeer introduced to St. Matthew Island overshot K and crashed — real-world J-curve followed by overshoot-and-collapse.",
      "Example: logistic curve inflection at K/2 = maximum sustainable yield — fisheries quota theory.",
    ],
    importantConcepts: [
      "Carrying capacity K is set by the scarcest resource (Liebig's minimum idea applied to populations) — food, space, water whichever runs out first.",
      "Exponential growth assumes unlimited resources; logistic growth adds the (K − N)/K brake — the fraction of unused capacity slows growth as N → K.",
    ],
    examShortTricks: [
      "Growth-curve identification: J = unrestricted, S = resource-limited — sketch both and label K for instant marks.",
      "Age-pyramid reading: broad base = growing, uniform = stable, narrow base = declining — three shapes, three states.",
    ],
    importantStatements: [
      "Exponential growth occurs when resources are unlimited, producing a J-shaped curve of population increase.",
      "Logistic growth slows as the population approaches the carrying capacity, producing an S-shaped curve.",
    ],
  },
  "class-12/biology/organisms-environment-12/03-ecosystem-function": {
    formulas: [
      "Energy flow: 10% law — only ~10% of energy transfers to the next trophic level; food chains limited to 4–5 levels",
      "Productivity: GPP − R = NPP (net primary productivity available to consumers); standing crop = biomass at a time",
      "Pyramids: energy always upright; biomass and number pyramids can invert (parasitic food chain, marine phytoplankton)",
    ],
    examples: [
      "Example: 10,000 J of plant → 1,000 J herbivore → 100 J carnivore → 10 J top carnivore — the 10% ladder explains why top predators are rare.",
      "Example: inverted pyramid of numbers: one tree hosts thousands of insects — number pyramids invert, energy pyramids never do.",
    ],
    importantConcepts: [
      "Energy flows UNIDIRECTIONALLY (sun → producers → consumers → heat) and does not cycle; nutrients CYCLE — the flow/cycle contrast is the core ecosystem idea.",
      "Decomposers close the loop: detritus → saprophytes → mineral nutrients back to producers — without them the ecosystem halts.",
    ],
    examShortTricks: [
      "10% law numericals: multiply or divide by ten per trophic level — chain arithmetic questions resolve in one line each.",
      "Pyramid questions: energy upright ALWAYS (thermodynamics); number/biomass can invert — name one example of each inversion.",
    ],
    importantStatements: [
      "Energy in an ecosystem flows unidirectionally from producers through successive trophic levels, dissipating as heat in accordance with the laws of thermodynamics.",
      "Net primary productivity is gross primary productivity minus respiration and represents the energy available to heterotrophs.",
    ],
  },
  "class-12/biology/organisms-environment-12/04-nutrient-cycling": {
    formulas: [
      "Carbon cycle: photosynthesis vs respiration/combustion; carbon sinks — ocean (~40× atmospheric CO₂ as bicarbonate), fossil fuels, carbonates",
      "Nitrogen cycle: N₂ fixation (Rhizobium, Azotobacter, lightning) → nitrification (Nitrosomonas NH₄⁺→NO₂⁻, Nitrobacter NO₂⁻→NO₃⁻) → assimilation → denitrification (Pseudomonas)",
      "Phosphorus cycle: sedimentary (no gas phase) — rocks → soil → organisms → detritus → back; slowest of the cycles",
    ],
    examples: [
      "Example: legume root nodules — Rhizobium fixes ~100–300 kg N/ha/year symbiotically, the biological basis of crop rotation.",
      "Example: ocean sink: CO₂ + H₂O → H₂CO₃ → HCO₃⁻ — the bicarbonate buffer stores far more carbon than the atmosphere.",
    ],
    importantConcepts: [
      "Carbon and nitrogen are gaseous cycles (atmosphere as reservoir); phosphorus is sedimentary (rocks as reservoir) — reservoir type dictates cycle speed.",
      "Human interference: fossil-fuel burning overloads the carbon cycle; fertiliser runoff overloads nitrogen (eutrophication) — cycles have finite processing capacity.",
    ],
    examShortTricks: [
      "Nitrogen-cycle bacteria matching: fixation (Rhizobium/Azotobacter/Cyanobacteria), nitrification (Nitrosomonas/Nitrobacter), denitrification (Pseudomonas) — three pairs, three marks.",
      "Phosphorus questions: no gaseous phase — that single fact answers 'why is P slower/rainfall-poor?' questions.",
    ],
    importantStatements: [
      "Nutrient cycles move elements between biotic and abiotic reservoirs; gaseous cycles (carbon, nitrogen) are faster than sedimentary cycles (phosphorus, sulphur).",
      "Biological nitrogen fixation converts atmospheric N₂ to ammonia through nitrogen-fixing bacteria, free-living or symbiotic.",
    ],
  },
  "class-12/biology/organisms-and-environment/04-ecological-succession": {
    examShortTricks: [
      "Succession sequence: pioneer → seral stages → climax; hydrarch (water→forest) vs xerarch (rock→forest) both end in the mesic climax — directions differ, destination same.",
      "Name pioneer examples: lichens on rock (xerarch), phytoplankton in water (hydrarch) — one example each anchors the answer.",
    ],
  },
  "class-12/biology/organisms-and-environment/04-ecological-succession": {
    examShortTricks: [
      "Succession sequence: pioneer → seral stages → climax; hydrarch (water→forest) vs xerarch (rock→forest) both converge on the mesic climax — directions differ, destination same.",
      "Pioneer examples: lichens on bare rock (xerarch), phytoplankton in open water (hydrarch) — quote one for the diagram mark.",
    ],
  },
  "class-12/biology/strategies-for-food-production/02-single-cell-protein-scp": {
    examShortTricks: [
      "SCP definition: protein from microbial biomass (Spirulina, Methylophilus methylotrophus) — 250 g microbe ≈ protein of 250 g steak after growth on waste.",
      "SCP advantages: rapid growth (doubling hours vs months), uses waste substrates, no land pressure; concerns: nucleic acid content and consumer acceptance — two-sided answer.",
    ],
  },
};

export const ALIASES = {};
