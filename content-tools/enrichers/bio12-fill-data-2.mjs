// Biology — empty-tab fill data, part 6: Class 12 — biotechnology principles
// and applications, biodiversity & conservation, environmental issues.

export const TOPICS = {
  "c12-rdna-principles": {
    exercises: [
      { id: "1", question: "Explain recombinant DNA technology principles.", steps: ["Cut — restriction endonucleases at palindromic sites, sticky ends", "Join — DNA ligase seals phosphodiester bonds", "Transfer — vector (plasmid/virus) into competent host", "Express — selection and expression of the clone"], answer: "Cut–join–transfer–express: the four-step rDNA logic." },
    ],
    numericals: ["Workflow-drill: write the rDNA workflow with the tool used at each step."],
    examNotes: ["Name restriction-enzyme properties (palindromic recognition, sticky ends) precisely."],
    mcs: [
      { question: "Sticky ends are produced by:", options: ["Blunt-cutting enzymes", "Restriction enzymes making staggered cuts", "Ligase", "Polymerase"], answer: "B", explanation: "Overhanging single strands." },
      { question: "The first rDNA organism combined:", options: ["Human insulin gene + E. coli (Cohen/Boyer, 1972–73)", "Corn + rice", "Virus + fungus", "Nothing"], answer: "A", explanation: "The founding experiment." },
    ],
    specialNotes: ["EcoRI's recognition site (GAATTC) is the standard example — memorise it."],
    importantNotes: ["rDNA: restriction cutting, ligation, vector transfer, host expression.", "Recognition sites are palindromic; sticky ends ease ligation."],
    confusion: ["❌ Any enzyme can cut DNA anywhere. ✅ Restriction enzymes recognise specific sequences — specificity is their value."],
    practice: ["Write the four-step workflow.", "Name three restriction enzymes with sites."],
    practiceQuestions: ["Question bank: principles + tools + workflow."],
  },
  "c12-biotech-tools": {
    exercises: [
      { id: "1", question: "Describe biotechnology tools: restriction enzymes, vectors and competent hosts.", steps: ["Restriction enzymes — recognition sites, sticky/blunt ends; EcoRI example", "Vectors — plasmids (origin, selectable marker, MCS), Ti-plasmid, lambda phage", "Competent host — CaCl2 treatment, electroporation; E. coli standard", "Reporter genes and markers for selection"], answer: "Three tool classes: cutters, carriers and transformable hosts." },
    ],
    numericals: ["Vector-drill: list five required plasmid features with functions."],
    examNotes: ["Vector answers need the feature list (ori, marker, cloning site) — features are the marks."],
    mcs: [
      { question: "The selectable marker in plasmids is usually:", options: ["Random DNA", "Antibiotic-resistance gene", "Ori", "MCS"], answer: "B", explanation: "Transformants survive selection." },
      { question: "Ti-plasmid vectors come from:", options: ["E. coli", "Agrobacterium tumefaciens", "Lambda phage", "Yeast"], answer: "B", explanation: "Crown-gall bacterium." },
    ],
    specialNotes: ["Competence induction (CaCl2 + heat shock) is the standard transformation method — describe it."],
    importantNotes: ["Tools: restriction enzymes, vectors (plasmid/Ti/phage), competent hosts.", "Vector essentials: ori, selectable marker, cloning site."],
    confusion: ["❌ Vectors carry genes into any cell automatically. ✅ Hosts must be made competent — membranes need permeabilising."],
    practice: ["List plasmid features.", "Describe one transformation method."],
    practiceQuestions: ["Question bank: enzymes + vectors + hosts."],
  },
  "c12-biotech-processes": {
    exercises: [
      { id: "1", question: "Describe biotechnological processes: DNA isolation, PCR, gel electrophoresis and gene transfer.", steps: ["DNA isolation — lysis, precipitation, spooling", "PCR — denaturation, annealing, extension × cycles; Taq polymerase", "Gel electrophoresis — agarose, DNA migrates to anode by size", "Gene transfer — microinjection, gene gun, transformation"], answer: "A process chain: extract, amplify, separate, deliver." },
    ],
    numericals: ["PCR-drill: write the three PCR steps with temperatures and roles."],
    examNotes: ["PCR three steps with their temperatures (~94 °C, ~55 °C, ~72 °C) are examinable detail."],
    mcs: [
      { question: "PCR requires the enzyme:", options: ["Ligase", "Taq polymerase", "Restriction enzyme", "Reverse transcriptase"], answer: "B", explanation: "Thermostable polymerase." },
      { question: "In gel electrophoresis, DNA moves toward:", options: ["Cathode (−)", "Anode (+)", "Stays put", "Sideways"], answer: "B", explanation: "Phosphate backbone is negative." },
    ],
    specialNotes: ["DNA fragments separate by SIZE — smaller fragments run faster/farther; a key interpretation point."],
    importantNotes: ["Processes: isolation → PCR amplification → electrophoretic separation → transfer.", "PCR: denature–anneal–extend cycles."],
    confusion: ["❌ PCR copies proteins. ✅ It amplifies DNA — proteins are made after cloning/expression."],
    practice: ["Write PCR steps with temperatures.", "Explain electrophoresis in four steps."],
    practiceQuestions: ["Question bank: four processes + details."],
  },
  "c12-biotech-applications": {
    exercises: [
      { id: "1", question: "Outline applications of recombinant DNA technology.", steps: ["Medicine — insulin, growth hormone, vaccines, gene therapy", "Agriculture — Bt crops, herbicide tolerance, nutrition (Golden rice)", "Industry — enzymes, biofuels", "Diagnostics — probes, PCR tests"], answer: "rDNA applications span health, agriculture, industry and diagnostics." },
    ],
    numericals: ["Application-drill: list five rDNA products with their host organisms."],
    examNotes: ["Organise by sector with one named product each — the four-sector frame."],
    mcs: [
      { question: "Golden rice is engineered for:", options: ["Height", "Beta-carotene (vitamin A precursor)", "Salt tolerance", "Faster growth"], answer: "B", explanation: "Nutritional biofortification." },
      { question: "Gene therapy aims to:", options: ["Kill cells", "Replace/repair defective genes", "Clone organisms", "Ferment food"], answer: "B", explanation: "Genetic correction." },
    ],
    specialNotes: ["Balance benefits with risks (gene flow, ethics) — one closing line."],
    importantNotes: ["rDNA sectors: medicine, agriculture, industry, diagnostics.", "Named products: humulin, Bt crops, Golden rice."],
    confusion: ["❌ Gene therapy and gene editing are identical. ✅ Therapy corrects disease in patients; editing also enables research and germline changes — distinct scopes."],
    practice: ["List five products with hosts.", "Write one balanced application paragraph."],
    practiceQuestions: ["Question bank: sectors + products + balance."],
  },
  "c12-biotech-agriculture": {
    exercises: [
      { id: "1", question: "Discuss biotechnological applications in agriculture.", steps: ["Bt toxin genes — cotton, corn, nematode-resistant plants", "Herbicide tolerance (glyphosate-resistant crops)", "RNAi — nematode resistance via host-induced silencing", "Tissue culture — micropropagation, somatic hybrids", "Benefits — yield, reduced spraying; concerns — resistance, gene flow"], answer: "Crop biotech delivers pest resistance, herbicide tolerance and rapid propagation." },
    ],
    numericals: ["Mechanism-drill: explain Bt and RNAi mechanisms in four steps each."],
    examNotes: ["The nematode-resistant tobacco (RNAi/Meloidogyne) story is the syllabus example — know it in detail."],
    mcs: [
      { question: "RNAi-based nematode resistance works by:", options: ["Poisoning nematodes", "Silencing essential nematode genes via host-expressed dsRNA", "Thickening roots", "Killing bacteria"], answer: "B", explanation: "Gene silencing in the pest." },
      { question: "Agrobacterium-mediated transfer uses:", options: ["Gene gun", "Ti-plasmid", "PCR", "Electrophoresis"], answer: "B", explanation: "Natural gene vector." },
    ],
    specialNotes: ["Gene gun and Agrobacterium are the two plant-transfer routes — know which suits which tissue."],
    importantNotes: ["Agri-biotech: Bt genes, RNAi resistance, tissue culture.", "Transfer routes: Agrobacterium (Ti) and gene gun."],
    confusion: ["❌ Bt toxin harms all insects. ✅ Only insects with the specific gut receptors are affected — specificity by binding."],
    practice: ["Explain both resistance mechanisms.", "List two transfer methods with uses."],
    practiceQuestions: ["Question bank: applications + mechanisms + transfers."],
  },
  "c12-biotech-medicine": {
    exercises: [
      { id: "1", question: "Discuss biotechnological applications in medicine.", steps: ["Recombinant therapeutics — insulin, hGH, blood factors", "Vaccines — hepatitis B subunit, mRNA platforms", "Gene therapy — ADA deficiency, SCID treatment", "Molecular diagnosis — ELISA, PCR, probes"], answer: "Medical biotech supplies recombinant drugs, modern vaccines, gene therapy and diagnostics." },
    ],
    numericals: ["Drug-drill: list five recombinant medicines with their genes/uses."],
    examNotes: ["Gene-therapy answers need the ADA-SCID example with its mechanism (functional gene insert into cells)."],
    mcs: [
      { question: "The first licensed recombinant human protein was:", options: ["Growth hormone", "Insulin (humulin)", "Erythropoietin", "Interferon"], answer: "B", explanation: "1982 approval." },
      { question: "ELISA detects:", options: ["DNA directly", "Antigen–antibody reactions", "Protein folding", "pH"], answer: "B", explanation: "Immunological assay." },
    ],
    specialNotes: ["Pair each diagnostic tool with its target (PCR — nucleic acid; ELISA — antibody/antigen)."],
    importantNotes: ["Medical applications: therapeutics, vaccines, gene therapy, diagnostics.", "ADA-SCID as the gene-therapy exemplar."],
    confusion: ["❌ Recombinant insulin differs from human insulin. ✅ It is human-sequence insulin made in microbes — identical peptide, safer supply."],
    practice: ["List five recombinant drugs.", "Explain one gene-therapy case."],
    practiceQuestions: ["Question bank: therapeutics + therapy + diagnosis."],
  },
  "c12-transgenic-animals": {
    exercises: [
      { id: "1", question: "Explain transgenic animals, their creation and uses.", steps: ["Definition — genome containing foreign genes, stably inherited", "Creation — microinjection into fertilised eggs, retroviral methods, ES-cell techniques", "Uses — disease models (oncomouse), pharming (human proteins in milk), xenotransplantation", "Ethics and welfare concerns"], answer: "Stably modified animals serve research, protein production and medicine, within ethical limits." },
    ],
    numericals: ["Use-drill: list four transgenic-animal uses with one example each."],
    examNotes: ["Rosie (transgenic cow, human alpha-lactalbumin milk) is the syllabus example — cite it."],
    mcs: [
      { question: "'Pharming' means producing:", options: ["Crops only", "Pharmaceuticals in transgenic animals/plants", "Organic food", "Farm machinery"], answer: "B", explanation: "Living drug factories." },
      { question: "Transgene insertion into eggs commonly uses:", options: ["Microinjection", "PCR", "Gel electrophoresis", "Centrifugation"], answer: "A", explanation: "Pronuclear injection." },
    ],
    specialNotes: ["Welfare discussion earns balance marks — always add one ethical line."],
    importantNotes: ["Transgenic animals: stable foreign genes; microinjection creation.", "Uses: models, pharming, xenotransplantation."],
    confusion: ["❌ Transgenic animals are clones. ✅ They carry added genes; cloning copies a whole genome — different technologies."],
    practice: ["List four uses with examples.", "Write one ethics paragraph."],
    practiceQuestions: ["Question bank: definition + creation + uses."],
  },
  "c12-biopiracy-patents": {
    exercises: [
      { id: "1", question: "Explain biopiracy and patent issues with examples.", steps: ["Biopiracy — commercial exploitation of biological resources/traditional knowledge without consent or benefit-sharing", "Patent basics — invention vs discovery; IPR", "Cases — Basmati rice (RiceTec), turmeric and neem patent challenges", "Responses — benefit sharing, documentation, legal challenges, Nagoya Protocol"], answer: "Biopiracy raises ownership and equity issues; documentation and international rules are the defences." },
    ],
    numericals: ["Case-drill: summarise three biopiracy cases with outcomes."],
    examNotes: ["Distinguish patent (invention) from traditional knowledge (collective heritage) — the conceptual core."],
    mcs: [
      { question: "The turmeric patent was:", options: ["Upheld", "Revoked after India's challenge", "Never filed", "Bought by India"], answer: "B", explanation: "Prior art defeated it." },
      { question: "The Nagoya Protocol concerns:", options: ["Trade tariffs", "Access and benefit-sharing of genetic resources", "Nuclear safety", "Shipping"], answer: "B", explanation: "ABS under CBD." },
    ],
    specialNotes: ["India/Nepal responses: traditional-knowledge digital libraries — one concrete defence example."],
    importantNotes: ["Biopiracy: unconsented exploitation of resources/knowledge.", "Defences: documentation, challenge, benefit-sharing frameworks."],
    confusion: ["❌ Patents protect traditional knowledge automatically. ✅ TK is often prior art, not a patented invention — documentation is the shield."],
    practice: ["Summarise two cases.", "List three defence mechanisms."],
    practiceQuestions: ["Question bank: definition + cases + responses."],
  },
  "c12-biodiversity-levels": {
    exercises: [
      { id: "1", question: "Explain biodiversity at genetic, species and ecosystem levels.", steps: ["Genetic — allelic variety within populations (rice landraces)", "Species — richness and evenness of species", "Ecosystem — variety of habitats/biomes", "Interdependence — genes underpin species resilience, species build ecosystems"], answer: "Three nested levels of variation, each supporting the ones above." },
    ],
    numericals: ["Level-drill: classify ten examples into the three biodiversity levels."],
    examNotes: ["Give one example per level — the tri-level structure with examples is the full answer."],
    mcs: [
      { question: "Allelic diversity belongs to:", options: ["Species level", "Genetic level", "Ecosystem level", "None"], answer: "B", explanation: "Within-population variation." },
      { question: "Species diversity includes:", options: ["Only richness", "Richness and evenness", "Only evenness", "Genes"], answer: "B", explanation: "Two components." },
    ],
    specialNotes: ["Nepal examples: rice landraces (genetic), red panda (species), Terai grassland (ecosystem)."],
    importantNotes: ["Biodiversity levels: genetic, species, ecosystem.", "Each level supports the others."],
    confusion: ["❌ Biodiversity means many species only. ✅ Genetic and ecosystem diversity count equally — the concept is broader."],
    practice: ["Classify ten examples by level.", "Define each level in one line."],
    practiceQuestions: ["Question bank: levels + examples."],
  },
  "c12-biodiversity-patterns": {
    exercises: [
      { id: "1", question: "Describe patterns of biodiversity globally and in Nepal.", steps: ["Latitudinal gradient — tropics richest", "Nepal's altitudinal gradient — tropical to nival within short distances", "Hotspots — Himalaya as a global hotspot", "Endemism and island/fragment effects"], answer: "Biodiversity peaks in tropics and mountains; Nepal's gradient makes it a hotspot nation." },
    ],
    numericals: ["Pattern-drill: explain the latitudinal gradient with three causes."],
    examNotes: ["Nepal-specific figures (protected-area coverage %, species counts) strengthen answers — keep two ready."],
    mcs: [
      { question: "Species richness generally:", options: ["Increases poleward", "Increases toward the tropics", "Is constant", "Depends on soil only"], answer: "B", explanation: "Latitudinal gradient." },
      { question: "The Himalaya is recognised as:", options: ["A desert", "A global biodiversity hotspot", "A reef", "A wetland"], answer: "B", explanation: "High endemism under threat." },
    ],
    specialNotes: ["Endemism = species found nowhere else — define it alongside hotspot status."],
    importantNotes: ["Patterns: latitudinal and altitudinal gradients, hotspots, endemism.", "Nepal: compressed gradient, Himalayan hotspot."],
    confusion: ["❌ Hotspots are simply rich areas. ✅ They combine high endemism WITH high threat/habitat loss."],
    practice: ["Explain the gradient with causes.", "List two Nepali hotspot facts."],
    practiceQuestions: ["Question bank: gradients + hotspots + Nepal."],
  },
  "c12-biodiversity-loss": {
    exercises: [
      { id: "1", question: "Discuss causes and consequences of biodiversity loss.", steps: ["HIPPO — Habitat loss, Invasive species, Pollution, Population (human), Overharvesting", "Consequences — ecosystem services decline, food security, resilience loss", "Extinction debt and cascades", "Nepal cases — road building, encroachment, poaching"], answer: "Loss follows the HIPPO causes and erodes the ecosystem services life depends on." },
    ],
    numericals: ["HIPPO-drill: give one Nepali example for each HIPPO letter."],
    examNotes: ["HIPPO is the memorable frame — write the acronym, expand each with an example."],
    mcs: [
      { question: "HIPPO's first H stands for:", options: ["Heat", "Habitat loss", "Herbivores", "Harvest"], answer: "B", explanation: "Primary driver." },
      { question: "Invasive species harm natives by:", options: ["Helping them", "Competition, predation, disease", "Cooling climate", "Nothing"], answer: "B", explanation: "Displacement mechanisms." },
    ],
    specialNotes: ["Ecosystem services (provisioning, regulating, cultural, supporting) frame the consequences section."],
    importantNotes: ["Causes: HIPPO framework.", "Consequences: service loss, resilience decline, cascades."],
    confusion: ["❌ Biodiversity loss only affects animals. ✅ It undermines crops, medicine, water regulation — human systems too."],
    practice: ["Expand HIPPO with Nepali examples.", "List four ecosystem services at risk."],
    practiceQuestions: ["Question bank: causes + consequences + services."],
  },
  "c12-conservation-strategies": {
    exercises: [
      { id: "1", question: "Describe in-situ and ex-situ conservation strategies.", steps: ["In-situ — national parks, conservation areas, buffer zones, community forestry", "Ex-situ — zoos, botanical gardens, seed/gene banks, cryopreservation, tissue culture", "Species programmes — captive breeding, reintroduction", "Policy — national laws, CITES, CBD, Nagoya"], answer: "A layered strategy: on-site protection, off-site insurance, species programmes and legal frameworks." },
    ],
    numericals: ["Strategy-drill: assign ten strategies to in-situ/ex-situ/policy groups."],
    examNotes: ["Nepal examples: community forestry and buffer-zone councils for in-situ; National Herbarium for ex-situ."],
    mcs: [
      { question: "Cryopreservation stores:", options: ["Whole forests", "Seeds/germplasm at ultra-low temperature", "Animals in zoos", "Pollution data"], answer: "B", explanation: "Long-term germplasm." },
      { question: "Buffer zones around parks aim to:", options: ["Exploit parks", "Reduce community–park conflict", "Block tourism", "Increase poaching"], answer: "B", explanation: "Shared benefits reduce pressure." },
    ],
    specialNotes: ["Reintroduction (e.g., gharial, vulture programmes) links ex-situ back to in-situ — note the bridge."],
    importantNotes: ["Strategies: in-situ (site), ex-situ (insurance), policy (law).", "Nepal: community forestry + buffer-zone model."],
    confusion: ["❌ Ex-situ conservation replaces in-situ. ✅ It supplements — living ecosystems cannot be fully preserved in freezers."],
    practice: ["Sort ten strategies into groups.", "Write one buffer-zone paragraph."],
    practiceQuestions: ["Question bank: strategies + Nepal examples."],
  },
  "c12-red-data-book-iucn": {
    exercises: [
      { id: "1", question: "Explain the Red Data Book and IUCN categories.", steps: ["IUCN — global authority; Red List of threatened species", "Categories — EX, EW, CR, EN, VU, NT, LC, DD, NE", "Red Data Book — documentation of threatened taxa", "Criteria — population size, decline, range; reassessment cycle"], answer: "A standardised risk-classification system documenting species status and guiding action." },
    ],
    numericals: ["Category-drill: place six Nepali species into IUCN categories."],
    examNotes: ["Know the threatened trio (CR/EN/VU) and one criterion each — precision earns marks."],
    mcs: [
      { question: "The Red List is maintained by:", options: ["UNESCO", "IUCN", "WHO", "FAO"], answer: "B", explanation: "Species-survival authority." },
      { question: "A species with <50% probability of extinction in 10 years is:", options: ["Vulnerable", "Endangered", "Critically Endangered", "Extinct"], answer: "B", explanation: "EN threshold band." },
    ],
    specialNotes: ["Nepal examples: tiger (EN→ improved), gharial (CR), snow leopard (VU) — verify current classes before citing."],
    importantNotes: ["IUCN categories rank extinction risk; Red Data Book documents them.", "Criteria: size, decline, range."],
    confusion: ["❌ Red List is a law. ✅ It is a scientific assessment informing (not itself being) law."],
    practice: ["Order the categories.", "Classify six species."],
    practiceQuestions: ["Question bank: categories + criteria + examples."],
  },
  "c12-air-pollution": {
    exercises: [
      { id: "1", question: "Discuss air pollution causes, effects and control.", steps: ["Causes — vehicles, industry, brick kilns, dust, biomass burning", "Pollutants — PM2.5/PM10, CO, SO2, NOx, O3", "Effects — respiratory/cardiac disease, acid rain, smog, climate links", "Control — emission standards, catalytic converters, public transport, green belts, monitoring"], answer: "Urban air pollution stems from combustion sources and is managed through standards, technology and planning." },
    ],
    numericals: ["Pollutant-drill: match six pollutants to their sources and effects."],
    examNotes: ["Kathmandu air-quality data (PM2.5 exceedances) grounds the answer — one figure or trend."],
    mcs: [
      { question: "The most health-damaging urban pollutant is often:", options: ["CO2", "PM2.5", "Water vapour", "N2"], answer: "B", explanation: "Deep-lung particulates." },
      { question: "Catalytic converters reduce:", options: ["Noise", "CO, NOx, hydrocarbons", "PM10", "CO2"], answer: "B", explanation: "Tailpipe chemistry." },
    ],
    specialNotes: ["Distinguish primary (emitted) from secondary (formed in air, e.g. ozone) pollutants."],
    importantNotes: ["Air pollution: combustion sources → PM/gases → health and climate effects.", "Controls: standards, tech, transport, vegetation."],
    confusion: ["❌ CO2 is the most toxic air pollutant. ✅ CO2 drives climate but PM/O3/CO are the direct health toxicants."],
    practice: ["Match six pollutants.", "Propose three Kathmandu measures."],
    practiceQuestions: ["Question bank: causes + pollutants + controls."],
  },
  "c12-water-pollution": {
    exercises: [
      { id: "1", question: "Discuss water pollution causes, effects and control.", steps: ["Causes — sewage, industry, agriculture runoff, solid waste", "Indicators — BOD, COD, DO, coliform count", "Effects — disease, eutrophication, aquatic death", "Control — treatment plants, standards, wetland filtration, community monitoring (Bagmati model)"], answer: "Water pollution is measured by oxygen/coliform indicators and controlled through treatment and watershed management." },
    ],
    numericals: ["Indicator-drill: define BOD, DO and coliform; state what high BOD implies."],
    examNotes: ["BOD–DO inverse relationship (high BOD = low DO) is the interpretation key."],
    mcs: [
      { question: "High BOD indicates:", options: ["Clean water", "High organic pollution", "High oxygen", "Cold water"], answer: "B", explanation: "Microbial oxygen demand." },
      { question: "Eutrophication leads to:", options: ["More fish always", "Oxygen depletion and fish kills", "Cooler water", "Salt increase"], answer: "B", explanation: "Decay consumes oxygen." },
    ],
    specialNotes: ["Bagmati clean-up campaigns are the Nepali case — community-led river monitoring."],
    importantNotes: ["Water indicators: BOD, DO, coliform.", "Causes → eutrophication/disease → treatment controls."],
    confusion: ["❌ Clear water is clean water. ✅ Colour does not indicate pathogens or BOD — testing does."],
    practice: ["Define three water indicators.", "Write one Bagmati-management paragraph."],
    practiceQuestions: ["Question bank: causes + indicators + control."],
  },
  "c12-solid-waste": {
    exercises: [
      { id: "1", question: "Discuss solid waste management.", steps: ["Waste hierarchy — reduce, reuse, recycle, recover, dispose", "Sources — household, commercial, industrial, medical", "Problems — open dumping, leachate, methane, burning", "Solutions — segregation at source, composting, sanitary landfill, EPR"], answer: "Management follows the waste hierarchy from reduction to controlled disposal." },
    ],
    numericals: ["Hierarchy-drill: order the 3R+ hierarchy and give one Nepali example for each step."],
    examNotes: ["Segregation at source is the keystone measure — justify it (contamination blocks recycling)."],
    mcs: [
      { question: "The best waste option is:", options: ["Burning", "Reduction at source", "Open dumping", "Export"], answer: "B", explanation: "Least waste created." },
      { question: "Landfill leachate threatens:", options: ["Air only", "Groundwater", "Ozone", "Tides"], answer: "B", explanation: "Percolating liquid." },
    ],
    specialNotes: ["Nepal context: plastic-bag bans, waste-to-compost initiatives, Banchare Danda landfill — local anchors."],
    importantNotes: ["Hierarchy: reduce → reuse → recycle → recover → dispose.", "Open dumping's harms: leachate, methane, fire."],
    confusion: ["❌ Recycling is the top waste priority. ✅ Reduction comes first — recycling is for waste already created."],
    practice: ["Order the hierarchy with examples.", "Write one source-segregation plan."],
    practiceQuestions: ["Question bank: hierarchy + problems + solutions."],
  },
  "c12-nuclear-radiation": {
    exercises: [
      { id: "1", question: "Discuss nuclear and radiation hazards.", steps: ["Sources — accidents (Chernobyl, Fukushima), weapons, medical/industrial waste", "Radiation types — alpha, beta, gamma with penetration", "Effects — somatic (cancer, burns) and genetic (mutation) damage", "Protection — shielding, distance, time; waste storage protocols"], answer: "Ionising radiation causes somatic and genetic damage; protection relies on shielding, distance and time." },
    ],
    numericals: ["Protection-drill: state the three protection principles with one example each."],
    examNotes: ["Name the two accident case studies with years — concrete anchors earn marks."],
    mcs: [
      { question: "The most penetrating radiation is:", options: ["Alpha", "Beta", "Gamma", "Delta"], answer: "C", explanation: "Requires lead/concrete." },
      { question: "Genetic radiation damage affects:", options: ["Only the exposed person", "Future generations via germ cells", "No one", "Plants only"], answer: "B", explanation: "Gonadal dose." },
    ],
    specialNotes: ["Half-life concept explains storage duration — define it in one line."],
    importantNotes: ["Hazards: accidents, waste, weapons.", "Effects: somatic + genetic; protection: time-distance-shielding."],
    confusion: ["❌ Alpha radiation is most dangerous externally. ✅ Alpha is barely penetrating but lethal if inhaled/ingested — context decides danger."],
    practice: ["State the three protection principles.", "Compare three radiation types."],
    practiceQuestions: ["Question bank: sources + effects + protection."],
  },
  "c12-greenhouse-climate": {
    exercises: [
      { id: "1", question: "Explain greenhouse effect, global warming and climate change.", steps: ["Mechanism — GHGs absorb outgoing longwave radiation", "Major gases — CO2, CH4, N2O, CFCs; sources", "Global warming — rising mean temperature; evidence", "Climate change — rainfall shifts, extremes, glacier retreat, sea level; Paris Accord response"], answer: "Enhanced greenhouse gases warm the planet, driving broad climate change with Himalayan consequences." },
    ],
    numericals: ["Gas-drill: table four GHGs with sources and relative warming roles."],
    examNotes: ["Distinguish natural greenhouse effect (life-sustaining) from enhanced (problematic) — the nuance is examined."],
    mcs: [
      { question: "The most abundant anthropogenic GHG by volume is:", options: ["CH4", "CO2", "N2O", "O3"], answer: "B", explanation: "Fossil-fuel combustion." },
      { question: "Himalayan glacier retreat signals:", options: ["Cooling", "Regional warming", "Ozone recovery", "Nothing"], answer: "B", explanation: "Cryosphere response." },
    ],
    specialNotes: ["GWP ranking (CH4 ~28× CO2 over a century) adds analytical depth."],
    importantNotes: ["GHGs trap longwave radiation; CO2 dominates, CH4 potent.", "Impacts: warming, extremes, glacier loss, sea level."],
    confusion: ["❌ Climate and weather are identical. ✅ Weather is short-term state; climate is long-term pattern."],
    practice: ["Table four GHGs.", "Write one Himalayan-impact paragraph."],
    practiceQuestions: ["Question bank: mechanism + gases + impacts."],
  },
  "c12-ozone-depletion": {
    exercises: [
      { id: "1", question: "Explain ozone layer depletion and recovery.", steps: ["Ozone role — absorbs UV-B in stratosphere", "Depletion mechanism — CFCs release chlorine; catalytic O3 destruction (one Cl destroys many O3)", "Effects — skin cancer, cataract, ecosystem UV damage", "Response — Montreal Protocol 1987; recovery trend; Antarctic ozone hole"], answer: "Catalytic chlorine destruction of ozone, answered by the successful Montreal Protocol." },
    ],
    numericals: ["Mechanism-drill: write the chlorine-catalytic ozone destruction cycle in three steps."],
    examNotes: ["'One chlorine atom destroys ~100,000 ozone molecules' — the catalysis point is the mark."],
    mcs: [
      { question: "Ozone depletion is worst over:", options: ["Equator", "Antarctica", "Nepal", "Oceans"], answer: "B", explanation: "Polar stratospheric clouds." },
      { question: "The Montreal Protocol banned:", options: ["CO2", "CFCs", "SO2", "PM2.5"], answer: "B", explanation: "Ozone-depleting substances." },
    ],
    specialNotes: ["Montreal Protocol is the most successful environmental treaty — a hopeful closing line."],
    importantNotes: ["Ozone shields UV-B; CFC chlorine catalyses destruction.", "Montreal Protocol drives recovery."],
    confusion: ["❌ Ozone depletion and global warming are the same problem. ✅ Different gases and mechanisms — though some substances affect both."],
    practice: ["Write the catalytic cycle.", "State the Montreal Protocol's role."],
    practiceQuestions: ["Question bank: mechanism + effects + treaty."],
  },
  "c12-rainwater-wasteland": {
    exercises: [
      { id: "1", question: "Describe rainwater harvesting and wasteland development.", steps: ["Rainwater harvesting — rooftop catchment, storage, recharge pits; drought buffering", "Wasteland types — degraded, eroded, saline, mined", "Development — afforestation, agroforestry, soil conservation, community management", "Nepal relevance — dry hill districts, gully reclamation"], answer: "Water capture and land rehabilitation are paired tools against scarcity and degradation." },
    ],
    numericals: ["Method-drill: list four rainwater-harvesting structures and four wasteland treatments."],
    examNotes: ["Link harvesting to groundwater recharge, not just storage — the conceptual point."],
    mcs: [
      { question: "Rainwater harvesting mainly helps:", options: ["Only cities", "Water security and groundwater recharge", "Air quality", "Ozone"], answer: "B", explanation: "Supply + recharge." },
      { question: "Wasteland reclamation commonly uses:", options: ["Concrete paving", "Afforestation and soil conservation", "More grazing", "Burning"], answer: "B", explanation: "Vegetation-led recovery." },
    ],
    specialNotes: ["Pair each problem (scarcity, degradation) with its structural solution — the pairing is the mark."],
    importantNotes: ["Rainwater harvesting: rooftop capture + recharge structures.", "Wasteland development: afforestation + soil conservation + community roles."],
    confusion: ["❌ Harvesting is only for drinking water. ✅ It also recharges aquifers and reduces flood peaks — multiple services."],
    practice: ["List four structures and four treatments.", "Write one hill-district plan."],
    practiceQuestions: ["Question bank: methods + pairing + Nepal."],
  },
};
