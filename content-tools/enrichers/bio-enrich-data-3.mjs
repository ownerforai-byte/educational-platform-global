// Biology label/task enrichment — ecology and conservation topics.

export const RECORDS = {
  "class-11/biology/ecology/01-ecosystem-ecology": {
    C: [
      "Biotic vs abiotic factors — abiotic factors are the non-living conditions (light, temperature, water, soil pH, minerals) that set the physiological envelope; biotic factors are the living interactions (competition, predation, symbiosis) that shape who survives within it. Example: the treeline in Nepal is abiotic (temperature limits tree growth), while rhododendron replacing oak with altitude is biotic (competition along the gradient).",
      "Species interactions (5 types) — mutualism (+/+), commensalism (+/0), predation (+/−), parasitism (+/− with close association), competition (−/−); each pair of signs defines the category. Example: mycorrhizae (fungus + plant root, +/+) versus tapeworm (parasitism) versus cattle egret and buffalo (commensalism, the egret feeds on disturbed insects, buffalo unaffected).",
      "Ecosystem definition — the functional unit of nature comprising organisms (biotic community) plus the physical environment (abiotic components), through which energy flows and matter cycles; the pond and the forest are the two NEB model systems. Example: a pond ecosystem includes water, mud, light (abiotic) and phytoplankton→fish hierarchy (biotic) — remove any component and the energy circuit stalls.",
      "Structural aspects — species composition, stratification (canopy, understorey, floor in forest; littoral, limnetic, profundal in pond) and standing crop; structure answers 'who is where'. Example: a forest's stratification lets shade-tolerant ferns occupy the floor while canopy trees monopolise light — layers multiply the habitat.",
      "Functional aspects — energy flow (unidirectional, sun → producers → consumers → heat), nutrient cycling (circular, decomposers return matter), decomposition and productivity; function answers 'how does it run'. Example: a fallen leaf feeds detritivores whose minerals return to the tree's roots — the matter loop closes while the energy it carried is gone as heat forever.",
      "Energy flow (unidirectional) — energy enters as sunlight, is fixed by photosynthesis, transfers with ~10% efficiency up trophic levels, and leaves as heat that cannot be recycled; this one-way flow is why ecosystems need constant solar input. Example: no ecosystem can run on recycled energy — the second law of thermodynamics forbids it.",
      "Nutrient cycling — carbon, nitrogen and phosphorus move between biotic and abiotic reservoirs via producers, consumers and decomposers; gaseous cycles (C, N) are fast, sedimentary cycles (P) slow. Example: leaf litter → soil ammonium → root uptake → new leaves is the nitrogen loop every forest runs annually.",
      "Pond/forest ecosystems — pond: producers are phytoplankton and floating plants, consumers graded from zooplankton to large fish, decomposers in bottom mud; forest: producers are trees, consumers from insects to tigers, decomposers in litter. Example: in a pond, the profundal zone's decomposers run on sinking detritus — the lake's own compost pit.",
    ],
    T: [
      "Differentiate biotic and abiotic factors — two columns with three factors each and one example of their interaction (temperature limiting tree growth × competition determining which tree wins), since factors always act jointly.",
      "Explain the five species interactions with sign pairs — write (+/+) mutualism, (+/0) commensalism, (+/−) predation and parasitism, (−/−) competition, each with one named organism pair.",
      "Describe the structural aspects of a pond — label littoral, limnetic and profundal zones, name the producers of each, and state which fish occupy which zone.",
      "Describe the functional aspects — write the energy-flow arrow chain with the 10% figure, and one complete nutrient loop (leaf → soil → root → leaf) to show flow versus cycling.",
      "Explain energy flow — draw a four-level pyramid with joule values (10,000 → 1,000 → 100 → 10) and state why the pyramid cannot be inverted (thermodynamics).",
    ],
  },
  "class-11/biology/ecology/02-food-chain-web": {
    C: [
      "Food chain vs food web — a chain is one linear energy path (grass → deer → tiger); a web interweaves many chains because most organisms eat and are eaten by several species; webs buffer ecosystems against single-species loss. Example: removing grasshoppers from a web redirects their predation pressure to other herbivores; removing the same link from a chain collapses it.",
      "Trophic levels — producers (T1, autotrophs), primary consumers (T2, herbivores), secondary (T3, carnivores), tertiary (T4, top carnivores) and decomposers operating at every level; energy loses ~90% at each transfer. Example: it takes ~1,000 kg of phytoplankton to make 1 kg of tuna — four trophic levels of tenfold loss.",
      "10% rule — only about 10% of the energy at one level becomes biomass at the next; the rest is lost to respiration, egestion and unconsumed parts. Example: the 10% rule is why tigers need territories of tens of square kilometres — the energy at T4 is a thousandth of what the grass fixed.",
      "GPP and NPP — gross primary productivity is total photosynthetic fixation; NPP = GPP − respiration is what actually becomes available to consumers; NPP is highest in tropical forests and estuaries, lowest in deserts and open ocean per unit area. Example: a rainforest fixes ~2,200 g/m²/year but ~half is spent on the tree's own respiration — consumers live on the remainder.",
      "Inverted pyramids — the pyramid of energy is ALWAYS upright (thermodynamics), but pyramid of numbers can invert (one tree → thousands of insects) and pyramid of biomass can invert in oceans (standing phytoplankton biomass < zooplankton because phytoplankton reproduce fast). Example: a single banyan tree supporting a whole bird-and-insect community is a number-pyramid inversion without violating any energy law.",
      "Productivity — primary productivity is plants' fixation rate (g/m²/yr); secondary productivity is consumers' conversion of that biomass; productivity underpins every fishery and forest yield estimate. Example: Nepal's Terai grasslands' high NPP is what supports the high density of one-horned rhinoceros — productivity sets the herbivore ceiling.",
    ],
    T: [
      "Draw a food chain with four levels and energy values — grass (10,000 J) → grasshopper (1,000) → frog (100) → snake (10), annotating the 90% loss at each arrow.",
      "Draw a food web with at least six organisms and three interlocking chains — then delete one species on paper and show which alternative paths keep energy flowing to the top predator.",
      "Explain the three pyramids — draw number, biomass and energy pyramids for a pond, mark which can invert and why (numbers and biomass reflect standing counts; energy reflects flow rate and cannot invert).",
      "Calculate NPP — given GPP = 2,000 g/m²/yr and plant respiration = 800, compute NPP = 1,200 g/m²/yr and state what fraction is available to herbivores.",
    ],
  },
  "class-11/biology/ecology/03-biogeochemical-cycles": {
    C: [
      "Carbon cycle — photosynthesis fixes CO₂ into organic matter; respiration, decomposition and combustion return it; the ocean and fossil carbon act as long-term reservoirs; the atmospheric reservoir is the smallest but the climate-critical one. Example: burning fossil fuel returns carbon buried 300 million years ago in a century — a rate the cycle never evolved to handle.",
      "Nitrogen cycle — atmospheric N₂ (78%) must be fixed: biologically by Rhizobium (legume nodules), Azotobacter (free-living) and cyanobacteria, or by lightning; nitrifying bacteria (Nitrosomonas: NH₄⁺→NO₂⁻, Nitrobacter: NO₂⁻→NO₃⁻) convert ammonia to nitrate; denitrifying bacteria (Pseudomonas) return N₂. Example: a legume field fixes ~100–300 kg N/ha/year — the biological basis of crop rotation with mustard or maize.",
      "Phosphorus cycle — weathering of rocks releases phosphate to soil; plants take it up; detritus returns it; NO gaseous phase exists, so the cycle is sedimentary and slow; the main reservoir is rock. Example: phosphate mined from ancient sea beds ends as fertiliser runoff → eutrophication — the cycle's slowness means mined P does not return to rock on human timescales.",
      "Succession (primary vs secondary) — primary succession begins on bare substrate (rock, lava) with pioneer lichens building soil over centuries; secondary succession begins on disturbed soil that still holds seeds and organic matter and runs much faster. Example: a landslide scar in the Himalaya regreens in decades (secondary); bare rock needs millennia (primary).",
      "Climax community — the stable end-stage of succession, determined by climate, with maximum biomass and stratification; it is self-perpetuating but not necessarily a single predictable species set. Example: the Schima-Castanopsis forest of the middle hills is a regional climax — stable until fire or clear-felling resets the clock.",
      "Gaseous vs sedimentary cycles — gaseous cycles (carbon, nitrogen) have the atmosphere as their main reservoir and respond quickly; sedimentary cycles (phosphorus, sulphur) have rock/soil reservoirs and move slowly. Example: a phosphorus deficit takes geological time to correct while a CO₂ pulse disperses in years — reservoir location sets the tempo.",
    ],
    T: [
      "Draw the carbon cycle — include photosynthesis, respiration, decomposition, combustion and the ocean sink, and mark with arrows which fluxes humans have doubled (fossil combustion, land-use change).",
      "Draw the nitrogen cycle — include fixation (Rhizobium), ammonification, the two nitrification steps with named bacteria, assimilation and denitrification; every arrow needs its organism.",
      "Explain the bacteria roles — state which genus does what (Rhizobium fixes in nodules, Nitrosomonas oxidises ammonia, Nitrobacter oxidises nitrite, Pseudomonas denitrifies) and why losing any one step stalls the cycle.",
      "Define the climax community — state its stability, biomass maximum and climate-determined composition, and explain how secondary succession after a landslide can reach the same climax faster.",
    ],
  },
  "class-11/biology/ecology/04-ecological-adaptation": {
    C: [
      "Mesophytes — plants of moderate water availability with well-developed roots, broad thin leaves and functioning stomata; they neither conserve desperately nor tolerate drought. Example: rice, mango and mustard are mesophytes — most crops are, which is why irrigation matters.",
      "CAM photosynthesis — crassulacean acid metabolism opens stomata at NIGHT, fixes CO₂ into organic acids (malate), and releases it for the Calvin cycle by day, cutting water loss up to 6-fold. Example: a cactus exchanges CO₂ from 2 a.m. to dawn with stomata closed all through the scorching day — photosynthesis decoupled from light hours.",
      "Adaptation vs acclimatisation — adaptation is a heritable, population-level trait shaped over generations; acclimatisation is a reversible individual adjustment within one lifetime. Example: the yak's enlarged heart and lungs are adaptation; a trekker's increasing red-cell count over weeks at altitude is acclimatisation.",
      "Cactus adaptations — succulent stem stores water and does photosynthesis (leaves reduced to spines cutting transpiration surface), CAM metabolism, shallow wide root network capturing brief desert rain, waxy cuticle. Example: an Opuntia can lose 60% of its water and survive, while a mesophyte dies at 20% loss — the entire package is aimed at one resource.",
      "Water hyacinth adaptations — floating leaves with air-filled aerenchyma for buoyancy, fibrous hanging roots absorbing nutrients directly from water, waxy leaf surface repelling water, and explosive vegetative reproduction. Example: Eichhornia doubles its cover in ~2 weeks — the same aerenchyma that lets it float lets it invade Nepal's lakes like Phewa and Rupa.",
    ],
    T: [
      "Explain cactus adaptations — list four adaptations (spines, succulence, CAM, shallow roots) each with the desert problem it solves; the problem–solution pairing is the answer.",
      "Explain water hyacinth adaptations — aerenchyma, floating leaves, direct water absorption and rapid vegetative spread, and connect them to why it becomes an invasive menace in Nepali lakes.",
      "Differentiate the adaptation types — hydrophyte, mesophyte, xerophyte in three columns with habitat, one anatomical feature and one named plant each.",
    ],
  },
  "class-11/biology/ecology/05-ecological-imbalances": {
    C: [
      "Climate change — CO₂, CH₄ and N₂O trap outgoing infrared radiation (greenhouse effect, natural and necessary); human emissions have raised CO₂ from 280 to 420+ ppm, warming Earth ~1.1 °C since pre-industrial times. Example: Nepal warms faster than the global average and its glaciers — the water towers of ten river systems — are retreating measurably.",
      "Ozone layer depletion (CFCs) — CFCs release chlorine radicals in the stratosphere; one Cl atom catalytically destroys ~100,000 O₃ molecules; the Antarctic ozone hole appears each spring when polar stratospheric clouds activate chlorine. Example: the Montreal Protocol (1987) phased out CFCs and the hole is now healing — the only environmental treaty with measured recovery.",
      "Acid rain (SO₂, NOx) — combustion emissions form H₂SO₄ and HNO₃ in clouds, falling as rain below pH 5.6; effects: lake acidification killing fish eggs, forest nutrient leaching, marble corrosion, crop damage. Example: Norway's lakes lost salmon to acid rain from British emissions — pollution crossing borders forced international acid treaties.",
      "Biological invasion — introduced species without their natural enemies outcompete natives; characteristics: fast growth, high reproduction, broad tolerance. Example: water hyacinth carpeting Nepali lakes, Mikania smothering Chitwan's grasslands and Parthenium (carrot weed) along highways — three invaders, one mechanism.",
      "Causes and effects — population growth, fossil energy, industrial agriculture and deforestation drive the imbalances; effects include glacial retreat, species loss, disease range shifts and sea-level rise. Example: warming shifts malaria-transmitting mosquitoes to higher Nepali valleys — climate change is a health issue, not just an ecological one.",
      "Control measures — mitigation (renewable energy, efficiency, afforestation), adaptation (drought-resistant crops, flood zoning), treaties (Paris, Montreal, CITES) and local action (community forestry, waste segregation). Example: Nepal's community forests raised forest cover from ~25% to ~45% while supplying fuelwood — a mitigation story with livelihood payoffs.",
      "Nepal vulnerability — Himalayan glaciers feed ten major river systems; glacier retreat threatens long-term dry-season flow for a third of a billion downstream people; Nepal contributes little to emissions but bears outsized impacts. Example: Tsho Rolpa glacial lake grew six-fold, requiring an engineered spillway to prevent a catastrophic outburst flood.",
    ],
    T: [
      "Explain the greenhouse effect — name the three main gases, explain the infrared-trapping mechanism with an arrow diagram, and distinguish the natural effect (good, keeps Earth ~33 °C warmer) from the enhanced one (harmful).",
      "Explain ozone depletion — write the chlorine catalytic cycle (Cl + O₃ → ClO + O₂; ClO + O → Cl + O₂) and explain why one Cl atom destroys thousands of O₃ molecules.",
      "Describe acid rain — formation chemistry (SO₂ + H₂O → H₂SO₄), pH threshold, and three effects (lake, forest, marble) with one named example.",
      "Explain biological invasion — list the traits of invasive species, give the water hyacinth and Mikania examples, and state the two control approaches (mechanical removal, biological control).",
      "List control measures — mitigation, adaptation, treaty and community action, one concrete Nepali example for the community category.",
    ],
  },
};

