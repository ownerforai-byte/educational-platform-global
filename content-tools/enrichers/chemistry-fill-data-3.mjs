// Chemistry XI empty-tab fill data — part 3: chemistry of metals,
// bio-inorganic chemistry, applied chemistry, modern manufactures (legacy).

export const TOPICS = {
  "metallurgy-principles": {
    exercises: [
      { id: "1", question: "Define metallurgy and classify it into three types.", steps: ["Metallurgy — science of extracting metals from ores", "Hydrometallurgy — aqueous leaching/displacement (Ag, Au)", "Pyrometallurgy — heat/smelting (Fe, Cu); Electrometallurgy — electrolysis (Na, Al)"], answer: "Extraction science; hydro-, pyro- and electrometallurgy." },
      { id: "2", question: "Define gangue, flux and slag with one equation.", steps: ["Gangue — earthly impurity (SiO₂ in ores)", "Flux — added to bind gangue (CaCO₃ for acidic gangue)", "CaCO₃ + SiO₂ → CaSiO₃ (slag) + CO₂"], answer: "Flux + gangue → fusible slag, removed as it floats." },
      { id: "3", question: "Why is electrolytic refining used for copper?", steps: ["Impure Cu anode dissolves", "Pure Cu deposits on cathode (99.99%)", "Au/Ag settle as anode mud — recovered profitably"], answer: "It gives the highest purity and recovers precious metals from the anode mud." },
      { id: "4", question: "State the thermite reaction and its use.", steps: ["Fe₂O₃ + 2Al → 2Fe + Al₂O₃ + heat", "Highly exothermic — molten iron produced", "Used for welding rails and cracked machine parts"], answer: "Al reduces Fe₂O₃; molten iron welds on the spot." },
    ],
    examNotes: [
      "Metallurgy long questions: draw the flow — concentration → calcination/roasting → reduction → refining — and label each step with one example equation.",
      "Flux choice: basic flux (CaO) for acidic gangue (SiO₂), acidic flux (SiO₂) for basic gangue — the neutralisation logic is the mark-earner.",
    ],
  },
  "extraction-principles": {
    exercises: [
      { id: "1", question: "Name three concentration methods and the property each uses.", steps: ["Gravity/washing — density difference", "Froth floatation — sulphide particles wetted by pine oil", "Magnetic separation — magnetic ores like magnetite"], answer: "Gravity, froth floatation, magnetic separation." },
      { id: "2", question: "Contrast calcination and roasting with equations.", steps: ["Calcination — carbonate/hydroxide ore, limited air: ZnCO₃ → ZnO + CO₂", "Roasting — sulphide ore, excess air: 2ZnS + 3O₂ → 2ZnO + 2SO₂", "Both convert the ore to the oxide"], answer: "Calcination drives off CO₂/H₂O; roasting oxidises sulphides." },
      { id: "3", question: "State the carbon-reduction and electrochemical reduction routes.", steps: ["Carbon/CO reduces oxide ores in the blast furnace (Zn, Fe)", "Active metals need electrolysis of fused salts (Na, Al)", "Choice depends on the metal's reactivity"], answer: "C/CO for moderately active metals; electrolysis for Na, Mg, Al." },
    ],
    examNotes: [
      "Always pair each extraction step with its purpose: concentration (remove gangue), calcination/roasting (make oxide), smelting (reduce), refining (purify).",
      "Quote the SO₂ by-product of roasting being used to make H₂SO₄ — examiners like the industrial link.",
    ],
  },
  "ores-and-flux": {
    confusion: [
      "❌ Ore and mineral mean the same thing. ✅ A mineral is any natural compound; an ore is the mineral mined profitably for its metal.",
      "❌ Slag is a waste of no use. ✅ Slag protects the molten metal from oxidation and is sold for cement/ceramics — but its main job is carrying the gangue away.",
      "❌ Amalgam is any alloy of two metals. ✅ An amalgam specifically contains mercury (Na–Hg in the NaOH cell; Ag–Hg in dentistry).",
    ],
  },
  "refining-metals": {
    exercises: [
      { id: "1", question: "What is poling and where is it used?", steps: ["Green wood poles stirred in molten Cu", "Wood gases (hydrocarbons) reduce Cu₂O back to Cu", "Steam and agitation help remove dissolved gases"], answer: "Poling removes cuprous oxide from blister copper." },
      { id: "2", question: "Describe electro-refinement of copper with electrode reactions.", steps: ["Impure Cu = anode; pure Cu sheet = cathode; CuSO₄ + H₂SO₄ electrolyte", "Anode: Cu → Cu²⁺ + 2e⁻", "Cathode: Cu²⁺ + 2e⁻ → Cu"], answer: "Cu dissolves at the anode and deposits pure at the cathode; Au/Ag form anode mud." },
      { id: "3", question: "Why is the electrolyte refreshed during electro-refining?", steps: ["Cu²⁺ is consumed at the cathode", "Impurities (Fe, Ni, Zn) accumulate", "Periodic replacement keeps conductivity and purity"], answer: "Maintains Cu²⁺ concentration and removes accumulating impurities." },
    ],
    examNotes: [
      "Distinguish poling (chemical reduction with wood gases) from electro-refining (electrolysis) — both purify Cu but by different mechanisms.",
      "Anode mud is not waste: it holds Au, Ag, Pt, Se — quote it as a by-product worth recovering.",
    ],
  },
  "refining-confusion": {
    confusion: [
      "❌ Poling and electro-refining are the same kind of purification. ✅ Poling is a chemical reduction of Cu₂O with wood gases; electro-refining is electrolytic — they act on different impurities.",
      "❌ The anode mud is impurity thrown away. ✅ It is enriched in Au, Ag and platinum metals and is processed for them.",
      "❌ Electro-refining works for every metal. ✅ It needs a soluble anode and a suitable electrolyte; volatile metals (Zn, Hg) are better distilled.",
    ],
  },
  "alkali-metals-topic": {
    exercises: [
      { id: "1", question: "State four general characteristics of alkali metals.", steps: ["ns¹ configuration — one valence electron", "Low IE, strongly electropositive, +1 oxidation state", "Soft, low density, low m.p.; react vigorously with water → MOH + H₂", "Flame colours: Li crimson, Na golden yellow, K lilac"], answer: "Soft, reactive +1 metals with characteristic flame colours." },
      { id: "2", question: "Why does reactivity increase down group 1?", steps: ["Each step adds a shell", "Outer electron farther and more shielded", "Lower IE → electron lost more easily"], answer: "Decreasing ionization energy down the group." },
      { id: "3", question: "Write the action of sodium with water and with ammonia.", steps: ["2Na + 2H₂O → 2NaOH + H₂↑ (vigorous)", "With NH₃(l): Na + NH₃ → NaNH₂ + ½H₂ (blue solution with dissolved e⁻)", "Both show sodium's strong reducing character"], answer: "Sodium hydroxide + hydrogen; sodamide in liquid ammonia." },
      { id: "4", question: "Why is sodium kept under kerosene?", steps: ["Reacts with air → Na₂O₂ and with moisture → NaOH", "Kerosene excludes both", "Density slightly higher than Na lets it sit covered"], answer: "To cut it off from oxygen and moisture." },
    ],
    examNotes: [
      "Flame-colour table (Li crimson, Na golden-yellow, K lilac) earns an easy mark — quote it whenever alkali metals are compared.",
      "For Down's process, always give both reasons for CaCl₂ addition: lowers m.p. to ~600 °C and raises conductivity.",
    ],
  },
  "alkali-characteristics-confusion": {
    confusion: [
      "❌ Alkali metals are hard, dense metals like iron. ✅ They are soft (cut by knife) and light (Li, Na, K float on water) — low density is a group property.",
      "❌ Na⁺ is a stronger reducing agent than Na. ✅ Only the metal atom donates electrons; Na⁺ has already lost its valence electron and can only be reduced, not reduce.",
      "❌ All alkali metal salts are insoluble. ✅ Nearly all Na⁺/K⁺ salts are water-soluble — the exceptions (KClO₄, K₂PtCl₆) are exam favourites, not the rule.",
    ],
  },
  "sodium-downs": {
    exercises: [
      { id: "1", question: "Describe the Down's cell for sodium extraction.", steps: ["Fused NaCl + CaCl₂ electrolysed at ~600 °C", "Cathode (iron ring): Na⁺ + e⁻ → Na", "Anode (graphite): 2Cl⁻ → Cl₂ + 2e⁻; steel gauze separates"], answer: "Na collects at the cathode, Cl₂ at the anode, separated by a gauze." },
      { id: "2", question: "Why is CaCl₂ mixed with NaCl?", steps: ["Pure NaCl melts at 801 °C — too hot, Na vaporises", "Mixture melts at ~600 °C", "Also improves conductivity"], answer: "It lowers the operating temperature and raises conductivity." },
      { id: "3", question: "Why not electrolyse brine for sodium?", steps: ["In water, H⁺ (from water) is reduced in preference to Na⁺", "Products would be H₂, Cl₂ and NaOH", "Fused salt removes the competition"], answer: "Water is reduced first; only fused NaCl gives sodium metal." },
    ],
    examNotes: [
      "Draw the Down's cell with labels: graphite anode, iron cathode, wire gauze, molten Na outlet, Cl₂ dome — the diagram carries marks.",
      "Sodium uses: NaOH manufacture, sodium vapour lamps, coolant in fast reactors, tetraethyl-lead history — name two.",
    ],
  },
  "sodium-confusion": {
    confusion: [
      "❌ Sodium floats on water because it is hot. ✅ It floats because its density (0.97 g/cm³) is below water's; the heat comes from the exothermic reaction.",
      "❌ Na reacts with NH₃ to give sodium amide gas. ✅ It gives solid NaNH₂ and hydrogen; in liquid NH₃ the deep-blue colour is solvated electrons.",
      "❌ CaCl₂ in the Down's cell is a catalyst. ✅ It is a melting-point depressant/electrolyte additive — it takes no part in the electrode reactions.",
    ],
  },
  "sodium-compounds": {
    exercises: [
      { id: "1", question: "State two properties of NaOH with equations.", steps: ["Precipitation: FeCl₃ + 3NaOH → Fe(OH)₃↓ (brown) + 3NaCl", "Absorbs CO₂: 2NaOH + CO₂ → Na₂CO₃ + H₂O", "Deliquescent, strongly alkaline"], answer: "Precipitates metal hydroxides; absorbs CO₂ to carbonate." },
      { id: "2", question: "State two properties of Na₂CO₃ with equations.", steps: ["With CO₂ + H₂O: Na₂CO₃ + CO₂ + H₂O → 2NaHCO₃", "With SO₂: Na₂CO₃ + SO₂ → Na₂SO₃ + CO₂", "Hydrolysis makes its solution alkaline"], answer: "Forms bicarbonate with CO₂; neutralises acidic oxides." },
      { id: "3", question: "Give two uses each of NaOH and Na₂CO₃.", steps: ["NaOH — soap, paper/pulp, bauxite digestion", "Na₂CO₃ — glass, water softening, washing powder"], answer: "NaOH: soap/paper; Na₂CO₃: glass/water-softening." },
    ],
    examNotes: [
      "NaOH's action with CO is a favourite: 2NaOH + CO under pressure → HCOONa (sodium formate) — a reduction–addition, not simple absorption.",
      "Castner–Kellner (mercury cell) vs Down's cell: the mercury cell makes NaOH, the Down's cell makes Na metal — do not swap them.",
    ],
  },
  "sodium-hydroxide-confusion": {
    confusion: [
      "❌ NaOH is made by Downs electrolysis. ✅ Down's cell gives Na metal; NaOH comes from brine electrolysis (Castner–Kellner/diaphragm).",
      "❌ NaOH reacts with CO to give Na₂CO₃. ✅ Under pressure NaOH adds CO to give sodium formate HCOONa; CO₂ (not CO) gives the carbonate.",
      "❌ NaOH precipitates all metal ions the same way. ✅ Amphoteric hydroxides (Zn(OH)₂, Al(OH)₃) redissolve in excess NaOH — selective precipitation depends on it.",
    ],
  },
  "sodium-carbonate-confusion": {
    confusion: [
      "❌ Na₂CO₃ and NaHCO₃ react with acid identically. ✅ Both give CO₂, but NaHCO₃ reacts instantly even without heating — the basis of the baking-soda test.",
      "❌ Solvay process yields NaOH as a by-product. ✅ Its products are Na₂CO₃/NaHCO₃, NH₃ (recycled) and CaCl₂ (waste) — no NaOH.",
      "❌ Sodium carbonate solution is neutral. ✅ CO₃²⁻ hydrolyses water, so the solution is alkaline (pH ≈ 11) — why it softens water and cleans.",
    ],
  },
  "alkaline-earth-topic": {
    exercises: [
      { id: "1", question: "State three general characteristics of alkaline earth metals.", steps: ["ns² configuration — two valence electrons", "Harder, denser and higher-melting than alkali metals", "Form +2 ions; less reactive than group 1 but still react with water (Mg needs hot water)"], answer: "Divalent, harder, less reactive than alkali metals." },
      { id: "2", question: "Write formulae and uses: quick lime, bleaching powder, magnesia, plaster of paris, epsom salt.", steps: ["CaO — cement, steelmaking, pH control", "CaOCl₂ — bleaching/disinfecting", "MgO — refractory linings; CaSO₄·½H₂O — casts; MgSO₄·7H₂O — purgative"], answer: "CaO; CaOCl₂; MgO; CaSO₄·½H₂O; MgSO₄·7H₂O." },
      { id: "3", question: "How does the solubility of group 2 hydroxides change and why?", steps: ["Be(OH)₂ insoluble → Ba(OH)₂ fairly soluble", "Lattice energy falls faster than hydration energy as cation grows", "Dissolution becomes more favourable downward"], answer: "Solubility increases: Mg < Ca < Sr < Ba." },
      { id: "4", question: "How does the thermal stability of group 2 carbonates change and why?", steps: ["MgCO₃ decomposes easily; BaCO₃ needs strong heat", "Larger cations polarise CO₃²⁻ less", "Less polarisation → more stable lattice"], answer: "Stability increases down the group (Mg < Ca < Sr < Ba)." },
    ],
    examNotes: [
      "Solubility trends run in opposite directions — sulphates fall, hydroxides/carbonates rise down group 2. Quote the hydration-vs-lattice energy argument for both.",
      "Plaster of Paris sets by re-hydrating to gypsum: CaSO₄·½H₂O + 1½H₂O → CaSO₄·2H₂O — write it in setting questions.",
    ],
  },
  "alkaline-earth-compounds": {
    exercises: [
      { id: "1", question: "Write the preparation of bleaching powder.", steps: ["Pass Cl₂ over dry slaked lime", "Ca(OH)₂ + Cl₂ → CaOCl₂ + H₂O", "Haszar/Backmann plant"], answer: "Cl₂ + Ca(OH)₂ → CaOCl₂ (bleaching powder)." },
      { id: "2", question: "Why does plaster of paris set into a hard mass?", steps: ["PoP absorbs water", "Re-forms gypsum CaSO₄·2H₂O", "Interlocking crystals harden the mass"], answer: "Re-hydration to interlocking gypsum crystals." },
      { id: "3", question: "Give the reaction of quick lime with water and one use.", steps: ["CaO + H₂O → Ca(OH)₂ (slaking, exothermic)", "Mortar, cement, pH control of soils", "Also makes CaC₂ (carbide)"], answer: "Slaking to slaked lime — cement and mortar." },
    ],
    examNotes: [
      "Epsom salt (MgSO₄·7H₂O) is a purgative; magnesia (MgO) is refractory — pair each compound with one use to lock the marks.",
      "Bleaching powder loses strength by absorbing CO₂ and moisture from air — 'store in dry, closed containers' is the expected remark.",
    ],
  },
  "alkaline-earth-confusion": {
    confusion: [
      "❌ Alkaline earth metals are as reactive as alkali metals. ✅ The +2 ion needs two electrons removed (higher IE); they react more slowly — Mg needs hot water, Be almost none.",
      "❌ Group 2 carbonates dissolve in water like group 1. ✅ They are nearly insoluble; solubility actually rises slightly down the group but stays low.",
      "❌ Be behaves like a typical alkaline earth metal. ✅ Be is the anomaly — small, high charge density, amphoteric oxide, covalent compounds (diagonal with Al).",
    ],
  },
  "quick-lime-uses-confusion": {
    confusion: [
      "❌ Quick lime and slaked lime are the same compound. ✅ CaO (quick lime) reacts with water to give Ca(OH)₂ (slaked lime) — different formulae, different behaviour.",
      "❌ Bleaching powder is CaCl₂ with colour. ✅ It is Ca(OCl)Cl — available chlorine does the bleaching, not chloride.",
      "❌ Plaster of paris is fully hydrated gypsum. ✅ PoP is the hemihydrate CaSO₄·½H₂O; gypsum (dihydrate) is what it sets into.",
    ],
  },
  "solubility-trends-confusion": {
    confusion: [
      "❌ All group 2 salts follow one solubility trend. ✅ Sulphates fall (MgSO₄ soluble → BaSO₄ insoluble) while hydroxides and carbonates rise — hydration vs lattice energy decides each.",
      "❌ BaSO₄ is soluble enough for drinks. ✅ BaSO₄'s insolubility is exactly why it is safe as a barium-meal X-ray contrast agent — soluble Ba²⁺ is toxic.",
      "❌ Decreasing hydration energy alone explains the sulphate trend. ✅ Both lattice and hydration energies fall; the sulphate trend appears because hydration falls faster for the large anion pair.",
    ],
  },
  "stability-trends-confusion": {
    confusion: [
      "❌ Thermal stability of carbonates rises because the metal gets heavier. ✅ It rises because larger cations distort (polarise) the CO₃²⁻ anion less, keeping the carbonate intact to higher T.",
      "❌ Nitrates of group 2 give nitrite + O₂ like NaNO₃. ✅ Group 2 nitrates decompose to oxide + NO₂ + O₂; only group 1 (except Li) give nitrites.",
      "❌ LiCO₃ behaves like Na₂CO₃. ✅ Li shows the diagonal anomaly — Li₂CO₃ decomposes on heating like MgCO₃, unlike the stable Na₂CO₃.",
    ],
  },
  "bio-inorganic-intro": {
    exercises: [
      { id: "1", question: "Define bio-inorganic chemistry with two examples.", steps: ["Study of metal ions in biological systems", "Fe in haemoglobin (O₂ transport)", "Mg in chlorophyll (photosynthesis)"], answer: "Inorganic (metal-ion) chemistry of life — Fe/haemoglobin, Mg/chlorophyll." },
      { id: "2", question: "Distinguish macro and micro nutrients with examples.", steps: ["Macro — gram daily needs: Ca, P, Na, K, Mg, Cl", "Micro/trace — mg–µg: Fe, Cu, Zn, Co, Cr, I", "Both essential; dose scales differ by ~10⁴"], answer: "Macro: Ca, K; micro: Fe, Zn." },
      { id: "3", question: "Why is the dose of a metal ion critical in biology?", steps: ["Deficiency causes disease (Fe → anaemia)", "Excess causes toxicity (Fe overload → organ damage)", "A narrow therapeutic window separates the two"], answer: "Essential metals are healthy only within a narrow concentration window." },
    ],
    examNotes: [
      "Bio-inorganic answers must name the protein/site with the metal: Fe–haemoglobin, Mg–chlorophyll, Zn–carbonic anhydrase, Co–B12.",
      "For toxicity, name the target: Pb/Cd/Hg — nervous system and kidneys; Fe overload — liver; As — skin and cancers.",
    ],
  },
  "metal-ions-bio": {
    exercises: [
      { id: "1", question: "State the roles of Na⁺ and K⁺ in the body.", steps: ["Na⁺ — extracellular fluid, osmotic balance", "K⁺ — intracellular, nerve impulse and muscle function", "Na⁺/K⁺ ATPase keeps the gradient (3 Na⁺ out, 2 K⁺ in)"], answer: "Fluid balance and nerve signalling, powered by the Na⁺/K⁺ pump." },
      { id: "2", question: "Explain the role of Fe in haemoglobin.", steps: ["Fe²⁺ sits in the haem (porphyrin) ring", "Binds O₂ reversibly at the 6th coordination site", "Fe³⁺ (methaemoglobin) cannot carry O₂"], answer: "Reversible O₂ binding by Fe(II) in the haem group." },
      { id: "3", question: "Name one role each of Zn, Co and Cr.", steps: ["Zn — cofactor of carbonic anhydrase; insulin storage", "Co — central atom of vitamin B₁₂", "Cr(III) — supports insulin action in glucose metabolism"], answer: "Zn enzymes; Co in B₁₂; Cr glucose tolerance." },
      { id: "4", question: "Why is Ca²⁺ called the signalling ion?", steps: ["Sharp rise in cytosolic Ca²⁺ triggers contraction, secretion", "Stored in the ER/mitochondria between signals", "Pumps restore the low resting level"], answer: "Transient Ca²⁺ spikes switch on muscle contraction and secretion." },
    ],
    examNotes: [
      "Ion-pump questions need the stoichiometry: 3 Na⁺ out : 2 K⁺ in per ATP — and that the Na⁺ gradient then drives the Na–glucose co-transporter.",
      "Metal toxicity: state the biochemical target (–SH groups of enzymes) before naming symptoms — the mechanism earns the mark.",
    ],
  },
  "micro-macro-nutrients": {
    confusion: [
      "❌ Micro nutrients are less important than macro nutrients. ✅ 'Micro' refers to amount, not importance — Co (micro) is as fatal to miss as Ca (macro), just in µg doses.",
      "❌ All trace metals are safe because they are essential. ✅ Every essential metal becomes toxic above its window — Fe, Cu, Zn included.",
      "❌ Vitamins and minerals are the same class. ✅ Vitamins are organic molecules; minerals are inorganic elements (ions) — bio-inorganic chemistry is the mineral side.",
    ],
  },
  "metal-ions-bio-confusion": {
    confusion: [
      "❌ Na⁺ and K⁺ are interchangeable in the body. ✅ The Na⁺/K⁺ ATPase strictly separates them — Na⁺ outside, K⁺ inside; the gradient is the cell's battery.",
      "❌ Fe in haemoglobin is Fe³⁺. ✅ Only Fe²⁺ binds O₂ reversibly; oxidation to Fe³⁺ (methaemoglobin) disables transport.",
      "❌ Mg's only role is in bones. ✅ Mg²⁺ centres chlorophyll and stabilises ATP — it is the photosynthesis and energy metal.",
    ],
  },
  "ion-pumps-confusion": {
    confusion: [
      "❌ The Na–glucose pump burns ATP directly. ✅ It is secondary active transport — the Na⁺ gradient made by the ATPase does the driving; ATP was spent earlier.",
      "❌ Ion pumps run forever without energy. ✅ The Na⁺/K⁺ ATPase hydrolyses one ATP per cycle (3 Na⁺ out, 2 K⁺ in) — a third of a resting cell's energy budget.",
      "❌ Pump direction follows concentration alone. ✅ Pumps move ions against the gradient (uphill) — that is the definition of active transport.",
    ],
  },
  "metal-toxicity-confusion": {
    confusion: [
      "❌ Toxic metals poison by simply blocking the stomach. ✅ They bind –SH groups and other donors in enzymes, deforming active sites system-wide.",
      "❌ Chelation therapy adds a metal to the body. ✅ Chelators (EDTA, dimercaprol, desferrioxamine) wrap the toxic metal into an excretable complex — they remove metal.",
      "❌ Arsenic poisoning shows immediately. ✅ Chronic arsenicosis builds over years — skin lesions and cancers appear long after exposure begins.",
    ],
  },
  "chem-industry": {
    exercises: [
      { id: "1", question: "State the importance of the chemical industry with four product classes.", steps: ["Converts raw materials to value-added products", "Fertilisers and agrochemicals — food supply", "Pharmaceuticals — health; Polymers — materials; Fuels — energy"], answer: "Fertilisers, medicines, polymers and fuels." },
      { id: "2", question: "List the stages in producing a new product.", steps: ["Research/idea → laboratory synthesis", "Pilot plant trial → full-scale design", "Production, quality control, marketing"], answer: "R&D → lab → pilot plant → plant → market." },
      { id: "3", question: "Define the cash-flow cycle of production.", steps: ["Cash out: plant, raw materials, energy, labour", "Cash in: sales revenue", "Reinvestment continues the cycle; early years are negative"], answer: "Investment → production → sales → reinvestment." },
    ],
  },
  "stages-product": {
    exercises: [
      { id: "1", question: "Why is a pilot plant built before full-scale production?", steps: ["Tests scale-up effects — heat/mass transfer, corrosion", "Finds control and safety problems cheaply", "Confirms yields before millions are invested"], answer: "To prove the process works at scale before committing capital." },
      { id: "2", question: "What happens between laboratory synthesis and pilot plant?", steps: ["Optimise yield, purity and conditions", "Toxicity, stability and patent checks", "Estimate raw-material and energy costs"], answer: "Process optimisation and feasibility costing." },
      { id: "3", question: "State the role of quality control in the production stage.", steps: ["Checks raw materials, in-process streams, final product", "Compares against specifications", "Off-spec batches are rejected or reworked"], answer: "Keeps every batch within specification before sale." },
    ],
  },
  "applied-economics": {
    confusion: [
      "❌ The best chemistry always makes the best business. ✅ Yield, raw-material cost, energy and market price decide viability — an elegant low-yield route loses to a crude cheap one.",
      "❌ Cash flow starts positive once sales begin. ✅ Early sales must first repay the heavy plant investment — payback period measures how long the negative phase lasts.",
      "❌ Fixed costs dominate chemical production. ✅ Raw materials and energy usually dominate; that is why recycling unreacted feed and heat integration matter so much.",
    ],
  },
  "plant-design": {
    confusion: [
      "❌ Plant design is only about the reaction vessel. ✅ Heat exchangers, separators, pumps, controls and waste treatment decide whether the reactor's chemistry can run continuously and safely.",
      "❌ Corrosion is an afterthought in plant design. ✅ Material choice (stainless, glass-lined, titanium) is set at design stage — corrosion chooses the plant's life and safety.",
      "❌ Safety is added after commissioning. ✅ Inherently safer design (less hazardous inventory, milder conditions) is applied from the first flow sheet.",
    ],
  },
  "batch-vs-continuous": {
    confusion: [
      "❌ Continuous processing is always better. ✅ Continuous wins for huge single products (ammonia, cement); batch wins for flexible, small-volume, high-value products (pharmaceuticals, dyes).",
      "❌ Batch plants have no quality control. ✅ Every batch is sampled and released against specification — often more strictly than continuous lines.",
      "❌ Batch means manual labour only. ✅ Modern batch plants are fully instrumented with recipe-controlled automation; 'batch' describes the production mode, not the manpower.",
    ],
  },
  "environmental-impact": {
    confusion: [
      "❌ Environmental control is a filter bolted on the chimney. ✅ Modern practice is green chemistry — preventing waste at the design stage (atom economy, catalysis, safer solvents).",
      "❌ Dilution solves water pollution. ✅ Heavy metals and persistent organics concentrate in food chains; effluent must be treated, not diluted.",
      "❌ CO₂ is the only emission that matters. ✅ SO₂/NOx (acid rain), particulates, VOCs and solid waste all carry separate controls — scrubbers, ETPs, recycling.",
    ],
  },
  "modern-manufactures-overview": {
    exercises: [
      { id: "1", question: "Match the process to its product: Haber, Ostwald, Contact, Solvay, Diaphragm cell.", steps: ["Haber — NH₃ from N₂ + H₂", "Ostwald — HNO₃ from NH₃ oxidation", "Contact — H₂SO₄ from SO₂ oxidation", "Solvay — Na₂CO₃; Diaphragm — NaOH + Cl₂ + H₂"], answer: "NH₃, HNO₃, H₂SO₄, Na₂CO₃, NaOH respectively." },
      { id: "2", question: "State the operating conditions of the Haber process.", steps: ["N₂ + 3H₂ ⇌ 2NH₃, ΔH = −92 kJ/mol", "200 atm, 450–500 °C, Fe catalyst", "Compromise between yield (wants low T, high P) and rate"], answer: "≈200 atm, 450–500 °C, promoted iron catalyst." },
      { id: "3", question: "Why is the catalyst essential in these manufactures?", steps: ["Equilibrium reactions would take years to converge", "Catalyst speeds both directions equally", "Position/K unchanged — only time saved"], answer: "It makes the equilibrium reachable in seconds, not years." },
    ],
    examNotes: [
      "Each manufacture answer = principle (equation + ΔH) + conditions + one Le Chatelier reason — the three-part frame repeats in every NEB long question.",
      "Flow-sheet diagrams: label the recycle loops (Haber gas recycle, Ostwald NO recycle, Solvay NH₃ recycle) — examiners look for them.",
    ],
  },
  "haber-process-ex": {
    exercises: [
      { id: "1", question: "Write the Haber equation and state why high pressure is used.", steps: ["N₂ + 3H₂ ⇌ 2NH₃, ΔH = −92 kJ/mol", "4 mol gas → 2 mol gas", "Le Chatelier: pressure favours fewer moles → NH₃"], answer: "≈200 atm drives the equilibrium toward ammonia." },
      { id: "2", question: "Why is the temperature 450–500 °C and not lower?", steps: ["Low T favours yield but is too slow", "Catalyst works efficiently above ~450 °C", "Compromise: acceptable rate with workable yield"], answer: "A rate–yield compromise, made viable by the catalyst." },
      { id: "3", question: "What happens to unreacted N₂ and H₂?", steps: ["NH₃ liquefies on cooling (condenser)", "Unreacted gases remain gaseous", "Recycled into the converter"], answer: "Recycled through the converter after NH₃ is condensed out." },
    ],
  },
  "contact-process-ex": {
    exercises: [
      { id: "1", question: "Write the two stages of the contact process.", steps: ["2SO₂ + O₂ ⇌ 2SO₃ (V₂O₅, 450 °C, 1–2 atm)", "SO₃ + H₂SO₄ → H₂S₂O₇ (oleum); H₂S₂O₇ + H₂O → 2H₂SO₄"], answer: "Catalytic oxidation of SO₂; absorption as oleum then dilution." },
      { id: "2", question: "Why is SO₃ absorbed in H₂SO₄ and not water?", steps: ["Direct water absorption forms acid mist", "Mist escapes and is hard to condense", "Oleum absorbs cleanly, diluted later"], answer: "To avoid the uncontrollable acid mist." },
      { id: "3", question: "State two uses of H₂SO₄ that justify its 'king of chemicals' title.", steps: ["Fertilisers (superphosphate, ammonium sulphate)", "Paints, detergents, batteries, petroleum refining", "Basic chemical from which many others flow"], answer: "Fertiliser manufacture and metal processing (among many)." },
    ],
  },
  "solvay-process-ex": {
    exercises: [
      { id: "1", question: "Write the key reactions of the Solvay process.", steps: ["NH₃ + CO₂ + H₂O + NaCl → NaHCO₃↓ + NH₄Cl (brine saturation tower)", "2NaHCO₃ →(Δ) Na₂CO₃ + H₂O + CO₂", "2NH₄Cl + Ca(OH)₂ → 2NH₃↑ + CaCl₂ + 2H₂O (NH₃ recovery)"], answer: "Bicarbonate precipitation → calcination → ammonia recovery." },
      { id: "2", question: "Why is NH₃ called a 'carrier' in the Solvay process?", steps: ["It supplies the basic medium to absorb CO₂", "Recovered at the end and reused", "Not consumed stoichiometrically"], answer: "It is recycled — a catalyst-like carrier of CO₂." },
      { id: "3", question: "State one advantage and one environmental drawback of the Solvay process.", steps: ["Advantage — cheap brine and limestone as raw materials", "Drawback — CaCl₂ waste effluent", "Disposal into rivers harms aquatic life"], answer: "Cheap raw materials; CaCl₂ effluent disposal." },
    ],
  },
  "electrolysis-notes": {
    examNotes: [
      "Qualitative electrolysis: name the products at each electrode for brine (H₂ at cathode, Cl₂ at anode, NaOH in solution) and for fused NaCl (Na, Cl₂) — the contrast is the favourite question.",
      "Quantitative: always compute Q = It first, convert to faradays (Q/96500), then use the electrode reaction's mole ratio — skipping the faraday step loses the method mark.",
    ],
  },
};
