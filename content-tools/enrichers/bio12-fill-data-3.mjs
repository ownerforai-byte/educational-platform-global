// Biology — empty-tab fill data, part 7: Class 12 — organisms & environment,
// strategies for food production.

export const TOPICS = {
  "c12-adaptations-organisms": {
    exercises: [
      { id: "1", question: "Explain adaptations of organisms to environmental conditions.", steps: ["Habitat challenges — water, temperature, light, salinity", "Morphological — xerophytic succulence, hydrophytic aerenchyma", "Physiological — CAM photosynthesis, antifreeze proteins", "Behavioural — migration, aestivation/hibernation"], answer: "Organisms solve habitat challenges through matched morphological, physiological and behavioural traits." },
    ],
    numericals: ["Adaptation-drill: classify ten adaptations into morphological/physiological/behavioural."],
    examNotes: ["Name the adaptation TYPE explicitly — examiners check the classification, not just the example."],
    mcs: [
      { question: "CAM photosynthesis adapts plants to:", options: ["Shade", "Arid conditions", "Waterlogging", "Salinity"], answer: "B", explanation: "Night CO2 uptake saves water." },
      { question: "Hibernation is a(n):", options: ["Morphological trait", "Behavioural adaptation", "Genetic drift", "Mutation"], answer: "B", explanation: "Seasonal inactivity." },
    ],
    specialNotes: ["One Nepali pairing: yaks at altitude (haemoglobin adaptation), Opuntia in dry zones — local grounding."],
    importantNotes: ["Adaptation classes: morphological, physiological, behavioural.", "Match trait to the specific environmental challenge."],
    confusion: ["❌ Adaptations develop during an organism's life. ✅ They evolve over generations — acclimatisation is individual, adaptation is evolutionary."],
    practice: ["Classify ten adaptations by type.", "Explain one CAM example."],
    practiceQuestions: ["Question bank: types + examples + distinction."],
  },
  "c12-population-ecology": {
    exercises: [
      { id: "1", question: "Explain population growth, regulation and interactions.", steps: ["Growth — J (exponential) vs S (logistic); carrying capacity K", "Equation forms — dN/dt = rN (J), rN(1−N/K) (S)", "Regulation — density-dependent (competition, disease) vs density-independent (flood, fire)", "Interactions — mutualism, competition, predation, parasitism, commensalism"], answer: "Populations grow exponentially until density-dependent factors brake them at K; species interactions shape trajectories." },
    ],
    numericals: ["Growth-drill: sketch J and S curves; label K and the inflection point."],
    examNotes: ["Draw both curves — a labelled S-curve with K is the expected answer artefact."],
    mcs: [
      { question: "Carrying capacity is:", options: ["Maximum birth rate", "Maximum sustainable population size (K)", "Total biomass", "Migration rate"], answer: "B", explanation: "Environment-limited ceiling." },
      { question: "Density-dependent regulation includes:", options: ["Earthquakes", "Competition and disease", "Lightning", "Tides"], answer: "B", explanation: "Intensity scales with density." },
    ],
    specialNotes: ["r-selected vs K-selected species strategy table adds depth — one line."],
    importantNotes: ["Growth: J vs S curves; K = carrying capacity.", "Regulation: density-dependent vs independent; five interaction types."],
    confusion: ["❌ Exponential growth continues indefinitely. ✅ Resource limits bend it into the S-curve — K constrains it."],
    practice: ["Sketch both curves labelled.", "Classify five factors by regulation type."],
    practiceQuestions: ["Question bank: growth + regulation + interactions."],
  },
  "c12-ecosystem-function": {
    exercises: [
      { id: "1", question: "Describe ecosystem structure and function: productivity and decomposition.", steps: ["Structure — standing crop, species composition, stratification", "Productivity — GPP, NPP, secondary productivity", "Decomposition — fragmentation, leaching, catabolism, humification, mineralisation", "Detritivores vs decomposers"], answer: "Ecosystems function through energy capture (productivity) and nutrient release (decomposition)." },
    ],
    numericals: ["Step-drill: order the five decomposition steps with one sentence each."],
    examNotes: ["NPP = GPP − R is the core equation — define all three terms."],
    mcs: [
      { question: "NPP equals:", options: ["GPP + R", "GPP − R", "R − GPP", "GPP × R"], answer: "B", explanation: "Stored after respiration." },
      { question: "Humification produces:", options: ["CO2", "Humus", "Oxygen", "Nitrogen gas"], answer: "B", explanation: "Dark amorphous matter." },
    ],
    specialNotes: ["Decomposition rate depends on temperature and moisture — tropical litter breaks fastest."],
    importantNotes: ["Productivity: GPP → NPP after respiration.", "Decomposition: five steps from fragmentation to mineralisation."],
    confusion: ["❌ GPP and NPP are the same. ✅ Respiration costs subtract — NPP is what builds biomass."],
    practice: ["Order decomposition steps.", "Compute one NPP from GPP and R."],
    practiceQuestions: ["Question bank: productivity + decomposition."],
  },
  "c12-nutrient-cycling": {
    exercises: [
      { id: "1", question: "Describe carbon, nitrogen and phosphorus cycles.", steps: ["Carbon — atmosphere ↔ photosynthesis/respiration, fossil fuels, ocean", "Nitrogen — fixation → nitrification → assimilation → denitrification; microbes", "Phosphorus — rock weathering → soil → biota → sediment; NO gaseous phase", "Human perturbations — CO2 rise, fertiliser runoff"], answer: "Three cycles differ in phase (P is sedimentary) and share microbial gatekeeping in nitrogen." },
    ],
    numericals: ["Cycle-drill: draw all three cycles; mark which lacks a gaseous phase."],
    examNotes: ["The P-cycle's missing gaseous phase is the classic distinction — state it prominently."],
    mcs: [
      { question: "Which cycle lacks a significant gaseous phase?", options: ["Carbon", "Nitrogen", "Phosphorus", "Water"], answer: "C", explanation: "Sedimentary cycling." },
      { question: "Nitrogen fixation converts N2 to:", options: ["Nitrate", "Ammonia", "Protein", "N2O"], answer: "B", explanation: "First reduction step." },
    ],
    specialNotes: ["Link nutrient cycles to the decomposition section — mineralisation feeds uptake."],
    importantNotes: ["C and N cycles include atmospheric phases; P is sedimentary.", "Microbes drive nitrogen transformations."],
    confusion: ["❌ Phosphorus cycles through the air. ✅ It moves via rocks, soil and water — no atmospheric stage."],
    practice: ["Draw three cycles.", "Note the P-cycle distinction."],
    practiceQuestions: ["Question bank: three cycles + perturbations."],
  },
  "c12-ecological-pyramids": {
    exercises: [
      { id: "1", question: "Explain ecological pyramids and energy flow.", steps: ["Pyramid types — number, biomass, energy", "Upright vs inverted — energy always upright (10% law)", "Energy flow — unidirectional, Sun → producers → consumers", "Standing crop vs standing state", "Succession link — productivity changes over time"], answer: "Energy flows one way with ~10% transfers, forcing upright energy pyramids." },
    ],
    numericals: ["Pyramid-drill: compute energy at four trophic levels from 20,000 kJ at producers."],
    examNotes: ["Explain WHY energy pyramids cannot invert (Second Law losses) — the thermodynamic reasoning."],
    mcs: [
      { question: "Energy pyramids are always:", options: ["Inverted", "Upright", "Spindle-shaped", "Variable"], answer: "B", explanation: "Heat losses at each transfer." },
      { question: "Energy flow in ecosystems is:", options: ["Cyclic", "Unidirectional", "Reversible", "Random"], answer: "B", explanation: "One-way dissipation." },
    ],
    specialNotes: ["Standing crop (living biomass) vs standing state (nutrients) — define both once."],
    importantNotes: ["Three pyramid types; energy always upright.", "Unidirectional flow with 10% transfer."],
    confusion: ["❌ Nutrients and energy both cycle. ✅ Nutrients cycle; energy dissipates — the fundamental asymmetry."],
    practice: ["Compute a four-level energy pyramid.", "Explain the thermodynamic constraint."],
    practiceQuestions: ["Question bank: pyramids + energy flow."],
  },
  "c12-plant-breeding": {
    exercises: [
      { id: "1", question: "Describe plant-breeding methods and examples.", steps: ["Collection of germplasm → evaluation", "Crossing parents → selection of recombinants → testing → release", "Tools — hybridisation, selection, mutation breeding, polyploidy", "Examples — high-yield wheat/rice (Green Revolution), disease-resistant varieties,fortified crops"], answer: "Breeding pipelines combine crossing, selection and testing to release improved cultivars." },
    ],
    numericals: ["Pipeline-drill: write the six breeding steps in order with one Nepali crop example."],
    examNotes: ["Name a released variety (e.g., disease-resistant wheat/rice for Nepal) — specificity scores."],
    mcs: [
      { question: "The first step in plant breeding is:", options: ["Crossing", "Germplasm collection", "Release", "Marketing"], answer: "B", explanation: "Genetic material first." },
      { question: "Mutation breeding uses:", options: ["Natural crosses only", "Induced mutations for new alleles", "No genetics", "Grafting"], answer: "B", explanation: "Induced variation." },
    ],
    specialNotes: ["Biofortification (Golden rice, iron-rich beans) is the modern extension — one line."],
    importantNotes: ["Breeding pipeline: collection → crossing → selection → testing → release.", "Tools: hybridisation, mutation, polyploidy."],
    confusion: ["❌ Selection creates new genes. ✅ It filters existing/recombined variation; mutation or crossing creates it."],
    practice: ["Order the breeding pipeline.", "Give one Nepali cultivar example."],
    practiceQuestions: ["Question bank: pipeline + tools + examples."],
  },
  "c12-single-cell-protein": {
    exercises: [
      { id: "1", question: "Explain single-cell protein (SCP) and its significance.", steps: ["Definition — microbial biomass as protein source (algae, yeast, fungi, bacteria)", "Substrates — waste streams, molasses, methane, CO2", "Advantages — rapid growth, high protein, low land need", "Concerns — nucleic-acid content, palatability, acceptance"], answer: "SCP converts microbes into protein-rich food, easing protein demand with processing caveats." },
    ],
    numericals: ["SCP-drill: list four SCP organisms and their substrates."],
    examNotes: ["State the advantage trio (speed, protein %, land) AND the concern (nucleic acids) — both halves."],
    mcs: [
      { question: "SCP refers to:", options: ["Plant protein", "Microbial biomass protein", "Egg protein", "Milk protein"], answer: "B", explanation: "Single-cell organisms." },
      { question: "A concern with SCP is high:", options: ["Fat", "Nucleic acid content", "Water", "Starch"], answer: "B", explanation: "Purine load management." },
    ],
    specialNotes: ["Spirulina as human SCP food is the accessible example — cite it."],
    importantNotes: ["SCP: microbial biomass protein; substrates include wastes.", "Concerns: nucleic acids, acceptance."],
    confusion: ["❌ SCP is genetically engineered food. ✅ It is simply grown microbial biomass — engineering optional."],
    practice: ["List four organism–substrate pairs.", "Write one advantage–concern paragraph."],
    practiceQuestions: ["Question bank: definition + organisms + evaluation."],
  },
  "c12-animal-husbandry": {
    exercises: [
      { id: "1", question: "Describe animal husbandry: breeds and management practices.", steps: ["Dairy — breed selection (crossbred cows), feeding, milking hygiene", "Poultry — broiler/layer strains, housing, vaccination", "Fisheries — aquaculture, pond management, composite culture", "Apiary — hive management, forage", "Breeding methods — artificial insemination, crossbreeding"], answer: "Livestock enterprises combine breed improvement with scientific management practices." },
    ],
    numericals: ["Management-drill: list five management components for one livestock enterprise."],
    examNotes: ["Organise by enterprise (dairy, poultry, fishery, apiary) with one practice each — the four-enterprise frame."],
    mcs: [
      { question: "Composite fish culture uses:", options: ["One species", "Several compatible species sharing different pond zones", "Only carnivores", "No fish"], answer: "B", explanation: "Layered resource use." },
      { question: "Artificial insemination helps:", options: ["Reduce yield", "Spread superior genetics widely", "Kill diseases", "Nothing"], answer: "B", explanation: "Genetic dissemination." },
    ],
    specialNotes: ["Nepal context: buffalo dairy and cardamom-bee integration — one local line."],
    importantNotes: ["Enterprises: dairy, poultry, fisheries, apiary.", "Genetics tools: AI, crossbreeding, selection."],
    confusion: ["❌ Animal husbandry means only feeding animals. ✅ It includes breeding, health, housing and marketing — the full enterprise."],
    practice: ["List five management components.", "Explain composite fish culture."],
    practiceQuestions: ["Question bank: enterprises + breeding + management."],
  },
  "c12-biofertilizers-sustainable": {
    exercises: [
      { id: "1", question: "Explain biofertilisers and sustainable agriculture.", steps: ["Biofertilisers — Rhizobium, Azotobacter, Azospirillum, blue-green algae, mycorrhiza", "Roles — nitrogen fixation, phosphate solubilisation, nutrient uptake", "Sustainable agriculture — reduced chemicals, crop rotation, IPM, organic matter", "Benefits and limits"], answer: "Biological inputs and ecological practices sustain yields while protecting soil and water." },
    ],
    numericals: ["Organism-drill: match five biofertiliser organisms to their functions."],
    examNotes: ["Distinguish symbiotic (Rhizobium) from free-living (Azotobacter) fixers — the classification question."],
    mcs: [
      { question: "Mycorrhiza mainly assists:", options: ["Nitrogen fixation", "Phosphate and water uptake", "Pest control", "Photosynthesis"], answer: "B", explanation: "Fungus-root symbiosis." },
      { question: "Blue-green algae (cyanobacteria) fix nitrogen in:", options: ["Deserts only", "Rice paddies", "Oceans only", "Deserts and ice"], answer: "B", explanation: "Classic paddy biofertiliser." },
    ],
    specialNotes: ["Biofertiliser + IPM + rotation = the sustainability triad — present as an integrated package."],
    importantNotes: ["Biofertilisers: symbiotic and free-living fixers plus mycorrhizae.", "Sustainability: biological inputs + ecological practices."],
    confusion: ["❌ Biofertilisers replace all fertilisers immediately. ✅ They supplement and reduce chemical loads — transition takes management."],
    practice: ["Match five organisms to functions.", "Write one sustainability plan."],
    practiceQuestions: ["Question bank: organisms + roles + sustainability."],
  },
};