export const ALIASES = {
  "class-11/biology/ecology/01-ecosystem-ecology-concept-of-ecology-biotic-and-abiotic-factors-species-interactions": "class-11/biology/ecology/01-ecosystem-ecology",
  "class-11/biology/ecology/01-ecosystem-ecology-concept-of-ecology-biotic-and-abiotic-factors-species-interactions-concept-of-ecosystem-structural-and-functional-aspects-of-pond-and-forest-ecosystem": "class-11/biology/ecology/01-ecosystem-ecology",
  "class-11/biology/ecology/02-food-chain-food-web-trophic-level-ecological-pyramids-productivity": "class-11/biology/ecology/02-food-chain-web",
  "class-11/biology/ecology/03-food-chain-food-web-trophic-level-ecological-pyramids-productivity": "class-11/biology/ecology/02-food-chain-web",
  "class-11/biology/ecology/04-biogeochemical-cycles-carbon-and-nitrogen-cycles-concept-of-succession": "class-11/biology/ecology/03-biogeochemical-cycles",
  "class-11/biology/ecology/04-ecological-adaptation-concept-of-adaptation-hydrophytes-and-xerophytes": "class-11/biology/ecology/04-ecological-adaptation",
  "class-11/biology/ecology/05-ecological-imbalances-climate-change": "class-11/biology/ecology/05-ecological-imbalances",
};
