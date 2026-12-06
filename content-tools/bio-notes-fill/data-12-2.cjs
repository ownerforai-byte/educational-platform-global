// Authored NEB-style fill content — Class 12 biology, part 2 (biotech principles 4, environmental issues 7).
module.exports = {
"content/notes/concepts/class-12/biology/biotechnology-principles/01-principles-of-biotechnology-recombinant-dna-technology.html": {
intro:"<strong>Recombinant DNA (rDNA) technology</strong> joins DNA from two different sources into one molecule and expresses it in a living host — the core principle on which the whole of modern biotechnology rests. The topic matters because every applied chapter of Class 12 (Bt crops, insulin, vaccines) is an instance of this one logic: cut, join, carry, transform, select, express. The Nepal hook: the hepatitis B dose given in Nepal's EPI programme is a recombinant product made exactly this way. This note moves the core idea → the three tools (enzyme, vector, host) → the seven-step workflow → why it works genetically, and by the end you should be able to narrate the whole pipeline unaided.",
lead:"Learn the pipeline as one motion — cut, ligate, transform, select, express, harvest — and each later application chapter becomes a filled-in version of the same frame.",
t1rows:[
["Core principle","DNA molecules from different sources are joined in vitro and maintained/expressed inside a host cell","Definition, 2–3 marks","Human gene + plasmid + E. coli"],
["Tool 1 — restriction enzymes","Molecular scissors cutting DNA at specific palindromic sequences, leaving sticky ends","Tool definition, 3 marks","EcoRI cuts G^AATTC"],
["Tool 2 — vectors","Self-replicating DNA (plasmid, phage) carrying ori, selectable marker and cloning site to ferry the insert","Tool definition","pBR322: amp-r, tet-r markers"],
["Tool 3 — competent host","A cell able to take up recombinant DNA (E. coli made competent by CaCl₂/heat shock)","Tool definition","Uptake is the limiting step of the whole process"],
["The seven-step workflow","Isolate gene → cut DNA and vector → ligate → transform host → select transformants → express → harvest product","Pipeline, 5–6 marks","Insulin production is this exact list filled in"],
["Genetic basis","Sticky ends + DNA ligase recreate phosphodiester bonds; the origin of replication lets the hybrid molecule replicate with the host","Why it works","Selection marks separate transformed from untransformed cells"]
],
t2rows:[
["Sticky vs blunt ends","Sticky ends overhang and anneal directionally; blunt ends cut flat and ligate non-specifically — sticky is efficient, blunt is universal","Tool contrast, 3 marks","EcoRI (sticky) vs SmaI (blunt)"],
["Plasmid vs phage vector","Plasmid carries small inserts in bacteria; phage vectors accept larger fragments — insert size picks the vector","Vector contrast","Cosmids/BACs for very large genes"],
["Transformation vs transfection","Transformation = DNA uptake by bacteria; transfection = into animal cells","Terminology distinction, 2 marks","Same logic, different host"],
["Selectable marker vs reporter","Marker grants survival under selection (antibiotic resistance); reporter gives a visible signal (lacZ blue/white)","Selection contrast","Blue-white screening identifies recombinants"],
["Clone vs PCR copy","Cloning copies DNA inside a living cell with proof of sequence; PCR copies in vitro rapidly — fidelity vs speed","Amplification contrast","PCR for diagnosis, cloning for product"]
],
t3rows:[
["Core principle and definition","Joining foreign DNA into a replicating host system","2–3 marks"],
["Restriction enzymes","Recognition sites, sticky/blunt ends, naming (EcoRI)","3–4 marks"],
["Vectors and their features","ori, marker, cloning site, insert capacity","3–4 marks"],
["Competent host and transformation","CaCl₂/heat shock uptake; transformation vs transfection","2–3 marks"],
["Seven-step workflow","Full ordered narration","5–6 marks, order marked"],
["Selection and expression","Marker-based selection; expression of the product","3 marks"]
],
tableNote:"Tables 1–2 fix each tool and each contrast (sticky/blunt, plasmid/phage, clone/PCR) with a named example; Table 3 is the marks map — the seven-step pipeline is the centre of the question.",
figs:"Fig. 1 (D1) shows the pipeline in seven numbered boxes from gene isolation to harvested protein. Fig. 2 (D2) draws EcoRI cutting two DNAs into complementary sticky ends and ligase sealing the recombinant circle. The external plate (D3) shows an agarose gel of inserts; the comparison figure (D4) contrasts in-vivo cloning with PCR amplification.",
examplesLead:"Six worked angles, each with the reasoning an examiner rewards:",
examples:[
["<strong>Narrate the pipeline in exam prose.</strong> \"The gene is isolated, cut with the same enzyme as the vector, ligated, transformed into a competent host, selected by the marker, expressed and harvested\" — six verbs, six marks."].join(""),
["<strong>Predict EcoRI output.</strong> EcoRI cuts GAATTC between G and A → 5′ overhangs AATT — drawing the overhangs correctly is the diagram mark."].join(""),
["<strong>Why must insert and vector share the enzyme?</strong> Identical sticky ends are the molecular handshake; without them, ligation is inefficient and uncontrolled."].join(""),
["<strong>Explain blue-white screening.</strong> Insert disrupts lacZ → white colonies carry the insert, blue do not — visual selection without antibiotics."].join(""),
["<strong>Why CaCl₂?</strong> Divalent cations neutralise membrane charge and permeabilise the envelope; heat shock then drives DNA uptake — the physics behind \"competent\"."].join(""),
["<strong>Bridge to application.</strong> Everything in the applications chapters — Bt cotton, insulin, HB vaccine — is this pipeline with a different gene and host: learn it once, reuse it everywhere."].join("")
],
termsLead:"Definitions below are written to be quoted directly in NEB answers — term, mechanism, then the named example:",
exam:"<strong>NEB map.</strong> Long questions ask \"Explain the principles of recombinant DNA technology\" (2080, 2079, 2077 — a fixture). Short questions (2–3 marks) define a vector or restriction enzyme. MCQs pair enzymes with sites and markers with plasmids. <strong>Tricks:</strong> always state why sticky ends matter — the mechanism earns the mark that the name alone misses.",
selfcheck:"<strong>Self-check.</strong> (1) Can you list the seven steps in order without notes? (2) Can you draw EcoRI's cut with overhangs? (3) Can you state the three vector features and what each does?",
},
"content/notes/concepts/class-12/biology/biotechnology-principles/02-tools-restriction-enzymes-vectors-competent-host.html": {
intro:"Recombinant DNA work runs on three tool classes: <strong>restriction enzymes</strong> (cut), <strong>vectors</strong> (carry and replicate), and a <strong>competent host</strong> (accept and express). The topic matters because NEB examines each tool separately — enzyme naming and cut types, vector features, host competence — and because every application answer reuses this toolset. This note moves enzymes → vectors → hosts → how the three fit together, and by the end you should be able to name an enzyme's cut, list a vector's features and explain how a host is made competent.",
lead:"Treat the three tools as a production line — scissors, truck, factory — and every contrast (sticky/blunt, plasmid/BAC, bacteria/yeast) falls into place.",
t1rows:[
["Restriction enzymes — nature's purpose","Bacteria cut invading phage DNA at specific sites; methylating their own DNA protects it — restriction–modification system","Origin logic, 2–3 marks","EcoRI comes from E. coli RY13"],
["Naming and specificity","First letter = genus, next two = species, then strain and roman number; each enzyme recognises a fixed palindromic sequence","Naming rule, 2–3 marks","EcoRI: E. coli, strain RY13, enzyme I"],
["Sticky and blunt ends","Palindromic cuts may stagger (sticky 5′ or 3′ overhangs) or cut flush (blunt)","Cut types, 3–4 marks","EcoRI sticky; SmaI blunt"],
["Vectors — required features","Origin of replication (ori), selectable marker, multiple cloning site (MCS), high copy number, appropriate insert capacity","Feature list, 4 marks","pBR322, pUC series"],
["Vector classes","Plasmids (small inserts), phage λ and cosmids (medium), BACs/YACs (very large) — insert size selects the class","Classification","YAC carries up to ~1 Mb"],
["Competent host","Cells rendered permeable to DNA: CaCl₂ + heat shock (bacteria), electroporation, microinjection or viral delivery (eukaryotes)","Definition + methods","E. coli DH5α is the classic cloning host"]
],
t2rows:[
["Sticky vs blunt ends","Sticky ends anneal directionally and ligate efficiently; blunt ends ligate any-to-any but less efficiently — control vs universality","The central tool contrast","EcoRI vs SmaI ligation outcomes"],
["Plasmid vs BAC/YAC","Plasmid: a few kb, easy, high copy; BAC/YAC: 100 kb–1 Mb for genomic libraries — small job vs big job","Capacity contrast, 3 marks","Whole-gene libraries need BACs"],
["Selectable marker vs MCS","Marker answers \"did DNA enter?\"; MCS answers \"where exactly did it enter?\" — two different vector functions","Feature distinction","Amp-r marker vs the EcoRI site inside lacZ"],
["Transformation (bacteria) vs transfection (eukaryote)","Same DNA-uptake logic, different host vocabulary","Terminology, 2 marks","E. coli transformed; HEK cells transfected"],
["E. coli vs yeast host","E. coli: fast, cheap, no glycosylation; yeast: eukaryotic folding and glycosylation — protein complexity picks the host","Host contrast","Insulin in E. coli; HB vaccine antigen in yeast"]
],
t3rows:[
["Restriction enzymes: origin and naming","Restriction–modification system; EcoRI naming decoded","3 marks"],
["Cut types","Sticky vs blunt with diagrams","3–4 marks"],
["Vector features","ori, marker, MCS, copy number, capacity","4 marks"],
["Vector classes by insert size","Plasmid → phage → cosmid → BAC/YAC","3 marks"],
["Competence methods","CaCl₂/heat shock, electroporation, microinjection","3 marks"],
["Integration of the three tools","Which enzyme–vector–host trio suits a job","Integration, 3–4 marks"]
],
tableNote:"Tables 1–2 attach a named example to every tool and every contrast; Table 3 is the marks map — vector features alone usually carry 4 marks.",
figs:"Fig. 1 (D1) draws EcoRI and SmaI cuts side by side — staggered overhangs vs flush ends. Fig. 2 (D2) maps a plasmid with ori, amp-r, tet-r and the MCS annotated. The external plate (D3) shows a transformation plate with and without antibiotic selection; the comparison figure (D4) aligns vector classes by insert capacity.",
examplesLead:"Six worked angles, each with the reasoning an examiner rewards:",
examples:[
["<strong>Decode EcoRI.</strong> E = Escherichia, co = coli, R = strain RY13, I = first enzyme found — the naming rule in one worked answer."].join(""),
["<strong>Choose the vector for the job.</strong> A 2 kb gene → plasmid; a 150 kb genomic region → BAC — state the capacity rule, not just the names."].join(""),
["<strong>Design a selection.</strong> Insert cloned into the tet-r gene → insertional inactivation → recombinants are tet-sensitive, amp-resistant — logic beats memorised screening tables."].join(""),
["<strong>Make cells competent in three words.</strong> CaCl₂, ice, heat shock — then explain that cations neutralise the membrane and shock opens pores."].join(""),
["<strong>Predict a ligation problem.</strong> Cutting insert with EcoRI and vector with SmaI produces incompatible ends; both must match (or adapters must bridge them) — a favourite MCQ trap."].join(""),
["<strong>Host choice application.</strong> Insulin (simple peptide chains) works in E. coli; hepatitis B surface antigen (needs folding/processing) works in yeast — the complexity rule in action."].join("")
],
termsLead:"Definitions below are written to be quoted directly in NEB answers — tool, mechanism, then the named example:",
exam:"<strong>NEB map.</strong> Long questions ask \"Describe the tools of recombinant DNA technology\" (2079, 2077). Short questions (2–3 marks) decode an enzyme's name or list vector features. MCQs pair enzymes with recognition sites. <strong>Tricks:</strong> draw the plasmid map in vector answers — the drawn ori and marker earn marks that words alone miss.",
selfcheck:"<strong>Self-check.</strong> (1) Can you decode EcoRI and draw its cut? (2) Can you list five vector features and say what each does? (3) Can you match a given job to enzyme + vector + host with reasons?",
},
"content/notes/concepts/class-12/biology/biotechnology-principles/03-processes-dna-isolation-pcr-gel-electrophoresis-gene-transfer.html": {
intro:"The <strong>processes</strong> of biotechnology are the bench operations that make the principles real: DNA isolation, cutting and ligation, amplification by PCR, separation by gel electrophoresis, and gene transfer into hosts. The topic matters because NEB asks the procedures with their reagents and logic — \"why EDTA, why Taq polymerase, why ethidium bromide\" — and because practical exams test the same operations hands-on. This note moves each process in workflow order, states its reagents and the reason for each, and closes with how the processes chain into cloning. By the end you should be able to narrate each operation with its key reagent.",
lead:"Follow the bench order — isolate, cut, amplify, check on a gel, transfer, select — and attach one reagent plus its reason to every step.",
t1rows:[
["DNA isolation","Lyse cells with enzymes (lysozyme) and detergent; remove proteins (protease); precipitate DNA with chilled ethanol — spooling out visible threads","Steps + reagents, 4 marks","RNA removed with ribonuclease"],
["PCR — the amplification engine","Denaturation (~94°C) → primer annealing (~50–60°C) → extension (~72°C) by Taq polymerase; 30 cycles ≈ a billion-fold amplification","Cycle logic, 5 marks","Taq survives boiling — that is the whole trick"],
["PCR requirements","Template DNA, two primers, dNTPs, Taq polymerase, buffer with Mg²⁺","Reagent list, 2–3 marks","Primers define the amplified region's boundaries"],
["Gel electrophoresis","DNA (negative) migrates through agarose toward the anode; smaller fragments run faster; ethidium bromide/SYBR makes bands visible under UV","Principle + logic, 4 marks","A molecular ladder sizes the unknown bands"],
["Gene transfer into hosts","Direct methods: microinjection, biolistics (gene gun), electroporation; indirect: Agrobacterium or viral vectors","Methods, 4 marks","Gene gun shoots DNA-coated gold particles into plant cells"],
["Selection of transformants","Antibiotic markers, insertional inactivation, blue-white screening — picking the cells that actually received the construct","Closing step, 3 marks","Only selected cells proceed to expression"]
],
t2rows:[
["PCR vs cloning","PCR copies in vitro fast but needs known flanking sequence and can propagate errors; cloning copies in cells and preserves/verifies sequence — speed vs fidelity","The central contrast, 4 marks","Diagnosis uses PCR; product development uses cloning"],
["Taq vs ordinary polymerase","Taq is thermostable (survives ~94°C denaturation); ordinary enzymes denature each cycle — the reason PCR can cycle at all","Reagent reasoning","Taq from Thermus aquaticus, a hot-spring bacterium"],
["Agarose vs SDS-PAGE","Agarose separates DNA by length; SDS-PAGE separates proteins by size after charge masking — molecule type selects the gel","Gel contrast","Same electrophoresis physics, different molecules"],
["Agrobacterium vs gene gun","Agrobacterium transfers DNA naturally into plants via Ti plasmid (elegant, limited host range); the gene gun works on almost any cell (blunt but universal)","Plant-transfer contrast","Dicots via Agrobacterium; cereals via biolistics"],
["Ethanol precipitation vs column purification","Ethanol spools DNA cheaply for bulk prep; columns bind-and-elute for purity — cost vs cleanliness","Preparation contrast","Teaching labs use spooling; sequencing needs columns"]
],
t3rows:[
["DNA isolation steps","Lysis, protease, RNase, ethanol precipitation","3–4 marks"],
["PCR cycle and logic","Denature–anneal–extend; Taq; exponential product","5 marks, cycle order marked"],
["Gel electrophoresis","Negative-to-anode migration, size sorting, staining","4 marks"],
["Gene transfer methods","Microinjection, biolistics, electroporation, Agrobacterium, viral vectors","4 marks"],
["Transformant selection","Markers, insertional inactivation, blue-white","3 marks"],
["Process chain integration","How the five operations build one clone","Integration, 3 marks"]
],
tableNote:"Tables 1–2 attach the key reagent and its reason to every process, and separate PCR from cloning — the most-marked contrast; Table 3 is the marks map.",
figs:"Fig. 1 (D1) shows three PCR cycles as temperature steps with DNA doubling drawn each cycle. Fig. 2 (D2) is an agarose gel: ladder lane, sample lanes, bands fading with size, electrodes marked. The external plate (D3) shows a gene-gun schematic; the comparison figure (D4) contrasts Agrobacterium transfer with biolistics.",
examplesLead:"Six worked angles, each with the reasoning an examiner rewards:",
examples:[
["<strong>Compute PCR yield.</strong> 30 cycles from 1 copy → 2³⁰ ≈ 10⁹ copies — the exponential arithmetic is one mark by itself."].join(""),
["<strong>Justify each PCR reagent.</strong> Primers give start points, dNTPs are building blocks, Taq survives denaturation, Mg²⁺ stabilises the enzyme–DNA complex — four reagents, four reasons."].join(""),
["<strong>Read a gel like an examiner.</strong> Bands nearer the bottom = smaller fragments; comparing against the ladder lane sizes the unknown — reading order matters."].join(""),
["<strong>Why chilled ethanol?</strong> DNA is insoluble in cold ethanol and precipitates as visible fibres — the step every student must spool by hand in practicals."].join(""),
["<strong>Match transfer method to cell.</strong> Animal cell → microinjection/viral vector; plant dicot → Agrobacterium; cereal → gene gun — three cells, three methods, one logic (accessibility)."].join(""),
["<strong>Chain the operations.</strong> Isolated DNA → PCR-amplified insert → ligated vector → transformed E. coli → selected colony — naming the chain converts separate facts into a process answer."].join("")
],
termsLead:"Definitions below are written to be quoted directly in NEB answers — process, steps, then the key reagent and its reason:",
exam:"<strong>NEB map.</strong> Long questions ask \"Describe PCR / gel electrophoresis / gene transfer methods\" (2080, 2078, 2076). Short questions (2–3 marks) ask why Taq polymerase is used or define annealing. MCQs pair methods with cells and reagents with steps. <strong>Tricks:</strong> PCR answers must state the three temperatures — the cycle numbers are the diagram marks.",
selfcheck:"<strong>Self-check.</strong> (1) Can you write the three PCR steps with temperatures? (2) Can you explain DNA's gel migration in one physics sentence? (3) Can you match four gene-transfer methods to their ideal targets?",
},
"content/notes/concepts/class-12/biology/biotechnology-principles/04-applications-of-recombinant-dna-technology.html": {
intro:"Once the rDNA pipeline exists, its applications span <strong>health</strong> (insulin, vaccines, gene therapy), <strong>agriculture</strong> (Bt crops, golden rice), <strong>industry</strong> (enzymes, biofuels) and <strong>diagnostics/forensics</strong> (PCR tests, DNA fingerprinting). The topic matters because NEB asks \"describe the applications of rDNA technology\" as a survey with named examples, and because it consolidates the whole principles chapter into one answer. The Nepal hook: recombinant hepatitis B vaccine in the EPI programme and PCR-based pathogen testing in Kathmandu labs are the same technology locally at work. This note moves health → agriculture → industry → diagnostics → ethics, and by the end you should be able to give two named applications per sector.",
lead:"Organise by sector and carry one named product per sector — the named product, not the sector name, earns the mark.",
t1rows:[
["Health — therapeutic proteins","Recombinant insulin, growth hormone, erythropoietin, factor VIII, interferons","Sector + examples, 3 marks","Insulin: first recombinant drug (1982)"],
["Health — vaccines","Subunit and engineered vaccines: hepatitis B (yeast-expressed antigen), HPV vaccine antigens","Named examples","No live pathogen needed — safer manufacture"],
["Health — gene therapy","Vector-delivered functional genes: ADA-SCID (1990), ongoing trials for inherited blindness and thalassaemia","Mechanism + example","Corrects cause, not symptoms"],
["Agriculture","Bt cotton/maize/brinjal (insect resistance), golden rice (β-carotene in endosperm), RNAi nematode resistance","Named crops","Golden rice targets vitamin-A deficiency"],
["Industry","Microbial enzymes (amylase, protease, lipase) in detergents and food; engineered yeast for bioethanol","Applications","Cold-wash proteases cut energy use"],
["Diagnostics and forensics","PCR pathogen tests, DNA fingerprinting for identity and kinship, GM-food screening","Applications","PCR is the diagnostic face of the same technology"]
],
t2rows:[
["Subunit vs live vaccine","Subunit: only an antigen protein, no infection risk, needs adjuvant; live attenuated: strong immunity, small infection risk","Vaccine contrast","HB vaccine vs BCG"],
["Golden rice vs Bt crops","Golden rice adds nutrition (β-carotene); Bt adds protection (insect toxin) — same technology, different goals","Application contrast","One fights deficiency, the other fights pests"],
["Gene therapy vs recombinant protein therapy","Gene therapy installs the gene in the patient; protein therapy supplies the gene's product made in a factory","Treatment contrast","SCID gene therapy vs injected insulin"],
["DNA fingerprinting vs PCR diagnosis","Fingerprinting identifies an individual from repeat patterns; PCR diagnosis detects a pathogen's sequence — identity vs presence","Diagnostic contrast","Crime sample vs COVID swab"],
["Therapeutic vs industrial enzyme","Therapeutic enzymes work inside patients (asparaginase in leukaemia); industrial enzymes work in washers and vats — purpose and purity grade differ","Enzyme contrast","Regulation and cost differ accordingly"]
],
t3rows:[
["Health applications","Proteins, vaccines, gene therapy with names","4–5 marks"],
["Agricultural applications","Bt crops, golden rice, RNAi resistance","4 marks"],
["Industrial applications","Enzymes, biofuels, bioplastics","3 marks"],
["Diagnostics and forensics","PCR tests, DNA fingerprinting, GM screening","3–4 marks"],
["Sector contrast","Same pipeline, different goals per sector","Integration, 3 marks"],
["Ethics and biosafety","GMO release, access, patenting","2–3 marks as closing"]
],
tableNote:"Tables 1–2 attach a named product to every application and separate the contrasts NEB marks; Table 3 is the marks map for the survey answer.",
figs:"Fig. 1 (D1) is a sector wheel: pipeline at the centre, four sectors as spokes with one named product each. Fig. 2 (D2) contrasts conventional vs recombinant production of the same protein (pancreas extraction vs fermenter). The external plate (D3) shows a PCR thermal cycler and gel; the comparison figure (D4) pairs golden rice with ordinary rice endosperm colour.",
examplesLead:"Six worked angles, each with the reasoning an examiner rewards:",
examples:[
["<strong>Give the two-per-sector survey.</strong> Health: insulin + HB vaccine; agriculture: Bt cotton + golden rice; industry: protease enzyme + bioethanol yeast — six names, one answer."].join(""),
["<strong>Explain golden rice's target.</strong> β-carotene genes inserted so the rice endosperm (not the husk) makes pro-vitamin A — addressing dietary deficiency where rice is the staple."].join(""),
["<strong>Contrast the two treatment philosophies.</strong> Insulin replaces the missing product; gene therapy repairs the missing instruction — product vs plan."].join(""),
["<strong>Why subunit vaccines are safe to make?</strong> The antigen gene is expressed in yeast; no live virus is cultured — manufacturing safety built into the design."].join(""),
["<strong>Diagnostic application.</strong> A PCR test amplifies a pathogen-specific sequence; a visible band means presence — the same gel logic students run in class."].join(""),
["<strong>Close with biosafety.</strong> Every application inherits the same duties: containment, environmental release rules, equitable access — the ethics paragraph ends the survey."].join("")
],
termsLead:"Definitions below are written to be quoted directly in NEB answers — application, mechanism, then the named product:",
exam:"<strong>NEB map.</strong> Long questions ask \"Describe the applications of recombinant DNA technology\" (2079, 2077 variants). Short questions (2–3 marks) ask one named application or contrast two vaccine types. MCQs pair products with sectors. <strong>Tricks:</strong> name at least two products per sector — a sector without a product earns no sector marks.",
selfcheck:"<strong>Self-check.</strong> (1) Can you name two applications in each of four sectors? (2) Can you contrast gene therapy with protein therapy in one sentence? (3) Can you explain golden rice's biology and its purpose together?",
},
"content/notes/concepts/class-12/biology/environmental-issues/01-air-pollution-causes-effects-and-control.html": {
intro:"<strong>Air pollution</strong> is the presence of substances in air at concentrations harmful to life and property — particulates, gases (SO₂, NOx, CO, O₃) and volatile organics. The topic matters because it links chemistry to health and climate, and NEB asks \"causes, effects and control of air pollution\" as a full long question. The Nepal hook: Kathmandu's PM2.5 regularly crosses WHO limits during winter inversion, when cold air traps vehicle and brick-kiln emissions in the valley bowl. This note moves definition → sources (natural and human) → major pollutants and their effects → health and environmental consequences → control measures, and by the end you should be able to name each pollutant, its source and one control.",
lead:"Organise by pollutant — source, effect, control — because the pollutant triangle is exactly how NEB structures the marks.",
t1rows:[
["Definition and air quality index","Harmful concentration of substances in air; AQI quantifies daily risk from PM2.5, PM10, NO₂, SO₂, CO, O₃","Definition + measure, 2–3 marks","Kathmandu winter AQI routinely crosses 'unhealthy'"],
["Natural sources","Volcanoes, forest fires, dust storms, pollen","Source class","Volcanic SO₂ causing regional haze"],
["Anthropogenic sources","Vehicles, brick kilns, industry, biomass burning, construction dust, open waste burning","Source class, 4 marks","Kathmandu's vehicle fleet + kilns + winter biomass smoke"],
["Primary vs secondary pollutants","Primary emitted directly (CO, SO₂, PM); secondary formed in air (ozone, PAN, acid rain components)","Classification, 3 marks","O₃ is secondary — made from NOx + VOCs in sunlight"],
["Health effects","Respiratory and cardiac disease, reduced lung growth in children, carcinogenesis (PM2.5 penetrates alveoli and blood)","Effects, 4–5 marks","PM2.5 is the metric most tied to mortality"],
["Control measures","Catalytic converters, emission standards (Euro norms), cleaner fuel, kiln technology, public transport, electric vehicles, scrubbers and filters","Control list, 4–5 marks","Nepal's EV import growth and brick-kiln conversion"]
],
t2rows:[
["Primary vs secondary pollutant","Emitted directly vs formed chemically in air — a time-and-chemistry distinction","The central contrast, 3 marks","SO₂ primary; the H₂SO₄ of acid rain secondary"],
["PM2.5 vs PM10","PM2.5 penetrates to alveoli and bloodstream; PM10 mostly upper airways — size decides harm","Health contrast, 3 marks","PM2.5 drives the strictest standards"],
["Photochemical smog vs classical smog","Photochemical: sunny cities, O₃ and PAN, brown haze (Los Angeles); classical: cold coal smoke, SO₂ fog (London 1952)","Smog contrast, 4 marks","Different chemistry, different weather"],
["Indoor vs outdoor pollution","Indoor: cookstove smoke, radon, damp mould — often worse in rural Nepali homes; outdoor: traffic and kilns","Nepal-relevant contrast","Solid-fuel cooking is a top health risk"],
["Scrubber vs catalytic converter","Scrubber treats industrial gas streams (wets and absorbs SO₂); catalytic converter treats vehicle exhaust (converts CO/NOx)","Technology contrast","Stationary vs mobile source technology"]
],
t3rows:[
["Definition and measurement","Pollutant classes + AQI components","2–3 marks"],
["Sources (natural + anthropogenic)","Two source classes with local examples","3–4 marks"],
["Major pollutants and effects","CO, SO₂, NOx, PM, O₃ — source→effect pairs","4–5 marks"],
["Smog types and acid rain","Photochemical vs classical; acid rain formation","3–4 marks"],
["Health consequences","Respiratory, cardiac, carcinogenic effects","3–4 marks"],
["Control measures","Source technology, fuel policy, urban planning","4 marks, Nepal examples credit"]
],
tableNote:"Tables 1–2 fix the pollutant triangles and the two contrasts NEB loves (primary/secondary, PM2.5/PM10); Table 3 is the marks map for the structured answer.",
figs:"Fig. 1 (D1) is the Kathmandu winter-inversion diagram: valley bowl, cold trapped layer, emission sources below. Fig. 2 (D2) traces acid rain: SO₂/NOx → oxidation → H₂SO₄/HNO₃ → deposition. The external plate (D3) shows AQI colour bands; the comparison figure (D4) contrasts photochemical vs classical smog conditions.",
examplesLead:"Six worked angles, each with the reasoning an examiner rewards:",
examples:[
["<strong>Explain Kathmandu's winter spike.</strong> Temperature inversion traps cold polluted air in the valley bowl while emissions continue — geography + meteorology + emissions, all three named."].join(""),
["<strong>Build the pollutant triangle.</strong> PM2.5: brick kilns and vehicles (source) → alveolar penetration and cardiac strain (effect) → Euro-standard filters and EVs (control). One pollutant, three marks."].join(""),
["<strong>Why is O₃ secondary?</strong> It is manufactured in air from NOx + VOCs under sunlight — no tailpipe emits it; the chemistry places it in the secondary class."].join(""),
["<strong>Contrast the two smogs.</strong> London 1952 = cold, coal, SO₂ fog; Los Angeles = sun, cars, ozone — one killed in days, the other grinds health for years."].join(""),
["<strong>Indoor killer.</strong> Biomass cookstoves in rural homes expose women and children to smoke equal to dozens of cigarettes daily — indoor control (clean cooking) is health policy."].join(""),
["<strong>Control economics.</strong> Nepal's electric two- and three-wheeler growth attacks the largest urban source at its origin — transport electrification as air-quality policy."].join("")
],
termsLead:"Definitions below are written to be quoted directly in NEB answers — pollutant, source, effect, control:",
exam:"<strong>NEB map.</strong> Long questions ask \"Discuss the causes, effects and control of air pollution\" (2080, 2078, 2075). Short questions (2–3 marks) define PM2.5 or primary/secondary pollutants. MCQs pair pollutants with sources. <strong>Tricks:</strong> answer in source→effect→control order per pollutant — the structure itself earns marks.",
selfcheck:"<strong>Self-check.</strong> (1) Can you build source→effect→control for three pollutants? (2) Can you explain the inversion mechanism in three sentences? (3) Can you contrast the two smogs with their chemistries?",
},
"content/notes/concepts/class-12/biology/environmental-issues/02-water-pollution-causes-effects-and-control.html": {
intro:"<strong>Water pollution</strong> is the addition of substances — sewage, industrial effluent, agricultural runoff, pathogens, heat — that degrade water's quality for life and use. The topic matters because water carries pollution downstream and through food chains, and because NEB asks \"causes, effects and control\" alongside BOD and eutrophication, its two favourite concepts. The Nepal hook: the Bagmati through Kathmandu receives untreated sewage while remaining a living river downstream — one river, two problems. This note moves definition → sources → BOD logic → eutrophication → biomagnification → control, and by the end you should be able to explain both BOD and eutrophication step by step.",
lead:"Learn BOD first — it converts \"dirty water\" into a number — and eutrophication becomes a straightforward consequence rather than a memorised list.",
t1rows:[
["Definition and pollutant classes","Physical (heat, sediment), chemical (nutrients, metals, pesticides) and biological (pathogens) degradation of water","Definition + classes, 2–3 marks","Sewage is the biggest single load in most Nepali rivers"],
["Point vs non-point sources","Point: a pipe/outfall (factory, sewer); non-point: diffuse runoff (fields, roads) — law and control differ","Source contrast, 3 marks","Runoff is harder to regulate than a pipe"],
["BOD — the key number","Biochemical oxygen demand: oxygen microbes need to decompose organic matter in a water sample over 5 days; high BOD = high organic pollution","Definition, 3–4 marks","Clean water BOD < 1–2 mg/L; sewage runs far higher"],
["Eutrophication mechanism","Nutrient enrichment (N, P) → algal bloom → bloom dies → decomposers consume oxygen → hypoxia → fish kill and dead zones","The causal chain, 5 marks","Lake-detergent-and-fertiliser classic"],
["Pathogens and disease","Faecal coliforms signal sewage contamination; cholera, typhoid, diarrhoea follow","Health link, 3 marks","Nepal's monsoon diarrhoea season"],
["Control measures","Sewage treatment (primary/secondary/tertiary), effluent standards, watershed management, constructed wetlands, community monitoring","Control list, 4–5 marks","Sungava/Namaste wastewater wetlands and Bagmati clean-up drives"]
],
t2rows:[
["BOD vs COD","BOD is biological demand over 5 days; COD is chemical oxidation of all oxidisable matter (faster, includes non-biodegradable) — biological vs total load","Measurement contrast, 3–4 marks","Industrial effluent may show high COD with modest BOD"],
["Eutrophication vs organic pollution","Eutrophication is nutrient-driven algal oxygen demand; organic sewage is direct microbial oxygen demand — different inputs, same suffocation endpoint","Mechanism contrast","Fertiliser runoff vs raw sewage"],
["Point vs non-point control","Point sources: treatment plants and permits; non-point: buffer strips, crop management, urban drainage design","Control contrast","One requires engineering, the other land management"],
["Primary vs secondary treatment","Primary: physical settling removes solids; secondary: biological oxidation removes dissolved organics (activated sludge)","Treatment contrast, 4 marks","BOD falls most across the secondary step"],
["Biomagnification in water","Mercury and persistent pesticides concentrate up aquatic chains — water → plankton → fish → human","Food-chain link","Minamata mercury disease is the textbook case"]
],
t3rows:[
["Definition and pollutant classes","Physical, chemical, biological with examples","2–3 marks"],
["Point vs non-point sources","Definitions + control implications","3 marks"],
["BOD","Definition, 5-day test, meaning of high/low","3–4 marks"],
["Eutrophication chain","Nutrients → bloom → decay → hypoxia → fish kill","5 marks, chain order marked"],
["Health and biomagnification","Pathogens, mercury/pesticide magnification","3–4 marks"],
["Control measures","Treatment stages, wetlands, watershed policy","4 marks"]
],
tableNote:"Tables 1–2 fix BOD against COD and eutrophication against sewage — the two contrasts NEB marks; Table 3 is the marks map, and the eutrophication chain alone is worth 5.",
figs:"Fig. 1 (D1) is the eutrophication cycle drawn as four steps around a lake with oxygen bars falling. Fig. 2 (D2) shows the sewage treatment train: primary settling → secondary aeration → tertiary polish, with BOD dropping at each stage. The external plate (D3) shows the Bagmati clean-up campaign; the comparison figure (D4) contrasts a point outfall with diffuse field runoff.",
examplesLead:"Six worked angles, each with the reasoning an examiner rewards:",
examples:[
["<strong>Narrate eutrophication in five links.</strong> Fertiliser/detergent nutrients → algal bloom → bloom death → microbial decomposition consumes O₂ → fish die of hypoxia. Five links, five marks."].join(""),
["<strong>Interpret a BOD value.</strong> BOD 200 mg/L = heavy organic load (sewage); BOD 1 mg/L = clean — quote both endpoints to show you understand the scale."].join(""),
["<strong>Why does COD exceed BOD in industrial waste?</strong> Chemical oxidation also counts non-biodegradable organics (dyes, solvents) that microbes will not touch — the chemistry sees more than the biology."].join(""),
["<strong>Contrast two treatments.</strong> Primary removes settleable solids physically; secondary runs microbes on dissolved organics — the activated-sludge step is where BOD collapses."].join(""),
["<strong>Nepal application.</strong> The Bagmati receives most Kathmandu sewage untreated; constructed wetlands and interceptors are the feasible mid-size fixes for a valley river."].join(""),
["<strong>Biomagnify in one line.</strong> Mercury at 0.001 ppm in water becomes ~1 ppm in large fish — a thousand-fold climb that makes top predators unsafe to eat."].join("")
],
termsLead:"Definitions below are written to be quoted directly in NEB answers — term, mechanism, then the number or example that proves it:",
exam:"<strong>NEB map.</strong> Long questions ask \"Discuss causes, effects and control of water pollution\" with BOD/eutrophication sub-parts (2080, 2079, 2076). Short questions (2–3 marks) define BOD or COD. MCQs order treatment stages and BOD values. <strong>Tricks:</strong> define BOD with the 5-day detail and the direction of the scale — omitting the five days loses a mark every year.",
selfcheck:"<strong>Self-check.</strong> (1) Can you define BOD completely, including the time frame? (2) Can you draw the eutrophication chain with the oxygen arrow falling? (3) Can you explain why COD > BOD for industrial effluent?",
},
"content/notes/concepts/class-12/biology/environmental-issues/03-solid-waste-management.html": {
intro:"<strong>Solid waste management</strong> is the collection, transport, processing and disposal of non-liquid discarded material, ordered by the waste hierarchy: reduce, reuse, recycle, recover, and only then dispose. The topic matters because open dumping — the default in many Nepali municipalities — burns, leaches and breeds disease, while the hierarchy turns waste into resources. The Nepal hook: the Banchare Danda landfill now receiving Kathmandu's waste after the Sisdol crisis shows the whole problem chain — collection, transport, residents' protest, leachate. This note moves waste types → the hierarchy → treatment technologies (composting, biogas, incineration, sanitary landfill) → hazards of open dumping → Nepal practice, and by the end you should be able to order the hierarchy and defend one technology per waste type.",
lead:"Keep the hierarchy order fixed — reduce first, landfill last — because the order is itself marked, and each technology belongs to one rung.",
t1rows:[
["Waste classification","Biodegradable (food, garden), recyclable (paper, glass, metal, plastic), hazardous (batteries, e-waste, biomedical), inert (construction)","Classes, 3 marks","Class decides the correct treatment route"],
["The waste hierarchy","Reduce → reuse → recycle → recover (energy/compost) → dispose (landfill)","Ordered list, 3–4 marks","Most-prevented option first, disposal last"],
["Composting and vermicomposting","Aerobic microbial decomposition of organics into manure; worms accelerate and enrich the process","Technology, 3 marks","Household and ward-level composting in Nepali towns"],
["Biogas from organic waste","Anaerobic digestion yields methane for cooking and slurry as fertiliser","Technology, 3 marks","Nepal's household biogas programme is a model"],
["Sanitary landfill vs open dumping","Sanitary: lined cells, daily cover, leachate collection, gas capture; open dumping: none of these","Contrast, 4 marks","Leachate contaminating groundwater is the dump's signature harm"],
["Incineration and energy recovery","Controlled burning reduces volume ~90% and can generate heat/power; requires emission control (dioxins, heavy metals)","Technology, 3 marks","Only for fractions that cannot be recycled"]
],
t2rows:[
["Reduce vs recycle","Reduce prevents waste from existing; recycle reprocesses waste that exists — prevention beats remediation, which is why reduce ranks first","Hierarchy contrast, 3 marks","Refusing a plastic bag vs recycling one"],
["Compost vs anaerobic digestion","Composting is aerobic, yielding manure and heat; digestion is anaerobic, yielding methane and slurry — air regime decides the product","Technology contrast","Garden waste vs dung-based systems"],
["Sanitary landfill vs incineration","Landfill buries with controls (slow, land-hungry); incineration burns to volume reduction (fast, emission-loaded)","Disposal contrast","Volume vs land trade-off"],
["Biodegradable vs hazardous waste","Biodegradables can enter compost/biogas; hazardous fractions need segregated, licensed handling — mixing them ruins both routes","Class contrast","Batteries in compost poison the output"],
["Open dumping vs sanitary landfill","The dump's harms — smoke, leachate, vectors, slope collapse (Sisdol) — are exactly the controls a sanitary landfill installs","Nepal-relevant contrast","Banchare Danda's liners and leachate plant"]
],
t3rows:[
["Waste classes","Four classes with one example each","3 marks"],
["Waste hierarchy","Five ordered rungs with meaning","3–4 marks, order marked"],
["Composting/biogas","Aerobic vs anaerobic products","3 marks"],
["Sanitary landfill design","Liner, leachate, gas, daily cover","4 marks, components marked"],
["Incineration with caveats","Volume reduction + emission controls","3 marks"],
["Nepal practice","Collection gaps, Sisdol/Banchare Danda, ward composting","Application credit"]
],
tableNote:"Tables 1–2 fix each technology's input and product and the contrasts NEB marks (reduce/recycle, compost/digestion, landfill/incineration); Table 3 is the marks map.",
figs:"Fig. 1 (D1) is the five-rung hierarchy pyramid with one example per rung. Fig. 2 (D2) is a sanitary-landfill cross-section: liner, leachate pipes, gas wells, daily soil cover. The external plate (D3) shows a ward-level compost unit; the comparison figure (D4) contrasts open dump vs sanitary landfill profiles.",
examplesLead:"Six worked angles, each with the reasoning an examiner rewards:",
examples:[
["<strong>Order the hierarchy with one act each.</strong> Refuse packaging (reduce) → refill bottles (reuse) → segregate plastics (recycle) → compost kitchen waste (recover) → residual to lined landfill (dispose). Five rungs, five acts."].join(""),
["<strong>Explain the leachate problem.</strong> Rain percolating through waste dissolves organics and metals; without a liner it reaches wells — the mechanism behind dump-site health complaints."].join(""),
["<strong>Match waste to route.</strong> Kitchen waste → compost/biogas; PET bottles → recycling; expired medicine → hazardous stream; rubble → inert fill — four routes, four decisions."].join(""),
["<strong>Why does mixing ruin compost?</strong> A few batteries or clinic waste contaminate a whole compost batch with heavy metals and pathogens — segregation precedes technology."].join(""),
["<strong>Compare the two disposals.</strong> Incineration wins on volume and land, loses on emissions and cost; landfill wins on simplicity, loses on land and leachate — the trade-off is the answer."].join(""),
["<strong>Nepal application.</strong> The Sisdol→Banchare Danda shift shows the full chain: no sanitary design → crisis → engineered cells with leachate treatment; the lesson is design before volume."].join("")
],
termsLead:"Definitions below are written to be quoted directly in NEB answers — term, definition, then the Nepali example:",
exam:"<strong>NEB map.</strong> Long questions ask \"Discuss solid waste management methods\" (2079, 2076 variants). Short questions (2–3 marks) define the hierarchy or one technology. MCQs match waste classes to treatments. <strong>Tricks:</strong> write the hierarchy in order and mark the direction — reversing reduce and recycle is a common self-inflicted loss.",
selfcheck:"<strong>Self-check.</strong> (1) Can you recite the hierarchy in order with one example per rung? (2) Can you draw the sanitary-landfill cross-section with its four controls? (3) Can you argue compost vs biogas for a given waste type?",
},
"content/notes/concepts/class-12/biology/environmental-issues/04-nuclear-radiation-hazards.html": {
intro:"<strong>Nuclear radiation hazards</strong> arise from ionising radiation — alpha, beta, gamma and neutron emissions — released by nuclear accidents, weapons, waste and some industrial/medical sources. Ionising radiation strips electrons from molecules, breaking DNA directly and through free radicals. The topic matters because the effects are uniquely long-lived (isotope half-lives) and uniquely heritable (mutations in germ cells), and NEB asks \"sources, effects and control of radiation hazards\" as a structured long question. The Nepal hook: high-altitude communities receive more cosmic radiation, and Radon accumulates in some homes — radiation is also a background reality, not only an accident story. This note moves radiation types → sources → biological effects (somatic and genetic) → protection principles → accident cases, and by the end you should be able to separate somatic from genetic effects cleanly.",
lead:"Sort everything into the dose framework — type of radiation, dose received, duration, tissue — because all effects and protections follow from dose.",
t1rows:[
["Radiation types","Alpha (heavy, stopped by paper, dangerous if inhaled/ingested), beta (stopped by aluminium), gamma (penetrating, needs lead/concrete), neutrons (make materials radioactive)","Types, 3–4 marks","External hazard: gamma; internal hazard: alpha"],
["Sources — natural and anthropogenic","Natural: cosmic rays, radon, K-40 in food; anthropogenic: nuclear weapons, reactor accidents, medical uses, waste","Source classes, 3 marks","Medical X-rays dominate artificial exposure"],
["Units of dose","Becquerel (activity), Gray (absorbed dose), Sievert (biologically weighted dose)","Units, 2–3 marks","Sv is the unit that tracks harm"],
["Somatic effects","Damage to the exposed body: radiation burns, radiation sickness, cataracts, cancers (leukaemia) — probability and severity rise with dose","Effects, 4 marks","Acute whole-body dose thresholds determine sickness severity"],
["Genetic effects","Damage to germ cells → mutations passed to offspring; heritable risk, no threshold assumed in protection standards","Effects, 3–4 marks","The somatic/genetic split is the most-marked contrast"],
["Protection principles","Time (less exposure), distance (inverse-square falloff), shielding (dense material), containment and waste isolation","ALARA framework, 4 marks","Distance quadruples protection per doubling"]
],
t2rows:[
["Alpha vs gamma hazard","Alpha barely penetrates skin but is lethal inside the body (inhaled dust); gamma passes through the body from outside — external vs internal logic","The central contrast, 4 marks","Polonium ingestion vs X-ray room walls"],
["Somatic vs genetic effects","Somatic harms the exposed individual only; genetic harms descendants via germ-cell mutation","The classic 4-mark contrast","Burns/cancer vs heritable mutation"],
["Half-life vs radiotoxicity","Half-life measures decay rate, not danger; long-lived isotopes persist but may emit weakly — danger needs both decay rate and biology","Conceptual distinction","Cs-137 (~30 y) vs Pu-239 (~24,000 y) differ in both"],
["Chernobyl vs Fukushima","Chernobyl (1986): graphite fire, massive immediate release, exclusion zone; Fukushima (2011): tsunami loss of cooling, controlled release, evacuation — accident types differ","Case contrast, 4 marks","Design and containment determined outcomes"],
["Radiation vs chemical toxicity","Radiation harms by ionisation independent of chemistry; chemical poisons act molecularly — one cause, many endpoints vs many causes, specific endpoints","Mechanism contrast","Lead poisoning vs gamma exposure"]
],
t3rows:[
["Radiation types and penetration","Alpha, beta, gamma, neutron with stopping materials","3–4 marks"],
["Sources of exposure","Natural background + artificial sources","3 marks"],
["Dose units","Bq, Gy, Sv — what each measures","2–3 marks"],
["Somatic effects","Burns, sickness, cancer by dose band","4 marks"],
["Genetic effects","Germ-cell mutation and heritability","3–4 marks"],
["Protection and case studies","Time/distance/shielding; Chernobyl vs Fukushima","4 marks"]
],
tableNote:"Tables 1–2 fix each radiation type's stopping material and each effect's target (body vs descendants); Table 3 is the marks map — the somatic/genetic contrast is the anchor.",
figs:"Fig. 1 (D1) shows penetration: paper stops alpha, aluminium stops beta, lead blocks gamma — the three-barrier figure every examiner expects. Fig. 2 (D2) splits dose effects into somatic (body) and genetic (germ cells → offspring) branches. The external plate (D3) maps the Chernobyl exclusion zone; the comparison figure (D4) contrasts external gamma exposure with internal alpha exposure.",
examplesLead:"Six worked angles, each with the reasoning an examiner rewards:",
examples:[
["<strong>Justify each shield.</strong> Alpha's mass stops it in centimetres of air; beta needs a few mm of metal; gamma needs dense thickness — penetration decides the barrier."].join(""),
["<strong>Why is alpha safe outside, deadly inside?</strong> Dead skin stops external alpha; inside the lung, every ionisation lands within micrometres of living cells — geometry converts weak into lethal."].join(""),
["<strong>Separate the effects.</strong> A worker develops leukaemia years later (somatic); his grandchildren show a new mutation (genetic) — one exposure, two target classes."].join(""),
["<strong>Apply distance.</strong> Doubling distance quarters dose (inverse-square law) — the cheapest protection is a step backwards."].join(""),
["<strong>Contrast the accidents.</strong> Chernobyl burned its core without containment; Fukushima lost cooling but held containment longer — the engineering lesson is containment + decay heat removal."].join(""),
["<strong>Nepal application.</strong> Radon testing in ground-floor rooms and cosmic exposure awareness for high-altitude aviation are the locally relevant radiation issues — background, not meltdown."].join("")
],
termsLead:"Definitions below are written to be quoted directly in NEB answers — term, physical meaning, then the protection it implies:",
exam:"<strong>NEB map.</strong> Long questions ask \"Discuss nuclear radiation hazards: sources, effects, protection\" (2079, 2077 variants). Short questions (2–3 marks) contrast alpha/gamma or somatic/genetic effects. MCQs pair radiation types with barriers. <strong>Tricks:</strong> draw the three-barrier figure — it answers three separate mark points at once.",
selfcheck:"<strong>Self-check.</strong> (1) Can you match each radiation type to its stopping material? (2) Can you state the somatic/genetic contrast with an example each? (3) Can you explain the inverse-square protection rule?",
},
"content/notes/concepts/class-12/biology/environmental-issues/05-greenhouse-effect-global-warming-climate-change.html": {
intro:"The <strong>greenhouse effect</strong> is the natural trapping of outgoing long-wave radiation by atmospheric gases (CO₂, CH₄, N₂O, water vapour, CFCs); <strong>global warming</strong> is its anthropogenic intensification; <strong>climate change</strong> is the full set of resulting shifts — temperature, rainfall, extremes, sea level. The topic matters because it is the standard NEB long question and the century's dominant environmental theme. The Nepal hook: Himalayan glaciers feeding Nepal's rivers are the country's most visible climate asset at risk. This note moves the mechanism → gases and sources → warming evidence → impacts (Nepal-specific) → responses (mitigation and adaptation), and by the end you should be able to explain the mechanism physically and list impacts and responses in order.",
lead:"Nail the physical mechanism first — short-wave in, long-wave out, GHGs intercept — because every later claim hangs off that one diagram.",
t1rows:[
["Greenhouse mechanism","Solar short-wave radiation passes in; Earth reradiates long-wave (infrared); GHGs absorb and reradiate it back — the surface warms like a car under glass","Mechanism, 4 marks","Without the effect Earth averages ~−18°C, not ~15°C"],
["Major greenhouse gases and sources","CO₂ (fossil fuel, deforestation), CH₄ (livestock, rice paddies, landfills, leaks), N₂O (fertiliser), CFCs/HFCs (refrigerants), water vapour (feedback)","Gases + sources, 4–5 marks","Methane traps far more heat per molecule than CO₂"],
["Global warming vs climate change","Warming is the temperature trend; climate change includes rainfall shifts, extremes, ocean changes — warming is one symptom of the larger change","Concept contrast, 3 marks","\"Climate change\" is the broader scientific term"],
["Evidence","Rising global mean temperature, shrinking glaciers and ice sheets, sea-level rise, ocean warming and acidification, shifting species ranges","Evidence list, 3–4 marks","Nepal's temperature rise exceeds the global average in the Himalaya"],
["Impacts — Nepal focus","Glacial retreat and GLOF risk, changing monsoon reliability, shifts in farming zones, biodiversity movement upslope, water security","Nepal impacts, 4–5 marks","Tsho Rolpa glacial lake risk management"],
["Responses — mitigation and adaptation","Mitigation: cut emissions (renewables, efficiency, forests as sinks); adaptation: adjust to change (drought varieties, water storage, early warning)","Response split, 4 marks","Nepal's climate policy: forests + hydropower + adaptation plans"]
],
t2rows:[
["Greenhouse effect vs ozone depletion","Both atmospheric problems but different: GHGs trap infrared (climate); CFCs destroy stratospheric ozone (UV shield)","The classic contrast, 4 marks","One warms the surface, the other lets UV through"],
["Mitigation vs adaptation","Mitigation addresses the cause (cut emissions); adaptation addresses the consequence (live with change) — cause vs effect responses","Response contrast, 4 marks","Solar plants vs drought-tolerant seed"],
["CH₄ vs CO₂ potency","CH₄ traps ~25–30× more heat per molecule over a century but decays faster (~12 y vs centuries) — potency vs persistence","Gas contrast","Cutting methane buys fast climate relief"],
["Weather vs climate","Weather is the atmosphere now; climate is the statistical average over decades — one cold day refutes nothing","Conceptual distinction","Trends, not anecdotes, are evidence"],
["El Niño vs global warming","El Niño is interannual Pacific variability; global warming is a secular energy-imbalance trend — fluctuation vs trend","Timescale contrast","Short-term variability sits on a rising baseline"]
],
t3rows:[
["Greenhouse mechanism","Short-wave in, long-wave intercepted, surface warms","4 marks, diagram expected"],
["Gases and their sources","CO₂, CH₄, N₂O, CFCs with human sources","4 marks"],
["Warming vs climate change","Temperature trend vs full-system change","3 marks"],
["Evidence of change","Temperature, ice, sea level, biology","3–4 marks"],
["Nepal impacts","Glaciers/GLOF, monsoon, agriculture, biodiversity","4–5 marks, Nepal examples required"],
["Responses","Mitigation vs adaptation with local examples","4 marks"]
],
tableNote:"Tables 1–2 carry the mechanism's gases and the two contrasts NEB marks (greenhouse vs ozone, mitigation vs adaptation); Table 3 is the marks map — the mechanism diagram leads the answer.",
figs:"Fig. 1 (D1) is the greenhouse mechanism: incoming short-wave arrows, surface, outgoing long-wave arrows intercepted and reradiated by a GHG layer. Fig. 2 (D2) traces Himalayan impacts: warming → glacial retreat → lake growth → GLOF risk → downstream exposure. The external plate (D3) shows the global temperature curve; the comparison figure (D4) contrasts mitigation and adaptation measures.",
examplesLead:"Six worked angles, each with the reasoning an examiner rewards:",
examples:[
["<strong>Explain the mechanism physically.</strong> Sunlight (short-wave) enters easily; infrared leaving the surface is absorbed and re-emitted by GHGs — an energy imbalance that warms the surface until flows rebalance."].join(""),
["<strong>Rank gases by leverage.</strong> CO₂ dominates by volume; CH₄ dominates per molecule; N₂O from fertiliser is the sleeper — ranked reasoning, not a memorised list."].join(""),
["<strong>Separate effect from change.</strong> The natural greenhouse effect keeps Earth habitable (~+33°C); the enhanced effect is the human addition — the distinction answers \"is the greenhouse effect bad?\" precisely."].join(""),
["<strong>Explain a GLOF in four links.</strong> Warming → glacier retreat → meltwater lake grows behind a moraine dam → dam fails → flood downstream. Nepal's Tsho Rolpa lowering is the managed version."].join(""),
["<strong>Match response to problem.</strong> Emissions are the cause → mitigation (renewables, forests); impact is the reality → adaptation (storage, resilient crops) — pairing each measure with its target earns the marks."].join(""),
["<strong>Nepal application.</strong> Hydropower is both Nepal's mitigation asset (clean energy exports) and its climate risk (flow variability) — the same river, two policy readings."].join("")
],
termsLead:"Definitions below are written to be quoted directly in NEB answers — term, mechanism, then the Nepali example:",
exam:"<strong>NEB map.</strong> Long questions ask \"Explain the greenhouse effect and discuss global warming/climate change\" (2080, 2079, 2077 — a fixture). Short questions (2–3 marks) list GHGs or contrast mitigation/adaptation. MCQs pair gases with sources. <strong>Tricks:</strong> the mechanism diagram must show both arrow types — incoming short-wave and outgoing long-wave — or the explanation collapses.",
selfcheck:"<strong>Self-check.</strong> (1) Can you draw the two-arrow mechanism from memory? (2) Can you state each major GHG with its human source? (3) Can you pair three Nepali impacts with one mitigation and one adaptation response each?",
},
"content/notes/concepts/class-12/biology/environmental-issues/06-ozone-layer-depletion.html": {
intro:"The <strong>ozone layer</strong> is stratospheric O₃ (peak ~20–25 km) that absorbs harmful UV-B before it reaches the surface; <strong>depletion</strong> is its thinning by chlorine and bromine released from CFCs and halons — the Antarctic \"ozone hole\" being the extreme seasonal case. The topic matters because it is the companion contrast to the greenhouse topic (both atmospheric, different physics) and because it is the one environmental problem the world has visibly fixed — the Montreal Protocol. The Nepal hook: high-altitude Nepal receives stronger UV, so depletion hits trekkers and farmers harder than sea-level populations. This note moves ozone's role → depletion chemistry → effects → Montreal Protocol response, and by the end you should be able to write the chlorine-catalytic cycle and list the UV effects.",
lead:"Learn the catalytic cycle as chemistry, not trivia — one chlorine atom destroys many ozone molecules — because the cycle diagram is the question's core.",
t1rows:[
["Ozone layer and its role","O₃ in the stratosphere absorbs most UV-B (and UV-C), shielding DNA, skin, eyes and crops","Role definition, 3 marks","\"Good up high, bad nearby\" — ground-level ozone is a pollutant, stratospheric ozone is a shield"],
["Depletion chemistry","CFCs are inert in the lower atmosphere, rise slowly, and are split by hard UV in the stratosphere → Cl atoms released","Mechanism step 1, 3–4 marks","CFCl₃ + UV → Cl radicals"],
["Catalytic cycle","Cl + O₃ → ClO + O₂; ClO + O → Cl + O₂ — the chlorine is regenerated, so one atom destroys ~100,000 ozone molecules","The cycle, 5 marks","Catalysis is why tiny concentrations cause big holes"],
["Antarctic hole mechanism","Polar stratospheric clouds in the -80°C winter convert reservoir species to active Cl; spring sunlight then drives the cycle — ice chemistry + sunlight","Why Antarctica, 4 marks","Hole forms in spring, recovers in summer"],
["Effects of UV-B increase","Skin cancers and cataracts in humans, immune suppression, damage to phytoplankton and crops, polymer degradation","Effects, 4 marks","Each 1% ozone loss ≈ ~2–3% skin-cancer rise"],
["Montreal Protocol (1987)","Phased out CFC/halon production globally; replaced by HCFCs then HFCs (and now HFC phase-down) — the most successful environmental treaty","Response, 4 marks","Ozone layer on track for recovery mid-century"]
],
t2rows:[
["Stratospheric vs ground-level ozone","Stratospheric ozone protects (absorbs UV); ground-level ozone pollutes (photochemical smog, respiratory harm) — same molecule, opposite roles","The classic contrast, 4 marks","Good up high, bad nearby"],
["Ozone depletion vs greenhouse effect","Depletion: CFCs release Cl that catalytically destroys O₃ (UV shielding lost); greenhouse: GHGs trap infrared (energy trapped) — different gases, physics and effects","The companion contrast, 4–5 marks","CFCs happen to do both — a shared culprit"],
["CFCs vs HFCs","CFCs destroy ozone (chlorine); HFCs are chlorine-free but are potent GHGs — solving ozone created a climate problem","Substitute contrast","The Kigali Amendment addresses HFCs"],
["Polar hole vs global thinning","The Antarctic hole is seasonal and chemistry-specific; mid-latitude thinning is smaller and slower — location matters through polar cloud chemistry","Scale contrast","Why the hole is at the South Pole, not Kathmandu"],
["Montreal vs Kyoto","Montreal fixed ozone (production bans worked); Kyoto targeted GHG emissions (weaker compliance) — one treaty succeeded where the other struggled","Treaty contrast","Clear targets + substitutes = success"]
],
t3rows:[
["Ozone layer role","UV-B absorption and its biological meaning","3 marks"],
["Depletion chemistry","CFC breakdown releasing chlorine","3–4 marks"],
["Catalytic cycle","Two-step Cl cycle with regeneration","5 marks, the core diagram"],
["Antarctic hole","Polar clouds + spring sunlight mechanism","3–4 marks"],
["Effects of increased UV-B","Health, ecosystem, materials","4 marks"],
["Montreal Protocol","Phasing, substitutes, recovery trajectory","4 marks"]
],
tableNote:"Tables 1–2 carry the catalytic chemistry and the two contrasts NEB marks (ozone roles, ozone vs greenhouse); Table 3 is the marks map — the cycle diagram leads.",
figs:"Fig. 1 (D1) is the chlorine catalytic cycle: two reactions in a loop with Cl regenerated. Fig. 2 (D2) shows the atmosphere in cross-section with the ozone layer marked and UV-B arrows partly absorbed. The external plate (D3) shows satellite ozone-hole maps over years; the comparison figure (D4) contrasts stratospheric shield vs ground-level smog ozone.",
examplesLead:"Six worked angles, each with the reasoning an examiner rewards:",
examples:[
["<strong>Write the cycle from memory.</strong> Cl + O₃ → ClO + O₂, then ClO + O → Cl + O₂; net result O₃ + O → 2O₂ with chlorine unchanged — the regenerated atom is the exam point."].join(""),
["<strong>Explain \"one atom, 100,000 molecules.\"</strong> Chlorine is a catalyst: it is consumed in step one and reborn in step two, so it keeps destroying until it leaves the stratosphere."].join(""),
["<strong>Why the South Pole?</strong> Only there do -80°C polar stratospheric clouds activate chlorine reservoirs each winter; spring light then runs the cycle — ice chemistry explains the geography."].join(""),
["<strong>Separate the two ozone stories.</strong> Ground-level ozone (smog) harms lungs at the surface; stratospheric ozone shields life — the same molecule with opposite roles by altitude."].join(""),
["<strong>Quantify the health link.</strong> Ozone loss raises UV-B; roughly 1% loss ≈ 2–3% more skin cancer — the number that converts chemistry into public health."].join(""),
["<strong>Nepal application.</strong> At 4,000 m the thinner atmosphere plus any depletion raises UV dose for trekkers and field farmers — sunscreen and UV eyewear are depletion-era prescriptions."].join("")
],
termsLead:"Definitions below are written to be quoted directly in NEB answers — term, chemistry, then the consequence:",
exam:"<strong>NEB map.</strong> Long questions ask \"Explain ozone layer depletion: causes, effects and remedies\" (2080, 2078, 2076); the catalytic cycle is the expected diagram. Short questions (2–3 marks) contrast the two ozone roles or name the protocol. MCQs pair CFCs with chlorine chemistry. <strong>Tricks:</strong> name the Montreal Protocol with its year — the treaty detail is a standing half-mark.",
selfcheck:"<strong>Self-check.</strong> (1) Can you write both reactions of the catalytic cycle? (2) Can you explain why the hole forms over Antarctica and not elsewhere? (3) Can you argue why Montreal succeeded where climate treaties struggle?",
},
"content/notes/concepts/class-12/biology/environmental-issues/07-rainwater-harvesting-and-wasteland-development.html": {
intro:"<strong>Rainwater harvesting</strong> captures and stores rain where it falls — rooftop tanks, recharge pits, pond systems — turning a seasonal surplus into dry-season supply; <strong>wasteland development</strong> restores degraded, unproductive land to useful ecology or production through afforestation, soil conservation and water management. The topic matters because both are the practical, decentralised answers to Nepal's twin problems: too much monsoon water, too little in the dry season, and degraded slopes. NEB asks both as application questions. This note moves harvesting methods → storage vs recharge → wasteland causes and types → reclamation techniques → Nepal cases, and by the end you should be able to propose a matched pair of techniques for a given site.",
lead:"Keep the two topics paired — water captured above and land restored below — because both fail or succeed through the same agent: soil and slope management.",
t1rows:[
["Rainwater harvesting — definition","Collection and storage/conveyance of rainwater for direct use or groundwater recharge","Definition, 2–3 marks","Rooftop tank at a Kathmandu school"],
["Rooftop harvesting components","Catchment surface → gutters → first-flush diverter → filter → storage tank; sizing by roof area × rainfall","System parts, 3–4 marks","1,000 m² roof in Kathmandu can yield ~1.5 million litres/year"],
["Recharge structures","Percolation pits, trenches, recharge wells and check dams that send runoff into aquifers rather than tanks","Groundwater focus, 3 marks","Check dams on degraded slopes recharge springs"],
["Wasteland — definition and causes","Unproductive degraded land from deforestation, overgrazing, mining, salinity, erosion and gully formation","Definition + causes, 3 marks","Slope terraces abandoned after landslides"],
["Wasteland types","Gullied land, degraded forest, waterlogged/saline land, strip-mined land, lateritic upland","Classification, 3 marks","Chure hills' erosion gullies"],
["Reclamation techniques","Afforestation with native species, contour bunding and terracing, check dams, agroforestry, gully plugging, legume-based soil rebuilding","Technique list, 4–5 marks","Community forestry restoring mid-hill slopes"]
],
t2rows:[
["Storage vs recharge harvesting","Storage keeps water above ground for direct use; recharge sends it below ground to revive wells and springs — tank vs aquifer","The central contrast, 4 marks","Urban tank vs hill check dam"],
["Wasteland vs fallow land","Wasteland is degraded and losing soil function; fallow is deliberately rested and recoverable — degradation vs intention","Definition contrast","Landslide scar vs a one-season rest field"],
["Contour bunding vs terracing","Bunds are ridges along contour slowing runoff; terraces are cut steps creating flat beds — both conserve water and soil at different intensities","Technique contrast","Slope steepness selects the method"],
["Afforestation vs reforestation","Afforestation plants land that long lacked forest; reforestation replants recently cleared forest — new vs restored cover","Definition contrast","Both count, but baseline differs"],
["Rainwater vs groundwater reliance","Harvesting rain reduces groundwater mining and fluvial flood peaks simultaneously — supply and hazard solved by one measure","Systemic reasoning","Kathmandu's falling water table is the counterfactual"]
],
t3rows:[
["Rainwater harvesting definition","Capture at source for use or recharge","2–3 marks"],
["Rooftop system components","Catchment, gutters, first-flush, filter, tank","3–4 marks"],
["Recharge structures","Pits, trenches, check dams","3 marks"],
["Wasteland definition and causes","Degradation drivers with Nepal examples","3 marks"],
["Wasteland types","Gullied, degraded forest, waterlogged, mined","3 marks"],
["Reclamation techniques","Afforestation, bunding, check dams, agroforestry","4–5 marks"]
],
tableNote:"Tables 1–2 pair each technique with its site logic and each contrast with its dividing line (storage vs recharge, wasteland vs fallow); Table 3 is the marks map for both halves of the question.",
figs:"Fig. 1 (D1) is the rooftop harvesting system: roof, gutter, first-flush diverter, filter, tank, overflow to a recharge pit. Fig. 2 (D2) is a hill cross-section: contour bunds, terraces, check dam in a gully, afforestation above. The external plate (D3) shows a community pond; the comparison figure (D4) contrasts degraded and restored slopes.",
examplesLead:"Six worked angles, each with the reasoning an examiner rewards:",
examples:[
["<strong>Size a rooftop system.</strong> 100 m² roof × 1,500 mm annual rainfall × 0.8 runoff coefficient ≈ 120,000 L/year — one calculation that earns application marks."].join(""),
["<strong>Justify the first-flush diverter.</strong> The first runoff rinses dust, bird droppings and roofs clean; diverting it keeps stored water potable — a small part with a big logic."].join(""),
["<strong>Choose storage or recharge.</strong> Flat urban site with space → tank; sloping rural site with dying springs → check dams and pits — site decides the method."].join(""),
["<strong>Reclaim a gully in four steps.</strong> Plug the head with a check dam → stabilise banks with grass and shrubs → terrace/bund the catchment above → plant deep-rooted natives. Order follows water."].join(""),
["<strong>Why legumes first?</strong> Nitrogen-fixing species rebuild soil fertility cheaply, preparing the site for timber or fruit species — succession planned by the forester."].join(""),
["<strong>Nepal application.</strong> Community forestry reversed mid-hill degradation by aligning user benefit with regrowth — the social technology behind the biological one."].join("")
],
termsLead:"Definitions below are written to be quoted directly in NEB answers — term, definition, then the Nepali example:",
exam:"<strong>NEB map.</strong> Long questions ask \"Describe rainwater harvesting / wasteland reclamation methods\" (2079, 2076 variants). Short questions (2–3 marks) define one structure or contrast storage/recharge. MCQs match structures to purposes. <strong>Tricks:</strong> state the site condition before the technique — \"for a sloping site, use…\" converts a list into a decision.",
selfcheck:"<strong>Self-check.</strong> (1) Can you draw the rooftop system with all five components? (2) Can you argue storage vs recharge for two contrasting sites? (3) Can you order a gully-reclamation sequence and justify it?",
},
};
