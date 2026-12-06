// Authored NEB-style fill content — Class 12 biology, part 3 (heredity and evolution, 8 topics).
module.exports = {
"content/notes/concepts/class-12/biology/heredity-and-evolution/01-mendel-s-laws-of-inheritance-monohybrid-and-dihybrid-cross.html": {
intro:"<strong>Mendel's laws</strong> — dominance, segregation and independent assortment — are the founding rules of genetics, derived from pea crosses that produced the 3:1 and 9:3:3:1 ratios NEB has examined for decades. The topic matters because every later genetics topic (linkage, blood groups, sex linkage) is defined as an exception to or extension of these laws, and NEB asks \"state the laws with monohybrid and dihybrid ratios\" as a fixture long question. The Nepal hook is statistical: a farmer selecting seed is unknowingly running Mendel's test cross when the trait is visible. This note moves the laws → monohybrid cross → dihybrid cross → test cross → why Mendel succeeded, and by the end you should be able to draw both Punnett grids and name each ratio with its law.",
lead:"Master the two grids — 2×2 monohybrid, 4×4 dihybrid — before the laws' names, because the ratios are the evidence and the laws are their explanation.",
t1rows:[
["Law of dominance","In a pair of contrasting alleles, one (dominant) expresses fully in the heterozygote while the other stays hidden","Law 1, 2–3 marks","Tt pea is tall, not intermediate"],
["Law of segregation","Allele pairs separate cleanly during gamete formation; each gamete carries one allele — no contamination","Law 2, 3 marks","Tt produces T and t gametes in equal numbers"],
["Law of independent assortment","Allele pairs of different traits assort freely into gametes when genes are on different chromosomes","Law 3, 3 marks","Round-yellow × wrinkled-green gives four gamete types RY, Ry, rY, ry"],
["Monohybrid cross","TT × tt → all Tt (tall) F₁; selfing gives 3 tall : 1 dwarf in F₂; genotypes 1 TT : 2 Tt : 1 tt","The 2×2 grid, 4–5 marks","F₂ ratio 3:1 phenotypic, 1:2:1 genotypic"],
["Dihybrid cross","RrYy × RrYy → F₂ 9 round-yellow : 3 round-green : 3 wrinkled-yellow : 1 wrinkled-green","The 4×4 grid, 5–6 marks","9:3:3:1 proves independent assortment"],
["Test cross","Heterozygote × homozygous recessive; 1:1 (mono) or 1:1:1:1 (di) reveals the unknown genotype","Definition + use, 3–4 marks","The most useful cross in practical genetics"]
],
t2rows:[
["Phenotype vs genotype","Phenotype is what is seen; genotype is the allele pair carried — F₂ tall plants are 1/3 TT and 2/3 Tt, identical to the eye and different to the breeder","The foundational contrast, 3 marks","Only the test cross separates the two tall classes"],
["Dominance vs incomplete dominance","Complete dominance hides the recessive allele's phenotype entirely; incomplete dominance shows an intermediate (pink snapdragon)","Contrast with the next chapter","Pea height vs 4-o'clock flower colour"],
["Monohybrid vs dihybrid ratio","3:1 tracks one trait pair through dominance+segregation; 9:3:3:1 tracks two independent pairs","Ratio contrast, 3 marks","9:3:3:1 = (3:1)² — the arithmetic of independence"],
["Segregation vs independent assortment","Segregation splits one allele pair; assortment free-mixes different pairs — meiosis I does both at once","Mechanism contrast","Anaphase I separates homologues (segregation) and randomises pole attachment (assortment)"],
["Test cross vs back cross","Test cross uses a recessive partner to reveal genotype; back cross returns to a parent line to secure a trait in breeding","Definition distinction","Both used by breeders for different purposes"]
],
t3rows:[
["Three laws stated","Dominance, segregation, independent assortment — one line each","3–4 marks"],
["Monohybrid cross and ratios","P, F₁, F₂ with 3:1 and 1:2:1","4–5 marks, grid expected"],
["Dihybrid cross and 9:3:3:1","4×4 grid with phenotype classes","5–6 marks"],
["Test cross","Definition, ratios, purpose","3–4 marks"],
["Why Mendel succeeded","Pure lines, discrete traits, large numbers, counting","3 marks"],
["Deviations preview","Linkage and incomplete dominance bend the ratios","Bridge mark to later chapters"]
],
tableNote:"Tables 1–2 attach each law to its ratio and each ratio to its grid; Table 3 is the marks map — the two grids together carry half the question.",
figs:"Fig. 1 (D1) is the monohybrid Punnett grid with P, F₁, F₂ labelled and both ratios written beside it. Fig. 2 (D2) is the 4×4 dihybrid grid showing the four phenotype classes in their 9:3:3:1 blocks. The external plate (D3) shows Mendel's seven pea traits; the comparison figure (D4) contrasts test-cross outcomes for homozygous vs heterozygous parents.",
examplesLead:"Six worked angles, each with the reasoning an examiner rewards:",
examples:[
["<strong>Run the monohybrid fully.</strong> TT × tt → all Tt; Tt × Tt → gametes T/t each → F₂ grid: 1 TT, 2 Tt, 1 tt → 3 tall : 1 dwarf. Write the gametes before the grid — order is marked."].join(""),
["<strong>Explain the hidden recessive.</strong> F₁ tall × tall still produced dwarfs, proving the dwarf factor was neither lost nor blended — the historical logic that defeated blending inheritance."].join(""),
["<strong>Derive 9:3:3:1 algebraically.</strong> (3 round : 1 wrinkled) × (3 yellow : 1 green) = 9 RY : 3 Ry : 3 rY : 1 ry — the dihybrid ratio is two monohybrid ratios multiplied."].join(""),
["<strong>Use the test cross diagnostically.</strong> Unknown tall pea × dwarf → all tall offspring means TT parent; any dwarf offspring means Tt parent — one cross answers the question breeding cannot see."].join(""),
["<strong>Predict a dihybrid test cross.</strong> RrYy × rryy → 1:1:1:1 — equal phenotypic classes prove four equal gamete types, the operational meaning of independent assortment."].join(""),
["<strong>Nepal application.</strong> Rice breeders crossing aromatic with high-yield lines expect a 9:3:3:1 F₂ when the traits are unlinked — the ratio tells them how many plants to raise before selecting."].join("")
],
termsLead:"Definitions below are written to be quoted directly in NEB answers — law, statement, then the ratio that evidences it:",
exam:"<strong>NEB map.</strong> Long questions ask \"State Mendel's laws and explain monohybrid/dihybrid crosses with ratios\" (2080, 2079, 2078, 2076 — a fixture). Short questions (2–3 marks) ask the test cross or one law. MCQs match ratios to crosses. <strong>Tricks:</strong> draw gametes along the grid edges first; a correct grid with wrong gamete labelling loses more marks than no grid.",
selfcheck:"<strong>Self-check.</strong> (1) Can you reproduce both grids from memory with ratios? (2) Can you explain why F₂ tall plants are not genetically identical? (3) Can you derive 9:3:3:1 as (3:1)²?",
},
"content/notes/concepts/class-12/biology/heredity-and-evolution/02-incomplete-dominance-and-codominance.html": {
intro:"<strong>Incomplete dominance</strong> blends the heterozygote (red × white snapdragon → pink), and <strong>codominance</strong> expresses both alleles fully and separately (AB blood group). Both preserve Mendel's genotypic 1:2:1 while changing the phenotypic ratio — phenotype becomes a readout of genotype. The topic matters because NEB asks the contrast explicitly — \"distinguish incomplete dominance from codominance with examples\" — and because ABO blood grouping is its medical application. This note moves both mechanisms → the F₂ ratios they produce → the ABO system → why neither breaks segregation, and by the end you should be able to predict offspring of any given cross.",
lead:"Hold the two definitions apart — blended appearance vs both-alleles-displayed — then let the ratios (1:2:1 phenotypic and genotypic) do the distinguishing for you.",
t1rows:[
["Incomplete dominance","The heterozygote shows an intermediate phenotype because one allele dose gives half expression","Definition, 3 marks","Snapdragon: RR red × WW white → RW pink"],
["F₂ in incomplete dominance","Selfing pink gives 1 red : 2 pink : 1 white — phenotypic ratio equals genotypic ratio","The signature ratio, 4 marks","Phenotype now reveals genotype directly"],
["Codominance","Both alleles express fully and separately in the heterozygote — no blending, both visible","Definition, 3 marks","IAIB gives both A and B antigens on red cells"],
["ABO blood groups","IA, IB codominant with each other; i recessive to both; six genotypes, four phenotypes","The system, 4–5 marks","Type AB = IAIB; type O = ii"],
["Multiple alleles context","ABO has three alleles in the population but only two in any individual — the multiple-allele example","Framing concept","Multiple alleles ≠ multiple genes"],
["Why segregation still holds","Alleles still separate into gametes cleanly; only expression changed — 1:2:1 genotypes persist in both patterns","The theoretical point, 3 marks","Neither pattern violates Mendel's second law"]
],
t2rows:[
["Incomplete dominance vs codominance","Intermediate blend (pink) vs both displayed (AB antigens) — dilution vs co-display","The central contrast, 4–5 marks","Snapdragon vs ABO"],
["Dominance vs incomplete dominance","Complete dominance masks the recessive (tall Tt); incomplete dominance halves its expression (pink)","Contrast with Mendel's peas","Phenotypic 3:1 becomes 1:2:1"],
["Codominance vs incomplete dominance at the molecular level","Codominance: two different functional products (A and B enzymes); incomplete dominance: one product at half dose","Mechanistic contrast","Enzyme products vs dose effect"],
["Multiple alleles vs multiple genes","Multiple alleles = alternatives at one locus (ABO); multiple genes = different loci acting on one trait (skin colour)","Concept contrast, 3 marks","ABO vs polygenic inheritance"],
["Phenotype reveals genotype — when","Only in incomplete dominance and codominance; under complete dominance the heterozygote is silent — which crosses let you see genotype without a test cross","Higher-order insight","Pink = Rr, no test cross needed"]
],
t3rows:[
["Incomplete dominance","Definition, snapdragon example, 1:2:1 ratio","4–5 marks with grid"],
["Codominance","Definition, AB blood example, no blending","3–4 marks"],
["F₂ ratio change","3:1 → 1:2:1 and why genotypes are unchanged","4 marks"],
["ABO system","Three alleles, four phenotypes, genotypes table","4–5 marks"],
["Multiple alleles","One locus, population-level alternatives","2–3 marks"],
["Mendel intact","Segregation unchanged; expression differs","3 marks, reasoning marked"]
],
tableNote:"Tables 1–2 fix each pattern with its example, ratio and molecular logic; Table 3 is the marks map — the ABO system is the medical half of the marks.",
figs:"Fig. 1 (D1) is the snapdragon cross: red × white → pink F₁ → F₂ 1 red : 2 pink : 1 white, with a Punnett grid. Fig. 2 (D2) is the ABO table: alleles IA, IB, i against genotypes and phenotypes with antigen sketches. The external plate (D3) shows transfusion compatibility; the comparison figure (D4) contrasts blended pink vs patchwork AB expression.",
examplesLead:"Six worked angles, each with the reasoning an examiner rewards:",
examples:[
["<strong>Run the snapdragon F₂.</strong> RW × RW → 1 RR : 2 RW : 1 rr → 1 red : 2 pink : 1 white — state that phenotypic and genotypic ratios now coincide."].join(""),
["<strong>Diagnose an unknown pink.</strong> Pink × red → 1 red : 1 pink proves the pink parent was heterozygous; under complete dominance such a readout is impossible without a test cross."].join(""),
["<strong>Explain AB's codominance precisely.</strong> IA and IB encode two different glycosyltransferases; both enzymes act on red-cell surfaces, so both antigens appear — co-display, not a blend."].join(""),
["<strong>Set up the transfusion table.</strong> O = universal donor (no A/B antigens); AB = universal recipient (no anti-A/anti-B antibodies) — antigen vs antibody reasoning, not memorisation."].join(""),
["<strong>Why is the heterozygote not a new allele?</strong> The pink plant carries the same two alleles as its parents; dose of expression, not gene novelty, produces the colour — a common trap."].join(""),
["<strong>Nepal application.</strong> Blood-bank typing in Nepali hospitals applies exactly this genetics: phenotype from agglutination, genotype inferred for paternity and rare-type matching."].join("")
],
termsLead:"Definitions below are written to be quoted directly in NEB answers — term, mechanism, then the example that proves it:",
exam:"<strong>NEB map.</strong> Long questions ask \"Distinguish incomplete dominance from codominance with examples\" and \"explain the ABO system\" (2079, 2077, 2075). Short questions (2–3 marks) ask the 1:2:1 ratio or define multiple alleles. MCQs pair examples with patterns. <strong>Tricks:</strong> for ABO answers, draw the genotype–phenotype table — the six-genotype list is the most-dropped mark.",
selfcheck:"<strong>Self-check.</strong> (1) Can you write both definitions with one example each? (2) Can you predict pink × white and pink × red outcomes? (3) Can you explain why AB blood is codominant rather than blended?",
},
"content/notes/concepts/class-12/biology/heredity-and-evolution/03-linkage-and-crossing-over.html": {
intro:"<strong>Linkage</strong> is the tendency of genes on the same chromosome to inherit together, and <strong>crossing over</strong> is the exchange of segments between homologues during prophase I that partially breaks that linkage. The topic matters because it is the main exception to Mendel's independent assortment — a dihybrid with linked genes does not give 9:3:3:1 — and because crossover frequency became the ruler of chromosome maps. NEB asks \"what is linkage? explain crossing over and its significance\" as a full long question. This note moves the discovery → types of linkage → the crossing-over mechanism → recombination frequency and mapping → significance, and by the end you should be able to explain why low recombination means tight linkage.",
lead:"Keep the two forces in view — linkage pulls parental combinations together, crossing over pushes new ones out — and every ratio question becomes a balance of the two.",
t1rows:[
["Discovery — Bateson and Punnett, then Morgan","Sweet-pea ratios deviated from 9:3:3:1; Morgan's Drosophila experiments showed genes on one chromosome travel together","Historical frame, 2–3 marks","Morgan's work founded chromosome mapping"],
["Definition of linkage","Genes located on the same chromosome tend to be inherited together more often than independent assortment predicts","Definition, 3 marks","Parental combinations exceed recombinants in the progeny"],
["Types of linkage","Complete (no crossing over — male Drosophila) vs incomplete (crossing over occurs); also coupling (dominants together) vs repulsion (dominants apart)","Classification, 3–4 marks","Male Drosophila shows zero recombination"],
["Crossing over mechanism","In prophase I, synapsed homologues form chiasmata; nonsister chromatids exchange segments at corresponding points","Mechanism, 4–5 marks","Chiasma frequency varies along the chromosome"],
["Recombination frequency","RF = recombinants ÷ total offspring × 100%; 1% RF = 1 map unit (centimorgan); RF ranges from 0 (complete linkage) toward 50 (independent)","The formula, 4–5 marks","RF is proportional to physical distance (with exceptions)"],
["Chromosome mapping","Crossover percentages place genes in linear order — the map distance is additive over short intervals","Application, 3–4 marks","Sturtevant's first linkage map of six Drosophila genes"]
],
t2rows:[
["Linkage vs independent assortment","Same chromosome (linkage) vs different chromosomes (assortment); linked genes give excess parental combinations, unlinked give 9:3:3:1","The central contrast, 4–5 marks","A 9:3:3:1 that shifts toward parents signals linkage"],
["Complete vs incomplete linkage","Complete: no exchange, only parental types; incomplete: chiasmata create recombinants — the common case","Type contrast, 3 marks","Male Drosophila vs female Drosophila"],
["Coupling vs repulsion","Coupling: dominant alleles on one homologue (AB/ab); repulsion: split across homologues (Ab/aB) — same genes, different phase","Phase contrast, 3 marks","Phase determines which classes are parental"],
["Crossing over vs mutation","Crossing over recombines existing alleles without changing them; mutation creates new alleles — recombination vs novelty","Definition contrast","Crossing over shuffles; mutation invents"],
["Higher RF vs tighter linkage","Low RF = genes close together; high RF (approaching 50%) = far apart or on different chromosomes — RF is the distance measure","Quantitative reasoning","RF 5% means the genes are 5 map units apart"]
],
t3rows:[
["Discovery and definition","Bateson–Punnett deviation, Morgan's proof","3 marks"],
["Types of linkage","Complete/incomplete; coupling/repulsion","3–4 marks"],
["Crossing over mechanism","Prophase I, chiasmata, nonsister exchange","4–5 marks with diagram"],
["Recombination frequency","Formula, map units, 0–50% range","4–5 marks, formula required"],
["Chromosome mapping","Ordering genes from RF data","3–4 marks"],
["Significance","Variation, mapping, breeding, evolution","3 marks"]
],
tableNote:"Tables 1–2 convert each type and contrast into quotable rows and attach the RF formula to its meaning; Table 3 is the marks map — the mechanism and the formula together carry half the marks.",
figs:"Fig. 1 (D1) shows prophase I tetrad with one chiasma and the exchanged chromatid segments colour-marked. Fig. 2 (D2) plots recombination frequency against physical distance and against phenotype classes in a test cross (parental excess, recombinant deficit). The external plate (D3) shows Drosophila linkage groups; the comparison figure (D4) contrasts coupling and repulsion phases.",
examplesLead:"Six worked angles, each with the reasoning an examiner rewards:",
examples:[
["<strong>Diagnose linkage from a ratio.</strong> A test cross giving 42:8:8:42 instead of 1:1:1:1 shows excess parentals → the genes are linked, ~16% recombining — read the numbers before naming anything."].join(""),
["<strong>Compute map distance.</strong> 16 recombinants in 100 offspring → RF = 16% → the genes are 16 cM apart — the formula applied once, correctly."].join(""),
["<strong>Why do male Drosophila show complete linkage?</strong> No crossing over occurs in Drosophila males; all gametes carry parental combinations — the cleanest teaching example of zero RF."].join(""),
["<strong>Build a three-point map.</strong> Given pairwise RFs a–b = 5, b–c = 8, a–c = 12, order the genes b between a and c (5+8 ≈ 12) — additive logic places all three."].join(""),
["<strong>Why is RF capped at 50%?</strong> Beyond ~50 map units, multiple crossovers restore parental combinations as often as they create recombinants — the statistic saturates at independence."].join(""),
["<strong>Nepal application.</strong> Crop breeders use linked markers: a marker tightly linked to disease resistance lets seedlings be screened without waiting for infection — linkage as a breeding shortcut."].join("")
],
termsLead:"Definitions below are written to be quoted directly in NEB answers — term, mechanism, then the numeric meaning:",
exam:"<strong>NEB map.</strong> Long questions ask \"What is linkage? Explain crossing over and its significance\" (2080, 2078, 2075). Short questions (2–3 marks) define chiasma or recombination frequency. MCQs pair linkage types with organisms (male Drosophila — complete). <strong>Tricks:</strong> in numerical questions, compute RF before writing prose — the number anchors every following sentence.",
selfcheck:"<strong>Self-check.</strong> (1) Can you draw the chiasma exchange diagram? (2) Can you compute map distance from a test-cross count? (3) Can you explain why 9:3:3:1 failing indicates linkage?",
},
"content/notes/concepts/class-12/biology/heredity-and-evolution/04-sex-determination-and-sex-linked-disorders.html": {
intro:"<strong>Sex determination</strong> fixes an organism's sex genetically (XY in humans, ZW in birds, XO in some insects) or environmentally; <strong>sex-linked disorders</strong> are conditions caused by genes on the X chromosome, whose inheritance pattern — crisscross from carrier mother to son — differs from autosomal inheritance. The topic matters because the pedigree logic (haemophilia, colour blindness) is a guaranteed NEB item, and the chromosome mechanism explains the pattern. The Nepal hook: haemophilia carriers in family histories show exactly the carrier-mother → affected-son crisscross this chapter explains. This note moves determination systems → the human XY system → X-linkage → haemophilia and colour blindness → pedigree reasoning, and by the end you should be able to predict transmission in any pedigree.",
lead:"Fix the chromosome arithmetic first — eggs always carry X, sperm carry X or Y — because every pedigree prediction is that one asymmetry applied repeatedly.",
t1rows:[
["Genetic sex determination — XY","Female XX (homogametic), male XY (heterogametic); sex is set by the sperm (X or Y)","The human system, 3–4 marks","50:50 sex ratio follows directly"],
["Other systems","ZW (birds — female heterogametic), XO (some insects), haplodiploidy (bees — males from unfertilised eggs)","System contrast, 3 marks","In birds the hen determines the offspring's sex, not the cock"],
["Sex chromosomes vs autosomes","X and Y determine sex and carry sex-linked genes; the 22 autosome pairs carry the rest","Framing distinction","X is large and gene-rich; Y carries few genes (SRY among them)"],
["X-linked recessive inheritance","Affected gene on X; males (XY) affected with one copy, females need two — carrier mothers pass to sons","Pattern definition, 4–5 marks","Haemophilia A, red-green colour blindness, Duchenne MD"],
["Haemophilia","Factor VIII/IX deficiency → prolonged clotting; X-linked recessive, crisscross inheritance","Named disorder, 4 marks","Queen Victoria's descendants — the classic pedigree"],
["Colour blindness","Red-green defects from X-linked opsin gene variants; ~8% males vs ~0.5% females — the frequency gap is the evidence","Named disorder, 3–4 marks","Ishihara plates as the practical test"]
],
t2rows:[
["X-linked vs autosomal inheritance","Sex-linked traits show sex-biased frequencies and crisscross transmission; autosomal traits hit both sexes equally","The central contrast, 4 marks","A father passes an X trait to no sons and all carrier daughters"],
["Carrier vs affected female","Carrier (heterozygous, X^H X^h): clinically normal, transmits the allele; affected female needs both X's mutant — genotype decides phenotype","Definition contrast, 3 marks","Carrier mothers create affected sons"],
["Male vs female heterogamety","Humans/many animals: male XY; birds: female ZW — which sex is heterogametic differs by group","System contrast, 3 marks","Same logic, mirrored across groups"],
["Haemophilia vs colour blindness severity","Haemophilia is life-threatening (clotting failure); colour blindness is a sensory inconvenience — same inheritance pattern, different consequence","Disorder contrast","Pattern identical, phenotype different"],
["Genetic vs environmental sex determination","Some reptiles (crocodiles, turtles) set sex by incubation temperature — genetics is not universal","Broader contrast","Nepal-relevant for gharial conservation sex ratios"]
],
t3rows:[
["XY system and sex ratio","Eggs all X; sperm X or Y; 1:1 ratio","3–4 marks with diagram"],
["Other determination systems","ZW, XO, haplodiploid, environmental","3 marks"],
["X-linked recessive pattern","Male vulnerability, crisscross transmission","4–5 marks"],
["Haemophilia","Defect, inheritance, pedigree example","4 marks"],
["Colour blindness","Opsin genes, sex frequency gap","3–4 marks"],
["Pedigree analysis","Predict outcomes from carrier matings","Application, 3–4 marks"]
],
tableNote:"Tables 1–2 attach each system and disorder to its transmission rule; Table 3 is the marks map — the X-linked pattern and its two disorders carry the bulk.",
figs:"Fig. 1 (D1) is the XY cross showing eggs (all X) against sperm (X/Y) and the 1:1 sex ratio grid. Fig. 2 (D2) is the carrier-mother haemophilia pedigree: normal father, carrier mother → 50% affected sons, 50% carrier daughters. The external plate (D3) shows Ishihara test plates; the comparison figure (D4) contrasts X-linked and autosomal pedigrees.",
examplesLead:"Six worked angles, each with the reasoning an examiner rewards:",
examples:[
["<strong>Explain the 1:1 sex ratio.</strong> Every egg is X; half the sperm are X and half Y; fertilisation is random → 1:1 — the chromosome arithmetic is the whole answer."].join(""),
["<strong>Predict a carrier-mother family.</strong> X^H X^h mother × X^H Y father → daughters: ½ carrier; sons: ½ affected — write the gametes, then the grid, then the percentages."].join(""),
["<strong>Explain crisscross inheritance.</strong> An affected male passes his X to all daughters (carriers) and no sons — the trait crosses sexes each generation, hence \"crisscross\"."].join(""),
["<strong>Explain the male frequency gap.</strong> Males have one X, so a single recessive allele is expressed; females need both X's affected — the asymmetry produces ~8% vs ~0.5% in colour blindness."].join(""),
["<strong>Why is haemophilia dangerous in surgery?</strong> Factor deficiency prevents the clotting cascade; minor wounds bleed for days — the molecular defect is the clinical consequence."].join(""),
["<strong>Nepal application.</strong> Gharial sex determination in hatcheries is temperature-dependent, like crocodiles — environmental determination has practical conservation consequences in Nepal."].join("")
],
termsLead:"Definitions below are written to be quoted directly in NEB answers — term, mechanism, then the named disorder:",
exam:"<strong>NEB map.</strong> Long questions ask \"Explain sex determination and sex-linked inheritance with haemophilia/colour blindness\" (2080, 2079, 2077 — a fixture). Short questions (2–3 marks) ask the ZW system or define carrier. MCQs test crisscross transmission and frequency gaps. <strong>Tricks:</strong> always draw the sex-chromosome grid before predicting — percentages without the grid lose method marks.",
selfcheck:"<strong>Self-check.</strong> (1) Can you predict all four offspring classes from a carrier mother? (2) Can you explain crisscross inheritance in one sentence? (3) Can you state why males show sex-linked recessives far more often?",
},
"content/notes/concepts/class-12/biology/heredity-and-evolution/05-chromosome-theory-of-inheritance.html": {
intro:"The <strong>chromosome theory of inheritance</strong> — Sutton and Boveri (1902–03) — states that Mendelian factors (genes) are located on chromosomes and that chromosome behaviour in meiosis accounts for Mendel's laws. The topic matters because it is the bridge between Mendel's abstract ratios and cytology's visible structures: segregation is anaphase I, independent assortment is random pole attachment. NEB asks \"describe the chromosome theory and its evidence\" as a mid-length question, often combined with linkage. This note moves the theory's statement → Sutton–Boveri evidence → how each Mendelian law maps to meiosis → sex chromosomes' role, and by the end you should be able to map each law onto a meiotic stage.",
lead:"Think of the theory as a dictionary — every Mendelian word has a meiotic picture — and write your answer as that translation.",
t1rows:[
["Theory statement","Genes occupy specific loci on chromosomes; homologous chromosomes segregate in meiosis, carrying Mendelian factors apart","Statement, 3 marks","Sutton (grasshopper) and Boveri (sea urchin) 1902–03"],
["Evidence 1 — parallel behaviour","Chromosomes and Mendelian factors behave alike: pairs, segregation, independent combination, restoration in fertilisation","Parallel table, 4 marks","The factor-chromosome parallelism is the core argument"],
["Evidence 2 — sex chromosomes","X and Y correlate with sex inheritance exactly as a chromosomal basis predicts","Cytological proof","McClung's X-chromosome observation"],
["Evidence 3 — non-disjunction and exceptions","Fly experiments (Bridges): exceptional offspring came with exceptional chromosomes — the gene followed the chromosome","The clincher, 4 marks","Primary non-disjunction produced XXY and X0 flies matching phenotype"],
["Law of segregation, translated","Anaphase I separates homologues — each gamete receives one member of each pair","Law→stage mapping","Segregation is visible in anaphase I"],
["Law of independent assortment, translated","Random orientation of homologue pairs at metaphase I randomises which combination reaches each pole","Law→stage mapping","2ⁿ gamete combinations from n pairs"]
],
t2rows:[
["Chromosome theory vs Mendelian abstraction","Mendel gave rules without a mechanism; the theory supplied the physical basis — ratios became cytology","The conceptual bridge, 3–4 marks","Prediction confirmed by Bridges' exceptions"],
["Segregation vs independent assortment (meiotic basis)","Segregation = separation of homologous pair (anaphase I); assortment = random orientation of different pairs (metaphase I) — two events of the same division","Mechanistic contrast, 4 marks","One meiosis delivers both laws"],
["Autosomal vs sex-linked evidence","Autosomal genes follow pair segregation; X-linked genes follow the sex-chromosome pattern — both consistent with chromosomal location","Evidence classes","X-linkage confirmed the theory's predictions"],
["Gene vs chromosome","A chromosome carries many genes in linear order; a gene is one locus — the unit of transmission vs the vehicle","Scale distinction","Linkage arises from this many-genes-per-vehicle fact"],
["Mitosis vs meiosis for inheritance","Mitosis copies and divides identically (body growth); meiosis halves and recombines (gametes) — only meiosis implements Mendel","Cell-division contrast","Reduction division is the physical requirement"]
],
t3rows:[
["Statement of the theory","Genes on chromosomes; meiosis explains Mendel","3 marks"],
["Parallel behaviour evidence","Paired factors ↔ paired homologues","4 marks, the table expected"],
["Sex-chromosome evidence","XY correlation with sex","2–3 marks"],
["Bridges' non-disjunction","Exceptional genes with exceptional chromosomes","4 marks, the clincher"],
["Segregation translated","Anaphase I disjunction","3 marks"],
["Assortment translated","Metaphase I random orientation","3 marks"]
],
tableNote:"Tables 1–2 translate each law and each evidence class into cytological language; Table 3 is the marks map — the parallel-behaviour table and the non-disjunction clincher are the two big items.",
figs:"Fig. 1 (D1) maps Mendel's laws onto meiosis: metaphase I orientation → assortment; anaphase I disjunction → segregation, drawn side by side. Fig. 2 (D2) shows Bridges' non-disjunction: an exceptional gamete producing XXY and X0 offspring with their expected phenotypes. The external plate (D3) shows Sutton's grasshopper chromosome preparations; the comparison figure (D4) contrasts mitosis and meiosis outcomes.",
examplesLead:"Six worked angles, each with the reasoning an examiner rewards:",
examples:[
["<strong>State the theory in one sentence.</strong> \"Genes are located on chromosomes, and their behaviour in meiosis — segregation and independent assortment — produces Mendel's ratios.\" One sentence, three marks."].join(""),
["<strong>Build the parallel table.</strong> Factors pair ↔ homologues pair; factor segregation ↔ anaphase I; independent combination ↔ random metaphase I orientation; fertilisation restores the pair — four rows, four marks."].join(""),
["<strong>Explain why Bridges mattered.</strong> Rare fly offspring with unexpected traits also had unexpected chromosomes (XXY, X0) — when gene and chromosome break rules together, the gene rides the chromosome."].join(""),
["<strong>Translate segregation into one stage.</strong> Anaphase I: homologous chromosomes separate to opposite poles; each gamete therefore gets one allele per locus — the law is a cell-division event."].join(""),
["<strong>Count assortment outcomes.</strong> Humans: 2²³ ≈ 8.4 million gamete chromosome combinations from random orientation alone — the number behind genetic individuality (before crossing over)."].join(""),
["<strong>Nepal application.</strong> Down syndrome counselling (trisomy 21 from non-disjunction) applies this theory clinically — the same mechanism Bridges discovered in flies explains a human condition."].join("")
],
termsLead:"Definitions below are written to be quoted directly in NEB answers — term, statement, then the cytological event behind it:",
exam:"<strong>NEB map.</strong> Long questions ask \"Describe the chromosome theory of inheritance and its evidence\" (2079, 2076 variants); short questions (2–3 marks) translate one Mendelian law into a meiotic stage. MCQs pair laws with meiotic stages. <strong>Tricks:</strong> answer as a translation table (law → stage) — the structure itself is what the examiner looks for.",
selfcheck:"<strong>Self-check.</strong> (1) Can you state the theory in one sentence? (2) Can you write four rows of the factor–chromosome parallel table? (3) Can you explain why Bridges' non-disjunction evidence was decisive?",
},
"content/notes/concepts/class-12/biology/heredity-and-evolution/06-molecular-basis-of-inheritance-dna-structure-replication-transcription-translation-gene-regulati.html": {
intro:"The <strong>molecular basis of inheritance</strong> runs: DNA's double helix (Watson–Crick, 1953) → semi-conservative replication (Meselson–Stahl) → transcription of DNA into mRNA → translation of codons into protein → regulation of gene expression (operon model). The topic matters because it is the largest single chapter in Class 12 biology and a guaranteed NEB long question — usually \"describe DNA structure and replication\" or \"explain protein synthesis\". This note moves structure → replication → transcription → the genetic code and translation → regulation, and by the end you should be able to narrate each stage with its enzymes and directions (5′→3′).",
lead:"Fix the central dogma's direction once — DNA → RNA → protein, with replication before cell division — and every enzyme's job falls on one of those arrows.",
t1rows:[
["DNA structure","Double helix of antiparallel strands; sugar-phosphate backbone outside, paired bases inside; A=T (2 hydrogen bonds), G≡C (3); ~10 bp per turn; 2 nm diameter","Watson–Crick model, 4–5 marks","Complementarity explains replication and repair"],
["Semi-conservative replication","Each daughter duplex keeps one parental and one new strand — proven by Meselson–Stahl using ¹⁵N labelling and density gradients","Model + evidence, 4–5 marks","Heavy-light hybrid band after one generation was the proof"],
["Replication machinery","Helicase unwinds; primase lays RNA primer; DNA polymerase III extends 5′→3′; leading strand continuous, lagging strand in Okazaki fragments; ligase seals; proofreading repairs","Enzymes + directions, 5–6 marks","Directionality explains why one strand is discontinuous"],
["Transcription","RNA polymerase binds the promoter, unwinds DNA, builds mRNA 5′→3′ using the template strand; in eukaryotes the transcript is capped, tailed and spliced (introns out)","Process, 4–5 marks","Only one DNA strand is the template for a given gene"],
["Genetic code and translation","Triplet, non-overlapping, degenerate, universal code; AUG starts and codes Met; tRNA anticodons match codons; ribosome catalyses peptide bonds; stop codons end the chain","Code properties + process, 5–6 marks","61 sense codons, 3 stops"],
["Gene regulation — operon","Jacob–Monod lac operon: structural genes + operator + promoter; repressor blocks transcription until lactose (inducer) frees it","Model, 4–5 marks","Induction only when substrate is present — economy by design"]
],
t2rows:[
["Leading vs lagging strand","Leading: synthesised continuously toward the fork (5′→3′); lagging: made away from the fork in Okazaki fragments later joined by ligase","The replication contrast, 4 marks","One fork, two synthesis modes"],
["Transcription vs replication","Transcription copies one gene into RNA (no primer, one strand, RNA polymerase); replication copies all DNA into DNA (primer, both strands, DNA polymerase)","Process contrast, 4 marks","Different products, templates and enzymes"],
["Codon vs anticodon","Codon: mRNA triplet read at the ribosome; anticodon: complementary tRNA triplet carrying the matching amino acid","Definition contrast, 3 marks","AUG codon ↔ UAC anticodon with Met"],
["Introns vs exons","Introns are transcribed then spliced out; exons remain in mature mRNA and are translated — eukaryotic complexity prokaryotes lack","Gene-structure contrast","Alternative splicing multiplies proteins per gene"],
["Repressor vs promoter","Promoter: RNA polymerase's binding site (where transcription starts); operator: repressor's binding site (whether it starts)","Operon contrast, 3 marks","The operator is the switch, the promoter the gateway"],
["Degenerate vs ambiguous code","Degenerate: several codons per amino acid (synonyms); ambiguous: never — each codon means exactly one amino acid","Code-property contrast","Degeneracy buffers mutations"]
],
t3rows:[
["DNA structure","Double helix, base pairing rules, antiparallel direction","4–5 marks with diagram"],
["Semi-conservative proof","Meselson–Stahl experiment logic","4 marks"],
["Replication enzymes and directions","Helicase, primase, polymerase, ligase; leading/lagging","5–6 marks"],
["Transcription","Promoter, template strand, mRNA processing","4–5 marks"],
["Genetic code and translation","Code properties, tRNA/ribosome steps, stops","5–6 marks"],
["Operon regulation","Lac operon switch logic","4 marks"]
],
tableNote:"Tables 1–2 fix every enzyme, contrast and code property with its reason; Table 3 is the marks map — replication and translation together carry half this chapter's marks.",
figs:"Fig. 1 (D1) is the replication fork: helicase, leading strand, lagging strand with Okazaki fragments and ligase — draw the 5′/3′ labels, they are marked. Fig. 2 (D2) is the lac operon: repressor on the operator, inducer freeing it, polymerase then transcribing the structural genes. The external plate (D3) shows the Meselson–Stahl density bands; the comparison figure (D4) contrasts transcription and translation side by side.",
examplesLead:"Six worked angles, each with the reasoning an examiner rewards:",
examples:[
["<strong>Justify the lagging strand.</strong> DNA polymerase only builds 5′→3′; one template runs the wrong way from the fork, so synthesis must restart behind itself — Okazaki fragments are forced by directionality, not choice."].join(""),
["<strong>Retell Meselson–Stahl.</strong> ¹⁵N-heavy DNA shifted to ¹⁴N medium → first generation all hybrid (one old, one new strand) → second generation half hybrid, half light — semi-conservatism proven by band positions."].join(""),
["<strong>Translate a short sequence.</strong> mRNA AUG GCU UAA → Met–Ala–stop; state the code's triplet, non-overlapping and degenerate properties while you do it — two marks per codon quoted."].join(""),
["<strong>Explain splicing's purpose.</strong> Removing introns joins exons into a continuous reading frame; a single wrong splice shifts the frame and truncates the protein — why intron boundaries are precise."].join(""),
["<strong>Run the lac switch both ways.</strong> No lactose: repressor sits on the operator, transcription off; lactose present: allolactose frees the repressor, polymerase reads the genes — one switch, two states, full marks."].join(""),
["<strong>Nepal application.</strong> PCR-based pathogen testing in Kathmandu labs exploits base pairing — the same complementarity Watson and Crick described, run diagnostically."].join("")
],
termsLead:"Definitions below are written to be quoted directly in NEB answers — term, definition, then the enzyme or direction it implies:",
exam:"<strong>NEB map.</strong> Long questions ask \"Describe DNA structure and semi-conservative replication\" or \"explain protein synthesis\" (every year, 2080–2072). Short questions (2–3 marks) ask base pairing, Okazaki fragments or the operon. MCQs pair enzymes with steps. <strong>Tricks:</strong> write 5′→3′ on every strand you draw — unlabeled directions are the most common silent mark loss in this chapter.",
selfcheck:"<strong>Self-check.</strong> (1) Can you draw the replication fork with all five enzymes? (2) Can you state three properties of the genetic code with the codon example? (3) Can you switch the lac operon on and off in two sentences?",
},
"content/notes/concepts/class-12/biology/heredity-and-evolution/07-human-genome-project-objectives-and-significance.html": {
intro:"The <strong>Human Genome Project</strong> (HGP, 1990–2003) was the international effort to sequence all ~3 billion base pairs of human DNA and identify roughly 20,000–25,000 genes. Its objectives — identify all genes, determine sequences, store data in databases, improve tools, address ethical issues — matter because the project converted genetics from gene-hunting into genome-scale science, and NEB asks \"objectives and significance of the HGP\" as a 5–7 mark question. The Nepal hook: the project's data infrastructure is what lets any lab today sequence local pathogens and human samples affordably. This note moves goals → methods → results → significance → ethical dimensions, and by the end you should be able to list five objectives and five consequences.",
lead:"Separate the two halves the exam names — objectives (what it set out to do) and significance (what changed because it did) — and answer them in that order.",
t1rows:[
["Goal 1 — identify all genes","Determine the ~20,000–25,000 human genes, their locations and functions","Objective, 2 marks","Gene count surprised everyone — far fewer than expected"],
["Goal 2 — sequence the genome","Determine the complete ~3 billion base-pair sequence","Objective, 2 marks","Draft 2000–2003; essentially complete reference genome"],
["Goal 3 — databases and tools","Store data in public databases (GenBank, EMBL) and improve sequencing/analysis tools","Objective, 2 marks","Open data was a deliberate design choice"],
["Goal 4 — model organisms","Sequence E. coli, yeast, Drosophila, mouse as comparators","Objective, 2 marks","Comparative genomics sharpened gene discovery"],
["Goal 5 — ELSI programme","Address Ethical, Legal and Social Implications alongside the science — a first for big biology","Objective, 2 marks","Privacy, discrimination and consent built into the project"],
["Significance","Medicine (disease genes, pharmacogenomics), basic science (gene number, non-coding DNA), technology (cheap sequencing), ethics (privacy frameworks)","Impact list, 5 marks","Sequencing cost fell ~million-fold after the project"]
],
t2rows:[
["HGP vs gene therapy","HGP read the genome (information); gene therapy edits patients (treatment) — one produced the map, the other uses it","Conceptual contrast, 3 marks","Disease-gene discovery feeds therapy targets"],
["Reference genome vs individual genome","The reference is a consensus composite; each individual differs by millions of variants — the reference is scaffolding, not a person","Genome contrast, 3 marks","Personal genomics measures deviation from the reference"],
["Coding vs non-coding DNA","Protein-coding exons are ~1.5–2% of the genome; the rest is regulatory, structural or historical — the project's biggest surprise","Discovery contrast, 4 marks","\"Junk DNA\" turned out largely functional"],
["Sanger sequencing vs next-generation","HGP-era Sanger read long fragments slowly; NGS reads millions in parallel cheaply — the technology the project seeded","Technology contrast, 3 marks","Cost per genome from billions to under a thousand dollars"],
["Public (HGP) vs private (Celera) effort","Public consortium released data daily; Celera raced with shotgun methods — competition accelerated completion and policy on data access","Historical contrast, 3 marks","Open-data norms came out of this race"]
],
t3rows:[
["Objectives (five)","Genes, sequence, databases/tools, model organisms, ELSI","4–5 marks, list expected"],
["Scale and timeline","~3 billion bp, 1990–2003, international consortium","2 marks"],
["Key results","Gene count, genome landscape, non-coding richness","3 marks"],
["Medical significance","Disease genes, diagnostics, pharmacogenomics","4 marks"],
["Technological significance","Cheap sequencing, bioinformatics industry","3 marks"],
["ELSI and ethics","Privacy, consent, discrimination safeguards","3 marks"]
],
tableNote:"Tables 1–2 carry the five objectives and the contrasts NEB marks (coding vs non-coding, public vs private); Table 3 is the marks map — objectives first, significance second, exactly as asked.",
figs:"Fig. 1 (D1) is the HGP timeline 1990→2003 with milestones (draft 2000, completed 2003) and the five objectives listed beside. Fig. 2 (D2) contrasts Sanger-era and next-generation sequencing throughput. The external plate (D3) shows a genome browser view; the comparison figure (D4) contrasts the reference genome with personal variant maps.",
examplesLead:"Six worked angles, each with the reasoning an examiner rewards:",
examples:[
["<strong>List the five objectives verbatim-ready.</strong> Identify all genes; determine the sequence; store in databases; improve tools and transfer technologies; address ethical issues — five bullets, five marks."].join(""),
["<strong>Explain the gene-count surprise.</strong> Before HGP, estimates ran ~100,000 genes; the answer ~20,000–25,000 showed organism complexity is not gene count but regulation and non-coding function."].join(""),
["<strong>Why sequence other organisms?</strong> Conserved genes stand out by comparison across species; model genomes made human gene identification faster — comparative logic, not sentiment."].join(""),
["<strong>Connect HGP to medicine.</strong> Mapping disease loci (BRCA1/2, CFTR) enabled carrier tests and targeted drugs — the project's information became clinical practice."].join(""),
["<strong>Why was ELSI revolutionary?</strong> A genetics project budgeting ethics research alongside sequencing set the model for later big-science programmes — governance as part of the science."].join(""),
["<strong>Nepal application.</strong> Affordable sequencing that HGP seeded now supports pathogen surveillance and rare-disease diagnosis in Nepali hospitals — the downstream economics of an open database."].join("")
],
termsLead:"Definitions below are written to be quoted directly in NEB answers — term, definition, then its consequence:",
exam:"<strong>NEB map.</strong> Long questions ask \"What were the objectives and significance of the Human Genome Project?\" (2079, 2077 variants). Short questions (2–3 marks) ask the gene count or one objective. MCQs pair facts (2003 completion, 3 billion bp). <strong>Tricks:</strong> keep objectives and significance in separate paragraphs — mixing them is the most common structure fault.",
selfcheck:"<strong>Self-check.</strong> (1) Can you list all five objectives without notes? (2) Can you explain the gene-count surprise and its meaning? (3) Can you give three medical and two ethical consequences?",
},
"content/notes/concepts/class-12/biology/heredity-and-evolution/08-evolution-evidences-adaptive-radiation-hardy-weinberg-equilibrium-human-evolution.html": {
intro:"<strong>Evolution</strong> is descent with modification; its evidence (fossils, homology, embryos, biogeography, molecular data), its mechanism (variation + selection in populations), its quantitative frame (Hardy–Weinberg equilibrium) and its human chapter (primate origins, upright posture, culture) together form the closing topic of Class 12 genetics. The topic matters because NEB asks evidences and Hardy–Weinberg as separate long questions, and because the H–W equation is the exam's favourite calculation. This note moves evidences → Darwin's mechanism → adaptive radiation → the H–W law with its five conditions → human evolution, and by the end you should be able to apply the equation and argue an evidence case.",
lead:"Learn H–W as a null model — allele frequencies stay constant unless one of five forces acts — because deviation from the equilibrium is evolution in action.",
t1rows:[
["Evidences from palaeontology","Fossils show sequence and transition: deeper = older; transitional forms connect groups","Evidence class, 3 marks","Archaeopteryx bridging reptiles and birds"],
["Evidences from comparative anatomy","Homologous structures (same plan, different function) and analogous structures (different plan, same function)","Evidence class, 4 marks","Forelimbs of human, whale, bat = homology; wings of bat and insect = analogy"],
["Evidences from embryology and molecular data","Embryonic similarities (vertebrate pharyngeal arches); universal genetic code and shared molecules","Evidence classes, 3 marks","Cytochrome-c comparisons across phyla"],
["Darwin's mechanism","Variation + overproduction + struggle for existence + survival of the fittest + natural selection across generations","Theory statement, 4–5 marks","Finch beaks shifting with seed hardness"],
["Adaptive radiation","One ancestral stock diversifying into many niches — Darwin's finches, Hawaiian honeycreepers, marsupials of Australia","Concept + examples, 3–4 marks","Beak form tracks niche"],
["Hardy–Weinberg equilibrium","p² + 2pq + q² = 1 with p + q = 1; holds when no mutation, migration, selection, genetic drift or non-random mating acts","The law, 4–5 marks","Deviation measures which force is acting"]
],
t2rows:[
["Homology vs analogy","Homology: shared ancestry, different function; analogy: similar function, different ancestry — the definition decides the evidence's meaning","The classic contrast, 4 marks","Bat wing vs insect wing"],
["Microevolution vs macroevolution","Micro: allele-frequency change in populations (H–W deviations); macro: species and higher-level change over deep time — scale of the same process","Scale contrast, 3 marks","Industrial melanism vs mammalian radiation"],
["H–W conditions vs violations","Equilibrium requires no mutation, no migration, huge population, random mating, no selection; violating any one drives evolution — the five forces named","Law logic, 4–5 marks","Each violation is an evolutionary force"],
["Genetic drift vs selection","Drift changes frequencies by chance (strongest in small populations); selection changes them by fitness — random vs directional","Force contrast, 4 marks","Founder effects in isolated valleys"],
["Natural selection vs artificial selection","Nature selects by survival/reproduction; humans select by preference — same mechanism, different agent and speed","Agent contrast","Wild mustard → cabbage, cauliflower, broccoli"],
["Human evolution trends","Upright posture, brain expansion, reduced jaw, tool culture, language — Australopithecus → Homo habilis → H. erectus → H. sapiens","Line summary, 4 marks","Culture became an evolutionary force"]
],
t3rows:[
["Fossil evidence","Sequence, transitions, dating","3 marks"],
["Anatomical evidence","Homology vs analogy with examples","4 marks"],
["Embryological and molecular evidence","Shared developmental and molecular patterns","3 marks"],
["Darwin's mechanism","Five-part argument, finch example","4–5 marks"],
["Adaptive radiation","Definition + finches/marsupials","3–4 marks"],
["Hardy–Weinberg law and calculation","Equation, five conditions, one worked calculation","5 marks, calculation expected"],
["Human evolution","Stages and trends","3–4 marks"]
],
tableNote:"Tables 1–2 fix each evidence class, each force and each contrast with its example; Table 3 is the marks map — H–W calculation and homology/analogy are the two most reliable items.",
figs:"Fig. 1 (D1) contrasts homologous and analogous structures with the ancestry logic drawn beneath. Fig. 2 (D2) is the H–W bar: p², 2pq, q² genotype bars over two generations, unchanged when conditions hold. The external plate (D3) shows Darwin's finch beak array; the comparison figure (D4) sketches the human lineage stages with brain volumes.",
examplesLead:"Six worked angles, each with the reasoning an examiner rewards:",
examples:[
["<strong>Run one H–W calculation.</strong> 16% of a population shows a recessive trait (q² = 0.16) → q = 0.4, p = 0.6 → heterozygotes 2pq = 0.48, i.e. 48% carry the allele — the standard three-step solve."].join(""),
["<strong>Explain the equilibrium's meaning.</strong> Under its five conditions allele frequencies stand still; any measured change identifies mutation, migration, drift, selection or non-random mating as the acting force."].join(""),
["<strong>Decide homology vs analogy.</strong> Bat wing and human arm: same bones, different jobs → homology. Bat wing and butterfly wing: same job, unrelated build → analogy — write the reason, not just the label."].join(""),
["<strong>Explain adaptive radiation with finches.</strong> One ancestral seed-eating finch reached islands with empty niches; beak size diverged to crack seeds, catch insects, drink nectar — geography plus opportunity plus selection."].join(""),
["<strong>Contrast the two selections.</strong> Wild mustard bred into cabbage, cauliflower and broccoli by human choice shows the same mechanism as finch beaks — agent and speed differ, logic identical."].join(""),
["<strong>Nepal application.</strong> Isolated valley populations and founder effects make Himalayan communities valuable for studying genetic drift — evolution's forces measurable at home."].join("")
],
termsLead:"Definitions below are written to be quoted directly in NEB answers — term, definition, then the evidence or equation attached:",
exam:"<strong>NEB map.</strong> Long questions ask \"Describe the evidences of evolution\" or \"state and explain Hardy–Weinberg law with calculation\" (2080, 2079, 2077). Short questions (2–3 marks) contrast homology/analogy or list H–W conditions. MCQs pair evidence classes with examples. <strong>Tricks:</strong> in H–W numericals, show all three steps (q² → q → 2pq) — the intermediate step carries method marks.",
selfcheck:"<strong>Self-check.</strong> (1) Can you solve a q²-given H–W problem in three steps? (2) Can you classify four structure pairs as homologous or analogous with reasons? (3) Can you name the five equilibrium conditions and the force each violation represents?",
},
};
