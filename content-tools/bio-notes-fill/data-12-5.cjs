// Authored NEB-style fill content — Class 12 biology, part 5 (organisms & environment 6, food production 4).
module.exports = {
"content/notes/concepts/class-12/biology/organisms-and-environment/01-adaptations-of-organisms-to-environmental-conditions.html": {
intro:"<strong>Adaptations of organisms to environmental conditions</strong> extend Class 11's plant adaptation (hydrophytes/xerophytes) into animals and habitats: desert mammals conserving water, high-altitude animals carrying more oxygen, aquatic animals solving gas exchange. The topic matters because NEB asks adaptations as definition + habitat-wise examples — desert, aquatic, high altitude — in one long answer. The Nepal hook: the yak's blood and the camel's hump are the same principle — structure solves environment — at opposite extremes. This note moves the definition → desert adaptations → aquatic adaptations → high-altitude adaptations → the contrast table, and by the end you should be able to justify every trait with its environmental problem.",
lead:"For every trait ask what problem it solves — heat, water, oxygen — and write the problem before the trait; that order is how markers read the answer.",
t1rows:[
["Definition of adaptation","Heritable trait shaped by natural selection that improves survival and reproduction in a given environment","Definition, 2–3 marks","Distinguish from temporary acclimatisation"],
["Desert adaptations — mammals","Concentrated urine, dry faeces, nocturnal habits, fat stored in humps/tails (not as insulating blanket), long loops of Henle","Trait list, 4 marks","Camel tolerates dehydration and wide temperature swings"],
["Desert adaptations — reptiles and plants","Scales reduce water loss; estivation in extreme heat; succulence and CAM photosynthesis in plants","Cross-kingdom traits","Opuntia and desert lizards as a pair"],
["Aquatic adaptations — fish","Streamlined body, fins, gills with counter-current exchange, swim bladder for buoyancy, osmoregulation by kidneys/gills","Trait list, 4 marks","Freshwater vs marine osmoregulation run opposite ways"],
["Aquatic adaptations — mammals","Whale/dolphin: streamlined shape, blubber, flattened limbs, blowhole, high myoglobin in muscles","Trait list, 3–4 marks","Secondary aquatic adaptation from land ancestors"],
["High-altitude adaptations","Yak: larger heart/lungs, more red cells with high haemoglobin affinity; humans at altitude: increased breathing rate and red-cell count over generations","Trait list, 4 marks","Nepal's yak is the local textbook animal"]
],
t2rows:[
["Adaptation vs acclimatisation","Heritable, across generations vs physiological adjustment within one lifetime — the trekker's red cells are acclimatisation, the Sherpa's are adaptation","The foundational contrast, 4 marks","Same problem, two timescales"],
["Camel vs yak strategy","Camel solves heat and water loss; yak solves cold and oxygen scarcity — opposite deserts, same principle (structure fits environment)","Nepal-relevant contrast, 4 marks","Hump stores fat (metabolic water potential), not water itself"],
["Freshwater vs marine fish osmoregulation","Freshwater fish gain water and salt-loss → drink little, excrete dilute urine, absorb salts; marine fish lose water → drink seawater, excrete salts — two mirror solutions","Osmoregulation contrast, 4 marks","The pair is a favourite 4-mark question"],
["Counter-current exchange logic","Water over gills runs opposite to blood flow, maintaining a gradient along the whole lamella — maximum O₂ extraction from minimal effort","Mechanism reasoning, 4 marks","Efficiency demands the opposite direction"],
["Estivation vs hibernation","Estivation: summer dormancy against heat/drought; hibernation: winter dormancy against cold and food scarcity — season defines the term","Term contrast, 3 marks","Both are dormancy, different seasons"]
],
t3rows:[
["Definition","Heritable, selection-shaped trait","2–3 marks"],
["Desert adaptations","Mammals, reptiles with water-logic reasons","4 marks"],
["Aquatic adaptations","Fish anatomy and osmoregulation","4 marks"],
["Aquatic mammals","Secondary adaptations (whale, dolphin)","3–4 marks"],
["High-altitude adaptations","Yak and human examples","4 marks"],
["Contrast table","Adaptation/acclimatisation; camel/yak; freshwater/marine","4 marks"]
],
tableNote:"Tables 1–2 attach the environmental problem to every trait and fix the two big contrasts (adaptation/acclimatisation, freshwater/marine osmoregulation); Table 3 is the marks map.",
figs:"Fig. 1 (D1) contrasts camel and yak beside their problems — heat/water and cold/oxygen — with trait callouts on each. Fig. 2 (D2) shows the gill lamella with water flowing opposite to blood, the counter-current gradient drawn. The external plate (D3) shows desert vs aquatic mammal silhouettes; the comparison figure (D4) maps the freshwater/marine osmoregulation arrows.",
examplesLead:"Six worked angles, each with the reasoning an examiner rewards:",
examples:[
["<strong>Justify the camel's hump precisely.</strong> Fat concentrated in a hump insulates the body from its own metabolic heat and stores energy convertible to metabolic water — it is not a water tank, a classic trap."].join(""),
["<strong>Justify the yak's blood.</strong> More red cells and higher-affinity haemoglobin extract oxygen from thin air; a larger heart and lungs push the supply — every trait answers oxygen scarcity."].join(""),
["<strong>Run the freshwater fish logic.</strong> Water floods in osmotically → fish rarely drinks, produces copious dilute urine, and actively absorbs salts through gills — three responses to one problem."].join(""),
["<strong>Explain counter-current benefit.</strong> Blood meeting ever-fresher water keeps uptake gradient alive along the whole lamella; a parallel flow would equalise halfway — geometry is the adaptation."].join(""),
["<strong>Separate the timescales.</strong> A trekker ascending to Namche breathes harder within hours (acclimatisation); Sherpa populations carry gene variants favouring that response for generations (adaptation)."].join(""),
["<strong>Nepal application.</strong> Trans-Himalayan livestock (yak, chauri) and their husbandry represent living adaptation examples examiners accept as local evidence."].join("")
],
termsLead:"Definitions below are written to be quoted directly in NEB answers — term, definition, then the trait it predicts:",
exam:"<strong>NEB map.</strong> Long questions ask \"Define adaptation and describe adaptations of desert/aquatic/high-altitude animals\" (2079, 2077, 2075). Short questions (2–3 marks) ask camel's hump or counter-current exchange. MCQs pair traits with habitats. <strong>Tricks:</strong> write the environmental problem in italics before each trait — problem-then-solution reads as reasoning, not listing.",
selfcheck:"<strong>Self-check.</strong> (1) Can you justify five desert traits by the water problem? (2) Can you mirror the freshwater and marine osmoregulation strategies? (3) Can you separate adaptation from acclimatisation with a Nepal example?",
},
"content/notes/concepts/class-12/biology/organisms-and-environment/02-population-ecology-growth-regulation-interactions.html": {
intro:"<strong>Population ecology</strong> studies groups of one species: growth (exponential J-curve vs logistic S-curve), regulation (density-dependent and density-independent factors), and interactions (competition, predation, parasitism, mutualism). The topic matters because the two growth curves and their equations are NEB's favourite calculation, and population interactions extend Class 11's classification into consequences. This note moves population attributes → exponential growth → logistic growth → regulation → interactions with their outcomes, and by the end you should be able to derive both curves and classify any interaction with its effect.",
lead:"Keep the two equations visible — dN/dt = rN and dN/dt = rN(K−N)/K — because every growth question is one of these with numbers inserted.",
t1rows:[
["Population attributes","Natality, mortality, immigration, emigration, density, age structure, sex ratio — the measurable properties of a population","Attribute list, 3–4 marks","Age pyramids predict future growth"],
["Exponential growth","Unlimited resources: dN/dt = rN → J-shaped curve; population explodes until resources or enemies intervene","Equation + curve, 4 marks","Bacteria in fresh broth"],
["Logistic growth","Resources finite: dN/dt = rN(K−N)/K → S-shaped curve; growth slows as N approaches carrying capacity K, max growth at N = K/2","Equation + curve, 5 marks","Yeast in a bottle; most real populations"],
["Carrying capacity (K)","The maximum population an environment can sustain given its resources — the ceiling the logistic curve approaches","Definition, 3 marks","K is set by the scarcest resource"],
["Regulation","Density-dependent: competition, predation, disease, crowding (stronger when dense); density-independent: floods, fires, storms (regardless of density)","Factor classes, 4 marks","Only density-dependent factors can truly regulate"],
["Population interactions","Competition (−/−), predation (+/−), parasitism (+/−), commensalism (+/0), mutualism (+/+)","Interaction set, 4 marks","Gause's Paramecium experiments"]
],
t2rows:[
["Exponential vs logistic growth","Unlimited resources vs resource-limited; J-curve vs S-curve; rN vs rN(K−N)/K — the (K−N)/K term is the whole difference","The central contrast, 4–5 marks","The fraction (K−N)/K is the unutilised opportunity"],
["r vs K strategists","r-selected: many small offspring, little care, unstable habitats; K-selected: few large offspring, heavy care, stable habitats — two life-history strategies","Strategy contrast, 4 marks","Weeds vs elephants"],
["Density-dependent vs independent","Dependent effects scale with density (feedback regulation); independent effects hit regardless (weather catastrophes)","Regulation contrast, 4 marks","Only feedback stabilises a population"],
["Competition vs competitive exclusion","Competition is the interaction; competitive exclusion (Gause) is its extreme outcome — one species drives the other out when niches fully overlap","Outcome contrast, 4 marks","Paramecium caudatum vs aurelia"],
["Predation vs parasitism (population view)","Predator consumes many prey quickly, often regulating prey cycles; parasite lives in/on one host long-term — timescale and intimacy differ","Interaction contrast","Lynx–hare cycles vs tapeworm"]
],
t3rows:[
["Population attributes","Seven attributes with meanings","3–4 marks"],
["Exponential growth","Equation, J-curve, example","4 marks"],
["Logistic growth","Equation, S-curve, K, inflection","5 marks, calculation expected"],
["Carrying capacity","Definition and determinants","3 marks"],
["Regulation factors","Dependent vs independent with examples","4 marks"],
["Interactions","Five types with +/− signs and outcomes","4 marks"]
],
tableNote:"Tables 1–2 pair each equation and strategy with its condition, and each interaction with its signs; Table 3 is the marks map — the logistic equation and its curve carry the largest single block.",
figs:"Fig. 1 (D1) plots the J and S curves on one axis with K marked and the inflection at K/2 labelled. Fig. 2 (D2) is the Gause experiment: Paramecium grown alone vs together, showing competitive exclusion. The external plate (D3) shows age pyramids (expanding, stable, declining); the comparison figure (D4) arranges the five interactions with their +/− signs.",
examplesLead:"Six worked angles, each with the reasoning an examiner rewards:",
examples:[
["<strong>Compute a logistic point.</strong> r = 1, K = 1,000, N = 500 → dN/dt = 1×500×(500/1,000) = 250 individuals per generation — growth peaks at half of K, the exam's favourite number."].join(""),
["<strong>Explain the J→S transition.</strong> As N nears K, the term (K−N)/K shrinks toward zero and growth stalls — the same equation produces both behaviours; resources, not species mood, change."].join(""),
["<strong>Classify regulation factors.</strong> Food competition and disease = density-dependent (feedback); a landslide = density-independent (no feedback) — only the first can stabilise a population."].join(""),
["<strong>Relate Gause to niches.</strong> Two Paramecium species on one food excluded one; giving them different food heights allowed coexistence — competitive exclusion is niche overlap's verdict."].join(""),
["<strong>Contrast life histories.</strong> Bacterial species flood habitats with tiny cells; yaks bear one calf with years of care — r and K strategies map onto habitat stability."].join(""),
["<strong>Nepal application.</strong> Chitwan's tiger and deer populations illustrate density-dependent regulation: deer rise, tigers rise, predation pulls deer back — regulation observed locally."].join("")
],
termsLead:"Definitions below are written to be quoted directly in NEB answers — term, definition, then the equation or example it implies:",
exam:"<strong>NEB map.</strong> Long questions ask \"Explain exponential and logistic growth with equations\" or \"describe population interactions\" (2080, 2079, 2077). Short questions (2–3 marks) define carrying capacity or r/K strategists. MCQs test curve shapes and interaction signs. <strong>Tricks:</strong> always mark K and the K/2 inflection on your curve — unlabelled curves lose the diagram marks.",
selfcheck:"<strong>Self-check.</strong> (1) Can you write both growth equations and sketch both curves? (2) Can you explain what (K−N)/K means biologically? (3) Can you classify six interaction examples with signs?",
},
"content/notes/concepts/class-12/biology/organisms-and-environment/03-ecosystem-structure-and-function-productivity-decomposition.html": {
intro:"<strong>Ecosystem structure and function</strong> treats any ecosystem as four working parts — productivity, decomposition, energy flow and nutrient cycling. <strong>Productivity</strong> is the rate of organic matter synthesis (GPP, NPP, secondary); <strong>decomposition</strong> is the breakdown of dead matter by detritivores and decomposers releasing nutrients. The topic matters because NEB asks \"describe the four functional components\" as a structured 8-mark question, and GPP/NPP and decomposition steps are its mark-bearing details. This note moves the four components → productivity terms → decomposition steps and rate factors → how the four connect, and by the end you should be able to narrate the system as one loop.",
lead:"Hold the loop in mind — production builds, decomposition unbuilds, energy flows one way, nutrients cycle — and the four components become four paragraphs of one answer.",
t1rows:[
["The four functional components","Productivity (making organic matter), decomposition (breaking it), energy flow (one-way transfer), nutrient cycling (recycling)","Framing list, 3 marks","Name all four before detailing any"],
["Gross primary productivity (GPP)","Total rate of photosynthetic fixation — all energy the producers capture","Definition, 3 marks","Some GPP is spent immediately in plant respiration"],
["Net primary productivity (NPP)","NPP = GPP − plant respiration; the stored energy available to consumers","Definition + formula, 4 marks","NPP sets the spending budget of the whole food web"],
["Secondary productivity","Rate at which consumers convert assimilated energy into their own biomass","Definition, 3 marks","Consumer growth + reproduction"],
["Decomposition steps","Fragmentation → leaching → catabolism (humification, mineralisation) — detritivores break, water dissolves, microbes digest","Step chain, 5 marks","Humus is the dark, slowly decomposing residue"],
["Decomposition rate factors","Temperature, moisture, oxygen, detritus chemistry (lignin vs nitrogen ratio)","Rate factors, 4 marks","Warm humid conditions accelerate; lignin-rich litter slows"]
],
t2rows:[
["GPP vs NPP","GPP is gross capture; NPP is what remains after autotroph respiration — gross vs net income","The formula contrast, 4 marks","NPP = GPP − R is the quotable relation"],
["Primary vs secondary productivity","Primary is made by producers from light/chemicals; secondary by consumers from what they eat — two tiers of biomass manufacture","Tier contrast, 3 marks","Only primary is powered by sunlight"],
["Fragmentation vs catabolism","Fragmentation is mechanical breaking by detritivores; catabolism is enzymatic digestion by microbes — physical vs chemical breakdown","Step contrast, 3 marks","Earthworms fragment; fungi catabolise"],
["Humification vs mineralisation","Humification builds dark resistant humus; mineralisation releases inorganic nutrients usable by plants — storage vs release","Step contrast, 3–4 marks","Both happen late in decomposition"],
["Energy flow vs nutrient cycling","Energy passes one-way and dissipates as heat; nutrients cycle and return — the direction difference is the ecosystem's deep asymmetry","Functional contrast, 4 marks","Sunlight powers the cycle; heat cannot return"]
],
t3rows:[
["Four components listed","Productivity, decomposition, energy flow, nutrient cycling","3 marks"],
["GPP and NPP","Definitions, formula, meaning","4 marks"],
["Secondary productivity","Consumer biomass build-up","3 marks"],
["Decomposition steps","Fragmentation → leaching → catabolism → humification → mineralisation","5 marks, order marked"],
["Rate factors","Temperature, moisture, oxygen, litter chemistry","4 marks"],
["System integration","One loop: production → consumption → decomposition → reuse","3 marks"]
],
tableNote:"Tables 1–2 fix each term with its formula or step and each contrast with its direction; Table 3 is the marks map — the decomposition step chain and the GPP/NPP formula are the two reliable items.",
figs:"Fig. 1 (D1) is the decomposition cascade: detritus → fragmentation → leaching → catabolism → humus + mineral nutrients, arrows labelled with the agents. Fig. 2 (D2) is the ecosystem loop: producers → consumers → detritus → decomposers → nutrients → producers, with a one-way energy arrow exiting as heat. The external plate (D3) shows a stratification profile of a forest; the comparison figure (D4) contrasts energy flow and nutrient cycling arrows.",
examplesLead:"Six worked angles, each with the reasoning an examiner rewards:",
examples:[
["<strong>Compute a productivity chain.</strong> GPP 2,000 kJ/m²/yr, respiration 800 → NPP 1,200 available to consumers — quote the subtraction as the definition in action."].join(""),
["<strong>Narrate decomposition in five steps.</strong> Earthworms and termites fragment; rain leaches soluble ions; fungal/bacterial enzymes catabolise; humus accumulates; mineralisation frees nutrients — five steps, five marks."].join(""),
["<strong>Explain the litter-chemistry effect.</strong> Lignin-rich needle litter decomposes slowly; nitrogen-rich legume litter fast — the detritus's own chemistry sets the pace."].join(""),
["<strong>Explain tropical vs tundra rates.</strong> Warm, moist, oxygen-rich tropical soils decompose fastest; cold anaerobic tundra preserves organic matter (peat) — climate writes the rate."].join(""),
["<strong>Justify \"energy flows, nutrients cycle\".</strong> Heat lost at every trophic step cannot return, so energy needs a constant solar subsidy; decomposers return nutrients, closing only the material loop."].join(""),
["<strong>Nepal application.</strong> Mid-hill community forests show the loop working: litter fall → decomposition → nutrient release → regrowth — forest management is productivity management."].join("")
],
termsLead:"Definitions below are written to be quoted directly in NEB answers — term, definition, then the formula or step it implies:",
exam:"<strong>NEB map.</strong> Long questions ask \"Describe the structure and function of an ecosystem\" (2080, 2078) and \"explain decomposition\" as a sub-part. Short questions (2–3 marks) define NPP or humification. MCQs order decomposition steps. <strong>Tricks:</strong> the five decomposition steps in order is a standing half of the marks — reverse-proof it.",
selfcheck:"<strong>Self-check.</strong> (1) Can you write the five decomposition steps in order? (2) Can you define GPP, NPP and secondary productivity in one line each? (3) Can you explain why energy cannot cycle?",
},
"content/notes/concepts/class-12/biology/organisms-and-environment/04-ecological-succession.html": {
intro:"<strong>Ecological succession</strong> is the directional, predictable change in community composition over time, from pioneer colonisers to a relatively stable climax community. Primary succession starts on bare rock or lava with no soil; secondary succession starts where soil remains after disturbance. The topic matters because it explains why disturbed land recovers in stages rather than at once, and NEB asks \"define succession, describe its stages with hydrarch/xerarch examples\" as a long question. This note moves definitions → primary vs secondary → the seral stages of hydrarch and xerarch succession → the climax, and by the end you should be able to order both ladders.",
lead:"Learn both ladders by their stepping stones — pond filling upward, rock weathering downward — and each seral stage becomes one step you can name and justify.",
t1rows:[
["Definitions","Succession: directional community change; sere: the whole sequence; seral stage: each step; pioneer: first colonisers; climax: stable end community","Term set, 3–4 marks","Know all five terms — the question uses them all"],
["Primary vs secondary succession","Primary: bare substrate without soil (rock, lava, dunes); secondary: soil intact after disturbance (fire, flood, abandoned field) — soil presence halves the journey","The central contrast, 4 marks","Secondary is faster because soil and seed bank survive"],
["Hydrarch succession stages","Plankton → submerged plants → floating plants → reed-swamp → marsh/meadow → woodland → forest","The water ladder, 5 marks","Each stage traps sediment and shallows the pond"],
["Xerarch succession stages","Lichens/mosses on rock → annual grasses → perennial herbs → shrubs → xerophytic forest","The land ladder, 5 marks","Weathering and organic matter build soil upward"],
["Climax community","The relatively stable, self-replacing end community determined by climate; mesic (moderate) conditions are the shared endpoint of both ladders","Climax concept, 3 marks","Hydrarch and xerarch both trend toward mesic"],
["Succession's causes","Nudation (disturbance creating the opening), invasion (arrival and establishment), competition and reaction (species modify the site for successors)","Process causes, 4 marks","Reaction is the engine: pioneers worsen their own site"]
],
t2rows:[
["Pioneer vs climax species","Pioneers: small, fast, stress-tolerant, change the site; climax: large, slow-growing, competitive, stable — the roles differ as much as the species","Stage contrast, 4 marks","Lichen vs sal forest tree"],
["Hydrarch vs xerarch direction","Hydrarch proceeds from water (pond fills up); xerarch from dry rock (soil builds up) — opposite starts, same mesic destination","Ladder contrast, 4 marks","Both end in forest under the same climate"],
["Primary vs secondary speed","Secondary skips the soil-building seral stages, so it runs years not centuries — seed bank and residual organic matter explain the head start","Rate contrast, 3 marks","Abandoned Nepali terraces regreen fast"],
["Autogenic vs allogenic change","Autogenic: the community changes its own site (succession proper); allogenic: external forces change it — agency decides the label","Concept contrast, 3 marks","Succession is autogenic by definition"],
["Serule vs succession","Serule is a mini-succession (e.g., on a dung pad or rotting log) inside a larger successional frame — same logic, smaller stage","Scale distinction","A cow pat is a serule stage"]
],
t3rows:[
["Term set","Sere, seral stage, pioneer, climax","3–4 marks"],
["Primary vs secondary","Substrate, speed, examples","4 marks"],
["Hydrarch stages","Seven steps in order","5 marks, order marked"],
["Xerarch stages","Five steps in order","5 marks, order marked"],
["Climax concept","Stability and mesic convergence","3 marks"],
["Causes of succession","Nudation, invasion, competition, reaction","4 marks"]
],
tableNote:"Tables 1–2 line up both seral ladders and the big contrasts; Table 3 is the marks map — the two stage-ladders in correct order are the heart of the answer.",
figs:"Fig. 1 (D1) is the hydrarch ladder: pond cross-section filling through seven labelled stages. Fig. 2 (D2) is the xerarch ladder: bare rock to forest in five stages with soil depth increasing. The external plate (D3) shows a lichen colonising rock; the comparison figure (D4) draws both ladders converging on a mesic forest.",
examplesLead:"Six worked angles, each with the reasoning an examiner rewards:",
examples:[
["<strong>Recite the hydrarch ladder.</strong> Planktonic → submerged → floating → reed-swamp → marsh-meadow → woodland → forest; each stage traps sediment, making the pond shallower — the mechanism marches the stages."].join(""),
["<strong>Recite the xerarch ladder.</strong> Crustose lichens weather rock → mosses add organic matter → grasses → shrubs → hardy trees — soil depth is the stage clock."].join(""),
["<strong>Explain why secondary is fast.</strong> Soil, seed bank and residual organic matter survive disturbance, so the community resumes mid-ladder — years, not centuries."].join(""),
["<strong>Explain the reaction mechanism.</strong> Pioneers modify their substrate — lichens acidify and fragment rock, submerged plants trap silt — making it habitable for the next, and less suitable for themselves."].join(""),
["<strong>Define climax with its test.</strong> A climax community replaces itself and holds until climate shifts; mesic convergence of both ladders is the classical expectation — stability, not a species list, defines it."].join(""),
["<strong>Nepal application.</strong> Landslide scars in the mid-hills show xerarch succession compressed in decades under community forestry — visible succession on a trek."].join("")
],
termsLead:"Definitions below are written to be quoted directly in NEB answers — term, definition, then the stage it belongs to:",
exam:"<strong>NEB map.</strong> Long questions ask \"What is ecological succession? Describe hydrarch/xerarch succession\" (2079, 2077, 2074). Short questions (2–3 marks) define sere or contrast primary/secondary. MCQs order seral stages. <strong>Tricks:</strong> stage order is binary-marked — a single transposed step can cost the ladder's whole block.",
selfcheck:"<strong>Self-check.</strong> (1) Can you write both ladders in order without notes? (2) Can you explain why both end in mesic forest? (3) Can you explain the reaction mechanism with one example?",
},
"content/notes/concepts/class-12/biology/organisms-and-environment/05-nutrient-cycling-carbon-nitrogen-phosphorus.html": {
intro:"<strong>Nutrient cycling</strong> is the movement of essential elements between living organisms and their environment — the carbon, nitrogen and phosphorus cycles being the three NEB names. The topic matters because it closes the ecosystem loop: energy flows and dissipates, but matter must return, and each cycle names the reservoirs, processes and microbes that keep it turning. This note moves the cycle framework → carbon cycle → nitrogen cycle (with its microbial cast) → phosphorus cycle → the contrasts (gaseous vs sedimentary), and by the end you should be able to draw each cycle's reservoirs and name its key processes.",
lead:"Learn each cycle by its reservoir and its microbes — atmosphere for carbon and nitrogen, rock for phosphorus — and the arrows follow.",
t1rows:[
["Carbon cycle","Reservoir: atmosphere (CO₂) and oceans; processes: photosynthesis fixes, respiration/combustion releases, decomposition returns; long-term storage in fossil fuels and limestone","Reservoirs + processes, 4–5 marks","Human fossil-fuel burning loads the cycle faster than sinks absorb"],
["Nitrogen cycle — fixation","Atmospheric N₂ (78%) is inert; fixation converts it to usable forms: biological (Rhizobium, Azotobacter, cyanobacteria), industrial (Haber–Bosch), lightning","Step 1, 4 marks","N₂ has a triple bond — hence the special enzymes"],
["Nitrogen cycle — nitrification and more","Ammonification (organic N → NH₃ by decomposers), nitrification (NH₃ → NO₂⁻ by Nitrosomonas → NO₃⁻ by Nitrobacter), assimilation into plants, denitrification (Pseudomonas → N₂ back to air)","Remaining steps, 5–6 marks","The four bacterial genera are the named cast"],
["Phosphorus cycle","Reservoir: rock and soil minerals (no significant gaseous phase); weathering releases phosphate → plants → food chains → decomposition returns it; sedimentation locks some away","Reservoir + processes, 4 marks","The sedimentary cycle — the contrast anchor"],
["Gaseous vs sedimentary cycles","Gaseous (C, N): atmosphere as main reservoir, global and fast; sedimentary (P, S): earth's crust as reservoir, local and slow","The classification, 4 marks","Why phosphorus is the limiting nutrient in old soils"],
["Human impacts on cycles","CO₂ rise (fossil fuels, deforestation), N₂ overload (fertiliser, combustion), P overload (detergents, runoff → eutrophication)","Impacts, 3–4 marks","Each overload is a cycle out of balance"]
],
t2rows:[
["Nitrification vs denitrification","Nitrification oxidises NH₃ toward plant-usable nitrate (Nitrosomonas, Nitrobacter); denitrification reduces nitrate back to N₂ (Pseudomonas) — build-up vs removal","The central microbial contrast, 4 marks","Both needed; balance keeps soil fertile"],
["Nitrogen fixation vs ammonification","Fixation brings new N₂ into the biological system; ammonification recycles nitrogen already in dead matter — intake vs recycling","Step contrast, 3 marks","Fixation adds; ammonification renews"],
["Carbon vs phosphorus cycle","Carbon has an atmospheric reservoir and rapid global flux; phosphorus has no gas phase and moves through rock and soil — gaseous vs sedimentary","Cycle contrast, 4 marks","The classification answer in one line"],
["Legume fixation vs Haber–Bosch","Rhizobium fixes N at ambient temperature using ATP and nitrogenase; the Haber process fixes it industrially under high pressure and heat — biology vs industry","Fixation contrast, 3 marks","Both feed crops; one is solar-powered"],
["Eutrophication as a cycle failure","Excess N and P from farms and detergents overdrive the aquatic cycle → blooms → oxygen collapse — the nitrogen and phosphorus cycles overflowing into water","Applied link, 3 marks","Connects this chapter to water pollution"]
],
t3rows:[
["Carbon cycle","Reservoirs, fixation, release, storage","4–5 marks with diagram"],
["Nitrogen fixation","Three routes with named organisms","4 marks"],
["Nitrification/ammonification/denitrification","Steps with the named genera","5–6 marks"],
["Phosphorus cycle","Rock reservoir, weathering, sedimentation","4 marks"],
["Gaseous vs sedimentary","Classification with reasons","4 marks"],
["Human impacts","CO₂, N, P overloads","3 marks"]
],
tableNote:"Tables 1–2 attach each process to its organism and each cycle to its reservoir class; Table 3 is the marks map — the nitrogen cycle's microbial cast carries the most marks.",
figs:"Fig. 1 (D1) is the nitrogen cycle: atmosphere → fixation → plant assimilation → ammonification → nitrification → denitrification back to air, with the genera labelled. Fig. 2 (D2) contrasts the carbon (atmosphere reservoir) and phosphorus (rock reservoir) cycles side by side. The external plate (D3) shows a legume nodule cross-section; the comparison figure (D4) maps human overload points on all three cycles.",
examplesLead:"Six worked angles, each with the reasoning an examiner rewards:",
examples:[
["<strong>Name the nitrogen cast.</strong> Rhizobium/Azotobacter (fixation), Nitrosomonas (NH₃→NO₂⁻), Nitrobacter (NO₂⁻→NO₃⁻), Pseudomonas (denitrification) — four genera, four marks."].join(""),
["<strong>Explain why fixation is hard.</strong> N₂'s triple bond needs ~16 ATP per N₂ in biology or industrial pressure and heat — the difficulty is the chemistry, and everything in the cycle follows from it."].join(""),
["<strong>Explain the phosphorus cycle's slowness.</strong> No gaseous phase means phosphorus returns to life only through rock weathering and decomposition — a sedimentary cycle measured in geological time."].join(""),
["<strong>Link the cycles to eutrophication.</strong> Fertiliser N and detergent P runoff enrich water → algal blooms → oxygen collapse — two nutrient cycles overflowing in one pond."].join(""),
["<strong>Explain carbon's fast and slow lanes.</strong> Fast lane: photosynthesis–respiration daily exchange; slow lane: fossil carbonate burial over geological ages — burning fossil fuel moves slow-lane carbon into the fast lane."].join(""),
["<strong>Nepal application.</strong> Fertiliser subsidy and legume rotation policies are nitrogen-cycle management; Nepal's legume-rich cropping partly self-supplies the fixed nitrogen."].join("")
],
termsLead:"Definitions below are written to be quoted directly in NEB answers — process, organism, then the step it occupies:",
exam:"<strong>NEB map.</strong> Long questions ask \"Describe the nitrogen/carbon/phosphorus cycle\" (2080, 2079, 2076); the nitrogen cycle with microbes is the most frequent. Short questions (2–3 marks) name nitrifying bacteria or classify cycle types. MCQs pair genera with steps. <strong>Tricks:</strong> label the reservoir on your cycle diagram — a cycle without a reservoir is an incomplete answer.",
selfcheck:"<strong>Self-check.</strong> (1) Can you draw the nitrogen cycle with four named bacteria? (2) Can you justify the gaseous/sedimentary classification? (3) Can you explain the fast and slow carbon lanes?",
},
"content/notes/concepts/class-12/biology/organisms-and-environment/06-ecological-pyramids-and-energy-flow.html": {
intro:"<strong>Energy flow</strong> is the one-way passage of energy from producers through consumers, shrinking ~10% at each transfer; <strong>ecological pyramids</strong> display that organisation graphically — of numbers, biomass and energy per trophic level. The topic matters because the pyramid-of-energy argument (always upright, because heat is lost) is NEB's favourite reasoning question, and the 10% law is its favourite calculation. This note moves the energy-flow laws → the 10% rule with numbers → the three pyramid types and their shapes → why energy cannot cycle, and by the end you should be able to draw labelled pyramids and compute transfers.",
lead:"Hold the thermodynamic reason in front — every transfer loses energy as heat, which cannot return — and the always-upright energy pyramid explains itself.",
t1rows:[
["Laws of energy flow","Energy enters as sunlight, flows one-way through trophic levels, and exits as heat; it is never cycled — the ecosystem runs on constant solar subsidy","Framework, 3–4 marks","The first/second-law framing earns reasoning marks"],
["The 10% law (Lindeman)","About 10% of energy passes to the next trophic level; ~90% is lost to respiration, waste and unconsumed parts","The law, 4 marks","Sets the practical limit of 4–5 trophic levels"],
["Pyramid of numbers","Counts of individuals per level; may be upright (grassland) or inverted (one tree supporting many insects)","Type 1, 3–4 marks","Shape depends on unit size, not energy"],
["Pyramid of biomass","Standing biomass per level; upright on land, often inverted in the ocean (fast-turnover phytoplankton)","Type 2, 3–4 marks","Stock vs turnover explains the inversion"],
["Pyramid of energy","Energy per level per unit time; always upright because energy is lost as heat at every transfer","Type 3, 4–5 marks","Flow, unlike stock, cannot invert"],
["Standing crop vs productivity","Standing crop: biomass present at a moment (stock); productivity: rate of formation per time (flow) — the distinction that explains inverted biomass pyramids","Concept pair, 4 marks","Ocean inversion is a turnover story, not a physics violation"]
],
t2rows:[
["Pyramid of energy vs biomass","Energy is a flow per time and never inverts; biomass is a stock at a moment and can invert — time-averaged flow vs instantaneous standing stock","The central contrast, 4–5 marks","The ocean example proves the difference"],
["Numbers vs energy pyramids","Numbers can mislead (one huge tree vs many insects); energy measures function, so it is the most informative pyramid","Informativeness contrast, 3 marks","Only the energy pyramid tracks thermodynamics"],
["10% loss destinations","Respiration heat, egested undigested matter, unconsumed parts (bones, bark) — name all three sinks for full marks","Mechanism detail, 4 marks","\"Loss\" is mostly use, not waste"],
["Food chain length limit","4–5 levels because 10% compounding leaves too little energy to support a viable population beyond that — 0.01% at level 5","Quantitative reasoning, 3–4 marks","20,000 → 2,000 → 200 → 20 → 2 kJ"],
["Standing crop in oceans vs land","Marine phytoplankton turn over in days, so a small standing stock feeds a large zooplankton stock; land trees accumulate decades of wood — turnover rate difference","Applied contrast","Same physics, different biology"]
],
t3rows:[
["Energy-flow framework","One-way flow, solar subsidy, heat exit","3–4 marks"],
["10% law","Statement + worked numbers","4 marks"],
["Pyramid of numbers","Shapes and the tree-insect inversion","3–4 marks"],
["Pyramid of biomass","Land upright, ocean inverted","3–4 marks"],
["Pyramid of energy","Always upright + thermodynamic reason","4–5 marks"],
["Standing crop vs productivity","Stock vs flow distinction","4 marks"]
],
tableNote:"Tables 1–2 fix each pyramid type with its possible shapes and reason, and attach the 10% sinks; Table 3 is the marks map — the energy pyramid's reasoning block is the reliable core.",
figs:"Fig. 1 (D1) shows three pyramids side by side — numbers (one inverted), biomass (one inverted), energy (always upright) — with the ocean example drawn. Fig. 2 (D2) is the energy-flow bar chain: 20,000 → 2,000 → 200 → 20 kJ with heat arrows leaving each level. The external plate (D3) shows a food web overlay on pyramids; the comparison figure (D4) contrasts stock (biomass) and flow (energy) measurement.",
examplesLead:"Six worked angles, each with the reasoning an examiner rewards:",
examples:[
["<strong>Compute a five-level chain.</strong> Producers 100,000 kJ → herbivore 10,000 → primary carnivore 1,000 → secondary 100 → tertiary 10 kJ; the top carnivore receives 0.01% of the original — the arithmetic is the mark."].join(""),
["<strong>Argue the always-upright pyramid.</strong> Energy is flow: each level's total energy equals the previous minus heat lost in respiration and waste; no process returns heat, so the pyramid cannot invert — thermodynamics, not ecology, decides the shape."].join(""),
["<strong>Explain the tree-inversion of numbers.</strong> One banyan tree supports thousands of insects; counting individuals inverts the pyramid while energy still shrinks upward — unit choice, not energy, made the shape."].join(""),
["<strong>Explain the ocean biomass inversion.</strong> Phytoplankton reproduce so fast that a small standing stock sustains a larger zooplankton stock — turnover rate substitutes for standing mass."].join(""),
["<strong>State why chains stay short.</strong> At 10% per level, level 5 holds a thousandth of level 2's energy — often below the minimum needed to maintain a breeding population."].join(""),
["<strong>Nepal application.</strong> A Koshi wetland's fish yield depends on its plankton NPP — fisher harvests are a direct read of how much primary productivity survives to level 3."].join("")
],
termsLead:"Definitions below are written to be quoted directly in NEB answers — term, definition, then the shape or number it predicts:",
exam:"<strong>NEB map.</strong> Long questions ask \"Describe ecological pyramids and energy flow\" (2080, 2079, 2077). Short questions (2–3 marks) ask why the energy pyramid is always upright or define standing crop. MCQs match pyramid shapes to ecosystems. <strong>Tricks:</strong> write numbers inside your pyramid bars — bare triangles earn half the diagram marks.",
selfcheck:"<strong>Self-check.</strong> (1) Can you compute a full five-level energy chain? (2) Can you explain both inversions (numbers, biomass) without contradicting the energy pyramid? (3) Can you separate stock from flow with an example?",
},
"content/notes/concepts/class-12/biology/strategies-for-food-production/01-plant-breeding-methods-and-examples.html": {
intro:"<strong>Plant breeding</strong> is the deliberate genetic improvement of crop plants — crossing parental lines, selecting superior offspring, and stabilising them as varieties. Classical methods include mass selection, pure-line selection, hybridisation with selection, and polyploidy; modern methods add mutation breeding and marker-assisted selection. The topic matters because NEB asks \"describe the steps of plant breeding\" (the semi-dwarf wheat/rice story is the named example) and because food security is the chapter's framing. This note moves objectives → classical methods → the standard breeding programme's six steps → the Green Revolution case → modern additions, and by the end you should be able to narrate the programme step by step.",
lead:"The six-step programme is the spine — collect variation, cross, select, test, release — and every named variety is one completed run of that spine.",
t1rows:[
["Objectives of plant breeding","Higher yield, better quality, disease/pest resistance, stress tolerance, shorter duration, uniform maturity","Objectives, 3 marks","Each objective is a selectable trait"],
["Mass and pure-line selection","Mass selection: bulk of superior plants mixed; pure-line: single best plant selfed to homozygosity — rapid, works with existing variation","Classical methods, 3–4 marks","Pure lines suit self-pollinated crops"],
["Hybridisation and selection","Cross chosen parents → F₁ (often heterotic) → segregating generations → select and stabilise — the main engine of modern varieties","Method, 4–5 marks","Disease-resistant + high-yield parent combinations"],
["Polyploidy and mutation breeding","Colchicine doubles chromosome sets (larger organs, seedless fruits); induced mutations create novel alleles (dose mutants, disease resistance)","Methods, 3–4 marks","Seedless grapes/bananas; Sharbati sonara wheat from gamma rays"],
["The six-step breeding programme","Collection of variability → evaluation and parent selection → hybridisation → selection and testing over generations → field trials → release and naming","The standard pipeline, 5–6 marks","Each step has its generation numbers"],
["Green Revolution case","Semi-dwarf wheat (Norman Borlaug's lines) and rice (IR8) combined short stiff straw with fertiliser response — India/Nepal yields multiplied; Kalyan Sona, Sonalika in India","Named example, 4–5 marks","The chapter's compulsory case study"]
],
t2rows:[
["Mass selection vs pure-line selection","Mass: population-based, retains heterogeneity; pure-line: single-plant descent, uniform and homozygous — breadth vs purity","Method contrast, 3–4 marks","Uniformity matters for milling and marketing"],
["Hybridisation vs mutation breeding","Hybridisation recombines existing alleles; mutation creates new ones — recombination vs invention","Method contrast, 4 marks","Mutation adds variation when none exists"],
["Conventional vs marker-assisted breeding","Conventional selection waits for the phenotype; MAS screens DNA markers linked to the gene in seedlings — field seasons saved","Modern contrast, 3–4 marks","Linkage (Chapter: linkage) applied in practice"],
["Semi-dwarf genes and lodging","Dwarfing genes (Rht) shorten straw so fertiliser-fed plants do not lodge — the physiological reason semi-dwarfs could take fertiliser","Mechanism reasoning, 4 marks","Fertiliser response required the short straw first"],
["Variety release vs seed production","Release approves the variety; certified seed production multiplies and distributes it — a bred variety exists only through the seed chain","System distinction","Breeding ends in a seed system, not a paper"]
],
t3rows:[
["Objectives","Six aims with examples","3 marks"],
["Selection methods","Mass and pure-line with crop types","3–4 marks"],
["Hybridisation","Cross → segregate → select pipeline","4–5 marks"],
["Polyploidy/mutation","Colchicine and induced mutants","3–4 marks"],
["Six-step programme","Full ordered narration","5–6 marks"],
["Green Revolution","Borlaug wheat, IR8, Nepal-India impact","4–5 marks"]
],
tableNote:"Tables 1–2 attach a named variety or crop to every method and mark the method contrasts; Table 3 is the marks map — the six-step programme and the Green Revolution case carry the bulk.",
figs:"Fig. 1 (D1) is the six-step breeding pipeline as a flow diagram with generation labels (P, F₁, F₂…F₆, trials, release). Fig. 2 (D2) contrasts tall lodging vs semi-dwarf standing wheat under fertiliser. The external plate (D3) shows emasculation-and-pollination technique; the comparison figure (D4) contrasts classical and marker-assisted selection paths.",
examplesLead:"Six worked angles, each with the reasoning an examiner rewards:",
examples:[
["<strong>Narrate the six steps in order.</strong> Collect germplasm → evaluate parents → cross → select in segregating generations → multi-location yield trials → release and name; order and generation numbers are the marks."].join(""),
["<strong>Explain the Green Revolution mechanism.</strong> Semi-dwarf genes redirected assimilate from straw to grain and prevented lodging under fertiliser — the trait that let fertiliser raise yield instead of flattening the crop."].join(""),
["<strong>Justify mutation breeding's role.</strong> When a gene does not exist in the species (e.g., zero erucic acid), mutagens create novel alleles selection can then work with — invention where recombination runs out."].join(""),
["<strong>Explain MAS's speed gain.</strong> DNA markers read a seedling's genotype before the field can show its phenotype; seasons are saved and recessive traits become selectable early."].join(""),
["<strong>Why multi-location trials?</strong> A variety must hold yield across soils and seasons; testing across environments prevents a one-site wonder from reaching farmers."].join(""),
["<strong>Nepal application.</strong> NARC's rice and wheat breeding programmes (e.g., released varieties for mid-hills) run this exact pipeline — the chapter's steps are Nepali agricultural practice."].join("")
],
termsLead:"Definitions below are written to be quoted directly in NEB answers — method, definition, then the crop that exemplifies it:",
exam:"<strong>NEB map.</strong> Long questions ask \"Describe the steps of plant breeding\" or \"explain the Green Revolution\" (2080, 2078, 2076). Short questions (2–3 marks) define pure line or polyploidy breeding. MCQs pair varieties with methods. <strong>Tricks:</strong> number the six steps explicitly — unnumbered prose loses the order marks.",
selfcheck:"<strong>Self-check.</strong> (1) Can you list the six steps with their generations? (2) Can you explain why semi-dwarfism enabled fertiliser response? (3) Can you distinguish MAS from conventional selection?",
},
"content/notes/concepts/class-12/biology/strategies-for-food-production/02-single-cell-protein-scp.html": {
intro:"<strong>Single cell protein (SCP)</strong> is edible protein from microbial biomass — algae (Spirulina), yeasts, fungi, bacteria — grown on cheap substrates from molasses to methane. The topic matters because it converts the arithmetic of population and protein demand into a biological answer: microbes double in hours, crops in months. NEB asks \"what is SCP? discuss its advantages and limitations\" as a 5–7 mark question. This note moves the definition → organisms and substrates → advantages → limitations and processing → future relevance, and by the end you should be able to argue SCP as nutrition policy, not just a product list.",
lead:"Hold the growth arithmetic — microbes double in hours — as the reason SCP exists at all; everything else follows from that speed.",
t1rows:[
["Definition of SCP","Edible protein extracted from or consumed as microbial cell mass — a protein source, not a single purified protein despite the name","Definition + clarification, 3 marks","Spirulina tablets are whole-cell SCP"],
["Organisms used","Spirulina and Chlorella (algae), Saccharomyces (yeast), Fusarium (fungus, Quorn), methylotrophic bacteria","Organism list, 3–4 marks","Each grown on a matching substrate"],
["Substrates","Molasses, whey, starch wastes, petroleum fractions, methane, agricultural residues — value added to waste streams","Substrate list, 3 marks","SCP doubles as waste management"],
["Advantages","Very high growth rate; high protein content (40–80%); needs little land, independent of weather; year-round production; uses cheap waste inputs","Advantages, 4–5 marks","Arithmetic: microbes double in 2–6 hours"],
["Limitations and hazards","Nucleic acid load (purine gout risk), cell-wall digestibility, toxic substrate residues, public acceptance, need for careful downstream processing","Limitations, 4 marks","Nucleic acids are the classic health objection"],
["Processing requirements","Harvest, cell rupture or protein extraction, RNA reduction, drying, fortification — raw biomass is not the product","Processing, 3 marks","Safety steps turn biomass into food"]
],
t2rows:[
["SCP vs conventional protein","Microbial protein grows in tanks independent of land and climate; crop/livestock protein needs land, time and feed — factory vs field","The central contrast, 4 marks","Land-free production is the strategic point"],
["Algal vs fungal SCP","Spirulina photosynthesises in alkaline ponds (needs light); Fusarium grows heterotrophically on sugars in fermenters (needs feed) — energy source divides them","Organism contrast, 3 marks","Phototroph vs heterotroph production systems"],
["Nucleic acid problem vs protein value","Microbial cells are protein-rich but purine-rich; excess purines raise uric acid — the nutrition trade-off that processing must solve","Health contrast, 3–4 marks","RNA reduction is the standard fix"],
["SCP vs single protein","SCP is whole microbial biomass (protein, fibre, vitamins); a single protein is one purified molecule — the name misleads, the definition corrects","Terminology trap, 2–3 marks","A standing MCQ"],
["Waste substrate vs food substrate","Growing on waste cheapens the product and disposes waste; growing on food-grade sugar raises cost — substrate choice is an economics decision","Economic contrast","Molasses is the classic compromise"]
],
t3rows:[
["Definition and clarification","Biomass protein, not one protein","3 marks"],
["Organisms","Algae, yeast, fungus, bacteria with examples","3–4 marks"],
["Substrates","Waste streams listed","3 marks"],
["Advantages","Speed, protein %, land independence","4–5 marks"],
["Limitations","Nucleic acids, digestibility, acceptance","4 marks"],
["Processing","Harvest → extract → reduce RNA → dry","3 marks"]
],
tableNote:"Tables 1–2 attach each organism to its substrate and each advantage to its reason; Table 3 is the marks map — advantages and limitations must balance for full marks.",
figs:"Fig. 1 (D1) is the SCP production line: substrate tank → fermenter/pond → harvest → processing (RNA reduction) → dried protein product. Fig. 2 (D2) contrasts open algal ponds with closed fermenters. The external plate (D3) shows Spirulina filaments microscopically; the comparison figure (D4) contrasts land-based and tank-based protein production.",
examplesLead:"Six worked angles, each with the reasoning an examiner rewards:",
examples:[
["<strong>State the growth arithmetic.</strong> A 500 kg cow adds ~0.5 kg protein/day; the same mass of microbes doubles in hours — the sentence that justifies the whole technology."].join(""),
["<strong>Match organism to substrate.</strong> Yeast on molasses; Fusarium on starch hydrolysate; methylotrophs on methane; Spirulina on alkaline water with sunlight — four pairs, four marks."].join(""),
["<strong>Explain the nucleic acid limit.</strong> Microbial RNA is ~8–16% of dry weight; human purine metabolism converts excess to uric acid, risking gout and stones — processing lowers RNA before food use."].join(""),
["<strong>Explain SCP as waste management.</strong> Molasses, whey and crop residues become feedstock — protein produced while the pollution load shrinks, two wins in one fermenter."].join(""),
["<strong>Address acceptance honestly.</strong> Food is cultural; microbial powder faces consumer resistance — sensory formulation and gradual incorporation are as important as biology."].join(""),
["<strong>Future relevance.</strong> As land and water tighten, land-independent protein becomes strategic; Nepal's dairy-dependent protein supply could use seasonal SCP buffering in theory."].join("")
],
termsLead:"Definitions below are written to be quoted directly in NEB answers — term, definition, then the organism or step it implies:",
exam:"<strong>NEB map.</strong> Long questions ask \"What is SCP? Discuss its advantages and limitations\" (2079, 2076 variants). Short questions (2–3 marks) define SCP or name one organism. MCQs pair organisms with substrates. <strong>Tricks:</strong> correct the name's ambiguity once in your answer — it shows conceptual command and earns a line.",
selfcheck:"<strong>Self-check.</strong> (1) Can you name four SCP organisms with their substrates? (2) Can you state the growth-rate argument numerically? (3) Can you explain the nucleic acid limitation and its fix?",
},
"content/notes/concepts/class-12/biology/strategies-for-food-production/03-animal-husbandry-breeds-and-management.html": {
intro:"<strong>Animal husbandry</strong> is the scientific management of livestock — cattle and buffalo dairying, poultry, apiculture, pisciculture — covering breeding, feeding, housing and health. The topic matters because NEB asks \"describe methods of animal breeding and management\" with named practices (artificial insemination, crossbreeding, mixed feeding) and because livestock is Nepal's largest agricultural subsector after crops. This note moves the major enterprises → breeding methods → dairy management practices → poultry and fisheries → Nepal context, and by the end you should be able to outline each enterprise's key practices.",
lead:"Treat each enterprise as a card — species, purpose, key practices — then learn the two breeding methods (AI, crossbreeding) that run across all cards.",
t1rows:[
["Dairy husbandry","Cattle and buffalo kept for milk: high-yield breeds (Jersey, Holstein Friesian crossbreds; Murrah buffalo), stall feeding, balanced ration, clean milking","Enterprise card, 4 marks","Crossbred cows dominate Nepali commercial dairying"],
["Breeding methods — inbreeding, outbreeding, AI","Inbreeding: mating relatives (fixes traits, risks defects); outbreeding/crossbreeding: unrelated or different-breed mating (heterosis); artificial insemination: semen from superior males delivered widely","Methods, 4–5 marks","AI multiplies one bull across thousands of cows"],
["Poultry management","Broiler (meat) and layer (egg) strains; brooding, vaccination schedule, balanced feed, lighting and density control","Enterprise card, 4 marks","Broiler cycles of ~6 weeks define the economics"],
["Apiculture","Bee keeping (Apis mellifera, A. cerana in Nepal) for honey and wax; hive management, flower-source placement, swarm control, disease control (brood diseases)","Enterprise card, 3–4 marks","Also a pollination service to crops"],
["Pisciculture (fish farming)","Pond culture of carps (rohu, mrigal, common carp, silver carp); stocking ratios, fertilisation, supplementary feeding, harvesting","Enterprise card, 3–4 marks","Polyculture uses different feeding levels of one pond"],
["Health and hygiene management","Vaccination calendars, deworming, clean housing, quarantine of new stock — prevention cheaper than cure","Cross-cutting, 3 marks","The unglamorous half of every enterprise"]
],
t2rows:[
["Inbreeding vs outbreeding","Inbreeding increases homozygosity (fixing traits, exposing recessive defects); outbreeding increases heterozygosity (hybrid vigour) — concentration vs combination","The central contrast, 4 marks","Line breeding vs crossbreeding programs"],
["Artificial insemination vs natural mating","AI spreads one superior sire's genetics across many females, enables cross-country germplasm use, and controls disease — genetics at scale","Method contrast, 4 marks","The single most consequential husbandry technology"],
["Broiler vs layer management","Broilers: fast growth, high-protein feed, short cycle; layers: sustained lay, calcium-rich feed, lighting control — purpose shapes the protocol","Enterprise contrast, 3–4 marks","Same bird type, different objectives"],
["Indigenous vs exotic breeds","Indigenous (Achhami, khari goats; Siri cattle): hardy, low yield; exotic: high yield, needs better feed and climate —适配 trade-off","Breed contrast, 3–4 marks","Crossbreds seek both sides of the trade"],
["Polyculture vs monoculture fish farming","Polyculture stocks species feeding at different levels (surface, column, bottom), raising total pond yield — niche partitioning in a tank","Management contrast, 3 marks","Silver carp (surface) + rohu (column) + common carp (bottom)"]
],
t3rows:[
["Dairy card","Breeds, feeding, hygiene","4 marks"],
["Breeding methods","Inbreeding, outbreeding, AI","4–5 marks"],
["Poultry card","Broiler/layer protocols","4 marks"],
["Apiculture card","Hive and colony management","3–4 marks"],
["Pisciculture card","Pond polyculture","3–4 marks"],
["Nepal context","Crossbreds, A. cerana, carp polyculture","Application, 3 marks"]
],
tableNote:"Tables 1–2 are the enterprise cards and the breeding-method contrasts; Table 3 is the marks map — AI and the dairy card are the two biggest blocks.",
figs:"Fig. 1 (D1) is the AI process: bull → semen collection and extension → straw → insemination gun → cow, with the genetics-spread logic noted. Fig. 2 (D2) is the polyculture pond with three species at three feeding levels. The external plate (D3) shows a bee hive frame; the comparison figure (D4) contrasts broiler and layer house layouts.",
examplesLead:"Six worked angles, each with the reasoning an examiner rewards:",
examples:[
["<strong>Explain AI's three advantages.</strong> One superior bull serves thousands of cows; semen can be transported and stored; disease transmission drops — genetics, logistics and health in one technology."].join(""),
["<strong>Explain heterosis.</strong> Crossbred (Jersey × local) cows exceed both parents in milk yield because dominant favourable alleles mask recessive deficits — hybrid vigour, the outbreeding payoff."].join(""),
["<strong>Contrast the two poultry products.</strong> Broiler economics run on fast weight gain in ~6 weeks; layer economics on persistent lay over ~72 weeks — feed formulation and lighting differ accordingly."].join(""),
["<strong>Explain polyculture's yield logic.</strong> One pond's surface, column and bottom niches each host a species; total pond yield rises without extra pond — niche partitioning, aquaculture edition."].join(""),
["<strong>Why A. cerana suits Nepal?</strong> The native honey bee tolerates local climate and forages on small floral patches; it suits hill beekeeping where imported A. mellifera struggles."].join(""),
["<strong>Nepal application.</strong> Dairy cooperatives collecting crossbred-cow milk daily are the country's most visible husbandry system — the chapter's practices running as a rural economy."].join("")
],
termsLead:"Definitions below are written to be quoted directly in NEB answers — term, definition, then the practice it implies:",
exam:"<strong>NEB map.</strong> Long questions ask \"Describe animal husbandry methods: dairy, poultry, bee-keeping, fisheries\" (2079, 2077 variants). Short questions (2–3 marks) define AI or crossbreeding. MCQs pair breeds with species. <strong>Tricks:</strong> give one named breed or species per enterprise — unnamed enterprises earn half.",
selfcheck:"<strong>Self-check.</strong> (1) Can you outline four enterprises with two practices each? (2) Can you explain heterosis and AI in one sentence each? (3) Can you justify polyculture with the three feeding levels?",
},
"content/notes/concepts/class-12/biology/strategies-for-food-production/04-biofertilizers-and-sustainable-agriculture.html": {
intro:"<strong>Biofertilizers</strong> are living microbial inputs that supply or mobilise nutrients — Rhizobium, Azotobacter, mycorrhiza, cyanobacteria, phosphate-solubilising bacteria — and <strong>sustainable agriculture</strong> is farming that maintains yield while preserving soil, water and biodiversity (organic manures, IPM, crop rotation, integrated nutrient management). The topic matters because NEB closes this chapter by asking you to connect biology to policy: define biofertilizers, name their types, and argue the sustainable case. This note moves biofertilizer types → their mechanisms → sustainable practices → the integrated system → Nepal's position, and by the end you should be able to argue sustainability as nutrient economics, not sentiment.",
lead:"Frame everything as nutrient economics — biofertilizers grow nutrients on-site, sustainable practices stop leaking them — and the argument writes itself.",
t1rows:[
["Biofertilizer types and organisms","Symbiotic N-fixers (Rhizobium), free-living fixers (Azotobacter, Azospirillum), cyanobacteria (Anabaena, Nostoc), mycorrhiza (Glomus), phosphate solubilisers (Bacillus, Pseudomonas)","Type list, 4–5 marks","Each type matches a crop system"],
["Mechanisms","N₂ fixation to ammonia; mycorrhizal hyphae extending P and water uptake; solubilising bound phosphate by organic acids","Mechanisms, 4 marks","Mechanism, not name, is what earns the mark"],
["Organic manures and compost","Farmyard manure, compost, vermicompost, green manures — build soil organic matter and slow-release nutrients","Sustainable practice, 3–4 marks","Vermicompost links to the Class 11 earthworm"],
["Crop rotation and legume inclusion","Rotating cereals with legumes lets Rhizobium fix nitrogen in rotation years, reducing fertiliser need and breaking pest cycles","Practice, 4 marks","Rotation is applied nitrogen-cycle management"],
["Integrated Pest Management (IPM)","Scout, set thresholds, use biological control and resistant varieties; chemicals last and need-based — the ecological alternative to schedule spraying","Practice, 4 marks","Links to the pesticides chapter"],
["Integrated Nutrient Management (INM)","Combine organic manures, biofertilizers and judicious chemical fertiliser per soil test — the pragmatic sustainability formula","Practice, 4 marks","Not zero chemicals; the right amount at the right time"]
],
t2rows:[
["Biofertilizer vs chemical fertiliser","Biofertilizer: living, self-renewing, slow, crop-specific; chemical: instant, salt-loading, broad — rate and residue define the difference","The central contrast, 4 marks","INM uses both deliberately"],
["Symbiotic vs free-living fixers","Rhizobium needs its legume host and pays in nodule carbohydrate; Azotobacter works loose in the rhizosphere of many crops — host dependence decides the fit","Fixer contrast, 3–4 marks","Legume rotation vs general seed treatment"],
["Mycorrhiza vs phosphate solubilisers","Mycorrhiza extends physical reach into soil pores; solubilisers chemically release bound P — reach vs chemistry, two routes to the same nutrient","P-strategy contrast, 3 marks","Phosphorus is immobile — hence two strategies"],
["Organic vs inorganic nutrient source","Organic feeds soil life and structure while releasing nutrients slowly; inorganic feeds the plant directly and fast — soil building vs plant feeding","Nutrient contrast, 4 marks","Sustainability needs both directions"],
["IPM vs calendar spraying","IPM acts on evidence (scouting, thresholds); calendar spraying acts on the clock — decision-based vs routine","Control contrast, 3 marks","Fewer sprays, slower resistance"]
],
t3rows:[
["Biofertilizer types","Five classes with organisms","4–5 marks"],
["Mechanisms","Fixation, extension, solubilisation","4 marks"],
["Organic manures","FYM, compost, vermicompost, green manure","3–4 marks"],
["Rotation and legumes","Applied nitrogen-cycle logic","4 marks"],
["IPM","Threshold-based control ladder","4 marks"],
["INM integration","Organic + bio + chemical by soil test","4 marks"],
["Nepal context","Biofertiliser uptake, soil health policy","Application, 3 marks"]
],
tableNote:"Tables 1–2 pair each input with its mechanism and each contrast with its economics; Table 3 is the marks map — mechanisms before names, always.",
figs:"Fig. 1 (D1) is the biofertilizer wheel: five input types around a crop with the nutrient each supplies. Fig. 2 (D2) is the INM triangle: organic manures, biofertilizers and chemical fertiliser meeting at soil-test-based dosing. The external plate (D3) shows a vermicompost unit; the comparison figure (D4) contrasts calendar spraying with scouting-based IPM.",
examplesLead:"Six worked angles, each with the reasoning an examiner rewards:",
examples:[
["<strong>Name five biofertilizers with crops.</strong> Rhizobium–legumes; Azotobacter–cereals; Azospirillum–maize; Anabaena/Azolla–rice; Glomus–most crops for phosphorus — five pairs, five marks."].join(""),
["<strong>Explain phosphate solubilisation.</strong> Bacillus and Pseudomonas secrete organic acids that release bound phosphate into solution — chemistry, not magic, and immobile P makes it necessary."].join(""),
["<strong>Argue rotation as cycle management.</strong> Legume year banks biologically fixed nitrogen that the cereal year spends; pest cycles break for free — rotation manages two cycles at once."].join(""),
["<strong>Explain INM's pragmatism.</strong> Soil test sets the crop's need; organic and bio sources cover base and biology; chemical tops up precisely — yield protected, inputs optimised."].join(""),
["<strong>State the honest limits.</strong> Biofertilizers are strain-, crop- and climate-sensitive and slower than soluble fertiliser — limits named make the sustainability case credible."].join(""),
["<strong>Nepal application.</strong> Soil-test-based fertiliser recommendation plus Rhizobium inoculants for lentil and soybean is the practical Nepali version of this chapter."].join("")
],
termsLead:"Definitions below are written to be quoted directly in NEB answers — term, definition, then the practice it enables:",
exam:"<strong>NEB map.</strong> Long questions ask \"What are biofertilizers? Discuss their role in sustainable agriculture\" (2080, 2078, 2075). Short questions (2–3 marks) define INM or name one biofertilizer. MCQs pair organisms with nutrients. <strong>Tricks:</strong> close with the INM formula — it shows you understand sustainability as integration, not exclusion.",
selfcheck:"<strong>Self-check.</strong> (1) Can you name five biofertilizers with their crop fits? (2) Can you explain two phosphorus strategies? (3) Can you argue INM as the pragmatic middle path?",
},
};
